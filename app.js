// Il taxi di Papà: schermate
'use strict';
const VERSIONE='2.6';
const $=(s,e=document)=>e.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P={velato:'<path d="M8.500 20a3.500 3.500 0 0 1 0-7 4.700 4.700 0 0 1 9-.600 3.800 3.800 0 0 1 .200 7.600zM5.800 11.200A4 4 0 1 1 12.700 7.600M9.300 1.500V2.500M2.500 8.300H3.500M4.500 3.500L5.200 4.200M14.100 3.500L13.400 4.200"/>',nuvola:'<path d="M7 18.500a4.300 4.300 0 0 1 0-8.600 5.700 5.700 0 0 1 10.900 1.400 3.600 3.600 0 0 1-.400 7.200z"/>',nebbia:'<path d="M6.500 12.500a3.700 3.700 0 0 1 .500-7.400 5.300 5.300 0 0 1 10.100 1.300A3.200 3.200 0 0 1 17.500 12.500M3.500 16.500h13M7 20.500h13.500"/>',neve:'<path d="M7 14a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17 14M8 17.500h.1M12 17.500h.1M16 17.500h.1M10 21h.1M14 21h.1"/>',temporale:'<path d="M7 14.500a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17 14.500M12.700 11.500l-2.700 5h4l-2.700 5"/>',casa:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',euro:'<path d="M18 6a7 7 0 1 0 0 12M4 10.500h9M4 13.500h9"/>',dove:'<path d="M12 21V4M12 5h7l2.500 2.500L19 10h-7M12 11H5l-2.500 2.500L5 16h7M9 21h6"/>',mappa:'<path d="M12 21s7-6.500 7-12A7 7 0 0 0 5 9c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>',altro:'<path d="M4 6h16M4 12h16M4 18h16"/>',benzina:'<path d="M4 21V4h9v17M3 21h11M6.500 8h4M13 12h2a2 2 0 0 1 2 2v3a1.500 1.500 0 0 0 3 0V9l-3-3"/>',km:'<path d="M4 18a9 9 0 1 1 16 0M12 14l4-5"/><circle cx="12" cy="14" r="1.300"/>',cal:'<path d="M4 5h16v16H4zM4 10h16M8 3v4M16 3v4"/>',radio:'<path d="M5 21V8l12-4M5 8h14v13H5M8 12h8M8 16h.1M12 16h.1"/>',auto:'<path d="M3 17v-4l2.500-6h13L21 13v4zM3 13h18M9 7V4.500h6V7M5 17v2.500M19 17v2.500"/>',treno:'<path d="M6 3h12v13H6zM6 10h12M9 13.300h.1M15 13.300h.1M8 16l-3 5M16 16l3 5M7 19h10"/>',aereo:'<path d="M12 3c1 0 1.500 1.200 1.500 3v3.500L21 14v2l-7.500-2.300V18l2.500 2v1l-4-1-4 1v-1l2.500-2v-4.300L3 16v-2l7.500-4.500V6c0-1.800.5-3 1.500-3z"/>',piu:'<path d="M12 5v14M5 12h14"/>',ok:'<path d="M4 12.500l5 5L20 6.500"/>',cuore:'<path d="M12 20s-8-5-8-11a4.500 4.500 0 0 1 8-2.500A4.500 4.500 0 0 1 20 9c0 6-8 11-8 11z"/>',sx:'<path d="M15 5l-7 7 7 7"/>',dx:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',orologio:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',imp:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',carta:'<path d="M3 6h18v13H3zM3 10.500h18M6 15.500h4"/>',contanti:'<path d="M2.500 7h19v11h-19z"/><circle cx="12" cy="12.500" r="2.500"/><path d="M6 12.500h.1M18 12.500h.1"/>',buono:'<path d="M3 7h18v3.500a2 2 0 0 0 0 4V18H3v-3.500a2 2 0 0 0 0-4zM14 7v11"/>',chiave:'<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.500 2.700 1.800 1.800 2.700-2.500a4.500 4.500 0 0 1-6 5.500L8 20.500 4.500 17l7.500-7.500a4.500 4.500 0 0 1 2.500-3z"/>',wc:'<path d="M6 4h10v7H6zM5 11h14c0 4-2.500 6-5 6.500V21H9v-3.500C7 17 5 15 5 11z"/>',bar:'<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.500a2 2 0 0 1 0 5H17M8 5V3M12 5V3"/>',cibo:'<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.500 1.500-3.500 4-3.500 9H17"/>',gps:'<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',cell:'<path d="M7 2.500h10v19H7zM10.500 18.500h3"/>',tel:'<path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',giro:'<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',pioggia:'<path d="M7 15a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17 15M8 18l-1 3M12.500 18l-1 3M17 18l-1 3"/>',sole:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',luna:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',foto:'<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4z"/><circle cx="12" cy="13" r="3.500"/>',scarica:'<path d="M12 3v12M7 10.500l5 5 5-5M4 20h16"/>'};
Object.assign(P,{occhio:'<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',chiuso:'<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12zM4 20L20 4"/><circle cx="12" cy="12" r="3"/>'});
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
// ---- formati
const due=n=>String(n).padStart(2,'0'), gg=d=>`${d.getFullYear()}-${due(d.getMonth()+1)}-${due(d.getDate())}`, daG=s=>new Date(s+'T12:00:00'), oggi=()=>gg(new Date());
const oraDi=d=>due(d.getHours())+':'+due(d.getMinutes()), piuG=(s,n)=>{const d=daG(s);d.setDate(d.getDate()+n);return gg(d)}, piuM=(s,n)=>{const d=daG(s),g=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(g,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return gg(d)};
const fD=(s,o)=>daG(s).toLocaleDateString('it-IT',o||{weekday:'long',day:'numeric',month:'long'}), fDc=s=>fD(s,{day:'numeric',month:'short',year:'numeric'}), giorniA=s=>Math.round((daG(s)-daG(oggi()))/864e5), Mai=s=>s.charAt(0).toUpperCase()+s.slice(1);
// Turno di notte: fino alle 5 si resta nella giornata di lavoro del giorno prima. La giornata resta scritta nella corsa.
const notte=()=>!!io&&Dati.imp('notte','no')==='si', lavor=d=>gg(notte()&&d.getHours()<5?daG(piuG(gg(d),-1)):d), oggiL=()=>lavor(new Date()), gC=r=>r.giornata||gg(new Date(r.quando));
const eur=n=>'€ '+(+n||0).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'}), num=(n,d=0)=>(+n).toLocaleString('it-IT',{maximumFractionDigits:d,useGrouping:'always'});
const leggiN=(s,intero)=>{ s=String(s??'').replace(/[€\s']/g,''); if(!s) return null; if(s.includes(',')) s=s.replace(/\./g,'').replace(',','.'); else if(intero||/^\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,''); if(!/^\d+(\.\d+)?$/.test(s)) return NaN; return intero?Math.round(+s):Math.round(+s*100)/100; };
const METODI={contanti:['Contanti','contanti'],carta:['Carta','carta'],buono:['Buono radiotaxi','buono'],app:['App radiotaxi','cell']};
const MCOL={contanti:'verde',carta:'',buono:'bianco',app:'giallo'};
const TIPI={Bagno:'wc',Bar:'bar',Ristorante:'cibo',Radiotaxi:'radio','Posteggio taxi':'auto',Distributore:'benzina',Officina:'chiave',Altro:'mappa'};
const SEZ=[['oggi','Oggi','casa'],['incassi','Incassi','euro'],['dove','Dove','dove'],['mappa','Mappa','mappa'],['altro','Altro','altro'],['rifornimenti','Rifornimenti','benzina'],['chilometri','Chilometri','km'],['calendario','Calendario','cal'],['radiotaxi','Radiotaxi','radio'],['veicolo','Veicolo','auto'],['esporta','Esporta in Excel','scarica'],['impostazioni','Impostazioni','imp']];
const V={vedo:false,per:'giorno',data:oggi(),cal:oggi().slice(0,7),giorno:oggi(),tipo:'',veic:'interventi',treni:'tutti',meteo:null,esito:'',pronto:null,preparo:false};
let pagina='oggi', io=null, carta=null, segni=null;
const vuoto=(i,t)=>`<div class="vuoto">${ic(i)}<p>${t}</p></div>`;
const portale=(t,c,i,extra='')=>`<header class="portale">${cielo({trave:1})}<div class="ct ${c}">${i?ic(i):''}<h1 tabindex="-1">${t}</h1>${extra}</div></header>`;
const asfalto=(t,extra='')=>`<header class="asfalto"><div><h1 tabindex="-1">${t}</h1>${extra}</div></header>`;
const testa=(t,c,i)=>portale(t,c,i)+'<div class="corpo">', strada=(t,extra,poi='<div class="corpo">')=>asfalto(t,extra)+poi;
const quadro=k=>`<span class="qd m-${k}">${ic(METODI[k][1])}</span>`;
const statoSync=()=>{ const n=Dati.inCoda(); return Dati.stato==='offline'?`<span class="stato">${ic('orologio')}Senza rete${n?`: ${n} da inviare`:''}</span>`:Dati.stato==='errore'?`<span class="stato rit">${ic('giro')}Salvato qui, invio da riprovare</span>`:`<span class="stato">${ic('ok')}${n?'Sto salvando':'Tutto salvato'}</span>`; };
// ---- avvisi
let tAvv; function avvisa(t,azione,etich='Annulla',ms){ const a=$('#avviso'); a.innerHTML=`<span>${esc(t)}</span>${azione?`<button>${etich}</button>`:''}`; a.classList.add('su'); clearTimeout(tAvv); tAvv=setTimeout(()=>a.classList.remove('su'),ms||(azione?7000:3000)); if(azione) a.querySelector('button').onclick=()=>{a.classList.remove('su');azione();}; }
// ---- schede (finestre dal basso)
const D=()=>$('#scheda'); let suAzione=null;
function apri(html,azioni){ suAzione=azioni||{}; D().innerHTML=html; if(!D().open) D().showModal(); D().scrollTop=0; const f=D().querySelector('[data-fuoco]'); if(f) f.focus(); else D().querySelector('h1')?.focus(); }
const chiudi=()=>D().open&&D().close();
const chiudiX=()=>`<button type="button" class="tasto quadro" data-s="chiudi" aria-label="Chiudi">${ic('x')}</button>`;
const testaS=(t,c='blu',i='')=>portale(t,c,i,chiudiX());
/* modulo: campi [chiave, etichetta, tipo, extra] ; tipi: importo numero intero data ora testo area scelta si lista */
function campo([k,et,tipo,ex={}],v){
  const val=v[k]??'', n=`name="${k}"`, f=ex.fuoco?'data-fuoco':'';
  if(tipo==='area') return `<label class="campo">${et}<textarea ${n} ${f} maxlength="1000">${esc(val)}</textarea></label>`;
  if(tipo==='scelta') return `<fieldset><legend>${et}</legend><div class="chips">${ex.voci.map(x=>{const [a,b]=Array.isArray(x)?x:[x,x];return `<label><input type="radio" ${n} value="${esc(a)}" ${String(val)===String(a)?'checked':''}><span class="tasto">${esc(b)}</span></label>`}).join('')}</div></fieldset>`;
  if(tipo==='si') return `<fieldset><legend>${et}</legend><div class="chips">${[['1','Sì'],['0','No']].map(([a,b])=>`<label style="flex:1"><input type="radio" ${n} value="${a}" ${(!!val)===(a==='1')?'checked':''}><span class="tasto pieno">${b}</span></label>`).join('')}</div></fieldset>`;
  const m={importo:'type="text" inputmode="decimal" placeholder="0,00"',numero:'type="text" inputmode="decimal"',intero:'type="text" inputmode="numeric"',data:'type="date"',ora:'type="time"',tel:'type="tel"',testo:'type="text" maxlength="200"'}[tipo];
  const x=(tipo==='importo'||tipo==='numero')&&val!==''?String(val).replace('.',','):val;
  return `<label class="campo ${ex.grande?'centro':''}">${et}<input ${m} ${n} ${f} class="${ex.grande?'importo':''}" value="${esc(x)}" autocomplete="off" ${ex.voci?`list="l-${k}"`:''}>${ex.voci?`<datalist id="l-${k}">${ex.voci.map(o=>`<option>${esc(o)}</option>`).join('')}</datalist>`:''}${ex.nota?`<small>${ex.nota}</small>`:''}</label>`;
}
function modulo({titolo,stile=['blu',''],testata,classe='',campi,val={},salva,elimina,prima='',etich='Salva',pronto}){
  const piatti=campi.flatMap(c=>Array.isArray(c[0])?c:[c]);
  apri(`<form novalidate class="${classe}">${testata||testaS(titolo,...stile)}<div class="dentro">${prima}${campi.map(c=>Array.isArray(c[0])?`<div class="due">${c.map(x=>campo(x,val)).join('')}</div>`:campo(c,val)).join('')}<p class="err" role="alert"></p><button class="piu" style="margin:0">${etich==='Salva'?ic('ok'):''}${etich}</button>${elimina?`<button type="button" class="tasto rosso pieno" style="margin-top:.6rem" data-s="elimina">Elimina</button>`:''}</div></form>`,{elimina});
  pronto?.(D().querySelector('form'));
  D().querySelector('form').onsubmit=async e=>{ e.preventDefault(); const o={}, fd=new FormData(e.target), err=t=>{D().querySelector('.err').textContent=t};
    for(const [k,et,tipo,ex={}] of piatti){ let x=(fd.get(k)??'').toString().trim(); if(['importo','numero','intero'].includes(tipo)){ x=leggiN(x,tipo==='intero'); if(Number.isNaN(x)) return err(`Controlla «${et}»: scrivi solo numeri.`); if(x>9999999) return err(`Controlla «${et}»: il numero è troppo grande.`); } else if(tipo==='si') x=x==='1'; else x=x||null; if(ex.serve&&(x===null||x==='')) return err(`Manca «${et}».`); o[k]=x; }
    const m=await salva(o); if(typeof m==='string') return err(m); chiudi(); };
}
async function togli(t,id,cosa){ await Dati.elimina(t,id); chiudi(); avvisa(cosa+' eliminato',()=>Dati.salva(t,{id,eliminato:false})); }
// ---- calcoli
const delGiorno=(t,g)=>Dati.righe(t).filter(r=>gC(r)===g);
const somma=(l,f)=>l.reduce((s,r)=>s+(+f(r)||0),0);
function kmAuto(){ let m=0; for(const r of Dati.righe('km_giorni')) m=Math.max(m,r.mattina||0,r.sera||0); for(const t of ['rifornimenti','interventi']) for(const r of Dati.righe(t)) m=Math.max(m,r.km||0); return m||null; }
function kmPercorsi(){ const l=Dati.righe('km_giorni').sort((a,b)=>a.giorno<b.giorno?-1:1), o={}; l.forEach((r,i)=>{ const s=r.mattina??l.slice(0,i).reverse().find(x=>x.sera!=null)?.sera, prox=l[i+1], f=r.sera??(prox&&giorniTra(r.giorno,prox.giorno)===1?prox.mattina:null); if(s!=null&&f!=null&&f>=s) o[r.giorno]=f-s; }); return o; }
const giorniTra=(a,b)=>Math.round((daG(b)-daG(a))/864e5);
function consumi(){ const l=Dati.righe('rifornimenti').filter(r=>r.km).sort((a,b)=>a.km-b.km), o={}; let base=null, lit=0, ok=true; for(const r of l){ if(base){ lit+=r.litri||0; if(!r.litri) ok=false; if(r.pieno){ if(ok&&lit>0&&r.km>base.km) o[r.id]=(r.km-base.km)/lit; } } if(r.pieno){ base=r; lit=0; ok=true; } } return o; }
const scadOrd=()=>Dati.righe('scadenze').sort((a,b)=>(a.giorno||'9999')<(b.giorno||'9999')?-1:1);
const quantoManca=g=>{ const n=giorniA(g); return n<0?`scadenza passata da ${-n} ${n===-1?'giorno':'giorni'}`:n===0?'scade oggi':n===1?'scade domani':n<60?`fra ${n} giorni`:`fra ${Math.round(n/30.4)} mesi`; };
// rosso: scaduta o scade oggi; giallo: entro 30 giorni; verde: a posto
const sema=s=>SEMA(!s.giorno?-1:giorniA(s.giorno)<=0?0:giorniA(s.giorno)<=30?1:2);
const clScad=g=>g?giorniA(g)<=7?'urg':giorniA(g)<=30?'avv':'':'';
// ---- SCHERMATE: a cartelli (testa) o a strada (strada); il miscuglio lo ha scelto Andrea, schermata per schermata
const STRADA=['oggi','incassi','altro','rifornimenti','calendario','esporta'];
const vie3=k=>`<button data-a="veic" data-v="${k}" aria-pressed="${V.veic===k}">${Mai(k)}</button>`;
// in Oggi gli importi partono sempre coperti: in auto lo schermo lo vede anche il cliente. Gli asterischi sono fissi, non dicono quante cifre ci sono
const coperto=n=>V.vedo?eur(n):'€ ****';
let tVedo; function copri(){ clearTimeout(tVedo); if(!V.vedo) return; V.vedo=false; if(io&&pagina==='oggi') disegna(); }
const nomeMio=()=>io.nome&&io.ruolo==='papa'?io.nome.toLowerCase()==='papà'?'papà':io.nome:io.nome||io.username;
const inAgenda=s=>`<button class="avanti tacca" data-a="scadenza" data-v="${s.id}">${sema(s)}<span><b>${esc(s.nome)}</b><br>${Mai(quantoManca(s.giorno))}</span></button>`;
const COLORI={wc:'r',bar:'r',cibo:'r',mappa:'r'}, colPosto=t=>COLORI[TIPI[t]||'mappa']||'b', aOvest=x=>x.lng<(Dove.pos?.lng??9.19);
const S={
oggi(){
  const h=new Date().getHours(), sal=h<5?'Buonanotte':h<13?'Buongiorno':h<18?'Buon pomeriggio':'Buonasera', g=oggiL(), c=delGiorno('corse',g).sort((a,b)=>a.quando<b.quando?1:-1), k=Dati.una('km_giorni','km-'+g), kp=kmPercorsi()[g];
  const msg=io.ruolo==='papa'?messaggioDi(g):null, note=Dati.righe('note').filter(n=>n.giorno===g).sort((a,b)=>(a.ora||'')<(b.ora||'')?-1:1), sc=scadOrd().filter(s=>s.giorno&&giorniA(s.giorno)<=30);
  // davanti al taxi al massimo due cose, così l'incasso e «Nuova corsa» restano a portata di mano; il resto più giù
  const alte=innerHeight/parseFloat(getComputedStyle(document.documentElement).fontSize), max=alte>=39?2:0, daFare=note.filter(n=>!n.fatto).sort((a,b)=>(a.ora||'99')<(b.ora||'99')?-1:1), fraPoco=n=>n.ora&&(x=>x>=-1&&x<=2)(+n.ora.slice(0,2)+n.ora.slice(3,5)/60-h-new Date().getMinutes()/60);
  // sugli schermi bassi solo quello che preme: una scadenza vicina o una nota delle prossime ore
  const sA=max?sc.slice(0,daFare.length?1:2):sc.filter(s=>giorniA(s.giorno)<=3).slice(0,1), nA=max?daFare.slice(0,2-sA.length):sA.length?[]:daFare.filter(fraPoco).slice(0,1); const sR=sc.filter(s=>!sA.includes(s)), nR=note.filter(n=>!nA.includes(n));
  return `<section class="cruscotto corpo pieno"><header class="cielo">${cielo({prato:0})}<div><h1 class="saluto">${sal}, ${esc(nomeMio())}</h1><div class="oggi-e">${Mai(fD(g))}${notte()?', turno di notte':''}</div><div id="meteo">${bloccoMeteo()}</div></div></header>
  <div class="scena"><div id="curva"></div><button class="casa bianco" data-a="chiudigiornata" aria-label="Casa: chiudi la giornata">CASA</button></div>
  <div class="giornata"><div class="corsia via">
  ${sA.map(inAgenda).join('')}${nA.map(n=>`<div class="avanti foglio tacca">${spunta(n)}<button data-a="nota" data-v="${n.giorno}" data-id="${n.id}">${n.ora?`<b>${n.ora.slice(0,5)}</b> `:''}${esc(n.testo)}</button></div>`).join('')}
  <div class="ora-qui"><svg class="buio fari" viewBox="0 0 104 92" aria-hidden="true"><path d="M56 92L42 0h56L84 92z" fill="url(#g-fari)"/></svg>${taxi(2.15)}<button class="velo" data-a="vedo" aria-label="${V.vedo?`Incasso di oggi ${eur(somma(c,r=>r.importo))}. Tocca per nasconderlo`:'Incasso di oggi nascosto. Tocca per vederlo'}"><span class="cifra tot">${coperto(somma(c,r=>r.importo))}</span><span class="sotto"><span>${c.length?`${c.length} ${c.length===1?'corsa':'corse'}`:'Nessuna corsa ancora'}${kp!=null?`, ${num(kp)} km`:''}</span>${ic(V.vedo?'chiuso':'occhio')}</span></button><button class="piu" data-a="corsa">${ic('piu')}Nuova corsa</button><span class="dipinto" aria-hidden="true">TAXI</span></div>
  ${k?.mattina==null&&h<15&&!(notte()&&h<5)?`<button class="voce foglio" data-a="km" data-v="${g}">${ic('km')}<span class="c"><b>Segna i km di stamattina</b>${kmAuto()?`<span class="tenue">Ultimi: ${num(kmAuto())}</span>`:''}</span></button>`:''}
  <h2>Conviene adesso</h2><div id="consiglio">${consiglio()}</div>
  ${c.length||k?.mattina!=null?`<h2>La strada fatta</h2>${c.map(r=>`<button class="fatta tacca" data-a="corsa" data-v="${r.id}" aria-label="Corsa delle ${oraDi(new Date(r.quando))}, ${V.vedo?eur(r.importo):'importo nascosto'}, ${METODI[r.metodo][0]}"><span class="tenue">${oraDi(new Date(r.quando))}</span><span class="cifra">${coperto(r.importo)}</span>${ic(METODI[r.metodo][1])}</button>`).join('')}${k?.mattina!=null?`<button class="fatta tacca" data-a="km" data-v="${g}"><span class="tenue">Via</span><span><b>${num(k.mattina)}</b> km</span>${ic('km')}</button>`:''}`:''}
  <div style="height:2.4rem"></div><i class="strisce"></i></div>
  <div class="dopo">${msg?`<div class="bianco" style="padding:.95rem 1rem .8rem;margin-bottom:1rem"><p style="font:750 1.12rem/1.3 Overpass,sans-serif;white-space:pre-line;margin:0">${esc(msg.testo)}</p><button class="tasto" data-a="cuore" data-v="${msg.id}" ${msg.cuore_il?'disabled':''} style="margin-top:.6rem;--foglio:#fff;--filo:#000;color:#c1121c;opacity:1">${ic('cuore')}${msg.cuore_il?'Cuore mandato':'Manda un cuore'}</button></div>`:''}
  <div id="meteo2">${elencoMeteo()}</div>${sR.length||nR.length?`<h2>Ancora in agenda</h2>${sR.map(s=>`<button class="voce foglio" data-a="scadenza" data-v="${s.id}"><span class="c"><b>${esc(s.nome)}</b>${Mai(quantoManca(s.giorno))}, ${fDc(s.giorno)}</span></button>`).join('')}${nR.length?`<ul class="lista">${nR.map(rigaNota).join('')}</ul>`:''}`:''}
  <button class="tasto pieno" data-a="nota" data-v="${g}">${ic('piu')}Aggiungi una nota</button>
  ${h>=12||h<5?`<button class="tasto pieno" data-a="chiudigiornata" style="margin-top:.6rem">${ic('luna')}Chiudi la giornata</button>`:''}
  <p style="text-align:center;margin-top:1rem" id="stato">${statoSync()}</p></div></div></section>`;
},
incassi(){
  const [da,a,tit]=intervallo(), l=Dati.righe('corse').map(r=>({...r,g:gC(r)})).filter(r=>r.g>=da&&r.g<=a), tot=somma(l,r=>r.importo), futuro=a>=oggiL();
  const seg=[['giorno','Giorno'],['settimana','Sett.'],['mese','Mese'],['anno','Anno']].map(([k,t])=>`<button data-a="per" data-v="${k}" aria-pressed="${V.per===k}">${t}</button>`).join('');
  let elenco='';
  if(V.per==='giorno') elenco=l.length?`<ul class="lista">${l.sort((x,y)=>x.quando<y.quando?1:-1).map(r=>`<li><button class="voce" data-a="corsa" data-v="${r.id}">${ic(METODI[r.metodo][1])}<span class="c"><b>${oraDi(new Date(r.quando))}</b><span class="tenue">${METODI[r.metodo][0]}${r.nota?', '+esc(r.nota):''}</span></span>${r.foto?ic('foto'):''}<span class="cifra">${eur(r.importo)}</span></button></li>`).join('')}</ul>`:vuoto('euro','Nessuna corsa in questa giornata.<br>Appena finisci una corsa, tocca «Nuova corsa».');
  else{
    // una strada per ogni giorno (o mese), lunga quanto l'incasso; il taxi è fermo sul migliore
    const anno=V.per==='anno', col=[]; if(anno) for(let m=1;m<=12;m++) col.push(da.slice(0,5)+due(m)); else for(let g=da;g<=a;g=piuG(g,1)) col.push(g);
    const v=col.map(c=>somma(l.filter(r=>r.g.startsWith(c)),r=>r.importo)), mx=Math.max(...v,1), qui=anno?oggiL().slice(0,7):oggiL(), et=c=>anno?fD(c+'-01',{month:'long'}):fD(c), corto=c=>anno?Mai(fD(c+'-01',{month:'short'})):V.per==='mese'?fD(c,{weekday:'short',day:'numeric'}):fD(c,{weekday:'short'}), top=v.indexOf(mx);
    let r=col.map((c,i)=>[c,v[i],i]); r=V.per==='mese'?r.filter(x=>x[1]).reverse():r.filter(x=>x[1]||x[0]<=qui&&(!anno||v.slice(0,x[2]).some(y=>y)));
    elenco=v.some(x=>x)?`<div class="vie ${V.per==='mese'?'larghe':''}">${r.map(([c,x,i])=>x?`<button class="${c===qui?'ora':''}" data-a="vai${anno?'mese':'giorno'}" data-v="${anno?c+'-01':c}" aria-label="${et(c)}: ${eur(x)}, ${l.filter(z=>z.g.startsWith(c)).length} corse"><span>${corto(c)}</span><span><i style="width:${Math.max(3,x/mx*100).toFixed(1)}%">${i===top&&x/mx>.3?taxi(1.05):''}</i></span><span class="cifra">${eur(x).slice(2)}</span></button>`:`<div class="fermo ${c===qui?'ora':''}"><span>${corto(c)}</span><span class="tenue">${c===qui?'ancora niente':anno?'niente':'riposo'}</span><span></span></div>`).join('')}</div>`:vuoto('euro','Nessuna corsa in questo periodo.');
  }
  const gl=new Set(l.map(r=>r.g)).size;
  return strada('Incassi',taxi(1.45))+`<button class="piu" style="margin-top:0" data-a="corsa">${ic('piu')}Nuova corsa</button><div class="segmenti">${seg}</div>
  <div class="periodo"><button class="tasto quadro" data-a="sposta" data-v="-1" aria-label="Precedente">${ic('sx')}</button><span>${Mai(tit)}</span><button class="tasto quadro" data-a="sposta" data-v="1" aria-label="Successivo" ${futuro?'disabled':''}>${ic('dx')}</button></div>
  <div class="colonne"><div><span class="cifra" style="font-size:min(2.5rem,12vw);line-height:1.05">${eur(tot)}</span><div class="tenue">${l.length} ${l.length===1?'corsa':'corse'}${l.length?`, in media ${eur(tot/l.length)}`:''}${V.per!=='giorno'&&gl>1?`<br>${eur(tot/gl)} per giorno di lavoro`:''}</div>${V.per==='giorno'?'':elenco}</div>
  <div><div class="pannello riparto">${Object.entries(METODI).map(([k,[n,i]])=>`<div>${ic(i)}<span>${n}</span><span class="cifra">${eur(somma(l.filter(r=>r.metodo===k),r=>r.importo))}</span></div>`).join('')}</div>${V.per==='giorno'?elenco:''}</div></div>`;
},
dove(){
  const l=Dove.calcola(), d=Dove.dati;
  return cielo({prato:210})+`<div class="corpo dove"><div class="bianco targa"><h1>Milano<small>${d?`aggiornato alle ${oraDi(new Date(d.quando))}`:'arrivi di treni e aerei'}</small></h1><button class="tasto quadro" data-a="aggiornadove" aria-label="Aggiorna">${ic('giro')}</button></div>
  <div class="segmenti" role="group" aria-label="Chi arriva nei prossimi minuti">${[20,45,75].map(m=>`<button data-a="finestra" data-v="${m}" aria-pressed="${Dove.finestra===m}">${m} min</button>`).join('')}</div>
  ${Dove.pos?Dove.pos.nome?`<button class="tasto pieno" data-a="dovesei" style="margin-bottom:.7rem">${ic('gps')}Sei a ${esc(Dove.pos.nome)}. Cambia</button>`:'':`<button class="tasto pieno" data-a="posizione" style="margin-bottom:.7rem">${ic('gps')}Tieni conto di dove sono</button>`}
  ${!d?(Dove.errore?`<div class="foglio"><b>Non riesco a leggere gli arrivi.</b><p>Controlla la rete e tocca il tasto Aggiorna in alto.</p></div>`:`<div class="foglio">${vuoto('giro','Leggo treni e aerei in arrivo. Bastano pochi secondi.')}</div>`):
  `<div class="palo">${l.map(x=>`<button class="fr ${x.tipo==='aereo'?'verde':''} ${aOvest(x)?'sin':''}" data-a="arrivi" data-v="${x.id}"><i></i>${ic(x.tipo)}<span>${x.nome.replace('Porta ','').replace(' al Serio','')}<small>${!x.ok?'dati non disponibili adesso':!x.n?'nessun arrivo per ora':x.taxi?`circa <b>${num(x.taxi)}</b> ${x.taxi===1?'persona':'persone'}${x.picco!=null?`<br>meglio alle ${quando(Math.max(0,x.picco))}`:''}`:'nessuna persona stimata'}</small></span>${x.km!=null?`<span class="km" aria-label="a ${num(x.km*1.3,x.km<8?1:0)} chilometri">${num(x.km*1.3,x.km<8?1:0)}</span>`:''}</button>`).join('')}</div>`}
  ${d?`<div class="foglio piccolo"><b>Tocca una freccia per vedere treni e aerei in arrivo.</b><p>${Dove.errore?'Ora non riesco ad aggiornare. ':''}Si aggiorna da solo finché l’app è aperta. Le frecce indicano se il posto è a ovest o a est${Dove.pos?' di dove sei':''}${Dove.pos?', i numeri sono i chilometri':''}. Le persone sono una stima di chi va verso l’area taxi, calcolata dal tipo di treno o aereo: non è un conteggio. Non sappiamo quanti taxi ci sono già al posteggio. Per Linate e Malpensa si vedono solo gli aerei già in volo verso l’aeroporto.</p><p class="tenue">Fonti: RFI, Milan Bergamo Airport, adsb.lol (ODbL).</p></div>`:''}`;
},
mappa(){ return testa('Mappa','marrone','mappa')+`<form class="ricerca" data-f="cerca"><div class="campo"><input type="search" name="q" placeholder="Cerca un indirizzo" aria-label="Cerca un indirizzo" enterkeyhint="search"></div><button class="tasto blu">Cerca</button></form><div class="chips" id="filtri"></div><div id="mappa"></div><p class="tenue piccolo">Per segnare un posto tocca il punto sulla mappa, oppure cerca l’indirizzo.</p><button class="piu" data-a="luogoqui">${ic('gps')}Segna dove sono</button><div id="luoghi"></div>`; },
altro(){ return strada('Altro','',`<div class="corpo pieno">`)+`<div class="incroci via">${taxi(1.3,'transform:rotate(180deg)')}${[...SEZ.slice(5),...(io.ruolo==='figlio'?[['messaggi','Messaggi','cuore']]:[])].map(([k,t,i])=>`<a href="#${k}">${ic(i)}<span>${t}</span><span class="asse"><svg viewBox="0 0 44 26" aria-hidden="true"><path d="M44 13L20 0v8H0v10h20v8z"/></svg></span></a>`).join('')}</div><p class="stato">${statoSync()}</p>`; },
rifornimenti(){
  const l=Dati.righe('rifornimenti').sort((a,b)=>a.quando<b.quando?1:-1), co=consumi(), m=oggi().slice(0,7), qm=l.filter(r=>gg(new Date(r.quando)).startsWith(m)), vals=Object.values(co), ul=l.filter(r=>co[r.id]).slice(0,5);
  // i km fatti dal pieno prima, quando si possono contare
  const pieni=l.filter(r=>r.km&&r.pieno).sort((a,b)=>b.km-a.km), dal=r=>{ const p=pieni.find(x=>x.km<r.km); return p?r.km-p.km:null; };
  return strada('Rifornimenti','',`<div class="corpo pieno">`)+lungo(`<button class="piu" data-a="rifornimento">Nuovo rifornimento</button>${l.length?`<div class="pannello riparto"><div>${Mai(fD(m+'-01',{month:'long'}))}<span class="cifra">${eur(somma(qm,r=>r.importo))}</span></div>${vals.length?`<div>Consumo<span class="cifra">${num(somma(ul,r=>co[r.id])/ul.length,1)} km/l</span></div>`:'<div class="tenue">Il consumo compare dal secondo pieno con km e litri.</div>'}</div>${l.slice(0,200).map(r=>{const d=new Date(r.quando);return `<button class="riga tacca" data-a="rifornimento" data-v="${r.id}"><span class="sulla">${ic('benzina')}</span><b>${fD(gg(d),{weekday:'short',day:'numeric',month:'short'})}</b><span class="cifra">${eur(r.importo)}</span><span class="tenue">${[`Ore ${oraDi(d)}${r.foto?', con foto':''}`,r.litri?`${num(r.litri,2)} litri a ${eur(r.importo/r.litri)}`:'',r.km?num(r.km)+' km':'',r.nota?esc(r.nota):''].filter(Boolean).join('<br>')}</span></button>${co[r.id]?`<div class="dal-pieno">${dal(r)?`${num(dal(r))} km dal pieno prima<br>`:''}<b>${num(co[r.id],1)} km/l</b></div>`:''}`}).join('')}`:vuoto('benzina','Nessun rifornimento segnato.')}`,'',taxi(1.35));
},
chilometri(){
  const l=Dati.righe('km_giorni').sort((a,b)=>a.giorno<b.giorno?1:-1), p=kmPercorsi(), g=oggiL(), m=g.slice(0,7), lun=lunedi(g), s=f=>somma(Object.entries(p).filter(([k])=>f(k)),x=>x[1]);
  return testa('Chilometri','verde','km')+`<button class="piu" style="margin-top:0" data-a="km" data-v="${g}">${ic('piu')}Segna i km di oggi</button><div class="foglio riparto"><div>Questa settimana<span class="cifra">${num(s(k=>k>=lun))} km</span></div><div>Questo mese<span class="cifra">${num(s(k=>k.startsWith(m)))} km</span></div>${kmAuto()?`<div>Contachilometri<span class="cifra">${num(kmAuto())}</span></div>`:''}</div>
  ${l.length?l.slice(0,120).map(r=>`<button class="cippo" data-a="km" data-v="${r.giorno}"><span class="ct verde">${p[r.giorno]!=null?num(p[r.giorno]):'–'}<small>km</small></span><span><b>${Mai(fD(r.giorno,{weekday:'long',day:'numeric',month:r.giorno.startsWith(m)?undefined:'short'}))}</b><span class="tenue">Mattina ${r.mattina!=null?num(r.mattina):'non segnata'}<br>Sera ${r.sera!=null?num(r.sera):'non segnata'}${r.nota?'<br>'+esc(r.nota):''}</span></span></button>`).join(''):vuoto('km','Segna i km la mattina, la sera o tutti e due: ai conti pensa l’app.')}<button class="tasto pieno" style="margin-top:.6rem" data-a="kmaltro">${ic('cal')}Segna un altro giorno</button>`;
},
calendario(){
  const m=V.cal, pr=daG(m+'-01'), sf=(pr.getDay()+6)%7, n=new Date(pr.getFullYear(),pr.getMonth()+1,0).getDate(), N=Dati.righe('note'), SC=Dati.righe('scadenze'), g=V.giorno, mie=N.filter(x=>x.giorno===g).sort((a,b)=>(a.ora||'')<(b.ora||'')?-1:1), sc=SC.filter(x=>x.giorno===g), c=delGiorno('corse',g), k=kmPercorsi()[g];
  const fuori=i=>`<span class="fuori ${i%7?'':'capo'}"></span>`; let cel=''; for(let i=0;i<sf;i++) cel+=fuori(i);
  for(let i=1;i<=n;i++){ const d=m+'-'+due(i), a=N.some(x=>x.giorno===d), b=SC.some(x=>x.giorno===d), o=d===oggi(); cel+=`<button class="${(sf+i-1)%7?'':'capo '}${o?'oggi ':''}${d===g?'scelto':''}" data-a="sceglig" data-v="${d}" aria-label="${o?'Oggi, ':''}${fD(d)}${a?', con note':''}${b?', con scadenza':''}" ${d===g?'aria-current="date"':''}>${i}${o?taxi(.82):''}<span class="p">${a?'<i></i>':''}${b?'<i class="s"></i>':''}</span></button>`; }
  for(let i=sf+n;i%7;i++) cel+=fuori(i);
  return strada(Mai(fD(m+'-01',{month:'long',year:'numeric'})),`<button class="freccetta" data-a="mesecal" data-v="-1" aria-label="Mese precedente">${ic('sx')}</button><button class="freccetta" data-a="mesecal" data-v="1" aria-label="Mese successivo">${ic('dx')}</button>`,`<div class="corpo pieno">`)+`<div class="colonne"><div class="sosta"><div class="mese">${['L','M','M','G','V','S','D'].map(x=>`<small>${x}</small>`).join('')}${cel}</div></div>
  <div class="dopo"><h2>${Mai(fD(g))}</h2>${sc.map(s=>`<button class="voce foglio" data-a="scadenza" data-v="${s.id}"><span style="display:flex">${sema(s)}</span><span class="c"><b>${esc(s.nome)}</b>${Mai(quantoManca(s.giorno))}</span></button>`).join('')}${mie.length?`<ul class="lista">${mie.map(rigaNota).join('')}</ul>`:'<p class="tenue">Nessuna nota.</p>'}${c.length||k!=null?`<p class="tenue">${[c.length?`Incasso ${eur(somma(c,r=>r.importo))}`:'',k!=null?`${num(k)} km`:''].filter(Boolean).join(', ')}</p>`:''}<button class="piu" data-a="nota" data-v="${g}">${ic('piu')}Aggiungi una nota</button></div></div>`;
},
radiotaxi(){
  const l=Dati.righe('radiotaxi').sort((a,b)=>a.titolo.localeCompare(b.titolo,'it')), m=oggi().slice(0,7), b=Dati.righe('corse').filter(r=>(r.metodo==='buono'||r.metodo==='app')&&gC(r).startsWith(m)), di=k=>b.filter(r=>r.metodo===k), n=k=>`${di(k).length} ${di(k).length===1?'corsa':'corse'}`;
  return testa('Radiotaxi','blu','radio')+`<div class="foglio riparto" style="margin-top:0"><div><b>${Mai(fD(oggi(),{month:'long'}))}</b></div>${[['buono','Buoni'],['app','App radiotaxi']].map(([k,t])=>`<div>${quadro(k)}<span>${t}<br><span class="tenue">${n(k)}</span></span><span class="cifra">${eur(somma(di(k),r=>r.importo))}</span></div>`).join('')}<div><b>Totale</b><span class="cifra">${eur(somma(b,r=>r.importo))}</span></div></div>${l.length?l.map(r=>`${r.telefono?`<a class="ct telefono" href="tel:${esc(r.telefono.replace(/[^\d+*#]/g,''))}"><span>${ic('tel')}</span><span><b>${esc(r.titolo)}</b><br><strong>${esc(r.telefono)}</strong></span></a>`:''}<div class="foglio">${r.telefono?'':`<b style="font-size:1.1rem">${esc(r.titolo)}</b>`}${r.testo?`<p style="white-space:pre-line">${esc(r.testo)}</p>`:''}<button class="tasto" style="margin-top:.35rem" data-a="radio" data-v="${r.id}" aria-label="Modifica ${esc(r.titolo)}">Modifica</button></div>`).join(''):vuoto('radio','Qui puoi tenere numeri, turni, regole e codici della cooperativa.')}<button class="piu" data-a="radio">${ic('piu')}Aggiungi</button>`;
},
veicolo(){
  const seg=`<div class="colonne"><div>`+fotoAuto(kmAuto()?num(kmAuto()):'')+`</div><div><div class="segmenti" style="margin-top:0">${vie3('interventi')}${vie3('scadenze')}</div>`;
  if(V.veic==='scadenze') return testa('Veicolo','blu','auto')+seg+scadOrd().map(s=>`<div class="scad">${sema(s)}<div class="foglio"><button class="voce" data-a="scadenza" data-v="${s.id}"><span class="c"><b style="font-size:1.08rem">${esc(s.nome)}</b>${s.giorno?`${Mai(quantoManca(s.giorno))}<br><span class="tenue">${fD(s.giorno,{day:'numeric',month:'long',year:'numeric'})}</span>`:'<span class="vedi">Metti la data</span>'}${s.nota?`<br><span class="tenue">${esc(s.nota)}</span>`:''}</span></button>${s.giorno&&giorniA(s.giorno)<=60?`<button class="tasto pieno blu" style="margin:.15rem 0 .3rem" data-a="rinnova" data-v="${s.id}">${ic('ok')}Fatto</button>`:''}</div></div>`).join('')+`<button class="piu" data-a="scadenza">${ic('piu')}Nuova scadenza</button></div></div>`;
  const l=Dati.righe('interventi').sort((a,b)=>a.giorno<b.giorno?1:-1), y=oggi().slice(0,4);
  return testa('Veicolo','blu','auto')+seg+`<div class="foglio riparto"><div>Speso nel ${y}<span class="cifra">${eur(somma(l.filter(r=>r.giorno.startsWith(y)),r=>r.costo))}</span></div></div><button class="piu" data-a="intervento">${ic('piu')}Nuovo intervento</button>${l.length?`<ul class="lista">${l.map(r=>`<li><button class="voce" data-a="intervento" data-v="${r.id}"><span class="qd b">${ic('chiave')}</span><span class="c"><b>${esc(r.tipo)}</b><span class="tenue">${[fDc(r.giorno),r.km?num(r.km)+' km':'',esc(r.descrizione||''),esc(r.officina||'')].filter(Boolean).join('<br>')}</span></span>${r.costo!=null?`<span class="cifra">${eur(r.costo)}</span>`:''}</button></li>`).join('')}</ul>`:vuoto('chiave','Tagliandi, gomme, riparazioni: segnali qui e ritrovi tutto.')}</div></div>`;
},
impostazioni(){
  const s=(k,d,v)=>`<div class="segmenti">${v.map(([a,b])=>`<button data-a="imp" data-k="${k}" data-v="${a}" aria-pressed="${(k==='notte'?Dati.imp(k,d):Dati.mio(k,d))===a}">${b}</button>`).join('')}</div>`;
  return testa('Impostazioni','bianco','imp')+`<h2 style="margin-top:0">Grandezza del testo</h2>${s('testo','grande',[['normale','Normale'],['grande','Grande'],['massimo','Massima']])}<h2>Colori</h2>${s('tema','auto',[['chiaro','Chiari'],['scuro','Scuri'],['auto','Automatici']])}<p class="tenue">Con «Automatici» lo schermo diventa scuro quando fa buio. Testo e colori valgono solo per te.</p><h2>Turno di notte</h2>${s('notte','no',[['no','Spento'],['si','Acceso']])}<p class="tenue">Quando è acceso, le corse fatte fino alle 5 del mattino contano nella giornata del giorno prima. Quelle già segnate non cambiano. Vale per tutti e due.</p><h2>Dati in comune</h2><div class="foglio">Quest’app la usate in due, tu e ${esc(altro())}. Vedete le stesse cose e tutti e due potete aggiungere, correggere, cancellare ed esportare.</div><h2>Accesso</h2><p>Sei entrato come <b>${esc(io.username)}</b>.</p><button class="tasto pieno rosso" data-a="esci">Esci da questo dispositivo</button><p style="margin-top:.8rem">${statoSync()}</p><h2>Se ${esc(altro())} dimentica la password</h2><button class="tasto pieno" data-a="nuovapw">Crea un codice per sceglierne una nuova</button><p class="tenue piccolo" style="margin-top:1.4rem">Il taxi di Papà ${VERSIONE}. Meteo: Open-Meteo. Mappe: OpenStreetMap. Bozzetto dell’auto ricavato da una foto di Alexander-93, <a style="color:inherit" target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:2023_Toyota_Corolla_Touring_Sports_Hybrid_(E210)_IMG_7679.jpg">Wikimedia Commons</a>, <a style="color:inherit" target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-sa/4.0/deed.it">CC BY-SA 4.0</a>. Lettura scontrini: Tesseract.</p>`;
},
esporta(){
  return strada('Esporta in Excel','',`<div class="corpo pieno">`)+lungo(`<p style="margin-top:0">Un solo file con tutto quello che hai segnato: gli incassi giorno per giorno e un foglio per ogni sezione.</p><button class="piu" style="margin:.8rem 0" data-a="excel">${ic('scarica')}Scarica il file</button><p class="esito bene" role="status">${esc(V.esito)}</p><div style="margin:1rem 0">${Excel.fogli().map(f=>`<div class="riga tacca foglio-x"><b>${f.nome}</b><span class="cifra">${num(f.righe.length)}</span></div>`).join('')}</div><p class="tenue">Le foto degli scontrini restano nell’app: nel file c’è scritto solo se ci sono.</p><svg class="excel" viewBox="0 0 70 84" aria-hidden="true"><path d="M3 3h46l18 18v60H3z" fill="#fff" stroke="#17212b" stroke-width="3"/><path d="M49 3v18h18" fill="none" stroke="#17212b" stroke-width="3"/><path d="M12 34h46v36H12zM12 46h46M12 58h46M27 34v36M43 34v36" fill="none" stroke="#00693f" stroke-width="3"/></svg>`,'',taxi(1.35,'transform:rotate(180deg);left:.72rem'));
},
messaggi(){
  if(io.ruolo!=='figlio') return S.altro();
  return testa('Messaggi per papà','marrone','cuore')+`<p style="margin-top:0">Compaiono nella sua schermata Oggi. Con una data li vede solo quel giorno; senza data girano, uno al giorno.</p><button class="piu" data-a="messaggio">${ic('piu')}Scrivi un messaggio</button>${Dati.messaggi.slice().reverse().map(m=>`<div class="bianco messaggio"><p>${esc(m.testo)}</p><div class="file"><span class="spazio">${m.giorno?fDc(m.giorno):'Senza data'}${m.cuore_il?'<br>papà ha mandato un cuore':''}</span>${m.cuore_il?`<span style="color:#c1121c">${ic('cuore')}</span>`:''}<button class="tasto" data-a="viamsg" data-v="${m.id}">Elimina</button></div></div>`).join('')}`;
}};
// l'altra persona con cui si dividono i dati
const altro=()=>io.altro?(io.altro.toLowerCase()==='papà'?'papà':io.altro):io.ruolo==='figlio'?'papà':'Andrea';
const messaggioDi=g=>{ const m=Dati.messaggi; return m.filter(x=>x.giorno===g).pop()||(l=>l.length?l[Math.floor(daG(g)/864e5)%l.length]:null)(m.filter(x=>!x.giorno)); };
const spunta=n=>`<button class="spunta" style="flex:none" data-a="spunta" data-v="${n.id}" aria-label="${n.fatto?'Segna come da fare':'Segna come fatta'}" aria-pressed="${!!n.fatto}"><span class="casella">${n.fatto?ic('ok'):''}</span></button>`;
const rigaNota=n=>`<li class="voce ${n.fatto?'fatto':''}">${spunta(n)}<button class="c" style="text-align:left;padding:.3rem 0" data-a="nota" data-v="${n.giorno}" data-id="${n.id}"><b style="white-space:pre-line">${n.ora?n.ora.slice(0,5)+' ':''}${esc(n.testo)}</b></button></li>`;
const lunedi=g=>piuG(g,-((daG(g).getDay()+6)%7));
function intervallo(){ const d=V.data; if(V.per==='giorno') return [d,d,d===oggiL()?'Oggi, '+fD(d,{day:'numeric',month:'long'}):fD(d)]; if(V.per==='settimana'){ const l=lunedi(d), e=piuG(l,6); return [l,e,`${fD(l,{day:'numeric',month:'short'})} - ${fD(e,{day:'numeric',month:'short'})}`]; } if(V.per==='mese'){ const x=daG(d); return [d.slice(0,8)+'01',gg(new Date(x.getFullYear(),x.getMonth()+1,0,12)),fD(d,{month:'long',year:'numeric'})]; } return [d.slice(0,4)+'-01-01',d.slice(0,4)+'-12-31',d.slice(0,4)]; }
// ---- dove
const ITA={Rome:'Roma',Paris:'Parigi',London:'Londra',Barcelona:'Barcellona',Copenhagen:'Copenaghen',Warsaw:'Varsavia',Frankfurt:'Francoforte',Munich:'Monaco di Baviera',Berlin:'Berlino',Naples:'Napoli',Brussels:'Bruxelles',Lisbon:'Lisbona',Seville:'Siviglia',Athens:'Atene',Vienna:'Vienna',Zurich:'Zurigo',Geneva:'Ginevra',Prague:'Praga',Stockholm:'Stoccolma',Dublin:'Dublino',Edinburgh:'Edimburgo',Luxembourg:'Lussemburgo',Nice:'Nizza',Venice:'Venezia',Florence:'Firenze',Hamburg:'Amburgo',Bucharest:'Bucarest',Belgrade:'Belgrado',Sofia:'Sofia',Cairo:'Il Cairo','New York':'New York',Beijing:'Pechino',Cologne:'Colonia',Marseille:'Marsiglia',Valencia:'Valencia',Tunis:'Tunisi',Algiers:'Algeri',Moscow:'Mosca',Kiev:'Kiev',Krakow:'Cracovia',Budapest:'Budapest',Stuttgart:'Stoccarda',Dusseldorf:'Düsseldorf',Syracuse:'Siracusa',Genoa:'Genova',Turin:'Torino'};
const citta=s=>{ s=String(s||'').trim(); if(ITA[s]) return ITA[s]; return s===s.toUpperCase()?s.toLowerCase().replace(/(^|[\s.'\-(])([a-zà-ù])/g,(m,a,b)=>a+b.toUpperCase()):s; };
const quando=m=>oraDi(new Date(Date.now()+m*60000));
const pers=n=>`${num(n)} ${n===1?'persona stimata':'persone stimate'}`, versoTaxi=n=>n?`Circa ${pers(n)} ${n===1?'si dirige':'si dirigono'} all’area taxi`:'Nessuna persona stimata verso l’area taxi';
const riassunto=x=>!x.ok?'Dati non disponibili in questo momento':!x.n?'Nessun arrivo in questo intervallo':`<b>${versoTaxi(x.taxi)}</b><br>${x.n} ${x.tipo==='treno'?(x.n===1?'treno':'treni'):(x.n===1?'aereo':'aerei')} in arrivo${x.picco!=null?`. Meglio verso le ${quando(Math.max(0,x.picco))}`:''}`;
const rigaArrivo=t=>{ const giu=t.min<0&&!t.canc; return `<li class="tacca${t.canc||giu?' passato':''}"><span class="ore"><span class="cifra">${t.ora||quando(Math.max(0,t.min))}</span><span>${t.canc?'':giu?'arrivato':t.min<1?'adesso':t.min<60?`fra ${t.min} min`:''}</span></span><b>${esc(t.da==='Provenienza non nota'?t.da:citta(t.da))}</b><br><span class="tenue">${esc(t.det)}${t.bin?`, binario ${esc(t.bin)}`:''}${t.forse?', destinazione probabile':''}</span>${t.canc?'<br><span class="rit">Cancellato</span>':t.rit?`<br><span class="rit">+${t.rit} min${giu?'':', arriva alle '+quando(t.min)}</span>`:''}${t.canc?'':`<span class="n">${pers(t.taxi)}${omini(t.taxi)}</span>`}</li>`; };
function vediArrivi(id,resta){
  const x=Dove.calcola().find(y=>y.id===id); if(!x) return; const tr=x.tipo==='treno', l=x.arrivi.filter(t=>!tr||V.treni==='tutti'||t.lunga), dentro=l.filter(t=>t.conta||t.canc), dopo=l.filter(t=>!t.conta&&!t.canc), alto=resta?D().scrollTop:0;
  apri(`<div data-t="strada">${asfalto(x.nome,chiudiX())}<div class="lungo via ${tr?'binari':'pista'}">${tr?TRENINO:AEREO}<p style="margin-top:0">${x.ok&&x.n?`${versoTaxi(x.taxi)} nei prossimi ${Dove.finestra} minuti.`:riassunto(x)}</p>
  ${tr?`<div class="segmenti">${[['tutti','Tutti'],['lunga','Lunga percorrenza']].map(([k,t])=>`<button data-s="treni" data-v="${k}" aria-pressed="${V.treni===k}">${t}</button>`).join('')}</div>`:''}
  <h2 style="margin-top:.8rem">Nei prossimi ${Dove.finestra} minuti</h2><ul class="arrivi" data-arrivi="${id}">${dentro.map(rigaArrivo).join('')||`<li>${x.ok?`Nessun ${tr?'treno':'aereo'} da mostrare.`:'Dati non disponibili in questo momento.'}</li>`}${dentro.length?`<li class="somma"><span>${tr&&V.treni==='lunga'?'Solo questi treni':'Totale'}</span><span>${(n=>`${num(n)} ${n===1?'persona':'persone'}`)(somma(dentro,t=>t.canc?0:t.taxi))}</span></li>`:''}</ul>
  <a class="piu" style="margin:.5rem 0 1rem" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}&travelmode=driving">${ic('dove')}Portami lì</a>
  ${dopo.length?`<h2>Più tardi</h2><ul class="arrivi">${dopo.map(rigaArrivo).join('')}</ul>`:''}
  ${id==='LIN'||id==='MXP'?`<p class="tenue piccolo">Qui vedi solo gli aerei già in volo verso l’aeroporto.</p><a class="tasto pieno" target="_blank" rel="noopener" href="https://www.${id==='LIN'?'milanolinate':'milanomalpensa'}-airport.com/it/voli/arrivi">Tutti i voli della giornata</a>`:''}
  <p class="tenue piccolo">Aggiornato alle ${oraDi(new Date(Dove.dati.quando))}, si aggiorna da solo.</p></div></div>`,{treni:v=>{V.treni=v;vediArrivi(id,true)}}); if(resta) D().scrollTop=alto;
}
const ASSE=`<span class="asse"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 9h22V2l14 10-14 10v-7H2z"/></svg></span>`;
function consiglio(){ const x=Dove.calcola().find(y=>y.ok&&y.n), c=(cl,i,t,km,sotto)=>`<a class="traversa" href="#dove"><span class="ct ${cl}">${ic(i)}<span>${t}</span>${km}</span>${ASSE}${sotto}</a>`; if(!Dove.dati) return c('','dove',Dove.errore?'Arrivi non disponibili':'Guardo gli arrivi','',''); if(!x) return c('','dove','Pochi arrivi ora','',''); return c(x.tipo==='aereo'?'verde':'',x.tipo,x.nome,x.km!=null?`<span class="km" aria-label="a ${num(x.km*1.3,x.km<8?1:0)} chilometri">${num(x.km*1.3,x.km<8?1:0)}</span>`:'',`${x.taxi?`Circa <b>${num(x.taxi)} ${x.taxi===1?'persona':'persone'}</b> ${x.taxi===1?'stimata':'stimate'}.`:'Nessuna persona stimata.'}${x.picco!=null&&x.taxi?` Meglio verso le ${quando(Math.max(0,x.picco))}`:''}`); }
async function aggiornaDove(forza){ await Dove.carica(forza); const ap=D().open&&$('[data-arrivi]',D()); if(ap){ const f=document.activeElement?.dataset?.v; vediArrivi(ap.dataset.arrivi,true); if(f) $(`[data-s=treni][data-v="${f}"]`,D())?.focus({preventScroll:true}); } if(D().open) return; if(pagina==='dove') disegna(); else if(pagina==='oggi'&&$('#consiglio')) $('#consiglio').innerHTML=consiglio(); }
// due tentativi: la posizione veloce (wifi e celle) e quella del satellite; per segnare un posto si parte da quella precisa
async function posizione(precisa){
  if(!navigator.geolocation){ posizione.errore=2; return null; }
  const modi=[{enableHighAccuracy:false,timeout:7000,maximumAge:300000},{enableHighAccuracy:true,timeout:12000,maximumAge:30000}]; if(precisa) modi.reverse();
  for(const o of modi) try{ const p=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,o)); posizione.errore=0; return Dove.pos={lat:p.coords.latitude,lng:p.coords.longitude}; }catch(e){ posizione.errore=e.code; if(e.code===1) break; }
  return null;
}
const posSilenziosa=async()=>{ try{ if((await navigator.permissions.query({name:'geolocation'})).state==='granted'&&await posizione(pagina==='mappa')) aggiornaDove(); }catch{} };
// se il dispositivo non sa dove si trova (i PC non hanno il GPS) lo si può dire a mano; vale finché l'app resta aperta
function doveSei(){
  const p=[...Object.values(LUOGHI_ARRIVO).map(x=>[x.nome,x.tipo,x]),...Dati.righe('luoghi').slice(0,8).map(x=>[x.nome,TIPI[x.tipo]||'mappa',x])], sono=(x,nome)=>{ Dove.pos={lat:x.lat,lng:x.lng,nome}; chiudi(); if(pagina==='dove') disegna(); };
  apri(`${testaS('Dove sei?','marrone','mappa')}<div class="dentro"><p style="margin-top:0">${posizione.errore===1?'La posizione non è permessa per questa app. Puoi dirmelo tu, oppure permetterla nelle impostazioni del browser.':posizione.errore?'Questo dispositivo non riesce a dirmi dove si trova. Dimmelo tu.':'Scegli il posto più vicino a te.'}</p><form class="ricerca" data-dove novalidate><div class="campo"><input type="search" name="q" placeholder="Via o quartiere" aria-label="Via o quartiere" enterkeyhint="search"></div><button class="tasto blu">Cerca</button></form><p class="err" role="alert"></p><p><b>Oppure sei vicino a</b></p><div class="chips">${p.map(([n,i],k)=>`<button type="button" class="tasto" data-s="qui" data-v="${k}">${ic(i)}${esc(n)}</button>`).join('')}</div><button type="button" class="tasto pieno" data-s="riprova">${ic('gps')}Riprova con la posizione</button></div>`,{qui:k=>sono(p[k][2],p[k][0]),riprova:()=>{ chiudi(); Az.posizione(); }});
  $('[data-dove]',D()).onsubmit=async e=>{ e.preventDefault(); const q=e.target.q.value.trim(), er=$('.err',D()); if(!q) return; er.textContent=''; try{ const r=await trova(q); r?sono(r,q):er.textContent='Indirizzo non trovato.'; }catch{ er.textContent='Ricerca non riuscita, controlla la rete.'; } };
}
const trova=async q=>{ const r=await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=it&accept-language=it&viewbox=8.6,45.75,9.8,45.3&q='+encodeURIComponent(q))).json(); return r[0]?{lat:+r[0].lat,lng:+r[0].lon,indirizzo:r[0].display_name.split(',').slice(0,3).join(',')}:null; };
// ---- meteo: il giudizio nasce dalle singole ore, perché il codice «del giorno» riporta solo la condizione peggiore
const CIELI={neve:['neve','Neve'],temporali:['temporale','Temporali'],pioggia:['pioggia','Pioggia'],tratti:['pioggia','Pioggia a tratti'],nebbia:['nebbia','Nebbia'],forse:['pioggia','Possibile pioggia'],sole:['sole','Sole','Sereno'],misto:['velato','Sole e nuvole'],nuvole:['nuvola','Nuvole','Nuvoloso']}, FENOMENI=['neve','temporali','pioggia','tratti','nebbia','forse'];
const nevica=c=>(c>=71&&c<=77)||c===85||c===86, gradi=t=>String(Math.round(t)).replace('-','−')+'°', diCielo=n=>n<35?'sole':n<=75?'misto':'nuvole', media=(h,a,b)=>somma(h.cloud_cover.slice(a,b),x=>x)/(b-a);
// pioggia e probabilità valgono per l'ora precedente: quella caduta fra le 10 e le 11 è scritta alle 11
const oraM=(h,k)=>({t:h.temperature_2m[k],nubi:h.cloud_cover[k]??0,nebbia:h.weather_code[k]===45||h.weather_code[k]===48,mm:h.precipitation[k+1]??0,p:h.precipitation_probability[k+1]??0,cod:h.weather_code[k+1]??0});
function adesso(h){
  const i=h.time.findIndex(t=>new Date(t)>Date.now()-36e5); if(i<0||h.temperature_2m[i]==null) return null;
  const o=Array.from({length:10},(_,j)=>oraM(h,i+j)), ore=j=>new Date(h.time[i+j]).getHours(), da=j=>ore(j)===0?'da mezzanotte':ore(j)===1?'dall’una':`dalle ${ore(j)}`, fino=f=>{ const j=o.findIndex(x=>!f(x)); return j<0?'':` fino ${ore(j)===0?'a mezzanotte':ore(j)===1?'all’una':`alle ${ore(j)}`} circa`; };
  const piove=x=>x.mm>=.2&&x.p>=40, forse=x=>x.mm>=.2&&x.p>=20||x.p>=40, k=o.findIndex(piove), q=k<0&&(o.some(x=>x.mm>=.2&&x.p>=20)||o.filter(forse).length>1)?o.findIndex(forse):-1, n=o.findIndex((x,j)=>x.nebbia&&(!j||o[j+1]?.nebbia)), bianca=k>=0&&nevica(o[k].cod), c=diCielo(o[0].nubi);
  const acqua=q>=0?`Possibile pioggia${q?` ${da(q)} circa`:''}.`:k<0?'Niente pioggia nelle prossime ore.':(k?`${bianca?'Neve':'Pioggia'} ${da(k)} circa`:(bianca?'Nevica':'Piove')+fino(piove))+': più richiesta di taxi.', stato=k===0?'':n===0?`Nebbia${fino(x=>x.nebbia)}. `:`${{sole:'Sereno',misto:'Poco nuvoloso',nuvole:'Nuvoloso'}[c]}${n>0?`, nebbia ${da(n)} circa`:''}. `;
  return {t:o[0].t,testo:stato+acqua,breve:k<0&&q<0&&n<0?{sole:'sereno',misto:'poco nuvoloso',nuvole:'nuvoloso'}[c]:null,icona:k===0||k>0&&n!==0?(bianca?'neve':'pioggia'):n===0?'nebbia':q>=0?'pioggia':c==='sole'?(buio()?'luna':'sole'):c==='misto'&&!buio()?'velato':'nuvola'};
}
function tratto(h,a,b){
  const o=[]; for(let k=a;k<b;k++) o.push(oraM(h,k)); const bagnate=o.filter(x=>x.mm>=.2&&x.p>=40);
  return bagnate.some(x=>nevica(x.cod))?'neve':bagnate.some(x=>x.cod>=95)?'temporali':bagnate.length?'pioggia':o.filter(x=>x.nebbia).length>1?'nebbia':o.some(x=>x.mm>=.2&&x.p>=20)||o.filter(x=>x.p>=40).length>1?'forse':diCielo(media(h,a,b));
}
// mattina, pomeriggio e sera diventano una frase breve; di sera contano solo pioggia, neve e nebbia
function frase([m,p,s],giorno){
  const N=x=>CIELI[x][1], n=x=>N(x).toLowerCase(), cielo=x=>!FENOMENI.includes(x), sera=cielo(s)||s===p?'':`, ${n(s)} in serata`;
  if(cielo(m)&&cielo(p)) return ((m!==p&&m!=='misto'&&p!=='misto')?`${N(m)}, poi ${n(p)}`:CIELI[giorno][2]||N(giorno))+sera;
  if(m===p) return s===p?`${N(m)} tutto il giorno`:cielo(s)?`${N(m)} fino a sera`:N(m)+sera;
  if(m===s&&cielo(p)) return `${N(m)} mattina e sera`;
  return cielo(m)&&cielo(s)?`${N(m)}, ${n(p)} nel pomeriggio`:`${N(m)}, poi ${n(p)}${sera}`;
}
function prossimi(h){
  const l=[], primo=new Date().getHours()<5?0:1;
  for(let n=primo;n<primo+5;n++){
    const g=piuG(oggi(),n), i=h.time.indexOf(g+'T00:00'); if(i<0||h.temperature_2m[i+23]==null) break;
    let s=[[6,13],[13,19],[19,24]].map(([a,b])=>tratto(h,i+a,i+b)); if(s.includes('pioggia')&&s.includes('forse')) s=s.map(x=>x==='pioggia'||x==='forse'?'tratti':x);
    const t=h.temperature_2m.slice(i,i+24), d=diCielo(media(h,i+6,i+19)), f=FENOMENI.find(x=>x===s[0]||x===s[1]);
    l.push({nome:n===0?'Oggi':n===1?'Domani':Mai(fD(g,{weekday:'long'})),min:Math.min(...t),max:Math.max(...t),testo:frase(s,d),icona:CIELI[f||d][0]});
  }
  return l;
}
const meteoOra=()=>{ const m=V.meteo, h=m?.hourly, a=h?.cloud_cover&&Date.now()-m.q<432e5?adesso(h):null; return a?{h,a}:null; };
function bloccoMeteo(){
  const m=meteoOra(); if(!m) return ''; const g=prossimi(m.h);
  return `<div>${m.a.breve?`${gradi(m.a.t)}, ${m.a.breve}`:`${gradi(m.a.t)}. ${m.a.testo.replace(' Niente pioggia nelle prossime ore.','')}`}</div><button class="giorni" data-a="previsioni" aria-label="Previsioni dei prossimi giorni">${g.map(x=>`<span>${x.nome==='Oggi'||x.nome==='Domani'?x.nome:x.nome.slice(0,3)}${ic(x.icona)}<b>${gradi(x.max)}</b> ${gradi(x.min)}</span>`).join('')}${ic('dx')}</button>`;
}
function elencoMeteo(){
  const m=meteoOra(); if(!m) return ''; const riga=(i,nome,g,t)=>`<li class="voce tempo">${ic(i)}<span class="c"><span class="capo"><b>${nome}</b><span class="cifra">${g}</span></span>${t}</span></li>`;
  return `<h2>Meteo a Milano</h2><ul class="lista">${riga(m.a.icona,'Adesso',gradi(m.a.t),m.a.testo)}${prossimi(m.h).map(x=>riga(x.icona,x.nome,`${gradi(x.min)} / ${gradi(x.max)}`,x.testo)).join('')}</ul>`;
}
// l'ultima previsione resta sul telefono: si vede subito all'apertura e anche senza rete, per mezza giornata
async function meteo(){
  if(!V.meteo) try{ V.meteo=JSON.parse(localStorage.getItem('bs-meteo')||'null'); }catch{}
  const mostra=()=>{ const e=$('#meteo'); if(e){ e.innerHTML=bloccoMeteo(); $('#meteo2').innerHTML=elencoMeteo(); } }; mostra();
  if(meteo.corre||V.meteo&&Date.now()-V.meteo.q<18e5) return; meteo.corre=true;
  try{ const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=45.464&longitude=9.19&hourly=temperature_2m,precipitation,precipitation_probability,weather_code,cloud_cover&forecast_days=7&timezone=Europe%2FRome'); if(r.ok){ V.meteo={hourly:(await r.json()).hourly,q:Date.now()}; mostra(); localStorage.setItem('bs-meteo',JSON.stringify(V.meteo)); } }catch{} meteo.corre=false;
}
// ---- mappa
const icona=(n,cl)=>L.divIcon({className:'segno '+cl,html:ic(n),iconSize:[38,38],iconAnchor:[19,19]}), iconaMia=()=>L.divIcon({className:'segno io',html:taxi(1.15),iconSize:[24,52],iconAnchor:[12,26]});
function avviaMappa(){
  const u=Dati.righe('luoghi'), c=Dove.pos||u[0]||{lat:45.4642,lng:9.19};
  carta=L.map('mappa',{zoomControl:true}).setView([c.lat,c.lng],14); carta.attributionControl.setPrefix(''); L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(carta);
  segni=L.layerGroup().addTo(carta); carta.on('click',e=>proponi({lat:e.latlng.lat,lng:e.latlng.lng})); carta.on('contextmenu',e=>Az.luogo(null,{lat:e.latlng.lat,lng:e.latlng.lng})); mostraLuoghi(); setTimeout(()=>carta&&carta.invalidateSize(),200);
}
function proponi(p,nome){ const d=document.createElement('div'); d.innerHTML=`${nome?`<p style="margin:0 0 .5rem">${esc(nome)}</p>`:''}<button class="tasto blu">${ic('piu')}Segna questo posto</button>`; d.querySelector('button').onclick=()=>{ carta.closePopup(); Az.luogo(null,p); }; L.popup({closeButton:false,offset:[0,0],className:'proposta'}).setLatLng([p.lat,p.lng]).setContent(d).openOn(carta); }
function mostraLuoghi(){
  if(!carta) return; segni.clearLayers(); const tutti=Dati.righe('luoghi'), usati=Object.keys(TIPI).filter(t=>tutti.some(l=>l.tipo===t)); if(V.tipo&&!usati.includes(V.tipo)) V.tipo='';
  $('#filtri').innerHTML=usati.length>1?['',...usati].map(t=>`<button class="tasto" data-a="tipo" data-v="${t}" aria-pressed="${V.tipo===t}">${t?ic(TIPI[t]):''}${t||'Tutti'}</button>`).join(''):'';
  if(Dove.pos) L.marker([Dove.pos.lat,Dove.pos.lng],{icon:iconaMia(),alt:'La tua posizione',interactive:false}).addTo(segni);
  const l=tutti.filter(x=>!V.tipo||x.tipo===V.tipo).map(x=>({...x,d:Dove.dist(x)})).sort((a,b)=>a.d!=null?a.d-b.d:a.nome.localeCompare(b.nome,'it'));
  for(const x of l) L.marker([x.lat,x.lng],{icon:icona(TIPI[x.tipo]||'mappa',colPosto(x.tipo)),title:x.nome,alt:x.nome}).on('click',()=>vediLuogo(x.id)).addTo(segni);
  $('#luoghi').innerHTML=l.length?`<h2>I tuoi posti</h2><div class="palo">${l.map(x=>`<button class="fr ${colPosto(x.tipo)==='r'?'marrone':''} ${aOvest(x)?'sin':''}" data-a="vediluogo" data-v="${x.id}"><i></i>${ic(TIPI[x.tipo]||'mappa')}<span>${esc(x.nome)}<small>${esc(x.nota||x.tipo)}</small></span>${x.d!=null?`<span class="km">${num(x.d,x.d<10?1:0)}</span>`:''}</button>`).join('')}</div>`:'';
}
function vediLuogo(id){ const x=Dati.una('luoghi',id); if(!x) return; carta?.setView([x.lat,x.lng],16); apri(`${testaS(esc(x.nome),colPosto(x.tipo)==='r'?'marrone':'blu',TIPI[x.tipo]||'mappa')}<div class="dentro"><p class="tenue">${esc(x.tipo)}${x.indirizzo?', '+esc(x.indirizzo):''}</p>${x.nota?`<p style="white-space:pre-line;font-size:1.1rem">${esc(x.nota)}</p>`:''}<a class="piu" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}&travelmode=driving">${ic('dove')}Portami lì</a><button class="tasto pieno" data-s="modifica">Modifica</button></div>`,{modifica:()=>Az.luogo(id)}); }
// ---- azioni
const isoDi=(g,o)=>new Date(g+'T'+(o||'12:00')).toISOString();
const Az={
  corsa(id){
    const r=id&&Dati.una('corse',id), d=r?new Date(r.quando):new Date(), nuovaAltroGiorno=!r&&pagina==='incassi'&&V.per==='giorno'&&V.data!==oggiL(), g=nuovaAltroGiorno?V.data:gg(d);
    apri(`<form novalidate>${testaS(r?'Modifica corsa':'Nuova corsa','giallo')}<div class="dentro">${campo(['importo','Quanto hai incassato?','importo',{grande:1,fuoco:1}],r||{})}<div class="chips meta"><button type="button" class="tasto verde" data-s="tariffa" data-v="114">Malpensa 114</button><button type="button" class="tasto verde" data-s="tariffa" data-v="128">Orio 128</button></div><p class="err" role="alert"></p><p><b>${r?'Tocca come ti hanno pagato per salvare':'Tocca come ti hanno pagato e la corsa è salvata'}</b></p><div class="metodi">${Object.entries(METODI).map(([k,[n,i]])=>`<button type="button" class="ct ${MCOL[k]}" data-s="metodo" data-v="${k}" ${r?`aria-pressed="${r.metodo===k}"`:''}>${ic(i)}${n}</button>`).join('')}</div><div style="margin-top:1rem">${campoFoto()}</div><details ${r||nuovaAltroGiorno?'open':''} ><summary class="tasto pieno">${ic('cal')}Data, ora e note</summary><div style="margin-top:.8rem"><div class="due">${campo(['g','Giorno','data'],{g})}${campo(['o','Ora','ora'],{o:oraDi(d)})}</div>${campo(['nota','Note','testo'],r||{})}</div></details>${r?`<button type="button" class="tasto rosso pieno" style="margin-top:.8rem" data-s="elimina">Elimina corsa</button>`:''}</div></form>`,{
      tariffa:v=>{ $('[name=importo]',D()).value=v; },
      metodo:async v=>{ const f=$('form',D()), n=leggiN(f.importo.value); if(n===null||Number.isNaN(n)||n<=0||n>9999){ $('.err',D()).textContent='Scrivi prima l’importo, per esempio 18,50.'; f.importo.focus(); return; } if(!f.g.value||!f.o.value){ $('.err',D()).textContent='Controlla giorno e ora.'; return; }
        const ferma=r&&f.g.value===gg(d)&&f.o.value===oraDi(d), q=ferma?r.quando:isoDi(f.g.value,f.o.value);
        const s=await Dati.salva('corse',{...(r?{id}:{}),importo:n,metodo:v,quando:q,foto:await F.salva(),giornata:ferma?gC(r):lavor(new Date(q)),nota:f.nota.value.trim()||null}); chiudi(); navigator.vibrate?.(40); avvisa(`${eur(n)} ${v==='contanti'?'in contanti':v==='carta'?'con carta':v==='app'?'con app radiotaxi':'con buono'}: salvato`,r?null:()=>Dati.elimina('corse',s.id)); },
      elimina:()=>Dati.elimina('corse',id).then(()=>{chiudi();avvisa('Corsa eliminata',()=>Dati.salva('corse',{id,eliminato:false}));})
    }); const F=attivaFoto($('form',D()),'corsa',r?.foto); $('[name=importo]',D()).oninput=()=>{$('.err',D()).textContent=''}; $('form',D()).onsubmit=e=>{e.preventDefault(); if(r) suAzione.metodo(r.metodo); else $('.metodi button',D()).focus();};
  },
  rifornimento(id){ const r=id&&Dati.una('rifornimenti',id), d=r?new Date(r.quando):new Date(); let F;
    modulo({stile:['blu','benzina'],titolo:r?'Modifica rifornimento':'Nuovo rifornimento',prima:campoFoto(),pronto:f=>{F=attivaFoto(f,'rifornimento',r?.foto)},val:r?{...r,g:gg(d),o:oraDi(d)}:{g:oggi(),o:oraDi(d),pieno:true},campi:[[['g','Giorno','data',{serve:1}],['o','Ora','ora',{serve:1}]],[['importo','Quanto (€)','importo',{serve:1}],['litri','Litri','numero']],['km','Km dell’auto','intero',{nota:kmAuto()?`Ultimi segnati: ${num(kmAuto())}`:''}],['pieno','Hai fatto il pieno?','si'],['nota','Note','testo']],
      salva:async({g,o,...x})=>Dati.salva('rifornimenti',{...x,foto:await F.salva(),...(r?{id}:{}),quando:isoDi(g,o)}).then(()=>avvisa('Rifornimento salvato')),elimina:r&&(()=>togli('rifornimenti',id,'Rifornimento'))}); },
  km(g){ const id='km-'+g, r=Dati.una('km_giorni',id), ma=new Date().getHours()<14, prec=Dati.righe('km_giorni').filter(x=>x.giorno<g).sort((a,b)=>a.giorno<b.giorno?1:-1)[0], u=prec&&(prec.sera??prec.mattina);
    modulo({stile:['verde','km'],titolo:g===oggiL()?'Km di oggi':'Km di '+fD(g,{day:'numeric',month:'long'}),val:r||{},campi:[['mattina','Km al mattino','intero',{fuoco:r?.mattina==null&&ma,nota:u?`Il giorno prima segnavi ${num(u)}`:''}],['sera','Km alla sera','intero',{fuoco:r?.mattina!=null||!ma}],['nota','Note','testo']],
      salva:o=>{ if(o.mattina==null&&o.sera==null) return 'Scrivi almeno uno dei due.'; if(o.mattina!=null&&o.sera!=null&&o.sera<o.mattina) return 'I km della sera sono meno di quelli del mattino: ricontrolla.'; return Dati.salva('km_giorni',{id,giorno:g,...o}).then(()=>avvisa('Km salvati')); },elimina:r&&(()=>togli('km_giorni',id,'Giorno'))}); },
  kmaltro(){ modulo({stile:['verde','cal'],titolo:'Quale giorno?',val:{g:piuG(oggi(),-1)},etich:'Avanti',campi:[['g','Giorno','data',{serve:1}]],salva:({g})=>{ setTimeout(()=>Az.km(g),0); }}); },
  nota(g,el){ const id=el?.dataset?.id, r=id&&Dati.una('note',id); modulo({stile:['bianco','cal'],titolo:r?'Modifica nota':'Nuova nota',val:r||{giorno:g},campi:[['testo','Cosa devi ricordare?','area',{serve:1,fuoco:!r}],[['giorno','Giorno','data',{serve:1}],['ora','Ora (se serve)','ora']]],salva:o=>Dati.salva('note',{...o,...(r?{id}:{})}).then(()=>avvisa('Nota salvata')),elimina:r&&(()=>togli('note',id,'Appunto'))}); },
  spunta(id){ const r=Dati.una('note',id); Dati.salva('note',{id,fatto:!r.fatto}); },
  radio(id){ const r=id&&Dati.una('radiotaxi',id); modulo({stile:['blu','radio'],titolo:r?'Modifica':'Radiotaxi: nuova voce',val:r||{},campi:[['titolo','Titolo','testo',{serve:1,fuoco:!r}],['telefono','Telefono','tel'],['testo','Testo','area']],salva:o=>Dati.salva('radiotaxi',{...o,...(r?{id}:{})}).then(()=>avvisa('Salvato')),elimina:r&&(()=>togli('radiotaxi',id,'Appunto'))}); },
  intervento(id){ const r=id&&Dati.una('interventi',id); modulo({stile:['blu','chiave'],titolo:r?'Modifica intervento':'Nuovo intervento',val:r||{giorno:oggi(),tipo:'Tagliando'},campi:[['tipo','Che lavoro è?','scelta',{serve:1,voci:[...new Set(['Tagliando','Gomme','Freni','Riparazione','Carrozzeria','Tassametro','Altro',...(r?[r.tipo]:[])])]}],['giorno','Giorno','data',{serve:1}],['descrizione','Cosa è stato fatto','area'],[['km','Km dell’auto','intero'],['costo','Costo (€)','importo']],['officina','Officina','testo',{voci:[...new Set(Dati.righe('interventi').map(x=>x.officina).filter(Boolean))]}]],salva:o=>Dati.salva('interventi',{...o,...(r?{id}:{})}).then(()=>avvisa('Intervento salvato')),elimina:r&&(()=>togli('interventi',id,'Intervento'))}); },
  scadenza(id){ const r=id&&Dati.una('scadenze',id); modulo({stile:['blu','orologio'],titolo:r?esc(r.nome):'Nuova scadenza',val:r||{},campi:[['nome','Cosa scade?','testo',{serve:1,fuoco:!r,voci:['Assicurazione','Patente','Licenza taxi','Tagliando','Cambio gomme','Visita medica']}],['giorno','Quando scade','data'],['ogni_mesi','Si ripete ogni quanti mesi?','intero',{nota:'Lascia vuoto se non si ripete'}],['nota','Note','testo']],salva:o=>Dati.salva('scadenze',{...o,...(r?{id}:{})}).then(()=>avvisa('Scadenza salvata')),elimina:r&&(()=>togli('scadenze',id,'Promemoria'))}); },
  rinnova(id){ const r=Dati.una('scadenze',id); modulo({stile:['blu','orologio'],titolo:esc(r.nome),prima:'<p>Bene, fatto anche questo. Quando scade la prossima volta?</p>',val:{giorno:r.ogni_mesi?piuM(r.giorno,r.ogni_mesi):''},campi:[['giorno','Prossima scadenza','data']],salva:o=>Dati.salva('scadenze',{id,giorno:o.giorno}).then(()=>avvisa('Scadenza aggiornata'))}); },
  luogo(id,p){ const r=id&&Dati.una('luoghi',id); modulo({stile:['marrone','mappa'],titolo:r?'Modifica posto':'Segna questo posto',val:r||{tipo:V.tipo||'Bagno',...p},campi:[['nome','Nome','testo',{serve:1,fuoco:!r}],['tipo','Che posto è?','scelta',{voci:Object.keys(TIPI)}],['nota','Note','area'],['indirizzo','Indirizzo','testo']],salva:o=>Dati.salva('luoghi',{...(r?{id}:p),...o}).then(()=>avvisa('Posto salvato')),elimina:r&&(()=>togli('luoghi',id,'Posto'))}); },
  async luogoqui(){ avvisa('Cerco la tua posizione',null,'',20000); const p=await posizione(true); if(!p) return avvisa('Posizione non disponibile su questo dispositivo: tocca il punto sulla mappa o cerca l’indirizzo.'); carta?.setView([p.lat,p.lng],17); mostraLuoghi(); Az.luogo(null,{...p}); },
  // si ricopre da solo dopo mezzo minuto, cambiando schermata o lasciando l'app
  vedo(){ if(V.vedo) return copri(); V.vedo=true; disegna(); clearTimeout(tVedo); tVedo=setTimeout(copri,30000); },
  previsioni(){ apri(`${testaS('Che tempo farà','blu','sole')}<div class="dentro">${elencoMeteo().replace('<h2>','<h2 style="margin-top:0">')||'<p>Previsioni non disponibili adesso.</p>'}</div>`); },
  vediluogo:id=>vediLuogo(id), tipo(v){ V.tipo=v; mostraLuoghi(); },
  per(v){ V.per=v; disegna(); }, vaigiorno(v){ V.per='giorno'; V.data=v; disegna(true); }, vaimese(v){ V.per='mese'; V.data=v; disegna(true); },
  sposta(v){ v=+v; V.data=V.per==='giorno'?piuG(V.data,v):V.per==='settimana'?piuG(V.data,7*v):piuM(V.data,V.per==='mese'?v:12*v); if(V.data>oggiL()) V.data=oggiL(); disegna(); },
  async excel(){
    if(V.preparo) return; V.preparo=true; let e='';
    try{ if(!V.pronto){ avvisa('Preparo il file'); if(navigator.onLine&&Dati._giro) await Promise.race([Dati._giro,new Promise(r=>setTimeout(r,5000))]); V.pronto={nome:`Il taxi di Papà ${oggi()}.xlsx`,blob:await Excel.crea(Excel.fogli())}; }
      const {nome,blob}=V.pronto, come=await Excel.consegna(nome,blob); if(come!=='ritocca') V.pronto=null;
      e=come==='scaricato'?`Fatto. Trovi «${nome}» nella cartella Download.`:come==='condiviso'?'Fatto.':come==='ritocca'?'Il file è pronto: tocca di nuovo per salvarlo.':'';
      if(e&&Dati.stato!=='ok') e+=' Contiene i dati salvati su questo dispositivo: gli ultimi segnati altrove potrebbero mancare.';
    }catch(x){ console.warn('excel',x); V.pronto=null; e='Non sono riuscito a creare il file. Riprova.'; }
    V.preparo=false; V.esito=e; $('#avviso').classList.remove('su'); if(pagina==='esporta') disegna();
  },
  finestra(v){ Dove.finestra=+v; disegna(); }, arrivi(v){ vediArrivi(v); },
  async aggiornadove(){ avvisa('Aggiorno gli arrivi'); await aggiornaDove(true); }, async posizione(){ avvisa('Cerco dove sei',null,'',20000); const p=await posizione(); $('#avviso').classList.remove('su'); if(p) disegna(); else if(pagina==='dove'&&!D().open) doveSei(); }, dovesei(){ posizione.errore=0; doveSei(); },
  mesecal(v){ V.cal=piuM(V.cal+'-01',+v).slice(0,7); disegna(); }, sceglig(v){ V.giorno=v; disegna(); }, veic(v){ V.veic=v; disegna(); },
  imp(v,el){ const k=el.dataset.k; k==='notte'?Dati.setImp({notte:v}):Dati.setMio({[k]:v}); aspetto(); },
  async cuore(id){ const {error}=await sb.rpc('metti_cuore',{msg:id}); if(error) return avvisa('Serve la rete per mandare il cuore'); const m=Dati.messaggi.find(x=>x.id===id); if(m) m.cuore_il=new Date().toISOString(); disegna(); },
  messaggio(){ modulo({stile:['marrone','cuore'],titolo:'Messaggio per papà',campi:[['testo','Testo','area',{serve:1,fuoco:1}],['giorno','Giorno (se vuoi)','data']],salva:async o=>{ const {error}=await sb.from('messaggi').insert(o); if(error) return 'Non sono riuscito a salvarlo. Controlla la rete e riprova.'; await Dati.sincronizza(); avvisa('Messaggio salvato'); }}); },
  viamsg(id){ apri(`${testaS('Eliminare il messaggio?')}<div class="dentro"><p>Papà non lo vedrà più.</p><button class="piu" data-s="si">Elimina il messaggio</button></div>`,{si:async()=>{ const {error}=await sb.from('messaggi').delete().eq('id',id); chiudi(); if(error) avvisa('Non riuscito, riprova'); else Dati.sincronizza(); }}); },
  async nuovapw(){ if(!io.altro) return avvisa(`${Mai(altro())} non ha ancora attivato il suo accesso`); const {data,error}=await sb.rpc('codice_nuova_password'); if(error) return avvisa('Non riuscito, controlla la rete e riprova'); apri(`${testaS('Link per '+esc(altro()))}<div class="dentro"><p>Aprilo sul suo telefono entro 24 ore: gli chiede solo la nuova password. Vale una volta.</p><p class="foglio" style="overflow-wrap:anywhere;user-select:all">${location.origin+location.pathname}#attiva=${esc(data)}-r</p></div>`); },
  chiudigiornata(){ const h=new Date().getHours(), g=h<5?piuG(oggi(),-1):oggi(), id='km-'+g, r=Dati.una('km_giorni',id), c=delGiorno('corse',g), t=somma(c,x=>x.importo);
    const kp=kmPercorsi()[g], dm=meteoOra(), do_=dm&&prossimi(dm.h).find(x=>x.nome==='Domani');
    modulo({classe:'notte',etich:'A domani',val:r||{},testata:`<div class="scena-sera">${SERA}<div class="alto"><div><h1 tabindex="-1">Buon riposo, ${esc(nomeMio())}</h1>${Mai(fD(g))}</div>${chiudiX()}</div></div>`,
      prima:`<div class="stampante"><div class="scontrino"><b>Il taxi di Papà</b><p>${fD(g,{day:'numeric',month:'long',year:'numeric'})}</p><hr>${Object.entries(METODI).map(([k,[n]])=>`<div><span>${n}</span><span>${eur(somma(c.filter(x=>x.metodo===k),x=>x.importo)).slice(2)}</span></div>`).join('')}<hr><div class="tot"><span>Totale</span><span>${eur(t)}</span></div><div><span>${c.length} ${c.length===1?'corsa':'corse'}</span><span>${kp!=null?num(kp)+' km':''}</span></div>${do_?`<hr><p>Domani ${do_.testo.toLowerCase()}</p>`:''}</div></div>`,campi:[['sera','Km alla sera','intero',{nota:r?.mattina!=null?`Stamattina: ${num(r.mattina)}`:'Se non li vuoi segnare, lascia vuoto'}]],
      salva:async o=>{ if(o.sera!=null){ if(r?.mattina!=null&&o.sera<r.mattina) return 'I km della sera sono meno di quelli del mattino: ricontrolla.'; await Dati.salva('km_giorni',{id,giorno:g,sera:o.sera}); } avvisa(o.sera!=null&&r?.mattina!=null?`Oggi hai fatto ${num(o.sera-r.mattina)} km. Buon riposo.`:'Giornata chiusa. Buon riposo.'); }}); },
  esci(){ const n=Dati.inCoda(); apri(`${testaS('Vuoi uscire?')}<div class="dentro"><p>${n?`<b class="rit">Attenzione: ${n} ${n===1?'dato non è ancora stato inviato e andrebbe perso':'dati non sono ancora stati inviati e andrebbero persi'}.</b> Aspetta di avere rete.`:'I tuoi dati restano al sicuro. Per rientrare servono nome utente e password.'}</p><button class="piu" data-s="si">Esci${n?' lo stesso':''}</button></div>`,{si:async()=>{ await Accesso.esci(); location.hash=''; location.reload(); }}); }
};
// ---- aspetto
function buio(){ const S=[[8,17],[7.5,17.8],[6.7,18.6],[6.6,20],[6,20.7],[5.6,21.2],[5.8,21.1],[6.4,20.4],[7,19.5],[7.6,18.4],[7.4,16.9],[7.9,16.7]][new Date().getMonth()], h=new Date().getHours()+new Date().getMinutes()/60; return h<S[0]||h>=S[1]; }
function aspetto(){ const d=document.documentElement, pr=JSON.parse(localStorage.getItem('bs-aspetto')||'{}'), t=io?Dati.mio('tema','auto'):pr.tema||'auto', x=io?Dati.mio('testo','grande'):pr.testo||'grande'; d.dataset.tema=t==='auto'?(buio()?'scuro':'chiaro'):t; d.dataset.testo=x; $('meta[name=theme-color]').content=d.dataset.tema==='scuro'?'#0b141d':io&&STRADA.includes(pagina)&&pagina!=='oggi'?'#565c61':'#7db1d6'; localStorage.setItem('bs-aspetto',JSON.stringify({tema:t,testo:x})); }
// ---- menu: resta lo stesso fra una schermata e l'altra, così sugli schermi larghi il taxi può scorrere da una voce all'altra
function menu(alto){
  const n=$('nav'); if(n.dataset.ruolo!==io.ruolo){ n.dataset.ruolo=io.ruolo;
    n.innerHTML=`<div class="insegna-menu">${cielo({prato:0})}<span class="logo ct verde">Il taxi di Papà</span></div><div class="vie-menu"><span class="taxi-menu ferma" aria-hidden="true">${taxi(1.35)}</span>`+[...SEZ,...(io.ruolo==='figlio'?[['messaggi','Messaggi','cuore']]:[])].map(([k,t,i],x)=>`<a href="#${k}" data-m="${k}" class="${x>4?'solo-largo':k==='altro'?'altro':''}${k==='rifornimenti'||k==='esporta'?' stacco':''}"><span>${ic(i)}</span>${t}</a>`).join('')+'</div>'; }
  n.querySelectorAll('a').forEach(a=>{ const k=a.dataset.m, v=pagina===k?'page':!alto&&k==='altro'?'true':null; v?a.setAttribute('aria-current',v):a.removeAttribute('aria-current'); });
  parcheggia();
}
// il taxi si ferma accanto alla voce aperta: sale tenendo la destra, e quando scende si gira
function parcheggia(){
  const x=$('.taxi-menu'), a=$('nav a[aria-current=page]'); if(!x) return; const y=a&&a.offsetParent?a.offsetTop+a.offsetHeight/2:null;
  x.style.opacity=y==null?0:1; if(y==null) return; const da=x.dataset.y===undefined?null:+x.dataset.y, r=x.offsetHeight/2;
  if(da!=null&&Math.abs(da-y)>4&&!x.classList.contains('ferma')) x.classList.toggle('giu',y>da);
  x.style.top=y-r+'px'; x.dataset.y=y; if(da==null) requestAnimationFrame(()=>requestAnimationFrame(()=>x.classList.remove('ferma'))); a.scrollIntoView({block:'nearest'});
}
addEventListener('resize',()=>{ const x=$('.taxi-menu'); if(!x) return; x.classList.add('ferma'); parcheggia(); requestAnimationFrame(()=>requestAnimationFrame(()=>x.classList.remove('ferma'))); });
document.fonts?.ready.then(()=>dispatchEvent(new Event('resize')));
// ---- disegno
function disegna(cima){
  if(!io) return; aspetto(); const app=$('#app'); let m=$('main');
  if(!m){ app.innerHTML=`<nav aria-label="Sezioni"></nav><main></main>`; m=$('main'); }
  const alto=SEZ.slice(0,5).some(s=>s[0]===pagina);
  menu(alto);
  if(pagina==='mappa'&&carta&&$('#mappa')) return mostraLuoghi();
  if(carta){ carta.remove(); carta=null; }
  const ap=document.activeElement, sel=ap&&ap.dataset&&ap.dataset.a?`[data-a="${ap.dataset.a}"]${ap.dataset.v!=null?`[data-v="${CSS.escape(ap.dataset.v)}"]`:''}`:null;
  m.dataset.p=pagina; document.body.dataset.fondo=m.dataset.t=STRADA.includes(pagina)?'strada':'cartelli'; m.innerHTML=S[pagina]()+'</div>'; curvaOggi(); if(cima) scrollTo(0,0); else if(sel) $(sel,m)?.focus({preventScroll:true});
  if(pagina==='mappa') avviaMappa(); if(pagina==='oggi'){ meteo(); aggiornaDove(); } if(pagina==='dove'&&!cima) return; if(pagina==='dove') aggiornaDove();
}
// la curva di Oggi si ridisegna sulla larghezza vera dello schermo e del testo
function curvaOggi(){ const e=$('.scena'); if(!e) return; const c=curva(Math.max(300,+(e.clientWidth/Math.min(parseFloat(getComputedStyle(document.documentElement).fontSize),innerWidth*.052)*20).toFixed(3))); $('#curva').innerHTML=c.svg; e.style.setProperty('--casa',`calc(var(--r)*${c.casa})`); }
addEventListener('resize',curvaOggi);
function vai(){ const h=location.hash.slice(1); if(h.startsWith('attiva=')) return; if(h==='corsa'){ history.replaceState(null,'','#incassi'); pagina='incassi'; V.per='giorno'; V.data=oggiL(); disegna(true); return Az.corsa(); } if(h==='incassi'&&pagina!=='incassi') V.data=oggiL(); pagina=Object.hasOwn(S,h)?h:'oggi'; V.esito=''; V.pronto=null; clearTimeout(tVedo); V.vedo=false; chiudi(); disegna(true); if(pagina==='esporta') Dati.sincronizza(); if(pagina==='mappa'||pagina==='dove') posSilenziosa().then(()=>pagina==='mappa'&&mostraLuoghi()); }
document.addEventListener('click',e=>{
  const s=e.target.closest('[data-s]'); if(s){ const k=s.dataset.s; if(k==='chiudi') return chiudi(); return suAzione?.[k]?.(s.dataset.v); }
  const b=e.target.closest('[data-a]'); if(b&&Az[b.dataset.a]) Az[b.dataset.a](b.dataset.v,b);
});
D().addEventListener('click',e=>{ if(e.target===D()&&!D().querySelector('form')) chiudi(); });
document.addEventListener('submit',async e=>{ if(e.target.dataset.f!=='cerca') return; e.preventDefault(); const q=e.target.q.value.trim(); if(!q) return; try{ const p=await trova(q); if(!p) return avvisa('Indirizzo non trovato'); carta.setView([p.lat,p.lng],17); proponi(p,p.indirizzo); }catch{ avvisa('Ricerca non riuscita, controlla la rete'); } });
// ---- ingresso
function ingresso(cod){
  document.documentElement.dataset.testo='grande'; aspetto(); const reset=cod&&/-r$/.test(cod); if(cod) cod=cod.replace(/-r$/,'');
  const att=cod!=null, ut=(n)=>`<label class="campo">${n}<input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>`;
  document.body.dataset.fondo='cartelli';
  $('#app').innerHTML=`<div class="ingresso">${cielo({trave:1,via:1,prato:210})}<div class="ct verde">Il taxi di Papà</div><form novalidate>${att?`<h1>${reset?'Scegli la nuova password':'Attiva il tuo accesso'}</h1>`:''}${att&&!cod?'<label class="campo">Codice di attivazione<input name="c" autocomplete="off" autocapitalize="characters"></label>':''}${reset?'':ut(att?'Scegli un nome utente':'Nome utente')}<div class="foglio campo password"><label class="campo">${att?'Scegli una password, almeno 8 caratteri':'Password'}<input name="p" type="password" autocomplete="${att?'new-password':'current-password'}"></label><button type="button" class="tasto" id="mostra" aria-label="Mostra la password">Mostra</button></div><p class="err" role="alert"></p><button class="piu">${att?'Attiva ed entra':'Entra'}</button><button type="button" class="tasto pieno" id="cambia">${att?'Ho già un accesso':'Ho un codice di attivazione'}</button></form></div>`;
  const f=$('form'); $('#mostra').onclick=e=>{ const v=f.p.type==='password'; f.p.type=v?'text':'password'; e.target.textContent=v?'Nascondi':'Mostra'; e.target.setAttribute('aria-label',v?'Nascondi la password':'Mostra la password'); };
  $('#cambia').onclick=()=>{ history.replaceState(null,'',location.pathname); ingresso(att?null:''); };
  f.onsubmit=async e=>{ e.preventDefault(); const er=$('.err'), b=$('.piu'); er.textContent=''; let u=f.u?.value.trim()||''; if((!reset&&!u)||!f.p.value) return er.textContent='Scrivi nome utente e password.'; b.disabled=true;
    try{ if(att){ u=await Accesso.attiva(cod||f.c.value,u,f.p.value); history.replaceState(null,'',location.pathname); } io=await Accesso.entra(u,f.p.value); await parti(); }catch(x){ er.textContent=x.message; } b.disabled=false; };
}
// la prima volta papà legge che i dati sono in comune, prima di segnare qualsiasi cosa
function benvenuto(){ apri(`${testaS('Benvenuto, papà')}<div class="dentro"><p style="font-size:1.1rem">Quest’app la usate in due: tu e ${esc(altro())}.</p><p>Vedete le stesse cose: corse e incassi, rifornimenti, km, note, posti, scadenze e foto degli scontrini. Tutti e due potete aggiungere, correggere, cancellare ed esportare.</p><p>Così, se ti serve una mano, ${esc(altro())} può aiutarti anche da lontano.</p><button class="piu" data-s="si">Ho capito</button></div>`,{si:chiudi}); D().addEventListener('close',()=>Dati.setMio({benvenuto:true}),{once:true}); }
async function parti(){
  await Dati.apri(io); Dati.alCambio=solo=>{ const s=$('#stato'); if(s) s.innerHTML=statoSync(); if(!solo&&!D().open) disegna(); else if(!solo) D().addEventListener('close',()=>disegna(),{once:true}); };
  $('#app').innerHTML=''; vai(); posSilenziosa(); navigator.storage?.persist?.();
  await Dati.sincronizza();
  if(Dati.stato==='ok'&&!Dati.imp('avviato')){ for(const [id,nome,m] of [['sc-revisione','Revisione',12],['sc-bollo','Bollo auto',12],['sc-tassametro','Taratura tassametro',null]]) if(!Dati.t.scadenze[id]) await Dati.salva('scadenze',{id,nome,ogni_mesi:m}); await Dati.setImp({avviato:true}); }
  if(io.ruolo==='papa'&&Dati.stato==='ok'&&!Dati.mio('benvenuto')) benvenuto();
}
addEventListener('hashchange',()=>{ const h=location.hash; if(h.startsWith('#attiva=')) return location.reload(); if(io) vai(); });
addEventListener('online',()=>Dati.sincronizza()); addEventListener('offline',()=>Dati.sincronizza());
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&io){ if(!D().open&&pagina==='oggi') disegna(); Dati.sincronizza(); aggiornaDove(); } });
D().addEventListener('close',()=>{ if(pagina==='dove'&&io) disegna(); });
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') copri(); }); addEventListener('pagehide',copri);
let battito=0;
setInterval(()=>{ if(document.visibilityState!=='visible'||!io) return; if(++battito%10===0||Dati.inCoda()) Dati.sincronizza(); aspetto(); if(pagina==='dove'||pagina==='oggi') aggiornaDove(); if(pagina==='oggi') meteo(); },60000);
setInterval(()=>{ if(document.visibilityState==='visible'&&io) Dati.guarda(); },15000);
sb.auth.onAuthStateChange((ev)=>{ if(ev==='SIGNED_OUT'&&io&&localStorage.getItem('bs-utente')) avvisa('Serve rientrare con la password',()=>{ io=null; Dati.utente=null; ingresso(null); },'Entra'); if(ev==='TOKEN_REFRESHED') setTimeout(()=>Dati.sincronizza(),0); });
(async()=>{ if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{}); const m=location.hash.match(/^#attiva=([\w-]+)/); io=Accesso.salvato(); if(m){ io=null; return ingresso(m[1]); } if(io) await parti(); else ingresso(null); })();
