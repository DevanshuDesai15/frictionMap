-- Run once in the SQL editor of a fresh Supabase project.
-- Anonymous sign-in must be enabled in Authentication > Providers.
begin;
create table public.experiences (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id),
 process_id text not null default 'texas-security-deposit' check (process_id in ('texas-security-deposit','texas-rental-repairs','us-online-order-refund')),
 step integer not null check (step between 0 and 4),
 days integer not null check (days between 0 and 3650),
 obstacle text not null check (char_length(trim(obstacle)) between 5 and 500),
 resolution text not null default '' check (char_length(resolution) <= 500),
 exception text not null default '' check (char_length(exception) <= 300),
 outcome text not null check (outcome in ('resolved','pending','unresolved')),
 created_at timestamptz not null default now()
);
alter table public.experiences enable row level security;
-- Deliberately public reports; never collect names, addresses, or account details.
grant select on public.experiences to anon, authenticated;
grant insert (process_id,step, days, obstacle, resolution, exception, outcome) on public.experiences to authenticated;
create policy "Public reports are readable" on public.experiences for select to anon, authenticated using (true);
create policy "Contributors submit their own reports" on public.experiences for insert to authenticated with check ((select auth.uid()) = user_id);
create index experiences_process_created on public.experiences(process_id, created_at desc);
create view public.experience_stats with (security_invoker = true) as
 select process_id, step, count(*) as reports,
 percentile_cont(0.5) within group (order by days) as median_days,
 count(*) filter (where outcome = 'resolved') as resolved
 from public.experiences group by process_id, step;
grant select on public.experience_stats to anon, authenticated;
alter publication supabase_realtime add table public.experiences;
-- Applied to the existing project after Devin's review. No reports are deleted.
revoke select on public.experiences from anon, authenticated;
grant select (id, process_id, step, days, obstacle, resolution, exception, outcome, created_at) on public.experiences to anon, authenticated;
alter table public.experiences alter column user_id drop not null;
alter table public.experiences drop constraint experiences_user_id_fkey;
alter table public.experiences add constraint experiences_user_id_fkey foreign key (user_id) references auth.users(id) on delete set null;
create index experiences_user_id_idx on public.experiences(user_id);
alter table public.experiences add constraint experiences_meaningful_obstacle check (obstacle ~ '[[:alnum:]]');
alter table public.experiences add constraint experiences_clean_text check (
 obstacle = btrim(obstacle) and resolution = btrim(resolution) and exception = btrim(exception)
 and obstacle !~ U&'[\200B-\200D\2060\FEFF]'
 and resolution !~ U&'[\200B-\200D\2060\FEFF]'
 and exception !~ U&'[\200B-\200D\2060\FEFF]'
);

commit;
