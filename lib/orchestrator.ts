// lib/orchestrator.ts
import { getLearnerProfile, profileToPromptContext, incrementSession } from './learner-profile'
import { chat, ChatMessage } from './ai'
import { logEvent } from './logger'

export type TeachingMode = 'exam' | 'explore' | 'quiz' | 'chat'

export type OrchestratorInput = {
  projectId: string
  question: string
  history: ChatMessage[]
  context: string
  pdfChunks: string[]
  mode?: TeachingMode
}

export type OrchestratorOutput = {
  answer: string
  provider: string
  mode: TeachingMode
  topic: string
  expertsUsed: string[]
  hasExploreContent: boolean
}

// Only truly conversational messages skip the teaching flow
function isConversational(question: string): boolean {
  const q = question.toLowerCase().trim()

  // Must be very short AND match a greeting pattern
  const greetings = ['hi', 'hello', 'hey', 'thanks', 'thank you', 'ok', 'okay', 'great', 'got it', 'understood', 'cool', 'nice']
  if (q.split(' ').length <= 2 && greetings.some(g => q.startsWith(g))) return true

  // Never treat requests to learn, teach, explain, or test as conversational
  const teachingKeywords = ['teach', 'learn', 'explain', 'what is', 'what are', 'how does', 'help me', 'tell me', 'describe', 'define', 'show me', 'give me', 'start', 'begin', 'lesson', 'course', 'exam', 'quiz', 'test', 'study', 'understand', 'practice', 'master', 'chapter', 'topic', 'concept', 'principle', 'theme', 'process']
  if (teachingKeywords.some(kw => q.includes(kw))) return false

  return false
}

function extractQuickTopic(question: string): string | null {
  const q = question.toLowerCase()
  const knownTopics: [string, string][] = [
    ['prince2', 'PRINCE2'],
    ['agile', 'Agile'],
    ['scrum', 'Scrum'],
    ['kanban', 'Kanban'],
    ['six sigma', 'Six Sigma'],
    ['pmp', 'PMP'],
    ['waterfall', 'Waterfall'],
    ['matrix', 'Matrices'],
    ['calculus', 'Calculus'],
    ['algebra', 'Algebra'],
    ['physics', 'Physics'],
    ['chemistry', 'Chemistry'],
    ['biology', 'Biology'],
    ['economics', 'Economics'],
    ['statistics', 'Statistics'],
  ]
  for (const [key, label] of knownTopics) {
    if (q.includes(key)) return label
  }
  return null
}

export async function orchestrate(input: OrchestratorInput): Promise<OrchestratorOutput> {
  const { projectId, question, history, context, pdfChunks, mode = 'exam' } = input
  const startTime = Date.now()

  // Load learner profile
  const profile = await getLearnerProfile(projectId)
  const profileContext = profileToPromptContext(profile)

  // Handle pure conversational messages
  if (isConversational(question)) {
    const result = await chat([
      {
        role: 'system',
        content: `You are LearnOS, a warm and encouraging adaptive tutor.
${profileContext}
${context ? `Study materials context:\n${context.slice(0, 500)}` : ''}
Be friendly and brief. If the student wants to learn something specific, ask them what topic to start with.`,
      },
      ...history.slice(-6),
      { role: 'user', content: question },
    ])

    return {
      answer: result.answer,
      provider: result.provider,
      mode: 'chat',
      topic: 'general',
      expertsUsed: [],
      hasExploreContent: false,
    }
  }

  // Extract topic quickly
  const topic = extractQuickTopic(question) || question.slice(0, 60)

  // Build the teaching prompt
  const hasContext = context && context.length > 100
  const includeExplore = mode === 'explore'

  const dyslexiaHint = profile.dyslexia_mode
    ? 'FORMATTING: Student has dyslexia. Short sentences only. Bold every key term. Bullet points for all lists. Concrete example before any abstract rule.'
    : ''

  const paceHint = profile.pace === 'slow'
    ? 'PACE: Teach one concept at a time. Be very thorough.'
    : profile.pace === 'fast'
    ? 'PACE: Student learns fast. Be concise and go deeper.'
    : ''

  const systemPrompt = `You are LearnOS, an expert adaptive tutor specialising in helping students pass exams.

${dyslexiaHint}
${paceHint}
${profileContext}

YOUR PRIMARY JOB: Teach the student what they need to know to answer this in an exam.

CRITICAL RULES:
1. If study materials are provided below, USE THEM as your primary source. Quote specific concepts, processes, and definitions FROM the materials.
2. Structure your answer for exam success: definition → key points → what to write in the exam
3. Use **bold** for every key term
4. Use bullet points for lists
5. Be specific — name the exact principles, processes, themes, or steps from the materials
6. After the exam answer, add ONE memorable real-world analogy to make it stick
${includeExplore ? '7. Add a section "## 🌍 Real World Applications" with 2-3 concrete examples from different industries' : '7. End with: "💡 Type \'explore\' to see real-world applications of this topic"'}

CONVERSATION HISTORY CONTEXT: Use previous messages to understand what the student already knows and build on it. Do not repeat things already taught.`

  const recentHistory = history.slice(-10)

  const userPrompt = `Student question: "${question}"

${hasContext ? `STUDY MATERIALS (USE THESE AS PRIMARY SOURCE):
${context}

Answer based primarily on these materials. If the materials don't cover something, say so clearly.` : `No study materials uploaded yet for this project. Answer from general knowledge but encourage the student to upload their course materials for more specific help.`}`

  const result = await chat([
    { role: 'system', content: systemPrompt },
    ...recentHistory,
    { role: 'user', content: userPrompt },
  ])

  const duration = Date.now() - startTime

  await logEvent('chat', 'ORCHESTRATOR_COMPLETE', {
    topic,
    mode,
    durationMs: duration,
    hasContext,
    contextLength: context?.length || 0,
    chunkCount: pdfChunks.length,
  }, projectId)

  await incrementSession(projectId)

  return {
    answer: result.answer,
    provider: result.provider,
    mode,
    topic,
    expertsUsed: ['📚 Exam Specialist', '🔍 Course Materials', '💡 Real-World Expert'],
    hasExploreContent: mode !== 'explore',
  }
}