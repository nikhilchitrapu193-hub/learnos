# LearnOS Knowledge Genome — Contract v1
# Earned from 3 real NCERT chapters. Not imagined.
# Date: 2026-07-06
# Chapters: Maths Ch7 (Fractions), Science Ch1, Social Science Ch1

## What 30 objects across 3 domains proved

### A1 — concept/skill split — FAILED (9 objects, most-broken assumption)
The 2-way split is completely insufficient. The cross-domain test proved
these kinds are all real and unambiguous:

| Kind           | Evidence |
|----------------|----------|
| concept        | fraction, map, scientific method — clean fits |
| skill          | reduce to lowest terms — procedural ability |
| principle      | larger denominator = smaller unit fraction, sphere distortion |
| procedure      | Brahmagupta's method — step sequence |
| misconception  | denominator-size bias — first-class node with own prerequisites |
| representation | number line, map as visual tool |
| cultural       | Rig Veda fractions, Aryabhata quote |
| UNCLEAR        | 'scientist' (role/agent), 'subdiscipline' (taxonomy) |

**Decision:** Expand kind enum to 10 values:
concept | skill | principle | procedure | misconception |
representation | cultural | agent | taxonomy | UNCLEAR

### A3 — pairwise edges capture all relationships — FAILED (4 objects)
Three distinct edge types discovered that are NOT prerequisites:
1. SEQUENTIAL — step 1 THEN step 2 (scientific method steps)
2. HAS_COMPONENT — map HAS_COMPONENT distance, direction, symbols
3. IS_TYPE_OF — physical map IS_TYPE_OF map

**Decision:** Expand edge_type enum to include:
prerequisite | leads_to | sequential | has_component | is_type_of |
and_group_prerequisite (already reserved)

### A5 — misconceptions are attributes — FAILED (1 object, conclusive)
"Denominator-size bias" has its own prerequisites, detection question,
and remediation path in the actual chapter. Cannot be an attribute.
**Decision:** misconception IS a first-class kind. Already in schema.

### A2 — one identity per concept — mild stress, HOLDS FOR NOW
Mixed fraction = improper fraction (same quantity, different notation).
Scientific method appears in both science and social science.
**Decision:** RESERVE — add nullable `identity_note` column. Monitor.

### A4 — question maps to few concepts — mild stress, HOLDS FOR NOW
"Reduce to lowest terms" exercise tests 3+ concepts simultaneously.
**Decision:** RESERVE — `concepts_tested` stays as array for now.

## Final kind enum (10 values)
concept | skill | principle | procedure | misconception |
representation | cultural | agent | taxonomy | UNCLEAR

## Final edge_tier enum (unchanged — 3 values)
EXPLICIT | CURRICULUM_INFERRED | PEDAGOGICAL_HYPOTHESIS

## Final edge relationship types (expanded from 1 to 5)
prerequisite | leads_to | sequential | has_component | is_type_of

## What does NOT change
- Four table structure (concepts, treatments, edges, claims) — correct
- Claim-level provenance — correct
- and_group_id for hyperedges — correct
- Grade-layered treatments as rows — correct
- Git JSON as source of truth — correct

## Kill condition
This contract is frozen. No paper reopens it unless it demonstrates
data-loss on one of these 30 specific objects. Migration next.

---

## Amendment v1.1 — 2026-07-06 (repo audit, not research)

Triggered by demonstrated defects on the 30 extracted objects — this
satisfies the kill condition; it is not a research reopening.

**Defects found and fixed:**
1. `genome_migration.sql` in the repo described a schema that was never
   applied (8 kinds, no relation/tier split, invalid UNIQUE syntax).
   The LIVE database already implemented the contract correctly.
   Migration file regenerated from live schema — "rebuild from git" works again.
2. Seed script passed the label 'EQ-FRAC-AND' into the UUID `and_group_id`
   column. Fixed: one generated UUID per group label.
3. `getPrerequisites()` did not filter `relationship_type`, so sequential /
   has_component edges were counted as prerequisites. Fixed.

**Reserves added (nullable columns, no behavior change):**
- Parser lineage on claims: `parser_name`, `parser_version`, `source_file`,
  `source_markdown_sha256`. Backfilled for the 12 live fractions claims
  (docling 2.110.0, fegp107.md).
- Three-stage validity on claims: `span` (automated) is the only stage the
  pipeline verifies; `entailment_status` and `mapping_status` are recorded
  as 'unverified' until a review pass exists. Span-found ≠ zero hallucination.
- `learning_events.decision_context` JSONB: stays NULL until a teaching-policy
  engine generates candidate actions. Reserved because decision context
  cannot be reconstructed after the fact. The full decision-event ontology is
  deliberately NOT designed now — that would be speculative structure.
- `concepts.is_learnable` boolean (default true): lets agent/taxonomy/cultural
  rows exist as semantic entities without learner mastery attaching to them.
  No table split; one graph, one identity layer.

**Extraction language corrected:** `✗ HALLUCINATION` → `✗ SPAN NOT FOUND`.
A missing span may be a parse artifact; a found span proves existence, not
entailment or correct classification.

Kill condition unchanged: frozen. Next reopening requires demonstrated
data-loss on real objects.

---

## Amendment v1.2 — 2026-07-06 (hybrid mastery model: KST-structure + BKT)

Debated and closed. Adds a `genome_mastery` table (NOT `concept_mastery` --
that name is a pre-existing, deprecated table superseded by
`topic_performance`; reusing it would have created a third meaning for one
name). Structural graph (concept_edges) already satisfies KST's job;
this amendment adds the per-learner probabilistic layer (BKT) and the one
bridge between them: using graph structure to inform BKT's prior.

**Five decisions, closed:**
1. Simple (non-grouped) prerequisite edges are soft-AND, same as AND-groups.
   No OR semantics for prerequisites in this model.
2. Priors are clamped to [0.1, 0.9] -- never gated near zero. A hard gate
   creates a Bayesian trap where a genuinely-ready learner looks unready
   because a low prior barely moves after a few correct answers.
3. `edge_tier` weights each prerequisite's contribution to the prior:
   EXPLICIT full weight, CURRICULUM_INFERRED partial, PEDAGOGICAL_HYPOTHESIS
   least (real uncertainty the dependency even exists).
4. Once a concept has direct evidence, its posterior is locked -- upstream
   prerequisite changes never silently move an evidenced mastery number.
5. `misconception`-kind concepts use inverted update semantics (correct
   evidence lowers belief, since "mastering" a misconception is a category
   error -- you hold it or you don't).

**Explicitly deferred, not silently assumed:**
- True cold start (no prerequisites, no evidence) uses a flat 0.3 prior.
  A short adaptive placement diagnostic would do this better; does not
  exist yet.
- All concepts share one set of BKT parameters (p_learn=0.3, p_guess=0.25,
  p_slip=0.1) until there's enough observation volume to justify splitting
  them per concept.

**A real bug this debate caught before it shipped:** the initial soft-AND
aggregation used `1 - Π(1-v_i)`, which is noisy-OR (dominated by the
strongest input, forgiving of one weak factor) -- the opposite of decision
#1. Caught by a unit test with mis-chosen inputs that accidentally revealed
it, then confirmed and fixed to geometric mean `(Π v_i)^(1/n)`, which
correctly requires all factors to be reasonably high. The bug never
reached SQL or this contract file -- caught in application code before
being applied anywhere.

Kill condition unchanged.
