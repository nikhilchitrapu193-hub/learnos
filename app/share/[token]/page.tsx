'use client'
// app/share/[token]/page.tsx — parent/guardian progress view, no login needed
// Shows outcomes only: plan completion, mastery, streak, readiness trend.
// No chat logs, no individual answers, no surveillance data.
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'

type WeekPlan = { plan_date: string; status: string; total_minutes: number; actual_minutes: number | null }
type ShareData = {
  goal: { goal_name: string; exam_date: string | null; exam_readiness: number; knowledge_velocity: number | null; status: string; current_streak: number }
  todaysPlan: { blocks: Array<{ topic: string; subject: string | null; est_minutes: number; source: string }>; total_minutes: number; status: string } | null
  weekSummary: WeekPlan[]
  subjectMastery: Record<string, number>
}

function dot(color: string): React.CSSProperties { return { width: 10, height: 10, borderRadius: '50%', background: color, flexShrink: 0 } }
function barFill(pct: number, color: string): React.CSSProperties { return { height: '100%', width: pct + '%', background: color, borderRadius: 4, transition: 'width 0.6s ease' } }

export default function SharePage() {
  const { token } = useParams<{ token: string }>()
  const [data, setData] = useState<ShareData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!token) return
    fetch('/api/study-plan?token=' + token)
      .then(r => { if (!r.ok) { setNotFound(true); return null } return r.json() })
      .then(d => { if (d) setData(d) })
      .finally(() => setLoading(false))
  }, [token])

  const statusColor = (s: string) => s === 'completed' ? 'var(--green)' : s === 'missed' ? 'var(--red)' : s === 'in_progress' ? 'var(--accent)' : 'var(--text-muted)'
  const statusLabel = (s: string) => s === 'completed' ? 'Done' : s === 'missed' ? 'Missed' : s === 'in_progress' ? 'In progress' : s === 'pending' ? 'Planned' : s
  const masteryColor = (p: number) => p >= 75 ? 'var(--green)' : p >= 50 ? 'var(--accent)' : p >= 30 ? 'var(--amber)' : 'var(--red)'
  const card: React.CSSProperties = { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 20, marginBottom: 14 }

  if (loading) return <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>Loading progress…</div>
  if (notFound || !data) return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-primary)', padding: 24 }}>
      <div><div style={{ fontSize: 36, marginBottom: 12 }}>🔒</div><div style={{ fontWeight: 700, marginBottom: 8 }}>Link not found or expired</div><div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Ask the student to share a new link from their study plan.</div></div>
    </div>
  )

  const { goal, todaysPlan, weekSummary, subjectMastery } = data
  const daysLeft = goal.exam_date ? Math.max(0, Math.ceil((new Date(goal.exam_date).getTime() - Date.now()) / 86400000)) : null
  const completedDays = weekSummary.filter(p => p.status === 'completed').length

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', padding: '24px 16px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 580, margin: '0 auto' }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)', marginBottom: 20 }}>LearnOS · Parent View</div>

        {/* Goal header */}
        <div style={card}>
          <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800 }}>{goal.goal_name}</h1>
          <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--text-secondary)' }}>
            {goal.exam_date ? 'Exam on ' + new Date(goal.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Open-ended goal'}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {[
              { val: (goal.exam_readiness ?? 0) + '%', lbl: 'Readiness', color: 'var(--green)' },
              { val: daysLeft ?? '—', lbl: 'Days left', color: 'var(--accent)' },
              { val: completedDays + '/' + weekSummary.length, lbl: 'Days this week', color: 'var(--amber)' },
              { val: (goal.current_streak ?? 0) + '🔥', lbl: 'Streak', color: 'var(--text-primary)' },
            ].map(s => (
              <div key={s.lbl} style={{ textAlign: 'center', background: 'var(--bg-elevated)', borderRadius: 10, padding: '12px 4px' }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Today */}
        {todaysPlan && (
          <div style={card}>
            <h3 style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700 }}>Today's plan</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 12px' }}>
              {todaysPlan.total_minutes} min · {todaysPlan.blocks.length} topics ·{' '}
              <span style={{ color: statusColor(todaysPlan.status), fontWeight: 600 }}>{statusLabel(todaysPlan.status)}</span>
            </p>
            {todaysPlan.blocks.slice(0, 5).map((b, i) => (
              <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', padding: '6px 0', borderBottom: i < todaysPlan.blocks.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{b.topic}</span>
                {b.subject ? <span style={{ color: 'var(--text-muted)' }}> · {b.subject}</span> : null}
                <span style={{ color: 'var(--text-muted)' }}> · {b.est_minutes} min</span>
              </div>
            ))}
          </div>
        )}

        {/* Subject mastery */}
        {Object.keys(subjectMastery).length > 0 && (
          <div style={card}>
            <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700 }}>Subject mastery</h3>
            {Object.entries(subjectMastery).map(([subj, pct]) => (
              <div key={subj} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span>{subj}</span>
                  <span style={{ color: masteryColor(pct), fontWeight: 600 }}>{pct}%</span>
                </div>
                <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={barFill(pct, masteryColor(pct))} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Week summary */}
        {weekSummary.length > 0 && (
          <div style={card}>
            <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700 }}>This week</h3>
            {weekSummary.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < weekSummary.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div style={dot(statusColor(p.status))} />
                <span style={{ fontSize: 13, flex: 1 }}>{new Date(p.plan_date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                <span style={{ fontSize: 12, color: statusColor(p.status), fontWeight: 600 }}>{statusLabel(p.status)}</span>
                {p.status === 'completed' && p.actual_minutes && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.actual_minutes} min</span>}
              </div>
            ))}
          </div>
        )}

        <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', marginTop: 20, padding: '0 16px' }}>
          This view shows study outcomes only — not chat messages or individual answers.
          Shared by the student via LearnOS.
        </p>
      </div>
    </div>
  )
}
