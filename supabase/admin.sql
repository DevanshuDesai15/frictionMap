create table public.guide_editors(email text primary key check(email=lower(email)));
alter table public.guide_editors enable row level security;
revoke all on public.guide_editors from public,anon,authenticated;

create function public.is_guide_editor() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join public.guide_editors e on e.email=lower(u.email)
 where u.id=auth.uid() and u.email_confirmed_at is not null and not u.is_anonymous);
$$;
revoke all on function public.is_guide_editor() from public,anon;
grant execute on function public.is_guide_editor() to authenticated;

create table public.guide_drafts(
 id uuid primary key default gen_random_uuid(),
 content jsonb not null check(jsonb_typeof(content)='object' and octet_length(content::text)<100000),
 revision integer not null default 1
);
alter table public.guide_drafts enable row level security;
revoke all on public.guide_drafts from public,anon,authenticated;
grant select,insert(content),update(content,revision) on public.guide_drafts to authenticated;
create policy editors_only on public.guide_drafts for all to authenticated
 using ((select public.is_guide_editor())) with check ((select public.is_guide_editor()));

create function public.publish_guide(draft_id uuid, expected_revision integer, reviewed boolean)
returns text language plpgsql security definer set search_path='' as $$
declare g jsonb; slug text;
begin
 if not public.is_guide_editor() or reviewed is not true then raise exception 'Editor review required'; end if;
 select content into strict g from public.guide_drafts where id=draft_id and revision=expected_revision for update;
 slug:=g->>'id';
 if exists(select 1 from unnest(array['name','title','intro','scope','publisher','category','region','exception']) k where coalesce(trim(g->>k),'')='')
 or jsonb_array_length(g->'steps')<1 or jsonb_array_length(g->'checklist')<1
 or exists(select 1 from jsonb_array_elements(g->'steps') s where coalesce(trim(s->>'title'),'')='' or coalesce(trim(s->>'detail'),'')='')
 or exists(select 1 from jsonb_array_elements(g->'checklist') c where coalesce(trim(c->>'label'),'')='')
 or exists(select 1 from (select g->>'source' u union all select g->>'exceptionSource' union all select x->>'url' from jsonb_array_elements((g->'steps')||(g->'references')||(g->'accounts')) x) links where coalesce(u,'') !~ '^https://[^[:space:]]+$')
 then raise exception 'Incomplete guide'; end if;
 insert into public.process_library(id,published,content) values(slug,true,(g-'id')||jsonb_build_object('reviewed',to_char(current_date,'FMMonth DD, YYYY')));
 delete from public.guide_drafts where id=draft_id;
 return slug;
end $$;
revoke all on function public.publish_guide(uuid,integer,boolean) from public,anon;
grant execute on function public.publish_guide(uuid,integer,boolean) to authenticated;
