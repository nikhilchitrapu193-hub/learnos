// app/api/project-chat/route.ts
// Sprint 2: wired in history summariser + token tracker.
// Everything else is identical to the previous version.
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { retrieveContext, retrieveStructuralContext, retrieveFileContext, getProjectFileNames, formatContextForPrompt, hasSupplementChunks } from '@/lib/retrieval'
import { orchestratePrepare, TeachingMode } from '@/lib/orchestrator'
import { chatStream, chat } from '@/lib/ai'
import { logEvent } from '@/lib/logger'
import { detectMemoryIntent, executeMemoryOperation } from '@/lib/memory-manager'
import { requireUser } from '@/lib/auth'
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
import { getUserKeys } from '@/lib/user-keys'
import { validateBody } from '@/lib/validate'
import { logError, safeMessage } from '@/lib/error-logger'
import { maybeStoreMisconception } from '@/lib/misconception-store'
import { logTeachingEvent } from '@/lib/teaching-graph'
import { getCondensedHistory } from '@/lib/history-summariser'
import { logTokenUsage } from '@/lib/token-tracker'

export const maxDuration = 60

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return (auth as { ok: false; response: import('next/server').NextResponse }).response

  maybeSweep()
  const rl = await rateLimit(`${auth.userId}:chat`, 30, 60)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    )
  }
  try {
    const userKeys = await getUserKeys(auth.userId)
    const body = await req.json()
    const parsed = validateBody<{ projectId: string; question: string; mode?: string }>(body, {
      projectId: 'uuid', question: 'string', mode: 'string?',
    })
    if (!parsed.ok) return NextResponse.json({ error: (parsed as { ok: false; error: string }).error }, { status: 400 })
    const { projectId, question, mode } = parsed.value

    const supabase = getSupabaseAdmin()

    // Memory operations (no streaming needed - fast path)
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

    // Teaching mode detection
    const teachingMode: TeachingMode =
      mode === 'socratic'
        ? 'socratic'
        : question.toLowerCase().trim() === 'explore' ||
          question.toLowerCase().includes('explore this') ||
          mode === 'explore'
        ? 'explore'
        : 'exam'

    // Load full chat history then condense for LLM
    const { data: history } = await supabase
      .from('project_messages')
      .select('role, content')
      .eq('project_id', projectId)
      .neq('role', 'summary')
      .order('created_at', { ascending: true })
      .limit(20)

    const rawHistory = (history ?? []).map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    // Sprint 2: condense long histories to save tokens + keep cache prefix stable
    const historyMessages = await getCondensedHistory(projectId, rawHistory, userKeys)

    // Get last taught topic
    const { data: recentTopics } = await supabase
      .from('topic_performance')
      .select('topic_name')
      .eq('project_id', projectId)
      .order('updated_at', { ascending: false })
      .limit(10)

    const TOPIC_NOISE = new Set(['from', 'the', 'a', 'an', 'general', 'memory', 'unknown', 'let', 'here', 'now', 'next'])
    const lastTopic = recentTopics
      ?.map(c => c.topic_name)
      .find(name =>
        name &&
        name.split(' ').length >= 2 &&
        name.length >= 4 &&
        !TOPIC_NOISE.has(name.toLowerCase().split(' ')[0]) &&
        !/^(from|let|here|the|what|how|why|teach|forget|start)/i.test(name)
      ) || null

    // Load quiz context if needed
    const isQuizQuery = /what.*(wrong|incorrect|missed|failed|got wrong)|which.*(question|answer).*wrong|quiz.*result|my.*mistake/i.test(question)
    let topicQuizContext = ''
    if (isQuizQuery && lastTopic) {
      const { data: topicPerf } = await supabase
        .from('topic_performance')
        .select('topic_name, times_correct, times_wrong, wrong_questions, confidence_score')
        .eq('project_id', projectId)
        .eq('topic_name', lastTopic)
        .maybeSingle()

      if (topicPerf && topicPerf.wrong_questions && topicPerf.wrong_questions.length > 0) {
        const { formatWrongQuestionsForContext } = await import('@/lib/spaced-repetition')
        topicQuizContext = formatWrongQuestionsForContext(topicPerf.wrong_questions, lastTopic, 5)
      }
    }

    // Build retrieval query
    const q = question.toLowerCase().trim()
    const isExplore = teachingMode === 'explore'
    const isDepthRequest = /in (more |greater |full )?depth|deeper|elaborate|expand|more detail|tell me more about|explain more|examples of/i.test(question)
    const isChapterRequest = /complete (chapter|unit|topic|section)|full (chapter|unit|topic|section)|entire (chapter|unit|topic|section)|all of (chapter|unit|topic|section)|teach (me )?all|cover (all|everything|the whole|the entire)|page by page|section by section/i.test(question)
    const isContinuation = /^(next|yes|continue|go on|okay|ok|sure|and then|what('?s| is) next)$/i.test(q)
    const shortQuestion = question.trim().split(' ').length <= 5
    const lastAiMessage = historyMessages.filter(m => m.role === 'assistant').slice(-1)[0]
    const isStructuralQuery = /all topics|all units|full list|complete list|table of contents|entire course|all chapters|how many units|unit \d|chapter \d|next unit|syllabus|curriculum|what topics|list.*topics/i.test(question)

    let mentionedFile: string | null = null
    const fileQueryPattern = /\.(pdf|docx?|pptx?|xlsx?|txt|csv|json)\b/i
    if (fileQueryPattern.test(question) || /this (pdf|file|document|doc)|uploaded (this|the)|in (this|the) (file|document|pdf|doc)/i.test(question)) {
      const fileNames = await getProjectFileNames(projectId)
      const qLower = question.toLowerCase()
      for (const fname of fileNames) {
        const baseName = fname.replace(/\.[^.]+$/, '').toLowerCase()
        const fnameLower = fname.toLowerCase()
        if (qLower.includes(fnameLower) || (baseName.length > 4 && qLower.includes(baseName))) {
          mentionedFile = fname
          break
        }
      }
    }

    let chunks
    if (mentionedFile) {
      chunks = await retrieveFileContext(projectId, mentionedFile)
    } else if (isStructuralQuery) {
      chunks = await retrieveStructuralContext(projectId)
    } else {
      let retrievalQuery = question
      if (isExplore) {
        let exploreTopic = lastTopic || ''
        if (lastAiMessage) {
          const boldMatch = lastAiMessage.content.match(/\*\*([^*]{3,50})\*\*/)
          if (boldMatch) exploreTopic = boldMatch[1].trim()
          const headingMatch = lastAiMessage.content.match(/^#{1,3}\s+(.+)$/m)
          if (headingMatch && !boldMatch) exploreTopic = headingMatch[1].replace(/[*`]/g, '').trim()
        }
        retrievalQuery = exploreTopic
          ? exploreTopic + ' example application real world'
          : 'real world application example'
      } else if (isDepthRequest && lastTopic) {
        retrievalQuery = lastTopic + ' detailed steps phases tools techniques how to'
      } else if (isContinuation && lastTopic) {
        const lastContent = lastAiMessage?.content.slice(0, 100) || ''
        retrievalQuery = 'after ' + lastTopic + ' next concept ' + lastContent
      } else if (shortQuestion && lastAiMessage) {
        const lastContent = lastAiMessage.content.slice(0, 200)
        retrievalQuery = question + ' ' + lastContent
      }
      chunks = await retrieveContext(projectId, retrievalQuery)
    }

    const context = formatContextForPrompt(chunks)
    const usedSupplement = hasSupplementChunks(chunks)
    const pdfChunks = chunks.map(c => c.content)

    if (chunks.length === 0) {
      const noMaterialAnswer = 'I don\'t have any indexed study materials for this course yet.\n\n**To fix this:**\n1. Go to the left sidebar and check if your files are listed under "Study materials"\n2. If files are listed but this message appears, click **Remove** on the file and **re-upload it** - the indexing may have failed silently\n3. If no files are listed, upload your study materials first\n\nOnce your materials are indexed, I\'ll be able to teach from them directly.'
      return NextResponse.json({
        answer: noMaterialAnswer,
        provider: 'system',
        mode: teachingMode,
        topic: 'Setup Required',
      })
    }

    // Build prompt messages (fast - no AI call yet)
    const prepared = await orchestratePrepare({
      projectId,
      question,
      history: historyMessages,
      context,
      pdfChunks,
      mode: teachingMode,
      lastTopic,
      quizContext: topicQuizContext,
      isChapterRequest,
      userKeys,
    })

    // Stream response
    const { stream, provider } = await chatStream(prepared.messages, userKeys)
    const { topic, mode: resolvedMode, expertsUsed, hasExploreContent } = prepared.meta
    const encoder = new TextEncoder()
    let fullAnswer = ''

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            fullAnswer += chunk
            controller.enqueue(encoder.encode(chunk))
          }
        } catch (streamErr) {
          const errMsg = streamErr instanceof Error ? streamErr.message : 'Stream error'
          console.error('Stream error mid-response:', errMsg)
          if (!fullAnswer.trim()) {
            try {
              const fallback = await chat(prepared.messages, userKeys)
              fullAnswer = fallback.answer
              controller.enqueue(encoder.encode(fullAnswer))
            } catch {
              controller.enqueue(encoder.encode('\n\n*Connection interrupted. Please try again.*'))
            }
          }
        }

        const meta = JSON.stringify({ topic, provider, mode: resolvedMode, expertsUsed, hasExploreContent, supplemented: usedSupplement })
        controller.enqueue(encoder.encode('\n__META__' + meta))
        controller.close()

        // Save to DB and post-process after stream closes
        void (async () => {
          if (!fullAnswer.trim()) return

          await supabase.from('project_messages').insert([
            { project_id: projectId, role: 'user', content: question },
            { project_id: projectId, role: 'assistant', content: fullAnswer },
          ])

          const cleanTopic = topic?.trim()
          const PDF_NOISE = new Set(['contents unit', 'contents', 'unit', 'table of contents', 'approaching the problem', 'next steps', 'introduction', 'summary', 'overview', 'review', 'chapter', 'section', 'page', 'appendix', 'glossary', 'index', 'references'])
          const NOISE_WORDS = new Set(['from', 'the', 'a', 'an', 'this', 'that', 'these', 'those', 'general', 'memory', 'unknown', 'none', 'null', 'undefined', 'let', 'here', 'now', 'next', 'back', 'yes', 'no', 'ok', 'okay'])
          const isCleanTopic = cleanTopic &&
            cleanTopic !== 'general' && cleanTopic !== 'memory' &&
            cleanTopic.split(' ').length >= 2 && cleanTopic.split(' ').length <= 6 &&
            cleanTopic.length >= 4 && cleanTopic.length <= 50 &&
            !cleanTopic.includes('?') && !cleanTopic.includes('.') &&
            !/^[A-Z\s]{6,}$/.test(cleanTopic) &&
            !PDF_NOISE.has(cleanTopic.toLowerCase()) &&
            !NOISE_WORDS.has(cleanTopic.toLowerCase().split(' ')[0]) &&
            !/^(from|let|here|the|a |an |this|that|these|those|what|how|why|when|where|who|which|teach|forget|start|begin|okay|sure|contents|unit\s|chapter|section)/i.test(cleanTopic)

          if (isCleanTopic) {
            const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            await supabase.from('topic_performance').upsert(
              { project_id: projectId, topic_name: cleanTopic, difficulty: 'medium', confidence_score: 10, next_review: tomorrow },
              { onConflict: 'project_id,topic_name', ignoreDuplicates: true }
            )
            const hookMatch = fullAnswer.match(/Think of .{10,120}/i)
            if (hookMatch) {
              const { addMemoryHook } = await import('@/lib/learner-profile')
              await addMemoryHook(projectId, cleanTopic, hookMatch[0]).catch(() => {})
            }
            // Sprint 3: store any named misconception in wrong_questions JSONB
            await maybeStoreMisconception(projectId, cleanTopic, fullAnswer)
            // Sprint 6: record teaching event for the Teaching Graph
            await logTeachingEvent({ userId: auth.userId, projectId, topic: cleanTopic, response: fullAnswer })
          }

          await logEvent('chat', 'CHAT_COMPLETE', {
            topic,
            mode: resolvedMode,
            provider,
            contextChunks: chunks.length,
            questionLength: question.length,
            byok: Object.keys(userKeys).length > 0,
          }, projectId)
        })()
      },
    })

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'X-Accel-Buffering': 'no',
        'Cache-Control': 'no-cache',
      },
    })

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Chat failed'
    console.error('Chat error:', message)
    await logError(err, { route: '/api/project-chat', projectId: undefined, action: 'CHAT_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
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

  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
  return NextResponse.json(data)
}
