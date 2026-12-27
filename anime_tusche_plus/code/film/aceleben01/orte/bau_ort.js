// bau_ort.js – gemeinsame Helfer für flache 2D-Orte (Comic-Stil 3, passend zu den Figuren aus flach2d).
//
// Grundidee: Ein Ort besteht aus wenigen Schichten (THREE.Group, renderOrder = Ebene). In jeder Schicht malt ein
// „Maler“ beliebig viele Flächen in EINE Geometrie (Eckenfarben, Malreihenfolge = Reihenfolge der Aufrufe).
// Dadurch hat ein Ort nur einige Dutzend Meshes. Bewegung:
//   - Wiegen (Gras, Bambus, Wellen, Fahnen) rechnet der Shader aus der Uniform `zeit` (Attribut `wieg`),
//   - ziehende Dinge (Wolken, Vögel, Rauch, Blätter, Glühwürmchen) sind eigene Meshes, die `zeichne(t)` verschiebt.
// Kein Stencil, keine durchsichtige Sortierliste (Material ist „opak“ mit eigener Mischung), damit die Ebenen-Regel
// des Motors gilt und Figuren (Ebene 50–79) sauber davor liegen. Schraffur/Rasterpunkte liegen fest in der Welt.
//
// Koordinaten: Pixel, y nach oben; Bildfeld bei Kamera (540, 960), Zoom 1 = 0…1080 × 0…1920.
// Inhalt eines Orts: x von 540 − breite/2 bis 540 + breite/2, y von y0 (Standard −300) bis y0 + hoehe (`bereich`).
// Parallaxe p: Schicht-Versatz = (1 − p) · (Kamera − (540, 960)); p = 1 volle Weltbewegung, 0 = fest am Bild.
//
// Benutzung:
//   const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400 });
//   const s = ort.schicht(10, 0.6);            // Ebene, Parallaxe
//   const m = s.maler({ kontur: 3, dunst: [0xbfd6e6, 0.3] });
//   m.teil(punkte, 0x88aa66, { schatten: 8 });  wolke(m, …);  hausJP(m, …);
//   return ort.fertig({ anker_name: [x, y] });
import * as THREE from 'three';
import { erstelle } from '../figuren/besetzung.js';
import { haltung, gehenSeite, atmen, blinzeln, merkeRuhe } from '../motor/bewegung2d.js';
import { chaikin, versatz, ellipse, gegenUhr } from '../flach2d/form2d.js';

export const LICHT = [-0.876, 0.482];            // Richtung zum Licht (links oben), wie bei den Figuren

// ---------- Farben (sRGB-Hex) ----------
export function mische(a, b, k) {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (f(16) << 16) | (f(8) << 8) | f(0);
}
export const dunkler = (a, k = 0.3) => mische(a, 0x1c1830, k);
export const heller = (a, k = 0.3) => mische(a, 0xffffff, k);

/** Fester Zufall (0…1) aus einem Startwert. */
export function zufall(seed = 1) {
  let a = (Math.floor(seed * 2654435761) >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const klemme = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const drehe = (pts, w, cx = 0, cy = 0) => { const c = Math.cos(w), s = Math.sin(w); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
export const schiebe = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);

/** Wiege-Funktion für Maler.wiege: biegt alles oberhalb yBasis (Gewicht wächst mit der Höhe). */
export const wind = (yBasis, hoehe, amp, o = {}) => (x, y) => {
  const k = (y - yBasis) / hoehe;
  return k > 0 ? [amp * Math.pow(k, o.pot ?? 1.6), (o.ay ?? 0) * k, (o.phase ?? 0) + x * (o.kx ?? 0.004), o.freq ?? 1.3] : null;
};

// ---------- Shader ----------
const VS = /* glsl */ `
attribute vec4 farbe; attribute vec4 wieg; attribute float art;
uniform float zeit;
varying vec4 vF; varying vec2 vP; varying float vA;
void main(){
  vF = farbe; vP = position.xy; vA = art;
  vec3 p = position;
  p.xy += wieg.xy * sin(zeit * wieg.w + wieg.z);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FS = /* glsl */ `
varying vec4 vF; varying vec2 vP; varying float vA;
void main(){
  if (vA > 1.5 && vA < 2.5) { if (mod(vP.x + vP.y, 9.0) > 2.6) discard; }             // Schraffur /
  else if (vA > 2.5 && vA < 3.5) { if (mod(vP.x - vP.y, 13.0) > 2.6) discard; }       // Schraffur \\ (weiter)
  else if (vA > 3.5 && vA < 5.0) {                                                    // Rasterpunkte, Radius (art-4)*10
    vec2 g = vP / 16.0; g.x += 0.5 * mod(floor(g.y), 2.0);
    if (length(fract(g) - 0.5) * 16.0 > (vA - 4.0) * 10.0) discard;
  }
  gl_FragColor = vF;
}`;

const V2 = (p) => new THREE.Vector2(p[0], p[1]);
function sauber(pts) {
  const r = [];
  for (const p of pts) { const l = r[r.length - 1]; if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.05) r.push(p); }
  while (r.length > 1 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) < 0.05) r.pop();
  return r;
}

// ---------- Ort ----------
export class Ort {
  /** o: breite, hoehe, boden, y0, ton: [hex, k] (färbt alles, z. B. Abend) */
  constructor(b, o = {}) {
    this.b = b;
    this.stil = b?.stil ?? {};
    this.kf = this.stil.konturFarbe ?? 0x0b0a0c;
    this.breite = o.breite ?? 2000; this.hoehe = o.hoehe ?? 2600; this.boden = o.boden ?? 400;
    this.x0 = 540 - this.breite / 2; this.x1 = 540 + this.breite / 2;
    this.y0 = o.y0 ?? -300; this.y1 = this.y0 + this.hoehe;
    this.ton = o.ton ?? null;
    this.zeit = { value: 0 };
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VS, fragmentShader: FS, uniforms: { zeit: this.zeit },
      depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this._schichten = []; this._maler = []; this._anim = []; this._figuren = [];
  }
  /**
   * Echte Hintergrundfigur aus der Besetzung (figuren/besetzung.js) als EIGENE Schicht (fig.wurzel ist eine Group).
   * o: x, y (Fußpunkt), massstab (1 = Zoro, 1541 px), aendern. Bewegung: figurGeht / figurUebt / figurHackt / figurWacht.
   */
  figur(name, ebene, parallaxe = 1, o = {}) {
    const fig = erstelle(name, this.b.stil, { x: o.x ?? 540, y: o.y ?? this.boden, massstab: o.massstab ?? 0.2, aendern: o.aendern ?? null });
    fig.pose('stehen'); fig.aktualisiere(); merkeRuhe(fig);
    fig.wurzel.renderOrder = ebene;
    this._figuren.push({ gruppe: fig.wurzel, ebene, parallaxe, figur: fig });
    return fig;
  }
  schicht(ebene, parallaxe = 1) { const s = new Schicht(this, ebene, parallaxe); this._schichten.push(s); return s; }
  /** fn(t) wird in zeichne(t) aufgerufen. */
  jeBild(fn) { this._anim.push(fn); return this; }
  fertig(anker = {}, mehr = {}) {
    for (const m of this._maler) m._baue();
    const self = this;
    const erg = {
      schichten: [...this._schichten.map((s) => ({ gruppe: s.gruppe, ebene: s.ebene, parallaxe: s.parallaxe })), ...this._figuren],
      boden: this.boden, breite: this.breite, hoehe: this.hoehe, bereich: [this.x0, this.y0, this.x1, this.y1],
      anker, ...mehr,
      zeichne(t) { self.zeit.value = t; for (const f of self._anim) f(t); },
    };
    erg.zeichne(0);
    return erg;
  }
}

class Schicht {
  constructor(ort, ebene, parallaxe) {
    this.ort = ort; this.ebene = ebene; this.parallaxe = parallaxe; this.n = 0;
    this.gruppe = new THREE.Group(); this.gruppe.renderOrder = ebene;
  }
  /** Neuer Maler (eigenes Mesh, liegt über allen früheren Malern der Schicht). o: kontur, dunst: [hex,k], eltern, ohneTon */
  maler(o = {}) {
    const m = new Maler(this.ort, o);
    m.mesh.renderOrder = this.n++;
    (o.eltern ?? this.eltern ?? this.gruppe).add(m.mesh);
    this.ort._maler.push(m);
    return m;
  }
  /** Leerer Knoten (Object3D, keine Group) zum Bewegen mehrerer Maler. */
  knoten(eltern) { const k = new THREE.Object3D(); (eltern ?? this.eltern ?? this.gruppe).add(k); return k; }
  /** Alle folgenden Maler/Knoten hängen an diesem Knoten (null = wieder direkt an der Schicht). */
  haengeAn(k) { this.eltern = k; return this; }
}

// ---------- Maler ----------
export class Maler {
  constructor(ort, o = {}) {
    this.ort = ort;
    this.kontur = o.kontur ?? 4;
    this.kf = o.konturFarbe ?? ort.kf;
    this.dunst = o.dunst ?? null;
    this.ton = o.ohneTon ? null : ort.ton;
    this.pos = []; this.col = []; this.wg = []; this.art = []; this.idx = [];
    this.wFn = null; this._cache = new Map();
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), ort.mat);
    this.mesh.frustumCulled = false;
  }
  _c(hex) {
    let c = this._cache.get(hex);
    if (!c) {
      let h = hex;
      if (this.ton) h = mische(h, this.ton[0], this.ton[1]);
      if (this.dunst) h = mische(h, this.dunst[0], this.dunst[1]);
      c = new THREE.Color(h); this._cache.set(hex, c);
    }
    return c;
  }
  /** fn(x, y) → [dx, dy, phase, freq] oder null; gilt für alles, was danach gemalt wird (null = aus). */
  wiege(fn) { this.wFn = fn ?? null; return this; }
  _punkte(pts, hex, alpha = 1, art = 0) {
    const c = this._c(hex), b = this.pos.length / 3;
    for (const [x, y] of pts) {
      this.pos.push(x, y, 0); this.col.push(c.r, c.g, c.b, alpha); this.art.push(art);
      const w = this.wFn ? this.wFn(x, y) : null;
      if (w) this.wg.push(w[0], w[1], w[2] ?? 0, w[3] ?? 1); else this.wg.push(0, 0, 0, 0);
    }
    return b;
  }
  /** Fläche ohne Kontur. o: alpha, art (0 flach, 2 Schraffur /, 3 Schraffur \, 4.x Rasterpunkte) */
  flach(pts0, hex, o = {}) {
    const pts = sauber(pts0);
    if (pts.length < 3) return this;
    const tri = THREE.ShapeUtils.triangulateShape(pts.map(V2), []);
    const b = this._punkte(pts, hex, o.alpha ?? 1, o.art ?? 0);
    for (const t of tri) this.idx.push(b + t[0], b + t[1], b + t[2]);
    return this;
  }
  /** Schattenband an den lichtabgewandten Kanten (innen), Breite d. */
  kante(pts0, d, hex, o = {}) {
    const q = gegenUhr(sauber(pts0)), n = q.length, k = [];
    if (n < 3) return this;
    for (let i = 0; i < n; i++) {
      const a = q[(i - 1 + n) % n], b = q[i], c = q[(i + 1) % n];
      const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
      let mx = (b[1] - a[1]) / l1 + (c[1] - b[1]) / l2, my = -(b[0] - a[0]) / l1 - (c[0] - b[0]) / l2;
      const lm = Math.hypot(mx, my) || 1; mx /= lm; my /= lm;
      const f = -(mx * LICHT[0] + my * LICHT[1]);
      k.push(o.gleich ? (f > 0.2 ? 1 : 0) : klemme(f * 1.5 + 0.05));
    }
    const innen = q.map((p, i) => [p[0] + LICHT[0] * d * k[i], p[1] + LICHT[1] * d * k[i]]);
    const b = this._punkte([...q, ...innen], hex, o.alpha ?? 1, o.art ?? 0);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      if (k[i] > 0 || k[j] > 0) this.idx.push(b + i, b + j, b + n + j, b + i, b + n + j, b + n + i);
    }
    return this;
  }
  /**
   * Fläche mit Kontur und Comic-Schatten.
   * o: kontur (Breite, 0 = ohne), konturFarbe, glatt (Chaikin), schatten (Breite der dunklen Kante),
   *    schraffur (false = keine; sonst Breite, Standard 3 × schatten), schattenFarbe, gleich, alpha
   */
  teil(pts0, hex, o = {}) {
    const pts = o.glatt ? chaikin(pts0, o.glatt) : pts0;
    const kw = o.kontur ?? this.kontur;
    if (kw > 0) this.flach(versatz(pts, kw), o.konturFarbe ?? this.kf);
    this.flach(pts, hex, { alpha: o.alpha });
    if (o.schatten) {
      const sf = o.schattenFarbe ?? dunkler(hex, 0.42);
      if (o.schraffur !== false) this.kante(pts, o.schraffur ?? o.schatten * 3.2, sf, { art: 2, gleich: o.gleich });
      this.kante(pts, o.schatten, sf, { gleich: o.gleich });
    }
    return this;
  }
  rechteck(x, y, w, h, hex, o = {}) { return this.teil(R(x, y, x + w, y + h), hex, o); }
  kreis(cx, cy, rx, hex, o = {}) { return this.teil(ellipse(cx, cy, rx, o.ry ?? rx, o.rot ?? 0, o.n ?? 28), hex, o); }
  /** Linie (Polylinie) mit Breite w oder [w0, w1]; als Band, auch für lange geschwungene Linien geeignet. */
  linie(pl, w, hex, o = {}) {
    const n = pl.length;
    if (n < 2) return this;
    const L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const a = pl[Math.max(0, i - 1)], b = pl[i], c = pl[Math.min(n - 1, i + 1)];
      let e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - b[0], c[1] - b[1]];
      if (i === 0) e1 = e2; if (i === n - 1) e2 = e1;
      const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
      const n1 = [-e1[1] / l1, e1[0] / l1], n2 = [-e2[1] / l2, e2[0] / l2];
      let m = [n1[0] + n2[0], n1[1] + n2[1]]; const lm = Math.hypot(...m) || 1; m = [m[0] / lm, m[1] / lm];
      const cs = Math.max(0.5, m[0] * n1[0] + m[1] * n1[1]);
      const h = (Array.isArray(w) ? w[0] + (w[1] - w[0]) * (i / (n - 1)) : w) / 2 / cs;
      L.push([b[0] + m[0] * h, b[1] + m[1] * h]); Rr.push([b[0] - m[0] * h, b[1] - m[1] * h]);
    }
    const b = this._punkte([...L, ...Rr], hex, o.alpha ?? 1, o.art ?? 0);
    for (let i = 0; i < n - 1; i++) this.idx.push(b + i, b + i + 1, b + n + i + 1, b + i, b + n + i + 1, b + n + i);
    return this;
  }
  /** Mehrere Linien auf einmal. */
  linien(liste, w, hex, o) { for (const pl of liste) this.linie(pl, w, hex, o); return this; }
  _baue() {
    const g = this.mesh.geometry;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('farbe', new THREE.Float32BufferAttribute(this.col, 4));
    g.setAttribute('wieg', new THREE.Float32BufferAttribute(this.wg, 4));
    g.setAttribute('art', new THREE.Float32BufferAttribute(this.art, 1));
    g.setIndex(this.idx);
    this.pos = this.col = this.wg = this.art = this.idx = null;
  }
}

// =====================================================================================================
// Bausteine (malen in einen Maler m)
// =====================================================================================================

/** Himmel als Farbstufen von unten nach oben, Übergänge mit Rasterpunkten. */
export function himmel(m, x0, x1, y0, y1, farben, o = {}) {
  const n = farben.length, h = (y1 - y0) / n;
  m.flach(R(x0, y0 - (o.fuss ?? 1600), x1, y1), farben[0]);                   // reicht weit nach unten: bei Kamerafahrten nach oben bleibt hinter den Schichten nie eine Lücke
  for (let i = 1; i < n; i++) {
    const yb = Math.round((y0 + i * h) / 16) * 16;
    m.flach(R(x0, yb, x1, y1), farben[i]);
    if (o.punkte !== false) {
      m.flach(R(x0, yb - 32, x1, yb), farben[i], { art: 4.5 });
      m.flach(R(x0, yb - 64, x1, yb - 32), farben[i], { art: 4.3 });
    }
  }
}

/** Comic-Wolke: flacher Bauch, runde Buckel oben. (cx, cy) = Mitte der Unterkante. */
export function wolke(m, cx, cy, b, h, o = {}) {
  const r = zufall(o.seed ?? 3), n = o.n ?? 5, ks = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    ks.push([cx - b / 2 + u * b + (r() - 0.5) * b * 0.05, (b / n) * (0.62 + 0.25 * r()), h * (0.45 + 0.55 * Math.sin(Math.PI * u)) * (0.8 + 0.3 * r())]);
  }
  const xl = ks[0][0] - ks[0][1], xr = ks[n - 1][0] + ks[n - 1][1], pts = [], N = 70;
  for (let i = 0; i <= N; i++) {
    const x = xl + ((xr - xl) * i) / N;
    let y = 0;
    for (const [kx, kr, kh] of ks) { const d = (x - kx) / kr; if (Math.abs(d) < 1) y = Math.max(y, kh * Math.sqrt(1 - d * d)); }
    pts.push([x, cy + y]);
  }
  for (let i = 1; i < 12; i++) { const u = i / 12; pts.push([xr - (xr - xl) * u, cy - h * 0.1 * Math.sin(Math.PI * u)]); }
  const f = o.farbe ?? 0xffffff;
  m.teil(pts, f, { kontur: o.kontur ?? 3, schatten: o.schatten ?? h * 0.13, schraffur: o.schraffur ?? h * 0.3, schattenFarbe: o.schattenFarbe ?? mische(f, 0x7f93b8, 0.5) });
}

/** Klumpen aus Ellipsen [[cx, cy, rx, ry], …] als EINE Form (Kontur außen), mit Schattenseite. */
export function klumpen(m, ks, hex, o = {}) {
  const kw = o.kontur ?? m.kontur, d = o.schatten ?? 8, gr = Math.max(...ks.map((k) => k[2])), n = o.n ?? Math.max(22, Math.min(72, Math.round(gr / 6)));
  if (kw > 0) for (const [x, y, rx, ry] of ks) m.flach(ellipse(x, y, rx + kw, (ry ?? rx) + kw, 0, n), o.konturFarbe ?? m.kf);
  const sf = o.schattenFarbe ?? dunkler(hex, 0.38);
  for (const [x, y, rx, ry] of ks) m.flach(ellipse(x, y, rx, ry ?? rx, 0, n), d > 0 ? sf : hex);
  if (d > 0) {
    if (o.schraffur !== false) for (const [x, y, rx, ry] of ks) m.flach(ellipse(x + LICHT[0] * d * 1.2, y + LICHT[1] * d * 1.2, Math.max(1, rx - d * 1.2), Math.max(1, (ry ?? rx) - d * 1.2), 0, n), mische(hex, sf, 0.55));
    for (const [x, y, rx, ry] of ks) m.flach(ellipse(x + LICHT[0] * d * 2.4, y + LICHT[1] * d * 2.4, Math.max(1, rx - d * 2.4), Math.max(1, (ry ?? rx) - d * 2.4), 0, n), hex);
  }
}

/** Bergkette: Zacken mit Schattenflanken rechts. y = Fuß, h = größte Höhe. o: n, seed, tief, schnee, kontur */
export function berge(m, x0, x1, y, h, hex, o = {}) {
  const r = zufall(o.seed ?? 5), n = o.n ?? 5, w = (x1 - x0) / n, P = [], T = [];
  r(); T.push([x0 - 40, y]);
  for (let i = 0; i < n; i++) {
    P.push([x0 + (i + 0.35 + 0.3 * r()) * w, y + h * (0.55 + 0.45 * r())]);
    T.push([x0 + (i + 1) * w + (r() - 0.5) * w * 0.2, y + h * (0.12 + 0.22 * r())]);
  }
  T[n][1] = y;
  const poly = [[x0 - 40, y - (o.tief ?? 300)]];
  for (let i = 0; i < n; i++) {
    const a = T[i], p = P[i], c = T[i + 1];
    poly.push(a, [a[0] + (p[0] - a[0]) * 0.55, a[1] + (p[1] - a[1]) * 0.45 + h * 0.03], p, [p[0] + (c[0] - p[0]) * 0.4, p[1] + (c[1] - p[1]) * 0.55 - h * 0.02]);
  }
  poly.push(T[n], [T[n][0], y - (o.tief ?? 300)]);
  m.teil(poly, hex, { kontur: o.kontur ?? 3 });
  const sf = dunkler(hex, 0.22);
  for (let i = 0; i < n; i++) {
    const p = P[i], c = T[i + 1], bw = c[0] - p[0], bh = p[1] - c[1];
    const fl = [p, [p[0] + bw * 0.4, p[1] - bh * 0.55 - h * 0.02], c, [p[0] + bw * 0.5, c[1] - bh * 0.25], [p[0] + bw * 0.18, p[1] - bh * 0.62], [p[0] + bw * 0.27, p[1] - bh * 0.38], [p[0] + bw * 0.05, p[1] - bh * 0.3]];
    m.flach(fl, sf); m.flach(fl, dunkler(hex, 0.5), { art: 2 });
    if (o.schnee) m.flach([p, [p[0] + bw * 0.16, p[1] - bh * 0.22], [p[0] + bw * 0.04, p[1] - bh * 0.16], [p[0] - bw * 0.03, p[1] - bh * 0.28], [p[0] - bw * 0.1, p[1] - bh * 0.15], [p[0] - bw * 0.2, p[1] - bh * 0.24]], o.schnee);
  }
}

/** Hügel/Boden: Oberkante fn(x), gefüllt bis yU. o: kontur, schritt */
export function huegel(m, fn, x0, x1, yU, hex, o = {}) {
  const pts = [[x0 - 30, yU]], s = o.schritt ?? 24;
  for (let x = x0 - 30; x <= x1 + 30; x += s) pts.push([x, fn(x)]);
  pts.push([x1 + 30, yU]);
  m.teil(pts, hex, { kontur: o.kontur ?? m.kontur });
}

/** Graskante entlang fn(x): gezackte Halme, wiegen im Wind. o: h, schritt, tief, seed, amp, kontur, konturFarbe */
export function grasKante(m, fn, x0, x1, hex, o = {}) {
  const r = zufall(o.seed ?? 7), h = o.h ?? 40, s = o.schritt ?? 18, tief = o.tief ?? 30, amp = o.amp ?? h * 0.22;
  const pts = [[x0, fn(x0) - tief]];
  for (let x = x0; x < x1; x += s) {
    const hh = h * (0.45 + 0.75 * r()), lean = (r() - 0.35) * s * 0.9;
    pts.push([x, fn(x) - 2], [x + s * 0.5 + lean, fn(x + s * 0.5) + hh]);
  }
  pts.push([x1, fn(x1) - 2], [x1, fn(x1) - tief]);
  const alt = m.wFn;
  m.wiege((x, y) => { const k = (y - fn(x)) / h; return k > 0.15 ? [amp * k, 0, x * 0.006 + (o.phase ?? 0), o.freq ?? 1.5] : null; });
  const kw = o.kontur ?? 2.5;
  if (kw > 0) m.linie(pts.slice(1, -1), kw * 2, o.konturFarbe ?? m.kf);                      // Kontur nur an den Halmen, nicht unten
  m.flach(pts, hex);
  m.wiege(alt);
}

/** Grasbüschel: n gebogene Halme aus einem Punkt. */
export function bueschel(m, x, y, h, hex, o = {}) {
  const r = zufall(o.seed ?? x * 0.37 + y), n = o.n ?? 5, alt = m.wFn;
  m.wiege(wind(y, h, o.amp ?? h * 0.2, { phase: x * 0.01, freq: o.freq ?? 1.6 }));
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n - 0.5) * 1.3 + (r() - 0.5) * 0.2, hh = h * (0.6 + 0.4 * r()), w = h * 0.09 + 2;
    const tx = x + Math.sin(a) * hh * 0.7, ty = y + Math.cos(a) * hh, mx = x + Math.sin(a) * hh * 0.25, my = y + hh * 0.55;
    m.teil([[x - w, y], [mx - w * 0.7, my], [tx, ty], [mx + w * 0.7, my], [x + w, y]], i % 2 ? hex : dunkler(hex, 0.14), { kontur: o.kontur ?? 2 });
  }
  m.wiege(alt);
}

/** Spitzes Blatt von (x, y) in Richtung ang. */
export function blattForm(x, y, len, w, ang, n = 6) {
  const p = [];
  for (let i = 0; i <= n; i++) { const t = i / n; p.push([t * len, w * Math.sin(Math.PI * t) ** 0.8]); }
  for (let i = n - 1; i > 0; i--) { const t = i / n; p.push([t * len, -w * Math.sin(Math.PI * t) ** 0.8]); }
  return schiebe(drehe(p, ang), x, y);
}

/** Bambus-Halm mit Knoten und Blattbüscheln; wiegt. o: dicke, seg, neig, amp, blatt (Farbe), seed, kontur, blaetter, blattMass, blattAb (0…1 ab welcher Höhe) */
export function bambus(m, x, y, h, hex, o = {}) {
  const r = zufall(o.seed ?? x * 1.7), d = o.dicke ?? 16, n = Math.max(3, Math.round(h / (o.seg ?? 120))), L = h / n;
  const neig = o.neig ?? (r() - 0.5) * 0.14, kw = o.kontur ?? 2.5, alt = m.wFn;
  const xc = (yy) => x + neig * ((yy - y) / h) ** 2 * h;
  m.wiege(wind(y, h, o.amp ?? h * 0.022, { pot: 2, phase: x * 0.013, freq: o.freq ?? 1.1 }));
  for (let s = 0; s < n; s++) {
    const a = y + s * L, b = a + L - 3, da = d * (1 - 0.35 * (s / n)), db = d * (1 - 0.35 * ((s + 1) / n));
    const q = [[xc(a) - da / 2, a], [xc(a) + da / 2, a], [xc(b) + db / 2, b], [xc(b) - db / 2, b]];
    m.teil(q, hex, { kontur: kw });
    m.flach([[xc(a) + da * 0.12, a], [xc(a) + da / 2, a], [xc(b) + db / 2, b], [xc(b) + db * 0.12, b]], dunkler(hex, 0.28));
    m.flach([[xc(a) - da * 0.32, a + 6], [xc(a) - da * 0.18, a + 6], [xc(b) - db * 0.18, b - 6], [xc(b) - db * 0.32, b - 6]], heller(hex, 0.35));
  }
  if (o.blaetter !== false) {
    const bf = o.blatt ?? heller(hex, 0.12);
    const bm = (d / 16) * (o.blattMass ?? 1);
    for (let s = Math.ceil(n * (o.blattAb ?? 0.35)); s <= n; s++) {
      const yy = y + s * L - 2, seite = (s % 2 ? 1 : -1), k = 3 + Math.floor(r() * 3);
      const bx = xc(yy) + seite * (20 + r() * 30) * bm, by = yy + 14 * bm;
      m.linie([[xc(yy), yy], [bx, by]], kw * 0.9, m.kf);
      for (let j = 0; j < k; j++) {
        const ang = (seite > 0 ? 0 : Math.PI) + seite * (-0.9 + j * 0.5 + r() * 0.3), len = (46 + r() * 34) * bm;
        m.teil(blattForm(bx, by, len, len * 0.16, ang), j % 2 ? bf : dunkler(bf, 0.18), { kontur: kw * 0.8 });
      }
    }
  }
  m.wiege(alt);
}

/** Laubbaum: Stamm mit Wurzeln, Krone als Klumpen; Krone wiegt leicht. o: stamm, seed, kontur, kroneB, amp, blaetter */
export function baum(m, x, y, h, laub, o = {}) {
  const r = zufall(o.seed ?? x * 0.91 + 3), st = o.stamm ?? 0x7a5a42, kw = o.kontur ?? m.kontur, sw = h * (o.dick ?? 0.075);
  const kh = y + h * 0.66, kr = h * (o.kroneB ?? 0.3), alt = m.wFn;
  m.teil([[x - sw * 1.9, y], [x - sw * 0.9, y + h * 0.1], [x - sw * 0.7, y + h * 0.45], [x - sw * 1.6, kh], [x + sw * 1.5, kh], [x + sw * 0.75, y + h * 0.42], [x + sw, y + h * 0.1], [x + sw * 2.1, y]], st, { kontur: kw, schatten: sw * 0.45, glatt: 1 });
  m.linien([[[x - sw * 0.2, y + h * 0.08], [x - sw * 0.1, y + h * 0.3]], [[x + sw * 0.3, y + h * 0.2], [x + sw * 0.2, y + h * 0.4]]], kw * 0.6, dunkler(st, 0.5));
  const ks = [[x, kh + kr * 0.25, kr * 0.95, kr * 0.8]];
  const n = o.n ?? 7;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r(), rr = kr * (0.42 + 0.25 * r()); ks.push([x + Math.cos(a) * kr * 0.78, kh + kr * 0.25 + Math.sin(a) * kr * 0.6, rr, rr * 0.9]); }
  m.wiege(wind(kh - kr, kr * 2, o.amp ?? h * 0.012, { phase: x * 0.01, pot: 1, freq: 0.9 }));
  klumpen(m, ks, laub, { kontur: kw, schatten: kr * 0.07 });
  if (o.blaetter !== false) for (let i = 0; i < Math.round(9 + kr / 14); i++) {
    const a = r() * 6.28, d = r() * kr * 0.7, bx = x + Math.cos(a) * d, by = kh + kr * 0.25 + Math.sin(a) * d * 0.7, s = Math.min(18, kr * 0.09);
    m.linie([[bx - s, by + s * 0.4], [bx, by - s * 0.3], [bx + s, by + s * 0.4]], kw * 0.55, dunkler(laub, 0.45));
  }
  if (o.frucht) for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = r() * kr * 0.8; m.kreis(x + Math.cos(a) * d, kh + kr * 0.25 + Math.sin(a) * d * 0.7, kr * 0.085, o.frucht, { kontur: kw * 0.6, n: 12 }); }
  m.wiege(alt);
}

/** Japanisches Ziegeldach (Ansicht von vorn): (cx, y) Mitte der Traufe. o: reihen, kontur, first */
export function ziegeldach(m, cx, y, bU, bO, h, hex, o = {}) {
  const kw = o.kontur ?? m.kontur, a = bU / 2, c = bO / 2, t = h * 0.12;
  const seite = (s) => [[cx + s * (a + t * 1.2), y + t * 0.9], [cx + s * (a - t * 0.2), y + t * 0.2], [cx + s * (a - (a - c) * 0.55), y + h * 0.38], [cx + s * (c + (a - c) * 0.12), y + h * 0.8], [cx + s * c, y + h]];
  const li = seite(-1), re = seite(1);
  const poly = [[cx - a + t, y], [cx + a - t, y], ...re.slice(1), ...li.slice(1).reverse(), li[0]];
  const p2 = [li[0], [cx - a + t, y], [cx + a - t, y], re[0], ...re.slice(1), ...li.slice(1).reverse()];
  m.teil(p2, hex, { kontur: kw });
  const br = (yy) => { const u = (yy - y) / h; return a - (a - c) * (u < 0.38 ? (u / 0.38) * 0.55 : 0.55 + ((u - 0.38) / 0.62) * 0.45); };
  // Schattenseite rechts
  const sh = [[cx + a * 0.45, y], [cx + a - t, y], re[0], ...re.slice(1), [cx + c * 0.55, y + h]];
  m.flach(sh, dunkler(hex, 0.25)); m.flach(sh, dunkler(hex, 0.55), { art: 2 });
  const reihen = o.reihen ?? Math.max(3, Math.round(h / 26)), dk = dunkler(hex, 0.5);
  for (let i = 1; i < reihen; i++) { const yy = y + (h * i) / reihen, w = br(yy); m.linie([[cx - w, yy], [cx + w, yy]], kw * 0.45, dk); }
  for (let i = 0; i < reihen; i++) {
    const ya = y + (h * i) / reihen, yb = y + (h * (i + 1)) / reihen, wa = br(ya), wb = br(yb), nn = Math.max(4, Math.round(wa / (h / reihen) / 0.9));
    for (let j = 1; j < nn; j++) { const u = (j + (i % 2) * 0.5) / nn * 2 - 1; if (Math.abs(u) < 0.97) m.linie([[cx + u * wa, ya], [cx + u * wb, yb]], kw * 0.35, dk); }
  }
  m.rechteck(cx - a + t * 0.4, y - t * 0.15, 2 * a - t * 0.8, t * 0.75, dunkler(hex, 0.3), { kontur: kw });            // Traufband
  if (o.first !== false) {
    m.rechteck(cx - c - t * 0.6, y + h - t * 0.2, 2 * c + t * 1.2, t * 1.1, dunkler(hex, 0.35), { kontur: kw });
    for (const s of [-1, 1]) m.kreis(cx + s * (c + t * 0.6), y + h + t * 0.35, t * 0.75, dunkler(hex, 0.2), { kontur: kw, n: 14 });
  }
  return poly;
}

/**
 * Japanisches Haus von vorn: Steinsockel, Putzwand mit Holzpfosten, Schiebetür mit Griff, Gitterfenster, Ziegeldach.
 * (x, y) = Mitte der Bodenkante. o: wand, holz, dach, tuer (−1…1 Lage, null = ohne), fenster ([Lagen −1…1]),
 *   licht (Fensterfarbe), kontur, dachH, vorhang (Farbe eines Noren über der Tür)
 */
export function hausJP(m, x, y, b, h, o = {}) {
  const wand = o.wand ?? 0xe6dcc4, holz = o.holz ?? 0x7a5a42, dach = o.dach ?? 0x70808f, kw = o.kontur ?? m.kontur;
  const fen = o.licht ?? 0xf4eeda, p = Math.max(5, b * 0.035), dh = o.dachH ?? h * 0.6;
  m.rechteck(x - b / 2 - p, y, b + 2 * p, h * 0.07, 0x9a968c, { kontur: kw });
  const y0 = y + h * 0.07;
  m.rechteck(x - b / 2, y0, b, h * 0.93, wand, { kontur: kw });
  m.flach(R(x - b / 2, y + h * 0.8, x + b / 2, y + h), dunkler(wand, 0.3));                                              // Schatten unter der Traufe
  m.flach(R(x - b / 2, y + h * 0.68, x + b / 2, y + h * 0.8), dunkler(wand, 0.45), { art: 2 });
  m.flach(R(x + b * 0.3, y0, x + b / 2, y + h * 0.8), dunkler(wand, 0.4), { art: 2 });
  m.rechteck(x - b / 2, y0, b, h * 0.3, mische(holz, wand, 0.25), { kontur: kw * 0.6 });                                // Holzsockel-Verkleidung
  const nB = Math.max(4, Math.round(b / (h * 0.11)));
  for (let i = 1; i < nB; i++) m.linie([[x - b / 2 + (b * i) / nB, y0], [x - b / 2 + (b * i) / nB, y0 + h * 0.3]], kw * 0.4, dunkler(holz, 0.4));
  const tw = Math.min(b * 0.26, h * 0.42), th = h * 0.7, erg = { dach: [x, y + h + dh] };
  if (o.tuer !== null) {
    const tx = x + (o.tuer ?? 0) * (b / 2 - tw / 2 - p * 2);
    m.rechteck(tx - tw / 2 - p * 0.6, y0, tw + p * 1.2, th + p * 0.6, holz, { kontur: kw });
    m.rechteck(tx - tw / 2, y0, tw, th, dunkler(holz, 0.2), { kontur: kw * 0.6 });
    for (let i = 1; i < 5; i++) m.linie([[tx - tw / 2 + (tw * i) / 5, y0 + th * 0.06], [tx - tw / 2 + (tw * i) / 5, y0 + th * 0.94]], kw * 0.45, dunkler(holz, 0.55));
    m.linie([[tx - tw / 2, y0 + th * 0.55], [tx + tw / 2, y0 + th * 0.55]], kw * 0.45, dunkler(holz, 0.55));
    m.rechteck(tx + tw * 0.28, y0 + th * 0.4, tw * 0.1, th * 0.12, 0x2a2420, { kontur: kw * 0.4 });                    // Griffmulde
    if (o.vorhang) for (let i = 0; i < 3; i++) m.rechteck(tx - tw / 2 + (tw * i) / 3 + 1, y0 + th * 0.72, tw / 3 - 2, th * 0.28, o.vorhang, { kontur: kw * 0.6 });
    erg.tuer = [tx, y0];
  }
  for (const f of o.fenster ?? [0.6]) {
    const fw = b * 0.2, fh = h * 0.3, fx = x + f * (b / 2 - fw / 2 - p * 2), fy = y + h * 0.42;
    m.rechteck(fx - fw / 2 - p * 0.5, fy - p * 0.5, fw + p, fh + p, holz, { kontur: kw });
    m.rechteck(fx - fw / 2, fy, fw, fh, fen, { kontur: kw * 0.5 });
    for (let i = 1; i < 4; i++) m.linie([[fx - fw / 2 + (fw * i) / 4, fy], [fx - fw / 2 + (fw * i) / 4, fy + fh]], kw * 0.45, holz);
    for (let i = 1; i < 3; i++) m.linie([[fx - fw / 2, fy + (fh * i) / 3], [fx + fw / 2, fy + (fh * i) / 3]], kw * 0.45, holz);
  }
  for (const s of [-1, 1]) m.rechteck(x + s * (b / 2 - p / 2) - p / 2, y0, p, h * 0.93, holz, { kontur: kw * 0.6 });
  m.rechteck(x - b / 2 - p, y + h - p * 0.4, b + 2 * p, p * 1.3, holz, { kontur: kw });
  ziegeldach(m, x, y + h + p * 0.6, b * 1.34, b * (o.dachOben ?? 0.55), dh, dach, { kontur: kw });
  return erg;
}

/** Wellenband: spitze Kämme, Schaumlinien; wogt und wandert. o: amp, len, yU, schaum, kontur, versatz, hub, schub, freq */
export function wellen(m, x0, x1, y, hex, o = {}) {
  const amp = o.amp ?? 26, len = o.len ?? 220, yU = o.yU ?? y - 300, vs = o.versatz ?? 0, s = len / 20;
  x0 = Math.floor((x0 + vs) / s) * s - vs;                                   // Stützpunkte treffen die Wellenspitzen genau
  const prof = (x) => { const u = (((x + vs) / len) % 1 + 1) % 1; return 1 - Math.abs(Math.sin(Math.PI * u)) ** 0.9; };
  const alt = m.wFn;
  m.wiege((x, yy) => [o.schub ?? Math.min(amp * 0.5, len * 0.07), (o.hub ?? amp * 0.4) * (yy > y - amp ? 1 : 0.4), (x / len) * 2.2 + (o.phase ?? 0), o.freq ?? 1.2]);
  const pts = [[x0, yU]];
  for (let x = x0; x <= x1 + s; x += s) pts.push([x, y + amp * prof(x)]);
  pts.push([x1 + s, yU]);
  m.teil(pts, hex, { kontur: o.kontur ?? m.kontur });
  const sch = o.schaum ?? heller(hex, 0.75);
  let pl = [];
  for (let x = x0; x <= x1 + s; x += s) {
    const p = prof(x);
    if (p > 0.42) pl.push([x, y + amp * p - amp * 0.3 - 5]);
    else { if (pl.length > 2) m.linie(pl, o.schaumB ?? Math.max(3, amp * 0.14), sch); pl = []; }
  }
  const dk = dunkler(hex, 0.25), r = zufall(o.seed ?? y);
  for (let i = 0; i < (x1 - x0) / 70; i++) {
    const xx = x0 + r() * (x1 - x0), yy = y - amp * 0.6 - r() * Math.min(160, y - yU - 20), w = 24 + r() * 50;
    m.linie([[xx, yy], [xx + w * 0.5, yy + 4], [xx + w, yy]], 3, r() > 0.5 ? dk : sch);
  }
  m.wiege(alt);
}

/** Fass (stehend): (x, y) Mitte der Bodenkante. */
export function fass(m, x, y, w, h, o = {}) {
  const holz = o.holz ?? 0x9a6f48, kw = o.kontur ?? m.kontur, a = w / 2;
  m.teil([[x - a * 0.82, y], [x + a * 0.82, y], [x + a, y + h * 0.3], [x + a, y + h * 0.7], [x + a * 0.82, y + h], [x - a * 0.82, y + h], [x - a, y + h * 0.7], [x - a, y + h * 0.3]], holz, { kontur: kw, glatt: 2, schatten: w * 0.07 });
  for (const u of [-0.5, 0, 0.5]) m.linie([[x + u * a * 0.82, y + 4], [x + u * a * 1.05, y + h / 2], [x + u * a * 0.82, y + h - 4]], kw * 0.4, dunkler(holz, 0.45));
  for (const v of [0.18, 0.82]) m.rechteck(x - a * 0.97, y + h * v - h * 0.035, a * 1.94, h * 0.07, 0x5b5f68, { kontur: kw * 0.6 });
  m.kreis(x, y + h, a * 0.82, heller(holz, 0.15), { ry: h * 0.05, kontur: kw * 0.6, n: 18 });
}

/** Kiste: (x, y) Mitte der Bodenkante; Mittelfeld bleibt frei (Platz für Aufdruck). */
export function kiste(m, x, y, w, h, o = {}) {
  const holz = o.holz ?? 0xb48a5a, kw = o.kontur ?? m.kontur, r = w * 0.1;
  m.rechteck(x - w / 2, y, w, h, holz, { kontur: kw, schatten: w * 0.04, gleich: true });
  for (const [a, b, c, d] of [[-w / 2, 0, w, r], [-w / 2, h - r, w, r], [-w / 2, 0, r, h], [w / 2 - r, 0, r, h]]) m.rechteck(x + a, y + b, c, d, dunkler(holz, 0.18), { kontur: kw * 0.5 });
  for (const [a, b] of [[-w / 2 + r / 2, r / 2], [w / 2 - r / 2, r / 2], [-w / 2 + r / 2, h - r / 2], [w / 2 - r / 2, h - r / 2]]) m.kreis(x + a, y + b, r * 0.2, 0x3a3432, { kontur: 0, n: 8 });
}

/** Stein: unregelmäßiger Brocken, (x, y) Mitte unten. */
export function stein(m, x, y, w, h, hex, o = {}) {
  const r = zufall(o.seed ?? x + y * 3), n = 7, pts = [[x - w / 2, y], [x + w / 2, y]];
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; pts.push([x + Math.cos(a) * w * 0.5 * (0.85 + 0.2 * r()), y + Math.sin(a) * h * (0.8 + 0.3 * r()) + 1]); }
  m.teil(pts, hex, { kontur: o.kontur ?? m.kontur, glatt: 1, schatten: Math.max(2, w * 0.05) });
}

/** Blume: Stiel, Blätter, Blüte. */
export function blume(m, x, y, h, hex, o = {}) {
  const kw = o.kontur ?? 2, alt = m.wFn;
  m.wiege(wind(y, h, h * 0.1, { phase: x * 0.02, freq: 1.7 }));
  m.linie([[x, y], [x + h * 0.05, y + h * 0.5], [x, y + h]], kw * 1.6, 0x4f8a4a);
  m.teil(blattForm(x + 1, y + h * 0.3, h * 0.35, h * 0.08, 0.5), 0x5f9a55, { kontur: kw * 0.7 });
  const rr = h * 0.16;
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + 0.3; m.kreis(x + Math.cos(a) * rr, y + h + Math.sin(a) * rr, rr * 0.75, hex, { kontur: kw, n: 10 }); }
  m.kreis(x, y + h, rr * 0.55, o.mitte ?? 0xf2c84a, { kontur: kw * 0.6, n: 10 });
  m.wiege(alt);
}

/** Bodenschatten (Ellipse mit Schraffur-Rand). */
export function schattenEllipse(m, cx, cy, rx, ry, hex) {
  m.flach(ellipse(cx, cy, rx * 1.12, ry * 1.2, 0, 30), hex, { art: 2 });
  m.flach(ellipse(cx, cy, rx, ry, 0, 30), hex);
}

/** Fahne am Mast: (x, y) = obere Mastecke des Tuchs; gibt die Wiege-Funktion zurück (für das Zeichen darauf). */
export function fahne(m, x, y, b, h, hex, o = {}) {
  const amp = o.amp ?? h * 0.13, n = 16;
  const w = (xx, yy) => { const k = klemme((xx - x) / b, 0, 1.1); return [k * amp * 0.25, k * amp, -k * 5.2 + (o.phase ?? 0), o.freq ?? 3.2]; };
  const alt = m.wFn; m.wiege(w);
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([x + (b * i) / n, y - h]);
  for (let i = n; i >= 0; i--) pts.push([x + (b * i) / n, y]);
  m.teil(pts, hex, { kontur: o.kontur ?? m.kontur });
  for (const u of [0.3, 0.62]) { const sh = []; for (let i = 0; i <= 6; i++) sh.push([x + b * u + (i % 2) * b * 0.02, y - (h * i) / 6]); m.linie(sh, b * 0.035, dunkler(hex, 0.2)); }
  m.wiege(alt);
  return w;
}

// ---------- Schrift (einfache Strich-Buchstaben, Raster 4 × 6) ----------
const BU = {
  C: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1]]],
  F: [[[0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  A: [[[0, 0], [2, 6], [4, 0]], [[1, 2.2], [3, 2.2]]],
  B: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[3, 3], [4, 2], [4, 1], [3, 0], [0, 0]]],
  D: [[[0, 0], [0, 6], [2.6, 6], [4, 4.5], [4, 1.5], [2.6, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
  G: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1], [4, 3], [2.2, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[0.4, 0], [0.4, 6]]],
  K: [[[0, 0], [0, 6]], [[4, 6], [0, 2.6]], [[1.4, 3.6], [4, 0]]],
  L: [[[0, 6], [0, 0], [4, 0]]],
  M: [[[0, 0], [0, 6], [2, 2.6], [4, 6], [4, 0]]],
  N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  O: [[[1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 1], [3, 0], [1, 0]]],
  P: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]],
  R: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[2, 3], [4, 0]]],
  S: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 4], [1, 3], [3, 3], [4, 2], [4, 1], [3, 0], [1, 0], [0, 1]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  U: [[[0, 6], [0, 1], [1, 0], [3, 0], [4, 1], [4, 6]]],
  W: [[[0, 6], [1, 0], [2, 3.6], [3, 0], [4, 6]]],
};
/** Schrift in Großbuchstaben, (x, y) = Mitte der Grundlinie; h = Höhe. o: w (Strichbreite), links (x = linke Kante) */
export function schrift(m, text, x, y, h, hex, o = {}) {
  const e = h / 6, ab = e * 1.6, br = (z) => (z === 'I' ? 0.8 : z === ' ' ? 2.4 : 4) * e;
  let ges = -ab; for (const z of text) ges += br(z) + ab;
  let cx = o.links ? x : x - ges / 2;
  for (const z of text) {
    for (const pl of BU[z] ?? []) m.linie(pl.map(([a, b]) => [cx + a * e, y + b * e]), o.w ?? h * 0.16, hex);
    cx += br(z) + ab;
  }
  return ges;
}

// =====================================================================================================
// Bewegte Dinge (eigene Meshes; alles nur aus t)
// =====================================================================================================
const mod = (a, n) => ((a % n) + n) % n;

/** Ziehende Wolken. liste: [{ x, y, b, h, v (px/s), seed }]. o: farbe, schattenFarbe, kontur, dunst */
export function wolkenZug(ort, s, liste, o = {}) {
  const lauf = ort.breite + 900;
  for (const w of liste) {
    const m = s.maler({ kontur: o.kontur ?? 3, dunst: o.dunst });
    wolke(m, 0, 0, w.b, w.h, { seed: w.seed, farbe: w.farbe ?? o.farbe, schattenFarbe: o.schattenFarbe, kontur: o.kontur });
    m.mesh.position.y = w.y;
    ort.jeBild((t) => { m.mesh.position.x = ort.x0 - 450 + mod(w.x - ort.x0 + 450 + (w.v ?? 14) * t, lauf); });
  }
}

/** Vögel/Möwen fliegen durchs Bild (Flügelschlag, leichte Wellenbahn). o: n, y0, y1, groesse, farbe, v, seed, kontur */
export function voegel(ort, s, o = {}) {
  const r = zufall(o.seed ?? 11), n = o.n ?? 4, lauf = ort.breite + 600;
  for (let i = 0; i < n; i++) {
    const g = (o.groesse ?? 26) * (0.7 + 0.6 * r()), x0 = r() * lauf, y = (o.y0 ?? 1300) + r() * ((o.y1 ?? 1700) - (o.y0 ?? 1300));
    const v = (o.v ?? 70) * (0.7 + 0.6 * r()) * (o.richtung ?? 1), ph = r() * 6.28, fq = 5.5 + r() * 2.5;
    const k = s.knoten(), kw = o.kontur ?? 2.2, f = o.farbe ?? 0xffffff;
    const fl = [];
    for (const sx of [-1, 1]) {
      const m = s.maler({ eltern: k, kontur: kw, dunst: o.dunst });
      m.teil([[0, 0], [sx * g * 0.5, g * 0.16], [sx * g * 1.25, g * 0.02], [sx * g * 0.55, -g * 0.1], [0, -g * 0.16]], f, { glatt: 1 });
      m.flach([[sx * g * 0.95, g * 0.07], [sx * g * 1.25, g * 0.02], [sx * g * 0.9, -g * 0.04]], o.spitze ?? 0x2a2a32);
      fl.push(m.mesh);
    }
    const mk = s.maler({ eltern: k, kontur: kw, dunst: o.dunst });
    const d = v >= 0 ? 1 : -1;
    mk.teil(ellipse(0, -g * 0.06, g * 0.42, g * 0.19, 0, 14), f);
    mk.teil([[d * g * 0.36, 0], [d * g * 0.62, -g * 0.06], [d * g * 0.36, -g * 0.1]], o.schnabel ?? 0xf0b84a, { kontur: kw * 0.7 });
    mk.flach(ellipse(d * g * 0.24, -g * 0.02, g * 0.035, g * 0.035, 0, 6), 0x15131a);
    ort.jeBild((t) => {
      k.position.set(ort.x0 - 300 + mod(x0 + v * t, lauf), y + Math.sin(t * 0.7 + ph) * g * 0.9, 0);
      const a = Math.sin(t * fq + ph);
      fl[0].rotation.z = -a * 0.55; fl[1].rotation.z = a * 0.55;
      k.rotation.z = Math.cos(t * 0.7 + ph) * 0.06 * d;
    });
  }
}

/** Rauchfahne: Wölkchen steigen und wachsen (kein Ein-/Ausblenden: sie entstehen klein und zerfallen klein). */
export function rauch(ort, s, x, y, o = {}) {
  const n = o.n ?? 6, H = o.hoehe ?? 260, dauer = o.dauer ?? 6, f = o.farbe ?? 0xe8e4dc;
  for (let i = 0; i < n; i++) {
    const m = s.maler({ kontur: o.kontur ?? 2.5, dunst: o.dunst });
    if (o.weich) for (const [x0, y0, rx, ry] of [[0, 4, 34, 28], [0, 4, 24, 20], [17, 10, 20, 17], [-16, 9, 19, 16], [3, 20, 19, 15]]) m.flach(ellipse(x0, y0, rx, ry, 0, 22), f, { alpha: 0.13 });      // weicher Rauch ohne Umriss
    else klumpen(m, [[0, 0, 22, 18], [16, 8, 15, 13], [-15, 7, 14, 12], [2, 16, 15, 12]], f, { schatten: 3, schattenFarbe: mische(f, 0x8088a0, 0.45), schraffur: false, n: 14 });
    ort.jeBild((t) => {
      const u = mod(t / dauer + i / n, 1), gr = (o.groesse ?? 1) * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7 * (0.45 + u * 0.9);
      m.mesh.position.set(x + (o.drift ?? 70) * u * u + Math.sin(u * 9 + i) * 8, y + H * u, 0);
      m.mesh.scale.set(gr, gr, 1); m.mesh.rotation.z = u * 1.2 + i;
    });
  }
}

/** Treibende Blätter/Blüten im Wind. o: n, farben, bereich [x0,y0,x1,y1], v, fall, groesse, seed */
export function treiben(ort, s, o = {}) {
  const r = zufall(o.seed ?? 21), n = o.n ?? 8, [ax, ay, bx, by] = o.bereich ?? [ort.x0, ort.boden, ort.x1, ort.boden + 1300];
  const farben = o.farben ?? [0x86b86a, 0xa9c86a, 0xd8b45a];
  for (let i = 0; i < n; i++) {
    const g = (o.groesse ?? 20) * (0.7 + 0.6 * r()), m = s.maler({ kontur: o.kontur ?? 2 });
    m.teil(blattForm(-g / 2, 0, g, g * 0.26, 0), farben[i % farben.length]);
    m.linie([[-g / 2, 0], [g * 0.4, 0]], 1.4, dunkler(farben[i % farben.length], 0.4));
    const x0 = r() * (bx - ax), y0 = r() * (by - ay), v = (o.v ?? 90) * (0.6 + 0.8 * r()), fall = (o.fall ?? 35) * (0.5 + r()), ph = r() * 6.28;
    ort.jeBild((t) => {
      m.mesh.position.set(ax + mod(x0 + v * t, bx - ax), ay + mod(y0 - fall * t + Math.sin(t * 1.3 + ph) * 40, by - ay), 0);
      m.mesh.rotation.z = t * (1.2 + (i % 3) * 0.6) + ph; m.mesh.scale.y = 0.55 + 0.45 * Math.sin(t * 2.3 + ph);
    });
  }
}

/** Staubwölkchen wehen flach über den Boden. o: n, y, streu, farbe, v */
export function staub(ort, s, o = {}) {
  const r = zufall(o.seed ?? 31), n = o.n ?? 5, f = o.farbe ?? 0xe6d6b4, lauf = ort.breite + 400;
  for (let i = 0; i < n; i++) {
    const m = s.maler({ kontur: o.kontur ?? 2 });
    klumpen(m, [[0, 0, 34, 14], [26, 6, 20, 12], [-24, 5, 18, 10], [4, 12, 18, 10]], f, { schatten: 2.5, schraffur: false, schattenFarbe: dunkler(f, 0.22), n: 14 });
    const x0 = r() * lauf, y = (o.y ?? ort.boden) + (r() - 0.5) * (o.streu ?? 120), v = (o.v ?? 60) * (0.6 + 0.8 * r()), ph = r() * 6.28, g = 0.6 + r() * 0.8;
    ort.jeBild((t) => {
      const k = 0.75 + 0.25 * Math.sin(t * 0.9 + ph);
      m.mesh.position.set(ort.x0 - 200 + mod(x0 + v * t, lauf), y + Math.sin(t * 1.1 + ph) * 8, 0);
      m.mesh.scale.set(g * k, g * (0.8 + 0.2 * Math.cos(t * 1.4 + ph)), 1);
    });
  }
}

/** Glühwürmchen: leuchtende Punkte auf ruhigen Schleifenbahnen, pulsieren. o: n, bereich, farbe, seed */
export function gluehwuermchen(ort, s, o = {}) {
  const r = zufall(o.seed ?? 41), n = o.n ?? 14, [ax, ay, bx, by] = o.bereich ?? [ort.x0, ort.boden, ort.x1, ort.boden + 600];
  const f = o.farbe ?? 0xe9f58a;
  for (let i = 0; i < n; i++) {
    const m = s.maler({ kontur: 0, ohneTon: true });
    m.flach(ellipse(0, 0, 22, 22, 0, 16), f, { alpha: 0.16 });
    m.flach(ellipse(0, 0, 12, 12, 0, 14), f, { alpha: 0.35 });
    m.flach(ellipse(0, 0, 5, 5, 0, 10), heller(f, 0.6));
    const x = ax + r() * (bx - ax), y = ay + r() * (by - ay), ph = r() * 6.28, rx = 40 + r() * 90, ry = 25 + r() * 60, fq = 0.35 + r() * 0.4, g = 0.7 + r() * 0.7;
    ort.jeBild((t) => {
      m.mesh.position.set(x + Math.sin(t * fq + ph) * rx + Math.sin(t * fq * 2.3 + ph) * 14, y + Math.sin(t * fq * 1.6 + ph * 2) * ry, 0);
      const p = g * (0.7 + 0.3 * Math.sin(t * 2.6 + ph * 3));
      m.mesh.scale.set(p, p, 1);
    });
  }
}

/** Regen: schräge Striche, fallen endlos. o: dichte, v, laenge, farbe, neig, alpha */
export function regen(ort, s, o = {}) {
  const r = zufall(o.seed ?? 51), P = 900, neig = o.neig ?? -0.22, len = o.laenge ?? 70, m = s.maler({ kontur: 0 });
  const n = Math.round((o.dichte ?? 1) * 70), kop = Math.ceil(ort.hoehe / P) + 2;
  for (let i = 0; i < n; i++) {
    const x = ort.x0 - 300 + r() * (ort.breite + 600), y = r() * P, l = len * (0.6 + 0.8 * r());
    for (let k = 0; k < kop; k++) {
      const yy = ort.y0 + y + k * P, xx = x - neig * k * P;
      m.linie([[xx, yy], [xx + neig * l, yy + l]], 3, o.farbe ?? 0xdfeaf2, { alpha: o.alpha ?? 0.75 });
    }
  }
  ort.jeBild((t) => { const d = mod(t * (o.v ?? 1500), P); m.mesh.position.set(neig * d, -d, 0); });
  return m;
}

/** Sterne (funkeln durch Größenpuls über das Wiegen). */
export function sterne(m, x0, y0, x1, y1, n, o = {}) {
  const r = zufall(o.seed ?? 61), f = o.farbe ?? 0xfff6d8, alt = m.wFn;
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), g = 3 + r() * r() * 9, ph = r() * 6.28, fq = 1.5 + r() * 2.5;
    m.wiege((px, py) => [(px - x) * 0.45, (py - y) * 0.45, ph, fq]);
    if (g > 7) m.flach([[x, y + g * 1.9], [x + g * 0.3, y + g * 0.3], [x + g * 1.9, y], [x + g * 0.3, y - g * 0.3], [x, y - g * 1.9], [x - g * 0.3, y - g * 0.3], [x - g * 1.9, y], [x - g * 0.3, y + g * 0.3]], f);
    else m.flach(ellipse(x, y, g * 0.6, g * 0.6, 0, 6), f);
  }
  m.wiege(alt);
}

/**
 * Kleine Hintergrundfigur (weit weg, einfach, aber mit Gelenken): Rumpf, Kopf (mit Hut/Haar), 2 Arme, 2 Beine.
 * (x, y) = Füße, h = Körperhöhe. o: hemd, hose, haut, hut (Farbe eines Strohhuts) | haar, tun: 'hacken'|'gehen'|'fegen'|'ueben'|'stehen',
 *   weg (px, bei 'gehen' hin und her), phase, werkzeug (Farbe), dunst, kontur
 * Gibt den Knoten zurück.
 */
export function maennchen(ort, s, x, y, h, o = {}) {
  const kw = o.kontur ?? 2, haut = o.haut ?? 0xe8b48a, hemd = o.hemd ?? 0xf2efe6, hose = o.hose ?? 0x3d4660, ph = o.phase ?? 0;
  const k = s.knoten(), rumpf = s.knoten(k), mo = { kontur: kw, dunst: o.dunst };
  const glied = (eltern, px, py, len, w, hex, zusatz) => {
    const g = s.knoten(eltern); g.position.set(px, py, 0);
    const m = s.maler({ ...mo, eltern: g });
    m.teil([[-w / 2, 0], [w / 2, 0], [w * 0.4, -len], [-w * 0.4, -len]], hex, { glatt: 1 });
    if (zusatz) zusatz(m, len);
    return g;
  };
  const bl = h * 0.46, al = h * 0.36;
  const beinL = glied(k, -h * 0.06, bl, bl, h * 0.11, hose, (m, l) => m.rechteck(-h * 0.06, -l - h * 0.02, h * 0.14, h * 0.045, 0x3a2e28, { kontur: kw * 0.7 }));
  const beinR = glied(k, h * 0.06, bl, bl, h * 0.11, hose, (m, l) => m.rechteck(-h * 0.06, -l - h * 0.02, h * 0.14, h * 0.045, 0x3a2e28, { kontur: kw * 0.7 }));
  rumpf.position.set(0, bl, 0);
  const armH = glied(rumpf, h * 0.09, h * 0.33, al, h * 0.085, dunkler(hemd, 0.12), (m, l) => m.kreis(0, -l, h * 0.045, haut, { kontur: kw * 0.7, n: 8 }));
  const mr = s.maler({ ...mo, eltern: rumpf });
  mr.teil([[-h * 0.13, -h * 0.02], [h * 0.13, -h * 0.02], [h * 0.15, h * 0.36], [-h * 0.15, h * 0.36]], hemd, { glatt: 1, schatten: h * 0.02, schraffur: false });
  mr.kreis(0, h * 0.47, h * 0.095, haut, { n: 14 });
  if (o.hut) mr.teil([[-h * 0.22, h * 0.5], [-h * 0.06, h * 0.6], [0, h * 0.64], [h * 0.06, h * 0.6], [h * 0.22, h * 0.5]], o.hut, {});
  else mr.teil(ellipse(0, h * 0.52, h * 0.105, h * 0.07, 0, 12), o.haar ?? 0x2a2420, { kontur: kw * 0.7 });
  const armV = glied(rumpf, -h * 0.09, h * 0.33, al, h * 0.085, hemd, (m, l) => {
    m.kreis(0, -l, h * 0.045, haut, { kontur: kw * 0.7, n: 8 });
    if (o.werkzeug) { m.linie([[0, -l + h * 0.3], [0, -l - h * 0.45]], h * 0.035, o.werkzeug); if (o.tun === 'hacken') m.rechteck(-h * 0.02, -l - h * 0.5, h * 0.16, h * 0.06, 0x6a6e78, { kontur: kw * 0.7 }); if (o.tun === 'fegen') m.teil([[-h * 0.08, -l - h * 0.6], [h * 0.08, -l - h * 0.6], [h * 0.04, -l - h * 0.42], [-h * 0.04, -l - h * 0.42]], 0xc8a45a, { kontur: kw * 0.7 }); }
  });
  const tun = o.tun ?? 'stehen';
  ort.jeBild((t) => {
    const a = t * (o.tempo ?? 1) + ph;
    let px = x, py = y;
    if (tun === 'hacken') {
      const u = Math.sin(a * 2.2), v = Math.max(0, u);
      rumpf.rotation.z = 0.25 + 0.3 * (1 - v); armV.rotation.z = -0.5 - 1.5 * v; armH.rotation.z = -0.3 - 1.0 * v;
      beinL.rotation.z = -0.12; beinR.rotation.z = 0.14;
    } else if (tun === 'gehen') {
      const weg = o.weg ?? 200, per = (weg * 2) / (h * 0.75), q = mod(a / per, 1), hin = q < 0.5, u = hin ? q * 2 : 2 - q * 2;
      px = x + (u - 0.5) * weg; k.scale.x = hin ? 1 : -1;
      const sw = Math.sin(u * weg / (h * 0.26) * Math.PI);
      beinL.rotation.z = sw * 0.5; beinR.rotation.z = -sw * 0.5; armV.rotation.z = -sw * 0.45; armH.rotation.z = sw * 0.45;
      py = y + Math.abs(Math.cos(u * weg / (h * 0.26) * Math.PI)) * h * 0.02; rumpf.rotation.z = -0.04;
    } else if (tun === 'fegen') {
      const u = Math.sin(a * 2.6);
      rumpf.rotation.z = 0.18; armV.rotation.z = -0.35 + u * 0.4; armH.rotation.z = -0.15 + u * 0.3; beinL.rotation.z = -0.1; beinR.rotation.z = 0.1;
    } else if (tun === 'ueben') {                                              // Schwerthieb von oben: ausholen, schlagen
      const q = mod(a * 0.6, 1), u = q < 0.6 ? q / 0.6 : 1 - (q - 0.6) / 0.4, e = u * u * (3 - 2 * u);
      armV.rotation.z = -1.0 - 1.9 * e; armH.rotation.z = -0.8 - 1.9 * e; rumpf.rotation.z = 0.2 * (1 - e) - 0.06;
      beinL.rotation.z = -0.28; beinR.rotation.z = 0.25;
    } else { rumpf.rotation.z = Math.sin(a * 0.8) * 0.03; armV.rotation.z = Math.sin(a * 0.8) * 0.08; armH.rotation.z = -Math.sin(a * 0.8) * 0.08; }
    k.position.set(px, py, 0);
  });
  return k;
}

/**
 * Dojo (großes Holzhaus von vorn): Steinsockel mit Stufen, Veranda, Holzwand mit Shoji-Feldern, breiter Eingang mit
 * Schild darüber, zweistufiges Ziegeldach. (x, y) = Mitte Bodenkante, b = Wandbreite, h = Wandhöhe.
 * o: holz, wand, dach, licht (Farbe der Papierfelder), kontur, offen (Eingang offen = dunkel)
 */
export function dojoHaus(m, x, y, b, h, o = {}) {
  const holz = o.holz ?? 0x8a5f40, wand = o.wand ?? 0xe9dfc8, dach = o.dach ?? 0x5f7386, kw = o.kontur ?? m.kontur, pap = o.licht ?? 0xf5efdc;
  const p = b * 0.022;
  m.rechteck(x - b * 0.56, y, b * 1.12, h * 0.1, 0xa29c90, { kontur: kw, schatten: h * 0.015, gleich: true });
  for (let i = 0; i < 3; i++) m.rechteck(x - b * (0.14 - i * 0.012), y - h * 0.03 + i * h * 0.043, b * (0.28 - i * 0.024), h * 0.045, 0xb4aea2, { kontur: kw * 0.7 });
  const y0 = y + h * 0.1;
  m.rechteck(x - b / 2, y0, b, h * 0.9, wand, { kontur: kw });
  m.flach(R(x - b / 2, y + h * 0.82, x + b / 2, y + h), dunkler(wand, 0.32));
  m.flach(R(x - b / 2, y + h * 0.7, x + b / 2, y + h * 0.82), dunkler(wand, 0.45), { art: 2 });
  m.rechteck(x - b / 2, y0, b, h * 0.16, holz, { kontur: kw * 0.7 });
  const tw = b * 0.2, th = h * 0.66;
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {                                  // Shoji-Felder links und rechts
    const fx = x + s * (b * 0.17 + i * b * 0.16), fw = b * 0.14, fy = y0 + h * 0.2, fh = h * 0.44;
    m.rechteck(fx - fw / 2, fy, fw, fh, pap, { kontur: kw * 0.7, konturFarbe: holz });
    for (let j = 1; j < 3; j++) m.linie([[fx - fw / 2 + (fw * j) / 3, fy], [fx - fw / 2 + (fw * j) / 3, fy + fh]], kw * 0.4, holz);
    for (let j = 1; j < 4; j++) m.linie([[fx - fw / 2, fy + (fh * j) / 4], [fx + fw / 2, fy + (fh * j) / 4]], kw * 0.4, holz);
  }
  m.rechteck(x - tw / 2 - p, y0, tw + 2 * p, th + p, holz, { kontur: kw });              // Eingang
  m.rechteck(x - tw / 2, y0, tw, th, o.offen === false ? dunkler(holz, 0.2) : 0x2e2622, { kontur: kw * 0.6 });
  for (let i = 0; i < 4; i++) m.rechteck(x - tw / 2 + (tw * i) / 4 + 1, y0 + th * 0.74, tw / 4 - 2, th * 0.26, o.vorhang ?? 0x3f5f8a, { kontur: kw * 0.5 });
  m.rechteck(x - tw * 0.42, y0 + th + p * 1.6, tw * 0.84, h * 0.13, 0xe9d9a8, { kontur: kw * 0.8 });                    // Schild
  m.linien([[[x - tw * 0.26, y0 + th + p * 1.6 + h * 0.03], [x - tw * 0.26, y0 + th + p * 1.6 + h * 0.1]], [[x - tw * 0.1, y0 + th + p * 1.6 + h * 0.1], [x + tw * 0.02, y0 + th + p * 1.6 + h * 0.03]], [[x + tw * 0.12, y0 + th + p * 1.6 + h * 0.065], [x + tw * 0.28, y0 + th + p * 1.6 + h * 0.065]]], kw * 0.7, 0x2a2420);
  for (let i = 0; i <= 6; i++) { const px = x - b / 2 + (b * i) / 6; if (Math.abs(px - x) > tw * 0.4) m.rechteck(px - p / 2, y0, p, h * 0.9, holz, { kontur: kw * 0.6 }); }
  m.rechteck(x - b / 2 - p * 2, y + h - p * 0.3, b + p * 4, p * 1.5, holz, { kontur: kw });
  ziegeldach(m, x, y + h + p * 1.2, b * 1.3, b * 0.74, h * 0.62, dach, { kontur: kw, first: false });
  const y2 = y + h + p * 1.2 + h * 0.62;
  m.rechteck(x - b * 0.3, y2 - 2, b * 0.6, h * 0.2, wand, { kontur: kw });
  m.flach(R(x - b * 0.3, y2 + h * 0.1, x + b * 0.3, y2 + h * 0.2), dunkler(wand, 0.35));
  for (let i = 0; i <= 4; i++) m.rechteck(x - b * 0.3 + (b * 0.6 * i) / 4 - p / 2, y2 - 2, p, h * 0.2, holz, { kontur: kw * 0.5 });
  ziegeldach(m, x, y2 + h * 0.2, b * 0.86, b * 0.2, h * 0.55, dach, { kontur: kw });
  return { tuer: [x, y0], dach: [x, y2 + h * 0.75] };
}

/** Offene Linie glätten (Chaikin, Enden bleiben). */
export function glattOffen(pl, it = 2) {
  let q = pl;
  for (let k = 0; k < it; k++) {
    const r = [q[0]];
    for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1]; r.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]], [0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); }
    r.push(q[q.length - 1]); q = r;
  }
  return q;
}

/** Weg/Pfad entlang einer Mittellinie, Breite von w0 (Anfang) nach w1 (Ende), mit Randkontur. */
export function weg(m, pts, w0, w1, hex, o = {}) {
  const pl = glattOffen(pts, o.glatt ?? 3), kw = o.kontur ?? m.kontur;
  if (kw > 0) m.linie(pl, [w0 + kw * 2, w1 + kw * 2], o.konturFarbe ?? m.kf);
  m.linie(pl, [w0, w1], hex);
  if (o.schatten !== false) m.linie(pl.map(([x, y], i) => { const w = w0 + (w1 - w0) * (i / (pl.length - 1)); return [x + w * 0.36, y]; }), [w0 * 0.2, w1 * 0.2], dunkler(hex, 0.3), { art: 2 });
  return pl;
}

// ---------- echte Hintergrundfiguren (Skelett aus person.js, Bewegung aus bewegung2d.js; alles nur aus t) ----------
/** Bodenschatten, der der Figur folgt (o.schatten = Schicht des Bodens). Gibt fn() zum Nachführen zurück. */
function figSchatten(fig, o) {
  if (!o.schatten) return () => {};
  const h = 1541 * (fig.wurzel.scale.x || 1), m = o.schatten.maler({ kontur: 0, ohneTon: true });
  m.flach(ellipse(0, 0, h * 0.2, h * 0.032, 0, 20), 0x1a1a22, { alpha: 0.22 }); m.flach(ellipse(0, 0, h * 0.25, h * 0.042, 0, 20), 0x1a1a22, { alpha: 0.1 });
  return () => m.mesh.position.set(fig.wurzel.position.x, fig.wurzel.position.y - h * 0.004, 0);
}
const weich = (u) => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };

/** Figur geht zwischen x0 und x1 hin und her (Füße rutschen nicht), bleibt an den Enden kurz stehen und sieht sich um. o: x0, x1, y, dauer, pause, phase, seed, schritt */
export function figurGeht(ort, fig, o = {}) {
  const schatten = figSchatten(fig, o);
  const x0 = o.x0 ?? 300, x1 = o.x1 ?? 700, dauer = o.dauer ?? 6, pause = o.pause ?? 1.6, P = dauer + pause, seed = o.seed ?? 1, ms = fig.wurzel.scale.x || 1;
  ort.jeBild((t) => {
    let tt = mod(t + (o.phase ?? 0), 2 * P); const hin = tt < P; if (!hin) tt -= P;
    haltung(fig, 'stehen', 1);
    atmen(fig, t, { phase: seed });
    gehenSeite(fig, tt, { x0: hin ? x0 : x1, x1: hin ? x1 : x0, t0: 0, t1: dauer, y: o.y ?? null, schritt: o.schritt ?? 150 * ms, arme: 'beide', hub: 40 });
    const ri = Math.sign(x1 - x0) * (hin ? 1 : -1), steht = weich((tt - dauer) / 0.5) * weich((P - tt) / 0.5);
    const schau = ri * (1 - steht) + steht * Math.sin((tt - dauer) * 2.4) * -ri;      // im Gehen in Laufrichtung, im Stand umsehen
    fig.blick(0.7 * schau, 0); fig.knochen.kopf.rotation.z += -0.07 * schau;
    blinzeln(fig, t, seed); fig.aktualisiere(); schatten();
  });
  return fig;
}

/** Schwertschüler übt Hiebe mit dem Bokken: ausholen, schneller Hieb, halten, zurück. o: tempo (Hiebe je Sekunde), phase, seed */
export function figurUebt(ort, fig, o = {}) {
  const schatten = figSchatten(fig, o);
  const seed = o.seed ?? 2;
  ort.jeBild((t) => {
    const u = mod(t * (o.tempo ?? 0.5) + (o.phase ?? 0), 1);
    const k = u < 0.42 ? 0 : u < 0.52 ? weich((u - 0.42) / 0.1) : u < 0.78 ? 1 : 1 - weich((u - 0.78) / 0.22);
    haltung(fig, 'stehen', 1);
    fig.pose('hieb', k, 'schwert_halten');
    atmen(fig, t, { phase: seed, tempo: 0.5 });
    fig.blick(-0.3, -0.2 * k); blinzeln(fig, t, seed); fig.aktualisiere(); schatten();
  });
  return fig;
}

/** Bauer hackt mit einer Feldhacke (beide Hände am Stiel, Hacke hängt fest in der rechten Hand). s = Schicht des Ortes für die Hacke. o: tempo, phase, seed */
export function figurHackt(ort, s, fig, o = {}) {
  const schatten = figSchatten(fig, o);
  const K = fig.knochen, seed = o.seed ?? 3, LANG = 900;
  const mh = s.maler({ kontur: 0, eltern: K.hand_R, ohneTon: true });
  mh.linie([[0, 250], [0, -LANG - 70]], 44, 0x15121a); mh.linie([[0, 244], [0, -LANG - 64]], 28, 0xa8845a);
  mh.teil([[-18, -LANG - 40], [150, -LANG - 20], [170, -LANG - 150], [60, -LANG - 120], [-18, -LANG - 110]], 0x8a8e96, { kontur: 8, konturFarbe: 0x15121a });
  mh.mesh.renderOrder = 34.5;
  ort.jeBild((t) => {
    const u = mod(t * (o.tempo ?? 0.42) + (o.phase ?? 0), 1);
    const hoch = u < 0.5 ? weich(u / 0.5) : u < 0.62 ? 1 - weich((u - 0.5) / 0.12) : u < 0.8 ? 0 : 0;   // 1 = ausgeholt, 0 = im Boden
    const zieh = u > 0.62 && u < 0.95 ? Math.sin(Math.PI * (u - 0.62) / 0.33) : 0;      // Erde heranziehen
    haltung(fig, 'stehen', 1);
    fig.pose('schwert_halten', 1);
    const w = -0.72 - 1.55 * hoch + 0.12 * zieh, dir = [Math.sin(w), -Math.cos(w)];
    const WR = [-250 - 60 * hoch + 50 * zieh, 800 + 430 * hoch + 30 * zieh];
    fig.greife('R', WR, w); fig.greife('L', [WR[0] - dir[0] * 250 + 40, WR[1] - dir[1] * 250], w + 0.5);
    K.brust.rotation.z += 0.1 - 0.16 * hoch; K.kopf.rotation.z += 0.08 - 0.06 * hoch;
    K.becken.position.y -= 26 * (1 - hoch);
    fig.blick(-0.5, -0.5 + 0.4 * hoch); blinzeln(fig, t, seed); fig.aktualisiere(); schatten();
  });
  return fig;
}

/** Wache steht, atmet, verlagert das Gewicht und sieht sich langsam um. o: phase, seed, pose */
export function figurWacht(ort, fig, o = {}) {
  const schatten = figSchatten(fig, o);
  const seed = o.seed ?? 4;
  ort.jeBild((t) => {
    const a = Math.sin(t * 0.55 + (o.phase ?? 0)), g = Math.sin(t * 0.31 + seed);
    haltung(fig, 'stehen', 1);
    if (o.pose) fig.pose(o.pose, 1);
    atmen(fig, t, { phase: seed });
    fig.knochen.kopf.rotation.z += 0.09 * a; fig.knochen.brust.rotation.z += 0.015 * g; fig.knochen.becken.position.x += 9 * g;
    fig.blick(0.8 * a, 0); blinzeln(fig, t, seed); fig.aktualisiere(); schatten();
  });
  return fig;
}
