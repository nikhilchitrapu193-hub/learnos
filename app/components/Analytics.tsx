'use client'
// app/components/Analytics.tsx
// P1.1 client-side analytics. Dormant until NEXT_PUBLIC_POSTHOG_KEY is set.
// Uses script-tag injection instead of a dynamic import so the bundler never
// tries to resolve posthog-js at build time (avoiding module-not-found errors
// when the package isn't installed yet).
import { useEffect } from 'react'

export default function Analytics() {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!key) return   // dormant — no key, no script

    // Load posthog-js via script tag so the bundler never needs to resolve it
    const existing = document.getElementById('posthog-js')
    if (existing) return

    const script = document.createElement('script')
    script.id = 'posthog-js'
    script.src = 'https://cdn.jsdelivr.net/npm/posthog-js@1/dist/array.js'
    script.async = true
    script.onload = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ph = (window as any).posthog
      if (ph) {
        ph.init(key, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
          capture_pageview: true,
        })
      }
    }
    document.head.appendChild(script)
  }, [])

  return null
}
