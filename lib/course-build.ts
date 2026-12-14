// lib/course-build.ts  <- NEW
// Turns the raw genome rows into the finished NCERT course: every class, every
// chapter, every topic page, ready to send. Pure: no database, no network, no
// clock. lib/course-snapshot.ts loads the rows once and keeps the result in
// memory; the unit tests build a course from a handful of rows.
//
// Nothing about a single student is in here. Progress is added per request.
import { validateInteractiveSpec, type InteractiveSpec } from './interactive-spec'
import {
  bookFor, chapterNumber, chapterTitle, conceptIndex, countCoverage, GRADES, isConceptId, isHeldBack,
  lessonStatus, opensPage, SERVABLE,
  type CoverageCounts, type LessonStatus,
} from './learn-catalog'
import { fallbackSpec } from './learn-widgets'

// ----- rows as they come from the database -----
export type RawConcept = {
  id: string; concept_id: string | null; canonical_name: string | null; title: string | null
  subject: string | null; syllabus_status: string | null
}
export type RawTreatment = { id: string; concept_id: string; grade: number; chapter_ref: string }
export type RawClaim = {
  treatment_id: string; verbatim_span: string | null; source_document: string | null
  source_section: string | null; created_at: string | null
}
export type RawEdge = { from_concept_id: string; to_concept_id: string; relationship_type: string; edge_tier: string }
export type RawEntry = {
  concept_id: string; grade: number; review_status: string; in_current_syllabus: boolean; version: number
  hook: string | null; ncert_definition: string | null; ncert_span: string | null; ncert_source: string | null
  plain_explanation: string | null; worked_example: string | null; common_mistake: string | null
  why_it_matters: string | null; attempt_prompt: string | null; attempt_answer: string | null
  attempt_hint_ladder: unknown; interactive_spec: unknown
}
export type RawCourse = {
  concepts: RawConcept[]; treatments: RawTreatment[]; claims: RawClaim[]; edges: RawEdge[]; entries: RawEntry[]
}

// ----- the finished course -----
export type LessonBody = {
  review_status: string
  hook: string | null
  ncert_definition: string
  ncert_span: string
  ncert_source: string
  plain_explanation: string
  worked_example: string
  common_mistake: string | null
  why_it_matters: string | null
  attempt_prompt: string | null
  attempt_answer: string | null
  attempt_hint_ladder: string[]
}
export type TextbookLine = { text: string; source_document: string | null; section: string | null; is_passage: boolean }
export type MapLink = { concept_id: string; name: string; grade: number; relationship: string; tier: string }
export type TopicLink = { concept_id: string; name: string }

export type CourseTopic = {
  concept_id: string
  grade: number
  chapter_ref: string
  chapter_number: number
  chapter_title: string
  book: string
  name: string
  status: LessonStatus
  lesson: LessonBody | null
  textbook: TextbookLine | null
  interactive: InteractiveSpec | null
  builds_on: MapLink[]
  leads_to: MapLink[]
  previous: TopicLink | null
  next: TopicLink | null
}
export type CourseConcept = { concept_id: string; name: string; status: LessonStatus; has_widget: boolean }
export type CourseChapter = {
  chapter_ref: string; number: number; title: string; concepts: CourseConcept[]; coverage: CoverageCounts; held_back: number
}
export type CourseGrade = {
  grade: number
  subject: string
  book: string
  note: string | null
  chapters: CourseChapter[]
  coverage: CoverageCounts
  open_topics: number
  lessons: number
  held_back: number
  // every topic a student can open, in textbook order
  order: string[]
}
export type Course = { grades: Record<number, CourseGrade>; topics: Record<string, CourseTopic> }

const MAP_RELATIONS = ['prerequisite', 'leads_to', 'sequential']
const MAX_LINKS = 6

// A span long enough to read as a sentence is shown as a quotation; a short
// one (often just a heading) is shown as the place to look in the book.
export function textbookLine(span: string | null, doc: string | null, section: string | null): TextbookLine | null {
  const text = (span ?? '').replace(/\s+/g, ' ').trim()
  if (text === '') return null
  return {
    text,
    source_document: doc,
    section: section && !/^ch\s*\d+$/i.test(section.trim()) ? section.trim() : null,
    is_passage: text.length >= 40 && text.includes(' '),
  }
}

// The lesson text of an entry, or null unless it has passed review. This is
// the only place teaching text leaves the raw rows.
export function lessonBody(entry: RawEntry | null): LessonBody | null {
  if (!entry || !SERVABLE.includes(entry.review_status) || entry.in_current_syllabus !== true) return null
  if (!entry.ncert_definition || !entry.ncert_span || !entry.ncert_source || !entry.plain_explanation || !entry.worked_example) {
    return null
  }
  const ladder = Array.isArray(entry.attempt_hint_ladder)
    ? (entry.attempt_hint_ladder as unknown[]).filter((h): h is string => typeof h === 'string')
    : []
  return {
    review_status: entry.review_status,
    hook: entry.hook ?? null,
    ncert_definition: entry.ncert_definition,
    ncert_span: entry.ncert_span,
    ncert_source: entry.ncert_source,
    plain_explanation: entry.plain_explanation,
    worked_example: entry.worked_example,
    common_mistake: entry.common_mistake ?? null,
    why_it_matters: entry.why_it_matters ?? null,
    attempt_prompt: entry.attempt_prompt ?? null,
    attempt_answer: entry.attempt_answer ?? null,
    attempt_hint_ladder: ladder,
  }
}

// servableRich: concepts that have a reviewed interactive lesson in content/lessons/.
// They count as full lessons even when the teaching library has no reviewed entry.
export function buildCourse(raw: RawCourse, subject = 'mathematics', servableRich: ReadonlySet<string> = new Set()): Course {
  // concepts of this subject, by database id
  const concepts = new Map<string, { concept_id: string; name: string; syllabus_status: string | null }>()
  for (const c of raw.concepts) {
    if (c.subject !== subject || !c.concept_id || !isConceptId(c.concept_id)) continue
    concepts.set(c.id, { concept_id: c.concept_id, name: c.canonical_name ?? c.title ?? c.concept_id, syllabus_status: c.syllabus_status })
  }

  // newest teaching entry per concept
  const entries = new Map<string, RawEntry>()
  for (const e of raw.entries) {
    const cur = entries.get(e.concept_id)
    if (!cur || e.version > cur.version) entries.set(e.concept_id, e)
  }

  // earliest source claim per treatment
  const claims = new Map<string, RawClaim>()
  for (const cl of raw.claims) {
    const cur = claims.get(cl.treatment_id)
    if (!cur || (cl.created_at ?? '') < (cur.created_at ?? '')) claims.set(cl.treatment_id, cl)
  }

  const topics: Record<string, CourseTopic> = {}
  const byGrade = new Map<number, Map<string, { concepts: CourseConcept[]; held: number }>>()

  for (const t of raw.treatments) {
    const c = concepts.get(t.concept_id)
    if (!c || !GRADES.includes(t.grade)) continue
    const chapters = byGrade.get(t.grade) ?? new Map<string, { concepts: CourseConcept[]; held: number }>()
    byGrade.set(t.grade, chapters)
    const bucket = chapters.get(t.chapter_ref) ?? { concepts: [], held: 0 }
    chapters.set(t.chapter_ref, bucket)
    if (isHeldBack(c.concept_id)) { bucket.held++; continue }

    const entry = entries.get(c.concept_id) ?? null
    const fromEntry = lessonStatus(c.syllabus_status, entry)
    const status = fromEntry !== 'not_in_syllabus' && servableRich.has(c.concept_id) ? 'live' : fromEntry
    const own = entry ? validateInteractiveSpec(entry.interactive_spec) : null
    const interactive = opensPage(status) ? (own && own.ok ? own.spec : fallbackSpec(t.chapter_ref, c.name)) : null
    const claim = claims.get(t.id)

    bucket.concepts.push({ concept_id: c.concept_id, name: c.name, status, has_widget: interactive !== null })
    topics[c.concept_id] = {
      concept_id: c.concept_id,
      grade: t.grade,
      chapter_ref: t.chapter_ref,
      chapter_number: chapterNumber(t.chapter_ref),
      chapter_title: chapterTitle(t.chapter_ref),
      book: bookFor(t.grade).name,
      name: c.name,
      status,
      lesson: status === 'live' ? lessonBody(entry) : null,
      textbook: claim ? textbookLine(claim.verbatim_span, claim.source_document, claim.source_section) : null,
      interactive,
      builds_on: [],
      leads_to: [],
      previous: null,
      next: null,
    }
  }

  // study map: what the genome links before and after each topic
  const linkable = (id: string): CourseTopic | null => {
    const c = concepts.get(id)
    if (!c || c.syllabus_status === 'deleted_rationalised') return null
    const topic = topics[c.concept_id]
    return topic && opensPage(topic.status) ? topic : null
  }
  const add = (list: MapLink[], other: CourseTopic, e: RawEdge) => {
    if (list.some(l => l.concept_id === other.concept_id)) return
    list.push({ concept_id: other.concept_id, name: other.name, grade: other.grade, relationship: e.relationship_type, tier: e.edge_tier })
  }
  for (const e of raw.edges) {
    if (!MAP_RELATIONS.includes(e.relationship_type) || e.edge_tier === 'PEDAGOGICAL_HYPOTHESIS') continue
    if (e.from_concept_id === e.to_concept_id) continue
    const from = linkable(e.from_concept_id)
    const to = linkable(e.to_concept_id)
    if (!from || !to) continue
    add(from.leads_to, to, e)
    add(to.builds_on, from, e)
  }
  const tidy = (list: MapLink[]) =>
    list.sort((a, b) => a.grade - b.grade || a.concept_id.localeCompare(b.concept_id)).slice(0, MAX_LINKS)

  const grades: Record<number, CourseGrade> = {}
  for (const grade of GRADES) {
    const chapters: CourseChapter[] = [...(byGrade.get(grade) ?? new Map()).entries()]
      .map(([chapter_ref, bucket]: [string, { concepts: CourseConcept[]; held: number }]) => {
        bucket.concepts.sort((a, b) => conceptIndex(a.concept_id) - conceptIndex(b.concept_id))
        return {
          chapter_ref,
          number: chapterNumber(chapter_ref),
          title: chapterTitle(chapter_ref),
          concepts: bucket.concepts,
          coverage: countCoverage(bucket.concepts.map(c => c.status)),
          held_back: bucket.held,
        }
      })
      .sort((a, b) => a.number - b.number)

    const all = chapters.flatMap(ch => ch.concepts)
    const open = all.filter(c => opensPage(c.status))
    open.forEach((c, i) => {
      const topic = topics[c.concept_id]
      const prev = open[i - 1]
      const next = open[i + 1]
      topic.previous = prev ? { concept_id: prev.concept_id, name: prev.name } : null
      topic.next = next ? { concept_id: next.concept_id, name: next.name } : null
    })
    const book = bookFor(grade)
    grades[grade] = {
      grade,
      subject,
      book: book.name,
      note: book.note,
      chapters,
      coverage: countCoverage(all.map(c => c.status)),
      open_topics: open.length,
      lessons: open.filter(c => c.status === 'live').length,
      held_back: chapters.reduce((n, ch) => n + ch.held_back, 0),
      order: open.map(c => c.concept_id),
    }
  }

  for (const topic of Object.values(topics)) {
    topic.builds_on = tidy(topic.builds_on)
    topic.leads_to = tidy(topic.leads_to)
  }

  return { grades, topics }
}
