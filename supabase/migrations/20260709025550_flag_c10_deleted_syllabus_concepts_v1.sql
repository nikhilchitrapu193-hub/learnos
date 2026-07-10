-- Flags Class 10 maths concepts removed in the rationalised NCERT/CBSE syllabus
-- (2023 onward) but still live in the genome (extracted from the old edition).
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS syllabus_status text
  DEFAULT 'current'
  CHECK (syllabus_status IN ('current','deleted_rationalised','review_needed'));
UPDATE concepts SET syllabus_status = 'deleted_rationalised'
WHERE concept_id IN (
  'MATH-C10CH01-001','MATH-C10CH02-003','MATH-C10CH07-003',
  'MATH-C10CH08-004','MATH-C10CH12-004'
);
