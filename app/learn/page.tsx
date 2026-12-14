'use client'

// app/learn/page.tsx  <- NEW
// NCERT lessons, entry page. Pick a class, see every chapter and every
// concept in it, and open any lesson that has passed review. Concepts that
// are not ready are still listed, so the page doubles as the coverage
// checklist: nothing in the syllabus is silently missing.

import { useEffect, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { GRADES, type CoverageCounts, type LessonStatus } from '@/lib/learn-catalog'

type IndexConcept = { concept_id: string; name: string; status: LessonStatus; has_widget: boolean }
type IndexChapter = { chapter_ref: string; number: number; title: string; concepts: IndexConcept[]; coverage: CoverageCounts }
type LearnIndex = { grade: number; subject: string; chapters: IndexChapter[]; coverage: CoverageCounts }

const STATUS_LABEL: Record<LessonStatus, string> = {
  live: 'Ready',
  in_review: 'In review',
  not_written: 'Coming soon',
  not_in_syllabus: 'Not in current syllabus',
}
const STATUS_COLOR: Record<LessonStatus, string> = {
  live: 'var(--green)',
  in_review: 'var(--amber)',
  not_written: 'var(--text-muted)',
  not_in_syllabus: 'var(--text-muted)',
}

const st: Record<string, CSSProperties> = {
  page: { maxWidth: 920, margin: '0 auto', padding: '32px 20px 64px', color: 'var(--text-primary)' },
  h1: { fontSize: 26, fontWeight: 700, margin: 0 },
  sub: { fontSize: 15, color: 'var(--text-secondary)', margin: '6px 0 22px', lineHeight: 1.5 },
  grades: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 },
  summary: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 24 },
  tile: { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px' },
  tileLabel: { fontSize: 12, color: 'var(--text-muted)' },
  tileValue: { fontSize: 20, fontWeight: 700, marginTop: 2 },
  chapter: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px', marginBottom: 14 },
  chapterHead: { display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline', flexWrap: 'wrap', marginBottom: 10 },
  chapterTitle: { fontSize: 17, fontWeight: 600, margin: 0 },
  chapterMeta: { fontSize: 13, color: 'var(--text-muted)' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '9px 0', borderTop: '1px solid var(--border)' },
  name: { fontSize: 15 },
  badge: { fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' },
  banner: { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px', fontSize: 14, color: 'var(--text-secondary)' },
}

function gradeButton(active: boolean): CSSProperties {
  return {
    padding: '8px 16px', borderRadius: 999, fontSize: 14, fontWeight: 600, cursor: 'pointer',
    border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'),
    background: active ? 'var(--accent)' : 'var(--bg-elevated)',
    color: active ? '#ffffff' : 'var(--text-primary)',
  }
}

export default function LearnPage() {
  const [grade, setGrade] = useState(10)
  const [index, setIndex] = useState<LearnIndex | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch(`/api/learn?grade=${grade}`)
      .then(async res => {
        const json = await res.json()
        if (cancelled) return
        if (res.status === 401) { window.location.href = '/login'; return }
        if (!res.ok) { setError(json.error ?? 'Could not load the lessons. Try again.'); setIndex(null); return }
        setIndex(json as LearnIndex)
      })
      .catch(() => { if (!cancelled) { setError('Could not reach the server. Check your connection and try again.'); setIndex(null) } })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [grade])

  const cov = index?.coverage

  return (
    <main style={st.page}>
      <h1 style={st.h1}>NCERT Mathematics</h1>
      <p style={st.sub}>
        Open a lesson and start. Every lesson is built from the NCERT textbook, shows the line it comes from, and has something to try before you see the answer.
      </p>

      <div style={st.grades} role="tablist" aria-label="Class">
        {GRADES.map(g => (
          <button key={g} type="button" role="tab" aria-selected={g === grade} style={gradeButton(g === grade)} onClick={() => setGrade(g)}>
            Class {g}
          </button>
        ))}
      </div>

      {loading && <div style={st.banner}>Loading Class {grade}...</div>}
      {error && <div style={{ ...st.banner, color: 'var(--red)' }}>{error}</div>}

      {!loading && !error && index && cov && (
        <>
          <div style={st.summary}>
            <div style={st.tile}><div style={st.tileLabel}>Lessons ready</div><div style={{ ...st.tileValue, color: 'var(--green)' }}>{cov.live}</div></div>
            <div style={st.tile}><div style={st.tileLabel}>In review</div><div style={st.tileValue}>{cov.in_review}</div></div>
            <div style={st.tile}><div style={st.tileLabel}>Coming soon</div><div style={st.tileValue}>{cov.not_written}</div></div>
            <div style={st.tile}><div style={st.tileLabel}>Concepts in this class</div><div style={st.tileValue}>{cov.total - cov.not_in_syllabus}</div></div>
          </div>

          {index.chapters.length === 0 && <div style={st.banner}>No chapters have been added for Class {grade} yet.</div>}

          {index.chapters.map(ch => (
            <section key={ch.chapter_ref} style={st.chapter}>
              <div style={st.chapterHead}>
                <h2 style={st.chapterTitle}>{ch.number}. {ch.title}</h2>
                <span style={st.chapterMeta}>{ch.coverage.live} of {ch.coverage.total - ch.coverage.not_in_syllabus} ready</span>
              </div>
              {ch.concepts.map(c => (
                <div key={c.concept_id} style={st.row}>
                  {c.status === 'live' ? (
                    <Link href={`/learn/${encodeURIComponent(c.concept_id)}`} style={{ ...st.name, color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>
                      {c.name}
                    </Link>
                  ) : (
                    <span style={{ ...st.name, color: 'var(--text-secondary)' }}>{c.name}</span>
                  )}
                  <span style={{ ...st.badge, color: STATUS_COLOR[c.status] }}>
                    {STATUS_LABEL[c.status]}{c.status === 'live' && c.has_widget ? ' - interactive' : ''}
                  </span>
                </div>
              ))}
            </section>
          ))}
        </>
      )}
    </main>
  )
}
