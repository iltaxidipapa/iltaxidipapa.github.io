// Scontrini: foto allegata e lettura automatica, tutta sul telefono (Tesseract, licenza Apache 2.0)
'use strict';
const Scontrino={
  _lett:null,
  async lettore(){
    return this._lett||(this._lett=(async()=>{
      if(!window.Tesseract) await new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='ocr.js'; s.onload=ok; s.onerror=()=>{ s.remove(); no(new Error('ocr')); }; document.head.append(s); });
      const q=new URL('./',location.href).href.replace(/[?#].*$/,'');
      const w=await Tesseract.createWorker('ita',1,{workerPath:q+'ocr-worker.js',corePath:q+'tesseract-core-simd-lstm.js',langPath:q.replace(/\/$/,''),workerBlobURL:false,gzip:true});
      await w.setParameters({tessedit_pageseg_mode:'4',preserve_interword_spaces:'1',user_defined_dpi:'200'}); return w;
    })().catch(e=>{ this._lett=null; throw e; }));
  },
  async tela(file,lato){ const b=await createImageBitmap(file), k=Math.min(1,lato/Math.max(b.width,b.height)), c=document.createElement('canvas'); c.width=Math.round(b.width*k); c.height=Math.round(b.height*k); const x=c.getContext('2d',{willReadFrequently:true}); x.imageSmoothingQuality='high'; x.drawImage(b,0,0,c.width,c.height); b.close?.(); return c; },
  async allegato(file){ const c=await this.tela(file,1300); return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('foto')),'image/jpeg',.62)); },
  // toglie ombre e pieghe: ogni punto è confrontato con la luce che ha intorno
  pulisci(c){ const x=c.getContext('2d'), W=c.width,H=c.height, d=x.getImageData(0,0,W,H), p=d.data, g=new Float32Array(W*H), S=new Float64Array((W+1)*(H+1)); for(let i=0;i<W*H;i++) g[i]=.3*p[4*i]+.59*p[4*i+1]+.11*p[4*i+2];
    for(let r=0;r<H;r++){ let s=0; for(let q=0;q<W;q++){ s+=g[r*W+q]; S[(r+1)*(W+1)+q+1]=S[r*(W+1)+q+1]+s; } } const R=Math.max(12,Math.round(Math.max(W,H)/60));
    for(let r=0;r<H;r++) for(let q=0;q<W;q++){ const a=Math.max(0,q-R),b=Math.min(W,q+R+1),t=Math.max(0,r-R),u=Math.min(H,r+R+1), m=(S[u*(W+1)+b]-S[t*(W+1)+b]-S[u*(W+1)+a]+S[t*(W+1)+a])/((b-a)*(u-t)), v=g[r*W+q]/m, z=v>.93?255:v<.62?0:(v-.62)/.31*255, i=4*(r*W+q); p[i]=p[i+1]=p[i+2]=z; }
    x.putImageData(d,0,0); return c; },
  async leggi(file,tipo){ const w=await this.lettore(), c=this.pulisci(await this.tela(file,2000)); const {data}=await w.recognize(c); return this.capisci(data.text,tipo); },
  capisci(testo,tipo){
    const righe=testo.toUpperCase().split('\n').map(r=>r.replace(/(\d)\s*([.,])\s*(?=\d)/g,'$1$2').replace(/(?<=[\d.,])[OQ](?=[\d.,\s]|$)/g,'0').replace(/(?<=[.,])[OQ]/g,'0').replace(/(?<=\d)[IL](?=\d)/g,'1').trim()).filter(Boolean), out={}, tutto=righe.join('\n');
    const num=r=>[...r.matchAll(/(?<![\d.,:\/-])(\d{1,5})[.,](\d{2,3})(?![\d:\/]|[.,]\d)/g)].map(m=>({v:+(m[1]+'.'+m[2]),dec:m[2].length}));
    const N=righe.map(num), no=/IVA|IMPONIB|RESTO|SCONTO|DI CUI|ALIQ|PUNTI|SALDO|COMMISS/, prezzo=/PREZZO|EUR\w*\/ ?L|€\/ ?L|\/L(?:T|ITR)?\b|PR\.? ?UNIT/;
    // importo: la riga più "da totale" vince
    const cand=[]; righe.forEach((r,i)=>{ let p=0; if(/TOTAL|TOT\b|TOT\.|IMPORT|AMOUNT/.test(r)) p+=6; if(/EUR|€/.test(r)) p+=2; if(/PAGAT|PAGAMENT|CORSA|CONTANT|CARTA|BANCOMAT|DA PAGARE/.test(r)) p+=2; if(no.test(r)) p-=8; if(prezzo.test(r)) p-=8; if(/LITRI|VOLUME|QUANTIT|\bLT\b/.test(r)) p-=5;
      const v=N[i].filter(n=>n.dec===2&&n.v>0&&n.v<10000); v.forEach(n=>cand.push({v:n.v,p})); if(p>=6&&!v.length&&N[i+1]&&!no.test(righe[i+1])) N[i+1].filter(n=>n.dec===2&&n.v>0).forEach(n=>cand.push({v:n.v,p:p-1})); });
    cand.sort((a,b)=>b.p-a.p||b.v-a.v);
    if(tipo==='rifornimento'){
      const tutti=N.flat(), P=tutti.filter(n=>n.dec===3&&n.v>=.4&&n.v<=3.5).map(n=>n.v), LL=[]; righe.forEach((r,i)=>N[i].forEach(n=>{ if(n.v>=1&&n.v<=200) LL.push({v:n.v,p:(/LITRI|VOLUME|QUANTIT|\bLT\b|\bL\b/.test(r)&&!prezzo.test(r)?5:0)+(prezzo.test(r)?-3:0)}); }));
      LL.sort((a,b)=>b.p-a.p); let t=null; for(const a of cand) for(const l of LL) for(const p of P) if(!t&&l.v!==a.v&&Math.abs(l.v*p-a.v)<=.012+l.v*.0006+p*.006) t={a:a.v,l:l.v};
      if(t){ out.importo=t.a; out.litri=Math.round(t.l*100)/100; out.sicuro=true; }
      else{ if(cand[0]&&cand[0].p>=2) out.importo=cand[0].v; if(LL[0]&&LL[0].p>=5&&LL[0].v!==out.importo) out.litri=Math.round(LL[0].v*100)/100; else if(out.importo&&P.length===1&&out.importo/P[0]<200) out.litri=Math.round(out.importo/P[0]*100)/100; }
    }else if(cand[0]&&(cand[0].p>=2||new Set(cand.map(c=>c.v)).size===1)&&cand[0].p>-3) out.importo=cand[0].v;
    for(const m of tutto.matchAll(/(?<!\d)([0-3]?\d)\s?[\/.\-]\s?([01]?\d)\s?[\/.\-]\s?(20\d\d|\d\d)(?!\d)/g)){ const a=+m[3]<100?2000+ +m[3]:+m[3], d=new Date(a,m[2]-1,+m[1],12), gio=(Date.now()-d)/864e5; if(d.getMonth()!==m[2]-1||gio<-1||gio>400) continue; out.g=gg(d); const o=tutto.slice(Math.max(0,m.index-40),m.index+60).match(/(?<!\d)([01]?\d|2[0-3])[:.]([0-5]\d)(?=[:\s]|$)(?!\d)/); if(o) out.o=due(o[1])+':'+o[2]; break; }
    return out;
  }
};
// riquadro da mettere nei moduli
function campoFoto(){ return `<div class="foto"><div class="due"><label class="tasto">${ic('foto')}Foto scontrino<input type="file" accept="image/*" capture="environment" data-foto></label><label class="tasto">Galleria<input type="file" accept="image/*" data-foto></label></div><div class="anteprima"></div><p class="esito" role="status"></p></div>`; }
function attivaFoto(form,tipo,nome){
  const F={nome:nome||null,nuova:null,tolta:false}, box=form.querySelector('.foto'), an=box.querySelector('.anteprima'), es=box.querySelector('.esito'), base={}; let giro=0;
  for(const e of form.elements) if(e.name) base[e.name]=e.value;
  const mostra=blob=>{ if(F.url) URL.revokeObjectURL(F.url); F.url=blob?URL.createObjectURL(blob):null; an.innerHTML=blob?`<button type="button" class="vista" aria-label="Ingrandisci la foto"><img alt="Foto dello scontrino" src="${F.url}"></button><button type="button" class="tasto rosso">Togli la foto</button>`:''; if(!blob) return; an.querySelector('.vista').onclick=()=>an.classList.toggle('grande'); an.querySelector('.rosso').onclick=()=>{ giro++; F.nuova=null; F.tolta=true; mostra(null); es.textContent=''; }; };
  if(nome) Dati.fotoLeggi(nome).then(b=>{ if(F.nuova||F.tolta) return; if(b) mostra(b); else es.textContent='C’è una foto allegata: per vederla serve la rete.'; });
  box.querySelectorAll('[data-foto]').forEach(i=>i.onchange=async()=>{ const f=i.files[0]; i.value=''; if(!f) return; const io_=++giro; es.className='esito'; es.textContent='Preparo la foto';
    try{ const b=await Scontrino.allegato(f); if(io_!==giro) return; F.nuova=b; F.tolta=false; mostra(b); }catch{ es.textContent='Questa foto non si apre. Prova a scattarla di nuovo.'; return; }
    es.textContent='Leggo lo scontrino. La prima volta ci vuole un po’ di più.';
    let r; try{ r=await Scontrino.leggi(f,tipo); }catch(e){ (console.warn('lettura',e),Guasti.segna('lettura scontrino',e)); if(io_===giro) es.textContent='La foto è allegata, ma ora non riesco a leggerla. Scrivi tu i dati.'; return; }
    if(io_!==giro||!form.isConnected) return; const messi=[]; form.querySelectorAll('.letto').forEach(e=>e.classList.remove('letto'));
    for(const [k,et] of [['importo','importo'],['litri','litri'],['g','giorno'],['o','ora']]){ const e=form.elements[k]; if(!e||r[k]==null) continue; if(e.value!==base[k]&&!e.dataset.auto) continue; e.value=typeof r[k]==='number'?r[k].toFixed(2).replace('.',','):r[k]; e.dataset.auto=1; e.classList.add('letto'); e.addEventListener('input',()=>{ delete e.dataset.auto; e.classList.remove('letto'); },{once:true}); messi.push(et); }
    if(messi.includes('giorno')||messi.includes('ora')) form.querySelector('details')?.setAttribute('open','');
    es.className='esito'+(messi.length?' bene':''); es.textContent=messi.length?`Ho compilato ${messi.join(', ').replace(/, ([^,]*)$/,' e $1')}. Controlla prima di salvare.`:'La foto è allegata, ma non riesco a leggere i dati. Scrivili tu.';
    if(!messi.includes('importo')&&messi.length) es.textContent+=' L’importo non l’ho trovato.';
  });
  F.salva=async()=>{ if(F.nuova){ if(F.nome) Dati.fotoTogli(F.nome); return Dati.fotoMetti(F.nuova); } if(F.tolta){ if(F.nome) Dati.fotoTogli(F.nome); return null; } return F.nome; };
  return F;
}
