-- Generation history and rate-limit counters.
-- Only the server touches these tables, using the secret key (which bypasses RLS).
-- RLS is on with no policies and anon/authenticated have no grants, so the public API can read or write nothing.
-- Safe to run twice.

create table if not exists public.generations (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  style       text not null,
  status      text not null check (status in ('ok', 'error')),
  ip_hash     text not null,   -- HMAC of the visitor's IP, never the IP itself
  mime        text not null,
  bytes       integer not null,
  result_url  text             -- link to the portrait on fal's CDN; the photo itself is never stored
);
create index if not exists generations_created_at_idx on public.generations (created_at desc);

create table if not exists public.rate_limits (
  key          text not null,
  window_start timestamptz not null,
  hits         integer not null default 0,
  primary key (key, window_start)
);
create index if not exists rate_limits_window_start_idx on public.rate_limits (window_start);

alter table public.generations enable row level security;
alter table public.rate_limits enable row level security;
revoke all on public.generations, public.rate_limits from anon, authenticated;
-- Projects with the Data API's default grants turned off give service_role nothing on new tables; bypassing RLS is not enough.
grant all on public.generations, public.rate_limits to service_role;

-- Counts one hit in the current fixed window and says whether the caller is still within the limit.
-- A single upsert, so concurrent requests cannot both slip under the limit.
create or replace function public.rate_limit_hit(p_key text, p_window_seconds integer, p_limit integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n integer;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, w, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning r.hits into n;

  -- counters older than the longest window (1 day) are dead weight
  delete from public.rate_limits where window_start < now() - interval '2 days';

  return n <= p_limit;
end;
$$;

revoke execute on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;
