// lib/learner-profile.ts
import { getSupabaseAdmin } from './supabase-admin'

export type LearnerProfile = {
  id: string
  project_id: string
  learning_style: 'visual' | 'example-first' | 'text-heavy' | 'analogy-based' | 'balanced'
  pace: 'fast' | 'standard' | 'slow'
  dyslexia_mode: boolean
  interest_anchors: string[]
  weak_patterns: string[]
  memory_hooks: { topic: string; hook: string }[]
  total_sessions: number
  detected_level?: 'complete_beginner' | 'beginner' | 'intermediate' | 'advanced' | null
  self_reported_level?: string | null
  exam_goal?: string | null
  exam_date?: string | null
  background?: string | null
}

export const DEFAULT_PROFILE: Omit<LearnerProfile, 'id' | 'project_id'> = {
  learning_style: 'balanced',
  pace: 'standard',
  dyslexia_mode: false,
  interest_anchors: [],
  weak_patterns: [],
  memory_hooks: [],
  total_sessions: 0,
}

export async function getLearnerProfile(projectId: string): Promise<LearnerProfile> {
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase
    .from('learner_profiles')
    .select('*')
    .eq('project_id', projectId)
    .single()

  if (error || !data) {
    // Create default profile on first use
    const { data: created } = await supabase
      .from('learner_profiles')
      .insert({ project_id: projectId, ...DEFAULT_PROFILE })
      .select()
      .single()

    return created as LearnerProfile
  }

  return data as LearnerProfile
}

export async function updateLearnerProfile(
  projectId: string,
  updates: Partial<Omit<LearnerProfile, 'id' | 'project_id'>>
): Promise<LearnerProfile> {
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase
    .from('learner_profiles')
    .upsert({
      project_id: projectId,
      ...updates,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'project_id' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as LearnerProfile
}

export async function incrementSession(projectId: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const profile = await getLearnerProfile(projectId)

  await supabase
    .from('learner_profiles')
    .update({
      total_sessions: (profile.total_sessions || 0) + 1,
      updated_at: new Date().toISOString(),
    })
    .eq('project_id', projectId)
}

export async function addMemoryHook(
  projectId: string,
  topic: string,
  hook: string
): Promise<void> {
  const profile = await getLearnerProfile(projectId)
  const existing = profile.memory_hooks || []

  // Don't duplicate hooks for the same topic
  const updated = [
    ...existing.filter((h: any) => h.topic !== topic),
    { topic, hook },
  ].slice(-20) // Keep last 20 hooks

  await updateLearnerProfile(projectId, { memory_hooks: updated })
}

export async function addInterestAnchor(
  projectId: string,
  interest: string
): Promise<void> {
  const profile = await getLearnerProfile(projectId)
  const existing = profile.interest_anchors || []

  if (!existing.includes(interest)) {
    await updateLearnerProfile(projectId, {
      interest_anchors: [...existing, interest].slice(-10),
    })
  }
}

// Builds a text summary of the profile for use in prompts
export function profileToPromptContext(profile: LearnerProfile): string {
  const parts: string[] = []

  if (profile.dyslexia_mode) {
    parts.push('IMPORTANT: This student has dyslexia. Use short sentences. Bold key terms. Use bullet points. Give concrete examples BEFORE abstract definitions. Avoid dense paragraphs.')
  }

  if (profile.pace === 'slow') {
    parts.push('Teaching pace: slow and thorough. Explain one concept at a time. Check understanding before moving on.')
  } else if (profile.pace === 'fast') {
    parts.push('Teaching pace: fast. Student learns quickly. Skip basic definitions. Go deeper.')
  }

  if (profile.learning_style === 'visual') {
    parts.push('Learning style: visual. Use diagrams described in text, flowcharts in words, spatial metaphors.')
  } else if (profile.learning_style === 'example-first') {
    parts.push('Learning style: example-first. Always give a concrete example BEFORE explaining the rule.')
  } else if (profile.learning_style === 'analogy-based') {
    parts.push('Learning style: analogy-based. Use real-world comparisons to explain abstract concepts.')
  }

  if (profile.interest_anchors?.length > 0) {
    parts.push(`Student is interested in: ${profile.interest_anchors.join(', ')}. Use these domains for examples when possible.`)
  }

  if (profile.weak_patterns?.length > 0) {
    parts.push(`Student repeatedly struggles with: ${profile.weak_patterns.join(', ')}. Be extra careful and thorough on these topics.`)
  }

  if (profile.memory_hooks?.length > 0) {
    const recent = profile.memory_hooks.slice(-3)
    parts.push(`Memory hooks that worked before: ${recent.map((h: any) => `"${h.topic}: ${h.hook}"`).join('; ')}. Build on these.`)
  }

  return parts.join('\n')
}
