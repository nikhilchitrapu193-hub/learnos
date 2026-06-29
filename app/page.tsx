// app/page.tsx
// Sprint 4: real marketing landing page (replaces the 3-line redirect to /login).
// Server Component for best LCP - no client JS needed for the static content.
// The login/dashboard routes are untouched; this only gives `/` a real page.
import Link from 'next/link'

export const metadata = {
  title: 'LearnOS - Understand anything the way your brain learns best',
  description:
    'Upload any study material and get a personalised AI tutor that teaches in order, quizzes you, finds gaps, and schedules reviews with spaced repetition so you actually retain what you learn.',
}

const FEATURES = [
  { title: 'Adaptive AI tutor', body: 'Upload a PDF, DOCX, or PPTX and get a tutor that teaches topics in the right order, grounded in your own materials.' },
  { title: 'Spaced repetition (FSRS-6)', body: 'The same algorithm Anki uses, scheduling every review at the optimal moment so you need 20-30% fewer reviews to remember.' },
  { title: 'Automatic gap-filling', body: 'When your materials miss an exam topic, LearnOS detects it and generates a supplemental note - clearly labelled as supplemental.' },
  { title: 'Mastery tracking', body: 'Per-topic confidence scoring shows exactly what you have mastered and what still needs work, updated after every quiz.' },
  { title: 'Grounded answers', body: 'Every lesson draws from your uploads first, with a badge showing whether an answer came from your materials or supplemental notes.' },
  { title: 'Active recall quizzes', body: 'Confidence-rated questions and interleaved review surface what you think you know but actually do not.' },
]

export default function Home() {
  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', fontFamily: 'system-ui, sans-serif' }}>
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ fontWeight: 700, fontSize: 20, letterSpacing: '-0.02em' }}>LearnOS</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Link href="/login" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 14, padding: '8px 14px' }}>Sign in</Link>
          <Link href="/login" style={{ background: 'var(--accent)', color: '#0d1117', textDecoration: 'none', fontSize: 14, fontWeight: 600, padding: '9px 18px', borderRadius: 8 }}>Get started</Link>
        </div>
      </nav>

      <section style={{ maxWidth: 760, margin: '0 auto', padding: '72px 24px 48px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 'clamp(32px, 6vw, 56px)', lineHeight: 1.1, letterSpacing: '-0.03em', margin: '0 0 20px', fontWeight: 800 }}>
          Understand anything the way your brain learns best
        </h1>
        <p style={{ fontSize: 'clamp(16px, 2.5vw, 20px)', color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 32px', maxWidth: 600, marginLeft: 'auto', marginRight: 'auto' }}>
          Upload any study material and get a personalised AI tutor that teaches in order, quizzes you, finds the gaps, and schedules reviews so you actually remember what you learn.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/login" style={{ background: 'var(--accent)', color: '#0d1117', textDecoration: 'none', fontSize: 16, fontWeight: 600, padding: '13px 28px', borderRadius: 10 }}>Start learning free</Link>
          <a href="#features" style={{ background: 'var(--bg-elevated)', color: 'var(--text-primary)', textDecoration: 'none', fontSize: 16, fontWeight: 600, padding: '13px 28px', borderRadius: 10, border: '1px solid var(--border)' }}>See how it works</a>
        </div>
      </section>

      <section id="features" style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {FEATURES.map((f) => (
            <div key={f.title} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 24 }}>
              <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 700 }}>{f.title}</h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: 'var(--text-secondary)' }}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 600, margin: '0 auto', padding: '0 24px 96px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 'clamp(24px, 4vw, 36px)', letterSpacing: '-0.02em', margin: '0 0 16px', fontWeight: 800 }}>Stop re-reading. Start remembering.</h2>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', margin: '0 0 28px' }}>Free to start. Bring your own materials and your own AI keys.</p>
        <Link href="/login" style={{ background: 'var(--accent)', color: '#0d1117', textDecoration: 'none', fontSize: 16, fontWeight: 600, padding: '13px 32px', borderRadius: 10, display: 'inline-block' }}>Create your first course</Link>
      </section>

      <footer style={{ borderTop: '1px solid var(--border)', padding: '24px', textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
        LearnOS - AI-powered adaptive learning
      </footer>
    </main>
  )
}
