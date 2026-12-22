-- Il taxi di Papà 3.0: spese, eventi, buoni pagati, scadenze a km, copie dei dati, dispositivi scollegati, dati pubblici
begin;
alter table public.corse add column if not exists pagato_il date;
alter table public.scadenze add column if not exists km integer, add column if not exists ogni_km integer;
do $do$
declare r record;
begin
 for r in select * from (values
  ('spese','giorno date not null, tipo text not null, importo numeric(9,2) not null check (importo>=0), nota text'),
  ('eventi','nome text not null, luogo text, dal date not null, al date, ora text, nota text')
 ) v(t,c) loop
  execute format('create table public.%I (archivio uuid not null default public.mio_archivio() references public.archivi(id), id text not null check (length(id)<=60), %s, eliminato boolean not null default false, updated_at timestamptz not null default now(), primary key(archivio,id))', r.t, r.c);
  execute format('create index on public.%I (archivio, updated_at)', r.t);
  execute format('alter table public.%I enable row level security', r.t);
  execute format('create trigger tocca before insert or update on public.%I for each row execute function public.tocca()', r.t);
  execute format('create policy archivio_comune on public.%I for all to authenticated using (archivio=(select public.mio_archivio())) with check (archivio=(select public.mio_archivio()))', r.t);
  execute format('revoke all on public.%I from anon, authenticated', r.t);
  execute format('grant select, insert, update on public.%I to authenticated', r.t);
  execute format('grant all on public.%I to service_role', r.t);
 end loop;
end $do$;

-- ---- telefono perso: una sessione scollegata smette subito di leggere e scrivere
create table public.scollegati(sessione uuid primary key, quando timestamptz not null default now());
alter table public.scollegati enable row level security;
revoke all on public.scollegati from anon, authenticated;
grant all on public.scollegati to service_role;
create or replace function public.mia_sessione() returns uuid language sql stable set search_path='' as
$$ select nullif(nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'session_id','')::uuid $$;
create or replace function public.scollegato(s uuid) returns boolean language sql stable security definer set search_path='' as
$$ select exists(select 1 from public.scollegati where sessione=s) $$;
create or replace function public.mio_archivio() returns uuid language sql stable security definer set search_path='' as
$$ select archivio from public.profili where user_id=auth.uid() and not exists(select 1 from public.scollegati where sessione=public.mia_sessione()) $$;
create or replace function public.mio_ruolo() returns text language sql stable security definer set search_path='' as
$$ select ruolo from public.profili where user_id=auth.uid() and not exists(select 1 from public.scollegati where sessione=public.mia_sessione()) $$;
-- chi: 'miei' = tutti i miei dispositivi tranne questo; 'altro' = tutti quelli dell'altra persona
create or replace function public.scollega(chi text) returns integer language plpgsql security definer set search_path='' as $$
declare u uuid; n integer; a uuid := public.mio_archivio(); q uuid := public.mia_sessione();
begin
  if a is null or q is null then raise exception 'Non permesso'; end if;
  if chi='miei' then u := auth.uid(); elsif chi='altro' then select user_id into u from public.profili where archivio=a and user_id<>auth.uid() order by creato_il limit 1; end if;
  if u is null then raise exception 'Nessun dispositivo da scollegare'; end if;
  insert into public.scollegati(sessione) select id from auth.sessions where user_id=u and id<>q on conflict do nothing;
  get diagnostics n = row_count;
  delete from auth.sessions where user_id=u and id<>q;
  return n;
end $$;

-- ---- copie dei dati (senza le foto): una alla settimana, più quelle chieste a mano e prima di ogni ripristino
create table public.copie(id bigint generated always as identity primary key, archivio uuid not null references public.archivi(id), quando timestamptz not null default now(), tipo text not null check (tipo in ('settimanale','a mano','prima di un ripristino')), righe integer not null, dati jsonb not null);
alter table public.copie enable row level security;
revoke all on public.copie from anon, authenticated;
grant select on public.copie to authenticated;
grant all on public.copie to service_role;
create policy archivio_comune on public.copie for select to authenticated using (archivio=(select public.mio_archivio()));
create or replace function public.tabelle_dati() returns text[] language sql immutable set search_path='' as
$$ select array['corse','rifornimenti','km_giorni','note','luoghi','interventi','scadenze','radiotaxi','spese','eventi','impostazioni'] $$;
create or replace function public.copia_archivio(a uuid, che text) returns bigint language plpgsql security definer set search_path='' as $$
declare t text; o jsonb := '{}'; p jsonb; n integer := 0; nuovo bigint;
begin
  foreach t in array public.tabelle_dati() loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)-''archivio''),''[]'') from public.%I x where archivio=$1', t) into p using a;
    o := o || jsonb_build_object(t,p); n := n + jsonb_array_length(p);
  end loop;
  insert into public.copie(archivio,tipo,righe,dati) values(a,che,n,o) returning id into nuovo;
  delete from public.copie where archivio=a and tipo=che and id not in (select id from public.copie where archivio=a and tipo=che order by id desc limit case when che='settimanale' then 8 else 3 end);
  return nuovo;
end $$;
create or replace function public.copia_settimanale() returns void language sql security definer set search_path='' as
$$ select public.copia_archivio(id,'settimanale') from public.archivi $$;
create or replace function public.copia_adesso() returns bigint language plpgsql security definer set search_path='' as $$
begin if public.mio_archivio() is null then raise exception 'Non permesso'; end if; return public.copia_archivio(public.mio_archivio(),'a mano'); end $$;
-- rimette com'erano le righe presenti nella copia; quello che è nato dopo resta. Restituisce quante righe ha cambiato
create or replace function public.copia_ripristina(quale bigint) returns integer language plpgsql security definer set search_path='' as $$
declare a uuid := public.mio_archivio(); o jsonb; t text; c text; v text; n integer; tot integer := 0;
begin
  select dati into o from public.copie where id=quale and archivio=a; if a is null or o is null then raise exception 'Copia non trovata'; end if;
  perform public.copia_archivio(a,'prima di un ripristino');
  foreach t in array public.tabelle_dati() loop
    if not o ? t then continue; end if;
    -- solo le colonne che c'erano quando la copia è stata fatta: quelle nate dopo restano come sono
    select string_agg(quote_ident(k),','), string_agg(format('%1$I=excluded.%1$I',k),',') into c, v from (select distinct k from jsonb_array_elements(o->t) e, jsonb_object_keys(e) k join information_schema.columns i on i.table_schema='public' and i.table_name=t and i.column_name=k where k<>'updated_at') z;
    if c is null then continue; end if;
    execute format('insert into public.%1$I(archivio,%2$s) select $1,%2$s from jsonb_populate_recordset(null::public.%1$I,$2) r where not exists(select 1 from public.%1$I q where q.archivio=$1 and q.id=r.id and q.updated_at=r.updated_at)%4$s on conflict(archivio,id) do update set %3$s', t, c, v, case when t='impostazioni' then ' and r.id not like ''asp-%''' else '' end) using a, o->t;
    get diagnostics n = row_count; tot := tot + n;
  end loop;
  return tot;
end $$;

-- ---- dati pubblici raccolti ogni giorno dalla funzione «custode», con lo stato di ogni fonte
create table public.dati_pubblici(chiave text primary key, valore jsonb, aggiornato timestamptz, controllato timestamptz, falliti integer not null default 0, errore text);
alter table public.dati_pubblici enable row level security;
revoke all on public.dati_pubblici from anon, authenticated;
grant select on public.dati_pubblici to authenticated;
grant all on public.dati_pubblici to service_role;
create policy leggi on public.dati_pubblici for select to authenticated using ((select public.mio_archivio()) is not null);

create or replace function public.segno() returns text language sql stable set search_path='' as $$
 select case when public.scollegato(public.mia_sessione()) then 'scollegato' else concat_ws('|',
  (select max(updated_at) from public.corse),(select max(updated_at) from public.rifornimenti),(select max(updated_at) from public.km_giorni),
  (select max(updated_at) from public.note),(select max(updated_at) from public.luoghi),(select max(updated_at) from public.interventi),
  (select max(updated_at) from public.scadenze),(select max(updated_at) from public.radiotaxi),(select max(updated_at) from public.impostazioni),
  (select max(updated_at) from public.spese),(select max(updated_at) from public.eventi),
  (select count(*)||'/'||coalesce(max(greatest(creato_il,cuore_il))::text,'') from public.messaggi)) end $$;

revoke all on function public.mia_sessione(), public.scollegato(uuid), public.scollega(text), public.tabelle_dati(), public.copia_archivio(uuid,text), public.copia_settimanale(), public.copia_adesso(), public.copia_ripristina(bigint) from public, anon, authenticated;
grant execute on function public.mia_sessione(), public.scollega(text), public.copia_adesso(), public.copia_ripristina(bigint) to authenticated;
-- chi è stato scollegato non ha più un accesso valido: può solo chiedere se la sua vecchia sessione è fra quelle chiuse
grant execute on function public.scollegato(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
