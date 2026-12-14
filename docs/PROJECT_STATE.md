# LearnOS - Project State (living document)

> **Update this file at the end of every working session.** It is the single source of
> continuity across chats, models, and tools. Last verified against the LIVE database
> via Supabase MCP and against GitHub `main` @ `326da7b` plus the lesson-section build on **2026-12-14**.
> Session history and chat-by-chat timeline: Claude project doc `SESSION_MAP.md`.

## Build health (verified 2026-12-14, real runs on a clean clone of main)

| Check | Result |
|---|---|
| `npm ci` | OK |
| `npx tsc --noEmit` | 0 errors |
| `npm test` (vitest) | **166/166 passing**, 13 test files |
| `next build` | compiles; `/learn`, `/learn/[conceptId]`, `/api/learn`, `/api/learn/[conceptId]` build (run with placeholder keys) |
| Known runtime warning | `@sentry/nextjs` is required by `lib/observability.ts` but is not in `package.json` -> "Module not found" in the dev log on `/api/projects/[id]` (request still returns 200). `posthog-node` IS now in `package.json`. |
| Git | `main` clean and pushed. Only work outstanding since 2026-08-04 was `expert-review-panel.mjs` (edit) and `test-all-apis.mjs` (new), both pushed in `37d4990`. |

## Live database truth (project wakgjnaquetspmfuscrl, verified 2026-12-14)

The project had been auto-paused (INACTIVE) and was restored on 2026-12-14. All data intact.
Supabase pauses idle free projects again after a period of inactivity.

| Metric | Value |
|---|---|
| Genome concepts | 476 (mathematics 458, science 8, social_science 10) |
| Treatments | 476 |
| Maths treatments by grade | g6 81, g7 58, g8 59, g9 38, g10 52, g11 112, g12 58 |
| Source claims | 458 - one verbatim-span claim per maths treatment, **every grade 6-12 at 100%** |
| Claims without provenance | science g6 (8) and social_science g6 (10): 0 claims |
| Claim review status | unreviewed 456, verified 1, ambiguous 1 |
| Typed edges | 447 (prerequisite 202, leads_to 144, has_component 42, is_type_of 34, sequential 25) |
| Teaching entries | 47 (all Class 10, all in current syllabus, all with attempt-first fields) |
| Teaching review status | **ai_expert_reviewed 26, ai_reviewed 21**, human_approved 0 |
| Teaching `visual_svg` | 0 of 47 filled (superseded by `interactive_spec`) |
| Teaching `interactive_spec` | 46 of 47 filled (25 of the 26 servable entries have a widget; the irrationality proof has none) |
| RLS on `concept_teaching_entries` | ENABLED 2026-12-14 (was off: anon key had full read/write) |
| `teaching_human_feedback` | 0 rows |
| `genome_mastery` | 0 rows (engine wired, never exercised by a real quiz) |
| `exam_registry` / `concept_exam_relevance` | 9 exams / 0 relevance rows |
| App data | 3 auth users, 5 projects, 4448 chunks, 1 topic_performance row; last app_logs entry 2026-07-01 |
| Migrations recorded live | 54; latest `20261214105603_c10_interactive_specs_v1` |

## Expert review panel - where it stopped

The panel HAS been run across all 47 Class 10 entries (two full runs, last write 2026-08-04).

- 26 passed -> `ai_expert_reviewed`.
- 21 still `ai_reviewed`. Recorded reason: only one provider answered (Mistral), and a
  panel needs 2+ independent models, so the entries were left waiting, not rejected.
- Pending ids: MATH-C10CH05-003, CH06-001/002/003, CH07-001, CH08-001/002, CH09-002/003,
  CH10-001/002, CH11-001/002/003, CH12-002/003, CH13-002/003, CH14-001/003/004.
- After run 1 the script was tightened (pushed in `37d4990`): panel limited to
  SambaNova / Groq / Mistral (Cerebras 404s, NVIDIA 8B judged too weak to vote);
  arithmetic gate now only flags `needs_human`, never auto-rejects.
- CHECK: the recorded pass reason on the 26 lists NVIDIA among the providers. Confirm
  whether those passes pre-date the strong-models-only rule and need a re-run.

## Extraction coverage (repo `knowledge/`)

| Class | Source markdown | Extracted files | Live treatments | Notes |
|---|---|---|---|---|
| 6 Maths | yes | 11 | 81 | Gold standard |
| 7 Maths | 15 | 15 | 58 | |
| 8 Maths | 14 | 14 | 59 | Thin density (D5) |
| 9 Maths | 8 | 8 | 38 | **4 chapters missing (iemh109-112); their PDFs are not on disk either** |
| 10 Maths | 14 | 14 | 52 | Thin density (D5) |
| 11 Maths | 14 | 14 | 112 | Re-extracted in contract format (meta/objects/edges); provenance repaired |
| 12 Maths | 13 | 13 | 58 | Re-extracted in contract format; provenance repaired |
| 6 Science / Social Science | Ch1 each | - | 8 / 10 | Torture-test chapters, no claims |

Source PDFs (139 files) are gitignored on `main`; a copy is on branch
`local-snapshot-2026-12-14`.

## Drift register (repo vs live DB vs chat history)

| # | Drift | Status |
|---|---|---|
| D1 | mastery-engine.ts lost from chat | FIXED 2026-07-07; in repo, imported by quiz route and orchestrator |
| D2 | Classes 8-10 zero claims | FIXED 2026-07-07 (claims still `unreviewed`) |
| D3 | `genome_mastery` DDL missing from genome_migration.sql | FIXED 2026-07-07 |
| D4 | Class 7 source markdown missing | FIXED |
| D5 | g8-10 density collapse | OPEN - re-extraction optional |
| D6 | g11-12 seeded without provenance | **FIXED - verified 2026-12-14: 112/112 and 58/58 treatments have verbatim spans** |
| D7 | 4 live migrations are not committed in `supabase/migrations/`: `20260726142640_c10_resolve_panel_needs_human_2entries_v1`, `20260726143747_c10_quadratic_formula_human_resolution_v2`, `20260727044306_c10_reset_false_rejections_and_requeue_v1`, `20260804001932_c10_run2_resolutions_and_requeue_v1` | **OPEN - violates rebuild-from-git** |
| D8 | Serving gate mismatch (served only `human_approved`) | FIXED 2026-12-14 - `getApprovedTeachingEntry()` and `lib/learn.ts` serve `ai_expert_reviewed` and `human_approved`, with the attempt-first fields. 26 Class 10 entries now servable. |
| D9 | `CLAUDE.md` lists a 6-provider cascade; `lib/ai.ts` also has NVIDIA (8B) and Mistral | OPEN - doc only |
| D10 | `docs/STATE.md` (tracker written 2026-07-26) was never saved to the repo; this file supersedes it | CLOSED |
| D11 | Source markdown lost maths symbols set in the Symbol font (2,089 invisible private-use characters) | FIXED 2026-12-14 - `knowledge/scripts/repair-symbols.mjs` restored 2,070; 20 left on purpose |
| D12 | Displayed formulas (fractions, roots) are flattened or missing in source markdown, e.g. the quadratic formula in `jemh104.md` | OPEN - needs a formula-aware PDF reader (MinerU pilot pending) |
| D13 | Claim spans for Classes 7-10 are heading-length (137 of 207 under 25 characters); only 38 of 458 spans contain a maths symbol; teaching `ncert_span` for MATH-C10CH04-003 holds a formula that is not verbatim in the source markdown | OPEN |
| D14 | `knowledge/PIPELINE_RUNBOOK.md` documents Docling, but Classes 7-12 markdown is PyMuPDF4LLM output; `parser_name` is null on 297 claims | OPEN - doc and metadata |
| D15 | MATH-C10CH05-003 gave the AP sum as 330 (correct: 345) | FIXED 2026-12-14 in `c10_interactive_specs_v1`; entry is still `ai_reviewed` and must pass the panel |

## NCERT lesson section (built 2026-12-14)

- Pages: `/learn` (class picker, every chapter and concept with coverage status) and
  `/learn/[conceptId]` (lesson: NCERT statement and source line, explanation, widget,
  worked example, attempt-first question with hint ladder).
- No AI call on this path. Text is the reviewed teaching entry; the widget is computed
  in the browser from `interactive_spec`.
- 15 reusable widgets in `app/components/InteractiveWidget.tsx`, maths in
  `lib/interactive-spec.ts` (pure, unit-tested). Adding a concept to a widget is a
  database row, not code.
- Coverage on `/learn` today: Class 10 has 26 lessons live, 21 in review, 5 not in the
  current syllabus. Every other class lists its concepts as "Coming soon" (no teaching
  entries written yet).
- Not wired yet: attempt-first answers do not feed `genome_mastery`; no link to `/learn`
  from the dashboard.

## Immediate next steps (priority order)

1. Run `node knowledge/scripts/test-all-apis.mjs` - the keys in `.env.local` are 4+ months old.
2. Re-run the panel on the 21 pending entries: `node knowledge/scripts/expert-review-panel.mjs --grade 10`.
   Each pass makes one more lesson live on `/learn` with no code change.
3. Commit the 4 missing migration files (D7).
4. MinerU pilot on `jemh104.pdf` (D12), then decide on re-extraction and span repair (D13).
5. Class 9: download and convert iemh109-112, then extract and seed with claims.
6. Author teaching entries and widget settings for Classes 9, 8, 7, 6, then 11-12
   (411 entries), each through the panel before it is served.
7. Wire attempt-first results into the mastery engine; add a dashboard link to `/learn`.
8. Claims review pass (456 unreviewed).
9. Add `@sentry/nextjs` or guard the require.
10. Phase 5/6: auth gates on all API routes, rate limiting, streaming, Razorpay, hosting
    (Vercel Hobby is not allowed for commercial use), DPDP review.

## Not started

- Exam relevance mapping (`concept_exam_relevance` empty).
- Doubt bank; custom MCP server for authoring.
- Intelligence Layer / Orchestrator V2 (`INTELLIGENCE_LAYER_SPEC.md`) - tables exist, flow not built.
- Science, Social Science, Physics, Chemistry, Biology extraction beyond the two test chapters.

## Session log

- **2026-12-14 (session 2)** - Built the NCERT lesson section: `/learn` pages and API,
  15 browser-side widgets, `interactive_spec` column and Class 10 settings (migrations
  `20261214105428`, `20261214105603`), serving gate fix (D8), RLS enabled on
  `concept_teaching_entries`. Repaired maths symbols in source markdown (D11, commit
  `326da7b`). Validated: tsc 0, vitest 166/166, `next build` compiles. Assessed and
  recorded: OKF, OCR/PDF readers, the "setupsai" site list, local AI models.

- **2026-12-14** - Resume audit after a 4-month gap. Supabase restored from pause, data intact.
  Pushed outstanding local work (`37d4990`). Pushed 146 gitignored files (139 source PDFs/images,
  logs, build caches) to branch `local-snapshot-2026-12-14`; secrets, node_modules, .next,
  docling-env and `knowledge.zip` (over 95 MB) were not pushed. Re-verified build (tsc 0,
  vitest 121/121) and live DB. Closed D6 and D10, opened D7-D9. Attempt to move the repo to
  `C:\Projects` abandoned (folder locked); repo stays at `C:\Users\chitr\learnos`.
- **2026-07-20 to 2026-08-04** - NVIDIA switched to 8B model; expert panel built, run twice
  across Class 10, script hardened; 4 resolution/requeue migrations applied live (see D7).
- **2026-07-08 to 2026-07-19** - Cross-class edges, id normalisation, g11-12 re-extraction,
  syllabus audit, Class 10 teaching library authored, governance revert, attempt-first schema
  and retrofit, teaching_human_feedback.
- **2026-07-07** - Mastery engine rebuilt and wired; g8-10 claims backfilled; exam registry;
  subjects.json; CLAUDE.md, docs/, skills created; full audit (`docs/AUDIT_2026-07-07.md`).
