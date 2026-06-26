// app/api/fill-gaps/route.ts
// Triggers gap-filling for a project: reads the course brain's coverageGaps,
// generates supplemental teaching content for each, stores them as tagged
// supplement chunks. Auth-gated, rate-limited, owner-checked.
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { rateLimit, maybeSweep } from '@/lib/rate-limit-redis'
import { getUserKeys } from '@/lib/user-keys'
import { fillGaps } from '@/lib/gap-filler'
import { validateBody } from '@/lib/validate'
import { logError, safeMessage } from '@/lib/error-logger'

export const maxDuration = 60

export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  maybeSweep()
  const rl = await rateLimit(`${auth.userId}:fillgaps`, 5, 300)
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

    // Count how many gap topics already have supplement chunks (from prior runs)
    const { data: existing } = await supabase
      .from('project_chunks')
      .select('file_name')
      .eq('project_id', projectId)
      .eq('source_type', 'supplement')
    const alreadyDone = new Set((existing || []).map((r: any) => r.file_name.replace(/^supplement:/, '')))
    const remaining = gaps.filter(g => !alreadyDone.has(g))
    const offset = gaps.length - remaining.length

    const userKeys = await getUserKeys(auth.userId)
    const { results, totalGaps, remaining: stillLeft } = await fillGaps(
      projectId, subject, gaps, userKeys, 5, offset
    )

    const newlyFilled = results.filter(r => r.filled).length
    const totalDone = alreadyDone.size + newlyFilled
    const message = stillLeft > 0
      ? `Supplemented ${newlyFilled} new topics (${totalDone} of ${totalGaps} total). ${stillLeft} gap topics still remain - click "Fill next" to continue.`
      : `All ${totalGaps} gap topics supplemented. Your course brain now covers every exam topic.`

    return NextResponse.json({
      filled: results,
      totalGaps,
      totalDone,
      stillRemaining: stillLeft,
      message,
    })
  } catch (err) {
    await logError(err, { route: '/api/fill-gaps', action: 'FILL_GAPS_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
