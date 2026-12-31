-- Lumina Workbench: Mini-Projects & Diagnostic Benchmarks (single-owner tables)

create table if not exists public.workbench_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default '00000000-0000-0000-0000-000000000001'::uuid,
  topic_id uuid references public.topics(id) on delete set null,
  topic_title text not null,
  template_key text,
  title text not null,
  brief text not null,
  deliverables jsonb not null default '[]'::jsonb,
  status text not null default 'in_progress' check (status in ('in_progress', 'shipped')),
  artifact_url text not null default '',
  artifact_notes text not null default '',
  shipped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.diagnostic_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default '00000000-0000-0000-0000-000000000001'::uuid,
  topic_id uuid references public.topics(id) on delete set null,
  topic_title text not null,
  benchmark_key text not null,
  benchmark_title text not null,
  score int not null check (score >= 0),
  total int not null check (total > 0),
  percentage int not null check (percentage >= 0 and percentage <= 100),
  duration_seconds int not null default 0 check (duration_seconds >= 0),
  weak_concepts jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_workbench_projects_user_updated
  on public.workbench_projects (user_id, updated_at desc);

create index if not exists idx_diagnostic_attempts_user_created
  on public.diagnostic_attempts (user_id, created_at desc);

create index if not exists idx_diagnostic_attempts_user_key
  on public.diagnostic_attempts (user_id, benchmark_key, created_at asc);

grant select, insert, update, delete on table public.workbench_projects to anon;
grant select, insert, update, delete on table public.diagnostic_attempts to anon;

alter table public.workbench_projects enable row level security;
alter table public.diagnostic_attempts enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'workbench_projects'
      and policyname = 'Owner secret select workbench_projects'
  ) then
    create policy "Owner secret select workbench_projects"
      on public.workbench_projects for select to anon
      using ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'workbench_projects'
      and policyname = 'Owner secret insert workbench_projects'
  ) then
    create policy "Owner secret insert workbench_projects"
      on public.workbench_projects for insert to anon
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'workbench_projects'
      and policyname = 'Owner secret update workbench_projects'
  ) then
    create policy "Owner secret update workbench_projects"
      on public.workbench_projects for update to anon
      using ((select private.verify_owner_secret()))
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'workbench_projects'
      and policyname = 'Owner secret delete workbench_projects'
  ) then
    create policy "Owner secret delete workbench_projects"
      on public.workbench_projects for delete to anon
      using ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'diagnostic_attempts'
      and policyname = 'Owner secret select diagnostic_attempts'
  ) then
    create policy "Owner secret select diagnostic_attempts"
      on public.diagnostic_attempts for select to anon
      using ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'diagnostic_attempts'
      and policyname = 'Owner secret insert diagnostic_attempts'
  ) then
    create policy "Owner secret insert diagnostic_attempts"
      on public.diagnostic_attempts for insert to anon
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'diagnostic_attempts'
      and policyname = 'Owner secret update diagnostic_attempts'
  ) then
    create policy "Owner secret update diagnostic_attempts"
      on public.diagnostic_attempts for update to anon
      using ((select private.verify_owner_secret()))
      with check ((select private.verify_owner_secret()));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'diagnostic_attempts'
      and policyname = 'Owner secret delete diagnostic_attempts'
  ) then
    create policy "Owner secret delete diagnostic_attempts"
      on public.diagnostic_attempts for delete to anon
      using ((select private.verify_owner_secret()));
  end if;
end $$;
