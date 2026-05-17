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

// Only pure greetings skip teaching flow
function isConversational(question: string): boolean {
  const q = question.toLowerCase().trim()
  const greetings = ['hi', 'hello', 'hey', 'thanks', 'thank you', 'ok', 'okay', 'great', 'got it', 'understood', 'cool', 'nice', 'perfect', 'awesome', 'good', 'yes', 'no', 'yep', 'nope']
  if (q.split(' ').length <= 2 && greetings.some(g => q === g || q.startsWith(g + ' '))) return true

  // Anything requesting teaching, explanation, or content is NOT conversational
  const teachingKeywords = ['teach', 'learn', 'explain', 'what is', 'what are', 'what was', 'how does', 'how do', 'help me', 'tell me', 'describe', 'define', 'show me', 'give me', 'start', 'begin', 'lesson', 'course', 'exam', 'quiz', 'test', 'study', 'understand', 'practice', 'master', 'chapter', 'topic', 'concept', 'principle', 'theme', 'process', 'next', 'continue', 'more', 'explore', 'previous', 'last', 'progress', 'level', 'results', 'from scratch', 'day 1', 'overview', 'summary', 'recap', 'review', 'which', 'who', 'when', 'where', 'why']
  if (teachingKeywords.some(kw => q.includes(kw))) return false

  // Short questions that aren't greetings go to teaching
  if (q.split(' ').length <= 4) return false

  return false
}

// Extract clean topic name — never returns raw questions
function extractCleanTopic(question: string, lastTopic: string | null, context: string): string {
  const q = question.toLowerCase().trim()

  // Reference to previous topic
  const prevRefs = ['previous', 'last topic', 'that topic', 'just taught', 'what you taught', 'same topic']
  if (lastTopic && prevRefs.some(p => q.includes(p))) return lastTopic

  // Explore = same topic
  if (q === 'explore' || q.startsWith('explore ')) return lastTopic || 'General'

  // Continuation phrases
  const continuationPhrases = ['what next', 'next step', 'continue', 'go on', 'and then', 'tell me more', 'next lesson', 'next topic', 'what about next', 'carry on']
  if (lastTopic && continuationPhrases.some(p => q.includes(p))) return lastTopic

  // Meta questions about progress/level — not a new topic
  const metaQuestions = ['what did we cover', 'what topics', 'which topic', 'what level', 'my progress', 'what have i learned', 'quiz results', 'start fresh', 'from scratch', 'day 1', 'day one', 'master prince', 'master the', 'help me master', 'help me learn']
  if (metaQuestions.some(p => q.includes(p))) return lastTopic || 'General'

  // Known subject areas — always prefer these
  const subjectMap: [string, string][] = [
    // PRINCE2 specific
    ['starting up a project', 'Starting Up a Project'],
    ['initiating a project', 'Initiating a Project'],
    ['directing a project', 'Directing a Project'],
    ['controlling a stage', 'Controlling a Stage'],
    ['managing product delivery', 'Managing Product Delivery'],
    ['managing a stage boundary', 'Managing a Stage Boundary'],
    ['closing a project', 'Closing a Project'],
    ['business case', 'Business Case'],
    ['risk theme', 'Risk Theme'],
    ['quality theme', 'Quality Theme'],
    ['plans theme', 'Plans Theme'],
    ['progress theme', 'Progress Theme'],
    ['change theme', 'Change Theme'],
    ['organization theme', 'Organization Theme'],
    ['moscow', 'MoSCoW Prioritization'],
    ['timebox', 'Timeboxing'],
    ['retrospective', 'Retrospectives'],
    ['lean startup', 'Lean Startup'],
    ['minimum viable', 'Minimum Viable Product'],
    ['work package', 'Work Packages'],
    ['product backlog', 'Product Backlog'],
    ['agilometer', 'Agilometer'],
    ['kanban', 'Kanban'],
    ['sprint', 'Sprints'],
    ['scrum', 'Scrum'],
    ['burn-down', 'Burn-down Charts'],
    ['burn-up', 'Burn-up Charts'],
    ['prince2 agile', 'PRINCE2 Agile'],
    ['prince2', 'PRINCE2'],
    ['agile', 'Agile Methods'],
    // General subjects
    ['six sigma', 'Six Sigma'],
    ['pmp', 'PMP'],
    ['waterfall', 'Waterfall'],
    ['matrix', 'Matrices'],
    ['calculus', 'Calculus'],
    ['algebra', 'Algebra'],
    ['trigonometry', 'Trigonometry'],
    ['physics', 'Physics'],
    ['chemistry', 'Chemistry'],
    ['biology', 'Biology'],
    ['economics', 'Economics'],
    ['statistics', 'Statistics'],
    ['machine learning', 'Machine Learning'],
    ['neural network', 'Neural Networks'],
    ['data science', 'Data Science'],
    ['python', 'Python'],
    ['javascript', 'JavaScript'],
  ]

  for (const [key, label] of subjectMap) {
    if (q.includes(key)) return label
  }

  // If we have PDF context, try to extract topic from the first heading in context
  if (context && context.length > 50) {
    const headingMatch = context.match(/\b([A-Z][a-zA-Z\s]{3,40})\b/)
    if (headingMatch) {
      const extracted = headingMatch[1].trim()
      if (extracted.split(' ').length <= 6) return extracted
    }
  }

  // Keep last topic if question is vague
  if (lastTopic && q.split(' ').length <= 6) return lastTopic

  // Fallback: never return raw question — return generic or last topic
  return lastTopic || 'General'
}

// Build a readable summary of what was taught recently
function buildTaughtSummary(history: ChatMessage[]): string {
  const aiMessages = history.filter(m => m.role === 'assistant').slice(-6)
  if (aiMessages.length === 0) return 'Nothing taught yet — this is the first lesson.'

  // Pull first meaningful line from each AI response
  const summaries = aiMessages
    .map(m => {
      const lines = m.content.split('\n').map(l => l.repl