/* Roadster Diagnose – tegningene: bilen, områdekartene og SAM-kontaktene. */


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
