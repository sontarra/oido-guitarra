-- Cuentas opcionales de Auricorda: una fila por persona con su progreso.
-- Cada persona solo puede leer y escribir su propia fila.
create table public.progreso (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progreso_objeto check (jsonb_typeof(data) = 'object'),
  constraint progreso_tamano check (octet_length(data::text) <= 65536)
);

alter table public.progreso enable row level security;
revoke all on public.progreso from anon, authenticated;
grant select, insert, update on public.progreso to authenticated;

create policy "leer lo propio" on public.progreso
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear lo propio" on public.progreso
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar lo propio" on public.progreso
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Borrar la cuenta desde la app: borra a la persona y, en cascada, su progreso.
create function public.borrar_cuenta() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesión'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.borrar_cuenta() from public, anon;
grant execute on function public.borrar_cuenta() to authenticated;
