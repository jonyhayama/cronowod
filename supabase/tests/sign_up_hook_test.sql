begin;
\ir fixtures.psql

select plan(9);

create function tests.sign_up_event(user_fields jsonb) returns jsonb
language sql
as $$
  select jsonb_build_object(
    'metadata', jsonb_build_object('uuid', gen_random_uuid(), 'time', now(), 'name', 'before-user-created', 'ip_address', '127.0.0.1'),
    'user', jsonb_build_object(
      'id', gen_random_uuid(),
      'aud', 'authenticated',
      'role', '',
      'email', '',
      'phone', '',
      'app_metadata', '{}'::jsonb,
      'user_metadata', '{}'::jsonb,
      'identities', '[]'::jsonb,
      'is_anonymous', false
    ) || sign_up_event.user_fields
  )
$$;

create function tests.rejection() returns jsonb
language sql
as $$
  select '{"error": {"http_code": 403, "message": "Sign-ups are closed: an admin creates coach accounts"}}'::jsonb
$$;

select is(
  private.allow_only_anonymous_sign_ups(tests.sign_up_event('{"is_anonymous": true}')),
  '{}'::jsonb,
  'the sign-up hook lets an anonymous user, such as a TV, be created'
);

select is(
  private.allow_only_anonymous_sign_ups(tests.sign_up_event(
    '{"email": "visitor@tests.local", "app_metadata": {"provider": "email", "providers": ["email"]}}'
  )),
  tests.rejection(),
  'the sign-up hook rejects an email sign-up with a 403'
);

select is(
  private.allow_only_anonymous_sign_ups(tests.sign_up_event(
    '{"email": "visitor@tests.local", "app_metadata": {"provider": "email", "providers": ["email"], "must_change_password": true}}'
  )),
  tests.rejection(),
  'the sign-up hook rejects an email sign-up whatever its app metadata says'
);

select is(
  private.allow_only_anonymous_sign_ups(tests.sign_up_event(
    '{"email": "visitor@tests.local", "app_metadata": {"provider": "github", "providers": ["github"]}}'
  )),
  tests.rejection(),
  'the sign-up hook rejects an OAuth sign-up'
);

select is(
  private.allow_only_anonymous_sign_ups(tests.sign_up_event('{"is_anonymous": "true"}')),
  tests.rejection(),
  'the sign-up hook accepts only a JSON true as anonymous'
);

select is(
  private.allow_only_anonymous_sign_ups(tests.sign_up_event('{}') #- '{user,is_anonymous}'),
  tests.rejection(),
  'the sign-up hook rejects a user that does not say whether it is anonymous'
);

select ok(
  has_function_privilege('supabase_auth_admin', 'private.allow_only_anonymous_sign_ups(jsonb)', 'execute')
    and has_schema_privilege('supabase_auth_admin', 'private', 'usage'),
  'Supabase Auth can call the sign-up hook'
);

select is_empty(
  $$select role
    from unnest(array['anon', 'authenticated', 'service_role']) as role
    where has_function_privilege(role, 'private.allow_only_anonymous_sign_ups(jsonb)', 'execute')$$,
  'no API role can call the sign-up hook'
);

select is_empty(
  $$select grantee::regrole::text
    from pg_proc, aclexplode(proacl)
    where oid = 'private.allow_only_anonymous_sign_ups(jsonb)'::regprocedure
      and privilege_type = 'EXECUTE'
      and grantee <> proowner
      and grantee::regrole::text <> 'supabase_auth_admin'$$,
  'only Supabase Auth is granted the sign-up hook'
);

select * from finish();
rollback;
