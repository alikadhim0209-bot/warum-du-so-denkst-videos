// figur_amazone_plus.js – Kriegerin der Fraueninsel (Amazon Lily, One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“.
// Film ruffyleben01: Frauen der Insel, Kriegerinnen mit Schlangen (Satz 118; Hintergrund). Baukasten: hilf_mensch_plus.js (Maßstab 850 px je Meter, Höhe 1,82 m = sk 0,915).
// Merkmale: hochgewachsen und kräftig-schlank, schmale Schultern/Taille (RB 0,8, taille 0,14), sehr lange offene Haare (bis Rücken/Hüfte, Länge je nr), Haut gebräunt,
// kurzes Oberteil (bauchfrei, kriegerisches Rot mit Goldkante), kurzer Lederrock mit Zackensaum, hohe braune Stiefel, Goldschmuck an Oberarm und Handgelenk,
// Kriegsbemalung auf Wange und Stirn (je nr anders). SCHLANGENBOGEN: ein grüner Schlangenkörper mit Kopf (Zunge) oben und Schwanzspitze unten bildet den Bogen (Z.waffe = 'bogen'),
// Sehne gespannt zwischen den Enden, Pfeil mit Federn. nr 0–5: sechs verschiedene Frauen (Haarfarbe/-länge, Hautton, Gesicht, Bemalung, 3+ Merkmale). FARBEN: siehe C.
// Posen: stehen, bogen (Pfeil angelegt, gespannt), wache (Bogen gesenkt, Hand an der Hüfte), jubeln. Gesichter: standard, neutral, ernst, wut, hohn, traurig, schreck, lachen.
// Schnittstelle wie Ruffy: erstelleAmazone(stil, { x, y, massstab, nr }). Menge: mengeAmazone(stil, { anzahl, breite, tiefe, massstab, x, y }).
import { baueMensch, satz, POSEN_BASIS, B, sanft, kapsel, kurve, TINTE, ellipse, rohr } from './hilf_mensch_plus.js';
import { erstelleMenge } from './hilf_menge_plus.js';

const TEINT = [0xe6b890, 0xa5693f, 0xf3d2b4, 0xd2a070, 0x8a5634, 0xf0cfc0];
const HAAR = [0x15141a, 0xe6e2ee, 0xb83a1c, 0xe0c068, 0x3a1e12, 0x1d3a4a];
const VAR = [
  { haut: 0, haar: 0, laenge: -380, kb: 0.95, kiefer: 0.9, nase: 0.85, brauDick: 6, merk: ['muttermal', 'sommer', 'narbeBraue'], iris: [0x14202a, 0x4a7a5a, 0xa0d0b0], paint: 'streifen' },
  { haut: 1, haar: 1, laenge: -300, kb: 0.9, kiefer: 0.84, nase: 0.95, brauDick: 7, merk: ['falten', 'narbeWange', 'augenringe'], iris: [0x10101c, 0x3a4a8a, 0x9ab0e8], paint: 'punkte', hb: 1 },
  { haut: 2, haar: 2, laenge: -430, kb: 1.0, kiefer: 0.92, nase: 0.9, brauDick: 6, merk: ['sommer', 'muttermal', 'augenringe'], iris: [0x1c1210, 0x6a5a22, 0xd8c070], paint: 'strich' },
  { haut: 3, haar: 3, laenge: -260, kb: 1.06, kiefer: 1.0, nase: 1.1, brauDick: 8, merk: ['narbeWange', 'sommer', 'muttermal'], iris: [0x1c1210, 0x4a2f22, 0x8a5e44], paint: 'streifen' },
  { haut: 4, haar: 4, laenge: -350, kb: 0.99, kiefer: 0.96, nase: 1.0, nasenForm: 1, brauDick: 9, merk: ['augenringe', 'narbeBraue', 'muttermal'], iris: [0x0e0c0c, 0x2e1c14, 0x70502e], paint: 'punkte' },
  { haut: 5, haar: 5, laenge: -320, kb: 0.92, kiefer: 0.88, nase: 0.8, brauDick: 5, merk: ['sommer', 'narbeWange', 'augenringe'], iris: [0x0c1c24, 0x2e6a7a, 0x8ad0e0], paint: 'strich' },
];
const variante = (nr) => { const v = VAR[((nr % 6) + 6) % 6]; return { ...v, haarStil: 'lang', _haut: TEINT[v.haut], _haar: HAAR[v.haar], hg: 1, arm: 1.3, bein: 1.15, hoch: 0.98 + (nr % 3) * 0.02 }; };
const GRUEN = 0x4ea04a, GRUENS = 0x2a6a2c;

const AMAZONE = {
  name: 'amazone', sk: 1.82 / 1.99, RB: 0.8, taille: 0.14, hg: 1.0, hb: 1.0, maennlich: false, oberteil: 'bauchfrei', aermel: 'ohne', hose: 'rock', schuh: 'stiefel', rockL: 640, haarStil: 'lang', bauchnabel: true,
  V: variante,
  C: (V) => {
    const F = { haut: V._haut, hautS: satz(V._haut).s, hautL: 0x8a4a2c, hautH: satz(V._haut).g, nagel: 0xf6d6c8, haar: V._haar, haarL: satz(V._haar).l, haarG: satz(V._haar).g, braue: satz(V._haar).l, narbe: 0xa8483c, mund: 0xa8202e, zunge: 0xd9605e, zahn: 0xfbfaf5, bart: V._haar };
    F.hautL = 0x8a4a2c;
    return { F, haut: satz(V._haut, { s: F.hautS, l: F.hautL, g: F.hautH }), top: satz(0xc8442c, { s: 0x84201a, r: 0xa8321e, l: 0x4e0e0a, g: 0xf2866a }), hose: satz(0x7a4a2a, { s: 0x4a2a14, r: 0x643a1e, l: 0x28140a, g: 0xb07a4a }),
      schuh: satz(0x5a3a22, { s: 0x2e1a0c, r: 0x44280e, l: 0x180c04, g: 0x9a6a3e }), haar: satz(V._haar, { l: F.haarL }), gold: satz(0xe2b23c, { s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 }),
      schlange: satz(GRUEN, { s: GRUENS, r: 0x3a8a3c, l: 0x143a18, g: 0xa8e090 }) };
  },
  deko: {
    nachRumpf(c) {                                                       // Goldrand am Oberteil, Gürtel mit Rock-Saum-Zacken
      const { T, C, R, F } = c;
      for (const s of [-1, 1]) T.linie(R([[s * 6, 1140], [s * 70, 1150], [s * 126, 1148]]), 6, 0xe2b23c, { a: 0.9, e: 0.9 }) && T.linie(R([[s * 6, 1136], [s * 70, 1146], [s * 126, 1144]]), 2.4, 0xfff0a0, { a: 0.5, e: 0.5 });
      const g = T.form([kurve(R([[-124, 984, 1], [0, 978], [124, 984, 1], [128, 932, 1], [0, 926], [-128, 932, 1]]))], C.gold, { d: 8, kontur: 5.5, schraff: false });
      for (const u of [-90, -45, 0, 45, 90]) T.flaeche([ellipse(...R([[u, 955]])[0].slice(0, 2), 8, 8)], { farbe: 0xfff0a0, kontur: 2.4 });
      void g; void F;
    },
    kopfZusatz(c) {                                                      // Goldreif im Haar
      const { T, C, H, si } = c, n = (q) => q.map(([u, v]) => H([u + si * 10, v]));
      const r = T.form([kurve(n([[-96, 196, 1], [-60, 214], [0, 220], [60, 214], [96, 196, 1], [96, 184, 1], [60, 200], [0, 206], [-60, 200], [-96, 184, 1]]))], C.gold, { d: 4, kontur: 4.6, schraff: false });
      T.flaeche([ellipse(...n([[0, 214]])[0].slice(0, 2), 10, 12)], { farbe: 0xc8442c, kontur: 3 }); void r;
    },
    gesicht(c, r, l) {                                                   // Kriegsbemalung, je nr anders
      const { V, G, T } = c, rot = 0xb02a2a, w = 5;
      for (const s of [-1, 1]) {
        if (V.paint === 'streifen') for (const k of [0, 1, 2]) l([[s * (40 + k * 8), 96 - k * 6], [s * (66 + k * 6), 78 - k * 6]], w, rot, { a: 0.9, e: 0.5 });
        else if (V.paint === 'punkte') { for (const [u, v] of [[44, 80], [56, 74], [66, 66], [50, 66], [62, 54]]) T.clip(r, ellipse(...G([s * u, v]).slice(0, 2), 5.4, 5.4), rot); l([[s * 30, 172], [s * 36, 150]], w, rot, { a: 0.9, e: 0.5 }); }
        else { l([[s * 50, 112], [s * 62, 60]], w + 1, rot, { a: 0.5, e: 0.5 }); l([[s * 24, 164], [s * 24, 184]], w, rot, { a: 0.9, e: 0.9 }); }
      }
    },
    aermelZusatz() {},
    vorArmen(c) {                                                        // Schlangenbogen (liegt hinter den Händen)
      const { Z, W } = c; if (!Z.waffe) return;
      const g = W.hand_L.p;
      if (Z.waffe === 'bogen') bogen(c, [g[0] + 6, g[1]], 1, W.hand_R.p);
      else if (Z.waffe === 'getragen') bogen(c, [g[0] + 4, g[1] + 20], 0.74, null);
    },
    nachAllem(c) {                                                       // Goldreife an Oberarm und Handgelenk
      const { T, C, W } = c;
      for (const X of ['L', 'R']) {
        const a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p;
        const band = (p, q, rad, br) => { const u = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...u) || 1, n = [-u[1] / l, u[0] / l], m = [p[0] + u[0] * br, p[1] + u[1] * br]; T.form([kapsel([m[0] + n[0] * rad, m[1] + n[1] * rad], [m[0] - n[0] * rad, m[1] - n[1] * rad], 10, 10)], C.gold, { d: 4, kontur: 4.6, schraff: false }); };
        band(a, e, 36, 0.22); band(e, h, 24, 0.78);
      }
    },
  },
  posen: {},
};

/** Schlangenbogen: Griff bei g, Kopf der Schlange oben (offenes Maul, Zunge), Schwanz unten; Sehne zur ziehenden Hand z (oder keine). */
function bogen(c, g, mass, z) {
  const { T, C, Z } = c, sp = Z.bogenZug ?? 1;
  const top = [g[0] - 80 * mass, g[1] + 360 * mass], bot = [g[0] - 60 * mass, g[1] - 360 * mass];
  const rh = rohr([bot, g, top], [[0, 11], [0.3, 19], [0.6, 25], [0.92, 27], [1, 30]], 30, 0.5), r = T.form(rh.polys, C.schlange, { d: 9, kontur: 5.5 });
  for (let t = 0.06; t < 0.92; t += 0.07) { const p = rh.an(t, 0), q = rh.an(t, 0.8), q2 = rh.an(t, -0.8); T.linie([q2, p, q], 2.4, 0x143a18, { ref: r, a: 0.5, e: 0.5 }); T.flaeche([[p, rh.an(t + 0.03, 0.55), rh.an(t + 0.06, 0), rh.an(t + 0.03, -0.55)]], { farbe: 0xe8d060, kontur: 0 }); }
  T.linie([rh.an(0.05, 0.9), rh.an(0.5, 0.9), rh.an(0.95, 0.9)], 3, C.schlange.g, { ref: r, a: 0.3, e: 0.3 });
  const hk = T.form([kurve([[top[0] - 28, top[1] - 6, 1], [top[0] - 34, top[1] + 34], [top[0] - 10, top[1] + 74], [top[0] + 26, top[1] + 56], [top[0] + 36, top[1] + 20, 1], [top[0] + 14, top[1] - 10]])], C.schlange, { d: 7, kontur: 5.5 });   // Kopf
  T.flaeche([ellipse(top[0] - 4, top[1] + 44, 9, 8)], { farbe: 0xe8d030, kontur: 3 }); T.clip(hk, ellipse(top[0] - 2, top[1] + 45, 2.6, 6), TINTE);
  T.linie([[top[0] + 8, top[1] + 14], [top[0] + 40, top[1] + 8], [top[0] + 56, top[1] + 22]], 3, 0xd03a48, { a: 0.9, e: 0.3 }); T.linie([[top[0] + 40, top[1] + 8], [top[0] + 58, top[1] - 2]], 2.6, 0xd03a48, { a: 0.9, e: 0.3 });   // Zunge
  T.flaeche([[[top[0] + 18, top[1] + 8], [top[0] + 24, top[1] - 8], [top[0] + 14, top[1] - 4]]], { farbe: 0xfbfaf5, kontur: 2.4 });   // Giftzahn
  if (z) {                                                               // Sehne und Pfeil
    T.linie([top, [z[0], z[1]], bot], 3.4, 0xe8e4d0, { a: 1, e: 1 });
    const pf = [z[0] + 40, z[1] + 4], sp0 = [g[0] + 190, g[1] + 6];
    T.linie([pf, sp0], 7, TINTE, { a: 1, e: 1 }); T.linie([pf, sp0], 3.6, 0xc8a070, { a: 1, e: 1 });
    T.flaeche([[[sp0[0], sp0[1] + 18], [sp0[0] + 64, sp0[1]], [sp0[0], sp0[1] - 18]]], { farbe: 0xc4cad6, kontur: 3.6 });
    for (let k = 0; k < 3; k++) T.flaeche([[[pf[0] + k * 14, pf[1]], [pf[0] + k * 14 + 22, pf[1] + 22], [pf[0] + k * 14 + 34, pf[1] + 18], [pf[0] + k * 14 + 14, pf[1]], [pf[0] + k * 14 + 34, pf[1] - 18], [pf[0] + k * 14 + 22, pf[1] - 22]]], { farbe: 0xd8402e, kontur: 2.4 });
  } else T.linie([top, bot], 2.6, 0xe8e4d0, { a: 1, e: 1 });
  void sp;
}

export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [90, B]).stelle('R', [-90, B]).greife('L', [210, 850], 0.06).greife('R', [-210, 850], -0.06); },
  wache(fig, Z, K) {                                                     // Bogen locker in der linken Hand, rechte Hand an der Hüfte
    K.becken.position.set(8, 900, 0); K.becken.rotation.z = 0.03; K.brust.rotation.z = -0.03; K.kopf.rotation.z = 0.05;
    fig.stelle('R', [-86, B]).stelle('L', [110, B]); fig.greife('L', [250, 870], 0.1); Z.arm.L = 'vor'; Z.hand.L = 'faust'; Z.waffe = 'getragen'; fig.greife('R', [-128, 960], 0.9); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
  },
  bogen(fig, Z, K) {                                                     // gespannt: linker Arm gestreckt, rechte Hand zieht die Sehne zum Kinn
    K.becken.position.set(12, 886, 0); K.brust.rotation.z = -0.04; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.03; Z.dreh = -0.1;
    fig.stelle('L', [170, B]).stelle('R', [-120, B]); fig.greife('L', [600, 1300]); fig.greife('R', [70, 1300], null, { knick: -1 });
    Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.hand.L = 'faust'; Z.hand.R = 'faust'; Z.waffe = 'bogen';
  },
  jubeln(fig, Z, K) { POSEN_BASIS.jubeln(fig, Z, K); },
};
AMAZONE.posen = POSEN;
export const LUFT = ['rennen', 'umfallen', 'kippen'];
export function erstelleAmazone(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {}) { return baueMensch(stil, { x, y, massstab, nr }, AMAZONE); }

// ---------- Menge ----------
const MV = (nr) => { const v = VAR[nr % 6]; return { haut: TEINT[v.haut], haar: HAAR[v.haar], top: [0xc8442c, 0x8a3a8a, 0x2e7a5a][nr % 3], hose: TEINT[v.haut], schuh: 0x5a3a22, kopf: 'lang', rock: [0x7a4a2a, 0x9a6a3a][nr % 2], bauchfrei: true, ermel: TEINT[v.haut], waffe: 'schwert', guertel: 0xe2b23c, breit: 0.82, hoehe: 0.98 + (nr % 3) * 0.02, kopfGr: 1 }; };
export function mengeAmazone(stil, o = {}) { return erstelleMenge(stil, o, { name: 'amazone', anzahlVarianten: 6, variante: MV }); }
