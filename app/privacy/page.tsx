// app/privacy/page.tsx
// P1.3 privacy policy. Static, server-rendered. Plain-language summary of what
// LearnOS collects, why, and the rights users have under India's DPDP Act.
export const metadata = { title: 'Privacy Policy — LearnOS' }

export default function PrivacyPage() {
  const section: React.CSSProperties = { marginBottom: 28 }
  const h2: React.CSSProperties = { fontSize: 18, fontWeight: 700, margin: '0 0 8px' }
  const p: React.CSSProperties = { fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, margin: '0 0 8px' }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', padding: '40px 16px' }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <a href="/dashboard" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>← Back</a>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: '16px 0 6px' }}>Privacy Policy</h1>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 32 }}>Last updated: {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

        <div style={section}>
          <h2 style={h2}>What we collect</h2>
          <p style={p}>Your account email, the study materials you upload, the messages you exchange with the tutor, your quiz and progress data, and — for age compliance — your date of birth. If you are under 18, we also collect a parent or guardian&apos;s email to obtain consent.</p>
        </div>

        <div style={section}>
          <h2 style={h2}>Why we collect it</h2>
          <p style={p}>To build your personalised AI tutor: to teach from your materials, track what you&apos;ve mastered, schedule reviews, and adapt to how you learn. We process your data only to provide the learning service.</p>
        </div>

        <div style={section}>
          <h2 style={h2}>Children under 18 (DPDP Act)</h2>
          <p style={p}>If you are under 18, we require verifiable consent from a parent or guardian before processing your data. For learners under 18 we do not perform behavioural profiling, tracking for advertising, or targeted advertising. A parent or guardian may withdraw consent or request deletion at any time.</p>
        </div>

        <div style={section}>
          <h2 style={h2}>Your rights</h2>
          <p style={p}>You can access and export all your data, correct it, or delete it entirely from Settings, or by emailing support@learnos.app. Deletion removes your projects, materials, messages, and learning records. We aim to respond to any request within 30 days.</p>
        </div>

        <div style={section}>
          <h2 style={h2}>How your data is stored</h2>
          <p style={p}>Data is stored in a secured database with row-level access controls, so only you (and, where applicable, your consenting parent) can access your records. We do not sell your data. We do not show third-party advertising.</p>
        </div>

        <div style={section}>
          <h2 style={h2}>Third-party AI providers</h2>
          <p style={p}>To generate lessons and answers, your questions and relevant excerpts from your materials are sent to AI model providers. You may supply your own API keys, in which case your usage runs through your own provider accounts.</p>
        </div>

        <div style={section}>
          <h2 style={h2}>Contact</h2>
          <p style={p}>For any privacy request or question, email support@learnos.app.</p>
        </div>
      </div>
    </div>
  )
}
