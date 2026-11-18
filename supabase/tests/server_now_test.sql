begin;
\ir fixtures.psql

select plan(4);

select tests.authenticate_as('coach');

select is(
  public.server_now(),
  statement_timestamp(),
  'a coach gets the database time of the current statement'
);

select tests.authenticate_as('tv');

select is(
  public.server_now(),
  statement_timestamp(),
  'a paired TV gets the database time of the current statement'
);

select tests.authenticate_as('unpaired tv');

select is(
  public.server_now(),
  statement_timestamp(),
  'an unpaired anonymous user gets the database time, so a TV can sync its clock before pairing'
);

select tests.sign_out();

select throws_ok(
  $$select public.server_now()$$,
  '42501',
  'permission denied for function server_now',
  'a signed-out visitor cannot read the database time'
);

select * from finish();
rollback;
