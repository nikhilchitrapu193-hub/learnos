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

// Reserved slot for the future teaching-policy engine. When LearnOS starts
// generating candidate teaching actions, the caller records them here so the
// decision context is never lost (it cannot be reconstructed after the fact).
// Until that engine exists, this stays null — no speculative event ontology.
export type DecisionContext = {
  candidate_actions?: string[]        // options the system considered
  chosen_action?: string              // what it picked
  selection_reason?: string           // why (one line)
  policy_version?: string             // which policy/prompt produced it
  state_snapshot?: Record<string, unknown>  // minimal learner-state summary
}

export async function logLearningEvent(params: {
  userId: string
  projectId: string
  goalId?: string | null
  eventType: LearningEventType
  topic?: string | null
  subject?: string | null
  metadata?: Record<string, unknown>
  decisionContext?: DecisionContext | null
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
      decision_context: params.decisionContext ?? null,
    })
  } catch {
    // Never break the caller over event logging
  }
}
