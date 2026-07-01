// lib/streak-tracker.ts
// Maintains the study streak on study_goals.
// Called after any study session completes.
// Streak = consecutive days with at least one completed plan block or quiz.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'

export async function updateStreakForGoal(goalId: string): Promise<void> {
  try {
    const supabase = getSupabaseAdmin()

    // Get the last 60 days of study_sessions for this goal
    const since = new Date(Date.now() - 60 * 86400000).toISOString()
    const { data: sessions } = await supabase
      .from('study_sessions')
      .select('plan_date')
      .eq('goal_id', goalId)
      .gte('started_at', since)

    const activeDates = [...new Set(
      (sessions ?? []).map(s => s.plan_date as string).filter(Boolean)
    )].sort().reverse()

    let streak = 0
    const cursor = new Date()
    for (const dateStr of activeDates) {
      const expected = cursor.toISOString().slice(0, 10)
      if (dateStr === expected) {
        streak++
        cursor.setDate(cursor.getDate() - 1)
      } else if (streak === 0) {
        // Allow a gap of one day before streak starts
        cursor.setDate(cursor.getDate() - 1)
        if (dateStr === cursor.toISOString().slice(0, 10)) {
          streak++
          cursor.setDate(cursor.getDate() - 1)
        } else break
      } else break
    }

    const today = new Date().toISOString().slice(0, 10)

    // Only update if we have a session today
    const studiedToday = activeDates[0] === today

    // Read existing longest streak
    const { data: goal } = await supabase
      .from('study_goals')
      .select('longest_streak')
      .eq('id', goalId)
      .maybeSingle()

    const longest = Math.max(goal?.longest_streak ?? 0, streak)

    await supabase.from('study_goals').update({
      current_streak: streak,
      longest_streak: longest,
      last_active_date: studiedToday ? today : undefined,
      updated_at: new Date().toISOString(),
    }).eq('id', goalId)
  } catch {
    // Non-fatal
  }
}
