/* Roadster Diagnose – ruter, hendelser og lagring av det du gjør. Lastes sist. */
{
const app = $("#app"), sheet = $("#sheet"), chrome = [$("header"), app, $("#nav")];
const smooth = matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth";
const scrollToEl = (el, block = "start") => el && el.scrollIntoView({behavior: smooth, block});

/* ---------- beskjeder, lagring og angre ---------- */
let toastTimer, toastUndo = null;
function toast(msg, undo) {
  const t = $("#toast"); toastUndo = undo || null;
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button">${ic("undo", 16)} Angre</button>` : ""}`;
  if (undo) t.querySelector("button").onclick = () => { hideToast(); undo(); };
  t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 6000);
}
function hideToast() { toastUndo = null; $("#toast").classList.remove("show"); }
function save() {
  if (toastUndo) hideToast();   /* en gammel «Angre» ville ellers slettet det du gjorde etterpå */
  if (trySave()) return true;
  toast("Lagringsplassen er full. Fjern noen bilder eller ta en sikkerhetskopi."); return false;
}
function undoable(msg, change) {
  const before = JSON.stringify(st);
  change(); save(); render(true);
  toast(msg, () => { st = load(before); save(); render(true); });
}

/* ---------- ruter ---------- */
const WITH_ARG = ["arsak", "liste", "jobb", "steg"];
const scrolls = {};
let here = "", restore = true;
const route = () => { const h = location.hash.slice(1) || "hjem", i = h.indexOf("-"); return {h, base: i < 0 ? h : h.slice(0, i), arg: i < 0 ? "" : h.slice(i + 1)}; };
const go = h => { restore = false; if (location.hash === "#" + h) render(); else location.hash = "#" + h; };

function render(keep) {
  const {h, base, arg} = route(), scene = !!SC[base], part = scene && PARTS[arg] && PARTS[arg].scene === base ? PARTS[arg] : null;
  const known = Object.hasOwn(V, base) && base !== "nf" && (scene ? !arg || part : WITH_ARG.includes(base) === !!arg);
  const y = scrollY, samePage = scene && here && here.split("-")[0] === base;
  if (!samePage || keep) {
    const items = () => [...app.querySelectorAll("a,button,input,select,textarea,summary")];
    const focusAt = keep && document.activeElement && document.activeElement.matches(":focus-visible") ? items().indexOf(document.activeElement) : -1;
    app.classList.toggle("still", !!keep);
    app.innerHTML = known ? V[base](arg) : V.nf();
    if (focusAt >= 0 && items()[focusAt]) items()[focusAt].focus({preventScroll: true});
    topplinje(base, arg); document.body.dataset.side = base; if (base !== "steg") storVisning(false);
    Scene.monter(app.querySelector("[data-scene]")); holdVaken(base === "steg");
  } else Scene.vekk();
  drawNav(base);
  drawSelbar();
  drawSheet(part);
  if (!keep && !samePage) {
    const h1 = app.querySelector("h1");
    document.title = (h1 && base !== "hjem" ? h1.textContent + " – " : "") + "Roadster Diagnose";
    if (here && h1) { h1.tabIndex = -1; h1.focus({preventScroll: true}); }
  }
  scrollTo(0, keep || samePage ? y : restore ? scrolls[h] || 0 : 0);
  here = h; restore = true;
}
/* Topplinja: tilbakelenken fra siden, ellers navnet på appen */
function topplinje(base, arg) {
  const b = app.querySelector(".back"), v = $("#topv"), t = $("#teller"), j = base === "steg" && JOBB[arg];
  v.innerHTML = b ? `<a class="back" href="${b.getAttribute("href")}">${ic("venstre", 26)}<span>${b.textContent}</span></a>` : `<a class="brand" href="#hjem">Roadster Diagnose</a>`;
  t.hidden = !j; if (j) t.textContent = `${stegNr(arg) + 1} av ${j.S.length}`; $(".sok").hidden = !!j; $(".top").classList.toggle("fast", !!j);
}
function storVisning(pa) { document.body.classList.toggle("storvis", pa); Scene.stor(pa); const k = $("[data-stor]"); if (k) { k.innerHTML = ic(pa ? "liten" : "stor", 24); k.setAttribute("aria-label", pa ? "Lukk stor visning" : "Stor visning"); } }
/* Hold skjermen på mens du jobber, der nettleseren tillater det */
let vaken = null;
async function holdVaken(pa) { try { if (pa && !vaken && navigator.wakeLock) { vaken = await navigator.wakeLock.request("screen"); vaken.addEventListener("release", () => { vaken = null; }); } else if (!pa && vaken) { await vaken.release(); vaken = null; } } catch (e) { vaken = null; } }
document.addEventListener("visibilitychange", () => { if (!document.hidden) { Scene.vekk(); if (route().base === "steg") holdVaken(true); } });
function byttSteg(n) { const el = $(".gjor"); if (!el) return; const id = el.dataset.jobb; if (visSteg(n) === "ferdig") { save(); toast("Jobben er ferdig"); restore = false; location.replace("#jobb-" + id); } else save(); }
let sheetId = "", sheetOpener = null;
function drawSheet(part) {
  if (part && part.id === sheetId) return;
  if (part && !sheetId) sheetOpener = document.activeElement;
  sheetId = part ? part.id : "";
  sheet.innerHTML = part ? partSheet(part) : "";
  document.body.style.overflow = part ? "hidden" : "";
  chrome.forEach(el => el.inert = !!part);
  if (part) sheet.querySelector(".x").focus({preventScroll: true});
  else if (sheetOpener && sheetOpener.isConnected) { sheetOpener.focus({preventScroll: true}); sheetOpener = null; }
}
const closeSheet = () => location.replace("#" + route().base);
window.addEventListener("hashchange", () => {
  if (!["logg", "reparasjoner"].includes(route().base)) stopEditing();
  render();
});
window.addEventListener("scroll", () => { scrolls[here] = scrollY; document.body.classList.toggle("rullet", scrollY > 24); }, {passive: true});

/* ---------- symptomer ---------- */
function refreshChip(id) {
  const s = SYM[id], el = document.querySelector(`.chip[data-s="${id}"]`), g = $("#g-" + s.g.id); if (!el) return;
  const pressed = document.activeElement && el.contains(document.activeElement) ? [...el.querySelectorAll("button")].indexOf(document.activeElement) : -1;
  el.outerHTML = chip(s);
  if (pressed >= 0) { const b = document.querySelectorAll(`.chip[data-s="${id}"] button`)[pressed]; if (b) b.focus({preventScroll: true}); }
  const n = groupCount(s.g), badge = g.querySelector(".gcount");
  badge.textContent = n; badge.hidden = !n; g.querySelector(".gsub").textContent = groupSub(s.g);
  drawSelbar(); drawNav("symptomer");
}
function showSymptom(id) {
  go("symptomer");
  setTimeout(() => {
    const el = document.querySelector(`.chip[data-s="${id}"]`); if (!el) return;
    el.closest("details").open = true; scrollToEl(el, "center"); el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1800);
  }, 60);
}

/* ---------- skjemaer ---------- */
const FORM = {log: ["ld", "lk", "lt", "lc", "ln"], fix: ["fd", "fc", "fk", "ft", "fx", "fp", "frm", "frs"], shop: ["shopin"], vinter: ["vd", "vk", "vv", "vf", "vb", "vs"], mnd: ["mv"]};
const clearDraft = kind => FORM[kind].forEach(id => delete draft[id]);
function stopEditing() { for (const kind in editing) if (editing[kind]) { editing[kind] = ""; clearDraft(kind); } }
function startEdit(kind, id) {
  const e = (kind === "log" ? st.log : st.fixes).find(x => x.id === id); if (!e) return;
  clearDraft(kind); editing[kind] = id;
  Object.assign(draft, kind === "log" ? {ld: e.date, lk: e.km, lt: e.type, lc: e.cost, ln: e.note} : {fd: e.date, fc: e.cause, fk: e.cost, ft: e.title, fx: e.fix, fp: e.parts});
  render(true); scrollToEl($("#form"));
}
const shrink = (file, side = 900, quality = .72) => new Promise(done => {
  const url = URL.createObjectURL(file), img = new Image(), end = v => { URL.revokeObjectURL(url); done(v); };
  img.onload = () => {
    const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement("canvas");
    cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); end(cv.toDataURL("image/jpeg", quality));
  };
  img.onerror = () => end(""); img.src = url;
});
function vinterTall(si) {
  const f = id => $("#" + id) ? $("#" + id).value.trim() : "", dato = f("vd") || today();
  if (!parseDate(dato) || dato > today()) { si("Velg en dato som har vært."); return null; }
  if (f("vv") && !volt(f("vv"))) { si("Skriv batterispenningen i volt, for eksempel 12,6."); return null; }
  for (const id of ["vf", "vb"]) if (f(id) && !bar(f(id))) { si("Skriv dekktrykket i bar, for eksempel 2,0."); return null; }
  return {dato, km: digits(f("vk")), volt: volt(f("vv")), foran: bar(f("vf")), bak: bar(f("vb")), sted: f("vs")};
}
function vinterFerdig(melding, liste, type, m, endre) {
  clearDraft("vinter"); clearDraft("mnd");
  const note = [m.volt && `Batteri ${vis(m.volt, "V")}`, m.foran && `dekk foran ${vis(m.foran, "bar")}`, m.bak && `dekk bak ${vis(m.bak, "bar")}`, m.sted].filter(Boolean).join(", ");
  undoable(melding, () => { endre(); delete st.lists[liste]; st.log.push({id: newId(), date: m.dato, km: m.km, type, cost: "", note}); if (+m.km > (+st.profile.km || 0)) st.profile.km = m.km; });
  go(liste === "sesong" ? "hjem" : "vinter"); scrollTo(0, 0);
}
const SUBMIT = {
  shopform() {
    const v = $("#shopin").value.trim(); if (!v) return;
    if (inShop(v)) { toast("Den står allerede på lista."); return; }
    st.shop.push({t: v, from: "Egne", done: false}); clearDraft("shop"); save(); render(true); $("#shopin").focus({preventScroll: true});
  },
  logform() {
    const e = {id: editing.log || newId(), date: $("#ld").value || today(), km: digits($("#lk").value), type: $("#lt").value, cost: kroner($("#lc").value), note: $("#ln").value.trim()};
    const i = st.log.findIndex(l => l.id === e.id); if (i < 0) st.log.push(e); else st.log[i] = e;
    if (+e.km > (+st.profile.km || 0)) st.profile.km = e.km;
    editing.log = ""; clearDraft("log"); if (save()) toast(i < 0 ? "Lagt til i serviceloggen" : "Endringen er lagret"); render(true);
  },
  /* vinterlagring: samme felt på begge sidene, tomme felt er lov, umulige tall er ikke det */
  vinnform(form) { const m = vinterTall(t => form.querySelector(".fmsg").textContent = t); if (m) vinterFerdig("Bilen er satt bort", "lagring", "Vinterlagring", m, () => st.vinter.push({id: newId(), inn: m, sjekk: [], ut: null})); },
  vutform() { const v = vinterNaa(), m = vinterTall(t => $("#vutm").textContent = t); if (!m) return;
    if (v && m.dato < v.inn.dato) { $("#vutm").textContent = "Datoen er før bilen ble satt bort."; return; }
    vinterFerdig("God sesong!", "sesong", "Sesongstart", m, () => { if (v) st.vinter.find(x => x.id === v.id).ut = m; }); },
  vsjekkform(form) { const raw = $("#mv").value.trim(), n = volt(raw); if (raw && !n) { form.querySelector(".fmsg").textContent = "Skriv spenningen i volt, for eksempel 12,6."; return; }
    clearDraft("mnd"); undoable("Månedssjekken er lagret", () => { const v = vinterNaa(); v.sjekk = v.sjekk.filter(x => x.dato !== today()); v.sjekk.push({dato: today(), volt: n}); }); },
  async fixform(form) {
    const msg = form.querySelector(".fmsg"), button = form.querySelector("[type=submit]"), cause = $("#fc").value, title = $("#ft").value.trim();
    if (!cause && !title) { msg.textContent = "Velg en feil, eller skriv hva problemet var."; return; }
    const old = st.fixes.find(f => f.id === editing.fix), kept = old && !($("#frm") && $("#frm").checked) ? old.photos : [];
    const files = [...$("#fi").files].slice(0, Math.max(0, 3 - kept.length)), reset = !$("#resetbox").hidden && $("#frs").checked;
    const e = {id: old ? old.id : newId(), date: $("#fd").value || today(), cause, title, fix: $("#fx").value.trim(), cost: kroner($("#fk").value), parts: $("#fp").value.trim(), photos: kept};
    if (files.length) { button.disabled = true; msg.textContent = "Lagrer bilder …"; }
    const photos = (await Promise.all(files.map(f => shrink(f)))).filter(Boolean); button.disabled = false;
    e.photos = [...kept, ...photos];
    const before = JSON.stringify(st), i = st.fixes.findIndex(f => f.id === e.id);
    if (i < 0) st.fixes.push(e); else st.fixes[i] = e;
    let note = old ? "Endringen er lagret" : "Reparasjonen er lagret";
    if (!trySave()) { e.photos = kept; if (!trySave()) { st = load(before); trySave(); msg.textContent = "Lagringsplassen er full. Fjern noen bilder først."; return; } note = "Lagret uten nye bilder, plassen er full"; }
    if (reset) { delete st.tests[cause]; Object.keys(CAUSE[cause].s).forEach(dropSymptom); trySave(); }
    editing.fix = ""; clearDraft("fix"); render(true); toast(note);
  },
};
document.addEventListener("submit", e => { const f = SUBMIT[e.target.id]; if (f) { e.preventDefault(); f(e.target); } });

/* ---------- sikkerhetskopi ---------- */
let downloads = null;
try { if (window.claude && typeof window.claude.use === "function") window.claude.use("downloads").then(d => { downloads = d; }, () => {}); } catch (e) { /* ikke i Claude */ }
function backupDone() { st.lastBackup = today(); save(); render(true); toast("Sikkerhetskopien er lagret"); }
async function backupFile() {
  const say = t => { const m = $("#bkm"); if (m) m.textContent = t; }, asText = "Bruk «Eller som tekst» under.";
  const name = `roadster-backup-${today()}.json`, data = JSON.stringify({...st, lastBackup: today()});
  try {
    if (downloads) { await downloads.save({filename: name, data}); backupDone(); return; }
    const file = new File([data], name, {type: "application/json"});
    if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], title: "Roadster Diagnose"}); backupDone(); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); backupDone();
  } catch (err) {
    const code = err && (err.code || err.name);
    say(code === "declined" || code === "AbortError" ? "Avbrutt." : code === "rate_limited" ? "Vent litt og prøv igjen." : "Kunne ikke lagre filen her. " + asText);
  }
}
function restoreBackup(raw, say) {
  let next; try { next = load(raw.trim()); } catch (e) { say("Dette er ikke en gyldig sikkerhetskopi. Ingenting er endret."); return; }
  const before = st; st = next;
  if (!trySave()) { st = before; trySave(); say("Fikk ikke plass til dataene på denne enheten."); return; }
  go("hjem"); toast("Sikkerhetskopien er gjenopprettet", () => { st = before; save(); render(); });
}
const copyText = (t, ok) => { const no = () => toast("Kunne ikke kopiere. Marker teksten og kopier selv."); try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); } };

/* ---------- «trykk igjen» før noe slettes ---------- */
let armed = null, armTimer;
function disarm() { clearTimeout(armTimer); if (armed && armed.el.isConnected) { armed.el.innerHTML = armed.html; armed.el.classList.remove("arm"); } armed = null; }
function confirmTap(el, label, run) {
  if (armed && armed.el === el) { disarm(); run(); return; }
  disarm(); armed = {el, html: el.innerHTML}; el.innerHTML = label; el.classList.add("arm"); armTimer = setTimeout(disarm, 4000);
}
const ARM = {
  shopclear: ["Trykk igjen for å tømme", () => undoable("Handlelista er tømt", () => st.shop = [])],
  wipe: ["Trykk igjen for å slette alt", () => undoable("Alle data er slettet", () => st = blank())],
  picrm: ["Trykk igjen for å fjerne", el => undoable("Bildet er fjernet", () => delete st.pics[el.dataset.key])],
  import: ["Trykk igjen: erstatter dagens data", () => restoreBackup($("#imp").value, t => $("#impm").textContent = t)],
};

/* ---------- klikk: [velger, handling]. Første treff vinner. ---------- */
const chipId = el => el.closest(".chip").dataset.s;
const inList = el => { const on = inShop(el.dataset.shop); el.classList.toggle("in", on); el.textContent = on ? "På lista" : "Legg til"; };
const CLICK = [
  /* verkstedet */
  ["[data-tilsteg]", el => { const [id, n] = el.dataset.tilsteg.split(":"); if ($(".gjor")) byttSteg(+n); else { st.jobs[id] = {...(st.jobs[id] || {done: "", logg: 0}), i: +n, at: Date.now()}; save(); go("steg-" + id); } }],
  ["[data-steg]", el => byttSteg(stegNr($(".gjor").dataset.jobb) + +el.dataset.steg)],
  ["[data-spill]", el => { const p = Scene.spill(); el.innerHTML = ic(p ? "pause" : "play", 24); el.setAttribute("aria-label", p ? "Pause" : "Spill av"); }],
  ["[data-stor]", () => storVisning(!document.body.classList.contains("storvis"))],
  ["[data-nullstill]", el => { Scene.nullstill(); el.hidden = true; }],
  ["[data-klokke]", startKlokke],
  ["[data-forfra]", el => { const id = el.dataset.forfra; undoable("Startet på nytt", () => { st.jobs[id] = {...st.jobs[id], i: 0}; }); }],
  ["[data-ikkelogg]", el => { st.jobs[el.dataset.ikkelogg].logg = 1; save(); render(true); }],
  ["[data-loggjobb]", el => {
    const j = JOBB[el.dataset.loggjobb]; st.jobs[j.id].logg = 1; save(); stopEditing();
    if (j.logg === "Reparasjon") { clearDraft("fix"); draft.fc = j.feil[0] || ""; draft.ft = j.n; go("reparasjoner"); } else { clearDraft("log"); draft.lt = j.logg; draft.ln = j.n; go("logg"); }
  }],
  ["[data-sone]", el => { const [sc, z] = el.dataset.sone.split(":"); soner[sc] = z; if (route().base === sc) { render(true); const v = $(".valg [aria-pressed=true]"); if (v) v.scrollIntoView({behavior: smooth, block: "nearest", inline: "center"}); } }],
  ["[data-sok]", (el, e) => { e.preventDefault(); go("mer"); setTimeout(() => { const q = $("#gq"); if (q) { scrollTo(0, 0); q.focus(); } }, 60); }],
  ["[data-close]", closeSheet],
  ["[data-gosym]", (el, e) => { e.preventDefault(); showSymptom(el.dataset.gosym); }],
  ["[data-scroll]", (el, e) => { e.preventDefault(); const t = document.getElementById(el.dataset.scroll); scrollToEl(t, "center"); if (t && t.matches("input")) t.focus({preventScroll: true}); }],
  /* symptomer */
  [".chip .ct", el => { const id = chipId(el); st.sym.includes(id) ? dropSymptom(id) : addSymptom(id); save(); refreshChip(id); }],
  ["[data-lv]", el => { const id = chipId(el); st.lvl[id] = +el.dataset.lv; save(); refreshChip(id); }],
  ["[data-dt]", el => { const id = chipId(el), i = +el.dataset.dt; if (st.det[id] === i) delete st.det[id]; else st.det[id] = i; save(); refreshChip(id); }],
  ["[data-clear]", () => undoable("Symptomene er tømt", () => { st.sym = []; st.lvl = {}; st.det = {}; st.no = {}; })],
  ["[data-yes]", el => { addSymptom(el.dataset.yes); save(); render(true); }],
  ["[data-no]", el => { st.no[el.dataset.no] = 1; save(); render(true); }],
  ["[data-clearno]", () => { st.no = {}; save(); render(true); }],
  ["[data-add]", el => { addSymptom(el.dataset.add); save(); render(true); }],
  ["[data-addgo]", el => { addSymptom(el.dataset.addgo); save(); go("resultat"); }],
  /* tester */
  [".seg button", el => {
    const {c, i} = el.parentElement.dataset, v = el.dataset.v, step = CAUSE[c].steps[i], t = st.tests[c] = st.tests[c] || {};
    if (t[i] === v || (t[i] && !isTest(step))) delete t[i]; else t[i] = v;
    if (!Object.keys(t).length) delete st.tests[c];
    save(); render(true);
    if (t[i] === "fail") scrollToEl($(".found"), "center"); else if (t[i]) scrollToEl($(".tl li.next"), "center");
  }],
  ["[data-resettests]", el => undoable("Testene er nullstilt", () => delete st.tests[el.dataset.resettests])],
  ["[data-fixed]", el => { stopEditing(); clearDraft("fix"); draft.fc = el.dataset.fixed; go("reparasjoner"); }],
  /* handleliste */
  ["[data-shopall]", el => { (el.closest("section,.sheet")).querySelectorAll("[data-shop]").forEach(b => { if (!inShop(b.dataset.shop)) st.shop.push({t: b.dataset.shop, from: b.dataset.from, done: false}); inList(b); }); if (save()) toast("Lagt i handlelista"); }],
  ["[data-shop]", el => { const t = el.dataset.shop; if (inShop(t)) st.shop = st.shop.filter(x => x.t !== t); else st.shop.push({t, from: el.dataset.from, done: false}); save(); inList(el); }],
  ["[data-shoprm]", () => undoable("Avkrysset er fjernet", () => st.shop = st.shop.filter(x => !x.done))],
  ["[data-shopcopy]", () => copyText(st.shop.filter(x => !x.done).map(x => "- " + x.t).join("\n"), () => toast("Lista er kopiert"))],
  /* logger */
  ["[data-edit]", el => startEdit(el.dataset.edit, el.dataset.id)],
  ["[data-canceledit]", () => { stopEditing(); render(true); }],
  ["[data-del]", el => confirmTap(el, "✓", () => { const {del, id} = el.dataset, key = del === "log" ? "log" : "fixes"; if (editing[del] === id) stopEditing(); undoable(del === "log" ? "Oppføringen er slettet" : "Reparasjonen er slettet", () => st[key] = st[key].filter(x => x.id !== id)); })],
  ["[data-resetlist]", el => undoable("Listen er nullstilt", () => delete st.lists[el.dataset.resetlist])],
  /* vinterlagring */
  ["[data-vslett]", el => confirmTap(el, "✓", () => undoable("Vinteren er slettet", () => st.vinter = st.vinter.filter(v => v.id !== el.dataset.vslett)))],
  ["[data-vangre]", el => confirmTap(el, "Trykk igjen for å fjerne", () => undoable("Fjernet fra vinterlagring", () => st.vinter = st.vinter.filter(v => v.id !== el.dataset.vangre)))],
  /* bil og kopi */
  ["[data-col]", el => setColor(el.dataset.col)],
  ["[data-photorm]", () => undoable("Bildet er fjernet", () => st.photo = "")],
  ["[data-bkfile]", backupFile],
  ["[data-expcopy]", () => copyText($("#exp").value, () => { st.lastBackup = today(); save(); toast("Teksten er kopiert. Lim den inn et trygt sted."); })],
  ["[data-arm]", el => { const [label, run] = ARM[el.dataset.arm]; confirmTap(el, label, () => run(el)); }],
  /* kart og bilder */
  ["[data-zone]", el => scrollToEl($(`#z-${route().base}-${el.dataset.zone}`))],
  ["[data-conn]", el => scrollToEl($("#c-" + el.dataset.conn))],
  ["[data-place]", (el, e) => {
    if (!placeSel) return;
    const r = el.getBoundingClientRect(), pc = (v, a, len) => +Math.min(100, Math.max(0, (v - a) / len * 100)).toFixed(1);
    st.pics[el.dataset.place].pins[placeSel] = [pc(e.clientX, r.left, r.width), pc(e.clientY, r.top, r.height)]; placeSel = null; save(); render(true);
  }],
  ["[data-pick]", el => { placeSel = el.dataset.pick; render(true); }],
  ["[data-startplace]", el => { placing = el.dataset.startplace; placeSel = null; render(true); }],
  ["[data-placed]", () => { placing = placeSel = null; render(true); }],
  ["[data-unpin]", el => { delete st.pics[placing].pins[el.dataset.unpin]; placeSel = null; save(); render(true); }],
];
document.addEventListener("click", e => {
  if (!(e.target instanceof Element)) return;
  const link = e.target.closest('a[href^="#"]'); if (link) restore = link.classList.contains("back");
  for (const [sel, act] of CLICK) { const el = e.target.closest(sel); if (el) { act(el, e); return; } }
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && sheetId) { closeSheet(); return; }
  if (e.key === "Escape") storVisning(false);
  if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && $(".gjor") && !e.target.matches("input")) { const i = stegNr($(".gjor").dataset.jobb) + (e.key === "ArrowRight" ? 1 : -1); if (i >= 0 && i < JOBB[$(".gjor").dataset.jobb].S.length) byttSteg(i); return; }
  const g = e.target instanceof Element && e.target.closest("[data-zone],[data-conn]");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); g.dispatchEvent(new MouseEvent("click", {bubbles: true})); }
});

/* Sveip på teksten for å bytte steg */
let sveip = null;
document.addEventListener("touchstart", e => { const g = e.target instanceof Element && e.target.closest(".gtekst"); sveip = g && e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, {passive: true});
document.addEventListener("touchend", e => {
  if (!sveip || !$(".gjor")) return; const dx = e.changedTouches[0].clientX - sveip[0], dy = e.changedTouches[0].clientY - sveip[1]; sveip = null;
  if (Math.abs(dx) < 70 || Math.abs(dy) > 45) return; const j = JOBB[$(".gjor").dataset.jobb], i = stegNr(j.id) + (dx < 0 ? 1 : -1); if (i >= 0 && i < j.S.length) byttSteg(i);
}, {passive: true});

/* ---------- felt ---------- */
function setColor(c) {
  if (!/^#[0-9a-f]{6}$/i.test(c)) return;
  st.profile.color = c; save(); fargetema(); Scene.oppdater();
  document.querySelectorAll("[data-col]").forEach(b => b.setAttribute("aria-pressed", b.dataset.col === c));
  $("#colpick").value = c;
}
const saved = el => { const m = el.closest("section").querySelector("[data-saved]"); if (m) m.textContent = "Lagret ✓"; };
const isDraft = el => Object.values(FORM).some(ids => ids.includes(el.id));
const SEARCH = {q: filterSymptoms, gq: globalSearch, fq: v => $("#flist").innerHTML = causeList(v), sq: v => $("#slist").innerHTML = fuseList(v), cq: v => $("#clist").innerHTML = codeList(v)};
document.addEventListener("input", e => {
  const el = e.target, {id, value} = el;
  if (SEARCH[id]) SEARCH[id](value);
  else if (isDraft(el)) { draft[id] = el.type === "checkbox" ? el.checked : value; if ($("#vsam")) $("#vsam").innerHTML = sammenlign(); }
  else if (el.dataset.note) { if (value.trim()) st.notes[el.dataset.note] = value; else delete st.notes[el.dataset.note]; if (save()) saved(el); }
  else if (el.dataset.p) { const k = el.dataset.p; st.profile[k] = k === "km" ? digits(value) : value.trim(); if (save()) saved(el); if (k === "reg" || k === "model") Scene.oppdater(); }
  else if (id === "colpick") setColor(value);
  else if (id === "glider") Scene.glider(value / 100);
});
document.addEventListener("change", async e => {
  const el = e.target, file = el.type === "file" && el.files[0];
  if (el.id === "fc") $("#resetbox").hidden = !canReset(el.value);
  else if (el.dataset.l) { const l = st.lists[el.dataset.l] = st.lists[el.dataset.l] || {}; if (el.checked) l[el.dataset.i] = true; else delete l[el.dataset.i]; save(); render(true); }
  else if (el.dataset.shopdone) { st.shop[+el.dataset.shopdone].done = el.checked; save(); render(true); }
  else if (el.id === "bkin" && file) { restoreBackup(await file.text(), t => $("#bkm").textContent = t); el.value = ""; }
  else if (el.id === "photoin" && file) {
    const img = await shrink(file, 1100, .78), old = st.photo; if (!img) { toast("Kunne ikke lese bildet. Prøv JPEG eller PNG."); return; }
    st.photo = img; if (!save()) { st.photo = old; trySave(); return; } render(true);
  }
  else if (el.dataset.zphoto && file) {
    const key = el.dataset.zphoto, img = await shrink(file), old = st.pics[key]; if (!img) { toast("Kunne ikke lese bildet. Prøv JPEG eller PNG."); return; }
    st.pics[key] = {img, pins: old ? old.pins : {}};
    if (!save()) { if (old) st.pics[key] = old; else delete st.pics[key]; trySave(); return; }
    placing = key; placeSel = null; render(true);
  }
});
/* Åpen i to faner: ta inn det den andre lagret */
window.addEventListener("storage", e => { if (e.key === KEY && e.newValue) { try { st = load(e.newValue); fargetema(); render(true); } catch (err) { /* behold det vi har */ } } });

/* ---------- start ---------- */
$(".sok").innerHTML = ic("search", 24);
fargetema();
app.classList.add("forste"); setTimeout(() => app.classList.remove("forste"), 1200);
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", () => { fargetema(); Scene.stil(); });
new MutationObserver(() => { fargetema(); Scene.stil(); }).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});
document.addEventListener("DOMContentLoaded", Scene.start);
const hot = window.claude && window.claude.hot;
const start = d => { if (d && isObj(d.draft)) { draft = d.draft; Object.assign(editing, d.editing); } render(); };
if (hot && hot.snapshot) hot.snapshot(() => ({draft, editing}));
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
