// app/project/[id]/quiz/page.tsx
"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { getMasteryColor } from "@/lib/spaced-repetition"

type Question = {
  id: number
  type: string
  question: string
  options: string[]
  correct_answer: string
  explanation: string
  concept: string
}

type QuizData = {
  topic: string
  questions: Question[]
}

export default function QuizPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const projectId = params.id as string

  const [quiz, setQuiz] = useState<QuizData | null>(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [shortAnswer, setShortAnswer] = useState("")
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<{ correct: boolean; concept: string; confidence?: number }[]>([])
  const [confidence, setConfidence] = useState<number | null>(null)  // 3=Sure 2=Think so 1=Guessing
  const [generating, setGenerating] = useState(false)
  const [difficulty, setDifficulty] = useState("mixed")
  const [quizDone, setQuizDone] = useState(false)
  const [startTime, setStartTime] = useState<number>(0)
  const [topic, setTopic] = useState("")
  const autoStartedTopic = useRef<string | null>(null)

  const startTopicQuiz = useCallback(async (urlTopic: string) => {
    setTopic(urlTopic)
    try {
      setGenerating(true)
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, topic: urlTopic, difficulty: 'mixed', questionCount: 10 }),
      })
      const data = await res.json()
      if (data.error) { alert(data.error); return }
      setQuiz(data)
      setCurrentQ(0)
      setScore(0)
      setAnswers([])
      setQuizDone(false)
      setSelectedAnswer(null)
      setShortAnswer('')
      setShowResult(false)
      setStartTime(Date.now())
    } catch {
      alert('Failed to generate quiz')
    } finally {
      setGenerating(false)
    }
  }, [projectId])

  // Derived from URL params - computed at component level so JSX can access them
  const urlTopicRaw = searchParams.get('topic') || ''
  const urlTopicsRaw = searchParams.get('topics') || ''
  const reviewMode = searchParams.get('mode') === 'review'

  async function startMixedReview() {
    setGenerating(true)
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, topic: 'mixed', mixed: true, difficulty: 'mixed', questionCount: 10 }),
      })
      const d = await res.json()
      if (d.quiz) { setQuiz(d.quiz); setCurrentQ(0); setAnswers([]); setQuizDone(false) }
    } catch {}
    setGenerating(false)
  }
  const urlTopic = urlTopicsRaw
    ? urlTopicsRaw.split(',').slice(0, 3).join(', ')
    : urlTopicRaw

  useEffect(() => {
    if (urlTopic && autoStartedTopic.current !== urlTopic) {
      autoStartedTopic.current = urlTopic
      startTopicQuiz(urlTopic)
    }
  }, [searchParams, startTopicQuiz, urlTopic])

  async function generateQuiz() {
    setGenerating(true)
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, topic, difficulty, questionCount: 10 }),
      })
      const data = await res.json()
      if (data.error) { alert(data.error); return }
      setQuiz(data)
      setCurrentQ(0)
      setScore(0)
      setAnswers([])
      setQuizDone(false)
      setSelectedAnswer(null)
      setShortAnswer("")
      setShowResult(false)
      setStartTime(Date.now())
    } catch {
      alert("Failed to generate quiz")
    } finally {
      setGenerating(false)
    }
  }

  async function submitAnswer() {
    if (!quiz) return
    const question = quiz.questions[currentQ]
    const answer = question.type === "short_answer" ? shortAnswer : selectedAnswer
    if (!answer) return

    const isCorrect =
      answer.toLowerCase().trim() === question.correct_answer.toLowerCase().trim() ||
      (question.type === "multiple_choice" && answer === question.correct_answer)

    const timeTaken = Math.round((Date.now() - startTime) / 1000)

    await fetch("/api/quiz", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId,
        topic: quiz.topic || topic,        // FIXED: topic was missing, causing nothing to save
        question: question.question,
        userAnswer: answer,
        correctAnswer: question.correct_answer,
        explanation: question.explanation || '',
        wasCorrect: isCorrect,
        timeTaken,
      }),
    })

    // NOTE: /api/concepts is NOT called here - quiz answers are handled by the PUT above
    // which correctly tracks cumulative accuracy and sets next_review based on overall performance
    // /api/concepts is only for chat-session concept tracking (called by project-chat route)

    if (isCorrect) setScore((s) => s + 1)
    setAnswers((prev) => [...prev, { correct: isCorrect, concept: question.concept, confidence: confidence ?? 2 }])
    setConfidence(null)
    setShowResult(true)
    setStartTime(Date.now())
  }

  function nextQuestion() {
    if (!quiz) return
    if (currentQ + 1 >= quiz.questions.length) {
      setQuizDone(true)
    } else {
      setCurrentQ((c) => c + 1)
      setSelectedAnswer(null)
      setShortAnswer("")
      setShowResult(false)
    }
  }

  const question = quiz?.questions[currentQ]
  const progressPercent = quiz
    ? Math.round(((currentQ + (showResult ? 1 : 0)) / quiz.questions.length) * 100)
    : 0

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)", color: "var(--text-primary)", fontFamily: "var(--font-sans)" }}>

      {/* NAV */}
      <div style={{ background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", padding: "16px 32px", display: "flex", alignItems: "center", gap: 12 }}>
        <button
          onClick={() => router.push(`/project/${projectId}/overview`)}
          style={{ background: "none", border: "1px solid var(--border)", color: "var(--text-secondary)", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}
        >
      Overview
        </button>
        {/* FIX 3: Back to Roadmap button */}
        <button
          onClick={() => router.push(`/project/${projectId}/overview?tab=roadmap`)}
          style={{ background: "none", border: "1px solid var(--border)", color: "var(--text-secondary)", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}
        >
           Roadmap
        </button>
        <div style={{ fontSize: 20, fontWeight: "bold" }}> Practice Quiz</div>
        {topic && (
          <div style={{ fontSize: 12, padding: "4px 12px", background: "rgba(167,139,250,0.12)", border: "1px solid #7c3aed44", borderRadius: 99, color: "var(--purple)" }}>
             {topic}
          </div>
        )}
        <button
          onClick={() => router.push(`/project/${projectId}`)}
          style={{ marginLeft: "auto", background: "none", border: "1px solid var(--border)", color: "var(--text-secondary)", padding: "8px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}
        >
           Back to Tutor
        </button>
        {quiz && !quizDone && (
          <div style={{ color: "var(--text-secondary)", fontSize: 13 }}>Question {currentQ + 1} of {quiz.questions.length}</div>
        )}
      </div>

      <div style={{ padding: "40px 32px", maxWidth: 800, margin: "0 auto" }}>

        {/* SETUP */}
        {!quiz && !generating && (
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 20, padding: 40 }}>
            <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>
              {reviewMode ? 'Spaced Repetition Review' : topic ? `Quiz: ${topic}` : 'Start a Practice Session'}
            </h2>
            {topic && (
              <div style={{ marginBottom: 16, fontSize: 13, color: 'var(--purple)', background: 'rgba(167,139,250,0.12)', padding: '8px 14px', borderRadius: 8, display: 'inline-block', border: '1px solid #7c3aed33' }}>
                 Topic from roadmap: <strong>{topic}</strong>
              </div>
            )}
            <p style={{ color: "var(--text-secondary)", margin: "0 0 32px", lineHeight: 1.7 }}>
              Questions are generated from your uploaded study materials. Wrong answers help us figure out what to review - no pressure!
            </p>
            {!topic && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>
                  Topic (optional - leave blank for a general quiz)
                </label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. PRINCE2 Principles, Risk Management..."
                  style={{ width: "100%", padding: "14px", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--text-primary)", fontSize: 14, boxSizing: "border-box" }}
                />
              </div>
            )}
            <div style={{ marginBottom: 32 }}>
              <label style={{ fontSize: 13, color: "var(--text-secondary)", display: "block", marginBottom: 8 }}>Difficulty</label>
              <div style={{ display: "flex", gap: 10 }}>
                {["easy", "mixed", "hard"].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    style={{ padding: "10px 20px", borderRadius: 10, border: `1px solid ${difficulty === d ? "var(--purple)" : "var(--border)"}`, background: difficulty === d ? "rgba(167,139,250,0.12)" : "var(--bg-elevated)", color: difficulty === d ? "var(--purple)" : "var(--text-secondary)", cursor: "pointer", fontSize: 13, textTransform: "capitalize" }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={generateQuiz}
              style={{ width: "100%", padding: "16px", background: "var(--purple)", border: "none", borderRadius: 12, color: "var(--on-accent)", fontWeight: "bold", fontSize: 16, cursor: "pointer" }}
            >
               Generate Quiz
            </button>
          </div>
        )}

        {/* GENERATING */}
        {generating && (
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 20, padding: 60, textAlign: "center" }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}></div>
            <div style={{ color: "var(--text-secondary)", fontSize: 15, marginBottom: 8 }}>
              {topic ? `Generating quiz on "${topic}"...` : 'Generating your quiz...'}
            </div>
            <div style={{ color: "var(--text-muted)", fontSize: 13 }}>Reading your study materials and crafting questions</div>
          </div>
        )}

        {/* PROGRESS BAR */}
        {quiz && !quizDone && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ height: 6, background: "var(--bg-elevated)", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${progressPercent}%`, background: "linear-gradient(to right, #7c3aed, #2563eb)", borderRadius: 3, transition: "width 0.3s ease" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: "var(--text-muted)" }}>
              <span>{score} correct so far</span>
              <span>{progressPercent}% through</span>
            </div>
          </div>
        )}

        {/* QUESTION */}
        {quiz && question && !quizDone && (
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 20, padding: 32 }}>
            <div style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99, background: "rgba(167,139,250,0.12)", color: "var(--purple)", display: "inline-block", marginBottom: 16 }}>
              {question.concept}
            </div>
            <h2 style={{ fontSize: 20, lineHeight: 1.5, margin: "0 0 24px" }}>{question.question}</h2>

            {question.type !== "short_answer" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {question.options.map((option, i) => {
                  let borderColor = "var(--border)"
                  let bgColor = "var(--bg-elevated)"
                  let textColor = "white"
                  let optionPrefix = ''
                  if (showResult) {
                    if (option === question.correct_answer) { borderColor = "var(--green)"; bgColor = "rgba(74,222,128,0.1)"; textColor = "var(--green)"; optionPrefix = '[CORRECT] ' }
                    else if (option === selectedAnswer) { borderColor = "var(--red)"; bgColor = "rgba(248,113,113,0.1)"; textColor = "var(--red)"; optionPrefix = '[WRONG] ' }
                  } else if (selectedAnswer === option) { borderColor = "var(--purple)"; bgColor = "rgba(167,139,250,0.12)" }
                  return (
                    <button key={i} onClick={() => !showResult && setSelectedAnswer(option)}
                      style={{ padding: "14px 18px", background: bgColor, border: `1px solid ${borderColor}`, borderRadius: 12, color: textColor, textAlign: "left", cursor: showResult ? "default" : "pointer", fontSize: 14, lineHeight: 1.5 }}>
                      {option}
                    </button>
                  )
                })}
              </div>
            )}

            {question.type === "short_answer" && (
              <textarea
                value={shortAnswer}
                onChange={(e) => setShortAnswer(e.target.value)}
                disabled={showResult}
                placeholder="Type your answer here..."
                rows={3}
                style={{ width: "100%", padding: "14px", background: "var(--bg-elevated)", border: `1px solid ${showResult ? (answers[answers.length-1]?.correct ? "var(--green)" : "var(--red)") : "var(--border)"}`, borderRadius: 12, color: "var(--text-primary)", fontSize: 14, resize: "none", boxSizing: "border-box" }}
              />
            )}

            {showResult && (
              <div style={{ marginTop: 20, padding: "16px 20px", background: answers[answers.length-1]?.correct ? "rgba(74,222,128,0.1)" : "rgba(248,113,113,0.1)", border: `1px solid ${answers[answers.length-1]?.correct ? "rgba(74,222,128,0.18)" : "rgba(248,113,113,0.18)"}`, borderRadius: 12 }}>
                <div style={{ fontSize: 14, fontWeight: "bold", color: answers[answers.length-1]?.correct ? "var(--green)" : "var(--red)", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: "monospace", fontSize: 16 }}>{answers[answers.length-1]?.correct ? "[+]" : "[x]"}</span>
                  {answers[answers.length-1]?.correct ? "Correct" : "Not quite - but that's how we learn"}
                </div>
                {!answers[answers.length-1]?.correct && (
                  <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>
                    Correct answer: <span style={{ color: "var(--green)" }}>{question.correct_answer}</span>
                  </div>
                )}
                <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{question.explanation}</div>
                {!answers[answers.length-1]?.correct && (
                  <button
                    onClick={() => {
                      const concept = question.concept || topic || "this concept";
                      router.push(`/project/${projectId}?remediate=${encodeURIComponent(concept)}`);
                    }}
                    style={{ marginTop: 12, background: "transparent", border: "1px solid var(--red)", color: "var(--red)", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
                  >
                    Review this in the tutor
                  </button>
                )}
              </div>
            )}

            <div style={{ marginTop: 24 }}>
              {!showResult && (selectedAnswer || shortAnswer.trim()) && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8, textAlign: "center" }}>How confident are you?</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {([3, 2, 1] as const).map(lvl => {
                      const labels = { 3: "Sure", 2: "Think so", 1: "Guessing" }
                      const colors = { 3: "var(--green)", 2: "var(--accent)", 1: "var(--amber)" }
                      return (
                        <button key={lvl} onClick={() => setConfidence(lvl === confidence ? null : lvl)}
                          style={{ flex: 1, padding: "8px 4px", borderRadius: 8, border: `1px solid ${confidence === lvl ? colors[lvl] : "var(--border)"}`, background: confidence === lvl ? `color-mix(in srgb, ${colors[lvl]} 15%, transparent)` : "transparent", color: confidence === lvl ? colors[lvl] : "var(--text-muted)", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                          {labels[lvl]}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              {!showResult ? (
                <button
                  onClick={submitAnswer}
                  disabled={!selectedAnswer && !shortAnswer.trim()}
                  style={{ width: "100%", padding: "14px", background: !selectedAnswer && !shortAnswer.trim() ? "var(--text-muted)" : "var(--accent)", border: "none", borderRadius: 12, color: "var(--on-accent)", fontWeight: "bold", cursor: !selectedAnswer && !shortAnswer.trim() ? "not-allowed" : "pointer", fontSize: 15 }}
                >
                  Submit Answer
                </button>
              ) : (
                <button onClick={nextQuestion}
                  style={{ width: "100%", padding: "14px", background: "var(--purple)", border: "none", borderRadius: 12, color: "var(--on-accent)", fontWeight: "bold", cursor: "pointer", fontSize: 15 }}>
                  {currentQ + 1 >= (quiz?.questions.length || 0) ? "See results" : "Next question"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* RESULTS */}
        {quizDone && quiz && (
          <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 20, padding: 40, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>
              {score >= quiz.questions.length * 0.8 ? "" : score >= quiz.questions.length * 0.6 ? "" : score >= quiz.questions.length * 0.4 ? "" : ""}
            </div>
            <h2 style={{ fontSize: 28, margin: "0 0 8px" }}>{score} / {quiz.questions.length} correct</h2>
            {topic && <div style={{ fontSize: 13, color: "var(--purple)", marginBottom: 12 }}>Topic: {topic}</div>}
            <div style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 32, lineHeight: 1.7 }}>
              {score >= quiz.questions.length * 0.8 ? "Excellent work! You're really getting this."
                : score >= quiz.questions.length * 0.6 ? "Good progress! Keep going."
                : score >= quiz.questions.length * 0.4 ? "You're learning! Review the weak areas and try again."
                : "This is a tough topic - let's review it together in the tutor."}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 32, textAlign: "left" }}>
              {answers.map((a, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", background: "var(--bg-elevated)", borderRadius: 10, border: `1px solid ${a.correct ? "rgba(74,222,128,0.18)" : "rgba(248,113,113,0.18)"}` }}>
                  <div style={{ fontSize: 16 }}>{a.correct ? "OK" : "Review"}</div>
                  <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>Q{i + 1}</div>
                  <div style={{ fontSize: 12, padding: "2px 8px", borderRadius: 99, background: `${getMasteryColor(a.correct ? 70 : 10)}22`, color: getMasteryColor(a.correct ? 70 : 10) }}>
                    {a.concept}
                  </div>
                  <div style={{ marginLeft: "auto", fontSize: 12, color: a.correct ? "var(--green)" : "var(--red)" }}>
                    {a.correct ? "Correct" : "Needs review"}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
              <button
                onClick={startMixedReview}
                style={{ padding: "12px 20px", background: "var(--purple)", border: "none", borderRadius: 12, color: "var(--on-accent)", fontWeight: 600, fontSize: 14, cursor: "pointer" }}
              >
                Mixed review
              </button>
              <button
                onClick={() => { setQuiz(null); setQuizDone(false); setAnswers([]); setScore(0) }}
                style={{ flex: 1, padding: "14px", background: "var(--bg-elevated)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--text-primary)", cursor: "pointer", fontSize: 14 }}
              >
                Try Again
              </button>
              {/* FIX 3: Back to Roadmap in results */}
              {topic && (
                <button
                  onClick={() => router.push(`/project/${projectId}/overview?tab=roadmap`)}
                  style={{ flex: 1, padding: "14px", background: "rgba(74,222,128,0.1)", border: "1px solid #22c55e44", borderRadius: 12, color: "var(--green)", cursor: "pointer", fontSize: 14 }}
                >
                   Back to Roadmap
                </button>
              )}
              <button
                onClick={() => router.push(`/project/${projectId}${topic ? `?message=${encodeURIComponent(`Teach me more about ${topic}`)}` : ''}`)}
                style={{ flex: 1, padding: "14px", background: "var(--accent)", border: "none", borderRadius: 12, color: "var(--on-accent)", cursor: "pointer", fontWeight: "bold", fontSize: 14 }}
              >
                Study with Tutor
              </button>
              <button
                onClick={() => router.push(`/project/${projectId}/overview`)}
                style={{ flex: 1, padding: "14px", background: "var(--purple)", border: "none", borderRadius: 12, color: "var(--on-accent)", cursor: "pointer", fontWeight: "bold", fontSize: 14 }}
              >
                View Progress
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
