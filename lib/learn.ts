// lib/learn.ts  <- NEW
// Server-side read layer for the NCERT lesson section (/learn).
// Everything a lesson page shows comes from the database: the reviewed
// teaching entry, its NCERT source line and its interactive settings record.
// No AI call is made anywhere on this path.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'
import { validateInteractiveSpec, type InteractiveSpec } from './interactive-spec'
import {
  chapterNumber, chapterTitle, conceptIndex, countCoverage, lessonStatus, SERVABLE,
  type CoverageCounts, type LessonStatus,
} from './learn-catalog'

export type IndexConcept = { concept_id: string; name: string; status: LessonStatus; has_widget: boolean }
export type IndexChapter = { chapter_ref: string; number: number; title: string; concepts: IndexConcept[]; coverage: CoverageCounts }
export type LearnIndex = { grade: number; subject: string; chapters: IndexChapter[]; coverage: CoverageCounts }

export type Lesson = {
  concept_id: string
  grade: number
  chapter_ref: string
  chapter_title: string
  name: string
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
  interactive: InteractiveSpec | null
  previous: { concept_id: string; name: string } | null
  next: { concept_id: string; name: string } | null
}

type TreatmentRow = {
  grade: number
  chapter_ref: string
  concepts: { concept_id: string | null; canonical_name: string | null; title: string | null; subject: string | null; syllabus_status: string | null } | null
}

type EntryRow = { concept_id: string; review_status: string; in_current_syllabus: boolean; version: number; interactive_spec: unknown }

// Every concept of a class, grouped by chapter, with its coverage status.
// Concepts without a lesson are listed too, so nothing is silently missing.
export async function getLearnIndex(grade: number, subject = 'mathematics'): Promise<LearnIndex> {
  const supabase = getSupabaseAdmin()

  const { data: tData, error: tErr } = await supabase
    .from('concept_treatments')
    .select('grade, chapter_ref, concepts!inner(concept_id, canonical_name, title, subject, syllabus_status)')
    .eq('grade', grade)
    .eq('concepts.subject', subject)
  if (tErr) throw new Error(`learn index: ${tErr.message}`)

  const { data: eData, error: eErr } = await supabase
    .from('concept_teaching_entries')
    .select('concept_id, review_status, in_current_syllabus, version, interactive_spec')
    .eq('grade', grade)
  if (eErr) throw new Error(`learn index: ${eErr.message}`)

  // newest version per concept
  const newest = new Map<string, EntryRow>()
  for (const e of (eData ?? []) as unknown as EntryRow[]) {
    const cur = newest.get(e.concept_id)
    if (!cur || e.version > cur.version) newest.set(e.concept_id, e)
  }

  const byChapter = new Map<string, IndexConcept[]>()
  for (const t of (tData ?? []) as unknown as TreatmentRow[]) {
    const c = t.concepts
    if (!c || !c.concept_id) continue
    const entry = newest.get(c.concept_id) ?? null
    const status = lessonStatus(c.syllabus_status, entry)
    const list = byChapter.get(t.chapter_ref) ?? []
    list.push({
      concept_id: c.concept_id,
      name: c.canonical_name ?? c.title ?? c.concept_id,
      status,
      has_widget: !!entry && validateInteractiveSpec(entry.interactive_spec).ok,
    })
    byChapter.set(t.chapter_ref, list)
  }

  const chapters: IndexChapter[] = [...byChapter.entries()]
    .map(([chapter_ref, concepts]) => {
      concepts.sort((a, b) => conceptIndex(a.concept_id) - conceptIndex(b.concept_id))
      return {
        chapter_ref,
        number: chapterNumber(chapter_ref),
        title: chapterTitle(chapter_ref),
        concepts,
        coverage: countCoverage(concepts.map(c => c.status)),
      }
    })
    .sort((a, b) => a.number - b.number)

  return {
    grade,
    subject,
    chapters,
    coverage: countCoverage(chapters.flatMap(ch => ch.concepts.map(c => c.status))),
  }
}

// One servable lesson, or null when the concept has no reviewed entry.
export async function getLesson(conceptId: string): Promise<Lesson | null> {
  if (!/^[A-Z]+-C\d+CH\d+-\d+$/.test(conceptId)) return null
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase
    .from('concept_teaching_entries')
    .select(
      'concept_id, grade, chapter_ref, canonical_name, review_status, hook, ncert_definition, ncert_span, ' +
        'ncert_source, plain_explanation, worked_example, common_mistake, why_it_matters, ' +
        'attempt_prompt, attempt_answer, attempt_hint_ladder, interactive_spec',
    )
    .eq('concept_id', conceptId)
    .in('review_status', SERVABLE)
    .eq('in_current_syllabus', true)
    .order('version', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`lesson: ${error.message}`)
  if (!data) return null
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = data as any

  const ladderRaw: unknown = e.attempt_hint_ladder
  const ladder = Array.isArray(ladderRaw) ? ladderRaw.filter((h): h is string => typeof h === 'string') : []
  const check = validateInteractiveSpec(e.interactive_spec)

  // previous / next live lesson in the same class, in textbook order
  const index = await getLearnIndex(e.grade)
  const liveOrder = index.chapters.flatMap(ch => ch.concepts.filter(c => c.status === 'live'))
  const pos = liveOrder.findIndex(c => c.concept_id === conceptId)
  const link = (c: IndexConcept | undefined) => (c ? { concept_id: c.concept_id, name: c.name } : null)

  return {
    concept_id: e.concept_id,
    grade: e.grade,
    chapter_ref: e.chapter_ref,
    chapter_title: chapterTitle(e.chapter_ref),
    name: e.canonical_name,
    review_status: e.review_status,
    hook: e.hook ?? null,
    ncert_definition: e.ncert_definition,
    ncert_span: e.ncert_span,
    ncert_source: e.ncert_source,
    plain_explanation: e.plain_explanation,
    worked_example: e.worked_example,
    common_mistake: e.common_mistake ?? null,
    why_it_matters: e.why_it_matters ?? null,
    attempt_prompt: e.attempt_prompt ?? null,
    attempt_answer: e.attempt_answer ?? null,
    attempt_hint_ladder: ladder,
    interactive: check.ok ? check.spec : null,
    previous: pos > 0 ? link(liveOrder[pos - 1]) : null,
    next: pos >= 0 ? link(liveOrder[pos + 1]) : null,
  }
}
