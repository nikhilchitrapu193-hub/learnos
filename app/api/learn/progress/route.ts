// app/api/learn/progress/route.ts  <- NEW
// POST /api/learn/progress   body: { "concept_id": "MATH-C10CH04-003", "done": true }
// Marks one topic as done, or not done, for the signed-in student.
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { setTopicDone } from '@/lib/learn'

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'The request body must be JSON.' }, { status: 400 })
  }
  const b = (body ?? {}) as Record<string, unknown>
  if (typeof b.concept_id !== 'string' || typeof b.done !== 'boolean') {
    return NextResponse.json({ error: 'Send concept_id (text) and done (true or false).' }, { status: 400 })
  }

  try {
    const ok = await setTopicDone(auth.userId, b.concept_id, b.done)
    if (!ok) return NextResponse.json({ error: 'This topic is not part of the course.' }, { status: 404 })
    return NextResponse.json({ concept_id: b.concept_id, done: b.done })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
