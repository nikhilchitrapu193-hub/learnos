// lib/spaced-repetition.ts

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy'

export type WrongQuestion = {
  question: string
  user_answer: string
  correct_answer: string
  explanation?: string
  timestamp: string
  topic: string
}

export function calculateNextReview(
  rating: ReviewRating,
  timesReviewed: number,
  currentConfidence: number
): { nextReview: Date; newConfidence: number } {
  const now = new Date()
  let intervalDays = 1
  let newConfidence = currentConfidence

  // Quiz-mode spaced repetition intervals (not flashcard mode)
  // 'again' = wrong answer: review tomorrow
  // 'hard'  = barely passed: review in 2 days
  // 'good'  = passed well: review in 3-7 days (grows with streak)
  // 'easy'  = perfect score: review in 7-14 days (grows with streak)
  switch (rating) {
    case 'again':
      intervalDays = 1  // review tomorrow - wrong answers need next-day revision
      newConfidence = Math.max(0, currentConfidence - 20)
      break
    case 'hard':
      intervalDays = 2
      newConfidence = Math.max(0, currentConfidence - 5)
      break
    case 'good':
      intervalDays = Math.max(3, timesReviewed * 1.5)
      newConfidence = Math.min(100, currentConfidence + 10)
      break
    case 'easy':
      intervalDays = Math.max(7, timesReviewed * 2.5)
      newConfidence = Math.min(100, currentConfidence + 20)
      break
  }

  const nextReview = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000)
  return { nextReview, newConfidence }
}

// Compute spaced repetition rating from quiz accuracy
// Used to update topic_performance after a quiz
export function quizAccuracyToRating(
  correct: number,
  total: number
): ReviewRating {
  const pct = total === 0 ? 0 : correct / total
  if (pct >= 0.9) return 'easy'
  if (pct >= 0.7) return 'good'
  if (pct >= 0.5) return 'hard'
  return 'again'
}

// Format wrong questions for AI context injection
// Returns a compact string under 400 tokens for a single topic
export function formatWrongQuestionsForContext(
  wrongQuestions: WrongQuestion[],
  topic: string,
  limit = 5
): string {
  if (!wrongQuestions || wrongQuestions.length === 0) return ''

  const recent = wrongQuestions
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit)

  const lines = recent.map(q =>
    `Q: "${q.question.slice(0, 100)}"\nStudent answered: "${q.user_answer}" | Correct: "${q.correct_answer}"`
  ).join('\n\n')

  return `WRONG ANSWERS FOR "${topic}" (${recent.length} of ${wrongQuestions.length} total wrong):\n${lines}`
}

export function getMasteryLabel(score: number): string {
  if (score >= 80) return 'Mastered'
  if (score >= 60) return 'Practicing'
  if (score >= 30) return 'Learning'
  return 'Beginner'
}

export function getMasteryColor(score: number): string {
  if (score >= 80) return '#22c55e'
  if (score >= 60) return '#3b82f6'
  if (score >= 30) return '#f59e0b'
  return '#ef4444'
}

export function getProgressPercent(correct: number, total: number): number {
  if (total === 0) return 0
  return Math.round((correct / total) * 100)
}

export function getWeakPatterns(concepts: any[]): string[] {
  return concepts
    .filter(c => c.times_reviewed >= 3 && c.times_wrong > c.times_correct)
    .sort((a, b) => b.times_wrong - a.times_wrong)
    .map(c => c.topic_name || c.concept_name)
}
