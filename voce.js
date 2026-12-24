// «Dillo a voce»: si parla, l'app scrive l'importo e indica il cartello giusto. A salvare è sempre il dito
'use strict';
const Voce={
  R:window.SpeechRecognition||window.webkitSpeechRecognition, r:null,
  // i numeri scritti in lettere, da zero a novemila
  N:{zero:0,un:1,uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,sette:7,otto:8,nove:9,dieci:10,undici:11,dodici:12,tredici:13,quattordici:14,quindici:15,sedici:16,diciassette:17,diciotto:18,diciannove:19},
  D:{venti:20,trenta:30,quaranta:40,cinquanta:50,sessanta:60,settanta:70,ottanta:80,novanta:90},
  numero(w){
    if(w in this.N) return this.N[w]; let n=0, m=w.match(/^(.*?)(mille|mila)(.*)$/); if(m){ const k=m[1]?this.numero(m[1]):1; if(k==null) return null; if(!m[3]) return k*1000; const r=this.numero(m[3]); return r==null?null:k*1000+r; }
    m=w.match(/^(.*?)cento(.*)$/); if(m){ const k=m[1]?this.N[m[1]]:1; if(k==null||k<1||k>9) return null; if(!m[2]) return k*100; const r=this.numero(m[2]); return r==null?null:k*100+r; }
    for(const d in this.D){ if(w===d) return this.D[d]; const t=d.slice(0,-1), c=w.startsWith(d)?w.slice(d.length):/^(uno|un|otto)$/.test(w.slice(t.length))&&w.startsWith(t)?w.slice(t.length):null; if(c&&this.N[c]>0&&this.N[c]<10) return this.D[d]+this.N[c]; } return null;
  },
  // «ventitré e cinquanta con la carta» → {importo:23.5, metodo:'carta'}
  capisci(t){
    let s=' '+String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/€/g,' euro ').replace(/(\d)\.(\d{3})(?!\d)/g,'$1$2').replace(/(\d)\s*[.,:]\s*(\d)/g,'$1 virgola $2').replace(/[^a-z0-9]+/g,' ')+' ', metodo=/ (carta|bancomat|pos|credito|debito) /.test(s)?'carta':/ contant[ei] | cash /.test(s)?'contanti':/ buono | voucher /.test(s)?'buono':/ app | applicazione /.test(s)?'app':null;
    const p=s.trim().split(' ').filter(w=>!/^(euro|centesimi|centesimo|virgola|punto|con)$/.test(w)||/^(virgola|punto)$/.test(w)).map(w=>/^\d+$/.test(w)?{n:+w,c:w}:/^mezzo|^mezza/.test(w)?{n:50,c:'50'}:(n=>n==null?{w}:/^(un|una|uno)$/.test(w)?{w}:{n,c:String(n).padStart(2,'0'),l:1})(this.numero(w)));
    // «venti tre» detto staccato è 23
    for(let i=0;i<p.length-1;i++) if(p[i].l&&p[i+1].l&&(p[i].n===0&&p[i+1].n<10||p[i].n>=20&&p[i].n<100&&p[i].n%10===0&&p[i+1].n>0&&p[i+1].n<10||p[i].n>=100&&p[i].n%100===0&&p[i+1].n<100)){ const n=p[i].n+p[i+1].n; p.splice(i,2,{n,c:p[i].n===0?'0'+n:String(n),l:p[i].n===0?0:1}); i--; }
    const i=p.findIndex(x=>x.n!=null); if(i<0) return {importo:null,metodo}; let j=i+1; while(p[j]&&/^(e|virgola|punto)$/.test(p[j].w)) j++;
    const v=p.slice(i+1,j).some(x=>/^(virgola|punto)$/.test(x.w)), c=p[j]?.n!=null&&p[j].c.length<=2?(v&&p[j].n<10&&(p[j].l||p[j].c.length===1)?p[j].n*10:p[j].n):0, importo=Math.round(p[i].n*100+c)/100; return {importo:importo>0&&importo<=9999?importo:null,metodo};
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
