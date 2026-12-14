// tests/unit/learn-catalog.test.ts  <- REPLACE
import { describe, it, expect } from 'vitest'
import {
  bookFor, chapterNumber, chapterTitle, conceptIndex, countCoverage, gradeOf, GRADES, HELD_BACK_COUNT, isConceptId,
  isHeldBack, lessonStatus, nextUp, opensPage,
} from '../../lib/learn-catalog'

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
  it('names the chapters of every class, across the two parts of a textbook', () => {
    expect(chapterTitle('MATH-C10CH04')).toBe('Quadratic Equations')
    expect(chapterTitle('MATH-C6CH10')).toBe('The Other Side of Zero')
    expect(chapterTitle('MATH-C7CH9')).toBe('Geometric Twins')
    expect(chapterTitle('MATH-C8CH08')).toBe('Fractions in Disguise')
    expect(chapterTitle('MATH-C9CH01')).toBe('Orienting Yourself: The Use of Coordinates')
    expect(chapterTitle('MATH-C11CH14')).toBe('Probability')
    expect(chapterTitle('MATH-C12CH07')).toBe('Integrals')
    expect(chapterTitle('MATH-C9CH09')).toBe('Chapter 9')
    expect(chapterTitle('nonsense')).toBe('Chapter 0')
  })
  it('knows the textbook and chapter count of every class', () => {
    for (const g of GRADES) {
      const book = bookFor(g)
      expect(book.chapters).toBeGreaterThan(0)
      expect(chapterTitle(`MATH-C${g}CH${g <= 7 ? book.chapters : String(book.chapters).padStart(2, '0')}`).startsWith('Chapter ')).toBe(false)
    }
    expect(bookFor(9).note).toContain('Part II')
    expect(bookFor(10).note).toBeNull()
  })
  it('reads the class from ids and refs', () => {
    expect(gradeOf('MATH-C10CH04-003')).toBe(10)
    expect(gradeOf('MATH-C7CH11')).toBe(7)
    expect(gradeOf('nonsense')).toBe(0)
    expect(isConceptId('MATH-C10CH04-003')).toBe(true)
    expect(isConceptId('MATH-C10CH04')).toBe(false)
    expect(isConceptId("x'; drop table concepts; --")).toBe(false)
  })
  it('holds back only Class 7 to 9 concepts, and never a Class 10 lesson', () => {
    expect(HELD_BACK_COUNT).toBe(43)
    expect(isHeldBack('MATH-C9CH02-005')).toBe(true)
    expect(isHeldBack('MATH-C8CH08-001')).toBe(true)
    expect(isHeldBack('MATH-C7CH1-004')).toBe(true)
    expect(isHeldBack('MATH-C9CH02-001')).toBe(false)
    expect(isHeldBack('MATH-C10CH04-003')).toBe(false)
    expect(isHeldBack('MATH-C6CH1-001')).toBe(false)
  })
  it('opens a page for every topic in the syllabus and finds the next one to do', () => {
    expect(opensPage('live')).toBe(true)
    expect(opensPage('in_review')).toBe(true)
    expect(opensPage('not_written')).toBe(true)
    expect(opensPage('not_in_syllabus')).toBe(false)
    const topics = [
      { id: 'a', status: 'not_in_syllabus' as const, done: false },
      { id: 'b', status: 'live' as const, done: true },
      { id: 'c', status: 'not_written' as const, done: false },
    ]
    expect(nextUp(topics)?.id).toBe('c')
    expect(nextUp(topics.map(t => ({ ...t, done: true })))).toBeNull()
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
