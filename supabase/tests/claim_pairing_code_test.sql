begin;
\ir fixtures.psql

select plan(19);

do $$
begin
  perform tests.create_user('lowercase tv', is_anonymous => true);
  perform tests.create_user('expired tv', is_anonymous => true);
  perform tests.create_user('expiring tv', is_anonymous => true);
  perform tests.create_user('waiting tv', is_anonymous => true);

  insert into public.pairing_codes (code, device_user_id, expires_at, claimed_at)
  values
    ('HJKM2345', tests.id_of('lowercase tv'), now() + interval '10 minutes', null),
    ('EXPD2345', tests.id_of('expired tv'), now() - interval '1 minute', null),
    ('NQWR2345', tests.id_of('expiring tv'), now(), null),
    ('WXYZ2345', tests.id_of('waiting tv'), now() + interval '10 minutes', null),
    ('PRDD2345', tests.id_of('tv'), now() + interval '10 minutes', null);
end;
$$;

select tests.authenticate_as('coach');

select public.claim_pairing_code(tests.id_of('Box'), 'ABCD2345', 'Front TV') as front_screen_id \gset

select results_eq(
  format($$select gym_id, device_user_id, name, state from public.screens where id = %L$$, :'front_screen_id'),
  $$values (tests.id_of('Box'), tests.id_of('unpaired tv'), 'Front TV', '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}'::jsonb)$$,
  'a coach claims a pairing code, which pairs the device to a new idle screen of their gym'
);

select tests.clear_authentication();

select results_eq(
  $$select claimed_at from public.pairing_codes where code = 'ABCD2345'$$,
  $$values (now())$$,
  'claiming a pairing code marks it claimed'
);

select tests.authenticate_as('unpaired tv');

select results_eq(
  $$select name from public.screens$$,
  $$values ('Front TV')$$,
  'the device reads its new screen once its code is claimed'
);

select tests.authenticate_as('admin');

select public.claim_pairing_code(tests.id_of('Box'), ' hjkm2345 ', '  Back TV  ') as back_screen_id \gset

select results_eq(
  format($$select device_user_id, name from public.screens where id = %L$$, :'back_screen_id'),
  $$values (tests.id_of('lowercase tv'), 'Back TV')$$,
  'an admin claims a code typed in lowercase with stray spaces, and the screen name is trimmed'
);

select tests.authenticate_as('coach');

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'ABCD2345', 'Front TV Again')$$,
  'CWP02',
  'pairing code already claimed',
  'a pairing code works only once'
);

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'EXPD2345', 'Late TV')$$,
  'CWP03',
  'pairing code expired',
  'an expired pairing code cannot be claimed'
);

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'NQWR2345', 'Just Late TV')$$,
  'CWP03',
  'pairing code expired',
  'a pairing code is expired from the instant it expires'
);

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'ZZZZ9999', 'Ghost TV')$$,
  'CWP01',
  'pairing code not found',
  'an unknown pairing code cannot be claimed'
);

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'PRDD2345', 'Duplicate TV')$$,
  'CWP04',
  'device already paired',
  'a device that already has a screen cannot be claimed again until it is unpaired'
);

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Other Box'), 'WXYZ2345', 'Foreign TV')$$,
  '42501',
  'only members of the gym can claim its pairing codes',
  'a coach cannot claim a pairing code for another gym'
);

select throws_ok(
  $$select public.claim_pairing_code(null, 'WXYZ2345', 'Nowhere TV')$$,
  '42501',
  'only members of the gym can claim its pairing codes',
  'a pairing code cannot be claimed without a gym'
);

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'WXYZ2345', '   ')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_name_check"',
  'a pairing code cannot be claimed with a blank screen name'
);

select tests.authenticate_as('other gym admin');

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'WXYZ2345', 'Foreign TV')$$,
  '42501',
  'only members of the gym can claim its pairing codes',
  'an admin of another gym cannot claim a pairing code for this gym'
);

select tests.authenticate_as('outsider');

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'WXYZ2345', 'Outsider TV')$$,
  '42501',
  'only members of the gym can claim its pairing codes',
  'a signed-in user with no membership cannot claim a pairing code'
);

select tests.authenticate_as('waiting tv');

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'WXYZ2345', 'Self-paired TV')$$,
  '42501',
  'only members of the gym can claim its pairing codes',
  'an anonymous user cannot claim a pairing code, even its own'
);

select tests.authenticate_as('tv');

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'WXYZ2345', 'Neighbour TV')$$,
  '42501',
  'only members of the gym can claim its pairing codes',
  'a paired TV cannot claim a pairing code for its gym'
);

select tests.clear_authentication();

select tests.add_member('Box', 'waiting tv', 'coach');

select tests.authenticate_as('waiting tv');

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'WXYZ2345', 'Self-paired TV')$$,
  '42501',
  'only members of the gym can claim its pairing codes',
  'a membership row does not let an anonymous user claim a pairing code'
);

select tests.sign_out();

select throws_ok(
  $$select public.claim_pairing_code(tests.id_of('Box'), 'WXYZ2345', 'Anonymous TV')$$,
  '42501',
  'permission denied for function claim_pairing_code',
  'a signed-out visitor cannot claim a pairing code'
);

select tests.clear_authentication();

select results_eq(
  $$select
      (select claimed_at from public.pairing_codes where code = 'WXYZ2345'),
      (select count(*) from public.screens where device_user_id = tests.id_of('waiting tv'))$$,
  $$values (null::timestamptz, 0::bigint)$$,
  'failed claims leave the code unclaimed and the device unpaired'
);

select * from finish();
rollback;
