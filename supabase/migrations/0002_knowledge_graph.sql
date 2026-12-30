-- Knowledge Graph: interconnected neuron nodes and synaptic bridges

create table if not exists public.knowledge_nodes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  label text not null,
  normalized_label text not null,
  summary text not null default '',
  mastery numeric(3,2) not null default 0.30 check (mastery >= 0 and mastery <= 1),
  category text not null default 'concept'
    check (category in ('concept', 'principle', 'skill', 'mental_model')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists uq_knowledge_nodes_user_label
  on public.knowledge_nodes (user_id, normalized_label);

create index if not exists idx_knowledge_nodes_user_topic
  on public.knowledge_nodes (user_id, topic_id);

create index if not exists idx_knowledge_nodes_user_lesson
  on public.knowledge_nodes (user_id, lesson_id);

create table if not exists public.knowledge_edges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_node_id uuid not null references public.knowledge_nodes(id) on delete cascade,
  target_node_id uuid not null references public.knowledge_nodes(id) on delete cascade,
  relation text not null default 'related'
    check (relation in ('prerequisite', 'analogy', 'contrast', 'application', 'related')),
  strength numeric(3,2) not null default 0.70 check (strength >= 0.1 and strength <= 1.0),
  bridge_explanation text not null default '',
  created_at timestamptz not null default now(),
  check (source_node_id <> target_node_id)
);

create unique index if not exists uq_knowledge_edges_pair
  on public.knowledge_edges (
    user_id,
    least(source_node_id, target_node_id),
    greatest(source_node_id, target_node_id)
  );

create index if not exists idx_knowledge_edges_user
  on public.knowledge_edges (user_id);

create index if not exists idx_knowledge_edges_source
  on public.knowledge_edges (source_node_id);

create index if not exists idx_knowledge_edges_target
  on public.knowledge_edges (target_node_id);

-- Explicit Data API grants (required on Supabase projects created after 2026-05-30)
grant select, insert, update, delete on table
  public.knowledge_nodes,
  public.knowledge_edges
to authenticated;

-- Enable Row Level Security
alter table public.knowledge_nodes enable row level security;
alter table public.knowledge_edges enable row level security;

-- RLS policies: knowledge_nodes
create policy "Users can view own knowledge nodes"
  on public.knowledge_nodes for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own knowledge nodes"
  on public.knowledge_nodes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own knowledge nodes"
  on public.knowledge_nodes for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own knowledge nodes"
  on public.knowledge_nodes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- RLS policies: knowledge_edges
create policy "Users can view own knowledge edges"
  on public.knowledge_edges for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own knowledge edges"
  on public.knowledge_edges for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own knowledge edges"
  on public.knowledge_edges for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own knowledge edges"
  on public.knowledge_edges for delete
  to authenticated
  using ((select auth.uid()) = user_id);
