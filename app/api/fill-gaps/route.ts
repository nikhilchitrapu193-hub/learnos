// app/api/fill-gaps/route.ts
// Triggers gap-filling for a project: reads the course brain's coverageGaps,
// generates supplemental teaching content for each, stores them as tagged
// supplement chunks. Auth-gated, rate-limited, owner-checked.
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { rateLimit, maybeSweep } from '@/lib/rate-limit'
import { getUserKeys } from '@/lib/user-keys'
import { fillGaps } from '@/lib/gap-filler'
import { validateBody } from '@/lib/validate'
import { logError, safeMessage } from '@/lib/error-logger'

export const maxDuration = 60

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  maybeSweep()
  const rl = rateLimit(`${auth.userId}:fillgaps`, 5, 300)
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Gap filling is rate limited. Please wait a few minutes.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    )
  }

  try {
    const body = await req.json()
    const parsed = validateBody<{ projectId: string }>(body, { projectId: 'uuid' })
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 })
    const { projectId } = parsed.value

    const supabase = getSupabaseAdmin()

    // Ownership check
    const { data: project } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', auth.userId)
      .single()
    if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Read the course brain to get the subject + coverage gaps
    const { data: brainRow } = await supabase
      .from('course_brain')
      .select('brain')
      .eq('project_id', projectId)
      .maybeSingle()

    const brain: any = brainRow?.brain || {}
    const subject: string = brain.subject || 'this subject'
    const gaps: string[] = Array.isArray(brain.coverageGaps) ? brain.coverageGaps : []

    if (gaps.length === 0) {
      return NextResponse.json({
        filled: [],
        message: 'No coverage gaps found - your materials already cover the known exam topics.',
      })
    }

    const userKeys = await getUserKeys(auth.userId)
    const results = await fillGaps(projectId, subject, gaps, userKeys, 5)

    const filledCount = results.filter(r => r.filled).length
    return NextResponse.json({
      filled: results,
      message: `Supplemented ${filledCount} of ${results.length} gap topics. These are clearly labelled as supplemental, not from your uploaded materials.`,
    })
  } catch (err) {
    await logError(err, { route: '/api/fill-gaps', action: 'FILL_GAPS_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
