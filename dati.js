// Dati: prima sul telefono, poi sincronizzati con Supabase (funziona anche in galleria)
'use strict';
const SB_URL='https://jdswnrlwwhccaprgiutj.supabase.co', SB_KEY='sb_publishable_KWzIo5a3H7RZccitbKnG_Q_pD5aG1Tc', DOMINIO='@iltaxidipapa.github.io';
// «Rimani connesso»: acceso, l'accesso resta sul dispositivo; spento, dura finché l'app è aperta
const Cassetto={
  resta(){ return localStorage.getItem('bs-resta')!=='no'; },
  scegli(si){ this.removeItem('bs-sessione'); this.removeItem('bs-utente'); if(si) localStorage.removeItem('bs-resta'); else localStorage.setItem('bs-resta','no'); },
  getItem(k){ return sessionStorage.getItem(k)??localStorage.getItem(k); },
  setItem(k,v){ if(this.resta()) localStorage.setItem(k,v); else{ localStorage.removeItem(k); sessionStorage.setItem(k,v); } },
  removeItem(k){ sessionStorage.removeItem(k); localStorage.removeItem(k); }
};
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'bs-sessione',storage:Cassetto}});
const COLONNE={
  corse:{quando:null,importo:0,metodo:'contanti',nota:null,giornata:null,foto:null,pagato_il:null},
  rifornimenti:{quando:null,importo:0,litri:null,km:null,pieno:true,nota:null,foto:null},
  km_giorni:{giorno:null,mattina:null,sera:null,nota:null},
  note:{giorno:null,ora:null,testo:'',fatto:false},
  luoghi:{nome:'',tipo:'Altro',lat:0,lng:0,indirizzo:null,nota:null},
  interventi:{giorno:null,tipo:'',descrizione:null,km:null,officina:null,costo:null},
  scadenze:{nome:'',giorno:null,ogni_mesi:null,nota:null,km:null,ogni_km:null},
  radiotaxi:{titolo:'',telefono:null,testo:null},
  spese:{giorno:null,tipo:'',importo:0,nota:null},
  eventi:{nome:'',luogo:null,dal:null,al:null,ora:null,nota:null},
  documenti:{nome:'',nota:null,pagine:[]},
  code:{quando:null,luogo:'',livello:'normale'},
  impostazioni:{valori:{}}
};
const TABELLE=Object.keys(COLONNE);
// campi obbligatori per l'archivio: ci devono essere sempre quando una riga nasce
const SERVONO={corse:['quando','importo','metodo'],rifornimenti:['quando','importo'],km_giorni:['giorno'],note:['giorno','testo'],luoghi:['nome','tipo','lat','lng'],interventi:['giorno','tipo'],scadenze:['nome'],radiotaxi:['titolo'],spese:['giorno','tipo','importo'],eventi:['nome','dal'],documenti:['nome','pagine'],code:['quando','luogo','livello'],impostazioni:['valori']};
const Banca={
  db:null,
  apri(){ return this.db||(this.db=new Promise((ok,no)=>{ const r=indexedDB.open('buona-strada',1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); })); },
  async leggi(k){ const d=await this.apri(); return new Promise((ok,no)=>{ const r=d.transaction('kv').objectStore('kv').get(k); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error); }); },
  async scrivi(o){ const d=await this.apri(); return new Promise((ok,no)=>{ const t=d.transaction('kv','readwrite'); for(const [k,v] of Object.entries(o)) t.objectStore('kv').put(v,k); t.oncomplete=()=>ok(); t.onerror=()=>no(t.error); }); },
  // legge, cambia e riscrive in un colpo solo: se l'app è aperta in due finestre, nessuna cancella quello dell'altra
  async cambia(ks,f){ const d=await this.apri(); return new Promise((ok,no)=>{ const t=d.transaction('kv','readwrite'), s=t.objectStore('kv'), v={}; let n=ks.length; for(const k of ks){ const r=s.get(k); r.onsuccess=()=>{ v[k]=r.result; if(--n) return; try{ for(const [x,y] of Object.entries(f(v)||{})) s.put(y,x); }catch(e){ t.abort(); no(e); } }; } t.oncomplete=()=>ok(); t.onerror=()=>no(t.error); t.onabort=()=>no(t.error||new Error('scrittura interrotta')); }); },
  async svuota(){ const d=await this.apri(); return new Promise(ok=>{ const t=d.transaction('kv','readwrite'); t.objectStore('kv').clear(); t.oncomplete=()=>ok(); }); }
};
const Dati={
  utente:null, t:{}, coda:{}, codaFoto:{}, cursore:{}, messaggi:[], stato:'ok', errore:'', alCambio:()=>{}, alFuori:()=>{}, _giro:null,
  async apri(u){
    this.utente=u; this.segno=null; this._visto=false; this.ver=null; await this.rileggi();
  },
  // ---- quello che è scritto sul telefono fa fede: ogni scrittura cambia «ver», e chi trova una «ver» non sua rilegge tutto
  ver:null, _n:0, _scritte:Promise.resolve(),
  async rileggi(){
    if(!this.utente) return false; const p=this.utente.uid+':';
    for(;;){ await this._scritte.catch(()=>{}); const n=this._n, ver=(await Banca.leggi(p+'ver'))||''; if(ver===this.ver) return false;
      const x={}; for(const k of [...TABELLE,'coda','cursore','codafoto','messaggi']) x[k]=await Banca.leggi(p+k);
      if(n!==this._n||ver!==((await Banca.leggi(p+'ver'))||'')||!this.utente) { if(!this.utente) return false; continue; }
      if(n!==this._n) continue; for(const t of TABELLE) this.t[t]=x[t]||{}; this.coda=x.coda||{}; this.cursore=x.cursore||{}; this.codaFoto=x.codafoto||{}; this.messaggi=x.messaggi||[]; this.ver=ver; return true; }
  },
  scrivi(ks,f){
    const p=this.utente.uid+':'; this._n++;
    const lavoro=this._scritte.catch(()=>{}).then(()=>{ const nu=crypto.randomUUID(); let mia=false; return Banca.cambia([...ks,'ver'].map(k=>p+k),v=>{ const o={}; for(const k of ks) o[k]=v[p+k]; const da=f(o), fuori={[p+'ver']:nu}; mia=(v[p+'ver']||'')===(this.ver||''); for(const [k,y] of Object.entries(da)) fuori[p+k]=y; return fuori; }).then(()=>{ if(mia) this.ver=nu; }); });
    this._scritte=lavoro; return lavoro;
  },
  righe(t){ return Object.values(this.t[t]||{}).filter(r=>!r.eliminato); },
  una(t,id){ const r=(this.t[t]||{})[id]; return r&&!r.eliminato?r:null; },
  inCoda(){ return Object.keys(this.coda).length+Object.values(this.codaFoto).filter(x=>x==='su').length; },
  // foto: restano sul telefono finché non sono arrivate nell'archivio
  // i documenti (nome che comincia con «doc-») hanno un archivio loro e restano anche sul telefono, per quando non c'è rete
  _dove:n=>sb.storage.from(n.startsWith('doc-')?'documenti':'scontrini'),
  async fotoMetti(blob,est='jpg',pre=''){ const n=pre+Date.now().toString(36)+'-'+crypto.randomUUID().slice(0,8)+'.'+est, p=this.utente.uid+':'; this.codaFoto[n]='su'; await Banca.scrivi({[p+'foto:'+n]:blob}); await this.scrivi(['codafoto'],({codafoto:q={}})=>({codafoto:{...q,[n]:'su'}})); return n; },
  async fotoTogli(n){ const p=this.utente.uid+':', mai=this.codaFoto[n]==='su'; if(mai) delete this.codaFoto[n]; else this.codaFoto[n]='via'; await Banca.scrivi({[p+'foto:'+n]:null}); await this.scrivi(['codafoto'],({codafoto:q={}})=>{ q={...q}; if(mai) delete q[n]; else q[n]='via'; return {codafoto:q}; }); },
  async fotoLeggi(n){ const b=await Banca.leggi(this.utente.uid+':foto:'+n); if(b) return b; if(!navigator.onLine||!this.utente.archivio) return null; try{ const {data,error}=await this._dove(n).download(this.utente.archivio+'/'+n); if(!error&&data&&n.startsWith('doc-')) await this._tieni(n,data).catch(()=>{}); return error?null:data; }catch{ return null; } },
  async _foto(p){ for(const [n,che] of Object.entries(this.codaFoto)){ const via=this.utente.archivio+'/'+n, arch=this._dove(n);
      if(che==='su'){ const b=await Banca.leggi(p+'foto:'+n); if(b){ const {error}=await arch.upload(via,b,{contentType:n.endsWith('.pdf')?'application/pdf':'image/jpeg',upsert:true}); if(error) throw error; } }
      else{ const {error}=await arch.remove([via]); if(error) throw error; }
      if(this.codaFoto[n]===che){ delete this.codaFoto[n]; await this.scrivi(['codafoto'],({codafoto:q={}})=>{ q={...q}; if(q[n]===che) delete q[n]; return {codafoto:q}; }); if(che==='su'&&n.startsWith('doc-')) await this._tieni(n); else await Banca.scrivi({[p+'foto:'+n]:null}); } } },
  async _tieni(n,b){ const p=this.utente.uid+':'; if(b) await Banca.scrivi({[p+'foto:'+n]:b}); await Banca.cambia([p+'docqui'],v=>({[p+'docqui']:[...new Set([...(v[p+'docqui']||[]),n])]})); },
  // porta qui i documenti aggiunti dall'altro e toglie quelli che non ci sono più
  async documentiQui(){ if(this._docs||PONTE||!this.utente?.archivio) return; this._docs=true; try{ const u=this.utente, p=u.uid+':', servono=new Set(this.righe('documenti').flatMap(r=>r.pagine||[])), qui=(await Banca.leggi(p+'docqui'))||[];
      const via=qui.filter(n=>!servono.has(n)&&!this.codaFoto[n]); if(via.length&&this.utente===u){ await Banca.scrivi(Object.fromEntries(via.map(n=>[p+'foto:'+n,null]))); await Banca.cambia([p+'docqui'],v=>({[p+'docqui']:(v[p+'docqui']||[]).filter(n=>!via.includes(n))})); }
      for(const n of servono) if(!qui.includes(n)&&!this.codaFoto[n]&&navigator.onLine&&this.utente===u) await this.fotoLeggi(n); }catch(e){ console.warn('documenti',e); } this._docs=false; },
  // «base» è la riga com'era aprendo il modulo: quello che non si è toccato non si rimanda, può averlo cambiato l'altro
  async salva(t,dati,base){
    if(base){ dati={...dati}; for(const c of Object.keys(dati)) if(c!=='id'&&JSON.stringify(dati[c]??null)===JSON.stringify(base[c]??null)) delete dati[c]; }
    const id=dati.id||(Date.now().toString(36)+'-'+crypto.randomUUID().slice(0,13)), k=t+'|'+id, vecchia=this.t[t][id], rifatta=!!vecchia?.eliminato&&!('eliminato' in dati), prima=rifatta?{updated_at:vecchia.updated_at}:vecchia, r={...COLONNE[t],...(prima||{}),...dati,id};
    if(!('eliminato' in dati)) r.eliminato=false;
    // in coda si segna quali campi sono stati toccati (c) e se la riga è già nell'archivio (u)
    const q=this.coda[k], c=rifatta||(q&&!q.c)?Object.keys(COLONNE[t]):Object.keys(COLONNE[t]).filter(x=>q?.c.includes(x)||(prima?JSON.stringify(r[x]??null)!==JSON.stringify(prima[x]??null):r[x]!=null));
    this.t[t][id]=r; this.coda[k]={c,u:!!prima?.updated_at,s:crypto.randomUUID()};
    const mia=this.coda[k], tocchi=rifatta?null:{...Object.fromEntries(Object.keys(dati).map(x=>[x,r[x]])),eliminato:r.eliminato};
    await this.scrivi([t,'coda'],o=>{ const T=o[t]||{}, C=o.coda||{}, q0=C[k], v0=T[id]; return {[t]:{...T,[id]:v0&&tocchi?{...v0,...tocchi}:r},coda:{...C,[k]:{...mia,c:[...new Set([...(q0?.c||[]),...mia.c])],u:mia.u||!!q0?.u}}}; });
    this.alCambio(); this.sincronizza(); return r;
  },
  elimina(t,id){ return this.salva(t,{id,eliminato:true}); },
  sincronizza(){ if(this._giro){ this._ancora=true; return this._giro; } this._giro=this._sinc().finally(()=>{ this._giro=null; if(this._ancora){ this._ancora=false; this.sincronizza(); } }); return this._giro; },
  async _sinc(){
    const u=this.utente; if(!u) return;
    let cambiato=await this.rileggi(); const p=u.uid+':'; if(this.utente!==u) return;
    if(!navigator.onLine){ this.stato='offline'; this.alCambio(!cambiato); return; }
    try{
      const {data:{session},error:es}=await sb.auth.getSession(), rete=es&&(/retryable|fetch/i.test(es.name+' '+es.message)||!es.status||es.status>=500);
      // senza sessione, e non per colpa della rete: serve la password, e bisogna dirlo
      if(!session||session.user.id!==u.uid){ if(await this.scollegato()) return; this.stato=rete||!navigator.onLine?'offline':'rientra'; this.alCambio(!cambiato); return; }
      this.errore=''; const mia=sessioneDi(session.access_token); if(mia) localStorage.setItem('bs-sess',mia);
      if(!this._visto&&await this.leggiSegno()==='scollegato') return await this.fuori();
      if(!this._visto||!u.archivio||!u.altro){ await this.profilo(u); this._visto=true; }
      const fatte=[], orfane=Object.keys(this.coda).filter(x=>{ const i=x.indexOf('|'); return !this.t[x.slice(0,i)]?.[x.slice(i+1)]; }), via=x=>{ fatte.push([x,this.coda[x].s]); delete this.coda[x]; };
      const segnaFatte=()=>{ const l=fatte.splice(0); return l.length?this.scrivi(['coda'],({coda:C={}})=>{ C={...C}; for(const [x,s] of l) if(C[x]&&C[x].s===s) delete C[x]; return {coda:C}; }):null; }; orfane.forEach(via); await segnaFatte();
      for(const t of TABELLE){
        const k=Object.keys(this.coda).filter(x=>x.startsWith(t+'|')), tutti=Object.keys(COLONNE[t]), gruppi={}; if(!k.length) continue;
        const riga=(x,campi)=>{ const r=this.t[t][x.slice(t.length+1)], o={id:r.id,archivio:u.archivio,eliminato:!!r.eliminato}; for(const c of campi) o[c]=r[c]??null; return o; };
        const esito=e=>{ if(e&&(!e.code||/^(5|PGRST0|PGRST3)/.test(e.code)&&e.code!=='PGRST301')) throw e; return e; };
        const metti=async(righe,campi)=>{ const prima=righe.map(x=>this.coda[x]), e=esito((await sb.from(t).upsert(righe.map(x=>riga(x,campi)),{onConflict:'archivio,id'})).error); if(!e) righe.forEach((x,n)=>{ if(this.coda[x]===prima[n]) via(x); }); return e; };
        for(const x of k){
          const q=this.coda[x]; let campi=q.c?tutti.filter(c=>q.c.includes(c)):tutti;
          if(q.c&&q.u){ // riga già nell'archivio: si mandano solo i campi toccati, il resto può averlo cambiato l'altro
            const {id,archivio,...o}=riga(x,campi), {data,error}=await sb.from(t).update(o).eq('id',id).select('id'); if(esito(error)){ this.errore=error.message; continue; }
            if(data.length){ if(this.coda[x]===q) via(x); continue; } campi=tutti; }
          campi=tutti.filter(c=>campi.includes(c)||SERVONO[t].includes(c)); (gruppi[campi]??={campi,righe:[]}).righe.push(x);
        }
        for(const {campi,righe} of Object.values(gruppi)) for(let i=0;i<righe.length;i+=200){ const blocco=righe.slice(i,i+200); if(await metti(blocco,campi)) for(const x of blocco){ const e=await metti([x],campi); if(e) this.errore=e.message; } }
        await segnaFatte();
      }
      const segno=await this.leggiSegno(); if(segno==='scollegato') return await this.fuori();
      for(const t of TABELLE){
        const da=this.cursore[t]?new Date(new Date(this.cursore[t]).getTime()-60000).toISOString():'2000-01-01T00:00:00Z'; let i=0, max=this.cursore[t]||''; const nuove=[];
        for(;;){
          const {data,error}=await sb.from(t).select('*').gte('updated_at',da).order('updated_at').order('id').range(i,i+999); if(error) throw error;
          for(const r of data){ if(r.updated_at>max) max=r.updated_at; const q=this.t[t][r.id]; if(this.coda[t+'|'+r.id]||(q&&q.updated_at===r.updated_at)) continue; delete r.archivio; for(const c of ['importo','litri','costo']) if(r[c]!=null) r[c]=+r[c]; if(!q||JSON.stringify({...q,updated_at:0})!==JSON.stringify({...r,updated_at:0})) cambiato=true; this.t[t][r.id]=r; nuove.push(r); }
          if(data.length<1000) break; i+=1000;
        }
        if(max!==this.cursore[t]||nuove.length){ this.cursore[t]=max; await this.scrivi([t,'coda','cursore'],o=>{ const T={...o[t]}, C=o.coda||{}, K={...o.cursore}; for(const r of nuove) if(!C[t+'|'+r.id]&&!(T[r.id]?.updated_at>r.updated_at)) T[r.id]=r; if(!(K[t]>max)) K[t]=max; return {[t]:T,cursore:K}; }); }
      }
      const {data:m,error:em}=await sb.from('messaggi').select('*').order('creato_il'); if(em) throw em;
      if(JSON.stringify(m)!==JSON.stringify(this.messaggi)){ this.messaggi=m; cambiato=true; await this.scrivi(['messaggi'],()=>({messaggi:m})); }
      await this._foto(p); this.documentiQui();
      this.segno=segno; this.stato=this.errore?'errore':'ok'; if(this.errore) Guasti.segna('invio dei dati',this.errore); Guasti.invia();
    }catch(e){ console.warn('sincronizzazione',e); Guasti.segna('invio dei dati',e); this.stato=navigator.onLine?'errore':'offline'; }
    this.alCambio(!cambiato);
  },
  // un'impostazione per riga: se uno cambia le tariffe e l'altro il turno, restano tutte e due
  imp(k,d){ const s=this.una('impostazioni','imp-'+k); if(s?.valori&&'v' in s.valori) return s.valori.v; const v=(this.una('impostazioni','imp')||{valori:{}}).valori; return v&&k in v?v[k]:d; },
  setImp(o){ return Promise.all(Object.entries(o).map(([k,v])=>this.salva('impostazioni',{id:'imp-'+k,valori:{v}}))); },
  mio(k,d){ const v=(this.una('impostazioni','asp-'+this.utente?.uid)||{valori:{}}).valori; return v&&k in v?v[k]:d; },
  setMio(o){ const id='asp-'+this.utente.uid; return this.salva('impostazioni',{id,valori:{...((this.una('impostazioni',id)||{}).valori||{}),...o}}); },
  // chi sono, qual è l'archivio in comune e chi è l'altra persona
  async profilo(u){ const {data,error}=await sb.from('profili').select('user_id,username,nome,ruolo,archivio'); if(error) throw error; const io=data.find(p=>p.user_id===u.uid), altro=data.find(p=>p.user_id!==u.uid); if(!io) throw new Error('profilo mancante');
    Object.assign(u,{username:io.username,nome:io.nome,ruolo:io.ruolo,archivio:io.archivio,altro:altro?altro.nome:null}); Cassetto.setItem('bs-utente',JSON.stringify(u)); if(Cassetto.resta()) localStorage.removeItem('bs-temp'); else localStorage.setItem('bs-temp',u.uid); return u; },
  // ogni pochi secondi una domanda leggerissima: l'altro ha segnato qualcosa? Solo se sì si scaricano i dati
  segno:null,
  // dispositivo scollegato da lontano (telefono perso): si cancella tutto quello che c'è qui sopra
  async scollegato(){ const s=localStorage.getItem('bs-sess'); if(!s||!navigator.onLine) return false; try{ const {data,error}=await sb.rpc('scollegato',{s}); if(!error&&data===true){ await this.fuori(); return true; } }catch{} return false; },
  async fuori(){ if(this._fuori) return; this._fuori=true; this.utente=null; localStorage.clear(); sessionStorage.clear(); await Accesso.esci().catch(()=>{}); localStorage.clear(); sessionStorage.clear(); this._fuori=false; this.alFuori(); },
  async leggiSegno(){ const {data,error}=await sb.rpc('segno'); return error?null:data; },
  async guarda(){ if(!this._giro&&this.utente&&await this.rileggi().catch(()=>false)) this.alCambio(false); if(this._giro||!this.utente?.archivio||!navigator.onLine) return; try{ const s=await this.leggiSegno(); if(s==='scollegato') return await this.fuori(); if(s!==null&&s!==this.segno) await this.sincronizza(); }catch{} }
};
const sessioneDi=t=>{ try{ return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).session_id||null; }catch{ return null; } };
const Accesso={
  async entra(username,password){
    const {data,error}=await sb.auth.signInWithPassword({email:username.trim().toLowerCase()+DOMINIO,password});
    if(error) throw new Error(/invalid/i.test(error.message)?'Nome utente o password non corretti':'Non riesco a collegarmi. Controlla la rete e riprova.');
    try{ return await Dati.profilo({uid:data.user.id}); }catch{ throw new Error('Non riesco a leggere il tuo profilo. Riprova.'); }
  },
  async attiva(codice,username,password){
    let r,j; try{ r=await fetch(SB_URL+'/functions/v1/accesso',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({codice,username,password})}); j=await r.json(); }catch{ throw new Error('Non riesco a collegarmi. Controlla la rete e riprova.'); }
    if(!r.ok) throw new Error(j.errore||'Attivazione non riuscita'); return j.username;
  },
  salvato(){ try{ return JSON.parse(Cassetto.getItem('bs-utente')); }catch{ return null; } },
  // app riaperta dopo un accesso «solo per adesso»: via anche i dati, a meno che ci sia ancora qualcosa da inviare (parte al prossimo accesso)
  async riordina(){ const u=localStorage.getItem('bs-temp'); if(!u||this.salvato()) return; const q=await Banca.leggi(u+':coda').catch(()=>null); if(q&&Object.keys(q).length) return; await Banca.svuota(); localStorage.removeItem('bs-temp'); },
  // il nome utente lo ricorda l'app; la password la custodisce il telefono (Google o Apple), mai l'app
  ricorda(si,u,password){ if(!si) return localStorage.removeItem('bs-nome'); localStorage.setItem('bs-nome',u); try{ if(password&&window.PasswordCredential) navigator.credentials.store(new PasswordCredential({id:u,password,name:'Il taxi di Papà'})).catch(()=>{}); }catch{} },
  async esci(){ Cassetto.removeItem('bs-utente'); localStorage.removeItem('bs-temp'); await sb.auth.signOut({scope:'local'}); await Banca.svuota(); }
};
// ---- errori: quello che si rompe su un dispositivo arriva ad Andrea da solo. Niente dati segnati, solo il messaggio tecnico
const Guasti={
  l:[], visti:new Set(), corre:false, quando:0,
  coda(){ try{ return JSON.parse(localStorage.getItem('bs-guasti'))||[]; }catch{ return []; } },
  // le cadute di rete non sono errori: in galleria succede
  RETE:/failed to fetch|networkerror|load failed|network ?(error|request)|abort|time[d ]*out|resizeobserver|script error|connection/i,
  segna(dove,e){ try{
    const grezzo=String(e?.message||e||'').trim(); if(!grezzo||this.RETE.test(grezzo+' '+(e?.name||''))||!navigator.onLine) return;
    const posto=String(e?.stack||'').split('\n').filter(r=>/\.js/.test(r)).slice(0,3).map(r=>(r.match(/([\w-]+\.js[^):]*:\d+:\d+)/)||[])[1]).filter(Boolean).join(' < ');
    const testo=(grezzo.replace(/[^\s@]+@[^\s@]+/g,'…').replace(/"[^"]*"/g,m=>m.length>42?'"…"':m).replace(/\d{5,}/g,'…').slice(0,400)+(posto?' ('+posto+')':'')).slice(0,690);
    const v=typeof VERSIONE==='undefined'?'':VERSIONE, pag=(dove+(typeof pagina==='undefined'?'':', '+pagina)).slice(0,60), u=navigator.userAgent, dispositivo=/iPad|Macintosh.*Mobile/.test(u)?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?(/Mobile/.test(u)?'Telefono Android':'Tablet Android'):'Computer';
    let h=5381n; for(const c of [Dati.utente?.uid,v,dispositivo,pag,testo].join('|')) h=(h*33n^BigInt(c.codePointAt(0)))&0xffffffffffffffffn; const id=h.toString(36);
    if(this.visti.has(id)) return; this.visti.add(id); const q=this.coda(); if(q.length>=20||q.some(x=>x.id===id)) return; q.push({id,quando:new Date().toISOString(),versione:v,pagina:pag,testo,dispositivo}); localStorage.setItem('bs-guasti',JSON.stringify(q)); this.invia();
  }catch{} },
  async invia(){ const q=this.coda(); if(!q.length||this.corre||!Dati.utente?.archivio||!navigator.onLine) return; this.corre=true; let fatto=false;
    try{ const {error}=await sb.from('guasti').upsert(q,{onConflict:'archivio,id',ignoreDuplicates:true}); if(!error||/^(22|23)/.test(error.code||'')){ const dopo=this.coda().filter(x=>!q.some(y=>y.id===x.id)); dopo.length?localStorage.setItem('bs-guasti',JSON.stringify(dopo)):localStorage.removeItem('bs-guasti'); fatto=true; } }catch{} this.corre=false; if(fatto&&this.coda().length) this.invia(); },
  async carica(){ if(Dati.utente?.ruolo!=='figlio'||!navigator.onLine||Date.now()-this.quando<6e5) return false; this.quando=Date.now(); try{ const {data,error}=await sb.from('guasti').select('id,chi,quando,versione,pagina,testo,dispositivo').order('quando',{ascending:false}).limit(50); if(error) return false; const cambia=JSON.stringify(data)!==JSON.stringify(this.l); this.l=data; return cambia; }catch{ return false; } },
  async visto(){ const ids=this.l.map(x=>x.id); const {error}=await sb.from('guasti').delete().in('id',ids); if(!error) this.l=[]; return !error; }
};
addEventListener('error',e=>{ if(e.filename&&!e.filename.startsWith(location.origin)) return; if(e.error||e.message) Guasti.segna('app',e.error||e.message); });
addEventListener('unhandledrejection',e=>Guasti.segna('app',e.reason));
