// tests/unit/study-planner.test.ts
// Tests the pure scheduling logic of the Goal Engine planner:
// topic scoring, time estimation, availability, and reason-building.
import { describe, it, expect } from 'vitest'
import {
  scoreTopic,
  estimateMinutes,
  minutesAvailableToday,
  buildReasons,
  type TopicRow,
  type WeeklyMinutes,
} from '@/lib/study-planner'

function makeTopic(overrides: Partial<TopicRow> = {}): TopicRow {
  return {
    topic_name: 'Vectors',
    confidence_score: 50,
    stability: null,
    next_review: null,
    times_wrong: 0,
    times_correct: 0,
    project_id: 'p1',
    subject: 'Physics',
    ...overrides,
  }
}

describe('minutesAvailableToday', () => {
  it('returns the minutes for the current weekday', () => {
    const weekly: WeeklyMinutes = { mon: 30, tue: 45, wed: 60, thu: 90, fri: 15, sat: 120, sun: 0 }
    const result = minutesAvailableToday(weekly)
    expect(typeof result).toBe('number')
    expect(result).toBeGreaterThanOrEqual(0)
    expect(Object.values(weekly)).toContain(result)
  })
})

describe('scoreTopic', () => {
  it('scores a weak topic higher than a strong topic', () => {
    const weak = makeTopic({ confidence_score: 10 })
    const strong = makeTopic({ confidence_score: 95 })
    expect(scoreTopic(weak, 100)).toBeGreaterThan(scoreTopic(strong, 100))
  })

  it('scores an overdue-review topic higher than a not-due one', () => {
    const overdue = makeTopic({ next_review: new Date(Date.now() - 10 * 86400000).toISOString() })
    const future = makeTopic({ next_review: new Date(Date.now() + 10 * 86400000).toISOString() })
    expect(scoreTopic(overdue, 100)).toBeGreaterThan(scoreTopic(future, 100))
  })

  it('increases urgency as the exam approaches', () => {
    const t = makeTopic()
    expect(scoreTopic(t, 3)).toBeGreaterThan(scoreTopic(t, 300))
  })

  it('weights a high wrong-ratio topic higher', () => {
    const mostlyWrong = makeTopic({ times_wrong: 8, times_correct: 2 })
    const mostlyRight = makeTopic({ times_wrong: 2, times_correct: 8 })
    expect(scoreTopic(mostlyWrong, 100)).toBeGreaterThan(scoreTopic(mostlyRight, 100))
  })
})

describe('estimateMinutes', () => {
  it('allocates more time to weaker topics', () => {
    expect(estimateMinutes(makeTopic({ confidence_score: 10 }))).toBeGreaterThan(
      estimateMinutes(makeTopic({ confidence_score: 90 }))
    )
  })

  it('caps estimates within a sensible range', () => {
    const mins = estimateMinutes(makeTopic({ confidence_score: 0 }))
    expect(mins).toBeGreaterThanOrEqual(15)
    expect(mins).toBeLessThanOrEqual(40)
  })
})

describe('buildReasons', () => {
  it('flags low mastery', () => {
    const reasons = buildReasons(makeTopic({ confidence_score: 20 }), 100)
    expect(reasons.some(r => /mastery/i.test(r))).toBe(true)
  })

  it('flags an imminent exam', () => {
    const reasons = buildReasons(makeTopic(), 5)
    expect(reasons.some(r => /2 weeks|exam/i.test(r))).toBe(true)
  })

  it('always returns at least one reason', () => {
    const reasons = buildReasons(makeTopic({ confidence_score: 90 }), 300)
    expect(reasons.length).toBeGreaterThanOrEqual(1)
  })
})
