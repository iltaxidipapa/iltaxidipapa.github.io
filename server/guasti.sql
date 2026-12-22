-- Errori dell'app: arrivano da soli dai dispositivi, li vedono solo le due persone dell'archivio
begin;
create table public.guasti(
  archivio uuid not null default public.mio_archivio() references public.archivi(id), id text not null check (length(id)<=60),
  chi uuid not null default auth.uid() references auth.users(id) on delete cascade, quando timestamptz not null default now(),
  versione text check (length(versione)<=20), pagina text check (length(pagina)<=60), testo text not null check (length(testo)<=700), dispositivo text check (length(dispositivo)<=60), primary key(archivio,id));
alter table public.guasti enable row level security;
revoke all on public.guasti from anon, authenticated;
grant select, insert, delete on public.guasti to authenticated;
grant all on public.guasti to service_role;
create policy leggi on public.guasti for select to authenticated using (archivio=(select public.mio_archivio()));
create policy scrivi on public.guasti for insert to authenticated with check (archivio=(select public.mio_archivio()) and chi=(select auth.uid()));
create policy cancella on public.guasti for delete to authenticated using (archivio=(select public.mio_archivio()));
notify pgrst, 'reload schema';
commit;
