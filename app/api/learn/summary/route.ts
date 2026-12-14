// app/api/learn/summary/route.ts  <- NEW
// GET /api/learn/summary
// One line per class for the dashboard: chapters, topics, reviewed lessons and
// how many topics this student has finished.
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { getCourseSummary } from '@/lib/learn'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    return NextResponse.json(await getCourseSummary(auth.userId))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
