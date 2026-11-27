insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, is_anonymous, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change_token_current,
  email_change, phone_change, phone_change_token, reauthentication_token
)
values
  (
    '00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000101', 'authenticated', 'authenticated',
    'admin@cronowod.test', extensions.crypt('admin-local-password', extensions.gen_salt('bf')), now(),
    '{"provider": "email", "providers": ["email"]}', '{}', false, now(), now(),
    '', '', '', '', '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000102', 'authenticated', 'authenticated',
    'coach@cronowod.test', extensions.crypt('coach-local-password', extensions.gen_salt('bf')), now(),
    '{"provider": "email", "providers": ["email"]}', '{}', false, now(), now(),
    '', '', '', '', '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000201', 'authenticated', 'authenticated',
    null, null, null,
    '{}', '{}', true, now(), now(),
    '', '', '', '', '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-000000000202', 'authenticated', 'authenticated',
    null, null, null,
    '{}', '{}', true, now(), now(),
    '', '', '', '', '', '', '', ''
  );

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, json_build_object('sub', id::text, 'email', email, 'email_verified', true), 'email', now(), now(), now()
from auth.users
where id in ('00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000102');

insert into public.gyms (id, name)
values ('00000000-0000-4000-8000-000000000001', 'Box Local');

insert into public.members (gym_id, user_id, role, display_name)
values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000101', 'admin', 'Admin Local'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000102', 'coach', 'Coach Local');

insert into public.screens (id, gym_id, device_user_id, name)
values ('00000000-0000-4000-8000-000000000301', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000201', 'TV da frente');

insert into public.pairing_codes (code, device_user_id, expires_at)
values ('PAREAR23', '00000000-0000-4000-8000-000000000202', now() + interval '30 days');

insert into public.workouts (gym_id, title, description, timer, created_by)
values
  (
    '00000000-0000-4000-8000-000000000001', 'Fran',
    E'21-15-9 repetições de:\nThrusters (43/30 kg)\nPull-ups',
    '{"type": "for_time", "capSeconds": 600}', '00000000-0000-4000-8000-000000000102'
  ),
  (
    '00000000-0000-4000-8000-000000000001', 'Cindy',
    E'AMRAP 20 minutos:\n5 pull-ups\n10 flexões\n15 agachamentos',
    '{"type": "amrap", "durationSeconds": 1200}', '00000000-0000-4000-8000-000000000102'
  ),
  (
    '00000000-0000-4000-8000-000000000001', 'EMOM de wall ball e burpee',
    E'EMOM 10\n\nMinutos ímpares:\n12 wall balls (9/6 kg)\n\nMinutos pares:\n10 burpees over the bar',
    '{"type": "emom", "rounds": 10, "intervalSeconds": 60}', '00000000-0000-4000-8000-000000000101'
  ),
  (
    '00000000-0000-4000-8000-000000000001', 'Tabata de agachamento',
    E'8 rounds de 20 s de trabalho e 10 s de descanso:\nAir squats',
    '{"type": "tabata", "rounds": 8, "workSeconds": 20, "restSeconds": 10}', '00000000-0000-4000-8000-000000000101'
  ),
  (
    '00000000-0000-4000-8000-000000000001', 'Mobilidade',
    E'5 minutos de mobilidade de quadril e ombros',
    '{"type": "for_time", "capSeconds": 300}', '00000000-0000-4000-8000-000000000102'
  );

insert into public.workouts (gym_id, title, description, timer, scheduled_on, created_by)
values
  (
    '00000000-0000-4000-8000-000000000001', 'Força: back squat',
    E'5x5 back squat a 75% do 1RM\nDescanso de 2 minutos entre as séries',
    '{"type": "for_time", "capSeconds": 1200}', current_date, '00000000-0000-4000-8000-000000000102'
  ),
  (
    '00000000-0000-4000-8000-000000000001', 'Remo intervalado',
    E'8 rounds:\n250 m de remo\nDescanso de 1 minuto',
    '{"type": "for_time", "capSeconds": 1500}', current_date + 1, '00000000-0000-4000-8000-000000000102'
  );
