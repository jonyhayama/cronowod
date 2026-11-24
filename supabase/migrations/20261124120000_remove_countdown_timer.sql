update public.workouts
set timer = jsonb_build_object('type', 'for_time', 'capSeconds', timer -> 'durationSeconds')
where timer ->> 'type' = 'countdown';

update public.screens
set state = jsonb_set(state, '{timer}', jsonb_build_object('type', 'for_time', 'capSeconds', state -> 'timer' -> 'durationSeconds'))
where state -> 'timer' ->> 'type' = 'countdown';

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
    end,
    false
  )
$$;
