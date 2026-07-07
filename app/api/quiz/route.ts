// app/api/quiz/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { retrieveContext, formatContextForPrompt } from '@/lib/retrieval'
import { chat } from '@/lib/ai'
import { logEvent } from '@/lib/logger'
import { calculateNextReview, quizAccuracyToRating } from '@/lib/spaced-repetition'
import { normalizeTopicName } from '@/lib/topics'
import { logError, safeMessage } from '@/lib/error-logger'
import { requireUser } from '@/lib/auth'
import { validateBody } from '@/lib/validate'
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
import { getUserKeys } from '@/lib/user-keys'

export const maxDuration = 60

type CoveredTopicRow = {
  topic_name: string | null
}

type GeneratedQuestion = {
  type?: string
  options?: string[]
}

type GeneratedQuiz = {
  topic?: string
  questions?: GeneratedQuestion[]
}

// POST: generate quiz questions
export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  maybeSweep()
  const rl = await rateLimit(`${auth.userId}:quiz`, 20, 60)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    )
  }
  const userKeys = await getUserKeys(auth.userId)
  const qBody = await req.json()
  const qParsed = validateBody<{ projectId: string }>(qBody, { projectId: 'uuid' })
  if (!qParsed.ok) return NextResponse.json({ error: qParsed.error }, { status: 400 })
  const { projectId, topic, difficulty, questionCount, calibration } = qBody
  const cleanTopic = normalizeTopicName(topic)
  const isMixed = topic === 'mixed' || qBody.mixed === true

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  try {
    const count = questionCount || 10
    const diff = difficulty || 'mixed'

    const isMultiTopicQuery = cleanTopic.includes(', ') || cleanTopic.includes(',')
    const query = isMultiTopicQuery
      ? cleanTopic.split(/,\s*/).slice(0, 3).map((t: string) => t.trim()).join(' AND ') + ' concepts principles'
      : cleanTopic
      ? `${cleanTopic} definition concepts principles examples`
      : 'main concepts and important topics'

    const chunks = await retrieveContext(projectId, query, 12, 0.3)
    const context = formatContextForPrompt(chunks)

    // Load covered topics for interleaving (from topic_performance)
    let coveredTopics: string[] = []
    try {
      const { data: perf } = await supabase
        .from('topic_performance')
        .select('topic_name, times_reviewed')
        .eq('project_id', projectId)
        .order('times_reviewed', { ascending: false })
        .limit(10)
      coveredTopics = (perf || [])
        .map((c: CoveredTopicRow) => c.topic_name)
        .filter((n): n is string => Boolean(n))
        .filter((n: string) => n && n.split(' ').length >= 2 && n.length > 3)
        .slice(0, 5)
    } catch {}

    const otherTopics = coveredTopics.filter(t => t !== cleanTopic).slice(0, 2)
    const hasInterleaving = otherTopics.length > 0 && cleanTopic && !calibration

    // Detect spaced repetition review mode: topic contains comma-separated topics
    const isMultiTopicReview = cleanTopic.includes(', ') || cleanTopic.includes(',')
    const reviewTopics = isMultiTopicReview
      ? cleanTopic.split(/,\s*/).map((t: string) => t.trim()).filter(Boolean)
      : []

    const topicInstruction = calibration
      ? `Generate ${count} calibration questions to assess the student's existing knowledge level. Mix easy, medium, and hard questions. Include only multiple_choice and true_false types (no short_answer).`
      : isMultiTopicReview && reviewTopics.length > 0
      ? `SPACED REPETITION REVIEW: The student previously answered questions wrong on these topics: ${reviewTopics.map((t: string) => '"' + t + '"').join(', ')}.
Generate questions that specifically target the concepts the student got wrong. Distribute questions across all listed topics. Each question must clearly test understanding of the specific topic it covers.
Focus on: common misconceptions, precise definitions, application in real scenarios.`
      : isMixed && coveredTopics.length > 0
      ? `INTERLEAVED MIXED REVIEW: The student has ${coveredTopics.length} due topics. Spread ${count} questions evenly across: ${coveredTopics.map((t: string) => '"' + t + '"').join(', ')}. This interleaved approach is proven to improve long-term retention. Assign concept field to the specific topic each question covers.`
      : isMixed
      ? `Generate ${count} questions covering the most important topics from the study materials. Mix foundational and application questions.`
      : cleanTopic
      ? hasInterleaving
        ? `This is an INTERLEAVED quiz. Mix questions:\n- Primary topic (60%): "${cleanTopic}"\n- Review topics (40%): ${otherTopics.map(t => '"' + t + '"').join(', ')}`
        : `STRICT TOPIC QUIZ: Every question MUST be specifically about "${cleanTopic}". Base ALL questions on the study material context. Do not ask about other topics.`
      : 'Cover the main topics in the study materials.'

    const prompt = `You are an expert quiz generator.

${topicInstruction}

${context ? `STUDY MATERIALS:\n${context}\n\n` : ''}Create exactly ${count} questions. Return ONLY valid JSON:
{
  "topic": "${cleanTopic || 'General Review'}",
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "question text",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correct_answer": "A) option1",
      "explanation": "why this is correct",
      "concept": "specific concept name"
    }
  ]
}

Rules:
- Mix types: multiple_choice, true_false (no short_answer for calibration)
- Difficulty: ${diff}
- Base ALL questions on study materials, never invent facts
- Each question must have a clear correct_answer and explanation
- Return ONLY the JSON object, no other text`

    const result = await chat([
      { role: 'system', content: 'You are a quiz generator. Return only valid JSON. No markdown fences.' },
      { role: 'user', content: prompt }
    ], userKeys)

    let quiz: GeneratedQuiz
    try {
      const cleaned = result.answer.replace(/```json|```/g, '').trim()
      const jsonStart = cleaned.indexOf('{')
      const jsonEnd = cleaned.lastIndexOf('}')
      quiz = JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1)) as GeneratedQuiz
    } catch {
      return NextResponse.json({ error: 'Failed to generate quiz. Please try again.' }, { status: 500 })
    }

    // Filter out short_answer for calibration
    if (calibration && quiz.questions) {
      quiz.questions = quiz.questions.filter((q) =>
        q.type !== 'short_answer' && Array.isArray(q.options) && q.options.length > 0
      )
    }

    await logEvent('quiz', 'QUIZ_GENERATED', { projectId, topic: cleanTopic, questionCount: count }, projectId)
    return NextResponse.json(quiz)

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Quiz generation failed'
    await logError(err, { route: '/api/quiz', action: 'QUIZ_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}

// PUT: save a single quiz answer and update topic_performance
export async function PUT(req: Request) {
  const {
    projectId, topic, question, userAnswer, correctAnswer,
    wasCorrect, explanation
  } = await req.json()
  const cleanTopic = normalizeTopicName(topic)

  if (!projectId || !cleanTopic) {
    return NextResponse.json({ error: 'projectId and topic required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  // Get existing topic performance row
  const { data: existing } = await supabase
    .from('topic_performance')
    .select('*')
    .eq('project_id', projectId)
    .eq('topic_name', cleanTopic)
    .maybeSingle()

  const current = existing || {
    times_reviewed: 0,
    confidence_score: 10,
    times_correct: 0,
    times_wrong: 0,
    wrong_questions: [],
  }

  // Update wrong_questions array if this answer was wrong
  let wrongQuestions = Array.isArray(current.wrong_questions)
    ? [...current.wrong_questions]
    : []

  if (!wasCorrect && question) {
    wrongQuestions = [
      {
        question,
        user_answer: userAnswer,
        correct_answer: correctAnswer,
        explanation: explanation || '',
        timestamp: new Date().toISOString(),
        topic: cleanTopic,
      },
      ...wrongQuestions,
    ].slice(0, 50) // keep last 50 wrong answers per topic
  }

  // Update spaced repetition score based on this single answer
  const newTimesCorrect = (current.times_correct || 0) + (wasCorrect ? 1 : 0)
  const newTimesWrong = (current.times_wrong || 0) + (wasCorrect ? 0 : 1)
  const newTimesReviewed = (current.times_reviewed || 0) + 1

  // Quick confidence update: correct = +8, wrong = -12
  const newConfidence = Math.min(100, Math.max(0,
    (current.confidence_score || 10) + (wasCorrect ? 8 : -12)
  ))

  // Calculate next review using spaced repetition
  const totalAttempts = newTimesCorrect + newTimesWrong
  const rating = quizAccuracyToRating(newTimesCorrect, totalAttempts)
  const { nextReview } = calculateNextReview(rating, newTimesReviewed, newConfidence)

  const { error } = await supabase
    .from('topic_performance')
    .upsert({
      project_id: projectId,
      topic_name: cleanTopic,
      confidence_score: newConfidence,
      times_reviewed: newTimesReviewed,
      times_correct: newTimesCorrect,
      times_wrong: newTimesWrong,
      wrong_questions: wrongQuestions,
      last_reviewed: new Date().toISOString(),
      next_review: nextReview.toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'project_id,topic_name' })

  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })

  // Knowledge Genome mastery update (hybrid KST+BKT engine). Fire-and-forget:
  // resolves the topic to a genome concept if one exists and applies a BKT
  // evidence update (inverted for misconception-kind nodes). Never blocks or
  // fails the response; topics without a genome concept are silently skipped.
  import('@/lib/mastery-engine')
    .then(m => m.recordQuizAnswerForTopic(projectId, cleanTopic, !!wasCorrect))
    .catch(() => {})

  // Also write to quiz_history so overview accuracy stats work correctly
  // quiz_history is read by overview API to compute the quiz accuracy percentage
  await supabase.from('quiz_history').insert({
    project_id: projectId,
    topic: cleanTopic,
    question: question || '',
    user_answer: userAnswer || '',
    correct_answer: correctAnswer || '',
    was_correct: wasCorrect,
    explanation: explanation || '',
    created_at: new Date().toISOString(),
  }).then(() => {}) // fire and forget - don't block the response

  // Close the Goal Engine loop: if this project belongs to any study goal,
  // recalculate its readiness + plan in the background (never blocks response).
  import('@/lib/study-planner')
    .then(m => m.recalcGoalsForProject(projectId))
    .catch(() => {})

  return NextResponse.json({ success: true, newConfidence, nextReview })
}
