// Il giro dell'app: scurisce lo schermo, lascia in luce il pezzo di cui si parla e, nel menu, il posto dove si trova
'use strict';
const Tour={
  i:-1, passi:[], el:null,
  // [schermata, cosa mettere in luce, titolo, testo, dove si trova: voce del menu o «altro»]
  elenco(primo){
    const largo=innerWidth>=900, giu=n=>largo?`Nel menu a sinistra, <b>${n}</b>.`:`In basso, <b>${n}</b>.`, alt=n=>largo?`Nel menu a sinistra, <b>${n}</b>.`:`In basso tocca <b>Altro</b>, poi <b>${n}</b>.`, papa=io.ruolo==='papa', a=esc(altro());
    return [
      ['oggi',null,primo&&papa?'Ciao papà, ecco la tua app':'Il giro dell’app',`${primo&&papa?'Ti faccio vedere come funziona. Bastano due minuti, e puoi rifarlo quando vuoi.':'Vediamo come funziona e dove si trovano le cose.'}<br><br>Quest’app la usate in due, tu e ${a}: vedete le stesse cose e tutti e due potete aggiungere, correggere ed eliminare. Così, se serve, ${a} può ${papa?'aiutarti':'darti una mano'} anche da lontano.`],
      ['oggi','.ora-qui [data-a=corsa]','Segna una corsa',`Finita la corsa, tocca qui. Scrivi quanto hai incassato e tocca come ti hanno pagato: è già salvata. ${Voce.R?'Se tocchi il microfono puoi dirla a voce: «ventitré e cinquanta, carta». ':''}Puoi anche fotografare lo scontrino e l’importo lo legge l’app.`,'oggi'],
      ['oggi','.duo [data-a=parla]','Parla con l’app',`${Voce.R?'Tocca il microfono e parla':'Tocca qui e scrivi'}: «segna 23 e 50 carta», «portami al Q8 più vicino», «chi esce stasera?». Prima di salvare controlli sempre tu.`,'oggi'],
      ['oggi','.duo a','In auto','Tasti molto grandi per quando sei fermo in macchina: corsa, dove andare, benzina e microfono.','oggi'],
      ...(papa?[['oggi','.bisogno','Se hai bisogno',`Prepara un messaggio per ${a} con il posto dove sei. Tocca WhatsApp o SMS, poi Invia.`,'oggi']]:[]),
      ['oggi','.velo','L’incasso è nascosto','Così il cliente non vede quanto hai fatto e quante corse. Tocca qui per vederli: dopo mezzo minuto si coprono di nuovo da soli.','oggi'],
      ['oggi','.traduci','Cliente straniero','Tocca <b>Traduci</b>: si apre Google Traduttore. Lì tocca <b>Traduzione dal vivo</b> o <b>Conversazione</b>, scegli la lingua e parlate a turno: traduce lui.','oggi'],
      ['oggi','#meteo','Il tempo','Le previsioni a Milano. Toccale per leggerle in grande.','oggi'],
      ['oggi','#consiglio','Dove conviene andare','La freccia indica il posto dove stanno per arrivare più persone.','oggi'],
      ['oggi','.scena .casa','A fine giornata','Tocca <b>CASA</b>: vedi il conto della giornata e segni i km della sera.','oggi'],
      ['incassi','main .segmenti','Incassi',`${giu('Incassi')} Il conto del giorno, della settimana, del mese e dell’anno. Per correggere una corsa, toccala.`,'incassi'],
      ['dove','.palo,.dove>.foglio','Dove andare',`${giu('Dove')} Treni e aerei in arrivo, con le persone stimate verso i taxi. Tocca una freccia per vedere quali sono. Lo schermo qui resta acceso.`,'dove'],
      ['dove','#citta','In città','Quello che muove più gente: partite, concerti grandi, scioperi e fiere. Appena sopra trovi chi esce stasera, in ordine di orario, e poi la metro e le strade: se una linea si ferma, te lo dice anche in Oggi.','dove'],
      ['eventi','#ev-filtri','Eventi',`${alt('Eventi')} Concerti, teatri, partite, fiere e scioperi di tutta Milano. Con questi cartelli scegli quando, cosa e dove.`,'eventi'],
      ['eventi','.gdi:nth-of-type(2),.mese-ev,#ev-elenco .lista','I giorni si aprono','Tocca un giorno per aprirlo o chiuderlo. L’ora scritta in grande è quando esce la gente. Tocca un evento e ti ci puoi far portare.','eventi'],
      ['mappa','#strati','La mappa',`${giu('Mappa')} Tocca questi tasti per vedere chi esce oggi da teatri e concerti, i posteggi taxi, i bagni e i prezzi della benzina da Q8.`,'mappa'],
      ['mappa','#mappa','I tuoi posti','Tocca un punto della mappa per segnarlo: un bar, un bagno pulito, un’officina.','mappa'],
      ...(largo?[]:[['altro','.incroci','Tutto il resto','In basso, <b>Altro</b>. Da qui si aprono tutte le altre sezioni. Ecco le più utili.','altro']]),
      ['rifornimenti','main .piu','Rifornimenti',`${alt('Rifornimenti')} Fotografa lo scontrino: importo e litri si scrivono da soli. Con i km ti dice anche quanto consuma l’auto.`,'rifornimenti'],
      ['spese','#resta','Spese',`${alt('Spese')} Pedaggi, lavaggi, quota del radiotaxi. Qui vedi quanto resta ogni mese.`,'spese'],
      ['chilometri','main .piu','Chilometri',`${alt('Chilometri')} Fotografa il cruscotto: i km si scrivono da soli, tu controlli e salvi. La mattina, la sera o tutti e due.`,'chilometri'],
      ['calendario','.mese','Calendario',`${alt('Calendario')} Tocca un giorno per scrivere una nota. Il giorno giusto la ritrovi in Oggi.`,'calendario'],
      ['radiotaxi','main .foglio','Radiotaxi',`${alt('Radiotaxi')} I numeri utili e i buoni ancora da incassare: quando ti pagano, li segni qui.`,'radiotaxi'],
      ['veicolo','.scad','Scadenze dell’auto',`${alt('Veicolo')} Revisione, bollo, tagliando. Verde è a posto, giallo si avvicina, rosso è scaduta.`,'veicolo',()=>{ V.veic='scadenze'; }],
      ...(PONTE?[]:[['documenti','main .piu','Documenti',`${alt('Documenti')} Libretto, patente, carta d’identità: li fotografi o scegli il PDF, dai il nome che vuoi e li ritrovi qui, anche senza rete.`,'documenti']]),
      ['impostazioni','[data-a=tour]','Per rifare il giro',`${alt('Impostazioni')} Tocca qui quando vuoi rivedere tutto. Più in basso ci sono la grandezza del testo, i colori e il cestino, per riprendere quello che hai eliminato.`,'impostazioni'],
      ['oggi',null,'È tutto','Non serve ricordarsi ogni cosa: comincia dalle corse, il resto viene da sé.']
    ];
  },
  avvia(primo){ if(!io) return; if(D().open) chiudi(); this.primo=!!primo; this.da=pagina; this.passi=this.elenco(primo); this.crea(); this.vai(0); },
  crea(){ this.el?.remove(); const e=this.el=document.createElement('div'); e.id='tour'; e.setAttribute('role','dialog'); e.setAttribute('aria-modal','true'); e.setAttribute('aria-labelledby','tour-t'); e.innerHTML='<svg aria-hidden="true"><path fill-rule="evenodd"/><g></g></svg><div class="carta"></div>'; document.body.append(e);
    e.onclick=x=>{ const b=x.target.closest('[data-t]'); if(!b) return; x.stopPropagation(); b.dataset.t==='x'?this.chiudi():this.vai(this.i+ +b.dataset.t); };
    $('#app').inert=true; document.documentElement.style.overflow='hidden'; },
  vai(i){
    if(i>=this.passi.length) return this.chiudi(); this.i=Math.max(0,i); const [p,,tit,txt,,prima]=this.passi[this.i], n=this.passi.length; prima?.();
    if(pagina!==p){ history.replaceState(null,'','#'+p); vai(); } else if(prima) disegna();
    $('.carta',this.el).innerHTML=`<div class="conta" aria-label="Passo ${this.i+1} di ${n}"><i style="width:${(this.i+1)/n*100}%"></i>${taxi(1.05,`left:${(this.i+.5)/n*100}%`)}</div><h1 id="tour-t" tabindex="-1">${tit}</h1><p>${txt}</p><div class="tasti">${this.i?`<button class="tasto quadro" data-t="-1" aria-label="Indietro">${ic('sx')}</button>`:''}<button class="piu" data-t="1">${this.i===0?'Cominciamo':this.i===n-1?'Fine':'Avanti'}</button></div>${this.i<n-1?`<button class="esci" data-t="x">${this.i===0&&this.primo?'Più tardi':'Esci dal giro'}</button>`:''}`;
    this.bersaglio=true; this.posa(); clearTimeout(this.t1); this.t1=setTimeout(()=>this.posa(),350); clearInterval(this.t2); this.t2=setInterval(()=>this.posa(),700); $('#tour-t').focus({preventScroll:true});
  },
  // rimette luce e cartello al loro posto: si richiama quando la pagina si ridisegna, cambia misura o arrivano dati
  posa(){
    if(!this.el||this.i<0) return; const [p,sel,,,voce]=this.passi[this.i]; if(pagina!==p) return; const W=innerWidth, H=innerHeight, c=$('.carta',this.el), largo=W>=900, nav=$('nav'), alto=largo?0:nav?.offsetHeight||0;
    // schermi piccoli e testo grande: il cartello si stringe, e se non basta scorre solo il testo. I tasti restano sempre in vista
    // si misura solo quando cambia qualcosa: rimisurare di continuo riportava in cima il testo che si stava leggendo
    const testo=$('p',c); if(!testo) return; const chiave=[this.i,W,H,alto,getComputedStyle(document.documentElement).fontSize].join(); if(this.misura!==chiave||testo!==this._testo){ const nuovo=this._testo!==testo, su=testo.scrollTop; this.misura=chiave; this._testo=testo;
      const giusto=sel?Math.round((H-alto)*.62):H-alto-24, massimo=sel?Math.max(giusto,H-alto-110):giusto; c.classList.remove('fitto'); c.style.maxHeight='none'; let h=c.offsetHeight; if(h>giusto){ c.classList.add('fitto'); h=c.offsetHeight; } c.style.maxHeight=Math.max(giusto,Math.min(h,massimo))+'px'; testo.scrollTop=nuovo?0:su;
      const lungo=testo.scrollHeight>testo.clientHeight+3, ancora=()=>testo.classList.toggle('continua',lungo&&testo.scrollTop+testo.clientHeight<testo.scrollHeight-6); testo.onscroll=ancora; ancora(); testo.tabIndex=lungo?0:-1; }
    const b=sel?[...document.querySelectorAll(sel)].find(e=>e.offsetParent):null; let r=null;
    const spazio=H-alto-c.offsetHeight-28;
    if(b){ r=b.getBoundingClientRect(); if(this.bersaglio){ const meta=Math.max(12,Math.min((spazio-r.height)/2,90)); scrollBy({top:r.top-meta,behavior:'instant'}); r=b.getBoundingClientRect(); this.bersaglio=false; } }
    else if(this.bersaglio){ scrollTo(0,0); this.bersaglio=false; }
    const buco=(x,y,w,h,g)=>{ x=Math.max(4,x); y=Math.max(4,y); w=Math.min(w,W-x-4); h=Math.max(0,h); return {x,y,w,h,d:`M${x+g} ${y}h${w-2*g}a${g} ${g} 0 0 1 ${g} ${g}v${h-2*g}a${g} ${g} 0 0 1 -${g} ${g}h-${w-2*g}a${g} ${g} 0 0 1 -${g} -${g}v-${h-2*g}a${g} ${g} 0 0 1 ${g} -${g}z`}; };
    const B=[]; let sotto=true;
    if(r&&r.bottom>0&&r.top<H){ const su=Math.max(4,r.top-8); sotto=H-alto-r.bottom>=c.offsetHeight+16||r.top<c.offsetHeight+24; const lim=largo?H-4:H-alto-(sotto?c.offsetHeight+22:10); B.push(buco(r.left-8,su,r.width+16,Math.max(44,Math.min(r.bottom+8,lim)-su),10)); }
    const v=voce&&nav&&[...nav.querySelectorAll('a')].find(a=>a.dataset.m===(largo||SEZ.slice(0,5).some(s=>s[0]===voce)?voce:'altro')); if(v?.offsetParent){ const q=v.getBoundingClientRect(); B.push(buco(q.left+(largo?-4:2),q.top-(largo?3:4),q.width+(largo?8:-4),q.height+(largo?6:6),8)); }
    const s=$('svg',this.el); s.setAttribute('viewBox',`0 0 ${W} ${H}`); $('path',s).setAttribute('d',`M0 0H${W}V${H}H0z`+B.map(x=>x.d).join('')); $('g',s).innerHTML=B.map(x=>`<path d="${x.d}"/>`).join('');
    if(largo){ const cw=c.offsetWidth, ch=c.offsetHeight, q=B[0]&&r?B[0]:null; let x=(W+224-cw)/2, y=(H-ch)/2; if(q){ if(q.x+q.w+cw+24<W){ x=q.x+q.w+16; y=q.y; } else if(q.y+q.h+ch+20<H){ x=q.x+16; y=q.y+q.h+14; } else if(q.y-ch-14>0){ x=q.x+16; y=q.y-ch-14; } else { x=W-cw-24; y=H-ch-24; } } c.style.left=Math.max(236,Math.min(x,W-cw-12))+'px'; c.style.top=Math.max(12,Math.min(y,H-ch-12))+'px'; c.style.bottom='auto'; }
    else{ c.style.left=c.style.top=''; if(!r){ c.style.bottom='auto'; c.style.top=Math.max(12,(H-alto-c.offsetHeight)/2)+'px'; } else if(sotto) c.style.bottom=alto+10+'px'; else { c.style.bottom='auto'; c.style.top='10px'; } }
  },
  chiudi(muto){
    if(!this.el) return; clearInterval(this.t2); clearTimeout(this.t1); this.el.remove(); this.el=null; const finito=this.i===this.passi.length-1, primo=this.primo; this.i=-1; const a=$('#app'); a.inert=false; document.documentElement.style.overflow='';
    if(muto) return; if(primo) Dati.setMio({benvenuto:true,novita:'4.3'}); history.replaceState(null,'','#oggi'); vai(); setTimeout(postino,900); if(!finito) avvisa('Il giro dell’app lo ritrovi in Impostazioni',null,'',5000);
  }
};
addEventListener('resize',()=>Tour.posa()); addEventListener('keydown',e=>{ if(!Tour.el) return; if(e.key==='Escape') Tour.chiudi(); else if(e.key==='ArrowRight') Tour.vai(Tour.i+1); else if(e.key==='ArrowLeft'&&Tour.i) Tour.vai(Tour.i-1); });
