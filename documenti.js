// Documenti: libretto, patente e quello che si vuole, in foto o PDF. Restano anche sul telefono, così si aprono senza rete
'use strict';
const DOCUMENTI=['Libretto','Patente','Carta d’identità','Libretto dei tagliandi','Licenza taxi','Assicurazione'], DOC_MAX=15*1048576;
const Carte={
  pdf:n=>/\.pdf$/.test(n),
  che(l){ const p=l.filter(this.pdf).length, f=l.length-p; return [f?`${f} foto`:'',p?p===1?'1 PDF':`${p} PDF`:''].filter(Boolean).join(', '); },
  trova(s){ s=piano(s).trim(); if(s.length<4) return null; const l=Dati.righe('documenti'), n=r=>piano(r.nome).trim(); return l.find(r=>n(r)===s)||l.find(r=>` ${n(r)} `.includes(` ${s} `))||null; },
  // il lettore di PDF pesa: si carica solo quando serve, poi resta sul telefono
  _lib:null, lib(){ return this._lib||(this._lib=import('./pdf.js').then(m=>{ m.GlobalWorkerOptions.workerSrc=new URL('pdf-worker.js',document.baseURI).href; return m; }).catch(e=>{ this._lib=null; throw e; })); },
  async foto(file){ const c=await Scontrino.tela(file,2200); return this.jpg(c); },
  jpg:c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('foto')),'image/jpeg',.82)),
  async gira(blob){ const b=await createImageBitmap(blob), c=document.createElement('canvas'); c.width=b.height; c.height=b.width; const x=c.getContext('2d'); x.translate(c.width,0); x.rotate(Math.PI/2); x.drawImage(b,0,0); b.close?.(); return this.jpg(c); },
  async leggi(file){ const t=new TextDecoder('latin1').decode(await file.slice(0,1024).arrayBuffer()); if(!t.includes('%PDF-')){ try{ return {b:await this.foto(file),pdf:false}; }catch{ throw new Error('Questo file non si apre. Vanno bene le foto e i PDF.'); } }
    if(file.size>DOC_MAX) throw new Error(`Il PDF è troppo grande: ${num(file.size/1048576)} MB, il massimo è 15.`); return {b:new Blob([await file.arrayBuffer()],{type:'application/pdf'}),pdf:true}; },
  url:[], libera(){ this.url.forEach(u=>URL.revokeObjectURL(u)); this.url=[]; }, mostra(b){ const u=URL.createObjectURL(b); this.url.push(u); return u; }
};
const paginaDocumenti=()=>{
  const l=Dati.righe('documenti').sort((a,b)=>a.nome.localeCompare(b.nome,'it')), testa_=testa('Documenti','blu','documento');
  if(PONTE) return testa_+vuoto('cell','I documenti si aprono dal telefono, con l’app di sempre.')+'</div>';
  const mancano=DOCUMENTI.filter(n=>!l.some(r=>piano(r.nome)===piano(n)));
  return testa_+`<button class="piu" style="margin-top:0" data-a="nuovodoc">${ic('piu')}Nuovo documento</button>${l.length?`<ul class="lista">${l.map(r=>`<li><button class="voce" data-a="documento" data-v="${r.id}"><span class="qd b">${ic('documento')}</span><span class="c"><b>${esc(r.nome)}</b><span class="tenue">${Carte.che(r.pagine||[])}</span></span>${ic('dx')}</button></li>`).join('')}</ul>`:''}${mancano.length?`<h2>${l.length?'Puoi aggiungere':'Comincia da qui'}</h2><div class="chips">${mancano.map(n=>`<button class="tasto" data-a="nuovodoc" data-v="${esc(n)}">${ic('piu')}${esc(n)}</button>`).join('')}</div>`:''}<p class="tenue">Li vedete solo tu e ${esc(altro())}. Una volta salvati si aprono anche senza rete.</p></div>`;
};

const azioniDoc={
  nuovodoc(nome){ Az.modificadoc(null,nome); },
  modificadoc(id,nome){
    const r=id&&Dati.una('documenti',id), P=(r?.pagine||[]).map(n=>({n})), via=[]; let giri=0, lavori=0; if(id&&!r) return;
    apri(`<form novalidate class="mod-doc">${testaS(r?'Modifica documento':'Nuovo documento','blu','documento')}<div class="dentro">${campo(['nome','Come lo chiami?','testo',{fuoco:!r&&!nome,nota:'Scrivi il nome che vuoi'}],r||{nome:nome||''})}<div class="fogli-doc"></div><div class="foto-doc"><label class="tasto pieno giallo">${ic('foto')}<span>Fotografa</span><input type="file" accept="image/*" capture="environment"></label><label class="tasto pieno">${ic('documento')}<span>Scegli foto o PDF</span><input type="file" accept="image/*,application/pdf" multiple></label></div><p class="esito" role="status"></p>${campo(['nota','Note','testo'],r||{})}<input type="hidden" name="pag" value="0"><p class="err" role="alert"></p><button class="piu" style="margin:0">${ic('ok')}Salva</button>${r?`<button type="button" class="tasto rosso pieno" style="margin-top:.6rem" data-s="elimina">Elimina</button>`:''}</div></form>`,{
      togli:i=>{ const [x]=P.splice(+i,1); if(x.n) via.push(x.n); cambiato(); },
      gira:async i=>{ const x=P[+i]; if(!x||x.gira) return; x.gira=true; lavori++; try{ const b=await Carte.gira(x.b||await Dati.fotoLeggi(x.n)); if(x.n){ via.push(x.n); x.n=null; } x.b=b; x.u=null; }catch{ dire('Non riesco a girarla. Controlla la rete e riprova.'); } x.gira=false; lavori--; cambiato(); },
      elimina:()=>togli('documenti',id,'Documento')
    });
    const F=$('form',D()), box=$('.fogli-doc',F), dire=t=>{ if(F.isConnected) $('.esito',F).textContent=t; }, cambiato=()=>{ if(!F.isConnected) return; F.pag.value=++giri; $('.err',F).textContent=''; disegnaP(); };
    const disegnaP=()=>{ box.innerHTML=P.map((x,i)=>`<div class="foglio-doc"><span class="min">${x.u?`<img alt="" src="${x.u}">`:ic(x.pdf||x.n&&Carte.pdf(x.n)?'documento':'foto')}</span><b>${x.pdf||x.n&&Carte.pdf(x.n)?'PDF':P.length>1?`Foto ${i+1}`:'Foto'}</b><span class="tasti-doc">${x.pdf||x.n&&Carte.pdf(x.n)?'':`<button type="button" class="tasto" data-s="gira" data-v="${i}">${ic('giro')}Gira</button>`}<button type="button" class="tasto rosso" data-s="togli" data-v="${i}">Togli</button></span></div>`).join('');
      P.forEach(async x=>{ if(x.u||x.pdf||x.cerca||x.n&&Carte.pdf(x.n)) return; x.cerca=true; const b=x.b||await Dati.fotoLeggi(x.n).catch(()=>null); x.cerca=false; if(b&&F.isConnected&&P.includes(x)&&!x.u){ x.u=Carte.mostra(b); disegnaP(); } }); };
    disegnaP();
    F.querySelectorAll('[type=file]').forEach(q=>q.onchange=async()=>{ const l=[...q.files]; q.value=''; if(!l.length) return; lavori++; let no=''; dire('Preparo il documento');
      for(const f of l) try{ const x=await Carte.leggi(f); if(!F.isConnected) return; P.push(x); cambiato(); }catch(e){ no=e.message; }
      lavori--; dire(no||(P.length?'Se ha altre pagine o il retro, aggiungile qui. Poi salva.':'')); });
    F.onsubmit=async e=>{ e.preventDefault(); const err=$('.err',F), nome=F.nome.value.trim(), nota=F.nota.value.trim()||null, b=$('.dentro>.piu',F); if(lavori) return void(err.textContent='Aspetta un momento, sto preparando la foto.'); if(!nome) return void(err.textContent='Scrivi come si chiama.'); if(!P.length) return void(err.textContent='Manca la foto o il PDF.');
      b.disabled=true; const nuove=[]; try{ for(const x of P) if(!x.n){ x.n=await Dati.fotoMetti(x.b,x.pdf?'pdf':'jpg','doc-'); nuove.push(x); }
        await Dati.salva('documenti',{nome,nota,pagine:P.map(x=>x.n),...(r?{id}:{})},r||undefined); }
      catch(x){ console.error(x); Guasti.segna('salvataggio documento',x); for(const y of nuove){ await Dati.fotoTogli(y.n).catch(()=>{}); y.n=null; } b.disabled=false; return void(err.textContent='Non riesco a salvarlo: forse il telefono è pieno. Libera un po’ di spazio e riprova.'); }
      for(const n of via) await Dati.fotoTogli(n).catch(()=>{}); Dati.sincronizza();
      chiudi(); if(pagina==='documenti') disegna(); avvisa('Documento salvato'); };
  },
  async documento(id){
    const r=Dati.una('documenti',id); if(!r) return; if(PONTE){ chiudi(); return avvisa('I documenti si aprono dal telefono.'); }
    let B=null; const L=r.pagine||[], file=()=>L.map((n,i)=>new File([B[i]],`${r.nome.replace(/[^\p{L}\d ._-]/gu,' ').replace(/ +/g,' ').trim()||'Documento'}${L.length>1?' '+(i+1):''}.${Carte.pdf(n)?'pdf':'jpg'}`,{type:Carte.pdf(n)?'application/pdf':'image/jpeg'}));
    apri(`${testaS(esc(r.nome),'blu','documento')}<div class="dentro vedi-doc">${r.nota?`<p style="margin-top:0;white-space:pre-line">${esc(r.nota)}</p>`:''}<div class="pagine">${L.map(()=>'<div class="pagina"><p class="tenue">Lo apro</p></div>').join('')}</div><button class="piu" data-s="manda" disabled>${ic('scarica')}Manda o salva</button><button class="tasto pieno" data-s="cambia">Modifica</button></div>`,{
      cambia:()=>Az.modificadoc(id),
      manda:async()=>{ const f=file(); if(navigator.canShare?.({files:f})) try{ return await navigator.share({files:f}); }catch(e){ if(e.name==='AbortError') return; }
        for(const x of f){ const a=document.createElement('a'), u=URL.createObjectURL(x); a.href=u; a.download=x.name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),60000); await new Promise(k=>setTimeout(k,300)); } avvisa('Salvato nella cartella Download'); }
    });
    const qui=$('.vedi-doc',D()), posti=[...qui.querySelectorAll('.pagina')], vivo=()=>qui.isConnected&&D().open;
    // un tocco ingrandisce proprio il punto toccato, un altro torna indietro
    qui.onclick=e=>{ const im=e.target.closest('.pagina img'); if(!im) return; const p=im.parentElement, q=im.getBoundingClientRect(), fx=(e.clientX-q.left)/q.width, fy=(e.clientY-q.top)/q.height, y0=e.clientY; p.classList.toggle('vicino'); const z=im.getBoundingClientRect(); p.scrollLeft=fx*z.width-p.clientWidth/2; D().scrollTop+=z.top+fy*z.height-y0; };
    const img=(p,b,t)=>{ const f=document.createElement('div'); f.className='pagina'; f.innerHTML=`<img alt="${esc(t)}" src="${Carte.mostra(b)}">`; p.before(f); return f; };
    B=await Promise.all(L.map(n=>Dati.fotoLeggi(n).catch(()=>null))); if(!vivo()) return;
    $('[data-s=manda]',qui).disabled=!B.length||B.some(b=>!b);
    for(let i=0;i<L.length;i++){ const p=posti[i], b=B[i]; if(!b){ p.innerHTML=`<p>${navigator.onLine?`Questa pagina non è ancora arrivata. Se l’ha aggiunta ${esc(altro())}, riprova fra poco.`:'Per vedere questa pagina la prima volta serve la rete.'}</p>`; continue; }
      if(!Carte.pdf(L[i])){ img(p,b,`${r.nome}, pagina ${i+1}`); p.remove(); continue; }
      try{ const lib=await Carte.lib(), d=await lib.getDocument({data:await b.arrayBuffer(),isEvalSupported:false,enableXfa:false}).promise; let n=0;
        const altre=async()=>{ for(const fine=Math.min(d.numPages,n+15);n<fine;){ const g=await d.getPage(++n), v1=g.getViewport({scale:1}), v=g.getViewport({scale:Math.min(1600/v1.width,2600/v1.height)}), c=document.createElement('canvas'); c.width=v.width; c.height=v.height; await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise; const j=await Carte.jpg(c); g.cleanup(); c.width=0; if(!vivo()) return void d.destroy(); img(p,j,`${r.nome}, pagina ${n}`); }
          if(n>=d.numPages){ p.remove(); return void d.destroy(); } p.innerHTML=`<button type="button" class="tasto pieno">Altre pagine (${n} di ${d.numPages})</button>`; $('button',p).onclick=e=>{ e.stopPropagation(); p.innerHTML='<p class="tenue">Lo apro</p>'; altre().catch(rotto); }; };
        const rotto=e=>{ console.warn('pdf',e); if(vivo()) p.innerHTML=`<p>${e?.name==='PasswordException'?'Questo PDF è protetto da una password e qui non si può leggere.':'Non riesco a mostrare questo PDF.'} Con «Manda o salva» lo apri con un’altra app.</p>`; };
        await altre().catch(rotto);
      }catch(e){ console.warn('pdf',e); if(!vivo()) return; p.innerHTML=`<p>${e?.name==='PasswordException'?'Questo PDF è protetto da una password e qui non si può leggere. Con «Manda o salva» lo apri con un’altra app.':navigator.onLine||Carte._lib?'Non riesco a mostrare questo PDF. Con «Manda o salva» lo apri con un’altra app.':'Per aprire il primo PDF serve la rete.'}</p>`; }
    }
  }
};
