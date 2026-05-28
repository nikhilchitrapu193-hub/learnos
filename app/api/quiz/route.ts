// app/api/quiz/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { retrieveContext, formatContextForPrompt } from '@/lib/retrieval'
import { chat } from '@/lib/ai'
import { logEvent } from '@/lib/logger'
import { calculateNextReview, quizAccuracyToRating } from '@/lib/spaced-repetition'

export const maxDuration = 60

// POST: generate quiz questions
export async function POST(req: Request) {
  const { projectId, topic, difficulty, questionCount, calibration } = await req.json()

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  try {
    const count = questionCount || 5
    const diff = difficulty || 'mixed'

    const query = topic
      ? `${topic} definition concepts principles examples`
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
        .map((c: any) => c.topic_name)
        .filter((n: string) => n && n.split(' ').length >= 2 && n.length > 3)
        .slice(0, 5)
    } catch {}

    const otherTopics = coveredTopics.filter(t => t !== topic).slice(0, 2)
    const hasInterleaving = otherTopics.length > 0 && topic && !calibration

    const topicInstruction = calibration
      ? `Generate ${count} calibration questions to assess the student's existing knowledge level. Mix easy, medium, and hard questions. Include only multiple_choice and true_false types (no short_answer).`
      : topic
      ? hasInterleaving
        ? `This is an INTERLEAVED quiz. Mix questions:\n- Primary topic (60%): "${topic}"\n- Review topics (40%): ${otherTopics.map(t => '"' + t + '"').join(', ')}`
        : `This quiz is SPECIFICALLY about "${topic}". Every question MUST be about "${topic}".`
      : 'Cover the main topics in the study materials.'

    const prompt = `You are an expert quiz generator.

${topicInstruction}

${context ? `STUDY MATERIALS:\n${context}\n\n` : ''}Create exactly ${count} questions. Return ONLY valid JSON:
{
  "topic": "${topic || 'General Review'}",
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
    ])

    let quiz
    try {
      const cleaned = result.answer.replace(/```json|```/g, '').trim()
      const jsonStart = cleaned.indexOf('{')
      const jsonEnd = cleaned.lastIndexOf('}')
      quiz = JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1))
    } catch {
      return NextResponse.json({ error: 'Failed to generate quiz. Please try again.' }, { status: 500 })
    }

    // Filter out short_answer for calibration
    if (calibration && quiz.questions) {
      quiz.questions = quiz.questions.filter((q: any) =>
        q.type !== 'short_answer' && Array.isArray(q.options) && q.options.length > 0
      )
    }

    await logEvent('quiz', 'QUIZ_GENERATED', { projectId, topic, questionCount: count }, projectId)
    return NextResponse.json(quiz)

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Quiz generation failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// PUT: save a single quiz answer and update topic_performance
export async function PUT(req: Request) {
  const {
    projectId, topic, question, userAnswer, correctAnswer,
    wasCorrect, explanation, timeTaken
  } = await req.json()

  if (!projectId || !topic) {
    return NextResponse.json({ error: 'projectId and topic required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  // Get existing topic performance row
  const { data: existing } = await supabase
    .from('topic_performance')
    .select('*')
    .eq('project_id', projectId)
    .eq('topic_name', topic)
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
        topic,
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
  const accuracy = totalAttempts > 0 ? newTimesCorrect / totalAttempts : 0.5
  const rating = quizAccuracyToRating(newTimesCorrect, totalAttempts)
  const { nextReview } = calculateNextReview(rating, newTimesReviewed, newConfidence)

  const { error } = await supabase
    .from('topic_performance')
    .upsert({
      project_id: projectId,
      topic_name: topic,
      confidence_score: newConfidence,
      times_reviewed: newTimesReviewed,
      times_correct: newTimesCorrect,
      times_wrong: newTimesWrong,
      wrong_questions: wrongQuestions,
      last_reviewed: new Date().toISOString(),
      next_review: nextReview.toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'project_id,topic_name' })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true, newConfidence, nextReview })
}
