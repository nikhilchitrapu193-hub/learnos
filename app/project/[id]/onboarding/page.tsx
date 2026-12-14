// app/project/[id]/onboarding/page.tsx
"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"

type Step = 'intro' | 'form' | 'calibration' | 'done'

type FormData = {
  goal: string
  examDate: string
  background: string
  selfLevel: string
  learningStyle: string
  timePerDay: string
  dyslexia: boolean
}

type CalibrationQuestion = {
  question: string
  options: string[]
  correct_answer: string
  difficulty: 'easy' | 'medium' | 'hard'
  type?: string
}

export default function OnboardingPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [step, setStep] = useState<Step>('intro')
  const [form, setForm] = useState<FormData>({
    goal: '',
    examDate: '',
    background: '',
    selfLevel: 'beginner',
    learningStyle: 'balanced',
    timePerDay: '20',
    dyslexia: false,
  })
  const [calibrationQuestions, setCalibrationQuestions] = useState<CalibrationQuestion[]>([])
  const [calibrationAnswers, setCalibrationAnswers] = useState<(string | null)[]>([null, null, null])
  const [loadingCalibration, setLoadingCalibration] = useState(false)
  const [saving, setSaving] = useState(false)
  const [currentCalQ, setCurrentCalQ] = useState(0)

  async function loadCalibrationQuestions() {
    setLoadingCalibration(true)
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          topic: '',
          difficulty: 'mixed',
          questionCount: 5, // request extra so we have enough after filtering
          calibration: true,
        }),
      })
      const data = await res.json()
      if (data.questions) {
        // Filter out short_answer questions (they have no options, so can't be answered)
        const answerable = data.questions.filter(
          (q: any) => Array.isArray(q.options) && q.options.length > 0
        )
        setCalibrationQuestions(answerable.slice(0, 3))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingCalibration(false)
    }
  }

  async function finishOnboarding() {
    setSaving(true)
    try {
      // Score calibration
      let correct = 0
      calibrationAnswers.forEach((ans, i) => {
        if (ans && calibrationQuestions[i] && ans === calibrationQuestions[i].correct_answer) {
          correct++
        }
      })

      // Detect real level from calibration score
      let detectedLevel = 'beginner'
      if (correct === 3) detectedLevel = 'advanced'
      else if (correct === 2) detectedLevel = 'intermediate'
      else if (correct === 1) detectedLevel = 'beginner'
      else detectedLevel = 'complete_beginner'

      // Save to learner profile
      await fetch('/api/learner-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          self_reported_level: form.selfLevel,
          detected_level: detectedLevel,
          exam_date: form.examDate,
          exam_goal: form.goal,
          time_available: form.timePerDay,
          background_domain: form.background,
          learning_style: form.learningStyle,
          dyslexia_mode: form.dyslexia,
          onboarding_complete: true,
          calibration_score: correct,
          interest_anchors: form.background ? [form.background] : [],
        }),
      })

      setStep('done')
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  function selectCalibrationAnswer(answer: string) {
    const updated = [...calibrationAnswers]
    updated[currentCalQ] = answer
    setCalibrationAnswers(updated)
  }

  const s: React.CSSProperties = {
    minHeight: '100vh',
    background: '#020617',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-sans)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px',
  }

  const card: React.CSSProperties = {
    background: '#0f172a',
    border: '1px solid var(--border)',
    borderRadius: 20,
    padding: 40,
    maxWidth: 560,
    width: '100%',
  }

  const input: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    color: 'var(--text-primary)',
    fontSize: 14,
    boxSizing: 'border-box' as const,
    marginTop: 6,
  }

  const label: React.CSSProperties = {
    fontSize: 13,
    color: 'var(--text-secondary)',
    display: 'block',
    marginBottom: 2,
  }

  const fieldGroup: React.CSSProperties = {
    marginBottom: 20,
  }

  // -- INTRO --------------------------------------------------
  if (step === 'intro') {
    return (
      <div style={s}>
        <div style={card}>
          <div style={{ fontSize: 40, marginBottom: 16, textAlign: 'center' }}></div>
          <h1 style={{ fontSize: 24, margin: '0 0 12px', textAlign: 'center' }}>
            Let's set up your learning profile
          </h1>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, textAlign: 'center', marginBottom: 32 }}>
            2 quick steps - a short form, then 3 questions to understand your current level.
            Takes about 2 minutes.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
            {[
              { icon: '', text: 'Tell us about your goal and background' },
              { icon: '', text: '3 questions to detect your actual knowledge level' },
              { icon: '', text: 'AI personalises every lesson and quiz for you from day 1' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 16px', background: '#111827', borderRadius: 12 }}>
                <span style={{ fontSize: 20 }}>{item.icon}</span>
                <span style={{ fontSize: 14, color: '#cbd5e1' }}>{item.text}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => setStep('form')}
            style={{ width: '100%', padding: '14px', background: 'var(--accent)', border: 'none', borderRadius: 12, color: 'var(--on-accent)', fontWeight: 'bold', fontSize: 15, cursor: 'pointer' }}
          >
            Get started
          </button>
          <button
            onClick={async () => {
              // Mark onboarding complete so the project page doesn't redirect back here
              try {
                await fetch('/api/learner-profile', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ projectId, onboarding_complete: true }),
                })
              } catch {}
              router.push(`/project/${projectId}`)
            }}
            style={{ width: '100%', padding: '10px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer', marginTop: 10 }}
          >
            Skip for now
          </button>
        </div>
      </div>
    )
  }

  // -- FORM ---------------------------------------------------
  if (step === 'form') {
    return (
      <div style={s}>
        <div style={{ ...card, maxWidth: 600 }}>
          <h2 style={{ fontSize: 20, margin: '0 0 8px' }}>About you</h2>
          <p style={{ color: '#64748b', fontSize: 13, marginBottom: 28 }}>
            These help the AI choose the right examples and pace. You can change them anytime in Settings.
          </p>

          <div style={fieldGroup}>
            <label style={label}>What is your main goal? *</label>
            <input
              style={input}
              placeholder="e.g. Pass the PRINCE2 Foundation exam in June"
              value={form.goal}
              onChange={e => setForm(f => ({ ...f, goal: e.target.value }))}
            />
          </div>

          <div style={fieldGroup}>
            <label style={label}>When is your exam or deadline? (optional)</label>
            <input
              style={input}
              type="date"
              value={form.examDate}
              onChange={e => setForm(f => ({ ...f, examDate: e.target.value }))}
            />
          </div>

          <div style={fieldGroup}>
            <label style={label}>Your background or job role (optional)</label>
            <input
              style={input}
              placeholder="e.g. Software engineer, recent graduate, nurse, student"
              value={form.background}
              onChange={e => setForm(f => ({ ...f, background: e.target.value }))}
            />
            <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
              This helps the AI pick relatable examples - e.g. an engineer gets engineering analogies
            </div>
          </div>

          <div style={fieldGroup}>
            <label style={label}>How do you learn best?</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>
              {[
                { value: 'example-first', label: 'Examples first, then theory' },
                { value: 'balanced', label: 'Mix of both' },
                { value: 'text-heavy', label: 'Full explanations' },
                { value: 'analogy-based', label: 'Real-world analogies' },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setForm(f => ({ ...f, learningStyle: opt.value }))}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: `1px solid ${form.learningStyle === opt.value ? 'var(--accent)' : 'var(--border)'}`,
                    background: form.learningStyle === opt.value ? 'var(--bg-hover)' : 'var(--bg-elevated)',
                    color: form.learningStyle === opt.value ? '#60a5fa' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: 12,
                    textAlign: 'left' as const,
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={fieldGroup}>
            <label style={label}>How many minutes can you study per day?</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              {['10', '20', '30', '60'].map(mins => (
                <button
                  key={mins}
                  onClick={() => setForm(f => ({ ...f, timePerDay: mins }))}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 10,
                    border: `1px solid ${form.timePerDay === mins ? 'var(--purple)' : 'var(--border)'}`,
                    background: form.timePerDay === mins ? 'var(--bg-hover)' : 'var(--bg-elevated)',
                    color: form.timePerDay === mins ? '#a78bfa' : 'var(--text-secondary)',
                    cursor: 'pointer', fontSize: 13,
                  }}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          <div style={{ ...fieldGroup, display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="checkbox"
              id="dyslexia"
              checked={form.dyslexia}
              onChange={e => setForm(f => ({ ...f, dyslexia: e.target.checked }))}
              style={{ width: 18, height: 18, cursor: 'pointer' }}
            />
            <label htmlFor="dyslexia" style={{ ...label, marginBottom: 0, cursor: 'pointer' }}>
              I have dyslexia - use shorter sentences and more bullet points
            </label>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              onClick={() => setStep('intro')}
              style={{ flex: 1, padding: '12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14 }}
            >
        Back
            </button>
            <button
              onClick={async () => {
                setStep('calibration')
                await loadCalibrationQuestions()
              }}
              disabled={!form.goal.trim()}
              style={{
                flex: 2, padding: '12px', background: form.goal.trim() ? 'var(--accent)' : '#475569',
                border: 'none', borderRadius: 12, color: 'var(--on-accent)', fontWeight: 'bold',
                cursor: form.goal.trim() ? 'pointer' : 'not-allowed', fontSize: 14,
              }}
            >
              Next: 3 quick questions
            </button>
          </div>
        </div>
      </div>
    )
  }

  // -- CALIBRATION --------------------------------------------
  if (step === 'calibration') {
    return (
      <div style={s}>
        <div style={card}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
              Question {currentCalQ + 1} of 3 - knowledge check
            </div>
            <div style={{ height: 4, background: 'var(--bg-elevated)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${((currentCalQ + 1) / 3) * 100}%`, background: 'var(--purple)', borderRadius: 2, transition: 'width 0.3s' }} />
            </div>
          </div>

          {loadingCalibration ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}></div>
              <div style={{ color: 'var(--text-secondary)' }}>Reading your study materials...</div>
            </div>
          ) : calibrationQuestions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
                No study materials uploaded yet - we'll skip the calibration for now.
              </div>
              <button
                onClick={finishOnboarding}
                style={{ padding: '12px 24px', background: 'var(--accent)', border: 'none', borderRadius: 12, color: 'var(--on-accent)', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Finish setup
              </button>
            </div>
          ) : (
            <>
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20, lineHeight: 1.6 }}>
                These 3 questions help us understand your starting point. There's no pressure - wrong answers just help us teach you better.
              </p>

              <h3 style={{ fontSize: 16, lineHeight: 1.5, margin: '0 0 20px' }}>
                {calibrationQuestions[currentCalQ]?.question}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {calibrationQuestions[currentCalQ]?.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => selectCalibrationAnswer(opt)}
                    style={{
                      padding: '12px 16px', borderRadius: 12, textAlign: 'left' as const,
                      border: `1px solid ${calibrationAnswers[currentCalQ] === opt ? 'var(--purple)' : 'var(--border)'}`,
                      background: calibrationAnswers[currentCalQ] === opt ? 'var(--bg-hover)' : 'var(--bg-elevated)',
                      color: calibrationAnswers[currentCalQ] === opt ? '#a78bfa' : 'white',
                      cursor: 'pointer', fontSize: 14, lineHeight: 1.5,
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
                {currentCalQ > 0 && (
                  <button
                    onClick={() => setCurrentCalQ(q => q - 1)}
                    style={{ flex: 1, padding: '12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 14 }}
                  >
           Back
                  </button>
                )}
                <button
                  onClick={() => {
                    if (currentCalQ < 2) {
                      setCurrentCalQ(q => q + 1)
                    } else {
                      finishOnboarding()
                    }
                  }}
                  disabled={!calibrationAnswers[currentCalQ] || saving}
                  style={{
                    flex: 2, padding: '12px',
                    background: calibrationAnswers[currentCalQ] ? 'var(--purple)' : '#475569',
                    border: 'none', borderRadius: 12, color: 'var(--on-accent)', fontWeight: 'bold',
                    cursor: calibrationAnswers[currentCalQ] ? 'pointer' : 'not-allowed', fontSize: 14,
                  }}
                >
              {saving ? 'Saving...' : currentCalQ < 2 ? 'Next question' : 'Finish setup'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  // -- DONE ---------------------------------------------------
  const score = calibrationAnswers.filter((ans, i) => ans && calibrationQuestions[i] && ans === calibrationQuestions[i]?.correct_answer).length
  const detectedLevel = score === 3 ? 'Advanced' : score === 2 ? 'Intermediate' : score >= 1 ? 'Beginner' : 'Complete beginner'
  const levelColor = score === 3 ? '#22c55e' : score === 2 ? '#f59e0b' : '#ef4444'

  return (
    <div style={s}>
      <div style={card}>
        <div style={{ fontSize: 48, marginBottom: 16, textAlign: 'center' }}></div>
        <h2 style={{ fontSize: 22, textAlign: 'center', margin: '0 0 8px' }}>You're all set!</h2>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: 28 }}>
          Your learning profile is ready. Here's what the AI now knows about you:
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
          {[
            { label: 'Goal', value: form.goal },
            { label: 'Detected level', value: detectedLevel, color: levelColor },
            { label: 'Learning style', value: form.learningStyle.replace('-', ' ') },
            { label: 'Daily time', value: `${form.timePerDay} minutes` },
            ...(form.background ? [{ label: 'Background', value: form.background }] : []),
            ...(form.examDate ? [{ label: 'Exam date', value: new Date(form.examDate).toLocaleDateString() }] : []),
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#111827', borderRadius: 10 }}>
              <span style={{ fontSize: 13, color: '#64748b' }}>{item.label}</span>
              <span style={{ fontSize: 13, color: (item as any).color || '#e2e8f0', fontWeight: 500 }}>{item.value}</span>
            </div>
          ))}
        </div>

        {score < 2 && (
          <div style={{ padding: '12px 16px', background: 'var(--bg-hover)', border: '1px solid #2563eb33', borderRadius: 12, marginBottom: 20, fontSize: 13, color: '#60a5fa', lineHeight: 1.6 }}>
             The AI will start from the fundamentals and build up gradually. As you answer quizzes correctly, it will automatically increase the depth and pace.
          </div>
        )}

        <button
          onClick={() => router.push(`/project/${projectId}`)}
          style={{ width: '100%', padding: '14px', background: 'var(--accent)', border: 'none', borderRadius: 12, color: 'var(--on-accent)', fontWeight: 'bold', fontSize: 15, cursor: 'pointer' }}
        >
          Start learning
        </button>
      </div>
    </div>
  )
}
