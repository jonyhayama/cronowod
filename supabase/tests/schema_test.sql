begin;
\ir fixtures.psql

select plan(15);

select is_empty(
  $$select tablename from pg_tables where schemaname = 'public' and not rowsecurity$$,
  'every public table has row level security enabled'
);

select is_empty(
  $$select relname
    from pg_class
    where relnamespace = 'public'::regnamespace
      and relkind in ('r', 'p', 'v', 'm')
      and (
        has_table_privilege('anon', oid, 'select, insert, update, delete, truncate, references, trigger')
        or has_any_column_privilege('anon', oid, 'select, insert, update, references')
      )$$,
  'signed-out visitors hold no privilege on any public table'
);

select is_empty(
  $$select proname
    from pg_proc
    where pronamespace in ('public'::regnamespace, 'private'::regnamespace)
      and has_function_privilege('anon', oid, 'execute')$$,
  'signed-out visitors can execute no public or private function'
);

select is(
  (select state from public.screens where id = tests.id_of('Box TV')),
  '{"workoutId": null, "timer": null, "status": "idle"}'::jsonb,
  'a new screen starts idle with no workout and no timer'
);

select results_eq(
  $$update public.screens
    set state = '{"workoutId": null, "timer": {"type": "countdown", "durationSeconds": 60}, "status": "running", "startsAt": "2026-11-18T19:00:00Z", "pausedElapsedMs": 0}'
    where id = tests.id_of('Box TV')
    returning state ->> 'status'$$,
  $$values ('running')$$,
  'a screen state with a known status is accepted'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "timer": null, "status": "finished"}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_status_check"',
  'a screen state with an unknown status is rejected'
);

select throws_ok(
  $$update public.screens set state = '{"workoutId": null, "timer": null}' where id = tests.id_of('Box TV')$$,
  '23514',
  'new row for relation "screens" violates check constraint "screens_state_status_check"',
  'a screen state without a status is rejected'
);

do $$
begin
  perform tests.create_user('stale tv', is_anonymous => true);

  insert into public.screens (gym_id, device_user_id, name, updated_at)
  values (tests.id_of('Box'), tests.id_of('stale tv'), 'Stale TV', '2000-01-01');

  insert into public.workouts (gym_id, title, timer, updated_at)
  values (tests.id_of('Box'), 'Stale Workout', '{"type": "for_time"}', '2000-01-01');
end;
$$;

select results_eq(
  $$update public.screens set name = 'Fresh TV' where name = 'Stale TV' returning updated_at$$,
  $$values (now())$$,
  'updating a screen refreshes its updated_at'
);

select results_eq(
  $$update public.workouts set title = 'Fresh Workout' where title = 'Stale Workout' returning updated_at$$,
  $$values (now())$$,
  'updating a workout refreshes its updated_at'
);

select throws_ok(
  $$insert into public.members (gym_id, user_id, role, display_name)
    values (tests.id_of('Box'), tests.id_of('coach'), 'admin', 'Coach Again')$$,
  '23505',
  'duplicate key value violates unique constraint "members_gym_id_user_id_key"',
  'a user is a member of a gym only once'
);

select throws_ok(
  $$insert into public.screens (gym_id, device_user_id, name) values (tests.id_of('Other Box'), tests.id_of('tv'), 'Second Pairing')$$,
  '23505',
  'duplicate key value violates unique constraint "screens_device_user_id_key"',
  'a device is paired to one screen only'
);

select throws_ok(
  $$insert into public.pairing_codes (code, device_user_id, expires_at) values ('BCDE3456', tests.id_of('unpaired tv'), now())$$,
  '23505',
  'duplicate key value violates unique constraint "pairing_codes_one_open_code_per_device_idx"',
  'a device holds one unclaimed pairing code at most'
);

update public.workouts set created_by = tests.id_of('coach') where title = 'Box Workout';

delete from auth.users where id = tests.id_of('coach');

select results_eq(
  $$select title, created_by from public.workouts where title = 'Box Workout'$$,
  $$values ('Box Workout', null::uuid)$$,
  'removing a user keeps the workouts they created'
);

delete from auth.users where id = tests.id_of('tv');

select is_empty(
  $$select id from public.screens where id = tests.id_of('Box TV')$$,
  'removing a device user unpairs its screen'
);

delete from public.gyms where id = tests.id_of('Other Box');

select is_empty(
  $$select id from public.members where gym_id = tests.id_of('Other Box')
    union all select id from public.screens where gym_id = tests.id_of('Other Box')
    union all select id from public.workouts where gym_id = tests.id_of('Other Box')$$,
  'deleting a gym removes its members, screens and workouts'
);

select * from finish();
rollback;
