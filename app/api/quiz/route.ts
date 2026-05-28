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

  const supabase = getSupabaseAdmin()

  try {
    const count = questionCount || 5
    const diff = difficulty || 'mixed'

    // Use topic-specific retrieval query
    const query = topic
      ? `${topic} definition concepts principles examples`
      : 'main concepts and important topics'

    const chunks = await retrieveContext(projectId, query, 12, 0.3)
    const context = formatContextForPrompt(chunks)

    // Build topic-specific prompt
    // Get previously covered topics for interleaving
    let coveredTopics: string[] = []
    try {
      const { data: concepts } = await supabase
        .from('concept_mastery')
        .select('concept_name')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
        .limit(10)
      coveredTopics = (concepts || [])
        .map((c: any) => c.concept_name)
        .filter((n: string) => n && n.split(' ').length >= 2 && n.length > 3)
        .slice(0, 5)
    } catch {}

    // Interleaved quiz: mix current topic with up to 2 previously covered topics
    const otherTopics = coveredTopics.filter(t => t !== topic).slice(0, 2)
    const hasInterleaving = otherTopics.length > 0 && topic

    const topicInstruction = topic
      ? hasInterleaving
        ? `This is an INTERLEAVED quiz. Mix questions from these topics:
- Primary topic (60% of questions): "${topic}"
- Review topics (40% of questions): ${otherTopics.map(t => '"' + t + '"').join(', ')}
Interleaving different topics strengthens long-term retention.`
        : `IMPORTANT: This quiz is SPECIFICALLY about "${topic}". Every question MUST be about "${topic}" only.`
      : 'Create questions covering the main topics in the study materials.'

    const prompt = context
      ? `You are an expert tutor creating a focused quiz.

${topicInstruction}

STUDY MATERIALS FOR "${topic || 'general review'}":
${context}

Create exactly ${count} quiz questions. ALL questions must be specifically about "${topic || 'the topics in these materials'}".

Rules:
- EVERY question must relate directly to "${topic || 'these materials'}"
- Mix types: multiple choice (A/B/C/D), true/false, short answer
- Difficulty: ${diff}
- Base questions on the study materials above  do not invent facts
- Explanations must reference the correct concept clearly

Return ONLY valid JSON, no other text:
{
  "topic": "${topic || 'General Review'}",
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "question text about ${topic || 'the topic'}",
      "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
      "correct_answer": "A) option1",
      "explanation": "clear explanation referencing the study material",
      "concept": "${topic || 'concept name'}"
    },
    {
      "id": 2,
      "type": "true_false",
      "question": "true or false statement about ${topic || 'the topic'}",
      "options": ["True", "False"],
      "correct_answer": "True",
      "explanation": "explanation",
      "concept": "${topic || 'concept name'}"
    },
    {
      "id": 3,
      "type": "short_answer",
      "question": "question requiring a brief answer",
      "options": [],
      "correct_answer": "expected answer",
      "explanation": "explanation",
      "concept": "${topic || 'concept name'}"
    }
  ]
}`
      : `Create ${count} quiz questions specifically about "${topic || 'project management'}". Return ONLY valid JSON in the same format as described above.`

    const result = await chat([
      {
        role: 'system',
        content: `You are a quiz generator specialising in "${topic || 'general knowledge'}". Always respond with valid JSON only. No markdown, no explanation outside the JSON. Every question must be about "${topic || 'the specified topic'}".`
      },
      { role: 'user', content: prompt }
    ])

    let quiz
    try {
      const cleaned = result.answer.replace(/```json|```/g, '').trim()
      const jsonStart = cleaned.indexOf('{')
      const jsonEnd = cleaned.lastIndexOf('}')
      const jsonStr = jsonStart !== -1 && jsonEnd !== -1
        ? cleaned.slice(jsonStart, jsonEnd + 1)
        : cleaned
      quiz = JSON.parse(jsonStr)
    } catch {
      return NextResponse.json({ error: 'Failed to generate quiz. Please try again.' }, { status: 500 })
    }

    await logEvent('quiz', 'QUIZ_GENERATED', {
      projectId,
      topic: topic || 'general',
      questionCount: count,
      difficulty: diff,
      contextChunks: chunks.length,
    }, projectId)

    return NextResponse.json(quiz)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Quiz generation failed'
    await logEvent('error', 'QUIZ_GENERATION_FAILED', { error: message }, projectId)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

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
