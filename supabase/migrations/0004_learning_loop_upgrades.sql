-- Loop engineering upgrades: FSRS spaced-repetition fields on knowledge_nodes & personal_notes on lessons

alter table public.knowledge_nodes
  add column if not exists stability_days numeric(6,2) not null default 1.0 check (stability_days >= 0.1),
  add column if not exists difficulty numeric(3,2) not null default 0.30 check (difficulty >= 0.05 and difficulty <= 1.0),
  add column if not exists review_count int not null default 0 check (review_count >= 0),
  add column if not exists last_reviewed_at timestamptz,
  add column if not exists next_review_at timestamptz not null default now();

create index if not exists idx_knowledge_nodes_next_review
  on public.knowledge_nodes (user_id, next_review_at);

alter table public.lessons
  add column if not exists personal_notes text not null default '';
