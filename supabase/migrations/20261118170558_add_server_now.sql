create function public.server_now() returns timestamptz
language sql
stable
set search_path = ''
as $$
  select statement_timestamp()
$$;

revoke execute on function public.server_now() from public, anon;
grant execute on function public.server_now() to authenticated;
