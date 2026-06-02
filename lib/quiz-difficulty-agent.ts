// lib/quiz-difficulty-agent.ts
// Dynamically adjusts quiz question difficulty based on student performance.
// Uses a modified Elo-style rating system per topic + overall exam readiness.
//
// HOW TO WIRE INTO app/api/quiz/route.ts:
//   1. Import:
//      import { runQuizDifficultyAgent, QuizConfig } from './quiz-difficulty-agent'
//   2. Before generating quiz questions, call:
//      const config = await runQuizDifficultyAgent({ projectId, topic, history, profile, recentScores })
//   3. Pass config.difficultyLevel and config.questionTypes into your quiz prompt.
//   4. After student answers, call:
//      updateDifficultyRating(topic, wasCorrect, currentRating)
//      and persist the new rating in Supabase learner_profiles or a new quiz_ratings table.

import { chat } from './ai'
import { LearnerProfile } from './learner-profile'

// -- Types ---------------------------------------------------------------------

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5
// 1 = recall basics, 2 = understand, 3 = apply, 4 = analyse, 5 = evaluate/synthesise
// Maps to Bloom's Taxonomy levels

export type QuestionType =
  | 'definition'          // "What is X?"
  | 'application'         // "In this scenario, which tool would you use?"
  | 'compare_contrast'    // "How does X differ from Y?"
  | 'order_steps'         // "Put these steps in the correct order"
  | 'trap_question'       // Common exam trap / misconception test
  | 'case_study'          // Mini scenario requiring multi-step reasoning
  | 'fill_blank'          // "The __ diagram shows cause-and-effect relationships"

export type QuizConfig = {
  topic: string
  difficultyLevel: DifficultyLevel
  questionTypes: QuestionType[]
  numQuestions: number
  timeBoxMinutes: number
  systemPromptAddition: string   // inject this into the quiz generation prompt
  adaptationReason: string       // human-readable: why this difficulty was chosen
  topicRating: number            // current Elo-style rating for this topic (100-2000)
}

export type QuizDifficultyInput = {
  projectId: string
  topic: string
  profile: LearnerProfile
  recentScores: { topic: string; correct: number; total: number; timestamp: number }[]
  consecutiveCorrect?: number
  consecutiveWrong?: number
  currentRating?: number         // pass from DB if available
}

// -- Elo-style rating system ---------------------------------------------------
// Rating range: 100 (total beginner) -> 2000 (mastered)
// Starting rating: 800

const BASE_RATING = 800
const K_FACTOR = 64   // how fast rating changes (higher = faster adaptation)

export function updateDifficultyRating(
  wasCorrect: boolean,
  currentRating: number,
  difficulty: DifficultyLevel
): number {
  // Expected score: harder questions are worth more when you get them right
  const expectedScore = 1 / (1 + Math.pow(10, (difficulty * 200 - currentRating) / 400))
  const actualScore = wasCorrect ? 1 : 0
  const newRating = currentRating + K_FACTOR * (actualScore - expectedScore)
  return Math.round(Math.min(2000, Math.max(100, newRating)))
}

// -- Map rating to difficulty level -------------------------------------------

function ratingToDifficulty(rating: number): DifficultyLevel {
  if (rating < 500)  return 1
  if (rating < 800)  return 2
  if (rating < 1100) return 3
  if (rating < 1500) return 4
  return 5
}

// -- Compute score trend from recent attempts ----------------------------------

function computeScoreTrend(
  recentScores: QuizDifficultyInput['recentScores'],
  topic: string
): { recentAccuracy: number; trend: 'improving' | 'declining' | 'stable' } {
  const topicScores = recentScores
    .filter(s => s.topic.toLowerCase() === topic.toLowerCase())
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5)

  if (topicScores.length < 2) {
    const accuracy = topicScores[0]
      ? topicScores[0].correct / Math.max(topicScores[0].total, 1)
      : 0.5
    return { recentAccuracy: accuracy, trend: 'stable' }
  }

  const recent = topicScores[0].correct / topicScores[0].total
  const older  = topicScores[topicScores.length - 1].correct / topicScores[topicScores.length - 1].total

  const trend = recent > older + 0.1
    ? 'improving'
    : recent < older - 0.1
    ? 'declining'
    : 'stable'

  return { recentAccuracy: recent, trend }
}

// -- Select question types for the given difficulty ---------------------------

function selectQuestionTypes(
  level: DifficultyLevel,
  profile: LearnerProfile
): QuestionType[] {
  const typesByLevel: Record<DifficultyLevel, QuestionType[]> = {
    1: ['definition', 'fill_blank'],
    2: ['definition', 'application', 'fill_blank'],
    3: ['application', 'compare_contrast', 'order_steps'],
    4: ['compare_contrast', 'trap_question', 'case_study'],
    5: ['trap_question', 'case_study', 'compare_contrast'],
  }

  let types = [...typesByLevel[level]]

  // Dyslexia mode: avoid fill_blank (harder to parse visually)
  if (profile.dyslexia_mode) {
    types = types.filter(t => t !== 'fill_blank')
    if (!types.includes('definition')) types.unshift('definition')
  }

  return types
}

// -- Build system prompt addition ---------------------------------------------

function buildQuizPromptAddition(
  config: Omit<QuizConfig, 'systemPromptAddition' | 'adaptationReason'>
): string {
  const bloomLabels: Record<DifficultyLevel, string> = {
    1: 'RECALL - test whether student can remember basic definitions and facts',
    2: 'UNDERSTAND - test whether student can explain concepts in their own words',
    3: 'APPLY - test whether student can use concepts in new scenarios',
    4: 'ANALYSE - test whether student can break down complex problems and spot patterns',
    5: 'EVALUATE - test whether student can justify choices, catch traps, and synthesise knowledge',
  }

  const typesDescription = config.questionTypes.map(t => {
    const descriptions: Record<QuestionType, string> = {
      definition: 'At least one "what is / define" question',
      application: 'At least one "in this situation, you would..." scenario question',
      compare_contrast: 'At least one question comparing two concepts',
      order_steps: 'At least one "put in correct order" or "which comes first" question',
      trap_question: 'At least one question targeting a common misconception or exam trap',
      case_study: 'At least one mini scenario (3-4 sentences) requiring multi-step reasoning',
      fill_blank: 'At least one fill-in-the-blank question',
    }
    return descriptions[t]
  }).join('\n')

  return `QUIZ DIFFICULTY CONFIG:
Bloom's Level ${config.difficultyLevel}: ${bloomLabels[config.difficultyLevel]}
Student rating for this topic: ${config.topicRating}/2000
Question types to include:
${typesDescription}

QUIZ RULES:
- Generate exactly ${config.numQuestions} questions
- Each question must have exactly 4 answer options (A, B, C, D)
- Only one answer is correct - no trick "all of the above" unless at level 4-5
- Distractors must be plausible (not obviously wrong)
- At level 4-5, include at least one "trap" where a common mistake leads to a wrong answer
- Explain why each wrong answer is wrong after the student answers
- Time estimate for this quiz: ${config.timeBoxMinutes} minutes`
}

// -- Main export ---------------------------------------------------------------

export async function runQuizDifficultyAgent(input: QuizDifficultyInput): Promise<QuizConfig> {
  const {
    topic,
    profile,
    recentScores,
    consecutiveCorrect = 0,
    consecutiveWrong = 0,
    currentRating = BASE_RATING,
  } = input

  const { recentAccuracy, trend } = computeScoreTrend(recentScores, topic)

  // Adjust rating based on consecutive streaks (fast adaptation)
  let adjustedRating = currentRating
  if (consecutiveCorrect >= 3) adjustedRating = Math.min(2000, currentRating + 80)
  if (consecutiveWrong >= 3)   adjustedRating = Math.max(100,  currentRating - 80)

  let difficultyLevel = ratingToDifficulty(adjustedRating)

  // Override based on trend
  if (trend === 'declining' && difficultyLevel > 1) {
    difficultyLevel = (difficultyLevel - 1) as DifficultyLevel
  }
  if (trend === 'improving' && recentAccuracy > 0.85 && difficultyLevel < 5) {
    difficultyLevel = (difficultyLevel + 1) as DifficultyLevel
  }

  // Exam date urgency: push harder if exam is soon and student is doing well
  if (profile.exam_date && recentAccuracy > 0.7) {
    const daysToExam = Math.ceil(
      (new Date(profile.exam_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    )
    if (daysToExam <= 14 && difficultyLevel < 4) {
      difficultyLevel = Math.min(5, difficultyLevel + 1) as DifficultyLevel
    }
  }

  const questionTypes = selectQuestionTypes(difficultyLevel, profile)

  // Number of questions scales with difficulty (harder = fewer, deeper questions)
  const numQuestions = difficultyLevel <= 2 ? 8 : difficultyLevel <= 3 ? 6 : 4
  const timeBoxMinutes = difficultyLevel <= 2 ? 10 : difficultyLevel <= 3 ? 12 : 15

  const adaptationReason = [
    `Topic rating: ${adjustedRating}/2000`,
    trend !== 'stable' ? `Trend: ${trend}` : '',
    consecutiveCorrect >= 3 ? `${consecutiveCorrect} correct in a row - bumped up` : '',
    consecutiveWrong >= 3   ? `${consecutiveWrong} wrong in a row - eased down` : '',
  ].filter(Boolean).join('. ')

  const baseConfig = {
    topic,
    difficultyLevel,
    questionTypes,
    numQuestions,
    timeBoxMinutes,
    topicRating: adjustedRating,
  }

  const systemPromptAddition = buildQuizPromptAddition(baseConfig)

  return {
    ...baseConfig,
    systemPromptAddition,
    adaptationReason,
  }
}
