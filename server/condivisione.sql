-- Il taxi di Papà: un archivio unico per due persone, con pari poteri
begin;
create table public.archivi(id uuid primary key default gen_random_uuid(), nome text not null, creato_il timestamptz not null default now());
alter table public.archivi enable row level security;
revoke all on public.archivi from anon, authenticated;
grant all on public.archivi to service_role;
insert into public.archivi(nome) values('Il taxi di Papà');

-- ogni accesso appartiene a un archivio; chi si attiva entra in questo
alter table public.profili add column archivio uuid references public.archivi(id);
update public.profili set archivio=(select id from public.archivi);
do $$ begin execute format('alter table public.profili alter column archivio set default %L, alter column archivio set not null', (select id from public.archivi)); end $$;

create or replace function public.mio_archivio() returns uuid language sql stable security definer set search_path='' as
$$ select archivio from public.profili where user_id=auth.uid() $$;
revoke all on function public.mio_archivio() from public, anon;
grant execute on function public.mio_archivio() to authenticated, service_role;

-- i dati passano dalla singola persona all'archivio
do $do$
declare t text; c text; a uuid := (select id from public.archivi);
begin
 foreach t in array array['corse','rifornimenti','km_giorni','note','luoghi','interventi','scadenze','radiotaxi','code','impostazioni'] loop
  select conname into strict c from pg_constraint where conrelid=('public.'||t)::regclass and contype='f';
  execute format('alter table public.%I drop constraint %I', t, c);
  execute format('drop policy solo_miei on public.%I', t);
  execute format('alter table public.%I rename column user_id to archivio', t);
  execute format('update public.%I set archivio=%L', t, a);
  execute format('alter table public.%I alter column archivio set default public.mio_archivio()', t);
  execute format('alter table public.%I add constraint %I foreign key (archivio) references public.archivi(id)', t, t||'_archivio_fkey');
  execute format('create policy archivio_comune on public.%I for all to authenticated using (archivio=(select public.mio_archivio())) with check (archivio=(select public.mio_archivio()))', t);
 end loop;
end $do$;

-- ognuno vede chi è l'altro
drop policy mio on public.profili;
create policy stesso_archivio on public.profili for select to authenticated using (archivio=(select public.mio_archivio()));

-- le foto degli scontrini stanno nella cartella dell'archivio
drop policy scontrini_miei on storage.objects;
create policy scontrini_comuni on storage.objects for all to authenticated
  using (bucket_id='scontrini' and (storage.foldername(name))[1]=(select public.mio_archivio())::text)
  with check (bucket_id='scontrini' and (storage.foldername(name))[1]=(select public.mio_archivio())::text);

-- impronta dei dati: se cambia, l'altro ha segnato qualcosa
create or replace function public.segno() returns text language sql stable set search_path='' as $$
 select concat_ws('|',
  (select max(updated_at) from public.corse),(select max(updated_at) from public.rifornimenti),(select max(updated_at) from public.km_giorni),
  (select max(updated_at) from public.note),(select max(updated_at) from public.luoghi),(select max(updated_at) from public.interventi),
  (select max(updated_at) from public.scadenze),(select max(updated_at) from public.radiotaxi),(select max(updated_at) from public.impostazioni),
  (select count(*)||'/'||coalesce(max(greatest(creato_il,cuore_il))::text,'') from public.messaggi)) $$;

-- chi dimentica la password si fa creare un codice dall'altro
create or replace function public.codice_nuova_password() returns text language plpgsql security definer set search_path='' as $$
declare c text; u uuid; n text; r text;
begin
  select user_id,nome,ruolo into u,n,r from public.profili where archivio=public.mio_archivio() and user_id<>auth.uid() order by creato_il limit 1;
  if u is null then raise exception 'Il secondo accesso non è ancora stato attivato'; end if;
  c := upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
  insert into public.codici(hash,ruolo,nome,reset_user,scade_il)
    values(encode(sha256(convert_to(c,'UTF8')),'hex'),r,n,u,now()+interval '24 hours');
  return c;
end $$;
revoke all on function public.segno(), public.codice_nuova_password() from public, anon;
grant execute on function public.segno(), public.codice_nuova_password() to authenticated;
notify pgrst, 'reload schema';
commit;
