-- Convert Lumina to a personal single-owner workspace secured by a server-only secret header

-- Remove auth.users signup trigger
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists private.handle_new_user();

-- Drop foreign keys pointing to auth.users so personal data lives independently of Auth accounts
alter table public.profiles drop constraint if exists profiles_id_fkey;
alter table public.topics drop constraint if exists topics_user_id_fkey;
alter table public.modules drop constraint if exists modules_user_id_fkey;
alter table public.lessons drop constraint if exists lessons_user_id_fkey;
alter table public.tutor_messages drop constraint if exists tutor_messages_user_id_fkey;
alter table public.knowledge_nodes drop constraint if exists knowledge_nodes_user_id_fkey;
alter table public.knowledge_edges drop constraint if exists knowledge_edges_user_id_fkey;

-- Default user_id to the single personal owner UUID
alter table public.topics alter column user_id set default '00000000-0000-0000-0000-000000000001'::uuid;
alter table public.modules alter column user_id set default '00000000-0000-0000-0000-000000000001'::uuid;
alter table public.lessons alter column user_id set default '00000000-0000-0000-0000-000000000001'::uuid;
alter table public.tutor_messages alter column user_id set default '00000000-0000-0000-0000-000000000001'::uuid;
alter table public.knowledge_nodes alter column user_id set default '00000000-0000-0000-0000-000000000001'::uuid;
alter table public.knowledge_edges alter column user_id set default '00000000-0000-0000-0000-000000000001'::uuid;

-- Private secret hash store (never exposed via PostgREST)
create table if not exists private.app_secret (
  id int primary key check (id = 1),
  token_hash text not null,
  updated_at timestamptz not null default now()
);

-- Verify server-only x-lumina-secret request header via SHA-256 hash comparison
create or replace function private.verify_owner_secret()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.app_secret s
    where s.id = 1
      and s.token_hash = encode(
        extensions.digest(
          convert_to(
            coalesce(
              (nullif(current_setting('request.headers', true), '')::jsonb) ->> 'x-lumina-secret',
              ''
            ),
            'utf8'
          ),
          'sha256'
        ),
        'hex'
      )
  );
$$;

-- Drop old per-user auth policies
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can delete own profile" on public.profiles;

drop policy if exists "Users can view own topics" on public.topics;
drop policy if exists "Users can insert own topics" on public.topics;
drop policy if exists "Users can update own topics" on public.topics;
drop policy if exists "Users can delete own topics" on public.topics;

drop policy if exists "Users can view own modules" on public.modules;
drop policy if exists "Users can insert own modules" on public.modules;
drop policy if exists "Users can update own modules" on public.modules;
drop policy if exists "Users can delete own modules" on public.modules;

drop policy if exists "Users can view own lessons" on public.lessons;
drop policy if exists "Users can insert own lessons" on public.lessons;
drop policy if exists "Users can update own lessons" on public.lessons;
drop policy if exists "Users can delete own lessons" on public.lessons;

drop policy if exists "Users can view own tutor messages" on public.tutor_messages;
drop policy if exists "Users can insert own tutor messages" on public.tutor_messages;
drop policy if exists "Users can update own tutor messages" on public.tutor_messages;
drop policy if exists "Users can delete own tutor messages" on public.tutor_messages;

drop policy if exists "Users can view own knowledge nodes" on public.knowledge_nodes;
drop policy if exists "Users can insert own knowledge nodes" on public.knowledge_nodes;
drop policy if exists "Users can update own knowledge nodes" on public.knowledge_nodes;
drop policy if exists "Users can delete own knowledge nodes" on public.knowledge_nodes;

drop policy if exists "Users can view own knowledge edges" on public.knowledge_edges;
drop policy if exists "Users can insert own knowledge edges" on public.knowledge_edges;
drop policy if exists "Users can update own knowledge edges" on public.knowledge_edges;
drop policy if exists "Users can delete own knowledge edges" on public.knowledge_edges;

-- Revoke authenticated access; allow anon ONLY when server-only secret header verifies
revoke all on table
  public.profiles,
  public.topics,
  public.modules,
  public.lessons,
  public.tutor_messages,
  public.knowledge_nodes,
  public.knowledge_edges
from authenticated;

grant usage on schema public, private to anon;
grant execute on function private.verify_owner_secret() to anon;
grant select, insert, update, delete on table
  public.profiles,
  public.topics,
  public.modules,
  public.lessons,
  public.tutor_messages,
  public.knowledge_nodes,
  public.knowledge_edges
to anon;

-- Keep RLS enabled on all tables and gate every operation behind verify_owner_secret()
alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.tutor_messages enable row level security;
alter table public.knowledge_nodes enable row level security;
alter table public.knowledge_edges enable row level security;

create policy "Owner secret select profiles" on public.profiles for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert profiles" on public.profiles for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update profiles" on public.profiles for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete profiles" on public.profiles for delete to anon using ((select private.verify_owner_secret()));

create policy "Owner secret select topics" on public.topics for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert topics" on public.topics for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update topics" on public.topics for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete topics" on public.topics for delete to anon using ((select private.verify_owner_secret()));

create policy "Owner secret select modules" on public.modules for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert modules" on public.modules for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update modules" on public.modules for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete modules" on public.modules for delete to anon using ((select private.verify_owner_secret()));

create policy "Owner secret select lessons" on public.lessons for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert lessons" on public.lessons for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update lessons" on public.lessons for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete lessons" on public.lessons for delete to anon using ((select private.verify_owner_secret()));

create policy "Owner secret select tutor_messages" on public.tutor_messages for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert tutor_messages" on public.tutor_messages for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update tutor_messages" on public.tutor_messages for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete tutor_messages" on public.tutor_messages for delete to anon using ((select private.verify_owner_secret()));

create policy "Owner secret select knowledge_nodes" on public.knowledge_nodes for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert knowledge_nodes" on public.knowledge_nodes for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update knowledge_nodes" on public.knowledge_nodes for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete knowledge_nodes" on public.knowledge_nodes for delete to anon using ((select private.verify_owner_secret()));

create policy "Owner secret select knowledge_edges" on public.knowledge_edges for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert knowledge_edges" on public.knowledge_edges for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update knowledge_edges" on public.knowledge_edges for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete knowledge_edges" on public.knowledge_edges for delete to anon using ((select private.verify_owner_secret()));

-- Seed the single personal profile row
insert into public.profiles (id, display_name, learning_style, daily_goal_minutes)
values ('00000000-0000-0000-0000-000000000001'::uuid, 'Me', 'balanced', 20)
on conflict (id) do nothing;
