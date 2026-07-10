-- Columns to record expert-review decisions on teaching entries.
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS reviewed_by text;
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS review_note text;
