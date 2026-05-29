-- Backfill old quiz_history rows into topic_performance.
-- Run this whole file in Supabase SQL Editor.
--
-- This version avoids dynamic SQL and avoids directly referencing optional
-- columns such as `topic`. Missing optional fields resolve to null via to_jsonb.

-- 1) Inspect quiz_history columns for your records.
select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'quiz_history'
order by ordinal_position;

-- 2) Preview what will be migrated.
with source_rows as (
  select
    q.project_id,
    coalesce(
      nullif(to_jsonb(q)->>'topic', ''),
      nullif(to_jsonb(q)->>'topic_name', ''),
      nullif(to_jsonb(q)->>'concept', ''),
      nullif(to_jsonb(q)->>'concept_name', ''),
      'General Review'
    ) as topic_name,
    q.was_correct
  from quiz_history q
)
select
  project_id,
  topic_name,
  count(*) as attempts,
  count(*) filter (where was_correct) as correct,
  count(*) filter (where not was_correct) as wrong
from source_rows
group by project_id, topic_name
order by attempts desc;

-- 3) Insert or merge topic-level performance.
with source_rows as (
  select
    q.project_id,
    coalesce(
      nullif(to_jsonb(q)->>'topic', ''),
      nullif(to_jsonb(q)->>'topic_name', ''),
      nullif(to_jsonb(q)->>'concept', ''),
      nullif(to_jsonb(q)->>'concept_name', ''),
      'General Review'
    ) as topic_name,
    q.was_correct,
    q.created_at,
    coalesce(to_jsonb(q)->>'question', to_jsonb(q)->>'question_text', '') as question,
    coalesce(to_jsonb(q)->>'user_answer', to_jsonb(q)->>'selected_answer', '') as user_answer,
    coalesce(to_jsonb(q)->>'correct_answer', '') as correct_answer,
    coalesce(to_jsonb(q)->>'explanation', '') as explanation
  from quiz_history q
),
grouped as (
  select
    project_id,
    topic_name,
    count(*) as times_reviewed,
    count(*) filter (where was_correct) as times_correct,
    count(*) filter (where not was_correct) as times_wrong,
    max(created_at) as last_reviewed,
    jsonb_agg(
      jsonb_build_object(
        'question', question,
        'user_answer', user_answer,
        'correct_answer', correct_answer,
        'explanation', explanation,
        'timestamp', created_at,
        'topic', topic_name
      )
      order by created_at desc
    ) filter (where not was_correct) as wrong_questions
  from source_rows
  group by project_id, topic_name
)
insert into topic_performance (
  project_id,
  topic_name,
  confidence_score,
  times_reviewed,
  times_correct,
  times_wrong,
  wrong_questions,
  last_reviewed,
  next_review,
  updated_at
)
select
  project_id,
  topic_name,
  least(100, greatest(0, 10 + (times_correct * 8) - (times_wrong * 12))) as confidence_score,
  times_reviewed,
  times_correct,
  times_wrong,
  coalesce(wrong_questions, '[]'::jsonb),
  last_reviewed,
  now(),
  now()
from grouped
on conflict (project_id, topic_name)
do update set
  confidence_score = excluded.confidence_score,
  times_reviewed = greatest(topic_performance.times_reviewed, excluded.times_reviewed),
  times_correct = greatest(topic_performance.times_correct, excluded.times_correct),
  times_wrong = greatest(topic_performance.times_wrong, excluded.times_wrong),
  wrong_questions = excluded.wrong_questions,
  last_reviewed = greatest(topic_performance.last_reviewed, excluded.last_reviewed),
  updated_at = now();

-- 4) Verify migrated rows.
select
  project_id,
  topic_name,
  times_correct,
  times_wrong,
  jsonb_array_length(coalesce(wrong_questions, '[]'::jsonb)) as wrong_question_count,
  confidence_score,
  updated_at
from topic_performance
order by updated_at desc;
