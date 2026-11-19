-- MAX_TIMER_ROUNDS and MAX_TIMER_SECONDS in shared/utils/timer-validation.ts
create function private.max_timer_rounds() returns integer
language sql
immutable
set search_path = ''
as $$
  select 99
$$;

create function private.max_timer_seconds() returns integer
language sql
immutable
set search_path = ''
as $$
  select 4 * 3600
$$;

create function private.is_whole_number_between(value jsonb, minimum integer, maximum integer) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    case when jsonb_typeof(value) = 'number'
      then value::numeric = trunc(value::numeric) and value::numeric between minimum and maximum
    end,
    false
  )
$$;

-- Mirrors timerConfigErrorsOf in shared/utils/timer-validation.ts; change both together
create function private.is_valid_timer(timer jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    case timer ->> 'type'
      when 'for_time' then not (timer ? 'capSeconds') or private.is_whole_number_between(timer -> 'capSeconds', 1, private.max_timer_seconds())
      when 'amrap' then private.is_whole_number_between(timer -> 'durationSeconds', 1, private.max_timer_seconds())
      when 'countdown' then private.is_whole_number_between(timer -> 'durationSeconds', 1, private.max_timer_seconds())
      when 'emom' then
        private.is_whole_number_between(timer -> 'rounds', 1, private.max_timer_rounds())
        and private.is_whole_number_between(timer -> 'intervalSeconds', 1, private.max_timer_seconds())
      when 'tabata' then
        private.is_whole_number_between(timer -> 'rounds', 1, private.max_timer_rounds())
        and private.is_whole_number_between(timer -> 'workSeconds', 1, private.max_timer_seconds())
        and private.is_whole_number_between(timer -> 'restSeconds', 1, private.max_timer_seconds())
      else false
    end,
    false
  )
$$;

revoke execute on function private.max_timer_rounds(), private.max_timer_seconds(), private.is_whole_number_between(jsonb, integer, integer), private.is_valid_timer(jsonb)
from public;

grant execute on function private.max_timer_rounds(), private.max_timer_seconds(), private.is_whole_number_between(jsonb, integer, integer), private.is_valid_timer(jsonb)
to authenticated;

alter table public.workouts
add constraint workouts_timer_is_valid check (private.is_valid_timer(timer));
