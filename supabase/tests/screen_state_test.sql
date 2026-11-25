begin;
\ir fixtures.psql

select plan(44);

select tests.authenticate_as('coach');

select results_eq(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV') returning state ->> 'status'$$,
  $$values ('idle')$$,
  'an idle screen with nothing loaded is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV') returning state ->> 'status'$$,
  $$values ('idle')$$,
  'an idle screen with a workout and its timer loaded is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV') returning state ->> 'status'$$,
  $$values ('idle')$$,
  'an idle screen with a timer and no workout is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "2026-11-18T19:00:10.000Z", "pausedElapsedMs": 0}' where id = tests.id_of('Box TV') returning state ->> 'status'$$,
  $$values ('running')$$,
  'a running screen is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "2026-11-18T19:00:10Z", "pausedElapsedMs": 42000}' where id = tests.id_of('Box TV') returning state ->> 'status'$$,
  $$values ('running')$$,
  'a running screen whose start time has no milliseconds is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "fontSize": 7.5}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV') returning state -> 'workout' ->> 'title'$$,
  $$values ('EMOM 10')$$,
  'a workout snapshot with a text size is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "fontSize": null}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV') returning state -> 'workout' ->> 'title'$$,
  $$values ('EMOM 10')$$,
  'a workout snapshot that fits its text by itself is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "fontSize": null, "showTitle": false, "lineHeight": 1.6, "panelWidth": 50}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV') returning state -> 'workout' ->> 'title'$$,
  $$values ('EMOM 10')$$,
  'a workout snapshot that hides its title, with a chosen line height and panel width, is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "fontSize": null, "showTitle": true, "lineHeight": null, "panelWidth": null}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV') returning state -> 'workout' ->> 'title'$$,
  $$values ('EMOM 10')$$,
  'a workout snapshot that shows its title at the default line height and panel width is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": {"type": "tabata", "rounds": 5, "workSeconds": 60, "restSeconds": 60, "name": "On/Off"}, "status": "idle"}' where id = tests.id_of('Box TV') returning state -> 'timer' ->> 'name'$$,
  $$values ('On/Off')$$,
  'a screen whose timer has a name for the TV is accepted'
);

select results_eq(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "paused", "pausedElapsedMs": 42000}' where id = tests.id_of('Box TV') returning state ->> 'status'$$,
  $$values ('paused')$$,
  'a paused screen is accepted'
);

select throws_ok(
  $$update public.screens set state = '"idle"' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a state that is not an object is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a state without a status is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "finished"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a state with an unknown status is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "pausedElapsedMs": 0}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen without a start time is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "soon", "pausedElapsedMs": 0}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen whose start time is not a timestamp is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "2026-11-18T16:00:10-03:00", "pausedElapsedMs": 0}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen whose start time has a time zone offset is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "2026-02-30T19:00:10.000Z", "pausedElapsedMs": 0}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen whose start time is not a calendar date is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "2026-11-18T19:00:10.000Z"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen without an elapsed time is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "2026-11-18T19:00:10.000Z", "pausedElapsedMs": -1}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen with a negative elapsed time is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "running", "startsAt": "2026-11-18T19:00:10.000Z", "pausedElapsedMs": 1.5}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen with a fractional elapsed time is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "paused"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a paused screen without an elapsed time is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "running", "startsAt": "2026-11-18T19:00:10.000Z", "pausedElapsedMs": 0}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a running screen without a timer is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "paused", "pausedElapsedMs": 0}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a paused screen without a timer is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": {"type": "emom", "rounds": 0, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'an idle screen with an invalid timer is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": {"type": "tabata", "rounds": 5, "workSeconds": 60, "restSeconds": 60, "name": "Aquecimento completo!"}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a screen whose timer name is over 20 characters is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a state missing the workout field is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workout": null, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a state missing the workout id field is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a state missing the timer field is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "fran", "workout": null, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout id that is not a uuid is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": {"description": "12 wall balls"}, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout without a title is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": {"title": "Fran", "description": null}, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout whose description is null is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "fontSize": 12.5}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout snapshot with a text size above 12 is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "fontSize": 1.5}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout snapshot with a text size below 2 is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "fontSize": "7.5"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout snapshot whose text size is written as text is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "showTitle": "false"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout snapshot whose title switch is written as text is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "lineHeight": 1.9}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout snapshot with a line height above 1.8 is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "panelWidth": 60}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout snapshot with a panel width above 55 is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls", "panelWidth": 42.5}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'a workout snapshot whose panel width is not a whole percent is rejected'
);

select tests.authenticate_as('admin');

select throws_ok(
  $$update public.screens set state = '{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "paused"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_is_valid"',
  'an admin cannot write an invalid state either'
);

select results_eq(
  $$select state from public.screens where id = tests.id_of('Box TV')$$,
  $$values ('{"workoutId": "00000000-0000-4000-8000-000000000401", "workout": {"title": "EMOM 10", "description": "12 wall balls"}, "timer": {"type": "emom", "rounds": 10, "intervalSeconds": 60}, "status": "paused", "pausedElapsedMs": 42000}'::jsonb)$$,
  'rejected states leave the screen as the last valid write set it'
);

select tests.authenticate_as_service_role();

select lives_ok(
  $$update public.screens set state = '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}' where id = tests.id_of('Box TV')$$,
  'the service role passes the state check, so its write grant on screens works'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Service Workout', '{"type": "for_time"}')$$,
  'the service role passes the timer check, so its write grant on workouts works'
);

select tests.clear_authentication();

select ok(
  private.is_valid_screen_state((select state from public.screens where id = tests.id_of('Other Box TV'))),
  'a newly paired screen starts in a valid state'
);

select * from finish();
rollback;
