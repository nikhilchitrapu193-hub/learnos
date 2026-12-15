// tests/unit/rich-lessons.test.ts  <- REPLACE
// Checks every interactive lesson file that ships in the app: the format, that
// each textbook line really is in the source markdown of its chapter, and that
// drafts are shown to reviewers only. For the lessons that carry thinking,
// connections and real-world uses (lesson format 3), it also checks that every
// problem has all three, that every link leads to a lesson that exists, and
// that every answer the page checks agrees with the answer stored beside it.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RICH_LESSONS, RICH_LESSON_ERRORS } from '../../content/lessons/index'
import { comparable, enrichmentGaps, isLessonReviewer, richLessonServable, USE_FIELDS, validateRichLesson } from '../../lib/rich-lesson'
import { isHeldBack } from '../../lib/learn-catalog'
import { checkChoice, checkNumbers, checkPrimes } from '../../lib/answer-check'
import { primeFactors } from '../../lib/interactive-spec'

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

// Lessons in format 3: the ones that carry "connect".
const enriched = lessons.filter(l => l.connect)
const problemsOf = (l: (typeof lessons)[number]) => [l.example, ...(l.more_examples ?? []), ...(l.practice ?? [])]

describe('lessons that make the student think and connect', () => {
  it('cover a chapter as a whole or not at all', () => {
    // The lessons of a chapter point to one another, so a chapter is done together.
    expect(enriched.length).toBeGreaterThanOrEqual(3)
    const chapters = new Set(enriched.map(l => l.concept_id.slice(0, 12)))
    for (const l of lessons) {
      if (chapters.has(l.concept_id.slice(0, 12))) expect(l.connect, `${l.concept_id}: its chapter has started, this lesson has not`).toBeDefined()
    }
    for (const l of enriched) expect(l.version).toBeGreaterThanOrEqual(3)
  })
  it('give every problem a real-world use, a question to think about and a link', () => {
    for (const l of enriched) expect(enrichmentGaps(l), l.concept_id).toEqual([])
  })
  it('say what a lesson builds on and where it leads, with links that exist', () => {
    for (const l of enriched) {
      const before = l.connect?.before ?? []
      const after = l.connect?.after ?? []
      expect(before.length, l.concept_id).toBeGreaterThanOrEqual(2)
      expect(after.length, l.concept_id).toBeGreaterThanOrEqual(2)
      const ids: string[] = []
      for (const c of before) if (c.concept_id) { ids.push(c.concept_id); expect(c.concept_id < l.concept_id, `${l.concept_id}: "before" names a later lesson`).toBe(true) }
      for (const c of after) if (c.concept_id) { ids.push(c.concept_id); expect(c.concept_id > l.concept_id, `${l.concept_id}: "after" names an earlier lesson`).toBe(true) }
      for (const item of problemsOf(l)) {
        const link = item.link
        if (!link?.concept_id) continue
        ids.push(link.concept_id)
        expect(link.to === 'earlier' ? link.concept_id < l.concept_id : link.concept_id > l.concept_id, `${l.concept_id}: a link points the wrong way`).toBe(true)
      }
      // at least one way back and one way forward can be clicked
      expect(after.some(c => !!c.concept_id), `${l.concept_id}: no link to a later lesson`).toBe(true)
      for (const id of ids) {
        expect(RICH_LESSONS[id], `${l.concept_id} links to ${id}, which has no lesson`).toBeDefined()
        expect(id).not.toBe(l.concept_id)
      }
    }
  })
  it('give every real-world card a laboratory and name every widget correctly', () => {
    let practiceLabs = 0
    const kinds = new Set<string>()
    for (const l of enriched) {
      for (const w of l.in_the_world ?? []) {
        expect(w.figure, `${l.concept_id}: "${w.title}" has no experiment`).toBeDefined()
        expect(w.figure?.task, `${l.concept_id}: "${w.title}": a laboratory needs its task`).toBeDefined()
        kinds.add(w.figure?.widget ?? '')
      }
      for (const q of l.practice ?? []) {
        if (!q.figure) continue
        practiceLabs++
        expect(q.figure.task, `${l.concept_id} ${q.ref}: a scene needs its task`).toBeDefined()
        kinds.add(q.figure.widget)
      }
    }
    expect(practiceLabs).toBeGreaterThanOrEqual(3)
    // the chapter's laboratories are varied, not one widget everywhere
    expect(kinds.size).toBeGreaterThanOrEqual(8)
  })
  it('draw the real-world material from several walks of life', () => {
    for (const l of enriched) {
      const items = problemsOf(l)
      const used = new Set<string>((l.in_the_world ?? []).map(w => w.field))
      const count: Record<string, number> = {}
      for (const item of items) {
        const field = item.use?.field ?? ''
        expect(USE_FIELDS).toContain(field)
        used.add(field)
        count[field] = (count[field] ?? 0) + 1
      }
      expect(used.size, `${l.concept_id}: too few walks of life`).toBeGreaterThanOrEqual(5)
      for (const [field, n] of Object.entries(count)) {
        expect(n / items.length, `${l.concept_id}: ${field} is used for too many of the problems`).toBeLessThanOrEqual(0.4)
      }
      // the thinking questions of a lesson are all different, and none repeats an open question of the lesson
      const questions = [...items.map(i => i.think?.q ?? ''), ...l.what_if.map(w => w.q)]
      expect(new Set(questions).size, `${l.concept_id}: a thinking question is repeated`).toBe(questions.length)
    }
  })
  it('check typed answers against the answer stored beside them', () => {
    let checked = 0
    for (const l of enriched) {
      for (const p of l.practice ?? []) {
        const c = p.check
        if (!c) continue
        checked++
        const label = `${l.concept_id} ${p.ref}${p.part ?? ''}`
        const shown = [p.answer, ...(p.steps ?? [])].join(' ')
        if (c.kind === 'primes') {
          const primes = primeFactors(c.n)
          expect(checkPrimes(c.n, primes.join(' x ')).ok, label).toBe(true)
          expect(checkPrimes(c.n, [...primes].reverse().join(' x ')).ok, label).toBe(true)
          expect(checkPrimes(c.n, String(c.n)).ok, label).toBe(false)
          // the number asked about is the number that is checked ...
          expect(p.q.replace(/[^0-9]/g, ''), label).toBe(String(c.n))
          // ... and the stored answer shows the same primes
          for (const prime of new Set(primes)) expect(new RegExp(`(^|[^0-9])${prime}([^0-9]|$)`).test(p.answer), `${label}: ${prime} is not in the stored answer`).toBe(true)
        } else if (c.kind === 'numbers') {
          expect(checkNumbers(c.fields, c.fields.map(f => String(f.value)), c.traps).ok, label).toBe(true)
          expect(checkNumbers(c.fields, c.fields.map(f => String(f.value + 1)), c.traps).ok, label).toBe(false)
          for (const f of c.fields) expect(new RegExp(`(^|[^0-9])${f.value}([^0-9]|$)`).test(shown), `${label}: ${f.value} is not in the stored answer`).toBe(true)
          // every trap gives its own reply when the student falls into it
          for (const t of c.traps ?? []) {
            const typed = c.fields.map((f, i) => String(i === t.field ? t.value : f.value))
            expect(checkNumbers(c.fields, typed, c.traps), label).toEqual({ ok: false, say: t.say })
          }
        } else {
          expect(checkChoice(c, c.answer).ok, label).toBe(true)
          expect(c.why, `${label}: every option needs its own reply`).toBeDefined()
          for (const [i, why] of (c.why ?? []).entries()) expect(why.startsWith('Right'), `${label}: reply ${i + 1}`).toBe(i === c.answer)
        }
        expect((p.hints ?? []).length, `${label}: hints`).toBeGreaterThanOrEqual(2)
      }
    }
    expect(checked).toBeGreaterThanOrEqual(20)
  })
  it('do not keep the right option of a key-step question in one place', () => {
    const places = new Set<number>()
    for (const l of enriched) for (const p of l.practice ?? []) if (p.check?.kind === 'choice' && p.check.options.length === 4) places.add(p.check.answer)
    expect(places.size).toBeGreaterThanOrEqual(3)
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
  it('lists what a format 3 lesson still lacks', () => {
    const full = enriched[0]
    const gaps = (change: (l: Record<string, any>) => void) => {
      const l = JSON.parse(JSON.stringify(full))
      change(l)
      const check = validateRichLesson(l)
      return check.ok ? enrichmentGaps(check.lesson) : [check.error]
    }
    expect(gaps(() => {})).toEqual([])
    expect(gaps(l => { delete l.connect })).toEqual([])
    expect(gaps(l => { delete l.example.think })).toEqual([`${full.example.ref}: no question to think about`])
    expect(gaps(l => { delete l.practice[0].use })).toEqual([`${full.practice?.[0].ref}${full.practice?.[0].part ?? ''}: no real-world use`])
    expect(gaps(l => { delete l.more_examples[0].link })[0]).toContain('no link to another lesson')
    expect(gaps(l => { l.practice[1].use.text = l.practice[0].use.text })[0]).toContain('same real-world text')
    expect(gaps(l => { l.practice[0].hints = [l.practice[0].hints[0]] })[0]).toContain('at least 2 hints')
    expect(gaps(l => { l.in_the_world = l.in_the_world.slice(0, 2) })).toContain('in_the_world needs at least 3 entries')
    expect(gaps(l => { delete l.in_the_world[0].basis })[0]).toContain('without a basis')
    expect(gaps(l => { l.example.use = { field: 'Space', text: 'Rockets use this all the time.' } })[0]).toContain('states a fact without a basis')
    expect(gaps(l => { l.example.use = { field: 'Space', text: 'Suppose a rocket needs this.' } })).toEqual([])
    expect(gaps(l => { delete l.in_the_world[1].figure })[0]).toContain('no experiment to try')
    expect(gaps(l => { for (const q of l.practice) delete q.figure })).toContain('no exercise question has a scene to experiment with')
    expect(gaps(l => { l.practice[0].figure = { widget: 'no_such_lab' } })[0]).toContain('figure')
    // and the format itself refuses what cannot be shown
    expect(gaps(l => { l.example.use.field = 'Astrology' })[0]).toContain('use.field')
    expect(gaps(l => { l.example.link.to = 'sideways' })[0]).toContain('link.to')
    expect(gaps(l => { l.practice[0].check = { kind: 'primes', n: 7 } })[0]).toContain('composite')
    expect(gaps(l => { l.connect.after = [] })[0]).toContain('connect.after')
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
