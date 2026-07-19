-- Human reviewer feedback store. STAFF-ONLY -- never exposed to students.
-- Permanent, append-only log of real human expert feedback on teaching entries.
-- Keyed by concept_id (not entry id) so feedback survives entry re-versioning.
CREATE TABLE IF NOT EXISTS teaching_human_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id text NOT NULL,
  entry_id uuid,
  entry_version integer,
  reviewer_name text NOT NULL,
  reviewer_role text,
  decision text NOT NULL CHECK (decision = ANY (ARRAY['approved','edited','rejected','comment'])),
  feedback_note text,
  field_edits jsonb,
  applied boolean NOT NULL DEFAULT false,
  applied_at timestamptz,
  applied_in_version integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_thf_concept ON teaching_human_feedback(concept_id);
CREATE INDEX IF NOT EXISTS idx_thf_unapplied ON teaching_human_feedback(applied) WHERE applied = false;

-- Staff-only: RLS enabled, service-role-only policy. Students (authenticated) have zero access.
ALTER TABLE teaching_human_feedback ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'teaching_human_feedback' AND policyname = 'service_role_only_thf'
  ) THEN
    CREATE POLICY service_role_only_thf ON teaching_human_feedback
      FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;
