-- Merge duplicate topic_performance rows that differ only by whitespace.
-- Run this once after the quiz_history backfill.

with normalized as (
  select
    *,
    trim(regexp_replace(topic_name, '\s+', ' ', 'g')) as normalized_topic_name
  from topic_performance
),
duplicates as (
  select project_id, normalized_topic_name
  from normalized
  group by project_id, normalized_topic_name
  having count(*) > 1
),
merged as (
  select
    n.project_id,
    n.normalized_topic_name as topic_name,
    max(n.confidence_score) as confidence_score,
    sum(coalesce(n.times_reviewed, 0)) as times_reviewed,
    sum(coalesce(n.times_correct, 0)) as times_correct,
    sum(coalesce(n.times_wrong, 0)) as times_wrong,
    jsonb_path_query_array(
      jsonb_agg(coalesce(n.wrong_questions, '[]'::jsonb)),
      '$[*][*]'
    ) as wrong_questions,
    max(n.last_reviewed) as last_reviewed,
    min(n.next_review) as next_review,
    max(n.updated_at) as updated_at
  from normalized n
  join duplicates d
    on d.project_id = n.project_id
   and d.normalized_topic_name = n.normalized_topic_name
  group by n.project_id, n.normalized_topic_name
),
deleted as (
  delete from topic_performance tp
  using duplicates d
  where tp.project_id = d.project_id
    and trim(regexp_replace(tp.topic_name, '\s+', ' ', 'g')) = d.normalized_topic_name
  returning tp.project_id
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
  confidence_score,
  times_reviewed,
  times_correct,
  times_wrong,
  coalesce(wrong_questions, '[]'::jsonb),
  last_reviewed,
  next_review,
  now()
from merged
on conflict (project_id, topic_name)
do update set
  confidence_score = greatest(topic_performance.confidence_score, excluded.confidence_score),
  times_reviewed = topic_performance.times_reviewed + excluded.times_reviewed,
  times_correct = topic_performance.times_correct + excluded.times_correct,
  times_wrong = topic_performance.times_wrong + excluded.times_wrong,
  wrong_questions = coalesce(topic_performance.wrong_questions, '[]'::jsonb) || coalesce(excluded.wrong_questions, '[]'::jsonb),
  last_reviewed = greatest(topic_performance.last_reviewed, excluded.last_reviewed),
  next_review = least(topic_performance.next_review, excluded.next_review),
  updated_at = now();

-- Also normalize rows that have no duplicate but still contain extra whitespace.
update topic_performance
set
  topic_name = trim(regexp_replace(topic_name, '\s+', ' ', 'g')),
  updated_at = now()
where topic_name <> trim(regexp_replace(topic_name, '\s+', ' ', 'g'));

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
