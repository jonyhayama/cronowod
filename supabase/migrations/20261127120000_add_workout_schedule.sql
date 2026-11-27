alter table public.workouts
add column scheduled_on date;

comment on column public.workouts.scheduled_on is
'Calendar day a coach planned the workout for; null when it is not planned for any day';

create index workouts_gym_id_scheduled_on_idx on public.workouts (gym_id, scheduled_on);

grant insert (scheduled_on), update (scheduled_on) on table public.workouts to authenticated;
