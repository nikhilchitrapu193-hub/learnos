-- Schema upgrade for the teaching library:
--  (1) attempt-first pedagogy fields (Brilliant-style "try before explain")
--  (2) visual_svg field (one inline diagram per entry)
--  (3) expanded review_status: adds ai_expert_reviewed (honest gate above ai_reviewed,
--      allowed to serve) and needs_human (adversarial panel disagreement -> escalate)
--  (4) AI-expert-panel tracking columns
-- Idempotent. Does not touch existing row content.

ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS attempt_prompt text;
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS attempt_answer text;
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS attempt_hint_ladder jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS visual_svg text;
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS visual_alt text;

ALTER TABLE concept_teaching_entries DROP CONSTRAINT IF EXISTS concept_teaching_entries_review_status_check;
ALTER TABLE concept_teaching_entries ADD CONSTRAINT concept_teaching_entries_review_status_check
  CHECK (review_status = ANY (ARRAY[
    'draft','ai_reviewed','ai_expert_reviewed','needs_human','human_approved','rejected'
  ]));

ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS expert_panel_result jsonb;
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS expert_reviewed_at timestamptz;
