begin;
\ir fixtures.psql

select plan(7);

select tests.authenticate_as_service_role();

select is(
  public.user_id_by_email('coach@tests.local'),
  tests.id_of('coach'),
  'the service role finds a user by email'
);

select is(
  public.user_id_by_email('  Coach@Tests.Local '),
  tests.id_of('coach'),
  'the service role finds a user by email whatever its case and surrounding spaces'
);

select is(
  public.user_id_by_email('nobody@tests.local'),
  null,
  'the service role finds no user for an unknown email'
);

select tests.authenticate_as('admin');

select throws_ok(
  $$select public.user_id_by_email('coach@tests.local')$$,
  '42501',
  'permission denied for function user_id_by_email',
  'an admin cannot look users up by email'
);

select tests.authenticate_as('coach');

select throws_ok(
  $$select public.user_id_by_email('admin@tests.local')$$,
  '42501',
  'permission denied for function user_id_by_email',
  'a coach cannot look users up by email'
);

select tests.authenticate_as('tv');

select throws_ok(
  $$select public.user_id_by_email('admin@tests.local')$$,
  '42501',
  'permission denied for function user_id_by_email',
  'a paired TV cannot look users up by email'
);

select tests.sign_out();

select throws_ok(
  $$select public.user_id_by_email('admin@tests.local')$$,
  '42501',
  'permission denied for function user_id_by_email',
  'a signed-out visitor cannot look users up by email'
);

select * from finish();
rollback;
