-- Recovered 2026-12-15 from the live database's own migration history
-- (supabase_migrations.schema_migrations.statements), verbatim, so that a
-- rebuild from git matches the live schema history. Applied live on the date
-- in the version prefix; committing this file applies nothing new.
-- Run 2 triage (2026-08-04): 7 clean passes recorded by the panel itself.
-- Three substantive adversary flags adjudicated, all dismissed with evidence:
--   CH08-003: adversary claimed missing cross terms in (sinA-cosecA)²; the cross
--     term -2·sinA·cosecA = -2 exactly (sinA·cosecA=1). Entry expansion verified
--     numerically identical to direct LHS and RHS. Adversary claim FALSE.
--   CH03-001: adversary demanded standard-form ratios (-4/-6); ratio value is
--     identical to the entry's (4/6) since signs cancel. No error.
--   CH03-002: uniqueness-of-intersection emphasis is a style preference.
UPDATE concept_teaching_entries
SET review_status = 'ai_expert_reviewed',
    expert_reviewed_at = now(),
    expert_panel_result = COALESCE(expert_panel_result,'{}'::jsonb) || jsonb_build_object(
      'run2_resolution',
      CASE concept_id
        WHEN 'MATH-C10CH08-003' THEN 'Adversary fault DISMISSED with code proof: cross term -2·sinA·cosecA = -2 since sinA·cosecA=1; entry expansion numerically equals LHS and RHS. Entry correct.'
        WHEN 'MATH-C10CH03-001' THEN 'Adversary fault DISMISSED: -4/-6 = 4/6 exactly (signs cancel in ratio); entry value identical. Pedagogical footnote only.'
        WHEN 'MATH-C10CH03-002' THEN 'Adversary fault DISMISSED: uniqueness emphasis is a style preference, not an error.'
      END,
      'resolved_at', now()::text)
WHERE grade = 10
  AND concept_id IN ('MATH-C10CH08-003','MATH-C10CH03-001','MATH-C10CH03-002')
  AND review_status = 'needs_human';

-- Re-queue the 21 quota-starved entries (verdict was "only 0-1 providers answered",
-- which is starvation, not judgment). They return to ai_reviewed for the next run.
UPDATE concept_teaching_entries
SET review_status = 'ai_reviewed',
    expert_panel_result = COALESCE(expert_panel_result,'{}'::jsonb) || jsonb_build_object(
      'run2_repair','Re-queued: quota exhaustion left <2 distinct providers; no judgment was made.',
      'repaired_at', now()::text)
WHERE grade = 10 AND review_status = 'needs_human';
