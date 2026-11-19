begin;
\ir fixtures.psql

select plan(42);

do $$
begin
  perform tests.create_user('second tv', is_anonymous => true);
  perform tests.pair_screen('Box', 'second tv', 'Second Box TV');
end;
$$;

select tests.authenticate_as('admin');

select results_eq(
  $$select name from public.screens order by name$$,
  $$values ('Box TV'), ('Second Box TV')$$,
  'an admin reads the screens of their gym only'
);

select tests.authenticate_as('coach');

select results_eq(
  $$select name from public.screens order by name$$,
  $$values ('Box TV'), ('Second Box TV')$$,
  'a coach reads the screens of their gym only'
);

select tests.authenticate_as('other gym admin');

select results_eq(
  $$select name from public.screens$$,
  $$values ('Other Box TV')$$,
  'a member of another gym reads only that gym''s screens'
);

select tests.authenticate_as('outsider');

select is_empty(
  $$select name from public.screens$$,
  'a signed-in user with no membership reads no screen'
);

select tests.authenticate_as('tv');

select results_eq(
  $$select name from public.screens$$,
  $$values ('Box TV')$$,
  'a paired TV reads only its own screen, not the other screens of its gym'
);

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select name from public.screens$$,
  'an unpaired anonymous user reads no screen'
);

select tests.sign_out();

select throws_ok(
  $$select name from public.screens$$,
  '42501',
  'permission denied for table screens',
  'a signed-out visitor cannot read screens'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "paused", "pausedElapsedMs": 0}'$$,
  '42501',
  'permission denied for table screens',
  'a signed-out visitor cannot write a screen'
);

select throws_ok(
  $$delete from public.screens$$,
  '42501',
  'permission denied for table screens',
  'a signed-out visitor cannot unpair a screen'
);

select throws_ok(
  $$select public.rename_screen(tests.id_of('Box TV'), 'Hijacked')$$,
  '42501',
  'permission denied for function rename_screen',
  'a signed-out visitor cannot rename a screen'
);

select tests.authenticate_as('coach');

select results_eq(
  $$update public.screens
    set state = '{"workoutId": null, "workout": null, "timer": {"type": "countdown", "durationSeconds": 60}, "status": "running", "startsAt": "2026-11-18T19:00:00Z", "pausedElapsedMs": 0}'
    where id = tests.id_of('Box TV')
    returning state ->> 'status'$$,
  $$values ('running')$$,
  'a coach updates the state of a screen of their gym'
);

select throws_ok(
  $$update public.screens set name = 'Coach TV' where id = tests.id_of('Box TV')$$,
  '42501',
  'permission denied for table screens',
  'a coach cannot rename a screen'
);

select throws_ok(
  $$update public.screens set gym_id = tests.id_of('Other Box') where id = tests.id_of('Box TV')$$,
  '42501',
  'permission denied for table screens',
  'a coach cannot move a screen to another gym'
);

select throws_ok(
  $$update public.screens set device_user_id = tests.id_of('unpaired tv') where id = tests.id_of('Box TV')$$,
  '42501',
  'permission denied for table screens',
  'a coach cannot hand a screen to another device'
);

select throws_ok(
  $$insert into public.screens (gym_id, device_user_id, name) values (tests.id_of('Box'), tests.id_of('unpaired tv'), 'Sneaky TV')$$,
  '42501',
  'permission denied for table screens',
  'a coach cannot pair a screen without a pairing code'
);

select is_empty(
  $$delete from public.screens where id = tests.id_of('Box TV') returning 1$$,
  'a coach cannot unpair a screen'
);

select throws_ok(
  $$select public.rename_screen(tests.id_of('Box TV'), 'Coach TV')$$,
  '42501',
  'only admins of the screen''s gym can rename it',
  'a coach cannot rename a screen through rename_screen'
);

select tests.authenticate_as('admin');

select results_eq(
  $$update public.screens
    set state = '{"workoutId": null, "workout": null, "timer": {"type": "countdown", "durationSeconds": 60}, "status": "paused", "pausedElapsedMs": 1500}'
    where id = tests.id_of('Box TV')
    returning state ->> 'status'$$,
  $$values ('paused')$$,
  'an admin updates the state of a screen of their gym'
);

select throws_ok(
  $$update public.screens set name = 'Admin TV' where id = tests.id_of('Box TV')$$,
  '42501',
  'permission denied for table screens',
  'an admin renames a screen through rename_screen only'
);

select throws_ok(
  $$insert into public.screens (gym_id, device_user_id, name) values (tests.id_of('Box'), tests.id_of('unpaired tv'), 'Sneaky TV')$$,
  '42501',
  'permission denied for table screens',
  'an admin cannot pair a screen without a pairing code'
);

select lives_ok(
  $$select public.rename_screen(tests.id_of('Box TV'), '  Main TV  ')$$,
  'an admin renames a screen of their gym'
);

select results_eq(
  $$select name from public.screens where id = tests.id_of('Box TV')$$,
  $$values ('Main TV')$$,
  'renaming a screen trims the new name'
);

select throws_ok(
  $$select public.rename_screen(tests.id_of('Box TV'), '   ')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_name_check"',
  'a screen cannot be renamed to a blank name'
);

select throws_ok(
  $$select public.rename_screen(tests.id_of('Other Box TV'), 'Stolen TV')$$,
  '42501',
  'only admins of the screen''s gym can rename it',
  'an admin cannot rename a screen of another gym'
);

select throws_ok(
  $$select public.rename_screen(gen_random_uuid(), 'Ghost TV')$$,
  '42501',
  'only admins of the screen''s gym can rename it',
  'renaming an unknown screen fails like a denied rename'
);

select tests.authenticate_as('other gym admin');

select is_empty(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV') returning 1$$,
  'a member of another gym cannot update this gym''s screens'
);

select is_empty(
  $$delete from public.screens where id = tests.id_of('Box TV') returning 1$$,
  'an admin of another gym cannot unpair this gym''s screens'
);

select tests.authenticate_as('outsider');

select is_empty(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}' returning 1$$,
  'a signed-in user with no membership cannot update screens'
);

select is_empty(
  $$delete from public.screens returning 1$$,
  'a signed-in user with no membership cannot unpair screens'
);

select throws_ok(
  $$select public.rename_screen(tests.id_of('Box TV'), 'Outsider TV')$$,
  '42501',
  'only admins of the screen''s gym can rename it',
  'a signed-in user with no membership cannot rename screens'
);

select tests.authenticate_as('tv');

select is_empty(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}' returning 1$$,
  'a paired TV cannot write the state of its own screen'
);

select throws_ok(
  $$update public.screens set name = 'My TV'$$,
  '42501',
  'permission denied for table screens',
  'a paired TV cannot rename its own screen directly'
);

select throws_ok(
  $$select public.rename_screen(tests.id_of('Box TV'), 'My TV')$$,
  '42501',
  'only admins of the screen''s gym can rename it',
  'a paired TV cannot rename its own screen through rename_screen'
);

select is_empty(
  $$delete from public.screens returning 1$$,
  'a paired TV cannot unpair itself'
);

select throws_ok(
  $$insert into public.screens (gym_id, device_user_id, name) values (tests.id_of('Box'), tests.id_of('tv'), 'Self-paired TV')$$,
  '42501',
  'permission denied for table screens',
  'a TV cannot pair itself'
);

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}' returning 1$$,
  'an unpaired anonymous user cannot update screens'
);

select is_empty(
  $$delete from public.screens returning 1$$,
  'an unpaired anonymous user cannot unpair screens'
);

select throws_ok(
  $$select public.rename_screen(tests.id_of('Box TV'), 'Anonymous TV')$$,
  '42501',
  'only admins of the screen''s gym can rename it',
  'an unpaired anonymous user cannot rename screens'
);

select tests.authenticate_as('admin');

select results_eq(
  $$select name, state from public.screens where id = tests.id_of('Box TV')$$,
  $$values ('Main TV', '{"workoutId": null, "workout": null, "timer": {"type": "countdown", "durationSeconds": 60}, "status": "paused", "pausedElapsedMs": 1500}'::jsonb)$$,
  'denied writes leave the screen as the admin last set it'
);

select results_eq(
  $$delete from public.screens where id = tests.id_of('Box TV') returning name$$,
  $$values ('Main TV')$$,
  'an admin unpairs a screen of their gym'
);

select tests.clear_authentication();

select tests.add_member('Box', 'unpaired tv', 'admin');

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select name from public.screens$$,
  'a membership row lets an anonymous user read no screen'
);

select is_empty(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}' returning 1$$,
  'a membership row lets an anonymous user update no screen'
);

select * from finish();
rollback;
