// tests/unit/course.test.ts  <- NEW
// The course builder (pure) and the read layer on top of the in-memory
// snapshot, run against a small fake database. Checks the two things that
// matter most: unreviewed lesson text never leaves the server, and the course
// is read from the database once, not on every click.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { buildCourse, textbookLine, type RawCourse, type RawEntry } from '../../lib/course-build'

type Row = Record<string, unknown>
const db: Record<string, Row[]> = {}
const log: string[] = []

// A stand-in for the Supabase client: just enough of the query builder.
function fakeClient() {
  return {
    from(table: string) {
      const st = { op: 'select', filters: [] as [string, string, unknown][], range: null as null | [number, number], payload: null as Row | null }
      const match = (r: Row) => st.filters.every(([kind, col, v]) =>
        kind === 'eq' ? r[col] === v : new RegExp('^' + String(v).replace(/%/g, '.*') + '$').test(String(r[col])))
      const b = {
        select: () => b, order: () => b, limit: () => b,
        range: (a: number, z: number) => { st.range = [a, z]; return b },
        eq: (col: string, v: unknown) => { st.filters.push(['eq', col, v]); return b },
        like: (col: string, v: string) => { st.filters.push(['like', col, v]); return b },
        upsert: (row: Row) => { st.op = 'upsert'; st.payload = row; return b },
        delete: () => { st.op = 'delete'; return b },
        then: (res: (v: { data: Row[] | null; error: null }) => unknown, rej?: (e: unknown) => unknown) => {
          log.push(`${st.op}:${table}`)
          let rows = db[table] ?? (db[table] = [])
          if (st.op === 'upsert' && st.payload) {
            const p = st.payload
            if (!rows.some(r => r.user_id === p.user_id && r.concept_id === p.concept_id)) rows.push({ ...p, completed_at: `t${rows.length}` })
            return Promise.resolve({ data: null, error: null }).then(res, rej)
          }
          if (st.op === 'delete') { db[table] = rows.filter(r => !match(r)); return Promise.resolve({ data: null, error: null }).then(res, rej) }
          rows = rows.filter(match)
          if (st.range) rows = rows.slice(st.range[0], st.range[1] + 1)
          return Promise.resolve({ data: rows, error: null }).then(res, rej)
        },
      }
      return b
    },
  }
}
vi.mock('../../lib/supabase-admin', () => ({ getSupabaseAdmin: () => fakeClient() }))

const SECRET = 'UNREVIEWED-TEXT-MUST-NOT-LEAK'
const entry = (concept_id: string, review_status: string, extra: Partial<RawEntry> = {}): RawEntry => ({
  concept_id, grade: 10, review_status, in_current_syllabus: true, version: 1, hook: 'A hook.',
  ncert_definition: 'A definition.', ncert_span: 'a span from the book', ncert_source: 'NCERT Class 10, Chapter 4',
  plain_explanation: review_status === 'ai_reviewed' ? SECRET : 'Plain words.', worked_example: 'An example.',
  common_mistake: null, why_it_matters: null, attempt_prompt: 'Try this.', attempt_answer: 'The answer.',
  attempt_hint_ladder: ['one', 'two', 'three'], interactive_spec: null, ...extra,
})

function fixture(): RawCourse {
  const c = (id: string, concept_id: string, name: string, extra: Row = {}) =>
    ({ id, concept_id, canonical_name: name, title: name, subject: 'mathematics', syllabus_status: 'current', ...extra })
  return {
    concepts: [
      c('u1', 'MATH-C10CH04-001', 'Quadratic Equation'),
      c('u2', 'MATH-C10CH04-002', 'Solving by Factorisation'),
      c('u3', 'MATH-C10CH04-003', 'Quadratic Formula'),
      c('u4', 'MATH-C10CH01-001', "Euclid's Division Lemma", { syllabus_status: 'deleted_rationalised' }),
      c('u5', 'MATH-C10CH01-003', 'Irrational Numbers'),
      c('u6', 'MATH-C8CH08-001', 'Linear Equation'),
      c('u7', 'MATH-C8CH01-001', 'Square of a Number'),
      c('u8', 'SCI-C6CH1-001', 'Food', { subject: 'science' }),
    ] as RawCourse['concepts'],
    treatments: [
      { id: 't1', concept_id: 'u1', grade: 10, chapter_ref: 'MATH-C10CH04' },
      { id: 't3', concept_id: 'u3', grade: 10, chapter_ref: 'MATH-C10CH04' },
      { id: 't2', concept_id: 'u2', grade: 10, chapter_ref: 'MATH-C10CH04' },
      { id: 't4', concept_id: 'u4', grade: 10, chapter_ref: 'MATH-C10CH01' },
      { id: 't5', concept_id: 'u5', grade: 10, chapter_ref: 'MATH-C10CH01' },
      { id: 't6', concept_id: 'u6', grade: 8, chapter_ref: 'MATH-C8CH08' },
      { id: 't7', concept_id: 'u7', grade: 8, chapter_ref: 'MATH-C8CH01' },
      { id: 't8', concept_id: 'u8', grade: 6, chapter_ref: 'SCI-C6CH1' },
    ],
    claims: [
      { treatment_id: 't1', verbatim_span: 'A quadratic equation in the variable x is an equation of the form shown here', source_document: 'jemh104', source_section: '4.2', created_at: '2026-07-07' },
      { treatment_id: 't1', verbatim_span: 'a later claim', source_document: 'jemh104', source_section: null, created_at: '2026-08-01' },
      { treatment_id: 't5', verbatim_span: 'Irrational Numbers', source_document: 'jemh101', source_section: 'Ch 1', created_at: '2026-07-07' },
    ],
    edges: [
      { from_concept_id: 'u1', to_concept_id: 'u2', relationship_type: 'leads_to', edge_tier: 'EXPLICIT' },
      { from_concept_id: 'u1', to_concept_id: 'u2', relationship_type: 'prerequisite', edge_tier: 'EXPLICIT' },
      { from_concept_id: 'u2', to_concept_id: 'u3', relationship_type: 'sequential', edge_tier: 'CURRICULUM_INFERRED' },
      { from_concept_id: 'u1', to_concept_id: 'u3', relationship_type: 'leads_to', edge_tier: 'PEDAGOGICAL_HYPOTHESIS' },
      { from_concept_id: 'u6', to_concept_id: 'u1', relationship_type: 'prerequisite', edge_tier: 'EXPLICIT' },
      { from_concept_id: 'u4', to_concept_id: 'u5', relationship_type: 'prerequisite', edge_tier: 'EXPLICIT' },
      { from_concept_id: 'u7', to_concept_id: 'u1', relationship_type: 'has_component', edge_tier: 'EXPLICIT' },
    ],
    entries: [
      entry('MATH-C10CH04-001', 'ai_expert_reviewed', { interactive_spec: { widget: 'quadratic_graph', initial: { a: 1, b: -2, c: -3 } } }),
      entry('MATH-C10CH04-001', 'ai_reviewed', { version: 0 }),
      entry('MATH-C10CH04-003', 'ai_reviewed', { interactive_spec: { widget: 'quadratic_graph' } }),
      entry('MATH-C10CH01-001', 'human_approved'),
    ],
  }
}

describe('course builder', () => {
  const course = buildCourse(fixture())
  const g10 = course.grades[10]

  it('lists chapters and topics in textbook order, whatever order the rows came in', () => {
    expect(g10.chapters.map(ch => ch.number)).toEqual([1, 4])
    expect(g10.chapters[1].title).toBe('Quadratic Equations')
    expect(g10.chapters[1].concepts.map(c => c.concept_id)).toEqual(['MATH-C10CH04-001', 'MATH-C10CH04-002', 'MATH-C10CH04-003'])
    expect(g10.order).toEqual(['MATH-C10CH01-003', 'MATH-C10CH04-001', 'MATH-C10CH04-002', 'MATH-C10CH04-003'])
    expect(course.grades[12].chapters).toEqual([])
  })
  it('gives each topic its status and counts them', () => {
    expect(g10.chapters[1].concepts.map(c => c.status)).toEqual(['live', 'not_written', 'in_review'])
    expect(g10.chapters[0].concepts.map(c => c.status)).toEqual(['not_in_syllabus', 'not_written'])
    expect(g10.coverage).toEqual({ total: 5, live: 1, in_review: 1, not_written: 2, not_in_syllabus: 1 })
    expect(g10.open_topics).toBe(4)
    expect(g10.lessons).toBe(1)
  })
  it('sends lesson text only for a reviewed entry, and never the unreviewed text', () => {
    expect(course.topics['MATH-C10CH04-001'].lesson?.plain_explanation).toBe('Plain words.')
    expect(course.topics['MATH-C10CH04-001'].lesson?.attempt_hint_ladder).toEqual(['one', 'two', 'three'])
    expect(course.topics['MATH-C10CH04-003'].lesson).toBeNull()
    expect(course.topics['MATH-C10CH01-001'].lesson).toBeNull()
    expect(JSON.stringify(course)).not.toContain(SECRET)
  })
  it('picks the figure: the entry record first, the default rule second, none for a removed topic', () => {
    expect(course.topics['MATH-C10CH04-001'].interactive?.initial).toEqual({ a: 1, b: -2, c: -3 })
    expect(course.topics['MATH-C10CH04-003'].interactive?.widget).toBe('quadratic_graph')
    expect(course.topics['MATH-C10CH01-003'].interactive?.widget).toBe('root_explorer')
    expect(course.topics['MATH-C10CH04-002'].interactive).toBeNull()
    expect(course.topics['MATH-C10CH01-001'].interactive).toBeNull()
    expect(g10.chapters[0].concepts.map(c => c.has_widget)).toEqual([false, true])
  })
  it('uses the earliest claim and tells a passage from a heading', () => {
    expect(course.topics['MATH-C10CH04-001'].textbook).toMatchObject({ is_passage: true, section: '4.2', source_document: 'jemh104' })
    expect(course.topics['MATH-C10CH01-003'].textbook).toEqual({ text: 'Irrational Numbers', source_document: 'jemh101', section: null, is_passage: false })
    expect(course.topics['MATH-C10CH04-002'].textbook).toBeNull()
    expect(textbookLine('   ', null, null)).toBeNull()
  })
  it('builds the study map without duplicates, hypotheses, removed or held-back topics', () => {
    expect(course.topics['MATH-C10CH04-001'].leads_to.map(l => l.concept_id)).toEqual(['MATH-C10CH04-002'])
    expect(course.topics['MATH-C10CH04-001'].builds_on).toEqual([])
    expect(course.topics['MATH-C10CH04-002'].builds_on.map(l => l.name)).toEqual(['Quadratic Equation'])
    expect(course.topics['MATH-C10CH04-003'].builds_on.map(l => l.concept_id)).toEqual(['MATH-C10CH04-002'])
    expect(course.topics['MATH-C10CH01-003'].builds_on).toEqual([])
  })
  it('links previous and next across chapters, skipping removed topics', () => {
    expect(course.topics['MATH-C10CH01-003'].previous).toBeNull()
    expect(course.topics['MATH-C10CH01-003'].next?.concept_id).toBe('MATH-C10CH04-001')
    expect(course.topics['MATH-C10CH04-003'].next).toBeNull()
  })
  it('holds back the flagged Class 8 concept and ignores other subjects', () => {
    expect(course.topics['MATH-C8CH08-001']).toBeUndefined()
    expect(course.grades[8].held_back).toBe(1)
    expect(course.grades[8].chapters.find(ch => ch.number === 8)).toMatchObject({ concepts: [], held_back: 1, title: 'Fractions in Disguise' })
    expect(course.grades[8].open_topics).toBe(1)
    expect(course.topics['SCI-C6CH1-001']).toBeUndefined()
    expect(course.grades[6].chapters).toEqual([])
  })
})

describe('read layer on the in-memory snapshot', () => {
  beforeEach(async () => {
    const f = fixture()
    db.concepts = f.concepts as unknown as Row[]
    db.concept_treatments = f.treatments as unknown as Row[]
    db.concept_source_claims = f.claims as unknown as Row[]
    db.concept_teaching_entries = f.entries as unknown as Row[]
    // more than one page of edges, to exercise the 1000-row paging
    db.concept_edges = [...Array.from({ length: 1040 }, () => ({ from_concept_id: 'x', to_concept_id: 'y', relationship_type: 'leads_to', edge_tier: 'EXPLICIT' })), ...f.edges] as unknown as Row[]
    db.lesson_progress = [
      { user_id: 'student', concept_id: 'MATH-C10CH01-003', completed_at: 't1' },
      { user_id: 'someone-else', concept_id: 'MATH-C10CH04-001', completed_at: 't2' },
    ]
    log.length = 0
    const { clearCourseSnapshot } = await import('../../lib/course-snapshot')
    clearCourseSnapshot()
  })

  it('reads the course once and answers later requests from memory', async () => {
    const { getLearnIndex, getTopic, getCourseSummary } = await import('../../lib/learn')
    await getLearnIndex(10, 'student')
    await getTopic('MATH-C10CH04-001', 'student')
    await getCourseSummary('student')
    await getLearnIndex(8, 'student')
    expect(log.filter(l => l === 'select:concepts').length).toBe(1)
    expect(log.filter(l => l === 'select:concept_edges').length).toBe(2)
    expect(log.filter(l => l === 'select:lesson_progress').length).toBe(4)
  })
  it('adds the ticks of this student only', async () => {
    const { getLearnIndex } = await import('../../lib/learn')
    const index = await getLearnIndex(10, 'student')
    expect(index.done).toBe(1)
    expect(index.open_topics).toBe(4)
    expect(index.next_up?.concept_id).toBe('MATH-C10CH04-001')
    expect(index.chapters[1].concepts.every(c => c.done === false)).toBe(true)
    expect(index.chapters[0].concepts[1].done).toBe(true)
    expect((await getLearnIndex(10, null)).done).toBe(0)
  })
  it('serves a topic page with the study map found across the paged edge rows', async () => {
    const { getTopic } = await import('../../lib/learn')
    const topic = await getTopic('MATH-C10CH04-002', 'student')
    expect(topic?.builds_on.map(l => l.concept_id)).toEqual(['MATH-C10CH04-001'])
    expect(topic?.done).toBe(false)
    expect((await getTopic('MATH-C10CH01-003', 'student'))?.done).toBe(true)
    expect(JSON.stringify(await getTopic('MATH-C10CH04-003', 'student'))).not.toContain(SECRET)
  })
  it('shows a draft interactive lesson to a listed reviewer and to nobody else', async () => {
    const { getLearnIndex, getTopic } = await import('../../lib/learn')
    const before = process.env.LESSON_PREVIEW_EMAILS
    try {
      process.env.LESSON_PREVIEW_EMAILS = 'owner@example.com'
      const asStudent = await getTopic('MATH-C10CH01-003', 'student', 'student@example.com')
      expect(asStudent?.rich).toBeNull()
      expect(asStudent?.rich_draft).toBe(false)
      expect(JSON.stringify(asStudent)).not.toContain('lighthouse')
      const asOwner = await getTopic('MATH-C10CH01-003', 'student', 'Owner@Example.com')
      expect(asOwner?.rich?.concept_id).toBe('MATH-C10CH01-003')
      expect(asOwner?.rich_draft).toBe(true)
      const row = (index: Awaited<ReturnType<typeof getLearnIndex>>) => index.chapters[0].concepts.find(c => c.concept_id === 'MATH-C10CH01-003')
      expect(row(await getLearnIndex(10, 'student', 'owner@example.com'))?.rich).toBe('draft')
      expect(row(await getLearnIndex(10, 'student', 'student@example.com'))?.rich).toBeUndefined()
      // the reviewer also gets one line per chapter saying how much of the chapter the drafts account for
      const cover = (await getLearnIndex(10, 'student', 'owner@example.com')).chapters[0].draft_cover
      expect(cover?.lessons).toBe(3)
      expect(cover?.missing).toBe(0)
      expect(cover?.examples).toBe(7)
      expect((await getLearnIndex(10, 'student', 'student@example.com')).chapters[0].draft_cover).toBeUndefined()
      delete process.env.LESSON_PREVIEW_EMAILS
      expect((await getTopic('MATH-C10CH01-003', 'student', 'owner@example.com'))?.rich).toBeNull()
    } finally {
      if (before === undefined) delete process.env.LESSON_PREVIEW_EMAILS
      else process.env.LESSON_PREVIEW_EMAILS = before
    }
  })
  it('counts a reviewed interactive lesson as a full lesson', () => {
    const course = buildCourse(fixture(), 'mathematics', new Set(['MATH-C10CH04-002', 'MATH-C10CH01-001']))
    expect(course.topics['MATH-C10CH04-002'].status).toBe('live')
    expect(course.topics['MATH-C10CH01-001'].status).toBe('not_in_syllabus')
    expect(course.grades[10].lessons).toBe(2)
  })
  it('opens nothing for unknown, removed, held-back or malformed ids', async () => {
    const { getTopic, setTopicDone } = await import('../../lib/learn')
    expect(await getTopic('MATH-C10CH09-009', 'student')).toBeNull()
    expect(await getTopic('MATH-C10CH01-001', 'student')).toBeNull()
    expect(await getTopic('MATH-C8CH08-001', 'student')).toBeNull()
    expect(await getTopic("x' or 1=1", 'student')).toBeNull()
    expect(await setTopicDone('student', 'MATH-C8CH08-001', true)).toBe(false)
    expect(await setTopicDone('student', 'MATH-C10CH01-001', true)).toBe(false)
  })
  it('marks a topic done and not done, and counts it in the summary', async () => {
    const { getCourseSummary, getTopic, setTopicDone } = await import('../../lib/learn')
    expect(await setTopicDone('student', 'MATH-C10CH04-001', true)).toBe(true)
    expect(await setTopicDone('student', 'MATH-C10CH04-001', true)).toBe(true)
    expect(db.lesson_progress.filter(r => r.user_id === 'student').length).toBe(2)
    expect((await getTopic('MATH-C10CH04-001', 'student'))?.done).toBe(true)
    const summary = await getCourseSummary('student')
    expect(summary.grades.find(g => g.grade === 10)).toMatchObject({ chapters: 2, topics: 4, lessons: 1, done: 2 })
    expect(summary.grades.find(g => g.grade === 8)).toMatchObject({ chapters: 2, topics: 1, lessons: 0, done: 0 })
    expect(summary.last_grade).toBe(10)
    expect(await setTopicDone('student', 'MATH-C10CH04-001', false)).toBe(true)
    expect((await getTopic('MATH-C10CH04-001', 'student'))?.done).toBe(false)
    expect(db.lesson_progress.some(r => r.user_id === 'someone-else')).toBe(true)
  })
})
