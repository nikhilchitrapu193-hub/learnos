'use client'
// app/share/[token]/page.tsx
// Parent progress view — accessible via share link, no login required.
// Shows outcomes only (plan completion, mastery, velocity).
// Does NOT show chat logs, individual answers, or any surveillance data.
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

type WeekPlan = {
  plan_date: string
  status: string
  total_minutes: number
  actual_minutes: number | null
}

type ShareData = {
  goal: {
    goal_name: string
    exam_date: string | null
    exam_readiness: number
    knowledge_velocity: number | null
    status: string
  }
  todaysPlan: {
    blocks: Array<{ topic: string; subject: string | null; est_minutes: number; source: string }>
    total_minutes: number
    status: string
  } | null
  weekSummary: WeekPlan[]
  subjectMastery: Record<string, number>
}

export default function SharePage() {
  const params = useParams()
  const token = params.token as string
  const [data, setData] = useState<ShareData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!token) return
    fetch('/api/study-plan?token=' + token)
      .then(r => {
        if (!r.ok) { setNotFound(true); return null }
        return r.json()
      })
      .then(d => { if (d) setData(d) })
      .finally(() => setLoading(false))
  }, [token])

  const s: Record<string, React.CSSProperties> = {
    page: { minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', padding: '24px 16px', fontFamily: 'system-ui, sans-serif' },
    inner: { maxWidth: 600, margin: '0 auto' },
    logo: { fontSize: 18, fontWeight: 700, marginBottom: 24, color: 'var(--accent)' },
    card: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 20, marginBottom: 16 },
    title: { fontSize: 22, fontWeight: 800, margin: '0 0 4px' },
    meta: { fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 20px' },
    statsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 },
    stat: { textAlign: 'center' as const, background: 'var(--bg-elevated)', borderRadius: 10, padding: '12px 8px' },
    statNum: { fontSize: 24, fontWeight: 800, margin: '0 0 2px' },
    statLabel: { fontSize: 11, color: 'var(--text-muted)' },
    h3: { fontSize: 15, fontWeight: 700, margin: '0 0 10px' },
    dayRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' },

    subjectBar: { marginBottom: 12 },
    barLabel: { display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 },
    barTrack: { height: 8, background: 'var(--bg-elevated)', borderRadius: 4, overflow: 'hidden' },

    notice: { fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' as const, marginTop: 24, padding: '0 16px' },
  }

  function dot(color: string): React.CSSProperties {
    return { width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 }
  }
  function barFill(pct: number, color: string): React.CSSProperties {
    return { height: '100%', width: pct + '%', background: color, borderRadius: 4, transition: 'width 0.6s ease' }
  }

  const statusColor = (s: string) => {
    if (s === 'completed') return 'var(--green)'
    if (s === 'in_progress') return 'var(--accent)'
    if (s === 'missed') return 'var(--red)'
    return 'var(--text-muted)'
  }
  const statusLabel = (s: string) => {
    if (s === 'completed') return 'Done'
    if (s === 'in_progress') return 'In progress'
    if (s === 'missed') return 'Missed'
    if (s === 'pending') return 'Planned'
    return s
  }
  const masteryColor = (pct: number) => {
    if (pct >= 75) return 'var(--green)'
    if (pct >= 50) return 'var(--accent)'
    if (pct >= 30) return 'var(--amber)'
    return 'var(--red)'
  }

  if (loading) {
    return (
      <div style={{ ...s.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading progress...</span>
      </div>
    )
  }

  if (notFound || !data) {
    return (
      <div style={{ ...s.page, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🔒</div>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Link not found or expired</div>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            Ask the student to share a new link from their study plan.
          </div>
        </div>
      </div>
    )
  }

  const { goal, todaysPlan, weekSummary, subjectMastery } = data
  const daysLeft = goal.exam_date
    ? Math.max(0, Math.ceil((new Date(goal.exam_date).getTime() - Date.now()) / 86400000))
    : null

  const completedDays = weekSummary.filter(p => p.status === 'completed').length
  const totalDays = weekSummary.length

  return (
    <div style={s.page}>
      <div style={s.inner}>
        <div style={s.logo}>LearnOS</div>

        {/* Goal header */}
        <div style={s.card}>
          <h1 style={s.title}>{goal.goal_name}</h1>
          <p style={s.meta}>
            {goal.exam_date
              ? 'Exam on ' + new Date(goal.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
              : 'Open-ended goal'}
          </p>

          <div style={s.statsRow}>
            <div style={s.stat}>
              <div style={{ ...s.statNum, color: 'var(--green)' }}>{goal.exam_readiness ?? 0}%</div>
              <div style={s.statLabel}>Readiness</div>
            </div>
            <div style={s.stat}>
              <div style={{ ...s.statNum, color: 'var(--accent)' }}>{daysLeft ?? '—'}</div>
              <div style={s.statLabel}>Days left</div>
            </div>
            <div style={s.stat}>
              <div style={{ ...s.statNum, color: 'var(--amber)' }}>
                {completedDays}/{totalDays}
              </div>
              <div style={s.statLabel}>Days this week</div>
            </div>
          </div>
        </div>

        {/* Today's plan summary */}
        {todaysPlan && (
          <div style={s.card}>
            <h3 style={s.h3}>Today&apos;s plan</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 12px' }}>
              {todaysPlan.total_minutes} minutes · {todaysPlan.blocks.length} topics ·{' '}
              <span style={{ color: statusColor(todaysPlan.status), fontWeight: 600 }}>
                {statusLabel(todaysPlan.status)}
              </span>
            </p>
            {todaysPlan.blocks.slice(0, 5).map((b, i) => (
              <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '4px 0', borderBottom: i < todaysPlan.blocks.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{b.topic}</span>
                {b.subject ? <span style={{ color: 'var(--text-muted)' }}> · {b.subject}</span> : null}
                <span style={{ color: 'var(--text-muted)' }}> · {b.est_minutes} min</span>
              </div>
            ))}
          </div>
        )}

        {/* Subject mastery */}
        {Object.keys(subjectMastery).length > 0 && (
          <div style={s.card}>
            <h3 style={s.h3}>Subject mastery</h3>
            {Object.entries(subjectMastery).map(([subject, pct]) => (
              <div key={subject} style={s.subjectBar}>
                <div style={s.barLabel}>
                  <span style={{ fontSize: 13 }}>{subject}</span>
                  <span style={{ fontSize: 13, color: masteryColor(pct), fontWeight: 600 }}>{pct}%</span>
                </div>
                <div style={s.barTrack}>
                  <div style={barFill(pct, masteryColor(pct))} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Week summary */}
        {weekSummary.length > 0 && (
          <div style={s.card}>
            <h3 style={s.h3}>This week</h3>
            {weekSummary.map((p, i) => (
              <div key={i} style={s.dayRow}>
                <div style={dot(statusColor(p.status))} />
                <span style={{ fontSize: 13, flex: 1 }}>
                  {new Date(p.plan_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                </span>
                <span style={{ fontSize: 12, color: statusColor(p.status), fontWeight: 600 }}>
                  {statusLabel(p.status)}
                </span>
                {p.status === 'completed' && p.actual_minutes && (
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {p.actual_minutes} min
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        <p style={s.notice}>
          This progress view shows study outcomes only — not messages or individual answers.
          Shared by the student via LearnOS.
        </p>
      </div>
    </div>
  )
}
