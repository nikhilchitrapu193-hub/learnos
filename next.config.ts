// next.config.ts  <- REPLACE
// Sprint 1: security headers + taint
// Sprint 2: dev/prod CSP split so React eval() works in dev without warning
import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

const CSP_DIRECTIVES = [
  "default-src 'self'",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.sambanova.ai https://api.groq.com https://api.cerebras.ai https://generativelanguage.googleapis.com https://openrouter.ai https://api.jina.ai https://api.voyageai.com https://integrate.api.nvidia.com https://api.cohere.ai https://api.mistral.ai",
  isDev
    ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
    : "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy',   value: CSP_DIRECTIVES },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options',           value: 'DENY' },
  { key: 'X-Content-Type-Options',    value: 'nosniff' },
  { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy',        value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  experimental: {
    taint: true,
    // The on-disk Turbopack cache for `next dev` is switched off on purpose.
    // With it on, replacing app/globals.css together with other files (an update
    // installer, a git pull) left the OLD stylesheet being served on every later
    // start until the .next folder was deleted: the Tailwind PostCSS plugin
    // decides by file time stamp whether to rebuild, can be run once with stale
    // content, and that stale result was then kept in the cache (drift D20,
    // found and reproduced 2026-12-14).
    // Cost: the first page after `npm run dev` is compiled from scratch.
    // A restart is now always enough to get a correct build.
    turbopackFileSystemCacheForDev: false,
  },
  // Tell Next.js not to bundle these optional observability packages.
  // They're loaded at runtime only when keys are present (see lib/observability.ts).
  // Without this, Turbopack throws "module not found" even when the imports
  // are guarded by env-var checks.
  serverExternalPackages: ['@sentry/nextjs', 'posthog-node'],
  turbopack: {
    root: __dirname,
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
}

export default nextConfig
