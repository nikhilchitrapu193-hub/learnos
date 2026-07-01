// tests/unit/content-router.test.ts
// Tests the pure subject/intent classifiers used by the content source router.
import { describe, it, expect } from 'vitest'
import { classifySubject, classifyIntent } from '@/lib/content-classify'

describe('classifySubject', () => {
  it('detects medicine', () => {
    expect(classifySubject('what is the pathology of this disease in a patient')).toBe('medicine')
  })
  it('detects physics', () => {
    expect(classifySubject('explain quantum mechanics and relativity')).toBe('physics')
  })
  it('detects computer science', () => {
    expect(classifySubject('how does this sorting algorithm and data structure work')).toBe('cs')
  })
  it('detects math', () => {
    expect(classifySubject('prove this theorem using calculus and integrals')).toBe('math')
  })
  it('detects humanities', () => {
    expect(classifySubject('analyse this classic novel from ancient literature')).toBe('humanities')
  })
  it('falls back to general', () => {
    expect(classifySubject('tell me something interesting')).toBe('general')
  })
})

describe('classifyIntent', () => {
  it('detects definition', () => {
    expect(classifyIntent('what is entropy')).toBe('definition')
  })
  it('detects worked_example', () => {
    expect(classifyIntent('show me a worked example, solve step by step')).toBe('worked_example')
  })
  it('detects exam_practice', () => {
    expect(classifyIntent('give me exam practice questions and previous year pyq')).toBe('exam_practice')
  })
  it('detects research', () => {
    expect(classifyIntent('show me the latest research and state of the art')).toBe('research')
  })
  it('defaults to deep_theory', () => {
    expect(classifyIntent('elaborate on the underlying principles')).toBe('deep_theory')
  })
})
