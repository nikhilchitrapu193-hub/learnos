// app/api/dashboard-today/route.ts
// Aggregates "what should I do today" across ALL of the user's projects:
// due reviews, next concept to learn, and the cross-project study streak.
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import { requireUser } from '@/lib/auth'
import { logError, safeMessage } from '@/lib/error-logger'

export async function GET() {
  const auth = await requireUser()
  if (!auth.ok) return auth.response

  try {
    const supabase = getSupabaseAdmin()

    // 1. Get the user's projects
    const { data: projects } = await supabase
      .from('projects')
      .select('id, name')
      .eq('user_id', auth.userId)

    const projectIds = (projects || []).map(p => p.id)
    const projectName = new Map((projects || []).map(p => [p.id, p.name]))

    if (projectIds.length === 0) {
      return NextResponse.json({
        dueReviews: [], dueCount: 0, nextConcept: null,
        studyStreak: 0, estimatedMinutes: 0, totalProjects: 0,
      })
    }

    // 2. All topic_performance rows across those projects
    const { data: topics } = await supabase
      .from('topic_performance')
      .select('project_id, topic_name, confidence_score, next_review, last_reviewed, times_reviewed')
      .in('project_id', projectIds)

    const now = new Date()
    const allTopics = topics || []

    // Due reviews = next_review in the past, grouped by project
    const dueRaw = allTopics.filter(t => t.next_review && new Date(t.next_review) <= now)
    const dueReviews = dueRaw
      .map(t => ({
        projectId: t.project_id,
        projectName: projectName.get(t.project_id) || 'Course',
        topic: t.topic_name,
        confidence: t.confidence_score || 0,
      }))
      .sort((a, b) => a.confidence - b.confidence) // weakest first
      .slice(0, 20)

    // Group due counts by project for the review-mode deep links
    const dueByProject = new Map<string, string[]>()
    for (const t of dueRaw) {
      const arr = dueByProject.get(t.project_id) || []
      if (t.topic_name) arr.push(t.topic_name)
      dueByProject.set(t.project_id, arr)
    }
    const reviewSessions = Array.from(dueByProject.entries())
      .map(([pid, topicList]) => ({
        projectId: pid,
        projectName: projectName.get(pid) || 'Course',
        topics: topicList,
        count: topicList.length,
      }))
      .filter(s => s.count > 0)
      .sort((a, b) => b.count - a.count)

    // 3. Next concept to learn = most-recently-touched project's newest weak topic
    let nextConcept: { projectId: string; projectName: string; topic: string } | null = null
    const learnable = allTopics
      .filter(t => (t.confidence_score || 0) < 80)
      .sort((a, b) => {
        const at = a.last_reviewed ? new Date(a.last_reviewed).getTime() : 0
        const bt = b.last_reviewed ? new Date(b.last_reviewed).getTime() : 0
        return bt - at
      })
    if (learnable.length > 0) {
      const t = learnable[0]
      nextConcept = {
        projectId: t.project_id,
        projectName: projectName.get(t.project_id) || 'Course',
        topic: t.topic_name,
      }
    }

    // 4. Cross-project study streak from messages + quiz activity
    const [messagesRes, quizRes] = await Promise.all([
      supabase.from('project_messages').select('created_at').in('project_id', projectIds).order('created_at', { ascending: false }).limit(500),
      supabase.from('quiz_history').select('created_at').in('project_id', projectIds).order('created_at', { ascending: false }).limit(500),
    ])
    const activityDates = [
      ...(messagesRes.data || []).map(m => m.created_at),
      ...(quizRes.data || []).map(q => q.created_at),
    ]
      .filter(Boolean)
      .map(v => new Date(v).toISOString().slice(0, 10))
    const activeDays = [...new Set(activityDates)].sort().reverse()

    let studyStreak = 0
    const cursor = new Date()
    for (const day of activeDays) {
      const expected = cursor.toISOString().slice(0, 10)
      if (day === expected) {
        studyStreak += 1
        cursor.setDate(cursor.getDate() - 1)
      } else if (studyStreak === 0) {
        cursor.setDate(cursor.getDate() - 1)
        if (day === cursor.toISOString().slice(0, 10)) {
          studyStreak += 1
          cursor.setDate(cursor.getDate() - 1)
        } else break
      } else break
    }

    // Estimate ~1.5 min per due review
    const estimatedMinutes = Math.ceil(dueReviews.length * 1.5)

    return NextResponse.json({
      dueReviews,
      dueCount: dueRaw.length,
      reviewSessions,
      nextConcept,
      studyStreak,
      estimatedMinutes,
      totalProjects: projectIds.length,
    })
  } catch (err) {
    await logError(err, { route: '/api/dashboard-today', userId: auth.userId, action: 'DASHBOARD_TODAY_FAILED' })
    return NextResponse.json({ error: safeMessage(err) }, { status: 500 })
  }
}
