// lib/study-planner.ts
// Goal Engine: generates and recalculates daily study plans.
//
// A goal can span MULTIPLE projects (e.g. JEE = Physics + Chemistry + Maths),
// OR a single project (CBSE Class 11 Physics = one upload).
//
// Each morning (or on recalculation after a session/missed day) this reads:
//   - The goal's time budget (weekly_minutes JSON)
//   - All linked projects' topic_performance + course_brain
//   - Concepts due for review (FSRS next_review)
//   - Coverage gaps from course_brain
// and produces today's daily_plans row with ordered blocks.
//
// The plan is always re-derived from current state, so a missed day
// or a bad quiz automatically adjusts tomorrow without manual intervention.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'
import { updateStreakForGoal } from './streak-tracker'
import { logLearningEvent } from './learning-events'

// ─── Types ────────────────────────────────────────────────────────────────────

export type WeeklyMinutes = {
  mon: number; tue: number; wed: number; thu: number
  fri: number; sat: number; sun: number
}

export type StudyBlock = {
  topic: string
  subject: string | null
  project_id: string
  est_minutes: number
  reason: string[]      // explains the choice — shown to student and parent
  priority: number      // 1=highest; used for ordering
  source: 'weak' | 'due_review' | 'new' | 'gap'
}

export type DailyPlan = {
  goal_id: string
  plan_date: string     // YYYY-MM-DD
  blocks: StudyBlock[]
  total_minutes: number
}

export type TopicRow = {
  topic_name: string
  confidence_score: number
  stability: number | null
  next_review: string | null
  times_wrong: number
  times_correct: number
  project_id: string
  subject: string | null
}

type CourseBrainRow = {
  project_id: string
  subject: string | null
  brain: {
    syllabus?: Array<{ title: string; description?: string; prerequisites?: number[] }>
  }
  coverage_gaps: string[]
}

type GoalProjectRow = {
  project_id: string
  subject: string | null
  weight: number
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function todayWeekday(): keyof WeeklyMinutes {
  const days: (keyof WeeklyMinutes)[] = ['sun','mon','tue','wed','thu','fri','sat']
  return days[new Date().getDay()]
}

export function minutesAvailableToday(weekly: WeeklyMinutes): number {
  return weekly[todayWeekday()] ?? 0
}

// Score a topic for today's plan. Higher = more urgent.
export function scoreTopic(t: TopicRow, daysRemaining: number): number {
  const weakness = 100 - (t.confidence_score ?? 50)   // 0-100, higher = weaker
  const overdue = t.next_review
    ? Math.max(0, (Date.now() - new Date(t.next_review).getTime()) / (86400000))
    : 0
  const wrongRatio = t.times_correct + t.times_wrong > 0
    ? t.times_wrong / (t.times_correct + t.times_wrong)
    : 0.5
  const urgency = daysRemaining > 0 ? Math.max(1, 100 / daysRemaining) : 10
  return (weakness * 0.4) + (overdue * 8 * 0.3) + (wrongRatio * 100 * 0.2) + (urgency * 0.1)
}

export function estimateMinutes(topic: TopicRow): number {
  // Weak topics need more time. Scale 15-40 min based on confidence.
  const conf = topic.confidence_score ?? 50
  if (conf < 30) return 40
  if (conf < 60) return 30
  if (conf < 80) return 20
  return 15
}

export function buildReasons(topic: TopicRow, daysRemaining: number): string[] {
  const reasons: string[] = []
  if ((topic.confidence_score ?? 50) < 40) reasons.push('Low mastery — needs practice')
  if (topic.times_wrong > topic.times_correct) reasons.push('More wrong than right historically')
  if (topic.next_review && new Date(topic.next_review) <= new Date()) {
    reasons.push('Due for spaced repetition review')
  }
  if (daysRemaining <= 14) reasons.push('Exam is less than 2 weeks away')
  if (reasons.length === 0) reasons.push('Scheduled for today')
  return reasons
}

// ─── Core planner ─────────────────────────────────────────────────────────────

export async function generateDailyPlan(goalId: string): Promise<DailyPlan> {
  const supabase = getSupabaseAdmin()
  const today = new Date().toISOString().slice(0, 10)

  // 1. Load the goal
  const { data: goal, error: goalErr } = await supabase
    .from('study_goals')
    .select('id, exam_date, weekly_minutes, status')
    .eq('id', goalId)
    .single()
  if (goalErr || !goal) throw new Error('Goal not found: ' + goalId)

  const weekly = (goal.weekly_minutes ?? {
    mon:60, tue:60, wed:60, thu:60, fri:60, sat:60, sun:60
  }) as WeeklyMinutes
  const budgetMinutes = minutesAvailableToday(weekly)

  // If no time budgeted today, return empty plan
  if (budgetMinutes === 0) {
    return { goal_id: goalId, plan_date: today, blocks: [], total_minutes: 0 }
  }

  const examDate = goal.exam_date ? new Date(goal.exam_date) : null
  const daysRemaining = examDate
    ? Math.max(0, Math.ceil((examDate.getTime() - Date.now()) / 86400000))
    : 365

  // 2. Load all linked projects for this goal
  const { data: goalProjects } = await supabase
    .from('goal_projects')
    .select('project_id, subject, weight')
    .eq('goal_id', goalId)

  if (!goalProjects || goalProjects.length === 0) {
    return { goal_id: goalId, plan_date: today, blocks: [], total_minutes: 0 }
  }

  const projectIds = goalProjects.map((gp: GoalProjectRow) => gp.project_id)
  const projectSubjectMap = new Map<string, string | null>(
    goalProjects.map((gp: GoalProjectRow) => [gp.project_id, gp.subject])
  )
  const projectWeightMap = new Map<string, number>(
    goalProjects.map((gp: GoalProjectRow) => [gp.project_id, gp.weight ?? 1.0])
  )

  // 3. Load topic performance across ALL linked projects
  const { data: topics } = await supabase
    .from('topic_performance')
    .select('topic_name, confidence_score, stability, next_review, times_wrong, times_correct, project_id')
    .in('project_id', projectIds)

  // 4. Load course brains for gap topics
  const { data: brains } = await supabase
    .from('course_brain')
    .select('project_id, subject, brain, coverage_gaps')
    .in('project_id', projectIds)

  const allTopics: TopicRow[] = (topics ?? []).map(t => ({
    ...t,
    subject: projectSubjectMap.get(t.project_id) ?? null,
  }))

  // 5. Score and rank topics
  const scored = allTopics.map(t => ({
    topic: t,
    score: scoreTopic(t, daysRemaining) * (projectWeightMap.get(t.project_id) ?? 1.0),
    isDueReview: !!t.next_review && new Date(t.next_review) <= new Date(),
    isWeak: (t.confidence_score ?? 50) < 50,
  })).sort((a, b) => b.score - a.score)

  // 6. Greedy fill: add blocks until budget is consumed
  const blocks: StudyBlock[] = []
  let minutesUsed = 0
  let priority = 1

  for (const { topic: t, isDueReview, isWeak } of scored) {
    if (minutesUsed >= budgetMinutes) break
    const est = Math.min(estimateMinutes(t), budgetMinutes - minutesUsed)
    if (est < 10) break  // don't add blocks under 10 min — not worth it

    blocks.push({
      topic: t.topic_name,
      subject: t.subject,
      project_id: t.project_id,
      est_minutes: est,
      reason: buildReasons(t, daysRemaining),
      priority,
      source: isDueReview ? 'due_review' : isWeak ? 'weak' : 'new',
    })
    minutesUsed += est
    priority++
  }

  // 7. Fill remaining time with gap topics from course_brain
  for (const brain of (brains ?? []) as CourseBrainRow[]) {
    if (minutesUsed >= budgetMinutes) break
    const gaps = brain.coverage_gaps ?? []
    for (const gap of gaps) {
      if (minutesUsed >= budgetMinutes) break
      // Only add if not already in plan
      if (blocks.some(b => b.topic.toLowerCase() === gap.toLowerCase())) continue
      const est = Math.min(20, budgetMinutes - minutesUsed)
      if (est < 10) break
      blocks.push({
        topic: gap,
        subject: projectSubjectMap.get(brain.project_id) ?? null,
        project_id: brain.project_id,
        est_minutes: est,
        reason: ['Coverage gap detected — not in your materials yet'],
        priority,
        source: 'gap',
      })
      minutesUsed += est
      priority++
    }
  }

  return {
    goal_id: goalId,
    plan_date: today,
    blocks,
    total_minutes: minutesUsed,
  }
}

// ─── Persist the plan ─────────────────────────────────────────────────────────
// Upserts today's plan (re-runs overwrite with incremented version).
export async function upsertDailyPlan(plan: DailyPlan): Promise<void> {
  const supabase = getSupabaseAdmin()

  // Get existing version
  const { data: existing } = await supabase
    .from('daily_plans')
    .select('plan_version')
    .eq('goal_id', plan.goal_id)
    .eq('plan_date', plan.plan_date)
    .maybeSingle()

  await supabase.from('daily_plans').upsert({
    goal_id: plan.goal_id,
    plan_date: plan.plan_date,
    blocks: plan.blocks,
    total_minutes: plan.total_minutes,
    status: 'pending',
    plan_version: (existing?.plan_version ?? 0) + 1,
    generated_at: new Date().toISOString(),
  }, { onConflict: 'goal_id,plan_date' })
}

// ─── Knowledge velocity ───────────────────────────────────────────────────────
// "Concepts mastered per day" — rolling 7-day trend from topic_performance.
// Returns a number (can be 0 if no data yet).
export async function getKnowledgeVelocity(
  goalId: string,
  projectIds: string[]
): Promise<number> {
  if (projectIds.length === 0) return 0
  const supabase = getSupabaseAdmin()
  const since = new Date(Date.now() - 7 * 86400000).toISOString()

  const { data } = await supabase
    .from('topic_performance')
    .select('confidence_score, updated_at')
    .in('project_id', projectIds)
    .gte('updated_at', since)
    .gte('confidence_score', 75) // "mastered" = 75%+ confidence

  const mastered = (data ?? []).length
  return Math.round((mastered / 7) * 10) / 10  // per day, 1dp
}

// ─── Exam readiness ───────────────────────────────────────────────────────────
// Honest readiness score: average topic mastery across all linked projects,
// scaled by how much of the syllabus has been touched at all.
// Returns 0-100. Never a fake projection — just current measured mastery.
export async function computeExamReadiness(goalId: string): Promise<number> {
  const supabase = getSupabaseAdmin()

  const { data: goalProjects } = await supabase
    .from('goal_projects')
    .select('project_id')
    .eq('goal_id', goalId)
  if (!goalProjects || goalProjects.length === 0) return 0

  const projectIds = goalProjects.map((gp: { project_id: string }) => gp.project_id)

  // Average confidence across all topics that have been studied
  const { data: topics } = await supabase
    .from('topic_performance')
    .select('confidence_score')
    .in('project_id', projectIds)

  if (!topics || topics.length === 0) return 0

  const avgMastery =
    topics.reduce((s, t) => s + (t.confidence_score ?? 0), 0) / topics.length

  // Scale by syllabus coverage: how many of the known topics have any data.
  // Pull total known topics from course_brain to avoid over-reporting when
  // only a few topics have been practised.
  const { data: brains } = await supabase
    .from('course_brain')
    .select('total_topics')
    .in('project_id', projectIds)

  const totalKnownTopics = (brains ?? []).reduce(
    (s, b) => s + (b.total_topics ?? 0), 0
  )

  let readiness = avgMastery
  if (totalKnownTopics > 0) {
    const coverage = Math.min(1, topics.length / totalKnownTopics)
    // Weight: mastery matters most, but untouched syllabus drags readiness down
    readiness = avgMastery * (0.6 + 0.4 * coverage)
  }

  return Math.max(0, Math.min(100, Math.round(readiness)))
}

// ─── Complete a study block ───────────────────────────────────────────────────
// Called when a student finishes a block: logs the session, marks the plan
// block done, updates readiness + velocity, and recalculates.
export async function completeStudyBlock(params: {
  goalId: string
  userId: string
  projectId: string
  topic: string
  subject?: string | null
  durationSec?: number
  questionsSeen?: number
  questionsCorrect?: number
  confidenceBefore?: number | null
  confidenceAfter?: number | null
}): Promise<void> {
  const supabase = getSupabaseAdmin()
  const today = new Date().toISOString().slice(0, 10)

  // Anti-gaming: all correct but under 30s total → flag as too fast
  const tooFast =
    (params.durationSec ?? 999) < 30 &&
    (params.questionsSeen ?? 0) > 0 &&
    (params.questionsCorrect ?? 0) === (params.questionsSeen ?? 0)

  // 1. Log the session
  await supabase.from('study_sessions').insert({
    goal_id: params.goalId,
    project_id: params.projectId,
    user_id: params.userId,
    plan_date: today,
    topic: params.topic,
    subject: params.subject ?? null,
    ended_at: new Date().toISOString(),
    duration_sec: params.durationSec ?? null,
    questions_seen: params.questionsSeen ?? 0,
    questions_correct: params.questionsCorrect ?? 0,
    confidence_before: params.confidenceBefore ?? null,
    confidence_after: params.confidenceAfter ?? null,
    too_fast_flag: tooFast,
  })

  // 2. Update readiness + velocity on the goal
  const readiness = await computeExamReadiness(params.goalId)
  const { data: goalProjects } = await supabase
    .from('goal_projects')
    .select('project_id')
    .eq('goal_id', params.goalId)
  const projectIds = (goalProjects ?? []).map((gp: { project_id: string }) => gp.project_id)
  const velocity = await getKnowledgeVelocity(params.goalId, projectIds)

  await supabase
    .from('study_goals')
    .update({
      exam_readiness: readiness,
      knowledge_velocity: velocity,
      updated_at: new Date().toISOString(),
    })
    .eq('id', params.goalId)

  // 3. Recalculate today's plan from new state
  try {
    const plan = await generateDailyPlan(params.goalId)
    await upsertDailyPlan(plan)
  } catch {
    // non-fatal
  }

  // 4. Update streak (non-fatal, fire-and-forget)
  updateStreakForGoal(params.goalId).catch(() => {})

  // 5. Log learning event (non-fatal)
  logLearningEvent({
    userId: params.userId,
    projectId: params.projectId,
    goalId: params.goalId,
    eventType: tooFast ? 'session_too_fast' : 'plan_block_completed',
    topic: params.topic,
    subject: params.subject ?? null,
    metadata: {
      questions_seen: params.questionsSeen ?? 0,
      questions_correct: params.questionsCorrect ?? 0,
      duration_sec: params.durationSec ?? null,
    },
  }).catch(() => {})
}

// ─── Recalculate goals linked to a project ────────────────────────────────────
// Called (fire-and-forget) from the quiz route after a topic's mastery changes,
// so any goal that includes this project gets fresh readiness + plan.
export async function recalcGoalsForProject(projectId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { data: links } = await supabase
    .from('goal_projects')
    .select('goal_id')
    .eq('project_id', projectId)

  const goalIds = [...new Set((links ?? []).map((l: { goal_id: string }) => l.goal_id))]
  for (const goalId of goalIds) {
    try {
      const readiness = await computeExamReadiness(goalId)
      const { data: gp } = await supabase
        .from('goal_projects').select('project_id').eq('goal_id', goalId)
      const projectIds = (gp ?? []).map((g: { project_id: string }) => g.project_id)
      const velocity = await getKnowledgeVelocity(goalId, projectIds)
      await supabase.from('study_goals')
        .update({ exam_readiness: readiness, knowledge_velocity: velocity, updated_at: new Date().toISOString() })
        .eq('id', goalId)
      const plan = await generateDailyPlan(goalId)
      await upsertDailyPlan(plan)
    } catch {
      // non-fatal
    }
  }
}

// ─── Recalculate after session ends ───────────────────────────────────────────
// Called from the project-chat route after each completed session.
// Re-generates today's plan so missed topics are rescheduled.
export async function recalculatePlanForUser(userId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { data: goals } = await supabase
    .from('study_goals')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'active')

  for (const goal of goals ?? []) {
    try {
      const readiness = await computeExamReadiness(goal.id)
      await supabase.from('study_goals')
        .update({ exam_readiness: readiness, updated_at: new Date().toISOString() })
        .eq('id', goal.id)
      const plan = await generateDailyPlan(goal.id)
      await upsertDailyPlan(plan)
    } catch {
      // Never crash a session over planner failure
    }
  }
}
