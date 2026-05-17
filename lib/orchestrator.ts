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
  lastTopic?: string | null
}

export type OrchestratorOutput = {
  answer: string
  provider: string
  mode: TeachingMode
  topic: string
  expertsUsed: string[]
  hasExploreContent: boolean
}

function isConversational(question: string): boolean {
  const q = question.toLowerCase().trim()
  const greetings = ['hi', 'hello', 'hey', 'thanks', 'thank you', 'ok', 'okay', 'great', 'got it', 'understood', 'cool', 'nice', 'perfect', 'awesome']
  if (q.split(' ').length <= 2 && greetings.some(g => q.startsWith(g))) return true
  const teachingKeywords = ['teach', 'learn', 'explain', 'what is', 'what are', 'how does', 'help me', 'tell me', 'describe', 'define', 'show me', 'give me', 'start', 'begin', 'lesson', 'course', 'exam', 'quiz', 'test', 'study', 'understand', 'practice', 'master', 'chapter', 'topic', 'concept', 'principle', 'theme', 'process', 'next', 'continue', 'more', 'explore', 'previous', 'last', 'progress', 'level', 'results']
  if (teachingKeywords.some(kw => q.includes(kw))) return false
  return false
}

function extractQuickTopic(question: string, lastTopic: string | null): string {
  const q = question.toLowerCase()

  // If question references "previous topic" or "last topic", use the last known topic
  if (lastTopic && (q.includes('previous') || q.includes('last topic') || q.includes('that topic') || q.includes('just taught'))) {
    return lastTopic
  }

  const knownTopics: [string, string][] = [
    ['prince2', 'PRINCE2'], ['agile', 'Agile'], ['scrum', 'Scrum'],
    ['kanban', 'Kanban'], ['six sigma', 'Six Sigma'], ['pmp', 'PMP'],
    ['waterfall', 'Waterfall'], ['matrix', 'Matrices'], ['calculus', 'Calculus'],
    ['algebra', 'Algebra'], ['physics', 'Physics'], ['chemistry', 'Chemistry'],
    ['biology', 'Biology'], ['economics', 'Economics'], ['statistics', 'Statistics'],
  ]
  for (const [key, label] of knownTopics) {
    if (q.includes(key)) return label
  }

  // For continuation questions, keep the last topic
  const continuationPhrases = ['what next', 'next step', 'continue', 'go on', 'what about', 'and then', 'tell me more']
  if (lastTopic && continuationPhrases.some(p => q.includes(p))) return lastTopic

  return question.slice(0, 60)
}

// Summarise what has been taught so far from history
function buildTaughtSummary(history: ChatMessage[]): string {
  const aiMessages = history.filter(m => m.role === 'assistant').slice(-5)
  if (aiMessages.length === 0) return 'Nothing taught yet — this is the first message.'

  // Extract first line of each AI message as a topic summary
  const topics = aiMessages
    .map(m => m.content.split('\n')[0].replace(/[#*]/g, '').trim())
    .filter(t => t.length > 5)
    .slice(-3)

  return topics.length > 0
    ? `Recently covered: ${topics.join(' → ')}`
    : 'Some topics have been covered — see conversation history.'
}

export async function orchestrate(input: OrchestratorInput): Promise<OrchestratorOutput> {
  const { projectId, question, history, context, pdfChunks, mode = 'exam', lastTopic = null } = input
  const startTime = Date.now()

  const profile = await getLearnerProfile(projectId)
  const profileContext = profileToPromptContext(profile)

  // Pure conversational handling
  if (isConversational(question)) {
    const result = await chat([
      {
        role: 'system',
        content: `You are LearnOS, a warm and encouraging adaptive tutor.
${profileContext}
Be friendly and brief. Build on what has already been discussed.`,
      },
      ...history.slice(-6),
      { role: 'user', content: question },
    ])
    return {
      answer: result.answer,
      provider: result.provider,
      mode: 'chat',
      topic: lastTopic || 'general',
      expertsUsed: [],
      hasExploreContent: false,
    }
  }

  const topic = extractQuickTopic(question, lastTopic)
  const hasContext = context && context.length > 100
  const includeExplore = mode === 'explore'
  const taughtSummary = buildTaughtSummary(history)

  const dyslexiaHint = profile.dyslexia_mode
    ? 'FORMATTING: Student has dyslexia. Short sentences only. Bold every key term. Bullet points for all lists. Concrete example before abstract rule.'
    : ''

  const paceHint = profile.pace === 'slow' ? 'PACE: One concept at a time. Be thorough.'
    : profile.pace === 'fast' ? 'PACE: Concise. Student learns fast. Go deeper.'
    : ''

  const systemPrompt = `You are LearnOS, an expert adaptive tutor helping students pass exams.

${dyslexiaHint}
${paceHint}
${profileContext}

WHAT HAS BEEN TAUGHT SO FAR:
${taughtSummary}
${lastTopic ? `Last topic covered: ${lastTopic}` : 'No topics covered yet.'}

YOUR PRIMARY JOB: Teach the student what they need to know to pass their exam.

CRITICAL RULES:
1. NEVER say "please upload your course materials" — materials are already uploaded and provided below.
2. If study materials are provided, USE THEM as your PRIMARY source. Pull exact definitions, principles, and processes from them.
3. NEVER invent or hallucinate content. If something is not in the materials, say "This isn't covered in your uploaded materials, but generally..."
4. NEVER repeat what was already taught in the conversation history above.
5. For "what next", "continue", "next step" questions — build naturally on the last topic covered.
6. For "which topic did you teach me" or "what did we cover" — summarise ONLY what appears in the conversation history. Do not invent.
7. For "what is my progress" or "what level am I" — base your answer ONLY on quiz results and topics covered in this conversation. Do not invent scores.
8. Structure: **definition** → **key exam points** → **real-world analogy** (one sentence)
9. Use **bold** for key terms. Use bullet points for lists.
${includeExplore
  ? '10. Add section "## 🌍 Real World Applications" with 2-3 specific industry examples.'
  : '10. End with: "💡 Type \'explore\' to see real-world applications."'
}

${hasContext ? 'ANTI-HALLUCINATION: Only teach what is in the study materials below. If the student asks something not covered, say so.' : ''}`

  const userPrompt = `Student question: "${question}"

${hasContext
  ? `STUDY MATERIALS — USE AS PRIMARY SOURCE:
${context}

Base your answer on these materials. Quote specific concepts directly from them.`
  : `No study materials found for this query. Answer from general knowledge and note this clearly to the student.`}`

  const result = await chat([
    { role: 'system', content: systemPrompt },
    ...history.slice(-8),
    { role: 'user', content: userPrompt },
  ])

  const duration = Date.now() - startTime

  await logEvent('chat', 'ORCHESTRATOR_COMPLETE', {
    topic, mode, durationMs: duration,
    hasContext,
    contextLength: context?.length || 0,
    chunkCount: pdfChunks.length,
    lastTopic,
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
