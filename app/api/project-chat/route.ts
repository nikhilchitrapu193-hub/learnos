// app/api/project-chat/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { retrieveContext, formatContextForPrompt } from '@/lib/retrieval'
import { orchestrate, TeachingMode } from '@/lib/orchestrator'
import { logEvent } from '@/lib/logger'
import { detectMemoryIntent, executeMemoryOperation } from '@/lib/memory-manager'

export const maxDuration = 60

export async function POST(req: Request) {
  try {
    const { projectId, question, mode } = await req.json()

    if (!projectId || !question) {
      return NextResponse.json(
        { error: 'projectId and question required' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseAdmin()

    // ── Memory operations ────────────────────────────────────
    const memoryIntent = detectMemoryIntent(question)
    if (memoryIntent.operation !== 'none') {
      const memoryResponse = await executeMemoryOperation(
        projectId,
        memoryIntent.operation,
        memoryIntent.target
      )
      await supabase.from('project_messages').insert([
        { project_id: projectId, role: 'user', content: question },
        { project_id: projectId, role: 'assistant', content: memoryResponse },
      ])
      return NextResponse.json({
        answer: memoryResponse,
        provider: 'Memory Manager',
        mode: 'chat',
        topic: 'memory',
        expertsUsed: [],
        hasExploreContent: false,
      })
    }

    // ── Teaching mode ────────────────────────────────────────
    const teachingMode: TeachingMode =
      question.toLowerCase().trim() === 'explore' ||
      question.toLowerCase().includes('explore this') ||
      mode === 'explore'
        ? 'explore'
        : 'exam'

    // ── Load full chat history ───────────────────────────────
    const { data: history } = await supabase
      .from('project_messages')
      .select('role, content')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })
      .limit(30)

    const historyMessages = (history ?? []).map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    // ── Build smart retrieval query ──────────────────────────
    const q = question.toLowerCase().trim()
    const isExplore = teachingMode === 'explore'
    const isDepthRequest = /in (more |greater |full )?depth|deeper|elaborate|expand|more detail|tell me more about|explain more|examples of/i.test(question)
    const isContinuation = /^(next|yes|continue|go on|okay|ok|sure|and then|what('?s| is) next)$/i.test(q)
    const shortQuestion = question.trim().split(' ').length <= 5
    const lastAiMessage = historyMessages.filter(m => m.role === 'assistant').slice(-1)[0]

    let retrievalQuery = question

    if (isExplore && lastTopic) {
      // For explore: fetch real-world applications and examples — different angle from the definition
      retrievalQuery = `${lastTopic} real world application example industry case study`
    } else if (isDepthRequest && lastTopic) {
      // For depth: fetch sub-topics and detailed mechanics, not the overview definition
      retrievalQuery = `${lastTopic} detailed steps phases tools techniques how to`
    } else if (isContinuation && lastTopic) {
      // For "next": fetch the NEXT concept after the last one, not the same topic
      const lastContent = lastAiMessage?.content.slice(0, 100) || ''
      retrievalQuery = `after ${lastTopic} next concept ${lastContent}`
    } else if (shortQuestion && lastAiMessage) {
      // Short vague questions: expand with recent context
      const lastContent = lastAiMessage.content.slice(0, 200)
      retrievalQuery = `${question} ${lastContent}`
    }

    // ── Retrieve PDF context ─────────────────────────────────
    const chunks = await retrieveContext(projectId, retrievalQuery)
    const context = formatContextForPrompt(chunks)
    const pdfChunks = chunks.map(c => c.content)

    // ── Get last taught topic for continuity ─────────────────
    // Fetch several recent concepts and pick the first clean one (filters out "From", single words, etc)
    const { data: recentConcepts } = await supabase
      .from('concept_mastery')
      .select('concept_name')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(10)

    const TOPIC_NOISE = new Set(['from', 'the', 'a', 'an', 'general', 'memory', 'unknown', 'let', 'here', 'now', 'next'])
    const lastTopic = recentConcepts
      ?.map(c => c.concept_name)
      .find(name =>
        name &&
        name.split(' ').length >= 2 &&
        name.length >= 4 &&
        !TOPIC_NOISE.has(name.toLowerCase().split(' ')[0]) &&
        !/^(from|let|here|the|what|how|why|teach|forget|start)/i.test(name)
      ) || null

    // ── Orchestrate ──────────────────────────────────────────
    const result = await orchestrate({
      projectId,
      question,
      history: historyMessages,
      context,
      pdfChunks,
      mode: teachingMode,
      lastTopic,
    })

    // ── Save messages ────────────────────────────────────────
    await supabase.from('project_messages').insert([
      { project_id: projectId, role: 'user', content: question },
      { project_id: projectId, role: 'assistant', content: result.answer },
    ])

    // ── Track concept — only save clean short topic names ────
    const cleanTopic = result.topic?.trim()

    // Reject: single words, sentence starters, question words, and common noise
    const NOISE_WORDS = new Set([
      'from', 'the', 'a', 'an', 'this', 'that', 'these', 'those',
      'general', 'memory', 'unknown', 'none', 'null', 'undefined',
      'let', 'here', 'now', 'next', 'back', 'yes', 'no', 'ok', 'okay',
    ])

    const isCleanTopic = cleanTopic &&
      cleanTopic !== 'general' &&
      cleanTopic !== 'memory' &&
      cleanTopic.split(' ').length >= 2 &&     // must be at least 2 words
      cleanTopic.split(' ').length <= 6 &&      // reject full sentences
      cleanTopic.length >= 4 &&
      cleanTopic.length <= 50 &&
      !cleanTopic.includes('?') &&
      !cleanTopic.includes('.') &&
      !NOISE_WORDS.has(cleanTopic.toLowerCase().split(' ')[0]) &&  // reject noise starters
      !/^(from|let|here|the|a |an |this|that|these|those|what|how|why|when|where|who|which|teach|forget|start|begin|okay|sure)/i.test(cleanTopic)

    if (isCleanTopic) {
      await supabase
        .from('concept_mastery')
        .upsert(
          { project_id: projectId, concept_name: cleanTopic, difficulty: 'medium' },
          { onConflict: 'project_id,concept_name' }
        )
    }

    await logEvent('chat', 'CHAT_COMPLETE', {
      topic: result.topic,
      mode: result.mode,
      provider: result.provider,
      contextChunks: chunks.length,
      questionLength: question.length,
    }, projectId)

    return NextResponse.json({
      answer: result.answer,
      provider: result.provider,
      mode: result.mode,
      topic: result.topic,
      expertsUsed: result.expertsUsed,
      hasExploreContent: result.hasExploreContent,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Chat failed'
    console.error('Chat error:', message)
    await logEvent('error', 'CHAT_FAILED', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')
  if (!projectId) return NextResponse.json({ error: 'projectId required' }, { status: 400 })

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('project_messages')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}