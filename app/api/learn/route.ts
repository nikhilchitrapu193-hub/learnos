// app/api/learn/route.ts  <- NEW
// GET /api/learn?grade=10
// Returns every maths concept of a class grouped by chapter, with its lesson
// coverage status (live, in review, not written, not in syllabus).
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { getLearnIndex } from '@/lib/learn'
import { GRADES } from '@/lib/learn-catalog'

export async function GET(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(req.url)
  const grade = Number(searchParams.get('grade') ?? '10')
  if (!GRADES.includes(grade)) {
    return NextResponse.json({ error: 'grade must be between 6 and 12' }, { status: 400 })
  }

  try {
    const index = await getLearnIndex(grade)
    return NextResponse.json(index)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
