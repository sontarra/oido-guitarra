-- Copia de las grabaciones de «Grábate y compara» en la cuenta de cada persona.
-- El sonido va a un cubo privado de Storage (carpeta = id de la persona) y sus datos (nombre, duración, forma de onda) a esta tabla.
-- Cada persona solo puede ver, subir y borrar lo suyo.
-- Límites, para no pasar de 1 GB del plan gratuito: 20 grabaciones por cuenta, 6 MB cada una y 800 MB entre todas.
create schema if not exists privado; -- no se ve desde la web
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

create table public.grabaciones (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id bigint not null check (id between 1500000000000 and 9999999999999), -- cuándo se grabó (milisegundos)
  datos jsonb not null default '{}'::jsonb,
  lista boolean not null default false,     -- el sonido ya está subido
  borrada boolean not null default false,   -- se queda la marca, sin datos, para que se borre también en los otros dispositivos
  primary key (user_id, id),
  constraint grabaciones_datos check (jsonb_typeof(datos) = 'object' and octet_length(datos::text) <= 2048),
  constraint grabaciones_borrada check (not borrada or datos = '{}'::jsonb)
);
alter table public.grabaciones enable row level security;
revoke all on public.grabaciones from public, anon, authenticated;
grant select on public.grabaciones to authenticated;
grant insert (user_id, id, datos) on public.grabaciones to authenticated;
grant update (datos, lista, borrada) on public.grabaciones to authenticated;
create policy "leer lo propio" on public.grabaciones
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear lo propio" on public.grabaciones
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar lo propio" on public.grabaciones
  for update to authenticated using ((select auth.uid()) = user_id and not borrada) with check ((select auth.uid()) = user_id);

-- ¿Queda sitio? '' = sí; 'tope' = la cuenta está llena; 'lleno' = lo está el espacio de todos
create function privado.grabaciones_sitio(p_uid uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case
    when (select count(*) from storage.objects where bucket_id = 'grabaciones' and name like p_uid::text || '/%') >= 20 then 'tope'
    when (select coalesce(sum((metadata->>'size')::bigint), 0) from storage.objects where bucket_id = 'grabaciones') > 800000000 then 'lleno'
    else '' end;
$$;
create function privado.grabaciones_antes() returns trigger
language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 7));
  if exists (select 1 from public.grabaciones where user_id = new.user_id and id = new.id) then return new; end if; -- reintento
  if (select count(*) from public.grabaciones where user_id = new.user_id and not borrada) >= 20
     or (select count(*) from public.grabaciones where user_id = new.user_id) >= 2000 then raise exception 'tope'; end if;
  s := privado.grabaciones_sitio(new.user_id);
  if s <> '' then raise exception '%', s; end if;
  return new;
end $$;
create trigger grabaciones_antes before insert on public.grabaciones
  for each row execute function privado.grabaciones_antes();

-- Solo se puede subir el sonido de una grabación propia ya apuntada en la tabla
create function privado.grabacion_cabe(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.grabaciones g
      where g.user_id = auth.uid() and not g.borrada and p_name = g.user_id::text || '/' || g.id::text)
    and privado.grabaciones_sitio(auth.uid()) = '';
$$;
revoke all on function privado.grabaciones_sitio(uuid), privado.grabaciones_antes(), privado.grabacion_cabe(text) from public;
grant execute on function privado.grabacion_cabe(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('grabaciones', 'grabaciones', false, 6000000, array['audio/webm', 'audio/mp4', 'audio/ogg']);
create policy "grabaciones: leer lo propio" on storage.objects
  for select to authenticated using (bucket_id = 'grabaciones' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "grabaciones: subir lo propio" on storage.objects
  for insert to authenticated with check (bucket_id = 'grabaciones' and privado.grabacion_cabe(name));
create policy "grabaciones: borrar lo propio" on storage.objects
  for delete to authenticated using (bucket_id = 'grabaciones' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Borrar la cuenta: antes la app borra los sonidos por la API de Storage (desde SQL no se borran los archivos).
-- Si queda alguno, se niega, para no dejar grabaciones sin dueño.
create or replace function public.borrar_cuenta() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  if exists (select 1 from storage.objects where bucket_id = 'grabaciones' and name like auth.uid()::text || '/%') then
    raise exception 'quedan grabaciones'; end if;
  delete from auth.users where id = auth.uid();
end $$;
