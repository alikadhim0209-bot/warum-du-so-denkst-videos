// bau_ort2.js – Helfer für flache 2D-Orte (Agent Orte 2), Stil 3 Comic passend zu den Figuren.
// Idee: Eine "Zeichnung" sammelt beliebig viele farbige Vielecke in Malreihenfolge und wird EIN Mesh
// (Farbe/Alpha/Schraffur je Eckpunkt). Kontur = versetztes Vieleck darunter, Schatten = Band an den
// lichtabgewandten Kanten (Licht links oben) + Schraffur. Kein Stencil, keine Groups in den Schichten.
// Bewegtes: eigene Meshes (verschieben/drehen) oder "Schwarm" (viele gleiche Formen, je Bild neu gesetzt).
// Alle Materialien sind "opak mit Mischung" (transparent:false + CustomBlending), damit die Ebenen-Reihenfolge
// der Gruppen (renderOrder) auch bei halbdurchsichtigen Flächen (Nebel, Blasen, Licht) stimmt.
import * as THREE from 'three';
import { chaikin, versatz, kapsel, ellipse, strich, rausch } from '../flach2d/form2d.js';
export { chaikin, versatz, kapsel, ellipse, strich, rausch };

export const LICHT = [-0.876, 0.482];
export const TAU = Math.PI * 2;
export const zuf = (i, seed = 1) => { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); };
export const wuerfel = (seed) => { let i = 0; return (a = 0, b = 1) => a + (b - a) * zuf(++i, seed); };
export const mische = (a, b, k) => a + (b - a) * k;
export const klemme = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const weich = (x) => { x = klemme(x); return x * x * (3 - 2 * x); };
export const bruch = (x) => x - Math.floor(x);
export const mixHex = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex();
export const dunkel = (hex, f = 0.62) => mixHex(hex, 0x1a1426, 1 - f);
export const hell = (hex, f = 0.3) => mixHex(hex, 0xffffff, f);
export const rechteck = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const dreh = (pts, cx, cy, w) => { const c = Math.cos(w), s = Math.sin(w); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };

const VS = /* glsl */ `attribute vec4 farbe; attribute float muster; varying vec4 vF; varying float vM; varying vec2 vP;
void main(){ vF = farbe; vM = muster; vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FS = /* glsl */ `varying vec4 vF; varying float vM; varying vec2 vP; uniform float alpha; uniform float hellig;
void main(){
  if (vM > 0.5) { float p = vM > 1.5 ? vP.x - vP.y : vP.x + vP.y; if (mod(p, 10.0) > 2.8) discard; }
  gl_FragColor = vec4(vF.rgb * hellig, vF.a * alpha);
}`;
export function ortMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, uniforms: { alpha: { value: 1 }, hellig: { value: 1 } },
    depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
}

/** Vieleck an Halbebene schneiden: behalten, wo (p - P)·n >= 0. c = [px, py, nx, ny] */
export function halb(p, c) {
  const [px, py, nx, ny] = c, r = [], d = (q) => (q[0] - px) * nx + (q[1] - py) * ny;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], da = d(a), db = d(b);
    if (da >= 0) r.push(a);
    if ((da >= 0) !== (db >= 0)) { const k = da / (da - db); r.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return r;
}
const sauber = (p) => {
  const q = p.filter((a, i, arr) => { const b = arr[(i + 1) % arr.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.05; });
  let s = 0; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; s += a[0] * b[1] - b[0] * a[1]; }
  return s < 0 ? q.reverse() : q;
};

export class Zeichnung {
  /** o: k (Konturbreite), kf (Konturfarbe), dunst (Hex) + dk (0..1 Luftperspektive), sfak (Schatten-Helligkeit) */
  constructor(o = {}) {
    this.pos = []; this.col = []; this.mus = [];
    this.k = o.k ?? 5; this.kf = o.kf ?? 0x1d1822; this.sfak = o.sfak ?? 0.6;
    this.dunst = o.dunst != null ? new THREE.Color(o.dunst) : null; this.dk = o.dk ?? 0;
    this.T = null; this.clips = []; this._cache = new Map();
  }
  _c(hex) {
    let c = this._cache.get(hex);
    if (!c) { const f = new THREE.Color(hex); if (this.dunst) f.lerp(this.dunst, this.dk); c = [f.r, f.g, f.b]; this._cache.set(hex, c); }
    return c;
  }
  /** Inhalt von fn an (x, y) setzen, gedreht r, skaliert s (sx, sy). */
  bei(x, y, o, fn) {
    const r = o.r ?? 0, sx = (o.s ?? 1) * (o.sx ?? 1), sy = (o.s ?? 1) * (o.sy ?? 1), c = Math.cos(r), s = Math.sin(r), alt = this.T;
    const lok = ([px, py]) => [x + px * sx * c - py * sy * s, y + px * sx * s + py * sy * c];
    this.T = alt ? (p) => alt(lok(p)) : lok;
    fn(this); this.T = alt; return this;
  }
  /** flaches Vieleck. o: a (Alpha), m (1 = Schraffur /, 2 = Schraffur \), hex2 + v0/v1 (Verlauf in y, mit quer in x), a2 */
  f(pts, hex, o = {}) {
    let p = this.T ? pts.map(this.T) : pts;
    for (const c of this.clips) { p = halb(p, c); if (p.length < 3) return this; }
    const v = p.map((q) => new THREE.Vector2(q[0], q[1]));
    const tri = THREE.ShapeUtils.triangulateShape(v, []);
    const a = o.a ?? 1, m = o.m ?? 0, c1 = this._c(hex), c2 = o.hex2 != null ? this._c(o.hex2) : null, a2 = o.a2 ?? a;
    for (const t of tri) for (const i of t) {
      const q = v[i]; this.pos.push(q.x, q.y, 0); this.mus.push(m);
      if (c2 || o.a2 != null) {
        const k = klemme(((o.quer ? q.x : q.y) - o.v0) / (o.v1 - o.v0)), e = c2 ?? c1;
        this.col.push(mische(c1[0], e[0], k), mische(c1[1], e[1], k), mische(c1[2], e[2], k), mische(a, a2, k));
      } else this.col.push(c1[0], c1[1], c1[2], a);
    }
    return this;
  }
  /** Vieleck mit Kontur. o wie f, dazu k (Konturbreite), kf, glatt, s (Schattenband-Breite), sf (Schattenfarbe), l (Lichtkante), ohneS (keine Schraffur) */
  k_(pts0, hex, o = {}) {
    const pts = o.glatt ? chaikin(pts0, o.glatt) : pts0, kw = o.k ?? this.k;
    if (kw > 0) this.f(versatz(pts, kw), o.kf ?? this.kf, { a: o.a });
    this.f(pts, hex, o);
    if (o.l) this.rand(pts, o.lf ?? hell(hex, 0.35), o.l, { licht: true, ohneS: true });
    if (o.s) this.rand(pts, o.sf ?? dunkel(hex, this.sfak), o.s, o);
    return this;
  }
  /** Schattenband an lichtabgewandten Kanten (oder Lichtkante). */
  rand(pts, hex, d, o = {}) {
    const p = sauber(pts.slice()), n = p.length, i1 = versatz(p, -d), i2 = versatz(p, -d * 3.2), ab = [];
    if (i1.length !== n) return this;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1;
      const q = (ey / l) * LICHT[0] + (-ex / l) * LICHT[1];
      if (o.licht ? q > 0.3 : q < -0.2) ab.push(i);
    }
    if (!o.ohneS && !o.licht) for (const i of ab) { const j = (i + 1) % n; this.f([p[i], p[j], i2[j], i2[i]], hex, { m: 1 }); }
    for (const i of ab) { const j = (i + 1) % n; this.f([p[i], p[j], i1[j], i1[i]], hex); }
    return this;
  }
  /** mehrere Formen als eine Masse: erst alle Konturen, dann alle Flächen. */
  union(liste, hex, o = {}) {
    const kw = o.k ?? this.k;
    if (kw > 0) for (const p of liste) this.f(versatz(p, kw), o.kf ?? this.kf, { a: o.a });
    for (const p of liste) this.f(p, hex, o);
    return this;
  }
  linie(pl, w, hex, o = {}) { return this.f(strich(pl, w, o.kappe ?? 4), hex ?? this.kf, o); }
  re(x, y, w, h, hex, o = {}) { return this.k_(rechteck(x, y, w, h), hex, o); }
  fre(x, y, w, h, hex, o = {}) { return this.f(rechteck(x, y, w, h), hex, o); }
  kreis(x, y, rx, ry, hex, o = {}) { return (o.k === 0 ? this.f(ellipse(x, y, rx, ry ?? rx, o.r ?? 0, o.n ?? 28), hex, o) : this.k_(ellipse(x, y, rx, ry ?? rx, o.r ?? 0, o.n ?? 28), hex, o)); }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('farbe', new THREE.Float32BufferAttribute(this.col, 4));
    g.setAttribute('muster', new THREE.Float32BufferAttribute(this.mus, 1));
    const m = new THREE.Mesh(g, ortMaterial()); m.frustumCulled = false; return m;
  }
}

/** Viele Kopien einer kleinen Zeichnung, je Bild neu gesetzt: setze((i) => ({ x, y, r, s, sx, sy, a }) | null). */
export class Schwarm {
  constructor(form, n) {
    this.bp = Float32Array.from(form.pos); this.bc = Float32Array.from(form.col); this.n = n;
    const nv = this.bp.length / 3; this.nv = nv;
    this.p = new Float32Array(nv * n * 3); this.c = new Float32Array(nv * n * 4);
    const mu = new Float32Array(nv * n); for (let i = 0; i < n; i++) mu.set(form.mus, i * nv);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('farbe', new THREE.BufferAttribute(this.c, 4));
    g.setAttribute('muster', new THREE.BufferAttribute(mu, 1));
    this.m = new THREE.Mesh(g, ortMaterial()); this.m.frustumCulled = false; this.g = g;
  }
  setze(fn) {
    const { bp, bc, p, c, nv } = this;
    for (let i = 0; i < this.n; i++) {
      const r = fn(i), o = i * nv;
      if (!r) { p.fill(0, o * 3, (o + nv) * 3); continue; }
      const sx = (r.s ?? 1) * (r.sx ?? 1), sy = (r.s ?? 1) * (r.sy ?? 1), co = Math.cos(r.r ?? 0), si = Math.sin(r.r ?? 0), a = r.a ?? 1;
      for (let j = 0; j < nv; j++) {
        const x = bp[j * 3] * sx, y = bp[j * 3 + 1] * sy, k = (o + j);
        p[k * 3] = r.x + x * co - y * si; p[k * 3 + 1] = r.y + x * si + y * co; p[k * 3 + 2] = 0;
        c[k * 4] = bc[j * 4]; c[k * 4 + 1] = bc[j * 4 + 1]; c[k * 4 + 2] = bc[j * 4 + 2]; c[k * 4 + 3] = bc[j * 4 + 3] * a;
      }
    }
    this.g.attributes.position.needsUpdate = true; this.g.attributes.farbe.needsUpdate = true;
  }
  mesh() { return this.m; }
}

/** Schicht = eine THREE.Group (renderOrder = Ebene); plus(Zeichnung | Schwarm | Mesh) hängt in Malreihenfolge an. */
export function schicht(ebene, parallaxe = 1) {
  const g = new THREE.Group(); g.renderOrder = ebene; let n = 0;
  return { gruppe: g, ebene, parallaxe, plus(o) { const m = o.mesh ? o.mesh() : o; m.renderOrder = n++; g.add(m); return m; } };
}

// ---------- fertige Bausteine ----------
export const XA = -500, XB = 2300, YA = -400, YB = 3000;      // Überstand, damit bei Schwenk/Zoom nie eine Lücke entsteht

/** Himmel als Verlauf über mehrere Stufen: stufen = [[y, hex], …] von unten nach oben. */
export function himmel(z, stufen) {
  z.fre(XA, YA, XB - XA, stufen[0][0] - YA, stufen[0][1]);
  for (let i = 0; i < stufen.length - 1; i++) z.fre(XA, stufen[i][0], XB - XA, stufen[i + 1][0] - stufen[i][0], stufen[i][1], { hex2: stufen[i + 1][1], v0: stufen[i][0], v1: stufen[i + 1][0] });
  const l = stufen[stufen.length - 1]; z.fre(XA, l[0], XB - XA, YB - l[0], l[1]);
  return z;
}
/** Vieleck unter einer Höhenlinie fn(x) von x0 bis x1, unten bis yU. */
export function gelaende(x0, x1, yU, fn, schritt = 40) {
  const p = [[x1, yU], [x0, yU]];
  for (let x = x0; x <= x1 + 0.1; x += schritt) p.push([x, fn(x)]);
  return p;                                                        // im Uhrzeigersinn egal, f() trianguliert beides
}
/** Haufenwolke mit flachem Boden. */
export function wolke(z, cx, cy, w, h, hex, seed = 1, o = {}) {
  const L = [kapsel([cx - w * 0.38, cy], [cx + w * 0.38, cy], h * 0.2)], n = o.n ?? 6;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), r = h * (0.3 + 0.32 * zuf(i, seed)) * (0.55 + 0.75 * Math.sin(u * Math.PI));
    L.push(ellipse(cx + (u - 0.5) * w * 0.78, cy + r * 0.45, r * 1.3, r, 0, 22));
  }
  z.union(L, hex, o);
  if (o.unten !== false) {                                           // Schattenbäuche unten rechts in den Buckeln
    const sf = o.sf ?? dunkel(hex, 0.86);
    for (let i = 1; i < n; i += 2) { const u = i / (n - 1), r = h * (0.3 + 0.32 * zuf(i, seed)) * (0.55 + 0.75 * Math.sin(u * Math.PI)); z.f(ellipse(cx + (u - 0.5) * w * 0.78 + r * 0.28, cy + r * 0.2, r * 0.8, r * 0.5, 0, 16), sf, { a: o.a }); }
    z.f(kapsel([cx - w * 0.3, cy - h * 0.1], [cx + w * 0.36, cy - h * 0.1], h * 0.07), sf, { a: o.a });
  }
  return z;
}
/** Nebelband, das sich in x mit Periode P kachelt (Mesh um -(t·v mod P) verschieben). */
export function nebelBand(z, y, h, hex, a, seed, P = 1400, o = {}) {
  const top = [], w = (x, s) => 0.5 + 0.25 * Math.sin((x / P) * TAU * 2 + s) + 0.15 * Math.sin((x / P) * TAU * 5 + s * 2.3) + 0.1 * Math.sin((x / P) * TAU * 9 + s * 4.1);
  const x0 = XA, x1 = XB + P;
  for (let x = x0; x <= x1; x += 35) top.push([x, y + h * w(x, seed)]);
  const bot = []; for (let x = x1; x >= x0; x -= 35) bot.push([x, y - h * (o.unten ?? 0.6) * w(x, seed + 2)]);
  z.f([...top, ...bot], hex, { a: o.aU ?? 0, a2: a, v0: y - h * (o.unten ?? 0.6), v1: y + h * 0.2 });
  return z;
}
/** kahler Baum (Stamm + Äste als eine Masse). */
export function kahlerBaum(z, x, y, h, seed, hex, o = {}) {
  const L = [], W = wuerfel(seed);
  const ast = (a, w, len, br, t) => {
    const b = [a[0] + Math.sin(w) * len, a[1] + Math.cos(w) * len];
    L.push(kapsel(a, b, br, br * 0.6, 5));
    if (t > 0) { const n = t > 2 ? 2 : 2 + (W() > 0.6 ? 1 : 0); for (let i = 0; i < n; i++) ast(b, w + (i - (n - 1) / 2) * W(0.5, 0.95) + W(-0.25, 0.25), len * W(0.55, 0.75), br * 0.6, t - 1); }
  };
  ast([x, y - 4], o.neig ?? W(-0.12, 0.12), h * 0.36, h * 0.045, o.tiefe ?? 4);
  L.push([[x - h * 0.09, y - 2], [x + h * 0.1, y - 2], [x + h * 0.04, y + h * 0.1], [x - h * 0.04, y + h * 0.1]]);
  z.union(L, hex, o);
  return z;
}
/** Grabkreuz, Fuß bei (x, y). */
export function kreuz(z, x, y, h, hex, r = 0, o = {}) {
  return z.bei(x, y, { r }, (q) => {
    const b = h * 0.13;
    q.union([rechteck(-b / 2, -4, b, h + 4), rechteck(-h * 0.3, h * 0.62, h * 0.6, b)], hex, o);
    q.f(rechteck(b * 0.1, 0, b * 0.4, h), dunkel(hex, 0.7)); q.f(rechteck(-h * 0.3, h * 0.62, h * 0.6, b * 0.35), dunkel(hex, 0.7));
  });
}
/** Felsbrocken mit flacher Unterseite. */
export function fels(z, cx, y, w, h, seed, hex, o = {}) {
  const n = o.n ?? 7, p = [[cx - w / 2, y], [cx + w / 2, y]];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, r = 0.78 + 0.3 * zuf(i, seed); p.push([cx + Math.cos(a) * w * 0.5 * r, y + Math.sin(a) * h * r + (i === 0 || i === n ? h * 0.15 : 0)]); }
  return z.k_(p, hex, { s: o.s ?? Math.max(4, w * 0.05), ...o });
}
/** Grasbüschel-Kante (Zacken nach oben) von x0 bis x1. */
export function grasKante(x0, x1, y, h, seed, schritt = 16) {
  const p = [[x1, y - h], [x0, y - h]];
  let i = 0;
  for (let x = x0; x < x1; x += schritt, i++) { const hh = h * (0.4 + 0.9 * zuf(i, seed)); p.push([x, y], [x + schritt * (0.3 + 0.4 * zuf(i, seed + 5)), y + hh], [x + schritt * 0.85, y]); }
  return p;
}
/** Flammen-Form (lokal, Fuß bei 0,0, Höhe 1, Breite ~0.6) als Zeichnung für einen Schwarm oder direkt. */
export function flammenForm(o = {}) {
  const z = new Zeichnung({ k: 0 });
  const fl = (s, hex, a = 1) => z.f(chaikin([[-0.3 * s, 0], [-0.34 * s, 0.3 * s], [-0.12 * s, 0.55 * s], [-0.16 * s, 0.8 * s], [0.04 * s, 1.0 * s], [0.06 * s, 0.7 * s], [0.22 * s, 0.5 * s], [0.3 * s, 0.25 * s], [0.26 * s, 0]], 2), hex, { a });
  if (o.kontur !== false) fl(1.16, o.kf ?? 0x7a2410, o.ka ?? 1);
  fl(1, o.f1 ?? 0xf08a2c); fl(0.66, o.f2 ?? 0xffd35a); fl(0.36, o.f3 ?? 0xfff3c0);
  return z;
}
/** Flackern: liefert Schwarm-Werte für Flamme i an (x, y) mit Größe s. */
export const flacker = (t, i, x, y, s) => ({ x, y, s, sx: 1 + 0.16 * Math.sin(t * 13 + i * 2.1), sy: 1 + 0.2 * Math.sin(t * 9.3 + i * 1.7) + 0.1 * Math.sin(t * 23 + i), r: 0.14 * Math.sin(t * 6.1 + i * 3.3) });

const ZIFF = { 0: [[[0, 0], [1, 0], [1, 2], [0, 2], [0, 0]]], 1: [[[0.15, 1.45], [0.6, 2], [0.6, 0]]], 2: [[[0, 2], [1, 2], [1, 1], [0, 1], [0, 0], [1, 0]]],
  3: [[[0, 2], [1, 2], [1, 0], [0, 0]], [[0.25, 1], [1, 1]]], 4: [[[0, 2], [0, 1], [1, 1]], [[1, 2], [1, 0]]], 5: [[[1, 2], [0, 2], [0, 1], [1, 1], [1, 0], [0, 0]]],
  6: [[[1, 2], [0, 2], [0, 0], [1, 0], [1, 1], [0, 1]]], 7: [[[0, 2], [1, 2], [0.4, 0]]], 8: [[[0, 0], [1, 0], [1, 2], [0, 2], [0, 0]], [[0, 1], [1, 1]]],
  9: [[[1, 1], [0, 1], [0, 2], [1, 2], [1, 0], [0, 0]]], '.': [[[0.4, 0], [0.5, 0.1]]], '-': [[[0.1, 1], [0.9, 1]]], B: [[[0, 0], [0, 2], [0.8, 2], [1, 1.5], [0.8, 1], [0, 1]], [[0.8, 1], [1, 0.5], [0.8, 0], [0, 0]], [[0.4, -0.3], [0.4, 2.3]]] };
/** Zahl aus Strichen, linke untere Ecke (x, y), Ziffernhöhe h. */
export function ziffern(z, text, x, y, h, hex, w) {
  const e = h / 2, br = w ?? h * 0.16;
  [...String(text)].forEach((ch, i) => { for (const pl of ZIFF[ch] ?? []) z.linie(pl.map(([a, b]) => [x + i * e * 1.55 + a * e, y + b * e]), br, hex); });
  return z;
}
/** Sternenfeld als eine Zeichnung (kleine Rauten). */
export function sterne(z, n, y0, y1, seed, hex = 0xf4f0ff) {
  for (let i = 0; i < n; i++) { const x = XA + zuf(i, seed) * (XB - XA), y = y0 + zuf(i, seed + 3) * (y1 - y0), r = 2 + 4 * zuf(i, seed + 7) ** 3; z.f([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], hex, { a: 0.5 + 0.5 * zuf(i, seed + 9) }); }
  return z;
}
/** Mauerwerk-Fugen (versetzte Steine) in einem Rechteck als dünne Linien. */
export function fugen(z, x, y, w, h, bw, bh, hex, d = 3, seed = 3) {
  let r = 0;
  for (let yy = y; yy < y + h - 1; yy += bh, r++) {
    if (r > 0) z.fre(x, yy - d / 2, w, d, hex);
    const hh = Math.min(bh, y + h - yy);
    for (let xx = x + (r % 2 ? bw / 2 : bw) + (zuf(r, seed) - 0.5) * bw * 0.2; xx < x + w - 4; xx += bw) z.fre(xx - d / 2, yy, d, hh, hex);
  }
  return z;
}
/** kleine Hintergrundfigur (Silhouette mit Gelenken) für einen Schwarm-freien Einzelmesh-Aufbau:
 *  liefert { mesh-Teile } nicht – stattdessen zeichnet person(z, …) eine Pose direkt; für Bewegung siehe Laeufer. */
export class Laeufer {
  /** kleine gehende Figur aus 6 Schwarm-Gliedern (Rumpf, Kopf, 2 Beine, 2 Arme); farben: { haut, kleid, hose, hut } */
  constructor(h, f = {}, o = {}) {
    this.h = h; const k = o.k ?? 2.5, kf = o.kf ?? 0x1d1822;
    const glied = (len, br, hex) => { const z = new Zeichnung({ k, kf }); z.k_(kapsel([0, 0], [0, -len], br, br * 0.8, 6), hex); return new Schwarm(z, 2); };
    this.beine = glied(h * 0.46, h * 0.055, f.hose ?? 0x4a4658); this.arme = glied(h * 0.34, h * 0.04, f.kleid ?? 0x9a5a48);
    const zr = new Zeichnung({ k, kf });
    zr.k_(chaikin([[-h * 0.1, 0], [h * 0.1, 0], [h * 0.12, h * 0.32], [-h * 0.12, h * 0.32]], 1), f.kleid ?? 0x9a5a48);
    if (o.rock) zr.k_([[-h * 0.1, h * 0.04], [h * 0.1, h * 0.04], [h * 0.17, -h * 0.3], [-h * 0.17, -h * 0.3]], f.kleid ?? 0x9a5a48);
    zr.kreis(0, h * 0.42, h * 0.085, h * 0.095, f.haut ?? 0xe6b890);
    if (o.haar) zr.k_(chaikin([[-h * 0.1, h * 0.4], [-h * 0.11, h * 0.5], [0, h * 0.55], [h * 0.11, h * 0.5], [h * 0.1, h * 0.4], [h * 0.07, h * 0.47], [-h * 0.07, h * 0.47]], 1), o.haar);
    if (o.hut) { zr.k_([[-h * 0.17, h * 0.47], [h * 0.17, h * 0.47], [0, h * 0.6]], o.hut); }
    if (o.last) zr.re(h * 0.12, h * 0.02, h * 0.16, h * 0.2, o.last);
    this.rumpf = new Schwarm(zr, 1);
  }
  teile() { return [this.arme.m, this.beine.m, this.rumpf.m]; }
  /** phase: Schrittphase (rad), geht = 0..1 (0 steht) */
  setze(x, y, phase, geht = 1, s = 1) {
    const h = this.h * s, sw = 0.55 * geht * Math.sin(phase), hub = Math.abs(Math.cos(phase)) * h * 0.02 * geht;
    const hy = y + h * 0.46 + hub;
    this.beine.setze((i) => ({ x, y: hy, r: i ? sw : -sw, s }));
    this.arme.setze((i) => ({ x: x + (i ? 1 : -1) * h * 0.02, y: hy + h * 0.3, r: i ? -sw * 0.8 : sw * 0.8, s }));
    this.rumpf.setze(() => ({ x, y: hy, s, r: 0.03 * geht * Math.sin(phase * 2) }));
  }
}

// ---------- Hintergrundfiguren mit echtem Skelett (figuren/person.js) ----------
import { erstelle as erstelleFigur } from '../figuren/besetzung.js';
import { merkeRuhe, haltung, atmen, blinzeln, gehenSeite } from '../motor/bewegung2d.js';
/**
 * Statist: echte Figur aus der Besetzungsliste in kleinem Maßstab als EIGENE Schicht (st.schicht in `schichten` zurückgeben).
 *   const st = statist(b.stil, 'dorf_a', { massstab: 0.14, ebene: 37, parallaxe: 0.85, aendern: {…}, seed: 3 });
 *   st.pendel(t, { x0, x1, y | (x) => y, pause, phase, pose })   geht hin, bleibt stehen (schaut sich um, optional Pose), geht zurück – alles aus t
 *   st.steh(t, x, y, { pose, staerke, blick })                   steht, atmet, blinzelt
 */
export function statist(stil, name, { massstab = 0.14, ebene = 37, parallaxe = 1, aendern = null, seed = 1 } = {}) {
  const fig = erstelleFigur(name, stil, { x: 0, y: 0, massstab, aendern });
  merkeRuhe(fig);
  const hoehe = (yy, x) => (typeof yy === 'function' ? yy(x) : yy);
  return {
    fig, schicht: { gruppe: fig.wurzel, ebene, parallaxe },
    pendel(t, { x0, x1, y, pause = 2.4, phase = 0, pose = null, tempo = 1.7 }) {
      const D = Math.abs(x1 - x0), dauer = Math.max(1.5, D / (85 * massstab) / tempo), P = 2 * (dauer + pause);
      const u = (((t + phase * P) % P) + P) % P, hin = u < dauer + pause, ul = hin ? u : u - (dauer + pause);
      const inPause = ul > dauer, k = inPause ? Math.sin((Math.PI * (ul - dauer)) / pause) ** 0.6 : 0;
      haltung(fig, inPause && pose ? pose : 'ruhe', k);
      atmen(fig, t, { phase: seed * 0.37 });
      gehenSeite(fig, ul, { x0: hin ? x0 : x1, x1: hin ? x1 : x0, t0: 0, t1: dauer });
      fig.wurzel.position.y = hoehe(y, fig.wurzel.position.x);
      const ri = Math.sign((hin ? x1 : x0) - (hin ? x0 : x1));
      fig.blick(inPause ? 0.7 * Math.sin(t * 0.9 + seed) : ri * 0.75, inPause ? 0.2 * Math.sin(t * 0.6 + seed) : 0);
      if (fig.knochen.kopf) fig.knochen.kopf.rotation.z += inPause ? 0.07 * Math.sin(t * 0.9 + seed) : 0;
      blinzeln(fig, t, 30 + seed);
      fig.aktualisiere();
    },
    /** Endloses Gehen: Figur steht genau bei X (X wächst/fällt gleichmäßig mit t; richtung +1/−1), Füße rutschen nicht. */
    lauf(t, X, y, { richtung = 1, schritt = 170 } = {}) {
      const r = 0.22, D = 8000, x0 = richtung > 0 ? -3000 : 5000, s = Math.abs(X - x0), u = (s / D) * (1 - r) + r / 2;
      haltung(fig, 'ruhe'); atmen(fig, t, { phase: seed * 0.37 });
      gehenSeite(fig, u, { x0, x1: x0 + richtung * D, t0: 0, t1: 1, schritt: schritt * massstab });
      fig.wurzel.position.y = hoehe(y, fig.wurzel.position.x);
      fig.blick(richtung * 0.75, 0); blinzeln(fig, t, 30 + seed); fig.aktualisiere();
    },
    steh(t, x, y, { pose = null, staerke = 1, blick = [0, 0] } = {}) {
      haltung(fig, pose ?? 'ruhe', staerke); atmen(fig, t, { phase: seed * 0.37 });
      fig.wurzel.position.set(x, y, 0); fig.blick(blick[0], blick[1]); blinzeln(fig, t, 30 + seed); fig.aktualisiere();
    },
  };
}
