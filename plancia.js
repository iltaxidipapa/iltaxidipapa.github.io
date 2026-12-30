// L'app sullo schermo dell'auto. Tre modi: dentro l'app Android «Taxi in auto» (window.TaxiAuto, vedi /apk), nel browser dell'auto o in una scatola Android (scelta a mano o indirizzo con ?auto)
'use strict';
const PONTE=window.TaxiAuto||null;
const Plancia={
  si:false, info:(()=>{ try{ return PONTE?JSON.parse(PONTE.info()):{}; }catch{ return {}; } })(),
  scelta(v){ try{ if(v===undefined) return localStorage.getItem('bs-plancia')==='1'; if(v) localStorage.setItem('bs-plancia','1'); else localStorage.removeItem('bs-plancia'); }catch{} return !!v; },
  /* lo schermo dell'auto si guarda da lontano il doppio del telefono: la pagina è sempre larga 860, così le scritte restano grandi su qualsiasi schermo */
  decidi(){ const era=this.si, r=document.documentElement; this.si=!!this.info.auto||this.scelta()&&matchMedia('(orientation:landscape)').matches; r.toggleAttribute('data-plancia',this.si); const m=document.querySelector('meta[name=viewport]'); this.solito=this.solito||m.content; m.content=this.si?'width=860,viewport-fit=cover,interactive-widget=resizes-content':this.solito; return era!==this.si; },
  // in Oggi quello che conviene adesso sale a destra, accanto a «Nuova corsa»
  oggi(m){ if(!this.si) return; const d=m.querySelector('.dopo'), c=m.querySelector('#consiglio'); if(!d||!c) return; const s=[c,'#strade-oggi','#citta-oggi'].map(x=>typeof x==='string'?m.querySelector(x):x), h=c.previousElementSibling; d.prepend(...(h?.tagName==='H2'?[h]:[]),...s.filter(Boolean)); },
  // tastierino per importi, litri e km: non serve la tastiera dell'auto, che copre mezzo schermo
  tasti(d){
    d.classList.remove('con-tasti'); if(!this.si) return; const campi=[...d.querySelectorAll('input[inputmode=decimal],input[inputmode=numeric]')]; if(!campi.length) return;
    let c=null, nuovo=true; const scegli=x=>{ if(c!==x) nuovo=true; c?.closest('.campo')?.classList.remove('batte'); c=x; c.closest('.campo')?.classList.add('batte'); t.querySelector('[data-t=","]').disabled=c.dataset.tipo==='numeric'; };
    const t=document.createElement('div'); t.className='tastierino'; t.innerHTML=['1','2','3','4','5','6','7','8','9',',','0','c'].map(k=>`<button type="button" class="tasto" data-t="${k}" ${k==='c'?'aria-label="Cancella l’ultima cifra"':k===','?'aria-label="Virgola"':''}>${k==='c'?ic('canc'):k}</button>`).join('');
    for(const x of campi){ x.dataset.tipo=x.getAttribute('inputmode'); x.setAttribute('inputmode','none'); x.addEventListener('focus',()=>scegli(x)); x.addEventListener('click',()=>{ nuovo=true; }); }
    t.addEventListener('pointerdown',e=>e.preventDefault()); // il campo resta scelto
    t.addEventListener('click',e=>{ const k=e.target.closest('[data-t]')?.dataset.t; if(!k||!c.isConnected) return; let v=c.value; if(k==='c') v=v.slice(0,-1); else{ if(nuovo) v=''; if(k===','){ if(v.includes(',')) return; v=(v||'0')+','; } else{ if(/,\d\d$/.test(v)&&c.dataset.tipo==='decimal') return; v=(v==='0'?'':v)+k; } } nuovo=false; c.value=v; c.dispatchEvent(new Event('input',{bubbles:true})); c.dispatchEvent(new Event('change',{bubbles:true})); navigator.vibrate?.(8); });
    d.append(t); d.classList.add('con-tasti'); scegli(campi.find(x=>x.hasAttribute('data-fuoco'))||campi[0]);
  }
};
// quanto ci mette lo schermo dell'auto: attesa prima che il tocco arrivi all'app, tempo per disegnare, fotogrammi al secondo. Si legge in fondo a Impostazioni, resta solo in memoria
Plancia.misura={
  l:[], pronta:0,
  prendi(e){ if(!Plancia.info.auto||!e.isTrusted) return; const t0=performance.now(), v={attesa:Math.max(0,t0-e.timeStamp)}; requestAnimationFrame(()=>requestAnimationFrame(()=>{ v.disegno=performance.now()-t0; let n=0; const t1=performance.now(), giro=()=>{ n++; const d=performance.now()-t1; if(d<400) return requestAnimationFrame(giro); v.fps=n*1000/d; this.l.push(v); if(this.l.length>30) this.l.shift(); }; requestAnimationFrame(giro); })); },
  testo(){ if(this.l.length<3) return ''; const m=k=>{ const a=this.l.map(x=>x[k]).sort((x,y)=>x-y); return Math.round(a[a.length>>1]); }; return `Velocità in auto: attesa ${m('attesa')}, disegno ${m('disegno')} millesimi, ${m('fps')} immagini al secondo, avvio ${Math.round(this.pronta/100)/10} s.<br>`; }
};
addEventListener('click',e=>Plancia.misura.prendi(e),true);
addEventListener('load',()=>{ Plancia.misura.pronta=performance.now(); });
if(new URLSearchParams(location.search).has('auto')){ Plancia.scelta(true); history.replaceState(null,'',location.pathname+location.hash); }
Plancia.decidi();
matchMedia('(orientation:landscape)').addEventListener('change',()=>{ if(Plancia.scelta()&&Plancia.decidi()&&typeof disegna==='function') disegna(); });
// dentro una finestra Android il microfono del browser non c'è: lo presta l'app «Taxi in auto», con gli stessi modi
class OrecchioAuto{
  constructor(){ this.lang='it-IT'; this.interimResults=false; this.maxAlternatives=1; }
  start(){ OrecchioAuto.vivo=this; PONTE.ascolta(this.lang); }
  stop(){ PONTE.ferma(); }
  abort(){ if(OrecchioAuto.vivo===this) OrecchioAuto.vivo=null; PONTE.annulla(); this.onend?.({}); }
}
OrecchioAuto.vivo=null;
window.TaxiOrecchio=(che,d)=>{ const r=OrecchioAuto.vivo; if(!r) return;
  if(che==='start') r.onstart?.({}); else if(che==='error') r.onerror?.({error:d}); else if(che==='end'){ OrecchioAuto.vivo=null; r.onend?.({}); }
  else if(che==='result'||che==='partial'&&r.interimResults){ const u=d.slice(0,r.maxAlternatives).map(t=>({transcript:t,confidence:.9})); u.isFinal=che==='result'; r.onresult?.({resultIndex:0,results:[u]}); } };
