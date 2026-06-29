// lib/teaching-graph.ts
// Sprint 6: Teaching Graph signal collection.
// Records one row per explanation delivered so that, over time, LearnOS can
// learn which teaching methods produce the best retention for which learners.
// Writes to the teaching_events table (already created in Supabase).
//
// The retention_7d / retention_30d columns are filled later by a background
// job; this module only records the delivery-time signal.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'

export type TeachingMethod =
  | 'analogy'
  | 'worked_example'
  | 'definition_first'
  | 'example_first'
  | 'visual_description'
  | 'story'
  | 'socratic'
  | 'default'

// Detect which teaching method an AI response primarily used.
// Heuristic, cheap, runs on every response. Defaults to 'default'.
export function detectTeachingMethod(response: string): {
  method: TeachingMethod
  analogyDomain: string | null
} {
  const text = response.toLowerCase()

  // Analogy detection + domain extraction
  const analogyMatch = response.match(/think of (?:it |this |a )?(?:like |as )?(?:an? )?([a-z\s]{3,30})/i)
  if (/think of .{0,30}(like|as)|imagine|analogy|similar to|just like a/i.test(text)) {
    return {
      method: 'analogy',
      analogyDomain: analogyMatch?.[1]?.trim().split(' ').slice(0, 2).join(' ') ?? null,
    }
  }
  if (/for example|worked example|step 1|step one|let's solve|here's how/i.test(text)) {
    return { method: 'worked_example', analogyDomain: null }
  }
  if (/is defined as|definition:|refers to|means that/i.test(text)) {
    return { method: 'definition_first', analogyDomain: null }
  }
  if (/visualis|diagram|picture|imagine a|looks like/i.test(text)) {
    return { method: 'visual_description', analogyDomain: null }
  }
  if (/\?$|why do you think|what would happen|can you/i.test(text.slice(-200))) {
    return { method: 'socratic', analogyDomain: null }
  }
  return { method: 'default', analogyDomain: null }
}

export type TeachingEventInput = {
  userId: string
  projectId: string
  topic: string | null
  response: string
  confidenceBefore?: number | null
}

// Record a teaching event. Never throws - teaching-graph collection must never
// break the chat flow.
export async function logTeachingEvent(input: TeachingEventInput): Promise<void> {
  try {
    if (!input.response || input.response.length < 40) return

    const { method, analogyDomain } = detectTeachingMethod(input.response)
    const supabase = getSupabaseAdmin()

    await supabase.from('teaching_events').insert({
      user_id: input.userId,
      project_id: input.projectId,
      concept_id: null, // linked later when concept canonicalization lands
      teaching_method: method,
      analogy_domain: analogyDomain,
      explanation_len: input.response.length,
      confidence_before: input.confidenceBefore ?? null,
    })
  } catch {
    // Silent - never break chat over telemetry
  }
}
