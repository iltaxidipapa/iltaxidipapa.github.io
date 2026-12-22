// Il taxi di Papà: ogni giorno raccoglie i dati pubblici e controlla che le fonti rispondano ancora (nessun dato personale)
import { createClient } from "npm:@supabase/supabase-js@2";
const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const UA = "IlTaxiDiPapa/3.0 (uso personale; https://iltaxidipapa.github.io)";
const prendi = async (u: string, ms = 25000, o: RequestInit = {}) => { const r = await fetch(u, { ...o, headers: { "User-Agent": UA, "Accept": "*/*", ...(o.headers || {}) }, signal: AbortSignal.timeout(ms) }); if (!r.ok) { await r.body?.cancel(); throw new Error(new URL(u).hostname + " " + r.status); } return r; };
const pulisci = (s: string) => s.replace(/<[^>]*>/g, " ").replace(/&#0?39;|&rsquo;|&apos;/g, "’").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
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
// concerti nei cinque posti grandi. Rockol ha una pagina per luogo; il sito dell'Unipol Dome completa le date che mancano
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function concerti() {
  const LUOGHI: [string, string, boolean][] = [["Unipol Dome, Santa Giulia", "concerti-unipol-dome-milano-v-mndx3lpkdpw", true], ["Unipol Forum, Assago", "concerti-unipol-forum-assago-milano-v-b9xr0lzrqy5", true], ["Stadio San Siro", "concerti-stadio-san-siro-milano-v-40pel0vexw3", false], ["Ippodromo Snai San Siro", "concerti-ippodromo-snai-san-siro-milano-v-79zdglp3r0b", false], ["Ippodromo La Maura", "concerti-mi-milano-ippodromo-snai-la-maura-via-lampugnano-95-v-lawgevnronm", false]];
  const giorni: Record<string, { dal: string; luogo: string; chi: string[] }> = {}, oggi = giornoRoma();
  for (const [luogo, pagina, sempre] of LUOGHI) {
    let trovati = 0;
    for (let n = 1; n <= 9; n++) {
      await pausa(5000); // Rockol chiede almeno 5 secondi fra una pagina e l'altra
      const r = await fetch(`https://www.rockol.it/${pagina}${n > 1 ? "?pag=" + n : ""}`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) });
      if (r.status === 404 && n === 1) { await r.body?.cancel(); break; } // nessun concerto in programma
      if (!r.ok) { await r.body?.cancel(); throw new Error("rockol " + r.status); }
      const h = await r.text(); let qui = 0;
      for (const m of h.matchAll(/title="Dettagli evento (\d{1,2}) ([a-z]+) (\d{4}) - '(.*?)' presso /g)) {
        const mese = MESI.indexOf(m[2].slice(0, 3)); if (mese < 0) continue; qui++; trovati++;
        const dal = `${m[3]}-${String(mese + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`, chi = pulisci(m[4]); if (dal < oggi) continue;
        const g = giorni[dal + luogo] ??= { dal, luogo, chi: [] }; if (!g.chi.includes(chi)) g.chi.push(chi);
      }
      if (!qui || !new RegExp(`[?&;]pag=${n + 1}\\b`).test(h)) break;
    }
    if (sempre && !trovati) throw new Error("rockol: pagina cambiata (" + luogo + ")");
  }
  try {
    const h = await (await prendi("https://unipoldome.it/events", 25000, { headers: { "Accept-Language": "it" } })).text(), luogo = LUOGHI[0][0], EN = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    for (const m of h.matchAll(/<p\b[^>]*>\s*(\d{1,2}[^<]{3,40}20\d\d)\s*<\/p>\s*<h4\b[^>]*>([\s\S]*?)<\/h4>/gi)) {
      const p = pulisci(m[1]).toLowerCase().split(/\s*[-–]\s*/), leggi = (s: string, d?: Date) => { const q = s.match(/(\d{1,2})(?:\s+([a-z]{3})[a-z]*)?(?:\s+(\d{4}))?/)!; const i = q[2] ? Math.max(MESI.indexOf(q[2]), EN.indexOf(q[2])) : d!.getUTCMonth(); return new Date(Date.UTC(q[3] ? +q[3] : d!.getUTCFullYear(), i, +q[1])); };
      const fine = leggi(p[p.length - 1]), inizio = p.length > 1 ? leggi(p[0], fine) : fine; if (isNaN(+fine) || +fine - +inizio > 4 * 864e5 || inizio > fine) continue; // i periodi lunghi non dicono quali sere
      for (let d = +inizio; d <= +fine; d += 864e5) { const dal = new Date(d).toISOString().slice(0, 10); if (dal >= oggi) giorni[dal + luogo] = { dal, luogo, chi: [pulisci(m[2])] }; }
    }
  } catch (e) { console.error("dome", String(e)); }
  return Object.values(giorni).map((g) => ({ dal: g.dal, luogo: g.luogo, nome: g.chi.length === 1 ? g.chi[0] : g.chi.length === 2 ? `${g.chi[0]} con ${g.chi[1]}` : `${g.chi[0]} e altri` })).sort((a, b) => a.dal < b.dal ? -1 : 1);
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
Deno.serve(async () => {
  const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  const { data, error } = await db.from("dati_pubblici").select("chiave,aggiornato,controllato,falliti"); if (error) return J({ errore: error.message }, 500);
  const p = Object.fromEntries(data.map((r) => [r.chiave, r])), eta = (k: string, c: "aggiornato" | "controllato" = "aggiornato") => p[k]?.[c] ? (Date.now() - Date.parse(p[k][c])) / 36e5 : 1e9;
  // chiunque può bussare, ma il giro si fa al massimo una volta ogni mezz'ora
  if (eta("giro", "controllato") < 0.5) return J({ fermo: true });
  await db.from("dati_pubblici").upsert({ chiave: "giro", controllato: new Date().toISOString(), aggiornato: new Date().toISOString(), falliti: 0 });
  // i concerti vanno letti con calma (un minuto abbondante): il giro finisce lo stesso e loro arrivano dopo
  // deno-lint-ignore no-explicit-any
  if (eta("concerti") > 12) (globalThis as any).EdgeRuntime.waitUntil(segna("concerti", concerti, p.concerti));
  const esiti: Record<string, unknown> = {}, fai = async (k: string, f: () => Promise<unknown>) => { esiti[k] = await segna(k, f, p[k]); };
  await Promise.all([
    fai("scioperi", scioperi), fai("partite", partite), fai("benzina", benzina),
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
