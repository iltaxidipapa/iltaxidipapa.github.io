// Il taxi di Papà: ogni giorno raccoglie i dati pubblici e controlla che le fonti rispondano ancora (nessun dato personale)
import { createClient } from "npm:@supabase/supabase-js@2";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const UA = "IlTaxiDiPapa/3.0 (uso personale; https://iltaxidipapa.github.io)";
const prendi = async (u: string, ms = 25000, o: RequestInit = {}) => { const r = await fetch(u, { ...o, headers: { "User-Agent": UA, "Accept": "*/*", ...(o.headers || {}) }, signal: AbortSignal.timeout(ms) }); if (!r.ok) { await r.body?.cancel(); throw new Error(new URL(u).hostname + " " + r.status); } return r; };
const pulisci = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&#(?:0?39|8217|x27);|&rsquo;|&apos;/gi, "’").replace(/&#8211;|&ndash;/g, "-").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const giornoRoma = (d = new Date()) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
const iso = (s: string) => { const m = s.match(/(\d\d)\/(\d\d)\/(\d{4})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : null; };
const metri = (a: number, b: number, c: number, d: number) => Math.hypot((a - c) * 111320, (b - d) * 78000);

// scioperi di treni, aerei e mezzi che possono toccare Milano (Ministero dei Trasporti)
async function scioperi() {
  const h = await (await prendi("https://scioperi.mit.gov.it/scioperi?per_page=100")).text();
  const righe = [...h.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => [...m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => pulisci(c[1]))).filter((c) => c.length >= 7 && iso(c[0]));
  if (!righe.length && !/Rilevanza/i.test(h)) throw new Error("scioperi: pagina cambiata");
  const oggi = giornoRoma();
  return righe.map((c) => ({ dal: iso(c[0])!, al: iso(c[1]) || iso(c[0])!, sindacato: c[2], settore: c[3], chi: c[4], orario: c[5], zona: c[6] }))
    .filter((s) => s.al >= oggi && /aereo|ferroviario|trasporto pubblico|generale|plurisettoriale|taxi/i.test(s.settore) && !/appalti/i.test(s.settore) && !/revocat|sospes|differit/i.test(s.orario + s.chi))
    .filter((s) => /MILANO|LOMBARD|TRENORD|\bATM\b|LINATE|MALPENSA|\bMXP\b|\bSEA\b|ORIO|SACBO|BERGAMO/i.test(s.chi) || (/nazional|generale/i.test(s.zona) && !/\bAPT\b|AEROPORTO|IMPIANT|MANUTENZ|OFFICIN|APPALT|PULIZI/i.test(s.chi)))
    .sort((a, b) => a.dal < b.dal ? -1 : 1);
}
// partite in casa a San Siro, dal calendario pubblico di ESPN; l'orario c'è solo quando è confermato
async function partite() {
  const out: Record<string, unknown> = {}; let lette = 0;
  for (const sq of [103, 110]) for (const c of ["ita.1", "ita.coppa_italia", "uefa.champions", "uefa.europa", "uefa.europa.conf"]) try {
    // deno-lint-ignore no-explicit-any
    const j: any = await (await prendi(`https://site.api.espn.com/apis/site/v2/sports/soccer/${c}/teams/${sq}/schedule?fixture=true`)).json(); if (c === "ita.1") lette++;
    for (const e of j.events || []) { const g = e.competitions?.[0]; if (!/san siro|meazza/i.test(g?.venue?.fullName || "")) continue;
      // deno-lint-ignore no-explicit-any
      const n = (q: string) => { const x = g.competitors.find((z: any) => z.homeAway === q)?.team; return String(x?.shortDisplayName || x?.displayName || "").replace("Internazionale", "Inter").replace("AC Milan", "Milan"); };
      const d = new Date(e.date), certo = !!e.timeValid; out[e.id] = { dal: giornoRoma(d), ora: certo ? d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" }) : null, nome: `${n("home")} - ${n("away")}`, gara: c }; }
  } catch (e) { if (c === "ita.1") console.error(String(e)); }
  if (!lette) throw new Error("ESPN: calendario non disponibile");
  const oggi = giornoRoma();
  // deno-lint-ignore no-explicit-any
  return (Object.values(out) as any[]).filter((p) => p.dal >= oggi).sort((a, b) => a.dal < b.dal ? -1 : 1);
}
// concerti e spettacoli nei cinque posti grandi: calendario ufficiale per Forum e Dome, Eventi in Bus (una pagina per luogo) per Dome, stadio e ippodromi
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"], EN = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DOME = "Unipol Dome, Santa Giulia", FORUM = "Unipol Forum, Assago";
async function bus(pagina: string): Promise<[string, string][]> {
  const h = await (await prendi(`https://www.eventinbus.com/luoghi-concerti/${pagina}.html`)).text(), out: [string, string][] = [];
  for (const b of h.split(/<div class="eib-place-artist">/).slice(1)) { const c = [...b.matchAll(/<div class="eib-place-artist-col[^"]*">([\s\S]*?)<\/div>/g)].map((m) => pulisci(m[1])); if (c.length > 1) for (const m of c[1].matchAll(/(\d\d)-(\d\d)-(\d{4})/g)) out.push([`${m[3]}-${m[2]}-${m[1]}`, c[0]]); }
  return out;
}
async function concerti() {
  const oggi = giornoRoma(), giorni: Record<string, { dal: string; luogo: string; nome: string }> = {}, metti = (dal: string, nome: string, luogo: string) => { if (dal >= oggi && nome) giorni[dal + luogo] ??= { dal, luogo, nome }; };
  // Dome: prima il sito ufficiale (solo i periodi brevi: quelli lunghi non dicono quali sere), poi le altre date
  try {
    const h = await (await prendi("https://unipoldome.it/events", 25000, { headers: { "Accept-Language": "it" } })).text();
    for (const m of h.matchAll(/<p\b[^>]*>\s*(\d{1,2}[^<]{3,40}20\d\d)\s*<\/p>\s*<h4\b[^>]*>([\s\S]*?)<\/h4>/gi)) {
      const p = pulisci(m[1]).toLowerCase().split(/\s*[-–]\s*/), leggi = (s: string, d?: Date) => { const q = s.match(/(\d{1,2})(?:\s+([a-z]{3})[a-z]*)?(?:\s+(\d{4}))?/)!; const i = q[2] ? Math.max(MESI.indexOf(q[2]), EN.indexOf(q[2])) : d!.getUTCMonth(); return new Date(Date.UTC(q[3] ? +q[3] : d!.getUTCFullYear(), i, +q[1])); };
      const fine = leggi(p[p.length - 1]), inizio = p.length > 1 ? leggi(p[0], fine) : fine; if (isNaN(+fine) || +fine - +inizio > 4 * 864e5 || inizio > fine) continue;
      for (let d = +inizio; d <= +fine; d += 864e5) metti(new Date(d).toISOString().slice(0, 10), pulisci(m[2]), DOME);
    }
  } catch (e) { console.error("dome", String(e)); }
  const dome = await bus("milano-unipol-dome_936"); if (!dome.length) throw new Error("eventinbus: pagina cambiata"); for (const [d, n] of dome) metti(d, n, DOME);
  for (const d of ["2026-12-23", "2026-12-29"]) metti(d, "Max Pezzali", DOME); // serate esaurite, sparite dall'elenco dei pullman
  try {
    // deno-lint-ignore no-explicit-any
    const j: any = await (await prendi("https://www.unipolforum.it/__api/search/events?VenueIds=4490&IncludePostponed=true&IncludeCancelled=false&Url=%2Feventi&PageSize=200&Page=1&culture=it-IT")).json(); if (!j.documents?.length) throw new Error("vuoto");
    for (const e of j.documents) if (!e.isDeleted && !(e.genres || []).some((g: any) => g.key === "sport")) metti(String(e.eventDate).slice(0, 10), pulisci(String(e.name).split(/\s[-–]\s|:\s/)[0]), FORUM); // deno-lint-ignore-line no-explicit-any
  } catch (e) { console.error("forum", String(e)); for (const [d, n] of await bus("milano-assago-mediolanum-forum_63")) metti(d, n, FORUM); }
  for (const [pagina, luogo] of [["milano-san-siro_55", "Stadio San Siro"], ["milano-ippodromo-snai_391", "Ippodromo Snai San Siro"], ["milano-ippodromo-snai-la-maura_857", "Ippodromo La Maura"]]) for (const [d, n] of await bus(pagina)) metti(d, n, luogo);
  return Object.values(giorni).sort((a, b) => a.dal < b.dal ? -1 : 1);
}
// fiere: il calendario ufficiale della Regione (open data, aggiornato ogni settimana) comanda sulle date. SEME è l'elenco fatto a mano per il 2027 (decreto 12526 del 25/9/2026 e siti degli organizzatori): restano le settimane della moda, le corse e quello che la Regione non elenca
const SEME: [string, string, string, string][] = [
  ["Settimana della moda uomo", "Milano, in tutta la città", "2027-01-15", "2027-01-19"],
  ["PTE, promozione e stampa", "Fiera Rho", "2027-01-20", "2027-01-22"],
  ["Milano Home", "Fiera Rho", "2027-01-21", "2027-01-24"],
  ["Quick & More", "Fiera Rho", "2027-01-21", "2027-01-24"],
  ["Milano Unica, tessuti", "Fiera Rho", "2027-02-02", "2027-02-04"],
  ["MIDO, occhiali", "Fiera Rho", "2027-02-06", "2027-02-08"],
  ["BIT, turismo", "Fiera Rho", "2027-02-09", "2027-02-11"],
  ["Myplant & Garden, verde", "Fiera Rho", "2027-02-17", "2027-02-19"],
  ["Fashion & Jewels", "Fiera Rho", "2027-02-20", "2027-02-22"],
  ["Sì Sposaitalia", "Fiera Rho", "2027-02-20", "2027-02-22"],
  ["The One Milano", "Fiera Rho", "2027-02-20", "2027-02-22"],
  ["MICAM, scarpe", "Fiera Rho", "2027-02-21", "2027-02-23"],
  ["MIPEL, borse", "Fiera Rho", "2027-02-21", "2027-02-23"],
  ["Lineapelle", "Fiera Rho", "2027-02-23", "2027-02-25"],
  ["Settimana della moda donna", "Milano, in tutta la città", "2027-02-23", "2027-03-01"],
  ["White Milano, moda", "Milano", "2027-02-25", "2027-02-28"],
  ["Seaquip", "Fiera Rho", "2027-03-03", "2027-03-05"],
  ["Esxence, profumi", "Milano", "2027-03-03", "2027-03-06"],
  ["Fa’ la cosa giusta!", "Fiera Rho", "2027-03-05", "2027-03-07"],
  ["Go International", "Milano", "2027-03-10", "2027-03-11"],
  ["MIA Fair, fotografia", "Milano", "2027-03-18", "2027-03-21"],
  ["Stramilano, strade chiuse", "Duomo, Castello", "2027-03-21", "2027-03-21"],
  ["Milano Marathon, strade chiuse", "Milano, in tutta la città", "2027-04-04", "2027-04-04"],
  ["Heat Pump Technologies", "Milano", "2027-04-07", "2027-04-08"],
  ["Miart, arte", "Milano", "2027-04-09", "2027-04-11"],
  ["Fuorisalone, Design Week", "Milano, in tutta la città", "2027-04-12", "2027-04-18"],
  ["Salone del Mobile", "Fiera Rho", "2027-04-13", "2027-04-18"],
  ["Superstudio Design", "Milano", "2027-04-19", "2027-04-25"],
  ["Netcomm Forum", "Milano", "2027-04-21", "2027-04-22"],
  ["Toys & Baby Milano", "Milano", "2027-05-09", "2027-05-10"],
  ["Packaging Première", "Milano", "2027-05-11", "2027-05-13"],
  ["Issa Pulire", "Fiera Rho", "2027-05-11", "2027-05-13"],
  ["Made in Steel", "Fiera Rho", "2027-05-11", "2027-05-13"],
  ["Lamiera", "Fiera Rho", "2027-05-11", "2027-05-14"],
  ["Best Wine Stars", "Milano", "2027-05-15", "2027-05-17"],
  ["Print4All, stampa", "Fiera Rho", "2027-05-25", "2027-05-28"],
  ["Mapic Italy", "Fiera Rho", "2027-05-26", "2027-05-27"],
  ["Settimana della moda uomo", "Milano, in tutta la città", "2027-06-18", "2027-06-22"],
  ["White Resort", "Milano", "2027-06-19", "2027-06-21"],
  ["Milano Unica, tessuti", "Fiera Rho", "2027-07-06", "2027-07-08"],
  ["Fashion & Jewels", "Fiera Rho", "2027-09-11", "2027-09-14"],
  ["MICAM, scarpe", "Fiera Rho", "2027-09-11", "2027-09-14"],
  ["MIPEL, borse", "Fiera Rho", "2027-09-11", "2027-09-14"],
  ["Lineapelle", "Fiera Rho", "2027-09-14", "2027-09-16"],
  ["Simac", "Fiera Rho", "2027-09-14", "2027-09-16"],
  ["Filo, filati", "Fiera Rho", "2027-09-15", "2027-09-16"],
  ["Settimana della moda donna", "Milano, in tutta la città", "2027-09-21", "2027-09-27"],
  ["Bricoday", "Fiera Rho", "2027-09-22", "2027-09-23"],
  ["White Milano, moda", "Milano", "2027-09-23", "2027-09-26"],
  ["Salone Franchising", "Milano", "2027-09-30", "2027-10-02"],
  ["Plug-Mi", "Milano", "2027-10-02", "2027-10-03"],
  ["EMO Milano, macchine utensili", "Fiera Rho", "2027-10-04", "2027-10-08"],
  ["Abilmente Autunno", "Milano", "2027-10-21", "2027-10-24"],
  ["Racquet Trend Expo", "Fiera Rho", "2027-10-22", "2027-10-24"],
  ["HostMilano, ospitalità", "Fiera Rho", "2027-10-22", "2027-10-26"],
  ["Golosaria", "Fiera Rho", "2027-10-23", "2027-10-25"],
  ["MJW, gioielli", "Milano", "2027-10-23", "2027-10-25"],
  ["Viscom, comunicazione", "Milano", "2027-10-27", "2027-10-28"],
  ["NetZero Milan", "Milano", "2027-10-27", "2027-10-28"],
  ["Business Expo", "Milano", "2027-10-27", "2027-10-28"],
  ["Smau", "Milano", "2027-11-02", "2027-11-03"],
  ["Amart, antiquariato", "Milano", "2027-11-03", "2027-11-07"],
  ["EICMA, moto", "Fiera Rho", "2027-11-09", "2027-11-14"],
  ["Vitrum, vetro", "Fiera Rho", "2027-11-16", "2027-11-19"],
  ["Sicurezza", "Fiera Rho", "2027-11-17", "2027-11-19"],
  ["Made Expo", "Fiera Rho", "2027-11-17", "2027-11-20"],
  ["Smart Building", "Fiera Rho", "2027-11-17", "2027-11-19"],
  ["Milan Games Week & Cartoomics", "Fiera Rho", "2027-11-26", "2027-11-28"],
  ["L’Artigiano in Fiera", "Fiera Rho", "2027-12-04", "2027-12-12"],
];
const NOMI: [RegExp, string][] = [[/^PTE|promotiontrade/i, "PTE, promozione e stampa"], [/quick/i, "Quick & More"], [/milano home/i, "Milano Home"], [/milano unica/i, "Milano Unica, tessuti"], [/^mido\b/i, "MIDO, occhiali"], [/^bit\b/i, "BIT, turismo"], [/myplant/i, "Myplant & Garden, verde"], [/fashion.*jewels/i, "Fashion & Jewels"], [/sposaitalia/i, "Sì Sposaitalia"], [/the ?one ?milano/i, "The One Milano"], [/^micam/i, "MICAM, scarpe"], [/^mipel/i, "MIPEL, borse"], [/^filo\b/i, "Filo, filati"], [/lineapelle/i, "Lineapelle"], [/simac/i, "Simac"], [/esxence/i, "Esxence, profumi"], [/^seaquip/i, "Seaquip"], [/cosa giusta/i, "Fa’ la cosa giusta!"], [/grandi cammini/i, "Fa’ la cosa giusta!"], [/go international/i, "Go International"], [/^mia fair/i, "MIA Fair, fotografia"], [/heat pump/i, "Heat Pump Technologies"], [/^miart/i, "Miart, arte"], [/salone internazionale del (mobile|complemento)|euroluce|workplace|eurocucina|bagno/i, "Salone del Mobile"], [/superstudio design/i, "Superstudio Design"], [/netcomm/i, "Netcomm Forum"], [/toys/i, "Toys & Baby Milano"], [/packaging prem/i, "Packaging Première"], [/issa pulire/i, "Issa Pulire"], [/made in steel/i, "Made in Steel"], [/^lamiera/i, "Lamiera"], [/print4all/i, "Print4All, stampa"], [/^mapic/i, "Mapic Italy"], [/bricoday/i, "Bricoday"], [/franchising/i, "Salone Franchising"], [/^emo\b/i, "EMO Milano, macchine utensili"], [/racquet/i, "Racquet Trend Expo"], [/^host/i, "HostMilano, ospitalità"], [/golosaria/i, "Golosaria"], [/^viscom/i, "Viscom, comunicazione"], [/netzero/i, "NetZero Milan"], [/^smau/i, "Smau"], [/^eicma/i, "EICMA, moto"], [/^vitrum/i, "Vitrum, vetro"], [/^sicurezza/i, "Sicurezza"], [/made ?expo/i, "Made Expo"], [/smart building/i, "Smart Building"], [/elevator/i, "GEE, ascensori"], [/games week/i, "Milan Games Week & Cartoomics"], [/artigiano in fiera/i, "L’Artigiano in Fiera"], [/expo ?training/i, "Expo Training e Lavoro"], [/^ai week/i, "AI Week"], [/amart/i, "Amart, antiquariato"], [/best wine/i, "Best Wine Stars"]];
const bello = (s: string) => { const n = pulisci(s); return NOMI.find((x) => x[0].test(n))?.[1] || (n === n.toUpperCase() ? n.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu, (c) => c.toUpperCase()) : n).split(/ [-–_|] |:|\(/)[0].trim().slice(0, 60); };
type Fiera = { nome: string; luogo: string; dal: string; al: string };
function unisciFiere(righe: Record<string, string>[], oggi: string): Fiera[] {
  const uff: Fiera[] = [];
  for (const r of righe) {
    const dal = String(r.data_inizio || "").slice(0, 10), al = String(r.data_fine || "").slice(0, 10) || dal, dove = `${r.quartiere_fieristico || ""} ${r.localita || ""}`; if (!/^20\d\d-\d\d-\d\d$/.test(dal) || al < oggi || !r.manifestazione) continue;
    const nome = bello(r.manifestazione), luogo = /\brho\b/i.test(dove) ? "Fiera Rho" : /\bmico\b/i.test(dove) ? "Allianz MiCo" : /superstudio/i.test(dove) ? "Superstudio" : /^milano$/i.test((r.localita || "").trim()) ? "Milano" : /segrate|novegro/i.test(dove) ? "Parco Esposizioni Novegro, Segrate" : ""; if (!luogo) continue;
    const g = uff.find((x) => x.nome === nome && x.luogo === luogo && x.dal <= al && dal <= x.al); if (g) { if (dal < g.dal) g.dal = dal; if (al > g.al) g.al = al; } else uff.push({ nome, luogo, dal, al });
  }
  if (uff.length < 5) throw new Error("fiere: elenco della Regione vuoto o cambiato");
  const giorni = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;
  // la stessa fiera a meno di due mesi e mezzo è quella: vale la data ufficiale
  const tutte = [...uff, ...SEME.map(([nome, luogo, dal, al]) => ({ nome, luogo, dal, al })).filter((s) => s.al >= oggi && !uff.some((u) => u.nome === s.nome && giorni(u.dal, s.dal) < 75))].sort((a, b) => a.dal < b.dal ? -1 : a.dal > b.dal ? 1 : 0), out: Fiera[] = [], insieme = new Set<Fiera>();
  // a Rho quelle che cominciano lo stesso giorno stanno in una riga sola
  for (const f of tutte) { const g = f.luogo === "Fiera Rho" && out.find((x) => x.luogo === f.luogo && x.dal === f.dal && x.nome.length + f.nome.length < 74); if (g) { if (!insieme.has(g)) g.nome = g.nome.split(",")[0]; insieme.add(g); g.nome += ", " + f.nome.split(",")[0]; if (f.al > g.al) g.al = f.al; } else out.push({ ...f }); }
  return out;
}
async function fiere() {
  const oggi = giornoRoma(), u = "https://www.dati.lombardia.it/resource/evp6-cunn.json?$limit=2000&$order=data_inizio&$where=" + encodeURIComponent(`data_fine >= '${oggi}' AND provincia like 'MILANO%'`);
  return unisciFiere(await (await prendi(u)).json(), oggi);
}
// ---- secondo giro (?gruppo=eventi): teatri, palazzetti, congressi e concerti più piccoli; terzo giro (?gruppo=teatri): i calendari dei singoli teatri
const oraRoma = (d: Date) => d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });
type Ev = { dal: string; al?: string; ora?: string | null; fine?: string | null; nome: string; luogo: string; che?: string; u?: string; v?: string; via?: string; dura?: number; nei?: string[][]; set?: (string | 0)[]; x?: 1 };
const inOrdine = (l: Ev[]) => { const oggi = giornoRoma(), visti = new Set<string>(); return l.filter((e) => { const k = e.dal + (e.ora || "") + e.nome + e.luogo; if ((e.al || e.dal) < oggi || !e.nome || visti.has(k)) return false; visti.add(k); return true; }).sort((a, b) => (a.dal + (a.ora || "")) < (b.dal + (b.ora || "")) ? -1 : 1); };
async function scala() {
  const h = await (await prendi("https://www.teatroallascala.org/it/calendario-xs.html", 40000)).text(), out: Ev[] = [];
  for (const b of h.split('<article class="mcl-evt mcl-type-').slice(1)) {
    const tipo = b.slice(0, b.indexOf('"')), g = b.match(/datetime="(\d{4}-\d\d-\d\d)[^"]*">\s*(?:Ore\s*)?(\d{1,2}:\d\d)?/); if (!g || !/^(opera|balletto|concerti|grandi_)/.test(tipo)) continue;
    out.push({ dal: g[1], ora: g[2]?.padStart(5, "0") || null, nome: pulisci(b.match(/mcl-evt-title">([\s\S]*?)<\/h2>/)?.[1] || "").slice(0, 90), luogo: "Teatro alla Scala", che: tipo.startsWith("grandi_") ? "bambini" : tipo });
  }
  const l = inOrdine(out); if (l.length < 5) throw new Error("scala: pagina cambiata (" + l.length + ")"); return l;
}
async function arcimboldi() {
  const h = await (await prendi("https://www.teatroarcimboldi.it/all/", 40000)).text(), out: Ev[] = [];
  // le recite hanno «20:45 to 23:00 - 23 Dicembre 2026»; le righe col periodo intero si saltano
  for (const m of h.matchAll(/&quot;eventName&quot;:&quot;((?:(?!&quot;,&quot;)[\s\S]){1,200})&quot;,&quot;date&quot;:&quot;(\d{4}-\d\d-\d\d) (\d\d:\d\d)&quot;(?:(?!&quot;eventName)[\s\S]){0,900}?&quot;single_time&quot;:&quot;\d\d:\d\d to (\d\d:\d\d) - /g)) { const n = pulisci(m[1].replace(/&amp;/g, "&").replace(/\\u([0-9a-f]{4})/gi, (_, x) => String.fromCharCode(parseInt(x, 16))).replace(/\\/g, "")); out.push({ dal: m[2], ora: m[3], fine: m[4], nome: n === n.toUpperCase() ? n.toLowerCase().replace(/(^|[\s'’(-])(\S)/g, (_, a, b) => a + b.toUpperCase()) : n, luogo: "Teatro Arcimboldi" }); }
  const l = inOrdine(out); if (!l.length) throw new Error("arcimboldi: pagina cambiata"); return l;
}
const MESE = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
async function sport() {
  const out: Ev[] = [], errori: string[] = []; let olimpia = false;
  await Promise.all([
    (async () => { const h = await (await prendi("https://www.olimpiamilano.com/calendario/", 40000)).text();
      for (const m of h.matchAll(/"title":"((?:[^"\\]|\\.)*)","start":"(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)\d\dZ","end":"[^"]*","loc":"([^"]*)"/g)) { if (!/forum|allianz cloud/i.test(m[7])) continue; const d = new Date(`${m[2]}-${m[3]}-${m[4]}T${m[5]}:${m[6]}:00Z`), ora = oraRoma(d); olimpia = true; out.push({ dal: giornoRoma(d), ora: ora < "09:00" ? null : ora, nome: String(JSON.parse(`"${m[1]}"`)).replace(/Armani Olimpia/g, "Olimpia").replace(/ vs\.? /, " - "), luogo: /cloud/i.test(m[7]) ? "Allianz Cloud" : FORUM, che: "basket" }); }
      if (!olimpia) throw new Error("olimpia: pagina cambiata"); })().catch((e) => errori.push(String(e))),
    (async () => { const h = await (await prendi("https://www.powervolleymilano.it/stagione", 40000)).text(); let n = 0;
      for (const m of h.matchAll(/(\d{1,2}) ([A-Z][a-z]+) (\d{4}) - ore (\d\d:\d\d)\s*<div[^>]*>[\s\S]{0,200}?<\/div>\s*<div class="l1">([\s\S]*?)<\/div>/g)) { const i = MESE.indexOf(m[2].toLowerCase()), nome = pulisci(m[5]); if (i < 0) continue; n++; if (/^allianz milano/i.test(nome)) out.push({ dal: `${m[3]}-${String(i + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`, ora: m[4], nome, luogo: "Allianz Cloud", che: "volley" }); }
      if (!n) throw new Error("powervolley: pagina cambiata"); })().catch((e) => errori.push(String(e))),
  ]);
  // al Forum giocano anche altri: il suo calendario dà il giorno, non l'ora
  // deno-lint-ignore no-explicit-any
  try { const j: any = await (await prendi("https://www.unipolforum.it/__api/search/events?VenueIds=4490&IncludePostponed=true&IncludeCancelled=false&Url=%2Feventi&PageSize=200&Page=1&culture=it-IT")).json();
    for (const e of j.documents || []) { const s = (e.genres || []).some((g: any) => g.key === "sport") || / vs\.? /.test(e.name), dal = String(e.eventDate).slice(0, 10); if (e.isDeleted || !s || out.some((x) => x.dal === dal && x.luogo === FORUM)) continue; const nome = pulisci(e.name).replace(/Armani Olimpia/g, "Olimpia").replace(/ vs\.? /, " - "); out.push({ dal, ora: null, nome, luogo: FORUM, che: /volley/i.test(nome) ? "volley" : /olimpia/i.test(nome) ? "basket" : "sport" }); } } catch (e) { errori.push(String(e)); }
  if (errori.length) console.error("sport", errori.join(" | ")); const l = inOrdine(out); if (errori.length > 1 || !l.length) throw new Error(errori.join(" | ") || "sport: niente"); return l;
}
// ---- i giorni e gli orari scritti nella scheda di uno spettacolo: «da martedì a venerdì ore 19.30; sabato ore 20.30; domenica ore 16.30»
type Quando = { dal?: string; al?: string; ora?: string; nei?: (string | undefined)[][]; set?: (string | 0)[]; sparse?: boolean };
const MM = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"], M = `(?:${MM.join("|")})`;
const SG = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"], G = "(?:luned[iì]|marted[iì]|mercoled[iì]|gioved[iì]|venerd[iì]|sabato|domenica)", ORA = "(?:alle|dalle|ore|h)\\.?\\s*(?:ore\\s*)?(\\d{1,2})[.:](\\d\\d)";
const sg = (s: string) => SG.indexOf(s.slice(0, 3).toLowerCase()), hm = (a: string, b: string) => a.padStart(2, "0") + ":" + b, data = (a: number, m: number, g: number) => `${a}-${String(m).padStart(2, "0")}-${String(g).padStart(2, "0")}`;
const sett = (d: string) => new Date(d + "T12:00:00Z").getUTCDay();
const mese = (s?: string) => s ? MM.indexOf(s.toLowerCase()) + 1 : 0;
// orari per giorno della settimana; un'ora senza giorno vale per tutti gli altri
function perSettimana(t: string, uno = false): { set: (string | 0)[] | null; ora?: string } {
  const set: (string | 0)[] = [0, 0, 0, 0, 0, 0, 0]; let n = 0, resto = t;
  for (const m of t.matchAll(new RegExp(`((?:${G}(?:\\s*,\\s*(?:e\\s+)?|\\s+e\\s+|\\s+ed\\s+|\\s+al?\\s+|\\s+))+)${ORA}`, "gi"))) {
    const gg = [...m[1].matchAll(new RegExp(G, "gi"))].map((x) => sg(x[0])), ora = hm(m[2], m[3]); resto = resto.replace(m[0], " ");
    if (gg.length === 2 && /\sal?\s/i.test(m[1])) for (let k = gg[0], i = 0; i < 7; k = (k + 1) % 7, i++) { set[k] = ora; n++; if (k === gg[1]) break; } else for (const k of gg) { set[k] = ora; n++; }
  }
  const altre = [...resto.matchAll(new RegExp(ORA, "gi"))].map((m) => hm(m[1], m[2])), ora = altre[0];
  if (!n) return { set: null, ora: uno ? altre.pop() : altre.every((x) => x === ora) ? ora : undefined };
  return { set: ora ? set.map((x) => x || ora) : set, ora };
}
// senza una data chiara vale solo l'ora, se ce n'è una sola
const solaOra = (t: string): Quando | null => { const o = [...new Set([...t.matchAll(new RegExp(ORA, "gi"))].map((m) => hm(m[1], m[2])))]; return o.length === 1 ? { ora: o[0] } : null; };
function quandoDice(testo: string): Quando | null {
  const t = testo.replace(/\s+/g, " ").trim();
  // un periodo, o due di fila: «Dal 4 al 7 febbraio e dal 10 al 13 febbraio 2027»
  const P = `da(?:l(?:l['’])?)?\\s*(?:${G}\\s+)?(\\d{1,2})°?(?:\\s+(${M}))?(?:\\s+(\\d{4}))?\\s+al?(?:l['’])?\\s*(?:${G}\\s+)?(\\d{1,2})°?(?:\\s+(${M}))?(?:\\s+(\\d{4}))?`;
  const periodi: RegExpMatchArray[] = []; let i = 0;
  for (;;) { const m = t.slice(i).match(new RegExp(`^${i ? "(?:\\s*,)?\\s*(?:e\\s+)?" : ""}${P}`, "i")); if (!m) break; periodi.push(m); i += m[0].length; if (periodi.length > 5) break; }
  if (periodi.length) {
    let me = 0, an = 0; const out: string[][] = [];
    for (const m of periodi.reverse()) { const m2 = mese(m[5]) || me, a2 = +(m[6] || 0) || an, m1 = mese(m[2]) || m2; if (!m2 || !a2) return null; let a1 = +(m[3] || 0) || a2; const al = data(a2, m2, +m[4]); let dal = data(a1, m1, +m[1]); if (dal > al && !m[3]) dal = data(--a1, m1, +m[1]); if (dal > al) return null; out.unshift([dal, al]); me = m1; an = a1; }
    const dopo = t.slice(i, i + 200), w = perSettimana(dopo), dal = out[0][0], al = out[out.length - 1][1], lunghi = (Date.parse(al) - Date.parse(dal)) / 864e5 > 24;
    if (!w.set && (lunghi || /\brepliche\b|\bdate\b|appuntament|\bogni\b/i.test(dopo))) return { sparse: true, ...(w.ora ? { ora: w.ora } : {}) };
    return { dal, al, ...(out.length > 1 ? { nei: out } : {}), ...(w.set ? { set: w.set } : w.ora ? { ora: w.ora } : {}) };
  }
  // giorni uno per uno: «Venerdì 29 e domenica 31 gennaio 2027, rispettivamente alle ore 20.00 e alle ore 16.00»
  const D = [...t.matchAll(new RegExp(`(${G})\\s+(\\d{1,2}|primo)°?(?:\\s+(${M}))?(?:\\s+(\\d{4}))?`, "gi"))]; if (!D.length || D[0].index! > 60) return solaOra(t);
  const buone = [D[0]]; for (const m of D.slice(1)) { const p = buone[buone.length - 1], buco = t.slice(p.index! + p[0].length, m.index!); if (buco.length > 60 || /[a-zà-ù]{9,}/i.test(buco.replace(/rispettivamente/i, ""))) break; buone.push(m); }
  let me = 0, an = 0; const g: { d: string; dopo: string }[] = [];
  for (let k = buone.length - 1; k >= 0; k--) { const m = buone[k]; me = mese(m[3]) || me; an = +(m[4] || 0) || an; if (!me || !an) { buone.splice(k, 1); continue; } const d = data(an, me, +m[2] || 1); if (sett(d) !== sg(m[1])) return solaOra(t); g.unshift({ d, dopo: t.slice(m.index! + m[0].length, k + 1 < buone.length ? buone[k + 1].index! : m.index! + m[0].length + 170) }); }
  if (!g.length) return solaOra(t);
  const ore = (s: string) => [...s.matchAll(new RegExp(ORA, "gi"))].map((m) => hm(m[1], m[2])), fine = g[g.length - 1].dopo, ult = ore(fine);
  let per: (string | undefined)[];
  if (g.length > 1 && g.slice(0, -1).some((x) => ore(x.dopo).length)) per = g.map((x) => ore(x.dopo).pop());
  else { const w = perSettimana(fine, g.length === 1); per = g.length > 1 && /rispettivamente/i.test(fine) && ult.length >= g.length ? ult.slice(0, g.length) : w.set ? g.map((x) => (w.set![sett(x.d)] || undefined) as string | undefined) : g.map(() => w.ora); }
  if (g.length === 1) return { dal: g[0].d, al: g[0].d, ...(per[0] ? { ora: per[0] } : {}) };
  return { dal: g[0].d, al: g[g.length - 1].d, nei: g.map((x, k) => per[k] ? [x.d, x.d, per[k]] : [x.d, x.d]) };
}
// concerti e teatri di tutta Milano da mentelocale.it: una pagina per i concerti e una per i teatri; la scheda, che dà giorni e orari, si legge una volta sola (e di nuovo se cambia la data)
async function altri(prima: Ev[]) {
  const oggi = giornoRoma(), anno = +oggi.slice(0, 4), noti = new Map((prima || []).filter((e) => e.v).map((e) => [e.u, e])), out = new Map<string, Ev & { via: string; b: string }>();
  for (const [pagina, che] of [["musica", "concerto"], ["teatro", "teatro"]]) {
    const h = await (await prendi(`https://www.mentelocale.it/milano/${pagina}/`, 40000)).text(); let n = 0;
    for (const c of h.split('<a class="evc').slice(1)) {
      const b = c.slice(0, 6000), via = b.match(/href="([^"]+)"/)?.[1] || "", u = via.match(/\/(\d{4,})-/)?.[1], g = b.match(/class="badge">([\s\S]*?)<b>(\d{1,2})<\/b>\s*<span>([A-Z]{3})/), nome = pulisci(b.match(/<h4>([\s\S]*?)<\/h4>/)?.[1] || ""), luogo = pulisci(b.match(/class="eplace">([\s\S]*?)<\/div>/)?.[1] || "").replace(/, Milano$/, ""); if (!u || !g || !nome || !luogo) continue; n++;
      const mm = MESI.indexOf(g[3].toLowerCase()) + 1; if (!mm) continue; let d = `${anno}-${String(mm).padStart(2, "0")}-${g[2].padStart(2, "0")}`; if (d < oggi) d = (anno + 1) + d.slice(4);
      const fino = /fino/i.test(g[1]); if (fino && Date.parse(d) - Date.parse(oggi) > 60 * 864e5 || /\bmostra\b|mercatin|\bvisita\b|calendario di iniziative|appuntamenti/i.test(nome) || out.has(u)) continue;
      out.set(u, { dal: fino ? oggi : d, ...(fino ? { al: d } : {}), nome: nome.slice(0, 150), luogo: luogo.slice(0, 80), che, u, via, b: (fino ? "fino " : "") + d });
    }
    if (n < 20) throw new Error(`mentelocale ${pagina}: pagina cambiata (${n})`);
  }
  const l = [...out.values()];
  for (const e of l) { const p = noti.get(e.u!); if (p && p.v === e.b) for (const k of ["dal", "al", "ora", "nei", "set", "v", "x"] as const) if (p[k] !== undefined) (e as Record<string, unknown>)[k] = p[k]; }
  const leggo = l.filter((e) => !e.v).sort((a, b) => a.dal < b.dal ? -1 : 1).slice(0, 120);
  for (let i = 0; i < leggo.length; i += 6) await Promise.all(leggo.slice(i, i + 6).map(async (e) => { try {
    const h = await (await prendi(new URL(e.via, "https://www.mentelocale.it").href, 15000)).text(), s = h.match(/<script type="application\/ld\+json"[^>]*>(\{[^<]*"@type":"Event"[^<]*)<\/script>/)?.[1]; e.v = e.b; if (!s) return;
    const j = JSON.parse(s), t = pulisci(String(j.description || "")), fino = e.b.startsWith("fino"), q = quandoDice(t), f = String(j.endDate || "").slice(0, 10), oi = String(j.startDate || "").match(/T(\d\d:\d\d)/)?.[1]; if (/\bmostra\b/i.test(t) && !/concert|spettacol|musical/i.test(t)) { e.x = 1; return; }
    if (q?.dal && (q.dal !== q.al || q.dal === e.dal)) { e.dal = q.dal; if (q.al! > q.dal) e.al = q.al; else delete e.al; if (q.nei) e.nei = q.nei as string[][]; if (q.set) e.set = q.set; }
    else if (!q?.sparse && !fino && f > e.dal && Date.parse(f) - Date.parse(e.dal) < 24 * 864e5) e.al = f;
    const ora = q?.ora || (!q || !q.dal && !q.sparse ? oi : undefined); if (ora && ora > "06:00") e.ora = ora; } catch (x) { console.error("mentelocale", e.u, String(x)); } }));
  return inOrdine(l.map(({ via: _, b: __, ...e }) => e));
}
// congressi all'Allianz MiCo, dal calendario ufficiale: «18-20 feb 2027», «30 set-2 ott 2027»
async function mico() {
  const h = await (await prendi("https://www.micomilano.it/it/eventi")).text(), out: Ev[] = []; let n = 0;
  for (const m of h.matchAll(/class="stl-event-dates[^>]*>(?:\s*<img[^>]*>)?([^<]+)<\/div>\s*<div class="stl-event-title">([\s\S]*?)<\/div>/g)) {
    n++; const q = pulisci(m[1]).toLowerCase().match(/^(\d{1,2})(?:\s*([a-z]{3}))?(?:\s*[-–]\s*(\d{1,2}))?\s+([a-z]{3})[a-z]*\s+(\d{4})$/), m2 = q ? MESI.indexOf(q[4]) + 1 : 0, m1 = q?.[2] ? MESI.indexOf(q[2]) + 1 : m2; if (!q || !m1 || !m2) continue;
    const al = data(+q[5], m2, +(q[3] || q[1])), dal = data(+q[5] - (m1 > m2 ? 1 : 0), m1, +q[1]); out.push({ dal, ...(al > dal ? { al } : {}), nome: pulisci(m[2]).slice(0, 90), luogo: "Allianz MiCo", che: "fiera" }); }
  if (n && !out.length || !n && !/stl-events/.test(h)) throw new Error("mico: pagina cambiata"); return inOrdine(out);
}
// ---- terzo giro (?gruppo=teatri): i calendari ufficiali dei teatri, uno per uno. Le recite diventano una riga per spettacolo, con dentro giorni e ore: {nome, luogo, nei: [[giorno, giorno, ora], …]}
type Recita = { g: string; ora?: string | null; nome: string; luogo: string; che?: string; via?: string; dura?: number; u?: string; v?: string };
const MAIU = (n: string) => n.split(/(\s[-–|]\s|[.:!?]\s)/).map((p) => p.length > 5 && /[A-ZÀ-Ù]{3}/.test(p) && !/\d/.test(p) && p === p.toUpperCase() ? p.toLowerCase().replace(/(^|[\s'’(«"-])([a-zà-ù])/g, (_, a, b) => a + b.toUpperCase()).replace(/(\S\s)(Di|Del|Della|Dei|Delle|Il|La|Lo|Le|Gli|I|E|Ed|A|Al|Alla|In|Con|Per|Da|Un|Una|The|Of|And|Che|Non|Si|O|Su|Sul|Sulla)(?=\s)/g, (_, a, b) => a + b.toLowerCase()) : p).join("");
const riunisci = (l: Recita[]) => {
  const oggi = giornoRoma(), m = new Map<string, Ev>();
  for (const { g, ora, nome: n, luogo, che = "teatro", via, dura, u, v } of l) {
    const nome = MAIU(pulisci(n)).slice(0, 120); if (g < oggi || !nome || /evento privato|abbonamento|gift card/i.test(nome)) continue;
    const k = nome.toLowerCase() + luogo, e = m.get(k) || { dal: g, al: g, nome, luogo, che, nei: [], ...(via ? { via } : {}), ...(dura ? { dura } : {}), ...(u ? { u, v } : {}) }; m.set(k, e);
    if (!e.nei!.some((x) => x[0] === g && (x[2] || "") === (ora || ""))) e.nei!.push(ora ? [g, g, ora] : [g, g]); if (g < e.dal) e.dal = g; if (g > e.al!) e.al = g;
  }
  return inOrdine([...m.values()].map((e) => ({ ...e, nei: e.nei!.sort((a, b) => a[0] + (a[2] || "") < b[0] + (b[2] || "") ? -1 : 1) })));
};
const mesiAvanti = (n: number) => { const [a, m] = giornoRoma().split("-").map(Number); return Array.from({ length: n }, (_, i) => ({ a: a + Math.floor((m - 1 + i) / 12), m: (m - 1 + i) % 12 + 1 })); };
const stagione = () => { const [a, m] = giornoRoma().split("-").map(Number), p = m >= 8 ? a : a - 1; return [p, p + 1]; };
// un giorno senza l'anno: quello buono è il primo da un mese fa in avanti
const conAnno = (m: number, g: number) => { const oggi = giornoRoma(), a = +oggi.slice(0, 4), d = data(a, m, g); return Date.parse(d) < Date.parse(oggi) - 40 * 864e5 ? data(a + 1, m, g) : d; };
const serve = <T extends unknown[]>(l: T, n: number, chi: string) => { if (l.length < n) throw new Error(`${chi}: pagina cambiata (${l.length})`); return l; };
async function piccolo() {
  const out: Recita[] = [];
  for (const { a, m } of mesiAvanti(7)) { const h = await (await prendi(`https://www.piccoloteatro.org/it/calendar?calendar_timestamp=${Date.UTC(a, m - 1, 2, 12) / 1000}`, 40000)).text();
    for (const b of h.split('<td data-calendar-view-day="').slice(1)) { const g = b.match(/^(\d\d)" data-calendar-view-month="(\d\d)" data-calendar-view-year="(\d\d)"/); if (g) for (const r of b.split("calendar-view-day__row").slice(1)) {
      const q = (k: string) => pulisci(r.match(new RegExp(`class="${k}-item">([\\s\\S]*?)</span>`))?.[1] || ""), sala = q("theatre"), ora = q("time").match(/\d\d:\d\d/)?.[0], via = r.match(/href="(\/it\/[^"]+)"/)?.[1]; if (/Strehler|Grassi|Studio/.test(sala)) out.push({ g: `20${g[3]}-${g[2]}-${g[1]}`, ora, nome: q("title"), luogo: "Piccolo " + sala, via: via && "https://www.piccoloteatro.org" + via }); } } }
  return riunisci(serve(out, 5, "piccolo"));
}
async function parenti() {
  const da = giornoRoma().replace(/-/g, ""), fine = giornoRoma(new Date(Date.now() + 200 * 864e5)).replace(/-/g, ""), out: Recita[] = [];
  const h = await (await prendi(`https://teatrofrancoparenti.it/app/wp-admin/admin-ajax.php?action=api&v=snippet&api=calendario&from=${da}&to=${fine}&time=00:00:01&time_interval=from&taxonomies=&date_not_defined=true&source=calendar&hourToUrl=ii`, 60000)).text();
  for (const b of h.split(/class="calendar-block[ "]/).slice(1)) { const g = b.match(new RegExp(`${G}\\s+(\\d{1,2})\\s+(${M})`, "i")); if (g) for (const r of b.split('class="calendar-grid-module"').slice(1)) {
    const tipo = r.match(/Visita archivio per: ([^"]+)"/)?.[1] || "", nome = pulisci((r.match(/class="as-h5">\s*<a[^>]*>([\s\S]*?)<\/a>/)?.[1] || "").split(/<br\s*\/?>/)[0]); if (!/bagni|corsi|laborator|mostr/i.test(tipo)) out.push({ g: conAnno(mese(g[2]), +g[1]), ora: r.match(/\bh\s+(\d\d:\d\d)/)?.[1], nome, luogo: "Teatro Franco Parenti", che: /musica/i.test(tipo) ? "concerto" : "teatro" }); } }
  return riunisci(serve(out, 5, "parenti"));
}
// Lirico e Nazionale hanno lo stesso calendario, scritto dentro la pagina principale
const stage = (sito: string, luogo: string) => async () => {
  const h = await (await prendi(sito, 40000)).text(), out: Recita[] = [];
  for (const m of h.matchAll(/"title":"((?:[^"\\]|\\.)*)","start":"(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/g)) out.push({ g: m[2], ora: m[3] < "09:00" ? null : m[3], nome: JSON.parse(`"${m[1]}"`), luogo });
  return riunisci(serve(out, 5, luogo));
};
// Manzoni: il calendario dà i giorni, la scheda gli orari («Martedì – sabato: 20:45 Domenica: 15:30 Sabato 16 e 30 gennaio: 15:30 e 20:45»)
async function manzoni(prima: Ev[]) {
  const casa = "https://www.teatromanzoni.it/", per = new Map<string, { nome: string; giorni: Set<string> }>(), vecchi = new Map((prima || []).map((e) => [e.u, e])), out: Recita[] = []; let letti = 0;
  for (const { a, m } of mesiAvanti(6)) { const h = await (await prendi(casa + "amministrazione/admin-ajax.php", 30000, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: `action=ajax_request&m=${String(m).padStart(2, "0")}&y=${a}` })).text();
    for (const b of h.split('class="date-event"').slice(1)) { const g = b.match(/class="day">\s*(\d{1,2})/), t = b.match(/<h3 class="title"><a href="[^"]*[?&]p=(\d+)[^"]*">([^<]*)/); if (!g || !t) continue; const x = per.get(t[1]) || { nome: t[2], giorni: new Set<string>() }; x.giorni.add(data(a, m, +g[1])); per.set(t[1], x); } }
  serve([...per], 2, "manzoni"); const oggi = giornoRoma(), fresco = giornoRoma(new Date(Date.now() - 10 * 864e5)), T = "(?:ore\\s*)?(\\d{1,2})[.:](\\d\\d)(?:\\s+e\\s+(?:ore\\s*)?(\\d{1,2})[.:](\\d\\d))?";
  for (const [u, { nome, giorni }] of [...per].sort((a, b) => [...a[1].giorni][0] < [...b[1].giorni][0] ? -1 : 1)) {
    const base = { nome, luogo: "Teatro Manzoni", via: casa + "?p=" + u, u }, p = vecchi.get(u);
    if (p?.v && p.v >= fresco && [...giorni].every((g) => g < oggi || p.nei?.some((x) => x[0] === g))) { for (const x of p.nei!) out.push({ ...base, v: p.v, g: x[0], ora: x[2] }); continue; }
    const sett_: string[][] = [[], [], [], [], [], [], []], quel: Record<string, string[]> = {}; let v = "";
    if (letti++ < 14) try { const t = pulisci((await (await prendi(base.via, 20000)).text()).replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")), x = t.slice(0, Math.max(0, t.search(/\d,\d\d\s*\+/))); v = oggi;
      for (const m of x.matchAll(new RegExp(`(${G}(?:\\s*(?:,|\\be\\b|–|-|\\ba\\b)\\s*${G})*)\\s*:\\s*${T}`, "gi"))) { const gg = [...m[1].matchAll(new RegExp(G, "gi"))].map((q) => sg(q[0])), ore = [hm(m[2], m[3]), ...(m[4] ? [hm(m[4], m[5])] : [])]; if (gg.length === 2 && /–|-|\ba\b/.test(m[1])) for (let k = gg[0];; k = (k + 1) % 7) { sett_[k] = ore; if (k === gg[1]) break; } else for (const k of gg) sett_[k] = ore; }
      for (const m of x.matchAll(new RegExp(`((?:(?:${G}\\s+)?\\d{1,2}(?:\\s*(?:,|e)\\s*\\d{1,2})*\\s+${M}(?:\\s*,\\s*)?)+)\\s*:\\s*${T}`, "gi"))) for (const q of m[1].matchAll(new RegExp(`((?:\\d{1,2}(?:\\s*(?:,|e)\\s*)?)+)\\s+(${M})`, "gi"))) for (const g of q[1].match(/\d{1,2}/g)!) quel[conAnno(mese(q[2]), +g)] = [hm(m[2], m[3]), ...(m[4] ? [hm(m[4], m[5])] : [])];
    } catch (e) { console.error("manzoni", u, String(e)); }
    for (const g of giorni) { const ore = quel[g] || sett_[sett(g)]; if (ore.length) for (const ora of ore) out.push({ ...base, v, g, ora }); else out.push({ ...base, v, g }); }
  }
  return riunisci(out);
}
// Elfo Puccini: la scheda di ogni spettacolo ha le recite e anche quanto dura
async function elfo(prima: Ev[]) {
  const [a, b] = stagione(), casa = "https://www.elfo.org", fresco = giornoRoma(new Date(Date.now() - 7 * 864e5)), oggi = giornoRoma(), h = await (await prendi(`${casa}/rassegne/stagione-teatrale-${a}-${b}.htm`, 30000)).text(), vecchi = new Map((prima || []).map((e) => [e.u, e]));
  const via = serve([...new Set([...h.matchAll(/href="[^"]*?(\/spettacoli\/\d{4}-\d{4}\/[^"]+\.htm)"/g)].map((m) => m[1]))], 5, "elfo"), out: Ev[] = [], leggo: string[] = [];
  for (const u of via) { const p = vecchi.get(u); if (p?.v && p.v >= fresco) out.push(p); else leggo.push(u); }
  for (let i = 0; i < Math.min(leggo.length, 30); i += 5) await Promise.all(leggo.slice(i, i + 5).map(async (u) => { try {
    const t = await (await prendi(casa + u, 20000)).text(), nome = pulisci(t.match(/<h1 class="Titolo">([\s\S]*?)<\/h1>/)?.[1] || ""), d = pulisci(t.match(/durata:?([^<]{3,60})/i)?.[1] || ""), dura = (+(d.match(/(\d)\s*(?:or[ae]|h)/i)?.[1] || 0) * 60 + +(d.match(/(\d{1,3})\s*(?:min|['’′])/i)?.[1] || 0)) + (/(più|\+|e)\s+(?:un\s+)?intervallo/i.test(d) ? 15 : 0), l: Recita[] = [];
    for (const m of t.matchAll(new RegExp(`class="Giorno">\\s*${G}\\s+(\\d{1,2})\\s+(${M})\\s*</span>\\s*<span class="Orario">\\s*(?:Ore\\s*)?(\\d{1,2}):(\\d\\d)?`, "gi"))) l.push({ g: data(mese(m[2]) >= 8 ? a : b, mese(m[2]), +m[1]), ora: m[4] ? hm(m[3], m[4]) : null, nome, luogo: "Teatro Elfo Puccini", via: casa + u, dura: dura >= 40 && dura <= 330 ? dura : undefined, u, v: oggi });
    const e = riunisci(l)[0]; out.push(e || { u, v: oggi, x: 1, dal: "", nome: "", luogo: "" }); } catch (x) { console.error("elfo", u, String(x)); } }));
  serve(out, 1, "elfo"); return [...inOrdine(out.filter((e) => !e.x)), ...out.filter((e) => e.x)];
}
async function dalverme() {
  const out: Recita[] = [];
  for (let p = 1; p <= 8; p++) { const h = await (await prendi(`https://www.ipomeriggi.it/cartellone/?date-range=0&primary=1&secondary=1&genere=0&event-page=${p}`, 40000)).text(), l = h.split('class="events-day"').slice(1); if (!l.length) break;
    for (const b of l) { const g = pulisci(b.slice(b.indexOf(">") + 1, b.indexOf("events-in-a-day-list"))).match(/(\d{1,2}) \S+ ([a-z]{3}) (\d{4})/); if (g) for (const r of b.split('class="event-in-day-item"').slice(1)) { const t = pulisci(r.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] || ""); if (!/scuole|anteprima/i.test(r.slice(0, r.lastIndexOf("</h5>")))) out.push({ g: data(+g[3], MESI.indexOf(g[2]) + 1, +g[1]), ora: r.match(/Ore (\d\d:\d\d)/)?.[1], nome: t.replace(/([a-zà-ù])(Orchestra)/, "$1, $2"), luogo: "Teatro Dal Verme", che: "concerto" }); } } }
  return riunisci(serve(out, 3, "dal verme"));
}
async function repower() {
  const [a, b] = stagione(), h = await (await prendi(`https://www.teatrorepower.com/stagione${a}${b}`, 40000)).text(), out: Ev[] = [];
  for (const m of h.matchAll(/data-component="ContentRichTextModule"[^>]*>([\s\S]{0,900}?)<\/p>/g)) { const t = pulisci(m[1]), d = t.match(new RegExp(`^(\\d{1,2})(?:\\s*[-–e]\\s*(\\d{1,2}))?(?:\\s+(${M}))(?:\\s*[-–]\\s*(\\d{1,2})\\s+(${M}))?\\s+(\\d{4})`, "i")); if (!d) continue;
    const s = [...m[1].matchAll(/<strong[^>]*>([\s\S]*?)<\/strong>/g)].map((x) => pulisci(x[1]).replace(/\s*\*$/, "")).filter((x) => x && !/^\d/.test(x)), al = data(+d[6], mese(d[5] || d[3]), +(d[4] || d[2] || d[1])), dal = data(+d[6] - (d[5] && mese(d[3]) > mese(d[5]) ? 1 : 0), mese(d[3]), +d[1]), nome = MAIU(s.find((x) => /[A-Z]{4}/.test(x)) || s[0] || "").slice(0, 120); if (nome && Date.parse(al) - Date.parse(dal) < 15 * 864e5) out.push({ dal, ...(al > dal ? { al } : {}), nome, luogo: "Teatro Repower", che: "teatro" }); }
  return inOrdine(serve(out, 3, "repower"));
}
async function bluenote() {
  const out: Recita[] = [];
  for (const { a, m } of mesiAvanti(6)) { const h = await (await prendi(`https://bluenotemilano.com/category/show/?anno=${a}&mese=${String(m).padStart(2, "0")}`, 30000)).text(); for (const b of h.split("<article").slice(1)) for (const d of b.matchAll(/>\s*(?:lun|mar|mer|gio|ven|sab|dom)[a-z]*\s+(\d{1,2})\s+([a-z]{3})[a-z]*\s*</gi)) if (MESI.includes(d[2].toLowerCase())) out.push({ g: conAnno(MESI.indexOf(d[2].toLowerCase()) + 1, +d[1]), nome: pulisci(b.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] || ""), luogo: "Blue Note", che: "concerto", via: b.match(/https:\/\/bluenotemilano\.com\/show\/[^"]+/)?.[0] }); }
  return riunisci(serve(out, 3, "blue note"));
}
async function menotti() {
  const h = await (await prendi("https://www.teatromenotti.org/in-scena/tutti-gli-spettacoli.aspx", 30000)).text(), out: Ev[] = [];
  for (const b of h.split('class="single-event"').slice(1)) { const t = pulisci(b), d = t.match(/(\d\d)\.(\d\d)\.(\d{4})(?:\s*al\s*(\d\d)\.(\d\d)\.(\d{4}))?/), nome = pulisci(b.match(/class="subtitle">\s*<a[^>]*>([\s\S]*?)<\/a>/)?.[1] || b.match(/class="title">\s*<a[^>]*>([\s\S]*?)<\/a>/)?.[1] || ""), via = b.match(/href="(\/evento\/[^"]+)"/)?.[1], ora = nome.match(/\bore (\d{1,2})[.:](\d\d)/); if (!d || !nome) continue;
    const dal = `${d[3]}-${d[2]}-${d[1]}`, al = d[4] ? `${d[6]}-${d[5]}-${d[4]}` : dal; out.push({ dal, ...(al > dal ? { al } : {}), ...(ora ? { ora: hm(ora[1], ora[2]) } : {}), nome: MAIU(nome.replace(/\s*-?\s*ore \d.*$/, "")).slice(0, 120), luogo: "Teatro Menotti", che: "teatro", ...(via ? { via: "https://www.teatromenotti.org" + via } : {}) }); }
  return inOrdine(serve(out, 3, "menotti"));
}
// benzina self nell'area di Milano (Ministero delle Imprese, prezzi comunicati dai gestori)
async function benzina() {
  const base = "https://www.mimit.gov.it/images/exportCSV/", [a, p] = await Promise.all(["anagrafica_impianti_attivi.csv", "prezzo_alle_8.csv"].map(async (f) => (await prendi(base + f, 60000)).text()));
  const prezzi = new Map<string, [number, string]>(), limite = Date.now() - 8 * 864e5;
  for (const m of p.matchAll(/^(\d+)\|Benzina\|([\d.]+)\|1\|(\d\d)\/(\d\d)\/(\d{4}) (\d\d:\d\d)/gm)) if (Date.parse(`${m[5]}-${m[4]}-${m[3]}T${m[6]}Z`) > limite && +m[2] > 1 && +m[2] < 3) prezzi.set(m[1], [+m[2], `${m[5]}-${m[4]}-${m[3]}`]);
  const out: unknown[] = [];
  for (const m of a.matchAll(/^(\d+)\|.*\|(MI|MB|VA|BG)\|[\d.]*\|[\d.]*\s*$/gm)) { const q = prezzi.get(m[1]); if (!q) continue; const c = m[0].split("|"), lng = +c.pop()!, lat = +c.pop()!; c.pop(); const comune = c.pop()!, via = c.pop()!;
    if (!(lat > 45.36 && lat < 45.68 && lng > 8.68 && lng < 9.72) || (lat > 45.58 || lng < 8.98 || lng > 9.35) && metri(lat, lng, 45.63, 8.72) > 9000 && metri(lat, lng, 45.668, 9.699) > 6000) continue;
    const bello = (s: string) => pulisci(s).toLowerCase().replace(/(^|[\s.'’(-])([a-zà-ù])/g, (_, x, y) => x + y.toUpperCase()); out.push([+lat.toFixed(5), +lng.toFixed(5), q[0], bello(c[2] === "Pompe Bianche" ? "Pompa bianca" : c[2]), bello(via.replace(/\s\d{5}\s*$/, "").replace(/\bS\.?N\.?C?\.?\s*$/i, "")) + (comune === "MILANO" ? "" : ", " + bello(comune)), q[1]]); }
  if (out.length < 50) throw new Error("benzina: pochi distributori (" + out.length + ")");
  return { prezzi: p.slice(0, 40).match(/\d{4}-\d\d-\d\d/)?.[0] || null, l: out };
}
// deno-lint-ignore no-explicit-any
async function mappaOsm(q: string): Promise<any[]> {
  let ultimo: unknown;
  for (const s of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) try { return (await (await prendi(s, 40000, { method: "POST", body: "data=" + encodeURIComponent(`[out:json][timeout:35];${q}out center tags;`), headers: { "content-type": "application/x-www-form-urlencoded" } })).json()).elements; } catch (e) { ultimo = e; }
  throw ultimo;
}
const punto = (e: any): [number, number] => [+(e.lat ?? e.center?.lat).toFixed(5), +(e.lon ?? e.center?.lon).toFixed(5)]; // deno-lint-ignore-line no-explicit-any
async function posteggi() {
  const out: [number, number, string, string][] = [];
  for (const e of await mappaOsm("nwr[amenity=taxi](45.36,8.66,45.70,9.75);")) { const [a, b] = punto(e); if (out.some((x) => metri(a, b, x[0], x[1]) < 40)) continue; out.push([a, b, e.tags.name || "", e.tags.phone || e.tags["contact:phone"] || ""]); }
  if (out.length < 30) throw new Error("posteggi: troppo pochi (" + out.length + ")"); return out;
}
// bagni: elenco del Comune (2019) più quelli segnati su OpenStreetMap
async function bagni() {
  const out: [number, number, string, string][] = [];
  const t = await (await prendi("https://dati.comune.milano.it/dataset/b36a93df-83fc-4966-babb-e415c47d3ac7/resource/4b79ccaf-0d1f-40cb-873c-279476c76c97/download/ds630_servizi_igienici_pubblici_final.csv")).text();
  for (const r of t.split(/\r?\n/).slice(1)) { const c = r.split(";"), a = +(+c[10]).toFixed(5), b = +(+c[9]).toFixed(5); if (!a || !b || out.some((x) => metri(a, b, x[0], x[1]) < 25)) continue; out.push([a, b, pulisci(`${c[1]} ${c[2]}`), c[4] === "marzo - ottobre" ? "da marzo a ottobre" : "tutto l’anno"]); }
  if (out.length < 50) throw new Error("bagni: elenco cambiato");
  try { for (const e of await mappaOsm("nwr[amenity=toilets][access!~\"^(private|no|customers)$\"](45.38,9.04,45.54,9.30);")) { const [a, b] = punto(e), g = e.tags; if (out.some((x) => metri(a, b, x[0], x[1]) < 60)) continue; out.push([a, b, g.name || g.operator || "", [g.fee === "yes" ? "a pagamento" : g.fee === "no" ? "gratuito" : "", g.opening_hours === "24/7" ? "sempre aperto" : ""].filter(Boolean).join(", ")]); } } catch (e) { console.error("bagni osm", String(e)); }
  return out;
}
// deno-lint-ignore no-explicit-any
async function segna(chiave: string, fai: () => Promise<any>, prima: any) {
  const ora = new Date().toISOString();
  try { const valore = await fai(); const { error } = await db.from("dati_pubblici").upsert({ chiave, valore, aggiornato: ora, controllato: ora, falliti: 0, errore: null }); if (error) throw error; return Array.isArray(valore) ? valore.length : valore?.l?.length ?? "ok"; }
  catch (e) { const m = String((e as Error)?.message || e).slice(0, 200); console.error(chiave, m); await db.from("dati_pubblici").upsert({ chiave, ...(prima ? {} : { valore: null }), controllato: ora, falliti: (prima?.falliti || 0) + 1, errore: m }); return "NO: " + m; }
}
Deno.serve(async (req) => {
  const gruppo = new URL(req.url).searchParams.get("gruppo") || "", eventi = gruppo === "eventi", guardia = eventi ? "giro-eventi" : gruppo === "teatri" ? "giro-teatri" : "giro";
  const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  const { data, error } = await db.from("dati_pubblici").select("chiave,aggiornato,controllato,falliti"); if (error) return J({ errore: error.message }, 500);
  const p = Object.fromEntries(data.map((r) => [r.chiave, r])), eta = (k: string, c: "aggiornato" | "controllato" = "aggiornato") => p[k]?.[c] ? (Date.now() - Date.parse(p[k][c])) / 36e5 : 1e9;
  // chiunque può bussare, ma il giro si fa al massimo una volta ogni mezz'ora
  if (eta(guardia, "controllato") < 0.5) return J({ fermo: true });
  await db.from("dati_pubblici").upsert({ chiave: guardia, controllato: new Date().toISOString(), aggiornato: new Date().toISOString(), falliti: 0 });
  const esiti: Record<string, unknown> = {}, fai = async (k: string, f: () => Promise<unknown>) => { esiti[k] = await segna(k, f, p[k]); };
  const letti = async (k: string) => (await db.from("dati_pubblici").select("valore").eq("chiave", k).maybeSingle()).data?.valore || [];
  if (gruppo === "teatri") {
    const [m, e] = await Promise.all([letti("manzoni"), letti("elfo")]);
    await Promise.all([fai("piccolo", piccolo), fai("parenti", parenti), fai("lirico", stage("https://teatroliricogiorgiogaber.it/", "Teatro Lirico Giorgio Gaber")), fai("nazionale", stage("https://teatronazionale.it/", "Teatro Nazionale")), fai("manzoni", () => manzoni(m)), fai("elfo", () => elfo(e)), fai("dalverme", dalverme), fai("repower", repower), fai("bluenote", bluenote), fai("menotti", menotti)]); return J(esiti);
  }
  if (eventi) {
    const v = await letti("altri"); await fai("scala", scala); await fai("arcimboldi", arcimboldi); await fai("sport", sport); await fai("mico", mico); await fai("altri", () => altri(v));
    return J(esiti);
  }
  await Promise.all([
    fai("scioperi", scioperi), fai("partite", partite), fai("concerti", concerti), fai("benzina", benzina), fai("fiere", fiere),
    (async () => { if (eta("posteggi") > 160) await fai("posteggi", posteggi); if (eta("bagni") > 160) await fai("bagni", bagni); })(),
    // gli arrivi si controllano di giorno, quando treni e aerei ci sono di sicuro
    (async () => { const h = +new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Europe/Rome" }); if (h < 7 || h > 21) return;
      // deno-lint-ignore no-explicit-any
      let j: any = null; try { j = await (await prendi(URL_ + "/functions/v1/arrivi", 40000)).json(); } catch (e) { console.error(String(e)); }
      const c = (k: string, ok: boolean, m: string) => fai(k, () => ok ? Promise.resolve({ ok: 1 }) : Promise.reject(new Error(m)));
      await c("treni", !!j?.stazioni?.some((s: any) => s.ok && s.treni.length), "nessun treno dal sito RFI"); // deno-lint-ignore-line no-explicit-any
      await c("orio", !!(j?.bergamo?.ok && j.bergamo.voli.length), "nessun volo dal sito di Orio"); await c("radar", !!j?.radar?.ok, "voli di Linate e Malpensa non disponibili"); })(),
  ]);
  return J(esiti);
});
