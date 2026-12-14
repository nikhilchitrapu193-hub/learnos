'use client'
// app/goal/[id]/edit/page.tsx
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import AppHeader from '@/app/components/AppHeader'

type Project = { id: string; name: string }
type WeekDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
const DAYS: { key: WeekDay; label: string }[] = [
  { key: 'mon', label: 'Mon' }, { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' }, { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' }, { key: 'sat', label: 'Sat' },
  { key: 'sun', label: 'Sun' },
]

export default function EditGoalPage() {
  const router = useRouter()
  const { id: goalId } = useParams<{ id: string }>()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)
  const [initialising, setInitialising] = useState(true)
  const [error, setError] = useState('')
  const [goalName, setGoalName] = useState('')
  const [goalType, setGoalType] = useState('exam')
  const [examDate, setExamDate] = useState('')
  const [boardOrBody, setBoardOrBody] = useState('')
  const [selectedProjects, setSelectedProjects] = useState<{ project_id: string; subject: string; weight: number }[]>([])
  const [weekly, setWeekly] = useState<Record<WeekDay, number>>({ mon:60, tue:60, wed:60, thu:60, fri:60, sat:120, sun:120 })

  useEffect(() => {
    Promise.all([fetch('/api/projects'), fetch('/api/study-plan?goalId=' + goalId)])
      .then(async ([pr, gr]) => {
        if (pr.ok) setProjects(await pr.json())
        if (gr.ok) {
          const { goal } = await gr.json()
          if (goal) {
            setGoalName(goal.goal_name ?? '')
            setGoalType(goal.goal_type ?? 'exam')
            setExamDate(goal.exam_date ?? '')
            setBoardOrBody(goal.board_or_body ?? '')
            if (goal.weekly_minutes) setWeekly(goal.weekly_minutes)
            if (Array.isArray(goal.goal_projects)) {
              setSelectedProjects(goal.goal_projects.map((gp: { project_id: string; subject: string | null; weight: number }) => ({
                project_id: gp.project_id, subject: gp.subject ?? '', weight: gp.weight ?? 1.0,
              })))
            }
          }
        }
      })
      .finally(() => setInitialising(false))
  }, [goalId])

  function toggleProject(p: Project) {
    setSelectedProjects(prev => {
      const exists = prev.find(s => s.project_id === p.id)
      if (exists) return prev.filter(s => s.project_id !== p.id)
      return [...prev, { project_id: p.id, subject: p.name, weight: 1.0 }]
    })
  }

  async function save() {
    if (!goalName.trim()) { setError('Goal name is required'); return }
    if (!selectedProjects.length) { setError('Select at least one project'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/study-plan?goalId=' + goalId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal_name: goalName, goal_type: goalType, exam_date: examDate || null, board_or_body: boardOrBody || null, weekly_minutes: weekly, projects: selectedProjects }),
      })
      const d = await res.json()
      if (!res.ok) { setError(d.error ?? 'Save failed'); return }
      router.push('/goal/' + goalId)
    } catch { setError('Something went wrong') }
    finally { setLoading(false) }
  }

  function projectBtn(sel: boolean): React.CSSProperties {
    return { padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer', border: '1px solid ' + (sel ? 'var(--accent)' : 'var(--border)'), background: sel ? 'var(--accent)' : 'var(--bg-elevated)', color: sel ? 'var(--on-accent)' : 'var(--text-primary)', fontWeight: sel ? 600 : 400 }
  }
  function typeBtn(active: boolean): React.CSSProperties {
    return { padding: '7px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer', border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'), background: active ? 'var(--accent)' : 'var(--bg-elevated)', color: active ? 'var(--on-accent)' : 'var(--text-primary)' }
  }

  const inp: React.CSSProperties = { width: '100%', padding: '10px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, boxSizing: 'border-box' }
  const lbl: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }
  const totalMin = Object.values(weekly).reduce((a, b) => a + b, 0)

  if (initialising) return <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 14 }}>Loading...</div>

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <AppHeader />
    <div style={{ padding: '32px 16px' }}>
      <div style={{ maxWidth: 640, margin: '0 auto', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 32 }}>
        <button onClick={() => router.push('/goal/' + goalId)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, padding: 0, marginBottom: 16 }}>
          Back to plan
        </button>
        <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>Edit study goal</h1>
        <p style={{ margin: '0 0 28px', color: 'var(--text-secondary)', fontSize: 14 }}>Changes take effect immediately and your plan is recalculated.</p>

        <div style={{ marginBottom: 24 }}>
          <span style={lbl}>Goal type</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {(['exam','certification','skill','general'] as const).map(t => (
              <button key={t} style={typeBtn(goalType === t)} onClick={() => setGoalType(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={lbl}>Goal name *</label>
          <input style={inp} value={goalName} onChange={e => setGoalName(e.target.value)} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={lbl}>Exam board / certifying body</label>
          <input style={inp} value={boardOrBody} onChange={e => setBoardOrBody(e.target.value)} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={lbl}>Exam date (leave blank for open-ended)</label>
          <input type="date" style={inp} value={examDate} onChange={e => setExamDate(e.target.value)} />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={lbl}>Linked projects *</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {projects.map(p => (
              <button key={p.id} style={projectBtn(!!selectedProjects.find(s => s.project_id === p.id))} onClick={() => toggleProject(p)}>{p.name}</button>
            ))}
          </div>
          {selectedProjects.length > 1 && (
            <div style={{ marginTop: 12 }}>
              {selectedProjects.map(sp => (
                <div key={sp.project_id} style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)', minWidth: 140 }}>{projects.find(p => p.id === sp.project_id)?.name}</span>
                  <input style={{ ...inp, flex: 1 }} placeholder="Subject name" value={sp.subject}
                    onChange={e => setSelectedProjects(prev => prev.map(s => s.project_id === sp.project_id ? { ...s, subject: e.target.value } : s))} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={lbl}>Study time (minutes per day)</label>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Total: {totalMin} min/week ({Math.round(totalMin / 60)}h)</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6 }}>
            {DAYS.map(d => (
              <div key={d.key} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{d.label}</div>
                <input type="number" min={0} max={480} step={15} value={weekly[d.key]}
                  onChange={e => setWeekly(prev => ({ ...prev, [d.key]: parseInt(e.target.value) || 0 }))}
                  style={{ width: '100%', padding: '6px 4px', textAlign: 'center', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', fontSize: 12 }} />
              </div>
            ))}
          </div>
        </div>

        <button onClick={save} disabled={loading} style={{ width: '100%', padding: 13, borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer', background: 'var(--accent)', color: 'var(--on-accent)', border: 'none' }}>
          {loading ? 'Saving...' : 'Save changes'}
        </button>
        {error && <p style={{ color: 'var(--red)', fontSize: 13, marginTop: 12, textAlign: 'center' }}>{error}</p>}
      </div>
    </div>
    </div>
  )
}
