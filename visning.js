/* Roadster Diagnose – 3D-visningen. Én tegneflate flyttes dit den trengs: forsiden, kartene, Min bil og stegene i verkstedet.
   Et element med data-scene="…" ber om en visning:
     hero           bilen på Min bil, med innganger til områdene
     kart:OMRÅDE    gjennomsiktig bil med punkter
     steg:JOBB      jobben, i det steget du står på
   Til 3D er lastet, eller hvis det ikke går, vises et stillbilde. Alt annet i appen virker uten 3D. */
const Scene = (() => {
  const rolig = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let vert = null, spec = "", type = "", arg = "", feil = false, spiller = true, t = 0, sist = 0, til = 0, raf = 0, synlig = true, steg = null, man = null, ny = true, vist = false, intro = 0;
  const obs = new IntersectionObserver(e => { synlig = e[e.length - 1].isIntersecting; if (synlig) vekk(); });
  const bilen = () => ({lakk: carColor(), tak: st.profile.model === "Roadster-coupé" ? "coupe" : "soft", reg: st.profile.reg.toUpperCase()});

  /* kamera for kartene. Første rad i hvert område er hele området */
  const KAM = {
    innsiden: {"": {az: 1.0, el: .8, d: 8, t: [-.5, .8, 0]}, dash: {az: 1.32, el: .42, d: 3.6, t: [-.88, 1.24, 0]}, forer: {az: 1.2, el: .5, d: 3.2, t: [-.72, 1.28, .5]}, fotbronn: {az: .85, el: .3, d: 4.2, t: [-1.0, .86, .5]}, konsoll: {az: .9, el: .75, d: 3.6, t: [-.2, .82, 0]}, passasjer: {az: 2.1, el: .42, d: 4.2, t: [-.9, .9, -.55]}, alt: {az: -.9, el: .7, d: 6.4, t: [-1.3, 1.3, 0]}},
    motorrom: {"": {az: .95, el: .62, d: 7.6, t: [1.9, .85, .05]}, midt: {az: .95, el: .72, d: 4.6, t: [1.9, 1.2, -.05]}, bak: {az: 1.25, el: .32, d: 5.2, t: [2.5, 1.02, .2]}, venstre: {az: .25, el: .3, d: 5, t: [1.75, 1.02, .8]}, hoyre: {az: 2.4, el: .42, d: 4.8, t: [2.15, 1.05, -.7]}, alt: {az: .95, el: .7, d: 5.6, t: [2.0, 1.3, 0]}},
    under: {"": {az: .5, el: -.42, d: 10.4, t: [0, .5, 0]}, foran: {az: -.55, el: -.3, d: 6.6, t: [-2.1, .74, .2]}, midt: {az: .35, el: -.62, d: 8, t: [.2, .42, .2]}, bak: {az: .9, el: -.38, d: 6.4, t: [2.1, .62, .2]}, alt: {az: .5, el: -.42, d: 11, t: [0, .6, 0]}},
  };
  const HERO = {az: .62, el: .17, d: 10.6, t: [.05, .84, 0]};
  const NUL = [0, 0, 0];

  const knapp = (cls, href, html, label) => { const a = document.createElement("a"); a.className = cls; a.href = href; a.innerHTML = html; if (label) a.setAttribute("aria-label", label); return a; };
  const p3 = a => K3.V(...a);
  function knapper() {
    if (type === "hero") return [["under", "foran", "Foran", [-2.95, 1.72, .35]], ["innsiden", "", "Kupé", [-.1, 2.5, 0]], ["motorrom", "", "Motor", [2.5, 2.12, 0]], ["under", "", "Under", [.15, -.12, 1.2]]]
      .map(([sc, z, navn, p]) => { const e = knapp("mk ord", "#" + sc, navn); e.dataset.sone = sc + ":" + z; return {e, v: p3(p), fri: 1}; });
    if (type !== "kart") return [];
    const z = soner[arg] || "", K = SC[arg].comps, P = BILPLASS;
    if (!z) return Object.keys(MAPZ[arg].z).filter(id => K.some(c => c.z === id)).map(id => { const L = K.filter(c => c.z === id), m = [0, 1, 2].map(i => sum(L, c => (P[c.id] || NUL)[i]) / L.length); const e = document.createElement("button"); e.type = "button"; e.className = "mk ord"; e.dataset.sone = arg + ":" + id; e.innerHTML = MAPZ[arg].z[id][4] + ` <i>${L.length}</i>`; return {e, v: p3(m), r: 46}; });
    return K.filter(c => c.z === z).map((c, i) => ({e: knapp("mk", `#${arg}-${c.id}`, String(i + 1), c.t), v: p3(P[c.id] || NUL), r: 34}));
  }
  const vekk = (ms = 1500) => { til = Math.max(til, performance.now() + ms); if (!raf && vert) raf = requestAnimationFrame(lokke); };
  function rec() {
    if (type === "steg") return steg.v(t, man);
    if (type === "kart") return [["bil", [{vis: bilen(), xray: 1, del: valgt(), seter: arg !== "innsiden"}]]];
    return [["bil", [{vis: bilen()}]]];
  }
  const valgt = () => { const m = /^#\w+-(\w+)$/.exec(location.hash); return m && PARTS[m[1]] ? m[1] : ""; };
  function kamera() {
    if (type === "kart") return KAM[arg][soner[arg] || ""] || KAM[arg][""];
    if (type === "steg") return null;
    const k = intro > 0 ? 1 - (1 - intro) ** 3 : 1;                 /* bilen svinger på plass én gang */
    return {...HERO, az: HERO.az - 1.35 * (1 - k)};
  }
  function tegn(dt) {
    const [r, tekst] = rec(); K3.frame(r, dt, kamera(), ny || rolig); ny = false;
    const s = tekst || K3.tekst, e = vert.querySelector(".s3t"); if (e && e.textContent !== s) e.textContent = s;
    const n = vert.querySelector("[data-nullstill]"); if (n) n.hidden = !K3.rort;
    const g = vert.querySelector("#glider"); if (g && man == null && r[0] === "mech") g.value = r[1][0].r * 100;
    if (!vert.classList.contains("klar")) vert.classList.add("klar");
  }
  function lokke(nu) {
    raf = 0; if (!vert || !klar()) return; if (!vert.isConnected) { vert = null; return; }
    if (document.hidden || !synlig) return;
    const dt = Math.min(.05, Math.max(0, (nu - sist) / 1000)); sist = nu;
    const spill = type === "steg" && spiller && man == null; if (spill) t = (t + dt / steg.d) % 1;
    if (intro > 0 && intro < 1) { intro = Math.min(1, intro + dt / 1.7); til = Math.max(til, nu + 200); }
    if (spill || nu < til || K3.dirty || ny) { K3.dirty = false; tegn(dt || .016); }
    raf = requestAnimationFrame(lokke);
  }
  const klar = () => !feil && window.K3 && K3.ok;
  function start() {
    if (!window.THREE || !window.K3 || !window.BILPLASS) { feil = true; } else try { K3.init(); stil(); } catch (e) { feil = true; }
    const h = vert; vert = null; if (h && h.isConnected) monter(h); document.documentElement.classList.toggle("uten3d", feil);
  }
  const stil = () => { if (window.K3 && K3.ok) { K3.stil(erMork() ? {skygge: .42, lys: 1.0} : {skygge: .2, lys: 1.02}); vekk(200); } };
  function monter(h) {
    if (vert === h && h) return; if (vert) obs.unobserve(vert);
    vert = h || null; if (!h) return;
    const forrige = type; spec = h.dataset.scene; [type, arg] = [...spec.split(":"), ""]; obs.observe(h); synlig = true;
    if (type === "steg") { steg = JOBB[arg].S[stegNr(arg)]; t = rolig ? .55 : 0; spiller = !rolig; man = null; }
    if (!klar()) { if (feil) h.classList.add("feilet"); return; }
    K3.reset(); K3.rort = false; K3.stor = false; K3.host(h); K3.topp = type === "kart" ? 62 : 8; K3.knapper(knapper());
    ny = !(vist && ["hero", "bil", "kart"].includes(type) && ["hero", "bil", "kart"].includes(forrige));
    if (type === "hero" && !vist && !rolig) intro = .001; else intro = 1; vist = true; sist = performance.now(); vekk(2500);
  }
  return {
    monter, start, stil, vekk, get feil() { return feil; }, get spiller() { return spiller; },
    oppdater() { if (vert && klar()) { K3.knapper(knapper()); vekk(2200); } },
    visSteg(id, n) { steg = JOBB[id].S[n]; t = rolig ? .55 : 0; spiller = !rolig; man = null; if (vert) vert.classList.remove("feilet"); if (klar()) { K3.reset(); K3.rort = false; vekk(1800); } },
    spill() { if (man != null) { man = null; spiller = true; } else spiller = !spiller; vekk(300); return spiller; },
    glider(v) { man = v; vekk(400); },
    nullstill() { K3.reset(); K3.rort = false; vekk(1500); },
    stor(pa) { if (klar()) { K3.stor = pa; vekk(600); } },
  };
})();
