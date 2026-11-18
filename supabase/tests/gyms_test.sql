begin;
\ir fixtures.psql

select plan(13);

select tests.authenticate_as('admin');

select results_eq(
  $$select name from public.gyms$$,
  $$values ('Box')$$,
  'an admin reads only their own gym'
);

select tests.authenticate_as('coach');

select results_eq(
  $$select name from public.gyms$$,
  $$values ('Box')$$,
  'a coach reads only their own gym'
);

select tests.authenticate_as('other gym admin');

select results_eq(
  $$select name from public.gyms$$,
  $$values ('Other Box')$$,
  'a member of another gym reads only that gym'
);

select tests.authenticate_as('outsider');

select is_empty(
  $$select name from public.gyms$$,
  'a signed-in user with no membership reads no gym'
);

select tests.authenticate_as('tv');

select is_empty(
  $$select name from public.gyms$$,
  'a paired TV reads no gym'
);

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select name from public.gyms$$,
  'an unpaired anonymous user reads no gym'
);

select tests.sign_out();

select throws_ok(
  $$select name from public.gyms$$,
  '42501',
  'permission denied for table gyms',
  'a signed-out visitor cannot read gyms'
);

select tests.authenticate_as('admin');

select throws_ok(
  $$insert into public.gyms (name) values ('New Box')$$,
  '42501',
  'permission denied for table gyms',
  'an admin cannot create a gym'
);

select throws_ok(
  $$update public.gyms set name = 'Renamed Box'$$,
  '42501',
  'permission denied for table gyms',
  'an admin cannot rename their gym'
);

select throws_ok(
  $$delete from public.gyms$$,
  '42501',
  'permission denied for table gyms',
  'an admin cannot delete their gym'
);

select tests.authenticate_as('tv');

select throws_ok(
  $$insert into public.gyms (name) values ('TV Box')$$,
  '42501',
  'permission denied for table gyms',
  'a paired TV cannot create a gym'
);

select tests.sign_out();

select throws_ok(
  $$insert into public.gyms (name) values ('Anonymous Box')$$,
  '42501',
  'permission denied for table gyms',
  'a signed-out visitor cannot create a gym'
);

select tests.clear_authentication();

select tests.add_member('Box', 'unpaired tv', 'admin');

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select name from public.gyms$$,
  'a membership row grants an anonymous user no access'
);

select * from finish();
rollback;
