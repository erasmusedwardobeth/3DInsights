-- 3DInsights Supabase schema. Apply in the Supabase SQL editor before enabling account-backed features.
create extension if not exists pgcrypto;

create table if not exists public.spatial_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  model_url text not null,
  model_name text not null,
  notes text not null default '',
  simulation jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.spatial_project_members (
  project_id uuid not null references public.spatial_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','editor','commenter','viewer')),
  created_at timestamptz not null default now(),
  primary key (project_id,user_id)
);

create table if not exists public.spatial_project_comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.spatial_projects(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create table if not exists public.spatial_project_invites (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.spatial_projects(id) on delete cascade,
  invited_email text not null,
  role text not null check (role in ('editor','commenter','viewer')),
  invite_token uuid not null default gen_random_uuid() unique,
  invited_by uuid not null references auth.users(id) on delete cascade,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.course_model_links (
  course_id text not null,
  model_url text not null,
  relationship text not null default 'visual reference',
  primary key (course_id,model_url)
);

create table if not exists public.ai_usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default current_date,
  request_count integer not null default 0,
  primary key (user_id,usage_date)
);

alter table public.spatial_projects enable row level security;
alter table public.spatial_project_members enable row level security;
alter table public.spatial_project_comments enable row level security;
alter table public.spatial_project_invites enable row level security;
alter table public.course_model_links enable row level security;
alter table public.ai_usage_daily enable row level security;

create or replace function public.is_project_member(target_project uuid)
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.spatial_project_members m where m.project_id=target_project and m.user_id=auth.uid()) $$;

create or replace function public.project_role(target_project uuid)
returns text language sql stable security definer set search_path=public
as $$ select m.role from public.spatial_project_members m where m.project_id=target_project and m.user_id=auth.uid() limit 1 $$;

create policy "project members can read projects" on public.spatial_projects for select using (public.is_project_member(id));
create policy "authenticated users create own projects" on public.spatial_projects for insert with check (owner_id=auth.uid());
create policy "editors update projects" on public.spatial_projects for update using (public.project_role(id) in ('owner','editor')) with check (public.project_role(id) in ('owner','editor'));
create policy "owners delete projects" on public.spatial_projects for delete using (owner_id=auth.uid());

create policy "members can read membership" on public.spatial_project_members for select using (public.is_project_member(project_id));
create policy "owners manage membership" on public.spatial_project_members for all using (public.project_role(project_id)='owner') with check (public.project_role(project_id)='owner');
create policy "members read comments" on public.spatial_project_comments for select using (public.is_project_member(project_id));
create policy "members post comments" on public.spatial_project_comments for insert with check (author_id=auth.uid() and public.is_project_member(project_id));
create policy "authors delete own comments" on public.spatial_project_comments for delete using (author_id=auth.uid() or public.project_role(project_id)='owner');
create policy "owners read invites" on public.spatial_project_invites for select using (public.project_role(project_id)='owner');
create policy "owners create invites" on public.spatial_project_invites for insert with check (public.project_role(project_id)='owner' and invited_by=auth.uid());
create policy "course model links readable" on public.course_model_links for select using (true);
create policy "users read own AI usage" on public.ai_usage_daily for select using (user_id=auth.uid());

-- Creates the owner membership atomically when a project is created.
create or replace function public.add_project_owner()
returns trigger language plpgsql security definer set search_path=public
as $$ begin insert into public.spatial_project_members(project_id,user_id,role) values(new.id,new.owner_id,'owner'); return new; end $$;
drop trigger if exists spatial_project_owner_membership on public.spatial_projects;
create trigger spatial_project_owner_membership after insert on public.spatial_projects for each row execute function public.add_project_owner();

-- Called only by the server with the service-role key after the user's session is verified.
drop function if exists public.consume_ai_quota(uuid,integer);
create or replace function public.consume_ai_quota(p_user_id uuid,p_daily_limit integer default 20)
returns integer language plpgsql security definer set search_path=public
as $$
declare current_count integer;
begin
  insert into public.ai_usage_daily(user_id,usage_date,request_count) values(p_user_id,current_date,1)
  on conflict(user_id,usage_date) do update set request_count=ai_usage_daily.request_count+1
  returning request_count into current_count;
  if current_count > greatest(1,least(p_daily_limit,100)) then
    update public.ai_usage_daily set request_count=request_count-1 where user_id=p_user_id and usage_date=current_date;
    return -1;
  end if;
  return greatest(p_daily_limit-current_count,0);
end $;
revoke all on function public.consume_ai_quota(uuid,integer) from public,anon,authenticated;
grant execute on function public.consume_ai_quota(uuid,integer) to service_role;

-- Account-backed saved and recently explored model library.
create table if not exists public.spatial_user_models (
  user_id uuid not null references auth.users(id) on delete cascade,
  model_url text not null,
  name text not null,
  category text not null default '',
  subject text not null default '',
  description text not null default '',
  saved_at timestamptz,
  viewed_at timestamptz,
  primary key (user_id,model_url)
);
alter table public.spatial_user_models enable row level security;
create policy "users manage own model library" on public.spatial_user_models for all using (user_id=auth.uid()) with check (user_id=auth.uid());

grant select,insert,update,delete on public.spatial_projects to authenticated;
grant select,insert,update,delete on public.spatial_project_members to authenticated;
grant select,insert,update,delete on public.spatial_project_comments to authenticated;
grant select,insert,update,delete on public.spatial_project_invites to authenticated;
grant select on public.course_model_links to anon,authenticated;
grant select on public.ai_usage_daily to authenticated;
grant select,insert,update,delete on public.spatial_user_models to authenticated;

insert into public.course_model_links(course_id,model_url,relationship) values
 ('1','/models/car1/scene.gltf','visual reference for 3D modelling and object structure'),
 ('4','/models/enginev8/scene.gltf','visual reference for mechanical systems'),
 ('6','/models/dna.glb','visual reference for genetics and molecular structure'),
 ('22','/models/digestive1/scene.gltf','visual reference for human anatomy'),
 ('24','/models/enginev8/scene.gltf','visual reference for engineering systems')
on conflict(course_id,model_url) do nothing;

-- Viewers can read but cannot post; commenters, editors and owners can discuss.
drop policy if exists "members post comments" on public.spatial_project_comments;
create policy "contributors post comments" on public.spatial_project_comments for insert
  with check (author_id=auth.uid() and public.project_role(project_id) in ('owner','editor','commenter'));
