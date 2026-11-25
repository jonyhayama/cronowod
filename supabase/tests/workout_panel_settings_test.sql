begin;
\ir fixtures.psql

select plan(19);

select tests.authenticate_as('coach');

select results_eq(
  $$select show_title, line_height, panel_width from public.workouts where id = tests.id_of('Box Workout')$$,
  $$values (true, null::numeric, null::integer)$$,
  'a workout shows its title, with the default line height and panel width, unless a coach chooses otherwise'
);

select results_eq(
  $$insert into public.workouts (gym_id, title, timer, show_title, line_height, panel_width)
    values (tests.id_of('Box'), 'EMOM de wall ball', '{"type": "for_time"}', false, 1.6, 45)
    returning show_title, line_height, panel_width$$,
  $$values (false, 1.6::numeric, 45)$$,
  'a coach adds a workout with its title hidden, a chosen line height and a chosen panel width'
);

select results_eq(
  $$update public.workouts set show_title = false where id = tests.id_of('Box Workout') returning show_title$$,
  $$values (false)$$,
  'a coach hides the title of a workout'
);

select results_eq(
  $$update public.workouts set line_height = 1.1, panel_width = 30 where id = tests.id_of('Box Workout') returning line_height, panel_width$$,
  $$values (1.1::numeric, 30)$$,
  'a coach chooses the tightest line height and the narrowest panel'
);

select results_eq(
  $$update public.workouts set line_height = 1.8, panel_width = 55 where id = tests.id_of('Box Workout') returning line_height, panel_width$$,
  $$values (1.8::numeric, 55)$$,
  'a coach chooses the loosest line height and the widest panel'
);

select results_eq(
  $$update public.workouts set show_title = true, line_height = null, panel_width = null where id = tests.id_of('Box Workout') returning show_title, line_height, panel_width$$,
  $$values (true, null::numeric, null::integer)$$,
  'a coach sets a workout back to showing its title, with the default line height and panel width'
);

select throws_ok(
  $$update public.workouts set show_title = null where id = tests.id_of('Box Workout')$$,
  '23502',
  'null value in column "show_title" of relation "workouts" violates not-null constraint',
  'a workout cannot leave unsaid whether it shows its title'
);

select throws_ok(
  $$update public.workouts set line_height = 1 where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_line_height_is_valid"',
  'a line height below 1.1 is rejected'
);

select throws_ok(
  $$update public.workouts set line_height = 1.9 where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_line_height_is_valid"',
  'a line height above 1.8 is rejected'
);

select throws_ok(
  $$update public.workouts set line_height = 'NaN' where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_line_height_is_valid"',
  'a line height that is not a number is rejected'
);

select throws_ok(
  $$update public.workouts set panel_width = 25 where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_panel_width_is_valid"',
  'a panel width below 30 is rejected'
);

select throws_ok(
  $$update public.workouts set panel_width = 60 where id = tests.id_of('Box Workout')$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_panel_width_is_valid"',
  'a panel width above 55 is rejected'
);

select tests.authenticate_as('admin');

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer, line_height) values (tests.id_of('Box'), 'Broken', '{"type": "for_time"}', 3)$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_line_height_is_valid"',
  'an admin cannot add a workout with a line height out of range either'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer, panel_width) values (tests.id_of('Box'), 'Broken', '{"type": "for_time"}', 100)$$,
  '23514',
  'new row for relation "workouts" violates check constraint "workouts_panel_width_is_valid"',
  'an admin cannot add a workout with a panel width out of range either'
);

select tests.authenticate_as('tv');

select is_empty(
  $$update public.workouts set show_title = false returning 1$$,
  'a paired TV cannot hide the title of workouts'
);

select is_empty(
  $$update public.workouts set line_height = 1.5, panel_width = 50 returning 1$$,
  'a paired TV cannot change the line height or panel width of workouts'
);

select tests.authenticate_as_service_role();

select lives_ok(
  $$insert into public.workouts (gym_id, title, timer, show_title, line_height, panel_width)
    values (tests.id_of('Box'), 'Service Workout', '{"type": "for_time"}', false, 1.5, 50)$$,
  'the service role passes the line height and panel width checks, so its write grant on workouts works'
);

select tests.clear_authentication();

select ok(
  private.is_workout_panel_width(45) and not private.is_workout_panel_width(42.5),
  'a panel width is a whole percent'
);

select ok(
  private.is_workout_line_height(1.25) and private.is_workout_panel_width(42),
  'a line height or panel width between steps is in range'
);

select * from finish();
rollback;
