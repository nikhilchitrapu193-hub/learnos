// lib/spaced-repetition.ts

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy'

export function calculateNextReview(
  rating: ReviewRating,
  timesReviewed: number,
  currentConfidence: number
): { nextReview: Date; newConfidence: number } {
  const now = new Date()
  let intervalDays = 1
  let newConfidence = currentConfidence

  switch (rating) {
    case 'again':
      intervalDays = 0.007
      newConfidence = Math.max(0, currentConfidence - 20)
      break
    case 'hard':
      intervalDays = 1
      newConfidence = Math.max(0, currentConfidence - 5)
      break
    case 'good':
      intervalDays = Math.max(1, timesReviewed * 1.5)
      newConfidence = Math.min(100, currentConfidence + 10)
      break
    case 'easy':
      intervalDays = Math.max(3, timesReviewed * 2.5)
      newConfidence = Math.min(100, currentConfidence + 20)
      break
  }

  const nextReview = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000)
  return { nextReview, newConfidence }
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

// Returns concepts that are consistently weak — wrong more than right after 3+ reviews
export function getWeakPatterns(concepts: any[]): string[] {
  return concepts
    .filter(c => c.times_reviewed >= 3 && c.times_wrong > c.times_correct)
    .sort((a, b) => b.times_wrong - a.times_wrong)
    .map(c => c.concept_name)
}