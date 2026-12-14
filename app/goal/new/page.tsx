'use client'
// app/goal/new/page.tsx
// Goal creation: student picks their target (JEE / CBSE / CFA / anything),
// sets their exam date, available time per day, and links one or more projects.
// Single project (Option A) and multi-project (Option B) are identical here -
// just link one project or multiple.
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import AppHeader from '@/app/components/AppHeader'
import { supabase } from '@/lib/supabase'

type Project = { id: string; name: string; description: string }

type WeekDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'
const DAYS: { key: WeekDay; label: string }[] = [
  { key: 'mon', label: 'Mon' }, { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' }, { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' }, { key: 'sat', label: 'Sat' },
  { key: 'sun', label: 'Sun' },
]

export default function NewGoalPage() {
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form state
  const [goalName, setGoalName] = useState('')
  const [goalType, setGoalType] = useState('exam')
  const [examDate, setExamDate] = useState('')
  const [boardOrBody, setBoardOrBody] = useState('')
  const [selectedProjects, setSelectedProjects] = useState<
    Array<{ project_id: string; subject: string; weight: number }>
  >([])
  const [weeklyMinutes, setWeeklyMinutes] = useState<Record<WeekDay, number>>({
    mon: 60, tue: 60, wed: 60, thu: 60, fri: 60, sat: 120, sun: 120,
  })

  useEffect(() => {
    fetch('/api/projects').then(r => r.json()).then(setProjects).catch(() => {})
  }, [])

  function toggleProject(p: Project) {
    setSelectedProjects(prev => {
      const exists = prev.find(s => s.project_id === p.id)
      if (exists) return prev.filter(s => s.project_id !== p.id)
      return [...prev, { project_id: p.id, subject: p.name, weight: 1.0 }]
    })
  }

  function updateSubject(projectId: string, subject: string) {
    setSelectedProjects(prev =>
      prev.map(p => p.project_id === projectId ? { ...p, subject } : p)
    )
  }

  function setMinutes(day: WeekDay, mins: number) {
    setWeeklyMinutes(prev => ({ ...prev, [day]: Math.max(0, Math.min(480, mins)) }))
  }

  async function createGoal() {
    if (!goalName.trim()) { setError('Please enter a goal name'); return }
    if (selectedProjects.length === 0) { setError('Select at least one project'); return }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal_name: goalName,
          goal_type: goalType,
          exam_date: examDate || null,
          board_or_body: boardOrBody || null,
          weekly_minutes: weeklyMinutes,
          projects: selectedProjects,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Failed to create goal'); return }
      router.push('/goal/' + data.goal.id)
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const s: Record<string, React.CSSProperties> = {
    page: { padding: '32px 16px' },
    card: { maxWidth: 640, margin: '0 auto', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 32 },
    h1: { margin: '0 0 4px', fontSize: 24, fontWeight: 700 },
    sub: { margin: '0 0 28px', color: 'var(--text-secondary)', fontSize: 14 },
    label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' },
    input: { width: '100%', padding: '10px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, boxSizing: 'border-box' as const },
    section: { marginBottom: 24 },
    row: { display: 'flex', gap: 8, flexWrap: 'wrap' as const, marginTop: 8 },


    dayGrid: { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginTop: 8 },
    dayBox: { textAlign: 'center' as const },
    dayLabel: { fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 },
    dayInput: { width: '100%', padding: '6px 4px', textAlign: 'center' as const, background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-primary)', fontSize: 12 },
    btn: { width: '100%', padding: '13px', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer', background: 'var(--accent)', color: 'var(--on-accent)', border: 'none', marginTop: 8 },
    err: { color: 'var(--red)', fontSize: 13, marginTop: 12, textAlign: 'center' as const },
    hint: { fontSize: 11, color: 'var(--text-muted)', marginTop: 4 },
    subjectRow: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 },
  }

  function projectBtn(selected: boolean): React.CSSProperties {
    return { padding: '8px 14px', borderRadius: 8, fontSize: 13, cursor: 'pointer', background: selected ? 'var(--accent)' : 'var(--bg-elevated)', color: selected ? 'var(--on-accent)' : 'var(--text-primary)', border: '1px solid ' + (selected ? 'var(--accent)' : 'var(--border)'), fontWeight: selected ? 600 : 400 }
  }
  function typeBtn(active: boolean): React.CSSProperties {
    return { padding: '7px 16px', borderRadius: 8, fontSize: 13, cursor: 'pointer', background: active ? 'var(--accent)' : 'var(--bg-elevated)', color: active ? 'var(--on-accent)' : 'var(--text-primary)', border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)') }
  }

  const totalWeeklyMins = Object.values(weeklyMinutes).reduce((a, b) => a + b, 0)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <AppHeader />
    <div style={s.page}>
      <div style={s.card}>
        <h1 style={s.h1}>Set your study goal</h1>
        <p style={s.sub}>Your AI tutor will build a daily plan around this goal and adapt as you learn.</p>

        {/* Goal type */}
        <div style={s.section}>
          <span style={s.label}>What kind of goal?</span>
          <div style={s.row}>
            {(['exam','certification','skill','general'] as const).map(t => (
              <button key={t} style={typeBtn(goalType === t)} onClick={() => setGoalType(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Goal name */}
        <div style={s.section}>
          <label style={s.label}>Goal name *</label>
          <input
            style={s.input}
            placeholder="e.g. JEE 2026, CBSE Class 11, CFA Level 1, Learn Python..."
            value={goalName}
            onChange={e => setGoalName(e.target.value)}
          />
        </div>

        {/* Board/body */}
        <div style={s.section}>
          <label style={s.label}>Exam board or certifying body</label>
          <input
            style={s.input}
            placeholder="e.g. CBSE, NTA, UPSC, IASSC, AWS..."
            value={boardOrBody}
            onChange={e => setBoardOrBody(e.target.value)}
          />
        </div>

        {/* Exam date */}
        <div style={s.section}>
          <label style={s.label}>Exam date (leave blank for open-ended goals)</label>
          <input type="date" style={s.input} value={examDate} onChange={e => setExamDate(e.target.value)} />
        </div>

        {/* Project selection */}
        <div style={s.section}>
          <label style={s.label}>Link your study materials *</label>
          <p style={s.hint}>
            Select one project (single subject) or multiple projects (e.g. Physics + Chemistry + Maths for JEE).
          </p>
          <div style={s.row}>
            {projects.map(p => (
              <button
                key={p.id}
                style={projectBtn(!!selectedProjects.find(s => s.project_id === p.id))}
                onClick={() => toggleProject(p)}
              >
                {p.name}
              </button>
            ))}
          </div>
          {projects.length === 0 && (
            <p style={{ ...s.hint, marginTop: 12 }}>
              No projects yet.{' '}
              <span
                style={{ color: 'var(--accent)', cursor: 'pointer' }}
                onClick={() => router.push('/dashboard')}
              >
                Create one first
              </span>
            </p>
          )}

          {/* Subject name per selected project */}
          {selectedProjects.length > 1 && (
            <div style={{ marginTop: 12 }}>
              <p style={{ ...s.hint, marginBottom: 8 }}>
                Name each subject (how it appears in your plan):
              </p>
              {selectedProjects.map(sp => {
                const proj = projects.find(p => p.id === sp.project_id)
                return (
                  <div key={sp.project_id} style={s.subjectRow}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', minWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {proj?.name}
                    </span>
                    <input
                      style={{ ...s.input, flex: 1 }}
                      placeholder="Subject name e.g. Physics"
                      value={sp.subject}
                      onChange={e => updateSubject(sp.project_id, e.target.value)}
                    />
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Weekly time budget */}
        <div style={s.section}>
          <label style={s.label}>How much time can you study? (minutes per day)</label>
          <p style={s.hint}>Set 0 for days you cannot study. Total: {totalWeeklyMins} min/week ({Math.round(totalWeeklyMins / 60)}h).</p>
          <div style={s.dayGrid}>
            {DAYS.map(d => (
              <div key={d.key} style={s.dayBox}>
                <div style={s.dayLabel}>{d.label}</div>
                <input
                  type="number"
                  style={s.dayInput}
                  min={0}
                  max={480}
                  step={15}
                  value={weeklyMinutes[d.key]}
                  onChange={e => setMinutes(d.key, parseInt(e.target.value) || 0)}
                />
              </div>
            ))}
          </div>
        </div>

        <button style={s.btn} onClick={createGoal} disabled={loading}>
          {loading ? 'Creating your plan...' : 'Create my study plan'}
        </button>
        {error && <p style={s.err}>{error}</p>}
      </div>
    </div>
    </div>
  )
}
