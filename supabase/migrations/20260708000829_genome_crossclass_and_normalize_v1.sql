-- Migration: genome_crossclass_and_normalize_v1
-- Date: 2026-07-08
-- Purpose:
--   1. Normalize legacy MATH-FRAC-* concept_ids to MATH-C6CH7-* (grade-6 Fractions, Ganita Prakash Ch7)
--   2. Fix malformed chapter_ref values (strip leaked ": Title" suffix) for C7CH11/14/15
--   3. Add forward cross-class prerequisite edges for grade transitions 6->7, 7->8, 8->9, 9->10
--      (completes the progression ladder; 10->11 and 11->12 already existed)
--   4. Remove one spurious backward 9->8 edge that inverted prerequisite direction
-- Idempotent-safe: rename guarded by LIKE filter; edge inserts assume clean prior state.

BEGIN;

-- 1. Rename MATH-FRAC-0NN -> MATH-C6CH7-0NN (FK-safe: edges reference concepts.id uuid, not concept_id text)
UPDATE concepts
SET concept_id = replace(concept_id, 'MATH-FRAC-', 'MATH-C6CH7-')
WHERE concept_id LIKE 'MATH-FRAC-%';

-- 2a. Fix chapter_ref for renamed grade-6 Fractions treatments
UPDATE concept_treatments t
SET chapter_ref = 'MATH-C6CH7'
FROM concepts c
WHERE t.concept_id = c.id AND c.concept_id LIKE 'MATH-C6CH7-%';

-- 2b. Strip ": Title" suffix from malformed chapter_refs (e.g. 'MATH-C7CH11: Finding Common Ground')
UPDATE concept_treatments
SET chapter_ref = split_part(chapter_ref, ':', 1)
WHERE chapter_ref ~ '^MATH-C[0-9]+CH[0-9]+:';

-- 3. Cross-class progression edges (source=cross_class_v1, CURRICULUM_INFERRED, confidence 0.7)
INSERT INTO concept_edges (from_concept_id, to_concept_id, edge_type, relationship_type, edge_tier, confidence, source)
SELECT cf.id, ct.id, 'prerequisite','prerequisite','CURRICULUM_INFERRED',0.7,'cross_class_v1'
FROM (VALUES
  ('MATH-C6CH7-001','MATH-C7CH8-001'),
  ('MATH-C6CH10-001','MATH-C7CH10-001'),
  ('MATH-C6CH5-001','MATH-C7CH11-001'),
  ('MATH-C6CH2-005','MATH-C7CH5-001'),
  ('MATH-C6CH1-002','MATH-C7CH15-001'),
  ('MATH-C7CH8-001','MATH-C8CH07-001'),
  ('MATH-C7CH4-002','MATH-C8CH06-001'),
  ('MATH-C7CH4-003','MATH-C8CH08-001'),
  ('MATH-C7CH7-001','MATH-C8CH09-001'),
  ('MATH-C7CH12-003','MATH-C8CH10-001'),
  ('MATH-C8CH01-001','MATH-C9CH03-001'),
  ('MATH-C8CH06-004','MATH-C9CH04-001'),
  ('MATH-C8CH08-001','MATH-C9CH02-001'),
  ('MATH-C8CH06-003','MATH-C9CH02-005'),
  ('MATH-C8CH12-001','MATH-C9CH07-001'),
  ('MATH-C9CH02-001','MATH-C10CH02-001'),
  ('MATH-C9CH03-001','MATH-C10CH01-002'),
  ('MATH-C9CH08-002','MATH-C10CH05-001'),
  ('MATH-C9CH01-001','MATH-C10CH07-001'),
  ('MATH-C9CH05-001','MATH-C10CH10-001')
) AS ed(fromc,toc)
JOIN concepts cf ON cf.concept_id=ed.fromc
JOIN concepts ct ON ct.concept_id=ed.toc;

-- 4. Remove spurious backward edge (grade9 AP -> grade8 Solving Linear Equations)
DELETE FROM concept_edges e
USING concepts cf, concepts ct
WHERE e.from_concept_id=cf.id AND e.to_concept_id=ct.id
  AND cf.concept_id='MATH-C9CH08-002' AND ct.concept_id='MATH-C8CH08-002'
  AND e.source='genome_pipeline_v3';

COMMIT;
