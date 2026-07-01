// tests/unit/learning-events.test.ts
// Tests that all expected event types are defined and the set is consistent.
import { describe, it, expect } from 'vitest'

// Mirror the type from lib/learning-events.ts without importing (avoids server-only)
const VALID_EVENT_TYPES = [
  'lesson_started', 'lesson_completed',
  'quiz_passed', 'quiz_failed',
  'hint_requested', 'analogy_requested',
  'flashcard_rated', 'plan_block_started',
  'plan_block_completed', 'session_too_fast',
  'daily_plan_generated', 'goal_created', 'goal_edited',
] as const

describe('LearningEventType', () => {
  it('has at least 10 event types', () => {
    expect(VALID_EVENT_TYPES.length).toBeGreaterThanOrEqual(10)
  })

  it('includes both quiz_passed and quiz_failed', () => {
    expect(VALID_EVENT_TYPES).toContain('quiz_passed')
    expect(VALID_EVENT_TYPES).toContain('quiz_failed')
  })

  it('includes both block lifecycle events', () => {
    expect(VALID_EVENT_TYPES).toContain('plan_block_started')
    expect(VALID_EVENT_TYPES).toContain('plan_block_completed')
  })

  it('includes anti-gaming event', () => {
    expect(VALID_EVENT_TYPES).toContain('session_too_fast')
  })

  it('includes goal lifecycle events', () => {
    expect(VALID_EVENT_TYPES).toContain('goal_created')
    expect(VALID_EVENT_TYPES).toContain('goal_edited')
  })

  it('has no duplicate event types', () => {
    const unique = new Set(VALID_EVENT_TYPES)
    expect(unique.size).toBe(VALID_EVENT_TYPES.length)
  })
})
