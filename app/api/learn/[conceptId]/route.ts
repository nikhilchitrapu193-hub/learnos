// app/api/learn/[conceptId]/route.ts  <- NEW
// GET /api/learn/MATH-C10CH04-003
// Returns one reviewed lesson. 404 when the concept has no servable entry, so
// unreviewed content can never be fetched through this route.
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { getLesson } from '@/lib/learn'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ conceptId: string }> }
) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const { conceptId } = await params
  try {
    const lesson = await getLesson(decodeURIComponent(conceptId))
    if (!lesson) return NextResponse.json({ error: 'No reviewed lesson for this concept yet.' }, { status: 404 })
    return NextResponse.json(lesson)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
