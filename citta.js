// Quello che succede in città e i posti utili: scioperi, partite, fiere, posteggi, bagni e benzina.
// Li raccoglie ogni giorno la funzione «custode»; qui restano salvati, così si vedono anche senza rete.
'use strict';
const Citta={
  d:null, corre:null,
  async apri(){ if(!this.d) try{ this.d=await Banca.leggi('citta')||{}; }catch{ this.d={}; } },
  async carica(){
    await this.apri(); if(this.corre||!navigator.onLine||!Dati.utente) return this.corre;
    this.corre=(async()=>{ try{
      const {data,error}=await sb.from('dati_pubblici').select('chiave,aggiornato,controllato,falliti,errore'); if(error) throw error; let nuovo=false;
      const servono=data.filter(r=>r.aggiornato!==this.d[r.chiave]?.aggiornato&&!r.chiave.startsWith('giro')).map(r=>r.chiave), pieni=servono.length?await sb.from('dati_pubblici').select('chiave,valore').in('chiave',servono):{data:[]}; if(pieni.error) throw pieni.error;
      for(const r of data){ const p=pieni.data.find(x=>x.chiave===r.chiave); if(p) nuovo=true; this.d[r.chiave]={...r,valore:p?p.valore:this.d[r.chiave]?.valore}; }
      this.quando=Date.now(); await Banca.scrivi({citta:this.d}); this.corre=null; return nuovo;
    }catch(e){ console.warn('città',e); Guasti.segna('dati della città',e); this.corre=null; return false; } })();
    return this.corre;
  },
  v(k){ return this.d?.[k]?.valore||[]; },
  // scioperi dello stesso giorno e dello stesso tipo diventano una riga sola
  scioperi(){
    const MEZZI=[['Aerei',/aereo|enav|volo/i],['Treni',/ferrovi|trenord|rfi\b|italo|trenitalia/i],['Metro, tram e autobus',/pubblico locale|\btpl\b|\batm\b/i],['Taxi',/taxi/i]], o={};
    for(const s of this.v('scioperi')){ if(/\bACC (ROMA|PADOVA|BRINDISI)/i.test(s.chi)) continue; const t=s.settore+' '+s.chi+' '+(s.settore==='Plurisettoriale'?s.orario:''), m=/^generale/i.test(s.settore)?['Sciopero generale']:MEZZI.filter(x=>x[1].test(t)).map(x=>x[0]); (o[s.dal+'|'+(m.join(', ')||s.settore)]??={dal:s.dal,al:s.al,mezzi:m.length?m:[s.settore],righe:[]}).righe.push(s); if(s.al>o[s.dal+'|'+(m.join(', ')||s.settore)].al) o[s.dal+'|'+(m.join(', ')||s.settore)].al=s.al; }
    return Object.values(o).map(x=>{ const basse=s=>{ s=pulito(s); return s===s.toUpperCase()?s.toLowerCase().replace(/^./,c=>c.toUpperCase()):s; }, gen=x.mezzi[0]==='Sciopero generale';
      return {che:'sciopero',icona:'fermo',dal:x.dal,al:x.al,nome:gen?'Sciopero generale':'Sciopero: '+x.mezzi.join(', ').toLowerCase(),dove:'',righe:x.righe.map(s=>`${nomeAzienda(s.chi)}: ${basse(s.orario).replace(/(\d)\.(\d\d)/g,'$1:$2').replace(/\*?tpl\b/gi,'mezzi pubblici')}`)}; });
  },
  // ogni fonte parla a modo suo: qui diventano tutti uguali. dal/al il periodo, nei i giorni precisi con l'ora, set l'ora per giorno della settimana
  partite(){ const S={'uefa.champions':'Champions League','uefa.europa':'Europa League','uefa.europa.conf':'Conference League','ita.coppa_italia':'Coppa Italia'}; return this.v('partite').map(p=>({che:'sport',icona:'palla',gioco:'calcio',dal:p.dal,al:p.dal,ora:p.ora,nome:p.nome.replace('Inter Milan','Inter').replace('AS Roma','Roma'),luogo:'Stadio San Siro',nota:S[p.gara]||''})); },
  sport(){ return this.v('sport').map(e=>({che:'sport',icona:'pallone',gioco:e.che,dal:e.dal,al:e.dal,ora:e.ora,nome:e.nome,luogo:e.luogo,nota:e.che==='basket'?'Basket':e.che==='volley'?'Volley':''})); },
  concerti(){ return this.v('concerti').map(c=>({che:'concerto',icona:'musica',dal:c.dal,al:c.dal,nome:c.nome,luogo:c.luogo})); },
  teatri(){ const T={opera:'Opera',balletto:'Balletto',concerti:'Concerto',bambini:'Per bambini'}, un=(e,che)=>({...e,che,icona:che==='teatro'?'sipario':'musica',al:e.al||e.dal}); return [...this.v('scala').map(e=>({...un(e,'teatro'),tipo:e.che,nota:T[e.che]})),...this.v('arcimboldi').map(e=>un(e,'teatro')),...TEATRI.flatMap(k=>this.v(k).filter(e=>!e.x&&e.luogo).map(e=>SALETTA.test(e.nome)?{...e,piccolo:1,luogo:/^al Cinemino/i.test(e.nome)?'Il Cinemino':e.luogo}:e).map(e=>un(e,e.che==='concerto'&&!/musical/i.test(e.nome)?'concerto':'teatro')))]; },
  altri(){ return this.v('altri').filter(e=>!e.x&&e.luogo).map(e=>{ const che=e.che==='teatro'||/\bmusical\b|commedia|balletto|spettacolo di danza/i.test(e.nome)&&!/\bin concerto\b/i.test(e.nome)?'teatro':'concerto', notte=/^capodanno|^veglione/i.test(e.nome)&&!e.nei?(e.al||e.dal).slice(0,5)+'12-31':''; return {...e,che,icona:che==='teatro'?'sipario':'musica',...(notte&&notte>=oggi()?{dal:notte,al:notte}:{al:e.al||e.dal})}; }); },
  fiere(){ return [...this.v('mico').map(f=>({...f,luogo:'Allianz MiCo'})),...this.v('fiere')].map(f=>({...f,che:'fiera',icona:'fiera',al:f.al||f.dal})); },
  miei(){ return Dati.righe('eventi').map(e=>({che:'mio',id:e.id,icona:'stella',dal:e.dal,al:e.al||e.dal,ora:e.ora?.slice(0,5),nome:e.nome,luogo:e.luogo||'',nota:e.nota||''})); },
  // tutto quello che c'è da oggi in poi, senza doppioni. Si rifà solo quando cambiano i dati o il giorno
  tutti(){
    const g=oggi(), ieri=ieriS(), chiave=g+ieri+Object.values(this.d||{}).map(r=>r.aggiornato).join()+JSON.stringify(Dati.righe('eventi')); if(this.m?.chiave===chiave) return this.m.l;
    const l=[], per={}, metti=e=>{ const av=e.che==='sport'?'':avviso(e.nome); if(e.al<(ieri||g)||av==='annullato') return; if(av) e.nota='Spettacolo spostato: meglio controllare la data sul sito.'; const p=postoDi(e.luogo), n=e.che==='sport'?e.nome:titolo(e.nome); Object.assign(e,{p:p.nome,corto:p.corto,G:e.che==='sciopero'||e.che==='mio'?2:e.che==='sport'?Math.max(1,p.G):e.piccolo?0:p.G,indirizzo:p.via,titolo:n,testo:piatto(`${e.nome} ${e.luogo} ${p.nome} ${e.nota||''}`)}); if(e.al<g&&!recite(e,ieri).some(([d,ora])=>tardi({e,d,ora}))) return; e.k=impronta(e.che+e.dal+e.p+e.nome+(e.id||'')); (per[e.p]??=[]).push(e); l.push(e); };
    const stesso=(a,b)=>simili(titolo(a.nome),titolo(b.nome));
    [...this.scioperi(),...this.partite(),...this.concerti(),...this.teatri()].forEach(metti);
    // il Forum segna «sport» anche a qualche concerto
    for(const e of this.sport()) if(e.nota||!(per[postoDi(e.luogo).nome]||[]).some(x=>x.dal===e.dal&&stesso(x,e))) metti(e);
    // le altre fonti si aggiungono solo per quello che manca: stesso posto e stesso giorno, o calendario ufficiale già completo. L'ora però si prende da chi la sa
    const pieni=new Set(l.filter(e=>COMPLETI.test(e.p)).map(e=>e.p)), tocca=(a,b)=>a.dal<=b.al&&b.dal<=a.al;
    for(const e of this.altri().sort((a,b)=>(b.ora||b.set||b.nei?1:0)-(a.ora||a.set||a.nei?1:0)||a.nome.length-b.nome.length)){
      const p=postoDi(e.luogo).nome, uguali=(per[p]||[]).filter(x=>x.u||pieni.has(p)?tocca(x,e)&&stesso(x,e)&&!(x.dal===e.dal&&x.ora&&e.ora&&x.ora!==e.ora):recite(x,g).some(([d])=>d>=e.dal&&d<=e.al));
      if(!uguali.length&&!pieni.has(p)){ metti(e); continue; }
      const ore=new Map(recite(e,g).filter(x=>x[1])); for(const x of uguali) if(ore.size&&!x.ora&&!x.set&&!x.nei){ if(x.dal===x.al) x.ora=ore.get(x.dal); else if(e.set) x.set=e.set; else x.ora=e.ora; }
    }
    for(const f of this.fiere()) if(!l.some(x=>x.che==='fiera'&&x.p==='Allianz MiCo'&&Math.abs(giorniTra(x.dal,f.dal))<=14&&simili(x.nome,f.nome))) metti(f);
    this.miei().forEach(metti);
    this.m={chiave,l,k:new Map(l.map(e=>[e.k,e]))}; return l;
  },
  // giorno per giorno: chi c'è e a che ora comincia
  agenda(){ this.tutti(); if(!this.m.agenda){ const g=oggi(), a=this.m.agenda=new Map(); for(const e of this.m.l){ e.date=recite(e,ieriS()||g).filter(([d,ora])=>d>=g||tardi({e,d,ora})); for(const [d,ora] of e.date){ if(!a.has(d)) a.set(d,[]); a.get(d).push({e,d,ora}); } } for(const x of a.values()) x.sort((p,q)=>ordine(p)-ordine(q)||(q.e.G-p.e.G)); this.m.giorni=[...a.keys()].sort(); } return this.m.agenda; },
  una(k){ this.agenda(); return this.m.k.get(k); },
  // fonti che non rispondono da almeno due controlli di fila
  rotte(){ return Object.values(this.d||{}).filter(r=>r.falliti>=2&&FONTI[r.chiave]).concat(this.fiereDaRifare()?[{chiave:'fiere',falliti:2}]:[]); },
  fiereDaRifare(){ const f=this.v('fiere'); return f.length>0&&f.every(x=>x.al<piuG(oggi(),30)); }
};
const TEATRI=['piccolo','elfo','parenti','lirico','nazionale','manzoni','dalverme','repower','menotti','bluenote'];
const FONTI={treni:'Treni in arrivo (RFI)',orio:'Voli di Orio al Serio',radar:'Voli di Linate e Malpensa',scioperi:'Scioperi (Ministero dei Trasporti)',partite:'Partite a San Siro (ESPN)',sport:'Basket e volley (Olimpia, Powervolley, Unipol Forum)',concerti:'Concerti (Unipol Dome, Unipol Forum, Eventi in Bus)',fiere:'Fiere (Regione Lombardia)',mico:'Congressi all’Allianz MiCo',scala:'Teatro alla Scala',arcimboldi:'Teatro Arcimboldi',piccolo:'Piccolo Teatro',elfo:'Teatro Elfo Puccini',parenti:'Teatro Franco Parenti',lirico:'Teatro Lirico Giorgio Gaber',nazionale:'Teatro Nazionale',manzoni:'Teatro Manzoni',dalverme:'Teatro Dal Verme',repower:'Teatro Repower',menotti:'Teatro Menotti',bluenote:'Blue Note',altri:'Altri concerti e teatri (mentelocale.it)',benzina:'Prezzi della benzina (Ministero delle Imprese)',posteggi:'Posteggi taxi (OpenStreetMap)',bagni:'Bagni pubblici (Comune e OpenStreetMap)'};
// ---- i posti: da una fonte all'altra lo stesso posto cambia nome. [nome, nome corto, grandezza, come si riconosce, indirizzo per il navigatore]
// grandezza: 2 ci vanno in migliaia, 1 da qualche centinaio in su, 0 tutti gli altri
const POSTI=[
  ['Stadio di San Siro','San Siro',2,/stadio.*san siro|meazza|^san siro/,'Stadio San Siro, Milano'],['Unipol Dome','Unipol Dome',2,/unipol dome/,'Unipol Dome, Milano Santa Giulia'],['Unipol Forum','Forum',2,/unipol forum|forum.*assago/,'Unipol Forum, Assago'],
  ['Ippodromo La Maura','La Maura',2,/la maura/,'Ippodromo La Maura, Milano'],['Ippodromo di San Siro','Ippodromo',2,/ippodromo/,'Ippodromo SNAI San Siro, Milano'],['Fiera di Rho','Fiera di Rho',2,/fiera.*\brho\b|^fiera milano\b/,'Fiera Milano, Rho'],['Allianz MiCo','MiCo',2,/\bmico\b/,'Allianz MiCo, Milano'],
  ['Piazza Duomo','Piazza Duomo',2,/^piazza (del )?duomo/],['Parco della Musica','Parco della Musica',2,/parco della musica/,'Parco della Musica di Milano, Segrate'],['Tutta la città','Tutta la città',2,/in tutta la città/,''],
  ['Teatro alla Scala','Scala',1,/teatro alla scala/],['Teatro Arcimboldi','Arcimboldi',1,/arcimboldi/],['Teatro Lirico Giorgio Gaber','Lirico',1,/lirico giorgio|lirico gaber/],['Teatro Nazionale','Nazionale',1,/teatro nazionale/],['Teatro Manzoni','Manzoni',1,/^teatro manzoni$/],
  ['Teatro Dal Verme','Dal Verme',1,/dal verme/],['Teatro Repower','Repower',1,/repower/,'Teatro Repower, Assago'],['Piccolo Teatro Strehler','Strehler',1,/strehler/],['Teatro Elfo Puccini','Elfo Puccini',1,/elfo puccini/],['Teatro Franco Parenti','Parenti',1,/franco parenti/],['Teatro Carcano','Carcano',1,/carcano/],
  ['Conservatorio','Conservatorio',1,/conservatorio/,'Conservatorio Giuseppe Verdi, Milano'],['Auditorium di Milano','Auditorium',1,/^auditorium di milano/],['Allianz Cloud','Allianz Cloud',1,/allianz cloud/],['Alcatraz','Alcatraz',1,/^alcatraz/],['Fabrique','Fabrique',1,/^fabrique/],['Magazzini Generali','Magazzini Generali',1,/magazzini generali/],
  ['Carroponte','Carroponte',1,/carroponte/,'Carroponte, Sesto San Giovanni'],['Circolo Magnolia','Magnolia',1,/magnolia/,'Circolo Magnolia, Segrate'],['Sistina Chapiteau','Sistina Chapiteau',1,/chapiteau/,'Sistina Chapiteau, Sesto San Giovanni'],['Superstudio','Superstudio',1,/superstudio/],['Milano','Milano',1,/^milano$/,''],
  ['Piccolo Teatro Grassi','Piccolo Grassi',0,/teatro grassi/],['Piccolo Teatro Studio','Piccolo Studio',0,/studio melato/],['Teatro Menotti','Menotti',0,/menotti/],['Blue Note','Blue Note',0,/^blue note/],['Fabbrica del Vapore','Fabbrica del Vapore',0,/fabbrica del vapore/],['Teatro de Silva, Rho','De Silva, Rho',0,/de silva/],
  ['Teatro Bruno Munari','Munari',0,/munari/],['Spazio Filippetti','Filippetti',0,/filippetti/],['Teatro degli Angeli','Teatro degli Angeli',0,/degli angeli/],['Teatro Oscar','Oscar',0,/teatro oscar/],['Carro Social Hall, Sesto','Carro Social Hall',0,/carro social/],['Lime','Lime',0,/^lime\b/],['Teatro Toscanini, Segrate','Toscanini, Segrate',0,/toscanini/],
  ['Teatro Galleria, Legnano','Galleria, Legnano',0,/teatro galleria/],['Casa Schuster','Casa Schuster',0,/schuster/,'Casa Cardinale Ildefonso Schuster, Milano'],['Triennale','Triennale',0,/triennale/,'Triennale di Milano']];
// dove sono, per la mappa e i chilometri (coordinate di OpenStreetMap)
const DOV={'Stadio di San Siro':[45.4782,9.1240],'Unipol Dome':[45.4413,9.2552],'Unipol Forum':[45.4014,9.1423],'Ippodromo La Maura':[45.4878,9.1133],'Ippodromo di San Siro':[45.4761,9.1290],'Fiera di Rho':[45.5212,9.0885],'Allianz MiCo':[45.4806,9.1531],'Piazza Duomo':[45.4639,9.1906],'Teatro alla Scala':[45.4676,9.1891],'Teatro Arcimboldi':[45.5145,9.2137],'Teatro Lirico Giorgio Gaber':[45.4615,9.1919],'Teatro Nazionale':[45.4668,9.1539],'Teatro Manzoni':[45.4710,9.1945],'Teatro Dal Verme':[45.4672,9.1811],'Teatro Repower':[45.3997,9.1418],'Piccolo Teatro Strehler':[45.4726,9.1823],'Teatro Elfo Puccini':[45.4794,9.2098],'Teatro Franco Parenti':[45.4541,9.2064],'Teatro Carcano':[45.4567,9.1955],Conservatorio:[45.4647,9.2041],'Auditorium di Milano':[45.4466,9.1792],'Allianz Cloud':[45.4826,9.1422],Alcatraz:[45.4945,9.1826],Fabrique:[45.4521,9.2523],'Magazzini Generali':[45.4441,9.1953],Carroponte:[45.5296,9.2209],'Circolo Magnolia':[45.4637,9.2861],Superstudio:[45.4514,9.1636],'Piccolo Teatro Grassi':[45.4666,9.1848],'Piccolo Teatro Studio':[45.4727,9.1831],'Teatro Menotti':[45.4700,9.2131],'Blue Note':[45.4895,9.1889],'Fabbrica del Vapore':[45.4841,9.1754]};
// quanto è lontano, per strada, da dove si è adesso
const kmPosto=p=>{ const c=DOV[p], k=c&&Dove.dist({lat:c[0],lng:c[1]}); return k==null?null:k*1.3; }, aKm=p=>{ const k=kmPosto(p); return k==null?'':k<1?'qui vicino':`a ${num(k,k<8?1:0)} km`; };
const COMPLETI=/^(Teatro (alla Scala|Arcimboldi|Lirico Giorgio Gaber|Nazionale|Manzoni|Dal Verme|Elfo Puccini|Franco Parenti|Menotti)|Piccolo Teatro|Blue Note)/;
const visti={}, postoDi=l=>visti[l]??=(()=>{ const s=pulito(l), b=s.toLowerCase(), t=POSTI.find(p=>p[3].test(b)), n=s||'Luogo da controllare', c=n.replace(/^(cine)?teatro (?=[a-zà-ù]{5})(?!degli|della|dell|delle)/i,''); return t?{nome:t[0],corto:t[1],G:t[2],via:t[4]??(/,|Milano/.test(t[0])?t[0]:t[0]+', Milano')}:{nome:n,corto:c[0].toUpperCase()+c.slice(1),G:0,via:!s?'':/,/.test(s)?s:s+', Milano'}; })();
// ---- i titoli: quelli dei giornali sono frasi intere, nell'elenco basta il nome. Per esteso si leggono toccando
const TIPO='(?:il |lo |la |l’|un |una |uno |gli |le )?(?:nuov[oa] |grande |tradizionale )?(?:concert|spettacol|commedi|dramm|monolog|musical|cineconcert|omaggi|tribut|operett|opera\\b|ballett|recital|show|tour|stand|favol|fiab|cabaret|performanc|reading|lettur|teatro|danza|circo|festival|jazz|dj|cena|serat|veglion|event|live|unic|con |di e |per |dirig|diretto|regia|tragi|tragedi|thriller|giallo|farsa|adattament|riscrittur|version|variet|produzion|appuntament|tra )';
// «Annullato» e «Posticipato» i teatri li scrivono nel titolo, davanti o in fondo
const SEGNO=/^(annullat|cancellat|posticipat|rinviat|spostat|esaurit)[oaie]\b\s*[-–|:!]*\s*|\s*[-–|(]\s*(annullat|cancellat|posticipat|rinviat|spostat|esaurit)[oaie]\)?\s*$|^sold out\b\s*[-–|:!]*\s*|\s*[-–|(]\s*sold out\)?\s*$/i;
const avviso=n=>{ const m=pulito(n).match(SEGNO), k=(m?.[1]||m?.[2]||'').toLowerCase(); return /^(annul|canc)/.test(k)?'annullato':/^(post|rinv|spost)/.test(k)?'spostato':''; };
// nei festival letterari ogni incontro porta davanti il suo genere («kids – …»)
const SALETTA=/^(?:al Cinemino: )?(?:art|lit|film|kids|lab|food|talk|live|music) [–-] /;
const RUOLI='(?:dirett(?:ore|rice|ori)|dirige|maestro|pianofort[ei]|violin[oi]|violoncell[oi]|viola|viole|flaut[oi]|clarinett[oi]|chitarr[ae]|tromb[ae]|arp[ae]|organo|voc[ei]|soprani?o?|mezzosoprano|tenor[ei]|bariton[oi]|bass[oi]|contralto|narrat(?:ore|rice))(?: (?:concertat(?:ore|rice)|solist[ai]|recitant[ei]))?';
const titolo=n=>{ let t=pulito(n).replace(SEGNO,'').replace(/\.?\s*(?:Come prenotare|Info e biglietti|Biglietti).*$/i,'').replace(SALETTA,'');
  if(/^capodanno 20\d\d\b/i.test(t)) return t.slice(0,14);
  if(new RegExp('^'+RUOLI+': ','i').test(t)) t='Concerto: '+t.replace(new RegExp('(?:,? ?|^)'+RUOLI+': ','gi'),', ').replace(/^, /,''); t=t.replace(new RegExp(', '+TIPO+'.*$','i'),'').replace(/\s+in concerto\b.*$/i,'').replace(/\s[-–|]\s(?=.{16,}|.*(?:tour|live|20\d\d|serat|stagion)).*$/i,'').replace(/\s+(?:a|al l?|all’|alla|allo|ai|agli|in)\s*(?:milano|teatro|piazza duomo|san siro|unipol|fabrique|alcatraz)\b.*$/i,'').replace(/: (?=[a-zà-ù])(?!tribut|omaggi).{34,}$/,'').replace(/[\s,:;–-]+$/,'')||pulito(n);
  t=t.split(/(\s[-–|]\s|[.:!?]\s)/).map(p=>p.length>5&&/[A-ZÀ-Ù]{3}/.test(p)&&!/\d/.test(p)&&p===p.toUpperCase()?p.toLowerCase().replace(/(^|[\s'’(«"-])([a-zà-ù])/g,(m,a,b)=>a+b.toUpperCase()):p).join(''); return t.length>70?t.slice(0,68).replace(/\s+\S*$/,'')+'…':t; };
const piatto=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,' ').toLowerCase(), impronta=s=>{ let h=5381; for(let i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))>>>0; return h.toString(36); };
const parole=s=>new Set(piatto(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/^(the|con|del|dei|della|delle|dal|per|una|uno|gli|alla|allo|all|nel|nella|show|tour|live|musical|concerto|concerti|spettacolo|regia|milano|teatro|orchestra|sinfonica|candlelight|tributo|tribute|omaggio|serata|20\d\d)$/.test(w)));
const simili=(a,b)=>{ if(piatto(a)===piatto(b)) return true; const A=parole(a), B=parole(b); let n=0; for(const w of A) if(B.has(w)) n++; return n/Math.max(1,Math.min(A.size,B.size))>=.6; };
// ---- quando: i giorni di un evento da oggi in poi, ognuno con la sua ora
function recite(e,g){ const out=[], metti=(a,b,ora)=>{ for(let d=a<g?g:a,n=0;d<=b&&n<400;d=piuG(d,1),n++){ const w=e.set?e.set[daG(d).getDay()]:null; if(w===0) continue; out.push([d,ora||w||e.ora||'']); } }; if(e.nei) for(const [a,b,o] of e.nei) metti(a,b,o); else metti(e.dal,e.al,''); return out; }
const minuti=o=>+o.slice(0,2)*60+ +o.slice(3,5), daMinuti=m=>due(Math.floor(m/60)%24)+':'+due(m%60);
// quanto dura, in minuti: quando il teatro non lo dice è una stima
const dura=e=>e.dura||(e.che==='sport'?(e.gioco==='calcio'?115:120):/candlelight/i.test(e.nome)?65:e.tipo==='bambini'||/bambin|famigli|\bfiab|favol|burattin|marionett/i.test(e.nome)?70:e.tipo==='opera'?180:e.tipo==='balletto'||/musical|ballet|schiaccianoci|lago dei cigni|on ice/i.test(e.nome)?150:e.tipo==='concerti'||/Conservatorio|Auditorium|Dal Verme|San Fedele/.test(e.p)?115:e.che==='concerto'?(e.G===2?140:130):105);
// l'ultimo dell'anno chi è a teatro o in piazza aspetta la mezzanotte; nei locali si fa mattina e non si può dire
const festa=e=>/capodanno|veglion|new year|san silvestro/i.test(e.nome), sera=e=>e.che==='concerto'&&e.G===2, brindisi=o=>o.d.endsWith('12-31')&&(festa(o.e)||o.ora>='21:00'||!o.ora&&sera(o.e));
// minuti dalla mezzanotte in cui la gente esce; i concerti grandi non finiscono quasi mai prima delle 22:45, e se l'ora non si sa si dice fra le 23 e mezzanotte
const finisce=o=>{ const e=o.e; if(/^(fiera|sciopero|mio)$/.test(e.che)||!/teatro|auditorium|cinema|sala |chapiteau|piazza|unipol|vapore|conservatorio/i.test(e.p)&&festa(e)) return null; const m=e.fine&&o.ora===e.ora?minuti(e.fine)+(e.fine<e.ora?1440:0):o.ora?Math.max(minuti(o.ora)+dura(e),sera(e)&&o.ora>='18:30'?1365:0):null; return brindisi(o)&&(o.ora||sera(e))?Math.max(m||0,1470):m; };
const esce=o=>{ const m=finisce(o); return m!=null?daMinuti(Math.round(m/5)*5):sera(o.e)?'23-24':''; };
const ordine=o=>o.e.che==='sciopero'?-1:finisce(o)??(sera(o.e)?1395:o.ora?minuti(o.ora)+60:o.e.che==='fiera'?3000:2000);
// la notte non finisce a mezzanotte: fino alle 3 restano gli eventi di ieri da cui si sta ancora uscendo
const ieriS=()=>new Date().getHours()<3?piuG(oggi(),-1):'', tardi=o=>(finisce(o)??(sera(o.e)?1440:0))+45>1440;
const passato=o=>{ const g=oggi(), n=new Date(); if(o.d>g) return false; const m=finisce(o)??(o.d<g?1440:null); return m!=null&&n.getHours()*60+n.getMinutes()+(o.d<g?1440:0)>m+45; };
const pulito=s=>String(s||'').replace(/\s+/g,' ').trim();
const nomeAzienda=s=>{ s=pulito(s).replace(/ITA['’](?=\s|$)/g,'ITÀ').replace(/^PERSONALE\s+(SOC\.?\s+|SOCIETA['’]?\s+)?/i,''); const SIGLE=/^(ENAV|ATM|SEA|RFI|NTV|FS|TPL|SACBO|APT|GTT)$/; return s===s.toUpperCase()?s.split(' ').map((w,i)=>SIGLE.test(w)?(w==='APT'?'aeroporto':w):/^(LINATE|MALPENSA|MILANO|BERGAMO|ORIO|LOMBARDIA|TRENORD|TRENITALIA|ITALO|TECHNO|SKY)$/.test(w)?w[0]+w.slice(1).toLowerCase():i?w.toLowerCase():w[0]+w.slice(1).toLowerCase()).join(' '):s; };
const giornoE=(d,lungo)=>{ const g=oggi(); return d<g&&d===ieriS()?'Stanotte':d===g?'Oggi':d===piuG(g,1)?'Domani':Mai(fD(d,lungo?undefined:{weekday:'short',day:'numeric',month:'short'})); };
// in «Oggi» e «Dove» c'è posto per poco: solo quello che muove gente. Prima oggi, coi posti più grandi davanti, poi scioperi e serate grandi dei giorni dopo
function inCitta(giorni,max){ const g=oggi(), a=Citta.agenda(), l=[], gia=new Set(); for(let i=ieriS()?-1:0;i<=giorni;i++) for(const o of a.get(piuG(g,i))||[]){ const {e}=o; if(gia.has(e)||passato(o)||!(e.G===2||e.G===1&&i<=0)) continue; gia.add(e); l.push([e.che==='fiera'?(e.dal<g?60:40)+i:i<0?-e.G:e.che==='sciopero'||e.G===2?i:30,l.length,o]); } return l.sort((x,y)=>x[0]-y[0]||x[1]-y[1]).slice(0,max).sort((x,y)=>x[1]-y[1]).map(x=>x[2]); }
// chi esce da adesso a stanotte, in ordine di uscita: i posti grandi ci sono sempre, i medi finché c'è posto
function serata(max=5){ const l=[]; for(const g of [ieriS(),oggi()]) if(g) for(const o of Citta.agenda().get(g)||[]) if(o.e.G&&!/^(sciopero|fiera|mio)$/.test(o.e.che)&&esce(o)&&!passato(o)) l.push({...o,t:(finisce(o)??1410)-(g<oggi()?1440:0)}); l.sort((a,b)=>a.t-b.t); const n=new Date(), ora=n.getHours()*60+n.getMinutes(), pochi=[...l].sort((a,b)=>b.e.G-a.e.G||a.t-b.t).slice(0,max); return {tutti:l.length,l:l.filter(o=>pochi.includes(o)).map(o=>({...o,fra:o.t-ora}))}; }
const traPoco=o=>finisce(o)==null||o.fra>90?'':o.fra>5?`Esce fra circa ${Math.round(o.fra/5)*5} minuti`:o.fra>-15?'Sta uscendo adesso':'Escono gli ultimi';
// ---- mappa: posti già pronti, da accendere e spegnere
const STRATI={eventi:['Chi esce oggi','biglietto','r'],posteggi:['Posteggi taxi','auto','b'],bagni:['Bagni pubblici','wc','r'],benzina:['Benzina Q8','benzina','v']};
const accesi=()=>Dati.mio('strati',['eventi','posteggi']);
// papà può rifornirsi solo da Q8 e Q8easy: il Ministero li segna tutti e due come «Q8»
const puntiBenzina=()=>(Citta.v('benzina').l||[]).filter(p=>/^q8/i.test(p[3]||'')).map(p=>({che:'benzina',lat:p[0],lng:p[1],prezzo:p[2],nome:p[3],nota:p[4],del:p[5]}));
const puntiDi=k=>k==='benzina'?puntiBenzina():Citta.v(k).map(p=>({che:k,lat:p[0],lng:p[1],nome:p[2]?pulito(p[2].replace(/^posteggio\s+taxi\s*/i,''))||STRATI[k][0]:k==='bagni'?'Bagno pubblico':'Posteggio taxi',nota:k==='bagni'?p[3]:'',tel:k==='posteggi'?p[3]:''}));
const prezzo=n=>n.toFixed(3).replace('.',',');
let strato=null;
function mostraStrati(){
  if(!carta) return; const on=accesi(), z=carta.getZoom(), dentro=carta.getBounds().pad(.1), c=carta.getCenter(); strato??=L.layerGroup(); strato.addTo(carta); strato.clearLayers();
  $('#strati').innerHTML=Object.entries(STRATI).map(([k,[t,i]])=>`<button class="tasto" data-a="strato" data-v="${k}" aria-pressed="${on.includes(k)}">${ic(i)}${t}</button>`).join('');
  const qui=Dove.pos||{lat:c.lat,lng:c.lng}, km=p=>L.latLng(qui.lat,qui.lng).distanceTo([p.lat,p.lng])/1000; let lontano=false;
  if(on.includes('eventi')){ const m=new Map(); for(const o of serata(99).l) if(DOV[o.e.p]) m.set(o.e.p,[...(m.get(o.e.p)||[]),o]); for(const [p,l] of m){ const o=l[0], us=esce(o), t=`${p}: ${o.e.titolo}, uscita ${us==='23-24'?'fra le 23 e mezzanotte':'verso le '+us}`; L.marker(DOV[p],{icon:L.divIcon({className:'segno uscita'+(o.e.G===2?' g2':''),html:`${ic(o.e.icona)}${us}`,iconSize:[us==='23-24'?82:78,32],iconAnchor:[39,16]}),title:t,alt:t,zIndexOffset:500}).on('click',()=>l.length>1?Eventi.vaiA({quando:'oggi',dove:p}):Az.evento(`${o.e.k}|${o.d}|${o.ora}`)).addTo(strato); } }
  for(const k of on.filter(k=>k!=='eventi')){ const l=puntiDi(k).filter(p=>dentro.contains([p.lat,p.lng])).map(p=>({...p,d:carta.distance(c,[p.lat,p.lng])})).sort((a,b)=>a.d-b.d); if(z<12){ lontano=true; continue; } const eco=k==='benzina'?l.map(p=>p.prezzo).sort()[Math.floor(l.length*.2)]:0;
    for(const p of l.slice(0,120)) L.marker([p.lat,p.lng],{icon:k==='benzina'?L.divIcon({className:'segno prezzo'+(p.prezzo<=eco?' v':''),html:prezzo(p.prezzo),iconSize:[52,28],iconAnchor:[26,14]}):L.divIcon({className:'segno piccolo-s '+STRATI[k][2],html:ic(STRATI[k][1]),iconSize:[30,30],iconAnchor:[15,15]}),title:p.nome,alt:p.nome,zIndexOffset:-500}).on('click',()=>vediPunto(p)).addTo(strato); }
  const tutti=on.includes('benzina')?puntiBenzina().map(p=>({...p,d:km(p)})):[], vicini=tutti.filter(p=>p.d<8), b=vicini.length?vicini.sort((a,b)=>a.prezzo-b.prezzo||a.d-b.d).slice(0,5):tutti.filter(p=>p.d<50).sort((a,b)=>a.d-b.d).slice(0,3); V.eco=b;
  $('#economici').innerHTML=(lontano?'<p class="tenue piccolo">Avvicina la mappa per vedere i posti.</p>':'')+(b.length?`<h2>${vicini.length?`Q8 più economici ${Dove.pos?'vicino a te':'in questa zona'}`:'I Q8 più vicini'}</h2><div class="palo">${b.map((p,i)=>`<button class="fr verde ${aOvest(p)?'sin':''}" data-a="eco" data-v="${i}"><i></i>${ic('benzina')}<span>${prezzo(p.prezzo)} €<small>${esc(p.nome)}, ${esc(p.nota)}</small></span><span class="km">${num(p.d,p.d<10?1:0)}</span></button>`).join('')}</div>`:on.includes('benzina')&&Citta.v('benzina').l?'<p>Nessun distributore Q8 entro 50 km.</p>':'');
}
function vediPunto(p){
  const [t,i,cl]=STRATI[p.che], tel=(p.tel||'').split(';')[0].trim();
  apri(`${testaS(esc(p.nome),cl==='r'?'marrone':cl==='v'?'verde':'blu',i)}<div class="dentro">${p.prezzo?`<p><span class="cifra" style="font-size:2.2rem">${prezzo(p.prezzo)} €</span><br>al litro, benzina self</p><p class="tenue">${esc(p.nota)}<br>Prezzo comunicato dal gestore il ${fD(p.del,{day:'numeric',month:'long'})}.</p>`:`<p class="tenue">${p.nome===t?'':t+(p.nota?', ':'')}${esc(p.nota)}</p>${p.che==='bagni'?'<p class="tenue piccolo">Elenco del Comune del 2019 e di OpenStreetMap: qualche bagno può essere chiuso o spostato.</p>':''}`}${tel?`<a class="ct telefono" style="margin:0 0 .8rem" href="tel:${esc(tel.replace(/[^\d+]/g,''))}"><span>${ic('tel')}</span><span><b>Colonnina</b><br><strong>${esc(tel.replace(/^\+39\s*/,''))}</strong></span></a>`:''}<a class="piu" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=driving">${ic('dove')}Portami lì</a><button class="tasto pieno" data-s="tieni">${ic('piu')}Salvalo fra i tuoi posti</button></div>`,{tieni:()=>{ chiudi(); setTimeout(()=>Az.luogo(null,{lat:p.lat,lng:p.lng,nome:p.nome,tipo:p.che==='bagni'?'Bagno':p.che==='benzina'?'Distributore':'Posteggio taxi',indirizzo:p.che==='benzina'?p.nota:null}),0); }});
}
