// lib/learn-catalog.ts  <- NEW
// Pure helpers for the NCERT lesson section: chapter ordering, chapter titles
// and the coverage status of a concept. No database access here, so the
// client pages and the unit tests can import it.

export type LessonStatus = 'live' | 'in_review' | 'not_written' | 'not_in_syllabus'

export const SERVABLE = ['ai_expert_reviewed', 'human_approved']

export const GRADES = [6, 7, 8, 9, 10, 11, 12]

// Chapter number from refs such as MATH-C6CH1, MATH-C10CH04, MATH-C7CH11.
export function chapterNumber(chapterRef: string): number {
  const m = /CH(\d+)$/i.exec((chapterRef || '').trim())
  return m ? parseInt(m[1], 10) : 0
}

// Position of a concept inside its chapter from ids such as MATH-C10CH04-003.
export function conceptIndex(conceptId: string): number {
  const m = /-(\d+)$/.exec((conceptId || '').trim())
  return m ? parseInt(m[1], 10) : 0
}

// Titles are listed only where they have been checked against the textbook.
// Any chapter not listed here is shown as "Chapter N".
const CHAPTER_TITLES: Record<string, string> = {
  'MATH-C10CH01': 'Real Numbers',
  'MATH-C10CH02': 'Polynomials',
  'MATH-C10CH03': 'Pair of Linear Equations in Two Variables',
  'MATH-C10CH04': 'Quadratic Equations',
  'MATH-C10CH05': 'Arithmetic Progressions',
  'MATH-C10CH06': 'Triangles',
  'MATH-C10CH07': 'Coordinate Geometry',
  'MATH-C10CH08': 'Introduction to Trigonometry',
  'MATH-C10CH09': 'Some Applications of Trigonometry',
  'MATH-C10CH10': 'Circles',
  'MATH-C10CH11': 'Areas Related to Circles',
  'MATH-C10CH12': 'Surface Areas and Volumes',
  'MATH-C10CH13': 'Statistics',
  'MATH-C10CH14': 'Probability',
}

export function chapterTitle(chapterRef: string): string {
  return CHAPTER_TITLES[chapterRef] ?? `Chapter ${chapterNumber(chapterRef)}`
}

// Decides what a student sees for one concept.
//   syllabusStatus : concepts.syllabus_status
//   entry          : the newest teaching entry for the concept, if any
export function lessonStatus(
  syllabusStatus: string | null,
  entry: { review_status: string; in_current_syllabus: boolean } | null,
): LessonStatus {
  if (syllabusStatus === 'deleted_rationalised') return 'not_in_syllabus'
  if (!entry) return 'not_written'
  if (!entry.in_current_syllabus) return 'not_in_syllabus'
  return SERVABLE.includes(entry.review_status) ? 'live' : 'in_review'
}

export type CoverageCounts = { total: number; live: number; in_review: number; not_written: number; not_in_syllabus: number }

export function countCoverage(statuses: LessonStatus[]): CoverageCounts {
  const c: CoverageCounts = { total: statuses.length, live: 0, in_review: 0, not_written: 0, not_in_syllabus: 0 }
  for (const s of statuses) c[s]++
  return c
}
