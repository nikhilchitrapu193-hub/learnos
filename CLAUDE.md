# LearnOS — Project Brief for AI Agents

> This file is the entry point for every new chat/agent session (Claude.ai, Claude Code,
> Cursor, Opus, Fable — any model). Read it fully, then read `docs/PROJECT_STATE.md`
> for live status before writing any code. Deeper workflow rules live in
> `.claude/skills/`. Next.js-specific rules: see `AGENTS.md`.

## What this is

LearnOS is an AI-powered adaptive tutoring platform for Indian students — CBSE/NCERT
Classes 6-12 plus competitive exams (JEE, NEET). Positioning: **"the adaptive tutor
that can show its work"** — every claim traceable to a verbatim NCERT source span,
in explicit contrast to opaque adaptive systems (Knewton et al.) that failed on trust.

Owner: Nikhil Chitrapu. Local operator: Rapa, Hyderabad, Windows 11,
repo at `C:\Users\chitr\learnos`. GitHub: `nikhilchitrapu193-hub/learnos` (private, `main`).

## Stack

- Next.js 16.2.4 (App Router, Turbopack) + TypeScript (`strictNullChecks: true`, `strict: false`)
- Supabase PostgreSQL 17 + pgvector — project **`wakgjnaquetspmfuscrl`** (ap-southeast-2).
  WARNING: a second project `hdrxijtvtohcmkiyxnsi` exists and must NEVER be used.
- AI cascade (order matters): SambaNova -> Groq -> Cerebras -> Gemini -> OpenRouter -> Ollama
- Embeddings: Cohere `embed-v4.0`, 1536 dims
- Sentry + PostHog integrated but dormant (unkeyed). `lib/error-logger.ts` -> console + `app_logs` table.
- Tests: vitest (`npm test`). Types: `npx tsc --noEmit`. Both must be 0-failure before delivery.

## The two core systems

1. **Knowledge Genome** — provenance-backed curriculum knowledge graph.
   - Single unified concept store, grade-scoped via `concept_treatments` rows (never per-class graphs)
   - `kind` enum (10): concept, skill, principle, procedure, misconception, representation,
     cultural, agent, taxonomy, UNCLEAR. **Misconceptions are first-class nodes, never annotations.**
   - Edges carry two independent dimensions: `relationship_type` (prerequisite, leads_to,
     sequential, has_component, is_type_of) and `edge_tier` (EXPLICIT, CURRICULUM_INFERRED,
     PEDAGOGICAL_HYPOTHESIS). Never collapse them.
   - **Claim-level verbatim source spans are the anti-hallucination guarantee. A concept
     seeded without `concept_source_claims` rows is a defect, not a shortcut.**
   - Contract: `knowledge/CONTRACT_V1.md`. Pipeline: `knowledge/PIPELINE_RUNBOOK.md`
     and `.claude/skills/genome-pipeline/SKILL.md`.

2. **Mastery engine** (hybrid BKT) — locked decisions:
   - Soft-AND prerequisite semantics via geometric mean
   - Priors clamped to 0.1-0.9; edge tier weights the prior contribution
   - **Evidenced posteriors lock against upstream propagation** (documented cause of
     high-profile adaptive-learning failures — never relax this)
   - Misconception nodes use inverted update semantics
   - DB table: `genome_mastery` (see `supabase/genome_migration.sql`)

## Hard rules (violations are bugs)

1. **Rebuild-from-git:** the committed SQL in `supabase/` must fully recreate the live
   schema. Verify against the LIVE database via Supabase MCP — never trust committed SQL alone.
2. **Provenance:** every seeded treatment gets source claims with verbatim spans.
3. **`concepts` table dual columns:** populate BOTH legacy `title` AND `canonical_name`
   (existing `lib/knowledge-graph.ts` still reads `title`).
4. **No non-ASCII characters in TypeScript files** — causes silent module-resolution
   failures across the whole import chain on this setup.
5. **Never extract chapters inside a chat without the local source markdown existing
   first** (PyMuPDF4LLM step). In-chat extraction desynced repo<->DB for Class 7 once
   and Classes 8-10 a second time. The markdown on disk is part of the provenance chain.
6. Schema changes: `apply_migration` (never bare `execute_sql` for DDL); wrap constraint
   adds in `DO $$ ... EXCEPTION WHEN duplicate_object THEN NULL; END $$`.
7. `CREATE TABLE IF NOT EXISTS` fails silently when the table pre-exists with a different
   shape — check `to_regclass()` first when it matters.

## Delivery protocol (Rapa's strict preference — see .claude/skills/delivery-protocol/)

- Complete replacement files with exact repo paths; NEW or REPLACE status per file
- All phases delivered simultaneously; no stopping mid-build to explain; no zips; never partial edits
- Real `tsc --noEmit` + `vitest` runs before delivery — no assumed correctness
- Open architectural debate first; when Rapa can't choose, make the call and state it explicitly
- PowerShell `push` alias = git add + commit + push. Audit snapshots:
  `git archive --format=zip HEAD -o learnos-latest.zip`

## Where things stand

Always read `docs/PROJECT_STATE.md` (living document — update it whenever state changes)
and the latest `docs/AUDIT_*.md` before starting work.
