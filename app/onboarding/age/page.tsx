'use client'
// app/onboarding/age/page.tsx
// P1.3 age gate. Shown after signup. Collects DOB; if under 18, collects a
// parent email to request verifiable consent (DPDP requirement).
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AgeGatePage() {
  const router = useRouter()
  const [dob, setDob] = useState('')
  const [step, setStep] = useState<'age' | 'consent'>('age')
  const [parentEmail, setParentEmail] = useState('')
  const [parentName, setParentName] = useState('')
  const [consentUrl, setConsentUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submitAge() {
    if (!dob) { setError('Please enter your date of birth'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/compliance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'declare_age', dateOfBirth: dob }),
      })
      const d = await res.json()
      if (!res.ok) { setError(d.error ?? 'Something went wrong'); return }
      if (d.consentRequired) setStep('consent')
      else router.push('/dashboard')
    } finally { setLoading(false) }
  }

  async function submitConsent() {
    if (!parentEmail) { setError('Please enter a parent/guardian email'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/compliance', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'request_consent', parentEmail, parentName }),
      })
      const d = await res.json()
      if (!res.ok) { setError(d.error ?? 'Something went wrong'); return }
      setConsentUrl(d.consentUrl)
    } finally { setLoading(false) }
  }

  const card: React.CSSProperties = { maxWidth: 440, margin: '0 auto', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 32 }
  const inp: React.CSSProperties = { width: '100%', padding: '10px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 14, boxSizing: 'border-box' }
  const btn: React.CSSProperties = { width: '100%', padding: 13, borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer', background: 'var(--accent)', color: 'var(--on-accent)', border: 'none', marginTop: 16 }
  const lbl: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', padding: '24px 16px' }}>
      <div style={card}>
        {step === 'age' && (
          <>
            <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800 }}>Welcome to LearnOS</h1>
            <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--text-secondary)' }}>
              Please confirm your date of birth. This helps us keep the platform safe and compliant for learners of all ages.
            </p>
            <label style={lbl}>Date of birth</label>
            <input type="date" style={inp} value={dob} onChange={e => setDob(e.target.value)} />
            <button style={btn} onClick={submitAge} disabled={loading}>{loading ? 'Please wait...' : 'Continue'}</button>
          </>
        )}

        {step === 'consent' && !consentUrl && (
          <>
            <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800 }}>One more step</h1>
            <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--text-secondary)' }}>
              Because you&apos;re under 18, we need a parent or guardian&apos;s consent before you can use all features. Enter their email and we&apos;ll create a consent link for them.
            </p>
            <label style={lbl}>Parent / guardian name (optional)</label>
            <input style={{ ...inp, marginBottom: 14 }} value={parentName} onChange={e => setParentName(e.target.value)} />
            <label style={lbl}>Parent / guardian email</label>
            <input type="email" style={inp} value={parentEmail} onChange={e => setParentEmail(e.target.value)} />
            <button style={btn} onClick={submitConsent} disabled={loading}>{loading ? 'Please wait...' : 'Request consent'}</button>
          </>
        )}

        {consentUrl && (
          <>
            <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 800 }}>Consent link ready</h1>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--text-secondary)' }}>
              Share this link with your parent or guardian. Once they approve, your account is fully activated.
            </p>
            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: 12, fontSize: 13, wordBreak: 'break-all', color: 'var(--accent)' }}>
              {typeof window !== 'undefined' ? window.location.origin + consentUrl : consentUrl}
            </div>
            <button style={btn} onClick={() => {
              navigator.clipboard.writeText(window.location.origin + consentUrl).catch(() => {})
            }}>Copy link</button>
            <button style={{ ...btn, background: 'var(--bg-elevated)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              onClick={() => router.push('/dashboard')}>
              Continue to LearnOS (limited until consent)
            </button>
          </>
        )}

        {error && <p style={{ color: 'var(--red)', fontSize: 13, marginTop: 12 }}>{error}</p>}
      </div>
    </div>
  )
}
