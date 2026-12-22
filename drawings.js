/* Roadster Diagnose – tegningene: bilen, områdekartene og SAM-kontaktene. */

const carSvg = () => `<svg viewBox="110 92 580 186" role="img" aria-label="Tegning av en åpen cabriolet" style="--car:${carColor()}">
  <defs>
    <linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--car) 70%,#fff)"/><stop offset=".38" style="stop-color:var(--car)"/><stop offset=".72" style="stop-color:color-mix(in srgb,var(--car) 82%,#000)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--car) 55%,#000)"/></linearGradient>
    <linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef5fb" stop-opacity=".95"/><stop offset="1" stop-color="#8aa2b5" stop-opacity=".7"/></linearGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3e44"/><stop offset="1" stop-color="#1b1d20"/></linearGradient>
    <radialGradient id="rim" cx=".42" cy=".38"><stop offset="0" stop-color="#f4f5f7"/><stop offset=".7" stop-color="#b8bdc3"/><stop offset="1" stop-color="#7d848c"/></radialGradient>
    <radialGradient id="tyre"><stop offset=".72" stop-color="#2a2d31"/><stop offset=".9" stop-color="#16181b"/><stop offset="1" stop-color="#0e0f11"/></radialGradient>
    <g id="wh"><circle r="40" fill="url(#tyre)"/><circle r="27" fill="url(#rim)"/><circle r="22" fill="#8d939a"/>
      ${Array.from({length:10},(_,i)=>`<path d="M-1.6-21h3.2l1.4 15h-6z" fill="#e9ebee" transform="rotate(${i*36})"/>`).join("")}
      <circle r="8" fill="#c9cdd2"/><circle r="3" fill="#6b7178"/><circle r="27" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/></g>
  </defs>
  <ellipse cx="402" cy="276" rx="262" ry="9" fill="#000" opacity=".18"/>
  <path d="M148 238c-4-22 6-38 30-44l150-20c14-2 28-3 44-3l220-3c34 0 58 10 70 30 6 12 6 28 2 40h-58a50 50 0 0 0-100 0H300a50 50 0 0 0-100 0z" fill="url(#bd)"/>
  <path d="M156 214c60-8 130-18 220-24 90-4 170-6 252-4" stroke="#fff" stroke-width="2.5" opacity=".45" fill="none" stroke-linecap="round"/>
  <path d="M300 238h204" stroke="#000" stroke-width="8" opacity=".16"/>
  <path d="M200 238a50 50 0 0 1 100 0M504 238a50 50 0 0 1 100 0" style="stroke:color-mix(in srgb,var(--car) 45%,#000)" stroke-width="4" fill="none"/>
  <path d="M372 171l2 66M512 168c4 22 4 46-4 70" stroke="#000" stroke-opacity=".22" stroke-width="1.4" fill="none"/>
  <rect x="484" y="186" width="18" height="4" rx="2" fill="#000" opacity=".28"/>
  <path d="M378 172l190-4" stroke="#121416" stroke-width="6" stroke-linecap="round"/>
  <path d="M432 170v-24c0-9 6-15 15-15s14 6 14 15v24zM466 170v-18c0-7 5-12 12-12s11 5 11 12v18z" fill="#1d2023"/>
  <path d="M404 166a14 14 0 0 1 18-10" stroke="#1d2023" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M520 170c4-14 20-20 40-20s36 6 42 18z" fill="url(#top)"/>
  <path d="M528 162c10-6 50-6 66 2" stroke="#fff" stroke-opacity=".18" stroke-width="1.5" fill="none" stroke-dasharray="3 3"/>
  <path d="M352 174l44-52h7l-36 52z" fill="#2a2e33"/>
  <path d="M362 172l38-46h4l-32 46z" fill="url(#gl)"/>
  <path d="M362 164l-16 5 3 8h15z" style="fill:color-mix(in srgb,var(--car) 65%,#000)"/>
  <path d="M158 212c8-8 22-12 40-12l-4 9c-14 0-26 3-34 7z" fill="#f6f3ea" stroke="#000" stroke-opacity=".25"/>
  <path d="M150 230h18" stroke="#000" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
  <path d="M650 196c6 2 10 8 10 16l-14 1c0-8 1-13 4-17z" fill="#d1162b"/>
  <path d="M532 204c14-2 34-2 48 2v8c-14-3-34-3-48-1z" fill="#16181a" opacity=".6"/>
  <path d="M200 238a50 50 0 0 1 100 0zM504 238a50 50 0 0 1 100 0z" fill="#0f1113"/>
  <use href="#wh" x="250" y="238"/><use href="#wh" x="554" y="238"/>
</svg>`;

const COLORS = [["Oransje","#ff5a1f"],["Rød","#c8102e"],["Gul","#f2c200"],["Lime","#8bc34a"],["Blå","#1f5fbf"],["Turkis","#1aa3a3"],["Sølv","#b8bcc2"],["Grå","#5d6268"],["Svart","#17191c"],["Hvit","#f2f2f0"]];

/* Oversiktskart: [x, y, bredde, høyde, kort navn] i et 400×760 bilomriss, fronten øverst */
const MAPZ = {
  innsiden: { vb: "30 130 340 360", z: { alt: [90,150,220,30,"Frontrute"], fotbronn: [78,188,82,62,"Fotbrønn"], forer: [78,255,82,68,"Ratt"], dash: [165,188,70,135,"Dashbord"], passasjer: [240,188,82,135,"Passasjer"], konsoll: [165,328,70,140,"Konsoll"] } },
  motorrom: { vb: "30 440 340 310", z: { alt: [110,512,180,30,"Tilgang"], venstre: [78,548,78,165,"Intercooler"], midt: [161,548,78,100,"Motor"], hoyre: [244,548,78,165,"Reim"], bak: [161,653,78,60,"Turbo"] } },
  under:    { vb: "20 10 360 740", z: { foran: [70,40,260,205,"Foran"], midt: [70,252,260,240,"Midten"], bak: [70,499,260,230,"Bak"] } },
};
const mapSvg = name => {
  const M = MAPZ[name], used = new Set(SC[name].comps.map(c => c.z));
  const k = name === "under" ? 2 : 1;
  const zones = Object.entries(M.z).filter(([id]) => used.has(id)).map(([id, [x, y, w, hh, t]]) => { const fs = Math.min(15 * k, (w - 10) / (t.length * 0.6));
    return `<g class="mz" tabindex="0" role="button" data-zone="${id}" aria-label="${zoneName(name, id)}">
    <rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${14 * k}"/><text x="${x + w/2}" y="${y + hh/2 + fs * 0.35}" text-anchor="middle" style="font-size:${fs.toFixed(1)}px">${t}</text>
    <circle cx="${x + w - 12 * k}" cy="${y + 12 * k}" r="${10 * k}"/><text class="n" x="${x + w - 12 * k}" y="${y + 12 * k + 4 * k}" text-anchor="middle" style="font-size:${12 * k}px">${SC[name].comps.filter(c => c.z === id).length}</text></g>`; }).join("");
  return `<svg viewBox="${M.vb}" role="group" aria-label="Oversiktskart, fronten øverst" class="map">
    <path d="M130 20h140c50 0 72 30 72 80v560c0 50-22 80-72 80H130c-50 0-72-30-72-80V100c0-50 22-80 72-80z" class="body"/>
    ${[[38,90],[342,90],[38,580],[342,580]].map(([x,y]) => `<rect x="${x-14}" y="${y}" width="28" height="96" rx="10" class="wh"/>`).join("")}
    <path d="M78 180c40-16 204-16 244 0" class="line"/><path d="M78 500h244" class="line"/>
    ${name !== "under" ? `<rect x="80" y="330" width="78" height="130" rx="22" class="seat"/><rect x="242" y="330" width="78" height="130" rx="22" class="seat"/>` : ""}
    <text x="200" y="${name === "motorrom" ? 470 : name === "under" ? 34 : 146}" text-anchor="middle" class="lbl" style="font-size:${name === "under" ? 20 : 12}px">${name === "motorrom" ? "MOTORROMMET BAK" : "FORAN ↑"}</text>
    ${zones}</svg>`;
};

const SAMCOL = {"Strøm":"#e0a400","Signal":"#2f8fe0","Hovedstrøm":"#d63b3b","Ekstra":"#6a6d72"};
const samSvg = () => {
  /* Plassering som på baksiden av SAM (der pluggene sitter). Koordinater i et 1100×1420-rutenett. */
  const L = {
    "N11-7":  {x:355, y:190, w:100, h:210, dir:"v", lx:405, ly:160, a:"middle"},
    "N11-3":  {x:530, y:85,  w:335, h:125, dir:"h", lx:698, ly:262, a:"middle"},
    "N11-4":  {x:895, y:75,  w:165, h:205, dir:"v", lx:978, ly:50,  a:"middle"},
    "N11-6":  {x:480, y:450, w:165, h:205, dir:"v", lx:562, ly:712, a:"middle"},
    "N11-2":  {x:895, y:305, w:130, h:330, dir:"v", lx:870, ly:485, a:"end"},
    "N11-1":  {x:895, y:670, w:130, h:330, dir:"v", lx:870, ly:850, a:"end"},
    "N11-5":  {x:225, y:870, w:335, h:130, dir:"h", lx:590, ly:950, a:"start"},
    "N11-8":  {x:145, y:1170, w:230, h:185, dir:"g", lx:260, ly:1145, a:"middle"},
    "N11-9":  {x:440, y:1170, w:230, h:185, dir:"g", lx:555, ly:1145, a:"middle"},
    "N11-10": {x:730, y:1225, w:330, h:125, dir:"h", lx:895, ly:1200, a:"middle"},
  };
  const pinsOf = (c, b) => {
    const r = [];
    if (b.dir === "g") {
      for (let row = 0; row < 3; row++) for (let i = 0; i < 10; i++) {
        const px = b.x + 18 + i * ((b.w - 36) / 9) - 7, py = b.y + 26 + row * 50;
        r.push(row === 1 ? `<rect x="${px}" y="${py}" width="14" height="22" rx="3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>` : `<rect x="${px}" y="${py}" width="14" height="22" rx="3" fill="#fff" opacity=".9"/>`);
      }
      return r.join("");
    }
    for (let i = 0; i < c.pins; i++) {
      if (b.dir === "h") { const px = b.x + 24 + i * ((b.w - 48) / Math.max(1, c.pins - 1)) - 7; r.push(`<rect x="${px}" y="${b.y + b.h - 58}" width="14" height="34" rx="3" fill="#fff" opacity=".9"/>`); }
      else { const py = b.y + 30 + i * ((b.h - 60) / Math.max(1, c.pins - 1)) - 7; r.push(`<rect x="${b.x + b.w/2 - 26}" y="${py}" width="52" height="14" rx="3" fill="#fff" opacity=".9"/>`); }
    }
    return r.join("");
  };
  const blocks = SAM_CONN.filter(c => L[c.id]).map(c => { const b = L[c.id], col = SAMCOL[c.kind];
    return `<g class="blk" tabindex="0" role="link" data-conn="${c.id}" aria-label="Kontakt ${c.id}">
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="22" fill="${col}"/>${pinsOf(c, b)}
      <text x="${b.lx}" y="${b.ly}" text-anchor="${b.a}" fill="currentColor">${c.id}</text></g>`; }).join("");
  const main = SAM_CONN.find(c => c.id === "N11-11");
  return `<svg viewBox="0 0 1100 1420" role="group" aria-label="Kontaktene bak på SAM-enheten, plassert slik de sitter" style="color:var(--ink)">
    <rect x="6" y="6" width="1088" height="1408" rx="36" fill="none" stroke="var(--line)" stroke-width="6"/>
    <path d="M6 1090H1094" stroke="var(--line)" stroke-width="6"/>
    <rect x="75" y="165" width="220" height="360" rx="22" fill="none" stroke="var(--mut)" stroke-opacity=".5" stroke-width="5" stroke-dasharray="14 10"/>
    <g class="blk" tabindex="0" role="link" data-conn="N11-11" aria-label="Kontakt N11-11">
      <path d="M50 690a55 55 0 1 1 110 0V1090H50z" fill="${SAMCOL[main.kind]}"/><circle cx="105" cy="680" r="34" fill="#fff" opacity=".9"/>
      <text x="105" y="570" text-anchor="middle" fill="currentColor">N11-11</text></g>
    ${blocks}
  </svg>`;
};
