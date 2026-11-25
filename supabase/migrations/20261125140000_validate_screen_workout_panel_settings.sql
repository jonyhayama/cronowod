-- A snapshot without showTitle, lineHeight or panelWidth was written before workouts had them: it shows the title, and a missing lineHeight or panelWidth means the same as null, the default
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
      end
      and case jsonb_typeof(workout -> 'showTitle')
        when 'boolean' then true
        else not workout ? 'showTitle'
      end
      and case jsonb_typeof(workout -> 'lineHeight')
        when 'number' then private.is_workout_line_height((workout ->> 'lineHeight')::numeric)
        when 'null' then true
        else not workout ? 'lineHeight'
      end
      and case jsonb_typeof(workout -> 'panelWidth')
        when 'number' then private.is_workout_panel_width((workout ->> 'panelWidth')::numeric)
        when 'null' then true
        else not workout ? 'panelWidth'
      end,
    false
  )
$$;
