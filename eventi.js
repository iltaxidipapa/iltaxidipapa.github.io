// La sezione «Eventi»: tre cartelli per scegliere quando, cosa e dove, e sotto i giorni che si aprono e si chiudono
'use strict';
const COSE=[['concerto','Concerti','musica'],['teatro','Teatro','sipario'],['sport','Sport','pallone'],['fiera','Fiere e grandi eventi','fiera','Fiere'],['sciopero','Scioperi','fermo'],['mio','Aggiunti da voi','stella']];
const Eventi={
  // due colonne solo se c'è posto davvero, contando anche la grandezza del testo
  largo:()=>innerWidth/parseFloat(getComputedStyle(document.documentElement).fontSize)>=57,
  // ogni giorno, e ogni volta che si entra, si riparte da capo: niente filtri dimenticati
  nuovo:()=>({quando:'',cosa:'',dove:'',cerca:'',campo:false,cassetto:Eventi.largo()?'quando':'',mese:oggi().slice(0,7),sez:{},g:oggi()}),
  s(){ return V.ev?.g===oggi()?V.ev:V.ev=this.nuovo(); },
  periodo(q){ const g=oggi(); if(!q) return ['','9999']; if(q==='oggi') return ['',g]; if(q==='domani') return [piuG(g,1),piuG(g,1)]; if(q==='sabdom'){ const w=daG(g).getDay(), sa=w===0?g:piuG(g,6-w); return [sa,w===0?g:piuG(sa,1)]; } return q.length===7?[q+'-01'<g?g:q+'-01',q+'-31']:[q,q]; },
  // tutte le date che passano i filtri; con «senza» se ne lascia fuori uno, per contare che cosa c'è scegliendo altro
  date(senza){ const s=this.s(), A=Citta.agenda(), [da,a]=this.periodo(senza==='quando'?'':s.quando), cosa=senza==='cosa'?'':s.cosa, dove=senza==='dove'?'':s.dove, q=piatto(s.cerca).split(/\s+/).filter(Boolean), l=[]; for(const g of Citta.m.giorni){ if(g<da) continue; if(g>a) break; for(const o of A.get(g)) if(!(g<oggi()&&passato(o))&&(!cosa||o.e.che===cosa)&&(!dove||o.e.p===dove)&&q.every(w=>o.e.testo.includes(w))) l.push(o); } return l; },
  quanti:l=>new Set(l.map(o=>o.e)).size,
  // ---- i tre cartelli e quello che c'è dentro
  nomi(){ const s=this.s(), q=s.quando; return {quando:!q?'Da oggi':q==='oggi'?'Oggi':q==='domani'?'Domani':q==='sabdom'?'Sabato e domenica':q.length===7?Mai(fD(q+'-01',{month:'long',year:'numeric'})):giornoE(q,1),cosa:!s.cosa?'Tutto':COSE.find(c=>c[0]===s.cosa)[1],dove:s.dove||'Ovunque'}; },
  filtri(){
    const s=this.s(), n=this.nomi(), attivi=s.quando||s.cosa||s.dove||s.cerca;
    const uno=(k,t)=>`<button class="bianco quale${s[k]?' scelto':''}" data-a="evapri" data-v="${k}" aria-expanded="${s.cassetto===k}"><small>${t}</small><b>${esc(n[k])}</b>${ic('giu')}</button>${s.cassetto===k?`<div class="foglio cassetto">${this[k]()}</div>`:''}`;
    return uno('quando','Quando')+uno('cosa','Cosa')+uno('dove','Dove')+(attivi?`<button class="tasto togli" data-a="evtogli">${ic('x')}Togli i filtri</button>`:'');
  },
  tasto:(k,v,t,n,on,i='')=>`<button class="tasto" data-a="evscegli" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}"${n===0&&!on?' disabled':''}>${i?ic(i):''}<span>${esc(t)}</span>${n!=null&&n!==''?`<small>${num(n)}</small>`:''}</button>`,
  quando(){
    const s=this.s(), g=oggi(), d=this.date('quando'), m=s.mese, pr=daG(m+'-01'), sf=(pr.getDay()+6)%7, n=new Date(pr.getFullYear(),pr.getMonth()+1,0).getDate(), libero=!s.cosa&&!s.dove&&!s.cerca, segno=new Set(d.filter(o=>!libero||o.e.G===2&&(o.e.che!=='fiera'||o.d===o.e.dal)).map(o=>o.d)), ogni=new Set(d.map(o=>o.d)), c=q=>{ const [a,b]=this.periodo(q); return this.quanti(d.filter(o=>o.d>=a&&o.d<=b)); };
    const primo=m===g.slice(0,7)?Math.max(1,+g.slice(8)-(daG(g).getDay()+6)%7):1; let cel=primo===1?'<i></i>'.repeat(sf):''; for(let i=primo;i<=n;i++){ const x=m+'-'+due(i); cel+=`<button data-a="evscegli" data-k="quando" data-v="${x}" class="${x===g?'oggi':''}" aria-pressed="${s.quando===x}" aria-label="${fD(x)}${segno.has(x)?libero?', con un evento grande':', con eventi':''}"${x<g||!ogni.has(x)?' disabled':''}>${i}${segno.has(x)&&x>=g?'<i></i>':''}</button>`; }
    const ult=Citta.m.giorni.at(-1)?.slice(0,7)||m, nome=fD(m+'-01',{month:'long'});
    return `<div class="chips">${[['','Da oggi in poi'],['oggi','Oggi'],['domani','Domani'],['sabdom','Sabato e domenica']].map(([k,t])=>this.tasto('quando',k,t,k?c(k):null,s.quando===k)).join('')}</div>
    <div class="periodo"><button class="tasto quadro" data-a="evmese" data-v="-1" aria-label="Mese precedente"${m<=g.slice(0,7)?' disabled':''}>${ic('sx')}</button><span>${Mai(fD(m+'-01',{month:'long',year:'numeric'}))}</span><button class="tasto quadro" data-a="evmese" data-v="1" aria-label="Mese successivo"${m>=ult?' disabled':''}>${ic('dx')}</button></div>
    <div class="griglia-ev">${['L','M','M','G','V','S','D'].map(x=>`<small>${x}</small>`).join('')}${cel}</div><p class="tenue piccolo"><i class="segnino"></i> ${libero?'giorno con un evento grande':'giorno con eventi'}</p>${this.tasto('quando',m,'Tutto '+nome,c(m),s.quando===m).replace('class="tasto"','class="tasto pieno"')}`;
  },
  cosa(){ const s=this.s(), n={}; for(const e of new Set(this.date('cosa').map(o=>o.e))) n[e.che]=(n[e.che]||0)+1; return `<div class="chips">${this.tasto('cosa','','Tutto',null,!s.cosa)}${COSE.filter(([k])=>k!=='mio'||n.mio||s.cosa==='mio').map(([k,t,i])=>this.tasto('cosa',k,t,n[k]||0,s.cosa===k,i)).join('')}</div>`; },
  dove(){
    const s=this.s(), n=new Map(); for(const e of new Set(this.date('dove').map(o=>o.e))) if(e.p&&e.che!=='sciopero'){ const x=n.get(e.p)||{p:e.p,c:e.corto,G:postoDi(e.luogo).G,n:0}; x.n++; n.set(e.p,x); } if(s.dove&&!n.has(s.dove)) n.set(s.dove,{p:s.dove,c:s.dove,G:2,n:0});
    const l=[...n.values()].sort((a,b)=>a.c.localeCompare(b.c,'it')), gr=G=>l.filter(x=>x.G===G), T=x=>x.map(y=>this.tasto('dove',y.p,y.c,y.n,s.dove===y.p)).join(''), pochi=l.length<=12;
    return `<div class="chips">${this.tasto('dove','','Ovunque',null,!s.dove)}${T(pochi?l:gr(2))}</div>${pochi?'':[[1,'Teatri e locali più grandi'],[0,'Posti più piccoli']].map(([G,t])=>{ const x=gr(G), on=s['posti'+G]??x.some(y=>y.p===s.dove); return x.length?`<button class="apre" data-a="evposti" data-v="${G}" aria-expanded="${on}"><span>${t} <small>${x.length}</small></span>${ic('giu')}</button>${on?`<div class="chips">${T(x)}</div>`:''}`:''; }).join('')}`;
  },
  // ---- l'elenco. Se nei giorni c'è tanto: un cartello per giorno, e più avanti un cartello per mese. Se c'è poco, o si guarda un posto solo: il programma, mese per mese
  elenco(){
    const s=this.s(), l=this.date(), g=oggi(), giorni=[...new Set(l.map(o=>o.d))], n=this.quanti(l); this.chiavi=[]; if(!Citta.m?.l.length) return `<div class="foglio">${vuoto('giro',Citta.quando||!navigator.onLine?'Il calendario degli eventi non è ancora arrivato. Riprova quando c’è rete.':'Leggo il calendario degli eventi.')}</div>`;
    if(!n) return `<div class="foglio">${vuoto('biglietto',s.cerca?`Non trovo «${esc(s.cerca)}»${s.quando||s.cosa||s.dove?' con questi filtri':'. Prova a scriverne solo una parte'}.`:'Niente con questi filtri.')}${s.quando&&this.quanti(this.date('quando'))?`<button class="tasto pieno" data-a="evscegli" data-k="quando" data-v="">Guarda da oggi in poi</button>`:''}</div>`;
    const prog=s.dove||s.cerca||l.length/giorni.length<2, inizi=new Map(), righe=prog?l.filter(o=>{ if(o.e.nei||o.e.set) return true; if(!inizi.has(o.e)) inizi.set(o.e,o.d); return inizi.get(o.e)===o.d; }):l, gruppi=f=>{ const m=new Map(); for(const o of righe){ const k=f(o); m.has(k)?m.get(k).push(o):m.set(k,[o]); } return m; }, vicino=piuG(g,6), poche=righe.length<=12, unMese=/^\d{4}-\d\d$/.test(s.quando); let h='', prima=true, aperte=0, anno=g.slice(0,4);
    const apre=(k,def)=>{ const on=s.sez[k]??def; this.chiavi.push(k); if(on) aperte++; return on; }, dopo=()=>{ const x=prima||poche; prima=false; return x; };
    const perMese=(m,R,dentro,sotto)=>{ const on=apre(m,dopo()), q=this.quanti(R), an=m.slice(0,4)!==anno; anno=m.slice(0,4); return `<section class="mese-ev"><h2><button class="ct marrone" data-a="evsez" data-v="${m}" aria-expanded="${on}"><span>${Mai(fD(m+'-01',{month:'long',year:an?'numeric':undefined}))}${sotto?`<small>${sotto}</small>`:''}</span><small>${num(q)} ${q===1?'evento':'eventi'}</small>${ic('giu')}</button></h2>${on?dentro():''}</section>`; };
    if(prog&&(poche||s.quando)) h=`<ul class="lista">${righe.map(o=>this.riga(o,1)).join('')}</ul>`; else if(prog) for(const [m,R] of gruppi(o=>o.d.slice(0,7))){ h+=perMese(m,R,()=>`<ul class="lista">${R.map(o=>this.riga(o,1)).join('')}</ul>`); }
    else{
      const G=gruppi(o=>o.d), vicini=d=>d<=vicino||unMese||s.quando, vic=giorni.filter(vicini), M=new Map(); h+=vic.map(d=>this.giorno(d,G.get(d),apre(d,dopo()||d===g))).join(''); for(const d of giorni) if(!vicini(d)){ const m=d.slice(0,7); M.has(m)?M.get(m).push(d):M.set(m,[d]); }
      for(const [m,gm] of M) h+=perMese(m,gm.flatMap(d=>G.get(d)),()=>gm.map(d=>this.giorno(d,G.get(d),s.sez[d]??false)).join(''),+gm[0].slice(8)>7&&vic.some(d=>d.startsWith(m))?`dal ${+gm[0].slice(8)} in poi`:'');
    }
    const tante=this.chiavi.length>1; this.tutte=aperte>1||poche&&tante;
    return `<div class="conto"><span class="tenue">${num(n)} ${n===1?'evento':'eventi'}</span>${tante?`<button class="lega" data-a="evtutte" data-v="${this.tutte?0:1}">${this.tutte?'Chiudi tutto':'Apri tutto'}</button>`:''}</div>${h}`;
  },
  giorno(d,l,on){
    const g=oggi(), nome=d>piuG(g,1)?Mai(fD(d,{weekday:'long'})):giornoE(d), G=l.filter(o=>o.e.G), P=[...new Set([...G].sort((a,b)=>(b.e.che==='sciopero')-(a.e.che==='sciopero')||b.e.G-a.e.G).map(o=>o.e.che==='sciopero'?'Sciopero':o.e.che==='mio'||!o.e.indirizzo?o.e.titolo:o.e.corto))], tanti=this.quanti(l), resto=new Set(l.map(o=>o.e.p)).size-P.slice(0,3).length;
    return `<section class="foglio gdi${on?' aperto':''}"><h2><button data-a="evsez" data-v="${d}" aria-expanded="${on}"><span class="ct ${d<=g?'giallo':'marrone'} data">${+d.slice(8)}<small>${fD(d,{month:'short'}).slice(0,3)}</small></span><span class="c"><b>${nome}</b><span>${P.length?`${P.slice(0,3).map(esc).join(', ')}${resto>0?` e ${resto===1?'un altro posto':`altri\u00a0${resto}`}`:''}`:`${tanti} ${tanti===1?'evento in un posto piccolo':'eventi in posti piccoli'}`}</span></span>${ic('giu')}</button></h2>${on?this.righeDi(d,l):''}</section>`;
  },
  righeDi(d,l){
    const s=this.s(), via=l.filter(passato), vivi=l.filter(o=>!passato(o)), big=vivi.filter(o=>o.e.G), pic=vivi.filter(o=>!o.e.G), insieme=pic.length<=2||!big.length, ul=x=>x.length?`<ul>${x.map(o=>this.riga(o)).join('')}</ul>`:'', altri=(k,t,x)=>{ const on=s.sez[d+k]; return `<button class="apre" data-a="evsez" data-v="${d+k}" aria-expanded="${!!on}"><span>${t}</span>${ic('giu')}</button>${on?ul(x):''}`; };
    return ul(insieme?vivi:big)+(insieme?'':altri('p',`Altri ${pic.length} in posti più piccoli`,pic))+(via.length?altri('f',via.length===1?'Uno già finito':`${via.length} già finiti`,via):'');
  },
  riga(o,prog){
    const {e,d,ora}=o, us=esce(o), s=this.s(), piu=!e.nei&&!e.set&&e.al>e.dal, quando=[prog?giornoE(d,1).split(' ')[0].replace(',',''):'',ora?`${prog?'inizio':'inizia alle'} ${ora}`:e.che==='sport'?'orario da confermare':'',prog&&us&&ora?`uscita verso le ${us}`:prog&&us?`uscita ${us}`:'',piu?`fino ${e.al===oggi()?'a oggi':'al '+fD(e.al,{day:'numeric',month:'long'})}`:''].filter(Boolean).join(', ');
    return `<li><button class="ev" data-a="evento" data-v="${e.k}|${d}|${ora}">${prog?`<span class="ct ${d<=oggi()?'giallo':'marrone'} data">${+d.slice(8)}<small>${fD(d,{month:'short'}).slice(0,3)}</small></span>`:`<span class="es">${ic(e.icona)}${us?`<b class="cifra">${us}</b><small>uscita</small>`:''}</span>`}<span class="c"><b>${esc(e.titolo)}</b>${e.p&&!s.dove&&e.che!=='sciopero'?`<span>${esc(e.p)}</span>`:''}${quando?`<span class="tenue">${Mai(quando)}</span>`:''}${e.righe?`<span class="tenue due-righe">${esc(e.righe.join('. '))}</span>`:''}</span></button></li>`;
  },
  pagina(){
    const s=this.s(), L=this.L=this.largo(), campo=`<div class="campo cerca-ev"${s.campo||s.cerca||L?'':' hidden'}><input type="search" id="ev-cerca" data-a="evcampo" value="${esc(s.cerca)}" placeholder="Un nome o un posto" aria-label="Cerca un nome o un posto" autocomplete="off" enterkeyhint="search"></div>`;
    return portale('Eventi','marrone','biglietto',L?'':`<button class="tasto quadro" data-a="evcerca" aria-expanded="${!!(s.campo||s.cerca)}" aria-label="Cerca un nome o un posto">${ic('lente')}</button>`)+`<div class="corpo eventi${L?' due-col':''}"><div class="lati"><div>${campo}<div class="filtri" id="ev-filtri">${this.filtri()}</div></div><div><div id="ev-elenco">${this.elenco()}</div>
    <button class="tasto pieno" style="margin-top:1rem" data-a="eventomio">${ic('piu')}Aggiungi un evento</button><p class="tenue piccolo">L’ora di uscita quasi sempre è una stima, e i programmi possono cambiare all’ultimo. Fonti: i siti di Scala, Arcimboldi, Piccolo, Elfo Puccini, Franco Parenti, Lirico, Nazionale, Manzoni, Dal Verme, Repower, Menotti, Blue Note, Unipol Forum, Unipol Dome, Olimpia, Powervolley e Allianz MiCo; Eventi in Bus, mentelocale.it, ESPN, Regione Lombardia, Ministero dei Trasporti.</p></div></div>`;
  },
  // si ridisegnano solo cartelli ed elenco: il campo di ricerca non perde il cursore
  rifai(fuoco){ const f=$('#ev-filtri'), e=$('#ev-elenco'); if(!e) return; f.innerHTML=this.filtri(); e.innerHTML=this.elenco(); if(fuoco) $(fuoco,$('main'))?.focus({preventScroll:true}); },
  vaiA(x){ V.ev={...this.nuovo(),...x}; V.evTieni=true; chiudi(); if(pagina==='eventi') disegna(true); else location.hash='eventi'; }
};
addEventListener('resize',()=>{ if(io&&pagina==='eventi'&&Eventi.L!==Eventi.largo()) disegna(); });
let tCerca; document.addEventListener('input',e=>{ if(e.target.id!=='ev-cerca') return; clearTimeout(tCerca); tCerca=setTimeout(()=>{ const s=Eventi.s(); s.cerca=e.target.value.trim(); s.sez={}; Eventi.rifai(); },180); });
document.addEventListener('keydown',e=>{ if(e.target.id==='ev-cerca'&&e.key==='Enter') e.target.blur(); });
const azioniEventi={
  evapri(k){ const s=Eventi.s(); s.cassetto=s.cassetto===k?'':k; Eventi.rifai(`[data-a=evapri][data-v=${k}]`); },
  evscegli(v,b){ const s=Eventi.s(), k=b.dataset.k; s[k]=v; s.sez={}; if(!Eventi.L) s.cassetto=''; Eventi.rifai(Eventi.L?`[data-a=evscegli][data-k=${k}][data-v="${CSS.escape(v)}"]`:`[data-a=evapri][data-v=${k}]`); const y=$('#ev-filtri').getBoundingClientRect().top; if(y<0) scrollBy({top:y-12,behavior:'instant'}); },
  evtogli(){ const s=Eventi.s(), m=s.mese; V.ev={...Eventi.nuovo(),mese:m}; const i=$('#ev-cerca'); if(i){ i.value=''; if(!Eventi.L) i.parentElement.hidden=true; } $('[data-a=evcerca]')?.setAttribute('aria-expanded','false'); Eventi.rifai('[data-a=evapri]'); scrollTo({top:0,behavior:'instant'}); },
  evmese(n){ const s=Eventi.s(); s.mese=spostaMese(s.mese,+n); Eventi.rifai(`[data-a=evmese][data-v="${n}"]`); },
  evposti(G,b){ Eventi.s()['posti'+G]=b.getAttribute('aria-expanded')!=='true'; Eventi.rifai(`[data-a=evposti][data-v="${G}"]`); },
  evsez(k,b){ const s=Eventi.s(), on=b.getAttribute('aria-expanded')!=='true', y=b.getBoundingClientRect().top; s.sez[k]=on; Eventi.rifai(); const n=$(`[data-a=evsez][data-v="${k}"]`); if(!n) return; n.focus({preventScroll:true}); const z=n.getBoundingClientRect().top; if(on){ scrollBy({top:z-y,behavior:'instant'}); n.closest('section')?.classList.add('appena'); } else if(z<0) scrollBy({top:z-8,behavior:'instant'}); },
  evtutte(v){ const s=Eventi.s(); for(const k of Eventi.chiavi) s.sez[k]=v==='1'; Eventi.rifai('[data-a=evtutte]'); },
  evcerca(){ const c=$('.cerca-ev'), i=$('#ev-cerca'), s=Eventi.s(); s.campo=c.hidden; c.hidden=!s.campo; $('[data-a=evcerca]').setAttribute('aria-expanded',s.campo); if(s.campo) i.focus(); else if(s.cerca){ s.cerca=i.value=''; Eventi.rifai(); } },
  citta(){ location.hash='eventi'; },
  // la scheda di un evento: da qui ci si fa portare, o si guarda che altro c'è nello stesso posto
  evento(v){
    const [k,giorno,ora0]=v.split('|'), e=Citta.una(k); if(!e) return avvisa('Questo evento non c’è più'); const o={e,d:giorno||oggi(),ora:ora0||''}, us=esce(o), sc=e.che==='sciopero', piu=!e.nei&&!e.set&&e.al>e.dal, date=[...new Set(e.date.map(x=>x[0]))].filter(d=>d!==o.d&&d>=oggi()), posto=e.p&&!sc?new Set(Citta.m.l.filter(x=>x.p===e.p&&x!==e)).size:0, cerca=!o.ora&&!sc&&e.che!=='mio'&&e.che!=='fiera'||e.che==='fiera'&&e.via;
    // «Ricordamelo»: una nota nel calendario, sempre la stessa per lo stesso evento, così non si doppia
    const giornoR=piu&&e.dal<=oggi()&&!giorno?oggi():o.d, idR=`ev-${k}-${giornoR}`, testoR=()=>Dati.una('note',idR)?`${ic('ok')}È nel calendario. Togli`:`${ic('cal')}Ricordamelo`, dopo=us&&us<'05:00';
    const link=e.via&&/^https:/.test(e.via)?e.via:'https://www.google.com/search?q='+encodeURIComponent(`${e.titolo} ${e.p} Milano orario`), riga=(i,t)=>`<div>${ic(i)}<span>${t}</span></div>`;
    apri(`${testaS(esc(e.titolo),sc?'rosso':'marrone',e.icona)}<div class="dentro scheda-ev">${e.titolo!==pulito(e.nome)?`<p style="margin-top:0">${esc(e.nome)}</p>`:''}<div class="foglio riparto">${riga('cal',`<b>${piu?(e.dal<=oggi()?`Fino al ${fD(e.al,{day:'numeric',month:'long'})}`:`Dal ${fD(e.dal,{day:'numeric',month:e.dal.slice(0,7)===e.al.slice(0,7)?undefined:'long'})} al ${fD(e.al,{day:'numeric',month:'long'})}`):o.d===oggi()?'Oggi, '+fD(o.d):o.d===piuG(oggi(),1)?'Domani, '+fD(o.d):Mai(fD(o.d))}</b>`)}${e.p&&!sc?riga('mappa',esc(e.p)+(e.nota&&e.che!=='mio'?`<br><span class="tenue">${esc(e.nota)}</span>`:'')):''}${o.ora||us||e.che==='sport'?riga('orologio',[o.ora?`Inizio alle ${o.ora}`:e.che==='sport'?'Orario da confermare':'',us?`<b>${us==='23-24'?'Di solito si esce fra le 23 e mezzanotte':`Uscita verso le ${us}`}</b>`:''].filter(Boolean).join('<br>')):''}${e.che==='mio'&&e.nota?riga('ok',esc(e.nota)):''}</div>
    ${sc?`<div class="foglio">${e.righe.map(r=>`<p>${esc(r)}</p>`).join('')}</div>`:''}${e.indirizzo?`<a class="piu" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(e.indirizzo)}&travelmode=driving">${ic('dove')}Portami lì</a>`:''}
    ${date.length?`<p><b>Altre date</b><br>${date.slice(0,6).map(d=>giornoE(d)).join(', ')}${date.length>6?` e altre ${date.length-6}, fino al ${fD(date.at(-1),{day:'numeric',month:'long'})}`:''}</p>`:''}
    ${cerca?`<a class="tasto pieno" target="_blank" rel="noopener" href="${esc(link)}">${ic('orologio')}${e.che==='fiera'?'Vedi il sito':e.via?'Guarda l’orario sul sito':'Cerca l’orario'}</a>`:''}${passato(o)||giornoR<oggi()?'':`<button class="tasto pieno" data-s="ricorda" aria-pressed="${!!Dati.una('note',idR)}">${testoR()}</button>`}${posto?`<button class="tasto pieno" data-s="posto">${ic('biglietto')}${posto===1?'Un altro evento':`Altri ${num(posto)} eventi`} qui</button>`:''}${e.che==='mio'?`<button class="tasto pieno" data-s="modifica">${ic('cal')}Modifica</button>`:''}${pagina==='eventi'?'':`<button class="tasto pieno" data-s="tutti">${ic('biglietto')}Tutti gli eventi</button>`}</div>`,
    {ricorda:async()=>{ const b=$('[data-s=ricorda]',D()); if(Dati.una('note',idR)){ await Dati.elimina('note',idR); avvisa('Tolto dal calendario'); } else { await Dati.salva('note',{id:idR,giorno:giornoR,ora:/^\d\d:\d\d$/.test(us)&&!dopo?us:o.ora||null,fatto:false,testo:sc||e.che==='fiera'||e.che==='mio'?[e.titolo,sc?'':e.p].filter(Boolean).join(', '):`${e.titolo}, ${e.p||e.luogo}${us==='23-24'?': uscita fra le 23 e mezzanotte':us?dopo?`: uscita verso le ${us}`:': uscita':''}`}); avvisa(giornoR===oggi()?'Lo trovi in Oggi':`Te lo ricordo ${fD(giornoR)}`); } if(b){ b.innerHTML=testoR(); b.setAttribute('aria-pressed',!!Dati.una('note',idR)); } },
    posto:()=>Eventi.vaiA({dove:e.p}),tutti:()=>Eventi.vaiA({}),modifica:()=>{ chiudi(); setTimeout(()=>Az.eventomio(e.id),0); }});
  }
};
