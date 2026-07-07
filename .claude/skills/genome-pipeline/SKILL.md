---
name: genome-pipeline
description: Use when extracting NCERT chapters into the LearnOS Knowledge Genome, seeding concepts/edges/claims to Supabase, or reviewing extraction quality. Covers the PDF->markdown->extract->review->seed loop, chapter-code conventions, quality gates, and the failure modes that have already burned this project twice.
---

# Knowledge Genome pipeline

Full runbook: `knowledge/PIPELINE_RUNBOOK.md`. Contract: `knowledge/CONTRACT_V1.md`.
This skill is the agent-facing distillation plus the hard-won failure modes.

## The loop (per chapter)

```powershell
# 1. PDF -> markdown (LOCAL, MANDATORY — this file is part of the provenance chain)
#    Primary converter: PyMuPDF4LLM. Docling is installed but memory-unstable
#    (std::bad_alloc) on image-heavy NCERT PDFs — do not default to it.
# 2. node knowledge\scripts\extract.mjs knowledge\source_markdown\<path>\<file>.md <subject> <grade> <CODE>
# 3. HUMAN REVIEW of knowledge\extracted\...\<CODE>.json (drop hallucinations, check kinds/edges)
# 4. node knowledge\scripts\seed-generic.mjs knowledge\extracted\...\<CODE>.json
```

Chapter code: `<SUBJ>-C<grade>CH<n>` (MATH-C6CH8, SCI-C7CH2, PHY-C11CH4).
Build order: Maths 6->12 sequentially first (edges point backwards), then Science,
then Social Science, then JEE/NEET treatments on EXISTING concepts.

## Non-negotiables

1. **Never extract in-chat without the local markdown existing first.** This desynced
   repo<->DB for Class 7, then again for Classes 8-10 (which also lost all claims and
   collapsed to ~4 objects/chapter). If working in a chat environment, the correct move
   is: generate/verify the markdown locally FIRST, run extract.mjs locally, upload the
   JSON for review — never fabricate extraction output.
2. **Seeding must produce `concept_source_claims` rows** (verbatim spans). A treatment
   with zero claims is a defect. After every seed run, verify:
   ```sql
   SELECT t.grade, count(DISTINCT t.id) treatments, count(c.id) claims
   FROM concept_treatments t
   LEFT JOIN concept_source_claims c ON c.treatment_id = t.id
   GROUP BY t.grade ORDER BY t.grade;  -- claims should be ~= treatments per grade
   ```
3. Populate BOTH `title` (legacy) and `canonical_name` on `concepts`.
4. Expected density: Class 6 baseline was ~8 objects/chapter with a 15-object cap.
   If a chapter yields <5 objects, treat it as suspect and re-review the source.
5. Real timestamps: extract.mjs stamps actual time. `T00:00:00Z` timestamps are the
   fingerprint of fabricated extraction — reject them in review.

## Quality gates

- Every ~25 chapters: run the pg_trgm dedup query (in the runbook); merge duplicates
  into one concept with multiple treatments, never two concepts.
- Every completed grade: spot-check 5 random concepts' provenance chain end to end
  (concept -> treatment -> claim -> verbatim span found in source markdown).
- Cross-class edges: LEFT JOIN, never JOIN, when the other side may not exist yet.
- Batch INSERT with VALUES for bulk seeding, not per-row REST calls.
