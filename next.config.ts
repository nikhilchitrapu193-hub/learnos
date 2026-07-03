// next.config.ts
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
