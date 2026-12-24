-- Recordatorio diario de práctica (avisos push).
-- No hay cuenta ni nombre: solo la dirección de aviso que da el navegador, la hora, la zona horaria y el último día practicado.
-- Nadie puede leer ni escribir estas tablas desde la web: todo pasa por la función «recordatorio».
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create table public.avisos (
  destino text primary key check (length(destino) between 20 and 1000),
  hora smallint not null check (hora between 0 and 23),
  zona text not null check (length(zona) <= 64),
  hecho date,                               -- último día en que cumplió su objetivo: ese día no se avisa
  enviado date,                             -- último día en que se le avisó
  visto timestamptz not null default now()  -- última vez que abrió la app; a los 60 días se borra
);
-- Claves propias, creadas aquí mismo: nunca salen de la base de datos
create table public.avisos_claves (
  id boolean primary key default true check (id),
  cron text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  vapid jsonb
);
insert into public.avisos_claves default values;
alter table public.avisos enable row level security;
alter table public.avisos_claves enable row level security;
revoke all on public.avisos, public.avisos_claves from public, anon, authenticated;
grant select, insert, update, delete on public.avisos, public.avisos_claves to service_role;

create function public.avisos_poner(p_destino text, p_hora int, p_zona text, p_hecho date) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  perform now() at time zone p_zona; -- falla si la zona no existe
  if (select count(*) from public.avisos) >= 50000 and not exists (select 1 from public.avisos where destino = p_destino) then
    raise exception 'lleno';
  end if;
  insert into public.avisos (destino, hora, zona, hecho) values (p_destino, p_hora, p_zona, p_hecho)
  on conflict (destino) do update set hora = excluded.hora, zona = excluded.zona,
    hecho = greatest(public.avisos.hecho, excluded.hecho), visto = now();
end $$;

-- A quién le toca ahora. Los marca como avisados al devolverlos, para no avisar dos veces
create function public.avisos_toca() returns setof text
language sql security invoker set search_path = '' as $$
  update public.avisos a set enviado = (now() at time zone a.zona)::date
  where a.destino in (
    select b.destino from public.avisos b
    where extract(hour from now() at time zone b.zona) = b.hora
      and b.enviado is distinct from (now() at time zone b.zona)::date
      and b.hecho is distinct from (now() at time zone b.zona)::date
    limit 500 for update skip locked)
  returning a.destino;
$$;

-- Cada 10 minutos: llama a la función solo si hay alguien a quien avisar
create function public.avisos_lanza() returns void
language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.avisos where visto < now() - interval '60 days';
  if exists (select 1 from public.avisos b
    where extract(hour from now() at time zone b.zona) = b.hora
      and b.enviado is distinct from (now() at time zone b.zona)::date
      and b.hecho is distinct from (now() at time zone b.zona)::date) then
    perform net.http_post(
      url := 'https://ftzufdwvmzffqiccytkz.supabase.co/functions/v1/recordatorio',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron', (select cron from public.avisos_claves)),
      body := '{"a":"enviar"}'::jsonb, timeout_milliseconds := 60000);
  end if;
end $$;

revoke all on function public.avisos_poner(text, int, text, date), public.avisos_toca(), public.avisos_lanza() from public, anon, authenticated;
grant execute on function public.avisos_poner(text, int, text, date), public.avisos_toca() to service_role;

select cron.schedule('avisos', '*/10 * * * *', 'select public.avisos_lanza()');
