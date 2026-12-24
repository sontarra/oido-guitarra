-- Cómo queda cada persona en los retos de la semana, sin saber quién es nadie.
-- Solo hay sumas: cuántas personas llevan cada total de puntos y cuántas acertaron cada reto en cada intento.
-- No se guarda ninguna fila por persona, ni identificador, ni dirección IP, ni hora.
-- Nadie puede leer ni escribir las tablas desde la web: todo pasa por estas dos funciones.
create table public.retos_semana (
  semana int not null,        -- 0 = 24 a 27 dic 2026; después, de lunes a domingo (rtSem en index.html)
  puntos smallint not null check (puntos between 1 and 115),
  n int not null default 0 check (n >= 0),
  primary key (semana, puntos)
);
create table public.retos_cuenta (
  reto int not null,          -- 1 = 24 dic 2026
  res smallint not null check (res between 1 and 5), -- intento en que se acertó; 5 = sin acertar
  n int not null default 0 check (n >= 0),
  primary key (reto, res)
);
alter table public.retos_semana enable row level security;
alter table public.retos_cuenta enable row level security;
revoke all on public.retos_semana, public.retos_cuenta from public, anon, authenticated;

-- Suma un resultado. p_antes: puntos que esa persona ya llevaba en la semana; pasa de ese grupo al nuevo.
create function public.reto_sumar(p_reto int, p_res int, p_antes int) returns void
language plpgsql security definer set search_path = '' as $$
declare
  hoy int := (now() at time zone 'utc')::date - date '2026-12-23';
  s int := floor((p_reto + 2) / 7.0);
  vale int := (array[2, 3, 3, 2, 4, 4, 5])[(p_reto + 2) % 7 + 1]; -- quinta parte de lo que vale el reto, de lunes a domingo (smVal en index.html)
  total int;
begin
  -- en algún lugar del mundo ya es mañana; los resultados sin conexión pueden llegar hasta una semana después
  if p_reto is null or p_res is null or p_antes is null or p_reto < 1 or p_reto not between hoy - 7 and hoy + 1
     or p_res not between 1 and 5 or p_antes not between 0 and 105 then
    raise exception 'dato no válido' using errcode = '22023';
  end if;
  total := p_antes + vale * (6 - p_res);
  if p_antes > 0 then
    update public.retos_semana set n = n - 1 where semana = s and puntos = p_antes and n > 0;
  end if;
  insert into public.retos_semana as t (semana, puntos, n) values (s, total, 1)
    on conflict (semana, puntos) do update set n = t.n + 1;
  insert into public.retos_cuenta as t (reto, res, n) values (p_reto, p_res, 1)
    on conflict (reto, res) do update set n = t.n + 1;
end $$;

-- Las sumas de una semana: s = [[puntos, personas], ...], r = {reto: [a la 1.ª, 2.ª, 3.ª, 4.ª, sin acertar]}
create function public.reto_semana(p_semana int) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    's', coalesce((select json_agg(json_build_array(puntos, n) order by puntos) from public.retos_semana where semana = p_semana and n > 0), '[]'::json),
    'r', coalesce((select json_object_agg(reto, c) from (
      select d as reto, array(select coalesce((select n from public.retos_cuenta where reto = d and res = i), 0) from generate_series(1, 5) i order by i) as c
      from generate_series(p_semana * 7 - 2, p_semana * 7 + 4) d
      where exists (select 1 from public.retos_cuenta where reto = d)) x), '{}'::json));
$$;
revoke all on function public.reto_sumar(int, int, int), public.reto_semana(int) from public, authenticated;
grant execute on function public.reto_sumar(int, int, int), public.reto_semana(int) to anon;
