// tests/unit/rich-lessons.test.ts  <- NEW
// Checks every interactive lesson file that ships in the app: the format, that
// each textbook line really is in the source markdown of its chapter, and that
// drafts are shown to reviewers only.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RICH_LESSONS, RICH_LESSON_ERRORS } from '../../content/lessons/index'
import { comparable, isLessonReviewer, richLessonServable, validateRichLesson } from '../../lib/rich-lesson'
import { isHeldBack } from '../../lib/learn-catalog'

function findMarkdown(dir: string, name: string): string | null {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) { const hit = findMarkdown(full, name); if (hit) return hit } else if (entry === name) return full
  }
  return null
}

const lessons = Object.values(RICH_LESSONS)

describe('interactive lesson files', () => {
  it('all load without errors', () => {
    expect(RICH_LESSON_ERRORS).toEqual([])
    expect(lessons.length).toBeGreaterThanOrEqual(43)
  })
  it('quote a textbook line that is really in the source markdown of the chapter', () => {
    for (const l of lessons) {
      const file = findMarkdown(join(process.cwd(), 'knowledge', 'source_markdown'), `${l.source.file}.md`)
      expect(file, `${l.concept_id}: source file ${l.source.file}.md not found`).not.toBeNull()
      const haystack = comparable(readFileSync(file as string, 'utf8'))
      expect(haystack.includes(comparable(l.source.span)), `${l.concept_id}: span not found in ${l.source.file}.md`).toBe(true)
      expect(comparable(l.source.span).length).toBeGreaterThanOrEqual(40)
    }
  })
  it('belong to the course and have something to do at every stage', () => {
    for (const l of lessons) {
      expect(isHeldBack(l.concept_id)).toBe(false)
      expect(l.figure, `${l.concept_id}: no figure`).not.toBeNull()
      expect(l.explain.some(s => !!s.why)).toBe(true)
      expect(l.checks.length).toBeGreaterThanOrEqual(3)
      expect(l.what_if.length).toBeGreaterThanOrEqual(3)
      for (const c of l.checks) expect(c.why[c.answer].startsWith('Right')).toBe(true)
    }
  })
  it('are drafts for now: not shown to students', () => {
    for (const l of lessons) expect(richLessonServable(l)).toBe(false)
  })
  it('do not keep the right answer in a favourite position', () => {
    // With four options each position should be right about a quarter of the time.
    // Written naturally, the right option lands in second place far too often (it did
    // in 86 of the first 172 questions), and students learn to guess by position.
    const right = [0, 0, 0, 0]
    let total = 0
    for (const l of lessons) {
      for (const q of [l.predict, ...l.checks]) {
        if (q.options.length !== 4) continue
        right[q.answer]++
        total++
      }
    }
    if (total >= 40) {
      for (const count of right) {
        expect(count / total).toBeGreaterThanOrEqual(0.15)
        expect(count / total).toBeLessThanOrEqual(0.35)
      }
    }
  })
  it('use only characters that the fonts shipped with the app can draw', () => {
    // Every character beyond the plain keyboard set must be in the font files in
    // public/fonts (Anek Latin and Source Serif 4, the maths subset, and the subset
    // with raised and lowered figures, fractions and the rupee sign). Anything else
    // would depend on the fonts of the student's device and can show up as an empty box.
    // If a new character is needed, add it to a font file first, then to this list.
    const DRAWABLE: [number, number][] = [
      [0xa0, 0xff], [0x131, 0x131], [0x152, 0x153], [0x2bb, 0x2bc], [0x2c6, 0x2c6], [0x2da, 0x2da], [0x2dc, 0x2dc],
      [0x300, 0x301], [0x303, 0x304], [0x308, 0x309], [0x323, 0x323], [0x391, 0x3a1], [0x3a3, 0x3a9], [0x3b1, 0x3c9],
      [0x3d1, 0x3d1], [0x3d5, 0x3d6], [0x3dc, 0x3dd], [0x3f0, 0x3f1], [0x3f4, 0x3f6], [0x2009, 0x2009], [0x200b, 0x200b],
      [0x2013, 0x2014], [0x2018, 0x201a], [0x201c, 0x201e], [0x2022, 0x2022], [0x2026, 0x2026], [0x2032, 0x2033],
      [0x2039, 0x203a], [0x2044, 0x2044], [0x2070, 0x2071], [0x2074, 0x208e], [0x2090, 0x209c], [0x20ac, 0x20ac],
      [0x20b9, 0x20b9], [0x2122, 0x2122], [0x2150, 0x215f], [0x2190, 0x22ff], [0x25a1, 0x25a1], [0x25b2, 0x25b3],
      [0x25cb, 0x25cb],
    ]
    const odd = new Set<string>()
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry)
        if (statSync(full).isDirectory()) { walk(full); continue }
        if (!entry.endsWith('.json')) continue
        const text = readFileSync(full, 'utf8')
        for (let i = 0; i < text.length; i++) {
          const c = text.charCodeAt(i)
          if (c === 9 || c === 10 || c === 13 || (c >= 32 && c <= 126)) continue
          if (!DRAWABLE.some(([from, to]) => c >= from && c <= to)) odd.add(`${entry}: U+${c.toString(16).toUpperCase()}`)
        }
      }
    }
    walk(join(process.cwd(), 'content', 'lessons'))
    expect([...odd]).toEqual([])
  })
})

describe('interactive lesson rules', () => {
  const good = JSON.parse(JSON.stringify(lessons[0]))
  const broken = (change: (l: Record<string, any>) => void) => { const l = JSON.parse(JSON.stringify(good)); change(l); return validateRichLesson(l) }

  it('accepts a good lesson and rejects broken ones', () => {
    expect(validateRichLesson(good).ok).toBe(true)
    expect(broken(l => { l.concept_id = 'nope' }).ok).toBe(false)
    expect(broken(l => { l.status = 'approved_by_me' }).ok).toBe(false)
    expect(broken(l => { l.predict.answer = 9 }).ok).toBe(false)
    expect(broken(l => { l.checks[0].why.pop() }).ok).toBe(false)
    expect(broken(l => { l.checks[0].options[1] = l.checks[0].options[0] }).ok).toBe(false)
    expect(broken(l => { l.explain = [l.explain[0]] }).ok).toBe(false)
    expect(broken(l => { l.figure = { widget: 'no_such_widget' } }).ok).toBe(false)
    expect(broken(l => { l.source.span = '' }).ok).toBe(false)
    expect(broken(l => { delete l.your_question }).ok).toBe(false)
    expect(validateRichLesson(null).ok).toBe(false)
  })
  it('shows drafts only to listed reviewers', () => {
    expect(isLessonReviewer('Owner@Example.com', 'owner@example.com, second@example.com')).toBe(true)
    expect(isLessonReviewer('student@example.com', 'owner@example.com')).toBe(false)
    expect(isLessonReviewer('owner@example.com', undefined)).toBe(false)
    expect(isLessonReviewer('owner@example.com', '')).toBe(false)
    expect(isLessonReviewer(null, 'owner@example.com')).toBe(false)
    expect(richLessonServable({ ...good, status: 'ai_expert_reviewed' })).toBe(true)
    expect(richLessonServable({ ...good, status: 'human_approved' })).toBe(true)
  })
  it('compares text without emphasis marks, tags, spacing or superscript styling', () => {
    expect(comparable('_If p divides a_<sup>_2_</sup> _, then_')).toBe(comparable('If p divides a' + String.fromCharCode(178) + ', then'))
    expect(comparable('expressed_ ( _factorised_ ) _as')).toBe(comparable('expressed (factorised) as'))
  })
})
