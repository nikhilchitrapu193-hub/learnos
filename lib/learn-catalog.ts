// lib/learn-catalog.ts  <- REPLACE
// Pure helpers for the NCERT course (/learn): the textbook used in each class,
// chapter ordering and titles, the coverage status of a concept, and the list
// of genome concepts that are held back from students. No database access
// here, so the client pages and the unit tests can import it.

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

// Class from ids and refs such as MATH-C10CH04-003 or MATH-C7CH11. 0 when unreadable.
export function gradeOf(conceptIdOrRef: string): number {
  const m = /-C(\d+)CH\d+/.exec((conceptIdOrRef || '').trim())
  return m ? parseInt(m[1], 10) : 0
}

export function isConceptId(value: string): boolean {
  return /^[A-Z]+-C\d+CH\d+-\d+$/.test(value || '')
}

// ---------------------------------------------------------------------------
// The textbook behind each class. Titles and chapter counts were read from the
// contents pages of the source PDFs on 2026-12-14.
// ---------------------------------------------------------------------------
export type Book = { name: string; chapters: number; note: string | null }

export const BOOKS: Record<number, Book> = {
  6: { name: 'Ganita Prakash, Grade 6', chapters: 10, note: null },
  7: { name: 'Ganita Prakash, Grade 7 (Parts 1 and 2)', chapters: 15, note: null },
  8: { name: 'Ganita Prakash, Grade 8 (Parts 1 and 2)', chapters: 14, note: null },
  9: {
    name: 'Ganita Manjari, Grade 9 (Part I)',
    chapters: 8,
    note: 'Part II of the Class 9 textbook (Chapters 9 to 14) has not been loaded yet, so those chapters are not listed.',
  },
  10: { name: 'Mathematics, Textbook for Class X', chapters: 14, note: null },
  11: { name: 'Mathematics, Textbook for Class XI', chapters: 14, note: null },
  12: { name: 'Mathematics, Textbook for Class XII (Parts I and II)', chapters: 13, note: null },
}

export function bookFor(grade: number): Book {
  return BOOKS[grade] ?? { name: `Mathematics, Class ${grade}`, chapters: 0, note: null }
}

// Chapter numbering runs straight through the two parts of a textbook:
// Class 7 Part 2 starts at Chapter 9, Class 8 Part 2 at Chapter 8, Class 12 Part II at Chapter 7.
const TITLES: Record<number, string[]> = {
  6: [
    'Patterns in Mathematics', 'Lines and Angles', 'Number Play', 'Data Handling and Presentation', 'Prime Time',
    'Perimeter and Area', 'Fractions', 'Playing with Constructions', 'Symmetry', 'The Other Side of Zero',
  ],
  7: [
    'Large Numbers Around Us', 'Arithmetic Expressions', 'A Peek Beyond the Point', 'Expressions using Letter-Numbers',
    'Parallel and Intersecting Lines', 'Number Play', 'A Tale of Three Intersecting Lines', 'Working with Fractions',
    'Geometric Twins', 'Operations with Integers', 'Finding Common Ground', 'Another Peek Beyond the Point',
    'Connecting the Dots...', 'Constructions and Tilings', 'Finding the Unknown',
  ],
  8: [
    'A Square and A Cube', 'Power Play', 'A Story of Numbers', 'Quadrilaterals', 'Number Play',
    'We Distribute, Yet Things Multiply', 'Proportional Reasoning-1', 'Fractions in Disguise',
    'The Baudhayana-Pythagoras Theorem', 'Proportional Reasoning-2', 'Exploring Some Geometric Themes',
    'Tales by Dots and Lines', 'Algebra Play', 'Area',
  ],
  9: [
    'Orienting Yourself: The Use of Coordinates', 'Introduction to Linear Polynomials', 'The World of Numbers',
    'Exploring Algebraic Identities', "I'm Up and Down, and Round and Round", 'Measuring Space: Perimeter and Area',
    'The Mathematics of Maybe: Introduction to Probability',
    'Predicting What Comes Next: Exploring Sequences and Progressions',
  ],
  10: [
    'Real Numbers', 'Polynomials', 'Pair of Linear Equations in Two Variables', 'Quadratic Equations',
    'Arithmetic Progressions', 'Triangles', 'Coordinate Geometry', 'Introduction to Trigonometry',
    'Some Applications of Trigonometry', 'Circles', 'Areas Related to Circles', 'Surface Areas and Volumes',
    'Statistics', 'Probability',
  ],
  11: [
    'Sets', 'Relations and Functions', 'Trigonometric Functions', 'Complex Numbers and Quadratic Equations',
    'Linear Inequalities', 'Permutations and Combinations', 'Binomial Theorem', 'Sequences and Series',
    'Straight Lines', 'Conic Sections', 'Introduction to Three Dimensional Geometry', 'Limits and Derivatives',
    'Statistics', 'Probability',
  ],
  12: [
    'Relations and Functions', 'Inverse Trigonometric Functions', 'Matrices', 'Determinants',
    'Continuity and Differentiability', 'Application of Derivatives', 'Integrals', 'Application of Integrals',
    'Differential Equations', 'Vector Algebra', 'Three Dimensional Geometry', 'Linear Programming', 'Probability',
  ],
}

export function chapterTitle(chapterRef: string): string {
  const n = chapterNumber(chapterRef)
  return TITLES[gradeOf(chapterRef)]?.[n - 1] ?? `Chapter ${n}`
}

// ---------------------------------------------------------------------------
// Concepts held back from the student course.
//
// The Class 7, 8 and 9 concept lists were extracted in a chat, without the
// chapter text in front of the extractor (drift item D5). On 2026-12-14 every
// concept name was checked against the chapter it is attributed to. The ones
// below name a term that does not occur in that chapter of the current
// textbook, or belong to a chapter whose whole concept set does not match the
// chapter. They stay in the genome, but students are not shown them until the
// chapters are re-extracted from the source markdown.
// Evidence and method: docs/AUDIT_2026-12-14_COURSE_TOPICS.md
// ---------------------------------------------------------------------------
const HELD_BACK_IDS: string[] = [
  // Class 7
  'MATH-C7CH1-004', 'MATH-C7CH4-001', 'MATH-C7CH4-004', 'MATH-C7CH6-001', 'MATH-C7CH6-002', 'MATH-C7CH6-003',
  'MATH-C7CH11-002', 'MATH-C7CH11-003', 'MATH-C7CH12-003', 'MATH-C7CH13-004', 'MATH-C7CH13-005', 'MATH-C7CH15-002',
  // Class 8
  'MATH-C8CH05-002', 'MATH-C8CH06-003', 'MATH-C8CH07-003', 'MATH-C8CH07-004', 'MATH-C8CH07-005',
  'MATH-C8CH08-001', 'MATH-C8CH08-002', 'MATH-C8CH08-003', 'MATH-C8CH08-004', 'MATH-C8CH09-004',
  'MATH-C8CH10-001', 'MATH-C8CH10-002', 'MATH-C8CH10-003', 'MATH-C8CH10-004',
  'MATH-C8CH11-001', 'MATH-C8CH11-002', 'MATH-C8CH11-003', 'MATH-C8CH11-004',
  'MATH-C8CH12-003', 'MATH-C8CH12-004', 'MATH-C8CH13-001', 'MATH-C8CH13-002', 'MATH-C8CH13-003',
  'MATH-C8CH14-004', 'MATH-C8CH14-005',
  // Class 9
  'MATH-C9CH01-003', 'MATH-C9CH02-004', 'MATH-C9CH02-005', 'MATH-C9CH03-005', 'MATH-C9CH07-003', 'MATH-C9CH07-005',
]

const HELD_BACK = new Set(HELD_BACK_IDS)

export const HELD_BACK_COUNT = HELD_BACK_IDS.length

export function isHeldBack(conceptId: string): boolean {
  return HELD_BACK.has(conceptId)
}

// ---------------------------------------------------------------------------
// Coverage
// ---------------------------------------------------------------------------
// Decides what a student sees for one concept.
//   syllabusStatus : concepts.syllabus_status
//   entry          : the newest teaching entry for the concept, if any
//
//   live            full reviewed lesson
//   in_review       topic page; a lesson is written and waiting for the expert panel
//   not_written     topic page; no lesson written yet
//   not_in_syllabus listed as removed from the current syllabus, not opened
export function lessonStatus(
  syllabusStatus: string | null,
  entry: { review_status: string; in_current_syllabus: boolean } | null,
): LessonStatus {
  if (syllabusStatus === 'deleted_rationalised') return 'not_in_syllabus'
  if (!entry) return 'not_written'
  if (!entry.in_current_syllabus) return 'not_in_syllabus'
  return SERVABLE.includes(entry.review_status) ? 'live' : 'in_review'
}

// Every concept in the current syllabus opens a page: a full lesson when one
// has passed review, a topic page otherwise.
export function opensPage(status: LessonStatus): boolean {
  return status !== 'not_in_syllabus'
}

export type CoverageCounts = { total: number; live: number; in_review: number; not_written: number; not_in_syllabus: number }

export function countCoverage(statuses: LessonStatus[]): CoverageCounts {
  const c: CoverageCounts = { total: statuses.length, live: 0, in_review: 0, not_written: 0, not_in_syllabus: 0 }
  for (const s of statuses) c[s]++
  return c
}

// The first topic in textbook order that the student has not finished.
export function nextUp<T extends { status: LessonStatus; done: boolean }>(topics: T[]): T | null {
  return topics.find(t => opensPage(t.status) && !t.done) ?? null
}
