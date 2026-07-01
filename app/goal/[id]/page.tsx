'use client'
// app/goal/[id]/page.tsx
// The student's daily dashboard: today's plan, knowledge velocity, exam countdown.
// This is the "tutor" experience — tells you exactly what to study and why.
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'

type Block = {
  topic: string
  subject: string | null
  project_id: string
  est_minutes: number
  reason: string[]
  priority: number
  source: 'weak' | 'due_review' | 'new' | 'gap'
}

type Plan = {
  plan_date: string
  blocks: Block[]
  total_minutes: number
  status: string
  actual_minutes: number | null
}

type Goal = {
  id: string
  goal_name: string
  exam_date: string | null
  exam_readiness: number
  goal_type: string
  share_token: string
  share_enabled: boolean
  goal_projects: Array<{ project_id: string; subject: string | null }>
}

type PageData = {
  goal: Goal
  todaysPlan: Plan | null
  velocity: number
  daysRemaining: number | null
}

const SOURCE_COLORS: Record<string, string> = {
  weak: 'var(--red)',
  due_review: 'var(--accent)',
  new: 'var(--green)',
  gap: 'var(--amber)',
}
const SOURCE_LABELS: Record<string, string> = {
  weak: 'Weak area', due_review: 'Due review', new: 'New topic', gap: 'Gap detected',
}

export default function GoalPage() {
  const router = useRouter()
  const params = useParams()
  const goalId = params.id as string

  const [data, setData] = useState<PageData | null>(null)
  const [loading, setLoading] = useState(true)
  const [recalculating, setRecalculating] = useState(false)
  const [shareMsg, setShareMsg] = useState('')
  const [completing, setCompleting] = useState<string | null>(null)

  useEffect(() => { load() }, [goalId])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/study-plan?goalId=' + goalId)
      if (!res.ok) { router.push('/dashboard'); return }
      setData(await res.json())
    } finally {
      setLoading(false)
    }
  }

  async function markBlockDone(block: Block) {
    setCompleting(block.topic)
    try {
      await fetch('/api/study-plan', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goalId,
          projectId: block.project_id,
          topic: block.topic,
          subject: block.subject,
        }),
      })
      await load()
    } finally {
      setCompleting(null)
    }
  }

  async function recalculate() {
    setRecalculating(true)
    await fetch('/api/study-plan?goalId=' + goalId, { method: 'PUT' })
    await load()
    setRecalculating(false)
  }

  async function copyShareLink() {
    if (!data?.goal.share_token) return
    const url = window.location.origin + '/share/' + data.goal.share_token
    await navigator.clipboard.writeText(url)
    setShareMsg('Link copied!')
    setTimeout(() => setShareMsg(''), 2000)
  }

  function badge(color: string): React.CSSProperties {
    return { fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10, background: color + '22', border: '1px solid ' + color + '55', color }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
        Building your plan...
      </div>
    )
  }

  if (!data) return null

  const { goal, todaysPlan, velocity, daysRemaining } = data
  const blocks: Block[] = todaysPlan?.blocks ?? []
  const totalMin = todaysPlan?.total_minutes ?? 0

  const s: Record<string, React.CSSProperties> = {
    page: { minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', padding: '24px 16px' },
    inner: { maxWidth: 720, margin: '0 auto' },
    header: { marginBottom: 24 },
    backBtn: { background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, padding: 0, marginBottom: 16 },
    goalName: { fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 4px' },
    meta: { fontSize: 13, color: 'var(--text-secondary)' },
    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 24 },
    statCard: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 },
    statNum: { fontSize: 28, fontWeight: 800, margin: '0 0 2px' },
    statLabel: { fontSize: 12, color: 'var(--text-muted)' },
    sectionTitle: { fontSize: 16, fontWeight: 700, margin: '0 0 12px' },
    block: { background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 10 },
    blockHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
    topicName: { fontSize: 15, fontWeight: 700 },

    mins: { fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 },
    reasons: { display: 'flex', flexWrap: 'wrap' as const, gap: 6 },
    reason: { fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-elevated)', borderRadius: 6, padding: '2px 8px' },
    startBtn: { marginTop: 10, padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: 'var(--accent)', color: '#0d1117', border: 'none' },
    actionRow: { display: 'flex', gap: 10, flexWrap: 'wrap' as const, marginBottom: 24 },
    actionBtn: { padding: '9px 18px', borderRadius: 8, fontSize: 13, cursor: 'pointer', background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', fontWeight: 600 },
    empty: { textAlign: 'center' as const, color: 'var(--text-muted)', padding: '32px 0', fontSize: 14 },
  }

  return (
    <div style={s.page}>
      <div style={s.inner}>
        {/* Header */}
        <div style={s.header}>
          <button style={s.backBtn} onClick={() => router.push('/dashboard')}>
            &larr; Dashboard
          </button>
          <h1 style={s.goalName}>{goal.goal_name}</h1>
          <p style={s.meta}>
            {goal.goal_type.charAt(0).toUpperCase() + goal.goal_type.slice(1)}
            {goal.exam_date ? ' · Exam ' + new Date(goal.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
          </p>
        </div>

        {/* Stats */}
        <div style={s.statsRow}>
          <div style={s.statCard}>
            <div style={{ ...s.statNum, color: 'var(--accent)' }}>
              {daysRemaining !== null ? daysRemaining : '—'}
            </div>
            <div style={s.statLabel}>Days to exam</div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statNum, color: 'var(--green)' }}>
              {goal.exam_readiness ?? 0}%
            </div>
            <div style={s.statLabel}>Exam readiness</div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statNum, color: 'var(--amber)' }}>
              {velocity > 0 ? velocity : '—'}
            </div>
            <div style={s.statLabel}>Concepts/day (7d)</div>
          </div>
          <div style={s.statCard}>
            <div style={{ ...s.statNum }}>{totalMin}</div>
            <div style={s.statLabel}>Minutes today</div>
          </div>
        </div>

        {/* Actions */}
        <div style={s.actionRow}>
          <button style={s.actionBtn} onClick={recalculate} disabled={recalculating}>
            {recalculating ? 'Recalculating...' : 'Recalculate plan'}
          </button>
          <button style={s.actionBtn} onClick={copyShareLink}>
            Share with parent
          </button>
          {shareMsg && <span style={{ fontSize: 13, color: 'var(--green)', alignSelf: 'center' }}>{shareMsg}</span>}
        </div>

        {/* Today's plan */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={s.sectionTitle}>
            Today&apos;s study plan
            <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8 }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
            </span>
          </h2>

          {blocks.length === 0 ? (
            <div style={s.empty}>
              {totalMin === 0
                ? 'No study time set for today. Rest well!'
                : 'No topics found yet. Upload study materials to your projects first.'}
            </div>
          ) : (
            blocks.map((block, i) => (
              <div key={i} style={s.block}>
                <div style={s.blockHeader}>
                  <div>
                    <div style={s.topicName}>{block.topic}</div>
                    {block.subject && (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {block.subject}
                      </div>
                    )}
                  </div>
                  <span style={badge(SOURCE_COLORS[block.source] ?? 'var(--text-muted)')}>
                    {SOURCE_LABELS[block.source] ?? block.source}
                  </span>
                </div>
                <div style={s.mins}>{block.est_minutes} min estimated</div>
                <div style={s.reasons}>
                  {block.reason.map((r, ri) => (
                    <span key={ri} style={s.reason}>{r}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    style={s.startBtn}
                    onClick={() => router.push('/project/' + block.project_id + '?topic=' + encodeURIComponent(block.topic))}
                  >
                    Start studying
                  </button>
                  <button
                    style={{ ...s.startBtn, background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                    onClick={() => markBlockDone(block)}
                    disabled={completing === block.topic}
                  >
                    {completing === block.topic ? 'Saving...' : 'Mark done'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
