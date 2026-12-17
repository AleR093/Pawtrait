-- Per-user generation credits: each generation holds one credit for p_days days, then it comes back.
-- Run after 20261216000000_generations_and_rate_limit.sql, in the SQL Editor. Safe to run twice.

alter table public.generations add column if not exists user_id uuid references auth.users (id) on delete set null;
create index if not exists generations_user_created_idx on public.generations (user_id, created_at desc);

-- 'pending' = credit taken, fal still working. Only 'error' rows give the credit back.
alter table public.generations drop constraint if exists generations_status_check;
alter table public.generations add constraint generations_status_check check (status in ('pending', 'ok', 'error'));

-- Takes one credit and opens the history row in one step. Returns its id, or null when the user has none left.
-- The advisory lock makes two simultaneous requests from one user queue up, so neither can take the last credit twice.
-- shortcut: a request that dies before finishing leaves its row 'pending', so that credit stays spent until it ages out.
create or replace function public.claim_generation(
  p_user uuid, p_style text, p_ip_hash text, p_mime text, p_bytes integer, p_max integer, p_days integer
) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  n integer;
  gid uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 0));

  select count(*) into n from public.generations
  where user_id = p_user and status in ('pending', 'ok') and created_at > now() - make_interval(days => p_days);
  if n >= p_max then return null; end if;

  insert into public.generations (user_id, style, status, ip_hash, mime, bytes)
  values (p_user, p_style, 'pending', p_ip_hash, p_mime, p_bytes)
  returning id into gid;
  return gid;
end;
$$;

-- Credits in use, and when the oldest one comes back (null when none is in use).
create or replace function public.credits_status(p_user uuid, p_days integer)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('used', count(*), 'reset_at', min(created_at) + make_interval(days => p_days))
  from public.generations
  where user_id = p_user and status in ('pending', 'ok') and created_at > now() - make_interval(days => p_days);
$$;

revoke execute on function public.claim_generation(uuid, text, text, text, integer, integer, integer) from public, anon, authenticated;
revoke execute on function public.credits_status(uuid, integer) from public, anon, authenticated;
grant execute on function public.claim_generation(uuid, text, text, text, integer, integer, integer) to service_role;
grant execute on function public.credits_status(uuid, integer) to service_role;
