-- Supabase Auth calls this before_user_created hook on every public sign-up path; admin API creations never reach it
create function private.allow_only_anonymous_sign_ups(event jsonb) returns jsonb
language sql
immutable
set search_path = ''
as $$
  select case
    when event -> 'user' -> 'is_anonymous' = 'true'::jsonb then '{}'::jsonb
    else '{"error": {"http_code": 403, "message": "Sign-ups are closed: an admin creates coach accounts"}}'::jsonb
  end
$$;

revoke execute on function private.allow_only_anonymous_sign_ups(jsonb) from public, anon, authenticated, service_role;

grant usage on schema private to supabase_auth_admin;

grant execute on function private.allow_only_anonymous_sign_ups(jsonb) to supabase_auth_admin;
