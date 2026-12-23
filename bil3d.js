/* Roadster Diagnose – bilen i 3D: en liten, nøytral toseter tegnet for appen, ikke en kopi av en bestemt bil.
   Akselavstand og høyde er valgt så delene inni havner omtrent der de sitter i virkeligheten.
   Én enhet er ca. 54 cm. x: fronten er minus, y: opp, z: pluss er venstre side (førersiden).
   Karosseriet er én glatt flate der spalter, lykter og rister males i fargeleggingen.
   «Gjennomsiktig» viser delene inni, med delene fra kunnskapsbasen plassert omtrent der de sitter. */
if (window.K3) {
const {V, cl, sg, M, C, std, patch, tex, mesh, grp, at, rot, shape, hole, ext, box, lat, ax, cyl, pipe, tub, helix, gear, skrue, glow, fade, act, prikk, def, U} = K3;
const T = THREE, PI = Math.PI, F = -2.08, B = 2.08;

/* myk kurve gjennom punktene [x, y] */
const kurve = tb => x => { if (x <= tb[0][0]) return tb[0][1]; for (let i = 1; i < tb.length; i++) if (x <= tb[i][0]) { const a = tb[Math.max(0, i - 2)], b = tb[i - 1], c = tb[i], d = tb[Math.min(tb.length - 1, i + 1)], h = c[0] - b[0], t = (x - b[0]) / h, m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h, u = t * t, v = u * t; return (2 * v - 3 * u + 1) * b[1] + (v - 2 * u + t) * m1 + (3 * u - 2 * v) * c[1] + (v - u) * m2; } return tb[tb.length - 1][1]; };
const bukt = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));

/* ---------- karosseriets form ---------- */
const skjerm = kurve([[-3.2, .98], [-2.95, 1.1], [-2.55, 1.29], [-2.1, 1.4], [-1.6, 1.42], [-1, 1.41], [-.2, 1.43], [.7, 1.47], [1.4, 1.55], [2.05, 1.62], [2.7, 1.6], [3.2, 1.55]]);
const midt = kurve([[-3.2, .96], [-2.9, 1.1], [-2.4, 1.24], [-1.9, 1.36], [-1.35, 1.46], [-.8, 1.46], [.7, 1.48], [1.4, 1.56], [2.1, 1.64], [2.7, 1.645], [3.0, 1.665], [3.2, 1.66]]);
const bredde = x => 1.36 + .085 * bukt(x, F, .62) + .11 * bukt(x, B, .72) - .02 * bukt(x, -.3, .8) - .16 * Math.max(0, (-x - 2.35) / .8) ** 1.6 - .1 * Math.max(0, (x - 2.5) / .7) ** 1.8;
const bunn = .36;
/* tverrsnitt: punkter fra bunnen til midten av panseret, tegnet som en myk kurve */
const snitt = x => { const b = bredde(x), t = skjerm(x), m = midt(x); return [[0, bunn], [b * .55, bunn], [b * .86, bunn + .005], [b * .965, bunn + .07], [b * .985, bunn + .25], [b * 1.0, .86], [b * .995, t - .36], [b * .965, t - .17], [b * .885, t - .045], [b * .74, t], [b * .5, (t + m) / 2 + .012], [b * .24, m + .004], [0, m]]; };
const NA = 60;
const linje = (P, u) => { const n = P.length - 1, q = cl(u * n, 0, n - 1e-6), i = q | 0, t = q - i, g = k => P[cl(k, 0, n)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), h = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); return [h(0), h(1)]; };
const overflate = () => {
  const p = [], id = [], R = [];
  const ende = [0, .14, .28, .42, .55, .66, .75, .83, .89, .935, .965, .985, .996];
  ende.forEach(e => R.push([-2.86 - .32 * Math.pow(1 - Math.pow(e, 3), 1 / 2.1), e]));
  for (let i = 1; i < 110; i++) R.push([-2.86 + 5.74 * i / 110, 1]);
  [...ende].reverse().forEach(e => R.push([2.88 + .28 * Math.pow(1 - Math.pow(e, 3.6), 1 / 2), e]));
  const rad = NA * 2;
  for (const [x, e] of R) { const S = snitt(x);
    for (let j = 0; j <= rad; j++) { const s = j <= NA ? 1 : -1, u = j <= NA ? j / NA : 2 - j / NA; let [z, y] = linje(S, u); const my = .84; z = Math.max(0, z) * (.0 + e); y = my + (y - my) * e;
      /* fronten buer i plan, hekken litt */
      const zz = z / 1.4, bx = x < 0 ? .42 * zz ** 2.6 * cl((-x - 1.9) / 1.25) ** 1.5 : -.2 * zz ** 3 * cl((x - 2.2) / .95) ** 1.5;
      const luke = x < 0 ? .11 * sg(y, .7, 1.45) * cl((-x - 2.4) / .7) : -.05 * cl((.8 - y) / .5) * cl((x - 2.7) / .4);
      p.push(x + bx + luke, y, s * z); } }
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals();
  /* sømmen under bilen */
  const n = g.attributes.normal; for (let i = 0; i < R.length; i++) { const a = i * (rad + 1), b = a + rad; const q = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), 0).normalize(); n.setXYZ(a, q.x, q.y, 0); n.setXYZ(b, q.x, q.y, 0); }
  return g; };

/* ---------- maling: masker i bilens egne koordinater ---------- */
const LAKK = {value: C("#ff5a1f")}, CELLE = {value: C("#3b3e42")};
const maling = s => {
  s.uniforms.uLakk = LAKK; s.uniforms.uCelle = CELLE;
  s.vertexShader = "varying vec3 vO;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;");
  s.fragmentShader = `varying vec3 vO;uniform vec3 uLakk,uCelle;
float aa(float d){float w=max(fwidth(d),.0012);return smoothstep(-w,w,d);}
float spalt(float d){return 1.-smoothstep(.006,.006+max(fwidth(d)*1.3,.006),abs(d));}
float rrekt(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
` + s.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
 float az=abs(vO.z);
 float hf=distance(vO.xy,vec2(-2.08,.53)),hb=distance(vO.xy,vec2(2.08,.53));
 if(az>.7&&(hf<.655||hb<.665))discard;
 if(vO.y>1.2&&az<1.07&&vO.x>-1.2&&vO.x<1.1)discard;`)
  .replace("#include <color_fragment>", `#include <color_fragment>
 vec3 lk=uLakk;float ru=.34,me=.12,sp=0.;float side=smoothstep(.95,1.05,az);
 /* mørk kanal nederst */
 float doerB=.62+.16*(vO.y-1.);float celle=aa(.50+.02*sin(vO.x*2.)-vO.y)*side*aa(1.36-abs(vO.x));
 /* dør, front- og bakskjerm, panser, bakluke. Alt regnes overalt, så kantene blir rene */
 float yd=step(.86,az);sp=max(spalt(vO.x+1.04-.09*(vO.y-1.))*aa(vO.y-.6),max(spalt(vO.x-doerB)*aa(vO.y-.6),spalt(vO.y-.6)*aa(vO.x+1.07)*aa(.62-vO.x)))*yd;
 float hz=.98-.2*smoothstep(1.9,2.75,-vO.x),kp=step(1.04,vO.y)*step(vO.x,-1.28);
 sp=max(sp,max(spalt(az-hz)*aa(vO.x+2.62),spalt(vO.x+2.62+.12*az*az)*aa(hz-az))*kp);
 float bl=step(1.45,vO.y)*step(1.55,vO.x);sp=max(sp,max(spalt(az-.98)*aa(vO.x-1.6),spalt(vO.x-1.6)*aa(.98-az))*bl);
 float hk=step(2.9,vO.x);sp=max(sp,max(spalt(vO.y-1.13)*aa(.98-az),spalt(az-.98)*aa(vO.y-1.13))*hk);
 lk=mix(lk,uCelle,celle);ru=mix(ru,.42,celle);me=mix(me,.55,celle);
 /* luftinntak foran, bak dørene og hekkpanel */
 float sort=0.;
 sort=max(aa(-rrekt(vec2(vO.z,vO.y-.62),vec2(.62,.115),.1)),aa(-rrekt(vec2(az-.98,vO.y-.6),vec2(.17,.1),.09)))*step(vO.x,-2.7);
 sort=max(sort,aa(-rrekt(vec2(vO.x-1.12-.35*(vO.y-1.2),vO.y-1.2),vec2(.15,.13),.07))*step(1.,az));
 sort=max(sort,aa(-rrekt(vec2(vO.z,vO.y-.56),vec2(.86,.17),.12))*step(2.75,vO.x));
 float rib=.55+.45*step(.5,fract(vO.y*22.));
 lk=mix(lk,vec3(.012)*rib,sort);ru=mix(ru,.6,sort);me=mix(me,.0,sort);
 /* frontlykt: mørkt glass med to runde lys */
 {vec3 e=vec3(vO.x+2.62,vO.y-1.13,az-.99);e.xy=mat2(.94,-.34,.34,.94)*e.xy;float l=length(e/vec3(.44,.14,.245))-1.;float g=aa(-l)*step(vO.x,-1.9);
  float d1=length(vec2(vO.z>0.?vO.z-.92:vO.z+.92,(vO.y-1.045)*1.12))-.105,d2=length(vec2(vO.z>0.?vO.z-1.075:vO.z+1.075,(vO.y-1.16)*1.05))-.075;
  vec3 gl=mix(vec3(.035,.038,.042),vec3(.93,.95,.98),max(aa(-d1),aa(-d2)));gl=mix(gl,vec3(.12),max(spalt(d1*.5),spalt(d2*.5)));lk=mix(lk,gl,g);ru=mix(ru,.06,g);me=mix(me,.1,g);sp=max(sp*(1.-g),spalt(l*.16)*.8*step(vO.x,-1.9));}
 /* baklykter: to runde på hver side */
 {float a=length(vec2(az-1.06,vO.y-1.4))-.135,b=length(vec2(az-1.06,vO.y-1.09))-.115;float kk=step(2.6,vO.x),la1=aa(-a)*kk,la2=aa(-b)*kk;lk=mix(lk,vec3(.55,.012,.01)*(1.+.6*smoothstep(-.02,-.1,a)),la1);lk=mix(lk,vec3(.42,.012,.01),la2);ru=mix(ru,.1,max(la1,la2));sp=max(sp*(1.-max(la1,la2)),max(spalt(a),spalt(b))*kk);}
 /* tanklokk på høyre side */
 sp=max(sp,spalt(length(vec2(vO.x-1.42,vO.y-1.38))-.12)*step(vO.z,-1.));
 if(hf<.7&&az>.7)lk*=mix(.35,1.,smoothstep(.655,.69,hf));if(hb<.71&&az>.7)lk*=mix(.35,1.,smoothstep(.665,.7,hb));
 lk*=1.-.88*sp;if(vO.y<.4)lk=mix(lk,vec3(.01),.9);
 diffuseColor.rgb*=lk;`)
  .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=ru;").replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor=me;"); };
maling.navn = "lakk";

/* ---------- gjennomsiktig skall ---------- */
const skallMat = (farge, a = 1) => { const u = {uA: {value: 0}, uF: farge}; const m = new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: u,
  vertexShader: "varying vec3 n,v,o;void main(){o=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}",
  fragmentShader: `uniform float uA;uniform vec3 uF;varying vec3 n,v,o;void main(){float az=abs(o.z);if(${a === 1 ? "az>.7&&(distance(o.xy,vec2(-2.08,.53))<.655||distance(o.xy,vec2(2.08,.53))<.665)" : "false"})discard;float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(pow(mix(uF,vec3(.2),.12),vec3(.4545)),uA*(.05+.85*f));}`}); return m; };

/* ---------- hjul ---------- */
const lagHjul = () => { const g = grp(ax(lat([[.4, -.19], [.45, -.235], [.5, -.225], [.532, -.17], [.545, -.08], [.547, .08], [.532, .17], [.5, .225], [.45, .235], [.4, .19]], "rub", 72), "z"));
  for (const z of [-.11, -.035, .035, .11]) g.add(at(mesh(new T.TorusGeometry(.546, .006, 5, 60), M.plast), 0, 0, z));
  g.add(pipe(.41, .365, .42, "alu", "z", .02, 72), at(pipe(.418, .4, .03, "steel", "z", .008, 72), 0, 0, .2));
  const ek = shape([[-.036, .1], [.036, .1], [.05, .24], [.062, .385], [-.062, .385], [-.05, .24]], .02);
  for (let i = 0; i < 10; i++) { const s = ext(ek, .1, .165, M.alu, .016, 4); s.rotation.z = i * PI / 5; g.add(s); }
  g.add(at(cyl(.125, .1, "alu", "z", .03), 0, 0, .12), at(cyl(.052, .03, "plast", "z", .01), 0, 0, .175));
  for (let i = 0; i < 3; i++) g.add(at(cyl(.017, .03, "steel", "z", .005, 12), Math.cos(i * 2.094 + .5) * .085, Math.sin(i * 2.094 + .5) * .085, .17)); return g; };

/* ---------- kupé og tak ---------- */
const taklinje = {soft: kurve([[-1.52, 1.44], [-1.1, 1.75], [-.7, 1.99], [-.3, 2.12], [.1, 2.16], [.5, 2.13], [.85, 2.02], [1.15, 1.85], [1.5, 1.63]]), coupe: kurve([[-1.52, 1.44], [-1.1, 1.75], [-.7, 1.99], [-.3, 2.12], [.1, 2.16], [.6, 2.14], [1.2, 2.03], [1.9, 1.86], [2.5, 1.72]])};
const kupe = (type) => { const tk = taklinje[type], x0 = -1.5, x1 = type === "soft" ? 1.46 : 2.42, nx = 60, na = 48, p = [], uv = [], id = [];
  const bw = x => 1.13 - .035 * x - .1 * Math.max(0, x - .8) ** 1.3 - .08 * Math.max(0, -x - .9);
  const pkt = (x, a, o = 0) => { const t = tk(x) + o, y0 = Math.min(1.4, t - .02), w = bw(x) + o, s = Math.sin(a), c = Math.cos(a), k = Math.pow(Math.abs(s), .62); return V(x + (x < -.3 ? .16 * (1 - Math.abs(c)) * -1 * cl((-x - .3) / 1.2) + .16 * cl((-x - .3) / 1.2) * 0 : 0), y0 + (t - y0) * k, Math.sign(c) * Math.pow(Math.abs(c), .6) * w * (1 - .27 * k)); };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) { const x = x0 + (x1 - x0) * i / nx, q = pkt(x, j / na * PI); p.push(q.x, q.y, q.z); uv.push(x, j / na); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); return {g, pkt}; };
/* takflaten deles i glass (gjennomsiktig) og tett (tak, stolper). x langs bilen, u rundt buen */
const TAK = {soft: "float tett=max(step(-.56,x)*step(.17,u),step(.72,x));float ap=abs(u-(.165+.05*(x+.56)))-.022;tett=max(tett,step(ap,0.)*step(x,-.4));tett=max(tett,step(abs(x+.02-.0),.0));", coupe: "float tett=step(-.56,x)*step(.17,u)*step(x,1.02);float ap=abs(u-(.165+.05*(x+.56)))-.022;tett=max(tett,step(ap,0.)*step(x,-.4));tett=max(tett,step(.72,x)*step(x,.98));tett=max(tett,step(.98,x)*step(u,.2));"};
const takMat = (type, glass) => { const e = s => { s.uniforms.uCelle = CELLE; s.uniforms.uLakk = LAKK; s.vertexShader = "varying vec2 vT;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvT=uv;"); s.fragmentShader = "varying vec2 vT;uniform vec3 uCelle,uLakk;\n" + s.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\nfloat x=vT.x,u=.5-abs(vT.y-.5);${TAK[type]}if(${glass ? "tett>.5" : "tett<.5"})discard;`)
    .replace("#include <color_fragment>", glass ? "#include <color_fragment>" : `#include <color_fragment>\nfloat stolpe=step(x,-.5);float boyle=${type === "soft" ? "smoothstep(.70,.715,x)*(1.-smoothstep(.87,.885,x))*step(u,.2)" : "step(.72,x)*step(x,.98)"};diffuseColor.rgb=mix(${type === "soft" ? "vec3(.02)" : "vec3(.02)"},uCelle,max(stolpe,boyle));${type === "coupe" ? "if(x>.98)diffuseColor.rgb=uLakk;" : ""}`); };
  e.navn = "tak" + type + (glass ? "g" : "t");
  return glass ? patch(new T.MeshPhysicalMaterial({color: C("#10181d"), metalness: 0, roughness: .04, clearcoat: 1, transparent: true, opacity: .5, depthWrite: false}), e) : patch(new T.MeshStandardMaterial({color: 0xffffff, roughness: type === "soft" ? .9 : .35, metalness: 0, side: T.DoubleSide}), e); };

/* ---------- omtrentlige plasser for delene i kunnskapsbasen. [x, y, z] ---------- */
const PLASS = {
  /* kupé */
  viskerbrett: [-1.5, 1.42, 0], instrument: [-.86, 1.36, .56], pods: [-.98, 1.52, 0], knapper: [-1.06, 1.42, .0], midtdyse: [-.84, 1.3, 0], radio: [-.8, 1.17, 0], varme: [-.76, 1.03, 0], ratt: [-.55, 1.28, .56], hendler: [-.68, 1.26, .8],
  obd: [-.78, 1.0, .46], sam: [-1.12, 1.05, .74], pedaler: [-1.28, .74, .56], fotbronnF: [-1.0, .52, .56], bryterrekke: [-.58, .86, 0], gir: [-.36, .86, 0], speil: [-.14, .8, 0], handbrekk: [.12, .8, 0], hanskerom: [-.86, 1.16, -.62], fotbronnP: [-1.0, .52, -.56],
  /* motorrom */
  motordeksel: [2.0, 1.66, 0], oljelokk: [2.0, 1.46, -.1], tennspole: [1.78, 1.36, .12], plugger: [2.16, 1.3, .3], manifold: [1.55, 1.3, -.05], ventilasjon: [1.86, 1.44, -.36], turbo: [2.5, .92, .2], wastegate: [2.62, 1.1, -.1], eksosmanifold: [2.32, 1.02, .02], intercooler: [1.82, .86, 1.0], icslanger: [2.1, 1.08, .8], cyclevalve: [1.95, 1.2, .72],
  luftfilter: [2.42, 1.3, -.82], reim: [1.98, .86, -.78], bensinfilter: [1.32, .98, 1.08], baklys: [2.96, 1.25, 1.0],
  /* under */
  bremserForan: [F, .54, .98], fjaerForan: [F, 1.12, .84], baerearm: [-1.98, .46, .66], stabstag: [-1.78, .66, .86], styrestag: [-1.82, .58, .42], radiator: [-2.78, .74, 0], absenhet: [-1.95, .84, -.42], batteri: [-2.28, .98, .22], kjolror: [-.2, .4, 0], bremseror: [.1, .44, .78], scoop: [1.36, .38, .72],
  bunnpanne: [1.96, .44, -.16], oljefilter: [2.32, .56, -.34], clutchakt: [1.6, .44, .42], girmotor: [2.16, .7, .74], jordpunkt: [1.62, .72, .74], girkasse: [1.96, .66, .52], drivaksel: [B, .56, .86], trommel: [B, .54, 1.0], eksos: [2.78, .58, 0], motorfester: [1.42, .74, -.3],
};
window.BILPLASS = PLASS;

const lagInnmat = () => { const I = new T.Group(), D = {}; const d = (id, ...o) => { const g = grp(...o); (Array.isArray(id) ? id : [id]).forEach(k => D[k] = g); I.add(g); return g; };
  /* foran */
  const rad = grp(box(.1, .56, 1.3, "alu", .03)); for (let i = 0; i < 11; i++) rad.add(at(box(.12, .012, 1.22, "dark", 0, 0), 0, -.23 + i * .046, 0)); rad.add(at(pipe(.25, .22, .1, "plast", "x"), .1, 0, 0), at(cyl(.07, .14, "plast", "x"), .1, 0, 0)); for (let i = 0; i < 6; i++) { const b = box(.03, .17, .07, "plast", .01); b.position.set(0, .13, 0); const w = grp(b); w.rotation.x = i * PI / 3; rad.add(at(w, .1, 0, 0)); } rad.rotation.z = .12; d("radiator", at(rad, -2.78, .74, 0));
  const ba = grp(box(.42, .44, .74, "plast", .04), at(box(.44, .08, .76, "plast2", .02), 0, .2, 0)); ba.add(at(cyl(.035, .08, "sat"), .08, .27, .26), at(cyl(.035, .08, "sat"), .08, .27, -.26), at(cyl(.05, .05, "red"), .08, .25, .26)); d("batteri", at(ba, -2.28, .92, .1));
  d("absenhet", at(grp(box(.26, .24, .24, "alu", .02), at(cyl(.09, .2, "dark", "x"), .2, 0, 0), at(box(.12, .22, .26, "plast", .02), -.16, 0, 0)), -1.95, .84, -.46));
  for (const [navn, X, s] of [["f", F, 1], ["f", F, -1], ["b", B, 1], ["b", B, -1]]) { const z = s * 1.02;
    if (navn === "f") { const sk = grp(at(cyl(.3, .05, "disc", "z"), 0, 0, 0), at(cyl(.14, .09, "cast", "z"), 0, 0, .03), at(box(.12, .3, .16, "sat", .04), .24, .02, -.01)); const o = d(s > 0 ? "bremserForan" : "_1", at(sk, X, .54, z)); if (s < 0) o.scale.z = 1;
      const fj = grp(at(cyl(.045, .8, "dark"), 0, -.08, 0), at(helix(.125, .32, 4.5, .02, M.blue), 0, -.02, 0), at(cyl(.15, .04, "dark"), 0, .32, 0), at(cyl(.14, .03, "dark"), 0, -.04, 0)); fj.rotation.x = -s * .1; d(s > 0 ? "fjaerForan" : "_2", at(fj, X, .93, s * .8));
      d(s > 0 ? "baerearm" : "_3", tub([V(X + .02, .42, s * .9), V(X + .2, .42, s * .62), V(X + .42, .44, s * .34)], .035, "dark", 14), tub([V(X, .42, s * .9), V(X - .12, .42, s * .6), V(X - .16, .44, s * .34)], .03, "dark", 14));
      d(s > 0 ? "styrestag" : "_4", tub([V(X + .2, .6, s * .88), V(X + .27, .6, s * .3)], .02, "sat", 8)); d(s > 0 ? "stabstag" : "_5", tub([V(X + .26, .46, s * .84), V(X + .28, .84, s * .84)], .017, "sat", 8)); }
    else { const tr = grp(cyl(.23, .15, "cast", "z", .03), at(cyl(.1, .18, "dark", "z"), 0, 0, .02), at(gear(.13, 24, .04, "dark", .015, .06), 0, 0, -.12)); d(s > 0 ? "trommel" : "_6", at(tr, X, .54, z)); d(s > 0 ? "drivaksel" : "_7", tub([V(X, .54, s * .92), V(X - .05, .58, s * .5)], .035, "sat", 8), at(ax(lat([[.05, 0], [.1, .02], [.075, .05], [.1, .08], [.07, .11], [.085, .14], [.05, .17]], "rub", 20), "z"), X, .545, s * .78 - .08)); const fj = grp(cyl(.04, .6, "dark"), at(helix(.11, .36, 5, .02, M.blue), 0, -.12, 0)); d("_8" + s, at(fj, X + .16, .92, s * .8)); } }
  D.styrestag.add(tub([V(-1.81, .6, .32), V(-1.81, .6, -.32)], .045, "dark", 6));
  /* kupé */
  const dash = ext(shape([[-.28, -.2], [.18, -.26], [.26, -.02], [.1, .14], [-.28, .1]], .07), -1.08, 1.08, "plast2", .04); I.add(at(dash, -1.0, 1.28, 0));
  d("instrument", at(rot(cyl(.17, .1, "plast", "x"), 0, 0, 0), -.8, 1.39, .56), at(cyl(.15, .02, "white", "x"), -.745, 1.39, .56)); d("pods", ...[-.09, .09].map(z => at(grp(cyl(.075, .12, "plast", "x"), at(cyl(.062, .02, "white", "x"), .06, 0, 0)), -.98, 1.5, z)));
  d("knapper", at(box(.06, .03, .3, "grey", .01), -1.0, 1.43, 0)); d("midtdyse", at(box(.05, .08, .34, "dark", .01), -.77, 1.31, 0)); d("radio", at(box(.06, .1, .34, "plast", .01), -.75, 1.18, 0), at(box(.02, .05, .16, "cu", 0, 0), -.715, 1.18, 0)); d("varme", at(box(.06, .1, .34, "plast2", .01), -.72, 1.05, 0), ...[-.1, 0, .1].map(z => at(cyl(.032, .03, "sat", "x"), -.685, 1.05, z)));
  const ra = grp(mesh(new T.TorusGeometry(.2, .026, 12, 44), M.plast), at(cyl(.07, .06, "plast", "z"), 0, 0, 0)); for (const a of [0, 2.2, 4.1]) ra.add(rot(at(box(.04, .16, .03, "sat", .01), Math.cos(a + PI / 2) * .11, Math.sin(a + PI / 2) * .11, 0), 0, 0, a)); ra.rotation.set(0, PI / 2, 0); const rw = grp(ra); rw.rotation.z = .38; d("ratt", at(rw, -.56, 1.27, .56), tub([V(-.6, 1.24, .56), V(-.98, 1.1, .56)], .04, "dark", 6)); d("hendler", tub([V(-.67, 1.25, .56), V(-.66, 1.27, .8)], .014, "plast", 5), tub([V(-.67, 1.25, .56), V(-.66, 1.27, .32)], .014, "plast", 5));
  d("obd", at(box(.05, .07, .16, "plast", .01), -.8, 1.0, .46)); const sam = grp(box(.24, .3, .32, "plast", .03)); ["red", "blue", "yel", "grn", "cu", "white"].forEach((c, i) => sam.add(at(box(.05, .05, .05, c, .008, .004), .13, .08 - (i / 3 | 0) * .09, -.09 + (i % 3) * .09))); d("sam", at(sam, -1.14, 1.03, .76));
  d("pedaler", ...[.48, .62].map(z => at(grp(rot(box(.03, .34, .04, "sat", .01), 0, 0, -.35), at(rot(box(.03, .09, .1, "rub", .01), 0, 0, -.6), .07, -.16, 0)), -1.32, .82, z))); d("fotbronnF", at(rot(box(.6, .02, .72, "grey", .04, .008), 0, 0, 0), -.98, .5, .58)); d("fotbronnP", at(box(.6, .02, .72, "grey", .04, .008), -.98, .5, -.58)); d("hanskerom", at(box(.05, .16, .5, "plast", .03), -.8, 1.17, -.62));
  I.add(at(box(1.5, .22, .26, "plast2", .05), .05, .62, 0)); d("bryterrekke", at(box(.08, .04, .2, "sat", .01), -.58, .77, 0)); d("gir", at(cyl(.02, .16, "sat"), -.34, .8, 0), at(mesh(new T.SphereGeometry(.05, 16, 12), M.plast), -.34, .9, 0), at(cyl(.03, .02, "steel"), -.24, .74, .05)); d("speil", at(cyl(.035, .04, "plast"), -.12, .75, 0)); d("handbrekk", rot(at(cyl(.03, .34, "plast", "x"), .16, .8, 0), 0, 0, .18));
  for (const z of [.56, -.56]) { const st = grp(at(box(.6, .14, .54, "plast2", .07), 0, 0, 0), at(rot(box(.17, .86, .52, "plast2", .07), 0, 0, -.24), .36, .42, 0), at(rot(box(.12, .2, .28, "plast2", .05), 0, 0, -.24), .5, .92, 0)); for (const q of [-.2, .2]) st.add(at(rot(box(.1, .6, .09, "plast", .03), 0, 0, -.24), .25, .4, q), at(box(.5, .05, .09, "plast", .03), -.02, .08, q)); (D._seter = D._seter || (() => { const q = new T.Group(); I.add(q); return q; })()).add(at(st, .02, .68, z)); }
  /* motor og girkasse på tvers bak */
  const mo = grp(at(K3.stope(.66, .5, .86, "cast", {ribber: 0}), 0, 0, 0)); I.add(at(mo, 1.94, .78, -.16)); for (let i = 0; i < 5; i++) mo.add(at(box(.7, .4, .03, "cast", .01), 0, 0, -.34 + i * .17));
  mo.add(at(box(.56, .24, .84, "alu", .04), 0, .37, 0)); d("bunnpanne", at(ext(shape([[-.32, .12], [.32, .12], [.24, -.1], [-.22, -.1]], .04), -.4, .4, "alu", .02), 1.96, .46, -.16));
  d(["motordeksel"], at(box(.5, .1, .8, "plast", .05), 1.94, 1.33, -.16)); d("oljelokk", at(cyl(.06, .06, "yel"), 2.04, 1.41, -.32)); d("tennspole", ...[0, 1, 2].map(i => at(box(.12, .08, .16, "dark", .02), 1.78, 1.42, -.42 + i * .26))); d("plugger", ...[0, 1, 2].map(i => at(rot(cyl(.03, .2, "white"), 0, 0, -.5), 2.24, 1.2, -.42 + i * .26)));
  d("manifold", at(cyl(.12, .84, "plast2", "z"), 1.5, 1.24, -.16), ...[0, 1, 2].map(i => tub([V(1.52, 1.2, -.42 + i * .26), V(1.66, 1.08, -.42 + i * .26)], .06, "plast2", 6)), at(cyl(.09, .1, "alu", "z"), 1.5, 1.24, .32)); d("ventilasjon", tub([V(1.88, 1.36, -.5), V(1.74, 1.48, -.52), V(1.56, 1.34, -.5)], .025, "rub", 12));
  d("eksosmanifold", ...[0, 1, 2].map(i => tub([V(2.24, 1.02, -.42 + i * .26), V(2.4, 1.0, -.38 + i * .24), V(2.46, .94, .02)], .055, "iron", 12))); const tu = grp(ax(lat([[.05, -.1], [.17, -.09], [.2, 0], [.17, .09], [.05, .1]], "iron", 30), "z"), at(ax(lat([[.05, -.09], [.17, -.08], [.2, 0], [.17, .08], [.05, .09]], "alu", 30), "z"), 0, 0, .28), at(cyl(.07, .2, "cast", "z"), 0, 0, .14), at(pipe(.1, .075, .12, "alu", "z"), 0, 0, .42)); d("turbo", at(tu, 2.52, .86, .02)); d("wastegate", at(cyl(.09, .08, "brass"), 2.6, 1.14, .24), tub([V(2.6, 1.1, .24), V(2.6, .96, .02)], .012, "steel", 5));
  const ic = grp(box(.34, .44, .14, "alu", .03)); for (let i = 0; i < 8; i++) ic.add(at(box(.3, .012, .15, "dark", 0, 0), 0, -.18 + i * .05, 0)); d("intercooler", at(ic, 1.82, .8, 1.0), at(pipe(.15, .13, .06, "plast", "z"), 1.82, .8, .88)); d("icslanger", tub([V(2.52, .9, .46), V(2.46, 1.06, .76), V(2.1, 1.08, .94), V(1.9, 1.02, .98)], .06, "rub", 20), tub([V(1.74, 1.02, .98), V(1.6, 1.24, .84), V(1.5, 1.24, .4)], .06, "rub", 16)); d("cyclevalve", at(box(.08, .1, .08, "plast2", .02), 1.62, 1.34, .82));
  d("luftfilter", at(box(.62, .32, .34, "plast", .05), 2.42, 1.26, -.84), at(box(.64, .05, .36, "plast2", .03), 2.42, 1.44, -.84)); const re = grp(...[[1.94, .62, .14], [2.12, .98, .1], [1.74, .92, .08]].map(([x, y, r]) => at(cyl(r, .06, "sat", "z"), x, y, -.68)), tub([V(1.8, .6, -.68), V(1.66, .92, -.68), V(1.78, 1.02, -.68), V(2.12, 1.09, -.68), V(2.23, .96, -.68), V(2.08, .58, -.68), V(1.94, .47, -.68), V(1.8, .6, -.68)], .022, "rub", 60)); d("reim", re, at(cyl(.15, .24, "alu", "z"), 1.72, .92, -.5)); d("bensinfilter", at(cyl(.085, .3, "steel", "x"), 1.3, .92, 1.08), tub([V(1.15, .92, 1.08), V(1.0, .8, .9), V(.9, .6, .7)], .02, "rub", 10));
  d("baklys", ...[1, -1].flatMap(s => [at(cyl(.12, .1, "red", "x"), 2.94, 1.4, s * 1.04), at(cyl(.1, .1, "red", "x"), 2.96, 1.09, s * 1.04)]));
  const gk = grp(K3.stope(.5, .42, .6, "alu", {ribber: 0}), at(cyl(.3, .12, "cast", "z"), 0, .04, -.34)); for (let i = 0; i < 4; i++) gk.add(at(box(.54, .36, .03, "alu", .01), 0, 0, -.2 + i * .14)); d("girkasse", at(gk, 1.96, .68, .62)); d("clutchakt", at(box(.24, .12, .2, "sat", .03), 1.6, .46, .42), at(cyl(.055, .16, "steel", "z"), 1.6, .46, .56)); d("girmotor", at(cyl(.06, .2, "sat", "x"), 2.28, .74, .74), at(box(.1, .12, .12, "plast", .02), 2.2, .84, .74)); d("jordpunkt", at(cyl(.04, .03, "cu", "z"), 1.66, .76, .94), tub([V(1.66, .76, .95), V(1.5, .86, .98), V(1.36, .82, .9)], .015, "cu", 8));
  d("oljefilter", at(cyl(.09, .16, "plast"), 2.34, .54, -.34)); d("eksos", at(ax(lat([[0, -.5], [.17, -.48], [.21, -.4], [.21, .4], [.17, .48], [0, .5]], "sat", 40), "z"), 2.76, .58, 0), tub([V(2.52, .86, -.12), V(2.62, .7, -.2), V(2.72, .6, -.2)], .06, "iron", 12), ...[-.07, .07].map(z => at(pipe(.05, .04, .26, "steel", "x"), 3.06, .52, z)));
  d("motorfester", at(cyl(.08, .1, "rub", "x"), 1.42, .74, -.3), at(cyl(.08, .1, "rub", "x"), 1.42, .74, .3), at(box(.06, .08, 1.5, "dark", .02), 1.36, .74, 0)); d("scoop", at(ext(shape([[-.2, -.06], [.2, -.02], [.2, .08], [-.2, .06]], .03), -.16, .16, "plast", .01), 1.42, .37, .76));
  d("kjolror", tub([V(-2.7, .52, .22), V(-2.2, .42, .1), V(-1.2, .4, .07), V(1.2, .4, .07), V(1.6, .56, -.1)], .035, "red", 50), tub([V(-2.7, .52, -.22), V(-2.2, .42, -.1), V(-1.2, .4, -.07), V(1.2, .4, -.07), V(1.6, .52, -.24)], .035, "blue", 50)); d("bremseror", tub([V(-1.9, .74, -.4), V(-1.6, .44, .3), V(-1.2, .43, .78), V(1.4, .43, .78), V(2.05, .5, .9)], .013, "cu", 40), tub([V(-1.9, .74, -.5), V(-1.6, .44, -.6), V(-1.2, .43, -.78), V(1.4, .43, -.78), V(2.05, .5, -.9)], .013, "cu", 40)); d("viskerbrett", at(box(.24, .06, 1.9, "plast", .02), -1.5, 1.36, 0));
  return {I, D}; };

def("bil", () => { const g = new T.Group(), Bk = new T.Group(), pB = new T.Group(); g.add(pB); pB.add(Bk);
  const skrog = new T.Group(); Bk.add(skrog);
  const kGeo = overflate(), kar = mesh(kGeo, patch(new T.MeshPhysicalMaterial({color: 0xffffff, metalness: .1, roughness: .34, clearcoat: .55, clearcoatRoughness: .08, envMapIntensity: .6}), maling)); skrog.add(kar);
  const skall = mesh(kGeo, skallMat(LAKK)); skall.castShadow = skall.receiveShadow = false; skall.renderOrder = 5; skall.visible = false; Bk.add(skall);
  /* innerskjermer, bunn */
  for (const x of [F, B]) { const k = mesh(new T.CylinderGeometry(.668, .668, 2.72, 48, 1, true, -PI * .5, PI), std("#0c0d0e", 0, .95, {side: T.DoubleSide})); k.geometry.rotateY(PI); k.rotation.x = PI / 2; skrog.add(at(k, x, .53, 0)); }
  for (const s of [1, -1]) skrog.add(at(box(1.9, .92, .06, "plast2", .06, .02), -.15, .94, s * 1.2), at(box(.9, .1, .08, "plast", .03), -.2, 1.06, s * 1.15)); skrog.add(at(box(.08, 1.05, 2.3, "plast2", .04, .02), .84, .95, 0), at(box(.06, .9, 2.3, "plast", .03, .02), -1.42, .9, 0), at(box(2.3, .04, 2.3, "plast", .02, .01), -.3, .47, 0), at(box(2.7, .1, 2.2, "plast", .04), 0, .39, 0), at(box(.7, .5, 1.36, "plast", .06), F, .62, 0), at(box(.9, .5, 1.36, "plast", .06), B, .62, 0));
  /* tak */
  const tak = {}; for (const t of ["soft", "coupe"]) { const k = kupe(t), o = new T.Group(), a = mesh(k.g, takMat(t, false)), b = mesh(k.g, takMat(t, true)); b.castShadow = false; b.renderOrder = 3; o.add(a, b); skrog.add(o); tak[t] = o; o.visible = t === "soft"; }
  /* speil, håndtak, viskere, eksos, skilt */
  const pg = {}; for (const s of [1, -1]) { const m = mesh(new T.SphereGeometry(.15, 26, 18), patch(new T.MeshPhysicalMaterial({color: 0xffffff, roughness: .3, clearcoat: 1}))); m.scale.set(.62, .56, 1); m.userData.lakk = 1; skrog.add(at(m, -1.02, 1.6, s * 1.3), at(rot(box(.06, .06, .22, "plast", .02), s * .25, 0, 0), -1.0, 1.53, s * 1.18), at(cyl(.1, .01, "steel", "x"), -.95, 1.6, s * 1.31)); (pg.l = pg.l || []).push(m);
    skrog.add(at(box(.26, .035, .03, "dark", .012), .34, 1.2, s * 1.352)); }
  for (const z of [.36, -.42]) skrog.add(tub([V(-1.6, 1.46, z), V(-1.46, 1.53, z + .22), V(-1.32, 1.62, z + .5)], .014, "plast", 10));
  for (const z of [-.1, .1]) skrog.add(at(pipe(.07, .055, .22, "steel", "x"), 3.12, .5, z));
  const skilt = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 110; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = patch(new T.MeshStandardMaterial({map: t, roughness: .4})); const gs = new T.PlaneGeometry(.78, .168); let sist = null; const tegn = v => { if (v === sist) return; sist = v; const x = c.getContext("2d"); x.fillStyle = "#f4f4f1"; x.fillRect(0, 0, 512, 110); x.fillStyle = "#1c3f94"; x.fillRect(0, 0, 44, 110); x.fillStyle = "#fff"; x.font = "700 26px sans-serif"; x.textAlign = "center"; x.fillText("N", 22, 96); x.fillStyle = "#111"; x.font = "700 84px 'Saira Semi Condensed',sans-serif"; x.fillText(v, 280, 86); t.needsUpdate = true; }; tegn("");
    const a = mesh(gs, m), b = mesh(gs, m); a.rotation.y = -PI / 2; b.rotation.y = PI / 2; skrog.add(at(a, -3.19, .8, 0), at(b, 3.175, .84, 0)); return tegn; })();
  const KUPE = new Set(["_seter", ..."instrument pods knapper midtdyse radio varme ratt hendler bryterrekke gir speil handbrekk hanskerom".split(" ")]); const {I, D} = lagInnmat(); Bk.add(I); I.traverse(o => { if (o.isMesh) o.castShadow = false; });
  /* hjul */
  const H = {}; for (const [n, x] of [["f", F], ["b", B]]) for (const s of [1, -1]) { const h = grp(lagHjul()); if (s < 0) h.rotation.y = PI; const nv = grp(at(cyl(n === "f" ? .3 : .25, n === "f" ? .05 : .16, n === "f" ? "disc" : "cast", "z"), 0, 0, -.06 * s), at(cyl(.12, .1, "dark", "z"), 0, 0, .02 * s)); const sm = skallMat({value: C("#8a8d90")}, 2), sh = grp(ax(lat([[.4, -.2], [.5, -.22], [.545, -.1], [.545, .1], [.5, .22], [.4, .2]], sm, 48), "z")); sh.traverse(q => { q.castShadow = q.receiveShadow = false; }); const w = grp(nv, h, sh); at(w, x, .54, s * 1.17); g.add(w); H[n + s] = {w, h, nv, sh, sm}; }
  /* klosser og bukker */
  const ks = grp(); for (const s of [1, -1]) for (const q of [-1, 1]) { const w = ext(shape([[0, 0], [.42, 0], [.42, .06], [.05, .36], [0, .36]], .03), -.15, .15, M.hot, .02); w.scale.x = q; ks.add(at(w, q * .38, 0, s * 1.17)); } g.add(ks);
  const bukk = () => { const b = grp(at(cyl(.06, .5, "hot"), 0, .55, 0), at(cyl(.04, .5, "steel"), 0, .72, 0), at(box(.26, .06, .18, "steel", .02), 0, .97, 0)); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; b.add(tub([V(Math.cos(a) * .27, .02, Math.sin(a) * .27), V(Math.cos(a) * .05, .66, Math.sin(a) * .05)], .03, "hot", 6)); } for (const [a, z] of [[0, 1], [0, -1]]) b.add(at(box(.4, .04, .04, "hot", .01), a, .05, z * .19)); return b; };
  const bs = grp(at(bukk(), 0, 0, .98), at(bukk(), 0, 0, -.98)); g.add(bs);
  /* prikker, dråper og vater til enkeltsteg */
  const orange = new T.MeshBasicMaterial({color: C("#ff4a14"), depthTest: false}), ring = r => { const t = mesh(new T.TorusGeometry(r, r * .1, 10, 40), orange); t.renderOrder = 9; t.castShadow = false; return t; };
  const sp = grp(mesh(new T.SphereGeometry(.1, 20, 14), orange), ring(.22)); sp.children[0].renderOrder = 9; Bk.add(sp);
  const dr = [...Array(9)].map(() => { const m = mesh(new T.SphereGeometry(.05, 10, 8), "water"); m.scale.y = 1.5; Bk.add(m); return m; }), dt = [0, 1, 2, 3].map(() => { const s = grp(mesh(new T.SphereGeometry(.08, 18, 12), new T.MeshBasicMaterial({color: 0xffffff})), ring(.18)); Bk.add(s); return s; });
  const bub = grp(at(cyl(.12, 1.5, std("#cfe86a", 0, .15, {transparent: true, opacity: .75}), "x"), 0, 0, 0), at(pipe(.125, .11, .03, "plast", "x"), -.2, 0, 0), at(pipe(.125, .11, .03, "plast", "x"), .2, 0, 0)), bb = mesh(new T.SphereGeometry(.09, 16, 12), "white"); bb.scale.set(1.8, 1, 1); bub.add(bb); at(bub, 0, 2.75, 0); g.add(bub);
  let cs = {}, xr = 0, sistDel = "", xn = 0; const L = [prikk("Klosser", ks, V(0, .1, 1.3)), prikk("Bukk", bs, V(0, .4, 1.1))]; L[0].nar = () => ks.visible; L[1].nar = () => bs.visible;
  const hvit = new T.Color(1, 1, 1);
  return {g, gulv: 0, cam: {az: .52, el: .2, d: 11.6, t: [0, .9, 0]}, lab: L, kam: () => cs, D,
    up({end = "bak", up = 0, ch = 0, st = 0, off = 0, spot, pts, n = 0, t = 0, vater, varm, xray = 0, del = "", seter = true, vis = {}}) {
      const B1 = end === "bak", px = B1 ? F : B, a = (B1 ? 1 : -1) * .1 * up, sy = up * .3; pB.position.set(px, .54, 0); Bk.position.set(-px, -.54, 0); pB.rotation.z = a;
      if (vis.lakk) LAKK.value.copy(C(vis.lakk)); pg.l.forEach(m => m.material.color.copy(LAKK.value)); if (vis.tak) { tak.soft.visible = vis.tak === "soft"; tak.coupe.visible = !tak.soft.visible; } if (vis.reg != null) skilt(vis.reg);
      /* gjennomsiktig: skroget løses opp mens skallet toner inn */
      xn = xray; xr += (xn - xr) * (K3.snap ? 1 : 1 - Math.exp(-K3.dt * 5)); if (Math.abs(xn - xr) < .004) xr = xn; fade(skrog, 1 - xr); skall.visible = xr > .02; skall.material.uniforms.uA.value = xr; D._seter.visible = seter; const inni = xr > .02 || off > .02; for (const k in D) if (!KUPE.has(k)) D[k].visible = inni;
      if (del !== sistDel) { if (D[sistDel]) glow(D[sistDel], 0); if (D[del]) glow(D[del], .6); sistDel = del; }
      for (const k in H) { const o = H[k], fri = (k[0] === "b") === B1; o.w.position.y = .54 + (fri ? sy : 0); o.nv.visible = fri && off > .02; if (fri && k.endsWith("1") && !k.endsWith("-1")) { o.h.position.set(0, -.12 * sg(off, .4, 1), off * 1.15); act(o.h, off); fade(o.h, (1 - sg(off, .72, 1)) * (1 - xr)); } else { o.h.position.set(0, 0, 0); fade(o.h, 1 - xr); } o.sh.visible = xr > .02; o.sm.uniforms.uA.value = xr; }
      ks.position.x = px; ks.visible = ch > .03; ks.children.forEach((w, i) => w.position.x = (i % 2 ? 1 : -1) * (.36 + .7 * (1 - ch))); act(ks, ch);
      const bx = B1 ? 1.22 : -1.22, topp = .54 + (.36 - .54) + Math.abs(bx - px) * Math.sin(Math.abs(a)); bs.position.set(bx, 0, 0); bs.scale.y = topp * (.55 + .45 * st); bs.visible = st > .04; act(bs, st);
      sp.visible = !!spot; if (spot) sp.position.set((spot[0] - 200) / 50, (252 - spot[1]) / 50, 1.34);
      dr.forEach(d => d.visible = false); dt.forEach((s, i) => { const q = pts && pts[i]; s.visible = !!q; if (!q) return; s.position.set((q[0] - 200) / 50, (252 - q[1]) / 50, q[2]); s.children[0].material.color.copy(i === n ? orange.color : hvit); s.children[1].visible = i === n; });
      if (pts) { const q = dt[n].position; dr.forEach((d, i) => { const u = (t * 8 + i / 9) % 1; d.visible = true; d.position.set(q.x + Math.sin(i * 5) * .16, q.y + 1 - .95 * u, q.z + Math.cos(i * 7) * .05); }); }
      bub.visible = vater != null; if (vater != null) bb.position.x = vater * .6; if (varm != null) K3.tekst = "Kjølevæske " + [0, 1, 2].map(i => i < varm ? "●" : "○").join(" ");
      cs = varm != null || vater != null ? {az: -.5, t: [0, 1.25, 0], d: 12.2} : off > .02 || st > .3 ? {az: B1 ? .34 : -.3, el: .14, d: 11.4, t: [B1 ? .4 : -.3, .84, 0]} : pts ? {az: .45, el: .42, d: 11} : {}; }}; });
}
