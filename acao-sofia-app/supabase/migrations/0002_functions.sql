-- ============================================================
-- 0002_functions.sql
-- Funções RPC — toda a lógica de negócio sensível vive aqui,
-- rodando com SECURITY DEFINER e search_path fixo.
-- ============================================================

-- ------------------------------------------------------------
-- Utilitário: gera código curto tipo SF-7K4P2A
-- ------------------------------------------------------------
create or replace function public.generate_reservation_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; -- sem 0/O/1/I para evitar confusão
  code text;
  i int;
begin
  loop
    code := 'SF-';
    for i in 1..6 loop
      code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    end loop;
    exit when not exists (
      select 1 from public.raffle_numbers where reservation_code = code
    );
  end loop;
  return code;
end;
$$;

revoke all on function public.generate_reservation_code() from public;

-- ------------------------------------------------------------
-- release_expired_reservations
-- Libera reservas vencidas. Nunca toca em números pagos.
-- Pode ser chamada pelo público (idempotente, sem dados sensíveis)
-- e também deve rodar via cron a cada minuto.
-- ------------------------------------------------------------
create or replace function public.release_expired_reservations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  released_count integer;
begin
  with expired as (
    update public.raffle_numbers
    set status = 'available',
        reserved_at = null,
        reserved_until = null,
        reservation_code = null
    where status = 'reserved'
      and reserved_until < now()
    returning number
  )
  select count(*) into released_count from expired;

  delete from public.raffle_reservations
  where expires_at < now();

  return released_count;
end;
$$;

revoke all on function public.release_expired_reservations() from public;
grant execute on function public.release_expired_reservations() to anon, authenticated;

-- ------------------------------------------------------------
-- reserve_raffle_number
-- Reserva atômica. Duas pessoas clicando ao mesmo tempo nunca
-- conseguem reservar o mesmo número (lock de linha via UPDATE ... WHERE).
-- ------------------------------------------------------------
create or replace function public.reserve_raffle_number(
  p_number integer,
  p_reservation_token uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.raffle_numbers%rowtype;
  v_code text;
  v_until timestamptz;
  v_token_hash text;
begin
  if p_number is null or p_number < 1 or p_number > 100 then
    return jsonb_build_object('success', false, 'code', 'invalid_number');
  end if;

  if p_reservation_token is null then
    return jsonb_build_object('success', false, 'code', 'invalid_token');
  end if;

  -- limpa reservas vencidas primeiro, para reconhecer expiração mesmo se o cron atrasou
  update public.raffle_numbers
  set status = 'available', reserved_at = null, reserved_until = null, reservation_code = null
  where number = p_number and status = 'reserved' and reserved_until < now();

  v_until := now() + interval '15 minutes';
  v_code := public.generate_reservation_code();
  v_token_hash := encode(digest(p_reservation_token::text, 'sha256'), 'hex');

  -- UPDATE condicional = trava a reserva atomicamente; se outra transação
  -- já reservou/pagou, a condição falha e 0 linhas são afetadas.
  update public.raffle_numbers
  set status = 'reserved',
      reserved_at = now(),
      reserved_until = v_until,
      reservation_code = v_code
  where number = p_number
    and status = 'available'
  returning * into v_row;

  if not found then
    select * into v_row from public.raffle_numbers where number = p_number;

    if v_row.status = 'paid' then
      return jsonb_build_object('success', false, 'code', 'already_paid', 'number', p_number);
    else
      return jsonb_build_object('success', false, 'code', 'already_reserved', 'number', p_number);
    end if;
  end if;

  insert into public.raffle_reservations (number, token_hash, reservation_code, created_at, expires_at)
  values (p_number, v_token_hash, v_code, now(), v_until)
  on conflict (number) do update
    set token_hash = excluded.token_hash,
        reservation_code = excluded.reservation_code,
        created_at = excluded.created_at,
        expires_at = excluded.expires_at;

  return jsonb_build_object(
    'success', true,
    'code', 'reserved',
    'number', p_number,
    'reservation_code', v_code,
    'reserved_until', v_until,
    'server_now', now()
  );
exception
  when others then
    return jsonb_build_object('success', false, 'code', 'server_error');
end;
$$;

revoke all on function public.reserve_raffle_number(integer, uuid) from public;
grant execute on function public.reserve_raffle_number(integer, uuid) to anon, authenticated;

-- ------------------------------------------------------------
-- release_my_reservation
-- Só quem tem o token correto pode liberar. Nunca libera número pago.
-- ------------------------------------------------------------
create or replace function public.release_my_reservation(
  p_number integer,
  p_reservation_token uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
  v_stored_hash text;
  v_status text;
begin
  if p_number is null or p_number < 1 or p_number > 100 or p_reservation_token is null then
    return jsonb_build_object('success', false, 'code', 'invalid_token');
  end if;

  select status into v_status from public.raffle_numbers where number = p_number;

  if v_status is null then
    return jsonb_build_object('success', false, 'code', 'invalid_number');
  end if;

  if v_status = 'paid' then
    return jsonb_build_object('success', false, 'code', 'already_paid', 'number', p_number);
  end if;

  if v_status = 'available' then
    return jsonb_build_object('success', true, 'code', 'reserved', 'number', p_number);
  end if;

  v_hash := encode(digest(p_reservation_token::text, 'sha256'), 'hex');

  select token_hash into v_stored_hash
  from public.raffle_reservations
  where number = p_number;

  if v_stored_hash is null or v_stored_hash <> v_hash then
    return jsonb_build_object('success', false, 'code', 'invalid_token');
  end if;

  update public.raffle_numbers
  set status = 'available', reserved_at = null, reserved_until = null, reservation_code = null
  where number = p_number;

  delete from public.raffle_reservations where number = p_number;

  return jsonb_build_object('success', true, 'code', 'released', 'number', p_number);
exception
  when others then
    return jsonb_build_object('success', false, 'code', 'server_error');
end;
$$;

revoke all on function public.release_my_reservation(integer, uuid) from public;
grant execute on function public.release_my_reservation(integer, uuid) to anon, authenticated;

-- ------------------------------------------------------------
-- confirm_raffle_payment (ADMIN)
-- Só usuários autenticados presentes em raffle_admins podem chamar.
-- ------------------------------------------------------------
create or replace function public.confirm_raffle_payment(
  p_number integer,
  p_reservation_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.raffle_numbers%rowtype;
begin
  if auth.uid() is null or not exists (
    select 1 from public.raffle_admins where user_id = auth.uid()
  ) then
    return jsonb_build_object('success', false, 'code', 'not_authorized');
  end if;

  if p_number is null or p_number < 1 or p_number > 100 or p_reservation_code is null then
    return jsonb_build_object('success', false, 'code', 'invalid_number');
  end if;

  select * into v_row from public.raffle_numbers where number = p_number;

  if v_row is null then
    return jsonb_build_object('success', false, 'code', 'invalid_number');
  end if;

  if v_row.status = 'paid' then
    return jsonb_build_object('success', false, 'code', 'already_paid', 'number', p_number);
  end if;

  if v_row.status <> 'reserved' or v_row.reservation_code is distinct from p_reservation_code then
    return jsonb_build_object('success', false, 'code', 'invalid_code');
  end if;

  update public.raffle_numbers
  set status = 'paid',
      paid_at = now(),
      reserved_at = null,
      reserved_until = null,
      reservation_code = null
  where number = p_number;

  delete from public.raffle_reservations where number = p_number;

  return jsonb_build_object('success', true, 'code', 'paid', 'number', p_number);
exception
  when others then
    return jsonb_build_object('success', false, 'code', 'server_error');
end;
$$;

revoke all on function public.confirm_raffle_payment(integer, text) from public;
grant execute on function public.confirm_raffle_payment(integer, text) to authenticated;

-- ------------------------------------------------------------
-- admin_release_number (ADMIN) — liberar qualquer reserva manualmente
-- ------------------------------------------------------------
create or replace function public.admin_release_number(
  p_number integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.raffle_admins where user_id = auth.uid()
  ) then
    return jsonb_build_object('success', false, 'code', 'not_authorized');
  end if;

  if p_number is null or p_number < 1 or p_number > 100 then
    return jsonb_build_object('success', false, 'code', 'invalid_number');
  end if;

  update public.raffle_numbers
  set status = 'available', reserved_at = null, reserved_until = null, reservation_code = null
  where number = p_number and status <> 'paid';

  delete from public.raffle_reservations where number = p_number;

  return jsonb_build_object('success', true, 'code', 'released', 'number', p_number);
end;
$$;

revoke all on function public.admin_release_number(integer) from public;
grant execute on function public.admin_release_number(integer) to authenticated;

-- ------------------------------------------------------------
-- admin_list_reservations (ADMIN) — visão detalhada para o painel
-- ------------------------------------------------------------
create or replace function public.admin_list_reservations()
returns table (
  number integer,
  status text,
  reservation_code text,
  reserved_at timestamptz,
  reserved_until timestamptz,
  paid_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.raffle_admins where user_id = auth.uid()
  ) then
    raise exception 'not_authorized';
  end if;

  return query
  select rn.number, rn.status, rn.reservation_code, rn.reserved_at, rn.reserved_until, rn.paid_at
  from public.raffle_numbers rn
  where rn.status in ('reserved', 'paid')
  order by rn.number;
end;
$$;

revoke all on function public.admin_list_reservations() from public;
grant execute on function public.admin_list_reservations() to authenticated;
