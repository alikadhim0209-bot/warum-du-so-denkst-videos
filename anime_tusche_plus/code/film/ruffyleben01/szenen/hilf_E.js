// hilf_E.js – Hilfsbausteine für Abschnitt E, Fassung 2 (East Blue): Seil, Buggys fliegende Hand, Gesichtsschatten, Seekarte,
// Katzenkopf-Bug, Kisten, Teller, Geld, Schattenriss (Rückblende), gedehntes Bein, fliegende Blätter, Laub-Wischer. Alles nur aus t.
import * as THREE from 'three';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse, kapsel } from '../flach2d/form2d.js';
import { klemme, mische, ease, anteil, zufall, weich } from '../motor/zeit.js';
import { gruppe } from './hilf_plus.js';
export { A, P, fuell, schnitte, brocken, stelle, dingPunkt, wind, bootRumpf, kugel, puls } from './hilf_GH.js';

const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const TAU = Math.PI * 2;

/** Seil aus n geraden Stücken (mit dunklem Rand). setze(punkte[n+1], dicke); aus() blendet aus. */
export function seil(b, ebene, n = 16, farbe = 0xc09a58, hell = 0xd2ad6a, rand = 0x4a3418) {
  const g = gruppe(b, ebene), teile = [];
  for (let i = 0; i < n; i++) {
    const r = form(b.stil, R(0, -1, 1, 1), rand, { kontur: 0, ordnung: 0 }), m = form(b.stil, R(0, -1, 1, 1), i % 2 ? farbe : hell, { kontur: 0, ordnung: 1 });
    g.add(r); g.add(m); teile.push([r, m]);
  }
  g.visible = false;
  return { gruppe: g, setze(p, d = 7) {
    g.visible = true;
    teile.forEach(([r, m], i) => {
      const a = p[i], c = p[i + 1], an = !!(a && c); r.visible = m.visible = an; if (!an) return;
      const L = Math.hypot(c[0] - a[0], c[1] - a[1]) + 1.5, w = Math.atan2(c[1] - a[1], c[0] - a[0]);
      for (const [o, dd] of [[r, d + 2.2], [m, d]]) { o.position.set(a[0], a[1], 0); o.rotation.z = w; o.scale.set(L, dd, 1); }
    });
  }, aus() { g.visible = false; } };
}
/** Durchhängende Linie von p nach q (n+1 Punkte). */
export const haengt = (p, q, n, sack) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mische(p[0], q[0], u), mische(p[1], q[1], u) - sack * 4 * u * (1 - u)]; });

/**
 * Buggys abgelöste Hand (weißer Handschuh mit roter Stulpe): offen (zum Packen) oder Faust mit Messer (Klinge nach unten, −y).
 * Ursprung = Mitte der Handfläche. setze(x, y, rot, s, an).
 */
export function buggyHand(b, ebene, { messer = false } = {}) {
  const g = gruppe(b, ebene), W = 0xf4f0e6, S = 0xcfc8ba;
  g.add(form(b.stil, R(-34, 30, 34, 74), 0xc4202a, { kontur: 0.8, ordnung: 0 }));                                    // Stulpe (Handgelenk oben)
  g.add(form(b.stil, R(-38, 24, 38, 38), 0xe2b23c, { kontur: 0.6, ordnung: 1 }));
  if (messer) {
    g.add(form(b.stil, [[-13, -30], [13, -30], [15, -210], [0, -250], [-12, -200]], 0xc8d0da, { kontur: 0.9, ordnung: 1 }));  // Klinge
    g.add(form(b.stil, [[2, -40], [9, -40], [9, -200], [3, -226]], 0xffffff, { kontur: 0, ordnung: 2 }));
    g.add(form(b.stil, R(-28, -38, 28, -24), 0xd8b04a, { kontur: 0.7, ordnung: 2 }));                               // Parierstange
    g.add(form(b.stil, R(-12, 28, 12, 52), 0x6a4326, { kontur: 0.7, ordnung: 1.5 }));                               // Griff-Ende oben
    g.add(form(b.stil, ellipse(0, 2, 46, 36, 0, 20), W, { kontur: 0.9, ordnung: 3 }));                              // Faust
    for (let i = 0; i < 4; i++) g.add(form(b.stil, ellipse(-30 + i * 20, -8, 12, 22, 0, 12), i % 2 ? W : S, { kontur: 0.7, ordnung: 4 }));   // vier Finger um den Griff
    g.add(form(b.stil, kapsel([-36, 16], [4, 22], 11, 10, 10), W, { kontur: 0.7, ordnung: 5 }));                    // Daumen quer
  } else {
    g.add(form(b.stil, ellipse(0, 0, 44, 38, 0, 20), W, { kontur: 0.9, ordnung: 3 }));
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) g.add(form(b.stil, kapsel([-30 + i * 20, -24 - k * 20], [-31 + i * 21, -40 - k * 20], 10 - k, 9 - k, 8), W, { kontur: 0.6, ordnung: 4 - k * 0.1 }));
    for (let k = 0; k < 2; k++) g.add(form(b.stil, kapsel([-40 - k * 16, 2 - k * 16], [-52 - k * 16, -12 - k * 16], 11 - k, 10 - k, 8), W, { kontur: 0.6, ordnung: 4 }));
  }
  g.visible = false;
  return { gruppe: g, setze(x, y, rot = 0, s = 1, an = true) { g.visible = an; g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(s); } };
}

/** Dunkler Schatten über Stirn und Augen (Haarschatten): Halb-Ellipse, halb durchsichtig. setze(mitte [x,y], breite, hoehe, k). */
export function gesichtSchatten(b, ebene) {
  const g = gruppe(b, ebene), pts = [...Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (i / 14); return [Math.cos(a), Math.sin(a) * 1.0]; }), [-1, -0.42], [-0.5, -0.5], [0, -0.42], [0.5, -0.5], [1, -0.42]];
  const m = flaeche(b.stil, pts, 0x141018, { alpha: 0.7 }); g.add(m); g.visible = false;
  return { gruppe: g, setze(p, br, ho, k = 1, rot = 0) { g.visible = k > 0.03; g.position.set(p[0], p[1], 0); g.scale.set(br, ho * k, 1); g.rotation.z = rot; } };
}

/**
 * Seekarte auf einem Brett: Papier mit Rand, Gitter, zwei Inseln mit Küstenlinie, Kompassrose, gestrichelte Route und Feder.
 * Ursprung = Mitte des Papiers (Papier 460 × 320). zeichne(x, y, s, k): k = 0…1, wie weit die Feder die Route gezogen hat.
 */
export function seekarte(b, ebene) {
  const g = gruppe(b, ebene), PAP = 0xf0e0b8, TIN = 0x4a3420;
  g.add(form(b.stil, R(-262, -196, 262, 196), 0x8a6238, { kontur: 1, ordnung: 0 }));                                  // Brett
  g.add(form(b.stil, [[-230, -160], [230, -164], [236, 150], [150, 164], [-226, 158], [-238, 20]], PAP, { kontur: 0.8, ordnung: 1 }));
  g.add(form(b.stil, [[236, 150], [150, 164], [176, 128]], 0xd8c494, { kontur: 0.6, ordnung: 2 }));                   // Eselsohr
  for (let i = -3; i <= 3; i++) { g.add(flaeche(b.stil, R(i * 62 - 1, -150, i * 62 + 1, 150), 0xd2bc88, { ordnung: 2 })); }
  for (let i = -2; i <= 2; i++) { g.add(flaeche(b.stil, R(-222, i * 62 - 1, 222, i * 62 + 1), 0xd2bc88, { ordnung: 2 })); }
  const insel = (pts, f) => { g.add(form(b.stil, pts, 0x3e6e8a, { kontur: 0, ordnung: 3 })); g.add(form(b.stil, pts.map(([x, y]) => [x * 0.9 + f[0], y * 0.9 + f[1]]), 0x9cc06a, { kontur: 0.55, ordnung: 3.5 })); };
  insel([[-200, -20], [-170, 50], [-110, 80], [-60, 40], [-70, -20], [-110, -70], [-170, -64]], [-13, 0]);
  insel([[60, -110], [120, -80], [140, -120], [100, -150], [60, -140]], [10, -12]);
  g.add(form(b.stil, [[-150, 10], [-128, 44], [-106, 10]], 0x8a7a5a, { kontur: 0.5, ordnung: 4 }));                 // Berg auf der Insel
  // Kompassrose
  const kx = 150, ky = 70;
  g.add(form(b.stil, ellipse(kx, ky, 46, 46, 0, 24), 0xf8ecc8, { kontur: 0.6, ordnung: 4 }));
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, l = i % 2 ? 26 : 56, c = Math.cos(a), s = Math.sin(a); g.add(form(b.stil, [[kx + c * l, ky + s * l], [kx - s * 8, ky + c * 8], [kx + s * 8, ky - c * 8]], i === 2 ? 0xc4262e : i % 2 ? 0x8a6a4a : TIN, { kontur: 0.35, ordnung: 5 + (i % 2 ? 0 : 0.2) })); }
  g.add(form(b.stil, ellipse(kx, ky, 7, 7, 0, 10), 0xd8b04a, { kontur: 0.4, ordnung: 6 }));
  // Route (gestrichelt) von der großen Insel zur kleinen
  const route = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [mische(-70, 70, u), mische(10, -100, u) + 46 * Math.sin(u * Math.PI)]; }), striche = [];
  for (let i = 0; i < 12; i++) { const a = route[i], c = route[i + 1], m = form(b.stil, R(0, -2.6, 1, 2.6), 0xc4262e, { kontur: 0, ordnung: 6 }); m.position.set(a[0], a[1], 0); m.rotation.z = Math.atan2(c[1] - a[1], c[0] - a[0]); m.scale.x = Math.hypot(c[0] - a[0], c[1] - a[1]) * 0.7; g.add(m); striche.push(m); }
  const kreuz = new THREE.Group(); kreuz.add(form(b.stil, R(-12, -3, 12, 3), 0xc4262e, { kontur: 0, ordnung: 6 })); const k2 = form(b.stil, R(-3, -12, 3, 12), 0xc4262e, { kontur: 0, ordnung: 6 }); kreuz.add(k2); kreuz.rotation.z = 0.78; kreuz.position.set(74, -104, 0); g.add(kreuz);
  // Feder (Spitze im Ursprung der Federgruppe)
  const fd = new THREE.Group();
  fd.add(form(b.stil, [[0, 0], [10, 14], [70, 150], [46, 168], [16, 120], [-4, 16]], 0xf4f0e6, { kontur: 0.6, ordnung: 8 }));
  fd.add(form(b.stil, [[0, 0], [6, 8], [50, 150], [46, 156]], 0x8a7a6a, { kontur: 0, ordnung: 9 }));
  g.add(fd);
  return { gruppe: g, route, zeichne(x, y, s = 1, k = 0, an = true) {
    g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s);
    const n = klemme(k) * 12; striche.forEach((m, i) => { m.visible = i < n; }); kreuz.visible = k >= 0.98;
    const i = Math.min(11, Math.floor(n)), u = n - i, p = [mische(route[i][0], route[i + 1][0], u), mische(route[i][1], route[i + 1][1], u)];
    fd.position.set(p[0], p[1], 0); fd.rotation.z = -0.5 + 0.1 * Math.sin(k * 40);
    return [x + p[0] * s, y + p[1] * s];                                                                              // Weltpunkt der Federspitze
  } };
}

/** Katzenkopf als Bugfigur (schwarz, zwei spitze Ohren, Schnurrhaare; ohne Augen/Mund – kein Gesicht an Schiffen). Ursprung = Kopfmitte. */
export function katzenKopf(b, ebene) {
  const g = gruppe(b, ebene), SW = 0x23212c, GR = 0x3a3846;
  g.add(form(b.stil, [[-40, -150], [40, -150], [56, -40], [-56, -40]], SW, { kontur: 1, ordnung: 0 }));               // Hals zum Bug
  g.add(form(b.stil, [[-96, 40], [-110, 150], [-30, 92]], SW, { kontur: 1, ordnung: 1 }));                           // Ohren
  g.add(form(b.stil, [[96, 40], [110, 150], [30, 92]], SW, { kontur: 1, ordnung: 1 }));
  g.add(form(b.stil, [[-84, 62], [-98, 122], [-50, 88]], 0x7a4a5a, { kontur: 0, ordnung: 2 }));
  g.add(form(b.stil, [[84, 62], [98, 122], [50, 88]], 0x7a4a5a, { kontur: 0, ordnung: 2 }));
  g.add(form(b.stil, ellipse(0, 0, 118, 100, 0, 28), SW, { kontur: 1, ordnung: 3 }));
  g.add(form(b.stil, ellipse(-30, 34, 60, 34, 0.3, 18), GR, { kontur: 0, ordnung: 4 }));                              // Glanz
  g.add(form(b.stil, [[-14, -18], [14, -18], [0, -36]], 0xd89aa0, { kontur: 0.5, ordnung: 5 }));                      // Nasenspitze
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.add(flaeche(b.stil, [[s * 40, -30 - i * 3], [s * 150, -14 - i * 24], [s * 150, -18 - i * 24], [s * 40, -36 - i * 3]], 0xe8e2d2, { ordnung: 6 }));
  return { gruppe: g, setze(x, y, s = 1, rot = 0, an = true) { g.visible = an; g.position.set(x, y, 0); g.scale.set(s, Math.abs(s), 1); g.rotation.z = rot; } };
}

/** Holzkiste (Ursprung = Mitte). */
export function kisteDing(b, ebene, w = 150, h = 120, holz = 0xb98a56) {
  const g = gruppe(b, ebene), d = mische(holz, 0x3a2412, 0);
  g.add(form(b.stil, R(-w / 2, -h / 2, w / 2, h / 2), holz, { kontur: 1, ordnung: 0 }));
  for (const y of [-h / 2 + 10, h / 2 - 26]) g.add(form(b.stil, R(-w / 2, y, w / 2, y + 16), 0x8a6238, { kontur: 0.5, ordnung: 1 }));
  g.add(form(b.stil, [[-w / 2 + 8, -h / 2 + 26], [-w / 2 + 24, -h / 2 + 26], [w / 2 - 8, h / 2 - 26], [w / 2 - 24, h / 2 - 26]], 0x8a6238, { kontur: 0.5, ordnung: 1 }));
  g.visible = false; void d;
  return { gruppe: g, setze(x, y, rot = 0, an = true, s = 1) { g.visible = an; g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(s); } };
}
/** Teller mit Essen (Ursprung = Tellerboden-Mitte). */
export function teller(b, ebene) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, ellipse(0, 6, 70, 14, 0, 22), 0xf6f2e8, { kontur: 0.9, ordnung: 0 }));
  g.add(form(b.stil, ellipse(0, 9, 48, 8, 0, 18), 0xdcd6c6, { kontur: 0, ordnung: 1 }));
  g.add(form(b.stil, [[-38, 10], [-30, 40], [-6, 52], [22, 46], [38, 12]], 0xb8643a, { kontur: 0.8, ordnung: 2 }));  // Braten
  g.add(form(b.stil, ellipse(-18, 34, 9, 7, 0, 10), 0xe89a5a, { kontur: 0, ordnung: 3 }));
  g.add(form(b.stil, ellipse(34, 16, 12, 9, 0, 10), 0x6aa84a, { kontur: 0.6, ordnung: 3 }));
  g.add(form(b.stil, ellipse(-44, 16, 9, 8, 0, 10), 0xd8482e, { kontur: 0.6, ordnung: 3 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, rot = 0, an = true, s = 1) { g.visible = an; g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(s); } };
}

/** Geld: n Scheine (grün, mit Band und Kreis) und m Münzen, die nacheinander von der Hand in die Kiste fallen. zeichne(t, t0, von, nach, { takt }). */
export function geld(b, ebene, n = 4, m = 5) {
  const g = gruppe(b, ebene), teile = [];
  for (let i = 0; i < n; i++) { const q = new THREE.Object3D(); q.add(form(b.stil, R(-42, -22, 42, 22), 0x86b872, { kontur: 0.8, ordnung: i })); q.add(form(b.stil, R(-34, -15, 34, 15), 0xa8d090, { kontur: 0, ordnung: i + 0.2 })); q.add(form(b.stil, ellipse(0, 0, 11, 11, 0, 12), 0x5e9450, { kontur: 0, ordnung: i + 0.3 })); q.add(form(b.stil, R(-6, -22, 6, 22), 0xf2ead0, { kontur: 0, ordnung: i + 0.25 })); g.add(q); teile.push({ q, schein: true }); }
  for (let i = 0; i < m; i++) { const q = new THREE.Object3D(); q.add(form(b.stil, ellipse(0, 0, 15, 15, 0, 14), 0xf2cc4e, { kontur: 0.8, ordnung: n + i })); q.add(form(b.stil, ellipse(0, 0, 9, 9, 0, 12), 0xd8a82e, { kontur: 0, ordnung: n + i + 0.2 })); g.add(q); teile.push({ q, schein: false }); }
  teile.forEach(({ q }) => { q.visible = false; });
  return { gruppe: g, zeichne(t, t0, von, nach, { takt = 0.22, dauer = 0.45, gr = 1 } = {}) {
    teile.forEach(({ q, schein }, i) => {
      const j = schein ? i * 2 : (i - n) * 2 + 1, u = anteil(t, t0 + j * takt, t0 + j * takt + dauer);
      q.visible = u > 0 && u < 1; if (!q.visible) return;
      const dx = (zufall(7, i) - 0.5) * 70;
      q.position.set(mische(von[0], nach[0] + dx, u), mische(von[1], nach[1], u * u) + 46 * Math.sin(Math.PI * u), 0);
      q.rotation.z = schein ? 0.5 * Math.sin(u * 7 + i) : u * 9; q.scale.set((schein ? 1 : Math.abs(Math.cos(u * 10 + i)) * 0.7 + 0.3) * gr, gr, 1);
    });
  } };
}

/**
 * Rückblende als Schattenriss vor dem Abendrot: Frau mit langem Zopf breitet schützend die Arme aus, zwei Kinder hinter ihr,
 * rechts der große Schatten mit Sägenase; ein Windrad fällt in den Staub. Keine Waffe, keine Gewalt im Bild.
 * zeichne(t, t0, x, y, s): Fußpunkt der Frau = (x, y).
 */
export function schattenriss(b, ebene) {
  const g = gruppe(b, ebene), D = 0x1c1420, opt = (o) => ({ kontur: 0, ordnung: o });
  const himmel = new THREE.Group(); g.add(himmel);
  [[0xf2b060, 1500], [0xea8a4a, 760], [0xd8603c, 420], [0x9a3c46, 180]].forEach(([f, h], i) => himmel.add(flaeche(b.stil, R(-1500, -200, 1500, h), f, { ordnung: -10 + i })));
  himmel.add(flaeche(b.stil, ellipse(-260, 300, 150, 150, 0, 30), 0xffe0a0, { ordnung: -5 }));
  for (let i = 0; i < 5; i++) himmel.add(flaeche(b.stil, ellipse(-700 + i * 330, 760 + (i % 2) * 120, 220, 34, 0, 16), 0xf6c88a, { ordnung: -6 }));
  // Hügel, Haus, Mandarinenbäume als dunkle Flächen
  g.add(flaeche(b.stil, [[-1500, -400], [-1500, 40], [-900, 90], [-300, 20], [300, 50], [900, 0], [1500, 60], [1500, -400]], D, { ordnung: 0 }));
  g.add(flaeche(b.stil, [[-760, 60], [-760, 250], [-640, 340], [-520, 250], [-520, 60]], D, { ordnung: 0 }));
  for (const x of [-1000, -360, 620, 940]) { g.add(flaeche(b.stil, R(x - 10, 20, x + 10, 190), D, { ordnung: 0 })); g.add(flaeche(b.stil, ellipse(x, 250, 110, 90, 0, 18), D, { ordnung: 0 })); for (let i = 0; i < 4; i++) g.add(flaeche(b.stil, ellipse(x - 60 + i * 40, 230 + (i % 2) * 50, 12, 12, 0, 10), 0xf08a2a, { ordnung: 1 })); }
  // Frau (Bellemere): Kopf mit Irokesen-Zopf, Arme ausgebreitet
  const frau = new THREE.Group(); g.add(frau);
  frau.add(form(b.stil, [[-46, 0], [-18, 0], [-14, 250], [-52, 250]], D, opt(2))); frau.add(form(b.stil, [[18, 0], [46, 0], [52, 250], [14, 250]], D, opt(2)));
  frau.add(form(b.stil, [[-62, 240], [62, 240], [70, 470], [-70, 470]], D, opt(2)));
  frau.add(form(b.stil, [[-64, 468], [-250, 520], [-262, 486], [-70, 410]], D, opt(2))); frau.add(form(b.stil, [[64, 468], [250, 520], [262, 486], [70, 410]], D, opt(2)));
  frau.add(form(b.stil, ellipse(0, 540, 56, 62, 0, 20), D, opt(3)));
  frau.add(form(b.stil, [[-30, 590], [0, 660], [30, 590]], D, opt(3))); frau.add(form(b.stil, [[20, 580], [110, 600], [150, 470], [120, 460], [86, 560], [20, 548]], D, opt(3)));   // Haarkamm + langer Zopf
  // zwei Kinder hinter ihr (klein, klammern sich an)
  const kind = (x, h, zopf) => { const k = new THREE.Group(); k.position.x = x; k.add(form(b.stil, [[-30, 0], [30, 0], [34, h * 0.62], [-34, h * 0.62]], D, opt(2))); k.add(form(b.stil, ellipse(0, h * 0.8, 40, 42, 0, 18), D, opt(3))); if (zopf) { k.add(form(b.stil, [[-36, h * 0.8], [-66, h * 0.62], [-52, h * 0.58], [-30, h * 0.72]], D, opt(3))); k.add(form(b.stil, [[36, h * 0.8], [66, h * 0.62], [52, h * 0.58], [30, h * 0.72]], D, opt(3))); } k.add(form(b.stil, [[28, h * 0.5], [84, h * 0.62], [88, h * 0.54], [30, h * 0.4]], D, opt(2))); g.add(k); return k; };
  const k1 = kind(-150, 250, false), k2 = kind(-270, 210, true);
  // großer Schatten mit Sägenase (steht nur da, Arm gesenkt)
  const ar = new THREE.Group(); g.add(ar);
  ar.add(form(b.stil, [[-150, 0], [150, 0], [190, 520], [130, 700], [-130, 700], [-190, 520]], D, opt(2)));
  ar.add(form(b.stil, ellipse(0, 790, 100, 104, 0, 22), D, opt(3)));
  ar.add(form(b.stil, [[-90, 800], [-250, 830], [-240, 812], [-216, 806], [-222, 790], [-192, 786], [-196, 770], [-164, 768], [-168, 752], [-90, 760]], D, opt(3)));   // Sägenase nach links
  ar.add(form(b.stil, [[-30, 880], [0, 990], [40, 880]], D, opt(3)));                                                // Rückenflosse
  ar.add(form(b.stil, [[-186, 640], [-250, 380], [-200, 360], [-140, 600]], D, opt(2)));
  // Windrad (fällt)
  const wr = new THREE.Group(), rad = new THREE.Group(); g.add(wr); wr.add(rad);
  wr.add(form(b.stil, R(-3, -110, 3, 0), D, opt(4)));
  for (let i = 0; i < 4; i++) { const f = form(b.stil, [[0, 0], [44, 10], [30, 40]], i % 2 ? 0xf6c88a : 0xc4262e, { kontur: 0.5, ordnung: 5 }); f.rotation.z = (i / 4) * TAU; rad.add(f); }
  const staub = []; for (let i = 0; i < 6; i++) { const m = flaeche(b.stil, ellipse(0, 0, 40, 22, 0, 12), 0x6a4a4a, { alpha: 0.55, ordnung: 6 }); g.add(m); staub.push(m); }
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, x, y, s = 1, an = true) {
    g.visible = an; if (!an) return;
    g.position.set(x, y, 0); g.scale.setScalar(s);
    const u = t - t0;
    frau.position.set(0, 20, 0); frau.rotation.z = 0.012 * Math.sin(t * 2.1); frau.scale.y = 1 + 0.006 * Math.sin(t * 3);
    k1.position.y = 22; k2.position.y = 24; k1.rotation.z = 0.02 * Math.sin(t * 5); k2.rotation.z = 0.025 * Math.sin(t * 6 + 1);
    ar.position.set(mische(900, 640, ease(klemme(u / 1.2))), 14, 0); ar.rotation.z = 0.01 * Math.sin(t * 1.3);
    // Windrad: fällt aus Kinderhöhe, dreht sich, bleibt im Staub liegen
    const f = klemme((u - 0.35) / 0.55), fy = mische(190, 34, f * f), lieg = f >= 1;
    wr.position.set(-390 - 60 * f, fy, 0); wr.rotation.z = lieg ? 1.45 : 1.45 * f; rad.rotation.z = lieg ? 2.2 : t * 9;
    staub.forEach((m, i) => { const v = klemme((u - 0.9 - i * 0.03) / 0.9); m.visible = v > 0 && v < 1; m.position.set(-450 + (i - 2.5) * 46 * (0.4 + v), 40 + 60 * v, 0); m.scale.setScalar(0.5 + 1.4 * v); });
  } };
}

/**
 * Ruffys gedehntes Bein: kurze blaue Hose mit Fransensaum an der Hüfte, Hautbein (in der Mitte dünner gezogen), Knöchel, Fuß und Sandale.
 * setze(huefte [x,y], fuss [x,y], { breite, an, fussRot }): Fußsohle zeigt in Beinrichtung nach außen.
 */
export function gummiBein(b, ebene, n = 14) {
  const g = gruppe(b, ebene), HAUT = 0xf3c69c, HS = 0xd9a47a, teile = [], rand = [];
  for (let i = 0; i < n; i++) { const r = form(b.stil, R(0, -1, 1, 1), 0x1c1a24, { kontur: 0, ordnung: 0 }), m = form(b.stil, R(0, -1, 1, 1), HAUT, { kontur: 0, ordnung: 1 }), s = form(b.stil, R(0, -1, 1, -0.45), HS, { kontur: 0, ordnung: 2 }); g.add(r); g.add(m); g.add(s); teile.push([r, m, s]); }
  const hose = new THREE.Object3D(); g.add(hose);
  // Hosenbein wie an der Figur (Hose 3f76c6, Schatten 264a8c, heller Umschlag e3ecf6): oben rund (liegt an der Hüfte an), nach unten leicht schmaler
  hose.add(form(b.stil, [[-50, 96], [-56, -30], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1 - i / 8); return [56 * Math.cos(a), -30 - 44 * Math.sin(a)]; }), [56, -30], [50, 96]], 0x3f76c6, { kontur: 1, ordnung: 4 }));
  hose.add(form(b.stil, [[-54, -28], [-34, -28], [-33, 86], [-49, 86]], 0x264a8c, { kontur: 0, ordnung: 5 }));
  hose.add(form(b.stil, [[-53, 84], [53, 84], [56, 120], [-56, 120]], 0xe3ecf6, { kontur: 0.9, ordnung: 6 }));                       // Umschlag
  hose.add(form(b.stil, [[-53, 84], [-34, 84], [-35, 120], [-56, 120]], 0xa5bad6, { kontur: 0, ordnung: 7 }));
  const fuss = new THREE.Object3D(); g.add(fuss);
  fuss.add(form(b.stil, ellipse(0, 0, 30, 26, 0, 16), HAUT, { kontur: 0.9, ordnung: 7 }));                            // Knöchel
  fuss.add(form(b.stil, [[-34, 8], [34, 8], [40, 46], [100, 52], [118, 70], [110, 86], [-36, 86]], HAUT, { kontur: 0.9, ordnung: 8 }));   // Fuß (Zehen nach +x)
  for (let i = 0; i < 4; i++) fuss.add(form(b.stil, ellipse(112 - i * 3, 60 + i * 7, 8, 5, 0, 8), HS, { kontur: 0.4, ordnung: 9 }));                // Zehen
  fuss.add(form(b.stil, [[-42, 84], [124, 84], [128, 100], [-44, 100]], 0x8a5a30, { kontur: 0.9, ordnung: 10 }));     // Sandalensohle
  fuss.add(form(b.stil, [[20, 8], [34, 8], [72, 86], [58, 86]], 0x6a4326, { kontur: 0.6, ordnung: 11 }));            // Riemen
  fuss.add(form(b.stil, [[-30, 30], [-18, 30], [20, 86], [6, 86]], 0x6a4326, { kontur: 0.6, ordnung: 11 }));
  g.visible = false; void rand;
  return { gruppe: g, setze(p0, p1, { breite = 44, an = true, s = 1, spiegel = 1, fussS = 1 } = {}) {
    g.visible = an; if (!an) return;
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, w = Math.atan2(dy, dx), nx = -dy / L, ny = dx / L, zug = klemme((L - 500) / 2500);
    const pt = (u) => { const q = 60 * s * Math.sin(u * Math.PI) * (L > 900 ? 1 : L / 900) * spiegel; return [p0[0] + dx * u + nx * q, p0[1] + dy * u + ny * q]; };
    teile.forEach(([r, m, sh], i) => {
      const a = pt(i / n), c = pt((i + 1) / n), l = Math.hypot(c[0] - a[0], c[1] - a[1]) + 2, ww = Math.atan2(c[1] - a[1], c[0] - a[0]);
      const br = breite * s * (1 - 0.5 * zug * Math.sin(((i + 0.5) / n) * Math.PI));
      for (const [o, d] of [[r, br + 4.5], [m, br], [sh, br]]) { o.position.set(a[0], a[1], 0); o.rotation.z = ww; o.scale.set(l, d, 1); }
    });
    hose.position.set(p0[0], p0[1], 0); hose.rotation.z = w - Math.PI / 2; hose.scale.set(s * breite / 44 * 0.7, s * 1.05, 1);                                    // so breit wie das Bein (vorher doppelt so breit: wirkte wie ein Klotz)
    fuss.position.set(p1[0], p1[1], 0); fuss.rotation.z = w - Math.PI / 2; fuss.scale.set(s * spiegel * fussS, s * fussS, 1);
  } };
}

/** Karten-Blätter und Federn, die aus einem Punkt (Fenster) wirbeln. zeichne(t, t0, [x, y], { weite, hoch, dauer, richtung }). */
export function blaetter(b, ebene, n = 14, seed = 3) {
  const g = gruppe(b, ebene), teile = [];
  for (let i = 0; i < n; i++) {
    const q = new THREE.Group(), feder = i % 3 === 2;
    if (feder) { q.add(form(b.stil, [[-34, 0], [-10, 10], [30, 6], [40, 0], [30, -6], [-10, -10]], 0xf8f6f0, { kontur: 0.6, ordnung: i })); q.add(flaeche(b.stil, R(-34, -1.4, 40, 1.4), 0x9a9086, { ordnung: i + 0.3 })); }
    else { q.add(form(b.stil, R(-30, -22, 30, 22), 0xf0e0b8, { kontur: 0.7, ordnung: i })); q.add(form(b.stil, [[-20, -6], [-6, 8], [8, -2], [18, 10], [20, -12], [-16, -14]], 0x9cc06a, { kontur: 0.3, ordnung: i + 0.3 })); q.add(flaeche(b.stil, R(-22, 14, 14, 16.5), 0xc4262e, { ordnung: i + 0.4 })); }
    q.visible = false; g.add(q); teile.push(q);
  }
  return { gruppe: g, zeichne(t, t0, p, { weite = 520, hoch = 380, dauer = 2.2, richtung = 0, groesse = 1 } = {}) {
    teile.forEach((q, i) => {
      const u = (t - t0 - i * 0.045) / dauer; q.visible = u > 0 && u < 1; if (!q.visible) return;
      const r = (zufall(seed, i) - 0.5 + richtung * 0.5) * 2, v = 1 - (1 - u) ** 2;
      q.position.set(p[0] + r * weite * v + 40 * Math.sin(t * 3 + i), p[1] + hoch * (zufall(seed, i + 30) * 1.2) * Math.sin(u * 2.4) - 240 * u * u, 0);
      q.rotation.z = t * (2 + 3 * zufall(seed, i + 9)) + i; q.scale.set(groesse * (0.35 + 0.65 * Math.abs(Math.cos(t * 5 + i))), groesse, 1);
    });
  } };
}

/**
 * Laub-Wischer (Ortswechsel ohne harten Sprung): ein dichter Schwung Mandarinenlaub mit Früchten fegt quer durchs Bild; in der Mitte (tM)
 * ist das Bild ganz von Blättern bedeckt (vielfarbig, kein Einfarb-Bild) – genau dann wechselt der Ort. zeichne(t, tM | [tM…]).
 */
export function laubWischer(b, { farben = [0x3f7a3a, 0x5a9a44, 0x2f5f34, 0x74ac50], frucht = 0xf08a2a, dauer = 0.5, seed = 11 } = {}) {
  const g = new THREE.Group(); b.hudEbene(g, 93);
  const BR = 1080, HO = 1920, W = 1500;
  for (let i = 0; i < 150; i++) {
    const x = zufall(seed, i) * W - W / 2, y = zufall(seed, i + 500) * (HO + 200) - 100, l = 120 + 110 * zufall(seed, i + 900), rot = zufall(seed, i + 300) * TAU;
    const o = form(b.stil, [[-l, 0], [-l * 0.4, l * 0.32], [l * 0.5, l * 0.26], [l, 0], [l * 0.5, -l * 0.26], [-l * 0.4, -l * 0.32]], farben[i % farben.length], { kontur: 0.6, ordnung: i * 0.01 });
    o.position.set(x, y, 0); o.rotation.z = rot; g.add(o);
    if (i % 9 === 0) { const f = form(b.stil, ellipse(0, 0, 46, 44, 0, 16), frucht, { kontur: 0.8, ordnung: 2 + i * 0.01 }); f.position.set(x + 30, y - 20, 0); g.add(f); }
  }
  g.add(flaeche(b.stil, R(-W / 2 + 120, -100, W / 2 - 120, HO + 100), farben[2], { ordnung: -1 }));
  g.visible = false;
  return { gruppe: g, dauer, zeichne(t, zeiten) {
    const l = [].concat(zeiten); let tM = l[0]; for (const z of l) if (Math.abs(t - z) < Math.abs(t - tM)) tM = z;
    const u = (t - tM) / dauer;                                                                                         // −0,5 … 0,5
    g.visible = Math.abs(u) < 0.5; if (!g.visible) return;
    g.position.set(BR / 2 - u * (BR + W) , 0, 0); g.rotation.z = 0;
  } };
}

/** Kleiner Treffer-Stern (Kopfstoß, Faust auf Metall). zeichne(t, t0, [x, y], groesse). */
export function trefferStern(b, ebene, farbe = 0xfff0a0) {
  const g = gruppe(b, ebene), z = 10, pts = Array.from({ length: z * 2 }, (_, i) => { const a = (i / (z * 2)) * TAU, r = i % 2 ? 0.45 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
  g.add(form(b.stil, pts.map(([x, y]) => [x * 100, y * 100]), farbe, { kontur: 0.9, ordnung: 0 })); g.add(form(b.stil, pts.map(([x, y]) => [x * 52, y * 52]), 0xffffff, { kontur: 0, ordnung: 1 }));
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, p, gr = 1, dauer = 0.28) { const u = (t - t0) / dauer; g.visible = u > 0 && u < 1; if (!g.visible) return; g.position.set(p[0], p[1], 0); g.scale.setScalar(gr * (0.5 + 1.1 * Math.sin(u * Math.PI * 0.8))); g.rotation.z = u * 0.6; } };
}

/** Rauchwölkchen einer Kanone / Staubstoß: n Bälle, die von p aus in Richtung r wachsen und vergehen. */
export function puff(b, ebene, n = 6, farbe = 0xe8e2d6) {
  const g = gruppe(b, ebene), teile = [];
  for (let i = 0; i < n; i++) { const m = form(b.stil, ellipse(0, 0, 40, 36, 0, 14), i % 2 ? farbe : mischFarbe(farbe, 0x8a8478, 0.25), { kontur: 0.7, ordnung: i }); m.visible = false; g.add(m); teile.push(m); }
  return { gruppe: g, zeichne(t, t0, p, { r = [1, 0.3], weite = 220, dauer = 0.9, groesse = 1 } = {}) {
    teile.forEach((m, i) => { const u = (t - t0 - i * 0.03) / dauer; m.visible = u > 0 && u < 1; if (!m.visible) return; const v = 1 - (1 - u) ** 2, q = zufall(5, i) - 0.5; m.position.set(p[0] + r[0] * weite * v * (0.5 + zufall(6, i)) + q * 60 * v, p[1] + r[1] * weite * v + q * 80 * v + 60 * u, 0); m.scale.setScalar(groesse * (0.4 + 1.3 * v) * (1 - 0.6 * u * u)); });
  } };
}
function mischFarbe(a, c, k) { const A = new THREE.Color(a), C = new THREE.Color(c); return A.lerp(C, k).getHex(); }

/** Alle Materialfarben eines Dings (Schiff) Richtung dunkel ziehen – einmal beim Bau. */
const GETOENT = new WeakSet();
export function toeneDunkel(wurzel, k = 0.6, ziel = 0x23212c) {
  const Z = new THREE.Color(ziel);
  wurzel.traverse((o) => {
    const ms = o.material ? [].concat(o.material) : [];
    for (const m of ms) { if (GETOENT.has(m)) continue; GETOENT.add(m); const c = m.uniforms?.farbe?.value ?? m.color; if (c?.isColor) c.lerp(Z, k); }
    const g = o.geometry; if (!g) return;
    for (const n of ['farbe', 'color']) { const at = g.attributes?.[n]; if (!at || GETOENT.has(at) || at.itemSize < 3) continue; GETOENT.add(at);
      const ar = at.array; for (let i = 0; i < ar.length; i += at.itemSize) { ar[i] += (Z.r - ar[i]) * k; ar[i + 1] += (Z.g - ar[i + 1]) * k; ar[i + 2] += (Z.b - ar[i + 2]) * k; } at.needsUpdate = true; }
  });
}
export { klemme, mische, ease, weich };

/** Kleine Knack-Striche (Fäusteknacken): kn.zeichne(t, [t1, t2, …], [x, y], groesse) – je Zeitpunkt 0,2 s lang drei kurze Striche. */
export function knack(b, ebene) {
  const g = gruppe(b, ebene);
  for (const [w, l] of [[0.5, 30], [1.25, 36], [2.0, 30], [2.75, 24]]) { const q = form(b.stil, [[14, -3], [14 + l, -2], [14 + l, 2], [14, 3]], 0x1c1a24, { kontur: 0 }); q.rotation.z = w; g.add(q); }
  g.visible = false;
  return { gruppe: g, zeichne(t, zeiten, p, gr = 1) {
    const te = zeiten.find((z) => t >= z && t < z + 0.2); g.visible = te !== undefined; if (!g.visible) return;
    const u = (t - te) / 0.2; g.position.set(p[0], p[1], 0); g.scale.setScalar(gr * (0.7 + 0.8 * u));
  } };
}

/** Unterschenkel und Füße einer frontal knienden Figur (liegen seitlich nach hinten am Boden): kb.setze([knieL, knieR] in Weltmaß, m, an).
 *  Auf eine Ebene UNTER der Figur legen. haut = Hautfarbe. */
export function knieBeine(b, ebene, haut = 0xf7d3b3) {
  const g = gruppe(b, ebene), seiten = [1, -1].map((sg) => {
    const q = new THREE.Object3D(); g.add(q);
    q.add(form(b.stil, [[-sg * 10, -26], [sg * 34, -30], [sg * 150, 6], [sg * 150, 44], [sg * 30, 30], [-sg * 10, 26]], haut, { kontur: 1, ordnung: 1 }));          // Unterschenkel, nach hinten verkürzt
    q.add(form(b.stil, [[sg * 140, 2], [sg * 188, 12], [sg * 196, 40], [sg * 176, 54], [sg * 140, 46]], haut, { kontur: 1, ordnung: 2 }));                             // Fuß (Sohle zeigt nach hinten)
    q.add(form(b.stil, [[sg * 150, 44], [sg * 178, 54], [sg * 196, 40], [sg * 198, 50], [sg * 178, 64], [sg * 148, 54]], 0x8a5a30, { kontur: 0.8, ordnung: 3 }));     // Sandalensohle
    return q;
  });
  g.visible = false;
  return { gruppe: g, setze(knie, m = 1, an = true) { g.visible = an; if (!an) return; seiten.forEach((q, i) => { q.position.set(knie[i][0], knie[i][1], 0); q.scale.set(m * 0.5 * 0.55, m * 0.5, 1); }); } };   // nach hinten verkürzt: Füße liegen dicht neben den Knien, nicht weit zur Seite
}
