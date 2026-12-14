// app/settings/page.tsx
// BYOK Settings page.  Provider list is loaded dynamically from /api/providers
// so adding a provider to lib/providers.ts automatically appears here.
// Keys are AES-256-GCM encrypted at rest; this page only ever sees last-4.
"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AppHeader from "@/app/components/AppHeader"

type ProviderMeta = {
  id: string; label: string; kind: string
  hint: string; prefix: string; free: boolean
  notes: string; hasPlatformKey: boolean
}
type SavedKey = { provider: string; last4: string }

export default function SettingsPage() {
  const router = useRouter()
  const [providers, setProviders] = useState<ProviderMeta[]>([])
  const [savedKeys, setSavedKeys] = useState<SavedKey[]>([])
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)

  async function loadData() {
    try {
      const [provRes, keyRes] = await Promise.all([
        fetch("/api/providers"),
        fetch("/api/user-keys"),
      ])
      if (provRes.ok) { const d = await provRes.json(); setProviders(d.providers || []) }
      if (keyRes.ok) { const d = await keyRes.json(); setSavedKeys(d.keys || []) }
    } catch {}
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  function hasSavedKey(id: string) { return savedKeys.some(k => k.provider === id) }
  function savedLast4(id: string) { return savedKeys.find(k => k.provider === id)?.last4 || "" }

  async function saveKey(id: string) {
    const key = inputs[id]?.trim()
    if (!key) return
    setStatus(s => ({ ...s, [id]: "saving" }))
    try {
      const res = await fetch("/api/user-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: id, key }),
      })
      const data = await res.json()
      if (res.ok) {
        setInputs(s => ({ ...s, [id]: "" }))
        setStatus(s => ({ ...s, [id]: "saved" }))
        await loadData()
        setTimeout(() => setStatus(s => ({ ...s, [id]: "" })), 2000)
      } else {
        setStatus(s => ({ ...s, [id]: "error:" + (data.error || "Failed") }))
      }
    } catch { setStatus(s => ({ ...s, [id]: "error:Network error" })) }
  }

  async function deleteKey(id: string) {
    setStatus(s => ({ ...s, [id]: "deleting" }))
    try {
      const res = await fetch("/api/user-keys", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: id }),
      })
      if (res.ok) {
        setStatus(s => ({ ...s, [id]: "deleted" }))
        await loadData()
        setTimeout(() => setStatus(s => ({ ...s, [id]: "" })), 1500)
      }
    } catch { setStatus(s => ({ ...s, [id]: "error:Network error" })) }
  }

  async function deleteAllKeys() {
    setConfirmDeleteAll(false)
    try {
      await fetch("/api/user-keys", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider: "all" }) })
      await loadData()
    } catch {}
  }

  const V: Record<string, React.CSSProperties> = {
    page: { minHeight: "100vh", background: "var(--bg)", color: "var(--text-primary)", padding: "0 0 60px" },
    topbar: { display: "flex", alignItems: "center", gap: 16, padding: "18px 32px", borderBottom: "1px solid var(--border)" },
    back: { background: "transparent", border: "1px solid var(--border)", color: "var(--text-secondary)", borderRadius: 8, padding: "6px 14px", fontSize: 13, cursor: "pointer" },
    wrap: { maxWidth: 760, margin: "0 auto", padding: "32px 24px" },
    section: { marginBottom: 40 },
    sectionTitle: { fontSize: 13, fontWeight: 600, textTransform: "uppercase" as const, letterSpacing: "0.06em", color: "var(--text-muted)", marginBottom: 4 },
    sectionDesc: { fontSize: 13, color: "var(--text-secondary)", marginBottom: 18, lineHeight: 1.6 },
    card: { background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "18px 20px", marginBottom: 12 },
    cardHead: { display: "flex", alignItems: "center", gap: 10, marginBottom: 6 },
    label: { fontSize: 15, fontWeight: 600, color: "var(--text-primary)" },
    kindBadge: { fontSize: 10, padding: "2px 7px", borderRadius: 6, fontWeight: 500 },
    freeBadge: { fontSize: 10, padding: "2px 7px", borderRadius: 6, background: "rgba(34,197,94,0.12)", color: "#22c55e", fontWeight: 500 },
    notes: { fontSize: 13, color: "var(--text-secondary)", marginBottom: 10, lineHeight: 1.5 },
    statusRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" as const },
    chip: { fontSize: 11, padding: "3px 9px", borderRadius: 99, fontWeight: 500 },
    inputRow: { display: "flex", gap: 8 },
    input: { flex: 1, padding: "9px 12px", fontSize: 13, borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg-elevated)", color: "var(--text-primary)", outline: "none" },
    saveBtn: { padding: "9px 16px", fontSize: 13, fontWeight: 600, borderRadius: 8, border: "none", background: "var(--accent)", color: "var(--on-accent)", cursor: "pointer" },
    delBtn: { padding: "6px 12px", fontSize: 12, borderRadius: 8, border: "1px solid var(--border)", background: "transparent", color: "var(--text-muted)", cursor: "pointer" },
  }

  const chatProviders = providers.filter(p => p.kind === "chat" || p.kind === "both")
  const embedProviders = providers.filter(p => p.kind === "embed" || p.kind === "both")

  function renderProvider(p: ProviderMeta) {
    const saved = hasSavedKey(p.id)
    const s = status[p.id] || ""
    const kindColor = p.kind === "chat" ? { background: "rgba(99,102,241,0.12)", color: "#818cf8" }
      : { background: "rgba(20,184,166,0.12)", color: "#2dd4bf" }

    return (
      <div key={p.id} style={V.card}>
        <div style={V.cardHead}>
          <span style={V.label}>{p.label}</span>
          <span style={{ ...V.kindBadge, ...kindColor }}>{p.kind}</span>
          {p.free && <span style={V.freeBadge}>free tier</span>}
        </div>
        <div style={V.notes}>{p.notes}</div>

        <div style={V.statusRow}>
          {p.hasPlatformKey && (
            <span style={{ ...V.chip, background: "rgba(34,197,94,0.12)", color: "#22c55e" }}>
              Platform key active
            </span>
          )}
          {!p.hasPlatformKey && (
            <span style={{ ...V.chip, background: "var(--bg-elevated)", color: "var(--text-muted)" }}>
              No platform key
            </span>
          )}
          {saved && (
            <span style={{ ...V.chip, background: "rgba(99,102,241,0.12)", color: "#818cf8" }}>
              Your key saved (***{savedLast4(p.id)})
            </span>
          )}
          {s === "saved" && <span style={{ fontSize: 12, color: "#22c55e" }}>Saved</span>}
          {s === "deleted" && <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Deleted</span>}
          {s.startsWith("error:") && <span style={{ fontSize: 12, color: "var(--red)" }}>{s.slice(6)}</span>}
        </div>

        <div style={V.inputRow}>
          <input
            style={V.input}
            type="password"
            placeholder={saved ? `Replace key (***${savedLast4(p.id)})` : `Paste your ${p.label} key${p.prefix ? " (" + p.prefix + ")" : ""}`}
            value={inputs[p.id] || ""}
            onChange={e => setInputs(s => ({ ...s, [p.id]: e.target.value }))}
            onKeyDown={e => { if (e.key === "Enter") saveKey(p.id) }}
          />
          <button style={V.saveBtn} onClick={() => saveKey(p.id)}
            disabled={s === "saving" || !inputs[p.id]?.trim()}>
            {s === "saving" ? "Saving..." : "Save"}
          </button>
          {saved && (
            <button style={V.delBtn} onClick={() => deleteKey(p.id)}
              disabled={s === "deleting"}>
              {s === "deleting" ? "..." : "Remove"}
            </button>
          )}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 7 }}>
          Get key: <a href={"https://" + p.hint} target="_blank" rel="noreferrer"
            style={{ color: "var(--accent)" }}>{p.hint}</a>
        </div>
      </div>
    )
  }

  return (
    <div style={V.page}>
      <AppHeader />
      <div style={V.topbar}>
        <button style={V.back} onClick={() => router.back()}>Back</button>
        <span style={{ fontSize: 17, fontWeight: 600 }}>API Keys</span>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: "var(--text-muted)" }}>Loading...</div>
      ) : (
        <div style={V.wrap}>
          <div style={V.section}>
            <div style={V.sectionTitle}>How keys work</div>
            <div style={V.sectionDesc}>
              LearnOS provides platform keys as a shared fallback pool.
              Add your own key for a provider to use your quota instead.
              Your keys are encrypted with AES-256-GCM and never returned to the browser.
              Platform keys are shown as active/inactive based on your .env file.
              Changing .env and restarting the server automatically picks up new keys.
            </div>
          </div>

          <div style={V.section}>
            <div style={V.sectionTitle}>Chat providers ({chatProviders.length})</div>
            <div style={V.sectionDesc}>Used for tutoring, quizzes, gap-filling, and the course brain. The cascade tries them in order: SambaNova first, then Groq, Cerebras, Gemini, OpenRouter.</div>
            {chatProviders.map(renderProvider)}
          </div>

          <div style={V.section}>
            <div style={V.sectionTitle}>Embedding providers ({embedProviders.length})</div>
            <div style={V.sectionDesc}>Used to vectorise uploaded documents and gap-fill supplements for semantic search. The cascade tries Jina first, then Voyage, NVIDIA, Cohere.</div>
            {embedProviders.map(renderProvider)}
          </div>

          {savedKeys.length > 0 && (
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 24 }}>
              {!confirmDeleteAll ? (
                <button onClick={() => setConfirmDeleteAll(true)}
                  style={{ ...V.delBtn, color: "var(--red)", borderColor: "var(--red)" }}>
                  Remove all my keys
                </button>
              ) : (
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Remove all {savedKeys.length} keys?</span>
                  <button onClick={deleteAllKeys}
                    style={{ ...V.saveBtn, background: "var(--red)" }}>Yes, remove all</button>
                  <button onClick={() => setConfirmDeleteAll(false)} style={V.delBtn}>Cancel</button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
