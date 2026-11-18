begin;
\ir fixtures.psql

select plan(41);

select tests.authenticate_as('admin');

select results_eq(
  $$select display_name, role from public.members order by display_name$$,
  $$values ('admin', 'admin'::public.member_role), ('coach', 'coach'::public.member_role)$$,
  'an admin reads the members of their gym only'
);

select tests.authenticate_as('coach');

select results_eq(
  $$select display_name, role from public.members order by display_name$$,
  $$values ('admin', 'admin'::public.member_role), ('coach', 'coach'::public.member_role)$$,
  'a coach reads the members of their gym only'
);

select tests.authenticate_as('other gym admin');

select results_eq(
  $$select display_name, role from public.members$$,
  $$values ('other gym admin', 'admin'::public.member_role)$$,
  'a member of another gym reads only that gym''s members'
);

select tests.authenticate_as('outsider');

select is_empty(
  $$select display_name from public.members$$,
  'a signed-in user with no membership reads no member'
);

select tests.authenticate_as('tv');

select is_empty(
  $$select display_name from public.members$$,
  'a paired TV reads no member'
);

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select display_name from public.members$$,
  'an unpaired anonymous user reads no member'
);

select tests.sign_out();

select throws_ok(
  $$select display_name from public.members$$,
  '42501',
  'permission denied for table members',
  'a signed-out visitor cannot read members'
);

select throws_ok(
  $$insert into public.members (gym_id, user_id, role, display_name)
    values (tests.id_of('Box'), tests.id_of('outsider'), 'admin', 'Intruder')$$,
  '42501',
  'permission denied for table members',
  'a signed-out visitor cannot add a member'
);

select throws_ok(
  $$update public.members set role = 'coach'$$,
  '42501',
  'permission denied for table members',
  'a signed-out visitor cannot edit members'
);

select throws_ok(
  $$delete from public.members$$,
  '42501',
  'permission denied for table members',
  'a signed-out visitor cannot remove members'
);

select tests.authenticate_as('admin');

select throws_ok(
  $$insert into public.members (gym_id, user_id, role, display_name)
    values (tests.id_of('Box'), tests.id_of('outsider'), 'coach', 'New Coach')$$,
  '42501',
  'permission denied for table members',
  'an admin cannot add a member directly'
);

select results_eq(
  $$update public.members set display_name = 'Head Coach' where user_id = tests.id_of('coach') returning display_name$$,
  $$values ('Head Coach')$$,
  'an admin renames a member of their gym'
);

select results_eq(
  $$update public.members set display_name = 'Boss' where user_id = tests.id_of('admin') returning display_name$$,
  $$values ('Boss')$$,
  'an admin renames themselves'
);

select results_eq(
  $$update public.members set role = 'admin' where user_id = tests.id_of('coach') returning role$$,
  $$values ('admin'::public.member_role)$$,
  'an admin promotes a coach of their gym'
);

select results_eq(
  $$update public.members set role = 'coach' where user_id = tests.id_of('coach') returning role$$,
  $$values ('coach'::public.member_role)$$,
  'an admin demotes another admin of their gym'
);

select throws_ok(
  $$update public.members set gym_id = tests.id_of('Other Box') where user_id = tests.id_of('coach')$$,
  '42501',
  'permission denied for table members',
  'an admin cannot move a member to another gym'
);

select throws_ok(
  $$update public.members set user_id = tests.id_of('outsider') where user_id = tests.id_of('coach')$$,
  '42501',
  'permission denied for table members',
  'an admin cannot hand a membership to another user'
);

select throws_ok(
  $$update public.members set role = 'coach' where user_id = tests.id_of('admin')$$,
  'CWM01',
  'admins cannot remove or demote themselves',
  'an admin cannot demote themselves'
);

select throws_ok(
  $$delete from public.members where user_id = tests.id_of('admin')$$,
  'CWM01',
  'admins cannot remove or demote themselves',
  'an admin cannot remove themselves'
);

select tests.authenticate_as('coach');

select is_empty(
  $$update public.members set display_name = 'Renamed' where user_id = tests.id_of('admin') returning 1$$,
  'a coach cannot edit another member'
);

select is_empty(
  $$update public.members set role = 'admin' where user_id = tests.id_of('coach') returning 1$$,
  'a coach cannot promote themselves'
);

select is_empty(
  $$delete from public.members where user_id = tests.id_of('admin') returning 1$$,
  'a coach cannot remove a member'
);

select tests.authenticate_as('other gym admin');

select is_empty(
  $$update public.members set role = 'coach' where gym_id = tests.id_of('Box') returning 1$$,
  'an admin of another gym cannot edit this gym''s members'
);

select is_empty(
  $$delete from public.members where gym_id = tests.id_of('Box') returning 1$$,
  'an admin of another gym cannot remove this gym''s members'
);

select tests.authenticate_as('outsider');

select is_empty(
  $$update public.members set role = 'coach' returning 1$$,
  'a signed-in user with no membership cannot edit members'
);

select is_empty(
  $$delete from public.members returning 1$$,
  'a signed-in user with no membership cannot remove members'
);

select tests.authenticate_as('tv');

select is_empty(
  $$update public.members set role = 'coach' returning 1$$,
  'a paired TV cannot edit members'
);

select is_empty(
  $$delete from public.members returning 1$$,
  'a paired TV cannot remove members'
);

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$update public.members set role = 'coach' returning 1$$,
  'an unpaired anonymous user cannot edit members'
);

select is_empty(
  $$delete from public.members returning 1$$,
  'an unpaired anonymous user cannot remove members'
);

select tests.authenticate_as('admin');

select results_eq(
  $$delete from public.members where user_id = tests.id_of('coach') returning display_name$$,
  $$values ('Head Coach')$$,
  'an admin removes a member of their gym'
);

select tests.authenticate_as_service_role();

select throws_ok(
  $$update public.members set role = 'coach' where user_id = tests.id_of('admin')$$,
  'CWM02',
  'a gym must keep at least one admin',
  'the service role cannot demote a gym''s last admin'
);

select throws_ok(
  $$delete from public.members where user_id = tests.id_of('admin')$$,
  'CWM02',
  'a gym must keep at least one admin',
  'the service role cannot remove a gym''s last admin'
);

select results_eq(
  $$insert into public.members (gym_id, user_id, role, display_name)
    values (tests.id_of('Box'), tests.id_of('coach'), 'admin', 'Second Admin')
    returning role$$,
  $$values ('admin'::public.member_role)$$,
  'the service role adds a member to a gym'
);

select results_eq(
  $$update public.members set role = 'coach' where user_id = tests.id_of('admin') returning role$$,
  $$values ('coach'::public.member_role)$$,
  'the service role demotes an admin while another admin remains'
);

select results_eq(
  $$delete from public.members where user_id = tests.id_of('admin') returning display_name$$,
  $$values ('Boss')$$,
  'the service role removes a member'
);

select throws_ok(
  $$delete from public.members where gym_id = tests.id_of('Box')$$,
  'CWM02',
  'a gym must keep at least one admin',
  'removing every member of a gym at once is blocked'
);

select tests.clear_authentication();

select throws_ok(
  $$delete from auth.users where id = tests.id_of('other gym admin')$$,
  'CWM02',
  'a gym must keep at least one admin',
  'deleting the account of a gym''s last admin is blocked'
);

select lives_ok(
  $$delete from auth.users where id = tests.id_of('admin')$$,
  'deleting the account of a user who is no longer an admin works'
);

select tests.add_member('Box', 'unpaired tv', 'admin');

select tests.authenticate_as('unpaired tv');

select is_empty(
  $$select display_name from public.members$$,
  'a membership row lets an anonymous user read no member'
);

select is_empty(
  $$delete from public.members returning 1$$,
  'a membership row lets an anonymous user remove no member'
);

select * from finish();
rollback;
