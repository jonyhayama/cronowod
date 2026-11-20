-- Mirrors isWorkoutFontSize in shared/utils/workout-font-size.ts; change both together
create function private.is_workout_font_size(size numeric) returns boolean
language sql
immutable
set search_path = ''
as $$
  select size between 2 and 12
$$;

revoke execute on function private.is_workout_font_size(numeric) from public;

grant execute on function private.is_workout_font_size(numeric) to authenticated, service_role;

alter table public.workouts
add column font_size numeric,
add constraint workouts_font_size_is_valid check (font_size is null or private.is_workout_font_size(font_size));

comment on column public.workouts.font_size is
'Size of the workout text on the TV, in percent of the TV height; null fits it to the panel automatically';

grant insert (font_size), update (font_size) on table public.workouts to authenticated;
