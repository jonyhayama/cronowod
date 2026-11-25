begin;
\ir fixtures.psql

select plan(36);

select tests.authenticate_as('coach');

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Fran', '{"type": "for_time"}')$$,
  'a for time timer without a cap is accepted'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Fran', '{"type": "for_time", "capSeconds": 600}')$$,
  'a for time timer with a cap is accepted'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Cindy', '{"type": "amrap", "durationSeconds": 1200}')$$,
  'an amrap timer is accepted'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Wall balls', '{"type": "emom", "rounds": 10, "intervalSeconds": 60}')$$,
  'an emom timer is accepted'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Squats', '{"type": "tabata", "rounds": 8, "workSeconds": 20, "restSeconds": 10}')$$,
  'a tabata timer is accepted'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Marathon', '{"type": "emom", "rounds": 99, "intervalSeconds": 14400}')$$,
  'a timer at the maximum rounds and seconds is accepted'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'On/Off', '{"type": "tabata", "rounds": 5, "workSeconds": 60, "restSeconds": 60, "name": "On/Off"}')$$,
  'a tabata timer with a name for the TV is accepted'
);

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Emoji', '{"type": "for_time", "name": "💪💪💪💪💪💪💪💪💪💪💪💪💪💪💪💪💪💪💪💪"}')$$,
  'a name of 20 emoji is accepted, counting each emoji as one character'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "stopwatch"}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a timer of an unknown type is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Warm-up', '{"type": "countdown", "durationSeconds": 300}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a countdown timer, a type that no longer exists, is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"durationSeconds": 60}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a timer without a type is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '"amrap"')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a timer that is not an object is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', 'null')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a JSON null timer is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "amrap"}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'an amrap timer without a duration is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "amrap", "durationSeconds": 0}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a duration of zero seconds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "amrap", "durationSeconds": -30}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a negative duration is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "amrap", "durationSeconds": 30.5}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a fractional duration is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "amrap", "durationSeconds": "30"}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a duration written as text is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "amrap", "durationSeconds": 14401}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a duration over four hours is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "for_time", "capSeconds": 0}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a for time cap of zero seconds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "for_time", "capSeconds": null}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a for time cap that is null is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "emom", "rounds": 0, "intervalSeconds": 60}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'an emom timer with zero rounds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "emom", "rounds": 2.5, "intervalSeconds": 60}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'an emom timer with fractional rounds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "emom", "rounds": 100, "intervalSeconds": 60}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'an emom timer with more than 99 rounds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "emom", "rounds": 10}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'an emom timer without an interval is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "tabata", "rounds": 8, "workSeconds": 0, "restSeconds": 10}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a tabata timer with zero work seconds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "tabata", "rounds": 8, "workSeconds": 20, "restSeconds": 0}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a tabata timer with zero rest seconds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "tabata", "workSeconds": 20, "restSeconds": 10}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a tabata timer without rounds is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "for_time", "name": "Aquecimento completo!"}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a name over 20 characters is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "for_time", "name": ""}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'an empty name is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "for_time", "name": "On/Off "}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a name with a trailing space is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "for_time", "name": "On/Off\u00a0"}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a name ending in a no-break space is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "for_time", "name": 5}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'a name that is a number is rejected'
);

select throws_ok(
  $$update public.workouts set timer = '{"type": "amrap", "durationSeconds": 0}' where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'editing a workout cannot give it an invalid timer'
);

select results_eq(
  $$update public.workouts set timer = '{"type": "for_time", "capSeconds": 90}' where id = tests.id_of('Box Workout') returning timer$$,
  $$values ('{"type": "for_time", "capSeconds": 90}'::jsonb)$$,
  'editing a workout can change it to another valid timer type'
);

select tests.authenticate_as('admin');

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Broken', '{"type": "amrap", "durationSeconds": 0}')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_timer_is_valid"',
  'an admin cannot add a workout with an invalid timer either'
);

select * from finish();

rollback;
