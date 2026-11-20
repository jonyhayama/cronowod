begin;
\ir fixtures.psql

select plan(11);

select tests.authenticate_as('coach');

select is(
  (select font_size from public.workouts where id = tests.id_of('Box Workout')),
  null::numeric,
  'a workout fits its text to the TV panel unless a coach chooses a size'
);

select results_eq(
  $$insert into public.workouts (gym_id, title, timer, font_size) values (tests.id_of('Box'), 'Fran', '{"type": "for_time"}', 7.5) returning font_size$$,
  $$values (7.5::numeric)$$,
  'a coach adds a workout with a chosen text size'
);

select results_eq(
  $$update public.workouts set font_size = 2 where id = tests.id_of('Box Workout') returning font_size$$,
  $$values (2::numeric)$$,
  'a coach chooses the smallest text size'
);

select results_eq(
  $$update public.workouts set font_size = 12 where id = tests.id_of('Box Workout') returning font_size$$,
  $$values (12::numeric)$$,
  'a coach chooses the largest text size'
);

select results_eq(
  $$update public.workouts set font_size = null where id = tests.id_of('Box Workout') returning font_size$$,
  $$values (null::numeric)$$,
  'a coach sets a workout back to fitting its text by itself'
);

select throws_ok(
  $$update public.workouts set font_size = 1.5 where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_font_size_is_valid"',
  'a text size below 2 is rejected'
);

select throws_ok(
  $$update public.workouts set font_size = 12.5 where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_font_size_is_valid"',
  'a text size above 12 is rejected'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer, font_size) values (tests.id_of('Box'), 'Broken', '{"type": "for_time"}', 'NaN')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_font_size_is_valid"',
  'a text size that is not a number is rejected'
);

select tests.authenticate_as('admin');

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer, font_size) values (tests.id_of('Box'), 'Broken', '{"type": "for_time"}', 20)$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_font_size_is_valid"',
  'an admin cannot add a workout with a text size out of range either'
);

select tests.authenticate_as('tv');

select is_empty(
  $$update public.workouts set font_size = 6 returning 1$$,
  'a paired TV cannot change the text size of workouts'
);

select tests.authenticate_as_service_role();

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer, font_size) values (tests.id_of('Box'), 'Service Workout', '{"type": "for_time"}', 6)$$,
  'the service role passes the text size check, so its write grant on workouts works'
);

select * from finish();
rollback;
