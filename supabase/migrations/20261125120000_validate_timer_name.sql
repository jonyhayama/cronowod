-- MAX_TIMER_NAME_LENGTH in shared/utils/timer-validation.ts
create function private.max_timer_name_length() returns integer
language sql
immutable
set search_path = ''
as $$
  select 20
$$;

-- The btrim set is every character JavaScript's trim strips: btrim alone strips only spaces, and a regex \s follows the database locale
create function private.is_timer_name(name jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(name) = 'string'
      and (name #>> '{}') <> ''
      and (name #>> '{}') = btrim(name #>> '{}', E'\t\n\u000b\f\r                  　﻿')
      and char_length(name #>> '{}') <= private.max_timer_name_length(),
    false
  )
$$;

revoke execute on function private.max_timer_name_length(), private.is_timer_name(jsonb) from public;

grant execute on function private.max_timer_name_length(), private.is_timer_name(jsonb) to authenticated, service_role;

-- Mirrors timerConfigErrorsOf in shared/utils/timer-validation.ts; change both together
create or replace function private.is_valid_timer(timer jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    case timer ->> 'type'
      when 'for_time' then not (timer ? 'capSeconds') or private.is_whole_number_between(timer -> 'capSeconds', 1, private.max_timer_seconds())
      when 'amrap' then private.is_whole_number_between(timer -> 'durationSeconds', 1, private.max_timer_seconds())
      when 'emom' then
        private.is_whole_number_between(timer -> 'rounds', 1, private.max_timer_rounds())
        and private.is_whole_number_between(timer -> 'intervalSeconds', 1, private.max_timer_seconds())
      when 'tabata' then
        private.is_whole_number_between(timer -> 'rounds', 1, private.max_timer_rounds())
        and private.is_whole_number_between(timer -> 'workSeconds', 1, private.max_timer_seconds())
        and private.is_whole_number_between(timer -> 'restSeconds', 1, private.max_timer_seconds())
      else false
    end
    and (not (timer ? 'name') or private.is_timer_name(timer -> 'name')),
    false
  )
$$;
