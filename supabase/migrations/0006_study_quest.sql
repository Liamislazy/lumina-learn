-- Study Quest: RPG Focus Arena (single-owner tables)

create table if not exists public.quest_hero (
  user_id uuid primary key default '00000000-0000-0000-0000-000000000001'::uuid,
  hero_name text not null default 'Scholar',
  level int not null default 1 check (level >= 1),
  xp int not null default 0 check (xp >= 0),
  gold int not null default 0 check (gold >= 0),
  bosses_defeated int not null default 0 check (bosses_defeated >= 0),
  total_focus_minutes int not null default 0 check (total_focus_minutes >= 0),
  best_combo int not null default 0 check (best_combo >= 0),
  owned_relics text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.quest_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default '00000000-0000-0000-0000-000000000001'::uuid,
  study_topic text not null,
  boss_id text not null,
  boss_name text not null,
  duration_minutes int not null check (duration_minutes >= 0),
  outcome text not null check (outcome in ('victory', 'retreat', 'defeat')),
  damage_dealt int not null default 0 check (damage_dealt >= 0),
  max_combo int not null default 0 check (max_combo >= 0),
  encounters_cleared int not null default 0 check (encounters_cleared >= 0),
  xp_earned int not null default 0 check (xp_earned >= 0),
  gold_earned int not null default 0 check (gold_earned >= 0),
  parked_distractions jsonb not null default '[]'::jsonb,
  feynman_spells jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_quest_sessions_user_created
  on public.quest_sessions (user_id, created_at desc);

grant select, insert, update, delete on table public.quest_hero to anon;
grant select, insert, update, delete on table public.quest_sessions to anon;

alter table public.quest_hero enable row level security;
alter table public.quest_sessions enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_hero'
      and policyname = 'Owner secret select quest_hero'
  ) then
    create policy "Owner secret select quest_hero"
      on public.quest_hero for select to anon
      using ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_hero'
      and policyname = 'Owner secret insert quest_hero'
  ) then
    create policy "Owner secret insert quest_hero"
      on public.quest_hero for insert to anon
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_hero'
      and policyname = 'Owner secret update quest_hero'
  ) then
    create policy "Owner secret update quest_hero"
      on public.quest_hero for update to anon
      using ((select private.verify_owner_secret()))
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_hero'
      and policyname = 'Owner secret delete quest_hero'
  ) then
    create policy "Owner secret delete quest_hero"
      on public.quest_hero for delete to anon
      using ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_sessions'
      and policyname = 'Owner secret select quest_sessions'
  ) then
    create policy "Owner secret select quest_sessions"
      on public.quest_sessions for select to anon
      using ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_sessions'
      and policyname = 'Owner secret insert quest_sessions'
  ) then
    create policy "Owner secret insert quest_sessions"
      on public.quest_sessions for insert to anon
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_sessions'
      and policyname = 'Owner secret update quest_sessions'
  ) then
    create policy "Owner secret update quest_sessions"
      on public.quest_sessions for update to anon
      using ((select private.verify_owner_secret()))
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'quest_sessions'
      and policyname = 'Owner secret delete quest_sessions'
  ) then
    create policy "Owner secret delete quest_sessions"
      on public.quest_sessions for delete to anon
      using ((select private.verify_owner_secret()));
  end if;
end $$;
