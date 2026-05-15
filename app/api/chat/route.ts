// app/api/chat/route.ts
import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { retrieveContext, formatContextForPrompt } from '@/lib/retrieval'
import { chat } from '@/lib/ai'

export const maxDuration = 60

export async function POST(req: Request) {
  try {
    const { projectId, message } = await req.json()

    if (!projectId || !message) {
      return NextResponse.json(
        { error: 'projectId and message are required' },
        { status: 400 }
      )
    }

    // Load chat history
    const { data: history } = await supabaseAdmin
      .from('project_messages')
      .select('role, content')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true })
      .limit(20)

    // Retrieve relevant context from knowledge base
    const chunks = await retrieveContext(projectId, message)
    const context = formatContextForPrompt(chunks)

    // Build system prompt
    const systemPrompt = context
      ? `You are LearnOS, an expert adaptive tutor. You have access to the student's study materials below. Use them to answer questions accurately and helpfully. When answering, reference specific information from the materials. If something isn't covered in the materials, say so clearly.

STUDY MATERIALS:
${context}`
      : `You are LearnOS, an expert adaptive tutor. The student hasn't uploaded any study materials yet for this topic. Encourage them to upload their notes, textbooks, or PDFs so you can give more targeted help. You can still answer general questions from your training.`

    // Build message array
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...(history ?? []).map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: message },
    ]

    // Stream response
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = ''

        try {
          await chat(messages, (chunk) => {
            fullResponse += chunk
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ chunk })}\n\n`))
          })

          // Save both messages to DB
          await supabaseAdmin.from('project_messages').insert([
            { project_id: projectId, role: 'user', content: message },
            { project_id: projectId, role: 'assistant', content: fullResponse },
          ])

          // Send sources used
          const sources = [...new Set(chunks.map(c => c.file_name))]
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ done: true, sources })}\n\n`)
          )
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Error'
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: msg })}\n\n`))
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const { data, error } = await supabaseAdmin
    .from('project_messages')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
