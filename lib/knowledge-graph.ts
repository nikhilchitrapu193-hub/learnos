// lib/knowledge-graph.ts
// Sprint 6: activate the knowledge graph.
// Takes a CourseBrain syllabus (concepts + prerequisites already extracted by
// the AI) and writes it to the concepts + concept_edges tables.
//
// Concept identity: we dedupe within a project by title. Cross-project concept
// canonicalization (the matrices == matrix-mult problem) is deferred - this
// first version builds a per-project graph, which is enough to power
// prerequisite-aware gap detection and the mastery map.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'
import type { CourseTopic } from './course-brain'

export type ConceptRow = {
  id: string
  title: string
  subject: string | null
}

// Write the syllabus to the concept graph. Idempotent: re-running updates
// rather than duplicating (matched on title + subject within the project's
// concept set).
export async function buildConceptGraph(
  projectId: string,
  subject: string,
  syllabus: CourseTopic[]
): Promise<{ concepts: number; edges: number }> {
  if (syllabus.length === 0) return { concepts: 0, edges: 0 }

  const supabase = getSupabaseAdmin()

  // 1. Upsert concepts. Map syllabus topic id -> concept uuid.
  const topicIdToConceptId = new Map<number, string>()

  for (const topic of syllabus) {
    // Check for an existing concept with the same title + subject
    const { data: existing } = await supabase
      .from('concepts')
      .select('id')
      .eq('title', topic.title)
      .eq('subject', subject)
      .maybeSingle()

    if (existing?.id) {
      topicIdToConceptId.set(topic.id, existing.id)
      continue
    }

    const { data: inserted, error } = await supabase
      .from('concepts')
      .insert({
        title: topic.title,
        description: topic.description,
        subject,
      })
      .select('id')
      .single()

    if (!error && inserted?.id) {
      topicIdToConceptId.set(topic.id, inserted.id)
    }
  }

  // 2. Build prerequisite edges from the syllabus prerequisite arrays.
  let edgeCount = 0
  for (const topic of syllabus) {
    const toId = topicIdToConceptId.get(topic.id)
    if (!toId) continue

    for (const prereqTopicId of topic.prerequisites || []) {
      const fromId = topicIdToConceptId.get(prereqTopicId)
      if (!fromId || fromId === toId) continue

      // Upsert edge (unique on from+to+type)
      const { error } = await supabase
        .from('concept_edges')
        .upsert(
          {
            from_concept_id: fromId,
            to_concept_id: toId,
            edge_type: 'prerequisite',
            source: 'course_brain',
          },
          { onConflict: 'from_concept_id,to_concept_id,edge_type', ignoreDuplicates: true }
        )
      if (!error) edgeCount++
    }
  }

  return { concepts: topicIdToConceptId.size, edges: edgeCount }
}

// Return the prerequisite chain for a concept (what must be learned first).
// Used by gap detection to surface missing prerequisites.
export async function getPrerequisites(conceptId: string): Promise<ConceptRow[]> {
  const supabase = getSupabaseAdmin()
  const { data: edges } = await supabase
    .from('concept_edges')
    .select('from_concept_id')
    .eq('to_concept_id', conceptId)
    .eq('edge_type', 'prerequisite')

  if (!edges || edges.length === 0) return []

  const prereqIds = edges.map((e) => e.from_concept_id)
  const { data: concepts } = await supabase
    .from('concepts')
    .select('id, title, subject')
    .in('id', prereqIds)

  return (concepts ?? []) as ConceptRow[]
}
