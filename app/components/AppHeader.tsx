"use client"

// app/components/AppHeader.tsx  <- NEW
// The one top bar shared by the signed-in pages: Home, NCERT lessons,
// Settings, the goal pages. Course pages (/project/...) keep their own
// sidebar, which already links back to Home.
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { getAuth } from "@/lib/supabase"
import ThemeToggle from "@/app/components/ThemeToggle"

const NAV: { href: string; label: string }[] = [
  { href: "/dashboard", label: "Home" },
  { href: "/learn", label: "NCERT lessons" },
  { href: "/settings", label: "Settings" },
]

function isCurrent(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard" || pathname.startsWith("/goal")
  return pathname === href || pathname.startsWith(href + "/")
}

export default function AppHeader() {
  const pathname = usePathname() ?? ""
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    let cancelled = false
    getAuth().getUser()
      .then(({ data }) => { if (!cancelled) setEmail(data.user?.email ?? null) })
      .catch(() => { /* signed-out state is handled by each page */ })
      .finally(() => { if (!cancelled) setChecked(true) })
    return () => { cancelled = true }
  }, [])

  async function signOut() {
    await getAuth().signOut()
    router.push("/login")
  }

  return (
    <header className="app-header">
      <div className="app-header__inner">
        <Link href="/dashboard" className="app-brand">LearnOS</Link>
        <nav className="app-nav" aria-label="Main">
          {NAV.map(item => (
            <Link key={item.href} href={item.href} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="app-header__tools">
          {email && <span className="app-header__who" title={email}>{email}</span>}
          <ThemeToggle />
          {checked && email && (
            <button type="button" className="btn btn--quiet btn--small" onClick={signOut}>Sign out</button>
          )}
          {checked && !email && (
            <Link href="/login" className="btn btn--primary btn--small">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  )
}
