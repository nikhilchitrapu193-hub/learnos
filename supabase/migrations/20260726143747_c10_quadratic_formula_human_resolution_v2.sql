-- Recovered 2026-12-15 from the live database's own migration history
-- (supabase_migrations.schema_migrations.statements), verbatim, so that a
-- rebuild from git matches the live schema history. Applied live on the date
-- in the version prefix; committing this file applies nothing new.
-- Human resolution of MATH-C10CH04-003 (Quadratic Formula) after second panel run.
-- Panel state: examiner (SambaNova) PASS, clarity (Mistral) PASS,
-- alignment (Groq) FAIL, adversary (NVIDIA) no fault.
-- The single FAIL objection is self-refuting: it claims the discriminant
-- calculation "16 - 4 = 12" is incorrect, then presents the "correct"
-- calculation as "4^2 - 4*1*1 = 16 - 4 = 12" -- identical numbers, identical
-- result. Its definitional complaint also contradicts the same persona's
-- objection from the prior run (previously: condition should not be added;
-- now: condition is missing). Two of three personas passed. The span was
-- already widened with NCERT's discriminant passage. No genuine error exists.
-- Resolution: promote to ai_expert_reviewed.
UPDATE concept_teaching_entries
SET review_status = 'ai_expert_reviewed',
    expert_reviewed_at = now(),
    expert_panel_result = COALESCE(expert_panel_result, '{}'::jsonb) || jsonb_build_object(
      'human_resolution_v2', 'Alignment persona (Groq) FAIL dismissed as self-refuting: its "correct calculation" (16-4=12) is identical to the entry''s. Its definitional objection contradicts its own prior-run objection. Examiner and clarity personas both PASSED. Entry is mathematically and provenance-sound.',
      'resolved_at_v2', now()::text
    )
WHERE concept_id = 'MATH-C10CH04-003' AND grade = 10;
