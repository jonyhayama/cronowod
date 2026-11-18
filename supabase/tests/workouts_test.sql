begin;
\ir fixtures.psql

select plan(36);

select tests.authenticate_as('admin');

select results_eq(
  $$select title from public.workouts$$,
  $$values ('Box Workout')$$,
  'an admin reads the workouts of their gym only'
);

select tests.authenticate_as('coach');

select results_eq(
  $$select title from public.workouts$$,
  $$values ('Box Workout')$$,
  'a coach reads the workouts of their gym only'
);

select tests.authenticate_as('other gym admin');

select results_eq(
  $$select title from public.workouts$$,
  $$values ('Other Box Workout')$$,
  'a member of another gym reads only that gym''s workouts'
);

select tests.authenticate_as('outsider');

select is_empty(
  $$select title from public.workouts$$,
  'a signed-in user with no membership reads no workout'
);

select tests.authenticate_as('tv');

select is_empty(
  $$select title from public.workouts$$,
  'a paired TV reads no workout'
);

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select title from public.workouts$$,
  'an unpaired anonymous user reads no workout'
);

select tests.sign_out();

select throws_ok(
  $$select title from public.workouts$$,
  '42501',
  'permission denied for table workouts',
  'a signed-out visitor cannot read workouts'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Anonymous Workout', '{"type": "for_time"}')$$,
  '42501',
  'permission denied for table workouts',
  'a signed-out visitor cannot add a workout'
);

select throws_ok(
  $$update public.workouts set title = 'Defaced'$$,
  '42501',
  'permission denied for table workouts',
  'a signed-out visitor cannot edit workouts'
);

select throws_ok(
  $$delete from public.workouts$$,
  '42501',
  'permission denied for table workouts',
  'a signed-out visitor cannot delete workouts'
);

select tests.authenticate_as('coach');

select results_eq(
  $$insert into public.workouts (gym_id, title, description, timer)
    values (tests.id_of('Box'), 'Fran', '21-15-9', '{"type": "for_time", "capSeconds": 600}')
    returning title, created_by$$,
  $$values ('Fran', tests.id_of('coach'))$$,
  'a coach adds a workout to their gym and is recorded as its creator'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer, created_by)
    values (tests.id_of('Box'), 'Ghostwritten', '{"type": "for_time"}', tests.id_of('admin'))$$,
  '42501',
  'permission denied for table workouts',
  'a coach cannot credit a workout to someone else'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Other Box'), 'Foreign Workout', '{"type": "for_time"}')$$,
  '42501',
  'new row violates row-level security policy for table "workouts"',
  'a coach cannot add a workout to another gym'
);

select results_eq(
  $$update public.workouts set title = 'Box Workout (scaled)' where id = tests.id_of('Box Workout') returning title$$,
  $$values ('Box Workout (scaled)')$$,
  'a coach edits a workout of their gym'
);

select throws_ok(
  $$update public.workouts set gym_id = tests.id_of('Other Box') where id = tests.id_of('Box Workout')$$,
  '42501',
  'permission denied for table workouts',
  'a coach cannot move a workout to another gym'
);

select throws_ok(
  $$update public.workouts set created_by = tests.id_of('admin') where id = tests.id_of('Box Workout')$$,
  '42501',
  'permission denied for table workouts',
  'a coach cannot change who created a workout'
);

select tests.authenticate_as('admin');

select results_eq(
  $$insert into public.workouts (gym_id, title, timer)
    values (tests.id_of('Box'), 'Cindy', '{"type": "amrap", "durationSeconds": 1200}')
    returning title, created_by$$,
  $$values ('Cindy', tests.id_of('admin'))$$,
  'an admin adds a workout to their gym and is recorded as its creator'
);

select results_eq(
  $$update public.workouts set description = '5 pull-ups' where title = 'Cindy' returning description$$,
  $$values ('5 pull-ups')$$,
  'an admin edits a workout of their gym'
);

select tests.authenticate_as('other gym admin');

select is_empty(
  $$update public.workouts set title = 'Stolen' where gym_id = tests.id_of('Box') returning 1$$,
  'a member of another gym cannot edit this gym''s workouts'
);

select is_empty(
  $$delete from public.workouts where gym_id = tests.id_of('Box') returning 1$$,
  'a member of another gym cannot delete this gym''s workouts'
);

select tests.authenticate_as('outsider');

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Outsider Workout', '{"type": "for_time"}')$$,
  '42501',
  'new row violates row-level security policy for table "workouts"',
  'a signed-in user with no membership cannot add a workout'
);

select is_empty(
  $$update public.workouts set title = 'Defaced' returning 1$$,
  'a signed-in user with no membership cannot edit workouts'
);

select is_empty(
  $$delete from public.workouts returning 1$$,
  'a signed-in user with no membership cannot delete workouts'
);

select tests.authenticate_as('tv');

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'TV Workout', '{"type": "for_time"}')$$,
  '42501',
  'new row violates row-level security policy for table "workouts"',
  'a paired TV cannot add a workout'
);

select is_empty(
  $$update public.workouts set title = 'Defaced' returning 1$$,
  'a paired TV cannot edit workouts'
);

select is_empty(
  $$delete from public.workouts returning 1$$,
  'a paired TV cannot delete workouts'
);

select tests.authenticate_as('unpaired tv');

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Anonymous Workout', '{"type": "for_time"}')$$,
  '42501',
  'new row violates row-level security policy for table "workouts"',
  'an unpaired anonymous user cannot add a workout'
);

select is_empty(
  $$update public.workouts set title = 'Defaced' returning 1$$,
  'an unpaired anonymous user cannot edit workouts'
);

select is_empty(
  $$delete from public.workouts returning 1$$,
  'an unpaired anonymous user cannot delete workouts'
);

select tests.authenticate_as('coach');

select results_eq(
  $$delete from public.workouts where title = 'Cindy' returning title$$,
  $$values ('Cindy')$$,
  'a coach deletes a workout another member created'
);

select tests.authenticate_as('admin');

select results_eq(
  $$delete from public.workouts where title = 'Fran' returning title$$,
  $$values ('Fran')$$,
  'an admin deletes a workout of their gym'
);

select results_eq(
  $$select title from public.workouts$$,
  $$values ('Box Workout (scaled)')$$,
  'denied writes leave the gym''s other workouts in place'
);

select tests.authenticate_as('other gym admin');

select results_eq(
  $$select title from public.workouts$$,
  $$values ('Other Box Workout')$$,
  'denied writes leave the other gym''s workouts untouched'
);

select tests.clear_authentication();

select tests.add_member('Box', 'unpaired tv', 'admin');

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select title from public.workouts$$,
  'a membership row lets an anonymous user read no workout'
);

select throws_ok(
  $$insert into public.workouts (gym_id, title, timer) values (tests.id_of('Box'), 'Anonymous Workout', '{"type": "for_time"}')$$,
  '42501',
  'new row violates row-level security policy for table "workouts"',
  'a membership row lets an anonymous user add no workout'
);

select is_empty(
  $$delete from public.workouts returning 1$$,
  'a membership row lets an anonymous user delete no workout'
);

select * from finish();
rollback;
