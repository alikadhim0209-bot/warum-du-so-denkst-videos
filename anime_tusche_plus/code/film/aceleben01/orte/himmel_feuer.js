// himmel_feuer.js – Nachthimmel über den Wolken für den Luftkampf mit King: brennende Trümmer, Flammen, Rauchschwaden,
// Wolkenschichten mit starker Parallaxe (0,15 … 1,3), fern die Schädelinsel mit Hörnern.
// Bewegt: 5 Wolkenschichten ziehen verschieden schnell, brennende Trümmer taumeln und fallen (Flammen + Rauchfahne),
// Flammenzungen lodern aus der Wolkendecke, Rauchsäulen steigen, Glutfunken wirbeln, Feuerschein pulsiert, Sterne funkeln.
import { Zeichnung, Schwarm, schicht, himmel, sterne, flammenForm, flacker, ellipse, chaikin, kapsel, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, XA, XB, YA } from './bau_ort2.js';
import { wolkenbank } from './dach_wolken.js';

export function baue(b, opt = {}) {
  const kf = 0x1a1430;
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 });
  himmel(zH, [[260, 0xc8604a], [620, 0x8a4264], [1150, 0x473a74], [1920, 0x26265a]]); sH.plus(zH);
  const funkeln = new Schwarm(new Zeichnung({ k: 0 }).f([[-5, 0], [0, 5], [5, 0], [0, -5]], 0xf4f0ff), 60); sH.plus(funkeln);
  const sM = schicht(2, 0.05), zM = new Zeichnung({ k: 0 }); zM.kreis(210, 1640, 90, 90, 0xfdf6d8, { k: 0, n: 40 }); zM.kreis(180, 1660, 20, 20, 0xe8dfb8, { k: 0 }); zM.kreis(236, 1610, 14, 14, 0xe8dfb8, { k: 0 }); zM.kreis(0, 0, 0.1, 0.1, 0, { k: 0 }); sM.plus(zM);
  const hof = (() => { const z = new Zeichnung({ k: 0 }); z.kreis(0, 0, 140, 140, 0xfdf6d8, { k: 0, a: 0.14, n: 40 }); const m = sM.plus(z); m.position.set(210, 1640, 0); return m; })();
  // dünne Hochwolken
  const hoch = [0, 1].map((i) => { const z = new Zeichnung({ k: 3, kf: 0x2a2450 }); for (let k = 0; k < 5; k++) z.union([kapsel([-700 + k * 640, (k % 2) * 90], [-340 + k * 640, (k % 2) * 90], 20), kapsel([-600 + k * 640, 34 + (k % 2) * 90], [-200 + k * 640, 34 + (k % 2) * 90], 16)], [0x5a4a84, 0x6a5890][i]); const m = sM.plus(z); m.position.y = 1800 - i * 330; return m; });

  // ---- Schicht 1 (fern, p 0.15): Schädelinsel mit Hörnern + Feuerschein + ferne Wolkenbank
  const s1 = schicht(8, 0.15), z1 = new Zeichnung({ k: 3.5, kf: 0x3a2a4e });
  z1.kreis(330, 560, 420, 300, 0xffa860, { k: 0, a: 0.25, n: 36 });
  z1.k_(chaikin([[70, 400], [90, 640], [180, 780], [330, 830], [480, 780], [570, 640], [590, 400]], 2), 0x5a4468, { s: 12 });
  for (const s of [-1, 1]) z1.k_(chaikin([[330 + s * 150, 760], [330 + s * 250, 800], [330 + s * 330, 960], [330 + s * 300, 1130], [330 + s * 270, 960], [330 + s * 200, 860]], 2), 0x6a5478, { s: 6 });
  for (const s of [-1, 1]) z1.k_(ellipse(330 + s * 100, 610, 56, 66, s * 0.2), 0xffb060, { k: 3 }); z1.k_([[310, 500], [330, 560], [350, 500]], 0x2a1e38, { k: 0 });
  for (let i = -3; i <= 3; i++) z1.re(330 + i * 36 - 13, 400, 26, 50, 0xe8d8c0, { k: 3 });
  s1.plus(z1);
  const inselFeuer = new Schwarm(flammenForm({ ka: 0.8 }), 6); s1.plus(inselFeuer);
  const z1b = new Zeichnung({ k: 4, kf: 0x3a2a4e }); wolkenbank(z1b, XA - 1500, XB + 100, 470, 80, 3, 0x7a4a6e, 0xc87a6a, { hex2: 0xd0704a, tiefV: 330 });
  const w1 = s1.plus(z1b);
  // ---- Schicht 2 (p 0.35)
  const s2 = schicht(14, 0.35), z2 = new Zeichnung({ k: 4.5, kf: 0x2e2244 }); wolkenbank(z2, XA - 1500, XB + 100, 380, 100, 5, 0x644068, 0xb06a68, { hex2: 0xc86444, tiefV: 300 });
  const flammenH = new Schwarm(flammenForm(), 8); s2.plus(flammenH);
  const w2 = s2.plus(z2);
  const rauchZ = new Zeichnung({ k: 5, kf: 0x1e182c }); rauchZ.union([ellipse(0, 0, 80, 62, 0, 20), ellipse(62, 30, 54, 44, 0, 18), ellipse(-58, 26, 50, 42, 0, 18), ellipse(6, 56, 50, 40, 0, 18)], 0x4a4060); rauchZ.f(ellipse(-20, 34, 44, 22, 0, 14), 0x62587a); rauchZ.f(ellipse(46, 40, 26, 14, 0, 12), 0x62587a); rauchZ.f(ellipse(14, -26, 56, 20, 0, 14), 0x352c48);
  const rauch = new Schwarm(rauchZ, 9); s2.plus(rauch);
  // ---- Schicht 3 (p 0.6): Trümmer hinten
  const s3 = schicht(22, 0.6), z3 = new Zeichnung({ k: 5, kf }); wolkenbank(z3, XA - 1500, XB + 100, 270, 120, 9, 0x54365e, 0x9a5a62, { hex2: 0xb85a40, tiefV: 280 });
  const brockenZ = (seed, s) => { const z = new Zeichnung({ k: 5, kf }), W = wuerfel(seed), p = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, r = s * W(0.6, 1.1); p.push([Math.cos(a) * r, Math.sin(a) * r * 0.8]); } z.k_(p, 0x6a5a70, { s: s * 0.14 }); z.linie([p[1], [0, 0], p[4]], 3.5, 0x4a3c52); z.f([p[5], p[6], [0, -s * 0.2]], 0xe8743a); return z; };
  const brockenH = new Schwarm(brockenZ(3, 60), 5), flammeB_H = new Schwarm(flammenForm(), 5);
  s3.plus(flammeB_H); s3.plus(brockenH);
  const w3 = s3.plus(z3);
  // ---- Schicht 4 (p 1): Hauptebene – große Trümmer (Balken, Dachstück), Glut
  const s4 = schicht(42, 1);
  const balkenZ = new Zeichnung({ k: 5.5, kf }); balkenZ.k_([[-150, -22], [150, -26], [176, 0], [150, 24], [-150, 22], [-170, 6], [-140, 0], [-176, -10]], 0x6a4636, { s: 7 }); for (const x of [-80, 0, 90]) balkenZ.linie([[x, -20], [x + 12, 20]], 3.5, 0x4a3024); balkenZ.f([[60, -24], [150, -26], [176, 0], [150, 24], [90, 22]], 0x2a1c1c); balkenZ.f([[90, -10], [150, -14], [166, 0], [150, 12], [100, 10]], 0xe8743a);
  const dachZ = new Zeichnung({ k: 5.5, kf }); dachZ.k_([[-130, -60], [120, -80], [150, 40], [60, 90], [-20, 60], [-110, 80]], 0x54506e, { s: 8 }); for (let i = -1; i <= 2; i++) dachZ.linie([[-120 + i * 70, -66 - i * 4], [-100 + i * 70, 70]], 3.5, 0x3a3650); dachZ.f([[60, 90], [-20, 60], [10, 20], [70, 40]], 0xe8743a);
  const grossB = [new Schwarm(balkenZ, 2), new Schwarm(dachZ, 2), new Schwarm(brockenZ(11, 90), 3)];
  const flammeB = new Schwarm(flammenForm(), 7), rauchB = new Schwarm(rauchZ, 7);
  s4.plus(rauchB); s4.plus(flammeB); grossB.forEach((g) => s4.plus(g));
  const glut = new Schwarm(new Zeichnung({ k: 0 }).f([[-5, 0], [0, 8], [5, 0], [0, -8]], 0xffc860).f([[-2.5, 0], [0, 4], [2.5, 0], [0, -4]], 0xfff4c0), 60); s4.plus(glut);
  const z4 = new Zeichnung({ k: 6, kf }); wolkenbank(z4, XA - 1500, XB + 100, 150, 140, 13, 0x48305a, 0x8a4e5e, { hex2: 0xa85040, tiefV: 260 });
  const flammenV = new Schwarm(flammenForm(), 7); s4.plus(flammenV);
  const w4 = s4.plus(z4);
  // ---- Schicht 5 (p 1.3, vor den Figuren): unterste Wolkenkante + vorbeiziehender Rauch
  const s5 = schicht(84, 1.3), z5 = new Zeichnung({ k: 7, kf }); wolkenbank(z5, XA - 1500, XB + 100, 10, 150, 17, 0x3a2850, 0x74425a, { hex2: 0x8a4244, tiefV: 200 });
  const w5 = s5.plus(z5);
  const rauchV = new Schwarm(rauchZ, 2); s5.plus(rauchV);

  // Bahn eines fallenden Trümmerteils (läuft endlos von oben nach unten durch)
  const bahn = (i, t, seed, o = {}) => { const v = (o.v ?? 0.05) * (0.7 + 0.6 * zuf(i, seed)), u = bruch(t * v + zuf(i, seed + 1)); return { u, x: -100 + 1900 * zuf(i, seed + 2) + (zuf(i, seed + 3) - 0.5) * 500 * u, y: (o.y1 ?? 2300) - u * ((o.y1 ?? 2300) - (o.y0 ?? 200)), r: (zuf(i, seed + 4) - 0.5) * 9 * u * (o.dreh ?? 1) + zuf(i, seed + 5) * 6 }; };
  const gross = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]];
  return {
    schichten: [sH, sM, s1, s2, s3, s4, s5], boden: 380, breite: 1700, hoehe: 2500,
    anker: { mitte: [540, 1000], boden_mitte: [540, 380], links: [250, 1100], rechts: [830, 1150], wolkendecke: [540, 290], insel: [330, 830], mond: [210, 1640] },
    zeichne(t) {
      funkeln.setze((i) => ({ x: XA + zuf(i, 1) * (XB - XA), y: 1000 + 920 * zuf(i, 2), s: (0.4 + zuf(i, 3)) * (0.7 + 0.5 * Math.sin(t * (2 + 3 * zuf(i, 4)) + i)), a: 0.5 + 0.5 * Math.sin(t * (1.5 + 2 * zuf(i, 5)) + i * 2) }));
      hof.scale.setScalar(1 + 0.06 * Math.sin(t * 1.2));
      hoch.forEach((m, i) => { m.position.x = -640 + bruch(t * (0.02 + i * 0.012) + i * 0.4) * 640; });
      [w1, w2, w3, w4, w5].forEach((m, i) => { const P = 700; m.position.x = bruch(t * (0.012 + i * 0.012)) * P * (i % 2 ? 1 : 1); m.position.y = (6 + i * 2) * Math.sin(t * 0.6 + i * 1.7); });
      inselFeuer.setze((i) => flacker(t, i, 150 + i * 70, 780 + 40 * Math.sin(i * 2.2), 120 + 50 * zuf(i, 2)));
      flammenH.setze((i) => flacker(t * 0.9, i + 5, -150 + i * 280 + 60 * zuf(i, 3), 330, 260 + 120 * zuf(i, 4)));
      flammenV.setze((i) => flacker(t, i + 13, -250 + i * 330 + 80 * zuf(i, 6), 90, 300 + 160 * zuf(i, 7)));
      rauch.setze((j) => { const sa = j % 3, u = bruch(t * 0.05 + Math.floor(j / 3) / 3 + sa * 0.11); return { x: [200, 900, 1500][sa] + 320 * u * u + 40 * Math.sin(u * 7 + j), y: 380 + u * 1700, s: 0.5 + 0.9 * u, a: 0.9 * klemme((1 - u) * 4) * klemme(u * 8), r: 0.4 * Math.sin(u * 4 + j) }; });
      brockenH.setze((i) => { const q = bahn(i, t, 21, { v: 0.035 }); return { x: q.x, y: q.y, r: q.r, s: 0.7 + 0.5 * zuf(i, 22) }; });
      flammeB_H.setze((i) => { const q = bahn(i, t, 21, { v: 0.035 }); return flacker(t, i, q.x, q.y + 10, 110); });
      grossB.forEach((g, gi) => g.setze((k) => { const i = gi * 5 + k, q = bahn(i, t, 31 + gi, { v: 0.04, dreh: 0.6 }); return { x: q.x, y: q.y, r: q.r, s: 0.8 + 0.4 * zuf(i, 33) }; }));
      flammeB.setze((n) => { const [gi, k] = gross[n], i = gi * 5 + k, q = bahn(i, t, 31 + gi, { v: 0.04, dreh: 0.6 }); return flacker(t, n, q.x + 30 * Math.cos(q.r), q.y + 20, 170 + 60 * zuf(n, 8)); });
      rauchB.setze((j) => { const n = j % 7, [gi, k] = gross[n], i = gi * 5 + k, st = Math.floor(j / 7), dt = st * 0.7 + 0.45, q = bahn(i, t - dt, 31 + gi, { v: 0.04, dreh: 0.6 }), q0 = bahn(i, t, 31 + gi, { v: 0.04 }); if (q.u > q0.u) return null; return { x: q.x + 14 * Math.sin(t * 2 + j), y: q.y + 70 + st * 40, s: 0.42, a: 0.9, r: 0.3 * Math.sin(t + j) }; });
      glut.setze((i) => { const u = bruch(t * (0.12 + 0.14 * zuf(i, 1)) + zuf(i, 2)); return { x: -200 + 2100 * zuf(i, 3) + 140 * Math.sin(u * 6 + i) * u, y: 150 + u * (900 + 1200 * zuf(i, 4)), r: u * 10 + i, s: 0.5 + 1.2 * zuf(i, 5), a: klemme((1 - u) * 3) }; });
      rauchV.setze((i) => { const u = bruch(t * (0.05 + 0.02 * i) + i * 0.17); return { x: -400 + u * 2500, y: 20 + 90 * zuf(i, 9) + 30 * Math.sin(u * 8 + i), s: 1.0 + 0.5 * zuf(i, 10), a: 0.9, r: 0.3 * Math.sin(u * 5 + i) }; });
    },
  };
}
