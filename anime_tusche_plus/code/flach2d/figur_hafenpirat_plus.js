// figur_hafenpirat_plus.js – grobe Hafenpiraten / Schläger (Bluejam-Piraten, One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
// erstelleHafenpirat(stil,{x,y,massstab,nr})   nr 0 = ANFÜHRER, nr 1…5 = Schläger (6 deutlich verschiedene Aussehen: AUSSEHEN.length = 6; nr wird modulo genommen).
//   0 Anführer: sehr kräftig, Dreispitz mit Feder, langer dunkelroter Mantel offen, Schnurrbart mit Spitzen, Narbe über dem rechten Auge, Goldzahn, Ohrring
//   1 Glatzkopf: massig, nackter Oberkörper mit Weste, Vollbart, Tattoo am Arm, Halstuch
//   2 Dünner mit Kopftuch: hager, Zahnlücke, gestreiftes Hemd, Augenklappe
//   3 Zotteliger: lange wilde Haare, Stoppelbart, offenes Hemd, Schärpe, schwere Brauen
//   4 Rundlicher mit Mütze: dick, rotes Gesicht, Zipfelmütze, Schnurrbart, Kittel
//   5 Junger Schläger: schlank, Pferdeschwanz, Narbe an der Wange, ärmelloses Hemd, Stirnband
//   Höhe 1,72–1,95 m (Anführer 1,95 m ≈ 1655 px). Pixel-Maßstab wie Ruffy (849 px/m).
// Posen: stehen, drohen (Faust geballt, Knüppel in der anderen Hand locker), ausholen (Knüppel hoch hinter dem Kopf – der Schlag selbst wird nie gezeigt; nie gegen ein Kind richten).
// Zustand: fig.zustand.knueppel = 0/1 (Knüppel in der rechten Hand; in drohen/ausholen an). Gesichter: laecheln (Standard, grob grinsend), neutral, ernst, wut, traurig, schreck, lachen, hohn.
import { baueMensch, satz, hose, schuh, huefteFuellen, sanft, B, kurve, ellipse, TINTE, GES } from './hilf_eastblue_plus.js';

export const AUSSEHEN = [
  { name: 'anfuehrer', hoehe: 1.95, dim: { bein: 1.0, torso: 1.06, arm: 1.05, sw: 1.12, hw: 1.0, dik: 1.15 }, haut: 0xd9a070, haar: 0x2a1a14, frisur: 'dreispitz', bart: 'schnurr', narbe: 'rechtsauge', zahn: 'gold', ohrring: true,
    hemd: 0xe8e0cc, hemdStreifen: 0, weste: 0x7a1a22, mantel: 0x5a1620, hose: 0x2a2630, kopfF: 'breit' },
  { name: 'glatze', hoehe: 1.9, dim: { bein: 0.96, torso: 1.1, arm: 1.04, sw: 1.22, hw: 1.08, dik: 1.3 }, haut: 0xc88a60, haar: 0x2a2220, frisur: 'glatze', bart: 'voll', tattoo: true, tuch: 0x2a6a9a,
    hemd: null, weste: 0x4a3a2a, hose: 0x4a4638, kopfF: 'breit' },
  { name: 'duenn', hoehe: 1.82, dim: { bein: 1.02, torso: 0.96, arm: 1.02, sw: 0.86, hw: 0.84, dik: 0.78 }, haut: 0xe6bc94, haar: 0x3a2a1c, frisur: 'kopftuch', bart: 'keiner', luecke: true, klappe: true, tuch: 0xb02a2a,
    hemd: 0xefe8d8, hemdStreifen: 0x2a4a8a, weste: null, hose: 0x5a4a3a, kopfF: 'schmal' },
  { name: 'zottel', hoehe: 1.78, dim: { bein: 0.97, torso: 1.0, arm: 1.0, sw: 1.0, hw: 0.95, dik: 1.0 }, haut: 0xcf9a72, haar: 0x6a4a2a, frisur: 'zottel', bart: 'stoppel', braue: true, schaerpe: 0x2a6a4a,
    hemd: 0xd8cfa8, hemdStreifen: 0, weste: null, hose: 0x3a3a50, kopfF: 'normal' },
  { name: 'dick', hoehe: 1.72, dim: { bein: 0.9, torso: 1.0, arm: 0.96, sw: 1.18, hw: 1.3, dik: 1.45 }, haut: 0xe0a48a, haar: 0x8a5a3a, frisur: 'muetze', bart: 'schnurr', rot: true, muetzeF: 0xb8402a,
    hemd: 0xd0c8b8, hemdStreifen: 0, weste: 0x3a5a3a, hose: 0x44382c, kopfF: 'rund' },
  { name: 'jung', hoehe: 1.8, dim: { bein: 1.03, torso: 0.97, arm: 1.0, sw: 0.92, hw: 0.88, dik: 0.88 }, haut: 0xefc29c, haar: 0x1c1816, frisur: 'zopf', bart: 'keiner', narbe: 'wange', stirnband: 0x2a2a6a,
    hemd: 0x8a8a96, hemdStreifen: 0, aermellos: true, weste: null, hose: 0x2a3a4a, kopfF: 'normal' },
];
const UM = {
  breit: [[0, -12], [28, -10], [58, 4], [80, 30], [92, 70], [96, 112], [95, 152], [88, 196], [54, 226], [0, 233]],
  schmal: [[0, -6], [18, -4], [38, 10], [54, 38], [64, 78], [70, 118], [72, 154], [68, 198], [44, 226], [0, 234]],
  normal: [[0, -8], [22, -6], [46, 8], [66, 34], [78, 70], [85, 112], [86, 150], [80, 196], [50, 226], [0, 233]],
  rund: [[0, -4], [28, -2], [58, 12], [80, 38], [92, 76], [98, 116], [98, 156], [90, 198], [56, 228], [0, 236]],
};

function spec(nr) {
  const A = AUSSEHEN[((nr % AUSSEHEN.length) + AUSSEHEN.length) % AUSSEHEN.length];
  const haut = satz(A.haut, { s: mischenDunkel(A.haut, 0.28), l: 0x5a2e1c, g: 0xfde0c0 });
  const C = { haut, haar: satz(A.haar, { s: 0x07050a, r: 0x2c2a3a, l: mischenHell(A.haar), g: mischenHell(A.haar) }),
    hemd: satz(A.hemd ?? 0xcccccc), weste: satz(A.weste ?? 0x555555), mantel: satz(A.mantel ?? 0x444444), hose: satz(A.hose), schuhe: satz(0x2a1c14, { g: 0x8a6a50 }), leder: satz(0x4a2c18, { g: 0xb88a5a }),
    tuch: satz(A.tuch ?? 0xb02a2a), holz: satz(0x8a5a30, { s: 0x4a2c12, l: 0x2a1608, g: 0xd9a868 }), stahl: satz(0xc3cad6, { s: 0x8890a4, l: 0x5a6074, g: 0xffffff }), gold: satz(0xe2b23c, { s: 0xa8761c, l: 0x6e4a10, g: 0xfff0a0 }) };
  const F = { haut: A.haut, hautS: mischenDunkel(A.haut, 0.28), hautL: 0x5a2e1c, hautH: 0xfde0c0, nagel: 0xf0d0bc, haar: A.haar, braue: A.haar, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xf2eee0 };
  const dick = A.dim.dik > 1.1;
  const S = {
    beinHautSichtbar: false, name: 'hafenpirat' + nr, hoehe: A.hoehe, F, C, dim: A.dim, handGr: 1.3, fingerDick: 1.0 + (dick ? 0.12 : 0), haarHoch: 24, torsoX: A.dim.dik > 1.2 ? 1.08 : 1,
    zustand: { knueppel: 0 }, nullZustand: { knueppel: 0 },
    kopf: { KG: 1.04, um: UM[A.kopfF], lippeB: 6, lippeF: 0x3a1a18, ohr: [[78, 132], [93, 142], [104, 130], [101, 106], [90, 90], [80, 92]],
      auge: { x: 36 + (A.kopfF === 'schmal' ? -4 : A.kopfF === 'rund' ? 3 : 0), y: 116, ek: 0.74, braueB: A.braue ? 13 : 9, braueF: A.haar, braueAb: 24, iris: [0x1c1210, 0x4a3422, 0x8a6a44] } },
    arm: A.hemd ? { farbe: C.hemd, laenge: A.aermellos ? 0.0 : 0.62, breite: 1.0, hautArm: true, manschette: null,
      zusatz(c, X, { b, r }) { if (A.hemdStreifen) for (let t = 0.1; t < 0.9; t += 0.16) c.T.linie([b.an(t, -1.02), b.an(t + 0.01, 0), b.an(t, 1.02)], 8, A.hemdStreifen, { ref: r, a: 1, e: 1 }); } }
      : { farbe: C.hemd, laenge: 0, hautArm: true },
    haarHinten(c) {
      const { T, H, straehne, C: CC } = c, h = ([u, v]) => H([u - c.si * 30, v]);
      if (A.frisur === 'glatze') return;
      const lang = A.frisur === 'zottel', zopf = A.frisur === 'zopf';
      const l = lang ? [[[-72, 176], [-132, 50], 48, 0.14], [[-76, 130], [-140, -40], 50, 0.12], [[72, 176], [132, 52], 48, -0.14], [[76, 130], [142, -40], 50, -0.12]] : [[[-60, 170], [-110, 96], 44, 0.1], [[60, 170], [110, 98], 44, -0.1]];
      const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 128, 88, 98).map(h)], CC.haar, { kontur: 6, d: 8, schraff: false });
      if (zopf) { const zp = straehne([20, 150], [150, -30], 36, 0.2, 2).map(h); T.form([zp], CC.haar, { kontur: 5, d: 6, schraff: false }); T.flaeche([ellipse(h([46, 120])[0], h([46, 120])[1], 11, 11)], { farbe: 0xb02a2a, kontur: 3 }); }
      void r;
    },
    kopfDetails(c, l, r) {
      const { T, G, Z } = c, g = (q, v = 0) => q.map((p) => G(p, v));
      T.linie(g([[-4, 108], [-9, 90], [-12, 76], [-4, 68], [10, 70]], 8), A.kopfF === 'rund' ? 6 : 5, TINTE, { ref: r, a: 0.1, e: 0.3 });
      T.linie(g([[14, 72], [20, 78]], 8), 3, F.hautL, { ref: r });
      if (A.rot) { for (const s of [-1, 1]) T._poly(g(ellipse(s * 56, 76, 30, 22), 2), 0xd8302a, { alpha: 0.28 }); }
      l([[-70, 100], [-54, 94], [-42, 102]], 3, F.hautL, { a: 0.4, e: 0.4 }); l([[70, 100], [54, 94], [42, 102]], 3, F.hautL, { a: 0.4, e: 0.4 });
      l([[-24, 156], [-6, 150], [10, 154]], 2.6, F.hautL, { a: 0.35, e: 0.35 });
      if (A.narbe === 'rechtsauge') { l([[-52, 166], [-44, 130], [-36, 96], [-30, 70]], 4.6, 0xa0302a, { a: 0.4, e: 0.3 }); for (const y of [150, 126, 100]) l([[-58, y], [-34, y - 6]], 2.4, 0xd8a090, { a: 0.5, e: 0.5 }); }
      if (A.narbe === 'wange') { l([[56, 90], [66, 64], [74, 40]], 4.4, 0xa0302a, { a: 0.4, e: 0.3 }); for (const y of [80, 62, 46]) l([[60, y], [74, y - 4]], 2.2, 0xd8a090, { a: 0.5, e: 0.5 }); }
      if (A.klappe) { l([[-92, 150], [-50, 124], [10, 110]], 3.4, 0x15131a, { a: 1, e: 1 }); T.flaeche([ellipse(-36, 118, 30, 26).map((p) => G(p, 8))], { farbe: 0x1a171e, kontur: 3 }); T.linie(g([[-28, 128], [-40, 112]], 8), 2.2, 0x5a5a6a, { a: 0.7, e: 0.7 }); }
      if (A.ohrring) { const o = c.P([-98, 100]); T.flaeche([ellipse(o[0], o[1], 8, 8)], { farbe: 0xe2b23c, kontur: 2.6 }); T.clip(0, ellipse(o[0], o[1], 4, 4), 0xe9e2d0); }
      if (A.tattoo) void 0;
      // Bart
      const bart = (pts, w, col = A.haar) => T.linie(g(pts, 4), w, col, { a: 0.8, e: 0.3 });
      if (A.bart === 'voll') { const b = T.form([g(kurve([[-82, 70], [-84, 30], [-60, 0, 1], [0, -22], [60, 0, 1], [84, 30], [82, 70], [54, 56], [0, 46], [-54, 56]]), 3)], C.haar, { d: 6, kontur: 4.6, schraff: false }); for (let i = -4; i <= 4; i++) T.linie(g([[i * 16, 34], [i * 16 + 2, 4]], 3), 2.4, 0x6a5a58, { ref: b, a: 0.7, e: 0.7 }); }
      if (A.bart === 'schnurr') { for (const s of [-1, 1]) { const b = T.form([g(kurve([[0, 66], [s * 36, 74], [s * 70, 70], [s * 80, 52], [s * 60, 54], [s * 30, 56], [0, 54]]), 3)], C.haar, { d: 4, kontur: 4, schraff: false }); void b; } bart([[-70, 56], [-86, 40], [-82, 24]], 6); bart([[70, 56], [86, 40], [82, 24]], 6); }
      if (A.bart === 'stoppel') { for (let k = 0; k < 30; k++) { const a = (k / 29) * Math.PI, u = Math.cos(a) * 62, v = 6 + (k % 4) * 6 + Math.sin(a) * 6; l([[u, v], [u + 1.4, v - 3.4]], 2.4, 0x4a3224, { a: 0.6, e: 0.6 }); } for (let k = -5; k <= 5; k++) l([[k * 7, 60 + (k % 2) * 3], [k * 7 + 1.4, 56 + (k % 2) * 3]], 2.2, 0x4a3224, { a: 0.6, e: 0.6 }); }
      if (A.luecke) { void Z; }
      if (A.hemdStreifen === undefined) void 0;
    },
    kopfAuf(c) {
      const { T, H, C: CC } = c, h = ([u, v, e]) => H([u + c.si * 14, v, e]);
      if (A.frisur === 'glatze') { T.linie([[-60, 214], [-20, 236], [24, 238], [58, 218]].map(h), 6, 0xfde0c0, { a: 0.3, e: 0.3 }); T.linie([[-60, 192], [-70, 170]].map(h), 3.4, F.hautL); return; }
      const kappe = (farbe) => T.form([kurve([[-98, 172, 1], [-104, 214], [-78, 252], [0, 270], [78, 252], [104, 214], [98, 172, 1], [58, 186], [0, 190], [-58, 186]].map(h))], farbe, { kontur: 5, d: 8, schraff: false });
      if (A.frisur === 'dreispitz') {
        const hut = satz(0x2a1c24, { s: 0x0e0810, g: 0x7a6a86, l: 0x0a0610 });
        const br = T.form([kurve([[-214, 214, 1], [-150, 188], [-60, 176], [0, 172], [60, 176], [150, 188], [214, 214, 1], [236, 282], [190, 252], [100, 238], [0, 232], [-100, 238], [-190, 252], [-236, 282]].map(h))], hut, { d: 12, kontur: 6 });
        T.linie([[-210, 222], [-130, 192], [0, 180], [130, 192], [210, 222]].map(h), 4, CC.gold.h, { ref: br });
        const kr = T.form([kurve([[-96, 214, 1], [-100, 270], [-60, 310], [0, 318], [60, 310], [100, 270], [96, 214, 1], [48, 198], [0, 192], [-48, 198]].map(h))], hut, { d: 14, kontur: 6 });
        T.linie([[-92, 232], [-50, 214], [0, 210], [50, 214], [92, 232]].map(h), 6, 0xc03030, { ref: kr });
        T.falte(kr, [[-50, 300], [-60, 262], [-54, 230]].map(h), 9, hut);
        const fe = straehneFeder(h); T.form([fe], satz(0xf4f0e6, { s: 0xb0acc0, g: 0xffffff }), { d: 6, kontur: 4.6, schraff: false });
        T.linie([[88, 250], [150, 330], [196, 400]].map(h), 3, 0x9a96b0, { a: 0.6, e: 0.6 });
        return;
      }
      if (A.frisur === 'kopftuch') { const k = kappe(CC.tuch); T.linie([[-90, 200], [-40, 214], [20, 216], [80, 202]].map(h), 4, 0x7a1618, { ref: k }); for (const [x, y] of [[-50, 236], [-10, 248], [40, 240], [70, 224], [-76, 218]]) T.flaeche([ellipse(h([x, y])[0], h([x, y])[1], 5, 5)], { farbe: 0xf4f0e6, kontur: 0 }); const kn = T.form([kurve([[88, 190], [140, 176], [176, 150], [158, 200], [120, 214], [96, 214]].map(h))], CC.tuch, { d: 5, kontur: 4.6, schraff: false }); void kn; return; }
      if (A.frisur === 'muetze') { const k = kappe(satz(A.muetzeF)); T.linie([[-100, 186], [-50, 200], [0, 202], [50, 200], [100, 186]].map(h), 12, 0xe8dcc0, { ref: k }); const z = T.form([kurve([[-60, 260], [-20, 330], [60, 360], [110, 330], [70, 300], [20, 262]].map(h))], satz(A.muetzeF), { d: 6, kontur: 5, schraff: false }); T.flaeche([ellipse(h([112, 330])[0], h([112, 330])[1], 17, 17)], { farbe: 0xe8dcc0, kontur: 4 }); void z; return; }
      if (A.frisur === 'zopf') { const hr = kappe(CC.haar); for (const [a, b] of [[[-70, 246], [-60, 196]], [[-30, 262], [-24, 200]], [[10, 268], [8, 204]], [[48, 258], [42, 200]], [[80, 236], [70, 194]]]) T.linie([a, b].map(h), 2.6, mischenHell(A.haar), { ref: hr, a: 0.7, e: 0.7 }); T.linie([[-98, 184], [-50, 196], [0, 198], [50, 196], [98, 184]].map(h), 12, A.stirnband, { a: 1, e: 1 }); T.linie([[-96, 190], [-50, 202], [0, 204]].map(h), 3, 0x6a6ab8, { a: 0.5, e: 0.5 }); return; }
      // zottel: wilde Strähnen
      const v = [[[-86, 186], [-104, 90], 34, 0.1], [[86, 186], [106, 94], 34, -0.1], [[-56, 214], [-70, 140], 30, 0.1], [[-26, 222], [-32, 150], 30, 0.1], [[6, 222], [18, 146], 28, -0.08], [[36, 218], [50, 152], 28, -0.1], [[64, 206], [80, 150], 28, -0.1], [[-66, 200], [-120, 230], 40, 0.2], [[40, 232], [90, 292], 38, -0.16], [[-20, 238], [-46, 290], 40, 0.1]];
      const hr = T.form([...v.map(([b, t, wd, k], i) => c.straehne(b, t, wd, k, i).map(h)), kurve([[-90, 168, 1], [-96, 210], [-60, 246], [0, 258], [60, 246], [96, 210], [90, 168, 1], [50, 196], [0, 202], [-50, 196]].map(h))], CC.haar, { kontur: 3.8, d: 7, schraff: false });
      for (const [a, b] of [[[-60, 226], [-56, 190]], [[0, 236], [4, 196]], [[56, 226], [52, 190]]]) T.linie([a, b].map(h), 3, mischenHell(A.haar), { ref: hr, a: 0.7, e: 0.7 });
    },
    huefte(c) { huefteFuellen(c, C.hose, { breit: 124 }); },
    beinKleid(c, s) { hose(c, s, { farbe: C.hose, weite: A.dim.dik > 1.2 ? 1.0 : 0.96, fin: 42, knie: 50, ende: 0.985, umschlag: A.name === 'jung' ? satz(0x4a4a5a) : null }); },
    schuh(c, s, fp, r) { schuh(c, s, fp, r, { farbe: C.schuhe, schaft: A.name === 'anfuehrer' || A.name === 'zottel' ? 0.32 : 0.12, spitze: 6, absatz: 10 }); },
    koerperHaut(c, r) {
      const { T, R } = c; if (A.tuch && A.frisur !== 'kopftuch') { /* Halstuch unten */ }
      if (A.name === 'glatze') for (const s of [-1, 1]) T.linie(R([[s * 20, 1246], [s * 50, 1230], [s * 74, 1236]]), 4, 0x7a4a2c, { ref: r, a: 0.5, e: 0.5 });
    },
    rumpfKleid(c) {
      const { T, R, C: CC } = c;
      if (A.mantel) {                                                                                       // Anführer: langer offener Mantel (hinten) – hier der vordere Saum an den Seiten
        for (const s of [-1, 1]) { const m = T.form([kurve(R([[s * 130, 1330, 1], [s * 196, 1290], [s * 214, 1100], [s * 230, 840], [s * 250, 520], [s * 210, 460, 1], [s * 140, 500], [s * 120, 840], [s * 100, 1100], [s * 96, 1330]]))], CC.mantel, { d: 14, kontur: 6.5 }); T.falte(m, R([[s * 200, 1150], [s * 214, 800], [s * 230, 520]]), 12, CC.mantel); T.linie(R([[s * 100, 1330], [s * 96, 1100], [s * 120, 840], [s * 140, 500]]), 4, CC.gold.h, { ref: m, a: 0.5, e: 0.5 }); }
      }
      if (A.hemd) {
        const hp = (s) => [[s * 40, 1412, 1], [s * 92, 1396], [s * 150, 1366], [s * 188, 1326], [s * 190, 1256], [s * 178, 1180], [s * 156, 1090], [s * 136, 1010], [s * 130, 940], [s * 130, 900, 1], [s * 4, 900, 1], [s * 8, 1100], [s * 14, 1230], [s * 34, 1330], [s * 40, 1390]];
        for (const s of [-1, 1]) { const r = T.form([kurve(R(hp(s)))], CC.hemd, { d: 16 }); if (A.hemdStreifen) for (let y = 920; y < 1400; y += 56) T.clip(r, R([[s * 0, y], [s * 200, y], [s * 200, y + 26], [s * 0, y + 26]]), A.hemdStreifen); T.falte(r, R([[s * 150, 1180], [s * 126, 1130], [s * 108, 1070]]), 11, CC.hemd); T.falte(r, R([[s * 100, 990], [s * 76, 960]]), 9, CC.hemd); }
      }
      if (A.weste) for (const s of [-1, 1]) {
        const wp = [[s * 60, 1396, 1], [s * 104, 1380], [s * 160, 1340], [s * 176, 1290], [s * 162, 1200], [s * 140, 1100], [s * 128, 1000], [s * 130, 920, 1], [s * 24, 920, 1], [s * 18, 1040], [s * 34, 1180], [s * 46, 1290], [s * 62, 1360]];
        const w = T.form([kurve(R(wp))], CC.weste, { d: 14 }); T.falte(w, R([[s * 150, 1200], [s * 130, 1120], [s * 112, 1040]]), 10, CC.weste);
        for (const y of [1130, 1070, 1010]) if (s > 0) { const p = c.rumpf(c.pre([s * 28, y])); T.flaeche([ellipse(p[0], p[1], 6, 6)], { farbe: 0xc8a050, kontur: 2.4 }); }
      }
      if (A.schaerpe) { const b = T.form([kurve(R([[-140, 990, 1], [140, 990, 1], [142, 920, 1], [-142, 920, 1]]))], satz(A.schaerpe), { d: 8, kontur: 5.5, schraff: false }); T.falte(b, R([[-60, 984], [-40, 940]]), 8, satz(A.schaerpe)); }
      else { const b = T.form([kurve(R([[-136, 980, 1], [136, 980, 1], [138, 930, 1], [-138, 930, 1]]))], CC.leder, { d: 7, kontur: 5.5, schraff: false }); const sn = c.rumpf(c.pre([0, 955])); T.form([ellipse(sn[0], sn[1], 26, 20)], CC.gold, { d: 4, kontur: 4.6, schraff: false }); void b; }
      if (A.name === 'glatze' || A.tuch && A.frisur !== 'kopftuch') { const kr = T.form([kurve(R([[-70, 1400, 1], [70, 1400, 1], [56, 1344, 1], [0, 1310], [-56, 1344, 1]]))], CC.tuch, { d: 7, kontur: 5, schraff: false }); T.falte(kr, R([[-30, 1380], [-10, 1340]]), 7, CC.tuch); }
      if (A.name === 'anfuehrer') { T.linie(R([[0, 1396], [0, 1100], [0, 940]]), 2.6, 0x7a6a50, { a: 0.6, e: 0.6 }); }
    },
    hinten(c) {
      if (!A.mantel) return; const { T, R, C: CC } = c, a = c.wx(0.5), w = c.wx(1), y = c.wy(1);
      const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [150, 1374], [214, 1318], [250, 1180], [272 + a, 900], [296 + w, 600], [310 + w, 360 + y, 1], [220 + w, 340 + y], [110 + w, 366 + y], [0 + w, 346 + y], [-110 + w, 366 + y], [-220 + w, 340 + y], [-310 + w, 360 + y, 1], [-296 + w, 600], [-272 + a, 900], [-250, 1180], [-214, 1318], [-150, 1374]]))], CC.mantel, { d: 22 });
      for (const [u, o, b] of [[-230, 1100, 16], [-150, 900, 14], [230, 1080, 16], [150, 880, 14], [-60, 760, 13], [90, 740, 13]]) T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8), (o + 400) / 2], [u + (u < 0 ? -14 : 14) + w, 390 + y]]), b, CC.mantel);
      T.linie(R([[-306 + w, 376 + y], [-110 + w, 360 + y], [110 + w, 366 + y], [306 + w, 374 + y]]), 5, CC.gold.h, { ref: r });
    },
    vornSchulter(c) {
      if (!A.mantel) return; const { T, R, C: CC } = c;
      for (const s of [-1, 1]) { const r = T.form([kurve(R([[s * 40, 1412, 1], [s * 100, 1404], [s * 176, 1378], [s * 224, 1324], [s * 234, 1262, 1], [s * 204, 1278], [s * 160, 1314], [s * 106, 1350], [s * 56, 1368, 1]]))], CC.mantel, { d: 13, kontur: 6.5 }); T.linie(R([[s * 60, 1366], [s * 110, 1348], [s * 164, 1312], [s * 204, 1278]]), 4, CC.gold.h, { ref: r }); }
    },
    handNach(c, X, info) {
      const { Z, T } = c; if (!Z.knueppel || X !== 'R' || !info?.P) return;
      const P = info.P, pa = (q) => q.map(P);
      const k = T.form([kurve(pa([[-13, -40, 1], [-14, 60], [-18, 200], [-26, 330], [-30, 420], [0, 440], [30, 420], [26, 330], [18, 200], [14, 60], [13, -40, 1]]))], C.holz, { d: 8, kontur: 5.5 });
      for (const y of [120, 250, 340]) T.linie(pa([[-18, y], [0, y + 6], [18, y]]), 2.6, 0x2a1608, { ref: k, a: 0.8, e: 0.8 });
      T.linie(pa([[-6, 100], [-10, 260], [-16, 400]]), 3, 0xd9a868, { ref: k, a: 0.5, e: 0.3 });
      for (const [x, y] of [[-14, 392], [10, 400], [0, 372]]) T.flaeche([ellipse(P([x, y])[0], P([x, y])[1], 5, 5)], { farbe: 0x8890a4, kontur: 2 });                      // Nägel im Kopf
    },
    POSEN: {
      stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [112, B]).stelle('R', [-112, B]).greife('L', [250, 840], 0.08).greife('R', [-250, 840], -0.08); },
      drohen(fig, Z, K) {
        K.becken.position.set(0, fig.hueftHoehe + 21 - 12, 0); K.bauch.rotation.z = -0.04; K.brust.rotation.z = -0.08; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.08;
        fig.stelle('L', [150, B]).stelle('R', [-130, B]);
        fig.greife('L', [340, 1060], 0.1, { knick: 1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor';
        fig.greife('R', [-300, 880], -0.2); Z.hand.R = 'faust'; Z.knueppel = 1; Z.arm.R = 'vor';
      },
      ausholen(fig, Z, K) {                                                                                  // Knüppel hoch hinter dem Kopf (Anfang der Bewegung, nie der Schlag)
        K.becken.position.set(0, fig.hueftHoehe + 21 - 10, 0); K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.12; K.hals.rotation.z = -0.05; K.kopf.rotation.z = -0.06;
        fig.stelle('L', [150, B]).stelle('R', [-150, B]);
        fig.greife('R', [-210, 1560], 0.5, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.knueppel = 1; Z.arm.R = 'vor';
        fig.greife('L', [300, 1020], 0.2, { knick: 1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
    },
  };
  return S;
}
function straehneFeder(h) { return kurve([[100, 232, 1], [150, 300], [190, 390], [210, 470], [180, 430], [150, 380], [120, 316], [96, 260, 1]].map(h)); }
function mischenDunkel(c, t) { return ((((c >> 16) & 255) * (1 - t)) << 16) | ((((c >> 8) & 255) * (1 - t)) << 8) | ((c & 255) * (1 - t)) | 0; }
function mischenHell(c) { return (Math.min(255, ((c >> 16) & 255) + 70) << 16) | (Math.min(255, ((c >> 8) & 255) + 70) << 8) | Math.min(255, (c & 255) + 80); }
export const POSEN = spec(0).POSEN;
export function erstelleHafenpirat(stil, { nr = 0, ...o } = {}) { const S = spec(nr); const fig = baueMensch(stil, S, o); fig.hoehe = S.hoehe; fig.nr = nr; return fig; }
