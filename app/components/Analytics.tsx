'use client'
// app/components/Analytics.tsx
// P1.1 client-side analytics init. Dormant until NEXT_PUBLIC_POSTHOG_KEY is set.
// Loads posthog-js only when the key exists, so there's no bundle/runtime cost
// when unconfigured.
import { useEffect } from 'react'

export default function Analytics() {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
    if (!key) return   // dormant

    let cancelled = false
    ;(async () => {
      try {
        // @ts-expect-error - optional dependency, only present once installed
        const posthog = (await import('posthog-js')).default
        if (cancelled) return
        posthog.init(key, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://app.posthog.com',
          capture_pageview: true,
          persistence: 'localStorage',
        })
      } catch {
        // SDK not installed yet — stay dormant
      }
    })()

    return () => { cancelled = true }
  }, [])

  return null
}
