# LearnOS — Project State (living document)

> **Update this file at the end of every working session.** It is the single source of
> continuity across chats, models, and tools. Last verified against the LIVE database
> via Supabase MCP on **2026-07-07**.

## Build health (verified 2026-07-07, real runs)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npm test` (vitest) | **121/121 passing** (mastery engine rebuilt 2026-07-07) — see Drift Register: 113/113 was achieved in a chat whose mastery-engine files were never committed |
| Known runtime error | `posthog-node` imported by `lib/observability.ts` but absent from `package.json` -> "Module not found" on `/api/projects/[id]` (see AUDIT_2026-07-07 F5) |

## Live database truth (project wakgjnaquetspmfuscrl, verified 2026-07-07)

| Metric | Value |
|---|---|
| Genome concepts (`concept_id IS NOT NULL`) | 306 |
| Treatments | 306 (g6: 99, g7: 58, g8: 59, g9: 38, g10: 52) |
| Typed edges (`relationship_type NOT NULL`) | 261 |
| Source claims | 288 (g6:81 g7:58 g8:59 g9:38 g10:52) — g8-10 BACKFILLED 2026-07-07; **g11:0 g12:0 cannot be backfilled (no spans), P0** |
| `genome_mastery` table | EXISTS (migration `genome_mastery_hybrid_bkt`, 2026-07-06) |
| Latest migrations | genome_mastery_hybrid_bkt, genome_v1_1_provenance_and_decision_reserves, expand_edge_type_constraint, add_concept_id_unique_constraint, knowledge_genome_v1_cross_domain, knowledge_genome_v1 |

## Extraction coverage (repo `knowledge/extracted/`)

| Class | Chapters extracted | Objects | Notes |
|---|---|---|---|
| 6 Maths | 10/10 | 81 | Gold standard: full pipeline, claims seeded |
| 7 Maths | 15/15 | 58 | Seeded with claims; source markdown restored |
| 8 Maths | 14/14 | 59 | Seeded WITHOUT claims; density ~4.2 obj/ch (vs 8.1 for C6) — likely under-extracted in-chat |
| 9 Maths | **8/12** | 38 | iemh109-112 PDFs not converted; no claims |
| 10 Maths | 14/14 | 52 | No claims; density ~3.7 obj/ch |
| 11 Maths | 0/14 | — | Source markdown exists (kemh101-114); extraction not started |
| 12 Maths | 0 | — | No source markdown yet |
| 6 Science / Social Science | Ch1 each | — | Contract-v1 torture-test chapters |

## Workstream status

- **Knowledge Genome extraction:** active. Next in build order (Runbook Phase A):
  finish Class 9 (4 chapters), backfill claims for 8-10, then Class 11 -> 12.
- **Mastery engine:** DB table live; **`lib/mastery-engine.ts` + its tests are NOT in
  the repo** (P0 — recover from the chat that built them, or rebuild against the locked
  decisions in CLAUDE.md, then re-verify 113+ tests). Not wired into orchestrator/quiz.
- **Genome read layer:** `lib/knowledge-genome.ts` exists but has ZERO importers —
  orchestrator, quiz route, gap-analysis, study-planner all still run on the legacy
  `knowledge-graph.ts` path. Wiring is the declared next integration step.
- **Phase 5/6 (polish/launch):** not started — auth gates on all API routes, rate
  limiting, streaming, Razorpay, deployment.
- **Question Graph, curiosity-first pedagogy layer, govt-source ingestion pipeline
  (NCERT/NIOS/NPTEL/SWAYAM/DIKSHA/...):** designed/researched, not built.

## Drift register (repo vs live DB vs chat history)

| # | Drift | Status |
|---|---|---|
| D1 | mastery-engine.ts lost from chat | FIXED 2026-07-07 — REBUILT from locked decisions, 29 tests, wired into quiz route |
| D2 | Classes 8-10 zero claims | FIXED 2026-07-07 — 149 claims backfilled via MCP (review_status unreviewed) |
| D3 | `genome_mastery` DDL was missing from `supabase/genome_migration.sql` | FIXED 2026-07-07 (section 5 appended) |
| D4 | Class 7 source markdown originally missing (in-chat extraction) | FIXED (files present) |
| D5 | g8-10 density collapse | OPEN — claims backfilled; re-extraction optional (GAP_MANIFEST Gap 3) |
| D6 | g11-12 seeded live (111 treatments) from list-format JSONs: no spans, no edges, no meta — third schema drift | OPEN — P0, re-run real pipeline (GAP_MANIFEST Gap 1/4) |

## Immediate next steps (priority order)

1. Recover or rebuild `lib/mastery-engine.ts` + tests (D1)
2. Backfill source claims for Classes 8-10, or re-run the real pipeline on them (D2/D5)
3. Wire mastery engine + genome read layer into orchestrator and quiz route
4. Add `posthog-node` as optional dep or guard the import (AUDIT F5)
5. Finish Class 9 (iemh109-112), then Class 11 extraction
6. Phase 5: auth gates on API routes, rate limiting, streaming

## Session log

- **2026-07-07 (session 3b)** — Generalized for all subjects/exams: applied `exam_registry_and_relevance` migration live (exam_registry + concept_exam_relevance, 9 exams seeded), appended Section 6 to genome_migration.sql, added knowledge/subjects.json registry (books/codes verified incl. NEP-era Curiosity/Ganita Prakash/Exploring Society), replaced GAP_MANIFEST_MATHS.md with all-subject GAP_MANIFEST.md, added docs/FILE_MAP.md.

- **2026-07-07 (session 3)** — Rebuilt lib/mastery-engine.ts (hybrid KST x BKT) + 29 tests; wired into quiz PUT; backfilled 149 claims for g8-10 via MCP; discovered g11/12 seeded without provenance; wrote GAP_MANIFEST_MATHS.md + UIUX_BLUEPRINT.md; added backfill-claims.mjs. Validated: tsc 0 errors, vitest 121/121. NOTE: sessions 1-2 files were never pushed — push EVERYTHING this time.

- **2026-07-07** — Full expert audit (Fable 5) against repo zip + live DB. Created
  CLAUDE.md, AGENTS.md, docs/, .claude/skills/. Restored genome_mastery to
  genome_migration.sql. Findings in `docs/AUDIT_2026-07-07.md`.
