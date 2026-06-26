// app/api/learner-profile/route.ts
import { NextResponse } from 'next/server'
import { getLearnerProfile, updateLearnerProfile } from '@/lib/learner-profile'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function GET(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'projectId required' }, { status: 400 })
  }

  try {
    const profile = await getLearnerProfile(projectId)
    return NextResponse.json(profile)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const body = await req.json()
    const { projectId, ...updates } = body

    if (!projectId) {
      return NextResponse.json({ error: 'projectId required' }, { status: 400 })
    }

    const profile = await updateLearnerProfile(projectId, updates)
    return NextResponse.json(profile)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed' },
      { status: 500 }
    )
  }
}
