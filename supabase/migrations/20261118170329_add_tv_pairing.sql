create function private.random_pairing_code() returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  code_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code_length constant integer := 8;
  random_bytes bytea := extensions.gen_random_bytes(code_length);
  code text := '';
begin
  for byte_index in 0 .. code_length - 1 loop
    code := code || substr(code_alphabet, get_byte(random_bytes, byte_index) % length(code_alphabet) + 1, 1);
  end loop;

  return code;
end;
$$;

revoke execute on function private.random_pairing_code() from public;

create function public.create_pairing_code() returns public.pairing_codes
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  pairing_code_ttl constant interval := interval '10 minutes';
  created public.pairing_codes;
begin
  if ((select auth.jwt()) ->> 'is_anonymous')::boolean is not true then
    raise exception 'only anonymous device users can create pairing codes' using errcode = 'insufficient_privilege';
  end if;

  delete from public.pairing_codes
  where device_user_id = (select auth.uid())
    and claimed_at is null;

  insert into public.pairing_codes (code, device_user_id, expires_at)
  values (private.random_pairing_code(), (select auth.uid()), now() + pairing_code_ttl)
  returning * into created;

  return created;
end;
$$;

revoke execute on function public.create_pairing_code() from public, anon;
grant execute on function public.create_pairing_code() to authenticated;

create function public.claim_pairing_code(gym_id uuid, code text, screen_name text) returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  pairing_code public.pairing_codes;
  screen_id uuid;
begin
  if (claim_pairing_code.gym_id in (select private.member_gym_ids())) is not true then
    raise exception 'only members of the gym can claim its pairing codes' using errcode = 'insufficient_privilege';
  end if;

  select * into pairing_code
  from public.pairing_codes
  where pairing_codes.code = upper(trim(claim_pairing_code.code))
  for update;

  if not found then
    raise exception 'pairing code not found' using errcode = 'CWP01';
  end if;

  if pairing_code.claimed_at is not null then
    raise exception 'pairing code already claimed' using errcode = 'CWP02';
  end if;

  if pairing_code.expires_at <= now() then
    raise exception 'pairing code expired' using errcode = 'CWP03';
  end if;

  if exists (select 1 from public.screens where device_user_id = pairing_code.device_user_id) then
    raise exception 'device already paired' using errcode = 'CWP04';
  end if;

  insert into public.screens (gym_id, device_user_id, name)
  values (claim_pairing_code.gym_id, pairing_code.device_user_id, trim(claim_pairing_code.screen_name))
  returning id into screen_id;

  update public.pairing_codes
  set claimed_at = now()
  where pairing_codes.code = pairing_code.code;

  return screen_id;
end;
$$;

revoke execute on function public.claim_pairing_code(uuid, text, text) from public, anon;
grant execute on function public.claim_pairing_code(uuid, text, text) to authenticated;
