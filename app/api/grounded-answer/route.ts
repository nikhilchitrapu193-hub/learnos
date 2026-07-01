// app/api/grounded-answer/route.ts
// P2.1 endpoint: given a topic, returns an original AI explanation grounded in
// free educational sources, plus a reference list. ChatGPT-style ground-and-cite.
//
// POST { topic, projectId?, subject?, intent? }
//   → { answer, references[], subject, intent }
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { rateLimit } from '@/lib/rate-limit-redis'
import { getUserKeys } from '@/lib/user-keys'
import { generateGroundedAnswer, saveGroundedExplanation, type Subject, type Intent } from '@/lib/content-router'
import { safeMessage } from '@/lib/error-logger'

export const maxDuration = 60

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const rl = await rateLimit(`${auth.userId}:grounded`, 20, 60)
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests. Please slow down.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } })
  }

  try {
    const body = await req.json()
    const { topic, projectId, subject, intent } = body as {
      topic?: string; projectId?: string; subject?: Subject; intent?: Intent
    }
    if (!topic?.trim()) {
      return NextResponse.json({ error: 'topic is required' }, { status: 400 })
    }

    const userKeys = await getUserKeys(auth.userId)
    const result = await generateGroundedAnswer(topic, userKeys, { subject, intent })

    // Product analytics (dormant until PostHog keyed)
    import('@/lib/observability')
      .then(m => m.trackEvent({ userId: auth.userId, event: 'grounded_answer', properties: { subject: result.subject, intent: result.intent, sources: result.references.length } }))
      .catch(() => {})

    // Persist attribution trail (non-blocking, metadata + our text only)
    if (projectId) {
      saveGroundedExplanation({ projectId, topic, result }).catch(() => {})
    }

    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
