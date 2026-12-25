// enies_raum.js – Steinsaal im Turm der Regierungsinsel (Enies Lobby): helle blaugraue Quaderwand, zwei Säulen mit Feuerschalen,
// Bogenfenster mit Blick auf Himmel und das ferne riesige Tor, rote Banner mit Gold, Flügeltür links, Gewehrständer und Kisten rechts,
// Schachbrett-Steinboden mit rotem Läufer. Palette: kühles Steinblau + Karminrot + Gold. Immer Tag (dort wird es nie Nacht).
// Optionen: wand: 'ganz' (Standard) | 'kaputt' = statt des rechten Fensters ein großes gezacktes Loch (der Wolf fliegt hindurch),
//           Risse, Trümmer am Wandfuß, Staub weht, Brocken rieseln.
// Anker: mitte, links, rechts (Standplätze, y = boden), wolf (Gegner rechts), loch (Mitte des Lochs/rechten Fensters), fenster (linkes),
//        tuer (Flügeltür links, Schwenk nach links), banner (großes Banner Mitte).
// Bewegt: Wolken, Möwen, Banner wehen, 2 Feuerschalen (Flamme + Lichthof), Staub im Fensterlicht; bei 'kaputt' Staubwolken + fallende Brocken.
// Vor Figuren: nur Ebene 84 (Steinbrüstung unten in den Ecken, y < 250). Exportiert `flamme` (auch für samurai_dach.js).
import { Ort, himmel, wolkenZug, voegel, stein, kiste, staub, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

/** Flackernde Flamme mit Lichthof; (x, y) = Fuß, g = Größe. Nur aus t. */
export function flamme(ort, s, x, y, g, seed = 1, o = {}) {
  let mg = null;
  if (o.schein !== false) {
    mg = s.maler({ kontur: 0, ohneTon: true });
    for (const [r, a] of [[3.4, 0.05], [2.8, 0.06], [2.2, 0.07], [1.7, 0.09], [1.2, 0.12], [0.8, 0.14]]) mg.flach(ellipse(0, 0, g * r * (o.scheinMass ?? 1), g * r * (o.scheinMass ?? 1), 0, 30), o.scheinFarbe ?? 0xffb050, { alpha: a });
    mg.mesh.position.set(x, y + g * 0.5, 0);
  }
  const k = s.knoten(); k.position.set(x, y, 0);
  const tr = (w, h) => [[-w, h * 0.18], [-w * 0.75, h * 0.5], [-w * 0.2, h * 0.78], [0, h], [w * 0.3, h * 0.7], [w * 0.8, h * 0.45], [w, h * 0.18], [w * 0.6, -h * 0.02], [0, -h * 0.08], [-w * 0.6, -h * 0.02]];
  const zungen = [-1, 1].map((sx) => { const m = s.maler({ eltern: k, kontur: 2.5, ohneTon: true }); m.teil(tr(g * 0.26, g * 0.85).map(([px, py]) => [px + sx * g * 0.36, py]), o.f1 ?? 0xf0541c, { glatt: 2 }); m.teil(tr(g * 0.13, g * 0.45).map(([px, py]) => [px + sx * g * 0.36, py]), o.f2 ?? 0xffa52a, { glatt: 2, kontur: 0 }); return m.mesh; });
  const teile = [[0.5, 1.3, o.f1 ?? 0xf0541c, 2.5], [0.34, 0.92, o.f2 ?? 0xffa52a, 0], [0.17, 0.5, o.f3 ?? 0xfff0a0, 0]].map(([w, h, f, kw]) => { const m = s.maler({ eltern: k, kontur: kw, ohneTon: true }); m.teil(tr(g * w, g * h), f, { glatt: 2 }); return m.mesh; });
  ort.jeBild((t) => {
    const a = t * (o.tempo ?? 1);
    k.scale.set(1 + 0.14 * Math.sin(a * 13 + seed * 2.1), 1 + 0.18 * Math.sin(a * 9.3 + seed * 1.7) + 0.08 * Math.sin(a * 23 + seed), 1);
    k.rotation.z = 0.12 * Math.sin(a * 6.1 + seed * 3.3);
    zungen[0].scale.y = 1 + 0.3 * Math.sin(a * 11 + seed * 5); zungen[1].scale.y = 1 + 0.3 * Math.sin(a * 14.3 + seed * 3 + 2);
    teile[1].scale.y = 1 + 0.15 * Math.sin(a * 17 + seed); teile[2].scale.y = 1 + 0.2 * Math.sin(a * 21 + seed * 2);
    if (mg) { const p = 1 + 0.08 * Math.sin(a * 9 + seed) + 0.05 * Math.sin(a * 21 + seed * 3); mg.mesh.scale.set(p, p, 1); }
  });
  return k;
}

const stueck = (pts) => (x) => { for (let i = 0; i < pts.length - 1; i++) if (x <= pts[i + 1][0]) { const [a, b] = [pts[i], pts[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); } return pts[pts.length - 1][1]; };

export function baue(b, opt = {}) {
  const kaputt = opt.wand === 'kaputt';
  const ort = new Ort(b, { breite: 2200, hoehe: 3000, boden: 420 });
  const X0 = ort.x0 - 260, X1 = ort.x1 + 260, WY = 560, YO = 2900, rz = zufall(66);
  const WAND = 0xa9b6d0, FUGE = 0x8291b4, SOCKEL = 0x8c9aba, ROT = 0xb02a3c, GOLD = 0xe0b04a, kf = ort.kf;

  // ---- Himmel, Wolken, Möwen, fernes Tor
  const m0 = ort.schicht(0, 0.1).maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, 300, 3000, [0xd6eef6, 0xb4def2, 0x8ecaec, 0x6cb4e2, 0x529cd4]);
  wolkenZug(ort, ort.schicht(3, 0.2), [{ x: -300, y: 1500, b: 420, h: 110, v: 16, seed: 2 }, { x: 500, y: 1180, b: 360, h: 90, v: 22, seed: 5 }, { x: 1100, y: 1420, b: 460, h: 120, v: 13, seed: 8 }, { x: 200, y: 950, b: 300, h: 70, v: 19, seed: 11 }, { x: 900, y: 1700, b: 380, h: 96, v: 17, seed: 4 }], { kontur: 2.5 });
  const mT = ort.schicht(6, 0.45).maler({ kontur: 3, dunst: [0xb4def2, 0.3] });
  mT.flach(R(X0 - 300, 300, X1 + 300, 1010), 0x3f8fc8); for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 760 + rz() * 240; mT.linie([[x, y], [x + 30, y + 5], [x + 60, y]], 4, 0xcfeaf6); }
  mT.teil([[-200, 1000], [-120, 1070], [60, 1090], [200, 1050], [330, 1100], [470, 1040], [520, 1000]], 0x6f9a6a, { glatt: 1 });
  for (const [x, h, w] of [[40, 330, 70], [160, 470, 90], [300, 380, 76], [410, 250, 60]]) { mT.rechteck(x - w / 2, 1040, w, h, 0xe8ecf4, { schatten: 8 }); mT.teil([[x - w / 2 - 10, 1040 + h], [x + w / 2 + 10, 1040 + h], [x, 1040 + h + w * 1.1]], 0x4c6ca8); for (let y = 1090; y < 1040 + h - 30; y += 70) mT.flach(R(x - 8, y, x + 8, y + 30), 0x4c6ca8); }
  mT.teil([[620, 1000], [700, 1060], [860, 1080], [1010, 1050], [1120, 1000]], 0x6f9a6a, { glatt: 1 });
  for (const [x, h, w] of [[720, 260, 64], [850, 420, 96], [980, 300, 70]]) { mT.rechteck(x - w / 2, 1040, w, h, 0xe8ecf4, { schatten: 8 }); mT.teil([[x - w / 2 - 10, 1040 + h], [x + w / 2 + 10, 1040 + h], [x, 1040 + h + w * 1.1]], 0xb8404a); for (let y = 1090; y < 1040 + h - 30; y += 70) mT.flach(R(x - 8, y, x + 8, y + 30), 0x4c6ca8); }
  voegel(ort, ort.schicht(7, 0.5), { n: 4, y0: 1000, y1: 1550, groesse: 20, v: 80, kontur: 2, seed: 9 });

  // ---- Wand mit Öffnungen
  const sW = ort.schicht(12, 1), m = sW.maler({ kontur: 0 });
  const bogen = (cx) => ({ xa: cx - 120, xb: cx + 120, bot: () => 900, top: (x) => 1480 + 130 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 120) ** 2)) });
  const lochU = [[640, 1040], [672, 960], [660, 880], [720, 830], [740, 760], [820, 770], [860, 720], [930, 790], [990, 780], [1000, 900], [1040, 950], [1050, 1040]], lochO = [[640, 1040], [690, 1130], [660, 1260], [730, 1330], [720, 1450], [800, 1500], [830, 1610], [900, 1560], [950, 1590], [970, 1450], [1030, 1380], [1010, 1230], [1050, 1040]];
  const off = [bogen(250), kaputt ? { xa: 640, xb: 1050, bot: stueck(lochU), top: stueck(lochO), loch: true } : bogen(830)];
  const frei = (x, y) => !off.some((o) => x > o.xa - 26 && x < o.xb + 26 && y > o.bot(x) - 30 && y < o.top(Math.max(o.xa, Math.min(o.xb, x))) + 30);
  let xx = X0;
  for (const o of off) {
    m.flach(R(xx, WY, o.xa, YO), WAND);
    const xs = []; for (let i = 0; i <= 24; i++) xs.push(o.xa + (o.xb - o.xa) * i / 24);
    m.flach([[o.xa, WY], [o.xb, WY], ...xs.slice().reverse().map((x) => [x, o.bot(x)])], WAND);
    m.flach([[o.xb, YO], [o.xa, YO], ...xs.map((x) => [x, o.top(x)])], WAND);
    xx = o.xb;
  }
  m.flach(R(xx, WY, X1, YO), WAND);
  m.flach(R(X0, 2300, X1, YO), dunkler(WAND, 0.14)); m.flach(R(X0, 2268, X1, 2300), dunkler(WAND, 0.14), { art: 4.4 });
  for (let r = 0, y = 700; y < 2850; y += 92, r++) {
    for (let x = X0; x < X1; x += 46) if (frei(x + 23, y)) m.flach(R(x, y - 2, x + 47, y + 2), FUGE);
    for (let x = X0 + (r % 2) * 92; x < X1; x += 184) if (frei(x, y + 46)) m.flach(R(x - 2, y, x + 2, y + 92), FUGE);
  }
  for (let i = 0; i < 46; i++) { const x = X0 + rz() * (X1 - X0), y = 720 + rz() * 2000; if (frei(x, y) && frei(x + 60, y)) m.flach(R(x, y, x + 40 + rz() * 50, y + 84), rz() > 0.5 ? heller(WAND, 0.12) : dunkler(WAND, 0.07)); }
  // Gewände / Bruchkante
  const mk = sW.maler({ kontur: 0 });
  for (const o of off) {
    const xs = []; for (let i = 0; i <= 32; i++) xs.push(o.xa + (o.xb - o.xa) * i / 32);
    const rand = [...xs.map((x) => [x, o.bot(x)]), ...xs.slice().reverse().map((x) => [x, o.top(x)])]; rand.push(rand[0]);
    if (o.loch) {
      mk.linie(rand, 34, dunkler(WAND, 0.3)); mk.linie(rand, 10, kf);
      for (const [x, y, dx, dy] of [[640, 1040, -150, 40], [668, 1260, -120, 130], [800, 1570, -40, 190], [950, 1500, 90, 170], [1050, 1040, 150, -30], [1000, 900, 120, -110], [760, 790, -70, -120]]) mk.linie([[x, y], [x + dx * 0.4, y + dy * 0.5], [x + dx * 0.55, y + dy * 0.45], [x + dx, y + dy]], [7, 2], kf);
    } else {
      mk.linie(rand, 40, kf); mk.linie(rand, 30, 0xd4dcec);
      const cx = (o.xa + o.xb) / 2; mk.flach(R(cx - 6, 900, cx + 6, 1600), kf); for (const y of [1130, 1360]) mk.flach(R(o.xa, y - 5, o.xb, y + 5), kf);
      mk.rechteck(o.xa - 40, 862, 320, 38, 0xd4dcec, { kontur: 4, schatten: 6 });
    }
  }
  // Sockel, Gesims
  mk.rechteck(X0, WY, X1 - X0, 130, SOCKEL, { kontur: 4 }); mk.flach(R(X0, 676, X1, 690), GOLD); mk.rechteck(X0, WY, X1 - X0, 30, dunkler(SOCKEL, 0.2), { kontur: 3 });
  mk.rechteck(X0, 2180, X1 - X0, 60, 0xd4dcec, { kontur: 4, schatten: 8 }); mk.flach(R(X0, 2168, X1, 2180), GOLD);
  // Flügeltür links
  { const x = -430, w = 300, h = 900; mk.rechteck(x - 26, WY, w + 52, h + 30, 0xd4dcec, { kontur: 5, schatten: 8 });
    for (const i of [0, 1]) { const xa = x + i * w / 2; mk.rechteck(xa, WY, w / 2, h, 0x6a4632, { kontur: 4, schatten: 7 }); for (const [ya, hh] of [[70, 330], [460, 380]]) mk.rechteck(xa + 22, WY + ya, w / 2 - 44, hh, 0x7e5640, { kontur: 3 }); mk.kreis(xa + (i ? 24 : w / 2 - 24), WY + 430, 12, GOLD, { kontur: 3, n: 12 }); }
    mk.teil([[x + 60, WY + h + 60], [x + w - 60, WY + h + 60], [x + w / 2, WY + h + 170]], GOLD, { kontur: 4 }); }
  // Gewehrständer + Kisten rechts
  { const x = 1300; mk.rechteck(x, WY, 300, 26, 0x5a4030, { kontur: 3 }); mk.rechteck(x, WY + 330, 300, 22, 0x5a4030, { kontur: 3 });
    for (let i = 0; i < 5; i++) { const gx = x + 36 + i * 57; mk.teil([[gx - 9, WY + 20], [gx + 9, WY + 20], [gx + 7, WY + 190], [gx - 12, WY + 200]], 0x7a5236, { kontur: 3 }); mk.rechteck(gx - 4, WY + 190, 8, 270, 0x4c5568, { kontur: 2.5 }); }
    kiste(mk, 1700, WY - 60, 200, 170, { kontur: 4 }); kiste(mk, 1690, WY + 110, 150, 130, { kontur: 4, holz: 0xa07a4e }); }
  // Wappen-Tafeln zwischen den Fenstern (oben)
  for (const x of [-180, 1250]) { mk.teil([[x - 80, 1900], [x + 80, 1900], [x + 80, 1700], [x, 1620], [x - 80, 1700]], 0x4c5c8a, { kontur: 5, schatten: 8 }); mk.flach(R(x - 6, 1660, x + 6, 1870), GOLD); mk.flach(R(x - 50, 1780, x + 50, 1792), GOLD); }

  // ---- Boden
  const mB = sW.maler({ kontur: 0 }), VX = 540, VY = 1150, reihen = [560, 505, 440, 360, 260, 130, -40, -260, -560];
  const px = (x0, y) => VX + (x0 - VX) * (VY - y) / (VY - 560);
  mB.flach(R(X0, -700, X1, WY), 0xcdd5e4);
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -16; c < 26; c++) { if ((r + c) % 2) continue; const a = c * 150 - 60, y0 = reihen[r], y1 = reihen[r + 1]; mB.flach([[px(a, y0), y0], [px(a + 150, y0), y0], [px(a + 150, y1), y1], [px(a, y1), y1]], 0x8fa0c4); }
  for (const y of reihen) mB.flach(R(X0, y - 1.5, X1, y + 1.5), 0x6e7ea6);
  mB.teil([[px(380, 560), 560], [px(700, 560), 560], [px(700, -560), -560], [px(380, -560), -560]], ROT, { kontur: 4 });
  for (const [a, c] of [[396, 412], [668, 684]]) mB.flach([[px(a, 560), 560], [px(c, 560), 560], [px(c, -560), -560], [px(a, -560), -560]], GOLD);
  for (const o of off) { const cx = (o.xa + o.xb) / 2, w = (o.xb - o.xa) * 0.5; mB.flach([[cx - w + 60, 548], [cx + w + 60, 548], [cx + w * 1.7 + 260, 250], [cx - w * 1.5 + 220, 250]], 0xffffff, { alpha: o.loch ? 0.3 : 0.2 }); }

  // ---- Banner (wehen)
  const hang = (yT, len, amp, ph) => (x, y) => { const k = (yT - y) / len; return k > 0.03 ? [amp * k * k, 0, ph + k * 2.2, 1.15] : null; };
  const banner = (x, yT, w, len, ph) => { const mb = sW.maler({ kontur: 4.5 }); mb.rechteck(x - w / 2 - 22, yT - 6, w + 44, 22, GOLD, { kontur: 3.5 }); mb.wiege(hang(yT, len, 16, ph));
    mb.teil([[x - w / 2, yT], [x + w / 2, yT], [x + w / 2, yT - len], [x, yT - len - w * 0.42], [x - w / 2, yT - len]], ROT, { schatten: 9 }); mb.teil([[x - w / 2 + 16, yT - 18], [x + w / 2 - 16, yT - 18], [x + w / 2 - 16, yT - len + 8], [x, yT - len - w * 0.42 + 30], [x - w / 2 + 16, yT - len + 8]], mische(ROT, 0xff5060, 0.25), { kontur: 0 });
    const cy = yT - len * 0.5, r = w * 0.27; mb.kreis(x, cy, r, 0xf6f0dc, { kontur: 3.5 }); mb.flach(R(x - r * 1.6, cy - 5, x + r * 1.6, cy + 5), 0xf6f0dc); mb.flach(R(x - 5, cy - r * 1.6, x + 5, cy + r * 1.6), 0xf6f0dc); mb.kreis(x, cy, r * 0.5, ROT, { kontur: 3, n: 16 });
    for (const sx of [-1, 1]) mb.flach(R(x + sx * (w / 2 - 12) - 3, yT - len + 8, x + sx * (w / 2 - 12) + 3, yT - 18), GOLD); mb.wiege(null); };
  banner(540, 2120, 190, 1060, 0); banner(-10 - 180, 1560, 120, 520, 1.4); banner(1250, 1560, 120, 520, 2.6);

  // ---- Säulen mit Feuerschalen (Ebene 40, hinter den Figuren)
  const sS = ort.schicht(40, 1), ms = sS.maler({ kontur: 5 });
  const SX = [10, 1130];
  for (const x of SX) {
    ms.flach(ellipse(x + 20, 524, 130, 22, 0, 24), 0x56648c, { alpha: 0.35 });
    ms.rechteck(x - 62, 600, 124, 1560, 0xdfe5f0, { schatten: 16 }); for (const u of [-34, -8, 18]) ms.flach(R(x + u, 610, x + u + 5, 2150), 0xaab6d0);
    ms.rechteck(x - 84, 540, 168, 40, 0xc4cde0, { schatten: 8 }); ms.rechteck(x - 74, 580, 148, 30, 0xdfe5f0, { schatten: 6 }); ms.rechteck(x - 78, 2150, 156, 34, 0xdfe5f0, { schatten: 6 }); ms.rechteck(x - 96, 2184, 192, 44, 0xc4cde0, { schatten: 8 });
    ms.flach(R(x - 62, 1010, x + 62, 1024), GOLD); ms.linie([[x, 1150], [x - 14, 1200], [x - 70, 1210]], 12, 0x3c4254); ms.teil([[x - 128, 1238], [x - 30, 1238], [x - 48, 1196], [x - 110, 1196]], 0x4a5266, { kontur: 4, schatten: 5 });
  }
  SX.forEach((x, i) => flamme(ort, sS, x - 79, 1236, 78, 3 + i * 4));
  // Staub im Fensterlicht
  { const r = zufall(12); for (let i = 0; i < 16; i++) { const md = sS.maler({ kontur: 0 }); md.flach(ellipse(0, 0, 4, 4, 0, 8), 0xffffff, { alpha: 0.7 }); const x = 150 + r() * 900, y = 600 + r() * 900, ph = r() * 6.28, v = 8 + r() * 14;
    ort.jeBild((t) => { md.mesh.position.set(x + 26 * Math.sin(t * 0.4 + ph), 600 + ((y - 600 + v * t) % 900), 0); const g = 0.6 + 0.4 * Math.sin(t * 1.3 + ph); md.mesh.scale.set(g, g, 1); }); } }

  // ---- kaputt: Trümmer, Staub, Brocken
  if (kaputt) {
    const sT = ort.schicht(46, 1), mt = sT.maler({ kontur: 4 }), r = zufall(31);
    mt.flach(ellipse(850, 540, 300, 30, 0, 26), 0x56648c, { alpha: 0.35 });
    for (let i = 0; i < 16; i++) { const u = r(), x = 620 + u * 470, w = 50 + r() * 90; stein(mt, x, 530 + r() * 40 + 70 * Math.sin(u * Math.PI), w, w * (0.5 + r() * 0.4), [WAND, 0xc2cce0, SOCKEL][i % 3], { seed: i + 2 }); }
    for (let i = 0; i < 7; i++) stein(mt, 500 + r() * 700, 440 + r() * 70, 26 + r() * 30, 18 + r() * 16, 0xc2cce0, { seed: i + 40, kontur: 3 });
    staub(ort, ort.schicht(47, 1), { n: 6, y: 640, streu: 160, farbe: 0xe4e8f0, v: 34, seed: 5 });
    for (let i = 0; i < 7; i++) { const mf = sT.maler({ kontur: 2.5 }); const g = 8 + r() * 12; mf.teil([[-g, -g * 0.6], [g * 0.7, -g], [g, g * 0.5], [-g * 0.4, g]], 0xc2cce0); const x = 660 + r() * 380, ph = r(), d = 1.6 + r() * 1.4;
      ort.jeBild((t) => { const u = ((t / d + ph) % 1 + 1) % 1; mf.mesh.position.set(x + 20 * u, 1500 - 900 * u * u, 0); mf.mesh.rotation.z = u * 5 + i; const s = Math.sin(Math.PI * Math.min(1, u * 1.08)) ** 0.4; mf.mesh.scale.set(s, s, 1); }); }
  }

  // ---- Vordergrund: Steinbrüstung in den Ecken
  const mv = ort.schicht(84, 1.12).maler({ kontur: 6 });
  for (const [x0, x1] of [[X0 - 200, -170], [1250, X1 + 200]]) { mv.rechteck(x0, -700, x1 - x0, 880, 0x5c6a90, { schatten: 14 }); mv.rechteck(x0 - 20, 180, x1 - x0 + 40, 56, 0x7482a8, { schatten: 8 }); for (let x = x0 + 60; x < x1 - 30; x += 150) mv.rechteck(x, -700, 60, 860, 0x4c5a80, { kontur: 3 }); }

  return ort.fertig({ mitte: [540, 420], links: [250, 420], rechts: [830, 420], wolf: [830, 420], loch: [845, 1180], fenster: [250, 1250], tuer: [-280, 560], banner: [540, 1500] }, { massstab: 0.55 });
}
