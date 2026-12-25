// schiffe_plus.js – Schiffe und Boote im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe wesen; Fassung 2: neu gezeichnet). Film ruffyleben01.
// Alle: erstelle…(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte() }. Fahrtrichtung nach RECHTS. Ursprung (0,0): die Wasserlinie liegt bei y = −H
//   (punkte().wasser), wie in Fassung 1.
// zustand (alle Schiffe): ansicht 'seite' | 'bug' (Blick von vorn, leicht von oben: Bug, Galionsfigur groß, Deck, Masten dahinter), wiegen (Phase, rad; Rumpf schaukelt),
//   wind (Phase; Segel, Flammen, Rauch), segel 0..1 (eingerollt → gesetzt), flagge (Phase), wasser 1 | 0 (Wasserband mit Gischt VOR dem Rumpf; 0, wenn die Szene eigenes Wasser
//   davor zeichnet), wasserFarbe (Farbe dieses Bands, Standard 0x5f95b4).
//   Flying Lamb zusätzlich: heil 1, geflickt 0|1 (Blechplatten mit Nieten an Rumpf, Mast, Hals), bruch 0..1 (Kiel bricht: Bug und Heck kippen hoch, Planken splittern),
//   feuer 0..1 (Flammen auf dem Deck, Rauch, verkohlte Planken).
// punkte(): stand (Vordeck am Bug; in Bugansicht links neben der Galionsfigur), deck (Deckmitte), heck (Dach des Heckaufbaus), mast (Mastspitze Hauptmast), nest (Krähennest),
//   kopf (Sitzplatz OBEN auf der Galionsfigur), flagge, wasser — jeweils {p, a}.
// MASSSTAB: Gebaut mit Rumpflänge 2600–3400 px; EMPFOHLENER FILM-MASSSTAB 0,30 (Red Force, Sunny, Lamb, Baratie, Adel, Alvida). Die Strichstärken sind dafür ausgelegt
//   (Kontur 20 px gebaut = 6 px im Film). Ruderboot (Rumpf 2200 px) und Sabo-Boot (1700 px) bei Massstab 0,5; Fass in echter Größe bei 1,0.
// Farben: Red Force Rumpf dunkelrot 0x8a2a24, Zier Gold, Drachenkopf rot 0xc43a30; Flying Lamb Rumpf Holz 0xb98850 mit weiß-cremem Band 0xf0e6cc, Schafskopf creme, Hörner Gold;
//   Sunny Rumpf Holz 0xb88040 mit cremem Band und roter Zier, Löwenkopf gelb 0xf0c030 mit oranger Mähne, Rasen grün; Baratie Fisch rot 0xd8402e, Haus creme, Dächer grün;
//   Adelsschiff weiß-gold; Alvida-Schiff rosa 0xd870a8 mit Herzen, Entenkopf; Sabo-Boot Holz, schwarze Flagge mit Totenkopf.
import * as THREE from 'three';
import { TuschePlus as Tusche, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel } from './form2d.js';
import { satz, huelle, rot } from './wesen_plus.js';

void Tusche;
const KO = 20, KM = 13, KF = 7;                                   // Strichstärken (Außenkontur, mittlere, feine) für Film-Massstab 0,30
const holz = (h) => satz(h, { s: new THREE.Color(h).multiplyScalar(0.55).getHex(), r: new THREE.Color(h).multiplyScalar(0.82).getHex(), l: new THREE.Color(h).multiplyScalar(0.24).getHex(), g: new THREE.Color(h).lerp(new THREE.Color(0xffffff), 0.5).getHex() });
const SEGEL = satz(0xf4ecd6, { s: 0xc2b48e, r: 0xe2d8ba, l: 0x6a5c40, g: 0xffffff });
const MAST = satz(0x9a6a3a, { s: 0x5a3a1c, r: 0x7e5428, l: 0x2e1c0c, g: 0xd8a870 });
const EISEN = satz(0x5a606c, { s: 0x2c2e36, r: 0x44485a, l: 0x101216, g: 0xaab2c0 });
const BLECH = satz(0xa8b0ba, { s: 0x6a7280, r: 0x8a929e, l: 0x343a44, g: 0xe8eef4 });
const GOLD = satz(0xe8b83a, { s: 0x9a6a14, r: 0xc89a2a, l: 0x4a3006, g: 0xfff0a0 });
const CREME = satz(0xf4ecd8, { s: 0xb8ac8c, r: 0xdcd2b6, l: 0x5a5038, g: 0xffffff });
const DECK = satz(0xd8b078, { s: 0x9a7444, r: 0xc09a60, l: 0x5a3e1c, g: 0xf4dcae });
const TAU = 0x3a2a1c, SCHAUM = 0xf4fbff, SCHAUM_S = 0xb4d4e2;
const sh = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const lokal = (G, p, s) => ([u, v]) => G([p[0] + u * s, p[1] + v * s]);

/** Zeichenhelfer: balken = Linie mit Tuscherand; zweiton = Farbband im Rumpf mit Schattenstufe. */
function stift(T, k = 1) {
  const balken = (pts, w, farbe, rand = TINTE, kw = KF * 0.9 * k) => { T.linie(pts, w + 2 * kw, rand, { a: 1, e: 1 }); T.linie(pts, w, farbe, { a: 1, e: 1 }); };
  const zweiton = (ref, poly, f, d = 30) => { T.clip(ref, poly, f.s); T.clip(ref, sh(poly, -0.8 * d, 0.6 * d), f.h); };
  return { balken, zweiton };
}

/** Totenkopf (Jolly Roger). r = Schädelradius. hut = Strohhut, narben = drei Striche über einem Auge, schwerter = Säbel statt Knochen, herz = Herz auf der Stirn. */
function totenkopf(T, c, r, { hut = false, narben = false, schwerter = false, herz = false, knochen = 0xf6f2e6, dunkel = 0x17151c, rand = TINTE } = {}) {
  const kw = Math.max(4, r * 0.085), P = (u, v) => [c[0] + u * r, c[1] + v * r];
  for (const s of [-1, 1]) {
    const a = P(-1.55 * s, -1.2), b = P(1.55 * s, 0.85), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * r, (b[0] - a[0]) / l * r];
    if (schwerter) {
      T.flaeche([kapsel(mix(a, b, 0.24), b, r * 0.13, r * 0.04, 8)], { farbe: 0xdfe4ec, kontur: kw, konturFarbe: rand });
      T.flaeche([kapsel(a, mix(a, b, 0.22), r * 0.09, r * 0.09, 8), kapsel([mix(a, b, 0.24)[0] + n[0] * 0.3, mix(a, b, 0.24)[1] + n[1] * 0.3], [mix(a, b, 0.24)[0] - n[0] * 0.3, mix(a, b, 0.24)[1] - n[1] * 0.3], r * 0.07, r * 0.07, 6)], { farbe: 0xd8a83a, kontur: kw, konturFarbe: rand });
    } else {
      const kn = []; for (const e of [a, b]) for (const d of [-1, 1]) kn.push(ellipse(e[0] + n[0] * 0.17 * d, e[1] + n[1] * 0.17 * d, r * 0.2, r * 0.2, 0, 14));
      T.flaeche([kapsel(a, b, r * 0.15, r * 0.15, 8), ...kn], { farbe: knochen, kontur: kw, konturFarbe: rand });
    }
  }
  T.flaeche([ellipse(c[0], c[1] + r * 0.12, r, r * 0.9, 0, 28), kurve([P(-0.58, -0.2), P(0.58, -0.2), P(0.5, -0.98), P(-0.5, -0.98)])], { farbe: knochen, kontur: kw, konturFarbe: rand });
  for (const s of [-1, 1]) T._poly(ellipse(c[0] + s * r * 0.42, c[1] + r * 0.1, r * 0.27, r * 0.31, s * 0.2, 18), dunkel);
  T._poly([P(0, -0.12), P(-0.11, -0.36), P(0.11, -0.36)], dunkel);
  T.linie([P(-0.42, -0.62), P(0.42, -0.62)], kw * 0.8, dunkel, { a: 1, e: 1 }); for (const u of [-0.28, -0.1, 0.1, 0.28]) T.linie([P(u, -0.44), P(u, -0.84)], kw * 0.7, dunkel, { a: 1, e: 1 });
  if (narben) for (const d of [-0.16, 0, 0.16]) T.linie([P(0.3 + d, 0.62), P(0.5 + d, -0.2)], kw * 1.1, 0xb02a24, { a: 0.6, e: 0.6 });
  if (herz) T.flaeche([kurve([P(0, 0.5), P(-0.22, 0.78), P(-0.12, 0.92), P(0, 0.8), P(0.12, 0.92), P(0.22, 0.78)])], { farbe: 0xe03a6a, kontur: kw * 0.6, konturFarbe: rand });
  if (hut) {
    const kr = T.flaeche([kurve([P(-0.95, 0.62), P(-0.84, 1.22), P(0, 1.5), P(0.84, 1.22), P(0.95, 0.62)])], { farbe: 0xf2c84a, kontur: kw, konturFarbe: rand });
    T.clip(kr, [P(-1.2, 0.6), P(1.2, 0.6), P(1.2, 0.92), P(-1.2, 0.92)], 0xd03028);
    T.flaeche([ellipse(c[0], c[1] + r * 0.62, r * 1.6, r * 0.3, 0, 28)], { farbe: 0xf2c84a, kontur: kw, konturFarbe: rand });
    T.linie([P(-1.3, 0.6), P(0, 0.48), P(1.3, 0.6)], kw * 0.6, 0xa87a1a, { a: 0.3, e: 0.3 });
  }
}
/** Zeichen der Weltregierung: Kreuz mit fünf Kreisen. */
function weltZeichen(T, c, r, farbe = 0x2a3f8a) {
  T.linie([[c[0] - r, c[1]], [c[0] + r, c[1]]], r * 0.16, farbe, { a: 1, e: 1 }); T.linie([[c[0], c[1] - r], [c[0], c[1] + r]], r * 0.16, farbe, { a: 1, e: 1 });
  for (const [u, v, q] of [[0, 0, 0.36], [1, 0, 0.24], [-1, 0, 0.24], [0, 1, 0.24], [0, -1, 0.24]]) { T._poly(ellipse(c[0] + u * r, c[1] + v * r, r * q, r * q, 0, 18), farbe); T._poly(ellipse(c[0] + u * r, c[1] + v * r, r * q * 0.5, r * q * 0.5, 0, 14), 0xf6f4ee); }
}
const herzForm = (c, s) => kurve([[c[0], c[1] - s * 1.15], [c[0] - s * 1.2, c[1] + s * 0.15], [c[0] - s * 0.75, c[1] + s * 0.95], [c[0], c[1] + s * 0.45], [c[0] + s * 0.75, c[1] + s * 0.95], [c[0] + s * 1.2, c[1] + s * 0.15]]);

/** Wehende Flagge an der Stange (a = Mitte der Stangenseite). */
function flagge(T, a, { laenge = 330, hoch = 210, ph = 0, farbe = satz(0x1c1a22, { s: 0x0c0a10, r: 0x2a2832, l: 0x000000 }), zeichen, k = 1 } = {}) {
  const wy = (u) => Math.sin(u * 5.5 - ph) * 24 * u, top = [], bot = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; top.push([a[0] + u * laenge, a[1] + hoch / 2 + wy(u)]); bot.push([a[0] + u * laenge, a[1] - hoch / 2 + wy(u) - 14 * u]); }
  const f = T.form([[...top, ...bot.reverse()]], farbe, { kontur: KM * k, d: 14 * k, schraff: false });
  for (const u of [0.3, 0.64]) T.linie([[a[0] + u * laenge, a[1] + hoch / 2 + wy(u) - 16], [a[0] + u * laenge + 16, a[1] - hoch / 2 + wy(u) + 16]], KF * 1.6 * k, farbe.s, { ref: f, a: 0.2, e: 0.2 });
  if (zeichen) zeichen(T, [a[0] + laenge * 0.48, a[1] + wy(0.48) - 4], hoch * 0.25);
}

/** Rahsegel: hängt an der Rah (yT), wölbt sich im Wind, Falten, Nähte, Zeichen. vorn = Ansicht von vorn (symmetrisch gewölbt). */
function segelBau(T, G, mx, yT, br, ho, anteil, wind, farbe, zeichen, vorn = false, k = 1) {
  const { balken } = stift(T, k);
  if (anteil < 0.15) {
    T.form([kapsel(G([mx - br / 2, yT - 34 * k]), G([mx + br / 2, yT - 34 * k]), 46 * k, 46 * k, 8)], farbe, { kontur: KM * k, d: 16 * k, schraff: false });
    for (let i = 1; i < 7; i++) { const x = mx - br / 2 + i * br / 7; T.linie([G([x, yT + 16 * k]), G([x + 10, yT - 84 * k])], KF * 1.4 * k, TAU, { a: 1, e: 1 }); }
    balken([G([mx - br / 2 - 60 * k, yT + 8]), G([mx + br / 2 + 60 * k, yT + 8])], 26 * k, MAST.h); return;
  }
  const h = ho * anteil, b = br * (0.11 + 0.03 * Math.sin(wind)), off = (v) => (vorn ? 0 : b * Math.sin(v * 1.45));
  const P = (w, v) => [mx + (w - 0.5) * br * (1 + (vorn ? 0.13 : 0.05) * Math.sin(v * Math.PI)) + off(v), yT - v * h];
  const pts = [];
  for (let i = 0; i <= 8; i++) pts.push(P(i / 8, 0));
  for (let i = 1; i <= 8; i++) pts.push(P(1, i / 8));
  for (let i = 1; i <= 12; i++) { const w = 1 - i / 12, p = P(w, 1); pts.push([p[0], p[1] + Math.sin(w * Math.PI) * h * 0.1 + Math.sin(w * 12 + wind) * 6 * k]); }
  for (let i = 1; i < 8; i++) pts.push(P(0, 1 - i / 8));
  const ref = T.form([pts.map(G)], farbe, { kontur: KO * 0.8 * k, d: 44 * k });
  for (const w of [0.15, 0.36, 0.6, 0.82]) T.falte(ref, [P(w, 0.02), P(w + 0.02, 0.42), P(w - 0.012, 0.96)].map(G), 30 * k, farbe);
  for (const v of [0.3, 0.64]) T.linie(Array.from({ length: 7 }, (_, i) => P(i / 6, v)).map(G), KF * k, farbe.l, { ref, a: 0.6, e: 0.6 });
  for (let i = 0; i <= 8; i++) { const p = G(P(i / 8, 0.3)); T.linie([[p[0], p[1] + 14 * k], [p[0] + 4 * k, p[1] - 30 * k]], KF * 0.9 * k, farbe.l, { ref, a: 1, e: 0.4 }); }
  if (zeichen && anteil > 0.6) zeichen(T, G(P(0.5, 0.54)), Math.min(br, h) * 0.25);
  balken([G([mx - br / 2 - 60 * k, yT + 8 * k]), G([mx + br / 2 + 60 * k, yT + 8 * k])], 28 * k, MAST.h, TINTE, KF * 0.9 * k);
  for (let i = 0; i <= 6; i++) { const x = mx - br / 2 + i * br / 6; T.linie([G([x - 6 * k, yT + 26 * k]), G([x + 6 * k, yT - 14 * k])], KF * 1.3 * k, TAU, { a: 1, e: 1 }); }
}

/** Mast mit Wanten, Krähennest, Rah, Segel, Flagge. b = Fußpunkt, gibt Punkte zurück. sp = halbe Wantenbreite, fy(x) = Höhe der Wantenfüße. */
function mastBau(T, G, m, Z, b, sp, fy, vorn = false, k = 1) {
  const x = b[0], yb = b[1], yt = yb + m.h * k, w0 = (m.dick ?? 30) * k, w1 = w0 * 0.62, yw = yb + m.h * k * 0.82;
  if (m.wanten !== false) for (const s of [-1, 1]) {
    const f = [0, 1, 2].map((i) => [x + s * (sp - i * 64 * k), fy(x + s * (sp - i * 64 * k))]);
    for (let j = 0; j < 9; j++) { const t = 0.22 + j * 0.086; T.linie([G(mix([x, yw], f[0], t)), G(mix([x, yw], f[2], t))], KF * 0.9 * k, TAU, { a: 1, e: 1 }); }
    for (const q of f) T.linie([G([x, yw]), G(q)], KF * 1.4 * k, TAU, { a: 1, e: 1 });
  }
  const mr = T.form([[[x - w0, yb], [x + w0, yb], [x + w1, yt], [x - w1, yt]].map(G)], MAST, { kontur: KM * k, d: 16 * k, schraff: false });
  for (let y = yb + 260 * k; y < yt - 100 * k; y += 380 * k) T.linie([G([x - w0, y]), G([x + w0, y])], KF * 2 * k, MAST.l, { ref: mr, a: 1, e: 1 });
  if (Z.geflickt > 0 && m.haupt) T.form([[[x - w0 - 8, yb + 420], [x + w0 + 8, yb + 426], [x + w0 + 4, yb + 560], [x - w0 - 6, yb + 552]].map(G)], BLECH, { kontur: KM * 0.8, d: 8, schraff: false });
  if (m.segel) { const [br, ho, y0, f] = m.segel; segelBau(T, G, x, yb + (y0 + ho) * k, br * k, ho * k, Z.segel, Z.wind + m.x * 0.01, f ?? SEGEL, m.zeichen, vorn, k); }
  if (m.nest !== false) {
    const yn = yb + m.h * k * 0.84, nr = T.form([[[x - 64 * k, yn], [x + 64 * k, yn], [x + 96 * k, yn + 100 * k], [x - 96 * k, yn + 100 * k]].map(G)], MAST, { kontur: KM * k, d: 14 * k, schraff: false });
    for (const u of [-0.5, 0, 0.5]) T.linie([G([x + u * 64 * k, yn]), G([x + u * 96 * k, yn + 100 * k])], KF * k, MAST.l, { ref: nr, a: 1, e: 1 });
    stift(T, k).balken([G([x - 104 * k, yn + 104 * k]), G([x + 104 * k, yn + 104 * k])], 16 * k, MAST.g);
  }
  if (m.flagge) {
    const hoch = (m.flagge.hoch ?? 210) * k; T.linie([G([x, yt - 20 * k]), G([x, yt + hoch + 60 * k])], 16 * k, TINTE, { a: 1, e: 1 });
    flagge(T, G([x + 6 * k, yt + 40 * k + hoch / 2]), { ...m.flagge, laenge: (m.flagge.laenge ?? 330) * k, hoch, ph: Z.flagge + Z.wind, k });
    T.flaeche([ellipse(...G([x, yt + hoch + 66 * k]), 16 * k, 16 * k, 0, 14)], { farbe: GOLD.h, kontur: KF * k });
  }
  return { top: G([x, yt]), nest: G([x, yb + m.h * k * 0.84 + 104 * k]), flagge: G([x + 160 * k, yt + 150 * k]) };
}

/** Maße des Rumpfs in der Seitenansicht (y ab Wasserlinie). */
function geo(S) {
  const { L, F } = S, bR = S.bug ?? 260, sR = S.heck ?? 220, KB = -110, ue = S.ueber ?? 130;
  const u = (x) => x / (L / 2), sheer = (x) => F + bR * Math.max(0, u(x)) ** 2.4 + sR * Math.max(0, -u(x)) ** 2.4;
  const xb = (t) => L / 2 + ue - (330 + ue) * (1 - t) ** (S.bauch ?? 2.6), xs = (t) => -L / 2 + 190 * (1 - t) ** 2 - 70 * t;
  const YB = sheer(xb(1)), YS = sheer(xs(1)), spant = (x, q) => KB + (sheer(x) - KB) * q;
  const poly = (xa = -1e9, xe = 1e9, zk = 0) => {
    const X0 = Math.max(xa, xs(1)), X1 = Math.min(xe, xb(1)), p = [];
    for (let i = 0; i <= 40; i++) { const x = X0 + (X1 - X0) * i / 40; p.push([x, sheer(x)]); }
    if (xe > 1e8) for (let i = 1; i <= 14; i++) { const t = 1 - i / 14; p.push([xb(t), KB + t * (YB - KB)]); }
    else for (let i = 1; i <= 7; i++) { const q = 1 - i / 7; p.push([xe + (i % 2 ? -zk : zk * 0.5), KB + q * (sheer(xe) - KB)]); }
    if (xa < -1e8) for (let i = 0; i < 12; i++) { const t = i / 12; p.push([xs(t), KB + t * (YS - KB)]); }
    else for (let i = 0; i < 7; i++) { const q = i / 7; p.push([xa + (i % 2 ? zk : -zk * 0.5), KB + q * (sheer(xa) - KB)]); }
    return p;
  };
  return { sheer, xb, xs, KB, YB, YS, spant, poly };
}
const flamme = (T, c, hh, ph, k = 1) => {
  const w = (46 + hh * 0.16), z = Math.sin(ph) * hh * 0.12;
  T.flaeche([kurve([[c[0] - w, c[1]], [c[0] - w * 0.9, c[1] + hh * 0.4], [c[0] - w * 0.3 + z, c[1] + hh * 0.72], [c[0] + z * 1.6, c[1] + hh], [c[0] + w * 0.5 + z, c[1] + hh * 0.6], [c[0] + w, c[1] + hh * 0.3], [c[0] + w * 0.9, c[1]]])], { farbe: 0xe8501c, kontur: KM * 0.8 * k, konturFarbe: 0x5a1206 });
  T._poly(kurve([[c[0] - w * 0.62, c[1]], [c[0] - w * 0.5, c[1] + hh * 0.36], [c[0] + z, c[1] + hh * 0.74], [c[0] + w * 0.5, c[1] + hh * 0.3], [c[0] + w * 0.6, c[1]]]), 0xf89a22);
  T._poly(kurve([[c[0] - w * 0.3, c[1]], [c[0] - w * 0.2, c[1] + hh * 0.26], [c[0] + z * 0.5, c[1] + hh * 0.48], [c[0] + w * 0.26, c[1] + hh * 0.2], [c[0] + w * 0.3, c[1]]]), 0xffe060);
};

/** Seitenansicht (oder eine Hälfte davon: xa..xe für den Bruch). Gibt Punkte zurück. */
function seite(T, Z, S, G, xa = -1e9, xe = 1e9) {
  const g = geo(S), { L, F } = S, { sheer, xb, xs, KB, YB, YS, spant } = g, { balken, zweiton } = stift(T), drin = (x) => x >= xa && x <= xe;
  const heckDa = xa < -1e8, bugDa = xe > 1e8, SC = S.SC ?? 0, FC = S.FC ?? 0, xH = -L * 0.2, xV = L * 0.27, zier = S.zier ?? GOLD, pt = {};
  const oben = (x) => sheer(x) + (x < xH ? SC : x > xV ? FC : 0);
  if (heckDa) T.form([[[xs(0) + 40, KB + 20], [xs(0) - 170, KB + 10], [xs(0.42) - 150, KB + 0.42 * (YS - KB)], [xs(0.42) + 20, KB + 0.42 * (YS - KB)]].map(G)], S.hull, { kontur: KM, d: 12, schraff: false });
  // Stage (Taue zwischen den Mastspitzen, zum Bug und zum Heck) – hinter allem
  const ms = S.masten.filter((m) => drin(m.x)).sort((a, b) => a.x - b.x), fuss = (m) => [m.x, m.fuss ?? sheer(m.x) - 30], spitze = (m) => [m.x, fuss(m)[1] + m.h * 0.84];
  if (ms.length && !S.ohneStage) {
    const kette = [...(heckDa ? [[xs(1) + 30, YS + SC]] : []), ...ms.map(spitze), ...(bugDa ? [[xb(1) - 30, YB + FC * 0.5]] : [])];
    for (let i = 1; i < kette.length; i++) T.linie([G(kette[i - 1]), G(mix(kette[i - 1], kette[i], 0.5).map((v, j) => v - (j ? 40 : 0))), G(kette[i])], KF * 1.2, TAU, { a: 1, e: 1 });
  }
  for (const m of ms) { const r = mastBau(T, G, m, Z, fuss(m), m.h * 0.2 + 130, (x) => oben(x) + 20); if (m.haupt || !pt.mast) { pt.mast = { p: r.top, a: 0 }; pt.nest = { p: r.nest, a: 0 }; pt.flagge = { p: r.flagge, a: 0 }; } }
  if (S.hinter) S.hinter(T, Z, S, G, g, drin);
  // Rumpf
  const hu = T.form([g.poly(xa, xe, 46).map(G)], S.hull, { kontur: KO, d: 46 });
  const lin = (q, x0 = -L / 2 - 140, x1 = L / 2 + 240, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / n; return G([x, spant(x, q)]); });
  const bandPoly = (q0, q1) => [...lin(q0), ...lin(q1).reverse()];
  for (const q of [0.1, 0.3, 0.4, 0.5, 0.6]) T.linie(lin(q, undefined, undefined, 10), KF, S.hull.l, { ref: hu, a: 1, e: 1, n: 5 });
  for (let i = 0; i < 16; i++) { const x = -L * 0.44 + ((i * 577) % 1000) / 1000 * L * 0.9, q = [0.1, 0.3, 0.4, 0.5][i % 4]; T.linie([G([x, spant(x, q)]), G([x, spant(x, q + 0.1)])], KF, S.hull.l, { ref: hu, a: 1, e: 1 }); }
  if (S.unten) zweiton(hu, bandPoly(-0.3, 0.2), S.unten, 30);
  if (S.band) { zweiton(hu, bandPoly(0.7, 1.3), S.band, 30); for (const q of [0.8, 0.9]) T.linie(lin(q, undefined, undefined, 10), KF, S.band.l, { ref: hu, a: 1, e: 1, n: 5 }); }
  if (S.muster) S.muster(T, hu, G, g, drin);
  for (const q of [0.2, 0.7]) T.linie(lin(q, undefined, undefined, 10), KF * 2.4, (S.leiste ?? S.hull).l, { ref: hu, a: 1, e: 1, n: 5 });
  T.linie(lin(0.94, -L / 2, L * 0.15, 8), 14, (S.band ?? S.hull).g, { ref: hu, a: 0.2, e: 0.2, n: 5 });
  if (Z.feuer > 0.02) for (const [x, q, r] of [[-700, 0.55, 190], [-200, 0.75, 150], [300, 0.6, 210], [820, 0.7, 150]]) T.clip(hu, ellipse(...G([x, spant(x, q)]), r * 1.5, r * 0.6, 0.1, 18), 0x1a120e, { alpha: 0.5 * Math.min(1, Z.feuer * 1.5) });
  const nL = S.luken ?? 0;
  for (let i = 0; i < nL; i++) {
    const x = -L * 0.34 + i * (L * 0.64) / Math.max(1, nL - 1); if (!drin(x)) continue; const c = G([x, spant(x, 0.48)]);
    if (S.lukenArt === 'rund') { T.flaeche([ellipse(c[0], c[1], 46, 46, 0, 20)], { farbe: 0x8fc4dc, kontur: 14, konturFarbe: zier.l }); T._poly(ellipse(c[0] - 14, c[1] + 14, 14, 10, 0.6, 10), 0xe8f6ff); }
    else { T.flaeche([[[c[0] - 54, c[1] - 50], [c[0] + 54, c[1] - 50], [c[0] + 54, c[1] + 50], [c[0] - 54, c[1] + 50]]], { farbe: 0x241a1c, kontur: 12, konturFarbe: zier.h }); if (S.kanonen) { T.flaeche([ellipse(c[0] + 8, c[1], 36, 36, 0, 16)], { farbe: EISEN.h, kontur: 8 }); T._poly(ellipse(c[0] + 14, c[1], 17, 17, 0, 12), 0x0a0a0c); } }
  }
  if (Z.geflickt > 0) for (const [x, q, dr] of [[-760, 0.44, 0.06], [-330, 0.3, -0.05], [330, 0.5, 0.04], [760, 0.34, -0.07], [60, 0.82, 0.03]]) {
    if (!drin(x)) continue; const c = [x, spant(x, q)], Q = ([u, v]) => { const r = rot([u, v], dr); return G([c[0] + r[0], c[1] + r[1]]); };
    T.form([[[-110, -70], [110, -70], [110, 70], [-110, 70]].map(Q)], BLECH, { kontur: KM, d: 12, schraff: false });
    for (const [u, v] of [[-84, -46], [84, -46], [84, 46], [-84, 46], [0, -48], [0, 48]]) T._poly(ellipse(...Q([u, v]), 9, 9, 0, 8), BLECH.l);
  }
  // Aufbauten: Heck und Vordeck
  const aufbau = (x0, x1, h0, h1, f, nF, rund) => {
    const top = (x) => sheer(x) + h0 + (h1 - h0) * (x - x0) / (x1 - x0), bas = Array.from({ length: 9 }, (_, i) => { const x = x0 + (x1 - x0) * i / 8; return [x, sheer(x) - 6]; });
    const r = T.form([[...bas, [x1, top(x1)], [x0 - (x0 < 0 ? 40 : 0), top(x0)]].map(G)], f, { kontur: KO, d: 34 });
    for (const q of [0.34, 0.68]) T.linie([x0 - 40, (x0 + x1) / 2, x1].map((x) => G([x, sheer(x) + (top(x) - sheer(x)) * q])), KF, f.l, { ref: r, a: 1, e: 1 });
    for (let i = 0; i < nF; i++) {
      const x = x0 + (x1 - x0) * (i + 0.7) / (nF + 0.4), y = sheer(x) + (top(x) - sheer(x)) * 0.5, c = G([x, y]), w = 60, hh = Math.min(96, (top(x) - sheer(x)) * 0.3);
      if (rund) { T.flaeche([ellipse(c[0], c[1], 50, 50, 0, 18)], { farbe: 0x8fc4dc, kontur: 14, konturFarbe: zier.l }); T._poly(ellipse(c[0] - 14, c[1] + 14, 14, 10, 0.6, 10), 0xe8f6ff); continue; }
      T.flaeche([kurve([[c[0] - w, c[1] - hh, 1], [c[0] + w, c[1] - hh, 1], [c[0] + w, c[1] + hh * 0.5], [c[0], c[1] + hh * 1.1], [c[0] - w, c[1] + hh * 0.5]])], { farbe: 0xffe08a, kontur: 14, konturFarbe: zier.l });
      T.linie([[c[0], c[1] - hh], [c[0], c[1] + hh * 1.05]], KF * 1.2, zier.l, { a: 1, e: 1 }); T.linie([[c[0] - w, c[1] - hh * 0.1], [c[0] + w, c[1] - hh * 0.1]], KF * 1.2, zier.l, { a: 1, e: 1 });
    }
    balken([x0 - 40, (x0 + x1) / 2, x1 + 10].map((x) => G([x, top(x)])), 26, zier.h);
    for (let x = x0 + 30; x < x1 - 10; x += 96) T.linie([G([x, top(x) + 10]), G([x, top(x) + 118])], 15, zier.l, { a: 1, e: 1 });
    balken([x0 - 30, x1].map((x) => G([x, top(x) + 122])), 16, zier.h);
  };
  if (S.vorAufbau) S.vorAufbau(T, Z, S, G, g, drin);
  if (SC && heckDa) {
    aufbau(xs(1) - 10, xH, SC * 1.1, SC, S.aufbau ?? S.hull, S.fenster ?? 3, false);
    const lp = [xs(1) - 30, YS + SC * 1.1]; T.linie([G(lp), G([lp[0] - 30, lp[1] + 190])], 12, TINTE, { a: 1, e: 1 });
    T.flaeche([kurve([[lp[0] - 62, lp[1] + 190], [lp[0], lp[1] + 190], [lp[0] + 6, lp[1] + 286], [lp[0] - 30, lp[1] + 318], [lp[0] - 66, lp[1] + 286]].map(G))], { farbe: 0xffd860, kontur: KM, konturFarbe: 0x3a2a10 });
  }
  if (FC && bugDa) aufbau(xV, xb(1) - 130, FC, FC, S.aufbau ?? S.hull, S.fensterVorn ?? 1, true);
  // Reling mittschiffs und Schandeckel
  for (let x = Math.max(xH, xa) + 50; x < Math.min(xV, xe) - 10; x += 100) T.linie([G([x, sheer(x)]), G([x, sheer(x) + 132])], 15, zier.l, { a: 1, e: 1 });
  if (Math.min(xV, xe) - Math.max(xH, xa) > 200) balken([Math.max(xH, xa), (Math.max(xH, xa) + Math.min(xV, xe)) / 2, Math.min(xV, xe)].map((x) => G([x, sheer(x) + 136])), 16, zier.h);
  { const x0 = Math.max(xa, xs(1) - 6), x1 = Math.min(xe, xb(1) + 6); balken(Array.from({ length: 9 }, (_, i) => { const x = x0 + (x1 - x0) * i / 8; return G([x, sheer(x)]); }), 26, zier.h); }
  if (S.extra) S.extra(T, Z, S, G, g, drin);
  if (Z.feuer > 0.02) {
    for (let i = 0; i < 12; i++) { const x = -L * 0.44 + i * L * 0.078 + (i % 3) * 30; if (!drin(x)) continue; flamme(T, G([x, oben(x) + 10]), (170 + (i * 97 % 5) * 70) * Z.feuer + Math.sin(Z.wind * 3 + i) * 24, Z.wind * 3 + i * 1.7); }
    for (let i = 0; i < 5; i++) {
      const x = -L * 0.3 + i * L * 0.16; if (!drin(x)) continue; const st = 0.5 + ((Z.wind * 0.4 + i * 0.37) % 1), c = G([x + st * 260, oben(x) + 420 + st * 520 + i % 2 * 160]), r = (90 + st * 80) * Math.min(1, Z.feuer * 1.4);
      T.flaeche([[-0.9, 0, 1], [0, 0.5, 1.1], [0.9, 0.1, 0.9], [0.2, -0.5, 0.9], [-0.5, -0.5, 0.8], [1.5, 0.7, 0.6]].map(([u, v, q]) => ellipse(c[0] + u * r, c[1] + v * r, r * q, r * q * 0.86, 0, 16)), { farbe: 0x5a5560, kontur: KM, schatten: 0x38343e, d: 22, schraff: false });
    }
  }
  if (bugDa && S.kopf) { const kp = [xb(1) - 10, YB - 10], s = S.kopfGr ?? 2; pt.kopf = { p: S.kopf(T, lokal(G, kp, s), Z) ?? G(kp), a: 0 }; }
  if (bugDa) pt.stand = { p: G([xb(1) - 300, sheer(xb(1) - 300) + FC + 14]), a: 0 };
  if (drin(0)) pt.deck = { p: G([0, F + 12]), a: 0 };
  if (heckDa) pt.heck = { p: G([-L * 0.36, sheer(-L * 0.36) + SC * 1.05 + 14]), a: 0 };
  return pt;
}

/** Wasserband mit Gischt vor dem Rumpf. W = Abbildung ohne Schaukeln. */
function wasserBand(T, Z, W, x0, x1, bugX, k = 1) {
  if (!(Z.wasser > 0)) return;
  const top = [], n = 28; for (let i = 0; i <= n; i++) { const x = x0 - 500 * k + (x1 - x0 + 1000 * k) * i / n; top.push(W([x, 4 * k + Math.sin(x * 0.006 / k + Z.wiegen * 1.3) * 14 * k])); }
  T._poly([...top, W([x1 + 500 * k, -330 * k]), W([x0 - 500 * k, -330 * k])], Z.wasserFarbe ?? 0x5f95b4);
  const lumps = []; for (let x = x0 + 60 * k; x < x1 - 40 * k; x += 235 * k) lumps.push(ellipse(...W([x, 6 * k + Math.sin(x * 0.01 + Z.wiegen) * 8 * k]), 150 * k, (30 + (Math.round(x) % 3) * 8) * k, 0, 16));
  if (bugX != null) lumps.push(ellipse(...W([bugX - 60 * k, 30 * k]), 210 * k, 70 * k, 0.12, 18), ellipse(...W([bugX + 120 * k, 14 * k]), 150 * k, 44 * k, 0, 16), ellipse(...W([bugX - 250 * k, 16 * k]), 170 * k, 50 * k, 0, 16));
  if (lumps.length) T.flaeche(lumps, { farbe: SCHAUM, kontur: KM * 0.8 * k, schatten: SCHAUM_S, d: 16 * k, schraff: false });
}

/** Ansicht von vorn, leicht von oben: Masten/Segel hinten, breiter Mittelrumpf, Vordeck, Bug mit Steven und Planken, Galionsfigur von vorn, Bugwelle. */
function bugSicht(T, Z, S, G, W) {
  const { balken, zweiton } = stift(T), { L, F } = S, b = S.breite ?? L * 0.2, bR = S.bug ?? 260, FC = S.FC ?? 0, SC = S.SC ?? 0, zier = S.zier ?? GOLD, pt = {};
  const YT = F + bR * 0.8 + FC * 0.6, dip = 130, B2 = b * 1.2, YM = F + 60;
  // Masten von hinten nach vorn
  const ms = [...S.masten].sort((a, c) => a.x - c.x);
  ms.forEach((m, i) => {
    const fd = ms.length > 1 ? 0.76 + 0.24 * i / (ms.length - 1) : 1, x = (ms.length > 1 ? (i - (ms.length - 1) / 2) * -90 : 0), yb = m.fuss != null ? m.fuss * 0.9 : YM - 40 + (1 - fd) * 260;
    const r = mastBau(T, G, m, Z, [x, yb], B2 * 0.92 * fd, () => YM + 20, true, fd);
    if (m.haupt || !pt.mast) { pt.mast = { p: r.top, a: 0 }; pt.nest = { p: r.nest, a: 0 }; pt.flagge = { p: r.flagge, a: 0 }; }
  });
  if (S.bugHinter) S.bugHinter(T, Z, S, G, { b, B2, YM, YT });
  // Heckaufbau: Kajütenwand mit Tür und Fenstern (schaut über dem Mittelschiff hervor)
  if (SC) {
    const w = B2 * 0.8, y0 = YM - 20, y1 = YM + SC * 0.9, f = S.aufbau ?? S.hull, r = T.form([[[-w, y0], [w, y0], [w, y1], [-w, y1]].map(G)], f, { kontur: KM, d: 22 });
    T.linie([G([-w, (y0 + y1) / 2]), G([w, (y0 + y1) / 2])], KF, f.l, { ref: r, a: 1, e: 1 });
    T.flaeche([kurve([[-70, y0 + 10, 1], [70, y0 + 10, 1], [70, y1 - 110], [0, y1 - 60], [-70, y1 - 110]].map(G))], { farbe: holz(0x6a4424).h, kontur: 12, konturFarbe: zier.l }); T._poly(ellipse(...G([0, y1 - 150]), 26, 26, 0, 14), 0x8fc4dc);
    for (const s of [-1, 1]) T.flaeche([ellipse(...G([s * w * 0.6, (y0 + y1) / 2 + 20]), 44, 44, 0, 16)], { farbe: 0xffe08a, kontur: 12, konturFarbe: zier.l });
    balken([G([-w - 30, y1]), G([w + 30, y1])], 24, zier.h);
  }
  // Mittelschiff (breiter, dahinter, dunkler)
  const fern = satz(S.hull.r, { s: S.hull.s, r: S.hull.s, l: S.hull.l, g: S.hull.h });
  const mi = T.form([kurve([[-B2, YM, 1], [B2, YM, 1], [B2 * 0.95, F * 0.4], [B2 * 0.68, 0], [b * 0.3, -90], [-b * 0.3, -90], [-B2 * 0.68, 0], [-B2 * 0.95, F * 0.4]]).map(G)], fern, { kontur: KO, d: 30 });
  for (const q of [0.25, 0.5, 0.75]) T.linie([G([-B2, YM * q]), G([B2, YM * q])], KF, fern.l, { ref: mi, a: 1, e: 1 });
  for (let i = -6; i <= 6; i++) T.linie([G([i * B2 / 6.4, YM]), G([i * B2 / 6.4, YM + 120])], 13, zier.l, { a: 1, e: 1 });
  balken([G([-B2 - 10, YM]), G([B2 + 10, YM])], 22, zier.h); balken([G([-B2, YM + 124]), G([B2, YM + 124])], 14, zier.h);
  if (S.bugMitte) S.bugMitte(T, Z, S, G, { b, B2, YM, YT });
  // Vordeck (von oben sichtbar)
  const bogen = [[-b, YT], [-b * 0.6, YT - dip * 0.62], [0, YT - dip], [b * 0.6, YT - dip * 0.62], [b, YT]];
  const dk = T.form([kurve([[-b, YT, 1], [-b * 0.6, YT + 40], [0, YT + 52], [b * 0.6, YT + 40], [b, YT, 1], [b * 0.6, YT - dip * 0.62], [0, YT - dip], [-b * 0.6, YT - dip * 0.62]]).map(G)], S.deckF ?? DECK, { kontur: KM, d: 18, schraff: false });
  for (let i = -4; i <= 4; i++) T.linie([G([i * b / 4.6, YT + 60]), G([i * b / 5.6, YT - dip - 10])], KF, (S.deckF ?? DECK).l, { ref: dk, a: 1, e: 1 });
  for (let i = -5; i <= 5; i++) { const x = i * b / 5.4, y = YT + 44 - Math.abs(i) * 8; T.linie([G([x, y]), G([x, y + 96])], 13, zier.l, { a: 1, e: 1 }); }
  balken([[-b, YT + 100], [-b * 0.5, YT + 138], [0, YT + 150], [b * 0.5, YT + 138], [b, YT + 100]].map(G), 14, zier.h);
  // Bug
  const bu = T.form([kurve([[-b, YT, 1], ...bogen.slice(1, 4), [b, YT, 1], [b * 0.97, F * 0.62], [b * 0.72, F * 0.14], [b * 0.27, -70], [0, -112], [-b * 0.27, -70], [-b * 0.72, F * 0.14], [-b * 0.97, F * 0.62]]).map(G)], S.hull, { kontur: KO, d: 44 });
  const yq = (q) => -112 + q * (YT - dip + 112), planke = (q, s) => [[0, yq(q)], [s * b * 0.5, yq(q) + (dip * q + 30) * 0.5], [s * b * 1.06, yq(q) + dip * q + 30]].map(G);
  const feld = (q0, q1) => [...planke(q0, -1).reverse(), ...planke(q0, 1).slice(1), ...planke(q1, 1).reverse(), ...planke(q1, -1).slice(1)];
  for (const q of [0.12, 0.32, 0.42, 0.52, 0.62]) for (const s of [-1, 1]) T.linie(planke(q, s), KF, S.hull.l, { ref: bu, a: 1, e: 1 });
  if (S.unten) zweiton(bu, feld(-0.4, 0.22), S.unten, 28);
  if (S.band) { zweiton(bu, feld(0.72, 1.5), S.band, 28); for (const q of [0.82, 0.92]) for (const s of [-1, 1]) T.linie(planke(q, s), KF, S.band.l, { ref: bu, a: 1, e: 1 }); }
  for (const q of [0.22, 0.72]) for (const s of [-1, 1]) T.linie(planke(q, s), KF * 2.4, (S.leiste ?? S.hull).l, { ref: bu, a: 1, e: 1 });
  if (S.bugMuster) S.bugMuster(T, bu, G, { b, YT, dip });
  for (const s of [-1, 1]) T._poly(ellipse(...G([s * b * 0.42, YT - dip * 0.62 - 150]), 34, 24, 0, 14), 0x1a1214);
  { const a = G([b * 0.42, YT - dip * 0.62 - 150]); balken([a, [a[0] + 6, a[1] - 190]], 22, EISEN.h); balken([[a[0] - 74, a[1] - 150], [a[0] - 40, a[1] - 206], [a[0] + 6, a[1] - 220], [a[0] + 52, a[1] - 206], [a[0] + 86, a[1] - 150]], 20, EISEN.h); balken([[a[0] - 40, a[1] - 40], [a[0] + 52, a[1] - 40]], 16, EISEN.h); }
  balken([G([0, YT - dip + 6]), G([0, -100])], 46, (S.leiste ?? S.hull).s);
  balken(kurve(bogen, false, 5).map(G), 28, zier.h);
  if (S.kopfVorn) { const kp = [0, YT - dip + 10]; pt.kopf = { p: S.kopfVorn(T, lokal(G, kp, (S.kopfGr ?? 2) * 1.05), Z) ?? G(kp), a: 0 }; }
  // Bugwelle und Wasser
  if (Z.wasser > 0) {
    const top = []; for (let i = 0; i <= 24; i++) { const x = -B2 * 2 + B2 * 4 * i / 24; top.push(W([x, 4 + Math.sin(x * 0.006 + Z.wiegen * 1.3) * 14])); }
    T._poly([...top, W([B2 * 2, -330]), W([-B2 * 2, -330])], Z.wasserFarbe ?? 0x5f95b4);
  }
  const wl = [ellipse(...W([0, 0]), 200, 80, 0, 18)]; for (const s of [-1, 1]) for (const [x, y, rx, ry] of [[230, 34, 200, 64], [470, 56, 190, 56], [700, 50, 170, 44], [900, 26, 150, 34]]) wl.push(ellipse(...W([s * x, y]), rx, ry, s * 0.16, 16));
  T.flaeche(wl, { farbe: SCHAUM, kontur: KM * 0.8, schatten: SCHAUM_S, d: 18, schraff: false });
  pt.stand = { p: G([-b * 0.46, YT - 26]), a: 0 }; pt.deck = { p: G([0, YT + 10]), a: 0 }; pt.heck = { p: G([0, YM + SC * 0.9 + 14]), a: 0 };
  return pt;
}

/** Gemeinsame Schiffshülle. spec = { name, L, H (Wasserlinie bei −H), F (Freibord), bug, heck, SC, FC, hull, band, unten, zier, aufbau, masten, luken, kopf, kopfVorn, extra … }. */
function schiff(stil, o, spec) {
  const Z = { ansicht: 'seite', wiegen: 0, wind: 0, segel: 1, flagge: 0, wasser: 1, wasserFarbe: 0x5f95b4, ...(spec.zustand || {}) };
  return huelle(stil, spec.name, o, Z, (T, Z, fig) => {
    const wg = Math.sin(Z.wiegen) * 0.045, hub = Math.cos(Z.wiegen * 1.3) * 14, W = ([x, y]) => [x, y - spec.H];
    const G = ([x, y]) => { const q = rot([x, y], wg); return [q[0], q[1] - spec.H + hub]; }, g = geo(spec);
    let pt;
    if (Z.ansicht === 'bug') pt = bugSicht(T, Z, spec, G, W);
    else {
      const br = Z.bruch ?? 0;
      if (br > 0.02) {
        const bx = spec.bruchX ?? -150, a = br * 0.3, halb = (w, dx) => (p) => { const q = rot([p[0] - bx, p[1]], w); return G([q[0] + bx + dx, q[1] - br * 170]); };
        const p1 = seite(T, Z, spec, halb(-a, -br * 120), -1e9, bx), p2 = seite(T, Z, spec, halb(a, br * 120), bx, 1e9); pt = { ...p1, ...p2 };
        for (let i = 0; i < 11; i++) {
          const w = i * 2.4 + br * 2, c = G([bx + Math.cos(i * 1.9) * (70 + br * 330), 120 + i * 62 + br * (140 + (i % 4) * 70)]), l = 90 + (i % 3) * 46, f = i % 3 === 0 ? (spec.band ?? spec.hull) : spec.hull;
          T.form([[[-l, -16], [l * 0.7, -22], [l, 10], [-l * 0.8, 20]].map(([u, v]) => { const q = rot([u, v], w); return [c[0] + q[0], c[1] + q[1]]; })], f, { kontur: KM, d: 8, schraff: false });
        }
      } else pt = seite(T, Z, spec, G);
      wasserBand(T, Z, W, g.xs(0.1), g.xb(0.1), (Z.bruch ?? 0) > 0.02 ? null : g.xb(0.12));
    }
    fig.pt = { stand: { p: G([0, spec.F]), a: wg }, deck: { p: G([0, spec.F]), a: wg }, mast: { p: G([0, spec.F]), a: wg }, kopf: { p: G([0, spec.F]), a: wg }, ...pt, wasser: { p: [0, -spec.H], a: 0 } };
    for (const k in fig.pt) fig.pt[k].a = k === 'wasser' ? 0 : wg;
  });
}

// =====================================================================================================================================
//  Galionsfiguren (Einheit: Kopfradius ≈ 100; M bildet auf das Schiff ab). Rückgabe: Sitzpunkt oben auf dem Kopf.
// =====================================================================================================================================
const spirale = (T, M, c, r, farbe, w, dreh = 1) => T.linie(Array.from({ length: 26 }, (_, i) => { const a = i / 25 * 10.5 * dreh, q = r * (1 - i / 25 * 0.86); return M([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q]); }), w, farbe, { a: 1, e: 0.5, n: 3 });
const E = (M, u, v, rx, ry = rx, a = 0, n = 22) => ellipse(u, v, rx, ry, a, n).map(M);
const Kv = (M, pts) => kurve(pts).map(M);

const WOLLE = satz(0xfbf8ee, { s: 0xc4bca4, r: 0xe4dcc6, l: 0x6a624c, g: 0xffffff }), SCHAF = satz(0xf6eed8, { s: 0xbcae88, r: 0xdcd0b0, l: 0x5a4e30, g: 0xffffff });
function schafSeite(T, M, Z) {
  T.form([Kv(M, [[-78, -60], [-70, 90], [-10, 190], [90, 200], [110, 120], [56, 40], [40, -60]])], SCHAF, { kontur: KO, d: 16 });
  if (Z && Z.geflickt > 0) { T.form([[[-80, 10], [58, 2], [70, 66], [-74, 78]].map(M)], BLECH, { kontur: KM, d: 8, schraff: false }); for (const [u, v] of [[-56, 26], [40, 20], [46, 54], [-54, 62]]) T._poly(E(M, u, v, 4.5, 4.5, 0, 8), BLECH.l); }
  T.flaeche([[-84, -30, 44], [-36, -52, 46], [20, -50, 44], [62, -26, 40]].map(([u, v, r]) => E(M, u, v, r, r * 0.9)), { farbe: WOLLE.h, kontur: KM, schatten: WOLLE.s, d: 12, schraff: false });
  T.form([Kv(M, [[-22, 196], [-66, 176], [-84, 140], [-40, 150]])], SCHAF, { kontur: KM, d: 6, schraff: false });
  const ko = T.form([Kv(M, [[-20, 160], [-6, 262], [90, 306], [200, 276], [262, 212], [262, 150], [200, 106], [80, 100]])], SCHAF, { kontur: KO, d: 20 });
  T.clip(ko, E(M, 204, 160, 30, 16), 0xf2a8a0, { alpha: 0.6 });
  T.flaeche([[30, 284, 50], [92, 312, 54], [156, 296, 46]].map(([u, v, r]) => E(M, u, v, r, r * 0.86)), { farbe: WOLLE.h, kontur: KM, schatten: WOLLE.s, d: 12, schraff: false });
  T.form([E(M, 34, 212, 66, 62)], GOLD, { kontur: KM, d: 10, schraff: false }); spirale(T, M, [34, 212], 56, GOLD.l, KM * 0.8, -1);
  T._poly(E(M, 168, 214, 13, 21, 0, 14), TINTE); T._poly(E(M, 164, 222, 4.5, 5.5, 0, 8), 0xffffff);
  T.linie([[196, 132], [232, 122], [258, 146]].map(M), KM * 0.8, TINTE, { a: 0.6, e: 0.4 }); T._poly(E(M, 250, 176, 6, 9, 0.3, 8), SCHAF.l);
  return M([100, 332]);
}
function schafVorn(T, M) {
  T.form([Kv(M, [[-64, -70], [-74, 90], [74, 90], [64, -70]])], SCHAF, { kontur: KO, d: 14 });
  T.flaeche([[-98, -14, 44], [-52, -40, 46], [0, -48, 48], [52, -40, 46], [98, -14, 44]].map(([u, v, r]) => E(M, u, v, r, r * 0.9)), { farbe: WOLLE.h, kontur: KM, schatten: WOLLE.s, d: 12, schraff: false });
  for (const s of [-1, 1]) { T.form([E(M, s * 150, 212, 68, 64)], GOLD, { kontur: KM, d: 10, schraff: false }); spirale(T, M, [s * 150, 212], 58, GOLD.l, KM * 0.8, s); T.form([Kv(M, [[s * 108, 170], [s * 176, 132], [s * 150, 108], [s * 104, 140]])], SCHAF, { kontur: KM, d: 6, schraff: false }); }
  const ko = T.form([Kv(M, [[-128, 200], [-98, 292], [0, 322], [98, 292], [128, 200], [106, 108], [0, 74], [-106, 108]])], SCHAF, { kontur: KO, d: 20 });
  for (const s of [-1, 1]) T.clip(ko, E(M, s * 80, 150, 28, 16), 0xf2a8a0, { alpha: 0.6 });
  T.flaeche([[-56, 300, 48], [0, 326, 56], [56, 300, 48]].map(([u, v, r]) => E(M, u, v, r, r * 0.86)), { farbe: WOLLE.h, kontur: KM, schatten: WOLLE.s, d: 12, schraff: false });
  for (const s of [-1, 1]) { T._poly(E(M, s * 54, 214, 14, 22, 0, 14), TINTE); T._poly(E(M, s * 54 - 4, 222, 5, 6, 0, 8), 0xffffff); }
  T._poly(Kv(M, [[-16, 156], [16, 156], [0, 136]]), 0xc88a80); T.linie([[-42, 124], [-16, 108], [0, 134], [16, 108], [42, 124]].map(M), KM * 0.8, TINTE, { a: 0.5, e: 0.5 });
  return M([0, 344]);
}
const LOEWE = satz(0xf4c832, { s: 0xb07e10, r: 0xd8a820, l: 0x503a04, g: 0xfff2a0 }), MAEHNE = satz(0xe8742a, { s: 0x9a3c0c, r: 0xc85a1a, l: 0x4a1a04, g: 0xffb070 });
function loewe(T, M, vorn) {
  const c = vorn ? [0, 196] : [124, 176], bl = vorn ? 0 : 9, pet = [];
  if (!vorn) T.form([Kv(M, [[-70, -60], [-40, 80], [60, 120], [110, 60], [40, -60]])], LOEWE, { kontur: KO, d: 14 });
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + 0.22, P = (da, r) => [c[0] + Math.cos(a + da) * r, c[1] + Math.sin(a + da) * r]; pet.push(kurve([P(-0.3, 104), P(-0.2, 190), P(0, 226), P(0.2, 190), P(0.3, 104)]).map(M)); }
  T.form(pet, MAEHNE, { kontur: KO * 0.9, d: 16 });
  for (const s of [-1, 1]) { T.form([E(M, c[0] + s * 86, c[1] + 98, 34, 34)], LOEWE, { kontur: KM, d: 8, schraff: false }); T._poly(E(M, c[0] + s * 86, c[1] + 96, 17, 17, 0, 12), 0xd87a50); }
  const ko = T.form([E(M, c[0], c[1], 128, 124, 0, 32)], LOEWE, { kontur: KO, d: 20 });
  T.clip(ko, E(M, c[0] + bl * 1.4, c[1] - 52, 66, 46), 0xfae89a);
  for (const s of [-1, 1]) { const e = [c[0] + s * 50 + bl, c[1] + 28]; T.flaeche([E(M, e[0], e[1], 24, 30)], { farbe: 0xffffff, kontur: KF * 1.2 }); T._poly(E(M, e[0] + bl * 0.8, e[1] - 2, 11, 15, 0, 12), TINTE); T._poly(E(M, e[0] + bl * 0.8 - 4, e[1] + 6, 4, 5, 0, 8), 0xffffff); T.linie([[e[0] - s * 30, e[1] + 46], [e[0] + s * 26, e[1] + 36]].map(M), KM, TINTE, { a: 0.5, e: 0.9 }); }
  T._poly(Kv(M, [[c[0] + bl * 1.4 - 20, c[1] - 18], [c[0] + bl * 1.4 + 20, c[1] - 18], [c[0] + bl * 1.4, c[1] - 42]]), 0x7a3a1c);
  T.linie([[-44, -66], [-16, -84], [0, -44], [16, -84], [44, -66]].map(([u, v]) => M([c[0] + bl * 1.4 + u, c[1] + v])), KM * 0.8, TINTE, { a: 0.5, e: 0.5 });
  for (const s of [-1, 1]) for (const [u, v] of [[30, -50], [44, -62], [28, -68]]) T._poly(E(M, c[0] + bl * 1.4 + s * u, c[1] + v, 3.4, 3.4, 0, 6), 0x7a3a1c);
  return M([c[0], c[1] + 138]);
}
const DRACHE = satz(0xc43a30, { s: 0x6a1814, r: 0x9c2a22, l: 0x300806, g: 0xf08070 }), HORN = satz(0xecdcae, { s: 0xa8945e, r: 0xd0c08e, l: 0x5a4a22, g: 0xfff6d0 });
function dracheSeite(T, M) {
  for (let i = 0; i < 5; i++) { const t = i / 4, p = [-112 + t * 70, 10 + t * 250]; T.form([Kv(M, [[p[0] + 16, p[1] - 30], [p[0] - 62 - i * 4, p[1] + 44], [p[0] + 30, p[1] + 34]])], HORN, { kontur: KM, d: 6, schraff: false }); }
  const ne = T.form([Kv(M, [[-112, -60], [-124, 96], [-70, 226], [30, 300], [128, 262], [70, 176], [26, 80], [34, -60]])], DRACHE, { kontur: KO, d: 18 });
  T.clip(ne, Kv(M, [[40, -70], [30, 80], [78, 180], [140, 262], [150, 200], [80, 60], [70, -70]]), 0xf0c878);
  for (let i = 0; i < 6; i++) T.linie([[4 + i * 4, -30 + i * 44], [80 + i * 8, -44 + i * 46]].map(M), KF, 0x8a5a1a, { ref: ne, a: 1, e: 1 });
  for (const [b0, c1, sp, w] of [[[40, 330], [-50, 400], [-190, 420], 30], [[90, 344], [30, 430], [-90, 480], 24]]) T.form([Kv(M, [[b0[0] - w, b0[1] - w * 0.4], [c1[0] - w * 0.5, c1[1] - w * 0.6], sp, [c1[0] + w * 0.5, c1[1] + w * 0.6], [b0[0] + w, b0[1] + w * 0.4]])], HORN, { kontur: KM, d: 8, schraff: false });
  for (const [u, v] of [[-10, 250], [-26, 216], [-30, 180]]) T.form([Kv(M, [[u + 30, v + 22], [u - 70, v + 30], [u + 26, v - 14]])], DRACHE, { kontur: KM, d: 6, schraff: false });
  T._poly(Kv(M, [[80, 222], [200, 232], [330, 236], [372, 190], [300, 176], [180, 190]]), 0x5a1018);
  const jaw = T.form([Kv(M, [[50, 214], [150, 170], [290, 148], [372, 168], [356, 194], [280, 190], [170, 206]])], DRACHE, { kontur: KO * 0.9, d: 12 }); void jaw;
  for (let i = 0; i < 5; i++) { const u = 190 + i * 38; T.flaeche([[[u - 9, 196 - i], [u + 2, 232], [u + 12, 196 - i]].map(M)], { farbe: 0xfaf6e8, kontur: KF }); }
  const ko = T.form([Kv(M, [[-34, 256], [12, 348], [116, 376], [250, 340], [384, 312], [410, 262], [344, 238], [210, 232], [110, 208], [26, 204]])], DRACHE, { kontur: KO, d: 20 });
  for (let i = 0; i < 6; i++) { const u = 200 + i * 34; T.flaeche([[[u - 9, 240], [u + 3, 206 - (i % 2) * 6], [u + 13, 240]].map(M)], { farbe: 0xfaf6e8, kontur: KF }); }
  T.linie([[30, 330], [120, 356], [250, 322]].map(M), 12, DRACHE.g, { ref: ko, a: 0.2, e: 0.2 });
  T.flaeche([Kv(M, [[112, 300], [150, 326], [196, 306], [150, 282]])], { farbe: 0xf6d848, kontur: KF * 1.2 }); T._poly(E(M, 156, 304, 7, 18, 0, 10), TINTE);
  T.linie([[90, 338], [150, 336], [214, 304]].map(M), KM * 1.3, TINTE, { a: 0.5, e: 0.9 }); T._poly(E(M, 382, 290, 9, 6, 0.3, 8), DRACHE.l);
  T.linie([[396, 262], [450, 250], [470, 200], [440, 170]].map(M), KM, GOLD.h, { a: 1, e: 0.2 });
  return M([120, 384]);
}
function dracheVorn(T, M) {
  const ne = T.form([Kv(M, [[-86, -70], [-100, 130], [100, 130], [86, -70]])], DRACHE, { kontur: KO, d: 16 });
  T.clip(ne, [[-44, -80], [44, -80], [52, 140], [-52, 140]].map(M), 0xf0c878); for (let i = 0; i < 5; i++) T.linie([[-50, -40 + i * 36], [50, -40 + i * 36]].map(M), KF, 0x8a5a1a, { ref: ne, a: 1, e: 1 });
  for (const s of [-1, 1]) {
    T.form([Kv(M, [[s * 44, 330], [s * 96, 420], [s * 200, 486], [s * 136, 400], [s * 104, 322]])], HORN, { kontur: KM, d: 8, schraff: false });
    for (const [u, v] of [[118, 290], [128, 246], [116, 204]]) T.form([Kv(M, [[s * (u - 30), v + 22], [s * (u + 76), v + 30], [s * (u - 26), v - 16]])], DRACHE, { kontur: KM, d: 6, schraff: false });
  }
  const ko = T.form([Kv(M, [[-124, 280], [-96, 352], [0, 378], [96, 352], [124, 280], [90, 176], [50, 112], [-50, 112], [-90, 176]])], DRACHE, { kontur: KO, d: 20 });
  T._poly([[-52, 168], [52, 168], [40, 124], [-40, 124]].map(M), 0x5a1018);
  for (const u of [-38, -14, 14, 38]) T.flaeche([[[u - 9, 170], [u + 9, 170], [u, 138]].map(M)], { farbe: 0xfaf6e8, kontur: KF });
  for (const s of [-1, 1]) { T.flaeche([Kv(M, [[s * 26, 266], [s * 62, 296], [s * 100, 290], [s * 70, 258]])], { farbe: 0xf6d848, kontur: KF * 1.2 }); T._poly(E(M, s * 62, 276, 6, 16, 0, 10), TINTE); T.linie([[s * 112, 318], [s * 60, 306], [s * 14, 268]].map(M), KM * 1.3, TINTE, { a: 0.5, e: 0.9 }); T._poly(E(M, s * 22, 196, 8, 6, 0, 8), DRACHE.l); }
  T.linie([[-60, 340], [0, 356], [60, 340]].map(M), 12, DRACHE.g, { ref: ko, a: 0.2, e: 0.2 });
  return M([0, 390]);
}
const ENTE = satz(0xfdf4f8, { s: 0xc8a8bc, r: 0xe8d4e0, l: 0x6a4a5c, g: 0xffffff }), SCHNABEL = satz(0xf4b830, { s: 0xa87410, r: 0xd49a20, l: 0x4a3004, g: 0xffe89a });
function enteSeite(T, M) {
  T.form([Kv(M, [[-80, -60], [-96, 60], [-50, 170], [40, 200], [96, 150], [40, 90], [20, -60]])], ENTE, { kontur: KO, d: 16 });
  T.form([Kv(M, [[170, 214], [300, 196], [318, 170], [240, 150], [160, 160]])], SCHNABEL, { kontur: KM, d: 8, schraff: false });
  T.form([E(M, 80, 210, 112, 96, 0, 28)], ENTE, { kontur: KO, d: 18 });
  T._poly(E(M, 118, 232, 12, 18, 0, 12), TINTE); T._poly(E(M, 114, 239, 4, 5, 0, 8), 0xffffff); for (const d of [-1, 0, 1]) T.linie([[112 + d * 12, 252], [106 + d * 20, 276]].map(M), KF, TINTE, { a: 1, e: 0.3 });
  T.flaeche([herzForm([0, 0], 36).map(([u, v]) => M([60 + u, 300 + v]))], { farbe: 0xe03a6a, kontur: KM });
  T.flaeche([Kv(M, [[-70, 60], [-150, 110], [-140, 30]]), Kv(M, [[-70, 60], [-10, 120], [0, 40]])], { farbe: 0xe03a6a, kontur: KM });
  return M([70, 340]);
}
function enteVorn(T, M) {
  T.form([Kv(M, [[-60, -70], [-70, 110], [70, 110], [60, -70]])], ENTE, { kontur: KO, d: 14 });
  T.flaeche([Kv(M, [[0, 60], [-90, 110], [-80, 20]]), Kv(M, [[0, 60], [90, 110], [80, 20]])], { farbe: 0xe03a6a, kontur: KM });
  T.form([E(M, 0, 212, 118, 104, 0, 28)], ENTE, { kontur: KO, d: 18 });
  T.form([E(M, 0, 168, 70, 36, 0, 20)], SCHNABEL, { kontur: KM, d: 8, schraff: false }); T.linie([[-50, 166], [0, 154], [50, 166]].map(M), KF, SCHNABEL.l, { a: 0.5, e: 0.5 });
  for (const s of [-1, 1]) { T._poly(E(M, s * 46, 236, 12, 18, 0, 12), TINTE); T._poly(E(M, s * 46 - 4, 243, 4, 5, 0, 8), 0xffffff); for (const d of [0, 1]) T.linie([[s * (54 + d * 10), 252], [s * (66 + d * 14), 272]].map(M), KF, TINTE, { a: 1, e: 0.3 }); }
  T.flaeche([herzForm([0, 0], 38).map(([u, v]) => M([u, 310 + v]))], { farbe: 0xe03a6a, kontur: KM });
  return M([0, 350]);
}
function goldSeite(T, M) {
  T.form([Kv(M, [[-70, -60], [-90, 80], [-30, 190], [60, 230], [110, 180], [50, 120], [30, -60]])], GOLD, { kontur: KO, d: 16 });
  for (let i = 0; i < 4; i++) T.form([Kv(M, [[-60 + i * 10, 60 + i * 30], [-200 - i * 14, 150 + i * 36], [-40 + i * 10, 110 + i * 30]])], GOLD, { kontur: KM, d: 8, schraff: false });
  T.form([E(M, 110, 250, 96, 92, 0, 26)], GOLD, { kontur: KO, d: 16 }); spirale(T, M, [110, 250], 78, GOLD.l, KM, 1);
  T.form([Kv(M, [[70, 340], [110, 420], [150, 340]])], GOLD, { kontur: KM, d: 6, schraff: false });
  return M([110, 348]);
}
function goldVorn(T, M) {
  T.form([Kv(M, [[-60, -70], [-70, 110], [70, 110], [60, -70]])], GOLD, { kontur: KO, d: 14 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) T.form([Kv(M, [[s * 70, 150 + i * 34], [s * (230 + i * 10), 220 + i * 40], [s * 80, 196 + i * 34]])], GOLD, { kontur: KM, d: 8, schraff: false });
  T.form([E(M, 0, 220, 116, 112, 0, 28)], GOLD, { kontur: KO, d: 18 }); T._poly(E(M, 0, 220, 86, 84, 0, 24), 0xf6f4ee); weltZeichen(T, M([0, 220]), 100);
  T.form([Kv(M, [[-44, 326], [-60, 400], [-22, 372], [0, 430], [22, 372], [60, 400], [44, 326]])], GOLD, { kontur: KM, d: 6, schraff: false });
  return M([0, 336]);
}

// =====================================================================================================================================
//  Die Schiffe
// =====================================================================================================================================
const fass2 = (T, c, s = 1, f = holz(0x9a6a38)) => {
  const r = T.form([kurve([[c[0] - 54 * s, c[1], 1], [c[0] + 54 * s, c[1], 1], [c[0] + 70 * s, c[1] + 80 * s], [c[0] + 54 * s, c[1] + 160 * s, 1], [c[0] - 54 * s, c[1] + 160 * s, 1], [c[0] - 70 * s, c[1] + 80 * s]])], f, { kontur: KM, d: 12, schraff: false });
  for (const v of [36, 124]) T.linie([[c[0] - 70 * s, c[1] + v * s], [c[0] + 70 * s, c[1] + v * s]], 14, EISEN.s, { ref: r, a: 1, e: 1 });
};
const baum = (T, G, x, y, s = 1) => {
  stift(T).balken([G([x, y]), G([x + 8 * s, y + 190 * s])], 24 * s, 0x7a5028);
  T.form([[-110, 250, 110], [0, 320, 130], [110, 250, 110], [0, 220, 120]].map(([u, v, r]) => ellipse(...G([x + u * s, y + v * s]), r * s, r * 0.84 * s, 0, 18)), satz(0x4c9a3a, { s: 0x286022, r: 0x3c8230, l: 0x143a10, g: 0x9ad880 }), { kontur: KM, d: 22 });
  for (const [u, v] of [[-110, 270], [-30, 340], [70, 300], [130, 230], [-60, 210], [20, 250]]) T.flaeche([ellipse(...G([x + u * s, y + v * s]), 26 * s, 26 * s, 0, 14)], { farbe: 0xf49a20, kontur: KF });
  T.form([[[x - 90 * s, y - 6], [x + 90 * s, y - 6], [x + 76 * s, y + 70 * s], [x - 76 * s, y + 70 * s]].map(G)], holz(0xb85a3a), { kontur: KM, d: 8, schraff: false });
};

// ---------- Red Force (Shanks; dunkelrot, Gold, Drachenkopf, Jolly Roger mit drei Narben und gekreuzten Säbeln) ----------
export function erstelleRedForce(stil, o = {}) {
  const jr = (T, c, r) => totenkopf(T, c, r, { narben: true, schwerter: true });
  const spec = { name: 'redforce', L: 3200, H: 230, F: 560, bug: 300, heck: 260, SC: 330, FC: 190, kopfGr: 2.7, luken: 6, fenster: 3,
    hull: holz(0x8a2a24), band: satz(0x4a1a1c, { s: 0x260a0c, l: 0x100404, g: 0x8a4a4a }), unten: satz(0x5a2220, { s: 0x34100e }), zier: satz(0xd8a84a, { s: 0x8a6218, l: 0x3a2606, g: 0xfff0a0 }), aufbau: holz(0x7a2420),
    masten: [{ x: 250, h: 1950, haupt: true, segel: [1050, 900, 520, SEGEL], zeichen: jr, flagge: { zeichen: jr } }, { x: -760, h: 1600, segel: [840, 680, 560, SEGEL] }, { x: 1160, h: 1300, segel: [620, 480, 500, SEGEL] }],
    kopf: dracheSeite, kopfVorn: dracheVorn };
  return schiff(stil, o, spec);
}

// ---------- Flying Lamb (Schafskopf, Mandarinenbäume, Strohhut-Totenkopf; Zustände geflickt/bruch/feuer) ----------
export function erstelleFlyingLamb(stil, o = {}) {
  const jr = (T, c, r) => totenkopf(T, c, r, { hut: true });
  const spec = { name: 'lamb', L: 2600, H: 210, F: 520, bug: 240, heck: 260, SC: 300, FC: 150, kopfGr: 2.4, luken: 3, lukenArt: 'rund', fenster: 2, bruchX: -150,
    hull: holz(0xb98850), band: satz(0xf0e6cc, { s: 0xb4a888, r: 0xd8ccae, l: 0x5a5038, g: 0xffffff }), unten: satz(0x8a5c30, { s: 0x54361a }), zier: satz(0xa8442e, { s: 0x6a2416, l: 0x2e0c06, g: 0xe89a80 }), aufbau: satz(0xf0e6cc, { s: 0xb4a888, r: 0xd8ccae, l: 0x5a5038, g: 0xffffff }),
    masten: [{ x: 150, h: 1700, haupt: true, segel: [980, 780, 520, SEGEL], zeichen: jr, flagge: { zeichen: jr } }, { x: -830, h: 1150, segel: [540, 400, 520, SEGEL], nest: false }],
    zustand: { heil: 1, geflickt: 0, bruch: 0, feuer: 0 }, kopf: schafSeite, kopfVorn: schafVorn,
    extra(T, Z, S, G, g, drin) {
      if (drin(-900)) { baum(T, G, -1020, g.sheer(-1020) + S.SC * 1.08 + 10, 0.8); baum(T, G, -620, g.sheer(-620) + S.SC * 1.0 + 10, 0.7); }
      if (drin(-300)) { fass2(T, G([-330, g.sheer(-330) + 6]), 1); fass2(T, G([-200, g.sheer(-200) + 6]), 0.86); }
      if (drin(520)) { const c = G([470, g.sheer(470) + 70]); stift(T).balken([c, [c[0] + 190, c[1] + 26]], 44, EISEN.h); T.flaeche([ellipse(c[0] - 10, c[1] - 30, 44, 44, 0, 16)], { farbe: holz(0x6a4424).h, kontur: KM }); }
    },
    bugMitte(T, Z, S, G, m) { baum(T, G, -m.B2 * 0.5, m.YM + S.SC * 0.9 + 10, 0.7); baum(T, G, m.B2 * 0.5, m.YM + S.SC * 0.9 + 10, 0.7); } };
  return schiff(stil, o, spec);
}

// ---------- Thousand Sunny (Löwenkopf mit Mähne, Rasen-Deck, Strohhut-Totenkopf) ----------
export function erstelleSunny(stil, o = {}) {
  const jr = (T, c, r) => totenkopf(T, c, r, { hut: true }), GRAS = satz(0x62b03c, { s: 0x38761e, r: 0x509a30, l: 0x1c4a0c, g: 0xa8e080 }), ROT = satz(0xc8402c, { s: 0x7e2014, l: 0x380a04, g: 0xf0907a });
  const spec = { name: 'sunny', L: 3000, H: 240, F: 600, bug: 200, heck: 300, SC: 380, FC: 200, kopfGr: 2.2, luken: 4, lukenArt: 'rund', fenster: 3,
    hull: holz(0xb88040), band: satz(0xf2e6c4, { s: 0xb8a880, r: 0xdaceaa, l: 0x5a5030, g: 0xffffff }), unten: satz(0x8a5a2a, { s: 0x56341a }), zier: ROT, aufbau: satz(0xf2e6c4, { s: 0xb8a880, r: 0xdaceaa, l: 0x5a5030, g: 0xffffff }), deckF: GRAS,
    masten: [{ x: 0, h: 1900, haupt: true, segel: [980, 860, 560, SEGEL], zeichen: jr, flagge: { zeichen: jr } }, { x: 960, h: 1500, segel: [660, 560, 520, SEGEL] }],
    kopf: (T, M) => loewe(T, M, false), kopfVorn: (T, M) => loewe(T, M, true),
    vorAufbau(T, Z, S, G, g, drin) {
      if (!drin(0)) return; const x0 = -S.L * 0.2, x1 = S.L * 0.27, r = T.form([[...[0, 1, 2, 3, 4].map((i) => { const x = x0 + (x1 - x0) * i / 4; return [x, g.sheer(x) - 6]; }), [x1, g.sheer(x1) + 74], [(x0 + x1) / 2, g.sheer(0) + 96], [x0, g.sheer(x0) + 74]].map(G)], GRAS, { kontur: KM, d: 16, schraff: false });
      for (let i = 0; i < 16; i++) { const x = x0 + 60 + i * (x1 - x0 - 120) / 15, y = g.sheer(x) + 40 + (i % 3) * 14; T.linie([G([x - 14, y]), G([x, y + 34]), G([x + 14, y])], KF, GRAS.l, { ref: r, a: 0.6, e: 0.6 }); }
      baum(T, G, -330, g.sheer(-330) + 70, 0.62);
    },
    muster(T, hu, G, g) { const c = G([-420, g.spant(-420, 0.46)]); T.flaeche([ellipse(c[0], c[1], 120, 120, 0, 24)], { farbe: 0xf2e6c4, kontur: 16, konturFarbe: ROT.h }); T.linie([[c[0] - 26, c[1] + 30], [c[0] + 6, c[1] + 62], [c[0] + 6, c[1] - 62]], 20, ROT.s, { a: 1, e: 1, n: 1 }); },
    extra(T, Z, S, G, g, drin) { if (!drin(-1000)) return; const x = -S.L * 0.36, y = g.sheer(x) + S.SC * 1.05; T.form([kurve([[x - 190, y, 1], [x + 190, y, 1], [x + 170, y + 130], [x, y + 210], [x - 170, y + 130]]).map(G)], satz(0xbfe4f0, { s: 0x7aa8bc, l: 0x2a4a5a, g: 0xffffff }), { kontur: KM, d: 14, schraff: false }); stift(T).balken([G([x - 200, y]), G([x + 200, y])], 20, ROT.h); },
  };
  return schiff(stil, o, spec);
}

// ---------- Baratie (schwimmendes Restaurant in Fischform: Fischkopf am Bug, Schwanzflosse am Heck, Haus mit grünen Dächern) ----------
export function erstelleBaratie(stil, o = {}) {
  const FI = satz(0xd8402e, { s: 0x8a1a10, r: 0xb42e20, l: 0x3a0804, g: 0xff9a80 }), DACH = satz(0x3f8a6a, { s: 0x1e5240, r: 0x2f7256, l: 0x0c2a1e, g: 0x8ad0b0 }), WAND = CREME;
  const haus = (T, G, x0, x1, y0, h, nF, tuer) => {
    const r = T.form([[[x0, y0], [x1, y0], [x1, y0 + h], [x0, y0 + h]].map(G)], WAND, { kontur: KO, d: 30 }); void r;
    for (let i = 0; i < nF; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / nF, c = G([x, y0 + h * 0.52]); if (tuer && i === Math.floor(nF / 2)) { T.flaeche([kurve([[c[0] - 70, G([x, y0 + 8])[1], 1], [c[0] + 70, G([x, y0 + 8])[1], 1], [c[0] + 70, c[1] + 40], [c[0], c[1] + 100], [c[0] - 70, c[1] + 40]])], { farbe: 0x8a5a30, kontur: 14, konturFarbe: 0x3a2410 }); T._poly(ellipse(c[0] + 40, c[1] - 60, 10, 10, 0, 8), GOLD.h); continue; }
      T.flaeche([kurve([[c[0] - 62, c[1] - 80, 1], [c[0] + 62, c[1] - 80, 1], [c[0] + 62, c[1] + 40], [c[0], c[1] + 96], [c[0] - 62, c[1] + 40]])], { farbe: 0xffe08a, kontur: 14, konturFarbe: 0x5a3a1a }); T.linie([[c[0], c[1] - 80], [c[0], c[1] + 92]], KF * 1.2, 0x5a3a1a, { a: 1, e: 1 }); T.linie([[c[0] - 62, c[1]], [c[0] + 62, c[1]]], KF * 1.2, 0x5a3a1a, { a: 1, e: 1 }); }
    const d = T.form([kurve([[x0 - 150, y0 + h - 20, 1], [x0 - 70, y0 + h + 10], [x0 + 60, y0 + h + 150, 1], [x1 - 60, y0 + h + 150, 1], [x1 + 70, y0 + h + 10], [x1 + 150, y0 + h - 20, 1]]).map(G)], DACH, { kontur: KO, d: 26 });
    for (let x = x0; x < x1; x += 120) T.linie([G([x, y0 + h - 10]), G([x + 30, y0 + h + 150])], KF, DACH.l, { ref: d, a: 1, e: 1 });
  };
  const fischKopf = (T, M) => {
    const k = T.form([Kv(M, [[-250, 60], [-210, 230], [-60, 320], [110, 290], [230, 190], [262, 110], [220, 50], [110, 10], [-60, -30], [-220, -40]])], FI, { kontur: KO, d: 22 });
    T.linie([[-150, 290], [-190, 140], [-130, -30]].map(M), KM, FI.l, { ref: k, a: 0.5, e: 0.5 });
    T.flaeche([Kv(M, [[190, 150], [276, 130], [284, 96], [250, 84], [262, 60], [226, 36], [180, 70]])], { farbe: 0xf2a08a, kontur: KM }); T.linie([[196, 104], [270, 96]].map(M), KF * 1.3, TINTE, { a: 1, e: 0.4 });
    T.flaeche([E(M, 70, 200, 52, 54)], { farbe: 0xffffff, kontur: KM }); T._poly(E(M, 82, 196, 24, 28, 0, 14), TINTE); T._poly(E(M, 72, 210, 9, 10, 0, 8), 0xffffff);
    T.linie([[10, 270], [80, 276], [140, 244]].map(M), KM * 1.2, TINTE, { a: 0.5, e: 0.9 });
    return M([-20, 330]);
  };
  const fischVorn = (T, M) => {
    for (const s of [-1, 1]) T.form([Kv(M, [[s * 150, 160], [s * 290, 250], [s * 250, 100], [s * 160, 90]])], FI, { kontur: KM, d: 10, schraff: false });
    T.form([Kv(M, [[-30, 300], [0, 430], [40, 300]])], FI, { kontur: KM, d: 8, schraff: false });
    T.form([E(M, 0, 170, 190, 170, 0, 32)], FI, { kontur: KO, d: 22 });
    T.flaeche([E(M, 0, 110, 84, 60)], { farbe: 0xf2a08a, kontur: KM }); T._poly(E(M, 0, 110, 50, 30, 0, 16), 0x4a0c10);
    for (const s of [-1, 1]) { T.flaeche([E(M, s * 96, 220, 44, 48)], { farbe: 0xffffff, kontur: KM }); T._poly(E(M, s * 90, 214, 20, 24, 0, 12), TINTE); T._poly(E(M, s * 90 - 8, 226, 7, 8, 0, 8), 0xffffff); T.linie([[s * 150, 282], [s * 90, 286], [s * 40, 252]].map(M), KM * 1.2, TINTE, { a: 0.5, e: 0.9 }); }
    return M([0, 350]);
  };
  const spec = { name: 'baratie', L: 3400, H: 300, F: 470, bug: 120, heck: 170, SC: 0, FC: 0, ueber: 60, kopfGr: 2.0, luken: 5, lukenArt: 'rund', ohneStage: true, breite: 640,
    hull: FI, unten: satz(0xf0d8b8, { s: 0xb89a74, l: 0x5a4020 }), zier: satz(0xf4e8c8, { s: 0xb8a880, l: 0x4a3c20, g: 0xffffff }), leiste: FI,
    masten: [{ x: -100, h: 520, fuss: 470 + 460 + 380 + 150, nest: false, wanten: false, dick: 20, flagge: { farbe: satz(0xf6f2e4, { s: 0xb8b09a, l: 0x5a5448 }), zeichen: (T, c, r) => { T.flaeche([ellipse(c[0], c[1], r * 1.5, r * 0.8, 0, 16), [[c[0] - r * 1.3, c[1]], [c[0] - r * 2.2, c[1] + r * 0.8], [c[0] - r * 2.2, c[1] - r * 0.8]]], { farbe: 0xd8402e, kontur: KF }); } } }],
    muster(T, hu, G, g) { for (let j = 0; j < 3; j++) for (let x = -1300 + j * 60; x < 1150; x += 150) { const y = g.spant(x, 0.36 + j * 0.16); T.linie([G([x - 60, y + 36]), G([x, y - 10]), G([x + 60, y + 36])], KF * 1.3, FI.l, { ref: hu, a: 0.4, e: 0.4 }); } },
    hinter(T, Z, S, G, g) {
      const x = g.xs(1), y = g.YS; T.form([Kv(G, [[x + 120, y - 240], [x - 380, y + 430], [x - 240, y + 40], [x - 520, y - 330], [x - 140, y - 250], [x + 60, y - 380]])], FI, { kontur: KO, d: 22 });
      haus(T, G, -1150, 1000, S.F - 10, 460, 9, true); haus(T, G, -800, 620, S.F + 460 + 130, 380, 6, false);
      T.form([Kv(G, [[-240, S.F + 1120], [-100, S.F + 1330], [60, S.F + 1120]])], DACH, { kontur: KM, d: 12, schraff: false });
    },
    extra(T, Z, S, G, g) { const c = [200, g.spant(200, 0.5)]; T.form([Kv(G, [[c[0] - 260, c[1] + 60], [c[0] + 60, c[1] + 90], [c[0] + 330, c[1] - 30], [c[0] + 40, c[1] - 130]])], FI, { kontur: KM, d: 14, schraff: false }); },
    kopf: (T, M) => fischKopf(T, ([u, v]) => M([u - 60, v - 190])), kopfVorn: (T, M) => fischVorn(T, ([u, v]) => M([u, v - 60])),
    bugHinter(T, Z, S, G, m) { haus(T, G, -m.B2 * 0.95, m.B2 * 0.95, m.YM - 10, 420, 5, true); haus(T, G, -m.B2 * 0.62, m.B2 * 0.62, m.YM + 420 + 120, 340, 3, false); },
  };
  return schiff(stil, o, spec);
}

// ---------- Adelsschiff der Weltaristokraten (prunkvoll weiß-gold, Kanonen, Flagge der Weltregierung) ----------
export function erstelleAdelsschiff(stil, o = {}) {
  const WG = satz(0xf6f2e8, { s: 0xb4aca0, r: 0xdcd6c8, l: 0x5a5448, g: 0xffffff }), wz = (T, c, r) => weltZeichen(T, c, r * 1.25);
  const spec = { name: 'adel', L: 3000, H: 250, F: 620, bug: 240, heck: 320, SC: 420, FC: 220, kopfGr: 1.9, luken: 5, kanonen: true, fenster: 4,
    hull: WG, band: satz(0xe8c04a, { s: 0x9a7216, r: 0xc8a030, l: 0x4a3406, g: 0xfff0a0 }), unten: satz(0x9aa8b8, { s: 0x5a6878, l: 0x2a3440 }), zier: GOLD, aufbau: WG, leiste: GOLD,
    masten: [{ x: 150, h: 1900, haupt: true, segel: [1000, 860, 560, satz(0xfbf8ee, { s: 0xc4bca4, r: 0xe6e0cc, l: 0x6a624c, g: 0xffffff })], zeichen: wz, flagge: { farbe: satz(0xf6f4ee, { s: 0xb8b4a8, l: 0x5a584e }), zeichen: (T, c, r) => weltZeichen(T, c, r * 1.3) } }, { x: -800, h: 1500, segel: [780, 600, 600, satz(0xfbf8ee, { s: 0xc4bca4, r: 0xe6e0cc, l: 0x6a624c, g: 0xffffff })] }],
    kopf: goldSeite, kopfVorn: goldVorn,
    extra(T, Z, S, G, g, drin) {
      if (!drin(1000)) return; const x = 1020, y = g.sheer(x) + S.FC + 20, c = G([x, y + 70]);
      T.form([kapsel(c, [c[0] + 330, c[1] + 70], 52, 36, 10)], EISEN, { kontur: KM, d: 14, schraff: false }); T._poly(ellipse(c[0] + 340, c[1] + 72, 14, 26, 0.2, 10), 0x0a0a0c);
      for (const u of [60, 190]) T.linie([[c[0] + u, c[1] + 62 + u * 0.2], [c[0] + u - 12, c[1] - 34 + u * 0.2]], 12, GOLD.h, { a: 1, e: 1 });
      T.flaeche([ellipse(c[0] - 6, c[1] - 30, 56, 56, 0, 18)], { farbe: holz(0x6a4424).h, kontur: KM }); T._poly(ellipse(c[0] - 6, c[1] - 30, 18, 18, 0, 10), GOLD.h);
    },
    bugMuster(T, bu, G, m) { weltZeichen(T, G([-m.b * 0.5, m.YT - 330]), 70, GOLD.s); weltZeichen(T, G([m.b * 0.5, m.YT - 330]), 70, GOLD.s); },
    muster(T, hu, G, g) { for (const x of [-900, 950]) weltZeichen(T, G([x, g.spant(x, 0.84)]), 44, 0x2a3f8a); },
  };
  return schiff(stil, o, spec);
}

// ---------- Alvidas Piratenschiff (rosa, Herzen am Rumpf und auf dem Segel, Entenkopf, Totenkopf mit Herz) ----------
export function erstelleAlvidaSchiff(stil, o = {}) {
  const RS = satz(0xd870a8, { s: 0x8a3868, r: 0xb85a8c, l: 0x3a1028, g: 0xffb8e0 }), VI = satz(0x6a3a8a, { s: 0x3a1a56, l: 0x1a0a28, g: 0xb890d8 }), SG = satz(0xfae4f0, { s: 0xc8a0b8, r: 0xe8c8dc, l: 0x6a4058, g: 0xffffff });
  const herz = (T, c, r) => T.flaeche([herzForm(c, r * 1.25)], { farbe: 0xe03a6a, kontur: KM, konturFarbe: 0x5a0a20 }), jr = (T, c, r) => totenkopf(T, c, r, { herz: true });
  const spec = { name: 'alvida', L: 3000, H: 240, F: 560, bug: 260, heck: 240, SC: 320, FC: 180, kopfGr: 1.9, luken: 4, fenster: 3,
    hull: RS, band: satz(0xf6b4d4, { s: 0xb8749a, r: 0xdc98bc, l: 0x5a2444, g: 0xffffff }), unten: satz(0x9a4a78, { s: 0x5a2444 }), zier: VI, aufbau: RS,
    masten: [{ x: 200, h: 1800, haupt: true, segel: [980, 800, 540, SG], zeichen: herz, flagge: { zeichen: jr } }, { x: -800, h: 1400, segel: [760, 560, 580, SG] }],
    kopf: enteSeite, kopfVorn: enteVorn,
    muster(T, hu, G, g) { for (const x of [-1050, 250, 1100]) T.clip(hu, herzForm(G([x, g.spant(x, 0.84)]), 44), 0xe03a6a); },
    bugMuster(T, bu, G, m) { for (const s of [-1, 1]) T.clip(bu, herzForm(G([s * m.b * 0.5, m.YT - 330]), 60), 0xe03a6a); },
  };
  return schiff(stil, o, spec);
}

// =====================================================================================================================================
//  Kleine Boote (Massstab 0,5): Ruderboot, Sabo-Boot. zustand.rudern = Phase (0 = Ruder liegen waagrecht in den Dollen über der Bordwand).
// =====================================================================================================================================
function kleinBoot(stil, o, name, farbe, wl, extra) {
  const Z = { ansicht: 'seite', wiegen: 0, wind: 0, rudern: 0, flagge: 0, fuellung: 0, segel: 1, wasser: 1, wasserFarbe: 0x5f95b4 }, k = 0.62, RUD = holz(0x8a6038);
  return huelle(stil, name, o, Z, (T, Z, fig) => {
    const wg = Math.sin(Z.wiegen) * 0.06, W = ([x, y]) => [x, y - 110], G = ([x, y]) => { const q = rot([x, y], wg); return [q[0], q[1] - 110 + Math.cos(Z.wiegen * 1.2) * 8]; }, L = wl, { balken } = stift(T, k);
    const sheer = (x) => 240 + 110 * Math.abs(x / (L / 2)) ** 2.2, spant = (x, q) => -60 + (sheer(x) - -60) * q;
    if (Z.ansicht === 'bug') {
      const b = L * 0.21, yt = 300;
      if (extra) extra(T, Z, G, L, fig, { sheer, vorn: true });
      const hi = T.form([kurve([[-b, yt, 1], [-b * 0.5, yt + 60], [0, yt + 76], [b * 0.5, yt + 60], [b, yt, 1], [b * 0.5, yt - 50], [0, yt - 70], [-b * 0.5, yt - 50]]).map(G)], satz(farbe.s, { s: farbe.l }), { kontur: KM * k, d: 10, schraff: false }); void hi;
      const hu = T.form([kurve([[-b, yt, 1], [-b * 0.5, yt - 50], [0, yt - 70], [b * 0.5, yt - 50], [b, yt, 1], [b * 0.92, 150], [b * 0.6, 10], [0, -70], [-b * 0.6, 10], [-b * 0.92, 150]]).map(G)], farbe, { kontur: KO * k, d: 28 });
      for (const q of [0.2, 0.4, 0.6, 0.8]) for (const s of [-1, 1]) T.linie([[0, -70 + q * 300], [s * b * 0.5, -70 + q * 300 + 30 + q * 20], [s * b * 1.05, -70 + q * 300 + 60 + q * 50]].map(G), KF * k * 1.2, farbe.l, { ref: hu, a: 1, e: 1 });
      balken([G([0, yt - 60]), G([0, -60])], 26, farbe.s); balken(kurve([[-b, yt], [-b * 0.5, yt - 50], [0, yt - 70], [b * 0.5, yt - 50], [b, yt]], false, 5).map(G), 20, farbe.g);
      if (Z.wasser > 0) T._poly([W([-b * 3, 6]), W([b * 3, 6]), W([b * 3, -260]), W([-b * 3, -260])], Z.wasserFarbe);
      T.flaeche([ellipse(...W([0, 0]), 150, 52, 0, 16), ...[-1, 1].flatMap((s) => [ellipse(...W([s * 190, 20]), 150, 44, s * 0.14, 14), ellipse(...W([s * 380, 20]), 120, 30, s * 0.1, 14)])], { farbe: SCHAUM, kontur: KM * k, schatten: SCHAUM_S, d: 10, schraff: false });
      fig.pt = { stand: { p: G([0, yt + 20]), a: wg }, deck: { p: G([0, yt + 20]), a: wg }, sitz: { p: G([0, yt + 40]), a: wg }, wasser: { p: [0, -110], a: 0 }, kopf: { p: G([0, yt - 60]), a: wg }, mast: { p: G([0, yt + 500]), a: wg }, ...(fig.pt || {}) }; return;
    }
    const ruder = (nah) => {
      const px = nah ? -60 : 130, piv = [px, sheer(px) + (nah ? 26 : 50)], ph = Z.rudern + (nah ? 0 : 0.3), w = 0.1 + 0.42 * Math.sin(ph), len = 900 * (0.82 + 0.18 * Math.cos(ph)) * (nah ? 1 : 0.86), d = [-Math.cos(w), Math.sin(w)];
      const e = [piv[0] + d[0] * len, piv[1] + d[1] * len], gr = [piv[0] - d[0] * 150, piv[1] - d[1] * 150], n = [-d[1], d[0]], f = nah ? RUD : satz(RUD.s, { s: RUD.l });
      balken([G(gr), G(mix(piv, e, 0.72))], 20, f.h);
      T.form([[mix(piv, e, 0.7), [mix(piv, e, 0.8)[0] + n[0] * 44, mix(piv, e, 0.8)[1] + n[1] * 44], [e[0] + n[0] * 40, e[1] + n[1] * 40], [e[0] - n[0] * 40, e[1] - n[1] * 40], [mix(piv, e, 0.8)[0] - n[0] * 44, mix(piv, e, 0.8)[1] - n[1] * 44]].map(G)], f, { kontur: KM * k, d: 8, schraff: false });
      balken([G([piv[0] - 22, piv[1] - 30]), G([piv[0] - 26, piv[1] + 24])], 9, EISEN.h); balken([G([piv[0] + 22, piv[1] - 30]), G([piv[0] + 26, piv[1] + 24])], 9, EISEN.h);
      if (e[1] < 30) T.flaeche([ellipse(...W([e[0], 6]), 90, 30, 0, 14), ellipse(...W([e[0] - 70, 20]), 50, 24, 0, 12)], { farbe: SCHAUM, kontur: KM * k, schatten: SCHAUM_S, d: 8, schraff: false });
    };
    ruder(false);
    if (extra) extra(T, Z, G, L, fig, { sheer, vorn: false });
    // Innenseite der fernen Bordwand
    const X0 = -L / 2 - 20, X1 = L / 2 + 90, top = Array.from({ length: 25 }, (_, i) => { const x = X0 + (X1 - X0) * i / 24; return [x, sheer(x)]; });
    T.form([[...top.slice(2, 23).map(([x, y]) => [x, y + 46]), ...top.slice(2, 23).reverse()].map(G)], satz(farbe.s, { s: farbe.l, l: farbe.l }), { kontur: KM * k, d: 8, schraff: false });
    for (const x of [-L * 0.2, L * 0.02, L * 0.24]) balken([G([x - 60, sheer(x) + 20]), G([x + 60, sheer(x) + 20])], 22, farbe.g);
    const hp = [...top, ...Array.from({ length: 9 }, (_, i) => { const t = 1 - (i + 1) / 9; return [L / 2 + 90 - 300 * (1 - t) ** 2.4, -60 + t * (sheer(X1) + 60)]; }), ...Array.from({ length: 8 }, (_, i) => { const t = i / 8; return [-L / 2 + 130 * (1 - t) ** 2 - 20 * t, -60 + t * (sheer(X0) + 60)]; })];
    const hu = T.form([hp.map(G)], farbe, { kontur: KO * k, d: 30 });
    const lin = (q) => Array.from({ length: 11 }, (_, i) => { const x = X0 - 60 + (X1 - X0 + 160) * i / 10; return G([x, spant(x, q)]); });
    for (const q of [0.22, 0.44, 0.66, 0.86]) T.linie(lin(q), KF * k * 1.3, farbe.l, { ref: hu, a: 1, e: 1, n: 5 });
    for (let i = 0; i < 9; i++) { const x = -L * 0.42 + ((i * 577) % 1000) / 1000 * L * 0.86, q = [0.22, 0.44, 0.66][i % 3]; T.linie([G([x, spant(x, q)]), G([x, spant(x, q + 0.22)])], KF * k, farbe.l, { ref: hu, a: 1, e: 1 }); }
    T.linie(lin(0.93).slice(0, 6), 10, farbe.g, { ref: hu, a: 0.2, e: 0.2, n: 5 });
    balken(top.filter((_, i) => i % 3 === 0).map(G), 20, farbe.g);
    balken([G([X1 - 16, sheer(X1) - 30]), G([X1 + 10, sheer(X1) + 70])], 24, farbe.s);
    ruder(true);
    if (Z.wasser > 0) { const tp = []; for (let i = 0; i <= 20; i++) { const x = X0 - 400 + (X1 - X0 + 800) * i / 20; tp.push(W([x, 4 + Math.sin(x * 0.01 + Z.wiegen * 1.3) * 9])); } T._poly([...tp, W([X1 + 400, -240]), W([X0 - 400, -240])], Z.wasserFarbe); }
    const lumps = []; for (let x = X0 + 120; x < X1 - 60; x += 190) lumps.push(ellipse(...W([x, 6 + Math.sin(x * 0.02 + Z.wiegen) * 6]), 110, 24, 0, 14)); lumps.push(ellipse(...W([X1 - 150, 22]), 150, 46, 0.1, 16), ellipse(...W([X1 - 10, 10]), 100, 30, 0, 14));
    T.flaeche(lumps, { farbe: SCHAUM, kontur: KM * k, schatten: SCHAUM_S, d: 10, schraff: false });
    fig.pt = { stand: { p: G([L / 2 - 180, sheer(L / 2 - 180) + 30]), a: wg }, deck: { p: G([0, 220]), a: wg }, sitz: { p: G([L * 0.02, sheer(0) + 34]), a: wg }, wasser: { p: [0, -110], a: 0 }, kopf: { p: G([X1 + 10, sheer(X1) + 70]), a: wg }, mast: { p: G([0, 260]), a: wg }, ...(fig.pt || {}) };
  });
}
export function erstelleRuderboot(stil, o = {}) { return kleinBoot(stil, o, 'ruderboot', holz(0x9a6a38), 2200); }

// ---------- Sabo-Boot (kleines Holzboot mit geflicktem Segel, schwarzer Flagge mit Totenkopf, Kiste) ----------
export function erstelleSaboBoot(stil, o = {}) {
  const TUCH = satz(0xe8dcc0, { s: 0xa89a78, r: 0xcec2a2, l: 0x5a4e30, g: 0xffffff });
  return kleinBoot(stil, o, 'sabo', holz(0x7a5430), 1700, (T, Z, G, L, fig, { sheer, vorn }) => {
    const x = vorn ? 0 : 120, m = { x, h: 1050, dick: 20, nest: false, segel: [vorn ? 620 : 560, 560, 300, TUCH], flagge: { zeichen: (T2, c, r) => totenkopf(T2, c, r), laenge: 300, hoch: 190 } };
    const r = mastBau(T, G, m, Z, [x, vorn ? 300 : sheer(x) - 40], 300, () => (vorn ? 320 : sheer(x) + 20), vorn, 0.62);
    const c = G([x + (vorn ? 60 : 110), (vorn ? 300 : sheer(x) - 40) + 0.62 * 520]); T.form([[[c[0] - 60, c[1] - 44], [c[0] + 64, c[1] - 52], [c[0] + 56, c[1] + 50], [c[0] - 66, c[1] + 40]]], satz(0xc8a070, { s: 0x8a6a40, l: 0x4a3418 }), { kontur: KM * 0.62, d: 6, schraff: false });
    for (const [u, v] of [[-60, -44], [64, -52], [56, 50], [-66, 40]]) T.linie([[c[0] + u * 0.7, c[1] + v * 0.7], [c[0] + u * 1.2, c[1] + v * 1.2]], 4, TINTE, { a: 1, e: 1 });
    if (!vorn) { const k = G([-L * 0.26, sheer(-L * 0.26) + 10]); T.form([[[k[0] - 90, k[1]], [k[0] + 90, k[1]], [k[0] + 84, k[1] + 130], [k[0] - 84, k[1] + 124]]], holz(0x5a3c1e), { kontur: KM * 0.62, d: 8, schraff: false }); T.linie([[k[0] - 88, k[1] + 62], [k[0] + 88, k[1] + 66]], 5, TINTE, { a: 1, e: 1 }); }
    fig.pt = { mast: { p: r.top, a: 0 }, flagge: { p: r.flagge, a: 0 } };
  });
}

// ---------- Fass (Ruffy treibt im Fass; zustand.rollen Phase, Deckel auf) ----------
export function erstelleFass(stil, o = {}) {
  const Z = { wiegen: 0, rollen: 0, deckel: 1, ansicht: 'seite', wind: 0 }, HO = holz(0x9a6a38);
  return huelle(stil, 'fass', o, Z, (T, Z, fig) => {
    const wg = Math.sin(Z.wiegen) * 0.14, r = ([x, y]) => { const q = rot([x, y - 20], wg); return [q[0], q[1] + Math.cos(Z.wiegen * 1.4) * 14 + 20]; };
    const b = T.form([kurve([[-190, -260, 1], [190, -260, 1], [236, 0], [190, 260, 1], [-190, 260, 1], [-236, 0]].map(([x, y, e]) => (e ? [...r([x, y]), 1] : r([x, y]))))], HO, { kontur: 7, d: 14 });
    for (let i = -3; i <= 3; i++) T.linie([r([i * 62, -256]), r([i * 74, 0]), r([i * 62, 256])], 2.8, HO.l, { ref: b, a: 0.5, e: 0.5 });
    for (const y of [-190, 160]) { T.form([kurve([[-210, y - 18, 1], [210, y - 18, 1], [214, y + 18, 1], [-214, y + 18, 1]].map(([x, yy]) => [...r([x, yy]), 1]))], satz(0x3a3e46, { s: 0x1c1e24, l: 0x0a0c10, g: 0x8a92a0 }), { kontur: 4.6, d: 4, schraff: false }); }
    if (Z.deckel > 0.5) { T.flaeche([ellipse(...r([0, 262]), 192, 38)], { farbe: 0xc89a60, kontur: 6 }); for (let i = -2; i <= 2; i++) T.linie([r([i * 70, 232]), r([i * 74, 292])], 2.4, HO.l, { a: 1, e: 1 }); } else T.flaeche([ellipse(...r([0, 262]), 192, 38)], { farbe: 0x2a1a0e, kontur: 6 });
    T.flaeche([ellipse(0, -250, 260, 40)], { farbe: 0xf4fbff, kontur: 5, schatten: 0xb4d4e2, d: 6 });
    fig.pt = { oeffnung: { p: r([0, 262]), a: wg }, stand: { p: r([0, 280]), a: wg }, wasser: { p: [0, -250], a: 0 }, deck: { p: r([0, 262]), a: wg } };
  });
}
