// tests/unit/spaced-repetition.test.ts
import { describe, it, expect } from 'vitest'
import { calculateNextReview, quizAccuracyToRating, getMasteryLabel } from '@/lib/spaced-repetition'

// -----------------------------------------------------------------------
// calculateNextReview
// -----------------------------------------------------------------------
describe('calculateNextReview', () => {
  const BASE_CONFIDENCE = 50

  it('again: schedules review for tomorrow and drops confidence by 20', () => {
    const before = Date.now()
    const { nextReview, newConfidence } = calculateNextReview('again', 3, BASE_CONFIDENCE)
    const msAhead = nextReview.getTime() - before
    const daysAhead = msAhead / (24 * 60 * 60 * 1000)
    expect(daysAhead).toBeGreaterThanOrEqual(0.99)
    expect(daysAhead).toBeLessThan(1.1)
    expect(newConfidence).toBe(30)
  })

  it('hard: schedules in 2 days and drops confidence by 5', () => {
    const before = Date.now()
    const { nextReview, newConfidence } = calculateNextReview('hard', 3, BASE_CONFIDENCE)
    const daysAhead = (nextReview.getTime() - before) / (24 * 60 * 60 * 1000)
    expect(daysAhead).toBeGreaterThanOrEqual(1.99)
    expect(daysAhead).toBeLessThan(2.1)
    expect(newConfidence).toBe(45)
  })

  it('good: interval grows with timesReviewed (min 3 days)', () => {
    const { nextReview: r1 } = calculateNextReview('good', 1, BASE_CONFIDENCE)
    const { nextReview: r5 } = calculateNextReview('good', 5, BASE_CONFIDENCE)
    const days1 = (r1.getTime() - Date.now()) / (24 * 60 * 60 * 1000)
    const days5 = (r5.getTime() - Date.now()) / (24 * 60 * 60 * 1000)
    expect(days1).toBeGreaterThanOrEqual(2.9)   // min 3 days
    expect(days5).toBeGreaterThan(days1)         // grows with streak
  })

  it('good: raises confidence by 10', () => {
    const { newConfidence } = calculateNextReview('good', 2, BASE_CONFIDENCE)
    expect(newConfidence).toBe(60)
  })

  it('easy: schedules at least 7 days out', () => {
    const before = Date.now()
    const { nextReview } = calculateNextReview('easy', 1, BASE_CONFIDENCE)
    const daysAhead = (nextReview.getTime() - before) / (24 * 60 * 60 * 1000)
    expect(daysAhead).toBeGreaterThanOrEqual(6.9)
  })

  it('easy: raises confidence by 20', () => {
    const { newConfidence } = calculateNextReview('easy', 1, BASE_CONFIDENCE)
    expect(newConfidence).toBe(70)
  })

  it('confidence never goes below 0', () => {
    const { newConfidence } = calculateNextReview('again', 1, 10)
    expect(newConfidence).toBeGreaterThanOrEqual(0)
  })

  it('confidence never exceeds 100', () => {
    const { newConfidence } = calculateNextReview('easy', 1, 95)
    expect(newConfidence).toBeLessThanOrEqual(100)
  })
})

// -----------------------------------------------------------------------
// quizAccuracyToRating
// -----------------------------------------------------------------------
describe('quizAccuracyToRating', () => {
  it('90% or above = easy', () => {
    expect(quizAccuracyToRating(9, 10)).toBe('easy')
    expect(quizAccuracyToRating(10, 10)).toBe('easy')
  })

  it('70-89% = good', () => {
    expect(quizAccuracyToRating(7, 10)).toBe('good')
    expect(quizAccuracyToRating(8, 10)).toBe('good')
  })

  it('50-69% = hard', () => {
    expect(quizAccuracyToRating(5, 10)).toBe('hard')
    expect(quizAccuracyToRating(6, 10)).toBe('hard')
  })

  it('below 50% = again', () => {
    expect(quizAccuracyToRating(4, 10)).toBe('again')
    expect(quizAccuracyToRating(0, 10)).toBe('again')
  })

  it('zero total returns again (no division by zero)', () => {
    expect(quizAccuracyToRating(0, 0)).toBe('again')
  })
})

// -----------------------------------------------------------------------
// getMasteryLabel
// -----------------------------------------------------------------------
describe('getMasteryLabel', () => {
  it('80+ = Mastered', () => {
    expect(getMasteryLabel(80)).toBe('Mastered')
    expect(getMasteryLabel(100)).toBe('Mastered')
  })

  it('60-79 = Practicing', () => {
    expect(getMasteryLabel(60)).toBe('Practicing')
    expect(getMasteryLabel(79)).toBe('Practicing')
  })

  it('30-59 = Learning', () => {
    expect(getMasteryLabel(30)).toBe('Learning')
    expect(getMasteryLabel(59)).toBe('Learning')
  })

  it('below 30 = Beginner', () => {
    expect(getMasteryLabel(0)).toBe('Beginner')
    expect(getMasteryLabel(29)).toBe('Beginner')
  })
})
