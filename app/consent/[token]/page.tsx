'use client'
// app/consent/[token]/page.tsx
// P1.3 parent consent page. PUBLIC - the parent has no LearnOS login.
// They open the link the student shared, read what they're consenting to,
// and approve. This calls the public grant_consent action.
import { useState } from 'react'
import { useParams } from 'next/navigation'

export default function ConsentPage() {
  const { token } = useParams<{ token: string }>()
  const [granted, setGranted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function grant() {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/compliance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'grant_consent', consentToken: token }),
      })
      const d = await res.json()
      if (!res.ok) { setError(d.error ?? 'This link is invalid or has expired.'); return }
      setGranted(true)
    } finally { setLoading(false) }
  }

  const card: React.CSSProperties = { maxWidth: 500, margin: '0 auto', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 32 }
  const btn: React.CSSProperties = { width: '100%', padding: 13, borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer', background: 'var(--accent)', color: 'var(--on-accent)', border: 'none', marginTop: 20 }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', padding: '24px 16px' }}>
      <div style={card}>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)', marginBottom: 20 }}>LearnOS</div>
        {granted ? (
          <>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{String.fromCharCode(10003)}</div>
            <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Consent confirmed</h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Thank you. Your child&apos;s LearnOS account is now fully activated. You can revoke this consent at any time by contacting support@learnos.app.
            </p>
          </>
        ) : (
          <>
            <h1 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 800 }}>Parental consent</h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 16 }}>
              Your child has asked to use LearnOS, an AI-powered learning platform. Because they are under 18, Indian law (the DPDP Act) requires your consent before we process their data.
            </p>
            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: 16, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              <strong style={{ color: 'var(--text-primary)' }}>By approving, you consent to LearnOS:</strong>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                <li>Storing study materials your child uploads</li>
                <li>Generating lessons, quizzes, and progress tracking</li>
                <li>Keeping learning records to personalise teaching</li>
              </ul>
              <div style={{ marginTop: 10 }}>
                We do <strong style={{ color: 'var(--text-primary)' }}>not</strong> use behavioural profiling or targeted advertising for children. You can withdraw consent or request deletion anytime.
              </div>
            </div>
            <button style={btn} onClick={grant} disabled={loading}>
              {loading ? 'Please wait...' : 'I am the parent/guardian and I consent'}
            </button>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12, textAlign: 'center' }}>
              See our <a href="/privacy" style={{ color: 'var(--accent)' }}>Privacy Policy</a> for details.
            </p>
          </>
        )}
        {error && <p style={{ color: 'var(--red)', fontSize: 13, marginTop: 12 }}>{error}</p>}
      </div>
    </div>
  )
}
