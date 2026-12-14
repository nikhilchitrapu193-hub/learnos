// lib/knowledge-genome.ts  ← REPLACE existing file
// Knowledge Genome — read layer for LearnOS runtime.
// Works with the actual DB schema (concepts table extended, two new tables).
// Called by tutor, gap analysis, and study planner.
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'

// ── Types ──────────────────────────────────────────────────────────────────

export type ConceptKind =
  | 'concept' | 'skill' | 'principle' | 'procedure'
  | 'misconception' | 'representation' | 'cultural'
  | 'agent' | 'taxonomy' | 'UNCLEAR'

export type EdgeTier =
  | 'EXPLICIT'
  | 'CURRICULUM_INFERRED'
  | 'PEDAGOGICAL_HYPOTHESIS'

export type RelationshipType =
  | 'prerequisite' | 'leads_to' | 'sequential'
  | 'has_component' | 'is_type_of'

export type Concept = {
  id: string
  concept_id: string | null
  canonical_name: string | null
  title: string           // original column — still used by knowledge-graph.ts
  aliases: string[]
  kind: ConceptKind
  subject_domain: string | null
  subject: string | null
}

export type ConceptTreatment = {
  id: string
  concept_id: string
  curriculum: string
  grade: number | null
  chapter_ref: string | null
  section_ref: string | null
  definition: string | null
  expected_depth: string | null
  bloom_level: string | null
  difficulty: string | null
  estimated_study_minutes: number | null
  status: string
}

export type ConceptEdge = {
  id: string
  from_concept_id: string
  to_concept_id: string
  edge_type: string                        // original column (legacy)
  relationship_type: RelationshipType | null  // semantic relation
  edge_tier: EdgeTier | null                  // evidence tier
  context: string | null
  and_group_id: string | null
  confidence: number | null
  review_status: string | null
}

export type SourceClaim = {
  id: string
  treatment_id: string
  claim_text: string
  source_document: string
  source_section: string | null
  verbatim_span: string
  review_status: string
}

// ── Find concept ───────────────────────────────────────────────────────────

export async function findConcept(
  nameOrAlias: string
): Promise<Concept | null> {
  try {
    const supabase = getSupabaseAdmin()

    // Try canonical_name first
    const { data: byCanonical } = await supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, title, aliases, kind, subject_domain, subject')
      .ilike('canonical_name', nameOrAlias)
      .limit(1)
      .maybeSingle()
    if (byCanonical) return byCanonical as Concept

    // Try original title column
    const { data: byTitle } = await supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, title, aliases, kind, subject_domain, subject')
      .ilike('title', nameOrAlias)
      .limit(1)
      .maybeSingle()
    if (byTitle) return byTitle as Concept

    return null
  } catch { return null }
}

// ── Get grade-appropriate treatment ───────────────────────────────────────

export async function getTreatment(
  conceptId: string,
  grade?: number,
  curriculum = 'NCERT'
): Promise<ConceptTreatment | null> {
  try {
    const supabase = getSupabaseAdmin()

    if (grade) {
      const { data } = await supabase
        .from('concept_treatments')
        .select('*')
        .eq('concept_id', conceptId)
        .eq('curriculum', curriculum)
        .eq('grade', grade)
        .maybeSingle()
      if (data) return data as ConceptTreatment
    }

    const { data } = await supabase
      .from('concept_treatments')
      .select('*')
      .eq('concept_id', conceptId)
      .order('grade', { ascending: true })
      .limit(1)
      .maybeSingle()

    return (data ?? null) as ConceptTreatment | null
  } catch { return null }
}

// ── Get prerequisites ──────────────────────────────────────────────────────

export async function getPrerequisites(
  conceptId: string,
  context?: string
): Promise<{ simple: Concept[]; andGroups: Concept[][] }> {
  try {
    const supabase = getSupabaseAdmin()

    let q = supabase
      .from('concept_edges')
      .select('from_concept_id, and_group_id, relationship_type, edge_tier, confidence')
      .eq('to_concept_id', conceptId)
      // CRITICAL: only prerequisite relations. Without this filter,
      // sequential / has_component / is_type_of edges are wrongly
      // treated as prerequisites by gap detection and the planner.
      .eq('relationship_type', 'prerequisite')

    // Only use approved edges if review_status column exists (it does now)
    q = q.in('review_status', ['approved', 'unreviewed'])

    const { data: edges } = await q
    if (!edges || edges.length === 0) return { simple: [], andGroups: [] }

    const allIds = [...new Set(edges.map((e: any) => e.from_concept_id))]
    const { data: concepts } = await supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, title, aliases, kind, subject_domain, subject')
      .in('id', allIds)

    const conceptMap = new Map<string, Concept>(
      (concepts ?? []).map((c: any) => [c.id, c as Concept])
    )

    const simple: Concept[] = []
    const grouped = new Map<string, Concept[]>()

    for (const edge of edges as any[]) {
      const concept = conceptMap.get(edge.from_concept_id)
      if (!concept) continue
      if (!edge.and_group_id) {
        simple.push(concept)
      } else {
        const group = grouped.get(edge.and_group_id) ?? []
        group.push(concept)
        grouped.set(edge.and_group_id, group)
      }
    }

    return { simple, andGroups: Array.from(grouped.values()) }
  } catch { return { simple: [], andGroups: [] } }
}

// ── Get provenance claims ──────────────────────────────────────────────────

export async function getClaims(treatmentId: string): Promise<SourceClaim[]> {
  try {
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('concept_source_claims')
      .select('id, treatment_id, claim_text, source_document, source_section, verbatim_span, review_status')
      .eq('treatment_id', treatmentId)
      .order('created_at')

    return (data ?? []) as SourceClaim[]
  } catch { return [] }
}

// ── The three "why" questions ──────────────────────────────────────────────
// Core provenance guarantee: every tutor decision traceable to stored rows.

export async function explainDecision(
  conceptName: string,
  grade?: number
): Promise<{
  why_true: string[]
  prerequisite_chain: string[]
  data_sources: string[]
}> {
  try {
    const concept = await findConcept(conceptName)
    if (!concept) return { why_true: [], prerequisite_chain: [], data_sources: [] }

    const treatment = await getTreatment(concept.id, grade)
    const claims = treatment ? await getClaims(treatment.id) : []
    const { simple: prereqs } = await getPrerequisites(concept.id)

    return {
      why_true: claims.map(c => `"${c.verbatim_span}" — ${c.source_document}`),
      prerequisite_chain: prereqs.map(p => p.canonical_name ?? p.title),
      data_sources: [...new Set(claims.map(c => c.source_document))],
    }
  } catch { return { why_true: [], prerequisite_chain: [], data_sources: [] } }
}

// ── Get misconceptions for a concept ──────────────────────────────────────

export async function getMisconceptions(conceptName: string): Promise<Concept[]> {
  try {
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, title, aliases, kind, subject_domain, subject')
      .eq('kind', 'misconception')

    if (!data || data.length === 0) return []

    // Return misconceptions that mention this concept in aliases or canonical_name
    const lower = conceptName.toLowerCase()
    return (data as Concept[]).filter(c =>
      (c.canonical_name ?? '').toLowerCase().includes(lower) ||
      (c.aliases ?? []).some(a => a.toLowerCase().includes(lower))
    )
  } catch { return [] }
}

// ── Get all concepts for a subject + grade (for study planning) ────────────

export async function getConceptsForGrade(
  subjectDomain: string,
  grade: number,
  curriculum = 'NCERT'
): Promise<Array<Concept & { treatment: ConceptTreatment | null }>> {
  try {
    const supabase = getSupabaseAdmin()

    const { data: treatments } = await supabase
      .from('concept_treatments')
      .select('*, concepts(id, concept_id, canonical_name, title, aliases, kind, subject_domain, subject)')
      .eq('curriculum', curriculum)
      .eq('grade', grade)
      .order('created_at')

    if (!treatments) return []

    return treatments.map((t: any) => ({
      ...t.concepts,
      treatment: { ...t, concepts: undefined },
    }))
  } catch { return [] }
}

// ---------------------------------------------------------------------------
// getApprovedTeachingEntry() - fetches a pre-authored teaching entry for a
// concept from the teaching library. Returns null if none is servable.
//
// Serving threshold (locked decision, 2026-07): an entry is served once it has
// passed the AI expert panel (ai_expert_reviewed) or a human teacher
// (human_approved), AND it is in the current syllabus. Draft, ai_reviewed,
// needs_human and rejected entries never reach a student.
// The same rule is used by the lesson pages (lib/learn.ts).
// ---------------------------------------------------------------------------
export const SERVABLE_REVIEW_STATUSES = ['ai_expert_reviewed', 'human_approved'] as const

export type TeachingEntry = {
  concept_id: string
  canonical_name: string
  hook: string | null
  ncert_definition: string
  ncert_span: string
  ncert_source: string
  plain_explanation: string
  worked_example: string
  common_mistake: string | null
  why_it_matters: string | null
  attempt_prompt: string | null
  attempt_answer: string | null
  attempt_hint_ladder: string[] | null
  review_status: string
}

export async function getApprovedTeachingEntry(
  conceptId: string,
): Promise<TeachingEntry | null> {
  try {
    if (!conceptId) return null
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('concept_teaching_entries')
      .select(
        'concept_id, canonical_name, hook, ncert_definition, ncert_span, ncert_source, ' +
          'plain_explanation, worked_example, common_mistake, why_it_matters, ' +
          'attempt_prompt, attempt_answer, attempt_hint_ladder, review_status',
      )
      .eq('concept_id', conceptId)
      .in('review_status', [...SERVABLE_REVIEW_STATUSES])
      .eq('in_current_syllabus', true)
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle()
    return (data as unknown as TeachingEntry) ?? null
  } catch {
    return null
  }
}
