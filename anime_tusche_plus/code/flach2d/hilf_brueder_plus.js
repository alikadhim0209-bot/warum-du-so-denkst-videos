// hilf_brueder_plus.js – gemeinsame Bausteine der Brüder-Gruppe (Ace, Sabo; Kind und erwachsen) im „Stil 3 Tusche Plus“ (24.12.2026).
// Alles aus Code, gleicher Zeichner (TuschePlus) wie figur_ruffy_plus.js. Jede Funktion bekommt den Zeichner T und Punkte in Figur-Koordinaten (y nach oben).
// Inhalt: fs (Farbsatz aus einer Farbe), rohrEisen, schale, flasche, strahl, stumpf, zettel, schelle + kette, flamme, boot, flagge.
import { kurve, TINTE, ellipse, kapsel as kapsel0 } from './tusche_plus.js';
import { locke } from './tusche2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

const mx = (a, b, t) => { const r = [16, 8, 0].map((s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t)); return (r[0] << 16) | (r[1] << 8) | r[2]; };
export { mx };
/** Farbsatz für T.form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie, g Glanz – aus einer Farbe abgeleitet (wie die Sätze bei Ruffy) */
export const fs = (h) => ({ h, s: mx(h, 0x2a1038, 0.36), r: mx(h, 0x30303c, 0.14), l: mx(h, 0x0e0a10, 0.62), g: mx(h, 0xffffff, 0.5) });
/** Drehung eines lokalen Punkts (u quer, v entlang der Achse; Achse zeigt nach (sin w, cos w)) um den Ursprung p */
export const lokal = (p, w) => ([u, v, e]) => [p[0] + u * Math.cos(w) + v * Math.sin(w), p[1] - u * Math.sin(w) + v * Math.cos(w), e];

/** Eisenrohr von a nach b, Radius r: Glanz, Rost, Ringe, dunkle Öffnung am Ende b */
export function rohrEisen(T, a, b, r = 15) {
  const ref = T.form([kapsel(a, b, r, r)], fs(0x727985), { d: 7, kontur: 5, schraff: false });
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
  const P = (t, q) => [a[0] + u[0] * L * t + n[0] * r * q, a[1] + u[1] * L * t + n[1] * r * q], sg = Math.sign(n[0] * -0.8 + n[1] * 0.6) || 1;
  T.linie([P(0.04, 0.5 * sg), P(0.5, 0.5 * sg), P(0.96, 0.5 * sg)], 3.6, 0xdde1e8, { ref });
  T.linie([P(0.03, -0.62 * sg), P(0.5, -0.62 * sg), P(0.97, -0.62 * sg)], 2.6, 0x3c414b, { ref });
  for (const t of [0.07, 0.52, 0.93]) T.linie([P(t, -1.1), P(t, 1.1)], 2.8, 0x434852, { ref, a: 1, e: 1 });
  for (const [t, q, rx, ry] of [[0.2, 0.2, 9, 5], [0.31, -0.4, 6, 4], [0.68, 0.3, 8, 5], [0.8, -0.2, 5, 4], [0.42, 0.45, 5, 3.4]]) { const c = P(t, q); T.clip(ref, ellipse(c[0], c[1], rx, ry, Math.atan2(u[1], u[0])), 0x93603c); }
  T.clip(ref, ellipse(b[0], b[1], r * 0.82, r * 0.38, Math.atan2(n[1], n[0])), 0x1f2228);
}

/** Rote Sake-Schale (flach und breit), p = Mitte der Oberkante, r = Halbbreite, fuell 0..1 = Sake, w = Neigung */
export function schale(T, p, r = 52, fuell = 0, w = 0) {
  const M = lokal(p, w), k = fs(0xc9222b), c = M([0, 0]);
  const ko = T.form([kurve([[-r * 0.28, -r * 0.5, 1], [r * 0.28, -r * 0.5, 1], [r * 0.24, -r * 0.7, 1], [-r * 0.24, -r * 0.7, 1]].map(M))], fs(0x8a1420), { d: 4, kontur: 4, schraff: false });
  const body = T.form([kurve([[-r, 0, 1], [-r * 0.93, -r * 0.27], [-r * 0.6, -r * 0.5], [-r * 0.3, -r * 0.56], [r * 0.3, -r * 0.56], [r * 0.6, -r * 0.5], [r * 0.93, -r * 0.27], [r, 0, 1], [r * 0.5, r * 0.13], [-r * 0.5, r * 0.13]].map(M))], k, { d: 9, kontur: 4.5, schraff: false });
  T.clip(body, ellipse(c[0], c[1], r * 0.96, r * 0.21, -w), 0x6d0f18);
  if (fuell > 0) { const m = M([0, -r * 0.02]); T.clip(body, ellipse(m[0], m[1], r * 0.8, r * 0.15 * fuell + 2, -w), 0xf2e7c4); }
  T.linie([[-r * 0.97, -r * 0.03], [0, -r * 0.2], [r * 0.97, -r * 0.03]].map(M), 3.4, 0xe2b23c, { ref: body, a: 0.8, e: 0.8 });       // goldener Rand
  T.linie([[-r * 0.8, -r * 0.3], [-r * 0.5, -r * 0.44]].map(M), 4, 0xf0726a, { ref: body });
  void ko;
}

/** Sake-Flasche (Tokkuri) aus hellem Steingut mit blauem Band. p = Griffpunkt auf der Achse, w = Achsenwinkel (0 = Mündung oben). Rückgabe: Mündung in Figur-Koordinaten */
export function flasche(T, p, w = 0) {
  const M = lokal(p, w), k = fs(0xdcdfe6);
  const r = T.form([kurve([[-30, -80, 1], [-42, -55], [-46, -20], [-36, 25], [-18, 52], [-13, 72], [-15, 100, 1], [-20, 113, 1], [20, 113, 1], [15, 100, 1], [13, 72], [18, 52], [36, 25], [46, -20], [42, -55], [30, -80, 1]].map(M))], k, { d: 9, kontur: 5, schraff: false });
  T.clip(r, [[-60, -14], [60, -14], [60, 8], [-60, 8]].map(M), 0x3a5a9a); T.linie([[-52, 0], [52, 0]].map(M), 2, 0x1f2f66, { ref: r });
  T.linie([[-30, -60], [-34, -20], [-26, 18]].map(M), 4.4, 0xffffff, { ref: r });
  T.linie([[-17, 108], [17, 108]].map(M), 3, 0x8a8f9a, { ref: r, a: 1, e: 1 });
  return M([0, 112]);
}
/** Dünner Strahl (Sake), von a nach b */
export function strahl(T, a, b, w = 8) { const m = [(a[0] + b[0]) / 2 + (b[0] - a[0]) * 0.08, (a[1] + b[1]) / 2 + 12]; T.linie([a, m, b], w, 0xf4ecc8, { a: 0.9, e: 0.6 }); T.linie([a, m, b], w * 0.4, 0xffffff, { a: 0.9, e: 0.6 }); }

/** Baumstumpf: p = Mitte unten, Breite rb (Halbbreite), Höhe h. Rückgabe: Mitte der Oberseite */
export function stumpf(T, p, rb = 150, h = 300) {
  const q = (u, v, e) => [p[0] + u, p[1] + v, e], k = fs(0x7a5232);
  const r = T.form([kurve([q(-rb, 0, 1), q(-rb * 0.93, h * 0.45), q(-rb * 0.84, h, 1), q(rb * 0.84, h, 1), q(rb * 0.93, h * 0.45), q(rb, 0, 1), q(rb * 0.4, -8), q(-rb * 0.4, -8)])], k, { d: 14, kontur: 6 });
  for (const [u, a, b] of [[-0.6, 0.05, 0.95], [-0.2, 0.0, 0.9], [0.25, 0.08, 0.96], [0.62, 0.02, 0.9]]) T.linie([q(u * rb, h * a), q(u * rb * 1.04, h * (a + b) / 2), q(u * rb * 0.95, h * b)], 3, 0x40250f, { ref: r });
  const top = ellipse(p[0], p[1] + h, rb * 0.84, rb * 0.24);
  const t = T.flaeche([top], { farbe: 0xcfa468, kontur: 5.5 });
  for (const f of [0.72, 0.46, 0.2]) T.linie([...ellipse(p[0], p[1] + h, rb * 0.84 * f, rb * 0.24 * f), [p[0] + rb * 0.84 * f, p[1] + h]], 2.2, 0x9a6f3a, { ref: t });
  return [p[0], p[1] + h];
}

/** Zerrissener Papierzettel (Lebenszettel), p = Mitte, w = Breite, rot = Drehung, verbrannt = Rand angekohlt */
export function zettel(T, p, w = 90, rot = 0) {
  const M = lokal(p, rot), h = w * 0.82, pts = [[-0.5, 0.42], [-0.18, 0.5], [0.05, 0.44], [0.3, 0.5], [0.5, 0.36], [0.46, 0.05], [0.5, -0.2], [0.34, -0.5], [0.08, -0.42], [-0.2, -0.5], [-0.46, -0.34], [-0.5, -0.05]];
  const poly = pts.map(([a, b], i) => M([a * w, b * h, i % 2 ? 0 : 1]));
  const r = T.flaeche([kurve(poly)], { farbe: 0xf1e4bf, kontur: 4.4 });
  T.linie(pts.slice(0, 6).map(([a, b]) => M([a * w * 0.94, b * h * 0.94])), 5, 0x8a5a2a, { ref: r, a: 0.5, e: 0.3 });   // angekohlter Rand
  T.linie([[-0.28, 0.14], [0.2, 0.18]].map(([a, b]) => M([a * w, b * h])), 3, 0x6a4a2a, { ref: r });
  T.linie([[-0.3, -0.06], [0.24, -0.02]].map(([a, b]) => M([a * w, b * h])), 3, 0x6a4a2a, { ref: r });
  T.linie([[-0.22, -0.24], [0.08, -0.22]].map(([a, b]) => M([a * w, b * h])), 3, 0x6a4a2a, { ref: r });
}

/** Seestein-Handschelle um ein Handgelenk: Mitte p, Richtung des Unterarms ang (Bogenmaß, 0 = Arm zeigt nach oben), Radius r */
export function schelle(T, p, ang = 0, r = 25) {
  const M = lokal(p, ang), ref = T.form([kapsel(M([-r - 4, 0]), M([r + 4, 0]), 15, 15)], fs(0x858b96), { d: 6, kontur: 4.6, schraff: false });
  for (const u of [-r * 0.6, 0, r * 0.6]) T.linie([[u - 5, -10], [u + 3, -3], [u - 3, 4], [u + 5, 10]].map(M), 2.4, 0x3d424c, { ref });   // Wirbelmuster des Seesteins
  T.linie([[-r - 4, 7], [r + 4, 7]].map(M), 3, 0xcfd3dc, { ref });
  const ring = M([r * 0.2, -14]); T.form([ellipse(ring[0], ring[1], 9, 9)], fs(0x6f7480), { d: 3, kontur: 3.4, schraff: false });
}
/** Kette zwischen zwei Punkten mit Durchhang (Glieder wechseln die Lage) */
export function kette(T, a, b, durchhang = 60) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(L / 21)), q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - durchhang * 4 * t * (1 - t)];
  for (let i = 0; i <= n; i++) {
    const c = q(i / n), c2 = q(Math.min(1, (i + 0.5) / n)), ang = Math.atan2(c2[1] - c[1], c2[0] - c[0]);
    if (i % 2) T.form([ellipse(c[0], c[1], 12, 7, ang)], fs(0x9aa0ab), { d: 3, kontur: 3.2, schraff: false });
    else T.form([ellipse(c[0], c[1], 10, 4.6, ang)], fs(0x868c97), { d: 2, kontur: 3, schraff: false });
  }
}

/** Flamme (Feuerfaust): p = Fuß der Flamme, gr = Größe, t = Zeit in Sekunden (züngelt), lehn = Neigung nach rechts (+) */
export function flamme(T, p, gr = 1, t = 0, lehn = 0) {
  const zungen = [[-34, 120, 30], [-16, 170, 36], [4, 210, 40], [22, 160, 34], [38, 110, 28], [-2, 130, 30]];
  const tip = (i, f) => { const [x, h, w] = zungen[i], s = Math.sin(t * 7 + i * 1.9), l = lehn * h * 0.5 + s * 14; return [[p[0] + x * gr * f, p[1] + 6], [p[0] + (x + l * 0.5) * gr * f + l * gr * f * 0.5, p[1] + h * gr * f * (0.92 + 0.12 * Math.sin(t * 9 + i * 2.3))], w * gr * f]; };
  const lage = (f, k) => zungen.map((_, i) => { const [b, s, w] = tip(i, f); return locke(b, s, w, 0.12 * (i % 2 ? -1 : 1) * (1 + k)); });
  const ref = T.flaeche(lage(1, 0), { farbe: 0xe5461c, kontur: 4.4 });
  for (const [f, farbe] of [[0.72, 0xff8a1e], [0.42, 0xffd84a]]) for (const pl of lage(f, 0.1)) T.clip(ref, pl, farbe);
}

/** Kleines Boot von der Seite. schicht 'hinten' = Innenseite der hinteren Bordwand, 'vorn' = vordere Bordwand mit Wasser. p = Mitte am Wasser */
export function boot(T, p, schicht = 'vorn', L = 560) {
  const q = (u, v, e) => [p[0] + u, p[1] + v, e], h = L / 2;
  if (schicht === 'hinten') {
    T.flaeche([kurve([q(-h * 0.92, 112, 1), q(-h * 0.3, 134), q(h * 0.3, 134), q(h * 0.92, 112, 1), q(h * 0.6, 58), q(-h * 0.6, 58)])], { farbe: 0x6b4526, kontur: 5 });
    return;
  }
  const holz = fs(0x9a6a3c), r = T.form([kurve([q(-h, 130, 1), q(-h * 0.5, 112), q(0, 106), q(h * 0.5, 112), q(h, 130, 1), q(h * 0.9, 60), q(h * 0.62, 6), q(h * 0.2, -22), q(-h * 0.2, -22), q(-h * 0.62, 6), q(-h * 0.9, 60)])], holz, { d: 14, kontur: 6 });
  for (const v of [28, 62, 92]) T.linie([q(-h * (0.97 - v * 0.0012), v + 18), q(0, v - 2), q(h * (0.97 - v * 0.0012), v + 18)], 2.6, 0x4a2c12, { ref: r, a: 0.9, e: 0.9 });
  for (let i = -5; i <= 5; i++) T.linie([q(i * h * 0.17, 104 + Math.abs(i) * 2), q(i * h * 0.17 + 2, 8 + Math.abs(i) * 5)], 1.8, 0x5a3818, { ref: r, a: 0.5, e: 0.5 });
  T.linie([q(-h * 0.98, 126), q(0, 104), q(h * 0.98, 126)], 7, 0xd2a066, { ref: r, a: 0.8, e: 0.8 });                          // Setzbord, Lichtkante
  T.linie([q(-h * 0.7, 30), q(-h * 0.68, 70)], 4, 0xc79a5c, { ref: r });
  for (const [u, rr] of [[-h * 1.0, 1], [h * 1.0, -1]]) T.linie([q(u * 0.98, 124), q(u * 1.06, 150), q(u * 1.1 + rr * 0, 178)], 9, TINTE, { a: 0.9, e: 0.3 });
  const wasser = [[-h * 1.15, 20], [-h * 0.8, 38], [-h * 0.4, 14], [0, 36], [h * 0.4, 14], [h * 0.8, 38], [h * 1.15, 20], [h * 1.15, -30], [-h * 1.15, -30]].map(([u, v], i) => q(u, v, i % 8 ? 0 : 1));
  const w = T.flaeche([kurve(wasser)], { farbe: 0x4f93c8, kontur: 4 });
  T.linie([q(-h * 0.9, 24), q(-h * 0.5, 14), q(-h * 0.1, 30)], 4, 0xcde9f8, { ref: w }); T.linie([q(h * 0.1, 28), q(h * 0.5, 12), q(h * 0.95, 26)], 4, 0xcde9f8, { ref: w });
}
/** Schwarze Piratenflagge am Mast: m = Spitze des Mastes, gr = Größe, wind = Wehen */
export function flagge(T, m, gr = 1, wind = 0) {
  const q = (u, v, e) => [m[0] + u * gr, m[1] + v * gr, e], w = 8 * wind;
  const r = T.flaeche([kurve([q(2, -8, 1), q(60, -4 + w), q(120, -10 - w), q(168, -6, 1), q(166, -96, 1), q(120, -100 + w), q(60, -94 - w), q(2, -98, 1)])], { farbe: 0x17161d, kontur: 4.4 });
  const sc = q(84, -52); T.clip(r, ellipse(sc[0], sc[1], 22 * gr, 20 * gr), 0xf7f5ee);
  for (const s of [-1, 1]) { T.linie([q(84 + s * 14, -52 + 28), q(84 - s * 14, -52 - 28 + 14)], 3 * gr, 0xf7f5ee, { ref: r, a: 1, e: 1 }); { const a = q(84 + s * 8, -52 + 1); T.clip(r, ellipse(a[0], a[1], 5 * gr, 6 * gr), 0x17161d); } }
}
