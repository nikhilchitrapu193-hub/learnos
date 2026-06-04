// app/api/reset/route.ts
import { NextResponse } from 'next/server'
import { resetProjectData } from '@/lib/memory-manager'
import { logEvent } from '@/lib/logger'

export async function POST(req: Request) {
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
    await logEvent('error', 'RESET_FAILED', { error: message })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
