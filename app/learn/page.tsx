'use client'

// app/learn/page.tsx  <- REPLACE
// NCERT Mathematics, the course every signed-in user has. Pick a class and
// see every chapter of the textbook and every topic in it, in textbook order.
// Every topic in the current syllabus opens a page: a full lesson where one
// has passed review, a topic page otherwise. Ticks in the margin show what
// this student has finished.

import { useEffect, useState } from 'react'
import Link from 'next/link'
import AppHeader from '@/app/components/AppHeader'
import { GRADES, opensPage, type CoverageCounts, type LessonStatus } from '@/lib/learn-catalog'
import type { ChapterCover } from '@/lib/lesson-coverage'

type IndexConcept = { concept_id: string; name: string; status: LessonStatus; has_widget: boolean; done: boolean; rich?: 'ready' | 'draft' }
type IndexChapter = {
  chapter_ref: string; number: number; title: string; concepts: IndexConcept[]; coverage: CoverageCounts; held_back: number
  draft_cover?: ChapterCover
}

// One line under a chapter title, for the reviewer: how much of the chapter the
// draft lessons account for. The server sends it to reviewers only.
function DraftCover({ cover }: { cover: ChapterCover }) {
  const parts = [
    `${cover.sections} ${cover.sections === 1 ? 'section' : 'sections'}`,
    ...(cover.theorems > 0 ? [`${cover.theorems} ${cover.theorems === 1 ? 'theorem' : 'theorems'}`] : []),
    `${cover.examples} worked examples`,
    `${cover.questions} exercise questions (${cover.answers} answers with working)`,
  ]
  return (
    <p className="section-note" style={{ padding: '0 0 10px', margin: 0 }}>
      {cover.missing === 0
        ? `Only you see this line. The ${cover.lessons} draft lessons account for everything in this chapter of the textbook: ${parts.join(', ')}, and every remark, activity and note. ${cover.items} things in all, none missing.`
        : `Only you see this line. ${cover.missing} of the ${cover.items} things in this chapter of the textbook are not in a lesson yet.`}
    </p>
  )
}
type LearnIndex = {
  grade: number
  subject: string
  book: string
  note: string | null
  chapters: IndexChapter[]
  coverage: CoverageCounts
  open_topics: number
  done: number
  held_back: number
  next_up: { concept_id: string; name: string } | null
}

const GRADE_KEY = 'learnos-grade'

function initialGrade(): number {
  try {
    const fromUrl = Number(new URLSearchParams(window.location.search).get('grade'))
    if (GRADES.includes(fromUrl)) return fromUrl
    const stored = Number(window.localStorage.getItem(GRADE_KEY))
    if (GRADES.includes(stored)) return stored
  } catch { /* fall through to the default */ }
  return 10
}

function StatusTag({ status, rich }: { status: LessonStatus; rich?: 'ready' | 'draft' }) {
  if (rich === 'ready') return <span className="tag tag--lesson">Interactive lesson</span>
  if (rich === 'draft') return <span className="tag tag--review">Draft lesson, only you see it</span>
  if (status === 'live') return <span className="tag tag--lesson">Lesson</span>
  if (status === 'in_review') return <span className="tag tag--review">Lesson in review</span>
  return <span className="tag tag--topic">Topic page</span>
}

export default function LearnIndexPage() {
  const [grade, setGrade] = useState<number | null>(null)
  const [index, setIndex] = useState<LearnIndex | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { setGrade(initialGrade()) }, [])

  useEffect(() => {
    if (grade === null) return
    let cancelled = false
    setIndex(null)
    setError(null)
    fetch(`/api/learn?grade=${grade}`)
      .then(async res => {
        const body = await res.json().catch(() => null)
        if (cancelled) return
        if (res.status === 401) { window.location.href = '/login'; return }
        if (!res.ok) { setError((body && body.error) || `The course could not be loaded (the server answered ${res.status}). Stop the server, start it again and reload this page.`); return }
        setIndex(body as LearnIndex)
      })
      .catch(() => { if (!cancelled) setError('The course could not be loaded. Check your connection and try again.') })
    return () => { cancelled = true }
  }, [grade])

  function chooseGrade(g: number) {
    setGrade(g)
    try {
      window.localStorage.setItem(GRADE_KEY, String(g))
      window.history.replaceState(null, '', `/learn?grade=${g}`)
    } catch { /* storage and history are optional */ }
  }

  const percent = index && index.open_topics > 0 ? Math.round((index.done / index.open_topics) * 100) : 0
  const drafts = index ? index.chapters.reduce((n, ch) => n + ch.concepts.filter(c => c.rich === 'draft').length, 0) : 0

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <AppHeader />
      <main className="page" style={{ maxWidth: 920 }}>
        <div className="learn-head">
          <div>
            <h1 className="page-title">NCERT Mathematics{grade !== null ? `, Class ${grade}` : ''}</h1>
            <p className="page-sub" style={{ marginBottom: 16 }}>
              {index ? index.book : 'Every chapter and every topic, in textbook order.'}
            </p>
            <div className="class-picker" role="tablist" aria-label="Choose your class">
              {GRADES.map(g => (
                <button key={g} type="button" role="tab" aria-selected={g === grade} onClick={() => chooseGrade(g)}>
                  {g}
                </button>
              ))}
            </div>
          </div>
          {index && (
            <div className="learn-summary">
              <div><strong>{index.chapters.length}</strong><span>chapters</span></div>
              <div><strong>{index.open_topics}</strong><span>topics</span></div>
              <div><strong>{index.coverage.live}</strong><span>full lessons</span></div>
              {drafts > 0 && <div><strong>{drafts}</strong><span>draft lessons (only you)</span></div>}
              <div><strong>{index.done}</strong><span>done by you</span></div>
            </div>
          )}
        </div>

        {error && <div className="notice notice--error" role="alert">{error}</div>}
        {!index && !error && <div className="notice">Loading the chapters...</div>}

        {index && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', marginBottom: 34 }}>
              {index.next_up && (
                <Link href={`/learn/${encodeURIComponent(index.next_up.concept_id)}`} className="btn btn--primary">
                  {index.done > 0 ? 'Continue' : 'Start'}: {index.next_up.name}
                </Link>
              )}
              <div style={{ flex: 1, minWidth: 180 }}>
                <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Course progress">
                  <span style={{ width: `${percent}%` }} />
                </div>
                <div className="today__label" style={{ marginTop: 6 }}>{index.done} of {index.open_topics} topics done</div>
              </div>
            </div>

            {index.chapters.length === 0 && (
              <div className="notice">No chapters are loaded for this class yet.</div>
            )}

            {index.chapters.map(ch => {
              const open = ch.concepts.filter(c => opensPage(c.status))
              const doneCount = open.filter(c => c.done).length
              return (
                <section key={ch.chapter_ref} className="chapter" aria-labelledby={`ch-${ch.number}`}>
                  <div className="chapter__head">
                    <h2 id={`ch-${ch.number}`} className="chapter__title">
                      <span className="chapter__num">{ch.number}</span>{ch.title}
                    </h2>
                    {open.length > 0 && <span className="chapter__meta">{doneCount} of {open.length} done</span>}
                  </div>
                  {ch.draft_cover && <DraftCover cover={ch.draft_cover} />}

                  {ch.concepts.map(c => opensPage(c.status) ? (
                    <Link key={c.concept_id} href={`/learn/${encodeURIComponent(c.concept_id)}`} className="topic">
                      <span className="topic__tick" data-done={c.done ? 'true' : 'false'} aria-hidden="true" />
                      <span className="topic__name">
                        {c.name}
                        {c.done && <span className="sr-only"> (done)</span>}
                      </span>
                      <span className="topic__tags">
                        {c.has_widget && <span>Interactive</span>}
                        <StatusTag status={c.status} rich={c.rich} />
                      </span>
                    </Link>
                  ) : (
                    <div key={c.concept_id} className="topic topic--off">
                      <span className="topic__name">{c.name}</span>
                      <span className="topic__tags">Not in the current syllabus</span>
                    </div>
                  ))}

                  {ch.held_back > 0 && (
                    <p className="section-note" style={{ padding: '12px 0 0', margin: 0 }}>
                      {ch.concepts.length === 0
                        ? 'The topic list for this chapter is being checked against the textbook. It will appear here once it is confirmed.'
                        : `${ch.held_back} more ${ch.held_back === 1 ? 'topic is' : 'topics are'} being checked against the textbook.`}
                    </p>
                  )}
                </section>
              )
            })}

            {index.note && <div className="notice" style={{ marginTop: 34 }}>{index.note}</div>}
          </>
        )}
      </main>
    </div>
  )
}
