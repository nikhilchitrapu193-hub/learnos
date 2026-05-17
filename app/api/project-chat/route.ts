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
    // For short/vague questions, use last AI topic + question together
    const shortQuestion = question.trim().split(' ').length <= 5
    const lastAiMessage = historyMessages.filter(m => m.role === 'assistant').slice(-1)[0]
    
    let retrievalQuery = question
    if (shortQuestion && lastAiMessage) {
      // Expand short queries using recent context
      const lastContent = lastAiMessage.content.slice(0, 200)
      retrievalQuery = `${question} ${lastContent}`
    }

    // ── Retrieve PDF context ─────────────────────────────────
    const chunks = await retrieveContext(projectId, retrievalQuery)
    const context = formatContextForPrompt(chunks)
    const pdfChunks = chunks.map(c => c.content)

    // ── Get last taught topic for continuity ─────────────────
    const { data: lastConcept } = await supabase
      .from('concept_mastery')
      .select('concept_name')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    const lastTopic = lastConcept?.concept_name || null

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
    const isCleanTopic = cleanTopic &&
      cleanTopic !== 'general' &&
      cleanTopic !== 'memory' &&
      cleanTopic.split(' ').length <= 6 &&  // reject full sentences
      cleanTopic.length <= 50 &&
      !cleanTopic.includes('?') &&
      !cleanTopic.startsWith('from') &&
      !cleanTopic.startsWith('what') &&
      !cleanTopic.startsWith('how') &&
      !cleanTopic.startsWith('forget') &&
      !cleanTopic.startsWith('teach')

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