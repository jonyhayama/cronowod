create function private.is_whole_number_at_least(value jsonb, minimum integer) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    case when jsonb_typeof(value) = 'number'
      then value::numeric = trunc(value::numeric) and value::numeric >= minimum
    end,
    false
  )
$$;

-- The shape Date.prototype.toISOString writes, so the app and the database read the same instants
create function private.is_iso_timestamp(value jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(value) = 'string'
      and (value #>> '{}') ~ '^[1-9]\d{3}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d{1,3})?Z$'
      and pg_input_is_valid(value #>> '{}', 'timestamptz'),
    false
  )
$$;

create function private.is_uuid(value jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(value) = 'string'
      and (value #>> '{}') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
    false
  )
$$;

create function private.is_screen_workout(workout jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(workout) = 'object'
      and jsonb_typeof(workout -> 'title') = 'string'
      and jsonb_typeof(workout -> 'description') = 'string',
    false
  )
$$;

-- Mirrors invalidScreenStateFieldsOf in shared/utils/screen-state-validation.ts; change both together
create function private.is_valid_screen_state(state jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(state) = 'object'
      and case state ->> 'status'
        when 'idle' then true
        when 'paused' then private.is_whole_number_at_least(state -> 'pausedElapsedMs', 0)
        when 'running' then
          private.is_iso_timestamp(state -> 'startsAt')
          and private.is_whole_number_at_least(state -> 'pausedElapsedMs', 0)
        else false
      end
      and case jsonb_typeof(state -> 'timer')
        when 'null' then state ->> 'status' = 'idle'
        else private.is_valid_timer(state -> 'timer')
      end
      and (jsonb_typeof(state -> 'workoutId') = 'null' or private.is_uuid(state -> 'workoutId'))
      and (jsonb_typeof(state -> 'workout') = 'null' or private.is_screen_workout(state -> 'workout')),
    false
  )
$$;

revoke execute on function
  private.is_whole_number_at_least(jsonb, integer),
  private.is_iso_timestamp(jsonb),
  private.is_uuid(jsonb),
  private.is_screen_workout(jsonb),
  private.is_valid_screen_state(jsonb)
from public;

grant execute on function
  private.is_whole_number_at_least(jsonb, integer),
  private.is_iso_timestamp(jsonb),
  private.is_uuid(jsonb),
  private.is_screen_workout(jsonb),
  private.is_valid_screen_state(jsonb)
to authenticated, service_role;

-- A check runs with the privileges of whoever writes the row, and the service role holds write grants on both tables
grant usage on schema private to service_role;

grant execute on function
  private.max_timer_rounds(),
  private.max_timer_seconds(),
  private.is_whole_number_between(jsonb, integer, integer),
  private.is_valid_timer(jsonb)
to service_role;

update public.screens
set state = state || '{"workout": null}'
where not state ? 'workout';

alter table public.screens
alter column state set default '{"workoutId": null, "workout": null, "timer": null, "status": "idle"}',
drop constraint screens_state_status_check,
add constraint screens_state_is_valid check (private.is_valid_screen_state(state));
