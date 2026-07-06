# Knowledge Core Build — Pipeline Runbook (Class 6–12 + Competitive)

## The loop for EVERY chapter (once set up, ~15–20 min each)

```powershell
# 1. Convert PDF → markdown (30 sec after first run)
docling knowledge\source_pdfs\<path>\<file>.pdf --no-ocr --to md --output knowledge\source_markdown\

# 2. Extract objects + edges (one command, ~30 sec)
node knowledge\scripts\extract.mjs knowledge\source_markdown\<file>.md <subject> <grade> <CHAPTER_CODE>

# 3. REVIEW knowledge\extracted\<CHAPTER_CODE>.json  (the human 10%)
#    - Delete any object marked ✗ HALLUCINATION
#    - Check ⚠ objects' kind labels; set "verdict": "DROP" to exclude any object
#    - Sanity-check the edges list (wrong edges: delete the line)

# 4. Seed (one command, ~30 sec)
node knowledge\scripts\seed-generic.mjs knowledge\extracted\<CHAPTER_CODE>.json
```

CHAPTER_CODE convention: `<SUBJ>-C<grade>CH<n>` → MATH-C6CH8, SCI-C7CH2, PHY-C11CH4

## Build order (dependency-driven, not class-driven)

**Phase A — Maths 6–12 (~90 chapters) — FIRST, alone**
Maths is the dependency backbone; JEE/NEET both sit on it. Order: complete
Class 6 → 7 → 8 → 9 → 10 → 11 → 12 sequentially, because prerequisite edges
point backwards — extracting in grade order means edge targets already exist.

**Phase B — Science 6–10, then Physics/Chem/Bio 11–12 (~150 chapters)**
Physics 11–12 will link INTO maths concepts (vectors, calculus) — cross-domain
edges become possible because Phase A already seeded them.

**Phase C — Social Science 6–10 (~100 chapters)**
Independent of A/B; can be done in parallel by a second person if available.

**Phase D — Competitive exam layer (JEE/NEET/CUET)**
NOT new concepts — two additions to EXISTING concepts:
1. Exam treatments: rows in concept_treatments with curriculum='JEE'/'NEET',
   deeper expected_depth, exam_weight filled. Uses the SAME concepts.
2. Question bank: NTA past papers → concept_questions table, each question
   tagged to concept_ids it tests. (Table to be added when Phase D starts.)

## Weekly cadence (realistic)
- 10 chapters/week comfortable, 20/week aggressive
- Maths 6–12 alone: ~5–9 weeks
- Full Phase A–C: ~4–6 months at steady pace
- Phase D: 2–3 weeks once A is done (treatments are faster than extraction)

## Quality gates (do not skip)
- Span check is automatic; kind/edge review is YOUR 10%
- Every ~25 chapters: run the dedup query (similar canonical_names across
  chapters) — same concept appearing in two chapters should MERGE into one
  concept with two treatments, not two concepts
- Every grade completed: spot-check 5 random concepts' "why" chain end to end

## Dedup query (run in Supabase SQL editor every ~25 chapters)
```sql
SELECT a.concept_id, a.canonical_name, b.concept_id, b.canonical_name
FROM concepts a JOIN concepts b
  ON a.id < b.id
 AND a.subject_domain = b.subject_domain
 AND similarity(lower(a.canonical_name), lower(b.canonical_name)) > 0.55
ORDER BY similarity(lower(a.canonical_name), lower(b.canonical_name)) DESC;
```
(requires: CREATE EXTENSION IF NOT EXISTS pg_trgm;)
