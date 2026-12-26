/* Roadster Diagnose – vinterlagring og sesongstart.
   Avkryssingen ligger i st.lists.lagring og st.lists.sesong, i samme rekkefølge som i CHECKLISTS (data.js). Nye punkter legges sist.
   Tallene for hver vinter ligger i st.vinter: {id, inn, sjekk: [], ut}. En vinter uten «ut» pågår. */

/* Hvorfor hvert punkt er med, og hvor du leser mer: [forklaring, lenke, lenketekst] */
const SESONGHJELP = {
  lagring: [
    ["Salt og våte blader holder på fukten."],
    ["Full tank gir mindre kondens."],
    ["", "#jobb-olje", "Se oljeskift"],
    ["2,0 bar er vanlig trykk. Litt over hindrer flate partier når bilen står."],
    ["Skal det kobles fra, har du radiokoden klar og tar minus først.", "#jobb-batteri", "Se batteriet"],
    ["Bremsene kan gro fast. Bruk klosser foran og bak hjulene."],
    ["Et tett trekk holder fukten inne."],
    ["Da ser du til våren hva som har endret seg."],
    ["Tett avløp er en vanlig grunn til vann i SAM-enheten.", "#jobb-vannlekkasje", "Se vannlekkasje"],
    ["Legg gjerne en fuktsluker i kupeen."],
    ["Da tørker og fryser de ikke fast."],
    ["Ta ut alt som kan spises, og se etter åpninger."],
    ["Du gjør det på nett og beholder skiltene. Da slipper du trafikkforsikringsavgiften så lenge. Snakk med forsikringsselskapet først.", "https://www.vegvesen.no/kjoretoy/eie-og-vedlikeholde/avregistrering/", "Åpne Vegvesenet"],
  ],
  sesong: [
    ["Mål med laderen koblet fra.", "#jobb-batteri", "Se batteriet"],
    ["Slipp ned til 2,0 bar foran og bak."],
    ["Er det vått, finner du lekkasjen før du kjører.", "#jobb-vannlekkasje", "Se vannlekkasje"],
    [""],
    ["Olje, kjølevæske eller bensin? Finn ut hvor det kommer fra først."],
    ["Henger et hjul, er det ofte trommelbremsene bak.", "#jobb-bremsesko", "Se bremsesko"],
    [""], [""], [""], [""],
    ["Se i luftfilterboksen, kupeen og rundt ledningene.", "#jobb-luftfilter", "Se luftfilteret"],
    ["Start forsikringen først, og registrer bilen etterpå.", "https://www.vegvesen.no/kjoretoy/eie-og-vedlikeholde/avregistrering/", "Åpne Vegvesenet"],
    ["Kjør gjennom alle girene, og følg med på varsellamper og tre streker i displayet.", "#display", "Se hva displayet betyr"],
  ],
};
const SJEKKDAGER = 30;

/* ---------- tall (volt() og bar() ligger i core.js) ---------- */
const vis = (n, enhet) => n ? `${(+n).toLocaleString("nb-NO", {minimumFractionDigits: 1, maximumFractionDigits: 2})} ${enhet}` : "–";
const dagerMellom = (a, b) => dayNo(parseDate(b)) - dayNo(parseDate(a));
const dagTekst = n => `${nf(n)} ${n === 1 ? "dag" : "dager"}`;

const vinterNaa = () => st.vinter.find(v => !v.ut) || null;
const sisteSjekk = v => v.sjekk.reduce((d, s) => s.dato > d ? s.dato : d, v.inn.dato);
const sisteVolt = v => [...v.sjekk].sort((a, b) => b.dato.localeCompare(a.dato)).map(s => s.volt).find(Boolean) || v.inn.volt;
const sjekkOm = v => SJEKKDAGER - dagerMellom(sisteSjekk(v), today());
/* 12,6 V er fullt og under 12,2 V er svakt, som på batterisiden. Over 13 V måles med laderen på. */
const voltRaad = n => !n ? null : n >= 13 ? ["soon", "Laderen står nok på. Koble den fra og mål igjen senere"] : n >= 12.4 ? ["fine", "Bra"] : n >= 12.2 ? ["soon", "Lad batteriet"] : ["over", "Svakt. Lad, og mål igjen dagen etter. Faller det igjen, er batteriet trolig slitt"];

/* Beskjed på forsiden, bare når det er noe å gjøre */
function vinterBeskjed() {
  const v = vinterNaa(), m = new Date().getMonth();
  if (v) { if (m >= 2 && m <= 5 && dagerMellom(v.inn.dato, today()) > 60) return ["Ta bilen fram etter vinteren", "#sesongstart", "sesong"]; return sjekkOm(v) <= 0 ? ["Tid for månedssjekk av bilen", "#vinter", "lagring"] : null; }
  return st.vinter.length && m >= 8 && m <= 10 ? ["Skal bilen settes bort for vinteren?", "#vinter", "lagring"] : null;
}
const vinterStatus = () => { const v = vinterNaa(); return v ? `Satt bort i ${dagTekst(dagerMellom(v.inn.dato, today()))}` : "Sjekk før bilen settes bort, og når den tas fram"; };

/* ---------- sidene ---------- */
const faser = nr => `<ol class="faser" aria-label="Hvor du er">${["Sett bort", "På lager", "Ta fram"].map((t, i) => `<li ${i === nr ? 'aria-current="step"' : ""} class="${i < nr ? "ferdig" : ""}">${t}</li>`).join("")}</ol>`;
function sesongliste(id) {
  const l = CHECKLISTS.find(x => x.id === id), s = st.lists[id] || {}, d = checked(l), olje = services()[0];
  const hjelp = i => id === "lagring" && i === 2 ? [olje.none ? "Gammel olje er sur og bør ikke stå i motoren hele vinteren." : `Neste skift: ${olje.txt}.`, "#jobb-olje", "Se oljeskift"] : SESONGHJELP[id][i] || [""];
  return `<div class="barrow">${progress(d / l.items.length)}<span>${d} av ${l.items.length}</span></div>
  <div class="rows">${l.items.map((t, i) => { const [h, u, n] = hjelp(i); return `<div class="vrad ${s[i] ? "done" : ""}"><label class="check"><input type="checkbox" data-l="${id}" data-i="${i}" ${s[i] ? "checked" : ""}><span class="txt"><b>${t}</b>${h ? `<small>${h}</small>` : ""}</span></label>${u ? `<a class="vlenke" href="${u}" ${u.startsWith("#") ? "" : 'target="_blank" rel="noopener"'}>${n}${chev}</a>` : ""}</div>`; }).join("")}</div>
  ${d ? `<div class="cta tight"><button type="button" class="btn sm ghost" data-resetlist="${id}">Nullstill listen</button></div>` : ""}`;
}
const maalefelt = (ute) => `<div class="form">
    <div><label class="f" for="vd">Dato</label><input class="inp" id="vd" type="date" max="${today()}" value="${field("vd", today())}" required></div>
    <div><label class="f" for="vk">Kilometerstand</label><input class="inp" id="vk" inputmode="numeric" value="${field("vk")}" placeholder="${curKm() ? nf(curKm()) : "120 000"}"></div>
    <div><label class="f" for="vv">Batteri i hvile (volt)</label><input class="inp" id="vv" inputmode="decimal" value="${field("vv")}" placeholder="12,6"></div>
    <div class="topar"><div><label class="f" for="vf">Dekk foran (bar)</label><input class="inp" id="vf" inputmode="decimal" value="${field("vf")}" placeholder="2,0"></div><div><label class="f" for="vb">Dekk bak (bar)</label><input class="inp" id="vb" inputmode="decimal" value="${field("vb")}" placeholder="2,0"></div></div>
    ${ute ? "" : `<div class="wide"><label class="f" for="vs">Hvor står bilen?</label><input class="inp" id="vs" value="${field("vs")}" placeholder="F.eks. garasjen" maxlength="60"></div>`}
  </div>`;
const tidligere = () => { const L = st.vinter.filter(v => v.ut).sort((a, b) => b.inn.dato.localeCompare(a.inn.dato)); return L.length ? `<section class="sec"><h2>Tidligere vintre</h2><div class="rows">${L.map(v => `<div class="logrow"><span class="txt"><b>${showDate(v.inn.dato)} – ${showDate(v.ut.dato)}</b><small>${[dagTekst(dagerMellom(v.inn.dato, v.ut.dato)), v.inn.volt && v.ut.volt && `batteri ${vis(v.inn.volt, "V")} → ${vis(v.ut.volt, "V")}`, v.inn.sted && esc(v.inn.sted)].filter(Boolean).join(" · ")}</small></span><button type="button" class="x" data-vslett="${esc(v.id)}" aria-label="Slett">×</button></div>`).join("")}</div></section>` : ""; };

V.vinter = () => {
  const v = vinterNaa(), tilbake = back("bil", "Min bil");
  if (!v) return `${tilbake}<h1>Vinterlagring</h1>${faser(0)}<p class="lead">Gå gjennom listen før bilen settes bort.</p>
    ${sesongliste("lagring")}
    <section class="sec"><h2>Sett bort bilen</h2><form class="panel pad" id="vinnform">${maalefelt(false)}
      <p class="fine">Står bilen på lager allerede, setter du datoen tilbake. Bare datoen må fylles ut.</p>
      <div class="cta tight"><button class="btn acc" type="submit">Bilen er satt bort</button><span class="fmsg" role="status"></span></div></form></section>
    <section class="sec"><div class="rows">${linkRow("#sesongstart", "sesong", "Sesongstart", "Når bilen tas fram igjen")}</div></section>${tidligere()}`;
  const om = sjekkOm(v), n = sisteVolt(v), r = voltRaad(n), S = [...v.sjekk].sort((a, b) => b.dato.localeCompare(a.dato));
  return `${tilbake}<h1>Vinterlagring</h1>${faser(1)}
    <p class="lagertid"><b>${nf(dagerMellom(v.inn.dato, today()))}</b><span>${dagerMellom(v.inn.dato, today()) === 1 ? "dag" : "dager"} på lager<small>Siden ${showDate(v.inn.dato)}${v.inn.sted ? ", " + esc(v.inn.sted) : ""}</small></span></p>
    <div class="rows gap"><div class="due ${r ? r[0] : ""}"><span class="txt"><b>Batteri ${vis(n, "V")}</b><small>${r ? r[1] : "Ikke målt ennå"}</small></span></div>
      <div><span class="txt"><b>Dekk ${vis(v.inn.foran, "bar")} foran, ${vis(v.inn.bak, "bar")} bak</b><small>Da bilen ble satt bort</small></span></div>
      <div><span class="txt"><b>${v.inn.km ? nf(+v.inn.km) + " km" : "Kilometerstand mangler"}</b></span></div></div>
    <section class="sec"><h2>Månedssjekk</h2><p class="under ${om <= 0 ? "naa" : ""}">${om <= 0 ? "Bør gjøres nå." : `Neste om ${dagTekst(om)}.`} Mål batteriet, kjenn etter fukt i fotbrønnene og se etter mus.</p>
      <form class="panel pad" id="vsjekkform"><label class="f" for="mv">Batteri i hvile (volt)</label><div class="linje"><input class="inp" id="mv" inputmode="decimal" value="${field("mv")}" placeholder="12,6"><button class="btn acc" type="submit">Sjekket i dag</button></div><span class="fmsg" role="status"></span></form>
      ${S.length ? `<div class="rows gap">${S.map(s => `<div class="logrow"><span class="txt"><b>${showDate(s.dato)}</b><small>${s.volt ? "Batteri " + vis(s.volt, "V") : "Sjekket uten måling"}</small></span></div>`).join("")}</div>` : ""}</section>
    <section class="sec"><h2>Når våren kommer</h2><div class="cta tight"><a class="btn acc" href="#sesongstart">Ta bilen fram</a><button type="button" class="btn ghost" data-vangre="${esc(v.id)}">Bilen ble ikke satt bort likevel</button></div></section>${tidligere()}`;
};

/* Høstens tall mot dagens, tegnet på nytt mens du skriver */
function sammenlign() {
  const v = vinterNaa(), n = volt(draft.vv), r = voltRaad(n), rad = (cls, t, s) => `<div class="due ${cls}"><span class="txt"><b>${t}</b><small>${s}</small></span></div>`, ut = [];
  if (n) ut.push(rad(r[0], `Batteri ${v && v.inn.volt ? vis(v.inn.volt, "V") + " → " : ""}${vis(n, "V")}`, r[1]));
  const mnd = v ? Math.max(0, dagerMellom(v.inn.dato, parseDate(draft.vd) ? draft.vd : today())) / 30 : 0;
  for (const [felt, navn, k] of [["vf", "Dekk foran", "foran"], ["vb", "Dekk bak", "bak"]]) {
    const p = bar(draft[felt]), f = v && v.inn[k]; if (!p) continue;
    const tapt = f ? f - p : 0, mye = f && tapt > .1 * mnd + .15;   /* litt trykk forsvinner hver måned uansett */
    ut.push(rad(mye || p < 1.9 ? "soon" : "fine", `${navn} ${f ? vis(f, "bar") + " → " : ""}${vis(p, "bar")}`, mye ? "Har mistet mer enn ventet. Se etter lekkasje i ventil og dekk" : p < 1.9 ? "Fyll til 2,0 bar" : p > 2.1 ? "Slipp ned til 2,0 bar" : "Bra"));
  }
  return ut.join("");
}
V.sesongstart = () => {
  const v = vinterNaa(), eu = euDays();
  return `${back(v ? "vinter" : "bil", v ? "Vinterlagring" : "Min bil")}<h1>Sesongstart</h1>${faser(2)}<p class="lead">${v ? `Bilen har stått i ${dagTekst(dagerMellom(v.inn.dato, today()))}. Gå gjennom listen før første tur.` : "Gå gjennom listen før første tur."}</p>
    ${eu != null && eu < 60 ? `<a class="beskjed ${eu < 0 ? "rod" : ""}" href="#bil">${ic("akutt", 20)} ${eu < 0 ? "EU-kontrollen gikk ut mens bilen sto" : eu ? `EU-kontroll om ${dagTekst(eu)}` : "EU-kontroll i dag"}</a>` : ""}
    ${sesongliste("sesong")}
    <section class="sec"><h2>Mål bilen</h2><form class="panel pad" id="vutform">${maalefelt(true)}</form><div class="rows gap" id="vsam">${sammenlign()}</div>
      <div class="cta"><button class="btn acc" type="submit" form="vutform">Klar for sesongen</button><span class="fmsg" id="vutm" role="status"></span></div></section>`;
};
