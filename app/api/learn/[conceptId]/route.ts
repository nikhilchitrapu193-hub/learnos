// app/api/learn/[conceptId]/route.ts  <- REPLACE
// GET /api/learn/MATH-C10CH04-003
// The page for one topic: the reviewed lesson when there is one, otherwise the
// topic page built from the genome (textbook line, study map, figure).
// 404 when the concept is unknown, held back, or removed from the syllabus.
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { getTopic } from '@/lib/learn'

export async function GET(_req: Request, { params }: { params: Promise<{ conceptId: string }> }) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const { conceptId } = await params
  try {
    const topic = await getTopic(decodeURIComponent(conceptId), auth.userId, auth.email)
    if (!topic) return NextResponse.json({ error: 'This topic is not part of the course.' }, { status: 404 })
    return NextResponse.json(topic)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
