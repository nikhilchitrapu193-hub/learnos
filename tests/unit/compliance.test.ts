// tests/unit/compliance.test.ts
// Tests the pure DPDP age logic (no DB).
import { describe, it, expect } from 'vitest'
import { ageFromDob, bracketForAge, isMinorAge } from '@/lib/compliance'

function dobForAge(age: number): string {
  const d = new Date()
  d.setFullYear(d.getFullYear() - age)
  d.setDate(d.getDate() - 1) // ensure birthday has passed
  return d.toISOString().slice(0, 10)
}

describe('ageFromDob', () => {
  it('computes age for someone who just turned 20', () => {
    expect(ageFromDob(dobForAge(20))).toBe(20)
  })
  it('computes age for a 10-year-old', () => {
    expect(ageFromDob(dobForAge(10))).toBe(10)
  })
  it('does not count a birthday that has not happened yet this year', () => {
    const d = new Date()
    d.setFullYear(d.getFullYear() - 18)
    d.setDate(d.getDate() + 5) // birthday 5 days in the future
    const age = ageFromDob(d.toISOString().slice(0, 10))
    expect(age).toBe(17)
  })
})

describe('bracketForAge', () => {
  it('classifies under 13', () => {
    expect(bracketForAge(10)).toBe('under_13')
    expect(bracketForAge(12)).toBe('under_13')
  })
  it('classifies 13-17', () => {
    expect(bracketForAge(13)).toBe('13_17')
    expect(bracketForAge(17)).toBe('13_17')
  })
  it('classifies 18+', () => {
    expect(bracketForAge(18)).toBe('18_plus')
    expect(bracketForAge(45)).toBe('18_plus')
  })
})

describe('isMinorAge', () => {
  it('treats under-18 as a minor (DPDP)', () => {
    expect(isMinorAge(17)).toBe(true)
    expect(isMinorAge(12)).toBe(true)
  })
  it('treats 18+ as not a minor', () => {
    expect(isMinorAge(18)).toBe(false)
    expect(isMinorAge(30)).toBe(false)
  })
})
