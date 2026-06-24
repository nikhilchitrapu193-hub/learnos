// app/project/[id]/flashcards/page.tsx
// Anki-style active recall flashcard review with SM-2 scheduling.
"use client"
import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { cardRatingLabel, cardRatingColor, previewInterval, CardRating } from "@/lib/spaced-repetition"

type Card = {
  id: string; topic: string; front: string; back: string
  ease_factor: number; interval_days: number; repetitions: number; next_review: string
}

export default function FlashcardsPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const projectId = params.id as string
  const topic = searchParams.get("topic") || ""

  const [cards, setCards] = useState<Card[]>([])
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [done, setDone] = useState(false)
  const [sessionStats, setSessionStats] = useState({ again: 0, hard: 0, good: 0, easy: 0 })
  const [genMessage, setGenMessage] = useState("")

  const fetchCards = useCallback(async () => {
    setLoading(true)
    const url = `/api/flashcards?projectId=${projectId}${topic ? `&topic=${encodeURIComponent(topic)}` : ""}`
    const res = await fetch(url)
    if (res.ok) {
      const d = await res.json()
      setCards(d.cards || [])
    }
    setLoading(false)
  }, [projectId, topic])

  async function generateCards() {
    if (!topic) return
    setGenerating(true)
    setGenMessage("Generating flashcards...")
    const res = await fetch("/api/flashcards", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId, topic }),
    })
    const d = await res.json()
    setGenMessage(d.message || "Done")
    setGenerating(false)
    await fetchCards()
  }

  useEffect(() => { fetchCards() }, [fetchCards])

  async function rate(rating: CardRating) {
    const card = cards[idx]
    setSessionStats(s => {
      const key = rating === 0 ? "again" : rating === 1 ? "hard" : rating === 3 ? "good" : "easy"
      return { ...s, [key]: s[key as keyof typeof s] + 1 }
    })
    await fetch("/api/flashcards", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId: card.id, rating }),
    })
    if (idx + 1 >= cards.length) {
      setDone(true)
    } else {
      setIdx(i => i + 1)
      setFlipped(false)
    }
  }

  const card = cards[idx]
  const progress = cards.length ? Math.round((idx / cards.length) * 100) : 0

  const V: Record<string, React.CSSProperties> = {
    page: { minHeight: "100vh", background: "var(--bg)", color: "var(--text-primary)", display: "flex", flexDirection: "column" },
    topbar: { display: "flex", alignItems: "center", gap: 12, padding: "16px 24px", borderBottom: "1px solid var(--border)" },
    back: { background: "transparent", border: "1px solid var(--border)", color: "var(--text-secondary)", borderRadius: 8, padding: "6px 14px", fontSize: 13, cursor: "pointer" },
    wrap: { maxWidth: 640, margin: "0 auto", padding: "32px 20px", width: "100%", flex: 1 },
    progressBar: { height: 4, background: "var(--bg-elevated)", borderRadius: 2, marginBottom: 32 },
    progressFill: { height: "100%", background: "var(--accent)", borderRadius: 2, width: `${progress}%`, transition: "width 0.3s" },
    cardWrap: { perspective: 1000, cursor: "pointer", marginBottom: 32 },
    cardInner: {
      background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 20,
      minHeight: 280, padding: 40, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", textAlign: "center",
      transition: "box-shadow 0.2s",
      boxShadow: flipped ? "0 0 0 2px var(--accent)" : "none",
    },
    label: { fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 16 },
    frontText: { fontSize: 22, fontWeight: 600, lineHeight: 1.4, color: "var(--text-primary)" },
    backText: { fontSize: 16, lineHeight: 1.7, color: "var(--text-secondary)" },
    hint: { fontSize: 13, color: "var(--text-muted)", marginTop: 16 },
    ratingRow: { display: "flex", gap: 10, justifyContent: "center" },
  }

  if (loading) return (
    <div style={V.page}>
      <div style={V.topbar}><button style={V.back} onClick={() => router.back()}>Back</button></div>
      <div style={{ textAlign: "center", padding: 80, color: "var(--text-muted)" }}>Loading cards...</div>
    </div>
  )

  if (done) return (
    <div style={V.page}>
      <div style={V.topbar}><button style={V.back} onClick={() => router.back()}>Back</button></div>
      <div style={{ ...V.wrap, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>Done</div>
        <h2 style={{ fontSize: 24, marginBottom: 8 }}>Session complete</h2>
        <div style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 32 }}>
          {cards.length} cards reviewed
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 32 }}>
          {(["again", "hard", "good", "easy"] as const).map(k => (
            <div key={k} style={{ background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{sessionStats[k]}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" }}>{k}</div>
            </div>
          ))}
        </div>
        <button onClick={() => { setIdx(0); setFlipped(false); setDone(false); fetchCards() }}
          style={{ background: "var(--accent)", border: "none", borderRadius: 10, padding: "12px 28px", fontSize: 15, fontWeight: 600, color: "white", cursor: "pointer" }}>
          Review again
        </button>
      </div>
    </div>
  )

  if (!cards.length) return (
    <div style={V.page}>
      <div style={V.topbar}>
        <button style={V.back} onClick={() => router.back()}>Back</button>
        <span style={{ fontWeight: 600 }}>Flashcards{topic ? ` - ${topic}` : ""}</span>
      </div>
      <div style={{ ...V.wrap, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>No cards yet</div>
        <div style={{ color: "var(--text-secondary)", marginBottom: 24 }}>
          {topic ? `Generate flashcards for "${topic}" from your study materials.` : "Select a topic to generate flashcards."}
        </div>
        {topic && (
          <button onClick={generateCards} disabled={generating}
            style={{ background: "var(--accent)", border: "none", borderRadius: 10, padding: "12px 28px", fontSize: 15, fontWeight: 600, color: "white", cursor: generating ? "default" : "pointer" }}>
            {generating ? genMessage : "Generate flashcards"}
          </button>
        )}
      </div>
    </div>
  )

  return (
    <div style={V.page}>
      <div style={V.topbar}>
        <button style={V.back} onClick={() => router.back()}>Back</button>
        <span style={{ fontWeight: 600 }}>Flashcards{topic ? ` - ${topic}` : ""}</span>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--text-muted)" }}>{idx + 1} / {cards.length}</span>
      </div>

      <div style={V.wrap}>
        <div style={V.progressBar}><div style={V.progressFill} /></div>

        <div style={V.cardWrap} onClick={() => setFlipped(f => !f)}>
          <div style={V.cardInner}>
            {!flipped ? (
              <>
                <div style={V.label}>Question</div>
                <div style={V.frontText}>{card.front}</div>
                <div style={V.hint}>Tap to reveal answer</div>
              </>
            ) : (
              <>
                <div style={V.label}>Answer</div>
                <div style={V.backText}>{card.back}</div>
              </>
            )}
          </div>
        </div>

        {flipped && (
          <div style={V.ratingRow}>
            {([0, 1, 3, 4] as CardRating[]).map(r => (
              <button key={r} onClick={() => rate(r)}
                style={{
                  flex: 1, padding: "14px 8px", border: `1px solid ${cardRatingColor(r)}`,
                  borderRadius: 12, background: "transparent", color: cardRatingColor(r),
                  fontWeight: 600, fontSize: 14, cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4
                }}>
                <span>{cardRatingLabel(r)}</span>
                <span style={{ fontSize: 11, opacity: 0.7 }}>
                  {previewInterval(r, { easeFactor: card.ease_factor, intervalDays: card.interval_days, repetitions: card.repetitions })}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
