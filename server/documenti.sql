-- Il taxi di Papà 4.3: documenti (foto e PDF) in un archivio privato, visibili solo a chi condivide i dati
begin;
create table if not exists public.documenti (archivio uuid not null default public.mio_archivio() references public.archivi(id), id text not null check (length(id)<=60),
  nome text not null check (length(nome) between 1 and 200), nota text, pagine jsonb not null default '[]'::jsonb check (jsonb_typeof(pagine)='array'),
  eliminato boolean not null default false, updated_at timestamptz not null default now(), primary key(archivio,id));
create index if not exists documenti_archivio_updated_at_idx on public.documenti (archivio, updated_at);
alter table public.documenti enable row level security;
create or replace trigger tocca before insert or update on public.documenti for each row execute function public.tocca();
drop policy if exists archivio_comune on public.documenti;
create policy archivio_comune on public.documenti for all to authenticated using (archivio=(select public.mio_archivio())) with check (archivio=(select public.mio_archivio()));
revoke all on public.documenti from anon, authenticated;
grant select, insert, update on public.documenti to authenticated;
grant all on public.documenti to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('documenti','documenti',false,15728640,array['image/jpeg','application/pdf']) on conflict(id) do nothing;
drop policy if exists documenti_comuni on storage.objects;
create policy documenti_comuni on storage.objects for all to authenticated
  using (bucket_id='documenti' and (storage.foldername(name))[1]=(select public.mio_archivio())::text)
  with check (bucket_id='documenti' and (storage.foldername(name))[1]=(select public.mio_archivio())::text);

create or replace function public.tabelle_dati() returns text[] language sql immutable set search_path='' as
$$ select array['corse','rifornimenti','km_giorni','note','luoghi','interventi','scadenze','radiotaxi','spese','eventi','documenti','impostazioni'] $$;
create or replace function public.segno() returns text language sql stable set search_path='' as $$
 select case when public.scollegato(public.mia_sessione()) then 'scollegato' else concat_ws('|',
  (select max(updated_at) from public.corse),(select max(updated_at) from public.rifornimenti),(select max(updated_at) from public.km_giorni),
  (select max(updated_at) from public.note),(select max(updated_at) from public.luoghi),(select max(updated_at) from public.interventi),
  (select max(updated_at) from public.scadenze),(select max(updated_at) from public.radiotaxi),(select max(updated_at) from public.impostazioni),
  (select max(updated_at) from public.spese),(select max(updated_at) from public.eventi),(select max(updated_at) from public.documenti),
  (select count(*)||'/'||coalesce(max(greatest(creato_il,cuore_il))::text,'') from public.messaggi)) end $$;
notify pgrst, 'reload schema';
commit;
