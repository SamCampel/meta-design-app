-- Meta Design: esquema inicial
-- Cada usuário só enxerga e altera os próprios dados (Row Level Security).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  color text not null default '#FF4D2E' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  goal numeric(12, 2) not null default 5000 check (goal > 0),
  goal_month date not null,
  created_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  area text not null check (area in ('ig', 'tt', 'cli', 'port')),
  created_at timestamptz not null default now()
);

create table public.habit_logs (
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  primary key (habit_id, day)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  area text not null check (area in ('ig', 'tt', 'cli', 'port')),
  day date not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  service text not null check (char_length(service) between 1 and 140),
  client text not null default '' check (char_length(client) <= 140),
  value numeric(12, 2) not null check (value >= 0),
  day date not null,
  created_at timestamptz not null default now()
);

create table public.weekly_reviews (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  week_start date not null,
  area text not null check (area in ('ig', 'tt', 'cli', 'port')),
  status text check (status in ('sim', 'parcial', 'nao')),
  note text not null default '' check (char_length(note) <= 2000),
  primary key (user_id, week_start, area)
);

create table public.saved_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  area text not null check (area in ('ig', 'tt', 'cli', 'port')),
  created_at timestamptz not null default now()
);

create index on public.habits (user_id);
create index on public.habit_logs (user_id, day);
create index on public.tasks (user_id, day);
create index on public.jobs (user_id, day);
create index on public.saved_ideas (user_id);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.tasks enable row level security;
alter table public.jobs enable row level security;
alter table public.weekly_reviews enable row level security;
alter table public.saved_ideas enable row level security;

create policy "own profile" on public.profiles
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "own habits" on public.habits
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own habit logs" on public.habit_logs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid()))
  );

create policy "own tasks" on public.tasks
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own jobs" on public.jobs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own reviews" on public.weekly_reviews
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own ideas" on public.saved_ideas
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Exclusão de conta pelo próprio usuário (exigida pela Google Play).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
