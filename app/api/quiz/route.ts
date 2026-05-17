// app/api/quiz/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { retrieveContext, formatContextForPrompt } from '@/lib/retrieval'
import { chat } from '@/lib/ai'
import { logEvent } from '@/lib/logger'

export const maxDuration = 60

export async function POST(req: Request) {
  const { projectId, topic, difficulty, questionCount } = await req.json()

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  try {
    // Get context from knowledge base
    const query = topic ? `${topic} key concepts` : 'main concepts and important topics'
    const chunks = await retrieveContext(projectId, query, 10, 0.3)
    const context = formatContextForPrompt(chunks)

    const count = questionCount || 5
    const diff = difficulty || 'mixed'

    const prompt = context
      ? `You are an expert tutor creating a quiz. Based on these study materials:

${context}

Create exactly ${count} quiz questions. Rules:
- Mix question types: multiple choice (A/B/C/D), true/false, and short answer
- Difficulty: ${diff}
- Focus on understanding, not memorization
- Questions should help the student LEARN, not just test
- Be encouraging in your answer explanations

Return ONLY valid JSON in this exact format, no other text:
{
  "topic": "main topic covered",
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "question text",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correct_answer": "A) option1",
      "explanation": "friendly explanation of why this is correct and what to remember",
      "concept": "concept name this tests"
    },
    {
      "id": 2,
      "type": "true_false",
      "question": "statement to evaluate",
      "options": ["True", "False"],
      "correct_answer": "True",
      "explanation": "explanation",
      "concept": "concept name"
    },
    {
      "id": 3,
      "type": "short_answer",
      "question": "question requiring brief answer",
      "options": [],
      "correct_answer": "expected answer",
      "explanation": "explanation",
      "concept": "concept name"
    }
  ]
}`
      : `Create ${count} general knowledge quiz questions about the topic the student is studying. Return ONLY valid JSON with the same format as described.`

    const result = await chat([
      { role: 'system', content: 'You are a quiz generator. Always respond with valid JSON only, no markdown, no explanation outside the JSON.' },
      { role: 'user', content: prompt }
    ])

    // Parse JSON response
    let quiz
    try {
      const cleaned = result.answer.replace(/```json|```/g, '').trim()
      quiz = JSON.parse(cleaned)
    } catch {
      return NextResponse.json({ error: 'Failed to generate quiz. Please try again.' }, { status: 500 })
    }

    await logEvent('quiz', 'QUIZ_GENERATED', {
      projectId,
      topic,
      questionCount: count,
      difficulty: diff
    }, projectId)

    return NextResponse.json(quiz)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Quiz generation failed'
    await logEvent('error', 'QUIZ_GENERATION_FAILED', { error: message }, projectId)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// Save quiz result
export async function PUT(req: Request) {
  const { projectId, conceptId, question, userAnswer, correctAnswer, wasCorrect, timeTaken } = await req.json()

  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('quiz_history').insert({
    project_id: projectId,
    concept_id: conceptId || null,
    question,
    user_answer: userAnswer,
    correct_answer: correctAnswer,
    was_correct: wasCorrect,
    time_taken_seconds: timeTaken || null,
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
