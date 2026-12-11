-- Run once in the SQL editor of a fresh Supabase project.
-- Anonymous sign-in must be enabled in Authentication > Providers.
begin;
create table public.experiences (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id),
 process_id text not null default 'texas-security-deposit' check (process_id = 'texas-security-deposit'),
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
grant insert (step, days, obstacle, resolution, exception, outcome) on public.experiences to authenticated;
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
commit;
