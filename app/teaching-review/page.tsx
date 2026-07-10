'use client'

// app/teaching-review/page.tsx
// Expert review workspace for the pre-authored teaching library.
// A CBSE maths teacher works through the queue of ai_reviewed entries and, for
// each, checks the authored content against the NCERT span, then approves,
// edits, or rejects. Only approved entries ever reach students.

import { useCallback, useEffect, useState } from 'react'

type Entry = {
  id: string
  concept_id: string
  grade: number
  chapter_ref: string
  canonical_name: string
  in_current_syllabus: boolean
  hook: string | null
  ncert_definition: string
  ncert_span: string
  ncert_source: string
  plain_explanation: string
  worked_example: string
  common_mistake: string | null
  why_it_matters: string | null
  online_sources: { title: string; url: string }[]
  exemplar_refs: { doc: string; note: string }[]
  review_status: string
  ai_review_note: string | null
  version: number
}

type Summary = Record<string, number>

const FIELD_LABELS: Record<string, string> = {
  hook: 'Hook',
  ncert_definition: 'NCERT definition',
  plain_explanation: 'Plain explanation',
  worked_example: 'Worked example',
  common_mistake: 'Common mistake',
  why_it_matters: 'Why it matters',
}

export default function TeachingReviewPage() {
  const [grade, setGrade] = useState(10)
  const [entries, setEntries] = useState<Entry[]>([])
  const [summary, setSummary] = useState<Summary>({})
  const [idx, setIdx] = useState(0)
  const [reviewer, setReviewer] = useState('')
  const [note, setNote] = useState('')
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/teaching-review?grade=${grade}&status=ai_reviewed`)
    const json = await res.json()
    setEntries(json.entries ?? [])
    setSummary(json.summary ?? {})
    setIdx(0)
    setEdits({})
    setNote('')
    setLoading(false)
  }, [grade])

  useEffect(() => {
    load()
  }, [load])

  const current = entries[idx]

  async function decide(action: 'approve' | 'reject' | 'edit') {
    if (!current) return
    if (!reviewer.trim()) {
      setBanner('Enter your name first — it is recorded with each decision.')
      return
    }
    setSaving(true)
    setBanner(null)
    const res = await fetch('/api/teaching-review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: current.id,
        action,
        reviewer: reviewer.trim(),
        note: note.trim() || undefined,
        edits: action === 'edit' ? edits : undefined,
      }),
    })
    const json = await res.json()
    setSaving(false)
    if (!res.ok) {
      setBanner(json.error ?? 'Something went wrong. Try again.')
      return
    }
    const verb =
      action === 'approve' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Saved edits to'
    setBanner(`${verb} ${current.canonical_name}.`)
    // Remove the reviewed entry from the queue and advance.
    const next = entries.filter((e) => e.id !== current.id)
    setEntries(next)
    setSummary((s) => ({
      ...s,
      ai_reviewed: Math.max(0, (s.ai_reviewed ?? 1) - 1),
      ...(action === 'approve'
        ? { human_approved: (s.human_approved ?? 0) + 1 }
        : action === 'reject'
          ? { rejected: (s.rejected ?? 0) + 1 }
          : {}),
    }))
    setIdx((i) => Math.min(i, Math.max(0, next.length - 1)))
    setEdits({})
    setNote('')
  }

  function setEdit(field: string, value: string) {
    setEdits((e) => ({ ...e, [field]: value }))
  }

  return (
    <div className="tr-root">
      <style>{css}</style>

      <header className="tr-head">
        <div>
          <h1>Teaching library review</h1>
          <p className="tr-sub">
            Check each entry against its NCERT source, then approve, edit, or reject. Only approved
            entries are shown to students.
          </p>
        </div>
        <div className="tr-controls">
          <label>
            Grade
            <select value={grade} onChange={(e) => setGrade(Number(e.target.value))}>
              {[6, 7, 8, 9, 10, 11, 12].map((g) => (
                <option key={g} value={g}>
                  Class {g}
                </option>
              ))}
            </select>
          </label>
          <input
            className="tr-name"
            placeholder="Your name (reviewer)"
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
          />
        </div>
      </header>

      <div className="tr-progress">
        <span className="tr-chip tr-chip-queue">{summary.ai_reviewed ?? 0} to review</span>
        <span className="tr-chip tr-chip-ok">{summary.human_approved ?? 0} approved</span>
        <span className="tr-chip tr-chip-no">{summary.rejected ?? 0} rejected</span>
        <span className="tr-chip tr-chip-draft">{summary.draft ?? 0} draft</span>
      </div>

      {banner && <div className="tr-banner">{banner}</div>}

      {loading ? (
        <div className="tr-empty">Loading entries…</div>
      ) : !current ? (
        <div className="tr-empty">
          <strong>Queue clear.</strong> No Class {grade} entries are waiting for review.
        </div>
      ) : (
        <main className="tr-card">
          <div className="tr-card-head">
            <div>
              <span className="tr-id">{current.concept_id}</span>
              <h2>{current.canonical_name}</h2>
            </div>
            <span className="tr-counter">
              {idx + 1} / {entries.length}
            </span>
          </div>

          {!current.in_current_syllabus && (
            <div className="tr-warn">Flagged: not in current syllabus.</div>
          )}

          <section className="tr-source">
            <h3>NCERT source — the ground truth</h3>
            <blockquote>&ldquo;{current.ncert_span}&rdquo;</blockquote>
            <cite>{current.ncert_source}</cite>
          </section>

          {current.ai_review_note && (
            <p className="tr-ainote">
              <strong>AI review:</strong> {current.ai_review_note}
            </p>
          )}

          <div className="tr-fields">
            {(
              [
                'hook',
                'ncert_definition',
                'plain_explanation',
                'worked_example',
                'common_mistake',
                'why_it_matters',
              ] as const
            ).map((field) => {
              const value = edits[field] ?? (current[field] as string) ?? ''
              const edited = field in edits
              return (
                <div key={field} className={`tr-field${edited ? ' tr-field-edited' : ''}`}>
                  <label>
                    {FIELD_LABELS[field]}
                    {edited && <span className="tr-edited-tag">edited</span>}
                  </label>
                  <textarea
                    value={value}
                    onChange={(e) => setEdit(field, e.target.value)}
                    rows={field === 'worked_example' ? 8 : field === 'plain_explanation' ? 5 : 3}
                  />
                </div>
              )
            })}
          </div>

          <div className="tr-note">
            <label>Reviewer note (optional — recorded with your decision)</label>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. reworded step 3 for clarity" />
          </div>

          <div className="tr-actions">
            <button
              className="tr-btn tr-btn-approve"
              disabled={saving}
              onClick={() => decide('approve')}
            >
              Approve
            </button>
            <button
              className="tr-btn tr-btn-edit"
              disabled={saving || Object.keys(edits).length === 0}
              onClick={() => decide('edit')}
            >
              Save edits
            </button>
            <button
              className="tr-btn tr-btn-reject"
              disabled={saving}
              onClick={() => decide('reject')}
            >
              Reject
            </button>
            <div className="tr-nav">
              <button
                disabled={idx === 0}
                onClick={() => {
                  setIdx((i) => Math.max(0, i - 1))
                  setEdits({})
                  setNote('')
                }}
              >
                ‹ Prev
              </button>
              <button
                disabled={idx >= entries.length - 1}
                onClick={() => {
                  setIdx((i) => Math.min(entries.length - 1, i + 1))
                  setEdits({})
                  setNote('')
                }}
              >
                Next ›
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  )
}

const css = `
.tr-root{max-width:920px;margin:0 auto;padding:32px 20px 80px;color:#1a1a1a;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.tr-head{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;flex-wrap:wrap;margin-bottom:20px}
.tr-head h1{font-size:24px;font-weight:650;margin:0 0 4px;letter-spacing:-0.02em}
.tr-sub{margin:0;color:#5a5a5a;font-size:14px;max-width:52ch;line-height:1.5}
.tr-controls{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.tr-controls label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:#5a5a5a}
.tr-controls select,.tr-name{padding:8px 10px;border:1px solid #d4d4d4;border-radius:8px;font-size:14px;background:#fff}
.tr-name{align-self:flex-end}
.tr-progress{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.tr-chip{font-size:12px;padding:4px 11px;border-radius:999px;font-weight:500}
.tr-chip-queue{background:#eef2ff;color:#3730a3}
.tr-chip-ok{background:#e7f6ed;color:#0a6b39}
.tr-chip-no{background:#fdeeee;color:#9b1c1c}
.tr-chip-draft{background:#f3f3f3;color:#666}
.tr-banner{background:#eef2ff;border:1px solid #c7d2fe;color:#3730a3;padding:10px 14px;border-radius:8px;font-size:14px;margin-bottom:16px}
.tr-empty{padding:56px 20px;text-align:center;color:#5a5a5a;background:#fafafa;border:1px solid #ececec;border-radius:12px}
.tr-card{border:1px solid #e4e4e4;border-radius:14px;padding:24px;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,0.04)}
.tr-card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-bottom:16px}
.tr-id{font-size:12px;color:#8a8a8a;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.tr-card-head h2{font-size:20px;font-weight:600;margin:4px 0 0;letter-spacing:-0.01em}
.tr-counter{font-size:13px;color:#8a8a8a;white-space:nowrap}
.tr-warn{background:#fef6e7;border:1px solid #f5d58a;color:#8a5a00;padding:8px 12px;border-radius:8px;font-size:13px;margin-bottom:16px}
.tr-source{background:#f7f9fc;border:1px solid #e3e9f2;border-radius:10px;padding:14px 16px;margin-bottom:16px}
.tr-source h3{font-size:12px;text-transform:uppercase;letter-spacing:0.04em;color:#5a6b85;margin:0 0 8px}
.tr-source blockquote{margin:0 0 6px;font-size:15px;line-height:1.55;color:#1a2b45;font-style:italic}
.tr-source cite{font-size:12px;color:#7a8aa0;font-style:normal}
.tr-ainote{font-size:13px;color:#555;background:#fafafa;border-left:3px solid #c7d2fe;padding:8px 12px;border-radius:0 6px 6px 0;margin:0 0 18px;line-height:1.5}
.tr-fields{display:flex;flex-direction:column;gap:14px}
.tr-field{display:flex;flex-direction:column;gap:5px}
.tr-field label{font-size:12px;font-weight:600;color:#444;display:flex;align-items:center;gap:8px}
.tr-edited-tag{font-size:10px;text-transform:uppercase;letter-spacing:0.05em;background:#fef0c7;color:#92600a;padding:2px 6px;border-radius:4px;font-weight:600}
.tr-field textarea{width:100%;box-sizing:border-box;border:1px solid #d9d9d9;border-radius:8px;padding:9px 11px;font-size:14px;line-height:1.55;font-family:inherit;resize:vertical;background:#fff}
.tr-field textarea:focus{outline:2px solid #c7d2fe;outline-offset:-1px;border-color:#a5b4fc}
.tr-field-edited textarea{border-color:#f5d58a;background:#fffdf6}
.tr-note{margin-top:16px;display:flex;flex-direction:column;gap:5px}
.tr-note label{font-size:12px;font-weight:600;color:#444}
.tr-note input{width:100%;box-sizing:border-box;border:1px solid #d9d9d9;border-radius:8px;padding:9px 11px;font-size:14px;font-family:inherit}
.tr-actions{display:flex;gap:10px;align-items:center;margin-top:22px;flex-wrap:wrap}
.tr-btn{padding:10px 20px;border-radius:9px;border:none;font-size:14px;font-weight:600;cursor:pointer;transition:opacity .12s}
.tr-btn:disabled{opacity:.45;cursor:not-allowed}
.tr-btn-approve{background:#0a6b39;color:#fff}
.tr-btn-edit{background:#4338ca;color:#fff}
.tr-btn-reject{background:#fff;color:#9b1c1c;border:1px solid #e4b4b4}
.tr-nav{margin-left:auto;display:flex;gap:6px}
.tr-nav button{padding:8px 12px;border:1px solid #d4d4d4;background:#fff;border-radius:8px;font-size:13px;cursor:pointer;color:#444}
.tr-nav button:disabled{opacity:.4;cursor:not-allowed}
@media(max-width:600px){.tr-head{flex-direction:column}.tr-nav{margin-left:0;width:100%}}
`
