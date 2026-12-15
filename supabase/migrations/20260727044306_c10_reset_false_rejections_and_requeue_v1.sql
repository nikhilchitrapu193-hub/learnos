-- Recovered 2026-12-15 from the live database's own migration history
-- (supabase_migrations.schema_migrations.statements), verbatim, so that a
-- rebuild from git matches the live schema history. Applied live on the date
-- in the version prefix; committing this file applies nothing new.
-- Repair after first full panel run (2026-07-19):
-- 1. The 7 'rejected' entries were ALL false rejections from the arithmetic
--    gate's parser mangling fractions/ratios/superscripts (e.g. "4/52 = 1/13"
--    parsed as "4/52=1"). Verified: every rejected entry's math is correct.
--    The gate has been hardened and demoted (failures now -> needs_human).
-- 2. The 'needs_human' entries were dominated by (a) quota exhaustion leaving
--    <2 providers and (b) hallucinated adversary faults from the NVIDIA-8b
--    fallback quoting correct statements as errors. NVIDIA-8b has been removed
--    from the panel. Re-queue all for a clean strong-model re-run.
-- The 13 ai_expert_reviewed passes are left standing.
UPDATE concept_teaching_entries
SET review_status = 'ai_reviewed',
    expert_panel_result = COALESCE(expert_panel_result, '{}'::jsonb) || jsonb_build_object(
      'run1_repair', CASE
        WHEN review_status = 'rejected' THEN 'False rejection: arithmetic-gate parser bug (fractions/superscripts). Math verified correct. Re-queued.'
        ELSE 'Re-queued: run 1 verdict unreliable (quota exhaustion left <2 providers and/or weak-model adversary hallucinated faults on correct statements).'
      END,
      'repaired_at', now()::text
    )
WHERE grade = 10 AND review_status IN ('rejected','needs_human');
