// lib/learning-events.ts
// Structured event log. Fire-and-forget from every meaningful action.
// Data is stored now; used for personalization + teaching-graph in later phases.
// Never throws — learning events must never break user-facing flows.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'

export type LearningEventType =
  | 'lesson_started' | 'lesson_completed'
  | 'quiz_passed' | 'quiz_failed'
  | 'hint_requested' | 'analogy_requested'
  | 'flashcard_rated' | 'plan_block_started'
  | 'plan_block_completed' | 'session_too_fast'
  | 'daily_plan_generated' | 'goal_created' | 'goal_edited'

export async function logLearningEvent(params: {
  userId: string
  projectId: string
  goalId?: string | null
  eventType: LearningEventType
  topic?: string | null
  subject?: string | null
  metadata?: Record<string, unknown>
}): Promise<void> {
  try {
    const supabase = getSupabaseAdmin()
    await supabase.from('learning_events').insert({
      user_id: params.userId,
      project_id: params.projectId,
      goal_id: params.goalId ?? null,
      event_type: params.eventType,
      topic: params.topic ?? null,
      subject: params.subject ?? null,
      metadata: params.metadata ?? {},
    })
  } catch {
    // Never break the caller over event logging
  }
}
