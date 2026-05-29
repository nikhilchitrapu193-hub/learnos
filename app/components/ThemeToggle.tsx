// app/components/ThemeToggle.tsx
"use client";

import { useState, useEffect } from "react";

type Theme = "dark" | "light" | "high-contrast";

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === "undefined") return "dark";
    return (localStorage.getItem("learnos-theme") as Theme) || "dark";
  });
  const [dyslexia, setDyslexiaState] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("learnos-dyslexia") === "true";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-dyslexia", dyslexia ? "true" : "false");
  }, [theme, dyslexia]);

  function setTheme(t: Theme) {
    setThemeState(t);
    localStorage.setItem("learnos-theme", t);
    document.documentElement.setAttribute("data-theme", t);
  }

  function setDyslexia(d: boolean) {
    setDyslexiaState(d);
    localStorage.setItem("learnos-dyslexia", d ? "true" : "false");
    document.documentElement.setAttribute("data-dyslexia", d ? "true" : "false");
  }

  return { theme, setTheme, dyslexia, setDyslexia };
}

export default function ThemeToggle() {
  const { theme, setTheme, dyslexia, setDyslexia } = useTheme();
  const [open, setOpen] = useState(false);

  const themes: { value: Theme; label: string; icon: string }[] = [
    { value: "dark", label: "Dark", icon: "D" },
    { value: "light", label: "Light", icon: "L" },
    { value: "high-contrast", label: "High Contrast", icon: "HC" },
  ];

  const currentIcon = theme === "dark" ? "D" : theme === "light" ? "L" : "HC";

  return (
    <div style={{ position: "relative" }}>
      <button
        className="theme-toggle"
        onClick={() => setOpen(!open)}
        aria-label="Change theme"
        aria-expanded={open}
      >
        <span style={{ fontSize: 12, fontWeight: 700 }}>{currentIcon}</span>
        <span style={{ fontSize: 12 }}>Theme</span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            background: "var(--bg-elevated)",
            border: "1.5px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            padding: 12,
            minWidth: 200,
            boxShadow: "var(--shadow-lg)",
            zIndex: 200,
          }}
          role="menu"
        >
          <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Appearance
          </div>

          {themes.map(t => (
            <button
              key={t.value}
              onClick={() => { setTheme(t.value); setOpen(false); }}
              role="menuitem"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "9px 10px",
                background: theme === t.value ? "var(--accent-glow)" : "transparent",
                border: theme === t.value ? "1.5px solid var(--accent)" : "1.5px solid transparent",
                borderRadius: "var(--radius-md)",
                color: theme === t.value ? "var(--accent)" : "var(--text-primary)",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: theme === t.value ? 600 : 400,
                marginBottom: 4,
                textAlign: "left",
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, minWidth: 24, textAlign: "center" }}>{t.icon}</span>
              {t.label}
              {theme === t.value && <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 700 }}>On</span>}
            </button>
          ))}

          <div style={{ borderTop: "1px solid var(--border)", marginTop: 8, paddingTop: 8 }}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 10px",
                cursor: "pointer",
                borderRadius: "var(--radius-md)",
                fontSize: 14,
                color: dyslexia ? "var(--accent)" : "var(--text-primary)",
                background: dyslexia ? "var(--accent-glow)" : "transparent",
              }}
            >
              <input
                type="checkbox"
                checked={dyslexia}
                onChange={e => setDyslexia(e.target.checked)}
                style={{ width: 16, height: 16, cursor: "pointer", accentColor: "var(--accent)" }}
              />
              Dyslexia-friendly font
            </label>
          </div>
        </div>
      )}

      {open && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 199 }}
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
