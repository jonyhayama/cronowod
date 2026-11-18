begin;
\ir fixtures.psql

select plan(13);

insert into public.pairing_codes (code, device_user_id, expires_at, claimed_at)
values ('CXMD2345', tests.id_of('tv'), now() - interval '1 day', now() - interval '1 day');

select tests.authenticate_as('unpaired tv');

select results_eq(
  $$select code from public.pairing_codes$$,
  $$values ('ABCD2345')$$,
  'an unpaired TV reads its own pairing code only'
);

select throws_ok(
  $$insert into public.pairing_codes (code, device_user_id, expires_at) values ('EFGH6789', tests.id_of('unpaired tv'), now() + interval '1 year')$$,
  '42501',
  'permission denied for table pairing_codes',
  'a TV cannot pick its own pairing code'
);

select throws_ok(
  $$update public.pairing_codes set expires_at = now() + interval '1 year'$$,
  '42501',
  'permission denied for table pairing_codes',
  'a TV cannot extend its pairing code'
);

select throws_ok(
  $$delete from public.pairing_codes$$,
  '42501',
  'permission denied for table pairing_codes',
  'a TV cannot delete its pairing code'
);

select tests.authenticate_as('tv');

select results_eq(
  $$select code from public.pairing_codes$$,
  $$values ('CXMD2345')$$,
  'a paired TV reads its own pairing codes only'
);

select tests.authenticate_as('admin');

select is_empty(
  $$select code from public.pairing_codes$$,
  'an admin reads no pairing code'
);

select tests.authenticate_as('coach');

select is_empty(
  $$select code from public.pairing_codes$$,
  'a coach reads no pairing code'
);

select throws_ok(
  $$update public.pairing_codes set claimed_at = now()$$,
  '42501',
  'permission denied for table pairing_codes',
  'a coach cannot claim a pairing code by writing it'
);

select tests.authenticate_as('other gym admin');

select is_empty(
  $$select code from public.pairing_codes$$,
  'a member of another gym reads no pairing code'
);

select tests.authenticate_as('outsider');

select is_empty(
  $$select code from public.pairing_codes$$,
  'a signed-in user with no membership reads no pairing code'
);

select tests.sign_out();

select throws_ok(
  $$select code from public.pairing_codes$$,
  '42501',
  'permission denied for table pairing_codes',
  'a signed-out visitor cannot read pairing codes'
);

select throws_ok(
  $$insert into public.pairing_codes (code, device_user_id, expires_at) values ('EFGH6789', tests.id_of('unpaired tv'), now())$$,
  '42501',
  'permission denied for table pairing_codes',
  'a signed-out visitor cannot create a pairing code'
);

select throws_ok(
  $$update public.pairing_codes set claimed_at = now()$$,
  '42501',
  'permission denied for table pairing_codes',
  'a signed-out visitor cannot claim a pairing code by writing it'
);

select * from finish();
rollback;
