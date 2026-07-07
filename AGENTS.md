<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# LearnOS agent instructions

All agents (Cursor, Claude Code, any model) must read, in order:

1. `CLAUDE.md` — project brief, stack, hard rules, delivery protocol
2. `docs/PROJECT_STATE.md` — live status, drift register, next steps
3. `docs/AUDIT_*.md` (latest) — most recent expert audit findings
4. `.claude/skills/` — workflow playbooks:
   - `genome-pipeline/SKILL.md` — chapter extraction & seeding
   - `supabase-ops/SKILL.md` — migrations, live-schema verification
   - `delivery-protocol/SKILL.md` — how to deliver files to Rapa

Non-negotiables (full list in CLAUDE.md): rebuild-from-git for all schema,
verbatim source claims for every seeded concept, dual `title`/`canonical_name`
population, ASCII-only TypeScript, real tsc+vitest validation before delivery,
Supabase project `wakgjnaquetspmfuscrl` only.
