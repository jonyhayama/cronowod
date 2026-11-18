create schema private;

create function private.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function private.set_updated_at() from public;

create type public.member_role as enum ('admin', 'coach');

create table public.gyms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (trim(name) <> ''),
  created_at timestamptz not null default now()
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.member_role not null,
  display_name text not null check (trim(display_name) <> ''),
  created_at timestamptz not null default now(),
  unique (gym_id, user_id)
);

create index members_user_id_idx on public.members (user_id);

create table public.screens (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  device_user_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (trim(name) <> ''),
  -- TODO: validate the timer config and the fields each status needs here too, once the workout form settles the rules
  state jsonb not null default '{"workoutId": null, "timer": null, "status": "idle"}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint screens_state_status_check check (coalesce(state ->> 'status' in ('idle', 'running', 'paused'), false))
);

create index screens_gym_id_idx on public.screens (gym_id);

create trigger screens_set_updated_at
before update on public.screens
for each row execute function private.set_updated_at();

create table public.pairing_codes (
  code text primary key,
  device_user_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null,
  claimed_at timestamptz,
  created_at timestamptz not null default now()
);

create index pairing_codes_device_user_id_idx on public.pairing_codes (device_user_id);

create unique index pairing_codes_one_open_code_per_device_idx
on public.pairing_codes (device_user_id)
where claimed_at is null;

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  gym_id uuid not null references public.gyms (id) on delete cascade,
  title text not null check (trim(title) <> ''),
  description text not null default '',
  -- TODO: validate the timer config here too, once the workout form settles the rules
  timer jsonb not null,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workouts_gym_id_idx on public.workouts (gym_id);

create index workouts_created_by_idx on public.workouts (created_by);

create trigger workouts_set_updated_at
before update on public.workouts
for each row execute function private.set_updated_at();

alter table public.gyms enable row level security;
alter table public.members enable row level security;
alter table public.screens enable row level security;
alter table public.pairing_codes enable row level security;
alter table public.workouts enable row level security;

revoke all on table public.gyms, public.members, public.screens, public.pairing_codes, public.workouts
from public, anon, authenticated, service_role;
