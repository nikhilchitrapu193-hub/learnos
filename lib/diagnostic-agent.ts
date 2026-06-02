// lib/diagnostic-agent.ts
// Detects when a student is stuck, confused, or disengaged
// and emits a SwitchSignal that orchestrator.ts uses to adapt in real time.
//
// HOW TO WIRE INTO orchestrator.ts:
//   1. Import at top:
//      import { runDiagnosticAgent, SwitchSignal } from './diagnostic-agent'
//   2. Inside orchestrate(), after building `history` and before the main chat call:
//      const signal = await runDiagnosticAgent({ history, question, profile, lastTopic })
//      Then use signal.suggestedMode, signal.reframedQuestion, signal.interventionPrompt
//      in your systemPrompt / userPrompt construction.

import { chat, ChatMessage } from './ai'
import { LearnerProfile } from './learner-profile'

// -- Types ---------------------------------------------------------------------

export type ConfusionLevel = 'none' | 'mild' | 'moderate' | 'severe'

export type SwitchSignal = {
  confusionLevel: ConfusionLevel
  triggerReason: string          // human-readable reason, logged + shown in UI
  suggestedMode: 'simplify' | 'analogy' | 'example_first' | 'step_by_step' | 'none'
  reframedQuestion: string | null // rewritten question that is easier to answer
  interventionPrompt: string      // inject this into the orchestrator system prompt
  shouldOfferBreak: boolean       // true after 3+ confused turns in a row
  confusedTurns: number           // running count of consecutive confused turns
}

export type DiagnosticInput = {
  history: ChatMessage[]
  question: string
  profile: LearnerProfile
  lastTopic: string | null
}

// -- Heuristic confusion detectors (no AI call needed) ----------------------

const CONFUSION_SIGNALS = [
  // Direct expressions
  /i (don'?t|do not) (get|understand|follow|know)/i,
  /i'?m (lost|confused|stuck|struggling|totally lost)/i,
  /what (does|do|did) (that|this|it) mean/i,
  /can you (explain|clarify|rephrase|say that again|repeat)/i,
  /i have no idea/i,
  /this (makes|doesn'?t make) (no |any )?sense/i,
  /huh\?|what\?|sorry\?/i,
  // Repeated same question (handled via history scan)
  /same (question|thing) again/i,
  /still (don'?t|not) (get|understand)/i,
  // Frustration markers
  /this is (too hard|too difficult|confusing|overwhelming)/i,
  /give up|too much|brain (full|overload)/i,
]

const MILD_CONFUSION_SIGNALS = [
  /not sure (if|about|how)/i,
  /could you (give|show) (me )?(an? )?example/i,
  /what does .{1,30} mean/i,
  /can you (break|simplify|slow down)/i,
  /another (way|example|analogy)/i,
]

function detectHeuristicConfusion(question: string): {
  level: ConfusionLevel
  reason: string
} {
  for (const pattern of CONFUSION_SIGNALS) {
    if (pattern.test(question)) {
      return { level: 'moderate', reason: `Student expressed confusion: matched "${pattern.source}"` }
    }
  }
  for (const pattern of MILD_CONFUSION_SIGNALS) {
    if (pattern.test(question)) {
      return { level: 'mild', reason: `Student asked for clarification: matched "${pattern.source}"` }
    }
  }
  return { level: 'none', reason: '' }
}

// Count how many consecutive confused turns appear at the end of history
function countConsecutiveConfusedTurns(history: ChatMessage[]): number {
  const userMessages = history
    .filter(m => m.role === 'user')
    .map(m => m.content)
    .slice(-6) // last 6 user turns

  let count = 0
  for (let i = userMessages.length - 1; i >= 0; i--) {
    const isConfused = CONFUSION_SIGNALS.some(p => p.test(userMessages[i])) ||
                       MILD_CONFUSION_SIGNALS.some(p => p.test(userMessages[i]))
    if (isConfused) count++
    else break
  }
  return count
}

// -- AI-powered deep diagnosis (called only when heuristics fire) -------------

async function deepDiagnose(
  question: string,
  history: ChatMessage[],
  topic: string | null,
  profile: LearnerProfile
): Promise<{ confusionLevel: ConfusionLevel; reframedQuestion: string | null }> {
  const recentHistory = history.slice(-6)
  const historyText = recentHistory
    .map(m => `${m.role.toUpperCase()}: ${m.content.slice(0, 200)}`)
    .join('\n')

  const result = await chat([
    {
      role: 'system',
      content: `You are a diagnostic specialist AI. Analyse a student's confusion level and output ONLY JSON.
Output format (strict JSON, no markdown):
{
  "confusionLevel": "mild" | "moderate" | "severe",
  "reframedQuestion": "<simpler rewrite of their question, or null if not needed>",
  "misunderstanding": "<one sentence: what specific concept the student is confused about>"
}`,
    },
    {
      role: 'user',
      content: `Topic: ${topic || 'unknown'}
Student level: ${profile.detected_level || profile.self_reported_level || 'unknown'}
Learning style: ${profile.learning_style}

Recent conversation:
${historyText}

Current question: "${question}"

Diagnose confusion level and reframe the question if needed.`,
    },
  ])

  try {
    const clean = result.answer.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean)
    return {
      confusionLevel: parsed.confusionLevel || 'mild',
      reframedQuestion: parsed.reframedQuestion || null,
    }
  } catch {
    return { confusionLevel: 'mild', reframedQuestion: null }
  }
}

// -- Strategy selector ---------------------------------------------------------

function selectStrategy(
  level: ConfusionLevel,
  profile: LearnerProfile
): SwitchSignal['suggestedMode'] {
  if (level === 'none') return 'none'

  // Honour existing learning style preference
  if (profile.learning_style === 'example-first') return 'example_first'
  if (profile.learning_style === 'analogy-based') return 'analogy'

  if (level === 'mild') return 'example_first'
  if (level === 'moderate') return profile.dyslexia_mode ? 'step_by_step' : 'analogy'
  if (level === 'severe') return 'simplify'
  return 'none'
}

function buildInterventionPrompt(
  level: ConfusionLevel,
  mode: SwitchSignal['suggestedMode'],
  topic: string | null,
  profile: LearnerProfile
): string {
  if (level === 'none') return ''

  const base = `WARN: DIAGNOSTIC ALERT: Student is ${level}ly confused about "${topic || 'current topic'}".`

  const strategies: Record<SwitchSignal['suggestedMode'], string> = {
    none: '',
    simplify: `${base}
INTERVENTION - SIMPLIFY MODE:
- Drop ALL jargon. Use only plain language a 12-year-old would understand.
- Reduce this topic to ONE single core idea. Nothing else.
- Use a concrete physical-world analogy (not abstract).
- Ask ONE yes/no comprehension check at the end.
- Maximum 150 words.`,

    analogy: `${base}
INTERVENTION - ANALOGY MODE:
- Start with: "Let me try a completely different angle..."
- Lead with a vivid real-world analogy BEFORE any definitions.
- The analogy must relate to: ${profile.interest_anchors?.join(', ') || 'everyday life'}.
- Only after the analogy, introduce the formal concept.
- End: "Does that framing make it clearer?"`,

    example_first: `${base}
INTERVENTION - EXAMPLE FIRST MODE:
- Start with a concrete worked example immediately - no preamble.
- Walk through it step by step, naming which part maps to which concept.
- THEN state the general rule/definition.
- Use numbers, names, or a mini scenario - make it vivid.`,

    step_by_step: `${base}
INTERVENTION - STEP-BY-STEP MODE:
- Break this topic into numbered micro-steps (1, 2, 3...).
- Cover only ONE step per paragraph.
- After each step ask: "With me so far? (yes/no)"
- Use bullet sub-points under each step for dyslexia-friendly formatting.
- Bold every new term.`,
  }

  return strategies[mode] || ''
}

// -- Main export ---------------------------------------------------------------

export async function runDiagnosticAgent(input: DiagnosticInput): Promise<SwitchSignal> {
  const { history, question, profile, lastTopic } = input

  // Step 1: Fast heuristic check (no AI call)
  const heuristic = detectHeuristicConfusion(question)
  const confusedTurns = countConsecutiveConfusedTurns(history)

  // No confusion detected - return early, zero cost
  if (heuristic.level === 'none' && confusedTurns === 0) {
    return {
      confusionLevel: 'none',
      triggerReason: '',
      suggestedMode: 'none',
      reframedQuestion: null,
      interventionPrompt: '',
      shouldOfferBreak: false,
      confusedTurns: 0,
    }
  }

  // Step 2: Deep AI diagnosis (only fires when heuristics detected confusion)
  let confusionLevel = heuristic.level
  let reframedQuestion: string | null = null

  if (heuristic.level !== 'none' || confusedTurns >= 2) {
    const deep = await deepDiagnose(question, history, lastTopic, profile)
    confusionLevel = deep.confusionLevel
    reframedQuestion = deep.reframedQuestion
  }

  // Escalate to severe if student has been confused for 3+ turns
  if (confusedTurns >= 3) confusionLevel = 'severe'

  const suggestedMode = selectStrategy(confusionLevel, profile)
  const interventionPrompt = buildInterventionPrompt(confusionLevel, suggestedMode, lastTopic, profile)

  return {
    confusionLevel,
    triggerReason: heuristic.reason || `${confusedTurns} consecutive confused turns`,
    suggestedMode,
    reframedQuestion,
    interventionPrompt,
    shouldOfferBreak: confusedTurns >= 3,
    confusedTurns,
  }
}
