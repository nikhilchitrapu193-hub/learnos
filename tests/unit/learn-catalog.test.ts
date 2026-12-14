// tests/unit/learn-catalog.test.ts  <- NEW
import { describe, it, expect } from 'vitest'
import { chapterNumber, conceptIndex, chapterTitle, lessonStatus, countCoverage } from '../../lib/learn-catalog'

describe('learn catalog', () => {
  it('reads chapter numbers from both ref styles', () => {
    expect(chapterNumber('MATH-C6CH1')).toBe(1)
    expect(chapterNumber('MATH-C6CH10')).toBe(10)
    expect(chapterNumber('MATH-C10CH04')).toBe(4)
    expect(chapterNumber('nonsense')).toBe(0)
  })
  it('reads the concept position', () => {
    expect(conceptIndex('MATH-C10CH04-003')).toBe(3)
    expect(conceptIndex('MATH-C6CH1-014')).toBe(14)
  })
  it('names known chapters and numbers the rest', () => {
    expect(chapterTitle('MATH-C10CH04')).toBe('Quadratic Equations')
    expect(chapterTitle('MATH-C7CH11')).toBe('Chapter 11')
  })
  it('serves only reviewed entries in the current syllabus', () => {
    expect(lessonStatus('current', { review_status: 'ai_expert_reviewed', in_current_syllabus: true })).toBe('live')
    expect(lessonStatus('current', { review_status: 'human_approved', in_current_syllabus: true })).toBe('live')
    expect(lessonStatus('current', { review_status: 'ai_reviewed', in_current_syllabus: true })).toBe('in_review')
    expect(lessonStatus('current', { review_status: 'needs_human', in_current_syllabus: true })).toBe('in_review')
    expect(lessonStatus('current', { review_status: 'rejected', in_current_syllabus: true })).toBe('in_review')
    expect(lessonStatus('current', null)).toBe('not_written')
  })
  it('never serves deleted-syllabus concepts, whatever the review status', () => {
    expect(lessonStatus('deleted_rationalised', { review_status: 'human_approved', in_current_syllabus: true })).toBe('not_in_syllabus')
    expect(lessonStatus('current', { review_status: 'human_approved', in_current_syllabus: false })).toBe('not_in_syllabus')
  })
  it('counts coverage', () => {
    expect(countCoverage(['live', 'live', 'in_review', 'not_written', 'not_in_syllabus'])).toEqual({
      total: 5, live: 2, in_review: 1, not_written: 1, not_in_syllabus: 1,
    })
  })
})
