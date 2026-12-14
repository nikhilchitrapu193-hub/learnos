'use client'
// app/goal/[id]/page.tsx - complete student daily plan view
// Shows: countdown, readiness, streak, velocity, today's blocks, actions
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import AppHeader from '@/app/components/AppHeader'

type Block = {
  topic: string; subject: string | null; project_id: string
  est_minutes: number; reason: string[]; priority: number
  source: 'weak' | 'due_review' | 'new' | 'gap'
}
type Plan = { plan_date: string; blocks: Block[]; total_minutes: number; status: string; actual_minutes: number | null }
type Goal = {
  id: string; goal_name: string; exam_date: string | null; exam_readiness: number
  goal_type: string; share_token: string; share_enabled: boolean; board_or_body: string | null
  current_streak: number; longest_streak: number; knowledge_velocity: number | null
  goal_projects: Array<{ project_id: string; subject: string | null }>
}
type PageData = { goal: Goal; todaysPlan: Plan | null; velocity: number; daysRemaining: number | null }

const SRC_COLOR: Record<string, string> = { weak: 'var(--red)', due_review: 'var(--accent)', new: 'var(--green)', gap: 'var(--amber)' }
const SRC_LABEL: Record<string, string> = { weak: 'Weak area', due_review: 'Due review', new: 'New topic', gap: 'Gap detected' }

function badge(color: string): React.CSSProperties {
  return { fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10, background: color + '22', border: '1px solid ' + color + '55', color }
}

export default function GoalPage() {
  const router = useRouter()
  const { id: goalId } = useParams<{ id: string }>()
  const [data, setData] = useState<PageData | null>(null)
  const [loading, setLoading] = useState(true)
  const [recalcing, setRecalcing] = useState(false)
  const [completing, setCompleting] = useState<string | null>(null)
  const [shareMsg, setShareMsg] = useState('')

  useEffect(() => { load() }, [goalId])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/study-plan?goalId=' + goalId)
      if (!res.ok) { router.push('/dashboard'); return }
      setData(await res.json())
    } finally { setLoading(false) }
  }

  async function recalc() {
    setRecalcing(true)
    await fetch('/api/study-plan?goalId=' + goalId, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
    await load(); setRecalcing(false)
  }

  async function markDone(block: Block) {
    setCompleting(block.topic)
    await fetch('/api/study-plan', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goalId, projectId: block.project_id, topic: block.topic, subject: block.subject }),
    })
    await load(); setCompleting(null)
  }

  async function share() {
    if (!data?.goal.share_token) return
    if (!data.goal.share_enabled) {
      await fetch('/api/study-plan?goalId=' + goalId, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ share_enabled: true }) })
    }
    const url = window.location.origin + '/share/' + data.goal.share_token
    try { await navigator.clipboard.writeText(url) } catch { prompt('Copy this link:', url) }
    setShareMsg('Link copied - share it with a parent or guardian')
    setTimeout(() => setShareMsg(''), 4000)
  }

  async function del() {
    if (!confirm('Delete this goal? Your projects and study materials are kept.')) return
    await fetch('/api/study-plan?goalId=' + goalId, { method: 'DELETE' })
    router.push('/dashboard')
  }

  if (loading) return <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>Building your plan...</div>
  if (!data) return null

  const { goal, todaysPlan, velocity, daysRemaining } = data
  const blocks: Block[] = todaysPlan?.blocks ?? []
  const streak = goal.current_streak ?? 0

  const statCard = (val: React.ReactNode, label: string, color: string) => (
    <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
      <div style={{ fontSize: 26, fontWeight: 800, color }}>{val}</div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <AppHeader />
    <div style={{ padding: '24px 16px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>

        {/* Back + header */}
        <button onClick={() => router.push('/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, padding: 0, marginBottom: 12 }}>
          Back to home
        </button>
        <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 2px' }}>{goal.goal_name}</h1>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
          {goal.goal_type.charAt(0).toUpperCase() + goal.goal_type.slice(1)}
          {goal.board_or_body ? ', ' + goal.board_or_body : ''}
          {goal.exam_date ? ', Exam ' + new Date(goal.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
        </p>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10, marginBottom: 20 }}>
          {statCard(daysRemaining !== null ? daysRemaining : '-', 'Days to exam', 'var(--accent)')}
          {statCard((goal.exam_readiness ?? 0) + '%', 'Readiness', 'var(--green)')}
          {statCard(streak + (streak === 1 ? ' day' : ' days'), 'Streak', 'var(--amber)')}
          {statCard(velocity > 0 ? velocity + '/d' : '-', 'Concepts/day', 'var(--text-primary)')}
        </div>

        {/* Action bar */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {[
            { label: recalcing ? 'Recalculating...' : 'Recalculate', action: recalc, disabled: recalcing },
            { label: 'Share with parent', action: share, disabled: false },
            { label: 'Edit goal', action: () => router.push('/goal/' + goalId + '/edit'), disabled: false },
            { label: 'Delete', action: del, disabled: false, danger: true },
          ].map(btn => (
            <button key={btn.label} onClick={btn.action} disabled={btn.disabled}
              style={{ padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: btn.disabled ? 'default' : 'pointer', background: 'var(--bg-elevated)', color: (btn as { danger?: boolean }).danger ? 'var(--red)' : 'var(--text-primary)', border: '1px solid ' + ((btn as { danger?: boolean }).danger ? 'var(--red)' : 'var(--border)'), opacity: btn.disabled ? 0.6 : 1 }}>
              {btn.label}
            </button>
          ))}
        </div>
        {shareMsg && <p style={{ fontSize: 13, color: 'var(--green)', marginBottom: 16 }}>{shareMsg}</p>}

        {/* Today's plan */}
        <h2 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 12px' }}>
          Today's plan
          <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
          </span>
        </h2>

        {blocks.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 14 }}>
            {todaysPlan?.total_minutes === 0
              ? 'No study time set for today. Rest well!'
              : 'No topics found yet - make sure your projects have uploaded materials and a course brain has been generated.'}
          </div>
        ) : blocks.map((block, i) => (
          <div key={i} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 18, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{block.topic}</div>
                {block.subject && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{block.subject}</div>}
              </div>
              <span style={badge(SRC_COLOR[block.source] ?? 'var(--text-muted)')}>{SRC_LABEL[block.source] ?? block.source}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{block.est_minutes} min estimated</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {block.reason.map((r, ri) => (
                <span key={ri} style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-elevated)', borderRadius: 6, padding: '2px 8px' }}>{r}</span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => router.push('/project/' + block.project_id + '?topic=' + encodeURIComponent(block.topic))}
                style={{ padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: 'var(--accent)', color: 'var(--on-accent)', border: 'none' }}>
                Start studying
              </button>
              <button onClick={() => markDone(block)} disabled={completing === block.topic}
                style={{ padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: completing === block.topic ? 'default' : 'pointer', background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)', opacity: completing === block.topic ? 0.6 : 1 }}>
                {completing === block.topic ? 'Saving...' : 'Mark done'}
              </button>
              <button onClick={() => router.push('/project/' + block.project_id + '/quiz?topic=' + encodeURIComponent(block.topic))}
                style={{ padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>
                Quick quiz
              </button>
              <button onClick={() => router.push('/project/' + block.project_id + '/flashcards?topic=' + encodeURIComponent(block.topic))}
                style={{ padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>
                Flashcards
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  )
}
