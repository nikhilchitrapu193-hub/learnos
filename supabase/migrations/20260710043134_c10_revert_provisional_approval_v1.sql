-- Revert the provisional "human_approved" state that was set for serving-path
-- testing. Those 47 Class 10 entries had only AI cross-review, not genuine human
-- expert review -- marking them human_approved risked serving unreviewed content
-- to students, violating draft->ai_reviewed->human_approved governance.
UPDATE concept_teaching_entries
SET review_status = 'ai_reviewed',
    reviewed_by = NULL,
    review_note = 'Provisional human_approved reverted: had only AI cross-review, not genuine human/expert sign-off.'
WHERE grade = 10
  AND review_status = 'human_approved'
  AND reviewed_by LIKE 'ai-cross-review%';
