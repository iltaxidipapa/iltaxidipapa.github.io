// L'auto di papà: foto reale (Wikimedia Commons) ritagliata e messa in una scena al neon
'use strict';
const FOTO_AUTO='https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/2023_Toyota_Corolla_Touring_Sports_Hybrid_%28E210%29_IMG_7679.jpg/1280px-2023_Toyota_Corolla_Touring_Sports_Hybrid_%28E210%29_IMG_7679.jpg';
const SAGOMA='128,66 160,60 240,57 330,56 440,55 490,57 520,66 545,82 590,108 640,145 690,185 718,207 770,232 815,262 848,288 868,298 876,318 879,345 893,368 897,390 893,420 896,445 901,485 890,503 868,513 850,515 830,530 780,543 700,555 620,562 575,560 555,556 530,569 490,571 440,569 380,560 345,548 338,575 318,584 290,580 268,560 252,520 244,482 200,455 150,420 98,385 95,400 78,409 58,400 44,370 36,310 32,265 36,225 42,180 52,152 75,128 95,98 115,78';
function fotoAuto(km){
  let g=''; for(let i=-30;i<=30;i++) g+=`<path d="M${466+i*26} 330L${466+i*150} 660"/>`; for(const y of [330,340,354,374,402,442,498,576]) g+=`<path d="M-900 ${y}H1830"/>`;
  return `<figure class="futuro"><svg viewBox="-60 -90 1050 740" role="img" aria-label="La Toyota Corolla di papà, bianca, con l’insegna taxi accesa, in una scena al neon">
  <defs><clipPath id="fa-s"><polygon points="${SAGOMA}"/></clipPath>
  <linearGradient id="fa-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050b1c"/><stop offset=".5" stop-color="#0b2f6b"/><stop offset=".57" stop-color="#1c8fd6"/><stop offset=".575" stop-color="#071329"/><stop offset="1" stop-color="#040915"/></linearGradient>
  <linearGradient id="fa-t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35d6ff" stop-opacity=".55"/><stop offset=".45" stop-color="#2b6cff" stop-opacity=".12"/><stop offset="1" stop-color="#ffb51a" stop-opacity=".22"/></linearGradient>
  <linearGradient id="fa-l"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#bff3ff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <radialGradient id="fa-f"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#bdf1ff" stop-opacity=".85"/><stop offset="1" stop-color="#35d6ff" stop-opacity="0"/></radialGradient>
  <filter id="fa-b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter><filter id="fa-b2" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <rect x="-900" y="-90" width="2730" height="740" fill="url(#fa-c)"/>
  <circle cx="466" cy="230" r="285" fill="none" stroke="#ffc21a" stroke-width="5" opacity=".8"/><circle cx="466" cy="230" r="285" fill="none" stroke="#ffc21a" stroke-width="16" opacity=".5" filter="url(#fa-b2)"/>
  <rect x="-900" y="332" width="2730" height="320" fill="#050d1f"/><g stroke="#27b9f5" stroke-width="2" opacity=".5" fill="none">${g}</g>
  <ellipse cx="480" cy="535" rx="450" ry="58" fill="#000" opacity=".75" filter="url(#fa-b)"/><ellipse cx="480" cy="560" rx="420" ry="26" fill="#19c3ff" opacity=".55" filter="url(#fa-b)"/>
  <polygon points="${SAGOMA}" fill="#0a2348" stroke="#27c7ff" stroke-width="16" stroke-linejoin="round" filter="url(#fa-b)"/><polygon points="${SAGOMA}" fill="#12305c" stroke="#8be8ff" stroke-width="4" stroke-linejoin="round"/>
  <g clip-path="url(#fa-s)"><image href="${FOTO_AUTO}" width="932" height="621" preserveAspectRatio="none"/><rect width="932" height="621" fill="url(#fa-t)"/><rect class="lampo" x="-260" y="0" width="220" height="621" fill="url(#fa-l)" transform="skewX(-18)"/></g>
  <g transform="rotate(-6.200 725 462)"><rect x="640" y="438" width="170" height="48" rx="6" fill="#04101f" stroke="#8be8ff" stroke-width="2"/><text x="725" y="474" text-anchor="middle" font-family="Overpass" font-weight="800" font-size="36" letter-spacing="5" fill="#dff8ff">PAPÀ</text></g>
  <ellipse cx="425" cy="372" rx="95" ry="50" fill="url(#fa-f)" opacity=".85"/><ellipse cx="858" cy="330" rx="60" ry="42" fill="url(#fa-f)" opacity=".8"/>
  <rect x="322" y="2" width="150" height="56" rx="12" fill="#ffc21a" filter="url(#fa-b2)" opacity=".9"/><path d="M334 58l8-46c1-6 5-9 11-9h88c6 0 10 3 11 9l8 46z" fill="#ffc21a"/><text x="397" y="45" text-anchor="middle" font-family="Overpass" font-weight="900" font-size="38" letter-spacing="3" fill="#17212b">TAXI</text>
  </svg><figcaption><b>Toyota Corolla</b>${km?`<span class="cifra">${km} km</span>`:''}</figcaption></figure>`;
}
