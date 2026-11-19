begin;
\ir fixtures.psql

select plan(5);

select tests.authenticate_as('coach');

select is(
  public.server_now(),
  (extract(epoch from statement_timestamp()) * 1000)::bigint,
  'a coach gets the database time of the current statement in epoch milliseconds'
);

select is(
  pg_typeof(public.server_now())::text,
  'bigint',
  'the database time is a whole number, so old browsers need no date parsing'
);

select tests.authenticate_as('tv');

select is(
  public.server_now(),
  (extract(epoch from statement_timestamp()) * 1000)::bigint,
  'a paired TV gets the database time of the current statement'
);

select tests.authenticate_as('unpaired tv');

select is(
  public.server_now(),
  (extract(epoch from statement_timestamp()) * 1000)::bigint,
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
