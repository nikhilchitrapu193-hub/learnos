// app/api/reset/route.ts
import { NextResponse } from 'next/server'
import { resetProjectData } from '@/lib/memory-manager'
import { logEvent } from '@/lib/logger'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  try {
    const { projectId, type } = await req.json()

    if (!projectId || !type) {
      return NextResponse.json({ error: 'projectId and type required' }, { status: 400 })
    }

    if (!['chat', 'quiz', 'concepts', 'full', 'hard'].includes(type)) {
      return NextResponse.json({ error: 'Invalid reset type' }, { status: 400 })
    }

    await resetProjectData(projectId, type)

    return NextResponse.json({ success: true, type })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Reset failed'
    await logError(err, { route: '/api/reset', action: 'RESET_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
