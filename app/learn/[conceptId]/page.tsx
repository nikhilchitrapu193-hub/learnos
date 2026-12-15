'use client'

// app/learn/[conceptId]/page.tsx  <- REPLACE
// One topic of the NCERT course.
//   - With a reviewed lesson: the textbook line, the explanation, a figure to
//     change, a worked example and a question with a ladder of hints.
//   - Without one: the textbook's own line for the topic, where it sits in
//     the book, a figure when one fits, and the study map around it.
// Nothing on this page is generated while the student waits.

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import AppHeader from '@/app/components/AppHeader'
import InteractiveWidget from '@/app/components/InteractiveWidget'
import LessonPlayer from '@/app/components/LessonPlayer'
import type { RichLesson } from '@/lib/rich-lesson'
import type { InteractiveSpec } from '@/lib/interactive-spec'
import type { LessonStatus } from '@/lib/learn-catalog'

type LessonBody = {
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
type TextbookLine = { text: string; source_document: string | null; section: string | null; is_passage: boolean }
type MapLink = { concept_id: string; name: string; grade: number; relationship: string; tier: string }
type TopicLink = { concept_id: string; name: string }
type Topic = {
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
  done: boolean
  rich: RichLesson | null
  rich_draft: boolean
}

const href = (id: string) => `/learn/${encodeURIComponent(id)}`

// An excerpt that starts or stops in the middle of a sentence is marked as one.
function excerpt(text: string): string {
  const startsMid = /^[a-z]/.test(text)
  const endsMid = !/[.!?:;)"']$/.test(text)
  return (startsMid ? '... ' : '') + text + (endsMid ? ' ...' : '')
}

function MapLinks({ title, links, grade }: { title: string; links: MapLink[]; grade: number }) {
  if (links.length === 0) return null
  return (
    <div style={{ marginTop: 14 }}>
      <div className="today__label">{title}</div>
      <div className="map-list">
        {links.map(l => (
          <Link key={l.concept_id} href={href(l.concept_id)}>
            {l.name}{l.grade !== grade ? ` (Class ${l.grade})` : ''}
          </Link>
        ))}
      </div>
    </div>
  )
}

export default function TopicPage() {
  const params = useParams<{ conceptId: string }>()
  const conceptId = decodeURIComponent(String(params?.conceptId ?? ''))
  const [topic, setTopic] = useState<Topic | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [missing, setMissing] = useState(false)
  const [hints, setHints] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!conceptId) return
    let cancelled = false
    setTopic(null); setError(null); setMissing(false); setHints(0); setShowAnswer(false)
    fetch(`/api/learn/${encodeURIComponent(conceptId)}`)
      .then(async res => {
        const body = await res.json().catch(() => null)
        if (cancelled) return
        if (res.status === 401) { window.location.href = '/login'; return }
        if (res.status === 404 && body && body.error) { setMissing(true); return }
        if (!res.ok) { setError((body && body.error) || `This topic could not be loaded (the server answered ${res.status}).`); return }
        setTopic(body as Topic)
        setDone(!!(body as Topic).done)
      })
      .catch(() => { if (!cancelled) setError('This topic could not be loaded. Check your connection and try again.') })
    return () => { cancelled = true }
  }, [conceptId])

  async function toggleDone() {
    if (!topic || saving) return
    const next = !done
    setSaving(true)
    try {
      const res = await fetch('/api/learn/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept_id: topic.concept_id, done: next }),
      })
      if (res.ok) setDone(next)
      else setError('Your progress could not be saved. Try again.')
    } catch {
      setError('Your progress could not be saved. Check your connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  const lesson = topic?.lesson ?? null
  const rich = topic?.rich ?? null
  const ladder = lesson?.attempt_hint_ladder ?? []

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <AppHeader />
      <main className="page page--narrow">
        {error && <div className="notice notice--error" role="alert" style={{ marginBottom: 20 }}>{error}</div>}
        {!topic && !error && !missing && <div className="notice">Loading the topic...</div>}
        {missing && (
          <div className="notice">
            This topic is not part of the course. <Link href="/learn" style={{ color: 'var(--accent)' }}>Back to all chapters</Link>
          </div>
        )}

        {topic && (
          <article>
            <div className="lesson-crumb">
              <Link href={`/learn?grade=${topic.grade}`}>Class {topic.grade}</Link>
              {' / '}Chapter {topic.chapter_number}: {topic.chapter_title}
            </div>
            <h1 className="lesson-title">{topic.name}</h1>
            {topic.rich_draft && (
              <div className="notice" style={{ margin: '14px 0 0' }}>
                Draft lesson. It was written with AI and a program has checked its textbook line against the textbook text.
                Nobody has reviewed it yet, and only reviewers can see it.
              </div>
            )}
            {!rich && lesson?.hook && <p className="lesson-hook">{lesson.hook}</p>}
            {!rich && !lesson && (
              <p className="lesson-hook">
                {topic.status === 'in_review'
                  ? 'The full lesson for this topic is written and is being checked. Until it passes, this page shows what your textbook says and something to try.'
                  : 'A full lesson for this topic has not been written yet. This page shows what your textbook says and something to try.'}
              </p>
            )}

            <div className="lesson-body">
              {rich ? <LessonPlayer lesson={rich} review={topic.rich_draft} /> : (
                <>
              {/* The textbook's own words */}
              {lesson ? (
                <section className="lesson-block">
                  <h2>In your textbook</h2>
                  <blockquote className="ncert-quote">{lesson.ncert_span}</blockquote>
                  <div className="ncert-source">{lesson.ncert_source}</div>
                </section>
              ) : topic.textbook ? (
                <section className="lesson-block">
                  <h2>In your textbook</h2>
                  {topic.textbook.is_passage ? (
                    <blockquote className="ncert-quote">{excerpt(topic.textbook.text)}</blockquote>
                  ) : (
                    <p>
                      Look for <span className="ncert-quote" style={{ display: 'inline', fontSize: 'inherit' }}>{topic.textbook.text}</span> in
                      Chapter {topic.chapter_number} of your textbook.
                    </p>
                  )}
                  <div className="ncert-source">
                    NCERT {topic.book}, Chapter {topic.chapter_number}: {topic.chapter_title}
                    {topic.textbook.section ? `, ${topic.textbook.section}` : ''}
                    {topic.textbook.source_document ? ` (file ${topic.textbook.source_document})` : ''}
                  </div>
                </section>
              ) : (
                <section className="lesson-block">
                  <h2>In your textbook</h2>
                  <p>Open Chapter {topic.chapter_number}, {topic.chapter_title}, in NCERT {topic.book}.</p>
                </section>
              )}

              {lesson && (
                <section className="lesson-block">
                  <h2>What it means</h2>
                  <p>{lesson.ncert_definition}</p>
                  <p style={{ marginTop: 14 }}>{lesson.plain_explanation}</p>
                </section>
              )}

              {topic.interactive && (
                <section className="lesson-block">
                  <h2>Try it</h2>
                  <div className="widget-panel graph-paper">
                    {topic.interactive.task && <p className="widget-task">{topic.interactive.task}</p>}
                    <InteractiveWidget spec={topic.interactive} />
                  </div>
                </section>
              )}

              {lesson && (
                <section className="lesson-block">
                  <h2>Worked example</h2>
                  <p>{lesson.worked_example}</p>
                </section>
              )}

              {lesson?.common_mistake && (
                <section className="lesson-block">
                  <h2>A common mistake</h2>
                  <p>{lesson.common_mistake}</p>
                </section>
              )}

              {lesson?.attempt_prompt && (
                <section className="lesson-block">
                  <h2>Your turn</h2>
                  <p>{lesson.attempt_prompt}</p>
                  {ladder.slice(0, hints).map((h, i) => (
                    <div key={i} className="hint"><strong>Hint {i + 1}.</strong> {h}</div>
                  ))}
                  {showAnswer && lesson.attempt_answer && <div className="answer">{lesson.attempt_answer}</div>}
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
                    {hints < ladder.length && !showAnswer && (
                      <button type="button" className="btn btn--small" onClick={() => setHints(hints + 1)}>
                        {hints === 0 ? 'Show a hint' : 'Show another hint'} ({hints + 1} of {ladder.length})
                      </button>
                    )}
                    {lesson.attempt_answer && !showAnswer && (
                      <button type="button" className="btn btn--small" onClick={() => setShowAnswer(true)}>Show the answer</button>
                    )}
                  </div>
                </section>
              )}

              {lesson?.why_it_matters && (
                <section className="lesson-block">
                  <h2>Why it matters</h2>
                  <p>{lesson.why_it_matters}</p>
                </section>
              )}

                </>
              )}

              {(topic.builds_on.length > 0 || topic.leads_to.length > 0) && (
                <section className="lesson-block">
                  <h2>Study map</h2>
                  <MapLinks title="Comes before this" links={topic.builds_on} grade={topic.grade} />
                  <MapLinks title="Comes after this" links={topic.leads_to} grade={topic.grade} />
                </section>
              )}
            </div>

            <div className="lesson-foot" style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {done && <span className="tag tag--lesson" style={{ fontSize: 15 }}>Done</span>}
                <button type="button" className={done ? 'btn btn--quiet' : 'btn btn--primary'} onClick={toggleDone} disabled={saving} aria-pressed={done}>
                  {done ? 'Mark as not done' : 'Mark as done'}
                </button>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {topic.previous && <Link className="btn btn--quiet" href={href(topic.previous.concept_id)}>Previous: {topic.previous.name}</Link>}
                {topic.next && <Link className="btn" href={href(topic.next.concept_id)}>Next: {topic.next.name}</Link>}
              </div>
            </div>

            <p className="lesson-review">
              {rich
                ? rich.status === 'human_approved'
                  ? 'This lesson has been approved by a human reviewer.'
                  : rich.status === 'ai_expert_reviewed'
                    ? 'This lesson was written with AI and has passed the AI expert review panel. It has not yet been approved by a human teacher.'
                    : 'Draft: written with AI, not reviewed. The textbook line was checked against the textbook text by a program.'
                : lesson
                ? lesson.review_status === 'human_approved'
                  ? 'This lesson has been approved by a human reviewer.'
                  : 'This lesson was written with AI and has passed the AI expert review panel. It has not yet been approved by a human teacher.'
                : 'The textbook line and the study map on this page come from the LearnOS map of the NCERT textbook. The figure is calculated in your browser.'}
            </p>
          </article>
        )}
      </main>
    </div>
  )
}
