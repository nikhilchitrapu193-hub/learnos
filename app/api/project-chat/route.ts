// app/api/project-chat/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { retrieveContext, retrieveStructuralContext, formatContextForPrompt } from '@/lib/retrieval'
import { orchestrate, TeachingMode } from '@/lib/orchestrator'
import { logEvent } from '@/lib/logger'
import { detectMemoryIntent, executeMemoryOperation } from '@/lib/memory-manager'
import { normalizeTopicName } from '@/lib/topics'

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

    //  Memory operations 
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

    //  Teaching mode 
    const teachingMode: TeachingMode =
      question.toLowerCase().trim() === 'explore' ||
      question.toLowerCase().includes('explore this') ||
      mode === 'explore'
        ? 'explore'
        : 'exam'

    //  Load full chat history 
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

    const [{ data: projectInfo }, { data: projectFiles }] = await Promise.all([
      supabase.from('projects').select('name, description').eq('id', projectId).maybeSingle(),
      supabase.from('project_files').select('file_name').eq('project_id', projectId).limit(20),
    ])

    // Get last taught topic from topic_performance (unified table)
    const { data: recentTopics } = await supabase
      .from('topic_performance')
      .select('topic_name')
      .eq('project_id', projectId)
      .order('updated_at', { ascending: false })
      .limit(10)

    const TOPIC_NOISE = new Set(['from', 'the', 'a', 'an', 'general', 'memory', 'unknown', 'let', 'here', 'now', 'next'])
    const courseContextText = [
      projectInfo?.name || '',
      projectInfo?.description || '',
      ...(projectFiles || []).map(f => f.file_name || ''),
      ...historyMessages.map(m => m.content),
    ].join(' ').toLowerCase()

    function isCrossCourseNoise(name: string): boolean {
      const lower = name.toLowerCase()
      const currentLooksPrince2 = courseContextText.includes('prince2') || courseContextText.includes('prince 2')
      if (currentLooksPrince2 && /(six sigma|sigma|minitab|yellow belt|black belt|dmaic|dmadv)/i.test(lower)) return true
      return false
    }

    const lastTopic = recentTopics
      ?.map(c => c.topic_name)
      .find(name =>
        name &&
        name.split(' ').length >= 2 &&
        name.length >= 4 &&
        !isCrossCourseNoise(name) &&
        !TOPIC_NOISE.has(name.toLowerCase().split(' ')[0]) &&
        !/^(from|let|here|the|what|how|why|teach|forget|start)/i.test(name)
      ) || null

    // Load per-topic quiz performance when student asks about a specific topic
    // This is targeted (< 300 tokens) not bulk-loaded (was causing 4000+ token waste)
    // Load quiz performance for the current topic PROACTIVELY
    // Not just when explicitly asked - injected into every teaching turn
    // so AI can address misconceptions during teaching, not just on request
    let topicQuizContext = ''
    const topicToLoad = lastTopic
    if (topicToLoad) {
      try {
        const { data: topicPerf } = await supabase
          .from('topic_performance')
          .select('topic_name, times_correct, times_wrong, wrong_questions, confidence_score')
          .eq('project_id', projectId)
          .eq('topic_name', topicToLoad)
          .maybeSingle()

        if (topicPerf) {
          const wrongCount = Array.isArray(topicPerf.wrong_questions) ? topicPerf.wrong_questions.length : 0
          if (wrongCount > 0) {
            const { formatWrongQuestionsForContext } = await import('@/lib/spaced-repetition')
            topicQuizContext = formatWrongQuestionsForContext(
              topicPerf.wrong_questions, topicToLoad, 5
            )
          } else if (topicPerf.times_correct > 0 || topicPerf.times_wrong > 0) {
            // Student has quiz history for this topic even if no wrong answers
            topicQuizContext = `QUIZ PERFORMANCE for "${topicToLoad}": ${topicPerf.times_correct} correct, ${topicPerf.times_wrong} wrong out of ${(topicPerf.times_correct||0)+(topicPerf.times_wrong||0)} total attempts. Confidence score: ${topicPerf.confidence_score}/100.`
          }
        }
      } catch {}
    }

    //  Build smart retrieval query 
    const q = question.toLowerCase().trim()
    const isExplore = teachingMode === 'explore'
    const isDepthRequest = /in (more |greater |full )?depth|deeper|elaborate|expand|more detail|tell me more about|explain more|examples of/i.test(question)
    const isContinuation = /^(next|yes|continue|go on|okay|ok|sure|and then|what('?s| is) next)$/i.test(q)
    const shortQuestion = question.trim().split(' ').length <= 5
    const lastAiMessage = historyMessages.filter(m => m.role === 'assistant').slice(-1)[0]
    const isStructuralQuery = /all topics|all units|full list|complete list|table of contents|entire course|all chapters|how many units|unit \d|chapter \d|next unit|syllabus|curriculum|what topics|list.*topics/i.test(question)

    let chunks
    if (isStructuralQuery) {
      chunks = await retrieveStructuralContext(projectId)
    } else {
      let retrievalQuery = question

      if (isExplore) {
        // Extract the exact topic being taught from the last AI response
        // This is more reliable than lastTopic from DB which can lag
        let exploreTopic = lastTopic || ''
        if (lastAiMessage) {
          // Look for bold topic title in last response e.g. **Data Driven Processes**
          const boldMatch = lastAiMessage.content.match(/\*\*([^*]{3,50})\*\*/)
          if (boldMatch) exploreTopic = boldMatch[1].trim()
          // Or look for ## heading
          const headingMatch = lastAiMessage.content.match(/^#{1,3}\s+(.+)$/m)
          if (headingMatch && !boldMatch) exploreTopic = headingMatch[1].replace(/[*`]/g, '').trim()
        }
        // Use specific topic in query so RAG fetches the right content
        retrievalQuery = exploreTopic
          ? `${exploreTopic} example application real world`
          : 'real world application example'
      } else if (isDepthRequest && lastTopic) {
        retrievalQuery = `${lastTopic} detailed steps phases tools techniques how to`
      } else if (isContinuation && lastTopic) {
        const lastContent = lastAiMessage?.content.slice(0, 100) || ''
        retrievalQuery = `after ${lastTopic} next concept ${lastContent}`
      } else if (shortQuestion && lastAiMessage) {
        const lastContent = lastAiMessage.content.slice(0, 200)
        retrievalQuery = `${question} ${lastContent}`
      }
      chunks = await retrieveContext(projectId, retrievalQuery)
    }

    //  Retrieve PDF context 
    const context = formatContextForPrompt(chunks)
    const pdfChunks = chunks.map(c => c.content)

    //  Orchestrate 
    const result = await orchestrate({
      projectId,
      question,
      history: historyMessages,
      context,
      pdfChunks,
      mode: teachingMode,
      lastTopic,
      quizContext: topicQuizContext,
    })

    //  Save messages  BUG-010: only save if answer is non-empty 
    if (result.answer && result.answer.trim().length > 0) {
      await supabase.from('project_messages').insert([
        { project_id: projectId, role: 'user', content: question },
        { project_id: projectId, role: 'assistant', content: result.answer },
      ])
    }

    //  Track concept  only save clean short topic names 
    const cleanTopic = normalizeTopicName(result.topic)

    // Known PDF structural headers that must never be saved as concepts
    const PDF_NOISE = new Set([
      'contents unit', 'contents', 'unit', 'table of contents',
      'approaching the problem', 'next steps', 'introduction',
      'summary', 'overview', 'review', 'chapter', 'section',
      'page', 'appendix', 'glossary', 'index', 'references',
    ])

    const NOISE_WORDS = new Set([
      'from', 'the', 'a', 'an', 'this', 'that', 'these', 'those',
      'general', 'memory', 'unknown', 'none', 'null', 'undefined',
      'let', 'here', 'now', 'next', 'back', 'yes', 'no', 'ok', 'okay',
    ])

    const isCleanTopic = cleanTopic &&
      cleanTopic !== 'general' &&
      cleanTopic !== 'memory' &&
      cleanTopic.split(' ').length >= 2 &&
      cleanTopic.split(' ').length <= 6 &&
      cleanTopic.length >= 4 &&
      cleanTopic.length <= 50 &&
      !cleanTopic.includes('?') &&
      !cleanTopic.includes('.') &&
      // Block all-caps strings (PDF headers like "APPROACHING THE PROBLEM")
      !/^[A-Z\s]{6,}$/.test(cleanTopic) &&
      // Block known PDF structural noise
      !PDF_NOISE.has(cleanTopic.toLowerCase()) &&
      !NOISE_WORDS.has(cleanTopic.toLowerCase().split(' ')[0]) &&
      !/^(from|let|here|the|a |an |this|that|these|those|what|how|why|when|where|who|which|teach|forget|start|begin|okay|sure|contents|unit\s|chapter|section)/i.test(cleanTopic)

    if (isCleanTopic) {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      await supabase
        .from('topic_performance')
        .upsert(
          {
            project_id: projectId,
            topic_name: cleanTopic,
            difficulty: 'medium',
            confidence_score: 10,
            next_review: tomorrow,
          },
          { onConflict: 'project_id,topic_name', ignoreDuplicates: true }
        )

      // Extract and save memory hook from the AI response
      // Looks for "Think of X as Y" pattern the teaching prompt generates
      const hookMatch = result.answer.match(/Think of .{10,120}/i)
      if (hookMatch) {
        const { addMemoryHook } = await import('@/lib/learner-profile')
        await addMemoryHook(projectId, cleanTopic, hookMatch[0]).catch(() => {})
      }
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
