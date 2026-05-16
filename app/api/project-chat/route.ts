// app/api/project-chat/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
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

    // ── Check for memory operation requests ──────────────────
    const memoryIntent = detectMemoryIntent(question)
    if (memoryIntent.operation !== 'none') {
      const memoryResponse = await executeMemoryOperation(
        projectId,
        memoryIntent.operation,
        memoryIntent.target
      )

      // Save this exchange to chat (so user can see the confirmation)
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

    // ── Normal teaching flow ─────────────────────────────────
    const teachingMode: TeachingMode =
      question.toLowerCase().trim() === 'explore' ||
      question.toLowerCase().includes('explore this') ||
      mode === 'explore'
        ? 'explore'
        : 'exam'

    // Load chat history
    const { data: history } = await supabase
      .from('project_messages')
      .select('role, content')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })
      .limit(20)

    // Retrieve context from knowledge base
    const chunks = await retrieveContext(projectId, question)
    const context = formatContextForPrompt(chunks)
    const pdfChunks = chunks.map(c => c.content)

    // Run through orchestrator
    const result = await orchestrate({
      projectId,
      question,
      history: (history ?? []).map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      context,
      pdfChunks,
      mode: teachingMode,
    })

    // Save messages
    await supabase.from('project_messages').insert([
      { project_id: projectId, role: 'user', content: question },
      { project_id: projectId, role: 'assistant', content: result.answer },
    ])

    // Track concept
    if (result.topic && result.topic !== 'general') {
      await supabase
        .from('concept_mastery')
        .upsert(
          { project_id: projectId, concept_name: result.topic, difficulty: 'medium' },
          { onConflict: 'project_id,concept_name' }
        )
    }

    await logEvent('chat', 'CHAT_COMPLETE', {
      topic: result.topic,
      mode: result.mode,
      provider: result.provider,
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