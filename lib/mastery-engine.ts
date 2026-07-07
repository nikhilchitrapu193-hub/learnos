// lib/mastery-engine.ts  <- NEW (rebuild of the module lost from the 2026-07-06 chat)
// Hybrid mastery model: KST-style structural readiness + BKT evidence updates.
//
// The hybrid, in one sentence: Knowledge Space Theory contributes the STRUCTURE
// (readiness for a concept is derived from the mastery state of its prerequisite
// set), Bayesian Knowledge Tracing contributes the EVIDENCE MODEL (per-concept
// probabilistic updates from observed answers). KST decides the PRIOR; BKT owns
// the POSTERIOR. They never fight because of decision #4 below.
//
// FIVE LOCKED DECISIONS (do not relax without new evidence):
//  1. Prerequisite edges are soft-AND, aggregated by GEOMETRIC MEAN (PI v_i)^(1/n).
//     NOT noisy-OR (1 - PI(1-v_i)) -- that bug shipped once in application code
//     and was caught by a unit test before reaching SQL. Geometric mean requires
//     ALL factors to be reasonably high; noisy-OR forgives a weak factor.
//  2. Priors are clamped to [0.1, 0.9]. Never hard-gate near zero: a hard gate
//     is a Bayesian trap where a genuinely-ready learner looks unready because
//     a low prior barely moves after a few correct answers.
//  3. edge_tier weights each prerequisite's contribution to the prior:
//     EXPLICIT full weight, CURRICULUM_INFERRED partial, PEDAGOGICAL_HYPOTHESIS
//     least (real uncertainty the dependency even exists). Weighting pulls the
//     prerequisite's value toward the neutral 0.5 in proportion to uncertainty.
//  4. Once a concept has direct evidence (has_direct_evidence = true), its
//     posterior is LOCKED against upstream propagation. Prerequisite changes
//     never silently move an evidenced mastery number -- the documented failure
//     mode of high-profile adaptive-learning systems.
//  5. misconception-kind concepts use INVERTED update semantics. The tracked
//     belief is "learner does NOT hold the misconception". Exhibiting the
//     misconception is evidence AGAINST that belief (passed as incorrect).
//
// Explicitly deferred (not silently assumed):
//  - True cold start (no prerequisites, no evidence) uses a flat 0.3 prior.
//    A short adaptive placement diagnostic would do this better; doesn't exist yet.
//  - All concepts share one BKT parameter set (params_version 'bkt_v1') until
//    observation volume justifies per-concept parameters.

import 'server-only'
import { getSupabaseAdmin } from './supabase-admin'

// -- Parameters --------------------------------------------------------------

export const BKT_DEFAULTS = {
  p_init: 0.3,   // flat cold-start prior
  p_learn: 0.3,  // P(transition to known after an opportunity)
  p_guess: 0.25, // P(correct | not known)
  p_slip: 0.1,   // P(incorrect | known)
} as const

export const PARAMS_VERSION = 'bkt_v1'

export const PRIOR_CLAMP_MIN = 0.1
export const PRIOR_CLAMP_MAX = 0.9

export const TIER_WEIGHTS: Record<string, number> = {
  EXPLICIT: 1.0,
  CURRICULUM_INFERRED: 0.7,
  PEDAGOGICAL_HYPOTHESIS: 0.4,
}
const NEUTRAL_MASTERY = 0.5
const DEFAULT_TIER_WEIGHT = TIER_WEIGHTS.PEDAGOGICAL_HYPOTHESIS

// -- Pure math (unit-tested, no DB) ------------------------------------------

// Decision #2: clamp band, never a hard gate.
export function clampPrior(v: number): number {
  if (!Number.isFinite(v)) return BKT_DEFAULTS.p_init
  return Math.min(PRIOR_CLAMP_MAX, Math.max(PRIOR_CLAMP_MIN, v))
}

// Decision #1: soft-AND via geometric mean. Empty input -> cold-start prior.
export function softAndGeometricMean(values: number[]): number {
  if (!values.length) return BKT_DEFAULTS.p_init
  const safe = values.map(v => Math.min(1, Math.max(1e-6, v)))
  const logSum = safe.reduce((acc, v) => acc + Math.log(v), 0)
  return Math.exp(logSum / safe.length)
}

// Decision #3: tier-weighted prerequisite value. Uncertainty (low weight)
// pulls the contribution toward neutral 0.5 rather than letting a hypothesis
// edge dominate the prior in either direction.
export function tierWeightedValue(mastery: number, tier: string | null | undefined): number {
  const w = tier && TIER_WEIGHTS[tier] !== undefined ? TIER_WEIGHTS[tier] : DEFAULT_TIER_WEIGHT
  return w * mastery + (1 - w) * NEUTRAL_MASTERY
}

// KST side of the hybrid: structural prior from prerequisite states.
export function computeHybridPrior(
  prereqs: Array<{ mastery: number; tier?: string | null }>
): number {
  if (!prereqs.length) return BKT_DEFAULTS.p_init
  const weighted = prereqs.map(p => tierWeightedValue(p.mastery, p.tier))
  return clampPrior(softAndGeometricMean(weighted))
}

// BKT evidence update: P(known | answer).
export function bktPosterior(pL: number, correct: boolean, pGuess: number, pSlip: number): number {
  const p = Math.min(1, Math.max(0, pL))
  const num = correct ? p * (1 - pSlip) : p * pSlip
  const den = correct
    ? p * (1 - pSlip) + (1 - p) * pGuess
    : p * pSlip + (1 - p) * (1 - pGuess)
  if (den <= 0) return p
  return num / den
}

// BKT learning transition: never decreases mastery.
export function bktTransition(posterior: number, pLearn: number): number {
  const p = Math.min(1, Math.max(0, posterior))
  return p + (1 - p) * pLearn
}

// Decision #5 helper.
export function isMisconceptionKind(kind: string | null | undefined): boolean {
  return kind === 'misconception'
}

// Decision #4 helper: a structural (prior) update may only be applied when the
// row has no direct evidence. Kept pure so the lock rule itself is unit-tested.
export function shouldAcceptPriorUpdate(hasDirectEvidence: boolean): boolean {
  return !hasDirectEvidence
}

// -- DB layer -----------------------------------------------------------------

export type GenomeMasteryRow = {
  id: string
  project_id: string
  concept_id: string
  mastery_prob: number
  prior_prob: number | null
  p_learn: number
  p_guess: number
  p_slip: number
  observation_count: number
  has_direct_evidence: boolean
  params_version: string
}

async function getOrCreateMastery(projectId: string, conceptUuid: string): Promise<GenomeMasteryRow | null> {
  try {
    const supabase = getSupabaseAdmin()
    const { data: existing } = await supabase
      .from('genome_mastery')
      .select('*')
      .eq('project_id', projectId)
      .eq('concept_id', conceptUuid)
      .maybeSingle()
    if (existing) return existing as GenomeMasteryRow

    const prior = await computePriorFromPrerequisites(projectId, conceptUuid)
    const { data: created, error } = await supabase
      .from('genome_mastery')
      .insert({
        project_id: projectId,
        concept_id: conceptUuid,
        mastery_prob: prior,
        prior_prob: prior,
        p_learn: BKT_DEFAULTS.p_learn,
        p_guess: BKT_DEFAULTS.p_guess,
        p_slip: BKT_DEFAULTS.p_slip,
        params_version: PARAMS_VERSION,
      })
      .select('*')
      .single()
    if (error) return null
    return created as GenomeMasteryRow
  } catch {
    return null
  }
}

// KST structural prior for one concept: prerequisite edges only (never other
// relationship types -- that bug also shipped once), tier-weighted, soft-AND.
export async function computePriorFromPrerequisites(
  projectId: string,
  conceptUuid: string
): Promise<number> {
  try {
    const supabase = getSupabaseAdmin()
    const { data: edges } = await supabase
      .from('concept_edges')
      .select('from_concept_id, edge_tier, relationship_type')
      .eq('to_concept_id', conceptUuid)
      .eq('relationship_type', 'prerequisite')
    if (!edges || edges.length === 0) return BKT_DEFAULTS.p_init

    const prereqIds = edges.map(e => e.from_concept_id)
    const { data: rows } = await supabase
      .from('genome_mastery')
      .select('concept_id, mastery_prob')
      .eq('project_id', projectId)
      .in('concept_id', prereqIds)

    const byId = new Map((rows ?? []).map(r => [r.concept_id, Number(r.mastery_prob)]))
    const prereqs = edges.map(e => ({
      mastery: byId.get(e.from_concept_id) ?? BKT_DEFAULTS.p_init,
      tier: e.edge_tier as string | null,
    }))
    return computeHybridPrior(prereqs)
  } catch {
    return BKT_DEFAULTS.p_init
  }
}

// Refresh a concept's structural prior. Decision #4: no-op once evidenced.
export async function refreshPriorFromPrerequisites(
  projectId: string,
  conceptUuid: string
): Promise<void> {
  try {
    const supabase = getSupabaseAdmin()
    const row = await getOrCreateMastery(projectId, conceptUuid)
    if (!row) return
    if (!shouldAcceptPriorUpdate(row.has_direct_evidence)) return // locked
    const prior = await computePriorFromPrerequisites(projectId, conceptUuid)
    await supabase
      .from('genome_mastery')
      .update({ mastery_prob: prior, prior_prob: prior, updated_at: new Date().toISOString() })
      .eq('id', row.id)
  } catch {
    /* mastery updates must never throw into callers */
  }
}

// BKT evidence update for one concept. Marks the row evidenced (locks it).
export async function recordMasteryEvidence(
  projectId: string,
  conceptUuid: string,
  correct: boolean
): Promise<number | null> {
  try {
    const supabase = getSupabaseAdmin()
    const row = await getOrCreateMastery(projectId, conceptUuid)
    if (!row) return null
    const posterior = bktPosterior(Number(row.mastery_prob), correct, Number(row.p_guess), Number(row.p_slip))
    const next = bktTransition(posterior, Number(row.p_learn))
    const { error } = await supabase
      .from('genome_mastery')
      .update({
        mastery_prob: next,
        observation_count: (row.observation_count ?? 0) + 1,
        has_direct_evidence: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', row.id)
    if (error) return null
    return next
  } catch {
    return null
  }
}

// Decision #5: inverted semantics for misconception nodes. The belief tracked
// is "does NOT hold the misconception"; exhibiting it is negative evidence.
export async function recordMisconceptionEvidence(
  projectId: string,
  conceptUuid: string,
  exhibitedMisconception: boolean
): Promise<number | null> {
  return recordMasteryEvidence(projectId, conceptUuid, !exhibitedMisconception)
}

// -- Quiz-route integration ----------------------------------------------------

type ResolvedConcept = { id: string; kind: string | null; is_learnable: boolean | null }

// Map a free-text quiz topic to a genome concept (canonical_name, legacy title,
// then aliases). Returns null quietly when the topic has no genome concept yet --
// most user-uploaded course topics won't, and that must never break quizzes.
export async function resolveConceptByTopic(topic: string): Promise<ResolvedConcept | null> {
  const needle = (topic || '').trim()
  if (!needle) return null
  try {
    const supabase = getSupabaseAdmin()
    const { data: byName } = await supabase
      .from('concepts')
      .select('id, kind, is_learnable')
      .or(`canonical_name.ilike.${needle},title.ilike.${needle}`)
      .limit(1)
    if (byName && byName.length) return byName[0] as ResolvedConcept

    const { data: byAlias } = await supabase
      .from('concepts')
      .select('id, kind, is_learnable')
      .contains('aliases', [needle.toLowerCase()])
      .limit(1)
    if (byAlias && byAlias.length) return byAlias[0] as ResolvedConcept
    return null
  } catch {
    return null
  }
}

// Fire-and-forget entry point called from the quiz PUT route after an answer
// is saved to topic_performance. Never throws, never blocks the response.
export async function recordQuizAnswerForTopic(
  projectId: string,
  topic: string,
  wasCorrect: boolean
): Promise<void> {
  try {
    const concept = await resolveConceptByTopic(topic)
    if (!concept) return
    if (concept.is_learnable === false) return // agent/taxonomy kinds carry no learner state
    if (isMisconceptionKind(concept.kind)) {
      // A correct answer = did NOT exhibit the misconception.
      await recordMisconceptionEvidence(projectId, concept.id, !wasCorrect)
    } else {
      await recordMasteryEvidence(projectId, concept.id, wasCorrect)
    }
  } catch {
    /* never propagate */
  }
}

// Read model for UI (mastery map, readiness views).
export async function getMasteryForProject(projectId: string): Promise<GenomeMasteryRow[]> {
  try {
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('genome_mastery')
      .select('*')
      .eq('project_id', projectId)
    return (data ?? []) as GenomeMasteryRow[]
  } catch {
    return []
  }
}
