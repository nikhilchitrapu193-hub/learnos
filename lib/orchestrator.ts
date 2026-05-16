// lib/orchestrator.ts
import { getLearnerProfile, profileToPromptContext, incrementSession } from './learner-profile'
import { buildExpertPanel, extractTopic } from './expert-panel'
import { buildExamSafeResponse } from './noise-filter'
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

export async function orchestrate(input: OrchestratorInput): Promise<OrchestratorOutput> {
  const { projectId, question, history, context, pdfChunks, mode = 'exam' } = input

  const startTime = Date.now()

  // 1. Load learner profile
  const profile = await getLearnerProfile(projectId)
  const profileContext = profileToPromptContext(profile)

  // 2. Detect if this is a simple conversational message or a teaching request
  const isSimpleChat = isConversational(question)

  if (isSimpleChat) {
    // For simple chat (greetings, follow-ups), skip expert panel
    const result = await chat([
      {
        role: 'system',
        content: buildSimpleChatPrompt(profileContext, context),
      },
      ...history,
      { role: 'user', content: question },
    ])

    return {
      answer: result.answer,
      provider: result.provider,
      mode: 'chat',
      topic: 'general',
      expertsUsed: ['General Tutor'],
      hasExploreContent: false,
    }
  }

  // 3. Extract topic from question
  const topic = await extractTopic(question, context)

  // 4. Build expert panel
  const includeExplore = mode === 'explore'
  const panel = await buildExpertPanel(topic, question, context, profile, includeExplore)

  // 5. Filter noise and build final response
  const examContent = buildExamSafeResponse(panel.examAnswer, pdfChunks, topic)

  // 6. Build final teaching response
  const finalAnswer = buildFinalResponse({
    topic,
    question,
    examContent,
    exploreContent: panel.exploreContent,
    mode,
    profile,
    context,
    panel,
  })

  // 7. Log the session
  const duration = Date.now() - startTime
  await logEvent('chat', 'ORCHESTRATOR_COMPLETE', {
    topic,
    mode,
    expertsUsed: panel.experts.map(e => e.role),
    durationMs: duration,
    hasContext: context.length > 0,
  }, projectId)

  // 8. Increment session count
  await incrementSession(projectId)

  return {
    answer: finalAnswer,
    provider: 'LearnOS Orchestrator',
    mode,
    topic,
    expertsUsed: panel.experts.map(e => `${e.emoji} ${e.name}`),
    hasExploreContent: panel.exploreContent.length > 0,
  }
}

function buildFinalResponse(params: {
  topic: string
  question: string
  examContent: string
  exploreContent: string
  mode: TeachingMode
  profile: any
  context: string
  panel: any
}): string {
  const { topic, examContent, exploreContent, mode, profile, panel } = params

  const lines: string[] = []

  // Header
  lines.push(`## 📚 ${topic}`)
  lines.push('')

  // Expert panel response
  lines.push(examContent)

  // Explore content (if in explore mode)
  if (mode === 'explore' && exploreContent) {
    lines.push('')
    lines.push('---')
    lines.push('### 🌍 Explore Further')
    lines.push('*This section goes beyond exam content — great for building deep understanding.*')
    lines.push('')
    lines.push(exploreContent)
  } else if (panel.exploreContent && mode !== 'explore') {
    // Tease explore mode
    lines.push('')
    lines.push('---')
    lines.push('💡 *Want to see how this topic applies in the real world? Type **"explore"** to unlock deeper expert insights.*')
  }

  // Dyslexia-friendly summary
  if (profile.dyslexia_mode) {
    lines.push('')
    lines.push('---')
    lines.push('### 🎯 Key Points to Remember')
    lines.push(buildKeyPoints(examContent))
  }

  return lines.join('\n')
}

function buildKeyPoints(content: string): string {
  // Extract sentences that look like key facts
  const sentences = content
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 20 && s.length < 150)
    .slice(0, 5)

  return sentences.map(s => `• ${s}`).join('\n')
}

function buildSimpleChatPrompt(profileContext: string, context: string): string {
  return `You are LearnOS, an expert adaptive tutor. Be conversational, warm, and encouraging.

${profileContext}

${context ? `Study materials available:\n${context}` : 'No study materials uploaded yet.'}

Keep responses concise and friendly. If the student asks to learn something, encourage them to ask a specific question so you can teach them properly.`
}

function isConversational(question: string): boolean {
  const conversationalPatterns = [
    /^(hi|hello|hey|thanks|thank you|ok|okay|yes|no|sure|got it|understood)/i,
    /^(what do you think|how are you|tell me more|continue|go on|next)/i,
    /\?$/.test(question) && question.split(' ').length < 5 ? true : false,
  ]

  const questionLower = question.toLowerCase().trim()

  // Short messages are likely conversational
  if (question.split(' ').length < 4) return true

  return conversationalPatterns.some(p =>
    typeof p === 'boolean' ? p : p.test(questionLower)
  )
}