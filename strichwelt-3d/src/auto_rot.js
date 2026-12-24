// Dales rote Limousine. Alle Masse (Meter, vorne = +x, y oben, rechte Seite = +z) sind aus dem Original zurueckgerechnet.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mesh, canvasTex, newId, rng, lerp, clamp, ss } from './engine.js';
import { MOODS } from './world.js';
import { ansichten } from './rot_maler.js';
const V3 = THREE.Vector3;

// ---------- Farbe: Umkehrung der Farbkorrektur, damit am Ende genau der gewuenschte Bildschirmton steht ----------
const LOOK = { sat: 1.14, con: 1.07, lift: [0, 0.004, 0.03], ...MOODS.day.look };
const LUM = [0.3, 0.59, 0.11];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function ton(hex) {
  const c = new THREE.Color(hex).getRGB({}, THREE.SRGBColorSpace),
    t = [c.r, c.g, c.b],
    lw = dot3(LOOK.lift, LUM),
    l = (dot3(t, LUM) - 0.5 + 0.5 * LOOK.con - lw) / (LOOK.con - lw);
  return t.map((v, i) => {
    let a = (v - 0.5 - LOOK.lift[i] * (1 - l)) / LOOK.con + 0.5;
    a = Math.max(0, l + (a - l) / LOOK.sat);
    a = a <= 0.04045 ? a / 12.92 : Math.pow((a + 0.055) / 1.055, 2.4);
    return a > 0.75 ? Math.min(1.5, 0.75 - Math.log(Math.max(1 - a, 0.02) * 4) / 1.6) : a;
  });
}
const lin = (hex) => new THREE.Color().setRGB(...ton(hex), THREE.LinearSRGBColorSpace);
// Farbe fuer Canvas-Texturen (wieder als sRGB-Text)
const css = (hex, a = 1) => {
  const c = ton(hex).map((v) => v / 1.5);
  const k = new THREE.Color().setRGB(...c, THREE.LinearSRGBColorSpace).getRGB({}, THREE.SRGBColorSpace);
  return `rgba(${Math.round(k.r * 255)},${Math.round(k.g * 255)},${Math.round(k.b * 255)},${a})`;
};
const flach = (hex, o = {}) => new THREE.MeshBasicMaterial({ color: lin(hex), side: THREE.DoubleSide, fog: false, ...o });
export const GLSL_TON = `
const vec3 LW=vec3(.3,.59,.11); const vec3 LIFT=vec3(${LOOK.lift.map((v) => v.toFixed(4)).join(',')});
vec3 ton(vec3 t){ t=clamp(t,0.,1.); float lw=dot(LIFT,LW); float l=(dot(t,LW)-.5+.5*${LOOK.con.toFixed(4)}-lw)/(${LOOK.con.toFixed(4)}-lw);
 vec3 a=(t-.5-LIFT*(1.-l))/${LOOK.con.toFixed(4)}+.5; a=max(vec3(0.),l+(a-l)/${LOOK.sat.toFixed(4)});
 a=mix(a/12.92,pow((a+.055)/1.055,vec3(2.4)),step(.04045,a));
 vec3 h=min(vec3(1.5),.75-log(max(1.-a,.02)*4.)/1.6); return mix(a,h,step(.75,a)); }
vec3 hx(int c){ return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.; }`;

// ---------- Masse ----------
export const RAD = { r: 0.344, xf: 1.327, xr: -1.384, zo: 0.925 };
// Grundriss der rechten Haelfte: Bugmitte -> Seite -> Heckmitte [x, z]
const GRUND = [
  [2.44, 0],
  [2.435, 0.28],
  [2.41, 0.538],
  [2.34, 0.72],
  [2.235, 0.85],
  [2.11, 0.918],
  [1.9, 0.955],
  [1.6, 0.965],
  [1.327, 0.96],
  [0.95, 0.933],
  [0.5, 0.908],
  [0, 0.898],
  [-0.9, 0.9],
  [-1.384, 0.908],
  [-1.74, 0.912],
  [-1.95, 0.885],
  [-2.08, 0.825],
  [-2.2, 0.68],
  [-2.26, 0.45],
  [-2.28, 0.2],
  [-2.285, 0],
];
const kurve = (pts, x) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) {
      const p = pts[Math.max(0, i - 2)],
        a = pts[i - 1],
        b = pts[i],
        n = pts[Math.min(pts.length - 1, i + 1)],
        h = b[0] - a[0],
        u = (x - a[0]) / h,
        ma = a === p ? b[1] - a[1] : ((b[1] - p[1]) / (b[0] - p[0])) * h,
        mb = b === n ? b[1] - a[1] : ((n[1] - a[1]) / (n[0] - a[0])) * h;
      return (2 * u ** 3 - 3 * u * u + 1) * a[1] + (u ** 3 - 2 * u * u + u) * ma + (-2 * u ** 3 + 3 * u * u) * b[1] + (u ** 3 - u * u) * mb;
    }
  return pts[pts.length - 1][1];
};
// Grundriss als Bogenlaengen-Tabelle
const BAHN = (() => {
  const c = new THREE.CatmullRomCurve3(
    GRUND.map(([x, z]) => new V3(x, 0, z)),
    false,
    'centripetal',
  );
  c.arcLengthDivisions = 1200;
  const L = c.getLength(),
    n = 1200,
    p = c.getSpacedPoints(n);
  p.forEach((q, i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(n, i + 1)],
      d = Math.hypot(b.x - a.x, b.z - a.z);
    q.nx = -(a.z - b.z) / d;
    q.nz = -(b.x - a.x) / d;
    if (i === 0) ((q.nx = 1), (q.nz = 0));
    if (i === n) ((q.nx = -1), (q.nz = 0));
  });
  return { L, n, p };
})();
export const SL = BAHN.L;
function bahn(s) {
  const f = clamp(s / BAHN.L) * BAHN.n,
    i = Math.min(BAHN.n - 1, Math.floor(f)),
    t = f - i,
    a = BAHN.p[i],
    b = BAHN.p[i + 1];
  const nx = lerp(a.nx, b.nx, t),
    nz = lerp(a.nz, b.nz, t),
    k = Math.hypot(nx, nz);
  return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), nx: nx / k, nz: nz / k };
}
// Bogenlaenge zu einer Laengsposition x
export const sX = (x) => {
  let a = 0,
    b = BAHN.L;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    bahn(m).x > x ? (a = m) : (b = m);
  }
  return a;
};
// Bogenlaenge zu einem Punkt (x,z)
export const sP = (x, z) => {
  let best = 0,
    d0 = 1e9;
  for (let i = 0; i <= BAHN.n; i += 2) {
    const q = BAHN.p[i],
      d = (q.x - x) ** 2 + (q.z - z) ** 2;
    if (d < d0) ((d0 = d), (best = i));
  }
  return (best / BAHN.n) * BAHN.L;
};
const OFF_F = [
  [0.0, -0.16],
  [0.05, -0.085],
  [0.092, -0.05],
  [0.16, -0.02],
  [0.24, -0.002],
  [0.34, 0],
  [0.43, -0.04],
  [0.5, -0.1],
  [0.561, -0.17],
  [0.6, -0.2],
  [0.65, -0.225],
  [0.69, -0.27],
  [0.76, -0.33],
];
const OFF_S = [
  [0.05, -0.09],
  [0.15, -0.03],
  [0.25, -0.008],
  [0.36, 0.002],
  [0.5, 0.004],
  [0.7, 0.002],
  [0.82, -0.004],
  [0.9, -0.012],
  [1.0, -0.012],
  [1.14, -0.02],
];
const OFF_R = [
  [0.2, -0.12],
  [0.3, -0.05],
  [0.42, -0.01],
  [0.55, 0],
  [0.8, 0.0],
  [0.95, -0.02],
  [1.14, -0.015],
];
// Schulterlinie (Knick zwischen roter Seite und magentafarbener Schulter)
const KNICK = [
  [-2.3, 1.142],
  [-2.06, 1.13],
  [-1.85, 1.105],
  [-1.67, 1.072],
  [-1.45, 1.01],
  [-1.25, 0.978],
  [-1.1, 0.957],
  [-0.55, 0.93],
  [-0.34, 0.92],
  [0, 0.893],
  [0.3, 0.866],
  [0.62, 0.84],
  [0.96, 0.803],
  [1.15, 0.79],
  [1.4, 0.752],
  [1.7, 0.72],
  [1.95, 0.704],
  [2.15, 0.7],
  [2.3, 0.705],
  [2.44, 0.735],
];
export const yK = (s) => {
  const b = bahn(s);
  return b.nx > 0.6 ? lerp(kurve(KNICK, b.x), 0.7 + 0.04 * (1 - (b.z / 0.7) ** 2), ss(0.6, 0.85, b.nx)) : kurve(KNICK, b.x);
};
// Aussenhaut: s = Weg am Grundriss, y = Hoehe, off = Abstand nach aussen
export function haut(s, y, off = 0) {
  const b = bahn(s),
    f = b.nx > 0 ? b.nx * b.nx : 0,
    r = b.nx < 0 ? b.nx * b.nx : 0,
    q = b.nz * b.nz;
  const o = f * kurve(OFF_F, y) + q * (kurve(OFF_S, y) - 0.1 * ss(1.15, 2.0, b.x) * ss(0.5, 0.72, y)) + r * kurve(OFF_R, y) + off;
  return new V3(b.x + b.nx * o, y, b.z + b.nz * o);
}
export function hautN(s, y) {
  const e = 0.012,
    a = haut(Math.min(SL, s + e), y).sub(haut(Math.max(0, s - e), y)),
    b = haut(s, y + e).sub(haut(s, y - e));
  const n = b.cross(a).normalize(),
    q = bahn(s);
  return n.x * q.nx + n.z * q.nz < 0 ? n.negate() : n;
}
const BOGEN = 0.425; // halbe Breite Radlauf
const bogen = (c, x) => (c < 0 && x < c ? 0.375 : BOGEN);
// Unterkante der Haut (Schweller, Radlaeufe)
export function yU(s) {
  const b = bahn(s);
  let y =
    b.x > 1.9 ? lerp(0.1, 0.025, ss(1.9, 2.25, b.x)) : b.x > 1.3 ? 0.14 : b.x < -1.7 ? lerp(0.27, 0.3, ss(-1.7, -2.1, b.x)) : 0.256 - 0.069 * b.x;
  if (b.nz > 0.5)
    for (const [c, h] of [
      [RAD.xf, 0.735],
      [RAD.xr, 0.785],
    ]) {
      const d = Math.abs(b.x - c) / bogen(c, b.x);
      if (d < 1) y = Math.max(y, 0.36 + (h - 0.36) * Math.pow(1 - Math.pow(d, 2.35), 1 / 2.35));
    }
  return y;
}
// Fensterebene: Tiefe z zu (x,y)
const yB = (x) => 0.925 + (0.634 - x) * 0.086;
export const gz = (x, y) => 0.785 - 0.17 * clamp((y - yB(x)) / (1.41 - yB(x)), -0.2, 1.2);

// ---------- Netze ----------
// P: Gitter [i][j] aus V3; N optional (sonst glatt gerechnet); seite = +1 rechts, -1 gespiegelt
function netz(P, { N, uv, seite = 1 } = {}) {
  const n = P.length,
    m = P[0].length,
    pos = [],
    nor = [],
    u = [],
    ix = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const p = P[i][j];
      pos.push(p.x, p.y, p.z * seite);
      if (N) nor.push(N[i][j].x, N[i][j].y, N[i][j].z * seite);
      u.push(...(uv ? uv(i, j) : [i / (n - 1), j / (m - 1)]));
    }
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < m - 1; j++) {
      const a = i * m + j,
        b = a + 1,
        c = a + m,
        d = c + 1;
      ix.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  else g.computeVertexNormals();
  return g;
}
// Normalen nach aussen drehen (weg von einem Punkt im Wageninneren)
function aussen(g, c = new V3(0, 0.6, 0)) {
  const p = g.attributes.position,
    n = g.attributes.normal;
  let s = 0;
  for (let i = 0; i < p.count; i++) s += (p.getX(i) - c.x) * n.getX(i) + (p.getY(i) - c.y) * n.getY(i) + (p.getZ(i) - c.z) * n.getZ(i);
  if (s < 0) for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  // Mittelnaht: beide Haelften teilen sich die Normale
  for (let i = 0; i < p.count; i++)
    if (Math.abs(p.getZ(i)) < 1e-4) {
      const k = Math.hypot(n.getX(i), n.getY(i)) || 1;
      n.setXYZ(i, n.getX(i) / k, n.getY(i) / k, 0);
    }
  return g;
}
const reihe = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const linie = (pts, t) => {
  // Punkt auf einem Streckenzug [x,y] nach Laenge
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = clamp(t) * L[L.length - 1];
  let i = 1;
  while (i < pts.length - 1 && d > L[i]) i++;
  const k = (d - L[i - 1]) / (L[i] - L[i - 1]);
  return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
};
// weiche Kurve durch Punkte [x,y]
const weich = (pts, n = 60) =>
  new THREE.CatmullRomCurve3(
    pts.map(([x, y]) => new V3(x, y, 0)),
    false,
    'centripetal',
  )
    .getSpacedPoints(n)
    .map((p) => [p.x, p.y]);
function flaeche(pts, loecher = []) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const l of loecher) s.holes.push(new THREE.Path(l.map(([x, y]) => new THREE.Vector2(x, y))));
  return new THREE.ShapeGeometry(s);
}

// ---------- Lack ----------
const lackFS = `varying vec3 vP,vN; uniform vec3 auge; uniform float modus,dunkel; uniform vec3 innen; uniform float hinten,abglanz,seite,nah;
${GLSL_TON}
vec3 oben(float g){ vec3 c=mix(hx(0xfff0ff),hx(0xf7a0e4),smoothstep(.0,.06,g)); c=mix(c,hx(0xf04ccc),smoothstep(.06,.15,g)); c=mix(c,hx(0xed1cb0),smoothstep(.15,.22,g));
  c=mix(c,hx(0xec0f92),smoothstep(.24,.36,g)); c=mix(c,hx(0xe80060),smoothstep(.36,.5,g)); return mix(c,hx(0xdc0030),smoothstep(.5,.72,g)); }
vec3 seit(float g){ vec3 c=mix(hx(0xe21a3a),hx(0xe00626),smoothstep(.0,.25,g)); c=mix(c,hx(0xda001a),smoothstep(.25,.45,g)); return mix(c,hx(0xd4000d),smoothstep(.45,.75,g)); }
void main(){ vec3 n=normalize(vN), v=normalize(auge-vP); float dv=dot(n,v), g=clamp(dv,0.,1.);
  vec3 c=mix(seit(g),oben(g+.09*nah),smoothstep(.2,.55,n.y));
  // Bug: nach unten dunkler, zur Mitte hin fast schwarz
    float bug=smoothstep(.25,.7,n.x)*step(1.2,vP.x)*(1.-smoothstep(.2,.55,n.y));
  float quer=smoothstep(-.3,.92,vP.z);
  vec3 rot=mix(mix(vec3(.13,.02,.12),vec3(.46,.0,.02),smoothstep(-.75,-.1,vP.z)),vec3(.80,.0,.02),smoothstep(-.1,.9,vP.z));
  rot*=mix(.62,1.,smoothstep(.12,.34,vP.y));
  vec3 krm=mix(mix(vec3(.24,.08,.24),vec3(.58,.0,.23),smoothstep(-.75,-.2,vP.z)),vec3(.84,.0,.22),smoothstep(-.2,.8,vP.z));
  c=mix(c,mix(rot,krm,smoothstep(.40,.435,vP.y)),bug*mix(1.,.6,smoothstep(.8,.97,quer)));
c=mix(c,vec3(.12,0.,.01),smoothstep(-.12,-.75,n.y)*.9);
  // Heck: der Sonne abgewandt, tief dunkelrot
  float heck=smoothstep(.55,.9,-n.x)*step(vP.x,-1.6)*(1.-smoothstep(.3,.6,n.y))*smoothstep(1.135,1.115,vP.y);
  c=mix(c,mix(vec3(.20,.0,.05),vec3(.74,.0,.05),smoothstep(.35,.92,vP.z)),heck);
  // Buerzel von hinten: hell wie eine Oberseite
  c=mix(c,mix(mix(vec3(.62,.0,.13),vec3(.90,.0,.27),smoothstep(1.13,1.155,vP.y)),vec3(.90,.0,.34),smoothstep(1.16,1.24,vP.y)),smoothstep(.4,.8,-n.x)*step(vP.x,-1.95)*smoothstep(1.12,1.14,vP.y));
    c=mix(c,mix(vec3(.20,.03,.08),vec3(.05,.02,.05),smoothstep(-2.2,-1.75,vP.x)),hinten*step(vP.z,0.)*smoothstep(.2,-.6,vP.x)*smoothstep(1.16,1.1,vP.y));
    { float li=.575-.138*(vP.x+.86);
    float u=mix(smoothstep(li+.02,li-.03,vP.y),smoothstep(.72,.55,vP.y),clamp(abglanz-1.,0.,1.));
    c=mix(c,hx(0xe8364e),clamp(abglanz,0.,1.)*u*.8*smoothstep(1.,.2,vP.x)*smoothstep(-1.3,-1.,vP.x)*smoothstep(.3,.1,n.y)*step(0.,vP.z)); }
    c=mix(c,vec3(.90,.0,.35),seite*smoothstep(-1.5,-1.75,vP.x)*step(vP.y,1.172)*step(.76,vP.z)*smoothstep(.15,.5,n.y));
    c=mix(c,mix(hx(0xe0148c),hx(0x3a0a3c),smoothstep(.02,-.06,dv)),nah*smoothstep(1.3,1.36,vP.y)*step(-.4,vP.x));
  c=mix(c,hx(0xea0350),seite*.72*smoothstep(-.7,-1.4,vP.x)*smoothstep(.15,.5,n.y));
  c=mix(c,innen,smoothstep(-.14,-.2,dv));
  c*=dunkel;
  if(modus>.5) c=modus>1.5?vec3(.5+vP.x*.2,vP.y*.6,.5+vP.z*.5):vec3(g,n.y*.5+.5,n.x*.5+.5);
  gl_FragColor=vec4(ton(c),1.); }`;
const lackVS = `varying vec3 vP,vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

export function makeRot({ plate = 'WHPLSH' } = {}) {
  const G = new THREE.Group(); // Matrix = Lage im Bild
  const K = new THREE.Group(); // Karosserie (nickt beim Bremsen), Raeder stehen
  G.add(K);
  const oid = newId();
  const lack = new THREE.ShaderMaterial({
    vertexShader: lackVS,
    fragmentShader: lackFS,
    side: THREE.DoubleSide,
    uniforms: {
      auge: { value: new V3(6, 1.5, 3) },
      modus: { value: 0 },
      dunkel: { value: 1 },
      hinten: { value: 0 },
      abglanz: { value: 0 },
      seite: { value: 0 },
      nah: { value: 0 },
      innen: { value: new V3(0.13, 0.17, 0.45) },
    },
  });
  const lackD = lack.clone();
  lackD.uniforms.auge = lack.uniforms.auge;
  lackD.uniforms.innen = lack.uniforms.innen;
  lackD.uniforms.hinten = lack.uniforms.hinten;
  lackD.uniforms.abglanz = lack.uniforms.abglanz;
  lackD.uniforms.seite = lack.uniforms.seite;
  lackD.uniforms.nah = lack.uniforms.nah;
  lackD.uniforms.dunkel = { value: 0.62 };
  let ZIEL = K;
  const teil = (g, m, o = {}, ziel = ZIEL) => {
    const x = mesh(g, m, { cast: false, recv: false, soft: true, oid, ...o });
    if (o.ro !== undefined) x.renderOrder = o.ro;
    ziel.add(x);
    return x;
  };
  const M = {
    schwarz: flach('#05070d'),
    dunkel: flach('#1b1e26'),
    marine: flach('#0c1a4c'),
    fuge: flach('#5a0016'),
    kante: flach('#ec2a64'),
    weiss: flach('#f4fbff'),
  };
  // Rohr entlang von 3D-Punkten
  const rohr = (pts, w, m, ziel = ZIEL) =>
    teil(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), Math.max(12, pts.length * 4), w, 5),
      m,
      { kind: 'noink' },
      ziel,
    );
  const sp = (p, s) => new V3(p.x, p.y, p.z * s);

  // --- Seitenwand rundum: Spalten entlang s, unten vom Radlauf begrenzt ---
  const S = [];
  for (let i = 0; i <= 230; i++) S.push((SL * i) / 230);
  for (const c of [RAD.xf, RAD.xr])
    for (let i = 0; i <= 26; i++) S.push(sX(c + bogen(c, c + Math.cos((Math.PI * i) / 26)) * Math.cos((Math.PI * i) / 26) * 0.9999));
  S.sort((a, b) => a - b);
  const wandstueck = (s0, s1, y0, y1, seite, ziel = K, m = lack) => {
    const q = [s0, ...S.filter((s) => s > s0 + 1e-4 && s < s1 - 1e-4), s1];
    const P = [],
      N = [];
    for (const s of q) {
      const a = Math.max(yU(s), y0 ? y0(s) : 0),
        b = y1 ? y1(s) : yK(s),
        r = [],
        n = [];
      for (let j = 0; j <= 16; j++) {
        const y = lerp(a, Math.max(a, b), j / 16);
        r.push(haut(s, y));
        n.push(hautN(s, y));
      }
      P.push(r);
      N.push(n);
    }
    return teil(netz(P, { N, seite }), m, {}, ziel);
  };
  // Schaden: hinten rechts fehlt die Stossstangenecke
  const sRiss = sX(-1.775), // Schnittkante hinter dem Radlauf
    sHeck = sP(-2.25, 0.42);
  const ganz = new THREE.Group(),
    kaputt = new THREE.Group();
  K.add(ganz, kaputt);
  wandstueck(0, SL, null, null, -1);
  wandstueck(0, sX(-1.7), null, null, 1);
  wandstueck(sX(-1.7), sRiss, null, null, 1, ganz);
  wandstueck(sX(-1.7), sRiss, () => 0.43, null, 1, kaputt);
  wandstueck(sRiss, sHeck, () => 0.95, null, 1);
  wandstueck(sHeck, SL, null, null, 1);
  wandstueck(sRiss, sHeck, null, () => 0.93, 1, ganz);

  // --- Haube (Coons-Flaeche) ---
  const sEck = sP(2.19, 0.875);
  const knick = (s) => haut(s, yK(s));
  const coons = (c0, c1, d0, d1, n, m) =>
    reihe(n, (a) =>
      reihe(m, (b) => {
        const p = new V3();
        p.addScaledVector(c0(b), 1 - a).addScaledVector(c1(b), a);
        p.addScaledVector(d0(a), 1 - b).addScaledVector(d1(a), b);
        p.addScaledVector(c0(0), -(1 - a) * (1 - b)).addScaledVector(c0(1), -(1 - a) * b);
        return p.addScaledVector(c1(0), -a * (1 - b)).addScaledVector(c1(1), -a * b);
      }),
    );
  const ws0 = (z) => {
    const q = clamp(z / 0.785) ** 2;
    return new V3(0.634 + 0.19 * (1 - q), 0.925 + 0.012 * (1 - q), z);
  };
  const sA = sX(0.6);
  const cowl = (b) => (b < 0.86 ? ws0((b / 0.86) * 0.785) : ws0(0.785).lerp(knick(sA), (b - 0.86) / 0.14));
  const nase = (b) => knick(b * sEck);
  const mitteH = (a) => {
    const A = ws0(0),
      B = knick(0),
      x = lerp(A.x, B.x, a);
    return new V3(
      x,
      kurve(
        [
          [A.x, A.y],
          [1.3, 0.885],
          [1.75, 0.822],
          [2.0, 0.785],
          [B.x, B.y],
        ].sort((p, q) => p[0] - q[0]),
        x,
      ),
      0,
    );
  };
  const seiteH = (a) => knick(lerp(sA, sEck, a));
  const haube = coons(cowl, nase, mitteH, seiteH, 40, 40);
  // Querschnitt: Mitte flach, ab der Kante bei 0,8 faellt die Haube zum Kotfluegel ab
  haube.forEach((q, i) => {
    const y0 = q[0].y,
      y1 = q[40].y;
    q.forEach((p, j) => {
      const b = j / 40,
        bk = lerp(0.86, 0.72, i / 40),
        w = b < bk ? 0.42 * (b / bk) ** 2 : 0.42 + 0.58 * ((b - bk) / (1 - bk));
      p.y += (y0 - y1) * (b - w) * (1 - ss(0.8, 1, i / 40));
    });
  });
  for (const s of [1, -1]) teil(aussen(netz(haube, { seite: s })), lack);

  // --- Schulter: Knick -> Fensterlinie ---
  const gurt = (x) => new V3(x, yB(x), 0.785);
  for (const s of [1, -1]) {
    const P = reihe(60, (t) => {
      const x = lerp(0.634, -1.7, t),
        a = knick(lerp(sA, sX(-1.67), t)),
        b = gurt(x);
      return reihe(4, (k) => {
        const p = a.clone().lerp(b, k);
        p.y += 0.012 * Math.sin(Math.PI * k);
        return p;
      });
    });
    teil(aussen(netz(P, { seite: s })), lack);
  }

  // --- Heckdeckel + Buerzel ---
  const gratHoch = new THREE.Group(),
    gratFlach = new THREE.Group();
  K.add(gratHoch, gratFlach);
  const sEckH = sP(-2.09, 0.815);
  const deckV = (b) =>
    b < 0.88
      ? new V3(-1.62 - 0.1 * (1 - (b / 0.88) ** 2), 1.125 + 0.02 * (1 - (b / 0.88) ** 2), (b / 0.88) * 0.785)
      : gurt(-1.62).lerp(knick(sX(-1.6)), (b - 0.88) / 0.12);
  const deckH = (b) => knick(lerp(SL, sEckH, b));
  const deck = coons(
    deckV,
    deckH,
    (a) => deckV(0).lerp(deckH(0), a),
    (a) => knick(lerp(sX(-1.6), sEckH, a)),
    20,
    20,
  );
  for (const s of [1, -1]) {
    teil(aussen(netz(deck, { seite: s })), lack);
    for (const [gr, hoch] of [
      [gratHoch, 0.058],
      [gratFlach, -0.022],
    ]) {
      const buerzel = reihe(24, (b) => {
        const e = deckH(b),
          w = bahn(lerp(SL, sEckH, b)),
          z = e.z,
          k = (1 - (z / 0.83) ** 2) ** 2,
          fuss = new V3(e.x + 0.03 + 0.14 * (1 - (z / 0.84) ** 8), 1.137, z * 0.99),
          grat = new V3(e.x + 0.012, 1.205 + hoch * k, z);
        return [fuss, fuss.clone().lerp(grat, 0.5), grat, e.clone().add(new V3(w.nx * 0.02, 0, w.nz * 0.004)), e.clone().add(new V3(0, -0.02, 0))];
      });
      teil(
        aussen(
          netz(
            buerzel.map((r) => r.slice(0, 3)),
            { seite: s },
          ),
          new V3(-2.6, 0.9, 0),
        ),
        lack,
        {},
        gr,
      );
      teil(
        aussen(
          netz(
            buerzel.map((r) => r.slice(2)),
            { seite: s },
          ),
        ),
        lack,
        {},
        gr,
      );
      const c = buerzel[24];
      const kappe = netz(
        [
          [c[0], c[0]],
          [c[3], c[2]],
        ],
        { seite: s },
      );
      for (let i = 0; i < 4; i++) kappe.attributes.normal.setXYZ(i, 0.62, 0.72, 0.3 * s);
      teil(kappe, flach('#dc0c80'), {}, gr);
    }
  }

  // --- Dach, Saeulen, Scheiben ---
  const kabine = new THREE.Group();
  K.add(kabine);
  ZIEL = kabine;
  const RAND = weich([
    [0.04, 1.37],
    [-0.12, 1.4],
    [-0.35, 1.425],
    [-0.7, 1.442],
    [-1.05, 1.438],
    [-1.22, 1.412],
    [-1.4, 1.367],
    [-1.6, 1.305],
    [-1.78, 1.228],
    [-1.98, 1.12],
  ]);
  const TRIM_O = [
    [-1.695, 1.117],
    [-1.565, 1.213],
    [-1.42, 1.3],
    [-1.27, 1.372],
    [-1.11, 1.42],
    [-0.8, 1.423],
    [-0.5, 1.412],
    [-0.25, 1.399],
    [-0.02, 1.376],
  ];
  const A_AUS = [
    [-0.02, 1.376],
    [0.3, 1.139],
    [0.575, 0.925],
  ];
  const A_INN = [
    [0.04, 1.37],
    [0.35, 1.142],
    [0.634, 0.925],
  ];
  const FENSTER = {
    viertel: [
      [-1.655, 1.126],
      [-1.55, 1.206],
      [-1.42, 1.29],
      [-1.26, 1.36],
      [-1.1, 1.409],
      [-1.0, 1.405],
      [-1.145, 1.31],
      [-1.25, 1.203],
      [-1.32, 1.142],
      [-1.36, 1.099],
    ],
    hinten: [
      [-1.2, 1.085],
      [-1.165, 1.165],
      [-1.105, 1.28],
      [-1.025, 1.36],
      [-0.945, 1.405],
      [-0.58, 1.397],
      [-0.545, 1.26],
      [-0.505, 1.13],
      [-0.463, 1.027],
    ],
    vorn: [
      [-0.475, 1.393],
      [-0.25, 1.384],
      [-0.025, 1.363],
      [0.17, 1.222],
      [0.36, 1.078],
      [0.535, 0.948],
      [0.1, 0.982],
      [-0.31, 1.013],
      [-0.43, 1.2],
    ],
  };
  const heben = (g, s, d = 0) => {
    // 2D-Form auf die Fensterebene legen
    const p = g.attributes.position,
      n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i);
      p.setXYZ(i, x, y, s * (gz(x, y) + d));
      n.setXYZ(i, 0, 0.34, s * 0.94);
    }
    return g;
  };
  // Band mit Breite w entlang eines Streckenzugs auf der Fensterebene
  const band = (pts, w, m, s, d, ziel = ZIEL) => {
    const L = [],
      R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        k = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        nx = -(b[1] - a[1]) / k,
        ny = (b[0] - a[0]) / k,
        h = (typeof w === 'function' ? w(i / (pts.length - 1)) : w) / 2;
      L.push([p[0] + nx * h, p[1] + ny * h]);
      R.push([p[0] - nx * h, p[1] - ny * h]);
    });
    const P = L.map((l, i) => [l, R[i]].map(([x, y]) => new V3(x, y, gz(x, y) + d)));
    return teil(netz(P, { seite: s }), m, { kind: 'noink' }, ziel);
  };
  const scheibe = (fn) =>
    new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, fn), transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false });
  const GX = (x) => ((x + 1.7) / 2.3) * 512,
    GY = (y) => (1 - (y - 0.9) / 0.55) * 256;
  const fleckM = scheibe((c) => {
    // Himmelslicht auf der Scheibe
    const fleck = (x, y, rx, ry, a) => {
      c.filter = 'blur(7px)';
      c.fillStyle = css('#e6f2ff', a);
      c.beginPath();
      c.ellipse(GX(x), GY(y), rx, ry, 0.5, 0, 7);
      c.fill();
      c.filter = 'none';
    };
    fleck(-0.7, 1.14, 21, 40, 0.9);
    fleck(-1.02, 1.17, 20, 9, 0.55);
    fleck(-0.6, 1.1, 12, 30, 0.4);
  });
  G.userData.fleckM = fleckM;
  const glas = {
    viertel: scheibe((c) => {
      const g = c.createLinearGradient(GX(-1.05), GY(1.4), GX(-1.45), GY(1.08));
      g.addColorStop(0, css('#3a68b4', 0.9));
      g.addColorStop(0.45, css('#4a72b8', 0.72));
      g.addColorStop(1, css('#c9b8dc', 0.4));
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 256);
    }),
    hinten: scheibe((c) => {
      const g = c.createLinearGradient(GX(-0.6), GY(1.42), GX(-0.95), GY(1.0));
      g.addColorStop(0, css('#3c80e0', 0.84));
      g.addColorStop(0.45, css('#76a8f0', 0.74));
      g.addColorStop(1, css('#b4d0f8', 0.62));
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 256);
    }),
    vorn: scheibe((c) => {
      const g = c.createLinearGradient(GX(-0.4), 0, GX(0.4), 0);
      g.addColorStop(0, css('#8a8f9a', 0.22));
      g.addColorStop(1, css('#7a6a80', 0.12));
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 256);
    }),
  };
  for (const s of [1, -1]) {
    // Dachholm + C-Saeule aussen herum
    const rand = [...RAND].reverse(); // hinten unten -> vorn oben
    const F = [...rand, ...weich(TRIM_O, 60).reverse(), [-1.72, 1.1], [-1.98, 1.1]];
    const holm = heben(flaeche(F), s, 0.001),
      hn = holm.attributes.normal,
      hq = holm.attributes.position;
    for (let i = 0; i < hn.count; i++) {
      const q = ss(-1.3, -0.95, hq.getX(i)) * ss(1.36, 1.43, hq.getY(i)),
        ny = lerp(0.6, 0.86, q);
      hn.setXYZ(i, 0, ny, s * Math.sqrt(1 - ny * ny));
    }
    teil(holm, lack);
    teil(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          RAND.filter((p) => p[0] > -0.95).map(([x, y]) => new V3(x, y + 0.001, s * gz(x, y))),
          false,
          'centripetal',
        ),
        80,
        0.006,
        6,
      ),
      flach('#ec1c9c'),
    );
    // A-Saeule
    teil(heben(flaeche([...A_INN, ...[...A_AUS].reverse()]), s, 0.002), lack);
    // dunkler Rahmen mit Fensterloechern
    const tr = [...weich(TRIM_O, 60), ...A_AUS.slice(1), [0.15, 0.957], [-0.3, 0.992], [-0.8, 1.03], [-1.3, 1.072], [-1.69, 1.108]];
    const weichF = {};
    for (const k in FENSTER) weichF[k] = FENSTER[k];
    const rahmen = teil(
      heben(flaeche(tr, Object.values(weichF)), s, 0.0005),
      flach('#ffffff', {
        map: canvasTex(256, 64, (c) => {
          const g = c.createLinearGradient(0, 0, 0, 64);
          g.addColorStop(0, css('#17306c'));
          g.addColorStop(0.5, css('#1d3f6c'));
          g.addColorStop(1, css('#22333c'));
          c.fillStyle = g;
          c.fillRect(0, 0, 256, 64);
        }),
      }),
      s < 0 ? { kind: 'noink' } : {},
    );
    {
      rahmen.material.color.setRGB(1, 1, 1);
      const p = rahmen.geometry.attributes.position,
        u = rahmen.geometry.attributes.uv;
      for (let i = 0; i < p.count; i++) u.setXY(i, 0.5, clamp((p.getY(i) - 0.94) / 0.46));
    }
    for (const k in FENSTER) {
      const g = heben(flaeche(FENSTER[k]), s, -0.004),
        p = g.attributes.position,
        u = g.attributes.uv;
      for (let i = 0; i < p.count; i++) u.setXY(i, GX(p.getX(i)) / 512, 1 - GY(p.getY(i)) / 256);
      teil(g, glas[k], { kind: 'noink', ro: 5 });
      if (k === 'hinten') teil(g, fleckM, { kind: 'noink', ro: 5.1 });
    }
    // schwarze Dichtung und helle Innenkanten
    const schw = flach('#04060c');
    band(
      weich(
        [
          [-1.695, 1.117],
          [-1.565, 1.213],
          [-1.42, 1.3],
          [-1.27, 1.372],
          [-1.11, 1.42],
        ],
        40,
      ),
      0.008,
      schw,
      s,
      0.004,
    );
    band(
      [
        [-1.69, 1.11],
        [-1.3, 1.074],
        [-0.8, 1.032],
        [-0.3, 0.994],
        [0.15, 0.959],
        [0.575, 0.925],
      ],
      0.007,
      schw,
      s,
      0.004,
    );
    band(
      weich(
        [
          [-1.215, 1.078],
          [-1.185, 1.16],
          [-1.12, 1.285],
          [-1.035, 1.372],
          [-0.95, 1.417],
        ],
        30,
      ),
      0.008,
      schw,
      s,
      0.004,
    );
    band(
      weich(
        [
          [-0.49, 1.39],
          [-0.446, 1.2],
          [-0.326, 1.01],
        ],
        20,
      ),
      0.012,
      schw,
      s,
      0.004,
    );
    const wl = (p, w) => band(weich(p, 30), typeof w === 'function' ? (t) => w(t) * 1.35 : w * 1.25, M.weiss, s, 0.003);
    wl(
      [
        [-1.65, 1.126],
        [-1.55, 1.202],
        [-1.42, 1.286],
        [-1.26, 1.355],
        [-1.1, 1.403],
      ],
      (t) => 0.012 - 0.005 * t,
    );
    wl(
      [
        [-1.65, 1.127],
        [-1.5, 1.113],
        [-1.362, 1.1],
      ],
      0.005,
    );
    wl(
      [
        [-1.362, 1.1],
        [-1.32, 1.14],
        [-1.25, 1.2],
      ],
      0.003,
    );
    wl(
      [
        [-1.198, 1.086],
        [-1.163, 1.165],
        [-1.1, 1.28],
        [-1.022, 1.357],
        [-0.94, 1.4],
      ],
      (t) => 0.013 - 0.004 * t,
    );
    wl(
      [
        [-1.197, 1.087],
        [-0.83, 1.056],
        [-0.466, 1.03],
      ],
      0.006,
    );
    wl(
      [
        [-0.463, 1.03],
        [-0.505, 1.13],
        [-0.545, 1.26],
        [-0.58, 1.395],
      ],
      0.0035,
    );
    wl(
      [
        [-0.94, 1.401],
        [-0.76, 1.4],
        [-0.58, 1.394],
      ],
      0.004,
    );
    wl(
      [
        [-0.474, 1.388],
        [-0.25, 1.38],
        [-0.03, 1.36],
      ],
      0.007,
    );
    wl(
      [
        [-0.31, 1.016],
        [0.1, 0.985],
        [0.53, 0.951],
      ],
      0.005,
    );
    wl(
      [
        [-0.425, 1.36],
        [-0.395, 1.2],
        [-0.29, 1.03],
      ],
      0.004,
    );
    band(
      weich(
        [
          [-0.462, 1.388],
          [-0.42, 1.2],
          [-0.298, 1.015],
        ],
        20,
      ),
      0.05,
      flach('#14161e'),
      s,
      0.0025,
    );
    band(
      weich(
        [
          [-0.44, 1.386],
          [-0.396, 1.2],
          [-0.275, 1.014],
        ],
        20,
      ),
      0.005,
      flach('#8f98a4'),
      s,
      0.0035,
    );
    // helle Haltegriffe unter dem Dach
    for (const x of [-0.72, -0.2])
      wl(
        [
          [x - 0.06, 1.392],
          [x - 0.045, 1.352],
          [x, 1.34],
          [x + 0.05, 1.352],
          [x + 0.065, 1.388],
        ],
        0.027,
      );
  }
  // Dach
  const dachR = (t) => {
    const [x, y] = [lerp(0.04, -1.06, t), 0];
    let i = 1;
    while (i < RAND.length - 1 && RAND[i][0] > x) i++;
    const k = (x - RAND[i - 1][0]) / (RAND[i][0] - RAND[i - 1][0]),
      yy = lerp(RAND[i - 1][1], RAND[i][1], k);
    return new V3(x, yy + y, gz(x, yy));
  };
  const dach = reihe(26, (t) => {
    const e = dachR(t);
    return reihe(24, (q) => {
      const b = q * 2 - 1,
        c = 1 - b * b;
      return new V3(e.x + 0.12 * c * (1 - t) ** 2 - 0.05 * c * t * t, e.y + 0.052 * (1 - Math.abs(b) ** 2.6) - 0.0 * t, e.z * b);
    });
  });
  teil(aussen(netz(dach)), lack);
  // Schiebedach
  const auf = (t0, t1, b0, b1, d) => {
    const pick = (t, b) => {
      const e = dachR(t),
        c = 1 - b * b;
      return new V3(e.x + 0.12 * c * (1 - t) ** 2 - 0.05 * c * t * t, e.y + 0.052 * (1 - Math.abs(b) ** 2.6) + d, e.z * b);
    };
    return netz(reihe(10, (i) => reihe(12, (j) => pick(lerp(t0, t1, i), lerp(b0, b1, j)))));
  };
  teil(auf(0.1, 0.52, -0.74, 0.74, 0.002), M.marine, { kind: 'noink' });
  const dachglas = teil(
    auf(0.11, 0.51, -0.72, 0.72, 0.004),
    flach('#ffffff', {
      color: 0xffffff,
      map: canvasTex(128, 128, (c) => {
        const g = c.createLinearGradient(0, 0, 128, 128);
        g.addColorStop(0, css('#d9f3ff'));
        g.addColorStop(0.5, css('#6fc4ea'));
        g.addColorStop(1, css('#3f9bd6'));
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }),
    }),
    { kind: 'noink' },
  );
  teil(new RoundedBoxGeometry(0.1, 0.035, 0.05, 2, 0.012), M.schwarz, { p: [-0.98, 1.505, 0], kind: 'noink' });
  G.userData.dachglas = dachglas.material;
  // Frontscheibe: unten -> oben, quer -1..1
  const wsP = (a, b, d = 0) => {
    const [x, y] = linie(A_INN, 1 - a),
      z = gz(x, y),
      c = 1 - b * b;
    return new V3(x + lerp(0.19, 0.12, a) * c + d, y + lerp(0.012, 0.045, a) * c + d * 0.7, z * b);
  };
  const wsGitter = (a0, a1, b0, b1, d) => netz(reihe(24, (i) => reihe(16, (j) => wsP(lerp(a0, a1, j), lerp(b0, b1, i), d))));
  const wsM = new THREE.MeshBasicMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
    map: canvasTex(1024, 768, (c) => {
      // links im Bild = Fahrerseite (u=0), oben = Dach
      const g = c.createLinearGradient(0, 0, 1024, 0);
      g.addColorStop(0, css('#a4c0fa', 0.5));
      g.addColorStop(0.16, css('#6f8fe0', 0.55));
      g.addColorStop(0.3, css('#3c55b8', 0.72));
      g.addColorStop(0.6, css('#3446a6', 0.8));
      g.addColorStop(0.9, css('#4d55ac', 0.82));
      g.addColorStop(1, css('#6c6cb2', 0.85));
      c.fillStyle = g;
      c.fillRect(0, 0, 1024, 768);
      const h = c.createLinearGradient(0, 768, 0, 0);
      h.addColorStop(0, css('#6c74bc', 0.4));
      h.addColorStop(0.3, css('#5a64b8', 0.12));
      h.addColorStop(1, css('#2c4aa8', 0.2));
      c.fillStyle = h;
      c.fillRect(0, 0, 1024, 768);
      // helles Feld: Himmel durch das Fahrerfenster
      const f = c.createLinearGradient(0, 100, 0, 640);
      f.addColorStop(0, css('#8fb2fa', 0.75));
      f.addColorStop(1, css('#d6e6ff', 0.85));
      c.fillStyle = f;
      c.beginPath();
      c.moveTo(24, 60);
      c.lineTo(215, 60);
      c.lineTo(190, 470);
      c.lineTo(24, 640);
      c.fill();
      // Dichtung
      c.strokeStyle = css('#020830');
      c.lineWidth = 30;
      c.strokeRect(0, 0, 1024, 768);
      c.fillStyle = css('#040a44');
      c.fillRect(0, 672, 1024, 96);
      c.fillStyle = css('#161a22');
      c.fillRect(0, 716, 1024, 52);
      c.strokeStyle = css('#c4cdf0', 0.6);
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(20, 668);
      c.lineTo(20, 22);
      c.lineTo(1004, 22);
      c.lineTo(1004, 668);
      c.stroke();
    }),
  });
  teil(wsGitter(0, 1, -1, 1, 0.003), wsM, { kind: 'noink', ro: 6 });
  const glanzM = new THREE.MeshBasicMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
    map: canvasTex(256, 256, (c) => {
      const g = c.createLinearGradient(0, 0, 256, 0);
      g.addColorStop(0, css('#fbfdff', 0.98));
      g.addColorStop(0.16, css('#f4faff', 0.94));
      g.addColorStop(0.34, css('#ecf5ff', 0.92));
      g.addColorStop(0.55, css('#d6e7ff', 0.82));
      g.addColorStop(0.75, css('#b4cfff', 0.5));
      g.addColorStop(1, css('#8db4ff', 0));
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      // zum Scheibenfuss hin schwindet der Schein, nur am Rand bleibt er
      c.globalCompositeOperation = 'destination-out';
      const h = c.createLinearGradient(0, 256, 0, 90);
      h.addColorStop(0, 'rgba(0,0,0,1)');
      h.addColorStop(0.3, 'rgba(0,0,0,.8)');
      h.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = h;
      c.beginPath();
      [
        [36, 256],
        [110, 70],
        [256, 70],
        [256, 256],
      ].forEach((p) => c.lineTo(...p));
      c.filter = 'blur(10px)';
      c.fill();
      c.filter = 'none';
    }),
  });
  teil(wsGitter(0.03, 0.99, -0.99, 0.15, 0.006), glanzM, { kind: 'noink', ro: 6.5 });
  // Wischer: liegen am Scheibenfuss, Schatten der Arme auf der Haube
  for (const [z0, z1] of [
    [0.33, -0.33],
    [-0.16, -0.72],
  ])
    rohr(
      reihe(8, (t) => wsP(lerp(0.035, 0.06, t), lerp(z0, z1, t) / 0.77, 0.016)),
      0.009,
      M.schwarz,
    );
  {
    const hoch = (x, z) => {
      let b = haube[0][0],
        d = 9;
      for (const q of haube) for (const p of q) if (Math.hypot(p.x - x, p.z - z) < d) ((d = Math.hypot(p.x - x, p.z - z)), (b = p));
      return b.y + 0.004;
    };
    const P = reihe(10, (t) => {
      const x = lerp(0.85, 0.79, t),
        z = lerp(0.44, 0.06, t),
        w = lerp(0.006, 0.004, t);
      return [new V3(x - w, hoch(x, z), z), new V3(x + w, hoch(x, z), z)];
    });
    teil(netz(P), flach('#150a40'), { kind: 'noink' });
  }
  // Heckscheibe + C-Saeulen innen
  const hsKante = (t) => new V3(lerp(-1.1, -1.9, t), lerp(1.432, 1.135, t) + 0.03 * Math.sin(Math.PI * t), lerp(0.43, 0.62, t));
  const randH = RAND.filter((p) => p[0] < -0.98);
  teil(
    aussen(
      netz(
        reihe(16, (q) => {
          const b = q * 2 - 1,
            c = 1 - b * b,
            e = hsKante(0),
            d = dachR(1);
          const h = new V3(d.x - 0.05 * c, d.y + 0.052 * (1 - Math.abs(b) ** 2.6), d.z * b),
            u = new V3(e.x - 0.03 * c, e.y + 0.018 * c, e.z * b);
          return reihe(3, (k) => h.clone().lerp(u, k));
        }),
      ),
    ),
    flach('#fbd6f2', { side: THREE.FrontSide }),
  );
  for (const s of [1, -1]) {
    const P = reihe(24, (t) => {
      const [x, y] = linie(randH, t),
        a = new V3(x, y, gz(x, y)),
        b = hsKante(t);
      return reihe(4, (k) => {
        const p = a.clone().lerp(b, k);
        p.y += 0.012 * Math.sin(Math.PI * k);
        return p;
      });
    });
    teil(aussen(netz(P, { seite: s })), lack);
  }
  teil(
    aussen(
      netz(
        reihe(20, (t) => {
          const e = hsKante(t);
          return reihe(16, (q) => {
            const b = q * 2 - 1;
            return new V3(e.x - 0.03 * (1 - b * b), e.y + 0.018 * (1 - b * b), e.z * b);
          });
        }),
      ),
    ),
    flach('#ffffff', {
      color: 0xffffff,
      map: canvasTex(128, 256, (c) => {
        const g = c.createLinearGradient(0, 0, 128, 0);
        g.addColorStop(0, css('#0e3cae'));
        g.addColorStop(0.45, css('#0c2f92'));
        g.addColorStop(1, css('#0a1660'));
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 256);
        c.strokeStyle = css('#0a0f3c');
        c.lineWidth = 5;
        c.strokeRect(0, 0, 128, 256);
      }),
    }),
  );

  // --- Flicken auf der Aussenhaut ---
  ZIEL = K;
  const flicken = (seite, s0, s1, y0, y1, m, o = {}) => {
    const f = (v) => (typeof v === 'function' ? v : () => v),
      a = f(y0),
      b = f(y1),
      n = o.n ?? 40;
    return teil(
      netz(
        reihe(n, (t) => {
          const s = lerp(s0, s1, t),
            as = Math.abs(s);
          return reihe(o.m ?? 6, (k) => {
            const p = haut(as, lerp(a(t, as), b(t, as), k), o.off ?? 0.004);
            if (s < 0) p.z *= -1;
            return p;
          });
        }),
        { seite, uv: (i, j) => [i / n, j / (o.m ?? 6)] },
      ),
      m,
      { kind: 'noink', ro: o.ro },
      o.ziel,
    );
  };
  const sL = sP(2.39, 0.61), // innere Ecke der Lichtleiste
    sSp = sX(1.54), // aeussere Spitze
    sIn = sP(2.41, 0.538);
  const drl = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(1.55), side: THREE.DoubleSide, fog: false });
  G.userData.drl = drl;
  const leuchtHof = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
    map: canvasTex(256, 128, (c) => {
      // v = 1 oben; Kern der Leiste bei 0.74
      const g = c.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, css('#ffffff', 0));
      g.addColorStop(0.3, css('#ffffff', 0.8));
      g.addColorStop(0.5, css('#dfe8f4', 0.6));
      g.addColorStop(0.75, css('#c4ccd8', 0.2));
      g.addColorStop(1, css('#c4ccd8', 0));
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 128);
      c.globalCompositeOperation = 'destination-in';
      const h = c.createLinearGradient(0, 0, 256, 0);
      h.addColorStop(0, 'rgba(0,0,0,0)');
      h.addColorStop(0.12, 'rgba(0,0,0,1)');
      h.addColorStop(0.75, 'rgba(0,0,0,.8)');
      h.addColorStop(1, 'rgba(0,0,0,.25)');
      c.fillStyle = h;
      c.fillRect(0, 0, 256, 128);
    }),
  });
  for (const e of [1, -1]) {
    // Gehaeuse, Leiste, Einsaetze
    flicken(
      e,
      sL - 0.03,
      sSp,
      (t, s) => Math.max(yU(s) + 0.012, yK(s) - lerp(0.155, 0.03, ss(0.45, 1, t))),
      (t, s) => yK(s) - 0.004,
      flach('#14171e'),
      { off: 0.003, n: 60 },
    );
    const yo = (s) => yK(s) - lerp(0.03, 0.02, ss(sL, sSp, s)) - 0.026 * (1 - ss(sL, sL + 0.4, s));
    flicken(
      e,
      sL - 0.12,
      sSp + 0.06,
      (t, s) => Math.max(yU(s) + 0.012, yo(s) - 0.075),
      (t, s) => yK(s) - 0.001,
      leuchtHof,
      { off: 0.005, n: 60, m: 8, ro: 3 },
    );
    flicken(
      e,
      sL - 0.035,
      sSp + 0.05,
      (t, s) => yo(s) - lerp(0.024, 0.008, ss(0.3, 1, t)),
      (t, s) => yo(s),
      drl,
      { off: 0.008, n: 60, m: 3 },
    );
    flicken(
      e,
      sL - 0.035,
      sL + 0.018,
      (t, s) => yK(s) - 0.15,
      (t, s) => yo(s),
      drl,
      { off: 0.0085, n: 4 },
    );
    flicken(
      e,
      sSp + 0.005,
      sSp + 0.055,
      (t, s) => yK(s) - 0.04,
      (t, s) => yK(s) - 0.008,
      flach('#a8988e'),
      { off: 0.0095, n: 4 },
    );
    for (const q of [0.07, 0.2]) {
      flicken(
        e,
        sL + q,
        sL + q + 0.1,
        (t, s) => yK(s) - 0.135,
        (t, s) => yK(s) - 0.07,
        flach('#5f8fe6'),
        { off: 0.006, n: 8 },
      );
      flicken(
        e,
        sL + q + 0.012,
        sL + q + 0.088,
        (t, s) => yK(s) - 0.127,
        (t, s) => yK(s) - 0.078,
        flach('#141f4e'),
        { off: 0.0075, n: 8 },
      );
    }
    // schwarzes Band
    flicken(
      e,
      0,
      sL - 0.03,
      (t, s) => yK(s) - 0.128,
      (t, s) => yK(s) - 0.062,
      M.marine,
      { off: 0.003 },
    );
    // Schlitz, Lufteinlass
    const sS = sP(2.11, 0.918);
    flicken(e, sS - 0.035, sS + 0.03, 0.163, 0.447, flach('#03040a'), { off: 0.003, n: 6 });
    flicken(e, 0, sIn, 0.0, 0.335, flach('#04060f'), { off: 0.003 });
    flicken(e, 0, sIn, 0.0, 0.1, flach('#0c1119'), { off: 0.006 });
  }
  // Logo
  {
    const p = haut(0, yK(0) - 0.095, 0.01),
      m = flach('#6f8fe8');
    const t = teil(new THREE.TorusGeometry(0.03, 0.0032, 6, 28), m, { kind: 'noink' });
    t.position.copy(p);
    t.rotation.set(0, Math.PI / 2, 0);
    t.scale.x = 1.55;
    rohr([p.clone().add(new V3(0.002, 0.008, -0.02)), p.clone().add(new V3(0.002, 0.008, 0.02))], 0.003, m);
    rohr([p.clone().add(new V3(0.002, 0.008, 0)), p.clone().add(new V3(0.002, -0.018, 0))], 0.003, m);
  }

  // --- Fugen, Lichtkanten, Griffe ---
  const u0 = G.userData;
  const fr = 0.0016;
  const spiegelL = new THREE.Group();
  const fugen = new THREE.Group();
  K.add(fugen);
  G.userData.fugen = fugen;
  const leisteM = new THREE.MeshBasicMaterial({
    map: canvasTex(512, 32, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 32);
      g.addColorStop(0, css('#e8406c', 0));
      g.addColorStop(0.42, css('#ea3a6c', 0.8));
      g.addColorStop(0.6, css('#e42a58', 0.7));
      g.addColorStop(1, css('#d80a28', 0));
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 32);
      c.globalCompositeOperation = 'destination-out';
      const R = rng(4);
      for (let i = 0; i < 26; i++) {
        c.fillStyle = `rgba(0,0,0,${0.15 + R() * 0.4})`;
        c.filter = 'blur(4px)';
        c.fillRect(R() * 512, R() * 32, 8 + R() * 26, 5 + R() * 8);
      }
    }),
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  for (const s of [1, -1]) {
    const an = (x, y, o = 0.0015) => {
      const p = haut(sX(x), y, o);
      return sp(p, s);
    };
    // Lichtkante auf der Schulter
    teil(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          reihe(70, (t) => sp(haut(lerp(sX(1.3), sX(-1.66), t), yK(lerp(sX(1.3), sX(-1.66), t)), 0.0005), s)),
          false,
          'centripetal',
        ),
        200,
        0.0028,
        6,
      ),
      M.kante,
    );
    // Schwellerleiste: heller Streifen auf der Tuer
    flicken(
      s,
      sX(0.92),
      sX(-0.93),
      (t, a) => 0.575 - 0.138 * (bahn(a).x + 0.86) - 0.03,
      (t, a) => 0.575 - 0.138 * (bahn(a).x + 0.86) + 0.022,
      leisteM,
      { off: 0.002, m: 2 },
    );
    rohr(
      reihe(20, (t) => {
        const x = lerp(0.88, -0.94, t);
        return an(x, 0.256 - 0.069 * x + 0.022);
      }),
      fr,
      M.fuge,
    );
    // Tuerfugen: vom Fenster ueber die Schulter nach unten
    const tuer = (xo, xk, xu, yu) => {
      const p = [];
      const a = gurt(xo),
        b = haut(sX(xk), kurve(KNICK, xk), 0.002);
      for (let i = 0; i <= 6; i++) {
        const t = i / 6,
          q = a.clone().lerp(b, t);
        q.x = lerp(xo, xk, Math.sin((t * Math.PI) / 2));
        q.y += 0.012 * Math.sin(Math.PI * t) + 0.004;
        q.z += 0.002;
        p.push(sp(q, s));
      }
      const y0 = kurve(KNICK, xk);
      for (let i = 1; i <= 10; i++) p.push(an(lerp(xk, xu, i / 10), lerp(y0, yu, i / 10)));
      rohr(p.slice(0, 7), fr, M.fuge, xo > 0 ? fugen : K);
      rohr(p.slice(6), 0.0014, flach('#a80018'), fugen);
    };
    tuer(-0.26, -0.37, -0.29, 0.3);
    tuer(0.57, 0.65, 0.7, 0.24);
    tuer(-1.24, -1.36, -1.37, 0.8);
    // Haubenfuge: seitlich entlang, vorn im Bogen quer herueber; kurze Fuge zum Scheinwerfer
    {
      const hp = (a, b) => {
        const i = Math.min(39.999, a * 40),
          j = Math.min(39.999, b * 40),
          i0 = Math.floor(i),
          j0 = Math.floor(j);
        const q = haube[i0][j0]
          .clone()
          .lerp(haube[i0][j0 + 1], j - j0)
          .lerp(haube[i0 + 1][j0].clone().lerp(haube[i0 + 1][j0 + 1], j - j0), i - i0);
        q.y += 0.0012;
        return sp(q, s);
      };
      const p = [];
      for (let k = 0; k <= 24; k++) p.push(hp(lerp(0.02, 0.8, k / 24), lerp(0.88, 0.905, k / 24)));
      for (let k = 1; k <= 8; k++) p.push(hp(lerp(0.8, 0.945, Math.sin((k / 8) * 1.571)), 0.905 - 0.2 * (1 - Math.cos((k / 8) * 1.571))));
      for (let k = 1; k <= 14; k++) p.push(hp(0.945, 0.705 * (1 - k / 14)));
      rohr(p, fr, M.fuge);
      rohr(
        reihe(5, (t) => hp(lerp(0.78, 0.76, t), lerp(0.905, 0.985, t))),
        fr,
        M.fuge,
      );
      // Lichtstreif auf der Kotfluegelkante
      const li = reihe(10, (t) => hp(lerp(0.78, 0.93, t), lerp(0.94, 0.86, t * t)));
      rohr(li, 0.004, flach('#f2608c'));
    }
    // Griffe
    for (const [x, y] of [
      [-0.312, 0.787],
      [-1.223, 0.968],
    ]) {
      const lage = (dx, o) => an(x + dx, y - dx * 0.16, o);
      const pille = (l, h, o, m, dx = 0, dy = 0) => {
        const P = reihe(12, (t) =>
          reihe(4, (k) => {
            const q = t * 2 - 1,
              ww = h * Math.pow(1 - Math.abs(q) ** 6, 0.4),
              p = lage(q * l + dx, o);
            p.y += (k - 0.5) * 2 * ww + dy;
            return p;
          }),
        );
        teil(netz(P), m, { kind: 'noink' });
      };
      const gr = x < -0.8 ? 1 : 0.62;
      pille(0.086 * gr, 0.0235 * gr, 0.0035, flach('#1a0208'), 0.006, -0.004);
      pille(0.081 * gr, 0.0195 * gr, 0.006, flach('#de0c2a'));
      pille(0.07 * gr, 0.006, 0.0065, flach('#ea2450'), -0.004, 0.012);
    }
    // blauer Schattenbogen vor dem Spiegel
    {
      const auf = (x, v) => {
        const p = gurt(x).lerp(haut(sX(x), kurve(KNICK, x)), v);
        p.y += 0.014 * Math.sin(Math.PI * v) + 0.006;
        p.z += 0.003;
        return p;
      };
      const q = netz(
        reihe(12, (t) => {
          const x = lerp(0.645, 0.565, 1 - (1 - t) ** 1.8),
            b = 0.046 - 0.01 * t;
          return [auf(x + b, t * 0.96), auf(x - b, Math.min(1, t * 0.96 + 0.05))];
        }),
        { seite: s },
      );
      teil(q, flach('#1c1d74'), { kind: 'noink' });
    }
    // Spiegel (der linke gehoert zur Fahrertuer und verschwindet, wenn sie offen steht)
    {
      if (s < 0) K.add(spiegelL);
      ZIEL = s < 0 ? spiegelL : K;
      const g = new RoundedBoxGeometry(0.13, 0.115, 0.215, 5, 0.045);
      g.rotateY(s * 0.12);
      g.translate(0.5, 1.008, s * 0.915);
      teil(g, lackD, { oid: newId() });
      const h = new RoundedBoxGeometry(0.03, 0.1, 0.2, 4, 0.014);
      h.rotateY(s * 0.12);
      h.translate(0.43, 1.008, s * 0.92);
      teil(h, M.schwarz, { kind: 'noink' });
      rohr([new V3(0.5, 0.93, s * 0.79), new V3(0.5, 0.97, s * 0.84)], 0.022, M.schwarz);
      ZIEL = K;
    }
  }

  // --- Heckleuchten ---
  // Lage in der Leinwand: links Heckflaeche, rechts Kotfluegel
  const lichtBild = (art) =>
    canvasTex(768, 256, (c) => {
      const W = 768,
        H = 256,
        R = rng(12);
      const fl = (x, y, w, h, f) => {
        c.fillStyle = css(f);
        c.fillRect(x, y, w, h);
      };
      if (art === 'brems') {
        fl(0, 0, W, H, '#c81848');
        fl(270, 0, W, 26, '#f58ac0');
        fl(270, 34, W, 34, '#ffd8a8');
        fl(270, 68, W, 12, '#5a2430');
        fl(270, 80, W, 100, '#ffbe88');
        fl(270, 180, W, 12, '#5a2430');
        fl(270, 192, W, 30, '#ffd8a0');
        fl(270, 222, W, 34, '#c01030');
        c.fillStyle = css('#ffe6c0');
        for (let i = 0; i < 5; i++) c.fillRect(300 + i * 90, 88, 60, 10);
        c.fillStyle = css('#ff9ad0');
        c.beginPath();
        [
          [640, 0],
          [768, 40],
          [768, 110],
          [700, 60],
        ].forEach((p) => c.lineTo(...p));
        c.fill();
        return;
      }
      if (art === 'glut') {
        fl(0, 0, W, H, '#5a0f18');
        const g = c.createLinearGradient(0, 0, W, 0);
        g.addColorStop(0, css('#ff5a48'));
        g.addColorStop(0.45, css('#ffb48a'));
        g.addColorStop(1, css('#ffe2bc'));
        c.fillStyle = g;
        c.fillRect(290, 50, W - 300, 64);
        c.fillRect(290, 136, W - 320, 92);
        fl(290, 114, W, 20, '#b01830');
        for (let i = 0; i < 3; i++) fl(360 + i * 130, 166, 70, 26, '#a01428');
      } else {
        fl(0, 0, W, H, '#1a1822');
        fl(290, 100, W, 110, art === 'riss' ? '#571038' : '#7a0a1e');
        fl(290, 118, 330, 80, '#7c0c22');
        fl(640, 110, 128, 100, '#7a1450');
        fl(230, 78, W, 26, '#f0606c');
        fl(300, 208, W, 22, '#c41a24');
        fl(300, 230, W, 26, '#1a1016');
      }
      if (art !== 'ganz') {
        c.lineCap = 'round';
        // feine Wabensprünge links
        c.strokeStyle = css(art === 'glut' ? '#5a1420' : '#f2a8b8', 0.9);
        c.lineWidth = 3;
        const wabe = (x, y, q) => {
          c.beginPath();
          for (let i = 0; i < 6; i++)
            c.lineTo(x + Math.cos(i * 1.047 + 0.4) * q * (0.8 + R() * 0.5), y + Math.sin(i * 1.047 + 0.4) * q * (0.8 + R() * 0.5));
          c.closePath();
          c.stroke();
        };
        for (let i = 0; i < 11; i++) wabe(330 + (i % 6) * 56 + R() * 14, 60 + Math.floor(i / 6) * 104 + R() * 30, 34);
        // Spinnennetz rechts
        c.strokeStyle = css('#ffe4ee');
        const cx = 712,
          cy = 62,
          ast = [];
        for (let i = 0; i < 13; i++) {
          const a = 0.3 + (i / 13) * 6.283 + R() * 0.2,
            q = 130 + R() * 90,
            p = [];
          for (let k = 0; k <= 5; k++)
            p.push([cx + Math.cos(a + (R() - 0.5) * 0.14) * q * (k / 5) * 1.1, cy + Math.sin(a + (R() - 0.5) * 0.14) * q * (k / 5)]);
          ast.push(p);
          c.lineWidth = 2.6 + R() * 2;
          c.beginPath();
          p.forEach((v) => c.lineTo(...v));
          c.stroke();
        }
        for (let k = 1; k <= 5; k++)
          for (let i = 0; i < 13; i++) {
            if (R() < 0.2) continue;
            c.lineWidth = 2 + R() * 1.6;
            c.beginPath();
            c.moveTo(...ast[i][k]);
            c.lineTo(...ast[(i + 1) % 13][k]);
            c.stroke();
          }
      }
    });
  const licht = {};
  for (const k of ['ganz', 'riss', 'glut', 'brems'])
    licht[k] = new THREE.MeshBasicMaterial({ map: lichtBild(k), side: THREE.DoubleSide, fog: false });
  licht.glut.color.setScalar(1.25);
  const sH0 = sP(-2.23, 0.6);
  // Umriss der Leuchte: vorn schraeg von (-1.67, 1.075) nach (-1.745, 0.925)
  const leuchte = (seite, m, ziel) =>
    teil(
      netz(
        reihe(40, (t) =>
          reihe(8, (k) => {
            const xv = lerp(-1.75, -1.67, k),
              s = lerp(sH0, sX(xv), t),
              yu = lerp(0.955, 0.925, ss(0.7, 1, t)),
              p = haut(s, lerp(yu, yK(s) - 0.012, k), 0.006);
            return p;
          }),
        ),
        { seite },
      ),
      m,
      { kind: 'noink' },
      ziel,
    );
  const lampeL = leuchte(-1, licht.ganz, K),
    lampeLM = lampeL.material.clone();
  lampeLM.color.setRGB(0.3, 0.2, 0.26);
  const lampeR = leuchte(1, licht.ganz, ganz);
  const lampe = leuchte(1, licht.riss, kaputt);
  // weicher Schein um das leuchtende Ruecklicht
  const schein = (fn, w = 128, h = 128) =>
    new THREE.MeshBasicMaterial({ map: canvasTex(w, h, fn), transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false });
  const hof = teil(
    new THREE.PlaneGeometry(0.2, 0.38),
    schein((c) => {
      const g = c.createRadialGradient(64, 64, 34, 64, 64, 64);
      g.addColorStop(0, css('#d8304c', 0.42));
      g.addColorStop(0.22, css('#c02448', 0.1));
      g.addColorStop(1, css('#ff2040', 0));
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    }),
    { kind: 'noink', ro: 5.4 }, // unter der gemalten Ansicht (5.5): nur der Schein ausserhalb des Umrisses bleibt
    kaputt,
  );
  hof.position.set(-1.9, 0.99, 0.87);
  hof.rotation.y = 1.1;
  hof.material.depthTest = false;
  // Staub, der nach dem Aufprall noch hinter dem Heck haengt (Anfang der Cockpit-Szene)
  const wolke = teil(
    new THREE.PlaneGeometry(4.6, 2.9),
    schein(
      (c) => {
        for (const [x, y, r, a, f] of [
          [100, 74, 78, 0.62, '#cdc9d4'],
          [76, 96, 60, 0.5, '#c4c0cc'],
          [150, 60, 74, 0.42, '#d6d8e0'],
          [186, 96, 62, 0.4, '#cfd0d8'],
          [122, 40, 40, 0.34, '#e6eaee'],
          [52, 60, 48, 0.25, '#d0d0d8'],
        ]) {
          const g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, css(f, a));
          g.addColorStop(0.5, css(f, a * 0.62));
          g.addColorStop(1, css(f, 0));
          c.fillStyle = g;
          c.fillRect(0, 0, 256, 160);
        }
      },
      256,
      160,
    ),
    { kind: 'noink', ro: 1.6 },
  );
  wolke.material.color.setScalar(1.5);
  wolke.position.set(-2.75, 0.95, 0);
  wolke.rotation.y = -Math.PI / 2;
  wolke.visible = false;

  // --- Heckflaeche: matt dunkelrot mit weichen Spiegelungen, Beulen und Rissen (links = Fahrerseite) ---
  const HB = 0.93, // halbe Breite in Metern (Bogenlaenge)
    HO = 1.115,
    HU = 0.22;
  const heckBild = canvasTex(1860, 895, (c) => {
    const X = (z) => (z + HB) * 1000,
      Y = (y) => (HO - y) * 1000,
      P = (p) => {
        c.beginPath();
        p.forEach(([z, y]) => c.lineTo(X(z), Y(y)));
      };
    const g = c.createLinearGradient(0, 0, 0, 895);
    for (const [y, f] of [
      [1.115, '#b8002c'],
      [1.095, '#7a0018'],
      [1.07, '#33000c'],
      [1.045, '#2a000a'],
      [1.02, '#5c0416'],
      [0.98, '#640616'],
      [0.95, '#2c000a'],
      [0.925, '#3a0614'],
      [0.84, '#4a0418'],
      [0.74, '#36020f'],
      [0.66, '#3a0212'],
      [0.6, '#260209'],
      [0.54, '#12080c'],
      [0.47, '#0a0e13'],
      [0.22, '#060b10'],
    ])
      g.addColorStop(clamp(Y(y) / 895), css(f));
    c.fillStyle = g;
    c.fillRect(0, 0, 1860, 895);
    const weichP = (b, f, a, ...p) => {
      c.filter = `blur(${b}px)`;
      c.fillStyle = css(f, a);
      p.forEach((q) => {
        P(q);
        c.fill();
      });
      c.filter = 'none';
    };
    // Verlauf nach rechts: heller, roter
    c.save();
    P([
      [-0.93, 1.05],
      [0.93, 1.05],
      [0.93, 0.5],
      [-0.93, 0.5],
    ]);
    c.clip();
    const q = c.createLinearGradient(X(0.1), 0, X(0.9), 0);
    q.addColorStop(0, css('#a2000c', 0));
    q.addColorStop(0.5, css('#9a0010', 0.55));
    q.addColorStop(1, css('#c8000e', 1));
    c.fillStyle = q;
    c.fillRect(0, 0, 1860, 895);
    c.restore();
    // Spiegelungen
    weichP(9, '#8a1040', 0.75, [
      [-0.62, 0.89],
      [-0.5, 0.86],
      [-0.42, 0.8],
      [-0.36, 0.76],
      [-0.5, 0.79],
      [-0.58, 0.83],
    ]);
    weichP(7, '#d0245c', 0.8, [
      [-0.53, 0.88],
      [-0.49, 0.8],
      [-0.4, 0.765],
      [-0.37, 0.775],
      [-0.46, 0.815],
    ]);
    weichP(12, '#4a1640', 0.8, [
      [-0.4, 0.92],
      [-0.1, 0.93],
      [0.1, 0.9],
      [0.0, 0.86],
      [-0.25, 0.87],
    ]);
    weichP(8, '#c40a30', 0.85, [
      [-0.05, 0.925],
      [0.12, 0.93],
      [0.34, 0.905],
      [0.2, 0.895],
      [0.02, 0.9],
    ]);
    weichP(
      10,
      '#5a1238',
      0.6,
      [
        [-0.75, 0.68],
        [-0.3, 0.64],
        [-0.1, 0.6],
        [-0.4, 0.62],
      ],
      [
        [0.0, 0.64],
        [0.3, 0.66],
        [0.5, 0.62],
        [0.2, 0.6],
      ],
    );
    weichP(
      14,
      '#1c0008',
      0.8,
      [
        [-0.2, 0.86],
        [0.25, 0.86],
        [0.35, 0.8],
        [-0.3, 0.8],
      ],
      [
        [0.5, 0.75],
        [0.72, 0.62],
        [0.6, 0.58],
        [0.44, 0.66],
      ],
    );
    weichP(12, '#d4001a', 0.85, [
      [0.46, 0.855],
      [0.62, 0.86],
      [0.9, 0.79],
      [0.92, 0.6],
      [0.8, 0.7],
      [0.6, 0.76],
    ]);
    // dunkle Spaltlinie zwischen Deckel und Stossfaenger, rechts klaffend
    c.fillStyle = css('#07060c');
    P([
      [-0.7, 0.945],
      [-0.3, 0.948],
      [0.1, 0.938],
      [0.38, 0.93],
      [0.8, 0.935],
      [0.8, 0.8],
      [0.62, 0.835],
      [0.42, 0.9],
      [0.1, 0.927],
      [-0.3, 0.938],
      [-0.7, 0.935],
    ]);
    c.fill();
    // schwarzes Loch rechts neben dem Kennzeichen
    weichP(2, '#05070d', 1, [
      [0.235, 0.66],
      [0.285, 0.69],
      [0.37, 0.65],
      [0.46, 0.585],
      [0.39, 0.575],
      [0.3, 0.6],
      [0.235, 0.575],
    ]);
    c.fillStyle = css('#1f2430');
    P([
      [0.29, 0.68],
      [0.36, 0.65],
      [0.35, 0.61],
      [0.285, 0.62],
    ]);
    c.fill();
    // Kratzer und Risse
    const R = rng(5),
      riss = (p, w, f, a = 0.9) => {
        c.strokeStyle = css(f, a);
        c.lineWidth = w;
        c.lineJoin = 'round';
        c.beginPath();
        p.forEach(([z, y]) => c.lineTo(X(z), Y(y)));
        c.stroke();
      };
    for (let i = 0; i < 11; i++) {
      const l = i % 3 === 0,
        z = l ? -0.34 + R() * 0.12 : 0.17 + R() * 0.1,
        y = 0.8 - i * 0.02,
        n = 0.12 + R() * 0.22;
      riss(
        [
          [z, y],
          [z + n * 0.4, y - 0.004 + R() * 0.01],
          [z + n * 0.7, y - 0.012 + R() * 0.02],
          [z + n, y - 0.006 + R() * 0.02],
        ],
        2 + R() * 2.5,
        R() < 0.5 ? '#d8708a' : '#a84060',
        0.42,
      );
    }
    riss(
      [
        [-0.25, 0.61],
        [-0.05, 0.63],
        [0.12, 0.6],
        [0.23, 0.62],
      ],
      4,
      '#a83a58',
    );
    riss(
      [
        [0.46, 0.85],
        [0.485, 0.8],
        [0.53, 0.775],
        [0.6, 0.782],
      ],
      5,
      '#ff9aa8',
    );
    riss(
      [
        [0.35, 0.64],
        [0.45, 0.6],
        [0.52, 0.59],
      ],
      4,
      '#e07a90',
    );
    riss(
      [
        [0.56, 0.68],
        [0.6, 0.63],
        [0.64, 0.57],
      ],
      3,
      '#c04a5c',
    );
    // Leuchtband
    const lb = c.createLinearGradient(X(-0.68), 0, X(0.74), 0);
    lb.addColorStop(0, css('#ff6c70'));
    lb.addColorStop(0.24, css('#ff6468'));
    lb.addColorStop(0.27, css('#b63040'));
    lb.addColorStop(0.47, css('#a82c3c'));
    lb.addColorStop(0.5, css('#ffb0a8'));
    lb.addColorStop(0.53, css('#b03040'));
    lb.addColorStop(0.8, css('#d85060'));
    lb.addColorStop(1, css('#ffc4c0'));
    c.strokeStyle = lb;
    c.lineWidth = 13;
    c.beginPath();
    c.moveTo(X(-0.67), Y(1.026));
    c.lineTo(X(-0.3), Y(1.029));
    c.lineTo(X(0), Y(1.034));
    c.lineTo(X(0.05), Y(1.029));
    c.lineTo(X(0.74), Y(1.033));
    c.stroke();
  });
  const heckM = flach('#ffffff', { map: heckBild, color: 0xffffff });
  const zS = (z) => haut(SL - Math.abs(z), 0.7).z; // Bogenlaenge ab Mitte -> z
  {
    const hs = (u, y, o = 0.005) => {
      const p = haut(SL - Math.abs(u), y, o);
      return new V3(p.x, p.y, p.z * (u < 0 ? -1 : 1));
    };
    const stueck = (u0, u1, y0, y1, ziel) => {
      const n = 48;
      const g = netz(
        reihe(n, (t) =>
          reihe(20, (k) => {
            const u = lerp(u0, u1, t);
            return hs(u, lerp(y0, y1, k));
          }),
        ),
        { uv: (i, j) => [(lerp(u0, u1, i / n) + HB) / (2 * HB), (lerp(y0, y1, j / 20) - HU) / (HO - HU)] },
      );
      return teil(g, heckM, { kind: 'noink' }, ziel);
    };
    stueck(-0.93, 0.42, HU, HO, K);
    stueck(0.42, 0.8, HU, HO, ganz);
    stueck(0.42, 0.8, 0.93, HO, kaputt);
    // Schriftzug
    const t = canvasTex(512, 64, (c) => {
      c.clearRect(0, 0, 512, 64);
      c.fillStyle = css('#a04a58');
      c.font = '700 44px "Libre Franklin"';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.save();
      c.translate(256, 34);
      c.scale(1.5, 1);
      c.fillText('L A V R E N', 0, 0);
      c.restore();
    });
    const x = haut(SL, 0.98, 0.012);
    const m = teil(new THREE.PlaneGeometry(0.3, 0.036), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false }), { kind: 'noink' });
    m.position.copy(x);
    m.rotation.y = -Math.PI / 2;
    for (const s of [1, -1]) {
      const q = teil(new THREE.TorusGeometry(0.027, 0.0042, 8, 26), flach('#a9b0ac'), { kind: 'noink' });
      q.position.set(-2.296, 0.415, s * 0.48);
      q.rotation.y = Math.PI / 2;
      const d = teil(new THREE.CircleGeometry(0.027, 20), M.schwarz, { kind: 'noink' });
      d.position.set(-2.294, 0.415, s * 0.48);
      d.rotation.y = -Math.PI / 2;
    }
    // Kennzeichen
    const pt = canvasTex(512, 256, (c) => {
      c.fillStyle = css('#b9cdf0');
      c.beginPath();
      c.roundRect(0, 0, 512, 256, 16);
      c.fill();
      const g = c.createLinearGradient(0, 0, 0, 62);
      g.addColorStop(0, css('#d9a05a'));
      g.addColorStop(1, css('#8f9ab4'));
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 56);
      c.fillStyle = css('#151d3c');
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.save();
      c.translate(256, 158);
      c.transform(1, 0, -0.12, 1, 0, 0);
      c.font = '900 128px "Libre Franklin"';
      c.fillText(plate, 0, 0, 470);
      c.restore();
    });
    const k = teil(new THREE.PlaneGeometry(0.3, 0.145), new THREE.MeshBasicMaterial({ map: pt, fog: false }), { kind: 'noink' });
    k.position.set(-2.305, 0.755, 0.025);
    k.rotation.set(0, -Math.PI / 2, 0);
    k.rotateZ(-0.02);
  }

  const hoehle = new THREE.Group(),
    keil = new THREE.Group();
  // --- Schaden: schwarze Hoehle, abgerissene Stossstangenhaut, Beulen ---
  const lappen = new THREE.Group(),
    lippe = new THREE.Group();
  {
    const hohl = flach('#020308'),
      grau = flach('#14171d');
    kaputt.add(lappen, lippe);
    // Hoehle hinter dem Radlauf
    kaputt.add(hoehle, keil);
    flicken(1, sRiss - 0.02, sHeck + 0.05, 0.38, 0.95, hohl, { off: -0.1, ziel: hoehle, n: 30 });
    flicken(1, sRiss, sHeck, 0.86, 0.96, hohl, { off: -0.02, ziel: hoehle, n: 30 });
    teil(
      netz([
        [new V3(-2.17, 0.95, 0.36), new V3(-2.17, 0.88, 0.36)],
        [new V3(-2.12, 0.95, 0.6), new V3(-2.12, 0.78, 0.6)],
        [new V3(-2.02, 0.95, 0.845), new V3(-2.02, 0.7, 0.845)],
      ]),
      hohl,
      { kind: 'noink' },
      keil,
    );
    rohr([new V3(-2.02, 0.93, 0.85), new V3(-2.02, 0.85, 0.858), new V3(-2.02, 0.77, 0.862)], 0.006, flach('#9aa0a8'), keil);
    // Randlicht an der linken hinteren Ecke
    rohr(
      reihe(12, (t) => {
        const p = haut(SL - 0.93, lerp(0.95, 0.34, t), 0.004);
        return sp(p, -1);
      }),
      0.0045,
      flach('#8f6f80'),
      keil,
    );
    // Haut: [y, x vorn, x hinten, z]
    const f = [
      [0.775, -1.99, -2.0, 0.935],
      [0.755, -1.9, -2.005, 0.945],
      [0.725, -1.825, -2.01, 0.95],
      [0.68, -1.805, -2.01, 0.955],
      [0.6, -1.81, -2.01, 0.96],
      [0.5, -1.815, -2.008, 0.96],
      [0.43, -1.822, -2.0, 0.955],
    ];
    // Ecke von der Heckflaeche bis zur Seite, oben schraeg abgerissen
    {
      const E = [
        [-2.278, 0.38, 0.915, 0.24],
        [-2.262, 0.5, 0.885, 0.25],
        [-2.235, 0.62, 0.845, 0.26],
        [-2.2, 0.74, 0.815, 0.28],
        [-2.16, 0.84, 0.8, 0.31],
        [-2.11, 0.91, 0.785, 0.37],
        [-2.045, 0.945, 0.772, 0.44],
      ];
      teil(
        netz(
          E.map(([x, z, yo, yu]) => reihe(10, (k) => new V3(x, lerp(yu, yo, k), z))),
          { uv: (i, j) => [(HB + lerp(0.38, 0.92, i / 6)) / (2 * HB), (lerp(E[i][3], E[i][2], j / 10) - HU) / (HO - HU)] },
        ),
        heckM,
        {},
        keil,
      );
      teil(netz(E.map(([x, z, yo, yu]) => [new V3(x + 0.03, yu, z - 0.02), new V3(x + 0.03, yo - 0.005, z - 0.02)])), hohl, {}, lappen);
      rohr(
        E.slice(3).map(([x, z, yo]) => new V3(x, yo, z)),
        0.003,
        flach('#ff8a96'),
        keil,
      );
      rohr(
        [...E]
          .slice(4)
          .map(([x, z, , yu]) => new V3(x - 0.002, yu, z + 0.002))
          .concat([new V3(-2.05, 0.6, 0.962)])
          .slice(0, 3),
        0.003,
        flach('#c8a0a8'),
        keil,
      );
    }
    const skin = (g) => teil(g, lack, { oid: newId() }, kaputt);
    skin(
      aussen(
        netz(
          f.map(([y, xv, xh, z]) => [
            new V3(xh - 0.02, y, z - 0.012),
            new V3(xh + 0.03, y, z),
            new V3(lerp(xh, xv, 0.6), y, z + 0.006),
            new V3(xv, y, z - 0.004),
          ]),
        ),
        new V3(-1.6, 0.5, 0.2),
      ),
    );
    // Lappen unten: nach aussen geknickt, gezackte helle Bruchkante
    const z0 = 0.968,
      umriss = [
        [-1.815, 0.4],
        [-1.86, 0.435],
        [-1.93, 0.44],
        [-1.985, 0.455],
        [-2.0, 0.42],
        [-2.035, 0.432],
        [-2.06, 0.395],
        [-2.09, 0.4],
        [-2.15, 0.365],
        [-2.14, 0.3],
        [-2.11, 0.215],
        [-2.02, 0.245],
        [-1.93, 0.285],
        [-1.885, 0.3],
        [-1.892, 0.36],
        [-1.825, 0.34],
      ];
    const lg = flaeche(umriss),
      lp = lg.attributes.position,
      ln = lg.attributes.normal;
    for (let i = 0; i < lp.count; i++) {
      lp.setZ(i, z0 + (0.44 - lp.getY(i)) * 0.12);
      ln.setXYZ(i, -0.25, 0.1, 0.96);
    }
    teil(lg, lack, { oid: newId() }, lappen);
    const kante = (p, w, m, ziel) =>
      rohr(
        p.map(([x, y]) => new V3(x, y, z0 + (0.44 - y) * 0.12 + 0.003)),
        w,
        m,
        ziel,
      );
    kante(umriss.slice(3, 9), 0.0042, M.weiss, lappen);
    kante(
      [
        [-2.0, 0.42],
        [-1.97, 0.38],
        [-1.965, 0.3],
        [-1.95, 0.26],
      ],
      0.004,
      M.fuge,
      lappen,
    );
    kante(
      [
        [-1.94, 0.44],
        [-1.93, 0.36],
        [-1.9, 0.3],
      ],
      0.007,
      flach('#f43a86'),
      lappen,
    );
    // Deckelseite: magenta Kasten zwischen Grat und Schulter, helle Kante darunter
    {
      const A = [new V3(-2.035, 1.196, 0.81), new V3(-2.025, 1.205, 0.825), new V3(-1.78, 1.188, 0.822), new V3(-1.74, 1.15, 0.83)],
        B = [new V3(-2.045, 1.165, 0.832), new V3(-2.04, 1.164, 0.84), new V3(-1.88, 1.142, 0.845), new V3(-1.76, 1.13, 0.85)],
        C = [new V3(-2.045, 1.12, 0.84), new V3(-2.04, 1.117, 0.848), new V3(-1.88, 1.108, 0.862), new V3(-1.72, 1.092, 0.87)];
      const deckS = (P, Q, f0) => teil(netz(P.map((p, i) => [p, Q[i]])), flach(f0), {}, lippe);
      const mA = deckS(A, B, '#da1088').material;
      u0.deckelSeite = (k) => mA.color.copy(lin('#da1088')).lerp(lin('#e6044e'), k);
      deckS(B, C, '#e8045c');
      rohr([...B.slice(0, 3), new V3(-1.7, 1.122, 0.868), new V3(-1.55, 1.112, 0.885)], 0.0022, flach('#f05cc0'), lippe);
      rohr(A.slice(0, 3), 0.0022, flach('#c80c78'), lippe);
    }
    teil(
      netz([
        [new V3(-1.76, 0.88, 0.87), new V3(-1.76, 0.4, 0.87)],
        [new V3(-1.9, 0.86, 0.85), new V3(-1.9, 0.42, 0.85)],
      ]),
      hohl,
      {},
      lippe,
    );
    teil(
      netz([
        [new V3(-1.88, 0.72, 0.85), new V3(-1.88, 0.42, 0.85)],
        [new V3(-2.2, 0.72, 0.74), new V3(-2.2, 0.42, 0.74)],
      ]),
      hohl,
      {},
      lippe,
    );
    // schwarze Unterlippe
    const lu = flaeche([
      [-2.04, 0.5],
      [-1.99, 0.472],
      [-1.9, 0.448],
      [-1.815, 0.42],
      [-1.822, 0.385],
      [-1.815, 0.355],
      [-1.785, 0.315],
      [-1.85, 0.332],
      [-1.93, 0.36],
      [-1.99, 0.4],
      [-2.03, 0.45],
    ]);
    lu.translate(0, 0, 0.93);
    teil(lu, flach('#1a1d22'), { oid: newId() }, lippe);
    // Glanzfleck mit Kratzer auf der Haut (von der Seite gesehen)
    const gl = new THREE.PlaneGeometry(0.2, 0.17);
    gl.translate(-1.89, 0.5, 0.967);
    const glM = new THREE.MeshBasicMaterial({
      map: canvasTex(256, 216, (c) => {
        c.filter = 'blur(7px)';
        c.fillStyle = css('#f0104e', 0.95);
        c.beginPath();
        [
          [88, 28],
          [124, 40],
          [200, 150],
          [212, 184],
          [150, 176],
          [70, 130],
          [66, 70],
        ].forEach((p) => c.lineTo(...p));
        c.fill();
        c.filter = 'none';
      }),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    teil(gl, glM, { kind: 'noink', ro: 2 }, lippe);
    rohr(
      [new V3(-1.9, 0.555, 0.97), new V3(-1.88, 0.52, 0.97), new V3(-1.85, 0.49, 0.97), new V3(-1.822, 0.44, 0.97)],
      0.002,
      flach('#ffb0c0'),
      lippe,
    );
    // Seitenwand: feine helle Risskante, Beulen als weich gemalte Flaeche
    const w = (x, y, o = 0.004) => haut(sX(x), y, o);
    rohr([w(-1.79, 0.92), w(-1.772, 0.83), w(-1.772, 0.7), w(-1.774, 0.6), w(-1.772, 0.52), w(-1.765, 0.44)], 0.0011, flach('#e83050'), lappen);
    const bx0 = -1.79,
      bx1 = -1.2,
      by0 = 0.72,
      by1 = 1.07;
    const beulen = canvasTex(1180, 700, (c) => {
      const Q = (p) => {
        c.beginPath();
        p.forEach(([x, y]) => c.lineTo(((x - bx0) / (bx1 - bx0)) * 1180, (1 - (y - by0) / (by1 - by0)) * 700));
      };
      const weichQ = (b, f, a, p) => {
        c.filter = `blur(${b}px)`;
        c.fillStyle = css(f, a);
        Q(p);
        c.fill();
        c.filter = 'none';
      };
      weichQ(12, '#c80018', 0.95, [
        [-1.74, 0.97],
        [-1.62, 0.99],
        [-1.5, 0.965],
        [-1.36, 0.985],
        [-1.3, 0.93],
        [-1.38, 0.86],
        [-1.5, 0.83],
        [-1.62, 0.86],
        [-1.72, 0.9],
      ]);
      weichQ(7, '#ee0f66', 1, [
        [-1.75, 1.03],
        [-1.7, 0.985],
        [-1.66, 0.975],
        [-1.62, 0.95],
        [-1.58, 0.955],
        [-1.54, 0.935],
        [-1.5, 0.955],
        [-1.42, 0.945],
        [-1.32, 0.955],
        [-1.22, 0.985],
        [-1.22, 1.0],
        [-1.45, 1.02],
        [-1.6, 1.05],
      ]);
      weichQ(12, '#9a0012', 0.75, [
        [-1.56, 0.93],
        [-1.5, 0.94],
        [-1.46, 0.915],
        [-1.5, 0.9],
        [-1.55, 0.91],
      ]);
      weichQ(11, '#f0305c', 0.38, [
        [-1.76, 0.9],
        [-1.7, 0.86],
        [-1.62, 0.815],
        [-1.53, 0.79],
        [-1.54, 0.783],
        [-1.64, 0.8],
        [-1.73, 0.85],
      ]);
      weichQ(12, '#b00014', 0.7, [
        [-1.68, 0.9],
        [-1.6, 0.85],
        [-1.5, 0.815],
        [-1.45, 0.83],
        [-1.55, 0.87],
        [-1.62, 0.91],
      ]);
      weichQ(4, '#ff7ab0', 0.8, [
        [-1.755, 1.01],
        [-1.7, 0.99],
        [-1.695, 0.996],
        [-1.75, 1.02],
      ]);
    });
    teil(
      netz(
        reihe(30, (t) => reihe(14, (k) => w(lerp(bx0, bx1, t), lerp(by0, by1, k), 0.0035))),
        { uv: (i, j) => [i / 30, j / 14] },
      ),
      new THREE.MeshBasicMaterial({ map: beulen, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }),
      { kind: 'noink', ro: 2 },
      kaputt,
    );
  }

  // --- Raeder ---
  const raeder = [],
    hinterrad = [];
  const { r } = RAD;
  const reifenTex = canvasTex(1024, 128, (c) => {
    c.fillStyle = css('#26282b');
    c.fillRect(0, 0, 1024, 128);
    c.strokeStyle = css('#191b1e');
    c.lineWidth = 3;
    for (let i = 0; i < 40; i++) {
      const x = i * 25.6;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 10, 44);
      c.moveTo(x + 14, 84);
      c.lineTo(x + 4, 128);
      c.stroke();
    }
    c.lineWidth = 3;
    c.setLineDash([26, 38]);
    for (const y of [40, 64, 88]) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(1024, y);
      c.stroke();
    }
    c.strokeStyle = css('#1d1f22');
    c.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = i * 25.6 + 4;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 10, 44);
      c.stroke();
    }
  });
  const flanke = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: `varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 p; ${GLSL_TON}
      void main(){ float r=length(p.xy)/${r.toFixed(4)}; vec3 c=mix(hx(0x23242a),hx(0x37393e),smoothstep(.70,.80,r)); c=mix(c,hx(0x43454a),smoothstep(.80,.9,r)*.8*smoothstep(-.9,.9,p.y/${r.toFixed(3)}));
        c=mix(c,hx(0x1c1d22),smoothstep(.93,1.,r)); c=mix(c,hx(0x17181d),smoothstep(.02,.0,abs(r-.725))); gl_FragColor=vec4(ton(c),1.); }`,
  });
  // Felgenkranz: dunkler Ring, unten hinten spiegelt sich der Himmel als helle Sichel
  const kranz = (breit) =>
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: `varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec3 p; ${GLSL_TON}
      void main(){ float a=atan(p.y,p.x), q=length(p.xy)/${r.toFixed(4)}; float d=mod(a+2.12+3.14159,6.28318)-3.14159;
        vec3 c=mix(hx(0x25292c),hx(0x363a3d),smoothstep(.58,.72,q)); c=mix(c,hx(0x15181d),smoothstep(.6,.58,q));
        float k=smoothstep(${breit === '.112' ? '1.12' : '.8'},.0,abs(d)); float br=.004+${breit}*smoothstep(0.,.42,k); float i=.716-br; float s=step(.004,k)*smoothstep(i-.006,i+.004,q)*smoothstep(.722,.714,q);
        vec3 b=mix(hx(0x6fa4ee),hx(0xa9c6fb),smoothstep(-.8,.6,-d)); b=mix(hx(0x4f8fdc),b,smoothstep(i,i+.07,q)); float ra=max(smoothstep(i+.018,i+.004,q),smoothstep(.700,.712,q)); b=mix(b,hx(0xeaf4ff),ra*.9);
        c=mix(c,b,s); c=mix(c,hx(0x7d9cc4),smoothstep(.010,.004,abs(q-.716))*smoothstep(.3,1.,cos(a-.9))*.9); gl_FragColor=vec4(ton(c),1.); }`,
    });
  const kranzV = kranz('.045'),
    kranzH = kranz('.112');
  const speiche = flach('#0b0e16'),
    speiche2 = flach('#2b2f34'),
    glanzS = (hell) =>
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        vertexShader: `varying float h; void main(){ vec4 a=modelMatrix*vec4(position,1.), m=modelMatrix*vec4(0.,0.,0.,1.); h=(a.y-m.y)/length(modelMatrix[1].xyz); gl_Position=projectionMatrix*viewMatrix*a; }`,
        fragmentShader: `varying float h; ${GLSL_TON} void main(){ gl_FragColor=vec4(ton(mix(hx(0x363c42),hx(${hell}),smoothstep(-.09,-.01,h))),1.); }`,
      }),
    glanz = glanzS('0xb9d6fb'),
    glanz2 = glanzS('0x5f8ed0');
  for (const s of [1, -1])
    for (const x of [RAD.xf, RAD.xr]) {
      const A = new THREE.Group();
      A.position.set(x, r, s * (RAD.zo - 0.12));
      if (x < 0) hinterrad.push(A);
      if (s < 0) A.scale.z = -1;
      G.add(A);
      const rid = newId();
      const w = 0.12;
      const prof = [
        [r - 0.02, -w],
        [r - 0.003, -w + 0.012],
        [r, -w + 0.03],
        [r, w - 0.045],
        [r - 0.004, w - 0.026],
        [r - 0.016, w - 0.01],
      ].map((p) => new THREE.Vector2(...p));
      const lauf = new THREE.LatheGeometry(prof, 72);
      lauf.rotateX(Math.PI / 2);
      const seitG = new THREE.LatheGeometry(
        [
          [r - 0.0155, w - 0.0105],
          [r - 0.04, w + 0.002],
          [r * 0.8, w + 0.004],
          [r * 0.725, w - 0.004],
          [r * 0.715, w - 0.014],
        ].map((p) => new THREE.Vector2(...p)),
        72,
      );
      seitG.rotateX(-Math.PI / 2);
      seitG.scale(1, 1, -1);
      const roll = new THREE.Group();
      roll.userData.wheel = 1;
      A.add(roll);
      raeder.push(roll);
      const innen = (g, m, ziel, o = {}) => {
        const q = mesh(g, m, { cast: false, recv: false, soft: true, oid: rid, ...o });
        ziel.add(q);
        return q;
      };
      const lm = flach('#ffffff', { map: reifenTex, color: 0xffffff });
      innen(lauf, lm, roll);
      innen(seitG, flanke, A);
      const kr = new THREE.LatheGeometry(
        [
          [r * 0.722, w - 0.012],
          [r * 0.65, w - 0.03],
          [r * 0.575, w - 0.05],
        ].map((p) => new THREE.Vector2(...p)),
        72,
      );
      kr.rotateX(-Math.PI / 2);
      kr.scale(1, 1, -1);
      innen(kr, x > 0 ? kranzV : kranzH, A);
      const b = new THREE.CylinderGeometry(r * 0.575, r * 0.55, 0.16, 48, 1, true);
      b.rotateX(Math.PI / 2);
      b.translate(0, 0, w - 0.13);
      innen(b, flach('#03040a'), A);
      const boden = new THREE.CircleGeometry(r * 0.575, 40);
      boden.translate(0, 0, -0.06);
      innen(boden, flach('#02030a'), A);
      // Bremssattel
      const bs = new RoundedBoxGeometry(0.07, 0.045, 0.02, 2, 0.008);
      bs.translate(r * 0.3, 0.05, 0.015);
      innen(bs, flach('#2a62d8'), A, { kind: 'noink' });
      // Doppelspeichen: dunkel, helle Kanten; innen eng, aussen gespreizt
      for (let i = 0; i < 5; i++)
        for (const o of [-1, 1]) {
          const a = (i / 5) * Math.PI * 2 + 0.3,
            P = (q, e, z) => new V3(Math.cos(a + e) * q, Math.sin(a + e) * q, z);
          const e0 = P(r * 0.14, o * 0.12, 0.062),
            e1 = P(r * 0.36, o * 0.13, 0.07),
            e2 = P(r * 0.585, o * 0.2, w - 0.046);
          const quer = new V3(-Math.sin(a), Math.cos(a), 0);
          const st = (b0, d, m, seit = 0) =>
            innen(
              netz(
                [e0, e1, e2].map((p) => [
                  p
                    .clone()
                    .addScaledVector(quer, -b0 + seit)
                    .add(new V3(0, 0, d)),
                  p
                    .clone()
                    .addScaledVector(quer, b0 + seit)
                    .add(new V3(0, 0, d)),
                ]),
              ),
              m,
              roll,
              { kind: 'noink' },
            );
          st(0.0135, 0, speiche2);
          st(0.0045, 0.002, glanz, o * 0.009);
          st(0.002, 0.002, glanz2, -o * 0.01);
          const T = [e0, e1, e2].map((p) => [
            p.clone().addScaledVector(quer, o * 0.0135),
            p
              .clone()
              .addScaledVector(quer, o * 0.0135)
              .add(new V3(0, 0, -0.03)),
          ]);
          innen(netz(T), speiche, roll, { kind: 'noink' });
        }
      const nabe = new THREE.CylinderGeometry(r * 0.2, r * 0.23, 0.075, 28);
      nabe.rotateX(Math.PI / 2);
      nabe.translate(0, 0, 0.045);
      innen(nabe, flach('#30363a'), roll, { kind: 'noink' });
      const kap = new THREE.CylinderGeometry(r * 0.13, r * 0.15, 0.012, 24);
      kap.rotateX(Math.PI / 2);
      kap.translate(0, 0, 0.088);
      innen(kap, flach('#3b4246'), roll, { kind: 'noink' });
      // Radhaus: schwarze Rueckwand + Tunnel
      const hw = netz(
        reihe(28, (t) => {
          const a = Math.PI * t,
            c = Math.cos(a),
            sn = Math.sin(a),
            px = x + (bogen(x, x + c) + 0.004) * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.35),
            hh = x > 0 ? 0.735 : 0.785,
            py = t === 0 || t === 1 ? (x > 0 ? 0.2 : 0.38) : 0.36 + (hh - 0.355) * Math.pow(sn, 2 / 2.35);
          return [new V3(px, py, haut(sX(px), Math.max(py, 0.2)).z - 0.004), new V3(px, py, 0.45), new V3(x, x > 0 ? 0.3 : 0.45, 0.45)];
        }),
        { seite: s },
      );
      teil(hw, flach('#020309'));
    }

  // --- Innenraum: jede Farbe doppelt, von der Seite gesehen und durch die blaue Frontscheibe gesehen ---
  const innenraum = [];
  const iM = (seite, front) => {
    const m = flach(seite);
    innenraum.push([m, lin(seite), lin(front)]);
    return m;
  };
  {
    const boden = new THREE.BoxGeometry(2.2, 0.04, 1.5);
    boden.translate(-0.5, 0.42, 0);
    teil(boden, iM('#15172a', '#23265c'));
    // Armaturenbrett: hinten hell, Lochreihe, davor dunkler, am Scheibenfuss tiefblau
    const brett = netz(
      reihe(28, (t) => {
        const b = t * 2 - 1,
          c = 1 - b * b;
        return [
          new V3(0.15 - 0.03 * (1 - c), 0.74, 0.75 * b),
          ...reihe(12, (k) => {
            const x = lerp(0.15, 0.8, k);
            return new V3(x - 0.2 * (1 - c) * k, 0.955 - 0.035 * k - 0.012 * (1 - c) - 0.02 * Math.max(0, 0.08 - k) * 12, 0.765 * b);
          }),
        ];
      }),
      { uv: (i, j) => [i / 28, j === 0 ? 0 : 0.04 + (0.96 * (j - 1)) / 12] },
    );
    teil(
      brett,
      flach('#ffffff', {
        color: 0xffffff,
        map: canvasTex(2048, 512, (c) => {
          const Y = (x) => 512 - (0.04 + (0.96 * (x - 0.15)) / 0.65) * 512;
          const g = c.createLinearGradient(0, 512, 0, 0);
          g.addColorStop(0, css('#1f2350'));
          g.addColorStop(0.04, css('#4a539c'));
          g.addColorStop(0.07, css('#767dbd'));
          g.addColorStop(0.47, css('#6670b2'));
          g.addColorStop(0.5, css('#4b559c'));
          g.addColorStop(0.83, css('#424c94'));
          g.addColorStop(0.835, css('#040844'));
          g.addColorStop(1, css('#030535'));
          c.fillStyle = g;
          c.fillRect(0, 0, 2048, 512);
          c.fillStyle = css('#141a48');
          for (let i = 0; i < 230; i++)
            for (let k = 0; k < 4; k++) {
              c.beginPath();
              c.arc(i * 9 + (k % 2) * 4.5, Y(0.445) + (k - 1.5) * 7, 2.7, 0, 7);
              c.fill();
            }
        }),
      }),
    );
    const sitz = (x, z, vorn) => {
      const st = vorn ? iM('#55545e', '#2c3678') : iM('#3c2a50', '#3c4a9c'),
        ein = vorn ? iM('#4e1028', '#43267a') : iM('#4a1a3c', '#3f2f82');
      const lehne = new RoundedBoxGeometry(0.14, 0.62, 0.48, 4, 0.06);
      lehne.rotateZ(0.2);
      lehne.translate(x - 0.12, 0.78, z);
      teil(lehne, st, { kind: 'noink' });
      const mitte = new RoundedBoxGeometry(0.15, 0.56, 0.3, 4, 0.05);
      mitte.rotateZ(0.2);
      mitte.translate(x - 0.105, 0.78, z);
      teil(mitte, ein, { kind: 'noink' });
      const kopf = new RoundedBoxGeometry(0.1, 0.17, 0.27, 4, 0.045);
      kopf.rotateZ(0.12);
      kopf.translate(x - 0.2, vorn ? 1.23 : 1.2, z);
      teil(kopf, vorn ? iM('#5f5d62', '#26306e') : iM('#38305a', '#4250a4'), { kind: 'noink' });
      const km = new RoundedBoxGeometry(0.105, 0.13, 0.17, 4, 0.04);
      km.rotateZ(0.12);
      km.translate(x - 0.19, vorn ? 1.23 : 1.2, z);
      teil(km, vorn ? iM('#4a1026', '#2c3174') : iM('#3e2448', '#4250a4'), { kind: 'noink' });
      const kissen = new RoundedBoxGeometry(0.5, 0.16, 0.5, 4, 0.06);
      kissen.translate(x + 0.1, 0.55, z);
      teil(kissen, vorn ? iM('#4c1028', '#3a2160') : iM('#3a3050', '#2e3a80'), { kind: 'noink' });
      for (const d of [-0.05, 0.05]) rohr([new V3(x - 0.18, 1.05, z + d), new V3(x - 0.19, 1.14, z + d)], 0.006, iM('#c2ccd8', '#5c66b4'));
    };
    for (const z of [0.38, -0.3]) {
      sitz(-0.2, z, true);
      sitz(-1.0, z, false);
    }
    // Lenkrad, Tablet mit Halter, Innenspiegel
    const lr = new THREE.TorusGeometry(0.17, 0.014, 8, 30);
    lr.rotateY(Math.PI / 2);
    lr.rotateZ(-0.35);
    lr.translate(0.16, 0.95, -0.24);
    teil(lr, flach('#1a2052'), { kind: 'noink' });
    const tablet = new THREE.Group();
    const tab = new RoundedBoxGeometry(0.018, 0.17, 0.29, 3, 0.008);
    tab.rotateZ(-0.42);
    teil(tab, flach('#142060'), { kind: 'noink' }, tablet);
    const tr = new RoundedBoxGeometry(0.02, 0.177, 0.297, 3, 0.01);
    tr.rotateZ(-0.42);
    tr.translate(-0.005, 0, 0);
    teil(tr, flach('#3a52a8'), { kind: 'noink' }, tablet);
    rohr([new V3(0.012, -0.03, 0), new V3(0.05, -0.06, 0), new V3(0.06, -0.11, 0)], 0.03, flach('#1a2468'), tablet);
    tablet.position.set(0.44, 1.077, -0.045);
    tablet.rotation.y = -0.38;
    K.add(tablet);
    G.userData.tablet = tablet;
    const rs = new RoundedBoxGeometry(0.03, 0.065, 0.24, 3, 0.012);
    rs.translate(0.17, 1.37, 0);
    teil(rs, flach('#1a2260'), { kind: 'noink' });
    // Fahrerseitige Tuerverkleidung innen
    for (const z of [-1, 1]) {
      const tv = netz(reihe(8, (t) => [new V3(lerp(0.55, -1.3, t), 0.95 + 0.04 * t, z * 0.755), new V3(lerp(0.55, -1.3, t), 0.6, z * 0.76)]));
      teil(tv, iM('#3c1226', '#4a1c62'), { kind: 'noink' });
    }
  }

  // --- Schatten auf der Strasse: weich, dunkelblau ---
  // Umrisse am Boden (Autokoordinaten x, z); b2a ... d4 gehoeren zu den gemalten Ansichten
  const SCHATTEN = {
    seite: [
      [1.9, 0.79],
      [2.1, 0.76],
      [2.22, 0.62],
      [2.33, 0.3],
      [2.37, -0.19],
      [2.32, -0.6],
      [2.25, -0.85],
      [1.8, -1.52],
      [1.5, -1.67],
      [0.4, -1.86],
      [-0.6, -1.86],
      [-2.1, -1.75],
      [-2.4, -1.35],
      [-2.42, -0.3],
      [-2.38, 0.28],
      [-2.3, 0.5],
      [-2.2, 0.56],
      [-2.06, 0.58],
      [-1.95, 0.8],
      [-1.79, 0.84],
      [-1.34, 0.92],
      [-1.22, 0.9],
      [-1.1, 0.85],
      [-1.01, 0.78],
      [-0.95, 0.68],
      [-0.38, 0.69],
      [0.66, 0.71],
      [1.0, 0.74],
      [1.2, 0.86],
      [1.5, 0.9],
    ],
    hinten: [
      [5.4, -0.85],
      [4.88, -1.47],
      [3.37, -1.51],
      [2.85, -2.02],
      [2.05, -1.84],
      [-0.62, -1.64],
      [-3.3, -1.55],
      [-3.3, 0.6],
      [-2.3, 0.74],
      [2, 0.7],
    ],
    halt: [
      [2, 0.9],
      [2.4, 0.3],
      [2.3, -0.8],
      [1.5, -1.67],
      [-2.1, -1.75],
      [-2.4, -0.3],
      [-2.4, 0.2],
      [-2.31, 0.38],
      [-2.18, 0.64],
      [-2.05, 0.74],
      [-1.9, 0.84],
      [-1.6, 0.95],
      [-1.35, 1.07],
      [-1.16, 1.05],
      [-1.0, 0.94],
    ],
  };
  // gemeinsame Seite unter dem Wagen (nicht sichtbar)
  const UNTEN = [
    [1.8, -1.52],
    [1.5, -1.67],
    [0.4, -1.86],
    [-0.6, -1.86],
    [-2.1, -1.75],
    [-2.4, -1.35],
  ];
  Object.assign(SCHATTEN, {
    b2a: [
      [-2.42, -0.3],
      [-2.38, 0.28],
      [-2.2, 0.5],
      [-1.95, 0.72],
      [-1.7, 0.86],
      [-1.5, 0.92],
      [-1.293, 0.95],
      [-1.192, 0.929],
      [-1.107, 0.892],
      [-1.003, 0.816],
      [-0.906, 0.678],
      [-0.718, 0.695],
      [-0.371, 0.719],
      [0.148, 0.751],
      [0.463, 0.765],
      [0.7, 0.77],
      [1.0, 0.8],
      [1.2, 0.88],
      [1.5, 0.92],
      [1.8, 0.85],
      [2.1, 0.7],
      [2.3, 0.4],
      [2.37, -0.19],
      [2.25, -0.85],
    ],
    b2b: [
      [-2.42, -0.3],
      [-2.38, 0.28],
      [-2.2, 0.5],
      [-1.95, 0.72],
      [-1.7, 0.86],
      [-1.5, 0.905],
      [-1.349, 0.91],
      [-1.316, 0.908],
      [-1.205, 0.889],
      [-1.125, 0.843],
      [-1.049, 0.777],
      [-0.976, 0.646],
      [-0.879, 0.656],
      [-0.768, 0.658],
      [-0.633, 0.676],
      [-0.464, 0.684],
      [0.15, 0.72],
      [1.0, 0.8],
      [1.5, 0.92],
      [2.1, 0.7],
      [2.3, 0.4],
      [2.37, -0.19],
      [2.25, -0.85],
    ],
    d1: [
      [-2.3, -0.3],
      [-2.29, 0.24],
      [-2.306, 0.385],
      [-2.298, 0.45],
      [-2.253, 0.553],
      [-2.2, 0.58],
      [-2.128, 0.594],
      [-2.02, 0.604],
      [-1.99, 0.508],
      [-1.9, 0.5],
      [-1.6, 0.62],
      [-1.3, 0.7],
      [-1.1, 0.7],
      [-0.9, 0.6],
      [0, 0.65],
      [1.5, 0.8],
      [2.3, 0.4],
      [2.3, -0.85],
    ],
    d2: [
      [-2.2, -0.3],
      [-2.182, 0.445],
      [-2.184, 0.533],
      [-2.13, 0.644],
      [-2.049, 0.685],
      [-1.865, 0.771],
      [-1.847, 0.729],
      [-1.7, 0.6],
      [-1.5, 0.75],
      [-1.236, 0.96],
      [-1.15, 0.95],
      [-1.08, 0.9],
      [-0.9, 0.75],
      [0, 0.68],
      [1.5, 0.8],
      [2.3, 0.4],
      [2.3, -0.85],
    ],
    d3: [
      [-2.1, -0.3],
      [-2.06, 0.7],
      [-2.025, 0.767],
      [-1.977, 0.842],
      [-1.844, 0.856],
      [-1.728, 0.891],
      [-1.6, 0.85],
      [-1.4, 0.93],
      [-1.236, 0.983],
      [-1.15, 0.977],
      [-1.08, 0.94],
      [-1.005, 0.892],
      [-0.983, 0.862],
      [-0.8, 0.75],
      [0, 0.7],
      [1.5, 0.8],
      [2.3, 0.4],
      [2.3, -0.85],
    ],
    d4: [
      [-2.1, -0.3],
      [-2.09, 0.6],
      [-2.05, 0.712],
      [-2, 0.749],
      [-1.85, 0.76],
      [-1.6, 0.78],
      [-1.45, 0.87],
      [-1.3, 0.9],
      [-1.24, 0.89],
      [-1.184, 0.86],
      [-1.118, 0.797],
      [-0.9, 0.72],
      [0, 0.65],
      [1.5, 0.8],
      [2.3, 0.4],
      [2.3, -0.85],
    ],
  });
  SCHATTEN.b2c = SCHATTEN.b2d = SCHATTEN.b2b;
  SCHATTEN.c = [...SCHATTEN.hinten.slice(0, 7), [-3.3, 0.86], [-2.3, 0.86], [2, 0.7]];
  for (const n of ['b2a', 'b2b', 'd1', 'd2', 'd3', 'd4']) SCHATTEN[n].push(...UNTEN);
  // Fahrt: vorn wie in Bild 45, Seitenkante aus den Bildern 50, 72, 82 und 90
  const BUG = [
    [1.8, 0.3],
    [1.92, 0],
    [1.9, -0.44],
    [1.8, -1.03],
    [1.45, -1.71],
    [0.4, -1.86],
    [-0.6, -1.86],
    [-2.1, -1.75],
    [-2.4, -1.35],
    [-2.42, -0.3],
    [-2.38, 0.28],
    [-1.9, 0.6],
  ];
  SCHATTEN.v46 = SCHATTEN.v54 = SCHATTEN.v61 = [[-1.47, 0.62], [-0.62, 0.63], [0.15, 0.66], [1.1, 0.81], [1.53, 0.75], [1.63, 0.6], ...BUG];
  SCHATTEN.v67 =
    SCHATTEN.v76 =
    SCHATTEN.v83 =
      [[-1.43, 0.87], [-1.1, 0.84], [-1.02, 0.7], [-0.6, 0.725], [-0.1, 0.765], [0.6, 0.78], [1.1, 0.85], [1.5, 0.85], ...BUG];
  SCHATTEN.v90 = SCHATTEN.v97 = [
    [-1.57, 0.96],
    [-1.24, 0.97],
    [-1.07, 0.89],
    [-0.94, 0.83],
    [-0.6, 0.79],
    [-0.1, 0.755],
    [0.6, 0.78],
    [1.5, 0.85],
    ...BUG,
  ];
  const schattenBild = (art) =>
    canvasTex(1536, 580, (c) => {
      const X = (x) => ((x + 3.4) / 9) * 1536,
        Y = (z) => ((z + 2.3) / 3.4) * 580;
      const P = SCHATTEN[art];
      c.filter = 'blur(1.4px)';
      c.fillStyle = css(art === 'hinten' || art === 'c' ? '#1c3a74' : '#082a62', 0.98);
      c.beginPath();
      P.forEach(([x, z]) => c.lineTo(X(x), Y(z)));
      c.fill();

      c.filter = 'none';
    });
  const sm = new THREE.MeshBasicMaterial({
    map: schattenBild('seite'),
    transparent: true,
    depthWrite: false,
    fog: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -8,
  });
  {
    const g = new THREE.PlaneGeometry(9, 3.4);
    g.rotateX(-Math.PI / 2);
    g.translate(-3.4 + 4.5, 0.02, -2.3 + 1.7);
    const sch = teil(g, sm, { kind: 'noink', ro: -2 }, G),
      bilder = { seite: sm.map };
    G.userData.schattenM = sch;
    G.userData.schatten = (ansicht, sonst) => {
      const art = SCHATTEN[ansicht] ? ansicht : sonst;
      if (!bilder[art]) bilder[art] = schattenBild(art);
      sch.material.map = bilder[art];
      return art === ansicht;
    };
  }

  // --- offene Fahrertuer (Szene C) ---
  const tuer = new THREE.Group();
  {
    // geschlossen gedacht, Drehpunkt vorn; x laeuft nach hinten
    const D = new THREE.Group();
    tuer.add(D);
    const T = (p, m, z = 0, o = {}) => {
      const g = flaeche(p.map(([x, y]) => [x - 0.66, y]));
      g.translate(0, 0, z);
      return teil(g, m, o, D);
    };
    const id = { oid: newId() };
    T(
      [
        [0.66, 0.24],
        [0.66, 0.93],
        [-0.49, 0.945],
        [-0.5, 0.6],
        [-0.46, 0.27],
      ],
      flach('#5a5460'),
      0,
      id,
    );
    T(
      [
        [0.66, 0.945],
        [-0.47, 0.955],
        [-0.475, 0.86],
        [0.66, 0.85],
      ],
      flach('#33363f'),
      0.004,
      { kind: 'noink' },
    );
    T(
      [
        [0.66, 0.95],
        [-0.49, 0.962],
        [-0.49, 0.938],
        [0.66, 0.926],
      ],
      M.schwarz,
      0.006,
      { kind: 'noink' },
    );
    T(
      [
        [0.66, 0.866],
        [-0.44, 0.873],
        [-0.44, 0.852],
        [0.66, 0.845],
      ],
      M.schwarz,
      0.006,
      { kind: 'noink' },
    );
    // Tuerkante: dunkel weinrot, Ecken gerundet
    T(
      [
        [-0.4, 0.958],
        [-0.48, 0.945],
        [-0.51, 0.9],
        [-0.505, 0.6],
        [-0.475, 0.32],
        [-0.455, 0.262],
        [-0.4, 0.262],
        [-0.425, 0.4],
        [-0.445, 0.6],
        [-0.45, 0.88],
      ],
      flach('#1f0510'),
      0.006,
      { kind: 'noink' },
    );
    // tiefblauer Schatten unten, im Knick nach vorn ansteigend
    T(
      [
        [0.4, 0.25],
        [0.38, 0.5],
        [0.24, 0.64],
        [0.02, 0.5],
        [-0.26, 0.31],
        [-0.4, 0.262],
      ],
      flach('#101a2c'),
      0.005,
      { kind: 'noink' },
    );
    rohr([new V3(-0.1, 0.92, 0.012), new V3(-0.25, 0.75, 0.012), new V3(-0.42, 0.62, 0.012)], 0.006, M.schwarz, D);
    // Fenster: Rahmen nach vorn geneigt, Glas fast klar
    const f = [
      [-0.4, 0.95],
      [-0.36, 1.385],
      [0.03, 1.365],
      [0.12, 1.27],
      [0.3, 1.1],
      [0.55, 0.945],
    ];
    T(
      f,
      new THREE.MeshBasicMaterial({ color: lin('#a4a8a8'), transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, fog: false }),
      0,
      { kind: 'noink', ro: 3 },
    );
    const k = (p, w, m) =>
      rohr(
        p.map(([x, y]) => new V3(x - 0.66, y, 0)),
        w,
        m,
        D,
      );
    k(
      [
        [-0.36, 1.39],
        [-0.18, 1.385],
        [0.03, 1.37],
      ],
      0.012,
      flach('#a80c3c'),
    );
    k(
      [
        [-0.4, 0.95],
        [-0.38, 1.17],
        [-0.36, 1.385],
      ],
      0.004,
      flach('#3a3238'),
    );
    k(
      [
        [0.03, 1.365],
        [0.12, 1.27],
        [0.3, 1.1],
        [0.55, 0.945],
      ],
      0.005,
      flach('#6a666c'),
    );
    const sg = new RoundedBoxGeometry(0.09, 0.09, 0.12, 3, 0.03);
    sg.translate(-0.12, 1.02, -0.09);
    teil(sg, flach('#b8143c'), { kind: 'noink' }, D);
    D.scale.x = 0.906;
    // Die Figur steht im Original immer vor der Tuer: Tuer schreibt keine Tiefe und wird vor den Figuren gezeichnet
    D.children.forEach((q, i) => {
      q.material = q.material.clone();
      q.material.transparent = true;
      q.material.depthWrite = false;
      q.renderOrder = -1 + i * 0.01;
      q.userData.kind = 'noink';
    });
  }
  tuer.position.set(0.73, 0.189, -0.6);
  K.add(tuer);
  tuer.visible = false;

  // Texturfarben liegen durch 1,5 geteilt in der Leinwand, damit auch Weiss Platz hat
  const gehoben = new Set();
  const heb = (m) => m.map && !gehoben.has(m) && (gehoben.add(m), m.color.multiplyScalar(1.5));
  G.traverse((o) => o.isMesh && heb(o.material));
  Object.values(licht).forEach(heb);

  // --- Schnittstelle ---
  const u = G.userData;
  Object.assign(u, {
    T: { r, mod: 1, L: 4.7 },
    wheels: raeder,
    seat: new V3(-0.02, 0.88, -0.38),
    paint: lack,
    wsM,
    glanzM,
    tuer,
    karosse: K,
    top: (x) => kurve(KNICK, x),
    damage: () => {},
  });
  const flap = new THREE.Group();
  let sicht = true;
  const zeig = () => {
    kaputt.visible = sicht;
    ganz.visible = !sicht;
  };
  Object.defineProperty(flap, 'visible', {
    get: () => sicht,
    set: (v) => {
      sicht = v;
      zeig();
    },
  });
  zeig();
  u.flap = flap;
  // Von hinten (Szene C): dunkle Ecke links, Raeder ohne Linien, Hoehle schmal
  const radNetze = [];
  raeder.forEach((q) => q.parent.traverse((o) => o.isMesh && radNetze.push([o, o.userData.kind])));
  u.vonHinten = (an) => {
    lack.uniforms.hinten.value = an ? 1 : 0;
    for (const [o, art] of radNetze) o.userData.kind = an ? 'noink' : art;
    hoehle.visible = !an;
    keil.visible = an;
    spiegelL.visible = !an;
    gratHoch.visible = an;
    gratFlach.visible = !an;
    lampeL.material = an ? lampeLM : licht.ganz;
  };
  u.radVersatz = (dx, dy) => {
    for (const A of hinterrad) A.position.set(RAD.xr + dx, r + dy, A.position.z);
  };
  // Scheiben: in der Totalen am Strassenrand (D) tiefes Dunkelblau
  const glasF = Object.values(glas).map((m) => [m, m.color.clone()]);
  u.glasDunkel = (an) => {
    for (const [m, f] of glasF) m.color.copy(f).multiply(an ? new THREE.Color(0.24, 0.24, 0.62) : new THREE.Color(1, 1, 1));
  };
  u.kabineHoch = (k) => {
    kabine.scale.y = k;
    kabine.position.y = 1.13 * (1 - k);
  };
  u.durchFront = (k) => {
    for (const [m, a, b] of innenraum) m.color.copy(a).lerp(b, k);
    lack.uniforms.innen.value.set(0.09, 0.1, 0.15).lerp(new V3(0.14, 0.19, 0.47), k);
  };
  // t-abhaengig: Lage im Bild, Nicken, Glut des Ruecklichts
  u.wolke = (k) => {
    wolke.visible = k > 0.001;
    wolke.material.opacity = k;
  };
  u.bremst = (an) => {
    lampeR.material = an ? licht.brems : licht.ganz;
  };
  u.glutAn = (an, seite) => {
    hof.visible = an;
    lippe.visible = seite;
    lappen.visible = !seite && !keil.visible;
    lampe.material = an ? licht.glut : licht.riss;
  };
  // Gemalte Ansichten (rot_maler.js): wo sie das Auto zeigen, bleibt vom Modell nur Schatten und offene Tuer sichtbar
  const modell = [];
  G.traverse((o) => o.isMesh && modell.push(o));
  const bleibt = new Set([u.schattenM, hof, wolke]);
  u.tablet.traverse((o) => bleibt.add(o)); // verdeckt weiterhin die Figur
  tuer.traverse((o) => bleibt.add(o));
  // Kante des Armaturenbretts: unsichtbar, verdeckt in den gemalten Ansichten nur den Rumpf der Figur
  const kante = teil(new THREE.PlaneGeometry(1.5, 0.8), new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }), {
    kind: 'noink',
  });
  kante.rotation.y = Math.PI / 2;
  kante.position.set(0.45, 0.6, 0);
  kante.visible = false;
  u.verdeckt = (an, rumpf) => {
    kante.visible = an && rumpf;
    for (const o of modell) if (!bleibt.has(o)) o.layers.set(an ? 31 : 0);
  };
  u.ansicht = ansichten(G, { glsl: GLSL_TON, vig: MOODS.day.look.vig });
  return G;
}

// Deckkraft der Staubwolke hinter dem Heck: [t, Wert]
const STAUB = [
  [4.7, 0.62],
  [4.87, 0.5],
  [4.93, 0.34],
  [5, 0.15],
  [5.07, 0.025],
  [5.13, 0],
];
const kette = (t, K) => {
  let i = 1;
  while (i < K.length - 1 && t > K[i][0]) i++;
  return lerp(K[i - 1][1], K[i][1], ss(0, 1, Math.min(1, Math.max(0, (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])))));
};

// ---------- Lage im Bild ----------
// Eigene, aus dem Original geloeste Kamera je Zeitpunkt, bezogen auf das Auto: [t, x, y, z, Gier, Bildwinkel, Nicken].
// Neigung und Rollen folgen aus dem gemeinsamen Horizont mit der Szenenkamera.
export const LAGE = {
  B: [
    [1.3, 1.011, 1.33, 0.662, -2.26, 82.28, 0.019],
    [1.3333, 1.617, 1.369, 1.088, -2.353, 78.78, 0.025],
    [1.3667, 2.015, 1.414, 1.041, -2.4317, 90.46, 0.0243],
    [1.4, 3.453, 1.533, 1.521, -2.541, 74.97, 0.035],
    [1.4333, 4.767, 1.641, 1.855, -2.612, 70.66, 0.036],
    [1.4667, 6.303, 1.735, 2.262, -2.6686, 65.88, 0.0323],
    [1.5, 7.909, 1.823, 2.718, -2.7085, 61.82, 0.0281],
    [1.5333, 9.448, 1.885, 3.203, -2.7346, 58.55, 0.0224],
    [1.5667, 10.781, 1.905, 3.673, -2.7513, 56.04, 0.0151],
    [1.6, 11.776, 1.871, 4.091, -2.7608, 54.13, 0.0059],
    [1.6333, 12.392, 1.782, 4.413, -2.7666, 52.76, -0.0049],
    [1.6667, 12.624, 1.648, 4.634, -2.7692, 51.81, -0.0166],
    [1.7, 12.496, 1.489, 4.763, -2.7684, 51.12, -0.0286],
    [1.7333, 12.126, 1.336, 4.815, -2.7659, 50.79, -0.0399],
    [1.7667, 11.621, 1.213, 4.802, -2.7636, 50.78, -0.0497],
    [1.8, 11.059, 1.133, 4.757, -2.7613, 51.03, -0.0574],
    [1.8333, 10.477, 1.081, 4.703, -2.7584, 51.37, -0.0629],
    [1.8667, 9.932, 1.042, 4.646, -2.7561, 51.76, -0.067],
    [1.9, 9.424, 1.012, 4.596, -2.7538, 52.08, -0.0705],
    [1.9333, 8.954, 0.994, 4.55, -2.7517, 52.31, -0.0738],
    [1.9667, 8.537, 0.981, 4.505, -2.7507, 52.51, -0.0766],
    [2.0, 8.128, 0.975, 4.46, -2.7494, 52.72, -0.0786],
    [2.0333, 7.724, 0.974, 4.409, -2.7481, 53.08, -0.0804],
    [2.0667, 7.307, 0.978, 4.353, -2.7464, 53.82, -0.082],
    [2.1, 6.856, 0.986, 4.277, -2.7441, 54.99, -0.0835],
    [2.1333, 6.397, 0.995, 4.181, -2.7432, 56.66, -0.0842],
    [2.1667, 5.908, 1.006, 4.062, -2.7425, 58.73, -0.0837],
    [2.2, 5.352, 1.021, 3.91, -2.7402, 60.72, -0.0826],
    [2.2333, 4.99, 1.034, 3.793, -2.7445, 62.37, -0.0812],
    [2.2667, 4.757, 1.048, 3.714, -2.7509, 63.39, -0.0799],
    [2.3, 4.572, 1.062, 3.665, -2.755, 63.77, -0.0784],
    [2.3333, 4.441, 1.077, 3.641, -2.7575, 63.69, -0.0767],
    [2.3667, 4.355, 1.091, 3.639, -2.7585, 63.29, -0.075],
    [2.4, 4.305, 1.104, 3.651, -2.7584, 62.68, -0.0734],
    [2.4333, 4.277, 1.116, 3.674, -2.757, 61.94, -0.0721],
    [2.4667, 4.274, 1.128, 3.697, -2.7557, 61.13, -0.071],
    [2.5, 4.287, 1.138, 3.717, -2.7548, 60.29, -0.0699],
    [2.5333, 4.314, 1.147, 3.734, -2.7545, 59.48, -0.0679],
    [2.5667, 4.34, 1.153, 3.745, -2.7543, 58.75, -0.0637],
    [2.6, 4.362, 1.16, 3.756, -2.754, 58.09, -0.0556],
    [2.6333, 4.38, 1.167, 3.769, -2.7535, 57.48, -0.0429],
    [2.6667, 4.396, 1.178, 3.783, -2.753, 56.95, -0.0261],
    [2.7, 4.4, 1.19, 3.791, -2.7521, 56.46, -0.0065],
    [2.7333, 4.406, 1.206, 3.796, -2.7524, 55.97, 0.0142],
    [2.7667, 4.41, 1.223, 3.79, -2.7536, 55.47, 0.0341],
    [2.8, 4.415, 1.239, 3.774, -2.7564, 54.98, 0.0516],
    [2.8333, 4.412, 1.255, 3.753, -2.7589, 54.52, 0.0658],
    [2.8667, 4.331, 1.265, 3.751, -2.7591, 54.02, 0.0761],
    [2.9, 4.196, 1.282, 3.781, -2.7591, 53.46, 0.0833],
    [2.9333, 4.205, 1.293, 3.812, -2.7554, 53.14, 0.0886],
    [2.9667, 4.23, 1.306, 3.878, -2.7479, 52.82, 0.0937],
    [3.0, 4.088, 1.331, 4.015, -2.7364, 52.25, 0.0997],
    [3.0333, 3.895, 1.353, 4.171, -2.7172, 51.61, 0.1062],
    [3.0667, 3.68, 1.37, 4.31, -2.6975, 50.99, 0.111],
    [3.1, 3.463, 1.382, 4.411, -2.6814, 50.51, 0.1124],
    [3.1333, 3.206, 1.38, 4.443, -2.6702, 49.98, 0.1095],
    [3.1667, 2.951, 1.37, 4.395, -2.6677, 49.45, 0.1024],
    [3.2, 2.708, 1.356, 4.287, -2.6735, 48.95, 0.0919],
    [3.2333, 2.418, 1.337, 4.144, -2.6792, 48.42, 0.079],
    [3.2667, 2.144, 1.318, 4.02, -2.6839, 48.05, 0.0649],
    [3.3, 1.908, 1.304, 3.919, -2.6894, 47.82, 0.0505],
  ],
  B2: [
    [3.3333, 8.0829, 2.0391, 3.433, -2.8474, 18.5063, -0.0232],
    [3.3667, 7.7879, 2.0492, 3.3767, -2.8471, 18.5546, -0.0356],
    [3.4, 7.5004, 2.0598, 3.3237, -2.8467, 18.6316, -0.0455],
    [3.4333, 7.2014, 2.0708, 3.2674, -2.8463, 18.7755, -0.0526],
    [3.4667, 6.9619, 2.082, 3.2307, -2.8457, 18.8333, -0.0578],
    [3.5, 6.7173, 2.0918, 3.1929, -2.8452, 18.9232, -0.0603],
    [3.5333, 6.4755, 2.1011, 3.1563, -2.8447, 19.0424, -0.0604],
    [3.5667, 6.247, 2.111, 3.125, -2.844, 19.1738, -0.0591],
    [3.6, 6.0412, 2.1207, 3.0988, -2.8435, 19.2897, -0.057],
    [3.6333, 5.8466, 2.13, 3.0739, -2.8431, 19.4233, -0.0546],
    [3.6667, 5.6754, 2.1392, 3.0546, -2.8427, 19.5413, -0.0525],
    [3.7, 5.54, 2.1471, 3.0408, -2.8427, 19.5955, -0.0512],
    [3.7333, 5.4346, 2.1538, 3.0305, -2.8431, 19.6059, -0.0508],
    [3.7667, 5.3419, 2.16, 3.0212, -2.8434, 19.6355, -0.0516],
    [3.8, 5.2641, 2.1664, 3.0138, -2.8434, 19.6871, -0.0537],
    [3.8333, 5.2365, 2.1714, 3.0145, -2.8437, 19.6329, -0.0571],
    [3.8667, 5.2358, 2.176, 3.017, -2.8441, 19.5594, -0.0617],
    [3.9, 5.2468, 2.1814, 3.0223, -2.844, 19.5181, -0.0665],
    [3.9333, 5.2251, 2.1863, 3.017, -2.8438, 19.596, -0.0677],
    [3.9667, 5.1925, 2.1896, 3.0097, -2.8436, 19.6744, -0.0622],
    [4, 5.1573, 2.192, 3.0053, -2.843, 19.7119, -0.0499],
    [4.0333, 5.1094, 2.193, 3.001, -2.8419, 19.714, -0.0323],
    [4.0667, 5.0567, 2.1913, 2.9953, -2.8409, 19.6166, -0.012],
    [4.1, 4.9957, 2.1873, 2.9891, -2.8397, 19.4269, 0.0087],
    [4.1333, 4.9408, 2.1838, 2.9892, -2.8378, 19.128, 0.0273],
    [4.1667, 4.8547, 2.1791, 2.981, -2.8358, 18.8322, 0.0436],
    [4.2, 4.7196, 2.171, 2.9536, -2.8342, 18.5913, 0.0573],
    [4.2333, 4.5185, 2.1587, 2.9, -2.8334, 18.4817, 0.0686],
    [4.2667, 4.302, 2.1455, 2.8383, -2.833, 18.3982, 0.0761],
    [4.3, 4.1789, 2.1357, 2.8016, -2.8331, 18.0462, 0.0772],
    [4.3333, 4.1196, 2.1278, 2.7804, -2.8338, 17.5347, 0.0735],
    [4.3667, 4.0412, 2.119, 2.7509, -2.8347, 17.1392, 0.0681],
    [4.4, 3.947, 2.1105, 2.7151, -2.8359, 16.8849, 0.0616],
    [4.4333, 3.8906, 2.1047, 2.6896, -2.8372, 16.6311, 0.0538],
    [4.4667, 3.8613, 2.1022, 2.6746, -2.8382, 16.4259, 0.0456],
    [4.5, 3.8438, 2.1023, 2.6655, -2.8388, 16.3064, 0.0383],
    [4.5333, 3.8622, 2.1043, 2.6676, -2.8394, 16.1673, 0.0317],
    [4.5667, 3.8851, 2.106, 2.6705, -2.84, 16.0627, 0.027],
    [4.6, 3.8989, 2.1072, 2.6712, -2.8406, 16.004, 0.0239],
    [4.6333, 3.8979, 2.1078, 2.6697, -2.8408, 15.9867, 0.0233],
    [4.6667, 3.8979, 2.1078, 2.6697, -2.8408, 15.9867, 0.0233],
  ],
  C: [
    [4.6333, -10.53, 1.532, -0.976, 0.0365, 61.04, -0.0113],
    [4.7667, -10.61, 1.558, -1.01, 0.035, 62.08, -0.011],
    [4.9, -10.688, 1.568, -1.024, 0.0334, 62.69, -0.0108],
    [5.0333, -10.619, 1.559, -1.01, 0.0324, 62.1, -0.0106],
    [5.1667, -10.572, 1.558, -1.004, 0.0335, 61.05, -0.0103],
    [5.3, -10.537, 1.56, -1.0, 0.0339, 60.17, -0.01],
    [5.4333, -10.478, 1.56, -0.977, 0.0323, 59.43, -0.0097],
    [5.5667, -10.419, 1.556, -0.96, 0.0316, 58.68, -0.0092],
    [5.7, -10.37, 1.551, -0.943, 0.0313, 57.83, -0.0087],
    [5.8333, -10.338, 1.544, -0.952, 0.0335, 57.0, -0.0081],
    [5.9667, -10.297, 1.532, -0.965, 0.0359, 56.25, -0.0074],
    [6.1, -10.242, 1.518, -0.988, 0.0394, 55.67, -0.0067],
    [6.2333, -10.2, 1.507, -1.011, 0.0427, 55.28, -0.006],
    [6.3667, -10.175, 1.502, -1.01, 0.0431, 55.0, -0.0052],
    [6.5, -10.166, 1.503, -1.0, 0.0422, 54.91, -0.0045],
    [6.6333, -10.155, 1.506, -0.983, 0.0405, 54.92, -0.0039],
    [6.7667, -10.13, 1.509, -0.964, 0.0391, 54.89, -0.0032],
    [6.9, -10.114, 1.511, -0.968, 0.04, 54.85, -0.0025],
    [6.9667, -10.112, 1.512, -0.977, 0.0412, 54.85, -0.0022],
  ],
  D: [
    [7.0, -0.238, 0.838, 2.643, -2.5709, 60.16, 0.0571],
    [7.1, -0.245, 0.839, 2.63, -2.5736, 60.35, 0.0576],
    [7.2, -0.247, 0.839, 2.624, -2.575, 60.46, 0.058],
    [7.3, -0.242, 0.838, 2.63, -2.5741, 60.33, 0.0584],
    [7.4, -0.199, 0.844, 2.653, -2.575, 59.6, 0.0588],
    [7.5, -0.089, 0.861, 2.704, -2.58, 57.95, 0.0592],
    [7.6, 0.101, 0.892, 2.812, -2.5824, 55.25, 0.0595],
    [7.7, 0.378, 0.935, 3.026, -2.5708, 51.7, 0.0596],
    [7.8, 0.771, 0.982, 3.392, -2.5476, 47.85, 0.0597],
    [7.9, 1.049, 1.035, 3.744, -2.5097, 44.22, 0.0596],
    [8.0, 1.195, 1.085, 3.969, -2.4788, 41.81, 0.0594],
    [8.1, 1.429, 1.143, 3.95, -2.512, 41.54, 0.0591],
    [8.2, 1.715, 1.211, 3.632, -2.6093, 43.38, 0.0588],
    [8.3, 1.736, 1.267, 3.216, -2.693, 46.38, 0.0584],
    [8.4, 1.699, 1.314, 2.919, -2.7534, 49.09, 0.058],
    [8.5, 1.777, 1.357, 2.806, -2.7881, 49.84, 0.0577],
    [8.6, 1.921, 1.386, 2.831, -2.7943, 48.46, 0.0573],
    [8.7, 2.133, 1.409, 2.93, -2.7893, 46.09, 0.0569],
    [8.8, 2.347, 1.429, 3.034, -2.7839, 43.84, 0.0563],
    [8.9, 2.497, 1.449, 3.104, -2.7811, 42.42, 0.0556],
    [9.0, 2.548, 1.47, 3.128, -2.7807, 42.09, 0.0546],
    [9.1, 2.511, 1.497, 3.124, -2.7808, 42.75, 0.0535],
    [9.2, 2.391, 1.543, 3.121, -2.7769, 44.05, 0.0522],
    [9.3, 2.318, 1.61, 3.102, -2.784, 45.73, 0.0507],
    [9.4, 2.296, 1.683, 3.053, -2.8042, 47.58, 0.0491],
    [9.5, 2.249, 1.746, 2.985, -2.8266, 49.45, 0.0473],
    [9.6, 2.215, 1.803, 2.903, -2.8544, 51.33, 0.0454],
    [9.7, 2.121, 1.839, 2.815, -2.8764, 53.23, 0.0435],
    [9.8, 2.018, 1.854, 2.757, -2.8858, 54.63, 0.0415],
    [9.9, 2.012, 1.871, 2.779, -2.8825, 54.97, 0.0394],
    [10.0, 2.052, 1.876, 2.781, -2.8834, 54.38, 0.0374],
    [10.1, 2.117, 1.883, 2.808, -2.8812, 53.61, 0.0353],
    [10.1333, 2.139, 1.885, 2.82, -2.8799, 53.35, 0.0346],
  ],
};
// Versatz des Hinterrads in Szene D [t, x]
const RAD_D = [
  [7.2, -0.02],
  [8.0, -0.045],
  [8.8, -0.065],
  [9.4, -0.02],
  [9.9, 0.03],
];
const spur = (K, t) => {
  if (K.length === 1 || t <= K[0][0]) return K[0];
  if (t >= K[K.length - 1][0]) return K[K.length - 1];
  return K[0].map((_, i) =>
    i
      ? kurve(
          K.map((k) => [k[0], k[i]]),
          t,
        )
      : t,
  );
};
// Fahrerkopf im Auto (Meter) und sein Bildmass im Reissschwenk [t, x, y, Breite, Tablet x, Tablet y]
const KOPF_P = new V3(-0.053, 1.156, -0.22),
  KOPF_W = 0.415,
  KOPF_B = [
    [1.2667, 242, 498, 190, 520, 610],
    [1.3, 250, 507, 163, 421, 580],
    [1.3333, 243, 512, 127, 333, 562],
    [1.3667, 242, 517, 102, 282, 556],
    [1.4, 243, 525, 86, 256, 553],
  ];
const mA = new THREE.Matrix4(),
  mB = new THREE.Matrix4(),
  mC = new THREE.Matrix4();
// Setzt das Auto so vor die Szenenkamera, wie es die eigene Kamera saehe (Bodenebene bleibt Bodenebene)
export function stelle(G, name, t, cam, fahrer) {
  if (!LAGE[name]) return;
  if (name === 'C') G.userData.tuer.rotation.y = -1.044;
  const [, x, y, z, gier, fov, nick] = spur(LAGE[name], t),
    rad = Math.PI / 180;
  cam.updateMatrixWorld();
  const e = cam.matrixWorld.elements,
    pO = Math.asin(-e[9]),
    roll = -Math.asin(clamp(e[1] / Math.cos(pO), -1, 1)),
    fO = 1 / Math.tan((cam.fov * rad) / 2),
    fN = 1 / Math.tan((fov * rad) / 2),
    q = fN / fO,
    pN = Math.atan(Math.tan(pO) / q),
    s = ((cam.position.y / y) * Math.cos(pN)) / (Math.cos(pO) * q);
  const f = new V3(Math.cos(pN) * Math.cos(gier), Math.sin(pN), Math.cos(pN) * Math.sin(gier)),
    r = new V3().crossVectors(f, new V3(0, 1, 0)).normalize(),
    o = new V3().crossVectors(r, f),
    c = Math.cos(-roll),
    n = Math.sin(-roll),
    r2 = r.clone().multiplyScalar(c).addScaledVector(o, n),
    o2 = o.clone().multiplyScalar(c).addScaledVector(r, -n);
  mA.makeBasis(r2, o2, f.clone().negate()).setPosition(x, y, z).invert();
  mB.makeScale(s * q, s * q, s);
  mC.copy(cam.matrixWorld).multiply(mB).multiply(mA);
  G.matrixAutoUpdate = false;
  G.matrix.copy(mC);
  G.matrixWorldNeedsUpdate = true;
  const u = G.userData;
  u.karosse.rotation.z = nick;
  u.karosse.updateMatrix();
  u.karosse.updateMatrixWorld(true);
  u.paint.uniforms.auge.value.set(x, y, z).applyAxisAngle(new V3(0, 0, 1), -nick);
  u.paint.uniforms.abglanz.value = name === 'B' ? ss(1.95, 2.2, t) + ss(2.3, 2.6, t) : 0;
  u.paint.uniforms.seite.value = name === 'D' ? 1 : 0;
  u.paint.uniforms.nah.value = name === 'B' ? 1 - ss(1.37, 1.46, t) : 0;
  {
    const q = name === 'B' ? ss(1.36, 1.45, t) : 1;
    u.tablet.scale.set(1, lerp(1.12, 1, q), lerp(0.62, 1, q));
  }
  u.deckelSeite(ss(7.3, 8.2, t));
  u.dachglas.color.setRGB(1, 1, 1).multiplyScalar(1.5 * (name === 'B' ? 1.35 : 1));
  if (name === 'D') u.radVersatz(spur(RAD_D, t)[1], -0.018);
  else u.radVersatz(name === 'B2' ? -0.035 : 0, 0);
  u.glasDunkel(name === 'D');
  u.vonHinten(name === 'C');
  u.kabineHoch(name === 'C' ? 1.27 : 1);
  // Aufprall im Original ab Bild 89 (2,967 s)
  if (name === 'B') u.flap.visible = t > 2.95;
  u.bremst(name === 'B' && t > 1.9);
  u.fugen.visible = name === 'D';
  u.fleckM.opacity = { B: 0.4, B2: 1 }[name] || 0.2;
  u.glutAn(name === 'B2' && t > 3.72, name === 'D');
  u.wolke(name === 'C' ? kette(t, STAUB) : 0);
  // Durch die Frontscheibe wirkt der Innenraum blau
  const k = name === 'B' ? 1 - ss(1.95, 2.5, t) : 0;
  u.durchFront(k);
  u.wsM.opacity = name === 'B' && t < 1.6 ? lerp(0.55, 1, ss(1.34, 1.5, t)) : 1;
  u.glanzM.opacity = name === 'B' ? lerp(1, 0.42, ss(1.34, 1.43, t)) : 0.4;
  // Gemalte Ansicht samt ihrem Bodenschatten; ohne Ansicht bleibt das Modell
  const an = u.ansicht(name, t, cam, [pO, roll, cam.fov], G);
  u.verdeckt(an.voll > 0.999, name === 'B' && t > 1.385);
  u.schattenM.visible = !an.blatt;
  const eigen = u.schatten(an.name, { C: 'hinten', D: 'halt' }[name] || 'seite');
  u.schattenM.matrixAutoUpdate = false;
  // im Dunst der Fahrt verblasst der Schatten
  const dunst = name === 'B' ? ss(1.75, 2.3, t) : 0;
  u.schattenM.material.opacity = 1 - 0.3 * dunst;
  u.schattenM.material.color.setRGB(1, 1 + 0.65 * dunst, 1 + 0.85 * dunst);
  if (eigen) u.schattenM.matrix.copy(an.lage);
  else u.schattenM.matrix.identity();
  u.schattenM.matrixWorldNeedsUpdate = true;
  if (fahrer) {
    const g = fahrer.g,
      pl = fahrer.plane;
    g.visible = name === 'B' || name === 'B2';
    pl.renderOrder = 7;
    // Schleier der Scheibe auf der Figur
    if (!u.schleier) {
      u.schleier = { value: 0 };
      fahrer.mat.onBeforeCompile = (p) => {
        p.uniforms.schleier = u.schleier;
        p.uniforms.schleierF = { value: lin('#4a58b4') };
        p.fragmentShader = p.fragmentShader
          .replace('void main() {', 'uniform float schleier; uniform vec3 schleierF;\nvoid main() {')
          .replace(
            '#include <opaque_fragment>',
            '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, schleierF * gl_FragColor.a, schleier);',
          );
      };
      fahrer.mat.needsUpdate = true;
    }
    u.schleier.value = lerp(0.12, 0.3, ss(1.3, 1.42, t));
    // Kopf: feste Stelle im Auto; im Reissschwenk nach Bildmass gesetzt
    let gr = KOPF_W;
    const kopf = KOPF_P.clone(),
      h = pl.geometry.parameters.height;
    const bild = (u0, v0, tief) => {
      const m = 1 / (640 * fN);
      return f
        .clone()
        .addScaledVector(r2, (u0 - 360) * m)
        .addScaledVector(o2, -(v0 - 640) * m)
        .multiplyScalar(tief)
        .add(new V3(x, y, z));
    };
    if (t < 1.4) {
      const [, u0, v0, b, tx, ty] = spur(KOPF_B, t),
        ti = KOPF_P.clone()
          .sub(new V3(x, y, z))
          .dot(f);
      kopf.copy(bild(u0, v0, ti));
      gr = (b * ti) / (640 * fN);
      const q = u.tablet.position.set(0.44, 1.077, -0.045);
      q.copy(
        bild(
          tx,
          ty,
          q
            .clone()
            .sub(new V3(x, y, z))
            .dot(f),
        ),
      );
    } else u.tablet.position.set(0.44, 1.077, -0.045);
    g.scale.setScalar(gr / 0.528);
    g.position.set(kopf.x, kopf.y - (pl.position.y + (950 / 1500) * h) * g.scale.y, kopf.z);
    g.rotation.y = Math.atan2(x - g.position.x, z - g.position.z);
  }
  return { x, y, z };
}
