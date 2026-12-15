// tests/unit/lesson-coverage.test.ts  <- NEW
// "Nothing in the chapter is left out." For every Class 10 chapter:
//   1. the list of what the chapter contains (inventory.json) is checked
//      against the chapter's own source markdown, and
//   2. every section, theorem, worked example, remark, activity, note and
//      exercise question (part by part) must be accounted for by a lesson.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import inventoryFile from '../../content/lessons/class-10/inventory.json'
import { RICH_LESSONS } from '../../content/lessons/index'
import {
  chapterCover, chapterCoverage, exerciseOf, findInMarkdown, inventoryItems, lessonContents, lessonItems, notInInventory, partLabels, refLabel,
  type ChapterInventory,
} from '../../lib/lesson-coverage'
import type { RichLesson } from '../../lib/rich-lesson'

const inventory = inventoryFile as unknown as Record<string, ChapterInventory>
const chapters = Object.entries(inventory)
const markdown = (file: string) => readFileSync(join(process.cwd(), 'knowledge', 'source_markdown', 'class10', 'mathematics', `${file}.md`), 'utf8')
// the Class 10 book has 14 chapters; every one must be listed
const EXPECTED_CHAPTERS = 14
const lessonsOf = (chapter: string) => Object.values(RICH_LESSONS).filter(l => l.concept_id.startsWith(chapter + '-'))

describe('Class 10: nothing in a chapter is left out', () => {
  it('lists every chapter of the book', () => {
    expect(chapters.map(([id]) => id)).toEqual(Array.from({ length: EXPECTED_CHAPTERS }, (_, i) => `MATH-C10CH${String(i + 1).padStart(2, '0')}`))
  })

  for (const [chapter, inv] of chapters) {
    const n = Number(chapter.slice(-2))
    it(`${chapter} ${inv.title}: the list agrees with the chapter text`, () => {
      expect(notInInventory(findInMarkdown(markdown(inv.file), n), inv)).toEqual([])
    })
    it(`${chapter} ${inv.title}: every section, theorem, example, remark and exercise question is in a lesson`, () => {
      const lessons = lessonsOf(chapter)
      expect(lessons.length).toBeGreaterThan(0)
      const c = chapterCoverage(inv, lessons)
      expect(c.missing, `${chapter}: left out`).toEqual([])
      expect(c.unknown, `${chapter}: not in the chapter`).toEqual([])
      expect(c.twice, `${chapter}: given twice`).toEqual([])
    })
    it(`${chapter} ${inv.title}: every exercise answer can be opened and every example has a solution`, () => {
      for (const l of lessonsOf(chapter)) {
        for (const p of l.practice ?? []) expect(p.answer.trim().length, `${l.concept_id} ${p.ref}`).toBeGreaterThan(0)
        for (const w of [l.example, ...(l.more_examples ?? [])]) expect(w.steps.length).toBeGreaterThanOrEqual(2)
      }
    })
  }
})

describe('coverage rules', () => {
  const inv: ChapterInventory = {
    file: 'x', title: 'Test', sections: ['1.1', '1.2'], theorems: ['1.1'], examples: 2,
    exercises: { '1.1': [0, 2, ['a', 'b']] }, remarks: 1, activities: 1, notes: 0,
  }
  const lesson = (over: Partial<RichLesson>): RichLesson => ({
    concept_id: 'MATH-C10CH01-002', version: 1, status: 'draft', source: { span: 's', where: 'w', file: 'f' }, imagine: 'i',
    predict: { q: 'q', options: ['a', 'b'], answer: 0, reveal: 'r' }, explain: [], figure: null,
    example: { problem: 'p', steps: ['a', 'b'] }, checks: [], mistake: 'm', what_if: [], your_question: 'y', ...over,
  })

  it('turns the list into ids, part by part', () => {
    expect(inventoryItems(inv)).toEqual(['S1.1', 'S1.2', 'T1.1', 'E1', 'E2', 'R1', 'A1', 'X1.1.1', 'X1.1.2(i)', 'X1.1.2(ii)', 'X1.1.3(a)', 'X1.1.3(b)'])
    expect(partLabels(3)).toEqual(['(i)', '(ii)', '(iii)'])
    expect(partLabels(0)).toEqual([])
  })
  it('reports what is missing, unknown or given twice', () => {
    const a = lesson({ covers: ['S1.1', 'T1.1', 'R1'], example: { ref: 'E1', problem: 'p', steps: ['a', 'b'] }, practice: [{ ref: 'X1.1.1', q: 'q', answer: 'a' }, { ref: 'X1.1.2', part: '(i)', q: 'q', answer: 'a' }] })
    const b = lesson({ covers: ['S1.2', 'S9.9'], example: { ref: 'E1', problem: 'p', steps: ['a', 'b'] }, more_examples: [{ ref: 'E2', problem: 'p', steps: ['a', 'b'] }] })
    expect(lessonItems(a)).toEqual(['S1.1', 'T1.1', 'R1', 'E1', 'X1.1.1', 'X1.1.2(i)'])
    const c = chapterCoverage(inv, [a, b])
    expect(c.total).toBe(12)
    expect(c.missing).toEqual(['A1', 'X1.1.2(ii)', 'X1.1.3(a)', 'X1.1.3(b)'])
    expect(c.unknown).toEqual(['S9.9'])
    expect(c.twice).toEqual(['E1'])
  })
  it('sums up a lesson and a chapter for the person reviewing', () => {
    const a = lesson({
      covers: ['S1.1', 'T1.1'], explain: [{ say: 'a' }, { say: 'b' }], example: { ref: 'E1', problem: 'p', steps: ['a', 'b'] },
      more_examples: [{ title: 'A proof', problem: 'p', steps: ['a', 'b'] }], notes: [{ title: 't', text: 'x' }],
      practice: [{ ref: 'X1.1.1', q: 'q', answer: 'a' }, { ref: 'X1.1.2', part: '(i)', q: 'q', answer: 'a' }, { ref: 'X1.1.2', part: '(ii)', q: 'q', answer: 'a' }],
    })
    expect(lessonContents(a)).toEqual({
      steps: 2, worked: ['Example 1', 'A proof'], exercises: [{ exercise: '1.1', questions: 2, answers: 3 }],
      notes: 1, checks: 0, open_questions: 0, covers: ['Section 1.1', 'Theorem 1.1'],
    })
    expect(chapterCover(inv, [a])).toEqual({ lessons: 1, items: 12, missing: 6, sections: 2, theorems: 1, examples: 2, questions: 3, answers: 3 })
  })
  it('finds every Class 10 chapter complete, with 43 lessons, 117 examples and 265 questions in all', () => {
    const covers = chapters.map(([chapter, chapterInv]) => chapterCover(chapterInv, lessonsOf(chapter)))
    for (const c of covers) expect(c.missing).toBe(0)
    const sum = (pick: (c: ReturnType<typeof chapterCover>) => number) => covers.reduce((n, c) => n + pick(c), 0)
    expect([sum(c => c.lessons), sum(c => c.examples), sum(c => c.questions), sum(c => c.answers), sum(c => c.items)]).toEqual([43, 117, 265, 477, 714])
  })
  it('names things the way the textbook does', () => {
    expect(refLabel('E3')).toBe('Example 3')
    expect(refLabel('X1.2.3')).toBe('Exercise 1.2, Question 3')
    expect(refLabel('T6.1')).toBe('Theorem 6.1')
    expect(exerciseOf('X12.2.8')).toBe('12.2')
  })
  it('reads sections, theorems, examples and exercise questions out of markdown', () => {
    const md = [
      '### **1.1 Introduction**', 'Some text.', '**Theorem 1.1 (Name) :** _statement_', '**Example 1 :** Find it.', '**Remark :** Notice.',
      '**Activity 1 :** Draw.', '### **EXERCISE 1.1**', '**1.** First question', '**2.** Second question', '### **1.2 Next Section**',
      '**Example 2 :** Another.', '**1.** A summary point, not a question', '## **A NOTE TO THE READER**',
    ].join('\n')
    const found = findInMarkdown(md, 1)
    expect(found).toEqual({ sections: ['1.1', '1.2'], theorems: ['1.1'], examples: [1, 2], exercises: { '1.1': [1, 2] }, remarks: 1, activities: [1], notes: 1 })
    expect(notInInventory(found, { ...inv, exercises: { '1.1': [0, 0] }, notes: 1 })).toEqual([])
    expect(notInInventory(found, { ...inv, sections: ['1.1'], examples: 1, exercises: { '1.1': [0] }, notes: 0 })).toEqual(['S1.2', 'E2', 'X1.1.2', 'notes: found 1, listed 0'])
  })
})
