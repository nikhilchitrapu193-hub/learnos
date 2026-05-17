// app/healthcheck/page.tsx
"use client"

import { useEffect, useState } from "react"

export default function HealthPage() {
  const [health, setHealth] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [lastChecked, setLastChecked] = useState<string>('')

  async function runCheck() {
    setLoading(true)
    try {
      const res = await fetch('/api/health')
      const data = await res.json()
      setHealth(data)
      setLastChecked(new Date().toLocaleTimeString())
    } catch (err) {
      setHealth({ status: 'error', checks: {} })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runCheck()
  }, [])

  const checks = health?.checks || {}
  const allOk = health?.status === 'healthy'

  return (
    <div style={{
      minHeight: '100vh',
      background: '#020617',
      color: 'white',
      fontFamily: 'Arial, sans-serif',
      padding: 40,
    }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>⚕️ LearnOS Health Check</h1>
            <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
              Read-only system diagnostic — never modifies your data
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {lastChecked && (
              <div style={{ fontSize: 12, color: '#64748b' }}>Last checked: {lastChecked}</div>
            )}
            <button
              onClick={runCheck}
              disabled={loading}
              style={{
                padding: '8px 20px',
                background: loading ? '#475569' : '#2563eb',
                border: 'none',
                borderRadius: 8,
                color: 'white',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: 13,
                fontWeight: 'bold',
              }}
            >
              {loading ? 'Checking...' : 'Run Check'}
            </button>
          </div>
        </div>

        {/* Overall status */}
        {health && (
          <div style={{
            padding: 20,
            borderRadius: 16,
            background: allOk ? '#15803d22' : '#7f1d1d22',
            border: `1px solid ${allOk ? '#22c55e44' : '#ef444444'}`,
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}>
            <div style={{ fontSize: 32 }}>{allOk ? '✅' : '⚠️'}</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 'bold', color: allOk ? '#22c55e' : '#ef4444' }}>
                {allOk ? 'All systems operational' : 'Some systems need attention'}
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                {Object.values(checks).filter((c: any) => c.ok).length} / {Object.keys(checks).length} checks passing
              </div>
            </div>
          </div>
        )}

        {/* Individual checks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Object.entries(checks).map(([key, check]: [string, any]) => (
            <div
              key={key}
              style={{
                padding: '14px 18px',
                borderRadius: 12,
                background: '#0f172a',
                border: `1px solid ${check.ok ? '#22c55e22' : '#ef444433'}`,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ fontSize: 18, flexShrink: 0 }}>{check.ok ? '✅' : '❌'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0' }}>
                  {key.replace(/_/g, ' ').replace('table ', 'Table: ')}
                </div>
                <div style={{ fontSize: 12, color: check.ok ? '#64748b' : '#f87171', marginTop: 2 }}>
                  {check.detail}
                </div>
              </div>
              {!check.ok && (
                <div style={{
                  fontSize: 11,
                  padding: '3px 10px',
                  borderRadius: 99,
                  background: '#7f1d1d33',
                  color: '#f87171',
                  flexShrink: 0,
                }}>
                  Action needed
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Fix instructions for common errors */}
        {!allOk && (
          <div style={{
            marginTop: 24,
            padding: 20,
            background: '#0f172a',
            border: '1px solid #334155',
            borderRadius: 16,
          }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 15 }}>🔧 How to fix common issues</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: '#94a3b8', lineHeight: 1.7 }}>
              {!checks.ollama?.ok && (
                <div>
                  <strong style={{ color: '#f59e0b' }}>Ollama not running:</strong> Open a terminal and run <code style={{ background: '#1e293b', padding: '2px 6px', borderRadius: 4 }}>ollama serve</code> — keep that terminal open
                </div>
              )}
              {!checks.embeddings?.ok && checks.ollama?.ok && (
                <div>
                  <strong style={{ color: '#f59e0b' }}>Embeddings model missing:</strong> Run <code style={{ background: '#1e293b', padding: '2px 6px', borderRadius: 4 }}>ollama pull nomic-embed-text</code>
                </div>
              )}
              {!checks.supabase?.ok && (
                <div>
                  <strong style={{ color: '#f59e0b' }}>Supabase not connecting:</strong> Check your <code style={{ background: '#1e293b', padding: '2px 6px', borderRadius: 4 }}>.env.local</code> for SUPABASE_URL and keys
                </div>
              )}
              {Object.entries(checks).some(([k, c]: [string, any]) => k.startsWith('table_') && !c.ok) && (
                <div>
                  <strong style={{ color: '#f59e0b' }}>Missing tables:</strong> Run the SQL migrations in Supabase SQL Editor (concept_mastery, quiz_history, learner_profiles, app_logs tables)
                </div>
              )}
              {(!checks.gemini_key?.ok || !checks.groq_key?.ok) && (
                <div>
                  <strong style={{ color: '#f59e0b' }}>Missing API keys:</strong> Add GEMINI_API_KEY and GROQ_API_KEY to <code style={{ background: '#1e293b', padding: '2px 6px', borderRadius: 4 }}>.env.local</code>
                </div>
              )}
            </div>
          </div>
        )}

        <div style={{ marginTop: 24, fontSize: 12, color: '#334155', textAlign: 'center' }}>
          This page only reads data — it never writes, fixes, or modifies anything automatically.
          <br />Visit <strong style={{ color: '#475569' }}>localhost:3000/healthcheck</strong> any time to diagnose issues.
        </div>
      </div>
    </div>
  )
}