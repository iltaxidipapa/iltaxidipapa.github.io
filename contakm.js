// Contachilometri: legge i km dalla foto del cruscotto, tutto sul telefono. La foto non viene salvata né inviata
'use strict';
const ContaKm={
  tela(b,q,W){ const k=W/q.w, c=document.createElement('canvas'); c.width=Math.max(1,Math.round(W)); c.height=Math.max(1,Math.round(q.h*k)); const x=c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingQuality='high'; x.drawImage(b,q.x,q.y,q.w,q.h,0,0,c.width,c.height); return c; },
  gira(b,g){ const k=Math.min(1,2600/Math.max(b.width,b.height)), c=document.createElement('canvas'); c.width=b.width*k; c.height=b.height*k; const x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.translate(c.width/2,c.height/2); x.rotate(g*Math.PI/180); x.scale(k,k); x.drawImage(b,-b.width/2,-b.height/2); return c; },
  // il lettore vuole scritte scure su fondo chiaro: il cruscotto è al contrario
  volta(c){ const x=c.getContext('2d'), d=x.getImageData(0,0,c.width,c.height), p=d.data; for(let i=0;i<p.length;i+=4){ p[i]=255-p[i]; p[i+1]=255-p[i+1]; p[i+2]=255-p[i+2]; } x.putImageData(d,0,0); return c; },
  stira(c){ const x=c.getContext('2d'), d=x.getImageData(0,0,c.width,c.height), p=d.data, n=p.length/4, g=new Uint8Array(n), h=new Uint32Array(256); for(let i=0;i<n;i++){ g[i]=.3*p[4*i]+.59*p[4*i+1]+.11*p[4*i+2]; h[g[i]]++; } let a=0,z=255; for(let s=0;(s+=h[a])<n*.02;) a++; for(let s=0;(s+=h[z])<n*.3;) z--; for(let i=0;i<n;i++) p[4*i]=p[4*i+1]=p[4*i+2]=Math.max(0,Math.min(255,(g[i]-a)/Math.max(1,z-a)*255)); x.putImageData(d,0,0); return c; },
  numero(t){ const m=t.match(/^\D{0,5}?(\d{1,3}(?:[., ]\d{3}){1,2}|\d{4,7})(?:\s*[kKhH][mMnN]?)?$/); return m&&!/[.,:]\d{1,2}$/.test(t)?+m[1].replace(/\D/g,''):null; },
  parole(data){ const o=[]; for(const b of data.blocks||[]) for(const p of b.paragraphs) for(const l of p.lines) l.words.forEach((w,i)=>{ const S=w.symbols||[], u=S.findLastIndex(s=>/\d/.test(s.text)), dopo=(S[u+1]?.bbox||l.words[i+1]?.bbox)?.x0, c=(w.symbols||[]).filter(s=>/\d/.test(s.text)).map(s=>s.bbox), f=(k,m)=>m(...c.map(b=>b[k])); o.push({t:w.text.trim(),l,q:c.length>2?{x0:f('x0',Math.min),y0:f('y0',Math.min),x1:f('x1',Math.max),y1:f('y1',Math.max),dopo}:{...w.bbox,dopo}}); }); return o; },
  // tutti i numeri che possono essere i km, dal più probabile
  candidati(data,rif){
    const P=this.parole(data), alt=q=>q.y1-q.y0, vic=(a,b,n)=>Math.abs((a.y0+a.y1)/2-(b.y0+b.y1)/2)<Math.max(alt(a),alt(b))&&Math.max(a.x0-b.x1,b.x0-a.x1)<n*Math.max(alt(a),alt(b)), out=[];
    P.forEach((w,j)=>{ const s=P[j+1], prove=[[w.t,w.q]]; if(s&&s.l===w.l&&/^\D{0,4}\d{1,3}[.,]?$/.test(w.t)&&/^\d{3}\b/.test(s.t)&&s.q.x0-w.q.x1<alt(w.q)*1.2) prove.push([w.t.replace(/[.,]$/,'')+' '+s.t,{x0:w.q.x0,y0:Math.min(w.q.y0,s.q.y0),x1:s.q.x1,y1:Math.max(w.q.y1,s.q.y1),dopo:s.q.dopo}]);
      for(const [t,q] of prove){ const v=this.numero(t.replace(/(?<=\d)[Oo](?=\d)/g,'0').replace(/(?<=\d)[lI|](?=\d)/g,'1')); if(!v||v<1000) continue; let p=/^[O0D]{2,3}/.test(t)&&/\D/.test(t)||P.some(x=>x!==w&&/^[O0Q]D[O0Q]/i.test(x.t)&&vic(x.q,q,9))?5:0; if(/[kK][mM]/.test(t)||P.some(x=>x!==w&&/^km$/i.test(x.t)&&vic(x.q,q,2.5))) p+=3; if(P.some(x=>/^TRIP/i.test(x.t)&&vic(x.q,q,9))) p-=6; if(v>=1e4&&v<1e6) p+=2;
        if(rif) p+=v>=rif&&v<=rif+1500?7:v>rif&&v<=rif+8000?2:v<rif&&v>rif-1500?0:-4; out.push({v,p,q}); } });
    return out.sort((a,b)=>b.p-a.p||alt(b.q)-alt(a.q));
  },
  async testo(w,c,psm,cifre){ await w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:cifre?'0123456789km':''}); return (await w.recognize(c,{},{blocks:true,text:true})).data; },
  /* punto: dove papà ha toccato la foto (0-1). Torna {v,sicuro,ritaglio}: sicuro solo se riletture diverse danno lo stesso numero */
  async leggi(file,rif,punto){
    const w=await Scontrino.lettore(), foto=await createImageBitmap(file); let b=foto;
    try{
      const Q=punto?(()=>{ const W=b.width*.42, H=b.height*.16; return {x:Math.max(0,Math.min(b.width-W,punto.x*b.width-W/2)),y:Math.max(0,Math.min(b.height-H,punto.y*b.height-H/2)),w:W,h:H}; })():{x:0,y:0,w:b.width,h:b.height}, K=Math.min(1,2600/Math.max(foto.width,foto.height));
      const largo=punto?[1500,1000]:[Math.min(2400,2400*b.width/Math.max(b.width,b.height)),Math.min(1500,1500*b.width/Math.max(b.width,b.height))];
      // se dritta non si legge, si prova come se il telefono fosse storto di 8 gradi, da una parte e dall'altra
      for(const [W,chiare,storta] of [[largo[0],1,0],[largo[1],1,0],[largo[0],1,-8],[largo[0],1,8],[largo[0],0,0]]){
        b=storta?this.gira(foto,storta):foto; const q=storta?{x:Q.x*K,y:Q.y*K,w:Q.w*K,h:Q.h*K}:Q;
        const c=this.tela(b,q,W), dati=await this.testo(w,Scontrino.pulisci(chiare?this.volta(c):c),'11'), k=q.w/c.width, L=this.candidati(dati,rif).filter(x=>x.p>=(punto?2:5)).slice(0,3);
        let forse=null;
        for(const x of L){
          const h=(x.q.y1-x.q.y0)*k, r={x:q.x+x.q.x0*k-h*.25,y:q.y+x.q.y0*k-h*.3}; r.w=(x.q.x1-x.q.x0)*k+h*.5; r.h=h*1.6; // a destra ci si ferma prima della k di «km», che attaccata al numero sembra un 1
          const m=x.q.dopo>=x.q.x1-2?Math.min(h*.25,Math.max(0,(x.q.dopo-x.q.x1)*k*.4)):h*.25, r2={...r,w:(x.q.x1-x.q.x0)*k+h*.25+m};
          const rit=(H=64)=>{ const t=this.tela(b,r2,r2.w/r2.h*H); return chiare?this.volta(t):t; }, orlo=t=>{ const o=document.createElement('canvas'); o.width=t.width+50; o.height=t.height+24; const y=o.getContext('2d'); y.fillStyle='#fff'; y.fillRect(0,0,o.width,o.height); y.drawImage(t,25,12); return o; };
          const voti=[x.v]; for(const [t,psm] of [[this.stira(rit()),'7'],[Scontrino.pulisci(rit(90)),'7'],[this.stira(rit(110)),'7']]){ const m=(await this.testo(w,orlo(t),psm,true)).text.replace(/\s/g,'').match(/\d{4,7}/); if(m) voti.push(+m[0]); }
          const n=v=>voti.filter(y=>y===v).length, bene=v=>!rif||v>=rif&&v<=rif+1500, v=[...new Set(voti)].sort((a,z)=>bene(z)-bene(a)||(z<1e6)-(a<1e6)||n(z)-n(a))[0];
          const ris={v,sicuro:!!rif&&n(v)>=3&&v===x.v&&v<1e6&&bene(v),r}; if(ris.sicuro||!forse) forse=ris; if(ris.sicuro) break;
        }
        if(forse){ const t=this.tela(b,forse.r,Math.min(900,Math.max(360,forse.r.w))); return {v:forse.v,sicuro:forse.sicuro,ritaglio:t.toDataURL('image/jpeg',.8)}; }
      }
      return null;
    }finally{ foto.close?.(); await w.setParameters({tessedit_pageseg_mode:'4',tessedit_char_whitelist:''}); }
  }
};
// riquadro nei moduli dei km. campi: [[chiave,etichetta]] in ordine; rif(chiave): l'ultimo numero sotto cui i km non possono essere
function campoFotoKm(){ return `<div class="foto fotokm"><div class="due"><button type="button" class="tasto" data-scatta="1">${ic('foto')}Foto dei km</button><button type="button" class="tasto" data-scatta="0">Galleria</button></div><p class="esito" role="status"></p><div class="letti"></div></div>`; }
// il selettore non sta nella pagina: se la pagina si ridisegna mentre la fotocamera è aperta, la foto arriva lo stesso
function scattaKm(camera,poi){ const i=ContaKm._i=document.createElement('input'); i.type='file'; i.accept='image/*'; if(camera) i.setAttribute('capture','environment'); i.onchange=()=>{ const f=i.files[0]; if(f) poi(f); }; i.click(); }
function attivaFotoKm(form,campi,dove,rif){
  const box=form.querySelector('.fotokm'), es=box.querySelector('.esito'), le=box.querySelector('.letti'); let giro=0, url=null, file=null;
  const di=(t,bene)=>{ es.className='esito'+(bene?' bene':''); es.textContent=t; }, nome=k=>campi.find(c=>c[0]===k)[1];
  const metti=(k,v)=>{ const e=form.elements[k]; form.querySelectorAll('.letto').forEach(x=>x.classList.remove('letto')); e.value=v; e.classList.add('letto'); e.addEventListener('input',()=>e.classList.remove('letto'),{once:true}); form.querySelector('.err').textContent=''; };
  const tocca=()=>`<p><b>Tocca il numero dei km sulla foto:</b> lo rileggo da vicino.</p><button type="button" class="vista" data-tocca aria-label="Foto del cruscotto: tocca il numero dei km"><img alt="" src="${url}"></button>`;
  const attTocca=()=>{ const b=le.querySelector('[data-tocca]'); if(b) b.onclick=e=>{ const r=b.querySelector('img').getBoundingClientRect(); if(!e.clientX) return; leggi({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}); }; };
  const leggi=async punto=>{
    const g=++giro, k0=dove(form); di(window.Tesseract?'Leggo i km.':'Leggo i km. La prima volta ci vuole un po’ di più.'); le.innerHTML=''; box.scrollIntoView({block:'nearest'});
    let r; try{ r=await ContaKm.leggi(file,rif(k0,form),punto); }catch(e){ Guasti.segna('lettura km',e); if(g===giro&&form.isConnected) di(navigator.onLine?'Questa foto non riesco a leggerla. Scattala di nuovo, o scrivi tu i km.':'La prima lettura ha bisogno della rete. Per ora scrivi tu i km.'); return; }
    if(g!==giro||!form.isConnected) return;
    if(!r){ di(punto?'Neanche così riesco a leggerlo. Avvicinati e scatta di nuovo, senza riflessi, oppure scrivi tu i km.':'Non trovo i km in questa foto.'); le.innerHTML=tocca(); attTocca(); return; }
    let k=k0, prima=form.elements[k].value; metti(k,r.v);
    const mostra=()=>{ const altro=campi.find(c=>c[0]!==k); di(r.sicuro?`Scritto in «${nome(k)}». Confronta con la foto, poi tocca Salva.`:`Scritto in «${nome(k)}», ma non sono sicuro: controlla ogni cifra.`,r.sicuro);
      le.innerHTML=`<img class="ritaglio" alt="I km nella foto" src="${r.ritaglio}"><p class="cifra${r.sicuro?'':' dubbio'}">${num(r.v)} km</p>${r.sicuro?`<button class="piu" data-subito>${ic('ok')}Salva</button>`:''}${altro?`<button type="button" class="tasto pieno" data-sposta>Sposta in «${altro[1]}»</button>`:''}${r.sicuro?'<button type="button" class="tasto pieno" data-sbagliato>Il numero è sbagliato</button>':tocca()}`; attTocca();
      const y=le.querySelector('[data-subito]'); if(y) y.onclick=()=>setTimeout(()=>{ const e=form.querySelector('.err'); if(form.isConnected&&e.textContent) e.scrollIntoView({block:'center'}); },150);
      const s=le.querySelector('[data-sposta]'); if(s) s.onclick=()=>{ form.elements[k].value=prima; k=altro[0]; prima=form.elements[k].value; metti(k,r.v); mostra(); };
      const x=le.querySelector('[data-sbagliato]'); if(x) x.onclick=()=>{ form.elements[k].value=prima; form.elements[k].classList.remove('letto'); di(''); le.innerHTML=tocca(); attTocca(); }; };
    mostra();
  };
  const arriva=async f=>{ const g=++giro; file=f; if(url) URL.revokeObjectURL(url); url=null; le.innerHTML=''; di('Preparo la foto.'); document.activeElement?.blur?.(); try{ const b=await Scontrino.allegato(f); if(g!==giro) return; url=URL.createObjectURL(b); }catch{ if(g===giro) di('Questa foto non si apre. Prova a scattarla di nuovo.'); return; } if(form.isConnected) leggi(); };
  box.querySelectorAll('[data-scatta]').forEach(b=>b.onclick=()=>scattaKm(b.dataset.scatta==='1',arriva));
  return {arriva};
}
