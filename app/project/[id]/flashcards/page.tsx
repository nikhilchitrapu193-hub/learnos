// app/project/[id]/flashcards/page.tsx
// Anki-style SM-2 flashcard review.
// If no topic in URL: shows a topic selector loaded from the course brain,
// ordered adaptively (due/weak first). Selecting a topic generates cards
// from study chunks and launches the flip-card review session.
"use client"
import { useEffect, useState, useCallback } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { cardRatingLabel, cardRatingColor, previewInterval, CardRating } from "@/lib/spaced-repetition"

type Card = {
  id: string; topic: string; front: string; back: string
  ease_factor: number; interval_days: number; repetitions: number; next_review: string
}

type TopicMeta = {
  id: number; title: string; difficulty: string
  confidence?: number; dueForReview?: boolean; hasCards?: boolean
}

export default function FlashcardsPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const projectId = params.id as string
  const urlTopic = searchParams.get("topic") || ""

  // Topic selector state
  const [topics, setTopics] = useState<TopicMeta[]>([])
  const [topicsLoading, setTopicsLoading] = useState(false)
  const [activeTopic, setActiveTopic] = useState(urlTopic)

  // Card session state
  const [cards, setCards] = useState<Card[]>([])
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [cardsLoading, setCardsLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [genMessage, setGenMessage] = useState("")
  const [done, setDone] = useState(false)
  const [sessionStats, setSessionStats] = useState({ again: 0, hard: 0, good: 0, easy: 0 })

  // Load topic list from brain + performance data for adaptive ordering
  const loadTopics = useCallback(async () => {
    setTopicsLoading(true)
    try {
      const [topicsRes, perfRes] = await Promise.all([
        fetch(`/api/topics?projectId=${projectId}`),
        fetch(`/api/overview?projectId=${projectId}`),
      ])
      const topicsData = topicsRes.ok ? await topicsRes.json() : null
      const perfData = perfRes.ok ? await perfRes.json() : null

      if (!topicsData?.topics) { setTopicsLoading(false); return }

      // Build a performance map: topic_name -> { confidence, dueForReview }
      const perfMap = new Map<string, { confidence: number; due: boolean }>()
      if (perfData?.concepts?.all) {
        for (const c of perfData.concepts.all) {
          const due = c.next_review ? new Date(c.next_review) <= new Date() : false
          perfMap.set(c.topic_name, { confidence: c.confidence_score ?? 0, due })
        }
      }

      // Check which topics already have flashcards
      const cardsRes = await fetch(`/api/flashcards?projectId=${projectId}`)
      const cardsData = cardsRes.ok ? await cardsRes.json() : { cards: [] }
      const topicsWithCards = new Set<string>((cardsData.cards || []).map((c: Card) => c.topic))

      const enriched: TopicMeta[] = topicsData.topics.map((t: any) => {
        const perf = perfMap.get(t.title)
        return {
          id: t.id,
          title: t.title,
          difficulty: t.difficulty,
          confidence: perf?.confidence,
          dueForReview: perf?.due,
          hasCards: topicsWithCards.has(t.title),
        }
      })

      // Adaptive ordering: due first, then weak (low confidence), then unstarted, then strong
      enriched.sort((a, b) => {
        const aScore = (a.dueForReview ? 0 : 1) * 100 + (a.confidence ?? 50)
        const bScore = (b.dueForReview ? 0 : 1) * 100 + (b.confidence ?? 50)
        return aScore - bScore
      })

      setTopics(enriched)
    } catch {}
    setTopicsLoading(false)
  }, [projectId])

  useEffect(() => { loadTopics() }, [loadTopics])

  const loadCards = useCallback(async (topic: string) => {
    setCardsLoading(true)
    const res = await fetch(`/api/flashcards?projectId=${projectId}&topic=${encodeURIComponent(topic)}`)
    if (res.ok) {
      const d = await res.json()
      setCards(d.cards || [])
    }
    setCardsLoading(false)
  }, [projectId])

  useEffect(() => {
    if (activeTopic) loadCards(activeTopic)
  }, [activeTopic, loadCards])

  async function generateCards(topic: string) {
    setGenerating(true)
    setGenMessage("Generating flashcards from your study materials...")
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, topic }),
      })
      const d = await res.json()
      setGenMessage(d.message || "Done")
      await loadCards(topic)
      await loadTopics()
    } catch { setGenMessage("Generation failed. Please try again.") }
    setGenerating(false)
  }

  async function rate(rating: CardRating) {
    const card = cards[idx]
    const key = rating === 0 ? "again" : rating === 1 ? "hard" : rating === 3 ? "good" : "easy"
    setSessionStats(s => ({ ...s, [key]: s[key as keyof typeof s] + 1 }))
    await fetch("/api/flashcards", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId: card.id, rating }),
    })
    if (idx + 1 >= cards.length) { setDone(true) }
    else { setIdx(i => i + 1); setFlipped(false) }
  }

  function selectTopic(title: string) {
    setActiveTopic(title)
    setCards([]); setIdx(0); setFlipped(false); setDone(false)
    setSessionStats({ again: 0, hard: 0, good: 0, easy: 0 })
  }

  const card = cards[idx]
  const progress = cards.length ? Math.round((idx / cards.length) * 100) : 0

  const S: Record<string, React.CSSProperties> = {
    page: { minHeight: "100vh", background: "var(--bg)", color: "var(--text-primary)", display: "flex", flexDirection: "column" },
    topbar: { display: "flex", alignItems: "center", gap: 12, padding: "16px 24px", borderBottom: "1px solid var(--border)", flexWrap: "wrap" as const },
    back: { background: "transparent", border: "1px solid var(--border)", color: "var(--text-secondary)", borderRadius: 8, padding: "6px 14px", fontSize: 13, cursor: "pointer" },
    wrap: { maxWidth: 680, margin: "0 auto", padding: "28px 20px", width: "100%", flex: 1 },
  }

  // - Session done -
  if (done && activeTopic) return (
    <div style={S.page}>
      <div style={S.topbar}>
        <button style={S.back} onClick={() => { setDone(false); setActiveTopic("") }}>Topics</button>
        <span style={{ fontWeight: 600 }}>{activeTopic}</span>
      </div>
      <div style={{ ...S.wrap, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>Session complete</div>
        <div style={{ fontSize: 15, color: "var(--text-secondary)", marginBottom: 28 }}>{cards.length} cards reviewed</div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" as const, marginBottom: 32 }}>
          {(["again", "hard", "good", "easy"] as const).map(k => {
            const colors = { again: "var(--red)", hard: "var(--amber)", good: "var(--accent)", easy: "var(--green)" }
            return (
              <div key={k} style={{ background: "var(--bg-surface)", border: `1px solid ${colors[k]}33`, borderRadius: 12, padding: "16px 24px", textAlign: "center", minWidth: 72 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: colors[k] }}>{sessionStats[k]}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" as const, marginTop: 4 }}>{k}</div>
              </div>
            )
          })}
        </div>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" as const }}>
          <button onClick={() => { setIdx(0); setFlipped(false); setDone(false); setSessionStats({ again: 0, hard: 0, good: 0, easy: 0 }) }}
            style={{ background: "var(--accent)", border: "none", borderRadius: 10, padding: "12px 24px", fontSize: 14, fontWeight: 600, color: "var(--on-accent)", cursor: "pointer" }}>
            Review again
          </button>
          <button onClick={() => { setDone(false); setActiveTopic("") }}
            style={{ background: "transparent", border: "1px solid var(--border)", borderRadius: 10, padding: "12px 24px", fontSize: 14, fontWeight: 600, color: "var(--text-secondary)", cursor: "pointer" }}>
            Choose another topic
          </button>
        </div>
      </div>
    </div>
  )

  // - Card review session -
  if (activeTopic && cards.length > 0 && !cardsLoading) return (
    <div style={S.page}>
      <div style={S.topbar}>
        <button style={S.back} onClick={() => { setActiveTopic(""); setCards([]) }}>Topics</button>
        <span style={{ fontWeight: 600 }}>{activeTopic}</span>
        <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--text-muted)" }}>{idx + 1} / {cards.length}</span>
      </div>
      <div style={S.wrap}>
        <div style={{ height: 4, background: "var(--bg-elevated)", borderRadius: 2, marginBottom: 28 }}>
          <div style={{ height: "100%", background: "var(--accent)", borderRadius: 2, width: `${progress}%`, transition: "width 0.3s" }} />
        </div>

        <div onClick={() => setFlipped(f => !f)} style={{ cursor: "pointer" }}>
          <div style={{
            background: "var(--bg-surface)", border: `1px solid ${flipped ? "var(--accent)" : "var(--border)"}`,
            borderRadius: 20, minHeight: 260, padding: "40px 36px",
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", textAlign: "center", transition: "border-color 0.2s",
          }}>
            {!flipped ? (
              <>
                <div style={{ fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 20 }}>Question</div>
                <div style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.4 }}>{card.front}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 20 }}>Tap to reveal answer</div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 20 }}>Answer</div>
                <div style={{ fontSize: 16, lineHeight: 1.7, color: "var(--text-secondary)" }}>{card.back}</div>
              </>
            )}
          </div>
        </div>

        {flipped && (
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {([0, 1, 3, 4] as CardRating[]).map(r => (
              <button key={r} onClick={() => rate(r)}
                style={{
                  flex: 1, padding: "14px 6px", border: `1px solid ${cardRatingColor(r)}`,
                  borderRadius: 12, background: "transparent", color: cardRatingColor(r),
                  fontWeight: 600, fontSize: 14, cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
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

  // - Generate cards for a selected topic -
  if (activeTopic && !cardsLoading) return (
    <div style={S.page}>
      <div style={S.topbar}>
        <button style={S.back} onClick={() => setActiveTopic("")}>Topics</button>
        <span style={{ fontWeight: 600 }}>{activeTopic}</span>
      </div>
      <div style={{ ...S.wrap, textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>No cards yet</div>
        <div style={{ color: "var(--text-secondary)", marginBottom: 28, fontSize: 15, lineHeight: 1.6 }}>
          Generate flashcards for <strong>{activeTopic}</strong> from your uploaded study materials.
          Cards are scheduled with spaced repetition (SM-2) so you review them at exactly the right time.
        </div>
        {genMessage && <div style={{ fontSize: 13, color: "var(--accent)", marginBottom: 16 }}>{genMessage}</div>}
        <button onClick={() => generateCards(activeTopic)} disabled={generating}
          style={{ background: generating ? "var(--bg-elevated)" : "var(--accent)", border: "none", borderRadius: 12, padding: "14px 32px", fontSize: 15, fontWeight: 600, color: generating ? "var(--text-muted)" : "white", cursor: generating ? "default" : "pointer" }}>
          {generating ? "Generating..." : "Generate flashcards"}
        </button>
      </div>
    </div>
  )

  // - Topic selector (main entry point) -
  return (
    <div style={S.page}>
      <div style={S.topbar}>
        <button style={S.back} onClick={() => router.back()}>Back</button>
        <span style={{ fontWeight: 600 }}>Flashcards</span>
        <span style={{ fontSize: 13, color: "var(--text-muted)", marginLeft: 8 }}>Select a topic to study</span>
      </div>
      <div style={S.wrap}>
        {topicsLoading ? (
          <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>Loading topics...</div>
        ) : topics.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>No topics found</div>
            <div style={{ color: "var(--text-secondary)" }}>Upload study materials first to generate flashcards.</div>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 4 }}>Adaptive order: due and weak topics shown first</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {topics.map(t => {
                const hasMastery = t.confidence !== undefined
                const masteryColor = !hasMastery ? "var(--text-muted)" : (t.confidence ?? 0) >= 80 ? "var(--green)" : (t.confidence ?? 0) >= 40 ? "var(--amber)" : "var(--red)"
                return (
                  <button key={t.id} onClick={() => selectTopic(t.title)}
                    style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", background: "var(--bg-surface)", border: `1px solid ${t.dueForReview ? "var(--accent)33" : "var(--border)"}`, borderRadius: 14, textAlign: "left" as const, cursor: "pointer", width: "100%" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)" }}>{t.title}</span>
                        {t.dueForReview && (
                          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 6, background: "rgba(99,102,241,0.15)", color: "var(--accent)", fontWeight: 600 }}>Due</span>
                        )}
                        {t.hasCards && (
                          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 6, background: "var(--bg-elevated)", color: "var(--text-muted)" }}>Cards ready</span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "capitalize" as const }}>{t.difficulty}</div>
                    </div>
                    {hasMastery && (
                      <div style={{ textAlign: "center" as const, minWidth: 48 }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: masteryColor }}>{t.confidence}%</div>
                        <div style={{ fontSize: 10, color: "var(--text-muted)" }}>mastery</div>
                      </div>
                    )}
                    <div style={{ fontSize: 18, color: "var(--text-muted)" }}>-</div>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
