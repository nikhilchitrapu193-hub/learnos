// tests/unit/streak-tracker.test.ts
// Tests the pure streak-day calculation helpers (date logic).
import { describe, it, expect } from 'vitest'

// Extract the pure date-streak logic for testing without Supabase
function calcStreak(dates: string[], referenceDate: Date): number {
  const activeDates = [...new Set(dates)].sort().reverse()
  let streak = 0
  const cursor = new Date(referenceDate)
  for (const dateStr of activeDates) {
    const expected = cursor.toISOString().slice(0, 10)
    if (dateStr === expected) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else if (streak === 0) {
      cursor.setDate(cursor.getDate() - 1)
      if (dateStr === cursor.toISOString().slice(0, 10)) {
        streak++
        cursor.setDate(cursor.getDate() - 1)
      } else break
    } else break
  }
  return streak
}

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

describe('calcStreak', () => {
  const now = new Date()

  it('returns 0 with no activity', () => {
    expect(calcStreak([], now)).toBe(0)
  })

  it('returns 1 for activity only today', () => {
    expect(calcStreak([daysAgo(0)], now)).toBe(1)
  })

  it('counts consecutive days including today', () => {
    const dates = [daysAgo(0), daysAgo(1), daysAgo(2), daysAgo(3)]
    expect(calcStreak(dates, now)).toBe(4)
  })

  it('breaks on a gap', () => {
    const dates = [daysAgo(0), daysAgo(1), daysAgo(3)] // gap at day 2
    expect(calcStreak(dates, now)).toBe(2)
  })

  it('handles yesterday-only streak', () => {
    const dates = [daysAgo(1), daysAgo(2), daysAgo(3)]
    expect(calcStreak(dates, now)).toBe(3)
  })

  it('deduplicates same-day entries', () => {
    const today = daysAgo(0)
    expect(calcStreak([today, today, today], now)).toBe(1)
  })

  it('returns 0 when only old dates exist', () => {
    const dates = [daysAgo(10), daysAgo(11), daysAgo(12)]
    expect(calcStreak(dates, now)).toBe(0)
  })
})
