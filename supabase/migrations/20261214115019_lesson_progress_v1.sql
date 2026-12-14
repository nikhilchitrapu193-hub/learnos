-- supabase/migrations/20261214115019_lesson_progress_v1.sql  <- NEW
-- Applied to the live database on 2026-12-14 (migration lesson_progress_v1).
--
-- One row per (student, concept) that the student has marked as done in the
-- NCERT lesson section (/learn). The API reads and writes it with the service
-- role after requireUser(); the owner-only policies below are a second line
-- of defence for any client that talks to the table directly.
-- concept_id is the genome's text id (concepts.concept_id). It is deliberately
-- not a foreign key: re-seeding the genome must never delete student progress.
do $$
begin
  if to_regclass('public.lesson_progress') is null then
    create table public.lesson_progress (
      user_id uuid not null references auth.users(id) on delete cascade,
      concept_id text not null,
      completed_at timestamptz not null default now(),
      constraint lesson_progress_pkey primary key (user_id, concept_id),
      constraint lesson_progress_concept_id_format check (concept_id ~ '^[A-Z]+-C[0-9]+CH[0-9]+-[0-9]+$')
    );
  end if;
end $$;

comment on table public.lesson_progress is
  'NCERT lesson section: concepts a student has marked as done. One row per (user_id, concept_id).';

alter table public.lesson_progress enable row level security;

drop policy if exists lesson_progress_select_own on public.lesson_progress;
create policy lesson_progress_select_own on public.lesson_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists lesson_progress_insert_own on public.lesson_progress;
create policy lesson_progress_insert_own on public.lesson_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists lesson_progress_delete_own on public.lesson_progress;
create policy lesson_progress_delete_own on public.lesson_progress
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.lesson_progress from anon;
