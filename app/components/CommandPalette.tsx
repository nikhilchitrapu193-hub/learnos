// app/components/CommandPalette.tsx
// Sprint 4: Cmd+K command palette using cmdk (the library behind Linear/Raycast).
// Jump to any project, start a review, or navigate without leaving the keyboard.
'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Command } from 'cmdk'

type Project = { id: string; name: string }

export default function CommandPalette() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])

  // Toggle on Cmd+K / Ctrl+K
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Lazy-load projects the first time the palette opens
  useEffect(() => {
    if (!open || projects.length > 0) return
    fetch('/api/projects')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setProjects(data.map((p: { id: string; name: string }) => ({ id: p.id, name: p.name })))
        }
      })
      .catch(() => {})
  }, [open, projects.length])

  const go = useCallback(
    (path: string) => {
      setOpen(false)
      router.push(path)
    },
    [router]
  )

  if (!open) return null

  return (
    <div
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '15vh',
      }}
    >
      <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: 560 }}>
        <Command
          label="Command palette"
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-light)',
            borderRadius: 14,
            overflow: 'hidden',
            boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
          }}
        >
          <Command.Input
            autoFocus
            placeholder="Search projects or jump to..."
            style={{
              width: '100%',
              padding: '16px 18px',
              fontSize: 15,
              background: 'transparent',
              border: 'none',
              borderBottom: '1px solid var(--border)',
              color: 'var(--text-primary)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <Command.List style={{ maxHeight: 360, overflowY: 'auto', padding: 8 }}>
            <Command.Empty style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              No results found.
            </Command.Empty>

            <Command.Group heading="Navigation">
              <PaletteItem onSelect={() => go('/dashboard')}>Go to dashboard</PaletteItem>
              <PaletteItem onSelect={() => go('/settings')}>Open settings</PaletteItem>
            </Command.Group>

            {projects.length > 0 && (
              <Command.Group heading="Your projects">
                {projects.map((p) => (
                  <PaletteItem key={p.id} onSelect={() => go(`/project/${p.id}`)}>
                    {p.name}
                  </PaletteItem>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  )
}

function PaletteItem({
  children,
  onSelect,
}: {
  children: React.ReactNode
  onSelect: () => void
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      style={{
        padding: '10px 12px',
        borderRadius: 8,
        fontSize: 14,
        color: 'var(--text-primary)',
        cursor: 'pointer',
      }}
    >
      {children}
    </Command.Item>
  )
}
