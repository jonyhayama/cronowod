create function public.user_id_by_email(email text) returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select id
  from auth.users
  where users.email = lower(trim(user_id_by_email.email))
    and users.is_sso_user is false
$$;

revoke execute on function public.user_id_by_email(text) from public, anon, authenticated;
grant execute on function public.user_id_by_email(text) to service_role;
