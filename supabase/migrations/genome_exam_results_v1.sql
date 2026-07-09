-- Records every exam attempt run by exam/run-exam.mjs against the live tutor stack.
CREATE TABLE IF NOT EXISTS genome_exam_results (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id            uuid NOT NULL,
  run_label         text,
  grade             int  NOT NULL,
  chapter_ref       text NOT NULL,
  concept_id        text,
  question_id       text NOT NULL,
  tier              text NOT NULL CHECK (tier IN ('recall','application','synthesis')),
  source            text NOT NULL CHECK (source IN ('exemplar','genome_derived','cbse_pattern','jee_pattern')),
  question_text     text NOT NULL,
  expected_answer   text,
  model_answer      text,
  provider          text,
  is_correct        boolean,
  grade_confidence  real,
  provenance_hit    boolean,
  provenance_span   text,
  latency_ms        int,
  error             text,
  created_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_gex_run    ON genome_exam_results(run_id);
CREATE INDEX IF NOT EXISTS idx_gex_grade  ON genome_exam_results(grade, chapter_ref);
CREATE INDEX IF NOT EXISTS idx_gex_tier   ON genome_exam_results(tier);
