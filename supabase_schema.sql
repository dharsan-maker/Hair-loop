-- Hair Loop — Supabase schema
-- Run this once in: Supabase Dashboard -> SQL Editor -> New query -> paste -> Run
-- Safe to re-run: every statement uses IF NOT EXISTS / OR REPLACE.

create extension if not exists "pgcrypto";

-- One row per signed-in user, linked 1:1 to Supabase's own auth.users table.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Friend',
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Which products the user said they own, from the onboarding survey.
create table if not exists public.user_products (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  have boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- The user's own custom routine, built from the onboarding survey
-- answers on top of the app's default 14-day plan. Stored as JSON so
-- the app can version its shape without new SQL migrations.
create table if not exists public.user_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Full phone backup/restore (same JSON the free "Export backup"
-- button already produces), so deleting and reinstalling the app
-- does not lose data once the user is signed in.
create table if not exists public.user_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- Row Level Security: every table, every user sees only their own rows ----------
alter table public.profiles      enable row level security;
alter table public.user_products enable row level security;
alter table public.user_plans    enable row level security;
alter table public.user_backups  enable row level security;

drop policy if exists "own profile"       on public.profiles;
drop policy if exists "own products"      on public.user_products;
drop policy if exists "own plan"          on public.user_plans;
drop policy if exists "own backup"        on public.user_backups;

create policy "own profile"  on public.profiles      for all using (auth.uid() = id)      with check (auth.uid() = id);
create policy "own products" on public.user_products for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own plan"     on public.user_plans    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own backup"   on public.user_backups  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Admins (is_admin = true on their own profiles row, set manually by
-- you in the Table Editor — never settable by the app itself) can
-- read every profile, for a future admin screen. They still cannot
-- read other tables, since nothing in this app needs that.
drop policy if exists "admin reads all profiles" on public.profiles;
create policy "admin reads all profiles" on public.profiles
  for select using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

-- Auto-create a profile row the moment someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', 'Friend'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------
-- Security fixes (safe to run more than once)
-- 1) The old "admin reads all profiles" policy queried the same table
--    it protects, which Postgres rejects with "infinite recursion".
--    It now uses a SECURITY DEFINER helper instead.
-- 2) Nobody can make themselves an admin from the app: signed-in users
--    may only write their username, never is_admin.
-- ---------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$ select coalesce((select is_admin from public.profiles where id = auth.uid()), false) $$;

drop policy if exists "admin reads all profiles" on public.profiles;
create policy "admin reads all profiles" on public.profiles
  for select using (public.is_admin());

revoke insert, update on public.profiles from anon, authenticated;
grant insert (id, username), update (username) on public.profiles to authenticated;

-- ---------------------------------------------------------------
-- Account deletion from the app ("Delete account and start again").
-- Removes the signed-in user; their rows in the app tables are removed
-- by the cascade on auth.users. Safe to run more than once.
-- ---------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
