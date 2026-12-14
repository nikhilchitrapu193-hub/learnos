-- teaching_interactive_spec_v1
-- 1. Adds the interactive lesson settings record to teaching entries. The app
--    (lib/interactive-spec.ts) validates the content; the database only
--    guarantees it is a JSON object when present.
-- 2. Enables row level security on concept_teaching_entries. Every reader and
--    writer (lib/learn.ts, lib/knowledge-genome.ts, /api/teaching-review,
--    knowledge/scripts/expert-review-panel.mjs) uses the service role, which
--    bypasses RLS. With RLS off, the public anon key could read unreviewed
--    entries and change lesson content directly.
-- Idempotent: safe to run again.

ALTER TABLE public.concept_teaching_entries
  ADD COLUMN IF NOT EXISTS interactive_spec jsonb;

DO $$
BEGIN
  ALTER TABLE public.concept_teaching_entries
    ADD CONSTRAINT concept_teaching_entries_interactive_spec_object
    CHECK (interactive_spec IS NULL OR jsonb_typeof(interactive_spec) = 'object');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

COMMENT ON COLUMN public.concept_teaching_entries.interactive_spec IS
  'Settings for the in-browser lesson widget: {widget, initial?, variant?, task?}. See lib/interactive-spec.ts.';

ALTER TABLE public.concept_teaching_entries ENABLE ROW LEVEL SECURITY;
