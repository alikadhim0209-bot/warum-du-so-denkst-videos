// hilf_menge_plus.js – Massenfiguren („Menge“) im Stil Tusche Plus (24.12.2026, Gruppe wesen; am 24.12. abends neu gezeichnet: keine Gliederpuppen mehr).
// Viele kleine, unterscheidbare Leute: zusammenhängende Silhouette (Beine + Rumpf mit EINER Außenkontur), Schattenstufe auf Rumpf, Bein, Kopf und Mütze,
// Kopf mit Gesicht (Augen, Brauen, Mund je nach Zustand), Haare/Kappe/Hut/Flosse, Kleidungsdetails (Halstuch, Kragen, Gürtel, Obi, Kimono-Kragen, Rock), Waffe.
// In Reihen nach Tiefe gestaffelt: hintere Reihen stehen höher im Bild, sind kleiner und etwas blasser (Dunst); vorn überdeckt hinten.
// Schnell: ALLE Figuren liegen in EINEM Netz mit Farben je Eckpunkt (kein Zeichner je Figur) → 300 Figuren je Bild sind kein Problem.
// Bedienung: menge…(stil, { x, y, massstab, anzahl, breite, tiefe, seed, reihenHoehe, staffel, dunst, kontur }) → { wurzel, zustand, aktualisiere(), punkte(), figuren }.
//   massstab 0.3 ≈ 500 px hohe Figuren vorn; breite in Pixeln der Szene (die Wurzel ist NICHT skaliert, der Maßstab steckt in den Punkten).
//   tiefe = Zahl der Reihen (Standard: aus der Anzahl, 3–10); reihenHoehe = Höhenversatz je Reihe in Figur-Einheiten (300); staffel = Verkleinerung je Reihe (0.06).
// zustand: t (Sekunden), marsch (0 stehen … 1 gehen/rennen), tempo (Schrittfrequenz; ab ca. 7 wird gerannt) oder rennen (0..1 ausdrücklich), richtung (1 = nach rechts, −1 = links),
//   jubel (0..1: Arme hoch, hüpfen, Mund auf, versetzt), zeigen (0..1: Gewehr im Anschlag), umfall (0..1: Welle läuft durch die Menge, jede Figur kippt, wenn die Front sie erreicht),
//   umfallAnteil (0..1, Standard 0.5: nur dieser vordere Teil kippt, der Rest erschrickt), umfallRichtung ('tiefe' = von vorn nach hinten | 'x' = von links nach rechts | '-x').
// Maße: Figur-Koordinaten wie bei den großen Figuren (Boden 0, Scheitel ≈ 1650).
import * as THREE from 'three';
import { versatz } from './form2d.js';

const zufall = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const TINTE = 0x0d0b10;
const LIN = new Map(), lin = (h) => { let c = LIN.get(h); if (!c) { const q = new THREE.Color(h); c = [q.r, q.g, q.b]; LIN.set(h, c); } return c; };
const MIX = new Map(), mixHex = (a, b, t) => { if (t <= 0) return a; const k = a * 134217728 + b * 8 + Math.round(t * 7); let c = MIX.get(k); if (c === undefined) { c = new THREE.Color(a).lerp(new THREE.Color(b), t).getHex(); MIX.set(k, c); } return c; };
const DKL = new Map(), dunkel = (h) => { let c = DKL.get(h); if (c === undefined) { const q = new THREE.Color(h), hell = 0.3 * q.r + 0.6 * q.g + 0.1 * q.b; c = hell > 0.6 ? q.multiplyScalar(0.8).lerp(new THREE.Color(0x7c84a8), 0.22).getHex() : q.multiplyScalar(0.55).lerp(new THREE.Color(0x2c2650), 0.1).getHex(); DKL.set(h, c); } return c; };

/** Ein Netz für alles: Polygone in Malreihenfolge, Farbe je Eckpunkt. */
class Stapel {
  constructor(gruppe) {
    this.mat = new THREE.ShaderMaterial({ vertexShader: 'attribute vec3 farbe; varying vec3 vF; void main(){ vF = farbe; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vF; void main(){ gl_FragColor = vec4(vF, 1.0); }', depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 50; gruppe.add(this.mesh);
  }
  beginne() { this.pos = []; this.col = []; this.idx = []; this.n = 0; }
  /** Polygon (Punkte [x,y]); konvex = Fächer statt Ohrenschnitt. */
  poly(p, hex, konvex = false) {
    const n = p.length; if (n < 3) return; const c = lin(hex), b = this.n;
    for (let i = 0; i < n; i++) if (!Number.isFinite(p[i][0]) || !Number.isFinite(p[i][1])) return;
    for (let i = 0; i < n; i++) { this.pos.push(p[i][0], p[i][1], 0); this.col.push(c[0], c[1], c[2]); }
    if (konvex) for (let i = 1; i < n - 1; i++) this.idx.push(b, b + i, b + i + 1);
    else for (const t of THREE.ShapeUtils.triangulateShape(p.map(([x, y]) => new THREE.Vector2(x, y)), [])) this.idx.push(b + t[0], b + t[1], b + t[2]);
    this.n += n;
  }
  ende() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3)); g.setAttribute('farbe', new THREE.BufferAttribute(new Float32Array(this.col), 3)); g.setIndex(this.idx);
    this.mesh.geometry.dispose(); this.mesh.geometry = g;
  }
}
const kreis = (c, rx, ry = rx, n = 12, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.2832; return [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry]; });
/** Gebogenes Glied a → b → c mit Halbbreiten w0, w1, w2 und runden Enden. */
function glied(a, b, c, w0, w1, w2) {
  const u = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const u1 = u(a, b), u2 = u(b, c), n1 = [-u1[1], u1[0]], n2 = [-u2[1], u2[0]]; let nm = [n1[0] + n2[0], n1[1] + n2[1]]; const l = Math.hypot(...nm) || 1; nm = [nm[0] / l, nm[1] / l];
  const k = Math.min(1.5, 1 / Math.max(0.5, nm[0] * n1[0] + nm[1] * n1[1])), o = (p, n, w, t = [0, 0], tw = 0) => [p[0] + n[0] * w + t[0] * tw, p[1] + n[1] * w + t[1] * tw];
  return [o(a, n1, w0), o(b, nm, w1 * k), o(c, n2, w2), o(c, n2, w2 * 0.7, u2, w2 * 0.7), o(c, n2, 0, u2, w2), o(c, n2, -w2 * 0.7, u2, w2 * 0.7), o(c, n2, -w2), o(b, nm, -w1 * k), o(a, n1, -w0), o(a, n1, -w0 * 0.7, u1, -w0 * 0.7), o(a, n1, 0, u1, -w0), o(a, n1, w0 * 0.7, u1, -w0 * 0.7)];
}
const dirv = (a) => [Math.sin(a), -Math.cos(a)];
const band = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };

/**
 * Figurenart A: { name, anzahlVarianten, variante(nr) → { haut, haar, top, hose, schuh, kopf: 'haar'|'kappe'|'lang'|'knoten'|'flosse'|'glatze'|'hut'|'tuch', kopfFarbe, band,
 *   waffe: 'gewehr'|'schwert'|null, rock (Farbe), rockLang, guertel, schnalle, top2 (Halstuch), kragen (Farbe), kimono (true: V-Kragen + Obi), offen (Farbe: offene Jacke, Brust sichtbar),
 *   bauchfrei, ermel, ermelU, ermelWeit, zaehne, schaum, boese, weissAuge, breit, hoehe, kopfGr } }.
 */
export function erstelleMenge(stil, { x = 540, y = 400, massstab = 0.3, anzahl = 30, breite = 1800, tiefe = null, seed = 7, reihenHoehe = 300, staffel = 0.06, dunst = 0xdfe8ee, kontur = null } = {}, A) {
  const wurzel = new THREE.Group(); wurzel.name = 'menge_' + A.name; wurzel.position.set(x, y, 0);
  const S = new Stapel(wurzel), rnd = zufall(seed), R = Math.round(tiefe ?? klemm(Math.round(Math.sqrt(anzahl / 6)), 3, 10)), jeReihe = Math.ceil(anzahl / R);
  const Z = { t: 0, marsch: 1, tempo: 4, rennen: null, richtung: 1, jubel: 0, umfall: 0, umfallAnteil: 0.5, umfallRichtung: 'tiefe', zeigen: 0, wind: 0 }, fs = [];
  for (let i = 0; i < anzahl; i++) {
    const reihe = Math.floor(i / jeReihe), j = i % jeReihe, nR = Math.min(jeReihe, anzahl - reihe * jeReihe), sc = massstab * Math.max(0.45, 1 - reihe * staffel);
    const px = ((j + 0.5 + (rnd() - 0.5) * 0.5 + (reihe % 2) * 0.5 - 0.25) / nR - 0.5) * breite, py = reihe * reihenHoehe * massstab * (1 - reihe * staffel * 0.5) + (rnd() - 0.5) * 40 * massstab;
    fs.push({ v: A.variante(Math.floor(rnd() * A.anzahlVarianten)), reihe, sc, px, py, ph: rnd() * 6.28, sp: 0.88 + rnd() * 0.24, jh: 0.96 + rnd() * 0.08, jb: 0.94 + rnd() * 0.12, hv: Math.floor(rnd() * 3), mut: 0.5 + rnd() * 0.5,
      ordT: (reihe + rnd() * 0.9) / R, ordX: klemm(px / breite + 0.5 + (rnd() - 0.5) * 0.06), fade: R > 1 ? reihe / (R - 1) * 0.22 : 0, r1: rnd(), r2: rnd() });
  }
  const reihenfolge = fs.map((_, i) => i).sort((a, b) => fs[b].reihe - fs[a].reihe || fs[a].px - fs[b].px);

  const zeichne = (f) => {
    const v = f.v, sc = f.sc, d = Z.richtung < 0 ? -1 : 1, br = (v.breit ?? 1) * f.jb, ho = (v.hoehe ?? 1) * f.jh, ph = Z.t * Z.tempo * f.sp + f.ph;
    const F = (h) => mixHex(h, dunst, f.fade), ink = mixHex(TINTE, dunst, f.fade * 0.55), kw = (kontur ?? klemm(sc * 17, 2.1, 6)) / sc;
    const anteil = Z.umfallAnteil ?? 0.5, D = 0.22, ord = Z.umfallRichtung === 'x' ? f.ordX : Z.umfallRichtung === '-x' ? 1 - f.ordX : f.ordT;
    const k = ord < anteil ? klemm((Z.umfall * (anteil + D) - ord) / D) : 0, ke = k * k * (3 - 2 * k), sr = ord >= anteil ? klemm(Z.umfall * 2.2 - 0.4 - (ord - anteil)) * f.mut : 0;
    const lebt = 1 - ke, m = Z.marsch * lebt * (1 - sr), rn = klemm(Z.rennen ?? (Z.tempo - 5) / 4), ren = rn * m, j = Z.jubel * lebt * (1 - sr), jph = Z.t * 7 * f.sp + f.ph * 3;
    const zi = Z.zeigen > 0.5 && v.waffe === 'gewehr' && ke < 0.2 && j < 0.4;
    // ---- Beine
    const hipY = 860 * ho, L1 = 412 * ho, amp = (0.3 + 0.26 * rn) * m, bein = [];
    for (const s of [1, -1]) {
      const off = s > 0 ? 0 : Math.PI, th = (zi ? (s * d > 0 ? 0.3 : -0.24) : amp * Math.sin(ph + off) + sr * (s > 0 ? -0.12 : 0.1)) + ke * (s > 0 ? 0.25 + 0.6 * f.r1 : -0.1 + 0.3 * f.r2), fx = (zi ? (s * d > 0 ? 0.1 : 0.3) : (0.16 * m + 0.95 * ren) * (0.5 - 0.5 * Math.cos(ph + off + 0.9))) + ke * (s > 0 ? 0.5 + 1.1 * f.r1 : 0.15 + 0.5 * f.r2);
      const hp = [s * 44 * br, hipY], t1 = dirv(th), kn = [hp[0] + t1[0] * L1 * d + s * 8 * br, hp[1] + t1[1] * L1], t2 = dirv(th - fx), fu = [kn[0] + t2[0] * L1 * d + s * 10 * br, kn[1] + t2[1] * L1];
      bein.push({ s, hp, kn, fu, th });
    }
    const hop = j * Math.max(0, Math.sin(jph)) * 120, lift = 46 - Math.min(bein[0].fu[1], bein[1].fu[1]) + hop;
    // ---- Umfallen: ganze Figur dreht um die Fersen nach hinten (gegen die Blickrichtung) und bleibt liegen
    const fa = d * (f.r2 < 0.3 ? -1 : 1) * (1.44 + 0.1 * f.r1) * Math.pow(ke, 1.4), cf = Math.cos(fa), sf = Math.sin(fa);
    const W = ([px, py]) => { const yy = py + lift, qx = px * cf - yy * sf, qy = px * sf + yy * cf + 52 * ke; return [f.px + qx * sc, f.py + qy * sc]; };
    const lean = -(0.05 * m + 0.17 * ren + (zi ? 0.07 : 0) - sr * 0.16 - ke * 0.1) * d, cl = Math.cos(lean), sl = Math.sin(lean);
    const U = ([px, py]) => W([px * cl - py * ho * sl, hipY + px * sl + py * ho * cl]);                   // Oberkörper: Punkt relativ zur Hüftmitte
    const fl = (liste, kon = kw) => { if (kon > 0) for (const [p] of liste) S.poly(versatz(p, kon * sc), ink); for (const [p, h, kv] of liste) S.poly(p, F(h), kv); };
    const hw = 108 * br, sw = 146 * br, hr = 134 * (v.kopfGr ?? 1), hc = [d * (8 + 14 * ren), 648], H = ([u, w]) => U([hc[0] + u * hr, hc[1] + w * hr / ho]);
    // ---- hinter dem Körper: lange Haare, Rückenflosse
    if (v.kopf === 'lang') { const sway = Math.sin(ph * 0.5 + f.ph) * 0.1 - d * (0.25 * m + 0.3 * ren); fl([[[H([-1.08, 0.3]), H([-1.3 + sway, -1.6]), H([-0.9 + sway * 1.6, -2.75]), H([0 + sway * 1.8, -2.5]), H([0.9 + sway * 1.6, -2.75]), H([1.3 + sway, -1.6]), H([1.08, 0.3]), H([0, 1.12])], v.haar]]); }
    if (v.kopf === 'flosse') { const ff = v.kopfFarbe ?? v.haar; fl([[[H([-0.3 * d, 0.8]), H([-0.8 * d, 1.8]), H([0.5 * d, 0.92])], ff], [[H([-0.9, 0.25]), H([-1.5, 0.5]), H([-0.95, -0.25])], ff], [[H([0.9, 0.25]), H([1.5, 0.5]), H([0.95, -0.25])], ff]]); }
    // ---- Körper-Silhouette: Beine, Schuhe, Rock, Rumpf mit EINER Kontur
    const teile = [], hinten = bein[0].th > bein[1].th ? 1 : 0;
    for (const i of [hinten, 1 - hinten]) {
      const b = bein[i], hf = i === hinten ? dunkel(v.hose) : v.hose;
      teile.push([glied(W([b.hp[0], b.hp[1] + 30]), W(b.kn), W(b.fu), 68 * br * sc, 58 * br * sc, 46 * br * sc), v.rockLang ? v.haut : hf]);
      const z0 = W([b.fu[0] - d * 26, b.fu[1] - 6]), z1 = W([b.fu[0] + d * 62, b.fu[1] - 14]);
      teile.push([glied(z0, [(z0[0] + z1[0]) / 2, (z0[1] + z1[1]) / 2], z1, 44 * sc, 42 * sc, 34 * sc), i === hinten ? dunkel(v.schuh) : v.schuh]);
    }
    const rl = v.rockLang ? 640 : 340, wv = Math.sin(ph) * 30 * m;
    if (v.rock) teile.push([[U([-hw, 10]), U([hw, 10]), U([hw * 1.22 + wv, -rl * 0.5]), U([hw * 1.34 + wv * 1.6, -rl]), U([-hw * 1.34 + wv * 1.6, -rl]), U([-hw * 1.22 + wv, -rl * 0.5])], v.rock]);
    const torso = [[-hw, -44], [hw, -44], [hw * 1.03, 120], [sw * 0.98, 330], [sw, 410], [sw * 0.6, 468], [-sw * 0.6, 468], [-sw, 410], [-sw * 0.98, 330], [-hw * 1.03, 120]].map(U);
    teile.push([torso, v.bauchfrei ? v.haut : v.top]);
    fl(teile);
    // ---- Innenleben des Rumpfs (ohne Kontur): Schattenstufe rechts, Kleidungsdetails
    if (v.rock) S.poly([[hw * 0.3, 10], [hw, 10], [hw * 1.22 + wv, -rl * 0.5], [hw * 1.34 + wv * 1.6, -rl], [hw * 0.55 + wv * 1.6, -rl]].map(U), F(dunkel(v.rock)));
    S.poly([[hw * 0.42, -44], [hw, -44], [hw * 1.03, 120], [sw * 0.98, 330], [sw, 410], [sw * 0.6, 468], [sw * 0.3, 468], [sw * 0.52, 360], [hw * 0.56, 120]].map(U), F(dunkel(v.bauchfrei ? v.haut : v.top)));
    if (v.bauchfrei) { S.poly([[-sw * 0.96, 300], [sw * 0.96, 300], [sw, 410], [sw * 0.6, 468], [-sw * 0.6, 468], [-sw, 410]].map(U), F(v.top)); S.poly([[sw * 0.4, 300], [sw * 0.96, 300], [sw, 410], [sw * 0.6, 468], [sw * 0.36, 468]].map(U), F(dunkel(v.top))); }
    if (v.offen) S.poly([[-34, 468], [34, 468], [46, 60], [-46, 60]].map(U), F(v.offen));
    if (v.kimono) { S.poly([[-36, 468], [36, 468], [4, 330]].map(U), F(v.haut)); S.poly([[-52, 468], [-30, 468], [44, 150], [18, 150]].map(U), F(dunkel(v.top))); S.poly([[52, 468], [30, 468], [-2, 318], [8, 300]].map(U), F(dunkel(v.top))); }
    if (v.kragen) for (const s of [-1, 1]) S.poly([[s * sw * 0.6, 468], [s * 24, 468], [s * 10, 300], [s * sw * 0.72, 380]].map(U), F(s > 0 ? dunkel(v.kragen) : v.kragen));
    if (v.top2) S.poly([[-36, 462], [36, 462], [10, 330], [0, 250], [-10, 330]].map(U), F(v.top2));
    if (v.guertel) { const g0 = v.kimono ? 40 : -6, g1 = v.kimono ? 132 : 36; S.poly([[-hw * 1.0, g0], [hw * 1.0, g0], [hw * 1.01, g1], [-hw * 1.01, g1]].map(U), F(v.guertel)); S.poly([[hw * 0.45, g0], [hw, g0], [hw * 1.01, g1], [hw * 0.5, g1]].map(U), F(dunkel(v.guertel))); if (v.schnalle) S.poly([[-20, g0 - 6], [20, g0 - 6], [20, g1 + 6], [-20, g1 + 6]].map(U), F(v.schnalle)); }
    // ---- Arme vorbereiten
    const arme = [], L3 = 240, L4 = 226;
    for (const s of [1, -1]) {
      const off = s > 0 ? Math.PI : 0, vorn = s * d > 0;
      let a1 = s * 0.13 + d * amp * 1.15 * Math.sin(ph + off), a2 = a1 + d * (0.14 * m + 1.15 * ren + 0.1);
      const tragen = v.waffe === 'gewehr' && s === 1 && !zi;
      if (tragen) { a1 = s * 0.1 + d * 0.1 * m; a2 = m > 0.3 ? a1 + d * 0.85 : a1 + d * 0.1; }
      const einarm = f.r1 < 0.3 && s === (f.r2 < 0.5 ? 1 : -1), t1 = einarm ? s * 0.5 : s * (2.2 + 0.45 * f.r2 - 0.25 * Math.sin(jph * 0.9 + s + f.ph)), t2 = einarm ? s * 2.4 : t1 + s * (0.25 + 0.5 * f.r1) + s * 0.25 * Math.sin(jph * 0.9 + f.ph * 2);
      a1 = mix(a1, t1, j); a2 = mix(a2, t2, j); a1 = mix(a1, s * 0.95, sr); a2 = mix(a2, s * 2.55, sr); a1 = mix(a1, s * 2.5 - d * 0.4, ke); a2 = mix(a2, s * 2.9 - d * 0.3, ke);
      const sh = [s * sw * 0.88, 392]; let el, ha;
      if (zi) { ha = vorn ? [d * 430, 402] : [d * 170, 372]; el = [(sh[0] + ha[0]) / 2 + (vorn ? 0 : -d * 40), (sh[1] + ha[1]) / 2 - (vorn ? 90 : 120)]; }
      else { const e1 = dirv(a1), e2 = dirv(a2); el = [sh[0] + e1[0] * L3, sh[1] + e1[1] * L3]; ha = [el[0] + e2[0] * L4, el[1] + e2[1] * L4]; }
      arme.push({ s, sh, el, ha });
    }
    // ---- Waffe (hinter den Armen)
    const stahl = 0xcdd3df, holz = 0x7a4c26, lauf = 0x30303a;
    if (v.waffe === 'gewehr' && j < 0.4 && ke < 0.5) {
      let p0, p1; const a = arme[0];
      if (zi) { p0 = U([-d * 40, 392]); p1 = U([d * 790, 420]); } else if (m > 0.3) { p0 = U([a.ha[0] + d * 30, a.ha[1] - 60]); p1 = U([a.ha[0] - d * 200, a.ha[1] + 840]); } else { p0 = W([a.sh[0] + 64 * br, 20 - lift]); p1 = U([a.sh[0] + 50 * br, 660]); }
      const P = (t) => [mix(p0[0], p1[0], t), mix(p0[1], p1[1], t)];
      fl([[band(P(0.3), P(1), 11 * sc), lauf, true], [glied(P(0), P(0.2), P(0.56), 30 * sc, 24 * sc, 15 * sc), holz], [band(P(1), P(1.13), 5 * sc), stahl, true]], kw * 0.8);
    }
    // ---- Hals und Kopf
    fl([[[U([-40, 440]), U([40, 440]), U([36, 560]), U([-36, 560])], v.haut, true], [kreis(H([0, 0]), hr * 0.93 * sc, hr * sc, 14), v.haut, true]]);
    S.poly([...Array.from({ length: 7 }, (_, i) => { const a = -1.9 + i * 0.42; return H([Math.cos(a) * 0.93, Math.sin(a)]); }), ...Array.from({ length: 6 }, (_, i) => { const a = 0.5 - i * 0.44; return H([Math.cos(a) * 0.93 - 0.3, Math.sin(a) + 0.24]); })], F(dunkel(v.haut)));
    const bl = d * (0.14 + 0.16 * rn * m);                                                           // Gesicht schaut leicht in Laufrichtung
    // Haare / Kopfbedeckung
    const bogen = (a0, a1, r, n = 7, ry = r) => Array.from({ length: n }, (_, i) => { const a = mix(a0, a1, i / (n - 1)); return H([Math.cos(a) * r * 0.93, Math.sin(a) * ry]); });
    if (v.kopf === 'haar' || v.kopf === 'lang' || v.kopf === 'knoten') {
      const zack = f.hv === 2 ? bogen(3.0, 0.14, 1.08, 9).map((p, i) => (i % 2 ? H([Math.cos(mix(3.0, 0.14, i / 8)) * 1.22, Math.sin(mix(3.0, 0.14, i / 8)) * 1.3]) : p)) : bogen(3.05, 0.09, 1.08, 8, 1.1);
      const pony = f.hv === 1 ? [H([0.9, 0.25]), H([0.5, 0.5]), H([-0.1, 0.62]), H([-0.5, 0.3]), H([-0.92, 0.22])] : [H([0.92, 0.2]), H([0.55, 0.52]), H([0.2, 0.36]), H([-0.15, 0.56]), H([-0.5, 0.36]), H([-0.92, 0.2])];
      if (v.kopf === 'knoten') fl([[kreis(H([0, 1.26]), hr * 0.3 * sc, hr * 0.36 * sc, 8), v.haar, true]], kw * 0.8);
      fl([[[...zack, ...pony], v.haar]], kw * 0.8);
      S.poly([H([0.25, 1.08]), ...bogen(1.2, 0.09, 1.06, 4, 1.08), H([0.92, 0.2]), H([0.55, 0.52])], F(dunkel(v.haar)));
    }
    if (v.kopf === 'kappe') {
      for (const s of [-1, 1]) S.poly([H([s * 0.93, 0.36]), H([s * 0.62, 0.36]), H([s * 0.7, -0.08]), H([s * 0.92, -0.02])], F(v.haar));
      const kp = [[-1.03, 0.3], [-1.14, 0.98], [-0.72, 1.4], [0, 1.47], [0.72, 1.4], [1.14, 0.98], [1.03, 0.3]].map(H);
      fl([[kp, v.kopfFarbe ?? 0xf6f4ee], [[H([-0.86 + bl, 0.34]), H([0.86 + bl, 0.34]), H([0.74 + bl * 2.2, 0.13]), H([-0.74 + bl * 2.2, 0.13])], dunkel(v.band ?? 0x1d3d78), true]], kw * 0.8);
      S.poly([[0.42, 0.3], [1.03, 0.3], [1.14, 0.98], [0.72, 1.4], [0.3, 1.45], [0.62, 0.98]].map(H), F(mixHex(v.kopfFarbe ?? 0xf6f4ee, 0x8088a8, 0.45)));
      S.poly([[-1.04, 0.3], [1.04, 0.3], [1.08, 0.62], [-1.08, 0.62]].map(H), F(v.band ?? 0x1d3d78)); S.poly([[0.45, 0.3], [1.04, 0.3], [1.08, 0.62], [0.5, 0.62]].map(H), F(dunkel(v.band ?? 0x1d3d78)));
    }
    if (v.kopf === 'hut') { const hf = v.kopfFarbe ?? 0xd8b868; fl([[[H([-1.75, 0.42]), H([-0.4, 1.32]), H([0, 1.46]), H([0.4, 1.32]), H([1.75, 0.42]), H([0, 0.56])], hf]], kw * 0.8); S.poly([H([0.1, 1.44]), H([0.4, 1.32]), H([1.75, 0.42]), H([0.5, 0.52])], F(dunkel(hf))); }
    if (v.kopf === 'tuch') { const tf = v.kopfFarbe ?? 0xb8322e; fl([[[...bogen(3.1, 0.04, 1.06, 8, 1.08), H([0.94, 0.3]), H([0, 0.46]), H([-0.94, 0.3])], tf], [[H([-0.9 * d, 0.4]), H([-1.5 * d, 0.2]), H([-1.35 * d, 0.7])], tf]], kw * 0.8); S.poly([H([0.3, 1.06]), ...bogen(1.1, 0.04, 1.04, 4, 1.06), H([0.94, 0.3]), H([0.4, 0.4])], F(dunkel(tf))); }
    // Gesicht
    const ey = v.kopf === 'kappe' ? -0.06 : 0.0, ew = 0.105 * hr * sc, tot = ke > 0.35, auf = Math.max(j > 0.25 ? 0.6 + 0.4 * Math.sin(jph) ** 2 : 0, sr, ke);
    for (const s of [-1, 1]) {
      const e = H([bl + s * 0.36, ey]);
      if (tot) { S.poly(band([e[0] - ew * 1.3, e[1] - ew * 1.3], [e[0] + ew * 1.3, e[1] + ew * 1.3], ew * 0.4), ink, true); S.poly(band([e[0] - ew * 1.3, e[1] + ew * 1.3], [e[0] + ew * 1.3, e[1] - ew * 1.3], ew * 0.4), ink, true); }
      else if (j > 0.25 && !v.boese) S.poly([[e[0] - ew * 1.5, e[1] - ew * 0.5], [e[0], e[1] + ew * 1.1], [e[0] + ew * 1.5, e[1] - ew * 0.5], [e[0] + ew * 1.1, e[1] - ew * 0.9], [e[0], e[1] + ew * 0.2], [e[0] - ew * 1.1, e[1] - ew * 0.9]], ink);     // lachende Bogen-Augen
      else { if (sr > 0.3 || v.weissAuge) S.poly(kreis(e, ew * 1.9, ew * 2.1, 8), F(v.weissAuge && sr <= 0.3 ? v.weissAuge : 0xfffcf4), true); S.poly(kreis([e[0] + d * ew * 0.3, e[1]], ew, ew * 1.35, 8), ink, true); }
      if (!tot && (v.boese || zi || ren > 0.4) && j < 0.25 && sr < 0.3) S.poly(band(H([bl + s * 0.58, ey + 0.36]), H([bl + s * 0.14, ey + 0.2]), ew * 0.42), ink, true);
      else if (sr > 0.3) S.poly(band(H([bl + s * 0.56, ey + 0.44]), H([bl + s * 0.18, ey + 0.52]), ew * 0.36), ink, true);
    }
    const mo = H([bl, -0.48]), hs = hr * sc;
    if (auf > 0.15) { S.poly(kreis(mo, hs * (v.zaehne ? 0.36 : 0.24), hs * (0.1 + 0.2 * auf), 8), F(0x5c1018), true); if (v.zaehne) S.poly(band([mo[0] - hs * 0.3, mo[1] + hs * 0.12 * auf + ew * 0.4], [mo[0] + hs * 0.3, mo[1] + hs * 0.12 * auf + ew * 0.4], ew * 0.5), F(0xfbfaf5), true); }
    else if (v.zaehne) { S.poly(band([mo[0] - hs * 0.4, mo[1]], [mo[0] + hs * 0.4, mo[1]], ew * 1.2), ink, true); S.poly(band([mo[0] - hs * 0.36, mo[1]], [mo[0] + hs * 0.36, mo[1]], ew * 0.7), F(0xfbfaf5), true); for (let i = -2; i <= 2; i++) S.poly(band([mo[0] + i * hs * 0.13, mo[1] - ew * 0.7], [mo[0] + i * hs * 0.13, mo[1] + ew * 0.7], ew * 0.14), ink, true); }
    else S.poly(band([mo[0] - hs * 0.2, mo[1] + (v.boese || zi ? -ew * 0.3 : ew * 0.1)], [mo[0] + hs * 0.2, mo[1]], ew * 0.34), ink, true);
    if (tot && (v.schaum ?? true)) for (const [du, dw, r] of [[0.1, -0.5, 0.2], [0.34, -0.62, 0.16], [-0.12, -0.66, 0.15], [0.2, -0.8, 0.13]]) { const c = H([bl + du, dw]); S.poly(kreis(c, (r * hr + kw * 0.5) * sc, (r * hr + kw * 0.5) * sc, 8), ink, true); S.poly(kreis(c, r * hs, r * hs, 8), F(0xf6fbff), true); }
    // ---- Arme und Hände (vor dem Körper), Schwert in der rechten Hand
    for (const a of arme) {
      const p0 = U(a.sh), p1 = U(a.el), p2 = U(a.ha), wt = v.ermelWeit ? 1 : 0, ef = v.ermel ?? v.top, uf = v.ermelU ?? ef;
      if (v.waffe === 'schwert' && a.s === 1 && ke < 0.6 && (v.boese || Z.zeigen > 0.5)) {
        const e2 = [p2[0] - p1[0], p2[1] - p1[1]], l = Math.hypot(...e2) || 1, dr = j > 0.3 || Z.zeigen > 0.5 ? [e2[0] / l, e2[1] / l] : [d * 0.5, -0.87], q = [p2[0] + dr[0] * 640 * sc, p2[1] + dr[1] * 640 * sc];
        fl([[glied(p2, [(p2[0] + q[0]) / 2 + dr[1] * 30 * sc, (p2[1] + q[1]) / 2 - dr[0] * 30 * sc], q, 15 * sc, 15 * sc, 5 * sc), stahl]], kw * 0.8);
        S.poly(band([p2[0] - dr[1] * 44 * sc, p2[1] + dr[0] * 44 * sc], [p2[0] + dr[1] * 44 * sc, p2[1] - dr[0] * 44 * sc], 12 * sc), F(0xd8b04a), true);
      }
      fl([[glied(p0, p1, p2, 54 * br * sc, (47 + wt * 12) * br * sc, (40 + wt * 16) * br * sc), ef]], kw * 0.85);
      if (uf !== ef) S.poly(glied(p1, [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], p2, 45 * br * sc, 42 * br * sc, 38 * br * sc), F(uf));
      fl([[kreis(p2, 44 * sc, 44 * sc, 9), v.haut, true]], kw * 0.8);
    }
  };
  const fig = {
    wurzel, zustand: Z, variante: 'menge_' + A.name, figuren: fs, nr: 0, reihen: R,
    aktualisiere() { S.beginne(); for (const i of reihenfolge) zeichne(fs[i]); S.ende(); wurzel.updateMatrixWorld(true); return fig; },
    punkte: () => Object.fromEntries(fs.map((f, i) => ['f' + i, { p: [f.px, f.py], a: 0 }])),
    gesicht() { return fig; }, pose() { return fig; },
  };
  return fig;
}
