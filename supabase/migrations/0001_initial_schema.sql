-- Private schema for internal trigger functions (never exposed via Data API)
create schema if not exists private;

-- Profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  learning_style text not null default 'balanced'
    check (learning_style in ('balanced', 'visual', 'practical', 'socratic')),
  daily_goal_minutes int not null default 20
    check (daily_goal_minutes between 5 and 480),
  streak_days int not null default 0 check (streak_days >= 0),
  last_studied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Topics (learning roadmaps)
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  goal text not null,
  level text not null default 'beginner'
    check (level in ('beginner', 'intermediate', 'advanced')),
  summary text not null default '',
  estimated_hours numeric(5,1) not null default 5,
  accent_color text not null default 'indigo',
  status text not null default 'active'
    check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Modules within a topic
create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  position int not null,
  title text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

-- Lessons within a module
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  position int not null,
  title text not null,
  objective text not null,
  estimated_minutes int not null default 10,
  status text not null default 'not_started'
    check (status in ('not_started', 'in_progress', 'completed')),
  content_markdown text,
  key_concepts jsonb not null default '[]'::jsonb,
  check_questions jsonb not null default '[]'::jsonb,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tutor messages scoped to topic and optional lesson
create table if not exists public.tutor_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  mode text not null default 'tutor'
    check (mode in ('tutor', 'socratic', 'eli5', 'quiz')),
  created_at timestamptz not null default now()
);

-- Performance indexes (covering FKs and common query orderings)
create index if not exists idx_topics_user_updated
  on public.topics (user_id, updated_at desc);

create index if not exists idx_modules_topic_position
  on public.modules (topic_id, position);

create index if not exists idx_modules_user_id
  on public.modules (user_id);

create index if not exists idx_lessons_module_position
  on public.lessons (module_id, position);

create index if not exists idx_lessons_topic_id
  on public.lessons (topic_id);

create index if not exists idx_lessons_user_id
  on public.lessons (user_id);

create index if not exists idx_tutor_messages_lesson_created
  on public.tutor_messages (lesson_id, created_at);

create index if not exists idx_tutor_messages_topic_created
  on public.tutor_messages (topic_id, created_at);

create index if not exists idx_tutor_messages_user_id
  on public.tutor_messages (user_id);

-- Private trigger to provision profile row on auth.users signup
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Explicit Data API grants (required on Supabase projects created after 2026-05-30)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table
  public.profiles,
  public.topics,
  public.modules,
  public.lessons,
  public.tutor_messages
to authenticated;

-- Enable Row Level Security on all public tables
alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.tutor_messages enable row level security;

-- RLS policies: profiles
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can delete own profile"
  on public.profiles for delete
  to authenticated
  using ((select auth.uid()) = id);

-- RLS policies: topics
create policy "Users can view own topics"
  on public.topics for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own topics"
  on public.topics for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own topics"
  on public.topics for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own topics"
  on public.topics for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- RLS policies: modules
create policy "Users can view own modules"
  on public.modules for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own modules"
  on public.modules for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own modules"
  on public.modules for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own modules"
  on public.modules for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- RLS policies: lessons
create policy "Users can view own lessons"
  on public.lessons for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own lessons"
  on public.lessons for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own lessons"
  on public.lessons for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own lessons"
  on public.lessons for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- RLS policies: tutor_messages
create policy "Users can view own tutor messages"
  on public.tutor_messages for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert own tutor messages"
  on public.tutor_messages for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update own tutor messages"
  on public.tutor_messages for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own tutor messages"
  on public.tutor_messages for delete
  to authenticated
  using ((select auth.uid()) = user_id);
