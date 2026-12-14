"use client"

// app/components/ThemeToggle.tsx  <- REPLACE
// Theme switcher. The stored values stay "dark" | "light" | "high-contrast"
// so existing preferences keep working; only the names shown changed:
// the dark theme is the Board, the light theme is the Notebook.
import { useState, useEffect } from "react"

type Theme = "dark" | "light" | "high-contrast"

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("dark")
  const [dyslexia, setDyslexiaState] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Only read localStorage after mount - prevents SSR hydration mismatch
    const saved = (localStorage.getItem("learnos-theme") as Theme) || "dark"
    const savedDyslexia = localStorage.getItem("learnos-dyslexia") === "true"
    setThemeState(saved)
    setDyslexiaState(savedDyslexia)
    setMounted(true)
  }, [])

  function setTheme(t: Theme) {
    setThemeState(t)
    localStorage.setItem("learnos-theme", t)
    document.documentElement.setAttribute("data-theme", t)
  }

  function setDyslexia(d: boolean) {
    setDyslexiaState(d)
    localStorage.setItem("learnos-dyslexia", d ? "true" : "false")
    document.documentElement.setAttribute("data-dyslexia", d ? "true" : "false")
  }

  return { theme, setTheme, dyslexia, setDyslexia, mounted }
}

// Fixed colours on purpose: each swatch previews a theme other than the one
// in use, so it cannot read the current theme's tokens.
const THEMES: { value: Theme; label: string; note: string; swatch: string; edge: string }[] = [
  { value: "dark", label: "Board", note: "Dark green, chalk", swatch: "#162a23", edge: "#f2d16b" },
  { value: "light", label: "Notebook", note: "White paper, blue ink", swatch: "#ffffff", edge: "#1d47b5" },
  { value: "high-contrast", label: "High contrast", note: "Black and yellow", swatch: "#000000", edge: "#ffff00" },
]

export default function ThemeToggle() {
  const { theme, setTheme, dyslexia, setDyslexia, mounted } = useTheme()
  const [open, setOpen] = useState(false)

  // Render a neutral placeholder until mounted: the server cannot know the
  // saved theme, so anything theme-specific here would mismatch on hydration.
  if (!mounted) {
    return (
      <button className="theme-toggle" aria-label="Change theme" disabled>
        <span>Theme</span>
      </button>
    )
  }

  const current = THEMES.find(t => t.value === theme) ?? THEMES[0]

  return (
    <div style={{ position: "relative" }}>
      <button
        className="theme-toggle"
        onClick={() => setOpen(!open)}
        aria-label={`Theme: ${current.label}. Change theme`}
        aria-expanded={open}
      >
        <span className="theme-swatch" style={{ background: current.swatch, borderColor: current.edge }} aria-hidden="true" />
        <span>{current.label}</span>
      </button>

      {open && (
        <div
          style={{ position: "absolute", top: "calc(100% + 8px)", right: 0, background: "var(--bg-surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 8, minWidth: 250, zIndex: 200, boxShadow: "var(--shadow-lg)" }}
          role="menu"
        >
          {THEMES.map(t => (
            <button
              key={t.value}
              onClick={() => { setTheme(t.value); setOpen(false) }}
              role="menuitemradio"
              aria-checked={theme === t.value}
              style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "9px 10px", background: theme === t.value ? "var(--bg-elevated)" : "transparent", border: "none", borderRadius: "var(--radius-md)", color: "var(--text-primary)", cursor: "pointer", fontSize: 15, textAlign: "left" }}
            >
              <span className="theme-swatch" style={{ background: t.swatch, borderColor: t.edge, width: 18, height: 18 }} aria-hidden="true" />
              <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
                <span style={{ fontWeight: 600 }}>{t.label}</span>
                <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{t.note}</span>
              </span>
              {theme === t.value && <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--green)", fontWeight: 600 }}>In use</span>}
            </button>
          ))}
          <div style={{ borderTop: "1px solid var(--border)", marginTop: 8, paddingTop: 8 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", cursor: "pointer", borderRadius: "var(--radius-md)", fontSize: 15, color: "var(--text-primary)" }}>
              <input type="checkbox" checked={dyslexia} onChange={e => setDyslexia(e.target.checked)} style={{ width: 16, height: 16, cursor: "pointer" }} />
              Dyslexia-friendly font
            </label>
          </div>
        </div>
      )}
      {open && <div style={{ position: "fixed", inset: 0, zIndex: 199 }} onClick={() => setOpen(false)} aria-hidden="true" />}
    </div>
  )
}
