-- Private global rate-limit storage for the public photo analysis endpoint.
create schema if not exists private;

create table if not exists private.meal_scan_rate_limits (
  ip_hash text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0,
  updated_at timestamptz not null default now()
);

revoke all on schema private from public, anon, authenticated;
revoke all on table private.meal_scan_rate_limits from public, anon, authenticated;

create or replace function public.consume_meal_scan_quota(
  p_ip_hash text,
  p_limit integer default 8,
  p_window_seconds integer default 600
)
returns table(allowed boolean, retry_after integer)
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_row private.meal_scan_rate_limits%rowtype;
  v_retry integer;
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64
     or p_limit < 1 or p_limit > 100
     or p_window_seconds < 30 or p_window_seconds > 3600 then
    raise exception 'Invalid meal scan quota parameters';
  end if;

  insert into private.meal_scan_rate_limits(ip_hash, window_started_at, request_count, updated_at)
  values (p_ip_hash, v_now, 0, v_now)
  on conflict (ip_hash) do nothing;

  select * into v_row
  from private.meal_scan_rate_limits
  where ip_hash = p_ip_hash
  for update;

  if v_row.window_started_at + make_interval(secs => p_window_seconds) <= v_now then
    update private.meal_scan_rate_limits
    set window_started_at = v_now, request_count = 1, updated_at = v_now
    where ip_hash = p_ip_hash;
    return query select true, 0;
    return;
  end if;

  if v_row.request_count >= p_limit then
    v_retry := greatest(
      1,
      ceil(extract(epoch from (v_row.window_started_at + make_interval(secs => p_window_seconds) - v_now)))::integer
    );
    return query select false, v_retry;
    return;
  end if;

  update private.meal_scan_rate_limits
  set request_count = request_count + 1, updated_at = v_now
  where ip_hash = p_ip_hash;

  -- Opportunistic cleanup prevents the quota table from growing indefinitely.
  if random() < 0.02 then
    delete from private.meal_scan_rate_limits
    where updated_at < v_now - interval '2 days';
  end if;

  return query select true, 0;
end;
$$;

revoke all on function public.consume_meal_scan_quota(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_meal_scan_quota(text, integer, integer) to service_role;
