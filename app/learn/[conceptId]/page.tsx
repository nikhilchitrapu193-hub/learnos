'use client'

// app/learn/[conceptId]/page.tsx  <- NEW
// One NCERT lesson. Order on the page follows how the lesson is meant to be
// used: hook, the NCERT statement with its source line, a plain explanation,
// the interactive figure, a worked example, then an attempt-first question
// with a three-step hint ladder before the answer is shown.
// Nothing here calls an AI model: the text is the reviewed teaching entry and
// the figure is calculated in the browser.

import { useEffect, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import InteractiveWidget from '@/app/components/InteractiveWidget'
import type { InteractiveSpec } from '@/lib/interactive-spec'

type Lesson = {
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

const st: Record<string, CSSProperties> = {
  page: { maxWidth: 820, margin: '0 auto', padding: '28px 20px 72px', color: 'var(--text-primary)' },
  crumb: { fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 },
  h1: { fontSize: 28, fontWeight: 700, margin: '0 0 6px' },
  hook: { fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 24px' },
  section: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px', marginBottom: 16 },
  h2: { fontSize: 13, fontWeight: 700, letterSpacing: 0.4, color: 'var(--text-muted)', margin: '0 0 10px' },
  body: { fontSize: 16, lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' },
  quote: { borderLeft: '3px solid var(--accent)', paddingLeft: 14, margin: '12px 0 6px', fontSize: 15, lineHeight: 1.65, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' },
  source: { fontSize: 12, color: 'var(--text-muted)' },
  task: { fontSize: 15, fontWeight: 600, margin: '0 0 14px', lineHeight: 1.5 },
  hint: { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', fontSize: 15, lineHeight: 1.55, marginTop: 10 },
  answer: { background: 'var(--answer-correct)', border: '1px solid var(--answer-correct-border)', borderRadius: 10, padding: '12px 14px', fontSize: 15, lineHeight: 1.6, marginTop: 12, whiteSpace: 'pre-wrap' },
  buttons: { display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 },
  button: { background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 16px', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  primary: { background: 'var(--accent)', color: '#ffffff', border: '1px solid var(--accent)', borderRadius: 8, padding: '9px 16px', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  nav: { display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 28 },
  navLink: { color: 'var(--accent)', textDecoration: 'none', fontSize: 15, fontWeight: 600 },
  review: { fontSize: 12, color: 'var(--text-muted)', marginTop: 24, lineHeight: 1.5 },
  banner: { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px', fontSize: 15, color: 'var(--text-secondary)' },
}

// Honest labelling of who checked the lesson. An AI-panel pass is never
// presented as a teacher's approval.
function reviewLine(status: string): string {
  if (status === 'human_approved') return 'Checked by a teacher against the NCERT textbook.'
  return 'Checked by an automated review panel against the NCERT textbook. Not yet checked by a teacher.'
}

export default function LessonPage() {
  const params = useParams<{ conceptId: string }>()
  const conceptId = decodeURIComponent(params.conceptId ?? '')
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [answerShown, setAnswerShown] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setHintsShown(0)
    setAnswerShown(false)
    fetch(`/api/learn/${encodeURIComponent(conceptId)}`)
      .then(async res => {
        const json = await res.json()
        if (cancelled) return
        if (res.status === 401) { window.location.href = '/login'; return }
        if (!res.ok) { setError(json.error ?? 'Could not load this lesson. Try again.'); setLesson(null); return }
        setLesson(json as Lesson)
      })
      .catch(() => { if (!cancelled) { setError('Could not reach the server. Check your connection and try again.'); setLesson(null) } })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [conceptId])

  if (loading) return <main style={st.page}><div style={st.banner}>Loading lesson...</div></main>
  if (error || !lesson) {
    return (
      <main style={st.page}>
        <div style={st.banner}>{error ?? 'This lesson is not available.'}</div>
        <div style={st.nav}><Link href="/learn" style={st.navLink}>Back to all lessons</Link></div>
      </main>
    )
  }

  const ladder = lesson.attempt_hint_ladder
  const moreHints = hintsShown < ladder.length

  return (
    <main style={st.page}>
      <div style={st.crumb}>
        <Link href="/learn" style={{ color: 'var(--text-muted)' }}>NCERT Mathematics</Link>
        {' / '}Class {lesson.grade}{' / '}{lesson.chapter_title}
      </div>
      <h1 style={st.h1}>{lesson.name}</h1>
      {lesson.hook && <p style={st.hook}>{lesson.hook}</p>}

      <section style={st.section}>
        <h2 style={st.h2}>WHAT NCERT SAYS</h2>
        <p style={st.body}>{lesson.ncert_definition}</p>
        <blockquote style={st.quote}>{lesson.ncert_span}</blockquote>
        <div style={st.source}>Source: {lesson.ncert_source}</div>
      </section>

      <section style={st.section}>
        <h2 style={st.h2}>IN PLAIN WORDS</h2>
        <p style={st.body}>{lesson.plain_explanation}</p>
      </section>

      {lesson.interactive && (
        <section style={st.section}>
          <h2 style={st.h2}>EXPLORE</h2>
          {lesson.interactive.task && <p style={st.task}>{lesson.interactive.task}</p>}
          <InteractiveWidget key={lesson.concept_id} spec={lesson.interactive} />
        </section>
      )}

      <section style={st.section}>
        <h2 style={st.h2}>WORKED EXAMPLE</h2>
        <p style={st.body}>{lesson.worked_example}</p>
      </section>

      {lesson.common_mistake && (
        <section style={st.section}>
          <h2 style={st.h2}>COMMON MISTAKE</h2>
          <p style={st.body}>{lesson.common_mistake}</p>
        </section>
      )}

      {lesson.attempt_prompt && (
        <section style={st.section}>
          <h2 style={st.h2}>YOUR TURN</h2>
          <p style={st.body}>{lesson.attempt_prompt}</p>
          {ladder.slice(0, hintsShown).map((h, i) => (
            <div key={i} style={st.hint}><strong>Hint {i + 1}.</strong> {h}</div>
          ))}
          {answerShown && lesson.attempt_answer && <div style={st.answer}><strong>Answer.</strong> {lesson.attempt_answer}</div>}
          <div style={st.buttons}>
            {moreHints && !answerShown && (
              <button type="button" style={st.button} onClick={() => setHintsShown(n => n + 1)}>
                {hintsShown === 0 ? 'Show a hint' : `Show hint ${hintsShown + 1} of ${ladder.length}`}
              </button>
            )}
            {!answerShown && lesson.attempt_answer && (
              <button type="button" style={st.primary} onClick={() => setAnswerShown(true)}>Check the answer</button>
            )}
          </div>
        </section>
      )}

      {lesson.why_it_matters && (
        <section style={st.section}>
          <h2 style={st.h2}>WHY IT MATTERS</h2>
          <p style={st.body}>{lesson.why_it_matters}</p>
        </section>
      )}

      <div style={st.nav}>
        {lesson.previous
          ? <Link href={`/learn/${encodeURIComponent(lesson.previous.concept_id)}`} style={st.navLink}>Previous: {lesson.previous.name}</Link>
          : <Link href="/learn" style={st.navLink}>All lessons</Link>}
        {lesson.next && <Link href={`/learn/${encodeURIComponent(lesson.next.concept_id)}`} style={st.navLink}>Next: {lesson.next.name}</Link>}
      </div>

      <p style={st.review}>{reviewLine(lesson.review_status)}</p>
    </main>
  )
}
