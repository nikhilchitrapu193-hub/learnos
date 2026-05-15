// app/api/project-chat/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'
import { retrieveContext, formatContextForPrompt } from '@/lib/retrieval'
import { chat } from '@/lib/ai'

export const maxDuration = 60

export async function POST(req: Request) {
  try {
    const { projectId, question } = await req.json()

    if (!projectId || !question) {
      return NextResponse.json(
        { error: 'projectId and question required' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseAdmin()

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

    // Build system prompt
    const systemPrompt = context
      ? `You are LearnOS, an expert adaptive tutor. You have access to the student's study materials below. Use them to answer questions accurately and helpfully.

STUDY MATERIALS:
${context}`
      : `You are LearnOS, an expert adaptive tutor. The student hasn't uploaded any study materials yet. Encourage them to upload their notes, textbooks, or PDFs so you can give more targeted help.`

    // Build messages
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...(history ?? []).map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content
      })),
      { role: 'user' as const, content: question }
    ]

    // Get AI response (multi-model router)
    const result = await chat(messages)

    // Save both messages
    await supabase.from('project_messages').insert([
      { project_id: projectId, role: 'user', content: question },
      { project_id: projectId, role: 'assistant', content: result.answer }
    ])

    // Return answer and provider separately
    return NextResponse.json({
      answer: result.answer,
      provider: result.provider
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Chat failed' },
      { status: 500 }
    )
  }
}