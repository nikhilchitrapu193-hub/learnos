-- ============================================================
-- LearnOS Knowledge Genome — Contract v1.1 (matches LIVE schema)
-- Project: wakgjnaquetspmfuscrl
--
-- REGENERATED 2026-07-06 from the live database, because the previous
-- version of this file described a schema that was never applied
-- (8-kind enum, edge_type holding tier values, invalid UNIQUE syntax).
-- Rule restored: if Supabase dies, THIS FILE rebuilds the genome schema.
--
-- Idempotent by design:
--   • Fresh database  → CREATE TABLE builds everything
--   • Existing tables → ADD COLUMN IF NOT EXISTS upgrades in place
--     (the live `concepts` table predates the genome; it began life as
--      the per-project knowledge-graph table with title/subject/embedding)
-- ============================================================

-- ---------------------------------------------------------------
-- TABLE 1: concepts — identity layer. One row per canonical concept.
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concepts (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Legacy knowledge-graph columns (still used by lib/knowledge-graph.ts)
  title          TEXT NOT NULL,
  description    TEXT,
  subject        TEXT,
  canonical_id   UUID,
  embedding      VECTOR(1536),
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  -- Genome identity columns
  concept_id     TEXT,                  -- e.g. MATH-FRAC-001
  canonical_name TEXT,
  aliases        TEXT[] DEFAULT '{}',
  kind           TEXT,
  subject_domain TEXT,
  identity_note  TEXT,                  -- A2 reserve: identity ambiguity notes
  is_learnable   BOOLEAN NOT NULL DEFAULT true  -- v1.1: semantic entities
                                                -- (agent/taxonomy) can exist
                                                -- without learner state
);

-- Upgrade path for a pre-genome concepts table
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS concept_id     TEXT;
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS canonical_name TEXT;
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS aliases        TEXT[] DEFAULT '{}';
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS kind           TEXT;
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS subject_domain TEXT;
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS identity_note  TEXT;
ALTER TABLE concepts ADD COLUMN IF NOT EXISTS is_learnable   BOOLEAN NOT NULL DEFAULT true;

-- Contract v1 kind enum: 10 values (A1 verdict — cross-domain torture test)
DO $$ BEGIN
  ALTER TABLE concepts DROP CONSTRAINT IF EXISTS concepts_kind_check;
  ALTER TABLE concepts ADD CONSTRAINT concepts_kind_check CHECK (kind IN (
    'concept','skill','principle','procedure','misconception',
    'representation','cultural','agent','taxonomy','UNCLEAR'
  ));
END $$;

DO $$ BEGIN
  ALTER TABLE concepts ADD CONSTRAINT concepts_concept_id_unique UNIQUE (concept_id);
EXCEPTION WHEN duplicate_table OR duplicate_object THEN NULL;
END $$;

-- ---------------------------------------------------------------
-- TABLE 2: concept_treatments — how a concept appears in ONE
-- curriculum context. Grade-specific content lives here as rows.
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concept_treatments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id      UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  curriculum      TEXT NOT NULL DEFAULT 'NCERT',
  grade           INT,
  chapter_ref     TEXT,
  section_ref     TEXT,
  definition      TEXT,
  expected_depth  TEXT CHECK (expected_depth IN ('introductory','developing','mastery')),
  formulas        TEXT[] DEFAULT '{}',
  bloom_level     TEXT CHECK (bloom_level IN (
                    'remember','understand','apply','analyse','evaluate','create')),
  exam_weight_cbse NUMERIC(3,2),
  exam_weight_jee  NUMERIC(3,2),
  exam_weight_neet NUMERIC(3,2),
  difficulty       TEXT CHECK (difficulty IN ('easy','medium','hard')),
  estimated_study_minutes INT,
  status          TEXT NOT NULL DEFAULT 'ai_extracted'
                  CHECK (status IN ('ai_extracted','teacher_reviewed','official','needs_review')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- TABLE 3: concept_edges — typed graph relationships.
-- TWO SEPARATE DIMENSIONS (never collapse them again):
--   relationship_type = WHAT the relation means
--   edge_tier         = HOW we know it (evidence strength)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concept_edges (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_concept_id UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  to_concept_id   UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  edge_type       TEXT NOT NULL,        -- legacy column (knowledge-graph era)
  weight          DOUBLE PRECISION,     -- legacy column
  source          TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  -- Semantic relation (Contract v1: 5 values, A3 verdict)
  relationship_type TEXT CHECK (relationship_type IN (
    'prerequisite','leads_to','sequential','has_component','is_type_of')),
  -- Evidence tier
  edge_tier       TEXT CHECK (edge_tier IN (
    'EXPLICIT','CURRICULUM_INFERRED','PEDAGOGICAL_HYPOTHESIS')),
  context         TEXT,                 -- "JEE" | "Class 9" | null = all
  and_group_id    UUID,                 -- A3 reserve: AND-group hyperedges.
                                        -- UUID type: seeders must generate a
                                        -- real UUID per group, not a label.
  confidence      NUMERIC(3,2) DEFAULT 0.5,
  review_status   TEXT DEFAULT 'unreviewed'
                  CHECK (review_status IN ('unreviewed','approved','rejected','needs_evidence')),
  UNIQUE (from_concept_id, to_concept_id, edge_type)
);

ALTER TABLE concept_edges ADD COLUMN IF NOT EXISTS relationship_type TEXT;
ALTER TABLE concept_edges ADD COLUMN IF NOT EXISTS edge_tier TEXT;
ALTER TABLE concept_edges ADD COLUMN IF NOT EXISTS context TEXT;
ALTER TABLE concept_edges ADD COLUMN IF NOT EXISTS and_group_id UUID;
ALTER TABLE concept_edges ADD COLUMN IF NOT EXISTS confidence NUMERIC(3,2) DEFAULT 0.5;
ALTER TABLE concept_edges ADD COLUMN IF NOT EXISTS review_status TEXT DEFAULT 'unreviewed';

-- ---------------------------------------------------------------
-- TABLE 4: concept_source_claims — claim-level provenance.
-- v1.1 adds parser lineage + three-stage validity:
--   span (automated) → entailment (review) → mapping (review)
-- Span-found is NOT a hallucination guarantee; it only proves the
-- text exists. Entailment and mapping are separate questions.
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concept_source_claims (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  treatment_id      UUID NOT NULL REFERENCES concept_treatments(id) ON DELETE CASCADE,
  claim_text        TEXT NOT NULL,
  source_document   TEXT NOT NULL,
  source_page       INT,
  source_section    TEXT,
  verbatim_span     TEXT NOT NULL,
  extraction_hash   TEXT,
  extractor_version TEXT,
  confidence        NUMERIC(3,2) DEFAULT 0.8,
  review_status     TEXT NOT NULL DEFAULT 'unreviewed'
                    CHECK (review_status IN ('unreviewed','verified','rejected','ambiguous')),
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  -- v1.1 parser lineage (a future Docling can parse the same PDF differently)
  parser_name            TEXT,          -- "docling"
  parser_version         TEXT,          -- "2.110.0"
  source_file            TEXT,          -- "knowledge/source_markdown/fegp107.md"
  source_markdown_sha256 TEXT,          -- hash of the exact parse artifact
  -- v1.1 three-stage validity
  entailment_status TEXT NOT NULL DEFAULT 'unverified'
                    CHECK (entailment_status IN ('unverified','entailed','contradicted','ambiguous')),
  mapping_status    TEXT NOT NULL DEFAULT 'unverified'
                    CHECK (mapping_status IN ('unverified','correct_kind','wrong_kind','ambiguous'))
);

ALTER TABLE concept_source_claims ADD COLUMN IF NOT EXISTS parser_name TEXT;
ALTER TABLE concept_source_claims ADD COLUMN IF NOT EXISTS parser_version TEXT;
ALTER TABLE concept_source_claims ADD COLUMN IF NOT EXISTS source_file TEXT;
ALTER TABLE concept_source_claims ADD COLUMN IF NOT EXISTS source_markdown_sha256 TEXT;
ALTER TABLE concept_source_claims ADD COLUMN IF NOT EXISTS entailment_status TEXT NOT NULL DEFAULT 'unverified';
ALTER TABLE concept_source_claims ADD COLUMN IF NOT EXISTS mapping_status TEXT NOT NULL DEFAULT 'unverified';

-- ---------------------------------------------------------------
-- learning_events: decision-context reservation (v1.1).
-- Stays NULL until the teaching-policy engine exists. Reserved now
-- because candidate actions cannot be reconstructed after the fact.
-- ---------------------------------------------------------------
ALTER TABLE learning_events ADD COLUMN IF NOT EXISTS decision_context JSONB;

-- ---------------------------------------------------------------
-- INDEXES
-- ---------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_concepts_concept_id   ON concepts(concept_id);
CREATE INDEX IF NOT EXISTS idx_concepts_kind         ON concepts(kind);
CREATE INDEX IF NOT EXISTS idx_treatments_concept    ON concept_treatments(concept_id);
CREATE INDEX IF NOT EXISTS idx_treatments_curriculum ON concept_treatments(curriculum, grade);
CREATE INDEX IF NOT EXISTS idx_edges_from            ON concept_edges(from_concept_id);
CREATE INDEX IF NOT EXISTS idx_edges_to              ON concept_edges(to_concept_id);
CREATE INDEX IF NOT EXISTS idx_edges_relationship    ON concept_edges(relationship_type);
CREATE INDEX IF NOT EXISTS idx_edges_and_group       ON concept_edges(and_group_id) WHERE and_group_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_claims_treatment      ON concept_source_claims(treatment_id);
CREATE INDEX IF NOT EXISTS idx_claims_span_hash      ON concept_source_claims(extraction_hash);

-- ---------------------------------------------------------------
-- RLS: genome is public-read, written only by the offline pipeline
-- via the service role (which bypasses RLS).
-- ---------------------------------------------------------------
ALTER TABLE concepts              ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_treatments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_edges         ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_source_claims ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "genome_public_read_concepts"   ON concepts              FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "genome_public_read_treatments" ON concept_treatments    FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "genome_public_read_edges"      ON concept_edges         FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "genome_public_read_claims"     ON concept_source_claims FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------
-- SECTION 5: genome_mastery — hybrid BKT learner state per project.
-- ADDED 2026-07-07: this table was applied live on 2026-07-06 as
-- migration `genome_mastery_hybrid_bkt` but was missing from this
-- file — a rebuild-from-git violation. Regenerated from the LIVE
-- schema (information_schema + pg_constraint + pg_policy).
--
-- Locked semantics (implemented in lib/mastery-engine.ts):
--   • soft-AND prerequisites via geometric mean
--   • priors clamped to the 0.1–0.9 band
--   • edge_tier weights prior contribution
--   • has_direct_evidence=true LOCKS the posterior against
--     upstream propagation (never relax)
--   • misconception nodes use inverted update semantics
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS genome_mastery (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id          UUID NOT NULL,
  concept_id          UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  mastery_prob        NUMERIC NOT NULL DEFAULT 0.300,
  prior_prob          NUMERIC,
  p_learn             NUMERIC NOT NULL DEFAULT 0.300,
  p_guess             NUMERIC NOT NULL DEFAULT 0.250,
  p_slip              NUMERIC NOT NULL DEFAULT 0.100,
  observation_count   INT     NOT NULL DEFAULT 0,
  has_direct_evidence BOOLEAN NOT NULL DEFAULT false,
  params_version      TEXT    NOT NULL DEFAULT 'bkt_v1',
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

DO $$ BEGIN
  ALTER TABLE genome_mastery
    ADD CONSTRAINT genome_mastery_project_id_concept_id_key UNIQUE (project_id, concept_id);
EXCEPTION WHEN duplicate_table OR duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_genome_mastery_project ON genome_mastery(project_id);
CREATE INDEX IF NOT EXISTS idx_genome_mastery_concept ON genome_mastery(concept_id);

ALTER TABLE genome_mastery ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "genome_mastery_service_role_all" ON genome_mastery
    FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------
-- SECTION 6: exam registry + concept-exam relevance (2026-07-07).
-- Applied live as migration `exam_registry_and_relevance`. Replaces the
-- hardcoded exam_weight_cbse/jee/neet columns pattern: any Indian exam
-- (JEE, NEET, CUET, NTSE, Olympiads, state exams) is a ROW in
-- exam_registry; per-concept importance is a row in
-- concept_exam_relevance(concept_id, exam_code, weight). The legacy
-- exam_weight_* columns on concept_treatments remain for backward compat.
-- Registry config mirror: knowledge/subjects.json
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS exam_registry (
  code            TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  conducting_body TEXT,
  kind            TEXT NOT NULL DEFAULT 'competitive',
  grades          INT[] DEFAULT '{}',
  active          BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS concept_exam_relevance (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id  UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  exam_code   TEXT NOT NULL REFERENCES exam_registry(code) ON DELETE CASCADE,
  weight      NUMERIC(3,2) NOT NULL DEFAULT 0.50,
  notes       TEXT,
  source      TEXT,
  review_status TEXT NOT NULL DEFAULT 'unreviewed',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
DO $$ BEGIN
  ALTER TABLE concept_exam_relevance
    ADD CONSTRAINT concept_exam_relevance_uniq UNIQUE (concept_id, exam_code);
EXCEPTION WHEN duplicate_table OR duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS idx_exam_relevance_exam ON concept_exam_relevance(exam_code);
CREATE INDEX IF NOT EXISTS idx_exam_relevance_concept ON concept_exam_relevance(concept_id);

ALTER TABLE exam_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_exam_relevance ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "exam_registry_public_read" ON exam_registry FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "concept_exam_relevance_public_read" ON concept_exam_relevance FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

INSERT INTO exam_registry (code, name, conducting_body, kind, grades) VALUES
  ('CBSE_X',       'CBSE Board Examination Class X',   'CBSE', 'board',       '{10}'),
  ('CBSE_XII',     'CBSE Board Examination Class XII',  'CBSE', 'board',       '{12}'),
  ('JEE_MAIN',     'JEE Main',                          'NTA',  'competitive', '{11,12}'),
  ('JEE_ADVANCED', 'JEE Advanced',                      'IIT',  'competitive', '{11,12}'),
  ('NEET_UG',      'NEET UG',                           'NTA',  'competitive', '{11,12}'),
  ('CUET_UG',      'CUET UG',                           'NTA',  'competitive', '{12}'),
  ('NTSE',         'National Talent Search Examination','NCERT','scholarship', '{10}'),
  ('IOQM',         'Indian Olympiad Qualifier in Mathematics','MTA/HBCSE','olympiad','{8,9,10,11,12}'),
  ('NSE',          'National Standard Examinations (Sci Olympiads)','IAPT/HBCSE','olympiad','{11,12}')
ON CONFLICT (code) DO NOTHING;
