---
name: delivery-protocol
description: Use whenever delivering code, files, or architectural decisions to Rapa on LearnOS. Encodes the strict delivery format, validation requirements, decision-making style, and end-of-session continuity ritual.
---

# Delivery protocol (Rapa / LearnOS)

## File delivery — strict

- **Complete replacement files only.** Never diffs, never partial edits, never "add this
  snippet". Every file is delivered whole.
- Each file labeled with exact repo path and status: **NEW** or **REPLACE**.
- **All phases delivered simultaneously** — do not stop mid-build to explain or ask.
  Debate happens BEFORE the build, not during.
- No zip archives. Files presented individually.
- Filename encoding when a flat namespace is required: `__` replaces path separators
  (e.g. `lib__mastery-engine.ts`).

## Validation — no assumed correctness

- `npx tsc --noEmit` -> 0 errors, and `npm test` (vitest) -> all passing, on REAL runs
  before delivery. If the environment cannot run them, say so explicitly and mark the
  delivery unvalidated — never claim validation that didn't happen.
- After schema work: verify live DB state via Supabase MCP (see supabase-ops skill).

## Decision style

- Rapa prefers open architectural debate with explicit decision points and trade-offs.
- If Rapa says they can't choose: make the call, state it as "Decision: X, because Y",
  and record it (CONTRACT/PROJECT_STATE as appropriate).
- Locked decisions (mastery semantics, genome contract, edge dimensions) are not
  re-litigated casually — reopening one requires new evidence, stated as such.

## Environment facts

- Windows 11, PowerShell, Cursor editor, repo `C:\Users\chitr\learnos`.
- `push` alias = git add + commit + push.
- Audit snapshot: `git archive --format=zip HEAD -o learnos-latest.zip` (never zip the
  working directory — node_modules and logs pollute it).
- Dev logging: `npm run dev 2>&1 | Tee-Object -FilePath "learnos-session.log"` —
  note Tee-Object writes UTF-16; the log must stay gitignored.
- ASCII-only in .ts/.tsx files (non-ASCII causes silent module-resolution failures).

## End-of-session continuity ritual (MANDATORY)

Before the session ends:
1. Update `docs/PROJECT_STATE.md` — build health, DB truth numbers, drift register,
   next steps, session-log entry.
2. Ensure every file created in the chat was actually delivered AND Rapa confirmed it
   was saved+pushed. A file that exists only in a chat does not exist
   (this has already cost the project the mastery engine once).
3. If a migration was applied, confirm the committed SQL was updated to match.
