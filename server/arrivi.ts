// Il taxi di Papà: arrivi di treni e aerei nel bacino di Milano (fonti pubbliche, nessun dato personale)
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, OPTIONS" };
const STAZIONI = [["centrale", 1728], ["garibaldi", 1715], ["rogoredo", 1720], ["lambrate", 1712]] as const;
const SCALI: Record<string, [number, number]> = { LIN: [45.4497, 9.2783], MXP: [45.6301, 8.7255], BGY: [45.6689, 9.7003] };
const POSTI: Record<string, number> = { A318: 132, A319: 150, A320: 180, A20N: 183, A321: 215, A21N: 225, B738: 189, B38M: 193, B739: 189, B737: 145, E190: 100, E195: 120, E290: 106, E295: 134, E170: 76, E75L: 82, E75S: 80, BCS1: 125, BCS3: 145, CRJ9: 90, CRJX: 100, AT72: 70, AT76: 70, AT75: 70, DH8D: 78, A332: 270, A333: 300, A339: 290, A359: 320, A35K: 360, A388: 500, B763: 220, B764: 240, B772: 310, B77L: 300, B77W: 360, B788: 240, B789: 290, B78X: 320, B752: 190 };
const UA = { "User-Agent": "BuonaStrada/1.0 (uso personale)" };
const prendi = (u: string, o: RequestInit = {}) => fetch(u, { ...o, headers: { ...UA, ...(o.headers || {}) }, signal: AbortSignal.timeout(9000) });
const pulisci = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([aeiou])(grave|acute);/gi, (_, l, k) => (l + (k.toLowerCase() === "grave" ? "\u0300" : "\u0301")).normalize("NFC")).replace(/&[rl]squo;/g, "’").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const alt = (s: string) => pulisci((s.match(/alt\s*=\s*"([^"]*)"/i) || s.match(/alt\s*=\s*'([^']*)'/i) || [, ""])[1]!);
const celle = (r: string) => [...r.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => m[1]);
const righe = (h: string) => [...h.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => m[1]);

async function stazione(placeId: number) {
  const r = await prendi(`https://iechub.rfi.it/ArriviPartenze/ArrivalsDepartures/Monitor?placeId=${placeId}&arrivals=True`);
  if (!r.ok) throw new Error("RFI " + r.status);
  const h = (await r.text()).replace(/data:image\/[^"']+/g, "");
  if (!/<table/i.test(h)) throw new Error("RFI: pagina cambiata");
  return righe(h).map(celle).filter((c) => c.length >= 7 && /\d{1,2}:\d{2}/.test(c[4])).map((c) => {
    const rit = pulisci(c[5]);
    return { vett: alt(c[0]) || pulisci(c[0]), cat: (alt(c[1]) || pulisci(c[1])).replace(/^Categoria\s*/i, ""), num: pulisci(c[2]), da: pulisci(c[3]), ora: pulisci(c[4]).match(/\d{1,2}:\d{2}/)![0], rit: parseInt(rit) || 0, canc: /cancel|soppr/i.test(rit), bin: pulisci(c[6]) };
  });
}
async function bergamo() {
  const r = await prendi("https://www.milanbergamoairport.it/it/voli-tempo-reale/");
  if (!r.ok) throw new Error("SACBO " + r.status);
  const t = [...(await r.text()).matchAll(/<table\b[\s\S]*?<\/table>/gi)].map((m) => m[0]).find((x) => /Origine/i.test(x.slice(0, 1500)));
  if (!t) throw new Error("SACBO: pagina cambiata");
  return righe(t).map(celle).filter((c) => c.length >= 6).map((c) => {
    const d = (s: string) => { const m = pulisci(s).match(/(\d\d)\/(\d\d)\/(\d{4})\s+(\d\d:\d\d)/); return m ? `${m[3]}-${m[2]}-${m[1]}T${m[4]}` : null; };
    const nota = pulisci(c[5]);
    return { volo: pulisci(c[1]), da: pulisci(c[2].replace(/<div[\s\S]*$/i, "")), prev: d(c[3]), stima: d(c[4]) || d(c[3]), nota, canc: /cancel/i.test(nota), posti: 186 };
  }).filter((v) => v.prev);
}
const km = (a: number, b: number, c: number, d: number) => { const p = Math.PI / 180, x = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const verso = (a: number, b: number, c: number, d: number) => { const p = Math.PI / 180; return (Math.atan2(Math.sin((d - b) * p) * Math.cos(c * p), Math.cos(a * p) * Math.sin(c * p) - Math.sin(a * p) * Math.cos(c * p) * Math.cos((d - b) * p)) / p + 360) % 360; };
const ABITUALE: Record<string, string> = { ITY: "LIN", RYR: "BGY", EJU: "MXP", EZY: "MXP", WMT: "MXP", WZZ: "MXP", NOS: "MXP" };
let rotteNote = 0;
const archivio: Record<string, { r: string[]; n: Record<string, string> } | null> = {};
// deno-lint-ignore no-explicit-any
async function radar(): Promise<Record<string, any[]>> {
  const r = await prendi("https://api.adsb.lol/v2/lat/45.5/lon/9.1/dist/220");
  if (!r.ok) throw new Error("ADSB " + r.status);
  // deno-lint-ignore no-explicit-any
  const ac = ((await r.json()).ac || []).filter((a: any) => /^[A-Z]{3}\d/.test((a.flight || "").trim()) && a.lat && typeof a.alt_baro === "number" && a.gs > 80);
  const rotte: Record<string, string[]> = {}, nomi: Record<string, string> = {};
  await Promise.all(ac.filter((a: any) => POSTI[a.t]).slice(0, 160).map(async (a: any) => {
    const cs = a.flight.trim();
    if (!(cs in archivio)) try {
      const q = await prendi(`https://vrs-standing-data.adsb.lol/routes/${cs.slice(0, 2)}/${cs}.json`);
      if (q.ok) { const x = await q.json(); archivio[cs] = { r: String(x._airport_codes_iata || "").split("-"), n: Object.fromEntries((x._airports || []).map((p: any) => [p.iata, p.location || p.name])) }; }
      else { await q.body?.cancel(); if (q.status === 404) archivio[cs] = null; }
    } catch (e) { console.error("rotta", cs, String(e)); }
    const x = archivio[cs]; if (x && x.r.length > 1) { rotte[cs] = x.r; Object.assign(nomi, x.n); }
  }));
  rotteNote = Object.keys(rotte).length;
  const out: Record<string, any[]> = { LIN: [], MXP: [], BGY: [] };
  for (const a of ac) {
    const cs = a.flight.trim(), rt = rotte[cs], posti = POSTI[a.t];
    if (!posti) continue; // aerei privati, elicotteri, cargo
    let dest: string | null = null, certo = false;
    if (rt) { const u = rt[rt.length - 1]; if (SCALI[u]) { dest = u; certo = true; } }
    else if ((a.baro_rate ?? 0) < -250 && a.alt_baro < 32000) {
      // Rotta non nota: in discesa, puntato verso uno scalo e alla quota giusta per la distanza
      const abit = ABITUALE[cs.slice(0, 3)]; let m = 999;
      for (const [k, p] of Object.entries(SCALI)) {
        const d = km(a.lat, a.lon, p[0], p[1]); if (d > 190 || d < 1) continue;
        const vicino = d < 45 && a.alt_baro < 9000, scarto = Math.abs(((verso(a.lat, a.lon, p[0], p[1]) - (a.track ?? 0) + 540) % 360) - 180);
        if (!vicino && (scarto > 25 || a.alt_baro > d * 280 + 3000 || a.alt_baro < d * 60)) continue;
        const punti = (vicino ? d : 20 + scarto) - (abit === k ? 18 : 0); if (punti < m) { m = punti; dest = k; }
      }
    }
    if (!dest) continue;
    const d = km(a.lat, a.lon, ...SCALI[dest]), vel = Math.max(380, Math.min(a.gs * 1.852, 800) * (d > 150 ? 0.9 : 0.75));
    out[dest].push({ volo: cs, da: rt ? (nomi[rt[rt.length - 2]] || rt[rt.length - 2]) : "", km: Math.round(d), min: Math.round(d * 1.12 / vel * 60 + 4), posti, tipo: a.t, certo });
  }
  for (const k in out) out[k].sort((x, y) => x.min - y.min);
  return out;
}
// il tempo misurato a Linate (bollettino METAR, NOAA): si legge al massimo ogni 8 minuti
function leggiMetar(raw: string) {
  const p = raw.split(/\s+(?:TEMPO|BECMG|NOSIG|RMK|PROB\d+)\b/)[0].split(/\s+/), c = p.slice(p.findIndex((x) => /^\d{6}Z$/.test(x)) + 1);
  const wx = c.filter((x) => /^(\+|-)?(MI|PR|BC|DR|BL|SH|TS|FZ)?((DZ|RA|SN|SG|PL|GR|GS|UP)+|FG|BR|HZ)$/.test(x) || /^(\+|-)?TS$/.test(x)), ha = (r: RegExp) => wx.some((x) => r.test(x));
  const v = c.find((x) => /^\d{4}$/.test(x)), vis = v ? +v : 9999, nubi = c.map((x) => x.match(/^(FEW|SCT|BKN|OVC|VV)/)?.[1]).filter(Boolean), t = c.map((x) => x.match(/^(M?\d\d)\/(M?\d\d|\/\/)?$/)).find(Boolean);
  const forte = ha(/^\+/) ? " forte" : "", cielo = ha(/TS/) ? "temporale forte" : ha(/SN|SG|PL|GS/) ? "neve" : ha(/RA|DZ|GR|UP/) ? "pioggia" + forte : ha(/^(FZ)?FG$/) && vis < 1000 || nubi.includes("VV") ? "nebbia" : nubi.some((x) => x === "BKN" || x === "OVC") ? "nuvole" : nubi.includes("SCT") ? "misto" : "sole";
  return { cielo, foschia: ha(/BR|FG/) && !/^(nebbia|pioggia|neve|temporale)/.test(cielo), t: t ? +t[1].replace("M", "-") : null };
}
let linate: { t: number; v: Record<string, unknown> | null } = { t: 0, v: null };
async function meteo() {
  if (Date.now() - linate.t < 480000) return linate.v;
  try { const r = await prendi("https://aviationweather.gov/api/data/metar?ids=LIML&format=json"); if (!r.ok) throw new Error("METAR " + r.status); const m = (await r.json())[0]; if (!m?.rawOb) throw new Error("METAR vuoto"); linate = { t: Date.now(), v: { quando: new Date(m.obsTime * 1000).toISOString(), ...leggiMetar(m.rawOb) } }; }
  catch (e) { console.error("meteo", String(e)); linate.t = Date.now() - 360000; }
  return linate.v;
}
// metro (ATM) e strade intorno a Milano (notiziario CCISS del Ministero): si leggono al massimo ogni 3 minuti, gli avvisi ATM ogni ora
const ATM = "https://www.atm.it", MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
function leggiMetro(h: string) {
  const linee = [...h.matchAll(/StatusLinee_lb_(M\d)_Stato"[^>]*>([^<]*)/g)].map((m) => [m[1], pulisci(m[2])]).filter((x) => x[1]);
  if (linee.length < 3) throw new Error("ATM: pagina cambiata");
  return { linee, nota: pulisci((h.match(/StatusLinee_Messaggio"[^>]*>([\s\S]*?)<\/tr>/) || [, ""])[1]!).slice(0, 220) };
}
function leggiAvvisi(h: string, oggi: string) {
  const d = (x: string) => x.split("/").reverse().join("-");
  return [...h.matchAll(/Infomobilita-Titolo"><a href="([^"]+)">([\s\S]*?)<\/a>[\s\S]*?Infomobilita-DataScadenza">\s*([\d/]*)/g)].map((m) => ({ u: m[1], t: pulisci(m[2]).replace(/\.$/, ""), al: d(m[3]) }))
    .filter((a) => (!a.al || a.al >= oggi) && !/scale mobili|ascensor/i.test(a.t) && !/^(bus|tram|filobus|linee? \d)/i.test(a.t) && /chiu[sd]|strade|\bM[1-5]\b|metro/i.test(a.t)).slice(0, 4).map((a) => ({ t: a.t, u: a.u.startsWith("/") ? ATM + a.u : a.u }));
}
// delle autostrade lunghe interessa solo il pezzo vicino a Milano o verso gli aeroporti
const TRATTI: [RegExp, RegExp | null][] = [[/^(A50|A51|A52|A58)\b|^milano\b|tangenziale (est|ovest|nord)/i, null], [/^A4\b/, /milano|cormano|sesto|monza|agrate|cavenago|trezzo|capriate|dalmine|bergamo|arluno|marcallo|boffalora|\brho\b|pero|certosa|cinisello/i], [/^A8\b/, /milano|lainate|legnano|origgio|castellanza|busto|gallarate|malpensa|\brho\b|fiera/i], [/^A9\b/, /lainate|saronno|origgio|uboldo|turate/i], [/^A7\b/, /milano|assago|binasco|bereguardo/i], [/^A1 /, /milano (sud|san donato)|san donato|melegnano|san giuliano|\blodi\b|a50|a51|a58/i], [/^SS ?(336|33|36|35)\b/i, /milano|malpensa|monza|cinisello|sesto|\brho\b|lissone|busto|somma/i]];
const VIA = /chius|incident|blocca|\bcod[ae]\b/i;
function leggiStrade(x: string, ora = new Date()) {
  const roma = (d: Date) => d.toLocaleString("sv-SE", { timeZone: "Europe/Rome" }).slice(0, 16).replace(" ", "T"), adesso = roma(ora), out: { via: string; che: string; g: number; q: string }[] = [];
  for (const i of x.split("<item>").slice(1)) {
    const t = pulisci((i.match(/<title>([\s\S]*?)<\/title>/) || [, ""])[1]!), q = (i.match(/<dc:date>([^<]+)/) || [, ""])[1]!;
    let c = pulisci(pulisci((i.match(/<description>([\s\S]*?)<\/description>/) || [, ""])[1]!.replace(/&lt;/g, "<").replace(/&gt;/g, ">"))).replace(/\(Fonte:.*$/i, "").trim(); if (c.startsWith(t)) c = c.slice(t.length).trim();
    const r = TRATTI.find((y) => y[0].test(t)), verso = c.split(/ in direzione /i), dove = verso[0]; if (!r || (r[1] && !r[1].test(dove)) || !VIA.test(dove)) continue;
    // «dalle 23:00 del 30 alle 01:00 del 31 dicembre 2026»: finita si toglie; senza una fine, dopo tre ore si dà per passata
    const fine = c.match(/ alle (\d\d:\d\d) del (\d{1,2}) ([a-zà]+)(?: (\d{4}))?/i), chiusa = /chius/i.test(dove);
    if (fine) { const m = MESI.indexOf(fine[3].toLowerCase()) + 1; if (m && `${fine[4] || adesso.slice(0, 4)}-${String(m).padStart(2, "0")}-${fine[2].padStart(2, "0")}T${fine[1]}` < adesso) continue; }
    else if (q && ora.getTime() - Date.parse(q) > (chiusa ? 24 : 3) * 36e5) continue;
    c = c.replace(/ dalle \d\d:\d\d del \d{1,2} [a-zà]+ \d{4}(?! alle)/i, "").replace(/ a Svincolo /g, " allo svincolo ").replace(/(Svincolo|Allacciamento) /g, "").replace(/ causa /g, " per ").replace(/ in direzione /g, ", verso ").replace(/ 20\d\d\b/g, "").replace(/\bV\.?\s?Le\b/gi, "viale").replace(/\s+,/g, ",");
    out.push({ via: t.replace(/ Di Milano$/i, ""), che: c.charAt(0).toUpperCase() + c.slice(1), g: chiusa ? 0 : /blocca|incident/i.test(dove) ? 1 : 2, q });
  }
  const visti = new Set<string>(); return out.sort((a, b) => a.g - b.g || (a.q < b.q ? 1 : -1)).filter((e) => { const k = e.via + e.che; if (visti.has(k)) return false; visti.add(k); return true; }).slice(0, 8);
}
let citta: { t: number; v: Record<string, unknown> } = { t: 0, v: {} }, avvisi: { t: number; v: unknown[] } = { t: 0, v: [] };
async function strada() {
  if (Date.now() - citta.t < 180000) return citta.v;
  const testo = async (u: string) => { const r = await prendi(u); if (!r.ok) throw new Error(new URL(u).hostname + " " + r.status); return r.text(); }, o = <T>(p: Promise<T>) => p.catch((e) => { console.error("strada", String(e)); return null; });
  const [metro, strade] = await Promise.all([o(testo(ATM + "/it/Pagine/default.aspx").then(leggiMetro)), o(testo("https://www.cciss.it/rss?rsstype=traffic").then((x) => { if (!x.includes("<item>")) throw new Error("CCISS: vuoto"); return leggiStrade(x); })),
    Date.now() - avvisi.t < 36e5 ? null : o(testo(ATM + "/it/ViaggiaConNoi/InfoTraffico/").then((h) => { avvisi = { t: Date.now(), v: leggiAvvisi(h, new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" })) }; }))]);
  citta = { t: Date.now(), v: { metro, strade, avvisi: avvisi.v } }; return citta.v;
}
const buoni: Record<string, { t: number; treni: unknown[] }> = {};
let memo: { t: number; p: Promise<string> } | null = null;
async function tutto() {
  const [st, bg, rd, mt, sd] = await Promise.all([
    Promise.all(STAZIONI.map(async ([id, p]) => { 
      for (let n = 0; n < 2; n++) try { const treni = await stazione(p); buoni[id] = { t: Date.now(), treni }; return { id, ok: true, treni }; } catch (e) { console.error(id, String(e)); }
      const b = buoni[id]; return b && Date.now() - b.t < 900000 ? { id, ok: true, treni: b.treni } : { id, ok: false, treni: [] };
     })),
    bergamo().then((voli) => ({ ok: true, voli })).catch((e) => { console.error(e); return { ok: false, voli: [] }; }),
    radar().then((v) => ({ ok: true, v })).catch((e) => { console.error(e); return { ok: false, v: { LIN: [], MXP: [], BGY: [] } as Record<string, unknown[]> }; }),
    meteo(),
    strada(),
  ]);
  return JSON.stringify({ quando: new Date().toISOString(), meteo: mt, strada: sd, stazioni: st, bergamo: bg, radar: rd, rotteNote });
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!memo || Date.now() - memo.t > 75000) memo = { t: Date.now(), p: tutto() };
  try { return new Response(await memo.p, { headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } }); }
  catch (e) { memo = null; console.error(e); return new Response('{"errore":"Dati non disponibili"}', { status: 502, headers: CORS }); }
});
