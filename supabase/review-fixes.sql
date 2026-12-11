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
