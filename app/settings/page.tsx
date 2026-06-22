// app/settings/page.tsx
// BYOK Settings page - users can add their own API keys for each provider.
// Keys are AES-256-GCM encrypted at rest. This page only ever sees/shows last4.
"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

const PROVIDERS = [
  { id: "sambanova",  label: "SambaNova",   hint: "cloud.sambanova.ai",        prefix: "" },
  { id: "groq",       label: "Groq",         hint: "console.groq.com",          prefix: "gsk_..." },
  { id: "gemini",     label: "Gemini",        hint: "aistudio.google.com",       prefix: "AIza..." },
  { id: "cerebras",   label: "Cerebras",      hint: "cloud.cerebras.ai",         prefix: "" },
  { id: "openrouter", label: "OpenRouter",    hint: "openrouter.ai",             prefix: "sk-or-..." },
  { id: "jina",       label: "Jina (Embeds)", hint: "jina.ai",                   prefix: "jina_..." },
  { id: "voyage",     label: "Voyage (Embeds)", hint: "dash.voyageai.com",       prefix: "pa-..." },
  { id: "nvidia",     label: "NVIDIA (Embeds)", hint: "build.nvidia.com",        prefix: "nvapi-..." },
] as const

type SavedKey = { provider: string; last4: string }

export default function SettingsPage() {
  const router = useRouter()
  const [savedKeys, setSavedKeys] = useState<SavedKey[]>([])
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false)

  async function loadKeys() {
    try {
      const res = await fetch("/api/user-keys")
      if (res.ok) {
        const data = await res.json()
        setSavedKeys(data.keys || [])
      }
    } catch {}
    setLoading(false)
  }

  useEffect(() => { loadKeys() }, [])

  function hasSavedKey(providerId: string) {
    return savedKeys.some(k => k.provider === providerId)
  }

  function savedLast4(providerId: string) {
    return savedKeys.find(k => k.provider === providerId)?.last4 || ""
  }

  async function saveKey(providerId: string) {
    const key = inputs[providerId]?.trim()
    if (!key) return
    setStatus(s => ({ ...s, [providerId]: "saving" }))
    try {
      const res = await fetch("/api/user-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: providerId, key }),
      })
      const data = await res.json()
      if (res.ok) {
        setInputs(s => ({ ...s, [providerId]: "" }))
        setStatus(s => ({ ...s, [providerId]: "saved" }))
        await loadKeys()
        setTimeout(() => setStatus(s => ({ ...s, [providerId]: "" })), 2000)
      } else {
        setStatus(s => ({ ...s, [providerId]: "error:" + (data.error || "Failed") }))
      }
    } catch {
      setStatus(s => ({ ...s, [providerId]: "error:Network error" }))
    }
  }

  async function deleteKey(providerId: string) {
    setStatus(s => ({ ...s, [providerId]: "deleting" }))
    try {
      const res = await fetch("/api/user-keys", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: providerId }),
      })
      if (res.ok) {
        setStatus(s => ({ ...s, [providerId]: "deleted" }))
        await loadKeys()
        setTimeout(() => setStatus(s => ({ ...s, [providerId]: "" })), 2000)
      }
    } catch {}
  }

  async function deleteAllKeys() {
    try {
      await fetch("/api/user-keys", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      })
      setSavedKeys([])
      setConfirmDeleteAll(false)
    } catch {}
  }

  const hasAnyKeys = savedKeys.length > 0

  const S = {
    page: { minHeight: "100vh", background: "var(--bg-base)", color: "var(--text-primary)", fontFamily: "var(--font-sans)" },
    nav: { background: "var(--bg-surface)", borderBottom: "1px solid var(--border)", padding: "0 32px", height: 56, display: "flex", alignItems: "center", gap: 16 },
    navBtn: { background: "none", border: "1px solid var(--border)", color: "var(--text-secondary)", padding: "6px 14px", borderRadius: "var(--radius-md)", cursor: "pointer", fontSize: 13 },
    body: { maxWidth: 720, margin: "0 auto", padding: "40px 24px" },
    h1: { fontSize: 24, fontWeight: 700, marginBottom: 8, letterSpacing: "-0.5px" },
    intro: { color: "var(--text-secondary)", fontSize: 14, lineHeight: 1.7, marginBottom: 40, maxWidth: 560 },
    section: { marginBottom: 12 },
    card: { background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "20px 24px", marginBottom: 12 },
    cardTop: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
    providerLabel: { fontSize: 15, fontWeight: 600 },
    providerHint: { fontSize: 12, color: "var(--text-muted)", marginTop: 2 },
    savedBadge: { fontSize: 12, padding: "3px 10px", background: "rgba(74,222,128,0.12)", border: "1px solid rgba(74,222,128,0.3)", borderRadius: 99, color: "var(--green)", fontWeight: 600 },
    sharedBadge: { fontSize: 12, padding: "3px 10px", background: "var(--accent-glow)", border: "1px solid var(--border)", borderRadius: 99, color: "var(--accent)" },
    inputRow: { display: "flex", gap: 8, alignItems: "center" },
    last4: { fontSize: 12, color: "var(--text-muted)", fontFamily: "var(--font-mono)", marginLeft: 4 },
    deleteBtn: { fontSize: 12, background: "transparent", border: "1px solid var(--border)", color: "var(--red)", borderRadius: "var(--radius-sm)", padding: "6px 12px", cursor: "pointer" },
    saveBtn: { background: "var(--accent)", border: "none", color: "white", borderRadius: "var(--radius-md)", padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
    dangerZone: { background: "var(--bg-surface)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "var(--radius-lg)", padding: "20px 24px", marginTop: 40 },
    dangerTitle: { fontSize: 15, fontWeight: 600, color: "var(--red)", marginBottom: 8 },
    dangerDesc: { fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 },
    deleteAllBtn: { background: "transparent", border: "1px solid var(--red)", color: "var(--red)", borderRadius: "var(--radius-md)", padding: "9px 18px", fontSize: 13, cursor: "pointer" },
    confirmRow: { display: "flex", gap: 10, alignItems: "center" },
  }

  return (
    <div style={S.page}>
      <nav style={S.nav}>
        <button style={S.navBtn} onClick={() => router.push("/dashboard")}>
          Dashboard
        </button>
        <span style={{ fontSize: 16, fontWeight: 600 }}>Settings</span>
      </nav>

      <div style={S.body}>
        <h1 style={S.h1}>Your API Keys (BYOK)</h1>
        <p style={S.intro}>
          Add your own API keys to use instead of the shared pool. Your keys are encrypted with
          AES-256-GCM before storage -- only you can use them, and they are never shown in full.
          Leave a provider blank to keep using the shared key.
        </p>

        {loading ? (
          <div style={{ color: "var(--text-muted)", fontSize: 14 }}>Loading...</div>
        ) : (
          <>
            {PROVIDERS.map(p => {
              const saved = hasSavedKey(p.id)
              const st = status[p.id] || ""
              const isSaving = st === "saving"
              const isDeleting = st === "deleting"
              const isSuccess = st === "saved" || st === "deleted"
              const isError = st.startsWith("error:")

              return (
                <div key={p.id} style={S.card}>
                  <div style={S.cardTop}>
                    <div>
                      <div style={S.providerLabel}>{p.label}</div>
                      <div style={S.providerHint}>{p.hint}{p.prefix ? ` - key format: ${p.prefix}` : ""}</div>
                    </div>
                    {saved
                      ? <span style={S.savedBadge}>Your key ****{savedLast4(p.id)}</span>
                      : <span style={S.sharedBadge}>Shared pool</span>
                    }
                  </div>

                  {saved ? (
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        type="password"
                        value={inputs[p.id] || ""}
                        onChange={e => setInputs(s => ({ ...s, [p.id]: e.target.value }))}
                        placeholder="Paste a new key to replace..."
                        style={{ flex: 1, fontSize: 13, padding: "8px 12px" }}
                      />
                      {inputs[p.id]?.trim() && (
                        <button style={S.saveBtn} disabled={isSaving} onClick={() => saveKey(p.id)}>
                          {isSaving ? "Saving..." : "Replace"}
                        </button>
                      )}
                      <button style={S.deleteBtn} disabled={isDeleting} onClick={() => deleteKey(p.id)}>
                        {isDeleting ? "..." : "Remove"}
                      </button>
                    </div>
                  ) : (
                    <div style={S.inputRow}>
                      <input
                        type="password"
                        value={inputs[p.id] || ""}
                        onChange={e => setInputs(s => ({ ...s, [p.id]: e.target.value }))}
                        placeholder="Paste your API key..."
                        style={{ flex: 1, fontSize: 13, padding: "8px 12px" }}
                      />
                      <button
                        style={{ ...S.saveBtn, opacity: (!inputs[p.id]?.trim() || isSaving) ? 0.5 : 1 }}
                        disabled={!inputs[p.id]?.trim() || isSaving}
                        onClick={() => saveKey(p.id)}
                      >
                        {isSaving ? "Saving..." : "Save"}
                      </button>
                    </div>
                  )}

                  {isSuccess && (
                    <div style={{ marginTop: 8, fontSize: 12, color: "var(--green)" }}>
                      {st === "saved" ? "Key saved and encrypted." : "Key removed. Using shared pool."}
                    </div>
                  )}
                  {isError && (
                    <div style={{ marginTop: 8, fontSize: 12, color: "var(--red)" }}>
                      {st.replace("error:", "")}
                    </div>
                  )}
                </div>
              )
            })}

            {hasAnyKeys && (
              <div style={S.dangerZone}>
                <div style={S.dangerTitle}>Danger Zone</div>
                <div style={S.dangerDesc}>
                  Remove all your saved keys and revert every provider to the shared pool.
                </div>
                {confirmDeleteAll ? (
                  <div style={S.confirmRow}>
                    <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>Remove all {savedKeys.length} saved keys?</span>
                    <button style={{ ...S.deleteAllBtn, background: "var(--red)", color: "white" }} onClick={deleteAllKeys}>
                      Yes, remove all
                    </button>
                    <button style={S.navBtn} onClick={() => setConfirmDeleteAll(false)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button style={S.deleteAllBtn} onClick={() => setConfirmDeleteAll(true)}>
                    Remove all saved keys
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
