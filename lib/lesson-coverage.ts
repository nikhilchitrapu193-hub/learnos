// lib/lesson-coverage.ts  <- NEW
// "Nothing in the chapter is left out."
//
// A chapter of the textbook is made of things that can be counted: sections,
// theorems, worked examples, remarks, activities, side notes and exercise
// questions (some with parts). content/lessons/class-N/inventory.json lists
// them for each chapter. This file turns that list into ids, works out which
// ids a set of lessons accounts for, and reads the same things straight out
// of the chapter's source markdown so the list itself can be checked.
//
// Ids:  S1.2 section     T1.1 theorem     E3 example      R1 remark
//       A2 activity      N1 note          X1.2.3 exercise 1.2, question 3
//       X1.2.3(ii) part (ii) of that question
//
// Pure: no file or database access. tests/unit/lesson-coverage.test.ts feeds
// it the files.
import type { RichLesson } from './rich-lesson'

// A question with parts is written as a count (labelled i, ii, iii ...) or
// as its own list of labels, e.g. ["a", "b"]. 0 means no parts.
export type QuestionParts = number | string[]

export type ChapterInventory = {
  file: string
  title: string
  sections: string[]
  theorems: string[]
  examples: number
  exercises: Record<string, QuestionParts[]>
  remarks: number
  activities: number
  notes: number
}

export const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx']

function count(n: number, letter: string): string[] {
  return Array.from({ length: n }, (_, i) => `${letter}${i + 1}`)
}

export function partLabels(parts: QuestionParts): string[] {
  if (Array.isArray(parts)) return parts.map(p => `(${p})`)
  return ROMAN.slice(0, parts).map(p => `(${p})`)
}

// Every id of a chapter. A question with parts is listed part by part.
export function inventoryItems(inv: ChapterInventory): string[] {
  const out: string[] = []
  for (const s of inv.sections) out.push(`S${s}`)
  for (const t of inv.theorems) out.push(`T${t}`)
  out.push(...count(inv.examples, 'E'), ...count(inv.remarks, 'R'), ...count(inv.activities, 'A'), ...count(inv.notes, 'N'))
  for (const [exercise, questions] of Object.entries(inv.exercises)) {
    questions.forEach((parts, i) => {
      const id = `X${exercise}.${i + 1}`
      const labels = partLabels(parts)
      if (labels.length === 0) out.push(id)
      else for (const label of labels) out.push(id + label)
    })
  }
  return out
}

// Every id a lesson accounts for.
export function lessonItems(lesson: RichLesson): string[] {
  const out: string[] = [...(lesson.covers ?? [])]
  if (lesson.example.ref) out.push(lesson.example.ref)
  for (const w of lesson.more_examples ?? []) if (w.ref) out.push(w.ref)
  for (const p of lesson.practice ?? []) out.push(p.ref + (p.part ?? ''))
  return out
}

export type Coverage = { total: number; missing: string[]; unknown: string[]; twice: string[] }

// missing: in the chapter, in no lesson. unknown: named by a lesson, not in
// the chapter. twice: an example or exercise question given by two lessons.
export function chapterCoverage(inv: ChapterInventory, lessons: RichLesson[]): Coverage {
  const wanted = inventoryItems(inv)
  const have = new Map<string, number>()
  for (const l of lessons) for (const id of lessonItems(l)) have.set(id, (have.get(id) ?? 0) + 1)
  const wantedSet = new Set(wanted)
  return {
    total: wanted.length,
    missing: wanted.filter(id => !have.has(id)),
    unknown: [...have.keys()].filter(id => !wantedSet.has(id)),
    twice: [...have.entries()].filter(([id, n]) => n > 1 && /^[EX]/.test(id)).map(([id]) => id),
  }
}

// 'E3' -> 'Example 3'; 'X1.2.3' -> 'Exercise 1.2, Question 3'.
export function refLabel(ref: string): string {
  const x = /^X([0-9]+\.[0-9]+)\.([0-9]+)$/.exec(ref)
  if (x) return `Exercise ${x[1]}, Question ${x[2]}`
  const kinds: Record<string, string> = { S: 'Section', T: 'Theorem', E: 'Example', R: 'Remark', A: 'Activity', N: 'Note' }
  const kind = kinds[ref.charAt(0)]
  return kind ? `${kind} ${ref.slice(1)}` : ref
}

// 'X1.2.3' -> '1.2'
export function exerciseOf(ref: string): string {
  const x = /^X([0-9]+\.[0-9]+)\.[0-9]+$/.exec(ref)
  return x ? x[1] : ''
}

// ---------------------------------------------------------------------------
// Summaries for the person checking the lessons: what one lesson holds, and how
// much of a chapter its lessons account for. Shown next to draft lessons only.
// ---------------------------------------------------------------------------
export type LessonContents = {
  steps: number
  worked: string[]
  exercises: { exercise: string; questions: number; answers: number }[]
  notes: number
  checks: number
  open_questions: number
  covers: string[]
}

export function lessonContents(lesson: RichLesson): LessonContents {
  const worked = [lesson.example, ...(lesson.more_examples ?? [])].map(w => (w.ref ? refLabel(w.ref) : (w.title ?? 'Worked example')))
  const byExercise = new Map<string, { questions: Set<string>; answers: number }>()
  for (const p of lesson.practice ?? []) {
    const exercise = exerciseOf(p.ref)
    const cur = byExercise.get(exercise) ?? { questions: new Set<string>(), answers: 0 }
    cur.questions.add(p.ref)
    cur.answers += 1
    byExercise.set(exercise, cur)
  }
  return {
    steps: lesson.explain.length,
    worked,
    exercises: [...byExercise.entries()].map(([exercise, v]) => ({ exercise, questions: v.questions.size, answers: v.answers })),
    notes: (lesson.notes ?? []).length,
    checks: lesson.checks.length,
    open_questions: lesson.what_if.length,
    covers: (lesson.covers ?? []).map(refLabel),
  }
}

// items: everything the chapter contains (sections, theorems, examples, remarks,
// activities, notes and exercise questions part by part). missing: how many of
// them no lesson accounts for; 0 means the chapter is complete.
export type ChapterCover = {
  lessons: number; items: number; missing: number
  sections: number; theorems: number; examples: number; questions: number; answers: number
}

export function chapterCover(inv: ChapterInventory, lessons: RichLesson[]): ChapterCover {
  const c = chapterCoverage(inv, lessons)
  return {
    lessons: lessons.length,
    items: c.total,
    missing: c.missing.length,
    sections: inv.sections.length,
    theorems: inv.theorems.length,
    examples: inv.examples,
    questions: Object.values(inv.exercises).reduce((n, qs) => n + qs.length, 0),
    answers: lessons.reduce((n, l) => n + (l.practice ?? []).length, 0),
  }
}

export type Found = {
  sections: string[]
  theorems: string[]
  examples: number[]
  exercises: Record<string, number[]>
  remarks: number
  activities: number[]
  notes: number
}

// What can be read mechanically from the chapter's markdown. The markdown is
// not perfectly regular (some examples sit inside figures, some headings lost
// their marks), so this finds most items, not all: the inventory may list
// more than this finds, never less.
export function findInMarkdown(markdown: string, chapter: number): Found {
  const lines = markdown.split(/\r?\n/)
  const lead = '^(?:#{1,6}\\s*)?[*_\\s]*'
  const sectionRe = new RegExp(`${lead}(${chapter}\\.[0-9]+(?:\\.[0-9]+)?)[*_\\s]+[A-Za-z]`)
  const theoremRe = new RegExp(`${lead}Theorem\\s+(${chapter}\\.[0-9]+)`)
  const exampleRe = new RegExp(`${lead}Example\\s*([0-9]+)\\s*[*_]*\\s*:`)
  const exerciseRe = new RegExp(`EXERCISE\\s*(${chapter}\\.[0-9]+)`)
  const questionRe = /^\*\*\s*([0-9]+)\.\s*\*\*/
  const remarkRe = new RegExp(`${lead}Remarks?\\b`)
  const activityRe = new RegExp(`${lead}Activity\\s*([0-9]+)`)
  // a bare NOTE heading is an empty page for the student's own notes, not content
  const noteRe = new RegExp(`${lead}(?:Note\\s*:|A NOTE TO THE READER)`)

  const found: Found = { sections: [], theorems: [], examples: [], exercises: {}, remarks: 0, activities: [], notes: 0 }
  const add = <T>(arr: T[], v: T) => { if (!arr.includes(v)) arr.push(v) }
  let exercise: string | null = null

  for (const line of lines) {
    const ex = exerciseRe.exec(line)
    if (ex) { exercise = ex[1]; found.exercises[exercise] = found.exercises[exercise] ?? []; continue }
    const sec = sectionRe.exec(line)
    if (sec) { add(found.sections, sec[1]); exercise = null; continue }
    if (exercise) {
      const q = questionRe.exec(line)
      if (q) add(found.exercises[exercise], Number(q[1]))
      continue
    }
    const th = theoremRe.exec(line)
    if (th) add(found.theorems, th[1])
    const eg = exampleRe.exec(line)
    if (eg) add(found.examples, Number(eg[1]))
    if (remarkRe.test(line)) found.remarks += 1
    const act = activityRe.exec(line)
    if (act) add(found.activities, Number(act[1]))
    if (noteRe.test(line)) found.notes += 1
  }
  return found
}

// Items the markdown shows that the inventory does not list. Must be empty.
export function notInInventory(found: Found, inv: ChapterInventory): string[] {
  const out: string[] = []
  for (const s of found.sections) if (!inv.sections.includes(s)) out.push(`S${s}`)
  for (const t of found.theorems) if (!inv.theorems.includes(t)) out.push(`T${t}`)
  for (const e of found.examples) if (e > inv.examples) out.push(`E${e}`)
  for (const [exercise, questions] of Object.entries(found.exercises)) {
    const listed = inv.exercises[exercise]
    if (!listed) { out.push(`X${exercise}`); continue }
    for (const q of questions) if (q > listed.length) out.push(`X${exercise}.${q}`)
  }
  if (found.remarks > inv.remarks) out.push(`remarks: found ${found.remarks}, listed ${inv.remarks}`)
  for (const a of found.activities) if (a > inv.activities) out.push(`A${a}`)
  if (found.notes > inv.notes) out.push(`notes: found ${found.notes}, listed ${inv.notes}`)
  return out
}
