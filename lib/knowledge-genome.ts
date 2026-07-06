// lib/knowledge-genome.ts
// Knowledge Genome — read layer for the LearnOS runtime.
// The four Genome tables (concepts, concept_treatments, concept_edges,
// concept_source_claims) are written by the OFFLINE extraction pipeline
// (knowledge/scripts/extract.mjs). This file is the SERVER-SIDE read
// interface used by the tutor, gap analysis, and study planner.
//
// Contract v1 — earned from NCERT Class 6 Maths Chapter 7 (Fractions).
// Schema decisions: A1→CHANGE (8-value kind enum), A5→CHANGE (misconception
// as first-class node), A3→RESERVE (and_group_id hyperedge column).
import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'

// ── Types ──────────────────────────────────────────────────────────────────

export type ConceptKind =
  | 'concept' | 'skill' | 'principle' | 'procedure'
  | 'misconception' | 'representation' | 'cultural' | 'UNCLEAR'

export type EdgeType =
  | 'EXPLICIT'               // source document directly states dependency
  | 'CURRICULUM_INFERRED'    // sequence implies dependency
  | 'PEDAGOGICAL_HYPOTHESIS' // LearnOS believes A before B helps

export type Concept = {
  id: string
  concept_id: string      // e.g. MATH-FRAC-001
  canonical_name: string
  aliases: string[]
  kind: ConceptKind
  subject_domain: string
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
  edge_type: EdgeType
  context: string | null
  and_group_id: string | null
  confidence: number
  review_status: string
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

// ── Read helpers ───────────────────────────────────────────────────────────

/**
 * Look up a concept by canonical name or alias.
 * Returns null if not found — never throws.
 */
export async function findConcept(
  nameOrAlias: string,
  subjectDomain?: string
): Promise<Concept | null> {
  try {
    const supabase = getSupabaseAdmin()
    const q = supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, aliases, kind, subject_domain')

    // Try canonical_name first (case-insensitive)
    const { data: byName } = await q
      .ilike('canonical_name', nameOrAlias)
      .maybeSingle()

    if (byName) return byName as Concept

    // Try aliases array contains
    const { data: byAlias } = await supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, aliases, kind, subject_domain')
      .contains('aliases', [nameOrAlias.toLowerCase()])
      .maybeSingle()

    return (byAlias ?? null) as Concept | null
  } catch {
    return null
  }
}

/**
 * Get the grade-appropriate treatment for a concept.
 * Falls back to any treatment if no grade match.
 */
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

    // Fallback: any treatment for this concept
    const { data } = await supabase
      .from('concept_treatments')
      .select('*')
      .eq('concept_id', conceptId)
      .eq('curriculum', curriculum)
      .order('grade', { ascending: true })
      .limit(1)
      .maybeSingle()

    return (data ?? null) as ConceptTreatment | null
  } catch {
    return null
  }
}

/**
 * Get prerequisite concepts for a given concept.
 * Respects context (e.g. "JEE" vs "Class 9") and and_group_id.
 * Returns flat list for simple prerequisites, grouped for AND-prerequisites.
 */
export async function getPrerequisites(
  conceptId: string,
  context?: string
): Promise<{
  simple: Concept[]          // independent prerequisites
  andGroups: Concept[][]     // each inner array = ALL required together
}> {
  try {
    const supabase = getSupabaseAdmin()

    let q = supabase
      .from('concept_edges')
      .select('from_concept_id, and_group_id, edge_type, confidence')
      .eq('to_concept_id', conceptId)
      .eq('review_status', 'approved')
      .order('confidence', { ascending: false })

    if (context) {
      // Include edges with matching context OR null context (universal)
      q = q.or(`context.eq.${context},context.is.null`)
    } else {
      q = q.is('context', null)
    }

    const { data: edges } = await q
    if (!edges || edges.length === 0) return { simple: [], andGroups: [] }

    // Collect all prerequisite concept IDs
    const allIds = [...new Set(edges.map((e) => e.from_concept_id))]
    const { data: concepts } = await supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, aliases, kind, subject_domain')
      .in('id', allIds)

    const conceptMap = new Map<string, Concept>(
      (concepts ?? []).map((c) => [c.id, c as Concept])
    )

    // Separate simple (no and_group) from grouped
    const simple: Concept[] = []
    const grouped = new Map<string, Concept[]>()

    for (const edge of edges) {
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

    return {
      simple,
      andGroups: Array.from(grouped.values()),
    }
  } catch {
    return { simple: [], andGroups: [] }
  }
}

/**
 * Get the provenance claims for a treatment.
 * Used to answer "why does LearnOS believe this?"
 */
export async function getClaims(treatmentId: string): Promise<SourceClaim[]> {
  try {
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('concept_source_claims')
      .select('id, treatment_id, claim_text, source_document, source_section, verbatim_span, review_status')
      .eq('treatment_id', treatmentId)
      .eq('review_status', 'verified')
      .order('created_at')

    return (data ?? []) as SourceClaim[]
  } catch {
    return []
  }
}

/**
 * Answer the three "why" questions — the core provenance guarantee.
 * "Why do you believe X?" → why_true (verbatim source spans)
 * "Why is this student weak at X?" → why_about_learner (from learner profile)
 * "Why teach X now?" → why_now (prerequisite chain narrative)
 */
export async function explainDecision(
  conceptName: string,
  grade?: number
): Promise<{
  why_true: string[]      // verbatim spans proving the concept exists in source
  prerequisite_chain: string[]  // names of concepts that lead here
  data_sources: string[]  // source documents used
}> {
  try {
    const concept = await findConcept(conceptName)
    if (!concept) {
      return {
        why_true: [],
        prerequisite_chain: [],
        data_sources: [],
      }
    }

    const treatment = await getTreatment(concept.id, grade)
    const claims = treatment ? await getClaims(treatment.id) : []
    const { simple: prereqs } = await getPrerequisites(concept.id)

    return {
      why_true: claims.map((c) => `"${c.verbatim_span}" (${c.source_document})`),
      prerequisite_chain: prereqs.map((p) => p.canonical_name),
      data_sources: [...new Set(claims.map((c) => c.source_document))],
    }
  } catch {
    return { why_true: [], prerequisite_chain: [], data_sources: [] }
  }
}

/**
 * Find all misconceptions related to a concept.
 * Misconceptions are first-class nodes (A5 verdict: CHANGE).
 */
export async function getMisconceptions(
  conceptName: string
): Promise<Concept[]> {
  try {
    const concept = await findConcept(conceptName)
    if (!concept) return []

    const supabase = getSupabaseAdmin()

    // Misconceptions that have this concept as a prerequisite edge
    // (i.e. misconceptions that arise FROM misunderstanding this concept)
    const { data: edges } = await supabase
      .from('concept_edges')
      .select('from_concept_id')
      .eq('to_concept_id', concept.id)
      .eq('edge_type', 'CURRICULUM_INFERRED')

    const prereqIds = (edges ?? []).map((e) => e.from_concept_id)

    if (prereqIds.length === 0) return []

    const { data: misconceptions } = await supabase
      .from('concepts')
      .select('id, concept_id, canonical_name, aliases, kind, subject_domain')
      .in('id', prereqIds)
      .eq('kind', 'misconception')

    return (misconceptions ?? []) as Concept[]
  } catch {
    return []
  }
}
