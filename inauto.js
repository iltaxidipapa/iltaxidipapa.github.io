// «In auto»: una schermata sola, tasti enormi, per il telefono o il tablet sul supporto. E «Ho bisogno»
'use strict';
const InAuto={
  // due notizie: dove sta arrivando gente e chi esce per primo
  info(){
    const l=Dove.calcola(), x=l.find(y=>y.ok&&y.n&&y.taxi), es=serata(8).l, o=es.find(y=>y.fra>-20)||es[0], r=(a,i,b,s)=>`<button class="a-notizia" ${a}>${ic(i)}<span><b>${b}</b><small>${s}</small></span></button>`;
    return (x?r('data-a="autodove"',x.tipo,`${x.nome.replace('Porta ','').replace(' al Serio','')}${x.km!=null?`, ${num(x.km*1.3,x.km<8?1:0)} km`:''}`,`circa ${num(x.taxi)} ${x.taxi===1?'persona':'persone'}${x.picco!=null?`, meglio alle ${quando(Math.max(0,x.picco))}`:''}`):r('data-a="autodove"','dove',!Dove.dati?Dove.errore?'Arrivi non disponibili':'Guardo gli arrivi':l[0]?.vecchi?'Arrivi non aggiornati':'Pochi arrivi ora','treni e aerei'))
      +(o?r(vaiEvento(o),o.e.icona,esc(o.e.p),traPoco(o)||(us=>us==='23-24'?'esce fra le 23 e mezzanotte':`esce verso le ${us}`)(esce(o))):'');
  },
  pagina(){ const t=(a,cl,i,n)=>`<button class="ct ${cl}" data-a="${a}">${ic(i)}<span>${n}</span></button>`;
    return `<div class="in-auto"><header><h1 class="sr" tabindex="-1">In auto</h1><span class="cifra" id="a-ora">${oraDi(new Date())}</span><a class="tasto" href="#oggi">${ic('x')}Esci</a></header><div id="a-info">${this.info()}</div><div class="a-tasti">${t('corsa','giallo','piu','Corsa')}${t('parla','bianco','mic','Parla')}${t('autodove','','dove','Dove')}${t('autobenzina','verde','benzina','Benzina')}</div>${io.ruolo==='papa'?`<button class="ct rosso a-aiuto" data-a="aiuto">${ic('aiuto')}Ho bisogno</button>`:''}`; },
  batti(){ if(pagina!=='auto'||!io) return; const o=$('#a-ora'), t=oraDi(new Date()); if(o&&o.textContent!==t){ o.textContent=t; this.rifai(); } },
  rifai(){ const i=$('#a-info'); if(i) i.innerHTML=this.info(); }
};
setInterval(()=>InAuto.batti(),5000);
const telBuono=t=>{ let n=String(t||'').replace(/[^\d+]/g,'').replace(/^00/,'+'); if(!n) return ''; if(!n.startsWith('+')) n=/^39\d{10}$/.test(n)?'+'+n:'+39'+n; return /^\+\d{9,15}$/.test(n)?n:null; };
const numeroAiuto=()=>Dati.imp('aiuto',null)?.tel||'';
const azioniAuto={
  parla(){ Parla.apri(true); },
  autodove(){ const l=serata(3).l, p=posteAdesso(3); apri(`${testaS('Dove andare','blu','dove')}<div class="dentro parla"><p style="margin-top:0">Tocca un posto per farti portare.</p>${p?`<h2>Treni e aerei</h2>${p}`:`<p><b>${Dove.calcola()[0]?.vecchi?'Arrivi non aggiornati.':'Pochi arrivi adesso.'}</b></p>`}${l.length?`<h2>Chi esce</h2>${l.map(o=>{ const c=DOV[o.e.p], us=esce(o); return rigaVai(o.e.icona,o.e.p,`${traPoco(o)||(us==='23-24'?'Esce fra le 23 e mezzanotte':`Esce verso le ${us}`)}`,c?{lat:c[0],lng:c[1],km:kmPosto(o.e.p)}:{via:o.e.indirizzo||o.e.p+', Milano'},'marrone'); }).join('')}`:''}</div>`); },
  async autobenzina(){ apri(`${testaS('Benzina Q8','verde','benzina')}<div class="dentro parla"><div class="q8-qui"><p role="status" style="margin-top:0">Cerco dove sei.</p></div></div>`); const e=$('.q8-qui',D()); const ok=await Parla.dove(); if(!Citta.d?.benzina) await Citta.carica(); if(!e.isConnected||!D().open) return;
    if(!ok){ e.innerHTML=`<p style="margin-top:0">Non riesco a sapere dove sei. Permetti la posizione al telefono, oppure dimmelo tu.</p><button type="button" class="tasto pieno" data-a="dovesei">Dimmi dove sei</button>`; return; } const v=vicini('benzina',false,2)||[], c=(vicini('benzina',true,3)||[]).filter(p=>!v.some(x=>x.lat===p.lat&&x.lng===p.lng)&&p.km<10.5);
    e.innerHTML=v.length?`<p style="margin-top:0">Tocca un distributore per farti portare.</p><h2>I più vicini</h2>${v.map(p=>rigaQui('benzina',p)).join('')}${c.length?`<h2>I più economici</h2>${c.map(p=>rigaQui('benzina',p)).join('')}`:''}`:'<p style="margin-top:0">Non trovo nessun Q8 qui intorno.</p>'; },
  // «Ho bisogno»: il messaggio è già scritto, col posto. Va solo ad Andrea, e a mandarlo è papà
  aiuto(){
    const tel=numeroAiuto(), chi=esc(altro()), mio=/iP(hone|ad|od)/.test(navigator.userAgent), testo=p=>`Ho bisogno, chiamami.${p?` Sono qui: https://maps.google.com/?q=${p.lat.toFixed(5)},${p.lng.toFixed(5)}`:''} (ore ${oraDi(new Date())})`;
    apri(`${testaS('Ho bisogno','rosso','aiuto')}<div class="dentro parla"><p class="grande-t" style="margin-top:0">Il messaggio per ${chi} è già scritto. <b>Tocca WhatsApp o SMS, poi Invia.</b></p><a class="ct verde vai" id="a-wa" target="_blank" rel="noopener">${ic('cell')}<span><b>WhatsApp</b></span></a><a class="ct vai" id="a-sms">${ic('fumetto')}<span><b>SMS</b><small>funziona anche senza internet</small></span></a><div class="foglio" role="status" id="a-dove">${ic('gps')}<span>Cerco il posto dove sei. Se hai fretta manda lo stesso.</span></div>${tel?'':`<p class="tenue">Il numero di ${chi} non è ancora scritto nell’app: scegli tu a chi mandarlo.</p>`}</div>`);
    const e=$('#a-dove',D()), metti=p=>{ const t=encodeURIComponent(testo(p)); $('#a-wa',D()).href=`https://wa.me/${tel.replace('+','')}?text=${t}`; $('#a-sms',D()).href=`sms:${tel}${mio?'&':'?'}body=${t}`; }; metti(null);
    posizione(true).then(p=>{ if(!e.isConnected) return; if(p){ metti(p); $('span',e).innerHTML='<b>Il posto dove sei è nel messaggio.</b>'; } else $('span',e).textContent=posizione.errore===1?'La posizione non è permessa: il messaggio parte senza. Scrivi tu dove sei.':'Non riesco a sapere dove sei: il messaggio parte senza. Scrivi tu dove sei.'; });
  },
  numeroaiuto(){ modulo({stile:['rosso','aiuto'],titolo:'Ho bisogno',val:{tel:numeroAiuto()},prima:`<p style="margin-top:0">Il numero di chi riceve il messaggio quando ${io.ruolo==='papa'?'tocchi':'papà tocca'} «Ho bisogno».</p>`,campi:[['tel','Numero di cellulare','tel',{serve:1,fuoco:1}]],salva:({tel})=>{ const n=telBuono(tel); if(!n) return 'Controlla il numero: per esempio 333 1234567.'; return Dati.setImp({aiuto:{tel:n}}).then(()=>{ disegna(); avvisa('Numero salvato'); }); }}); },
  risposte(v){ Dati.setMio({risposte:v}); disegna(); }
};
// una volta sola, a chi l'app la usava già: che cosa c'è di nuovo
function novita(){ const v=Dati.mio('novita'); if(io?.ruolo!=='papa'||v==='4.1'||!Dati.mio('benvenuto')) return; Dati.setMio({novita:'4.1'});
  const km=`<p>${ic('foto')} <b>Foto dei km</b>: fotografa il cruscotto e i km si scrivono da soli. Tu controlli e salvi. La trovi in Chilometri e quando chiudi la giornata.</p>`, x='<button class="tasto pieno" data-s="chiudi">Chiudi</button>';
  if(v==='4.0') return apri(`${testaS('Novità','giallo','stella')}<div class="dentro parla">${km}<button class="piu" data-s="km">${ic('km')}Vai ai chilometri</button>${x}</div>`,{km:()=>{ chiudi(); location.hash='chilometri'; }});
  apri(`${testaS('Novità','giallo','stella')}<div class="dentro parla"><div class="bianco lettera"><p>Adesso puoi parlare con l’app.</p></div><p>${ic('mic')} <b>Parla</b>: tocca il microfono e di’, per esempio, «segna 23 e 50 carta».</p><p>${ic('volante')} <b>In auto</b>: tasti grandi per quando sei fermo in macchina.</p><p>${ic('aiuto')} <b>Ho bisogno</b>: prepara un messaggio per ${esc(altro())} con il posto dove sei.</p>${km}<button class="piu" data-s="prova">${ic('mic')}Prova a parlare</button>${x}</div>`,{prova:()=>Parla.apri(false)}); }
