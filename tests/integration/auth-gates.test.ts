// tests/unit/auth-gates.test.ts
// Verifies that every AI route returns 401 when no session cookie is present.
// Runs against localhost:3000 - start the dev server before running this suite.
import { describe, it, expect } from 'vitest'

const BASE = process.env.TEST_BASE_URL || 'http://localhost:3000'

const PROTECTED_ROUTES: { method: string; path: string; body?: unknown }[] = [
  { method: 'GET',  path: '/api/projects' },
  { method: 'POST', path: '/api/projects', body: { name: 'test' } },
  { method: 'GET',  path: '/api/projects/00000000-0000-0000-0000-000000000000' },
  { method: 'POST', path: '/api/project-chat', body: { projectId: 'x', question: 'hi' } },
  { method: 'POST', path: '/api/project-rag',  body: { projectId: 'x', pdfUrl: 'x', fileName: 'x.pdf' } },
  { method: 'POST', path: '/api/quiz',          body: { projectId: 'x', topic: 'x' } },
  { method: 'GET',  path: '/api/topics?projectId=00000000-0000-0000-0000-000000000000' },
  { method: 'GET',  path: '/api/user-keys' },
  { method: 'POST', path: '/api/user-keys',     body: { provider: 'groq', key: 'test' } },
  { method: 'DELETE', path: '/api/user-keys',   body: { provider: 'groq' } },
  { method: 'GET',  path: '/api/learner-profile?projectId=00000000-0000-0000-0000-000000000000' },
  { method: 'POST', path: '/api/learner-profile', body: { projectId: 'x' } },
]

describe('Auth gates - unauthenticated requests return 401', () => {
  for (const route of PROTECTED_ROUTES) {
    it(`${route.method} ${route.path}`, async () => {
      const res = await fetch(`${BASE}${route.path}`, {
        method: route.method,
        headers: { 'Content-Type': 'application/json' },
        body: route.body ? JSON.stringify(route.body) : undefined,
        // No cookies = no session
      })
      expect(res.status).toBe(401)
    })
  }
})
