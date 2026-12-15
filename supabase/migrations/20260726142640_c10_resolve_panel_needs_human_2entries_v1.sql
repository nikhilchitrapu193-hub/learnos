-- Recovered 2026-12-15 from the live database's own migration history
-- (supabase_migrations.schema_migrations.statements), verbatim, so that a
-- rebuild from git matches the live schema history. Applied live on the date
-- in the version prefix; committing this file applies nothing new.
-- Resolve the two needs_human verdicts from the expert panel's first real run.
--
-- 1. MATH-C10CH01-003 (Irrational Numbers Proof): the adversary claimed
--    "only even numbers have even squares" is incorrect. That claim is FALSE:
--    odd² = (2k+1)² = 2(2k²+2k)+1 is always odd (also verified exhaustively in
--    code for n up to 100000). The entry is mathematically sound. Promoted to
--    ai_expert_reviewed with the dismissal recorded.
UPDATE concept_teaching_entries
SET review_status = 'ai_expert_reviewed',
    expert_reviewed_at = now(),
    expert_panel_result = COALESCE(expert_panel_result, '{}'::jsonb) || jsonb_build_object(
      'human_resolution', 'Adversary fault DISMISSED: claimed "only even numbers have even squares" is incorrect, but this is a true parity fact (odd squares are always odd; code-verified exhaustively to 100000). Entry is sound.',
      'resolved_at', now()::text,
      'panel_run', 'dry-run 3-entry pilot, 4 distinct providers (SambaNova, Groq, Mistral, NVIDIA)'
    )
WHERE concept_id = 'MATH-C10CH01-003' AND grade = 10;

-- 2. MATH-C10CH04-003 (Quadratic Formula): the alignment persona correctly
--    caught that the definition's "provided b²−4ac ≥ 0" condition was not in
--    the stored ncert_span. Fix: widen the span to include NCERT's actual
--    discriminant sentence from jemh104 (Reprint 2026-27, p.45), which fully
--    grounds the condition. The persona's other objection (attempt answer too
--    brief) is a misreading of the attempt/hint structure and is dismissed.
--    Entry returns to ai_reviewed to be re-run through the panel with the
--    corrected span.
UPDATE concept_teaching_entries
SET ncert_span = 'a formula, now known as the quadratic formula, for solving a quadratic equation: x = (−b ± √(b²−4ac)) / 2a. If b² – 4ac < 0, then there is no real number whose square is b² – 4ac. Therefore, there are no real roots for the given quadratic equation in this case. Since b² – 4ac determines whether the quadratic equation ax² + bx + c = 0 has real roots or not, b² – 4ac is called the discriminant of this quadratic equation.',
    review_status = 'ai_reviewed',
    expert_panel_result = COALESCE(expert_panel_result, '{}'::jsonb) || jsonb_build_object(
      'human_resolution', 'Span WIDENED to include NCERT''s discriminant passage (jemh104 p.45), grounding the "b²−4ac ≥ 0" condition the alignment persona correctly flagged as un-spanned. Second objection (attempt answer brevity) dismissed as a structural misreading. Re-queued for panel.',
      'resolved_at', now()::text
    )
WHERE concept_id = 'MATH-C10CH04-003' AND grade = 10;
