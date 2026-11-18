begin;
\ir fixtures.psql

select plan(10);

do $$
begin
  perform tests.create_user('other unpaired tv', is_anonymous => true);

  insert into public.pairing_codes (code, device_user_id, expires_at, claimed_at)
  values
    ('EFGH6789', tests.id_of('other unpaired tv'), now() + interval '5 minutes', null),
    ('CXMD2345', tests.id_of('tv'), now() - interval '1 day', now() - interval '1 day');
end;
$$;

select tests.authenticate_as('unpaired tv');

select code as first_code, device_user_id as first_device_user_id, expires_at as first_expires_at
from public.create_pairing_code() \gset

select matches(
  :'first_code'::text,
  '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$',
  'an anonymous user gets an 8-character pairing code with no look-alike characters'
);

select is(
  :'first_device_user_id'::uuid,
  tests.id_of('unpaired tv'),
  'the pairing code belongs to the anonymous user who created it'
);

select is(
  :'first_expires_at'::timestamptz,
  now() + interval '10 minutes',
  'a pairing code expires ten minutes after it is created'
);

select code as second_code from public.create_pairing_code() \gset

select results_eq(
  $$select code, claimed_at from public.pairing_codes$$,
  format($$values (%L, null::timestamptz)$$, :'second_code'),
  'a new pairing code replaces the device''s open code'
);

select tests.authenticate_as('tv');

select code as paired_tv_code from public.create_pairing_code() \gset

select results_eq(
  $$select code, claimed_at is null from public.pairing_codes order by claimed_at is null$$,
  format($$values ('CXMD2345', false), (%L, true)$$, :'paired_tv_code'),
  'a new pairing code keeps the device''s claimed codes'
);

select tests.clear_authentication();

select results_eq(
  $$select code from public.pairing_codes where device_user_id = tests.id_of('other unpaired tv')$$,
  $$values ('EFGH6789')$$,
  'a new pairing code leaves other devices'' codes alone'
);

select tests.authenticate_as('coach');

select throws_ok(
  $$select public.create_pairing_code()$$,
  '42501',
  'only anonymous device users can create pairing codes',
  'a coach cannot create a pairing code'
);

select tests.authenticate_as('outsider');

select throws_ok(
  $$select public.create_pairing_code()$$,
  '42501',
  'only anonymous device users can create pairing codes',
  'a signed-in user with no membership cannot create a pairing code'
);

select tests.sign_out();

select throws_ok(
  $$select public.create_pairing_code()$$,
  '42501',
  'permission denied for function create_pairing_code',
  'a signed-out visitor cannot create a pairing code'
);

select tests.clear_authentication();

select results_eq(
  $$with samples as materialized (select private.random_pairing_code() as code from generate_series(1, 1000)),
    letters as (select distinct regexp_split_to_table(code, '') as letter from samples)
    select
      (select array_agg(distinct length(code)) from samples),
      (select string_agg(letter, '' order by letter collate "C") from letters)$$,
  $$values (array[8], '23456789ABCDEFGHJKMNPQRSTUVWXYZ')$$,
  'generated pairing codes are 8 characters drawn from exactly the alphabet without 0, O, 1, I and L'
);

select * from finish();
rollback;
