// app/project/[id]/quiz/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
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
  const projectId = params.id as string

  const [quiz, setQuiz] = useState<QuizData | null>(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [shortAnswer, setShortAnswer] = useState("")
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<{ correct: boolean; concept: string }[]>([])
  const [generating, setGenerating] = useState(false)
  const [difficulty, setDifficulty] = useState("mixed")
  const [quizDone, setQuizDone] = useState(false)
  const [startTime, setStartTime] = useState<number>(0)

  const [topic, setTopic] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('topic') || ''
    }
    return ''
  })

  useEffect(() => {
    if (topic && !quiz && !generating) {
      generateQuiz()
    }
  }, [])

  async function generateQuiz() {
    setGenerating(true)
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, topic, difficulty, questionCount: 5 }),
      })
      const data = await res.json()
      if (data.error) {
        alert(data.error)
        return
      }
      setQuiz(data)
      setCurrentQ(0)
      setScore(0)
      setAnswers([])
      setQuizDone(false)
      setSelectedAnswer(null)
      setShortAnswer("")
      setShowResult(false)
      setStartTime(Date.now())
    } catch (err) {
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
        question: question.question,
        userAnswer: answer,
        correctAnswer: question.correct_answer,
        wasCorrect: isCorrect,
        timeTaken,
      }),
    })

    if (question.concept) {
      await fetch("/api/concepts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          conceptName: question.concept,
          rating: isCorrect ? "good" : "again",
        }),
      })
    }

    if (isCorrect) setScore((s) => s + 1)
    setAnswers((prev) => [...prev, { correct: isCorrect, concept: question.concept }])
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
    <div style={{
      minHeight: "100vh",
      background: "#020617",
      color: "white",
      fontFamily: "Arial, sans-serif",
    }}>
      {/* NAV */}
      <div style={{
        background: "#0f172a",
        borderBottom: "1px solid #1e293b",
        padding: "16px 32px",
        display: "flex",
        alignItems: "center",
        gap: 16,
      }}>
        <button
          onClick={() => router.push(`/project/${projectId}/overview`)}
          style={{
            background: "none",
            border: "1px solid #334155",
            color: "#94a3b8",
            padding: "8px 16px",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          ← Overview
        </button>
        <div style={{ fontSize: 20, fontWeight: "bold" }}>🧠 Practice Quiz</div>
        {topic && (
          <div style={{
            fontSize: 12,
            padding: "4px 12px",
            background: "#7c3aed22",
            border: "1px solid #7c3aed44",
            borderRadius: 99,
            color: "#a78bfa",
          }}>
            📌 {topic}
          </div>
        )}
        <button
          onClick={() => router.push(`/project/${projectId}`)}
          style={{
            marginLeft: "auto",
            background: "none",
            border: "1px solid #334155",
            color: "#94a3b8",
            padding: "8px 16px",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          💬 Back to Tutor
        </button>
        {quiz && !quizDone && (
          <div style={{ color: "#94a3b8", fontSize: 13 }}>
            Question {currentQ + 1} of {quiz.questions.length}
          </div>
        )}
      </div>

      <div style={{ padding: "40px 32px", maxWidth: 800, margin: "0 auto" }}>

        {/* QUIZ SETUP */}
        {!quiz && !generating && (
          <div style={{
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: 20,
            padding: 40,
          }}>
            <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>
              {topic ? `Quiz: ${topic}` : 'Start a Practice Session'}
            </h2>

            {topic && (
              <div style={{
                marginBottom: 16,
                fontSize: 13,
                color: '#a78bfa',
                background: '#7c3aed22',
                padding: '8px 14px',
                borderRadius: 8,
                display: 'inline-block',
                border: '1px solid #7c3aed33',
              }}>
                📌 Topic locked from roadmap: <strong>{topic}</strong>
              </div>
            )}

            <p style={{ color: "#94a3b8", margin: "0 0 32px", lineHeight: 1.7 }}>
              Questions are generated from your uploaded study materials.
              Wrong answers help us figure out what to review — no pressure!
            </p>

            {!topic && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 8 }}>
                  Topic (optional — leave blank for a general quiz)
                </label>
                <input
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. PRINCE2 Principles, Risk Management..."
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: 10,
                    color: "white",
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: 32 }}>
              <label style={{ fontSize: 13, color: "#94a3b8", display: "block", marginBottom: 8 }}>
                Difficulty
              </label>
              <div style={{ display: "flex", gap: 10 }}>
                {["easy", "mixed", "hard"].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    style={{
                      padding: "10px 20px",
                      borderRadius: 10,
                      border: `1px solid ${difficulty === d ? "#7c3aed" : "#334155"}`,
                      background: difficulty === d ? "#7c3aed22" : "#1e293b",
                      color: difficulty === d ? "#a78bfa" : "#94a3b8",
                      cursor: "pointer",
                      fontSize: 13,
                      textTransform: "capitalize",
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={generateQuiz}
              disabled={generating}
              style={{
                width: "100%",
                padding: "16px",
                background: "#7c3aed",
                border: "none",
                borderRadius: 12,
                color: "white",
                fontWeight: "bold",
                fontSize: 16,
                cursor: "pointer",
              }}
            >
              🚀 Generate Quiz
            </button>
          </div>
        )}

        {/* GENERATING STATE */}
        {generating && (
          <div style={{
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: 20,
            padding: 60,
            textAlign: "center",
          }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🧠</div>
            <div style={{ color: "#94a3b8", fontSize: 15, marginBottom: 8 }}>
              {topic ? `Generating quiz on "${topic}"...` : 'Generating your quiz...'}
            </div>
            <div style={{ color: "#64748b", fontSize: 13 }}>
              Reading your study materials and crafting questions
            </div>
          </div>
        )}

        {/* PROGRESS BAR */}
        {quiz && !quizDone && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${progressPercent}%`,
                background: "linear-gradient(to right, #7c3aed, #2563eb)",
                borderRadius: 3,
                transition: "width 0.3s ease",
              }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: "#64748b" }}>
              <span>{score} correct so far</span>
              <span>{progressPercent}% through</span>
            </div>
          </div>
        )}

        {/* QUESTION */}
        {quiz && question && !quizDone && (
          <div style={{
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: 20,
            padding: 32,
          }}>
            <div style={{
              fontSize: 11,
              padding: "3px 10px",
              borderRadius: 99,
              background: "#7c3aed22",
              color: "#a78bfa",
              display: "inline-block",
              marginBottom: 16,
            }}>
              {question.concept}
            </div>

            <h2 style={{ fontSize: 20, lineHeight: 1.5, margin: "0 0 24px" }}>
              {question.question}
            </h2>

            {/* Multiple choice / True-False */}
            {question.type !== "short_answer" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {question.options.map((option, i) => {
                  let borderColor = "#334155"
                  let bgColor = "#1e293b"
                  let textColor = "white"

                  if (showResult) {
                    if (option === question.correct_answer) {
                      borderColor = "#22c55e"
                      bgColor = "#15803d22"
                      textColor = "#22c55e"
                    } else if (option === selectedAnswer && option !== question.correct_answer) {
                      borderColor = "#ef4444"
                      bgColor = "#7f1d1d22"
                      textColor = "#ef4444"
                    }
                  } else if (selectedAnswer === option) {
                    borderColor = "#7c3aed"
                    bgColor = "#7c3aed22"
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => !showResult && setSelectedAnswer(option)}
                      style={{
                        padding: "14px 18px",
                        background: bgColor,
                        border: `1px solid ${borderColor}`,
                        borderRadius: 12,
                        color: textColor,
                        textAlign: "left",
                        cursor: showResult ? "default" : "pointer",
                        fontSize: 14,
                        lineHeight: 1.5,
                      }}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Short answer */}
            {question.type === "short_answer" && (
              <textarea
                value={shortAnswer}
                onChange={(e) => setShortAnswer(e.target.value)}
                disabled={showResult}
                placeholder="Type your answer here..."
                rows={3}
                style={{
                  width: "100%",
                  padding: "14px",
                  background: "#1e293b",
                  border: `1px solid ${showResult
                    ? answers[answers.length - 1]?.correct ? "#22c55e" : "#ef4444"
                    : "#334155"}`,
                  borderRadius: 12,
                  color: "white",
                  fontSize: 14,
                  resize: "none",
                  boxSizing: "border-box",
                }}
              />
            )}

            {/* Explanation */}
            {showResult && (
              <div style={{
                marginTop: 20,
                padding: "16px 20px",
                background: answers[answers.length - 1]?.correct ? "#15803d22" : "#7f1d1d22",
                border: `1px solid ${answers[answers.length - 1]?.correct ? "#22c55e33" : "#ef444433"}`,
                borderRadius: 12,
              }}>
                <div style={{
                  fontSize: 14,
                  fontWeight: "bold",
                  color: answers[answers.length - 1]?.correct ? "#22c55e" : "#ef4444",
                  marginBottom: 8,
                }}>
                  {answers[answers.length - 1]?.correct
                    ? "✓ Correct! 🎉"
                    : "✗ Not quite — but that's how we learn!"}
                </div>
                {!answers[answers.length - 1]?.correct && (
                  <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>
                    Correct answer: <span style={{ color: "#22c55e" }}>{question.correct_answer}</span>
                  </div>
                )}
                <div style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>
                  {question.explanation}
                </div>
              </div>
            )}

            {/* Buttons */}
            <div style={{ marginTop: 24 }}>
              {!showResult ? (
                <button
                  onClick={submitAnswer}
                  disabled={!selectedAnswer && !shortAnswer.trim()}
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: !selectedAnswer && !shortAnswer.trim() ? "#475569" : "#2563eb",
                    border: "none",
                    borderRadius: 12,
                    color: "white",
                    fontWeight: "bold",
                    cursor: !selectedAnswer && !shortAnswer.trim() ? "not-allowed" : "pointer",
                    fontSize: 15,
                  }}
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={nextQuestion}
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: "#7c3aed",
                    border: "none",
                    borderRadius: 12,
                    color: "white",
                    fontWeight: "bold",
                    cursor: "pointer",
                    fontSize: 15,
                  }}
                >
                  {currentQ + 1 >= (quiz?.questions.length || 0) ? "See Results →" : "Next Question →"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* RESULTS */}
        {quizDone && quiz && (
          <div style={{
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: 20,
            padding: 40,
            textAlign: "center",
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>
              {score >= quiz.questions.length * 0.8 ? "🏆" :
               score >= quiz.questions.length * 0.6 ? "🎯" :
               score >= quiz.questions.length * 0.4 ? "📈" : "💪"}
            </div>
            <h2 style={{ fontSize: 28, margin: "0 0 8px" }}>
              {score} / {quiz.questions.length} correct
            </h2>
            {topic && (
              <div style={{ fontSize: 13, color: "#a78bfa", marginBottom: 12 }}>Topic: {topic}</div>
            )}
            <div style={{ fontSize: 15, color: "#94a3b8", marginBottom: 32, lineHeight: 1.7 }}>
              {score >= quiz.questions.length * 0.8
                ? "Excellent work! You're really getting this."
                : score >= quiz.questions.length * 0.6
                ? "Good progress! Keep going."
                : score >= quiz.questions.length * 0.4
                ? "You're learning! Review the weak areas and try again."
                : "This is a tough topic — let's review it together in the tutor."}
            </div>

            {/* Per-question results */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 32, textAlign: "left" }}>
              {answers.map((a, i) => (
                <div key={i} style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 16px",
                  background: "#1e293b",
                  borderRadius: 10,
                  border: `1px solid ${a.correct ? "#22c55e33" : "#ef444433"}`,
                }}>
                  <div style={{ fontSize: 16 }}>{a.correct ? "✓" : "✗"}</div>
                  <div style={{ fontSize: 13, color: "#94a3b8" }}>Q{i + 1}</div>
                  <div style={{
                    fontSize: 12,
                    padding: "2px 8px",
                    borderRadius: 99,
                    background: `${getMasteryColor(a.correct ? 70 : 10)}22`,
                    color: getMasteryColor(a.correct ? 70 : 10),
                  }}>
                    {a.concept}
                  </div>
                  <div style={{ marginLeft: "auto", fontSize: 12, color: a.correct ? "#22c55e" : "#ef4444" }}>
                    {a.correct ? "Correct" : "Needs review"}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={() => {
                  setQuiz(null)
                  setQuizDone(false)
                  setAnswers([])
                  setScore(0)
                }}
                style={{
                  flex: 1,
                  padding: "14px",
                  background: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: 12,
                  color: "white",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                Try Again
              </button>
              <button
                onClick={() => router.push(`/project/${projectId}${topic ? `?message=${encodeURIComponent(`Teach me more about ${topic}`)}` : ''}`)}
                style={{
                  flex: 1,
                  padding: "14px",
                  background: "#2563eb",
                  border: "none",
                  borderRadius: 12,
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: 14,
                }}
              >
                Study with Tutor →
              </button>
              <button
                onClick={() => router.push(`/project/${projectId}/overview`)}
                style={{
                  flex: 1,
                  padding: "14px",
                  background: "#7c3aed",
                  border: "none",
                  borderRadius: 12,
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: 14,
                }}
              >
                View Progress →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}