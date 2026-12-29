// L'app si apre anche senza rete; con la rete prende sempre l'ultima versione
const C='bs-37', F=['./','index.html','stile.css','app.js','dati.js','dove.js','citta.js','eventi.js','tour.js','auto.js','tema.js','foto.js','contakm.js','plancia.js','voce.js','parla.js','inauto.js','excel.js','documenti.js','supabase.js','leaflet.js','leaflet.css','overpass.woff2','atkinson.woff2','manifest.json','taxi-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='bs-ocr-1'&&x.startsWith('bs-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  // il lettore di scontrini e quello dei PDF pesano: si scaricano una volta sola e poi restano sul telefono
  if(/\/(ocr[\w-]*\.js|tesseract-core[\w.-]*|ita\.traineddata\.gz|pdf(-worker)?\.js)$/.test(u.pathname)) return e.respondWith((async()=>{ const c=await caches.open('bs-ocr-1'), v=await c.match(u.pathname); if(v) return v; const r=await fetch(e.request); if(r.ok) c.put(u.pathname,r.clone()); return r; })());
  e.respondWith((async()=>{
    const c=await caches.open(C), chiave=u.pathname.endsWith('/')?'./':e.request;
    const rete=fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r.ok) c.put(chiave,r.clone()); return r; });
    rete.catch(()=>{});
    const attesa=new Promise((_,no)=>setTimeout(()=>no(0),3500));
    try{ return await Promise.race([rete,attesa]); }catch{ return (await c.match(chiave,{ignoreSearch:true}))||rete; }
  })());
});
