---
name: supabase-ops
description: Use for any LearnOS database work — migrations, schema changes, seeding, audits, or verifying schema state. Covers the rebuild-from-git rule, live-schema verification via MCP, idempotency patterns, and known Postgres footguns in this project.
---

# Supabase operations

Active project: **`wakgjnaquetspmfuscrl`** (ap-southeast-2, PostgreSQL 17 + pgvector,
pg_trgm enabled). The other project `hdrxijtvtohcmkiyxnsi` is inactive — NEVER touch it.
Claude has direct MCP access (execute_sql, apply_migration); Rapa should not need the dashboard.

## Rules

1. **Rebuild-from-git.** `supabase/genome_migration.sql` must fully recreate the live
   genome schema. Any live table/column not represented there is a critical bug.
   After ANY applied migration, regenerate or extend the committed SQL in the same session.
2. **Live schema is truth, committed SQL is a claim.** Audits verify against the live
   DB via MCP (`information_schema`, `pg_constraint`, `pg_indexes`, `pg_policy`,
   `supabase_migrations.schema_migrations`) — never audit committed SQL alone.
3. DDL goes through `apply_migration` (versioned), never bare `execute_sql`.
4. Idempotency patterns:
   - Constraints/policies: `DO $$ BEGIN ... EXCEPTION WHEN duplicate_object THEN NULL; END $$`
     (add `OR duplicate_table` for UNIQUE constraints).
   - `CREATE TABLE IF NOT EXISTS` silently no-ops if a differently-shaped table exists;
     when shape matters, check `SELECT to_regclass('public.<table>')` first and follow
     with `ADD COLUMN IF NOT EXISTS` upgrades (the genome migration models this correctly).
5. RLS: genome tables are public-read (offline pipeline writes via service role, which
   bypasses RLS). `genome_mastery` is service-role-only. New user-data tables need
   owner-scoped policies — never `USING (true)` for user data.
6. Bulk seeding: batch `INSERT ... VALUES` >> per-row REST. Cross-class edge inserts:
   LEFT JOIN so a missing target doesn't drop the row silently.

## Standard verification block (run at the start of any DB session)

```sql
SELECT
  (SELECT count(*) FROM concepts WHERE concept_id IS NOT NULL) genome_concepts,
  (SELECT count(*) FROM concept_treatments) treatments,
  (SELECT count(*) FROM concept_edges WHERE relationship_type IS NOT NULL) typed_edges,
  (SELECT count(*) FROM concept_source_claims) claims;
SELECT version, name FROM supabase_migrations.schema_migrations
ORDER BY version DESC LIMIT 5;
```

Compare against `docs/PROJECT_STATE.md` and update it if the numbers moved.
