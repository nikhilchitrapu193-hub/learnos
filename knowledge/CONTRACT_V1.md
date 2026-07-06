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
