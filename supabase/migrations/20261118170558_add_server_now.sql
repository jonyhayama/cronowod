create function public.server_now() returns bigint
language sql
stable
set search_path = ''
as $$
  select (extract(epoch from statement_timestamp()) * 1000)::bigint
$$;

revoke execute on function public.server_now() from public, anon;
grant execute on function public.server_now() to authenticated;
