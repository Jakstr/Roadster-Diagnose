/* Roadster Diagnose – kjerne: lagring, hjelpefunksjoner, ikoner og beregninger (rangering og service). */

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
const words = q => String(q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
const hasWords = (text, ws) => ws.every(w => text.includes(w));

/* ---------- tall og datoer ---------- */
const digits = s => String(s ?? "").replace(/\D/g, "");
/* «1 500,50» og «1.500» skal begge bli hele kroner */
const kroner = s => { const n = parseFloat(String(s ?? "").replace(/\s/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".").replace(/[^\d.]/g, "")); return n ? String(Math.round(n)) : ""; };
const nf = n => Math.round(n).toLocaleString("nb-NO");
const pad = n => String(n).padStart(2, "0");
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDate(new Date());
const parseDate = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); if (!m) return null; const d = new Date(+m[1], m[2] - 1, +m[3]); return isoDate(d) === s ? d : null; };
const showDate = s => { const d = parseDate(s); return d ? d.toLocaleDateString("nb-NO", {day: "numeric", month: "short", year: "numeric"}) : ""; };
/* Hele kalenderdager fra i dag. UTC gjør at sommertid ikke flytter svaret. */
const dayNo = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5;
const daysUntil = d => dayNo(d) - dayNo(new Date());

/* «12,6» og «12.6» blir "12.6". Tall utenfor det som er mulig, gir "" */
const desimal = (s, min, maks) => { const n = parseFloat(String(s ?? "").replace(",", ".").replace(/[^\d.]/g, "")); return n >= min && n <= maks ? String(+n.toFixed(2)) : ""; };
const volt = s => desimal(s, 5, 16), bar = s => desimal(s, .4, 5);

/* ---------- oppslag i kunnskapsbasen ---------- */
const SYM = {};
SYMPTOM_GROUPS.forEach(g => g.items.forEach(s => { SYM[s.id] = Object.assign(s, {g, find: `${s.t} ${s.ord || ""}`.toLowerCase()}); }));
const CAUSE = Object.fromEntries(CAUSES.map(c => [c.id, c]));
const FUSE = Object.fromEntries(FUSES.map(([n, t, a]) => [n, {n, t, a, color: FUSE_COLOR[a]}]));
COMPONENTS.forEach(c => c.scene = "innsiden");
MCOMPONENTS.forEach(c => c.scene = "motorrom");
UCOMPONENTS.forEach(c => c.scene = "under");
const PARTS = Object.fromEntries([...COMPONENTS, ...MCOMPONENTS, ...UCOMPONENTS].map(c => [c.id, c]));
const SEVERITY = ["", "Kan vente", "Fiks snart", "Alvorlig"];
const urlId = id => id.replace(/_/g, "-"), fromUrl = h => h.replace(/-/g, "_");
const causeHref = id => "#arsak-" + urlId(id);
const isTest = step => step[2] !== "gjor";

/* ---------- lagring ---------- */
const KEY = "roadster-diagnose-v1";
const blank = () => ({
  profile: {model: "", power: "", year: "", km: "", notes: "", color: "", eu: "", nick: "", reg: ""},
  sym: [], lvl: {}, det: {}, no: {}, tests: {}, lists: {}, notes: {},
  log: [], fixes: [], shop: [], pics: {}, photo: "", lastBackup: "", jobs: {}, vinter: [],
});
const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
const text = v => typeof v === "string" ? v : typeof v === "number" ? String(v) : "";
const image = v => typeof v === "string" && /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : "";
const mapObj = (o, f) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).map(([k, v]) => [k, f(v, k)]).filter(([, v]) => v !== undefined));
const listOf = (a, f) => (Array.isArray(a) ? a : []).filter(isObj).map(f);
let uidN = 0;
const newId = () => Date.now().toString(36) + (uidN++).toString(36);

/* Alt som leses inn (lagret eller fra sikkerhetskopi) går gjennom her, så ukjente eller ødelagte felt aldri når siden. */
function clean(o) {
  if (!isObj(o) || !["profile", "sym", "log", "fixes", "tests"].some(k => k in o)) throw new Error("Ikke en sikkerhetskopi");
  const s = blank();
  for (const k in s.profile) s.profile[k] = text(isObj(o.profile) ? o.profile[k] : "");
  s.profile.km = digits(s.profile.km);
  s.sym = [...new Set(Array.isArray(o.sym) ? o.sym : [])].filter(id => SYM[id]);
  s.lvl = mapObj(o.lvl, (v, k) => SYM[k] && [1, 2, 3].includes(v) ? v : undefined);
  s.det = mapObj(o.det, (v, k) => SYM[k] && SYM[k].det && SYM[k].det[1][v] ? v : undefined);
  s.no = mapObj(o.no, (v, k) => SYM[k] && v ? 1 : undefined);
  s.tests = mapObj(o.tests, (t, id) => CAUSE[id] ? mapObj(t, (v, i) => CAUSE[id].steps[i] && ["ok", "fail"].includes(v) ? v : undefined) : undefined);
  s.lists = mapObj(o.lists, l => mapObj(l, v => v ? true : undefined));
  s.notes = mapObj(o.notes, (v, id) => CAUSE[id] ? text(v) || undefined : undefined);
  s.log = listOf(o.log, l => ({id: text(l.id) || newId(), date: text(l.date), km: digits(l.km), type: text(l.type), cost: digits(l.cost), note: text(l.note)}));
  s.fixes = listOf(o.fixes, f => ({id: text(f.id) || newId(), date: text(f.date), cause: CAUSE[f.cause] ? f.cause : "", title: text(f.title), fix: text(f.fix), cost: digits(f.cost), parts: text(f.parts), photos: (Array.isArray(f.photos) ? f.photos : []).map(image).filter(Boolean)}));
  s.shop = listOf(o.shop, x => ({t: text(x.t), from: text(x.from) || "Egne", done: !!x.done})).filter(x => x.t);
  s.pics = mapObj(o.pics, p => isObj(p) && image(p.img) ? {img: p.img, pins: mapObj(p.pins, (xy, id) => PARTS[id] && Array.isArray(xy) && xy.length === 2 && xy.every(Number.isFinite) ? xy : undefined)} : undefined);
  s.photo = image(o.photo);
  s.jobs = mapObj(o.jobs, (v, id) => JOBB[id] && isObj(v) ? {i: Math.min(JOBB[id].S.length - 1, Math.max(0, v.i | 0)), at: +v.at || 0, done: parseDate(v.done) ? v.done : "", logg: v.logg ? 1 : 0} : undefined);
  const maal = m => ({dato: m.dato, km: digits(m.km), volt: volt(m.volt), foran: bar(m.foran), bak: bar(m.bak), sted: text(m.sted).slice(0, 60)});
  s.vinter = (Array.isArray(o.vinter) ? o.vinter : []).filter(v => isObj(v) && isObj(v.inn) && parseDate(v.inn.dato)).map(v => ({id: text(v.id) || newId(), inn: maal(v.inn),
    sjekk: listOf(v.sjekk, x => ({dato: text(x.dato), volt: volt(x.volt)})).filter(x => parseDate(x.dato)), ut: isObj(v.ut) && parseDate(v.ut.dato) ? maal(v.ut) : null}));
  s.lastBackup = parseDate(o.lastBackup) ? o.lastBackup : "";
  return s;
}
const load = raw => clean(JSON.parse(raw));
let st = blank();
try { const raw = localStorage.getItem(KEY); if (raw) st = load(raw); } catch (e) { /* tom eller ødelagt lagring: start blankt */ }
const trySave = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); return true; } catch (e) { return false; } };
const usedMb = () => JSON.stringify(st).length * 2 / 1048576;

const curKm = () => Math.max(+st.profile.km || 0, ...st.log.map(l => +l.km || 0));
const spentTotal = () => sum(st.log, l => +l.cost || 0) + sum(st.fixes, f => +f.cost || 0);
const backupAge = () => { const d = parseDate(st.lastBackup); return d ? -daysUntil(d) : null; };
const hasData = () => !!(st.log.length || st.fixes.length || st.photo || Object.keys(st.pics).length || st.profile.km || st.profile.notes);
const needsBackup = () => { const age = backupAge(); return hasData() && (age == null || age > 30); };
const euDays = () => { const d = parseDate(st.profile.eu); return d ? daysUntil(d) : null; };
const carColor = () => /^#[0-9a-f]{6}$/i.test(st.profile.color) ? st.profile.color : "#ff5a1f";
/* ---------- aksentfargen følger lakken på bilen ---------- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lys = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const kontrast = (a, b) => { const x = lys(a), y = lys(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const bland = (a, b, k) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
const paa = c => kontrast(c, "#17191c") >= kontrast(c, "#ffffff") ? "#17191c" : "#ffffff";   /* lesbar skrift oppå en farge */
const erMork = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : matchMedia("(prefers-color-scheme:dark)").matches; };
function fargetema() {
  const mork = erMork(), bg = mork ? "#202225" : "#ffffff", ink = mork ? "#f4f4f1" : "#17191c", lakk = carColor();
  const acc = kontrast(lakk, bg) < 1.45 ? ink : lakk;                      /* hvit bil på hvit bunn: bruk skriftfargen */
  const on = paa(acc);
  let tekst = acc; for (let i = 0; i < 24 && kontrast(tekst, mork ? "#2c2f33" : "#f0f0ee") < 4.6; i++) tekst = bland(tekst, mork ? "#ffffff" : "#000000", .07);
  const s = document.documentElement.style; s.setProperty("--lakk", lakk); s.setProperty("--acc", acc); s.setProperty("--on", on); s.setProperty("--acct", tekst);
}
const inShop = t => st.shop.some(x => x.t === t);
const addSymptom = id => { if (!st.sym.includes(id)) { st.sym.push(id); st.lvl[id] = 2; } delete st.no[id]; };
const dropSymptom = id => { st.sym = st.sym.filter(s => s !== id); delete st.lvl[id]; delete st.det[id]; };

/* ---------- rangering ---------- */
const levelOf = id => st.lvl[id] || 2;
const levelName = id => SYM[id].q[1][levelOf(id) - 1];
const detailOf = id => { const d = SYM[id].det; return d && st.det[id] != null ? d[1][st.det[id]] || null : null; };

/* Status ut fra testene. Bare ekte tester teller; «gjør dette»-steg kan verken bekrefte eller utelukke en feil. */
function testStatus(c) {
  const t = st.tests[c.id] || {}, tests = c.steps.map((s, i) => isTest(s) ? t[i] : null).filter(v => v !== null);
  const ok = tests.filter(v => v === "ok").length, fail = tests.includes("fail");
  return {ok, total: tests.length, state: fail ? "funn" : tests.length && ok === tests.length ? "utelukket" : ok ? "delvis" : ""};
}
function ranked() {
  const km = curKm(), out = [];
  for (const c of CAUSES) {
    let score = 0; const total = sum(Object.values(c.s), w => w), matched = [];
    for (const id of st.sym) {
      const det = detailOf(id), bonus = det ? det[1][c.id] || 0 : 0, w = c.s[id] || 0;
      if (w || bonus) { score += w * LEVEL_WEIGHT[levelOf(id) - 1] + bonus; matched.push(id); }
    }
    if (!score) continue;
    const test = testStatus(c);
    let r = score * (0.6 + 0.4 * Math.min(1, score / total));
    /* Svarte du «nei» på et typisk tegn, trekker det ned */
    for (const id in st.no) if (c.s[id]) r *= 1 - 0.12 * c.s[id];
    if (c.km && km >= c.km) r *= 1.25;
    if (test.state === "funn") r *= 1.6;
    if (test.state === "utelukket") r *= 0.25;
    out.push({c, r, score, matched, test});
  }
  out.sort((a, b) => b.r - a.r);
  const best = out.length ? out[0].r : 1;
  for (const o of out) {
    o.pct = Math.max(4, Math.round(o.r / best * 100));
    o.label = o.test.state === "funn" ? "Funn i test" : o.test.state === "utelukket" ? "Trolig utelukket"
      : o.pct >= 70 ? (o.score >= 4 ? "Passer godt" : "Passer best så langt") : o.pct >= 40 ? "Passer delvis" : "Passer litt";
  }
  return out;
}
/* Symptomene som best skiller de øverste årsakene fra hverandre */
function followUps(rank, max = 4) {
  const tops = rank.filter(o => !o.test.state || o.test.state === "delvis").slice(0, 6);
  if (tops.length < 2) return [];
  const gain = {};
  tops.forEach(o => { for (const [id, w] of Object.entries(o.c.s)) if (w >= 2 && !st.sym.includes(id) && !st.no[id]) (gain[id] = gain[id] || []).push(w * o.r); });
  return Object.entries(gain).map(([id, g]) => [id, Math.max(...g) * (1 - g.length / (tops.length + 1))]).sort((a, b) => b[1] - a[1]).slice(0, max).map(([id]) => id);
}

/* ---------- service ---------- */
function services() {
  const km = curKm();
  return INTERVALS.map(([name, types, everyKm, months]) => {
    const last = st.log.filter(l => types.includes(l.type)).sort((a, b) => b.date.localeCompare(a.date))[0];
    if (!last) return {name, none: true, state: ""};
    const d = parseDate(last.date), due = d ? new Date(d.getFullYear(), d.getMonth() + months, d.getDate()) : null;
    const days = due ? daysUntil(due) : null, kmLeft = everyKm && last.km ? +last.km + everyKm - km : null;
    const used = Math.max(days != null ? 1 - days / (months * 30.4) : 0, kmLeft != null ? 1 - kmLeft / everyKm : 0);
    const parts = [];
    if (kmLeft != null) parts.push(kmLeft < 0 ? `${nf(-kmLeft)} km over` : `om ${nf(kmLeft)} km`);
    if (days != null) parts.push(days < 0 ? `${-days} dager over` : days === 0 ? "i dag" : days < 60 ? `om ${days} dager` : `innen ${due.toLocaleDateString("nb-NO", {month: "short", year: "numeric"})}`);
    return {name, last, used: Math.min(1, Math.max(0, used)), state: used >= 1 ? "over" : used >= .85 ? "soon" : "fine", txt: parts.join(" · ")};
  });
}

/* ---------- ikoner (strek) ---------- */
const ICONS = {
  start:'<path d="M14 10a4 4 0 1 1-1.2-2.8L21 15v3h-3v-2h-2v-2h-2"/><circle cx="8" cy="10" r="1"/>',
  motor:'<path d="M4 10h3l2-3h6v3h3l2 2v5h-2v2H8l-2-3H4z"/>',
  turbo:'<circle cx="12" cy="12" r="8"/><path d="M12 4c3 3 3 5 0 8s-3 5 0 8M4 12c3-3 5-3 8 0s5 3 8 0"/>',
  kjol:'<path d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  gir:'<circle cx="6" cy="6" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><path d="M6 8v8M12 8v8M18 8v4H6"/>',
  el:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  vann:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  tak:'<path d="M3 16h18M5 16l3-6h8l3 6M8 10l2-3h4l2 3"/>',
  understell:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5M4 12h5M15 12h5"/>',
  brems:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M5 8a8 8 0 0 1 4-3.5"/>',
  lys:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  hjem:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  symptomer:'<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/>',
  sjekklister:'<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  mer:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  display:'<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M7 12h2M11 12h2M15 12h2"/>',
  koder:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12"/>',
  spesifikasjoner:'<path d="M4 6h16M4 12h16M4 18h10"/>',
  rapport:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  bil:'<path d="M3 15l2-5h14l2 5v3H3z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  kilder:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  play:'<path d="M8 5v14l11-7z" fill="currentColor"/>',
  link:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  check:'<path d="M5 12l5 5 9-10"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  chev:'<path d="M9 6l6 6-6 6"/>',
  akutt:'<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17v.5"/>',
  logg:'<rect x="4" y="4" width="16" height="17" rx="3"/><path d="M8 2v4M16 2v4M4 10h16M8 14h4"/>',
  backup:'<path d="M12 3v12M7 10l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  kjop:'<path d="M5 7h14l-1 12H6zM9 7a3 3 0 0 1 6 0"/>',
  eu:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  sesong:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  lagring:'<path d="M12 2v20M4 6l16 12M20 6L4 18"/>',
  sikring:'<rect x="4" y="8" width="16" height="8" rx="2"/><path d="M1 12h3M20 12h3M8 12c1.5-3 2.5 3 4 0s2.5 3 4 0"/>',
  penn:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  verksted:'<path d="M14.5 6.5a4 4 0 0 1 5-1.5l-2.700 2.700 1.500 1.500L21 6.500a4 4 0 0 1-5.300 5L8.500 18.700a2.100 2.100 0 0 1-3-3L12.700 8.500a4 4 0 0 1 1.800-2z"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  stor:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  liten:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  nullstill:'<path d="M5 12a7 7 0 1 0 2.200-5.100L4.500 9.500"/><path d="M4.500 4.500v5h5"/>',
  venstre:'<path d="M15 5l-7 7 7 7"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  forebygg:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'
};
ICONS.kjoling = ICONS.kjol; ICONS.lekkasje = ICONS.vann;
const ic = (name, size = 24) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.info}</svg>`;
const chev = `<span class="chev">${ic("chev", 18)}</span>`;
