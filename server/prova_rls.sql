-- Prova delle regole (da eseguire dentro begin ... rollback): A e P condividono un archivio, X ne ha un altro, N non ha profilo
insert into auth.users(id) values('aaaaaaaa-0000-4000-8000-000000000001'),('bbbbbbbb-0000-4000-8000-000000000002'),('cccccccc-0000-4000-8000-000000000003'),('dddddddd-0000-4000-8000-000000000004');
insert into public.archivi(id,nome) values('eeeeeeee-0000-4000-8000-000000000001','prova A+P'),('eeeeeeee-0000-4000-8000-000000000002','prova X');
insert into public.profili(user_id,username,nome,ruolo,archivio) values('aaaaaaaa-0000-4000-8000-000000000001','zz_figlio','Figlio','figlio','eeeeeeee-0000-4000-8000-000000000001'),('bbbbbbbb-0000-4000-8000-000000000002','zz_papa','Papà','papa','eeeeeeee-0000-4000-8000-000000000001'),('cccccccc-0000-4000-8000-000000000003','zz_altro','Altro','papa','eeeeeeee-0000-4000-8000-000000000002');
create function pg_temp.sono(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub',u,true), set_config('request.jwt.claims',case when u='' then '' else '{"sub":"'||u||'"}' end,true) $$;
create temp table esiti(chi text, cosa text) on commit drop; grant all on esiti to authenticated, anon;
-- A segna una corsa e una foto
select pg_temp.sono('aaaaaaaa-0000-4000-8000-000000000001'); set local role authenticated;
do $$ declare s1 text; s2 text; begin
 s1:=public.segno(); insert into public.corse(id,quando,importo,metodo) values('da-a',now(),10,'app'); s2:=public.segno(); if s1=s2 then raise exception 'segno fermo'; end if;
 insert into storage.objects(bucket_id,name) values('scontrini','eeeeeeee-0000-4000-8000-000000000001/a.jpg');
 insert into public.messaggi(testo) values('oggi'); insert into public.messaggi(testo,giorno) values('futuro','2999-01-01');
 if (select count(*) from public.profili)<>2 then raise exception 'A profili %',(select count(*) from public.profili); end if;
 insert into esiti values('A',public.codice_nuova_password());
 insert into public.km_giorni(archivio,eliminato,id,giorno,sera) values(public.mio_archivio(),false,'km-z','2026-12-22',200) on conflict(archivio,id) do update set archivio=excluded.archivio,eliminato=excluded.eliminato,id=excluded.id,giorno=excluded.giorno,sera=excluded.sera;
 begin insert into public.corse(archivio,id,quando,importo,metodo) values('eeeeeeee-0000-4000-8000-000000000002','x',now(),1,'carta'); raise exception 'BUCO scrittura altrui'; exception when insufficient_privilege then null; end;
 begin perform 1 from public.codici; raise exception 'BUCO codici'; exception when insufficient_privilege then null; end;
 begin perform 1 from public.archivi; raise exception 'BUCO archivi'; exception when insufficient_privilege then null; end;
end $$; reset role;
-- P vede, corregge, cancella e aggiunge: pari poteri
select pg_temp.sono('bbbbbbbb-0000-4000-8000-000000000002'); set local role authenticated;
do $$ declare m uuid; begin
 if (select importo from public.corse where id='da-a')<>10 then raise exception 'P non vede la corsa di A'; end if;
 update public.corse set importo=12 where id='da-a'; insert into public.corse(id,quando,importo,metodo) values('da-p',now(),20,'contanti');
 insert into public.corse(archivio,id,quando,importo,metodo) values(public.mio_archivio(),'da-a',now(),13,'carta') on conflict(archivio,id) do update set importo=excluded.importo;
 if (select count(*) from storage.objects where bucket_id='scontrini')<>1 then raise exception 'P non vede la foto'; end if;
 -- si mandano solo i campi toccati: quello che ha scritto l'altro resta
 insert into public.km_giorni(archivio,eliminato,id,giorno,mattina) values(public.mio_archivio(),false,'km-z','2026-12-22',100) on conflict(archivio,id) do update set archivio=excluded.archivio,eliminato=excluded.eliminato,id=excluded.id,giorno=excluded.giorno,mattina=excluded.mattina;
 if (select mattina||'-'||sera from public.km_giorni where id='km-z') is distinct from '100-200' then raise exception 'km coperti'; end if;
 update public.corse set metodo='buono',eliminato=false where id='da-a';
 if (select count(*) from public.messaggi where testo in ('oggi','futuro'))<>1 then raise exception 'messaggi'; end if; select id into m from public.messaggi where testo='oggi'; perform public.metti_cuore(m);
 begin insert into public.messaggi(testo) values('x'); raise exception 'BUCO messaggi'; exception when insufficient_privilege then null; end;
 begin update public.profili set ruolo='figlio'; raise exception 'BUCO profili'; exception when insufficient_privilege then null; end;
 insert into esiti values('P',public.codice_nuova_password());
end $$; reset role;
-- A vede quello che ha fatto P
select pg_temp.sono('aaaaaaaa-0000-4000-8000-000000000001'); set local role authenticated;
do $$ begin
 if (select count(*) from public.corse)<>2 or (select importo||metodo from public.corse where id='da-a') is distinct from '13.00buono' then raise exception 'A non vede le modifiche di P'; end if;
 update public.corse set eliminato=true where id='da-p'; if (select cuore_il from public.messaggi where testo='oggi') is null then raise exception 'cuore'; end if;
end $$; reset role;
do $$ begin
 if (select count(*) from public.codici c join esiti e on c.hash=encode(sha256(convert_to(e.cosa,'UTF8')),'hex') where (e.chi='A' and c.reset_user='bbbbbbbb-0000-4000-8000-000000000002') or (e.chi='P' and c.reset_user='aaaaaaaa-0000-4000-8000-000000000001'))<>2 then raise exception 'codici incrociati'; end if;
end $$;
-- X (altro archivio) e N (senza profilo) non vedono e non toccano nulla
select pg_temp.sono('cccccccc-0000-4000-8000-000000000003'); set local role authenticated;
do $$ declare n int; begin
 if (select count(*) from public.corse)<>0 or (select count(*) from public.profili)<>1 or (select count(*) from storage.objects where bucket_id='scontrini')<>0 then raise exception 'BUCO X vede'; end if;
 update public.corse set importo=0; get diagnostics n=row_count; if n<>0 then raise exception 'BUCO X modifica'; end if;
 begin insert into storage.objects(bucket_id,name) values('scontrini','eeeeeeee-0000-4000-8000-000000000001/x.jpg'); raise exception 'BUCO X foto'; exception when insufficient_privilege then null; end;
 begin perform public.codice_nuova_password(); raise exception 'BUCO X codice'; exception when raise_exception then if sqlerrm like 'BUCO%' then raise; end if; end;
end $$; reset role;
select pg_temp.sono('dddddddd-0000-4000-8000-000000000004'); set local role authenticated;
do $$ begin
 if (select count(*) from public.corse)<>0 or (select count(*) from public.profili)<>0 then raise exception 'BUCO N vede'; end if;
 begin insert into public.corse(archivio,id,quando,importo,metodo) values('eeeeeeee-0000-4000-8000-000000000001','n',now(),1,'carta'); raise exception 'BUCO N scrive'; exception when insufficient_privilege then null; end;
end $$; reset role;
select pg_temp.sono(''); set local role anon;
do $$ begin begin perform 1 from public.corse; raise exception 'BUCO anon'; exception when insufficient_privilege then null; end; begin perform public.segno(); raise exception 'BUCO anon segno'; exception when insufficient_privilege then null; end; end $$;
reset role;
-- telefono perso, copie, ripristino, dati pubblici
create function pg_temp.sono(u text,s text) returns void language sql as $$ select set_config('request.jwt.claim.sub',u,true), set_config('request.jwt.claims','{"sub":"'||u||'","session_id":"'||s||'"}',true) $$;
insert into auth.sessions(id,user_id) values('a1a1a1a1-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000001'),('b1b1b1b1-0000-4000-8000-000000000001','bbbbbbbb-0000-4000-8000-000000000002'),('b1b1b1b1-0000-4000-8000-000000000002','bbbbbbbb-0000-4000-8000-000000000002'),('c1c1c1c1-0000-4000-8000-000000000001','cccccccc-0000-4000-8000-000000000003');
select pg_temp.sono('aaaaaaaa-0000-4000-8000-000000000001','a1a1a1a1-0000-4000-8000-000000000001'); set local role authenticated;
do $$ declare c bigint; n int; s1 text; begin
 s1:=public.segno(); insert into public.spese(id,giorno,tipo,importo) values('sp1','2026-12-22','Pedaggi',5); if public.segno()=s1 then raise exception 'segno non vede le spese'; end if;
 insert into public.eventi(id,nome,dal) values('ev1','Concerto','2027-06-01'); update public.corse set pagato_il='2026-12-22' where id='da-a'; insert into public.scadenze(id,nome,km,ogni_km) values('sk','Tagliando',130000,15000);
 c:=public.copia_adesso(); if (select righe from public.copie where id=c)<>(select count(*) from public.corse)+(select count(*) from public.km_giorni)+3 then raise exception 'copia: righe %',(select righe from public.copie where id=c); end if;
 update public.corse set importo=99,pagato_il=null where id='da-a'; update public.spese set eliminato=true where id='sp1'; insert into public.corse(id,quando,importo,metodo) values('dopo',now(),7,'carta');
 n:=public.copia_ripristina(c); if n<>2 then raise exception 'ripristinate % righe',n; end if;
 if (select importo||' '||pagato_il from public.corse where id='da-a') is distinct from '13.00 2026-12-22' or (select eliminato from public.spese where id='sp1') or (select importo from public.corse where id='dopo')<>7 then raise exception 'ripristino'; end if;
 if (select count(*) from public.copie where tipo='prima di un ripristino')<>1 then raise exception 'manca la copia prima del ripristino'; end if;
 for n in 1..5 loop perform public.copia_adesso(); end loop; if (select count(*) from public.copie where tipo='a mano')<>3 then raise exception 'copie a mano non sfoltite'; end if;
 begin perform public.copia_archivio(public.mio_archivio(),'a mano'); raise exception 'BUCO copia_archivio'; exception when insufficient_privilege then null; end;
 begin delete from public.copie; raise exception 'BUCO copie'; exception when insufficient_privilege then null; end;
 begin insert into public.dati_pubblici(chiave) values('x'); raise exception 'BUCO dati pubblici'; exception when insufficient_privilege then null; end;
 begin perform 1 from public.scollegati; raise exception 'BUCO scollegati'; exception when insufficient_privilege then null; end;
end $$; reset role;
insert into public.dati_pubblici(chiave,valore) values('prova_rls','1');
-- X non vede le copie altrui e non le ripristina
select pg_temp.sono('cccccccc-0000-4000-8000-000000000003','c1c1c1c1-0000-4000-8000-000000000001'); set local role authenticated;
do $$ begin if (select count(*) from public.copie)<>0 or (select count(*) from public.spese)<>0 then raise exception 'BUCO X copie'; end if; end $$; reset role;
do $$ declare c bigint; begin select max(id) into c from public.copie; set local role authenticated; begin perform public.copia_ripristina(c); raise exception 'BUCO X ripristina'; exception when raise_exception then if sqlerrm like 'BUCO%' then raise; end if; end; end $$; reset role;
-- errori dell'app: P scrive a nome suo, A legge e toglie, X e chi non è entrato non vedono niente
select pg_temp.sono('bbbbbbbb-0000-4000-8000-000000000002','b1b1b1b1-0000-4000-8000-000000000001'); set local role authenticated;
do $$ begin insert into public.guasti(id,testo) values('g1','prova'); insert into public.guasti(id,testo) values('g1','ancora') on conflict(archivio,id) do nothing;
 begin insert into public.guasti(id,testo,chi) values('g2','falso','aaaaaaaa-0000-4000-8000-000000000001'); raise exception 'BUCO guasti a nome altrui'; exception when insufficient_privilege then null; end;
 begin update public.guasti set testo='x'; raise exception 'BUCO guasti modificabili'; exception when insufficient_privilege then null; end; end $$; reset role;
select pg_temp.sono('cccccccc-0000-4000-8000-000000000003','c1c1c1c1-0000-4000-8000-000000000001'); set local role authenticated;
do $$ begin if (select count(*) from public.guasti)<>0 then raise exception 'BUCO X guasti'; end if; delete from public.guasti; end $$; reset role;
set local role anon; do $$ begin perform 1 from public.guasti; raise exception 'BUCO anon guasti'; exception when insufficient_privilege then null; end $$; reset role;
select pg_temp.sono('aaaaaaaa-0000-4000-8000-000000000001','a1a1a1a1-0000-4000-8000-000000000001'); set local role authenticated;
do $$ declare n int; begin if (select count(*) from public.guasti where testo='prova')<>1 then raise exception 'A non legge i guasti'; end if; delete from public.guasti; get diagnostics n=row_count; if n<>1 then raise exception 'A non toglie i guasti'; end if; end $$; reset role;
-- P dal tablet scollega il suo telefono: il telefono non legge più, il tablet sì
select pg_temp.sono('bbbbbbbb-0000-4000-8000-000000000002','b1b1b1b1-0000-4000-8000-000000000002'); set local role authenticated;
do $$ begin if public.scollega('miei')<>1 then raise exception 'scollega miei'; end if; if (select count(*) from public.corse)=0 or (select count(*) from public.dati_pubblici where chiave='prova_rls')<>1 then raise exception 'il tablet non legge più'; end if; end $$; reset role;
select pg_temp.sono('bbbbbbbb-0000-4000-8000-000000000002','b1b1b1b1-0000-4000-8000-000000000001'); set local role authenticated;
do $$ declare n int; begin if (select count(*) from public.corse)<>0 or (select count(*) from public.profili)<>0 or (select count(*) from public.copie)<>0 or (select count(*) from storage.objects where bucket_id='scontrini')<>0 or (select count(*) from public.messaggi)<>0 or (select count(*) from public.dati_pubblici)<>0 or public.segno()<>'scollegato' then raise exception 'BUCO scollegato legge'; end if;
 begin insert into public.corse(archivio,id,quando,importo,metodo) values('eeeeeeee-0000-4000-8000-000000000001','ladro',now(),1,'carta'); raise exception 'BUCO scollegato scrive'; exception when insufficient_privilege then null; end;
 begin perform public.scollega('altro'); raise exception 'BUCO scollegato scollega'; exception when raise_exception then if sqlerrm like 'BUCO%' then raise; end if; end;
 begin perform public.codice_nuova_password(); raise exception 'BUCO scollegato codice'; exception when raise_exception then if sqlerrm like 'BUCO%' then raise; end if; end;
end $$; reset role;
-- A scollega papà; X non può toccarli
select pg_temp.sono('aaaaaaaa-0000-4000-8000-000000000001','a1a1a1a1-0000-4000-8000-000000000001'); set local role authenticated;
do $$ begin if public.scollega('altro')<>1 or (select count(*) from public.corse)=0 then raise exception 'scollega altro'; end if; end $$; reset role;
do $$ begin if (select count(*) from auth.sessions where user_id in ('aaaaaaaa-0000-4000-8000-000000000001','bbbbbbbb-0000-4000-8000-000000000002','cccccccc-0000-4000-8000-000000000003'))<>2 then raise exception 'sessioni rimaste'; end if; perform public.copia_settimanale(); if (select count(*) from public.copie where tipo='settimanale' and archivio='eeeeeeee-0000-4000-8000-000000000001')<>1 then raise exception 'copia settimanale'; end if; end $$;
select set_config('request.jwt.claims','',true), set_config('request.jwt.claim.sub','',true); set local role anon;
do $$ begin if not public.scollegato('b1b1b1b1-0000-4000-8000-000000000001') or public.scollegato('a1a1a1a1-0000-4000-8000-000000000001') then raise exception 'scollegato anon'; end if;
 begin perform 1 from public.copie; raise exception 'BUCO anon copie'; exception when insufficient_privilege then null; end; begin perform 1 from public.dati_pubblici; raise exception 'BUCO anon dati'; exception when insufficient_privilege then null; end; begin perform public.scollega('altro'); raise exception 'BUCO anon scollega'; exception when insufficient_privilege then null; end; begin perform public.copia_adesso(); raise exception 'BUCO anon copia'; exception when insufficient_privilege then null; end; end $$;
reset role;
select 'PROVA SUPERATA' esito;
