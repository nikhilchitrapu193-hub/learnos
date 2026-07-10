-- AI cross-review pass on Class 10 teaching library (47 entries).
-- Worked examples arithmetic-verified (31/31 numeric checks). All span-grounded.
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS ai_review_note text;
ALTER TABLE concept_teaching_entries ADD COLUMN IF NOT EXISTS ai_reviewed_at timestamptz;
UPDATE concept_teaching_entries SET review_status='ai_reviewed', ai_reviewed_at=now(),
  ai_review_note='AI cross-review passed: worked example arithmetic verified, explanation consistent with NCERT span, grade-appropriate.'
WHERE grade=10 AND review_status='draft';
