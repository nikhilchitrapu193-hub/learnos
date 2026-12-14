// lib/rich-lesson.ts  <- NEW
// The interactive lesson format (files in content/lessons/).
//
// A lesson is a short guided sequence, not a page to read:
//   imagine    a scene that makes the idea worth wondering about
//   predict    the student commits to a guess before anything is explained
//   source     the textbook's own words, checked against the source markdown
//   explain    small steps, shown one at a time, each with an optional "why"
//   figure     something to change with their own hands
//   example    a worked problem revealed line by line
//   checks     quick questions; every option says why it is right or wrong
//   mistake    the usual trap
//   what_if    questions worth asking, each with one way to think about it
//   your_question   an invitation to ask their own
//
// So that a chapter is covered completely, a lesson can also carry:
//   more_examples   every other worked example and proof of the textbook
//   practice        the textbook's exercise questions, each with its answer
//                   and working kept hidden until the student asks
//   notes           remarks, activities and side notes of the chapter
//   covers          the sections, theorems, remarks, activities and notes of
//                   the chapter that this lesson accounts for
// tests/unit/lesson-coverage.test.ts checks these against the chapter itself
// (lib/lesson-coverage.ts), so nothing in a chapter is left out unnoticed.
//
// Pure: validation and visibility rules only, so the unit tests can load every
// lesson file and check it.
import { validateInteractiveSpec, type InteractiveSpec } from './interactive-spec'
import { isConceptId, SERVABLE } from './learn-catalog'

export type RichChoice = { q: string; options: string[]; answer: number; why: string[] }
// A small table of data (frequency tables and the like).
export type RichTable = { head: string[]; rows: string[][] }
// ref: 'E3' = Example 3 of the chapter. title is for proofs and other pieces.
export type RichWorked = { ref?: string; title?: string; problem: string; table?: RichTable; steps: string[] }
// ref: 'X1.2.3' = Exercise 1.2, Question 3. part: '(ii)'. needs: 'Fig. 6.17'.
export type RichPractice = { ref: string; part?: string; stem?: string; q: string; table?: RichTable; needs?: string; answer: string; steps?: string[] }
export type RichNote = { title: string; text: string }
export type RichLesson = {
  concept_id: string
  version: number
  // draft = written, not reviewed. Then the same tiers as the teaching library.
  status: 'draft' | 'ai_expert_reviewed' | 'human_approved'
  source: { span: string; where: string; file: string }
  imagine: string
  predict: { q: string; options: string[]; answer: number; reveal: string }
  explain: { say: string; why?: string }[]
  figure: InteractiveSpec | null
  example: RichWorked
  more_examples?: RichWorked[]
  checks: RichChoice[]
  mistake: string
  what_if: { q: string; think: string }[]
  your_question: string
  notes?: RichNote[]
  practice?: RichPractice[]
  covers?: string[]
}

export const RICH_STATUSES = ['draft', 'ai_expert_reviewed', 'human_approved']

type Check = { ok: true; lesson: RichLesson } | { ok: false; error: string }

const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const list = (v: unknown, min: number, max: number): v is unknown[] => Array.isArray(v) && v.length >= min && v.length <= max

const ITEM_REF = /^[STERAN][0-9]+(\.[0-9]+){0,2}$/
const EXERCISE_REF = /^X[0-9]+\.[0-9]+\.[0-9]+$/
const EXAMPLE_REF = /^E[0-9]+$/

function tableError(t: unknown, label: string): string | null {
  if (t === undefined) return null
  const r = (t ?? {}) as Record<string, unknown>
  if (!list(r.head, 2, 12) || !r.head.every(h => text(h, 80))) return `${label}: table needs 2 to 12 column names`
  const width = r.head.length
  if (!list(r.rows, 1, 30)) return `${label}: table needs 1 to 30 rows`
  for (const row of r.rows) {
    if (!Array.isArray(row) || row.length !== width || !row.every(c => typeof c === 'string' && c.length <= 80)) return `${label}: every table row needs ${width} cells`
  }
  return null
}

function workedError(w: unknown, label: string): string | null {
  const r = (w ?? {}) as Record<string, unknown>
  if (r.ref !== undefined && (typeof r.ref !== 'string' || !EXAMPLE_REF.test(r.ref))) return `${label}: ref must look like E3`
  if (r.title !== undefined && !text(r.title, 120)) return `${label}: title is empty`
  if (!text(r.problem, 900)) return `${label}: problem missing`
  if (!list(r.steps, 2, 14) || !r.steps.every(s => text(s, 600))) return `${label}: needs 2 to 14 lines`
  return tableError(r.table, label)
}

function practiceError(p: unknown, label: string): string | null {
  const r = (p ?? {}) as Record<string, unknown>
  if (typeof r.ref !== 'string' || !EXERCISE_REF.test(r.ref)) return `${label}: ref must look like X1.2.3`
  if (r.part !== undefined && (typeof r.part !== 'string' || !/^\([a-z]+\)$/.test(r.part))) return `${label}: part must look like (ii)`
  if (r.stem !== undefined && !text(r.stem, 900)) return `${label}: stem is empty`
  if (!text(r.q, 900)) return `${label}: question missing`
  if (r.needs !== undefined && !text(r.needs, 80)) return `${label}: needs is empty`
  if (!text(r.answer, 700)) return `${label}: answer missing`
  if (r.steps !== undefined && (!list(r.steps, 1, 14) || !r.steps.every(s => text(s, 600)))) return `${label}: working must be 1 to 14 lines`
  return tableError(r.table, label)
}

function choiceError(c: unknown, label: string, feedback: boolean): string | null {
  const r = (c ?? {}) as Record<string, unknown>
  if (!text(r.q, 400)) return `${label}: question missing`
  if (!list(r.options, 2, 5) || !r.options.every(o => text(o, 200))) return `${label}: needs 2 to 5 options`
  if (!Number.isInteger(r.answer) || (r.answer as number) < 0 || (r.answer as number) >= r.options.length) return `${label}: answer is not one of the options`
  if (new Set(r.options as string[]).size !== r.options.length) return `${label}: two options are the same`
  if (feedback && (!list(r.why, r.options.length, r.options.length) || !r.why.every(w => text(w, 400)))) return `${label}: every option needs its own feedback`
  return null
}

// Validates one lesson read from a file. A lesson that fails is not served.
export function validateRichLesson(raw: unknown): Check {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'lesson must be an object' }
  const r = raw as Record<string, unknown>
  const id = typeof r.concept_id === 'string' ? r.concept_id : '(no id)'
  const fail = (why: string): Check => ({ ok: false, error: `${id}: ${why}` })

  if (typeof r.concept_id !== 'string' || !isConceptId(r.concept_id)) return fail('concept_id is not a genome id')
  if (!Number.isInteger(r.version) || (r.version as number) < 1) return fail('version must be a whole number from 1')
  if (typeof r.status !== 'string' || !RICH_STATUSES.includes(r.status)) return fail('unknown status')

  const src = (r.source ?? {}) as Record<string, unknown>
  if (!text(src.span, 600) || !text(src.where, 200) || !text(src.file, 40)) return fail('source needs span, where and file')
  if (!text(r.imagine, 700)) return fail('imagine is missing')

  const p = (r.predict ?? {}) as Record<string, unknown>
  const pErr = choiceError(p, 'predict', false)
  if (pErr) return fail(pErr)
  if (!text(p.reveal, 700)) return fail('predict: reveal is missing')

  if (!list(r.explain, 2, 8)) return fail('explain needs 2 to 8 steps')
  for (const s of r.explain) {
    const step = (s ?? {}) as Record<string, unknown>
    if (!text(step.say, 500)) return fail('explain: a step has no text')
    if (step.why !== undefined && !text(step.why, 500)) return fail('explain: a "why" is empty')
  }

  let figure: InteractiveSpec | null = null
  if (r.figure !== null && r.figure !== undefined) {
    const f = validateInteractiveSpec(r.figure)
    if (!f.ok) return fail(`figure: ${f.error}`)
    figure = f.spec
  }

  const exErr = workedError(r.example, 'example')
  if (exErr) return fail(exErr)
  if (r.more_examples !== undefined) {
    if (!list(r.more_examples, 1, 24)) return fail('more_examples must hold 1 to 24 examples')
    for (const [i, w] of r.more_examples.entries()) {
      const err = workedError(w, `more example ${i + 1}`)
      if (err) return fail(err)
    }
  }

  if (!list(r.checks, 2, 5)) return fail('checks needs 2 to 5 questions')
  for (const [i, c] of r.checks.entries()) {
    const err = choiceError(c, `check ${i + 1}`, true)
    if (err) return fail(err)
  }
  if (!text(r.mistake, 600)) return fail('mistake is missing')

  if (!list(r.what_if, 2, 4)) return fail('what_if needs 2 to 4 questions')
  for (const w of r.what_if) {
    const q = (w ?? {}) as Record<string, unknown>
    if (!text(q.q, 300) || !text(q.think, 600)) return fail('what_if: a question or its answer is missing')
  }
  if (!text(r.your_question, 300)) return fail('your_question is missing')

  if (r.notes !== undefined) {
    if (!list(r.notes, 1, 24)) return fail('notes must hold 1 to 24 notes')
    for (const n of r.notes) {
      const note = (n ?? {}) as Record<string, unknown>
      if (!text(note.title, 120) || !text(note.text, 1200)) return fail('notes: a note needs a title and text')
    }
  }
  if (r.practice !== undefined) {
    if (!list(r.practice, 1, 120)) return fail('practice must hold 1 to 120 questions')
    const seen = new Set<string>()
    for (const [i, p] of r.practice.entries()) {
      const err = practiceError(p, `practice ${i + 1}`)
      if (err) return fail(err)
      const key = (p as { ref: string }).ref + ((p as { part?: string }).part ?? '')
      if (seen.has(key)) return fail(`practice: ${key} is listed twice`)
      seen.add(key)
    }
  }
  if (r.covers !== undefined) {
    if (!list(r.covers, 1, 60) || !r.covers.every(c => typeof c === 'string' && ITEM_REF.test(c) && !c.startsWith('E'))) return fail('covers must list ids like S1.2, T1.1, R1, A2 or N1')
  }

  return { ok: true, lesson: { ...(r as unknown as RichLesson), figure } }
}

// A reviewed lesson is shown to everyone.
export function richLessonServable(lesson: RichLesson): boolean {
  return SERVABLE.includes(lesson.status)
}

// Draft lessons are shown only to the people listed in LESSON_PREVIEW_EMAILS
// (comma-separated, in .env.local), so the owner can read a lesson before any
// student does. With the variable unset, nobody sees drafts.
export function isLessonReviewer(email: string | null | undefined, allow: string | undefined = process.env.LESSON_PREVIEW_EMAILS): boolean {
  if (!email || !allow) return false
  const mine = email.trim().toLowerCase()
  return allow.split(',').map(e => e.trim().toLowerCase()).filter(Boolean).includes(mine)
}

// Text as it is compared with the source markdown: emphasis marks, tags and
// all white space removed, superscript digits written as plain digits.
export function comparable(textValue: string): string {
  const SUP: Record<string, string> = {}
  ;[8304, 185, 178, 179, 8308, 8309, 8310, 8311, 8312, 8313].forEach((code, digit) => { SUP[String.fromCharCode(code)] = String(digit) })
  return textValue
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`#]/g, '')
    .split('').map(ch => SUP[ch] ?? ch).join('')
    .replace(/\s+/g, '')
    .toLowerCase()
}
