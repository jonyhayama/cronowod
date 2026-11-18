create function private.current_user_memberships() returns setof public.members
language sql
stable
security definer
set search_path = ''
as $$
  select *
  from public.members
  where user_id = (select auth.uid())
    and ((select auth.jwt()) ->> 'is_anonymous')::boolean is false
$$;

create function private.member_gym_ids() returns setof uuid
language sql
stable
set search_path = ''
as $$
  select gym_id from private.current_user_memberships()
$$;

create function private.admin_gym_ids() returns setof uuid
language sql
stable
set search_path = ''
as $$
  select gym_id from private.current_user_memberships() where role = 'admin'
$$;

revoke execute on function private.current_user_memberships(), private.member_gym_ids(), private.admin_gym_ids()
from public;

grant usage on schema private to authenticated;

grant execute on function private.current_user_memberships(), private.member_gym_ids(), private.admin_gym_ids()
to authenticated;

grant select, insert, update, delete
on table public.gyms, public.members, public.screens, public.pairing_codes, public.workouts
to service_role;

grant select on table public.gyms to authenticated;

create policy "Members read their gyms"
on public.gyms for select to authenticated
using (id in (select private.member_gym_ids()));

grant select, delete on table public.members to authenticated;
grant update (role, display_name) on table public.members to authenticated;

create policy "Members read their gym's members"
on public.members for select to authenticated
using (gym_id in (select private.member_gym_ids()));

create policy "Admins update their gym's members"
on public.members for update to authenticated
using (gym_id in (select private.admin_gym_ids()))
with check (gym_id in (select private.admin_gym_ids()));

create policy "Admins remove their gym's members"
on public.members for delete to authenticated
using (gym_id in (select private.admin_gym_ids()));

create function private.keep_an_admin_in_every_gym() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.role = 'admin' then
    return null;
  end if;

  if old.user_id = (select auth.uid()) then
    raise exception 'admins cannot remove or demote themselves' using errcode = 'CWM01';
  end if;

  perform 1 from public.gyms where id = old.gym_id for no key update;

  if found and not exists (select 1 from public.members where gym_id = old.gym_id and role = 'admin') then
    raise exception 'a gym must keep at least one admin' using errcode = 'CWM02';
  end if;

  return null;
end;
$$;

revoke execute on function private.keep_an_admin_in_every_gym() from public;

create trigger members_keep_an_admin_in_every_gym
after update of role or delete on public.members
for each row
when (old.role = 'admin')
execute function private.keep_an_admin_in_every_gym();

grant select, delete on table public.screens to authenticated;
grant update (state) on table public.screens to authenticated;

create policy "Members read their gym's screens"
on public.screens for select to authenticated
using (gym_id in (select private.member_gym_ids()));

create policy "Paired devices read their own screen"
on public.screens for select to authenticated
using (device_user_id = (select auth.uid()));

create policy "Members control their gym's screens"
on public.screens for update to authenticated
using (gym_id in (select private.member_gym_ids()))
with check (gym_id in (select private.member_gym_ids()));

create policy "Admins unpair their gym's screens"
on public.screens for delete to authenticated
using (gym_id in (select private.admin_gym_ids()));

create function public.rename_screen(screen_id uuid, name text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.screens
  set name = trim(rename_screen.name)
  where id = rename_screen.screen_id
    and gym_id in (select private.admin_gym_ids());

  if not found then
    raise exception 'only admins of the screen''s gym can rename it' using errcode = 'insufficient_privilege';
  end if;
end;
$$;

revoke execute on function public.rename_screen(uuid, text) from public, anon;
grant execute on function public.rename_screen(uuid, text) to authenticated;

grant select on table public.pairing_codes to authenticated;

create policy "Devices read their own pairing codes"
on public.pairing_codes for select to authenticated
using (device_user_id = (select auth.uid()));

grant select, delete on table public.workouts to authenticated;
grant insert (gym_id, title, description, timer) on table public.workouts to authenticated;
grant update (title, description, timer) on table public.workouts to authenticated;

create policy "Members read their gym's workouts"
on public.workouts for select to authenticated
using (gym_id in (select private.member_gym_ids()));

create policy "Members add workouts to their gym"
on public.workouts for insert to authenticated
with check (gym_id in (select private.member_gym_ids()));

create policy "Members edit their gym's workouts"
on public.workouts for update to authenticated
using (gym_id in (select private.member_gym_ids()))
with check (gym_id in (select private.member_gym_ids()));

create policy "Members delete their gym's workouts"
on public.workouts for delete to authenticated
using (gym_id in (select private.member_gym_ids()));
