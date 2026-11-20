-- A snapshot without fontSize was written before workouts had a text size, and means the same as null: fit the text
create or replace function private.is_screen_workout(workout jsonb) returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    jsonb_typeof(workout) = 'object'
      and jsonb_typeof(workout -> 'title') = 'string'
      and jsonb_typeof(workout -> 'description') = 'string'
      and case jsonb_typeof(workout -> 'fontSize')
        when 'number' then private.is_workout_font_size((workout ->> 'fontSize')::numeric)
        when 'null' then true
        else not workout ? 'fontSize'
      end,
    false
  )
$$;
