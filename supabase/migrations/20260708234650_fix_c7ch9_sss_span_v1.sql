-- Idempotent: repairs truncated verbatim_span 'SSS' on MATH-C7CH9-003 (SSS Congruence Rule).
-- Real span located in source gegp201 (Class 7 Ganita Prakash Part 2, Ch 9, line 146).
UPDATE concept_source_claims
SET verbatim_span = 'If two triangles have the same sidelengths, then they are congruent. We call this the SSS (Side Side Side) condition for congruence.',
    claim_text = 'The SSS (Side-Side-Side) condition: if two triangles have the same three side lengths, they are congruent.',
    source_section = '9',
    review_status = 'verified'
WHERE id = '573159bf-13b1-4c65-9fba-6bbe6cb10ace'
  AND verbatim_span = 'SSS';
