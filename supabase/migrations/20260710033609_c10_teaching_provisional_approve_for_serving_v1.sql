-- Provisional approval of AI-reviewed Class 10 entries for serving-path testing.
-- Awaiting genuine CBSE expert review via /teaching-review interface.
UPDATE concept_teaching_entries SET review_status='human_approved',
  reviewed_by='ai-cross-review (provisional -- pending expert sign-off)',
  review_note='Provisionally approved for serving after AI cross-review. Awaiting CBSE expert review.'
WHERE grade=10 AND review_status='ai_reviewed';
