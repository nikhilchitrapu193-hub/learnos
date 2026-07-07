# Knowledge Gap Manifest — All Subjects & Exams (2026-07-07)

Single ledger of what the Genome covers vs the full LearnOS target: NCERT
Classes 6-12 across all subjects + Indian competitive exams. Registry that
drives the pipeline: `knowledge/subjects.json`. Exams live in the `exam_registry`
DB table (any exam = one row; per-concept importance = `concept_exam_relevance`).

## Coverage matrix (extraction status; see subjects.json for book codes)

| Subject | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|
| Mathematics | FULL | FULL | thin | 8/12 ch | thin | seeded, NO provenance | seeded, NO provenance |
| Science (Curiosity 6-8, Science 9-10) | Ch1 | — | — | — | — | n/a | n/a |
| Social Science | Ch1 | — | — | — | — | n/a | n/a |
| Physics | n/a | n/a | n/a | n/a | n/a | — | — |
| Chemistry | n/a | n/a | n/a | n/a | n/a | — | — |
| Biology | n/a | n/a | n/a | n/a | n/a | — | — |

Nothing here is Maths-locked by architecture: the concept store, kind enum,
edges, claims, mastery engine, and quiz wiring are all subject-agnostic. The
SCI-METH and SS-MAP chapters already live in the same tables. Expanding a
subject = run the same pipeline with a different prefix from subjects.json.

## Exam layer status
`exam_registry` seeded with CBSE X/XII, JEE Main/Advanced, NEET UG, CUET UG,
NTSE, IOQM, NSE. `concept_exam_relevance` is EMPTY — populating it is Phase D
work per exam: map official syllabus (NTA/CBSE PDFs) to existing concept_ids
with weights. NEET depends on Physics/Chem/Bio extraction (not started);
JEE depends on Class 11-12 Maths provenance repair + Physics/Chem.

## Subject build order (decision, per unified-graph principle)
1. Finish Mathematics 6-12 with provenance (gaps below) — the spine.
2. Science 6-10 (Curiosity 6-8, Science 9-10) — feeds NTSE + foundations.
3. Physics 11-12, Chemistry 11-12 (JEE+NEET), then Biology 11-12 (NEET).
4. Social Science 6-10.
5. Exam relevance mapping (Phase D) per exam as its subjects complete.

---

## SUBJECT: Mathematics (detailed; live-DB verified 2026-07-07)

Live database now: g6 99/81, g7 58/58, g8 59/59, g9 38/38, g10 52/52,
g11 57/0, g12 54/0 (treatments/claims). Grades 8-10 claims were BACKFILLED
today from the reviewed extraction JSONs (review_status 'unreviewed' —
schedule a review pass).

## Gap 1 — Grades 11-12 have ZERO provenance and CANNOT be backfilled (P0)
The class 11/12 extraction files (math_c11ch01.json ... math_c12ch13.json)
are a THIRD schema drift: bare JSON arrays, no meta block, no verbatim_span
on any object, no edges. seed-generic.mjs cannot even read them, yet 111
treatments landed in the live DB. Without spans there is nothing to backfill —
these two grades are exactly the "trust me" data the Knewton lesson forbids.
Remediation: re-run the REAL pipeline (PyMuPDF4LLM markdown exists for kemh101-114;
Class 12 lemh markdown must be converted first) -> extract.mjs -> review -> re-seed
treatments' claims. Until then, tag g11/g12 as provenance-incomplete in any UI.

## Gap 2 — Class 9 is missing 4 of 12 chapters (P1)
Only iemh101-108 were converted and extracted. The rationalized Class 9 NCERT
syllabus has 12 chapters; the missing four (iemh109-112: Lines and Angles /
Triangles / Quadrilaterals / Surface Areas and Volumes region of the book)
are prerequisite-heavy for Class 10 geometry. Convert the four PDFs, extract, seed.

## Gap 3 — Extraction density collapse in grades 8-12 (P1)
Objects per chapter: g6 8.1 (gold standard), g7 3.9, g8 4.2, g9 4.75, g10 3.7,
g11 4.1, g12 4.2 — versus a 15-object cap. NCERT Class 10 chapters (Trigonometry,
Coordinate Geometry) contain far more than 4 pedagogically important objects.
Consequences: thin prerequisite chains, thin quiz targeting, weak JEE mapping.
Remediation: when re-running the pipeline for Gap 1/2, re-extract g8-g10 too and
diff against existing concepts (dedup query) rather than blind re-seed.

## Gap 4 — Edges missing for grades 11-12 (P1)
The list-format files carry no edges. Class 11-12 is where cross-class
prerequisite chains matter most (JEE): e.g. C10 Trigonometry -> C11 Trigonometric
Functions -> C12 Inverse Trig; C10 Coordinate Geometry -> C11 Straight Lines /
Conic Sections -> C12 3D Geometry; C9/C10 Polynomials -> C11 Complex Numbers &
Quadratics -> C12 Calculus chain. None of these exist in the DB today.

## Gap 5 — Exam layer (JEE/NEET) not started (P2, by design)
Runbook Phase D: exam treatments (curriculum='JEE', exam_weight_jee) on EXISTING
concepts + NTA past-paper question bank. Correctly sequenced after Phase A;
listed here so the manifest is the single gap ledger. High-weight JEE topics
whose base concepts are currently thin or absent: Calculus (g12, thin),
Vectors/3D (g12, thin), Conic Sections (g11, thin), Probability distributions
(g12), Matrices/Determinants (g12).

## Gap 6 — No dedup/merge has ever run (P2)
306+ concepts, 1:1 with treatments — cross-grade duplicates certainly exist
(AP appears in both C9 and C10 extractions as separate concepts: MATH-C9CH08 vs
MATH-C10CH05). Run the runbook pg_trgm dedup query; merge into one concept with
two treatments per the unified-graph architecture.

## Order of operations
1. Convert + extract Class 9 missing chapters (Gap 2) — smallest, unblocks C10 geometry chains.
2. Re-extract Class 11 via real pipeline; re-seed claims + edges (Gaps 1,4).
3. Convert Class 12 PDFs, extract, seed (Gaps 1,4).
4. Dedup pass across g6-g12 (Gap 6).
5. Re-extract g8-g10 at proper density when convenient (Gap 3).
6. Phase D exam layer (Gap 5).
