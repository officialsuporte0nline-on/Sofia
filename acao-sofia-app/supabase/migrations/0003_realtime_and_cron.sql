-- ============================================================
-- 0003_realtime_and_cron.sql
-- Habilita Realtime na tabela pública e agenda a limpeza
-- automática de reservas vencidas a cada minuto (pg_cron).
-- ============================================================

-- Realtime: garante que raffle_numbers está na publicação
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'raffle_numbers'
  ) then
    alter publication supabase_realtime add table public.raffle_numbers;
  end if;
exception
  when undefined_object then
    -- publicação supabase_realtime não existe neste projeto; crie-a no painel
    -- Database > Replication, ou rode:
    -- create publication supabase_realtime for table public.raffle_numbers;
    null;
end $$;

-- pg_cron: roda release_expired_reservations() a cada minuto.
-- Requer a extensão pg_cron habilitada no projeto Supabase
-- (Database > Extensions > pg_cron). Se não estiver disponível,
-- use uma Supabase Edge Function agendada equivalente (ver supabase/functions/cleanup).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule('release-expired-raffle-reservations')
      where exists (
        select 1 from cron.job where jobname = 'release-expired-raffle-reservations'
      );

    perform cron.schedule(
      'release-expired-raffle-reservations',
      '* * * * *',
      $$select public.release_expired_reservations();$$
    );
  end if;
end $$;
