begin;
\ir fixtures.psql

select plan(6);

select tests.authenticate_as('coach');

select is(
  (select scheduled_on from public.workouts where id = tests.id_of('Box Workout')),
  null::date,
  'a workout has no date until a coach plans it for a day'
);

select results_eq(
  $$insert into public.workouts (gym_id, title, timer, scheduled_on)
    values (tests.id_of('Box'), 'Fran', '{"type": "for_time"}', '2026-11-24')
    returning scheduled_on$$,
  $$values ('2026-11-24'::date)$$,
  'a coach adds a workout planned for a day'
);

select results_eq(
  $$update public.workouts set scheduled_on = '2026-11-30' where id = tests.id_of('Box Workout') returning scheduled_on$$,
  $$values ('2026-11-30'::date)$$,
  'a coach plans a workout for another day'
);

select results_eq(
  $$update public.workouts set scheduled_on = null where id = tests.id_of('Box Workout') returning scheduled_on$$,
  $$values (null::date)$$,
  'a coach takes the date off a workout'
);

select tests.authenticate_as('tv');

select is_empty(
  $$update public.workouts set scheduled_on = '2026-11-30' returning 1$$,
  'a paired TV cannot plan workouts for a day'
);

select tests.clear_authentication();

select has_index(
  'public', 'workouts', 'workouts_gym_id_scheduled_on_idx', array['gym_id', 'scheduled_on'],
  'workouts are indexed by gym and day, so a gym''s week reads without scanning its other workouts'
);

select * from finish();
rollback;
