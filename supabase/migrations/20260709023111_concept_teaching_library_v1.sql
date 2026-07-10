-- Pre-authored teaching library: one reviewed teaching entry per concept, served
-- to students directly so the tutor does NOT call the AI cascade for core curriculum.
CREATE TABLE IF NOT EXISTS concept_teaching_entries (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id        text NOT NULL,
  grade             int  NOT NULL,
  chapter_ref       text NOT NULL,
  canonical_name    text NOT NULL,
  in_current_syllabus boolean NOT NULL DEFAULT true,
  syllabus_note       text,
  hook              text,
  ncert_definition  text NOT NULL,
  ncert_span        text NOT NULL,
  ncert_source      text NOT NULL,
  plain_explanation text NOT NULL,
  worked_example    text NOT NULL,
  common_mistake    text,
  why_it_matters    text,
  online_sources    jsonb DEFAULT '[]'::jsonb,
  exemplar_refs     jsonb DEFAULT '[]'::jsonb,
  authored_by       text NOT NULL DEFAULT 'ai-authored',
  review_status     text NOT NULL DEFAULT 'draft' CHECK (review_status IN ('draft','ai_reviewed','human_approved','rejected')),
  version           int  NOT NULL DEFAULT 1,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (concept_id, version)
);
CREATE INDEX IF NOT EXISTS idx_teaching_concept ON concept_teaching_entries(concept_id);
CREATE INDEX IF NOT EXISTS idx_teaching_serve   ON concept_teaching_entries(concept_id, in_current_syllabus, review_status);
