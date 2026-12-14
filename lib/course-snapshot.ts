// lib/course-snapshot.ts  <- NEW
// The whole NCERT course, loaded from the database once and kept in memory.
//
// Why: the course is the same for every student and changes only when content
// is updated, but the first version of /learn asked the database for it again
// on every click (up to ten round trips for one topic page, each a trip from
// India to the database in Sydney). Now five plain reads run side by side once,
// lib/course-build.ts turns them into the finished course, and every request
// for the next few minutes is answered from memory. Only a student's own
// progress is still read per request.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'
import { RICH_LESSONS } from '../content/lessons/index'
import { richLessonServable } from './rich-lesson'
import {
  buildCourse,
  type Course, type RawClaim, type RawConcept, type RawCourse, type RawEdge, type RawEntry, type RawTreatment,
} from './course-build'

// How long a loaded course is served before it is read again in the background.
const FRESH_MS = 5 * 60 * 1000
const PAGE = 1000

let cached: { at: number; course: Course } | null = null
let loading: Promise<Course> | null = null

// Reads a whole table in pages of 1000 rows (the API never returns more per call).
async function readAll<T>(table: string, columns: string): Promise<T[]> {
  const supabase = getSupabaseAdmin()
  const rows: T[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table).select(columns).order('id', { ascending: true }).range(from, from + PAGE - 1)
    if (error) throw new Error(`course snapshot, ${table}: ${error.message}`)
    const page = (data ?? []) as unknown as T[]
    rows.push(...page)
    if (page.length < PAGE) return rows
  }
}

async function loadRaw(): Promise<RawCourse> {
  const [concepts, treatments, claims, edges, entries] = await Promise.all([
    readAll<RawConcept>('concepts', 'id, concept_id, canonical_name, title, subject, syllabus_status'),
    readAll<RawTreatment>('concept_treatments', 'id, concept_id, grade, chapter_ref'),
    readAll<RawClaim>('concept_source_claims', 'treatment_id, verbatim_span, source_document, source_section, created_at'),
    readAll<RawEdge>('concept_edges', 'from_concept_id, to_concept_id, relationship_type, edge_tier'),
    readAll<RawEntry>(
      'concept_teaching_entries',
      'concept_id, grade, review_status, in_current_syllabus, version, hook, ncert_definition, ncert_span, ncert_source, ' +
        'plain_explanation, worked_example, common_mistake, why_it_matters, attempt_prompt, attempt_answer, ' +
        'attempt_hint_ladder, interactive_spec',
    ),
  ])
  return { concepts, treatments, claims, edges, entries }
}

function refresh(): Promise<Course> {
  if (!loading) {
    loading = loadRaw()
      .then(raw => {
        const reviewed = new Set(Object.values(RICH_LESSONS).filter(richLessonServable).map(l => l.concept_id))
        const course = buildCourse(raw, 'mathematics', reviewed)
        cached = { at: Date.now(), course }
        return course
      })
      .finally(() => { loading = null })
  }
  return loading
}

// The finished course. The first call after the server starts waits for the
// database; later calls return at once. When the copy is older than FRESH_MS it
// is still returned at once and a new one is loaded in the background. If that
// reload fails, the old copy keeps being served.
export async function getCourse(): Promise<Course> {
  if (!cached) return refresh()
  if (Date.now() - cached.at > FRESH_MS) refresh().catch(() => { /* keep serving the copy we have */ })
  return cached.course
}

// Forget the copy in memory, so the next request reads the database again.
export function clearCourseSnapshot(): void {
  cached = null
}
