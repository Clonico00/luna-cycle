-- Security hardening. Safe to run more than once in the Supabase SQL editor.
-- Pins the search_path of the helper functions (Supabase linter recommendation),
-- so they cannot be tricked into using objects from another schema.

alter function public.handle_updated_at() set search_path = public;
alter function public.handle_new_user() set search_path = public;

-- The account trigger runs as the table owner: nobody should call it directly.
revoke all on function public.handle_new_user() from public, anon, authenticated;
