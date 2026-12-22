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
      const servono=data.filter(r=>r.aggiornato!==this.d[r.chiave]?.aggiornato&&r.chiave!=='giro').map(r=>r.chiave), pieni=servono.length?await sb.from('dati_pubblici').select('chiave,valore').in('chiave',servono):{data:[]}; if(pieni.error) throw pieni.error;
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
  partite(){ const S={'uefa.champions':', Champions League','uefa.europa':', Europa League','uefa.europa.conf':', Conference League','ita.coppa_italia':', Coppa Italia'}; return this.v('partite').map(p=>({che:'partita',icona:'palla',dal:p.dal,al:p.dal,ora:p.ora,nome:p.nome.replace('Inter Milan','Inter').replace('AS Roma','Roma'),dove:'San Siro'+(S[p.gara]||''),lat:45.4781,lng:9.1240,nota:p.ora?`Uscita verso le ${piuMin(p.ora,115)}`:'Orario da confermare'})); },
  concerti(){ return this.v('concerti').map(c=>({che:'concerto',icona:'musica',dal:c.dal,al:c.dal,nome:c.nome,dove:c.luogo,nota:'I concerti di solito finiscono fra le 23 e mezzanotte'})); },
  tutti(){
    const g=oggi(), miei=Dati.righe('eventi').map(e=>({che:'mio',id:e.id,icona:'stella',dal:e.dal,al:e.al||e.dal,ora:e.ora?.slice(0,5),nome:e.nome,dove:e.luogo||'',nota:e.nota||''})), fiere=this.v('fiere').map(f=>({che:'fiera',icona:'fiera',...f,dove:f.luogo}));
    return [...this.scioperi(),...this.partite(),...this.concerti(),...fiere,...miei].filter(e=>e.al>=g).sort((a,b)=>(a.dal<g?g:a.dal)<(b.dal<g?g:b.dal)?-1:(a.dal<g?g:a.dal)>(b.dal<g?g:b.dal)?1:(a.che==='sciopero'?0:1)-(b.che==='sciopero'?0:1)||(a.ora||'')<(b.ora||'')&&-1||1);
  },
  entro(n){ const f=piuG(oggi(),n); return this.tutti().filter(e=>e.dal<=f); },
  // fonti che non rispondono da almeno due controlli di fila
  rotte(){ return Object.values(this.d||{}).filter(r=>r.falliti>=2&&FONTI[r.chiave]).concat(this.fiereDaRifare()?[{chiave:'fiere',falliti:2}]:[]); },
  fiereDaRifare(){ const f=this.v('fiere'); return f.length>0&&f.every(x=>x.al<piuG(oggi(),30)); }
};
const FONTI={treni:'Treni in arrivo (RFI)',orio:'Voli di Orio al Serio',radar:'Voli di Linate e Malpensa',scioperi:'Scioperi (Ministero dei Trasporti)',partite:'Partite a San Siro (ESPN)',concerti:'Concerti (Unipol Dome, Unipol Forum, Eventi in Bus)',fiere:'Fiere (Regione Lombardia)',benzina:'Prezzi della benzina (Ministero delle Imprese)',posteggi:'Posteggi taxi (OpenStreetMap)',bagni:'Bagni pubblici (Comune e OpenStreetMap)'};
const pulito=s=>String(s||'').replace(/\s+/g,' ').trim();
const nomeAzienda=s=>{ s=pulito(s).replace(/ITA['’](?=\s|$)/g,'ITÀ').replace(/^PERSONALE\s+(SOC\.?\s+|SOCIETA['’]?\s+)?/i,''); const SIGLE=/^(ENAV|ATM|SEA|RFI|NTV|FS|TPL|SACBO|APT|GTT)$/; return s===s.toUpperCase()?s.split(' ').map((w,i)=>SIGLE.test(w)?(w==='APT'?'aeroporto':w):/^(LINATE|MALPENSA|MILANO|BERGAMO|ORIO|LOMBARDIA|TRENORD|TRENITALIA|ITALO|TECHNO|SKY)$/.test(w)?w[0]+w.slice(1).toLowerCase():i?w.toLowerCase():w[0]+w.slice(1).toLowerCase()).join(' '):s; };
const piuMin=(o,n)=>{ const m=(+o.slice(0,2)*60+ +o.slice(3,5)+n)%1440; return due(Math.floor(m/60))+':'+due(m%60); };
const quandoE=e=>{ const g=oggi(), gio=s=>s===g?'oggi':s===piuG(g,1)?'domani':fD(s,{weekday:'short',day:'numeric',month:'short'}); return Mai(e.al>e.dal?(e.dal<=g?`fino a ${gio(e.al)}`:`${gio(e.dal)} - ${fD(e.al,{day:'numeric',month:'short'})}`):gio(e.dal))+(e.ora?`, ore ${e.ora}`:''); };
const rigaEvento=(e,k,tutto)=>{ const c=`${ic(e.icona)}<span class="c"><b>${esc(e.nome)}</b>${quandoE(e)}${e.dove?`<br><span class="tenue">${esc(e.dove)}</span>`:''}${e.nota?`<br><span class="tenue">${esc(e.nota)}</span>`:''}${tutto&&e.righe?`<br><span class="tenue">${e.righe.map(esc).join('<br>')}</span>`:''}</span>`; return e.che==='mio'&&tutto?`<button class="voce" data-s="evento" data-v="${e.id}">${c}${ic('dx')}</button>`:tutto?`<div class="voce">${c}</div>`:`<button class="voce" data-a="citta">${c}</button>`; };
// se non ci sta tutto: prima quello che c'è oggi (le fiere per ultime), poi gli scioperi, poi il resto in ordine di giorno
function inCitta(giorni,max){ const g=oggi(), peso=e=>e.che==='fiera'?3:e.dal<=g?0:e.che==='sciopero'?1:2, l=Citta.entro(giorni), r=l.map((e,i)=>[peso(e),i,e]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,max).map(x=>x[2]); return l.filter(e=>r.includes(e)); }
const TIPI_CITTA=[['','Tutto'],['concerto','Concerti'],['partita','Partite'],['fiera','Fiere'],['sciopero','Scioperi']];
function vediCitta(tipo=''){
  // tutto insieme si ferma a un mese e mezzo; scegliendo un tipo si vede l'anno intero, mese per mese
  const g=oggi(), l=Citta.tutti().filter(e=>!tipo||e.che===tipo||tipo==='concerto'&&e.che==='mio'), mesi=[...new Set(l.filter(e=>e.dal>piuG(g,6)).map(e=>e.dal.slice(0,7)))], gruppi=[['Questa settimana',e=>e.dal<=piuG(g,6)],...(tipo?mesi.map(m=>[Mai(fD(m+'-01',{month:'long',year:'numeric'})),e=>e.dal>piuG(g,6)&&e.dal.startsWith(m)]):[['Più avanti',e=>e.dal>piuG(g,6)&&e.dal<=piuG(g,45)]])];
  apri(`${testaS('In città','marrone','stella')}<div class="dentro"><button class="piu" style="margin-top:0" data-s="evento">${ic('piu')}Aggiungi un evento</button><div class="chips">${TIPI_CITTA.map(([k,t])=>`<button type="button" class="tasto" data-s="tipo" data-v="${k}" aria-pressed="${k===tipo}">${t}</button>`).join('')}</div>${gruppi.map(([t,f])=>{ const x=l.filter(f); return x.length?`<h2>${t}</h2><ul class="lista">${x.map(e=>`<li>${rigaEvento(e,0,true)}</li>`).join('')}</ul>`:''; }).join('')||vuoto('stella','Niente in programma nei prossimi giorni.')}<p class="tenue piccolo">Scioperi: Ministero dei Trasporti. Partite: ESPN. Concerti: Unipol Dome, Unipol Forum ed Eventi in Bus, per Dome, Forum, stadio e i due ippodromi. Fiere: Regione Lombardia. Scioperi e concerti possono cambiare all’ultimo. Quello che manca puoi aggiungerlo tu.</p></div>`,{tipo:k=>{ vediCitta(k); D().scrollTop=0; $(`[data-s=tipo][data-v="${k}"]`,D())?.focus({preventScroll:true}); },evento:id=>{ chiudi(); setTimeout(()=>Az.evento(id),0); }});
}
// ---- mappa: posti già pronti, da accendere e spegnere
const STRATI={posteggi:['Posteggi taxi','auto','b'],bagni:['Bagni pubblici','wc','r'],benzina:['Benzina','benzina','v']};
const accesi=()=>Dati.mio('strati',['posteggi']);
const puntiBenzina=()=>(Citta.v('benzina').l||[]).map(p=>({che:'benzina',lat:p[0],lng:p[1],prezzo:p[2],nome:p[3],nota:p[4],del:p[5]}));
const puntiDi=k=>k==='benzina'?puntiBenzina():Citta.v(k).map(p=>({che:k,lat:p[0],lng:p[1],nome:p[2]?pulito(p[2].replace(/^posteggio\s+taxi\s*/i,''))||STRATI[k][0]:k==='bagni'?'Bagno pubblico':'Posteggio taxi',nota:k==='bagni'?p[3]:'',tel:k==='posteggi'?p[3]:''}));
const prezzo=n=>n.toFixed(3).replace('.',',');
let strato=null;
function mostraStrati(){
  if(!carta) return; const on=accesi(), z=carta.getZoom(), dentro=carta.getBounds().pad(.1), c=carta.getCenter(); strato??=L.layerGroup(); strato.addTo(carta); strato.clearLayers();
  $('#strati').innerHTML=Object.entries(STRATI).map(([k,[t,i]])=>`<button class="tasto" data-a="strato" data-v="${k}" aria-pressed="${on.includes(k)}">${ic(i)}${t}</button>`).join('');
  const qui=Dove.pos||{lat:c.lat,lng:c.lng}, km=p=>L.latLng(qui.lat,qui.lng).distanceTo([p.lat,p.lng])/1000; let lontano=false;
  for(const k of on){ const l=puntiDi(k).filter(p=>dentro.contains([p.lat,p.lng])).map(p=>({...p,d:carta.distance(c,[p.lat,p.lng])})).sort((a,b)=>a.d-b.d); if(z<12){ lontano=true; continue; } const eco=k==='benzina'?l.map(p=>p.prezzo).sort()[Math.floor(l.length*.2)]:0;
    for(const p of l.slice(0,120)) L.marker([p.lat,p.lng],{icon:k==='benzina'?L.divIcon({className:'segno prezzo'+(p.prezzo<=eco?' v':''),html:prezzo(p.prezzo),iconSize:[52,28],iconAnchor:[26,14]}):L.divIcon({className:'segno piccolo-s '+STRATI[k][2],html:ic(STRATI[k][1]),iconSize:[30,30],iconAnchor:[15,15]}),title:p.nome,alt:p.nome,zIndexOffset:-500}).on('click',()=>vediPunto(p)).addTo(strato); }
  const b=on.includes('benzina')?puntiBenzina().map(p=>({...p,d:km(p)})).filter(p=>p.d<5).sort((a,b)=>a.prezzo-b.prezzo||a.d-b.d).slice(0,5):[]; V.eco=b;
  $('#economici').innerHTML=(lontano?'<p class="tenue piccolo">Avvicina la mappa per vedere i posti.</p>':'')+(b.length?`<h2>Benzina più economica ${Dove.pos?'vicino a te':'in questa zona'}</h2><div class="palo">${b.map((p,i)=>`<button class="fr verde ${aOvest(p)?'sin':''}" data-a="eco" data-v="${i}"><i></i>${ic('benzina')}<span>${prezzo(p.prezzo)} €<small>${esc(p.nome)}, ${esc(p.nota)}</small></span><span class="km">${num(p.d,p.d<10?1:0)}</span></button>`).join('')}</div>`:'');
}
function vediPunto(p){
  const [t,i,cl]=STRATI[p.che], tel=(p.tel||'').split(';')[0].trim();
  apri(`${testaS(esc(p.nome),cl==='r'?'marrone':cl==='v'?'verde':'blu',i)}<div class="dentro">${p.prezzo?`<p><span class="cifra" style="font-size:2.2rem">${prezzo(p.prezzo)} €</span><br>al litro, benzina self</p><p class="tenue">${esc(p.nota)}<br>Prezzo comunicato dal gestore il ${fD(p.del,{day:'numeric',month:'long'})}.</p>`:`<p class="tenue">${p.nome===t?'':t+(p.nota?', ':'')}${esc(p.nota)}</p>${p.che==='bagni'?'<p class="tenue piccolo">Elenco del Comune del 2019 e di OpenStreetMap: qualche bagno può essere chiuso o spostato.</p>':''}`}${tel?`<a class="ct telefono" style="margin:0 0 .8rem" href="tel:${esc(tel.replace(/[^\d+]/g,''))}"><span>${ic('tel')}</span><span><b>Colonnina</b><br><strong>${esc(tel.replace(/^\+39\s*/,''))}</strong></span></a>`:''}<a class="piu" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=driving">${ic('dove')}Portami lì</a><button class="tasto pieno" data-s="tieni">${ic('piu')}Salvalo fra i tuoi posti</button></div>`,{tieni:()=>{ chiudi(); setTimeout(()=>Az.luogo(null,{lat:p.lat,lng:p.lng,nome:p.nome,tipo:p.che==='bagni'?'Bagno':p.che==='benzina'?'Distributore':'Posteggio taxi',indirizzo:p.che==='benzina'?p.nota:null}),0); }});
}
