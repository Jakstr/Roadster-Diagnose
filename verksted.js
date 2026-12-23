/* Roadster Diagnose – verkstedet: oversikten, én jobb, og «gjør jobben» steg for steg. Jobbene selv ligger i jobber.js. */
const stegNr = id => (st.jobs[id] || {}).i || 0;
const paGang = () => JOBBER.filter(j => stegNr(j.id) > 0).sort((a, b) => st.jobs[b.id].at - st.jobs[a.id].at);
const jobbBilde = (j, cls = "") => `<img class="jbilde ${cls}" src="bilder/${j.id}.webp" alt="" loading="lazy" width="560" height="448">`;
const momenter = s => s.replace(/(\d+(?:,\d+)?)(?: |\u00a0)(Nm|N)\b/g, `<b class="nm">$1\u00a0$2</b>`);
/* Jobbene som passer best til symptomene du har valgt */
const jobberForFeilen = () => { if (!st.sym.length) return []; const ut = []; ranked().filter(o => o.test.state !== "utelukket").slice(0, 6).forEach(o => feilJobber(o.c.id).forEach(j => { if (!ut.some(x => x[0] === j)) ut.push([j, o.c]); })); return ut.slice(0, 3); };
const jobbRad = (j, under) => { const n = stegNr(j.id), f = st.jobs[j.id];
  return `<a class="jrad" href="#jobb-${j.id}">${jobbBilde(j)}<span class="txt"><b>${j.n}</b><small>${under || j.sym}</small><span class="jmeta">${n ? `<strong>Steg ${n + 1} av ${j.S.length}</strong>` : `<span>${j.S.length} steg</span>`}<span class="diy ${j.diy}">${j.diy}</span>${f && f.done && !n ? `<span class="gjort">${ic("check", 15)} ${showDate(f.done)}</span>` : ""}</span></span>${chev}</a>`; };
/* Kort til en jobb fra en feil eller en del */
const jobbKort = (L, tittel) => L.length ? `<section class="sec"><h2>${tittel}</h2><div class="rows">${L.map(j => jobbRad(j)).join("")}</div></section>` : "";

V.verksted = () => {
  const igang = paGang(), passer = jobberForFeilen().filter(([j]) => !igang.includes(j));
  return `<h1>Verksted</h1><p class="lead">${JOBBER.length} jobber du kan gjøre selv, steg for steg i 3D.</p>
  ${igang.length ? `<section class="sec"><h2>Fortsett</h2><div class="rows">${igang.slice(0, 3).map(j => jobbRad(j, j.S[stegNr(j.id)].h)).join("")}</div></section>` : ""}
  ${passer.length ? `<section class="sec"><h2>Passer til feilen din</h2><div class="rows">${passer.map(([j, c]) => jobbRad(j, `Mulig årsak: ${c.t}`)).join("")}</div></section>` : ""}
  ${JOBBGRUPPER.map(g => `<section class="sec"><h2>${g}</h2><div class="rows jrader">${JOBBER.filter(j => j.g === g).map(j => jobbRad(j)).join("")}</div></section>`).join("")}`;
};

V.jobb = id => {
  const j = JOBB[id]; if (!j) return V.nf();
  const n = stegNr(id), f = st.jobs[id] || {}, feil = j.feil.map(x => CAUSE[x]).filter(Boolean), deler = j.del.map(x => PARTS[x]).filter(Boolean);
  const ferdig = f.done && !n && !f.logg;
  return `${back("verksted", "Verksted")}
  <div class="jtopp">${jobbBilde(j, "stort")}</div>
  <h1>${j.n}</h1><p class="lead">${j.sym}.</p>
  ${ferdig ? `<div class="fix">${icon("check")}<div><b>Jobben er merket som ferdig</b><p>Før den i loggen, så husker appen når den ble gjort.</p><div class="cta tight"><button type="button" class="btn acc" data-loggjobb="${id}">Før i loggen</button><button type="button" class="btn ghost" data-ikkelogg="${id}">Ikke nå</button></div></div></div>` : ""}
  <dl class="nokkel"><div><dt>Vanskelighet</dt><dd>${j.diy}</dd></div><div><dt>Lengde</dt><dd>${j.S.length} steg</dd></div>${f.done ? `<div><dt>Sist gjort</dt><dd>${showDate(f.done)}</dd></div>` : ""}</dl>
  <div class="cta">${n ? `<a class="btn acc stor" href="#steg-${id}">Fortsett på steg ${n + 1}</a><button type="button" class="btn" data-forfra="${id}">Start på nytt</button>` : `<a class="btn acc stor" href="#steg-${id}">Start jobben</a>`}</div>
  <section class="sec"><h2>Du trenger</h2>${toolRows(j.ver, [], j.n)}</section>
  <section class="sec"><h2>Stegene</h2><ol class="rows stegliste">${j.S.map((s, i) => `<li><button type="button" data-tilsteg="${id}:${i}" ${i === n && n ? 'aria-current="step"' : ""}><span class="nr">${i + 1}</span><span class="txt"><b>${s.h}</b></span>${s.w ? `<span class="obs" title="Har en advarsel">${ic("akutt", 18)}</span>` : ""}${chev}</button></li>`).join("")}</ol></section>
  ${feil.length ? `<section class="sec"><h2>Feil den kan rette</h2><div class="rows">${feil.map(c => `<a class="rowlink" href="${causeHref(c.id)}"><span class="txt"><b>${c.t}</b><small>Se testene før du skrur</small></span><span class="tag sev${c.sev}">${SEVERITY[c.sev]}</span></a>`).join("")}</div></section>` : ""}
  ${deler.length ? `<section class="sec"><h2>Hvor det sitter</h2><div class="rows">${deler.map(c => linkRow(`#${c.scene}-${c.id}`, c.icon, c.t, c.loc)).join("")}</div></section>` : ""}
  <section class="sec"><h2>Kilder</h2>${j.note ? `<p class="under">${j.note}</p>` : ""}<div class="rows">${j.src.map(guideRow).join("")}</div>
  <p class="fine">Modellene er forenklet og ikke i målestokk. Oransje er delen du jobber med, grønt er ny del. Kontroller momenter mot verkstedhåndbok på bremser, styring og motor.</p></section>`;
};

/* ---------- gjør jobben ---------- */
let nedtelling = 0, nedTimer = 0;
const klokkeTekst = () => nedtelling ? Math.max(0, Math.ceil((nedtelling - Date.now()) / 1000)) : 60;
function klokke() {
  const e = $("#nedt"); if (!e) { clearInterval(nedTimer); return; }
  const r = klokkeTekst(); e.textContent = r; $("#nedb").textContent = !nedtelling ? "Start nedtelling" : r ? "Start på nytt" : "Ferdig. Ta tiden igjen"; if (!r) clearInterval(nedTimer);
}
const startKlokke = () => { nedtelling = Date.now() + 60000; clearInterval(nedTimer); nedTimer = setInterval(klokke, 250); klokke(); };
const stegTekst = (j, i) => { const s = j.S[i];
  return `<h1 tabindex="-1">${s.h}</h1>
  ${s.w ? `<div class="advarsel">${ic("akutt", 24)}<p>${momenter(s.w)}</p></div>` : ""}
  ${s.klokke ? `<div class="klokke"><b id="nedt">${klokkeTekst()}</b><button type="button" class="btn" id="nedb" data-klokke>Start nedtelling</button></div>` : ""}
  <ul class="punkter">${s.li.map(x => `<li>${momenter(x)}</li>`).join("")}</ul>
  ${i === 0 ? `<p class="fine">Verktøylista ligger på <a href="#jobb-${j.id}">jobbsiden</a>.</p>` : ""}
  <p class="kilde">Kilde: ${s.s}</p>`; };
const stegNav = (j, i) => `<button type="button" class="btn" data-steg="-1" ${i ? "" : "disabled"}>${ic("venstre", 22)}<span>Forrige</span></button><button type="button" class="btn acc" data-steg="1"><span>${i === j.S.length - 1 ? "Ferdig" : "Neste"}</span></button>`;
const stegPrikker = (j, i) => j.S.map((s, n) => `<button type="button" data-tilsteg="${j.id}:${n}" class="${n < i ? "gjort" : ""}" ${n === i ? 'aria-current="step"' : ""} aria-label="Steg ${n + 1}: ${s.h}"></button>`).join("");
const glider = s => s.glider ? `<label class="glid">${s.glider}<input type="range" id="glider" min="0" max="100" value="0" aria-label="Flytt ${s.glider.toLowerCase()}"></label>` : "";
V.steg = id => {
  const j = JOBB[id]; if (!j) return V.nf(); const i = stegNr(id), s = j.S[i];
  return `<a class="back" href="#jobb-${id}">${j.n}</a>
  <div class="gjor" data-jobb="${id}">
    <div class="gscene"><div class="scene" data-scene="steg:${id}">${jobbBilde(j, "poster").replace('loading="lazy"', "")}<p class="s3t" aria-live="polite"></p><p class="s3f">3D-visningen lastet ikke. Stegene virker likevel.</p>
      <button type="button" class="s3n" data-nullstill hidden>${ic("nullstill", 20)} Nullstill</button><div id="gliderplass">${glider(s)}</div></div>
      <div class="s3k"><div class="prikker" id="prikker" role="group" aria-label="Steg">${stegPrikker(j, i)}</div><button type="button" data-spill aria-label="Pause">${ic("pause", 24)}</button><button type="button" data-stor aria-label="Stor visning">${ic("stor", 24)}</button></div></div>
    <div class="gtekst" id="gtekst">${stegTekst(j, i)}</div>
    <div class="gnav" id="gnav">${stegNav(j, i)}</div>
  </div>`;
};
/* Bytt steg uten å tegne hele siden på nytt */
function visSteg(n) {
  const el = $(".gjor"); if (!el) return; const j = JOBB[el.dataset.jobb];
  if (n >= j.S.length) { st.jobs[j.id] = {i: 0, at: Date.now(), done: today(), logg: 0}; return "ferdig"; }
  n = Math.max(0, n); st.jobs[j.id] = {...(st.jobs[j.id] || {done: "", logg: 0}), i: n, at: Date.now()};
  $("#gtekst").innerHTML = stegTekst(j, n); $("#gnav").innerHTML = stegNav(j, n); $("#prikker").innerHTML = stegPrikker(j, n); $("#gliderplass").innerHTML = glider(j.S[n]);
  const sp = el.querySelector("[data-spill]"); Scene.visSteg(j.id, n); sp.innerHTML = ic(Scene.spiller ? "pause" : "play", 24); sp.setAttribute("aria-label", Scene.spiller ? "Pause" : "Spill av");
  const tl = $("#teller"); if (tl) tl.textContent = `${n + 1} av ${j.S.length}`; scrollTo(0, 0); $("#gtekst h1").focus({preventScroll: true}); klokke();
}
