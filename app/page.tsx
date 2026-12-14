// app/page.tsx  <- REPLACE
// The public landing page. It opens with the thing the product does: a figure
// from a Class 10 lesson that the visitor can change straight away.
import Link from 'next/link'
import InteractiveWidget from '@/app/components/InteractiveWidget'

export const metadata = {
  title: 'LearnOS: NCERT maths you can try, and a tutor that shows its sources',
  description:
    'NCERT Mathematics for Classes 6 to 12, topic by topic, with figures you can change. Upload your own notes and study them with an AI tutor that tells you where each answer comes from.',
}

const POINTS = [
  {
    title: 'Every chapter, in textbook order',
    body: 'The course follows the NCERT Mathematics textbooks for Classes 6 to 12 chapter by chapter, so it lines up with what your school is teaching this week.',
  },
  {
    title: 'It starts from the textbook',
    body: 'Each topic opens with the line from your textbook and the chapter it comes from. A lesson is shown as a lesson only after it has passed review; until then you see the textbook line and something to try.',
  },
  {
    title: 'Your own notes, with a tutor',
    body: 'Upload a PDF or your class notes. The AI tutor answers from your material and tells you which part it used, quizzes you, and brings topics back for review before you forget them.',
  },
]

export default function Home() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      <header className="app-header">
        <div className="app-header__inner">
          <span className="app-brand">LearnOS</span>
          <div style={{ flex: 1 }} />
          <div className="app-header__tools">
            <Link href="/login" className="btn btn--quiet btn--small">Sign in</Link>
            <Link href="/login" className="btn btn--primary btn--small">Create an account</Link>
          </div>
        </div>
      </header>

      <main className="page">
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '32px 48px', alignItems: 'center', padding: '24px 0 8px' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(34px, 5vw, 54px)', lineHeight: 1.05, fontWeight: 650, margin: '0 0 18px' }}>
              Change the numbers. See what the maths does.
            </h1>
            <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--text-secondary)', margin: '0 0 26px', maxWidth: '32em' }}>
              LearnOS teaches NCERT Mathematics for Classes 6 to 12, one topic at a time. Each topic shows what your
              textbook says, then hands you a figure to change until the idea makes sense. The one on this page is from
              Class 10, Quadratic Equations.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href="/login" className="btn btn--primary">Start with your class</Link>
              <a href="#what-you-get" className="btn">What you get</a>
            </div>
          </div>
          <div className="widget-panel graph-paper">
            <p className="widget-task">Slide c until the curve just touches the x-axis. How many roots are left?</p>
            <InteractiveWidget spec={{ widget: 'quadratic_graph', initial: { a: 1, b: -2, c: -3 } }} />
          </div>
        </section>

        <section id="what-you-get" style={{ marginTop: 72 }}>
          <h2 className="section-title" style={{ fontSize: 26, marginBottom: 22 }}>What you get</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '28px 40px' }}>
            {POINTS.map(p => (
              <div key={p.title} style={{ borderLeft: '2px solid var(--rule)', paddingLeft: 18 }}>
                <h3 style={{ fontSize: 19, fontWeight: 650, margin: '0 0 8px' }}>{p.title}</h3>
                <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--text-secondary)', margin: 0 }}>{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ marginTop: 72 }}>
          <Link href="/login" className="btn btn--primary">Create an account</Link>
          <p className="section-note" style={{ marginTop: 12 }}>
            Free to start. The NCERT course needs no AI key; the tutor for your own notes uses the keys you add in Settings.
          </p>
        </section>
      </main>

      <footer style={{ borderTop: '1px solid var(--border)', padding: 24, fontSize: 14, color: 'var(--text-muted)' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <span>LearnOS</span>
          <Link href="/privacy" style={{ color: 'var(--text-muted)' }}>Privacy</Link>
        </div>
      </footer>
    </div>
  )
}
