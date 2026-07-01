// app/api/study-plan/route.ts
// Handles:
//   GET  /api/study-plan?goalId=xxx        - today's plan for a goal
//   POST /api/study-plan                   - create a new goal (with project links)
//   PUT  /api/study-plan?goalId=xxx        - recalculate today's plan manually
//
// Public share endpoint (no auth):
//   GET  /api/study-plan?token=xxx         - parent progress view
import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import {
  generateDailyPlan,
  upsertDailyPlan,
  getKnowledgeVelocity,
  computeExamReadiness,
  completeStudyBlock,
} from '@/lib/study-planner'
import { safeMessage } from '@/lib/error-logger'

export const maxDuration = 30

// ─── GET ─────────────────────────────────────────────────────────────────────
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const goalId = searchParams.get('goalId')
  const token  = searchParams.get('token')

  const supabase = getSupabaseAdmin()

  // ── Public share-token path (parent view, no auth needed) ──
  if (token) {
    const { data: goal, error } = await supabase
      .from('study_goals')
      .select('id, goal_name, exam_date, exam_readiness, knowledge_velocity, status, goal_type')
      .eq('share_token', token)
      .eq('share_enabled', true)
      .maybeSingle()

    if (error || !goal) {
      return NextResponse.json({ error: 'Invalid or expired share link' }, { status: 404 })
    }

    // Get today's plan
    const today = new Date().toISOString().slice(0, 10)
    const { data: plan } = await supabase
      .from('daily_plans')
      .select('plan_date, blocks, total_minutes, status, actual_minutes')
      .eq('goal_id', goal.id)
      .eq('plan_date', today)
      .maybeSingle()

    // Get last 7 days completion
    const since = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10)
    const { data: weekPlans } = await supabase
      .from('daily_plans')
      .select('plan_date, status, total_minutes, actual_minutes')
      .eq('goal_id', goal.id)
      .gte('plan_date', since)
      .order('plan_date', { ascending: false })

    // Get linked project subjects + mastery
    const { data: goalProjects } = await supabase
      .from('goal_projects')
      .select('subject, project_id')
      .eq('goal_id', goal.id)

    const subjectMastery: Record<string, number> = {}
    for (const gp of goalProjects ?? []) {
      const { data: topics } = await supabase
        .from('topic_performance')
        .select('confidence_score')
        .eq('project_id', gp.project_id)
      if (topics && topics.length > 0) {
        const avg = topics.reduce((s, t) => s + (t.confidence_score ?? 0), 0) / topics.length
        subjectMastery[gp.subject ?? 'General'] = Math.round(avg)
      }
    }

    return NextResponse.json({
      goal,
      todaysPlan: plan,
      weekSummary: weekPlans ?? [],
      subjectMastery,
    })
  }

  // ── Authenticated path ──
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  if (!goalId) {
    // List all goals for this user
    const { data: goals } = await supabase
      .from('study_goals')
      .select(`
        id, goal_name, goal_type, exam_date, board_or_body,
        exam_readiness, knowledge_velocity, status, share_token, share_enabled,
        current_streak, longest_streak, last_active_date,
        goal_projects ( project_id, subject, weight )
      `)
      .eq('user_id', auth.userId)
      .order('created_at', { ascending: false })

    return NextResponse.json(goals ?? [])
  }

  // Single goal + today's plan
  const { data: goal, error: goalErr } = await supabase
    .from('study_goals')
    .select('*, goal_projects ( project_id, subject, weight )')
    .eq('id', goalId)
    .eq('user_id', auth.userId)
    .single()

  if (goalErr || !goal) {
    return NextResponse.json({ error: 'Goal not found' }, { status: 404 })
  }

  const today = new Date().toISOString().slice(0, 10)
  let { data: plan } = await supabase
    .from('daily_plans')
    .select('*')
    .eq('goal_id', goalId)
    .eq('plan_date', today)
    .maybeSingle()

  // Auto-generate if today's plan doesn't exist yet
  if (!plan) {
    try {
      const generated = await generateDailyPlan(goalId)
      await upsertDailyPlan(generated)
      const { data: fresh } = await supabase
        .from('daily_plans')
        .select('*')
        .eq('goal_id', goalId)
        .eq('plan_date', today)
        .maybeSingle()
      plan = fresh
    } catch (err) {
      console.error('Plan generation failed:', safeMessage(err))
    }
  }

  // Knowledge velocity
  const projectIds = (goal.goal_projects ?? []).map(
    (gp: { project_id: string }) => gp.project_id
  )
  const velocity = await getKnowledgeVelocity(goalId, projectIds)

  // Days remaining
  const daysRemaining = goal.exam_date
    ? Math.max(0, Math.ceil((new Date(goal.exam_date).getTime() - Date.now()) / 86400000))
    : null

  return NextResponse.json({ goal, todaysPlan: plan, velocity, daysRemaining })
}

// ─── POST — create goal ───────────────────────────────────────────────────────
export async function POST(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    const {
      goal_name, goal_type = 'exam', exam_date, board_or_body,
      weekly_minutes, projects: projectLinks,
    } = body as {
      goal_name: string
      goal_type?: string
      exam_date?: string
      board_or_body?: string
      weekly_minutes?: Record<string, number>
      projects?: Array<{ project_id: string; subject?: string; weight?: number }>
    }

    if (!goal_name?.trim()) {
      return NextResponse.json({ error: 'goal_name is required' }, { status: 400 })
    }
    if (!projectLinks || projectLinks.length === 0) {
      return NextResponse.json({ error: 'At least one project is required' }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()

    // Create the goal
    const { data: goal, error: goalErr } = await supabase
      .from('study_goals')
      .insert({
        user_id: auth.userId,
        goal_name: goal_name.trim(),
        goal_type,
        exam_date: exam_date || null,
        board_or_body: board_or_body || null,
        weekly_minutes: weekly_minutes ?? {
          mon:60, tue:60, wed:60, thu:60, fri:60, sat:120, sun:120
        },
      })
      .select('*')
      .single()

    if (goalErr || !goal) {
      return NextResponse.json({ error: safeMessage(goalErr) }, { status: 500 })
    }

    // Link projects
    const links = projectLinks.map(p => ({
      goal_id: goal.id,
      project_id: p.project_id,
      subject: p.subject ?? null,
      weight: p.weight ?? 1.0,
    }))

    await supabase.from('goal_projects').insert(links)

    // Generate today's plan immediately
    try {
      const plan = await generateDailyPlan(goal.id)
      await upsertDailyPlan(plan)
    } catch {
      // Non-fatal — plan generates on next GET
    }

    return NextResponse.json({ goal }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}

// ─── PUT — recalculate plan ───────────────────────────────────────────────────
export async function PUT(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(req.url)
  const goalId = searchParams.get('goalId')
  if (!goalId) return NextResponse.json({ error: 'goalId required' }, { status: 400 })

  const supabase = getSupabaseAdmin()
  const { data: owned } = await supabase.from('study_goals').select('id').eq('id', goalId).eq('user_id', auth.userId).maybeSingle()
  if (!owned) return NextResponse.json({ error: 'Goal not found' }, { status: 404 })

  let body: Record<string, unknown> = {}
  try { body = await req.json() } catch { /* no body — recalc only */ }

  try {
    // Apply any field edits
    const updates: Record<string, unknown> = {}
    if (typeof body.goal_name === 'string') updates.goal_name = body.goal_name.trim()
    if (typeof body.goal_type === 'string') updates.goal_type = body.goal_type
    if ('exam_date' in body) updates.exam_date = body.exam_date || null
    if ('board_or_body' in body) updates.board_or_body = body.board_or_body || null
    if (body.weekly_minutes && typeof body.weekly_minutes === 'object') updates.weekly_minutes = body.weekly_minutes
    if (typeof body.share_enabled === 'boolean') updates.share_enabled = body.share_enabled
    if (typeof body.status === 'string') updates.status = body.status

    if (Object.keys(updates).length > 0) {
      updates.updated_at = new Date().toISOString()
      const { error: updErr } = await supabase.from('study_goals').update(updates).eq('id', goalId)
      if (updErr) return NextResponse.json({ error: safeMessage(updErr) }, { status: 500 })
    }

    // Re-link projects if provided
    if (Array.isArray(body.projects)) {
      await supabase.from('goal_projects').delete().eq('goal_id', goalId)
      const links = (body.projects as Array<{ project_id: string; subject?: string; weight?: number }>)
        .map(p => ({ goal_id: goalId, project_id: p.project_id, subject: p.subject ?? null, weight: p.weight ?? 1.0 }))
      if (links.length > 0) await supabase.from('goal_projects').insert(links)
    }

    // Always recalculate
    const plan = await generateDailyPlan(goalId)
    await upsertDailyPlan(plan)
    return NextResponse.json({ ok: true, blocks: plan.blocks, total_minutes: plan.total_minutes })
  } catch (err) {
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}

// ─── DELETE — remove a goal ──────────────────────────────────────────────────
export async function DELETE(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  const { searchParams } = new URL(req.url)
  const goalId = searchParams.get('goalId')
  if (!goalId) return NextResponse.json({ error: 'goalId required' }, { status: 400 })

  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('study_goals').delete().eq('id', goalId).eq('user_id', auth.userId)
  if (error) return NextResponse.json({ error: safeMessage(error) }, { status: 500 })
  return NextResponse.json({ ok: true })
}

// ─── PATCH — complete a study block / mark plan progress ──────────────────────
// Body: { goalId, projectId, topic, subject?, durationSec?, questionsSeen?,
//         questionsCorrect?, confidenceBefore?, confidenceAfter?, planStatus? }
// Closes the learning loop: logs the session, updates readiness + velocity,
// and recalculates today's plan.
export async function PATCH(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    const { goalId, planStatus } = body as { goalId?: string; planStatus?: string }
    if (!goalId) return NextResponse.json({ error: 'goalId required' }, { status: 400 })

    const supabase = getSupabaseAdmin()

    // Verify ownership
    const { data: goal } = await supabase
      .from('study_goals')
      .select('id')
      .eq('id', goalId)
      .eq('user_id', auth.userId)
      .maybeSingle()
    if (!goal) return NextResponse.json({ error: 'Goal not found' }, { status: 404 })

    // If a specific block was completed, log the session
    if (body.topic && body.projectId) {
      await completeStudyBlock({
        goalId,
        userId: auth.userId,
        projectId: body.projectId,
        topic: body.topic,
        subject: body.subject ?? null,
        durationSec: body.durationSec,
        questionsSeen: body.questionsSeen,
        questionsCorrect: body.questionsCorrect,
        confidenceBefore: body.confidenceBefore,
        confidenceAfter: body.confidenceAfter,
      })
    }

    // Optionally update the whole plan's status (e.g. mark day complete)
    if (planStatus) {
      const today = new Date().toISOString().slice(0, 10)
      await supabase
        .from('daily_plans')
        .update({
          status: planStatus,
          completed_at: planStatus === 'completed' ? new Date().toISOString() : null,
        })
        .eq('goal_id', goalId)
        .eq('plan_date', today)
    }

    const readiness = await computeExamReadiness(goalId)
    return NextResponse.json({ ok: true, exam_readiness: readiness })
  } catch (err) {
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
