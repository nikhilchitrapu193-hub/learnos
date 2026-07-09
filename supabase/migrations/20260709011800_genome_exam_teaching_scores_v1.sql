-- Adds teaching-quality scoring alongside correctness.
ALTER TABLE genome_exam_results
  ADD COLUMN IF NOT EXISTS teaching_score      int,
  ADD COLUMN IF NOT EXISTS t_step_by_step      boolean,
  ADD COLUMN IF NOT EXISTS t_explains_why      boolean,
  ADD COLUMN IF NOT EXISTS t_grade_appropriate boolean,
  ADD COLUMN IF NOT EXISTS t_anticipates_error boolean,
  ADD COLUMN IF NOT EXISTS t_book_grounded     boolean,
  ADD COLUMN IF NOT EXISTS teaching_note        text;
