# LearnOS Intelligence Layer — Architecture Specification
# Version 1.0 — Frozen alongside Sprint 1 implementation
# Status: DESIGN ONLY. No code ships until Sprint 6.
#
# Purpose: freeze the schema and interfaces NOW so that Sprint 1–5 code
# collects the right signals. Data you don't collect today cannot be
# recovered later.

---

## 1. Why three graphs, not one

A single "knowledge graph" is insufficient because it conflates three
distinct things that evolve at different rates and are owned by different
actors:

  Knowledge Graph  — what a subject *is*          (static, domain-owned)
  Learner Graph    — what a *person* knows/is      (dynamic, user-owned)
  Teaching Graph   — what *works* for whom         (dynamic, platform-owned)

Separating them lets you query: "For concept C, given learner L's profile,
which teaching method M has the highest 30-day retention for similar learners?"
That query spans all three graphs. You cannot ask it from chunks.

---

## 2. Concept identity — the hard problem

Before any graph is useful, concepts need canonical identity. When three users
upload three different linear-algebra PDFs, "matrix multiplication" must resolve
to the same node across all three.

**Proposed approach (Sprint 6, Phase 1):**
1. When the course brain extracts a syllabus topic, embed its title + description.
2. Run a nearest-neighbor search against the existing `concepts` table.
3. If cosine similarity > 0.92 AND the subject matches, reuse the existing node.
4. Otherwise create a new node.

This is imperfect. Plan for merges. Add a `canonical_id` FK so two nodes can
later be merged without losing history.

---

## 3. Knowledge Graph schema

```sql
-- concepts: one row per domain concept
CREATE TABLE concepts (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title         text NOT NULL,
  description   text,
  subject       text,                        -- "linear_algebra", "six_sigma", etc.
  canonical_id  uuid REFERENCES concepts(id), -- null = this IS the canonical node
  embedding     vector(768),                  -- for deduplication + similarity search
  created_at    timestamptz DEFAULT now()
);

-- concept_edges: directed prerequisite / relationship graph
CREATE TABLE concept_edges (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_concept_id uuid NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  to_concept_id   uuid NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  edge_type       text NOT NULL CHECK (edge_type IN (
    'prerequisite',   -- from must be mastered before to
    'related',        -- conceptually linked, no ordering
    'application',    -- from is applied in to (e.g. matrices → robot kinematics)
    'misconception'   -- from is a common wrong belief about to
  )),
  weight          float DEFAULT 1.0,   -- for graph traversal ranking
  source          text,                -- 'course_brain' | 'human_editor' | 'inference'
  created_at      timestamptz DEFAULT now(),
  UNIQUE (from_concept_id, to_concept_id, edge_type)
);

-- Link project chunks to concepts (many-to-many)
CREATE TABLE chunk_concepts (
  chunk_id    uuid NOT NULL REFERENCES project_chunks(id) ON DELETE CASCADE,
  concept_id  uuid NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  confidence  float DEFAULT 1.0,
  PRIMARY KEY (chunk_id, concept_id)
);
```

**Wiring into existing code:**
- `lib/course-brain.ts`: after building the syllabus, upsert each topic into
  `concepts` using the deduplication check above. Store returned concept IDs
  in `course_brain.syllabus[n].concept_id`.
- `lib/gap-analysis-agent.ts`: rewrite `isTopicCovered()` to query
  `concept_edges` for prerequisite paths instead of string matching.

---

## 4. Learner Graph schema

```sql
-- learner_concepts: per-user mastery state per concept
CREATE TABLE learner_concepts (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  concept_id      uuid NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  -- FSRS-6 state (replaces SM-2 at Sprint 4)
  stability       float,     -- FSRS: days until 90% retention
  difficulty      float,     -- FSRS: 0–10 difficulty
  retrievability  float,     -- FSRS: current retention probability
  last_reviewed   timestamptz,
  next_review     timestamptz,
  review_count    int DEFAULT 0,
  -- Learner profile signals (Teaching Graph inputs)
  preferred_style text,      -- 'visual' | 'verbal' | 'example-first' | 'theory-first'
  misconceptions  jsonb,     -- array of {text, detected_at, corrected_at|null}
  UNIQUE (user_id, concept_id)
);

-- learner_interests: for personalised examples (the matrices/robotics vision)
CREATE TABLE learner_interests (
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  domain     text NOT NULL,  -- 'robotics', 'formula_1', 'finance', etc.
  strength   float DEFAULT 1.0,  -- 0–1, decays if not reinforced
  source     text,           -- 'onboarding' | 'inferred_from_chat' | 'explicit'
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, domain)
);
```

**Collection hooks to add in Sprint 1:**
- Every quiz wrong answer → upsert learner_concepts misconceptions JSONB.
  (The orchestrator already prompts for the wrong mental model — we just
  need to write it to the DB. This is the "misconception storage" partial
  from the audit table, now given a schema.)
- Onboarding step: collect 3 interest domains explicitly. Insert into
  learner_interests with source='onboarding'.
- Infer interests from chat: when a user says "teach me using F1 as an example,"
  extract the domain and upsert with source='inferred_from_chat'.

---

## 5. Teaching Graph schema

```sql
-- teaching_events: one row per explanation delivered to a learner
-- This is the raw signal the Teaching Graph learns from.
-- Add inserts for these in Sprint 1 app_logs / a new structured table.
CREATE TABLE teaching_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  concept_id      uuid REFERENCES concepts(id),
  project_id      uuid REFERENCES projects(id) ON DELETE CASCADE,
  -- What was delivered
  teaching_method text NOT NULL,  -- 'analogy' | 'worked_example' | 'definition_first'
                                  -- | 'visual_description' | 'story' | 'socratic'
  analogy_domain  text,           -- e.g. 'robotics' — null if no analogy used
  explanation_len int,            -- token count of the explanation
  -- Learner response signals
  confidence_before  int,         -- 1=guessing, 2=think_so, 3=sure (from CBM tap)
  confidence_after   int,
  hints_requested    int DEFAULT 0,
  rewrite_requested  boolean DEFAULT false,
  time_on_page_sec   int,
  -- Retention outcome (filled in by background job after review)
  retention_7d    float,          -- null until 7-day review happens
  retention_30d   float,
  created_at      timestamptz DEFAULT now()
);

-- teaching_method_stats: aggregated view (materialised, refreshed daily)
-- Answers: "For concept C and learner profile P, method M has 87% 30-day retention"
CREATE MATERIALIZED VIEW teaching_method_stats AS
SELECT
  concept_id,
  teaching_method,
  -- Learner profile buckets (coarse, for privacy)
  CASE WHEN u.level = 'beginner' THEN 'beginner'
       WHEN u.level = 'intermediate' THEN 'intermediate'
       ELSE 'advanced' END AS learner_level,
  COUNT(*)             AS sample_count,
  AVG(retention_7d)    AS avg_retention_7d,
  AVG(retention_30d)   AS avg_retention_30d
FROM teaching_events te
JOIN learner_profiles u ON u.user_id = te.user_id
WHERE te.retention_30d IS NOT NULL
GROUP BY concept_id, teaching_method, learner_level;
```

**The Teaching Graph query (Sprint 6 orchestrator input):**
```sql
SELECT teaching_method, avg_retention_30d, sample_count
FROM teaching_method_stats
WHERE concept_id = $concept_id
  AND learner_level = $learner_level
  AND sample_count >= 30    -- minimum evidence threshold
ORDER BY avg_retention_30d DESC
LIMIT 3;
```

The orchestrator receives this as: "For this concept and this learner level,
analogy-based teaching has 87% 30-day retention (n=142). Use it."

---

## 6. What to instrument in Sprint 1 (data collection hooks)

These fields need to flow from day 1. They cost almost nothing to collect
but cannot be reconstructed later.

| Signal                  | Where to add                        | Table              |
|-------------------------|-------------------------------------|--------------------|
| teaching_method         | orchestrator.ts → __META__ line     | teaching_events    |
| analogy_domain          | orchestrator.ts → __META__ line     | teaching_events    |
| confidence_before       | quiz route → CBM tap already exists | teaching_events    |
| hints_requested         | project-chat route (count "hint" msgs) | teaching_events |
| rewrite_requested       | project-chat route (detect "explain again") | teaching_events |
| misconception text      | orchestrator response parser        | learner_concepts   |
| learner interests       | onboarding page + chat inference    | learner_interests  |

Sprint 1 implementation: add a `logTeachingEvent()` helper that writes to
`teaching_events`. Call it at the end of the project-chat POST handler
alongside the existing `project_messages` insert. The retention columns
will be null; a background job fills them in at the 7-day and 30-day marks.

---

## 7. Teacher Orchestrator V2 — the right shape

Per the debate: agents = specialized capabilities, not LLM calls.

```
User message
    │
    ▼
[Knowledge Graph lookup]       — SQL, no LLM
Find concept node + prereqs
    │
    ▼
[Learner Graph lookup]         — SQL, no LLM
Get mastery state + interests
    │
    ▼
[Teaching Graph query]         — SQL, no LLM
Best method for this concept+level
    │
    ▼
[Interest matcher]             — deterministic, no LLM
Select analogy domain from learner_interests
    │
    ▼
[Context assembler]            — existing retrieval.ts
RAG: retrieve + rerank → top 4 chunks
    │
    ▼
[Single LLM call]              — orchestrator.ts (existing)
System prompt now includes:
  - concept prerequisites (from graph)
  - learner mastery state
  - chosen teaching method
  - analogy domain ("use robotics examples")
  - retrieved chunks
    │
    ▼
[logTeachingEvent()]           — async, non-blocking
Record what was delivered
```

LLM calls per turn: still 1–2 (same as today). Intelligence per turn:
dramatically higher because the deterministic layer feeds it structured signal.

---

## 8. Deferred items (do not build until Sprint 6)

- concept deduplication / canonicalization service
- teaching_method_stats materialised view refresh job
- Sprint 5.5 learner interest inference from chat
- Knowledge Graph traversal for gap detection (replaces string matching)
- "Understand anything the way your brain learns best" onboarding flow

---

## Caveats (from the report)

- Concept identity across users is the hardest unsolved problem. Budget for
  a manual review / merge UI before this is production-quality.
- Teaching Graph needs ~30 reviews per (concept, method, level) cell before
  the stats are reliable. At early scale, fall back to the default teaching
  method; only specialise when n >= 30.
- learner_interests inference from chat must be opt-in with clear UI disclosure.
  Do not infer without consent.
- FSRS-6 (Sprint 4) replaces SM-2 in topic_performance and flashcards.
  Migration: existing cards re-initialise into FSRS on their next review.
  Keep SM-2 as a fallback during the rollout window.
