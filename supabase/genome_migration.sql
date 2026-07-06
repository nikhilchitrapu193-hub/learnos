-- ============================================================
-- LearnOS Knowledge Genome — Contract v1 Migration
-- Generated from: NCERT Class 6 Maths Chapter 7 (Fractions)
-- Verdicts: A1 → CHANGE (kind enum), A5 → CHANGE (misconception
--           as first-class node), A3 → RESERVE (hyperedge column)
-- Run this in Supabase SQL Editor (project wakgjnaquetspmfuscrl)
-- ============================================================

-- ---------------------------------------------------------------
-- TABLE 1: concepts
-- Identity layer. One row per canonical concept, ever.
-- "Velocity" lives here once. Grade/treatment lives in TABLE 2.
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concepts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Canonical identity
  concept_id    TEXT NOT NULL,           -- e.g. MATH-FRAC-001
  canonical_name TEXT NOT NULL,          -- e.g. "Fraction"
  aliases       TEXT[] DEFAULT '{}',     -- ["fractions", "fractional number"]

  -- Classification (A1 verdict: expanded kind enum)
  -- concept | skill | principle | procedure | misconception
  -- representation | cultural | UNCLEAR
  kind          TEXT NOT NULL DEFAULT 'concept'
                CHECK (kind IN (
                  'concept','skill','principle','procedure',
                  'misconception','representation','cultural','UNCLEAR'
                )),

  subject_domain TEXT NOT NULL,          -- "mathematics"

  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE (concept_id)
);

-- ---------------------------------------------------------------
-- TABLE 2: concept_treatments
-- How a concept appears in ONE curriculum context.
-- Grade-specific content lives HERE as rows, not inside concepts.
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concept_treatments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id      UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,

  -- Curriculum context
  curriculum      TEXT NOT NULL DEFAULT 'NCERT',  -- NCERT | NIOS | JEE | NEET
  grade           INT,                            -- 6, 7, 8 … 12
  chapter_ref     TEXT,                           -- "Ch 7: Fractions"
  section_ref     TEXT,                           -- "7.1 Fractional Units"

  -- Content
  definition      TEXT,
  expected_depth  TEXT CHECK (expected_depth IN ('introductory','developing','mastery')),
  formulas        TEXT[] DEFAULT '{}',
  bloom_level     TEXT CHECK (bloom_level IN (
                    'remember','understand','apply','analyse','evaluate','create'
                  )),
  exam_weight_cbse  NUMERIC(3,2),   -- 0.0–1.0
  exam_weight_jee   NUMERIC(3,2),
  exam_weight_neet  NUMERIC(3,2),
  difficulty        TEXT CHECK (difficulty IN ('easy','medium','hard')),
  estimated_study_minutes INT,

  -- Provenance (claim-level — see TABLE 4)
  status          TEXT NOT NULL DEFAULT 'ai_extracted'
                  CHECK (status IN (
                    'ai_extracted','teacher_reviewed','official','needs_review'
                  )),

  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- TABLE 3: concept_edges
-- Prerequisites as first-class rows with typed edges.
-- (A3 verdict: RESERVE hyperedge column for AND-prerequisites)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concept_edges (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_concept_id UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  to_concept_id   UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,

  -- Three-tier taxonomy (never mix tiers)
  edge_type       TEXT NOT NULL
                  CHECK (edge_type IN (
                    'EXPLICIT',               -- source document states dependency
                    'CURRICULUM_INFERRED',    -- sequence implies dependency
                    'PEDAGOGICAL_HYPOTHESIS'  -- LearnOS believes A before B helps
                  )),

  -- Context: same edge can be required for JEE but not Class 9
  context         TEXT,   -- "JEE" | "Class 9" | "CBSE board" | null = all

  -- A3 RESERVE: nullable AND-group for hyperedges
  -- If non-null, ALL edges with the same and_group_id pointing to
  -- the same to_concept_id are required TOGETHER (not independently).
  and_group_id    UUID,   -- null = independent prerequisite

  confidence      NUMERIC(3,2) DEFAULT 0.5,
  source_id       UUID,   -- FK to concept_source_claims when filled
  review_status   TEXT NOT NULL DEFAULT 'unreviewed'
                  CHECK (review_status IN (
                    'unreviewed','approved','rejected','needs_evidence'
                  )),

  created_at      TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE (from_concept_id, to_concept_id, edge_type, COALESCE(context,'__null__'))
);

-- ---------------------------------------------------------------
-- TABLE 4: concept_source_claims
-- Claim-level provenance. The anti-hallucination moat.
-- Every field in treatments traces back to a row here.
-- "Why does LearnOS believe this?" → walk to this table.
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS concept_source_claims (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  treatment_id      UUID NOT NULL REFERENCES concept_treatments(id) ON DELETE CASCADE,

  -- What was claimed
  claim_text        TEXT NOT NULL,

  -- Where it came from (exact span, not "NCERT Class 6")
  source_document   TEXT NOT NULL,    -- "NCERT_Class6_Maths_Ganita_Prakash_Ch7"
  source_page       INT,
  source_section    TEXT,             -- "7.1 Fractional Units and Equal Shares"
  verbatim_span     TEXT NOT NULL,    -- exact quote from source ≤ 200 chars

  -- Extraction audit
  extraction_hash   TEXT,             -- sha256 of verbatim_span (dedup)
  extractor_version TEXT,             -- "extract.mjs@v1"
  confidence        NUMERIC(3,2) DEFAULT 0.8,

  review_status     TEXT NOT NULL DEFAULT 'unreviewed'
                    CHECK (review_status IN (
                      'unreviewed','verified','rejected','ambiguous'
                    )),

  created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------
-- INDEXES (query-critical paths)
-- ---------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_concepts_concept_id     ON concepts(concept_id);
CREATE INDEX IF NOT EXISTS idx_concepts_kind           ON concepts(kind);
CREATE INDEX IF NOT EXISTS idx_treatments_concept      ON concept_treatments(concept_id);
CREATE INDEX IF NOT EXISTS idx_treatments_curriculum   ON concept_treatments(curriculum, grade);
CREATE INDEX IF NOT EXISTS idx_edges_from              ON concept_edges(from_concept_id);
CREATE INDEX IF NOT EXISTS idx_edges_to                ON concept_edges(to_concept_id);
CREATE INDEX IF NOT EXISTS idx_edges_and_group         ON concept_edges(and_group_id) WHERE and_group_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_claims_treatment        ON concept_source_claims(treatment_id);
CREATE INDEX IF NOT EXISTS idx_claims_span_hash        ON concept_source_claims(extraction_hash);

-- ---------------------------------------------------------------
-- RLS: own-data read (service role bypasses for server-side writes)
-- ---------------------------------------------------------------
ALTER TABLE concepts              ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_treatments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_edges         ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_source_claims ENABLE ROW LEVEL SECURITY;

-- Public read (Knowledge Genome is shared across all users)
CREATE POLICY "genome_public_read_concepts"
  ON concepts FOR SELECT USING (true);
CREATE POLICY "genome_public_read_treatments"
  ON concept_treatments FOR SELECT USING (true);
CREATE POLICY "genome_public_read_edges"
  ON concept_edges FOR SELECT USING (true);
CREATE POLICY "genome_public_read_claims"
  ON concept_source_claims FOR SELECT USING (true);

-- Service role handles all writes (extraction pipeline only)
-- No INSERT/UPDATE/DELETE policies needed for anon/authenticated —
-- the genome is written by the offline pipeline, not by users.

