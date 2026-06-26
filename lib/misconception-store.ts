// lib/misconception-store.ts
// Sprint 3: extract the specific wrong mental model named by the AI tutor
// and store it in topic_performance.wrong_questions JSONB.
// The orchestrator already prompts the AI to name misconceptions explicitly.
// This module reads the AI response text and writes the finding to the DB.
// No new DB columns needed - wrong_questions JSONB already exists.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'

export type Misconception = {
  text: string
  detected_at: string
  topic: string
}

// Patterns the orchestrator uses when naming a misconception.
// Examples from the prompt:
//   "It sounds like you're thinking X, but actually Y"
//   "The wrong mental model here is..."
//   "You seem to believe that..."
const MISCONCEPTION_PATTERNS = [
  /it sounds like you[''']?re thinking ([^.!?]{10,120})/i,
  /the (?:specific )?wrong mental model (?:here )?is[:\s]+([^.!?]{10,120})/i,
  /you seem to believe (?:that )?([^.!?]{10,120})/i,
  /common misconception[:\s]+([^.!?]{10,120})/i,
  /you(?:'re| are) confusing ([^.!?]{10,120})/i,
  /mistake here is (?:thinking )?([^.!?]{10,120})/i,
]

export function extractMisconception(aiResponse: string, topic: string): Misconception | null {
  for (const pattern of MISCONCEPTION_PATTERNS) {
    const match = aiResponse.match(pattern)
    if (match && match[1]) {
      return {
        text: match[1].trim().slice(0, 200),
        detected_at: new Date().toISOString(),
        topic,
      }
    }
  }
  return null
}

export async function storeMisconception(
  projectId: string,
  topic: string,
  misconception: Misconception
): Promise<void> {
  const supabase = getSupabaseAdmin()

  // Fetch existing wrong_questions for this topic
  const { data: existing } = await supabase
    .from('topic_performance')
    .select('wrong_questions')
    .eq('project_id', projectId)
    .eq('topic_name', topic)
    .maybeSingle()

  if (!existing) return // no topic row yet - skip

  const current: Misconception[] = Array.isArray(existing.wrong_questions)
    ? existing.wrong_questions
    : []

  // Avoid duplicates - skip if same misconception text already stored
  const alreadyStored = current.some(m =>
    typeof m === 'object' && m.text &&
    m.text.toLowerCase().slice(0, 60) === misconception.text.toLowerCase().slice(0, 60)
  )
  if (alreadyStored) return

  // Keep last 10 misconceptions per topic
  const updated = [...current, misconception].slice(-10)

  await supabase
    .from('topic_performance')
    .update({ wrong_questions: updated })
    .eq('project_id', projectId)
    .eq('topic_name', topic)
}

// Call this after each chat response to check for and store misconceptions
export async function maybeStoreMisconception(
  projectId: string,
  topic: string | null,
  aiResponse: string
): Promise<void> {
  if (!topic || !aiResponse) return
  try {
    const misconception = extractMisconception(aiResponse, topic)
    if (misconception) {
      await storeMisconception(projectId, topic, misconception)
    }
  } catch {
    // Never let misconception storage crash the chat
  }
}
