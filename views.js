/* Roadster Diagnose – sidene. Hver funksjon i V returnerer HTML for én adresse (#hjem, #symptomer …).
   All tekst fra brukeren går gjennom esc(). Tekst fra kunnskapsbasen er skrevet av oss og kan inneholde HTML. */

/* Utkast i skjemaer, så det du har skrevet overlever at siden tegnes på nytt */
let draft = {};
let editing = {log: "", fix: ""};
const field = (id, start = "") => esc(draft[id] ?? start);

/* ---------- byggeklosser ---------- */
const back = (href, t) => `<a class="back" href="#${href}">← ${t}</a>`;
const backInfo = back("mer", "Informasjonsbase");
const icon = (name, cls = "", size) => `<span class="ico ${cls}">${ic(name, size)}</span>`;
const linkRow = (href, name, title, sub, right = chev) => `<a class="rowlink" href="${href}">${icon(name)}<span class="txt"><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span>${right}</a>`;
const host = u => { try { return new URL(u).hostname.replace("www.", ""); } catch (e) { return ""; } };
/* Lenker som starter med # åpner en side i appen, resten åpnes i ny fane */
const guideRow = ([t, u]) => u.startsWith("#")
  ? `<a class="rowlink" href="${u}">${icon("info", "", 18)}<span class="txt"><b>${t}</b><small>I appen</small></span>${chev}</a>`
  : `<a class="rowlink" href="${u}" target="_blank" rel="noopener">${icon("link", "web", 18)}<span class="txt"><b>${t}</b><small>${host(u)}</small></span>${chev}</a>`;
const tip = (title, body, name = "info", cls = "") => `<div class="tip ${cls}">${icon(name)}<div><b>${title}</b><div class="tipd">${body}</div></div></div>`;
const searchBox = (id, hint, label) => `<div class="search">${ic("search")}<input id="${id}" type="search" placeholder="${hint}" autocomplete="off" aria-label="${label}"></div>`;
const timeline = steps => `<ol class="tl">${steps.map(([t, d], i) => `<li><span class="n">${i + 1}</span><h4>${t}</h4>${d ? `<p>${d}</p>` : ""}</li>`).join("")}</ol>`;
const progress = f => `<div class="bar"><i style="width:${Math.round(f * 100)}%"></i></div>`;
const ampBadge = f => `<span class="amp" style="--fc:${f.color[1]}"><b>${f.n}</b><i>${f.a} A</i></span>`;
const causeButtons = ids => ids.map(id => `<a class="btn sm" href="${causeHref(id)}">${CAUSE[id].t}</a>`).join("");
const symptomTags = (ids, edit) => `<div class="mine">${ids.map(id => { const d = detailOf(id); return `<span>${SYM[id].t}<i>${levelName(id)}${d ? " · " + d[0] : ""}</i></span>`; }).join("")}${edit ? `<a class="btn sm ghost" href="#symptomer">Endre</a>` : ""}</div>`;
const toolRows = (tools = [], parts = [], from) => {
  if (!tools.length && !parts.length) return "";
  const row = t => `<div class="tpi"><span>${t}</span><button type="button" data-shop="${esc(t)}" data-from="${esc(from)}" class="${inShop(t) ? "in" : ""}">${inShop(t) ? "✓ På lista" : "+ Handleliste"}</button></div>`;
  return `<div class="tp">${tools.length ? `<h4>Verktøy</h4>${tools.map(row).join("")}` : ""}${parts.length ? `<h4>Deler og forbruk</h4>${parts.map(row).join("")}` : ""}</div>
    <div class="cta tight"><button type="button" class="btn sm" data-shopall>Legg alt i handlelista</button><a class="btn sm ghost" href="#handleliste">Åpne handlelista</a></div>`;
};

/* ---------- meny ---------- */
const NAV = [["hjem", "Hjem", "hjem"], ["symptomer", "Feilsøking", "symptomer"], ["bil", "Min bil", "bil"], ["mer", "Info", "mer"]];
const TAB = {hjem: "hjem", symptomer: "symptomer", resultat: "symptomer", arsak: "symptomer", bil: "bil", logg: "bil", backup: "bil", handleliste: "bil", reparasjoner: "bil"};
function drawNav(base) {
  const act = TAB[base] || "mer", n = st.sym.length;
  const cur = id => act === id ? 'aria-current="page"' : "";
  $("#bnav").innerHTML = NAV.map(([id, t, i]) => `<a href="#${id}" ${cur(id)}>${ic(i)}${t}${id === "symptomer" && n ? `<span class="badge">${n}</span>` : ""}</a>`).join("");
  $("#tnav").innerHTML = NAV.slice(1).map(([id, t]) => `<a href="#${id}" ${cur(id)}>${t}${id === "symptomer" && n ? ` · ${n}` : ""}</a>`).join("");
}
const stepper = cur => `<nav class="steps3" aria-label="Trinn">${[["symptomer", "Symptomer"], ["resultat", "Årsaker"]].map(([id, t], i) => { const done = cur !== id && i === 0 && st.sym.length; return `<a href="#${id}" ${cur === id ? 'aria-current="step"' : ""} class="${done ? "done" : ""}"><i>${done ? "✓" : i + 1}</i>${t}</a>`; }).join("")}</nav>`;

/* ---------- forsiden ---------- */
const V = {};
V.hjem = () => {
  const n = st.sym.length, oil = services()[0], eu = euDays(), p = st.profile, name = p.nick || p.model, best = n ? ranked()[0] : null, age = backupAge();
  const warn = [oil.state === "over" && ["Oljeskift forfalt", "#logg"], eu != null && eu < 0 && ["EU-kontroll forfalt", "#bil"]].filter(Boolean);
  const car = [name ? `<strong>${esc(name)}</strong>` : "Legg inn bilen din", !oil.none ? "olje " + oil.txt : curKm() ? nf(curKm()) + " km" : "", eu != null && eu >= 0 && eu < 60 ? (eu ? `EU-kontroll om ${eu} dager` : "EU-kontroll i dag") : ""].filter(Boolean).join(" · ");
  const tiles = [
    ["bil", "Min bil", "bil", "#3aa58a", "", car],
    ["mer", "Informasjons&shy;base", "mer", "#2f8fe0", "", `${CAUSES.length} feil, ${Object.keys(PARTS).length} deler, sikringer og momenter`],
    [n ? "resultat" : "symptomer", "Feilsøking", "symptomer", "var(--acc)", n ? `${n} valgt` : "", best ? `Passer best: <strong>${best.c.t}</strong>` : "Velg symptomene og få årsaker og tester"],
  ];
  return `<h1 class="sr">Roadster Diagnose</h1>${warn.map(([t, h]) => `<a class="warnpill" href="${h}">${ic("akutt", 16)} ${t}</a>`).join("")}
  <nav class="tiles" aria-label="Hovedvalg">${tiles.map(([h, t, i, c, b, s]) => `<a class="tile2" href="#${h}" style="--tc:${c}"><span class="ti">${ic(i)}</span><span class="tt"><b>${t}</b><small>${s}</small></span>${b ? `<em>${b}</em>` : ""}${chev}</a>`).join("")}</nav>
  ${needsBackup() ? `<a class="warnpill soft" href="#backup">${ic("backup", 16)} ${age == null ? "Ta en sikkerhetskopi av dataene dine" : `Sikkerhetskopien er ${age} dager gammel`}</a>` : ""}`;
};

/* ---------- symptomer ---------- */
const groupCount = g => g.items.filter(s => st.sym.includes(s.id)).length;
const groupSub = g => { const n = groupCount(g); return n ? `${n} av ${g.items.length} valgt` : `${g.items.length} symptomer`; };
const chip = s => {
  const on = st.sym.includes(s.id);
  const q = (label, buttons) => `<div class="q"><span class="lvq">${label}</span><div class="lv" role="group" aria-label="${label}">${buttons}</div></div>`;
  return `<div class="chip ${on ? "on" : ""}" data-s="${s.id}"><button type="button" class="ct" aria-pressed="${on}"><span class="box">${ic("check")}</span><span class="st">${s.t}</span></button>${on ? `<div class="qs">${
    q(s.q[0], s.q[1].map((t, i) => `<button type="button" data-lv="${i + 1}" aria-pressed="${levelOf(s.id) === i + 1}">${t}</button>`).join(""))}${
    s.det ? q(s.det[0], s.det[1].map(([t], i) => `<button type="button" data-dt="${i}" aria-pressed="${st.det[s.id] === i}">${t}</button>`).join("")) : ""}</div>` : ""}</div>`;
};
V.symptomer = () => `${stepper("symptomer")}<h1>Hva er galt?</h1>
  <p class="lead">Kryss av alt som passer. Jo mer du forteller, jo bedre treff.</p>
  ${searchBox("q", "Søk: røyk, gir, vått …", "Søk i symptomer")}
  <p class="none" id="qnone" hidden>Ingen symptomer passer. Prøv et kortere ord, eller åpne en kategori.</p>
  <div id="groups">${SYMPTOM_GROUPS.map(g => `<details class="group" id="g-${g.id}" style="--gc:${g.color}"><summary>${icon(g.id)}<span class="gt"><h3>${g.t}</h3><small class="gsub">${groupSub(g)}</small></span><span class="gcount" ${groupCount(g) ? "" : "hidden"}>${groupCount(g)}</span>${chev}</summary><div class="chips">${g.items.map(chip).join("")}</div></details>`).join("")}</div>
  <div class="selbar" id="selbar" hidden></div>`;
function drawSelbar() {
  const n = st.sym.length, el = $("#selbar"); if (!el) return;
  el.hidden = !n;
  el.innerHTML = `<span><b>${n}</b> valgt</span><span class="row"><button type="button" class="btn sm" data-clear>Tøm</button><a class="btn sm acc" href="#resultat">Se årsaker</a></span>`;
}
function filterSymptoms(q) {
  const ws = words(q); let any = false;
  document.querySelectorAll(".chip").forEach(c => c.hidden = !hasWords(SYM[c.dataset.s].find, ws));
  document.querySelectorAll(".group").forEach(g => {
    g.hidden = !g.querySelector(".chip:not([hidden])"); any = any || !g.hidden;
    if (ws.length) { if (g.dataset.was == null) g.dataset.was = g.open ? 1 : ""; g.open = !g.hidden; }
    else if (g.dataset.was != null) { g.open = !!g.dataset.was; delete g.dataset.was; }
  });
  $("#qnone").hidden = any;
}

/* ---------- årsaker ---------- */
const resultRow = o => {
  const s = o.test.state, colour = s === "funn" ? "var(--bad)" : s === "utelukket" ? "var(--mut)" : "var(--acc)";
  return `<a class="rowlink res ${s === "utelukket" ? "ruled" : ""}" href="${causeHref(o.c.id)}">
  <span class="ring" style="--p:${o.pct};--rc:${colour}"><span>${o.pct}</span></span>
  <span class="txt"><b>${o.c.t}</b><span class="meta"><strong>${o.label}</strong><span>${SYSTEMS[o.c.sys].t}</span><span class="diy ${o.c.diy}">${o.c.diy === "Verksted" ? "Verksted" : "Selv: " + o.c.diy.toLowerCase()}</span><span>${o.matched.length} av ${st.sym.length} symptomer</span>${s === "delvis" ? `<span>${o.test.ok}/${o.test.total} tester OK</span>` : ""}</span></span>${chev}</a>`;
};
const askMore = rank => {
  const ids = followUps(rank); if (!ids.length) return "";
  return `<section class="panel ask"><h3>Stemmer noe av dette også?</h3><p>Svarene skiller de øverste årsakene fra hverandre.</p>${ids.map(id => `<div class="askr"><span>${SYM[id].t}</span><button type="button" class="btn sm" data-yes="${id}">Ja</button><button type="button" class="btn sm ghost" data-no="${id}">Nei</button></div>`).join("")}</section>`;
};
V.resultat = () => {
  if (!st.sym.length) return `${stepper("resultat")}<h1>Årsaker</h1><div class="panel empty gap">${icon("symptomer")}<p>Du har ikke valgt noen symptomer ennå.</p><a class="btn acc" href="#symptomer">Velg symptomer</a></div>`;
  const r = ranked(), rows = a => a.length ? `<div class="panel rows gap">${a.map(resultRow).join("")}</div>` : "";
  const easy = r[0] && r[0].c.diy !== "Lett" ? r.slice(1, 4).find(o => o.c.diy === "Lett" && o.test.state !== "utelukket") : null;
  const left = st.sym.filter(id => !r.slice(0, 5).some(o => o.matched.includes(id)));
  const said = Object.keys(st.no).filter(id => SYM[id]);
  return `${stepper("resultat")}<h1>Mulige årsaker</h1>
  <p class="lead">Åpne den øverste og følg testene. Tallet viser hvor godt årsaken passer sammenlignet med den beste. Det er ikke en prosent sannsynlighet.</p>
  ${symptomTags(st.sym, true)}
  ${easy ? tip(`Sjekk «${easy.c.t}» tidlig`, "Den er lett å teste selv og kan utelukkes raskt.", "info", "gap") : ""}
  ${rows(r.slice(0, 3))}
  ${askMore(r)}
  ${said.length ? `<p class="fine">Du svarte nei på: ${said.map(id => SYM[id].t.toLowerCase()).join("; ")}. <button type="button" class="link" data-clearno>Angre svarene</button></p>` : ""}
  ${rows(r.slice(3, 8))}
  ${r.length > 8 ? `<details class="more"><summary class="btn sm">Vis ${r.length - 8} som passer dårligere</summary>${rows(r.slice(8))}</details>` : ""}
  ${left.length ? tip("Kan være mer enn én feil", `De fem øverste forklarer ikke: ${left.map(id => SYM[id].t.toLowerCase()).join("; ")}. Mange elektriske feil på en gang skyldes ofte vann.`, "info", "sec") : ""}`;
};

const stepItem = (c, s, i, nextI) => {
  const v = (st.tests[c.id] || {})[i], test = isTest(s), state = test ? v || "" : v ? "ok" : "";
  const btn = (val, cls, t) => `<button type="button" class="${cls}" data-v="${val}" aria-pressed="${v === val || (!test && !!v)}">${t}</button>`;
  return `<li class="${state}${i === nextI ? " next" : ""}"><span class="n">${state === "ok" ? ic("check", 18) : state === "fail" ? "!" : i + 1}</span><h4>${s[0]}${test ? "" : ` <em>Gjør dette</em>`}</h4><p>${s[1]}</p>
    <div class="seg" data-c="${c.id}" data-i="${i}" role="group" aria-label="${s[0]}">${test ? btn("ok", "k", "OK") + btn("fail", "f", "Fant feil") : btn("ok", "k", "Gjort")}</div></li>`;
};
V.arsak = arg => {
  const c = CAUSE[fromUrl(arg)]; if (!c) return V.nf();
  const t = st.tests[c.id] || {}, sys = SYSTEMS[c.sys], mine = Object.keys(c.s).filter(id => st.sym.includes(id));
  const done = Object.keys(t).length, status = testStatus(c), failI = c.steps.findIndex((s, i) => isTest(s) && t[i] === "fail");
  const nextI = done && failI < 0 ? c.steps.findIndex((s, i) => !t[i]) : -1;
  const codes = CODES.filter(x => x[2].includes(c.id)), disp = DISPLAY.filter(d => d.causes.includes(c.id)), sam = SAM_CONN.filter(k => k.causes.includes(c.id));
  const before = st.fixes.filter(f => f.cause === c.id).length, tools = toolRows(c.tools, c.parts, c.t);
  return `${st.sym.length ? back("resultat", "Årsaker") : back("feil", "Alle feil")}
  <div class="chead" style="--sc:${sys.color}">
    <div class="row"><span class="tag nodot sys">${ic(c.sys, 14)} ${sys.t}</span><span class="tag sev${c.sev}">${SEVERITY[c.sev]}</span></div>
    <h1>${c.t}</h1><p>${c.desc}</p>
    <div class="facts"><div><small>Gjør det selv</small>${c.diy}</div><div><small>Kostnad</small>${c.cost}${c.uk ? `<small class="under">Vanlig pris i England, ca. 13 kr per pund.</small>` : c.costNote ? `<small class="under">${c.costNote}</small>` : ""}</div>${c.km ? `<div><small>Typisk fra</small>ca. ${nf(c.km)} km</div>` : ""}</div>
  </div>
  ${failI >= 0 ? `<div class="found">${icon("akutt", "", 20)}<div><b>Funn i test ${failI + 1}: ${c.steps[failI][0]}</b><p>${c.fix} <a href="#losning" data-scroll="losning">Se løsningen ↓</a></p></div></div>` : status.state === "utelukket" ? `<div class="fix gap">${icon("check")}<div><b>Trolig utelukket</b><p>Alle testene er OK. ${st.sym.length ? `<a href="#resultat">Gå til neste årsak</a>` : ""}</p></div></div>` : ""}
  ${mine.length ? symptomTags(mine) : ""}
  ${c.fuses ? `<section class="sec"><h2>Sjekk sikringen først</h2><div class="panel rows flat">${c.fuses.map(n => `<div>${ampBadge(FUSE[n])}<span class="txt"><b>Nr. ${n}</b><small>${FUSE[n].t} · ${FUSE[n].color[0].toLowerCase()}</small></span></div>`).join("")}</div><p class="fine">Sikringene sitter i SAM. <a href="#sikringer">Se alle</a></p></section>` : ""}
  <section class="sec"><div class="hrow"><h2>Test steg for steg</h2><span>${done} av ${c.steps.length} merket</span></div>
  <ol class="tl">${c.steps.map((s, i) => stepItem(c, s, i, nextI)).join("")}</ol></section>
  <div class="fix" id="losning">${icon("forebygg")}<div><b>Løsning</b><p>${c.fix}</p></div></div>
  ${tools ? `<section class="sec"><h2>Verktøy og deler</h2>${tools}</section>` : ""}
  <div class="cta"><button type="button" class="btn acc" data-fixed="${c.id}">Jeg har fikset dette</button>${before ? `<a class="btn sm ghost" href="#reparasjoner">Fikset ${before} ${before > 1 ? "ganger" : "gang"} før</a>` : ""}</div>
  <section class="sec"><h2>Mine notater</h2><textarea class="inp" data-note="${c.id}" aria-label="Notater om ${esc(c.t)}" placeholder="F.eks. målte 12,1 V, pluggen var grønn, bestilt del …">${esc(st.notes[c.id])}</textarea><p class="fine" data-saved>Lagres automatisk.</p></section>
  ${sam.length ? `<a class="panel prof sec" href="#sam">${icon("el")}<span class="txt"><b>Sjekk SAM-kontaktene</b><small>${sam.map(k => k.id).join(", ")}</small></span>${chev}</a>` : ""}
  <section class="sec"><h2>Guider og videoer</h2><div class="panel rows">${c.links.map(guideRow).join("")}
    <a class="rowlink" href="https://www.youtube.com/results?search_query=${encodeURIComponent(c.yt)}" target="_blank" rel="noopener">${icon("play", "yt", 18)}<span class="txt"><b>Finn videoer på YouTube</b><small>Søk: «${c.yt}»</small></span>${chev}</a>
  </div><p class="fine">Sidene er mest på engelsk. Noen guider hos Evilution krever medlemskap.</p></section>
  ${disp.length ? `<section class="sec"><h2>Displaymeldinger</h2><div class="panel rows flat">${disp.map(d => `<div><span class="disp small">${d.code}</span><span class="txt">${d.t}</span></div>`).join("")}</div></section>` : ""}
  ${codes.length ? `<section class="sec"><h2>Relaterte koder</h2><div class="codes">${codes.map(x => `<span class="code">${x[0]}</span>`).join("")}</div></section>` : ""}
  ${done ? `<div class="cta"><button type="button" class="btn sm" data-resettests="${c.id}">Nullstill testene</button></div>` : ""}`;
};

/* ---------- min bil ---------- */
V.bil = () => {
  const p = st.profile, oil = services()[0], eu = euDays(), age = backupAge(), spent = spentTotal(), n = st.log.length + st.fixes.length, open = st.shop.filter(x => !x.done).length;
  const opt = (list, v) => ["", ...list].map(x => `<option value="${x}" ${v === x ? "selected" : ""}>${x || "Velg"}</option>`).join("");
  const inp = (id, key, label, attr = "") => `<div><label class="f" for="${id}">${label}</label><input class="inp" id="${id}" data-p="${key}" value="${esc(p[key])}" ${attr}></div>`;
  return `<h1>${p.nick ? esc(p.nick) : "Min bil"}</h1>${p.reg ? `<span class="plate">${esc(p.reg.toUpperCase())}</span>` : ""}<p class="lead">${[p.model, p.power, p.year].filter(Boolean).map(esc).join(" · ") || "Alt om bilen din samlet. Lagres bare på denne enheten."}</p>
  <div class="stage ${st.photo ? "has-photo" : ""}" style="--car:${carColor()}">${st.photo ? `<img class="photo" src="${st.photo}" alt="Bilde av bilen din">` : carSvg()}
    <div class="tray" role="group" aria-label="Bilens utseende">${st.photo ? "" : `<span>Farge</span>${COLORS.map(([t, c]) => `<button type="button" class="sw" data-col="${c}" title="${t}" aria-label="${t}" aria-pressed="${carColor() === c}" style="--c:${c}"></button>`).join("")}<label class="sw cust" title="Egen farge" aria-label="Velg egen farge"><input type="color" id="colpick" value="${carColor()}"></label>`}<label class="camb">${ic("cam", 16)} ${st.photo ? "Bytt bilde" : "Bruk eget bilde"}<input type="file" accept="image/*" id="photoin" aria-label="Velg bilde av bilen"></label>${st.photo ? `<button type="button" class="camb" data-photorm>Fjern</button>` : ""}</div>
  </div>
  <div class="kstats">
    <a href="#bil" data-scroll="pk"><small>Kilometer</small><b>${curKm() ? nf(curKm()) : "–"}</b><i>${curKm() ? "Trykk for å oppdatere" : "Legg inn under"}</i></a>
    <a href="#logg" class="${oil.state}"><small>Oljeskift</small><b>${oil.none ? "–" : oil.txt.split(" · ")[0] || "–"}</b><i>${oil.none ? "Før inn i serviceloggen" : "sist " + showDate(oil.last.date)}</i></a>
    <a href="#bil" data-scroll="pe" class="${eu == null ? "" : eu < 0 ? "over" : eu < 60 ? "soon" : ""}"><small>EU-kontroll</small><b>${eu == null ? "–" : eu < 0 ? `${-eu} dager over` : eu === 0 ? "I dag" : `${nf(eu)} dager`}</b><i>${eu == null ? "Legg inn frist" : showDate(p.eu)}</i></a>
    <a href="#reparasjoner"><small>Brukt på bilen</small><b>${spent ? nf(spent) + " kr" : "–"}</b><i>${n} ${n === 1 ? "oppføring" : "oppføringer"}</i></a>
  </div>
  ${needsBackup() ? `<a class="tip sec" href="#backup">${icon("backup")}<div><b>${age == null ? "Du har ingen sikkerhetskopi" : `Siste sikkerhetskopi er ${age} dager gammel`}</b><div class="tipd">Dataene ligger bare på denne enheten. Lagre en kopi som fil.</div></div></a>` : ""}
  <section class="sec"><h2>Om bilen</h2><div class="panel pad"><div class="form">
    ${inp("pnk", "nick", "Kallenavn", 'placeholder="F.eks. Appelsinen" maxlength="30"')}
    ${inp("prg", "reg", "Registreringsnummer", 'placeholder="AB 12345" maxlength="10" autocapitalize="characters"')}
    <div><label class="f" for="pm">Karosseri</label><select class="inp" id="pm" data-p="model">${opt(["Roadster", "Roadster-coupé"], p.model)}</select></div>
    <div><label class="f" for="pp">Motor</label><select class="inp" id="pp" data-p="power">${opt(["61 hk", "82 hk", "Brabus 101 hk"], p.power)}</select></div>
    ${inp("py", "year", "Årsmodell", 'inputmode="numeric" maxlength="4" placeholder="2004"')}
    ${inp("pk", "km", "Kilometerstand", 'inputmode="numeric" placeholder="120 000"')}
    ${inp("pe", "eu", "Frist for EU-kontroll", 'type="date"')}
  </div>
  <p class="fine"><a href="https://www.vegvesen.no/kjoretoy/eie-og-vedlikeholde/eu-kontroll/nar-kan-du-ta-eu-kontroll" target="_blank" rel="noopener">Finn fristen hos Statens vegvesen</a></p>
  <label class="f" for="pn">Notater om historikk og ombygginger</label><textarea class="inp" id="pn" data-p="notes">${esc(p.notes)}</textarea>
  <p class="fine" data-saved>Lagres automatisk.</p></div></section>
  <section class="sec"><div class="panel rows">
    ${linkRow("#logg", "logg", "Servicelogg", oil.none ? "Før inn service og se når neste oljeskift er" : "Oljeskift " + oil.txt)}
    ${linkRow("#reparasjoner", "forebygg", "Reparasjonslogg", st.fixes.length ? `${st.fixes.length} lagret` : "Hva var feil, og hva løste det")}
    ${linkRow("#handleliste", "rapport", "Handleliste", st.shop.length ? (open ? `${open} igjen å skaffe` : "Alt er skaffet") : "Verktøy og deler du trenger")}
    ${linkRow("#backup", "backup", "Sikkerhetskopi", age == null ? "Ikke tatt ennå" : age === 0 ? "Tatt i dag" : `Sist for ${age} ${age === 1 ? "dag" : "dager"} siden`)}
  </div></section>`;
};

const entryButtons = (kind, id) => `<span class="ebtn"><button type="button" class="x" data-edit="${kind}" data-id="${esc(id)}" aria-label="Rediger">${ic("penn", 16)}</button><button type="button" class="x" data-del="${kind}" data-id="${esc(id)}" aria-label="Slett">×</button></span>`;
const formButtons = kind => `<div class="cta tight"><button class="btn acc" type="submit">${editing[kind] ? "Lagre endringen" : "Legg til"}</button>${editing[kind] ? `<button type="button" class="btn ghost" data-canceledit>Avbryt</button>` : ""}<span class="fmsg" role="status"></span></div>`;
V.logg = () => {
  const L = [...st.log].sort((a, b) => b.date.localeCompare(a.date) || b.km - a.km), total = sum(st.log, l => +l.cost || 0);
  return `${back("bil", "Min bil")}<h1>Servicelogg</h1><p class="lead">Før inn det som blir gjort, så regner appen ut når neste service er.</p>
  <section class="sec"><h2>Neste service</h2><div class="panel rows flat">${services().map(d => `<div class="due ${d.state}"><span class="txt"><b>${d.name}</b><small>${d.none ? "Ikke registrert ennå" : `${d.txt} · sist ${showDate(d.last.date)}`}</small></span>${d.none ? "" : progress(d.used)}</div>`).join("")}</div>
  <p class="fine">Olje: ca. hver 11 000 km eller årlig. De andre intervallene er tommelfingerregler. Følg serviceheftet.</p></section>
  <section class="sec" id="form"><h2>${editing.log ? "Rediger oppføring" : "Ny oppføring"}</h2><form class="panel pad" id="logform"><div class="form">
    <div><label class="f" for="ld">Dato</label><input class="inp" id="ld" type="date" value="${field("ld", today())}" required></div>
    <div><label class="f" for="lk">Kilometerstand</label><input class="inp" id="lk" inputmode="numeric" value="${field("lk")}" placeholder="${curKm() ? nf(curKm()) : "120 000"}"></div>
    <div><label class="f" for="lt">Hva ble gjort</label><select class="inp" id="lt">${SERVICE_TYPES.map(t => `<option ${draft.lt === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <div><label class="f" for="lc">Kostnad (kr)</label><input class="inp" id="lc" inputmode="decimal" value="${field("lc")}" placeholder="0"></div>
    <div class="wide"><label class="f" for="ln">Notat</label><input class="inp" id="ln" value="${field("ln")}" placeholder="F.eks. verksted, deler, olje brukt"></div>
  </div>${formButtons("log")}</form></section>
  <section class="sec"><div class="hrow"><h2>Historikk</h2>${total ? `<span>Totalt ${nf(total)} kr</span>` : ""}</div>
  ${L.length ? `<div class="panel rows flat">${L.map(l => `<div class="logrow"><span class="txt"><b>${esc(l.type)} <em>${[showDate(l.date), l.km && nf(+l.km) + " km", l.cost && nf(+l.cost) + " kr"].filter(Boolean).join(" · ")}</em></b>${l.note ? `<small>${esc(l.note)}</small>` : ""}</span>${entryButtons("log", l.id)}</div>`).join("")}</div>` : `<div class="panel empty"><p>Ingen oppføringer ennå.</p></div>`}</section>`;
};
const canReset = id => !!CAUSE[id] && !editing.fix && (!!st.tests[id] || Object.keys(CAUSE[id].s).some(s => st.sym.includes(s)));
V.reparasjoner = () => {
  const L = [...st.fixes].sort((a, b) => b.date.localeCompare(a.date)), total = sum(st.fixes, f => +f.cost || 0);
  const old = editing.fix && st.fixes.find(f => f.id === editing.fix);
  return `${back("bil", "Min bil")}<h1>Reparasjonslogg</h1><p class="lead">Hva var feil, og hva løste det? Da vet du det neste gang.</p>
  <section class="sec" id="form"><h2>${old ? "Rediger reparasjon" : "Ny reparasjon"}</h2><form class="panel pad" id="fixform"><div class="form">
    <div><label class="f" for="fd">Dato</label><input class="inp" id="fd" type="date" value="${field("fd", today())}" required></div>
    <div><label class="f" for="fc">Feil</label><select class="inp" id="fc"><option value="">Annet / egen beskrivelse</option>${[...CAUSES].sort((a, b) => a.t.localeCompare(b.t, "nb")).map(c => `<option value="${c.id}" ${draft.fc === c.id ? "selected" : ""}>${c.t}</option>`).join("")}</select></div>
    <div><label class="f" for="fk">Kostnad (kr)</label><input class="inp" id="fk" inputmode="decimal" value="${field("fk")}" placeholder="0"></div>
    <div class="wide"><label class="f" for="ft">Hva var problemet?</label><input class="inp" id="ft" value="${field("ft")}" placeholder="F.eks. tre streker etter regn"></div>
    <div class="wide"><label class="f" for="fx">Hva løste det?</label><textarea class="inp" id="fx" placeholder="F.eks. renset pluggen til girmotoren og byttet bremselyspære">${field("fx")}</textarea></div>
    <div class="wide"><label class="f" for="fp">Deler brukt</label><input class="inp" id="fp" value="${field("fp")}" placeholder="F.eks. E-klips, 2 slangeklemmer"></div>
    <div class="wide"><label class="f" for="fi">Bilder (opptil 3)</label><input class="inp file" id="fi" type="file" accept="image/*" multiple></div>
  </div>
  ${old && old.photos.length ? `<label class="check inline"><input type="checkbox" id="frm" ${draft.frm ? "checked" : ""}><span>Fjern de ${old.photos.length} bildene som ligger der</span></label>` : ""}
  <label class="check inline" id="resetbox" ${canReset(draft.fc) ? "" : "hidden"}><input type="checkbox" id="frs" ${draft.frs === false ? "" : "checked"}><span>Fjern symptomene og testene for denne feilen</span></label>
  ${formButtons("fix")}</form></section>
  <section class="sec"><div class="hrow"><h2>Tidligere reparasjoner</h2>${total ? `<span>Totalt ${nf(total)} kr</span>` : ""}</div>
  ${L.length ? L.map(f => { const c = CAUSE[f.cause]; return `<div class="panel fixcard"><div class="fixtop"><div><b>${esc(f.title || (c ? c.t : "Reparasjon"))}</b><small>${[showDate(f.date), f.cost && nf(+f.cost) + " kr", c && f.title && c.t].filter(Boolean).join(" · ")}</small></div>${entryButtons("fix", f.id)}</div>
    ${f.fix ? `<p><b>Løsning:</b> ${esc(f.fix)}</p>` : ""}${f.parts ? `<p><b>Deler:</b> ${esc(f.parts)}</p>` : ""}
    ${f.photos.length ? `<div class="ph">${f.photos.map(s => `<img src="${s}" alt="Bilde fra reparasjonen">`).join("")}</div>` : ""}
    ${c ? `<a class="more" href="${causeHref(c.id)}">Åpne feilen →</a>` : ""}</div>`; }).join("") : `<div class="panel empty"><p>Ingen reparasjoner ennå.</p></div>`}</section>`;
};
V.handleliste = () => {
  const groups = {}; st.shop.forEach((x, i) => (groups[x.from] = groups[x.from] || []).push([x, i]));
  const done = st.shop.filter(x => x.done).length;
  return `${back("bil", "Min bil")}<h1>Handleliste</h1><p class="lead">Verktøy og deler du har lagt til. Kryss av det du har.</p>
  <form id="shopform" class="search">${ic("rapport")}<input id="shopin" value="${field("shopin")}" placeholder="Legg til noe selv …" autocomplete="off" aria-label="Legg til i handlelista"><button class="btn sm acc" type="submit">Legg til</button></form>
  ${st.shop.length ? Object.entries(groups).map(([g, items]) => `<section class="sec"><h3>${esc(g)}</h3><div class="panel rows flat">${items.map(([x, i]) => `<label class="check ${x.done ? "done" : ""}"><input type="checkbox" data-shopdone="${i}" ${x.done ? "checked" : ""}><span>${esc(x.t)}</span></label>`).join("")}</div></section>`).join("")
    + `<div class="cta">${done ? `<button type="button" class="btn sm" data-shoprm>Fjern ${done} avkrysset</button>` : ""}<button type="button" class="btn sm ghost" data-shopcopy>Kopier lista</button><button type="button" class="btn sm ghost" data-arm="shopclear">Tøm lista</button></div>`
    : `<div class="panel empty gap"><p>Lista er tom. Trykk «+ Handleliste» på en feil eller en del.</p></div>`}`;
};
V.backup = () => `${back("bil", "Min bil")}<h1>Sikkerhetskopi</h1>
  <p class="lead">Alt ligger bare på denne enheten. Med en kopi får du alt tilbake på en ny telefon, eller hvis noe forsvinner.</p>
  <section class="sec"><h2>Lagre som fil</h2><p class="under">Anbefalt. Legg filen i Filer eller iCloud. ${st.lastBackup ? `Sist lagret ${showDate(st.lastBackup)}.` : "Du har ikke tatt noen kopi ennå."}</p>
  <div class="cta tight"><button type="button" class="btn acc" data-bkfile>${ic("backup", 18)} Lagre sikkerhetskopi</button><label class="btn">Gjenopprett fra fil<input type="file" id="bkin" accept=".json,application/json,text/plain" class="sr"></label></div><p class="fine" id="bkm" role="status"></p></section>
  <section class="sec"><h2>Plass brukt</h2>${progress(Math.min(1, usedMb() / 5))}<p class="fine">${usedMb().toLocaleString("nb-NO", {maximumFractionDigits: 1})} MB av omtrent 5 MB. Bilder tar mest.</p></section>
  <section class="sec"><h2>Eller som tekst</h2><textarea class="inp mono" id="exp" readonly aria-label="Sikkerhetskopi som tekst">${esc(JSON.stringify(st))}</textarea>
  <div class="cta tight"><button type="button" class="btn" data-expcopy>Kopier teksten</button></div></section>
  <section class="sec"><h2>Gjenopprett fra tekst</h2><textarea class="inp mono" id="imp" aria-label="Lim inn sikkerhetskopi" placeholder="Lim inn sikkerhetskopien her"></textarea>
  <div class="cta tight"><button type="button" class="btn" data-arm="import">Gjenopprett</button><span class="fmsg" id="impm" role="status"></span></div></section>`;

/* ---------- informasjonsbasen ---------- */
const MENU = [["feil", "Alle kjente feil", `${CAUSES.length} feil med tester og løsninger`, "forebygg"], ["sikringer", "Sikringer", "Nummer, ampere og hva de mater", "sikring"], ["innsiden", "Innsiden av bilen", "Dashbord, radio, SAM og mer", "bil"], ["motorrom", "Motorrommet", "Turbo, tennspoler, plugger og intercooler", "motor"], ["under", "Under bilen", "Batteri, ABS, clutch-aktuator, bremser og eksos", "understell"], ["sam", "SAM-enheten", "Kontaktene og hva de styrer", "el"], ["display", "Display og varsellys", "Tre streker, én strek, nøkkelsymbol …", "display"], ["koder", "Feilkoder", "Søk i OBD-koder", "koder"], ["momenter", "Momenter og væsker", "Olje, kjølevæske og tiltrekkingsmomenter", "spesifikasjoner"], ["paerer", "Pærer", "Riktig type til hvert lys", "lys"], ["spesifikasjoner", "Spesifikasjoner", "Dekk, batteri og hvor ting sitter", "spesifikasjoner"], ["sjekklister", "Sjekklister", "Bruktbil, sesongstart, vinterlagring og EU-kontroll", "sjekklister"], ["kilder", "Kilder og om appen", "Hvor informasjonen kommer fra", "kilder"]];
V.mer = () => `<h1>Informasjonsbase</h1><p class="lead">Slå opp feil, deler, lamper, koder og tall uten å starte en feilsøking.</p>
  ${searchBox("gq", "Søk i alt: sikring, olje, P0300 …", "Søk i informasjonsbasen")}
  <div class="gres" id="gres" aria-live="polite"></div>
  <div class="panel rows gap" id="menu">${MENU.map(([h, t, d, i]) => linkRow("#" + h, i, t, d)).join("")}</div>`;

let searchIndex;
const SCENE = {innsiden: ["Innsiden", "bil"], motorrom: ["Motorrommet", "motor"], under: ["Under bilen", "understell"]};
function getIndex() {
  if (searchIndex) return searchIndex;
  const item = (k, i, h, t, d, extra = "") => ({k, i, h, t, d: d || "", find: `${t} ${d || ""} ${extra}`.toLowerCase(), title: t.toLowerCase()});
  return searchIndex = [
    ...CAUSES.map(c => item("Feil", c.sys, causeHref(c.id), c.t, `${SYSTEMS[c.sys].t} · ${SEVERITY[c.sev]}`, `${c.desc} ${c.fix}`)),
    ...Object.values(SYM).map(s => Object.assign(item("Symptomer", "symptomer", "#symptomer", s.t, s.g.t, s.ord), {sym: s.id})),
    ...FUSES.map(([n, t, a]) => item("Sikringer", "sikring", "#sikringer", `Sikring ${n}`, `${t} · ${a} A`)),
    ...Object.values(PARTS).map(c => item("Deler", SCENE[c.scene][1], `#${c.scene}-${c.id}`, c.t, `${SCENE[c.scene][0]} · ${c.loc}`, `${c.d} ${c.issues.map(i => i[0]).join(" ")}`)),
    ...FLUIDS.map(([t, d]) => item("Tall og momenter", "spesifikasjoner", "#momenter", t, d)),
    ...TORQUES.flatMap(([g, rows]) => rows.map(([t, v, n]) => item("Tall og momenter", "spesifikasjoner", "#momenter", t, v + (n ? " · " + n : ""), g + " moment"))),
    ...SPECS.map(([t, d]) => item("Tall og momenter", "spesifikasjoner", "#spesifikasjoner", t, d)),
    ...BULBS.map(([t, v]) => item("Pærer", "lys", "#paerer", t, v, "pære")),
    ...DISPLAY.map(d => item("Display og koder", "display", "#display", `${d.code} ${d.t}`, d.m)),
    ...CODES.map(([c, t, cs]) => item("Display og koder", "koder", cs.length ? causeHref(cs[0]) : "#koder", `${c} ${t}`, cs.length ? "Se " + CAUSE[cs[0]].t : "")),
    ...SAM_CONN.map(s => item("SAM", "el", "#sam", "Kontakt " + s.id, s.d)),
    ...CHECKLISTS.map(l => item("Sjekklister", l.id, "#liste-" + l.id, l.t, l.d, l.items.join(" "))),
  ];
}
/* Utheving på ren tekst: del opp først, escape hver bit etterpå */
const highlight = (s, ws) => {
  const long = ws.filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return long.length ? s.split(new RegExp(`(${long.join("|")})`, "i")).map((p, i) => i % 2 ? `<mark>${esc(p)}</mark>` : esc(p)).join("") : esc(s);
};
function globalSearch(q) {
  const ws = words(q), out = $("#gres"); $("#menu").hidden = !!ws.length;
  if (!ws.length) { out.innerHTML = ""; return; }
  const hits = getIndex().filter(o => hasWords(o.find, ws)).map(o => [o, sum(ws, w => o.title.startsWith(w) ? 4 : o.title.includes(w) ? 3 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  if (!hits.length) { out.innerHTML = `<p class="none">Ingen treff på «${esc(q)}». Prøv et annet ord, for eksempel olje, sikring eller clutch.</p>`; return; }
  const groups = {}; hits.forEach(o => (groups[o.k] = groups[o.k] || []).push(o));
  out.innerHTML = Object.entries(groups).map(([k, L]) => `<h3>${k} <span>${L.length}</span></h3><div class="panel rows">${L.slice(0, 8).map(o => `<a class="rowlink" href="${o.h}" ${o.sym ? `data-gosym="${o.sym}"` : ""}>${icon(o.i, "", 20)}<span class="txt"><b>${highlight(o.t, ws)}</b>${o.d ? `<small>${highlight(o.d.length > 110 ? o.d.slice(0, 108) + "…" : o.d, ws)}</small>` : ""}</span>${chev}</a>`).join("")}</div>${L.length > 8 ? `<p class="fine">${L.length - 8} til. Skriv mer for å snevre inn.</p>` : ""}`).join("");
}

V.feil = () => `${backInfo}<h1>Alle kjente feil</h1><p class="lead">Gruppert etter system. Fargen viser hvor alvorlig feilen er.</p>
  ${searchBox("fq", "Søk: clutch, lekkasje …", "Søk i feil")}<div id="flist">${causeList("")}</div>`;
const causeList = q => {
  const ws = words(q);
  return Object.entries(SYSTEMS).map(([id, s]) => {
    const list = CAUSES.filter(c => c.sys === id && hasWords(`${c.t} ${c.desc}`.toLowerCase(), ws));
    return list.length ? `<section class="sysg" style="--sc:${s.color}"><header>${icon(id, "sm", 18)}<h3>${s.t}</h3></header><div class="panel rows flat">${list.map(c => `<a class="rowlink" href="${causeHref(c.id)}"><span class="txt"><b>${c.t}</b></span><span class="tag sev${c.sev}">${SEVERITY[c.sev]}</span></a>`).join("")}</div></section>` : "";
  }).join("") || `<p class="none">Ingen treff.</p>`;
};

V.sikringer = () => `${backInfo}<h1>Sikringer</h1><p class="lead">Alle sitter i SAM, øverst i førerens fotbrønn. Skru av tenningen før du trekker en sikring.</p>
  ${searchBox("sq", "Søk: vifte, horn, 30 …", "Søk i sikringer")}<div class="panel rows flat gap" id="slist">${fuseList("")}</div>
  ${tip("Bytt bare til samme størrelse", "En større sikring kan gi brann i ledningene. Ryker den nye med en gang, er det en kortslutning.", "akutt", "sec")}
  <section class="sec"><div class="panel rows">${guideRow(["Sikringsoversikt (Evilution)", "https://evilution.co.uk/mod/roadster-fuse-layout.htm"])}${guideRow(["SAM-enheten og kontaktene", "#sam"])}</div>
  <p class="fine">Kontrollert mot instruksjonsboka. Boka oppgir 30 A for taket (29), mens Evilution og fq101 oppgir 25 A. Se hva som sitter i bilen.</p></section>`;
const fuseList = q => {
  const ws = words(q), byNo = /^\d+$/.test(q.trim());
  const rows = Object.values(FUSE).filter(f => byNo ? String(f.n).startsWith(q.trim()) : hasWords(`${f.t} ${f.a} a ${f.color[0]}`.toLowerCase(), ws));
  return rows.map(f => { const cs = CAUSES.filter(c => c.fuses && c.fuses.includes(f.n)); return `<div class="drow">${ampBadge(f)}<span class="txt"><b>${f.t}</b><small>Nr. ${f.n} · ${f.color[0].toLowerCase()}</small>${cs.length ? `<span class="acts">${causeButtons(cs.map(c => c.id))}</span>` : ""}</span></div>`; }).join("") || `<div class="none">Ingen treff.</div>`;
};
V.paerer = () => `${backInfo}<h1>Pærer</h1><p class="lead">Se på pæra som sitter i før du kjøper ny. Katalogene er uenige om noen av dem.</p>
  <div class="panel gap"><table class="tbl"><tbody>${BULBS.map(([t, v, n, note]) => `<tr><td><b>${t}</b><small>${n} stk${note ? ` · ${note}` : ""}</small></td><td>${v}</td></tr>`).join("")}</tbody></table></div>
  ${tip("Unngå LED i bremselysene", "Girkassa bruker bremselyssignalet. LED-pærer kan gi tre streker og girfeil.", "lys", "sec")}
  <section class="sec"><div class="panel rows">${guideRow(["Pæreliste for 452 (Evilution)", "https://evilution.co.uk/mod/452-roadster-bulb-list.htm"])}</div></section>`;
V.display = () => `${backInfo}<h1>Display og varsellys</h1><p class="lead">Hva prøver bilen å si deg?</p>
  <div class="panel rows flat gap">${DISPLAY.map(d => `<div class="drow"><span class="disp ${d.code.length > 6 ? "tightd" : ""}">${d.code}</span><span class="txt"><b>${d.t}</b><small>${d.m}</small>${d.sym.length || d.causes.length ? `<span class="acts">${d.sym.map(s => st.sym.includes(s) ? `<a class="btn sm" href="#resultat">✓ Lagt til, se årsaker</a>` : `<button type="button" class="btn sm acc" data-add="${s}">Legg til symptom</button>`).join("")}${causeButtons(d.causes)}</span>` : ""}</span></div>`).join("")}</div>`;
V.koder = () => `${backInfo}<h1>Feilkoder</h1><p class="lead">smart brukte mange egne koder, så de vanlige forklaringene er bare et hint. Merkede koder er kjent på 450 og Roadster.</p>
  ${searchBox("cq", "Skriv kode, f.eks. P0300", "Søk i koder")}<div class="panel rows flat gap" id="clist">${codeList("")}</div>
  <p class="fine">En vanlig OBD-leser må støtte K-line og leser bare motorstyringen. Girkasse, SAM og ABS krever MB Star.</p>`;
const codeList = q => {
  const ws = words(q), rows = CODES.filter(([c, t]) => hasWords(`${c} ${t}`.toLowerCase(), ws));
  return rows.map(([c, t, cs, n]) => `<div class="drow"><span class="code wide">${c}</span><span class="txt"><b class="reg">${t}</b>${n ? `<small class="hot">${n}</small>` : ""}${cs.length ? `<span class="acts">${causeButtons(cs)}</span>` : ""}</span></div>`).join("") || `<div class="none">Ingen treff på «${esc(q)}». Bruk symptomene, eller få bilen lest med MB Star.</div>`;
};
V.spesifikasjoner = () => `${backInfo}<h1>Spesifikasjoner</h1><p class="lead">Nøkkeltall og hvor ting sitter. Kontroller mot instruksjonsboka.</p>
  <div class="panel rows flat gap">${SPECS.map(([k, v]) => `<div class="kv"><b>${k}</b><span>${v}</span></div>`).join("")}</div>`;
V.momenter = () => `${backInfo}<h1>Momenter og væsker</h1><p class="lead">Tall for 452. Kontroller mot verkstedhåndbok før du skrur på motor, bremser og styring.</p>
  <section class="sec"><h2>Væsker</h2><div class="panel"><table class="tbl"><tbody>${FLUIDS.map(([k, v, s]) => `<tr><td><b>${k}</b><small>${v}</small>${s ? `<small class="src">Kilde: ${s}</small>` : ""}</td></tr>`).join("")}</tbody></table></div></section>
  ${TORQUES.map(([g, rows]) => `<section class="sec"><h2>${g}</h2><div class="panel"><table class="tbl"><tbody>${rows.map(([k, v, n, s]) => `<tr><td><b>${k}</b>${n ? `<small>${n}</small>` : ""}${s ? `<small class="src">Kilde: ${s}</small>` : ""}</td><td>${v.replace(/ (Nm|\+)/g, "\u00a0$1")}</td></tr>`).join("")}</tbody></table></div></section>`).join("")}
  <p class="fine">Kilde er fq101 der ikke annet står. «12 Nm, så 9 Nm» betyr første og endelig tiltrekking.</p>
  ${tip("Bunnpluggen", "Den sitter i myke aluminiumsgjenger som lett ødelegges, og bunnpanna kan sprekke. Mange suger derfor ut oljen gjennom peilepinnerøret.", "info", "sec")}
  <section class="sec"><div class="panel rows">${guideRow(["Full momenttabell (fq101)", "https://fq101.co.uk/data-a-reference/50-tightening-torques"])}${guideRow(["Hjulbolter, alle modeller (Evilution)", "https://www.evilution.co.uk/?p=19026"])}</div></section>`;

const checked = l => Object.values(st.lists[l.id] || {}).filter(Boolean).length;
V.sjekklister = () => `${backInfo}<h1>Sjekklister</h1><p class="lead">Kryss av underveis. Appen husker hvor langt du har kommet.</p>
  <div class="panel rows gap">${CHECKLISTS.map(l => linkRow("#liste-" + l.id, l.id, l.t, l.d, `<span class="ring sm" style="--p:${checked(l) / l.items.length * 100}"><span>${checked(l)}/${l.items.length}</span></span>`)).join("")}</div>`;
V.liste = id => {
  const l = CHECKLISTS.find(x => x.id === id); if (!l) return V.nf();
  const s = st.lists[l.id] || {}, d = checked(l);
  return `${back("sjekklister", "Sjekklister")}<h1>${l.t}</h1><p class="lead">${l.d}</p>
  <div class="barrow">${progress(d / l.items.length)}<span>${d} av ${l.items.length}</span></div>
  <div class="panel rows flat">${l.items.map((t, i) => `<label class="check ${s[i] ? "done" : ""}"><input type="checkbox" data-l="${l.id}" data-i="${i}" ${s[i] ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>
  ${l.note ? `<p class="fine">${l.note}</p>` : ""}
  ${d ? `<div class="cta"><button type="button" class="btn sm" data-resetlist="${l.id}">Nullstill listen</button></div>` : ""}`;
};
V.kilder = () => `${backInfo}<h1>Kilder og om appen</h1>
  <p class="lead">Uoffisiell hjelpeapp for smart roadster (452), ikke tilknyttet smart eller Mercedes-Benz. Informasjonen er samlet fra entusiastsider, kjøpsguider, instruksjonsboka og britisk kontrollstatistikk. Bremser, styring og airbag bør sjekkes av verksted.</p>
  <div class="panel rows gap">${SOURCES.map(guideRow).join("")}</div>
  <section class="sec"><h2>Dine data</h2><p class="under">Alt lagres lokalt i nettleseren.</p><button type="button" class="btn sm" data-arm="wipe">Slett alle data</button></section>`;

/* ---------- SAM ---------- */
const SAM_KIND = {"Strøm": "Strømkontakt", "Signal": "Signalkontakt", "Hovedstrøm": "Hovedstrøm fra batteriet", "Ekstra": "Ekstra sikringsplasser"};
V.sam = () => `${backInfo}<h1>SAM-enheten</h1>
  <p class="lead">SAM er bilens sikringsboks og elektroniske sentral. Den styrer nesten alt elektrisk og sitter under dashbordet på førersiden.</p>
  <section class="sec"><div class="samfig">${samSvg()}<div class="legend">${Object.entries(SAMCOL).map(([k, c]) => `<span><i style="background:${c}"></i>${k}</span>`).join("")}</div>
    <p class="fine">Sett bakfra, der pluggene sitter. Den stiplede firkanten er sikringsfeltet. R-plassene sitter på siden og er ikke tegnet. Trykk på en kontakt for å lese mer.</p></div></section>
  <section class="sec"><div class="panel rows">${linkRow("#sikringer", "sikring", "Alle sikringene", "Nummer, ampere og hva de mater")}${[["Full pin-tabell med diagram (fq101)", "https://fq101.co.uk/how-to-guides/roadster/electrical/395-roadster-sam-wiring"], ["Oversikt som PDF til utskrift (fq101)", "https://fq101.co.uk/images/452/reference/SAM.pdf"], ["Pin-oversikt (Evilution)", "https://evilution.co.uk/mod/roadster-sam-unit-pin-out.htm"]].map(guideRow).join("")}</div></section>
  <section class="sec"><h2>Kontaktene</h2>${SAM_CONN.map(c => `<div class="panel pad conn" id="c-${c.id}"><div class="head"><span class="pin" style="background:${SAMCOL[c.kind]}">${c.id}</span><span class="txt"><b>${SAM_KIND[c.kind]}</b><small>${c.pins} ${c.pins === 1 ? "pinne" : "plasser"}</small></span></div>
    <p>${c.d}</p>${c.note ? `<p><b>Merk:</b> ${c.note}</p>` : ""}${c.causes.length ? `<div class="acts">${causeButtons(c.causes)}</div>` : ""}</div>`).join("")}</section>
  <section class="sec"><h2>Slik kommer du til</h2>${timeline([["Koble fra batteriet", "Ta minuspolen først. Batteriet ligger under foringen i frontbagasjerommet."], ["Senk SAM-en", "Dra i utløserhåndtaket så enheten vipper ned foran. Skyv toppen oppover til den slipper hengselet. Rattet er i veien, så ta det rolig."], ["Løsne pluggene", "Ta et bilde først. Hver plugg har en låsetapp. De største har en grå arm som svinges opp."], ["Løsne hovedkabelen", "10 mm mutter, ofte under et rødt deksel."], ["N11-8 og N11-9", "Disse sitter under ytterdekselet. Hver plugg holdes av to hvite klips: skyv dem bakover med en liten skrutrekker mens du drar forsiktig i ledningene. Sett dem tilbake i pilens retning til de klikker."], ["Se etter vann", `Grønn irr eller hvitt belegg i pluggene betyr vannskade. <a href="${causeHref("sam_water")}">Se hva du gjør da</a>`]])}</section>
  ${tip("Nøklene er kodet mot SAM", "Bytter du til en ny eller brukt SAM, må en spesialist kode den før bilen starter.", "akutt", "sec")}
  <p class="fine">Gjelder bare Roadster (452). fortwo har annen kobling.</p>`;

/* ---------- områdekart med deler ---------- */
const SC = {
  innsiden: {t: "Innsiden av bilen", alt: "Frontrute og viskerbrett", zones: IZONES, comps: COMPONENTS,
    lead: "Trykk på et område i kartet. Legg gjerne inn ditt eget bilde og plasser punktene der delene sitter.",
    note: "Kartet viser omtrent hvor områdene er (venstreratt)."},
  motorrom: {t: "Motorrommet", alt: "Tilgang til motoren", zones: MZONES, comps: MCOMPONENTS,
    lead: "Motoren ligger bak, under bagasjerommet. Trykk på et område, eller legg inn ditt eget bilde med dekselet av.",
    note: "Kartet viser omtrent hvor områdene er."},
  under: {t: "Under bilen", alt: "Generelt", zones: UZONES, comps: UCOMPONENTS,
    lead: "Fronten er øverst i kartet. Trykk på et område, eller legg inn ditt eget bilde nedenfra.",
    note: "Bruk alltid bukker, aldri bare jekk, når du ligger under bilen."},
};
const zoneName = (scene, id) => id === "alt" ? SC[scene].alt : (SC[scene].zones.find(z => z.id === id) || {}).t || SC[scene].alt;
const shortName = c => c.t.split(":")[0].split(" (")[0];
let placing = null, placeSel = null;
const zoneSection = (scene, id) => {
  const key = scene + ":" + id, pic = st.pics[key], comps = SC[scene].comps.filter(c => c.z === id), on = placing === key && pic;
  const pins = pic ? Object.entries(pic.pins).map(([cid, [x, y]]) => [comps.findIndex(c => c.id === cid), cid, x, y]).filter(p => p[0] >= 0).map(([i, cid, x, y]) => `<a class="pin" href="#${scene}-${cid}" style="left:${x}%;top:${y}%" aria-label="${PARTS[cid].t}"><span>${i + 1}</span></a>`).join("") : "";
  return `<section class="zsec" id="z-${scene}-${id}"><h2>${zoneName(scene, id)}</h2>
    ${pic ? `<div class="zimg ${on ? "placing" : ""}" ${on ? `data-place="${key}"` : ""}><img src="${pic.img}" alt="Ditt bilde av ${zoneName(scene, id).toLowerCase()}">${pins}</div>` : ""}
    ${on ? `${tip(placeSel ? `Trykk på bildet der «${shortName(PARTS[placeSel])}» sitter` : "Velg en del", placeSel ? "Punktet kan flyttes senere." : "Trykk så på bildet der den sitter.", "info", "gap")}
      <div class="parts">${comps.map((c, i) => `<button type="button" data-pick="${c.id}" class="${placeSel === c.id ? "sel" : ""}"><i>${i + 1}</i>${shortName(c)}${pic.pins[c.id] ? " ✓" : ""}</button>`).join("")}</div>
      <div class="cta tight"><button type="button" class="btn acc sm" data-placed>Ferdig</button>${placeSel && pic.pins[placeSel] ? `<button type="button" class="btn sm ghost" data-unpin="${placeSel}">Fjern punktet</button>` : ""}</div>`
    : `<div class="panel rows">${comps.map((c, i) => `<a class="rowlink" href="#${scene}-${c.id}"><span class="ico num">${i + 1}</span><span class="txt"><b>${c.t}</b><small>${c.loc}</small></span>${chev}</a>`).join("")}</div>
      <div class="zbar">${pic ? `<button type="button" class="btn sm" data-startplace="${key}">Plasser punkter</button><label class="btn sm ghost">Bytt bilde<input type="file" accept="image/*" data-zphoto="${key}" class="sr"></label><button type="button" class="btn sm ghost" data-arm="picrm" data-key="${key}">Fjern bilde</button>`
        : `<label class="btn sm">${ic("cam", 16)} Bruk eget bilde av området<input type="file" accept="image/*" data-zphoto="${key}" class="sr"></label>`}</div>`}
  </section>`;
};
for (const scene in SC) V[scene] = () => {
  const S = SC[scene], used = new Set(S.comps.map(c => c.z));
  return `${backInfo}<h1>${S.t}</h1><p class="lead">${S.lead}</p><div class="mapwrap">${mapSvg(scene)}</div>
  ${Object.keys(MAPZ[scene].z).filter(z => used.has(z)).map(z => zoneSection(scene, z)).join("")}<p class="fine">${S.note}</p>`;
};
const partSheet = c => {
  const issue = ([t, a]) => {
    const body = sub => `<span class="txt">${t}<small>${sub}</small></span>${chev}`;
    if (a.tip) return `<details class="issue"><summary>${body("Tips")}</summary><p>${a.tip}</p></details>`;
    if (a.sym) return `<button type="button" class="issue" data-addgo="${a.sym}">${body(st.sym.includes(a.sym) ? "Lagt til. Se årsakene" : "Legg til og se årsakene")}</button>`;
    if (a.cause) return `<a class="issue" href="${causeHref(a.cause)}">${body(CAUSE[a.cause].t)}</a>`;
    return `<a class="issue" href="${a.go}">${body("Åpne")}</a>`;
  };
  const steps = (h, a) => a && a.length ? `<h3>${h}</h3>${timeline(a)}` : "", tools = toolRows(c.tools, c.parts, c.t);
  return `<div class="sheet-bg" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><div class="grab"></div>
    <div class="sh-head">${icon(c.icon)}<div><small>${zoneName(c.scene, c.z)}</small><h2 id="sh-t">${c.t}</h2></div><button type="button" class="x" data-close aria-label="Lukk">×</button></div>
    <p>${c.d}</p><p class="under"><b>Hvor:</b> ${c.loc}</p>
    ${c.issues.length ? `<h3>Hva virker ikke?</h3><div class="issues">${c.issues.map(issue).join("")}</div>` : ""}
    ${steps("Sjekk dette", c.check)}${steps("Demontering", c.remove)}
    ${c.plugs ? `<h3>Koblinger</h3><p class="under">${c.plugs}</p>` : ""}
    ${c.upgrade ? `<h3>Bytte til ettermarkedsløsning</h3><div class="upg">${c.upgrade.map(([t, d]) => `<div><b>${t}</b><span>${d}</span></div>`).join("")}</div>` : ""}
    ${tools ? `<h3>Verktøy og deler</h3>${tools}` : ""}
    ${c.links && c.links.length ? `<h3>Guider</h3><div class="panel rows">${c.links.map(guideRow).join("")}</div>` : ""}</div>`;
};

V.nf = () => `<h1>Fant ikke siden</h1><p><a href="#hjem">Til forsiden</a></p>`;
