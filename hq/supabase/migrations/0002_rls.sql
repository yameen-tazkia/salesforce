-- ---------------------------------------------------------------------------
-- Row-level security
-- Content tables: read for authenticated users; writes only via service role.
-- User tables: each user sees and edits only their own rows.
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'certifications','exam_versions','exam_domains','exam_objectives','topics','resources',
    'knowledge_items','release_updates','source_sync_runs','practice_questions','flashcards'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "%s_read" on %I', t, t);
    execute format('create policy "%s_read" on %I for select to authenticated using (true)', t, t);
  end loop;
end $$;

do $$
declare t text;
begin
  foreach t in array array[
    'user_settings','user_certifications','practice_attempts','practice_answers','flashcard_states',
    'flashcard_reviews','study_sessions','study_recommendations','study_plans','study_logs',
    'user_topic_mastery','user_domain_mastery','readiness_snapshots','notes','saved_items','resource_progress'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "%s_own" on %I', t, t);
    execute format('create policy "%s_own" on %I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())', t, t);
  end loop;
end $$;

alter table users enable row level security;
drop policy if exists "users_own" on users;
create policy "users_own" on users for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

alter table study_plan_items enable row level security;
drop policy if exists "study_plan_items_own" on study_plan_items;
create policy "study_plan_items_own" on study_plan_items for all to authenticated
  using (exists (select 1 from study_plans p where p.id = plan_id and p.user_id = auth.uid()))
  with check (exists (select 1 from study_plans p where p.id = plan_id and p.user_id = auth.uid()));
