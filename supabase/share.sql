-- Partner share links. Run once in the Supabase SQL editor.
--
-- One active link per user. The link holds a long random token. The public
-- page never touches the tables directly: it calls get_shared_cycle(), a
-- SECURITY DEFINER function that returns ONLY the first name and the four
-- cycle parameters needed to work out the phase (no logs, moods, symptoms,
-- notes or email).

create table if not exists public.share_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  token text not null unique check (char_length(token) >= 32),
  created_at timestamptz not null default now()
);

alter table public.share_links enable row level security;

create policy "Users can view own share link"
  on public.share_links for select using (auth.uid() = user_id);

create policy "Users can create own share link"
  on public.share_links for insert with check (auth.uid() = user_id);

create policy "Users can delete own share link"
  on public.share_links for delete using (auth.uid() = user_id);

create or replace function public.get_shared_cycle(p_token text)
returns table (
  name text,
  last_period_start date,
  average_cycle_length integer,
  average_period_length integer
)
language sql
security definer
set search_path = public
stable
as $$
  select p.name, p.last_period_start, p.average_cycle_length, p.average_period_length
  from public.share_links s
  join public.profiles p on p.id = s.user_id
  where char_length(p_token) >= 32 and s.token = p_token
  limit 1;
$$;

revoke all on function public.get_shared_cycle(text) from public;
grant execute on function public.get_shared_cycle(text) to anon, authenticated;
