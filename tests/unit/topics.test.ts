// tests/unit/topics.test.ts
import { describe, it, expect } from 'vitest'
import { normalizeTopicName } from '@/lib/topics'

describe('normalizeTopicName', () => {
  it('trims leading and trailing whitespace', () => {
    expect(normalizeTopicName('  Six Sigma  ')).toBe('Six Sigma')
  })

  it('collapses multiple internal spaces into one', () => {
    expect(normalizeTopicName('Six   Sigma')).toBe('Six Sigma')
  })

  it('handles null input', () => {
    expect(normalizeTopicName(null)).toBe('')
  })

  it('handles undefined input', () => {
    expect(normalizeTopicName(undefined)).toBe('')
  })

  it('handles empty string', () => {
    expect(normalizeTopicName('')).toBe('')
  })

  it('handles single word unchanged', () => {
    expect(normalizeTopicName('DMAIC')).toBe('DMAIC')
  })

  it('handles tabs and newlines as whitespace', () => {
    expect(normalizeTopicName('Six\tSigma')).toBe('Six Sigma')
    expect(normalizeTopicName('Six\nSigma')).toBe('Six Sigma')
  })
})
