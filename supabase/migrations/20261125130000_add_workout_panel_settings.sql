-- Mirrors isWorkoutLineHeight in shared/utils/workout-line-height.ts; change both together
create function private.is_workout_line_height(height numeric) returns boolean
language sql
immutable
set search_path = ''
as $$
  select height between 1.1 and 1.8
$$;

-- Mirrors isWorkoutPanelWidth in shared/utils/workout-panel-width.ts; change both together
create function private.is_workout_panel_width(width numeric) returns boolean
language sql
immutable
set search_path = ''
as $$
  select width = trunc(width) and width between 30 and 55
$$;

revoke execute on function private.is_workout_line_height(numeric), private.is_workout_panel_width(numeric) from public;

grant execute on function private.is_workout_line_height(numeric), private.is_workout_panel_width(numeric) to authenticated, service_role;

alter table public.workouts
add column show_title boolean not null default true,
add column line_height numeric,
add column panel_width integer,
add constraint workouts_line_height_is_valid check (line_height is null or private.is_workout_line_height(line_height)),
add constraint workouts_panel_width_is_valid check (panel_width is null or private.is_workout_panel_width(panel_width));

comment on column public.workouts.show_title is
'Whether the TV shows the workout title above its description';

comment on column public.workouts.line_height is
'Line height of the workout text on the TV, as a multiple of its size; null uses the app''s default';

comment on column public.workouts.panel_width is
'Width of the workout panel on the TV, in percent of the TV width; null uses the app''s default';

grant insert (show_title, line_height, panel_width), update (show_title, line_height, panel_width) on table public.workouts to authenticated;
