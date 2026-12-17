-- Hair Loop + Yushi AI extension schema
-- Run once in Supabase Dashboard -> SQL Editor -> New query -> Run

create table if not exists public.yushi_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text check (role in ('user','assistant','tool')) not null,
  content text not null,
  tool_payload jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.meal_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  items jsonb not null default '[]'::jsonb,
  protein_g numeric not null default 0,
  fiber_g numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.wellness_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  category text check (category in ('exercise','skincare')) not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.yushi_logs enable row level security;
alter table public.meal_logs enable row level security;
alter table public.wellness_sessions enable row level security;

drop policy if exists "own yushi_logs" on public.yushi_logs;
drop policy if exists "own meal_logs" on public.meal_logs;
drop policy if exists "own wellness_sessions" on public.wellness_sessions;

create policy "own yushi_logs" on public.yushi_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own meal_logs" on public.meal_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own wellness_sessions" on public.wellness_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
