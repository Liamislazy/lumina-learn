-- IMLC 2026 Competition Prep: Mistake Journal & Exam Attempts

create table if not exists public.imlco_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default '00000000-0000-0000-0000-000000000001'::uuid,
  pillar text not null check (pillar in (
    'fundamentals',
    'optimization_generalization',
    'deep_learning',
    'frontier_models',
    'applications',
    'trustworthy_ai',
    'research_paper',
    'mixed'
  )),
  round_type text not null check (round_type in (
    'qualification',
    'prefinal_paper',
    'final_timed',
    'derivation'
  )),
  problem_title text not null,
  problem_markdown text not null,
  user_answer text not null,
  score int not null check (score between 0 and 100),
  mistake_summary text not null default '',
  time_spent_seconds int not null default 0 check (time_spent_seconds >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_imlco_attempts_user_created
  on public.imlco_attempts (user_id, created_at desc);

grant select, insert, update, delete on table public.imlco_attempts to anon;
alter table public.imlco_attempts enable row level security;

create policy "Owner secret select imlco_attempts" on public.imlco_attempts for select to anon using ((select private.verify_owner_secret()));
create policy "Owner secret insert imlco_attempts" on public.imlco_attempts for insert to anon with check ((select private.verify_owner_secret()));
create policy "Owner secret update imlco_attempts" on public.imlco_attempts for update to anon using ((select private.verify_owner_secret())) with check ((select private.verify_owner_secret()));
create policy "Owner secret delete imlco_attempts" on public.imlco_attempts for delete to anon using ((select private.verify_owner_secret()));
