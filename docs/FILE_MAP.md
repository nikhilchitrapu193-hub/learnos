# FILE MAP — where every delivered file goes

`__` in a delivered filename = path separator; `dotclaude` = `.claude`.
Save each file to the repo path below (repo root: C:\Users\chitr\learnos), then `push`.

## Session 3 build (2026-07-07)
| Delivered file | Repo path | Status |
|---|---|---|
| lib__mastery-engine.ts | lib\mastery-engine.ts | NEW |
| tests__unit__mastery-engine.test.ts | tests\unit\mastery-engine.test.ts | NEW |
| app__api__quiz__route.ts | app\api\quiz\route.ts | REPLACE |
| knowledge__scripts__backfill-claims.mjs | knowledge\scripts\backfill-claims.mjs | NEW |
| knowledge__subjects.json | knowledge\subjects.json | NEW |
| supabase__genome_migration.sql | supabase\genome_migration.sql | REPLACE |
| docs__GAP_MANIFEST.md | docs\GAP_MANIFEST.md | NEW |
| docs__UIUX_BLUEPRINT.md | docs\UIUX_BLUEPRINT.md | NEW |
| docs__PROJECT_STATE.md | docs\PROJECT_STATE.md | NEW/REPLACE |
| docs__AUDIT_2026-07-07.md | docs\AUDIT_2026-07-07.md | NEW |
| docs__FILE_MAP.md | docs\FILE_MAP.md | NEW |
| CLAUDE.md | CLAUDE.md | REPLACE |
| AGENTS.md | AGENTS.md | REPLACE |
| dotclaude__skills__genome-pipeline__SKILL.md | .claude\skills\genome-pipeline\SKILL.md | NEW |
| dotclaude__skills__supabase-ops__SKILL.md | .claude\skills\supabase-ops\SKILL.md | NEW |
| dotclaude__skills__delivery-protocol__SKILL.md | .claude\skills\delivery-protocol\SKILL.md | NEW |

Also add to `.gitignore`: `learnos-session.log` and `*.log`, then
`git rm --cached learnos-session.log`.

## Applied directly to the live database (no action needed, already done)
- 149 concept_source_claims backfilled for grades 8-10
- Migration `exam_registry_and_relevance` (mirrored in genome_migration.sql Section 6)

## After saving: verification ritual
1. `npx tsc --noEmit` -> 0 errors
2. `npm test` -> 121/121
3. `push`
4. `git archive --format=zip HEAD -o learnos-latest.zip` and upload for confirmation
