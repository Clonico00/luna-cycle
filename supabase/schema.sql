-- ============================================
-- Luna Cycle — Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================
-- User Profiles
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  name text not null default '',
  average_cycle_length integer not null default 28,
  average_period_length integer not null default 5,
  last_period_start date,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- ============================================
-- Day Logs
-- ============================================
create table public.day_logs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  date date not null,
  flow text not null default 'none',
  moods text[] not null default '{}',
  symptoms text[] not null default '{}',
  energy integer not null default 3,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, date)
);

alter table public.day_logs enable row level security;

create policy "Users can view own logs"
  on public.day_logs for select
  using (auth.uid() = user_id);

create policy "Users can insert own logs"
  on public.day_logs for insert
  with check (auth.uid() = user_id);

create policy "Users can update own logs"
  on public.day_logs for update
  using (auth.uid() = user_id);

create policy "Users can delete own logs"
  on public.day_logs for delete
  using (auth.uid() = user_id);

-- ============================================
-- Cycle Records
-- ============================================
create table public.cycle_records (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  start_date date not null,
  end_date date,
  cycle_length integer,
  period_length integer not null default 5,
  created_at timestamptz not null default now()
);

alter table public.cycle_records enable row level security;

create policy "Users can view own cycles"
  on public.cycle_records for select
  using (auth.uid() = user_id);

create policy "Users can insert own cycles"
  on public.cycle_records for insert
  with check (auth.uid() = user_id);

create policy "Users can update own cycles"
  on public.cycle_records for update
  using (auth.uid() = user_id);

-- ============================================
-- Auto-update updated_at trigger
-- ============================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger on_profile_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

create trigger on_day_log_updated
  before update on public.day_logs
  for each row execute procedure public.handle_updated_at();

-- ============================================
-- Auto-create profile on signup
-- ============================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Push notifications: see supabase/push.sql
