// «Dillo a voce»: si parla, l'app scrive l'importo e indica il cartello giusto. A salvare è sempre il dito
'use strict';
const Voce={
  R:PONTE?OrecchioAuto:window.SpeechRecognition||window.webkitSpeechRecognition, r:null,
  // i numeri scritti in lettere, da zero a novemila
  N:{zero:0,un:1,uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12,tredici:13,quattordici:14,quindici:15,sedici:16,diciassette:17,diciotto:18,diciannove:19},
  D:{venti:20,trenta:30,quaranta:40,cinquanta:50,sessanta:60,settanta:70,ottanta:80,novanta:90},
  numero(w){
    if(w in this.N) return this.N[w]; let n=0, m=w.match(/^(.*?)(mille|mila)(.*)$/); if(m){ const k=m[1]?this.numero(m[1]):1; if(k==null) return null; if(!m[3]) return k*1000; const r=this.numero(m[3]); return r==null?null:k*1000+r; }
    m=w.match(/^(.*?)cento(.*)$/); if(m){ const k=m[1]?this.N[m[1]]:1; if(k==null||k<1||k>9) return null; if(!m[2]) return k*100; const r=this.numero(m[2]); return r==null?null:k*100+r; }
    for(const d in this.D){ if(w===d) return this.D[d]; const t=d.slice(0,-1), c=w.startsWith(d)?w.slice(d.length):/^(uno|un|otto)$/.test(w.slice(t.length))&&w.startsWith(t)?w.slice(t.length):null; if(c&&this.N[c]>0&&this.N[c]<10) return this.D[d]+this.N[c]; } return null;
  },
  // «ventitré e cinquanta con la carta» → {importo:23.5, metodo:'carta'}. Se ci sono due prezzi o due pagamenti possibili non si tira a indovinare
  capisci(t){
    const s=' '+String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/€\s*(\d+(?:[.,:]\d+)?)/g,'$1 euro ').replace(/€/g,' euro ').replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/(\d)\s*[.,:]\s*(\d)/g,'$1 virgola $2').replace(/[^a-z0-9]+/g,' ')+' ';
    const modi=[['carta',/ (carta|bancomat|pos|credito|debito) /],['contanti',/ contant[ei] | cash /],['buono',/ buono | voucher /],['app',/ app | applicazione /]].filter(([,r])=>r.test(s)).map(m=>m[0]), metodo=modi.length===1?modi[0]:null;
    let p=s.trim().split(' ').filter(w=>w!=='con').map((w,i,a)=>/^\d+$/.test(w)?{n:+w,c:w}:/^mezz[oa]$/.test(w)?{n:50,c:'50'}:/^un[oa]?$/.test(w)&&!/^euro$/.test(a[i+1]||'')&&!(w==='uno'&&a[i+1]==='e')?{w}:(n=>n==null?{w}:{n,c:String(n),l:1})(this.numero(w)));
    // «venti tre» detto staccato è 23, «zero cinque» è 05
    for(let i=0;i<p.length-1;i++){ const a=p[i], b=p[i+1]; if(a.l&&b.l&&(a.n===0&&b.n<10||a.n>=20&&a.n<100&&a.n%10===0&&b.n>0&&b.n<10||a.n>=100&&a.n%100===0&&b.n<100)){ const n=a.n+b.n; p.splice(i,2,a.n===0?{n,c:'0'+n}:{n,c:String(n),l:1}); i--; } }
    // numeri che non sono soldi: ore, persone, terminal
    p=p.filter((x,i)=>x.n==null||!/^(delle|dalle|alle|ore|terminal|numero|civico|binario|gate|posteggio)$/.test(p[i-1]?.w)&&!/^(person[ae]|passeggeri|clienti|valigi[ae]|bagagli|litri|litro|minuti|km|chilometri|cors[ae]|ore)$/.test(p[i+1]?.w));
    const prezzi=[];
    for(let i=0;i<p.length;i++){ const a=p[i]; if(a.n==null) continue; if(p[i+1]?.w&&/^centesim[oi]$/.test(p[i+1].w)){ prezzi.push({v:a.n/100,e:1}); continue; }
      let j=i+1, euro=false, v=false, e=false; if(p[j]?.w==='euro'){ euro=true; j++; } if(/^(virgola|punto)$/.test(p[j]?.w)){ v=true; j++; } else if(p[j]?.w==='e'){ e=true; j++; }
      const b=p[j]; let x=a.n; const cent=b&&/^centesim[oi]$/.test(p[j+1]?.w);
      if(b?.n!=null&&b.c.length<=2&&!(euro&&!v&&!e&&p[j+1]?.w==='euro')&&(v||e||cent||b.c.length===2)){
        if(!euro&&e&&!cent&&(a.n>=100&&a.n%100===0||a.n>=20&&a.n<100&&a.n%10===0&&b.c.length===1&&b.n>0)) x+=b.n; else x+=(b.c.length===1&&!cent?b.n*10:b.n)/100;
        i=j; if(p[i+1]?.w==='euro') euro=true; }
      else if(!a.l&&a.c.length===4&&!v&&!e) x/=100; // «2350»: ventitré e cinquanta
      if(p[i+1]?.w==='euro') euro=true; prezzi.push({v:Math.round(x*100)/100,e:euro||cent}); }
    const l=prezzi.some(x=>x.e)?prezzi.filter(x=>x.e):prezzi, importo=l.length===1?l[0].v:null;
    return {importo:importo>0&&importo<=9999?importo:null,metodo};
  },
  ferma(){ const r=this.r; this.r=null; if(r) try{ r.abort(); }catch{} $('[data-s=voce]',D())?.setAttribute('aria-pressed','false'); },
  ascolta(){
    if(this.r) return this.ferma(); const f=$('form',D()), e=$('.detto',D()), b=$('[data-s=voce]',D()), dice=t=>{ if(e.isConnected) e.textContent=t; }; if(!navigator.onLine) return dice('Per la voce serve la rete. Scrivi l’importo.');
    f.importo.blur(); $('.err',D()).textContent=''; for(const m of D().querySelectorAll('[data-s=metodo].giusto')) m.classList.remove('giusto');
    let r; try{ r=this.r=new this.R(); r.lang='it-IT'; r.interimResults=false; r.maxAlternatives=4; }catch{ this.r=null; return dice('La voce qui non funziona. Scrivi l’importo.'); }
    let avuto=false; const fine=()=>{ if(this.r===r) this.r=null; b.setAttribute('aria-pressed','false'); };
    r.onresult=x=>{ if(this.r!==r||!f.isConnected) return; avuto=true; const l=[...x.results[0]].map(a=>({t:a.transcript,...this.capisci(a.transcript)})), k=l.find(a=>a.importo&&a.metodo)||l.find(a=>a.importo); fine(); if(!k) return dice(`Ho sentito «${l[0].t}». Riprova, per esempio: «ventitré e cinquanta, carta».`);
      f.importo.value=k.importo.toFixed(2).replace('.',','); navigator.vibrate?.(30); const m=k.metodo&&$(`[data-s=metodo][data-v=${k.metodo}]`,D()); dice(m?`Ho capito ${eur(k.importo)}, ${METODI[k.metodo][0].toLowerCase()}. Se è giusto tocca il cartello segnato.`:`Ho capito ${eur(k.importo)}. Ora tocca come ti hanno pagato.`); if(m){ m.classList.add('giusto'); m.scrollIntoView({block:'nearest'}); m.focus({preventScroll:true}); } };
    r.onerror=x=>{ if(this.r!==r) return; avuto=true; fine(); dice(x.error==='not-allowed'?'Il microfono è bloccato. Per usarlo, permettilo nelle impostazioni del telefono.':x.error==='network'?'La rete non basta per la voce. Scrivi l’importo.':x.error==='no-speech'?'Non ho sentito niente. Tocca il microfono e riprova.':'La voce qui non funziona. Scrivi l’importo.'); };
    r.onend=()=>{ if(this.r!==r) return; fine(); if(!avuto) dice('Non ho sentito niente. Tocca il microfono e riprova.'); };
    b.setAttribute('aria-pressed','true'); dice('Ti ascolto. Per esempio: «ventitré e cinquanta, carta».'); try{ r.start(); }catch{ fine(); dice('La voce qui non funziona. Scrivi l’importo.'); }
  }
};
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&Voce.r) Voce.ferma(); });
