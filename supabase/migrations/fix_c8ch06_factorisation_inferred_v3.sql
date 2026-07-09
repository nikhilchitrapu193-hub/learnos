-- Idempotent: MATH-C8CH06-003 (Factorisation) has no verbatim sentence in NEP source
-- hegp106 (Ganita Prakash Ch 6 teaches factorisation as the implicit inverse of
-- distribution). verbatim_span is NOT NULL, so an explicit sentinel is used that can
-- never be mistaken for a real quote. entailment_status allowed set is
-- {unverified,entailed,contradicted,ambiguous}; 'ambiguous' encodes "not cleanly
-- entailed by a verbatim span".
UPDATE concept_source_claims csc
SET verbatim_span = '[INFERRED — no verbatim source in NCERT Ganita Prakash Ch 6]',
    claim_text = 'Factorisation writes an algebraic expression as a product of its factors — the inverse of the distributive expansion taught in this chapter. NCERT presents this implicitly rather than as a stated definition; claim is curriculum-inferred, not verbatim.',
    review_status = 'ambiguous',
    entailment_status = 'ambiguous'
FROM concept_treatments ct
JOIN concepts c ON c.id = ct.concept_id
WHERE csc.treatment_id = ct.id
  AND c.concept_id = 'MATH-C8CH06-003'
  AND csc.verbatim_span IN ('ac', '[INFERRED — no verbatim source in NCERT Ganita Prakash Ch 6]');
