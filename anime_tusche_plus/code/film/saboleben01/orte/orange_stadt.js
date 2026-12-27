// orange_stadt.js – Orange-Stadt (East Blue), Buggys Zirkus-Piratenstadt. Terrakotta-Dächer, Cremewände, gedecktes Zirkusrot/-gelb, Staub, Nachmittag.
// opt.teil: 'dach'  (Standard) Dachterrasse der Kneipe: Zirkuszelt, Buggys Thron auf dem Podest, Kanone, Löwenkäfig, Stadt dahinter
//           'platz' staubiger Marktplatz, Häuser ringsum, großes Zelt, Kistenstapel (Nami-Versteck), Hut-Stelle am Boden
//           'weit'  Blick über die Dächer bis zum Meer (für den Flug in E03; vorn eine Dachkante)
// opt.taubenAuf: Filmzeit, ab der die Tauben auf dem Platz auffliegen (E02).   boden = 400.
// Anker: mitte, thron [Standplatz auf dem Podest], thronSitz [Sitzhöhe], vorThron, zelt, kanone, loewe, pirat_a, hut, kiste, buggy, horizont
// Bewegung: Wolken, Tauben, Rauch aus Schornsteinen, Zeltbahnen/Fahnen/Wimpel, Jongleure (Messer fliegen), Wachen/Fegende/Läufer, gähnender Löwe, Kanonenrauch, Staub, Zeltfetzen.
import { Ort, himmel, wolkenZug, voegel, rauch, fass, kiste, stein, schattenEllipse, klumpen, berge, huegel, wellen, fahne } from './bau_ort.js';
import { giebelHaus, zelt, wimpelKette, uneben, TAUBE, kontakt, pflaster, wehen, mod, mische, dunkler, heller, zufall, R, drehe, schiebe, maennchen, leute } from './o2_hilf.js';
import { ellipse } from '../flach2d/form2d.js';

const WAENDE = [0xe9dcc0, 0xeadfc8, 0xe4cfa8, 0xf0e2c4, 0xdcc8a0, 0xe8d2b6], DAECHER = [0xc2693f, 0xb85e3a, 0xcf7a4c, 0xa95535, 0xc8784a], LADEN = [0x4f7a6a, 0x8a3f3a, 0x3f5f8a, 0xc89a3a, 0x6a4a7a];
const ROT = 0xb04a40, GELB = 0xdcb04a, GOLD = 0xd9a63c;
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

/** Reihe aneinanderstehender Häuser. */
function reihe(m, x0, x1, yBase, o) {
  const r = zufall(o.seed), kam = []; let x = x0;
  while (x < x1) {
    const b = o.bMin + r() * (o.bMax - o.bMin), h = o.hMin + r() * (o.hMax - o.hMin), tuer = r() > 0.45 ? (r() - 0.5) * 1.1 : null;
    const e = giebelHaus(m, x + b / 2, yBase + (r() - 0.5) * (o.versatz ?? 0), b, h, {
      wand: pick(r, WAENDE), dach: pick(r, DAECHER), laeden: r() > 0.25 ? pick(r, LADEN) : null, tuer, fenster: r() > 0.5 ? [-0.55, 0.55] : [0, 0.62].map((q) => q * (r() > 0.5 ? 1 : -1)),
      stock: o.stock ?? (h > 250 ? 2 : 1), kamin: r() > 0.45 ? (r() - 0.5) * 1.2 : null, blumen: r() > 0.65 ? [0xd0453c, 0xe8b84a, 0xf0e8d8] : undefined, kontur: o.kontur, seed: Math.round(x + o.seed * 31),
      stein: r() > 0.8, dachH: o.dachH ? o.dachH * (0.8 + r() * 0.5) : undefined, vordach: o.vordach && tuer != null && r() > 0.5 ? (r() > 0.5 ? ROT : GELB) : undefined, vordachX: tuer != null ? x + b / 2 + tuer * (b / 2 - 45) : undefined, vordachB: 110,
    });
    if (e.kamin) kam.push(e.kamin);
    x += b + (o.luecke ?? 30) * (0.3 + r() * 1.4);
  }
  return kam;
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'dach', rz = zufall(58);
  const ort = new Ort(b, { breite: 3300, hoehe: 2800, boden: 400, ton: [0xf0a860, 0.07] });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, DU = 0xf0dcb8, A = { mitte: [540, 400] };

  // ---- Himmel, Sonne, Wolken, Tauben (immer) ----
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 640, 3000, [0xf8e8c6, 0xf4dcb4, 0xdfe0cc, 0xb4d6e4, 0x90c4e2, 0x7ab4dc]);
  m0.flach(ellipse(-60, 1330, 210, 210, 0, 40), 0xfff2c8, { alpha: 0.16 }); m0.flach(ellipse(-60, 1330, 120, 120, 0, 40), 0xfff6d8, { alpha: 0.5 }); m0.flach(ellipse(-60, 1330, 76, 76, 0, 40), 0xfffbe6);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -700, y: 1780, b: 520, h: 130, v: 14, seed: 2 }, { x: 200, y: 1420, b: 560, h: 120, v: 18, seed: 5 }, { x: 900, y: 1960, b: 460, h: 110, v: 12, seed: 7 }, { x: 1500, y: 1620, b: 520, h: 130, v: 21, seed: 9 }, { x: 2100, y: 1250, b: 380, h: 80, v: 16, seed: 11 }, { x: -300, y: 1150, b: 400, h: 70, v: 24, seed: 4 }], { farbe: 0xfff3df, schattenFarbe: 0xe6b6a0, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 7, y0: 1000, y1: 1700, groesse: 24, v: 60, kontur: 2, seed: 12, ...TAUBE });

  // ---- ferne Hügel und Meer (hinter der Stadt) ----
  const s1 = ort.schicht(8, 0.18), m1 = s1.maler({ kontur: 2.5, dunst: [DU, 0.5] });
  berge(m1, X0, X1, teil === 'weit' ? 880 : 760, 150, 0x9ab0a0, { seed: 6, n: 9, tief: 400, kontur: 2 });
  if (teil === 'weit') { m1.rechteck(1200, 600, X1 - 1200, 300, 0x7fb4d4, { kontur: 0 }); wellen(s1.maler({ kontur: 2.5, dunst: [DU, 0.5] }), 1200, X1, 640, 0x6fa8cc, { amp: 6, len: 120, yU: 500, freq: 1.6, seed: 4 }); }

  // ---- Stadt in drei Tiefen ----
  const rauchPunkte = [];
  const tiefe = (ebene, par, yBase, h0, h1, seed, dunst, o = {}) => {
    const s = ort.schicht(ebene, par), m = s.maler({ kontur: o.kontur ?? 2.5, dunst: [DU, dunst] });
    const kam = reihe(m, X0 + 40, X1, yBase, { bMin: o.bMin ?? 120, bMax: o.bMax ?? 220, hMin: h0, hMax: h1, seed, luecke: o.luecke ?? 24, kontur: o.kontur ?? 2.5, versatz: 20, dachH: o.dachH, stock: o.stock });
    return { s, m, kam };
  };
  const f1 = tiefe(12, 0.28, teil === 'weit' ? 640 : 700, 70, 150, 3, 0.5, { bMin: 90, bMax: 160, kontur: 2, dachH: 80 });
  const f2 = tiefe(18, teil === 'weit' ? 0.42 : 0.5, teil === 'weit' ? 560 : 585, 90, 190, 8, 0.3, { bMin: 120, bMax: 200, kontur: 2.5, dachH: teil === 'weit' ? 110 : 100 });
  const f3 = teil === 'weit' ? tiefe(24, 0.68, 470, 90, 160, 14, 0.12, { bMin: 150, bMax: 240, kontur: 3, dachH: 130, luecke: 18 }) : null;
  const rauchOrte = [[f1, 4], [f2, 5], ...(f3 ? [[f3, 4]] : [])];
  for (const [f, n] of rauchOrte) f.kam.slice(0, n).forEach((k, i) => rauch(ort, f.s, k[0], k[1], { groesse: 0.55 + 0.2 * (i % 2), hoehe: 200, drift: 60, dauer: 6.5 + i, n: 4, dunst: [DU, 0.3] }));
  wimpelKette(f2.m, 100, 720, 640, 760, 9, [ROT, GELB, 0xf0e8d8, 0x4f7a6a], { groesse: 20 });

  if (teil === 'dach') {
    // ---- Brüstung und Dachterrasse ----
    const sp = ort.schicht(28, 0.9), mp = sp.maler({ kontur: 4 });
    mp.rechteck(X0, 400, X1 - X0, 150, 0xd6c19a, { kontur: 4, schatten: 8, gleich: true });
    for (let x = X0 + 30; x < X1; x += 74) for (const yy of [440, 490]) mp.linie([[x + (yy === 490 ? 37 : 0), yy - 30], [x + (yy === 490 ? 37 : 0), yy + 16]], 1.8, 0xb0996e);
    for (const yy of [440, 490]) mp.linie([[X0, yy - 30], [X1, yy - 30]], 1.8, 0xb0996e);
    mp.rechteck(X0, 538, X1 - X0, 24, 0xe6d6b4, { kontur: 4 });
    for (let x = X0 + 160; x < X1; x += 520) { mp.rechteck(x - 22, 400, 44, 150, 0xc4ad82, { kontur: 3 }); mp.rechteck(x - 30, 548, 60, 18, 0xe6d6b4, { kontur: 3 }); }
    for (const [x, c] of [[-420, 0xd0453c], [360, 0xe8b84a], [1380, 0xd0453c], [2060, 0xf0e8d8]]) { mp.teil([[x - 34, 562], [x + 34, 562], [x + 28, 620], [x - 28, 620]], 0xb4553f, { kontur: 3, schatten: 5 }); for (let i = 0; i < 5; i++) mp.kreis(x - 24 + i * 12, 640 + (i % 2) * 14, 14, i % 2 ? 0x5fa85a : c, { kontur: 2, n: 10 }); }
    // Boden: Terrakottafliesen, uneben
    const bo = ort.schicht(30, 1), mb = bo.maler({ kontur: 0 });
    mb.rechteck(X0, -420, X1 - X0, 820, 0xc98a5e, { kontur: 0 });
    for (let i = 0; i < 16; i++) { const y = 400 - i * i * 2.2 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.25, 0xa8693f); for (let x = X0 + ((i * 97) % 160); x < X1; x += 160 + i * 6) mb.linie([[x + (i % 2) * 80, y], [x + (i % 2) * 80 + i * 1.4, y - 20 - i * 2.2]], 2 + i * 0.2, 0xa8693f); }
    pflaster(mb, X0, X1, -300, 380, 0xc98a5e, 17, 120);
    mb.linie([[X0, 400], [X1, 400]], 4, 0x5a3a28);
    // Zirkuszelt (Mitte-hinten) und kleines Zelt rechts
    const sz = ort.schicht(32, 1), mz = sz.maler({ kontur: 4.5 });
    zelt(mz, 790, 430, 560, 680, ROT, 0xf1e6cc, { bahnen: 10, fahne: GELB, phase: 0.6 });
    kontakt(mz, 790, 424, 330, 22, 0x4a2a20, 0.3);
    zelt(mz, 2060, 430, 360, 430, 0x3f6a8a, GELB, { bahnen: 8, fahne: ROT, phase: 2.4 });
    kontakt(mz, 2060, 424, 210, 16, 0x4a2a20, 0.3);
    wimpelKette(mz, 790, 1090, -250, 800, 12, [ROT, GELB, 0xf0e8d8, 0x4f7a6a], { groesse: 28, phase: 1 });
    wimpelKette(mz, 790, 1090, 1540, 900, 12, [GELB, ROT, 0x3f6a8a, 0xf0e8d8], { groesse: 28, phase: 3 });
    wimpelKette(mz, 1540, 900, 2060, 840, 8, [ROT, GELB, 0xf0e8d8], { groesse: 24, phase: 5 });
    // Thron auf Podest
    const sT = ort.schicht(34, 1), mt = sT.maler({ kontur: 4.5 }), TX = 1540;
    let yy = 400;
    for (const [w, h] of [[400, 40], [320, 40], [250, 40]]) { mt.rechteck(TX - w / 2, yy, w, h, ROT, { kontur: 4, schatten: 6, gleich: true }); mt.rechteck(TX - w / 2, yy + h - 9, w, 9, GOLD, { kontur: 2 }); for (let x = TX - w / 2 + 20; x < TX + w / 2 - 10; x += 36) mt.rechteck(x, yy + 10, 12, 16, GELB, { kontur: 1.4 }); yy += h; }
    kontakt(mt, TX, 398, 230, 18, 0x4a2a20, 0.3);
    const sy = yy + 8;
    mt.rechteck(TX - 70, sy, 140, 64, 0x7a2c30, { kontur: 4, schatten: 6, gleich: true }); mt.rechteck(TX - 62, sy + 60, 124, 22, GELB, { kontur: 3, schatten: 3 });
    for (const s of [-1, 1]) { mt.rechteck(TX + s * 84 - 15, sy, 30, 120, 0x7a2c30, { kontur: 4, schatten: 4 }); mt.rechteck(TX + s * 84 - 20, sy + 112, 40, 16, GOLD, { kontur: 3 }); }
    const rueck = [[TX - 82, sy + 80], [TX - 82, sy + 280], [TX - 52, sy + 340], [TX, sy + 372], [TX + 52, sy + 340], [TX + 82, sy + 280], [TX + 82, sy + 80]];
    mt.teil(rueck, 0x8f2c32, { kontur: 4.5, schatten: 8, glatt: 1 });
    mt.linie([...rueck, rueck[0]].map(([x, y]) => [x * 0.84 + TX * 0.16, y * 0.9 + (sy + 120) * 0.1]), 5, GOLD);
    for (const [dx, dy] of [[-40, 150], [0, 170], [40, 150], [-40, 230], [0, 250], [40, 230]]) mt.kreis(TX + dx, sy + dy, 7, GOLD, { kontur: 1.6, n: 8 });
    mt.kreis(TX, sy + 392, 26, 0xc8302e, { kontur: 3.5, n: 20 }); mt.flach(ellipse(TX - 8, sy + 400, 7, 6, 0, 8), 0xf0a49a);
    for (const s of [-1, 1]) { mt.linie([[TX + s * 70, sy + 350], [TX + s * 96, sy + 410]], 3, 0x3a2e28); mt.teil([[TX + s * 96, sy + 410], [TX + s * 140, sy + 398], [TX + s * 96, sy + 380]], GELB, { kontur: 2.2 }); }
    // Kanone mit Kugeln
    const sk = ort.schicht(36, 1), mk = sk.maler({ kontur: 4.5 }), KX = 150;
    kontakt(mk, KX, 420, 200, 18, 0x4a2a20, 0.3);
    mk.teil(schiebe(drehe([[-120, 0], [150, 20], [210, 52], [210, 90], [150, 112], [-120, 84], [-150, 42]], 0.38), KX, 505), 0x3a3a44, { kontur: 4.5, schatten: 8, glatt: 1 });
    for (const u of [0.15, 0.4, 0.75]) mk.teil(schiebe(drehe([[-120 + u * 330, 6 + u * 24], [-120 + u * 330 + 18, 6 + u * 24], [-120 + u * 330 + 18, 94 - u * 10], [-120 + u * 330, 94 - u * 10]], 0.38), KX, 505), u > 0.5 ? ROT : 0xf0e8d8, { kontur: 2.5 });
    mk.rechteck(KX - 150, 430, 270, 70, 0x8a5f40, { kontur: 4.5, schatten: 6, gleich: true });
    for (const wx of [-80, 80]) { mk.kreis(KX + wx, 470, 56, 0x6a4a30, { kontur: 4.5, n: 22 }); mk.kreis(KX + wx, 470, 14, 0x3a2e28, { kontur: 3, n: 10 }); for (let i = 0; i < 8; i++) mk.linie([[KX + wx, 470], [KX + wx + Math.cos(i * 0.785) * 52, 470 + Math.sin(i * 0.785) * 52]], 4, 0x3a2e28); }
    for (const [dx, dy] of [[200, 406], [244, 406], [222, 440], [286, 410]]) mk.kreis(KX + dx, dy + 16, 20, 0x2e2e36, { kontur: 3, n: 14 });
    const muend = [KX + 175, 640];
    rauch(ort, sk, muend[0] + 20, muend[1] + 10, { groesse: 0.7, hoehe: 150, drift: 90, dauer: 5, n: 5 });
    // Löwenkäfig
    const sc = ort.schicht(35, 1), mc = sc.maler({ kontur: 4.5 }), CX = 1960;
    mc.rechteck(CX - 170, 440, 340, 34, 0x7a5440, { kontur: 4.5, schatten: 6, gleich: true });
    mc.rechteck(CX - 160, 474, 320, 190, 0x5a4636, { kontur: 3 });
    kontakt(mc, CX, 424, 210, 16, 0x4a2a20, 0.3);
    for (const wx of [-100, 100]) { mc.kreis(CX + wx, 462, 46, 0x6a4a30, { kontur: 4.5, n: 22 }); mc.kreis(CX + wx, 462, 11, 0x3a2e28, { kontur: 3, n: 10 }); for (let i = 0; i < 8; i++) mc.linie([[CX + wx, 462], [CX + wx + Math.cos(i * 0.785) * 42, 462 + Math.sin(i * 0.785) * 42]], 3.5, 0x3a2e28); }
    const lk = sc.knoten(), lj = sc.knoten(lk); lk.position.set(CX + 10, 474, 0);
    const ml = sc.maler({ kontur: 3.5, eltern: lk });
    ml.teil([[-120, 10], [-60, 0], [90, 6], [110, 60], [70, 100], [-60, 96], [-124, 70]], 0xc89a4a, { glatt: 1, schatten: 6, schraffur: false });
    for (const dx of [-100, -60, 60, 100]) ml.rechteck(dx - 14, 0, 28, 16, 0xb48a3a, { kontur: 2.5 });
    ml.teil([[-124, 70], [-170, 60], [-180, 30], [-150, 40]], 0xc89a4a, { kontur: 2.5 });
    klumpen(ml, [[96, 126, 60, 58], [58, 136, 38, 44], [140, 124, 36, 42], [100, 168, 44, 36], [64, 96, 32, 36], [138, 90, 30, 34]], 0x8a5a2a, { schatten: 5, kontur: 3.5, n: 18 });
    ml.teil(ellipse(100, 120, 40, 38, 0, 18), 0xd8aa5a, { kontur: 3 });
    ml.teil([[84, 100], [124, 98], [128, 118], [82, 122]], 0xe6c78a, { kontur: 2.5, glatt: 1 });
    ml.flach([[96, 126], [112, 126], [104, 112]], 0x3a2e28);
    lj.position.set(104, 112, 0);
    const mj = sc.maler({ kontur: 2.5, eltern: lj }); mj.teil([[-22, 0], [24, 0], [22, -20], [-2, -26], [-22, -16]], 0xd8aa5a, { glatt: 1 }); mj.flach([[-18, -2], [20, -2], [18, -9], [-14, -9]], 0x7a2c30);
    const augen = sc.maler({ kontur: 0, eltern: lk }); augen.rechteck(86, 130, 8, 3, 0x2a2420, { kontur: 0 }); augen.rechteck(110, 132, 8, 3, 0x2a2420, { kontur: 0 });
    const mgi = sc.maler({ kontur: 4, eltern: sc.gruppe });
    mgi.rechteck(CX - 160, 474, 8, 200, 0x3a3432, { kontur: 2.5 }); mgi.rechteck(CX + 152, 474, 8, 200, 0x3a3432, { kontur: 2.5 });
    for (let x = CX - 140; x < CX + 150; x += 28) mgi.rechteck(x, 474, 6, 190, 0x4a4650, { kontur: 2 });
    mgi.teil([[CX - 176, 664], [CX + 176, 664], [CX + 150, 720], [CX - 150, 720]], ROT, { kontur: 4.5, schatten: 5 });
    for (let i = 0; i < 6; i++) mgi.flach([[CX - 176 + i * 58.6, 664], [CX - 176 + (i + 1) * 58.6, 664], [CX - 150 + (i + 0.5) * 50, 720]], i % 2 ? 0xf0e8d8 : GELB);
    ort.jeBild((t) => {
      const q = mod(t, 6.5), e = q > 3.6 && q < 5.6 ? Math.sin(((q - 3.6) / 2) * Math.PI) : 0;       // gähnt alle 6,5 s
      lj.rotation.z = -0.62 * e; lk.position.y = 474 + Math.sin(t * 1.6) * 1.5; lk.rotation.z = Math.sin(t * 1.6) * 0.008; augen.mesh.scale.y = e > 0.3 ? 0.2 : 1; augen.mesh.position.y = e > 0.3 ? 130 * 0.8 : 0;
    });
    // Leute: Jongleure, Wachen, Fegender, Läufer
    const sl = ort.schicht(33, 1);
    const jong = [[1010, 0], [1170, 2.2]];
    leute(ort, sl, [
      { x: 1010, y: 452, h: 250, tun: 'hacken', hemd: 0xf0e8d8, hose: 0x7a2c30, hut: 0xb04a40, phase: 0 }, { x: 1170, y: 446, h: 250, tun: 'hacken', hemd: 0x3f6a8a, hose: 0x3d4660, phase: 2.2 },
      { x: 1700, y: 450, h: 270, tun: 'stehen', hemd: 0x8a2c34, hose: 0x2e2e36, werkzeug: 0x6a6e78, phase: 1 }, { x: 1390, y: 448, h: 270, tun: 'stehen', hemd: 0x8a2c34, hose: 0x2e2e36, phase: 3 },
      { x: 520, y: 462, h: 240, tun: 'gehen', weg: 520, hemd: 0xdcb04a, hose: 0x3d4660, phase: 0.5 }, { x: 430, y: 455, h: 230, tun: 'fegen', werkzeug: 0xc8a45a, hemd: 0x4f7a6a, hose: 0x5a4636, phase: 1.3 },
    ]);
    for (const [jx, ph] of jong) {
      const kn = [0, 1, 2].map((i) => { const k = sl.knoten(); const mm = sl.maler({ kontur: 1.6, eltern: k }); mm.teil([[-3, 0], [3, 0], [2.5, 22], [0, 30], [-2.5, 22]], 0xe6e8ee, { kontur: 1.6 }); mm.rechteck(-3.4, -12, 6.8, 12, 0x5a4030, { kontur: 1.4 }); return k; });
      ort.jeBild((t) => kn.forEach((k, i) => { const a = t * 3.4 + ph + i * 2.09; k.position.set(jx + Math.cos(a) * 62, 452 + 250 * 0.95 + 40 + Math.sin(a) * 52, 0); k.rotation.z = a * 2; }));
    }
    // Vordergrund: Taue, Fässer unten an den Rändern
    const sv = ort.schicht(84, 1.15), mv = sv.maler({ kontur: 4.5 });
    fass(mv, -300, -150, 170, 220, {}); kiste(mv, 1300, -190, 160, 150, {}); fass(mv, 1480, -200, 150, 200, { holz: 0x8a6444 });
    wehen(ort, ort.schicht(86, 1.1), { n: 5, y: 120, streu: 400, farbe: 0xe8c898, v: 60, ohneTon: true });
    Object.assign(A, { thron: [TX, sy - 8], thronSitz: [TX, sy + 64], vorThron: [1300, 400], zelt: [790, 430], kanone: [KX, 430], loewe: [CX, 474], pirat_a: [1010, 452], horizont: [540, 900] });
  }

  if (teil === 'platz') {
    // Häuserfront um den Platz
    const sH = ort.schicht(26, 0.8), mH = sH.maler({ kontur: 4 }), rh = [];
    const k1 = reihe(mH, X0 + 40, 500, 500, { bMin: 230, bMax: 330, hMin: 280, hMax: 440, seed: 21, luecke: 12, kontur: 4, vordach: true, stock: 2 });
    const k2 = reihe(mH, 1700, X1, 500, { bMin: 230, bMax: 330, hMin: 280, hMax: 440, seed: 22, luecke: 12, kontur: 4, vordach: true, stock: 2 });
    const k3 = reihe(mH, 520, 880, 506, { bMin: 200, bMax: 260, hMin: 230, hMax: 360, seed: 23, luecke: 10, kontur: 4, vordach: true });
    [...k1, ...k2, ...k3].slice(0, 5).forEach((k, i) => rauch(ort, sH, k[0], k[1], { groesse: 0.8, hoehe: 260, drift: 70, dauer: 7 + i, n: 4 }));
    // großes Zirkuszelt rechts-hinten
    const sz = ort.schicht(24, 0.7), mz = sz.maler({ kontur: 4.5 });
    zelt(mz, 1200, 540, 700, 900, ROT, 0xf1e6cc, { bahnen: 12, fahne: GELB, phase: 0.3 });
    wimpelKette(mz, 1200, 1400, 330, 820, 14, [ROT, GELB, 0xf0e8d8, 0x4f7a6a, 0x3f5f8a], { groesse: 30, phase: 2 });
    wimpelKette(mz, 1200, 1400, 1760, 900, 12, [GELB, ROT, 0xf0e8d8], { groesse: 28, phase: 4 });
    // Platz: Sand mit Pflaster, Risse, Wagenspuren
    const bo = ort.schicht(30, 1), mb = bo.maler({ kontur: 0 });
    const gf = uneben(430, 14, 7);
    huegel(mb, gf, X0, X1, -420, 0xdcc08a, { kontur: 0 });
    pflaster(mb, X0, X1, 40, 380, 0xdcc08a, 31, 150);
    for (let i = 0; i < 26; i++) { const x = X0 + rz() * (X1 - X0), y = -200 + rz() * 560, w = 40 + rz() * 100; mb.linie([[x, y], [x + w * 0.5, y + 6], [x + w, y + 2]], 3, 0xb89a62); }
    mb.linie([[X0, gf(X0)], ...Array.from({ length: 160 }, (_, i) => [X0 + i * 24, gf(X0 + i * 24)])], 4, 0x5a3a28);
    const sd = ort.schicht(32, 1), md = sd.maler({ kontur: 4 });
    kontakt(md, 220, 396, 190, 16, 0x4a2a20, 0.3);
    kiste(md, 150, 400, 150, 140, {}); kiste(md, 300, 400, 130, 120, { holz: 0xa07a50 }); kiste(md, 225, 540, 140, 120, {}); fass(md, 70, 400, 120, 170, {});
    fass(md, 1500, 410, 130, 190, { holz: 0x8a6444 }); kiste(md, 1640, 410, 150, 130, {});
    // Fahnenmast mit Zirkusbanner
    md.rechteck(1020, 410, 14, 700, 0x7a5440, { kontur: 3.5, schatten: 4 }); fahne(md, 1034, 1100, 200, 120, ROT, { kontur: 3.5, amp: 15 }); md.kreis(1090, 1040, 24, 0xf0e8d8, { kontur: 3, n: 16 });
    // Tauben am Boden (fliegen ab opt.taubenAuf auf)
    const sT = ort.schicht(36, 1), tg = [];
    for (let i = 0; i < 7; i++) {
      const k = sT.knoten(), mk = sT.maler({ kontur: 2, eltern: k }), x = 600 + i * 62 + (i % 2) * 16, y = 386 - (i % 3) * 12, g = 36;
      mk.teil([[-g * 0.5, g * 0.35], [-g * 0.2, g * 0.7], [g * 0.15, g * 0.62], [g * 0.5, g * 0.45], [g * 0.2, g * 0.1], [-g * 0.3, g * 0.1]], i % 3 ? TAUBE.farbe : 0xa8a8b4, { glatt: 1, schatten: 2, schraffur: false });
      mk.teil(ellipse(g * 0.46, g * 0.62, g * 0.17, g * 0.15, 0, 10), i % 3 ? TAUBE.farbe : 0xa8a8b4, {}); mk.teil([[g * 0.6, g * 0.62], [g * 0.76, g * 0.58], [g * 0.6, g * 0.55]], TAUBE.schnabel, { kontur: 1.4 }); mk.linie([[0, g * 0.1], [0, 0]], 2, 0xd88a7a);
      const fl = sT.maler({ kontur: 2, eltern: k }); fl.teil([[0, g * 0.5], [-g * 0.5, g * 0.9], [-g * 0.1, g * 0.4]], 0xdddbe4, { kontur: 1.6 });
      tg.push({ k, fl, x, y, i });
    }
    const tA = opt.taubenAuf ?? 1e9;
    ort.jeBild((t) => tg.forEach(({ k, fl, x, y, i }) => {
      if (t < tA + i * 0.04) { k.position.set(x + Math.sin(t * 0.3 + i) * 10, y, 0); k.rotation.z = Math.max(0, Math.sin(t * 3.4 + i * 2)) * -0.3; fl.mesh.visible = false; k.scale.x = i % 2 ? 1 : -1; }
      else { const q = Math.min(1.6, t - tA - i * 0.04); k.position.set(x - 520 * (q / 1.6) * (i % 2 ? 1 : 0.6) - 40 * (i % 3), y + q * 420 - 130 * q * q * 0.5, 0); k.scale.x = -1; k.rotation.z = 0; fl.mesh.visible = true; fl.mesh.rotation.z = Math.sin(t * 26 + i) * 0.7; }
    }));
    // zerrissene Zeltfetzen treiben
    const sF = ort.schicht(80, 1.05);
    for (let i = 0; i < 4; i++) { const mf = sF.maler({ kontur: 2.2 }); mf.teil([[-40, 0], [20, 14], [44, 4], [30, -18], [-12, -10]], i % 2 ? ROT : 0xf1e6cc, { kontur: 2.2, glatt: 1 }); mf.flach([[-12, -2], [8, 6], [14, -6]], i % 2 ? 0xf1e6cc : ROT); ort.jeBild((t) => { const x = ort.x0 + mod(i * 800 + t * (90 + i * 20), ort.breite), y = 200 + i * 130 + Math.sin(t * 1.3 + i) * 50; mf.mesh.position.set(x, y, 0); mf.mesh.rotation.z = t * (1.6 + i * 0.4) + i; }); }
    const sL = ort.schicht(34, 1);
    leute(ort, sL, [{ x: 800, y: 470, h: 240, tun: 'gehen', weg: 380, hemd: 0xdcb04a, hose: 0x3d4660, phase: 0.4 }, { x: 1400, y: 470, h: 260, tun: 'stehen', hemd: 0x8a2c34, hose: 0x2e2e36, phase: 2 }, { x: 1700, y: 476, h: 230, tun: 'hacken', hemd: 0x4f7a6a, hose: 0x5a4636, phase: 1.5 }]);
    wehen(ort, ort.schicht(38, 1), { n: 7, y: 250, streu: 300, farbe: 0xe8c898, v: 90, ohneTon: true });
    wehen(ort, ort.schicht(86, 1.12), { n: 4, y: 60, streu: 200, farbe: 0xe8c898, v: 70, ohneTon: true });
    Object.assign(A, { hut: [700, 372], kiste: [225, 400], buggy: [1150, 400], zelt: [1200, 540], horizont: [540, 900] });
  }

  if (teil === 'weit') {
    // vorn: Dachkante mit Ziegeln, Schornstein, Wäscheleine
    const sv = ort.schicht(30, 1), mv = sv.maler({ kontur: 4.5 });
    const gf = (x) => 260 + 40 * Math.sin(x * 0.0016) + (x > 1400 ? -(x - 1400) * 0.08 : 0);
    const pts = [[X0, -420]]; for (let x = X0; x <= X1; x += 40) pts.push([x, gf(x)]); pts.push([X1, -420]);
    mv.teil(pts, 0xc2693f, { kontur: 4.5 });
    for (let i = 1; i < 14; i++) { const l = []; for (let x = X0; x <= X1; x += 80) l.push([x, gf(x) - i * 30 - i * i * 1.2]); mv.linie(l, 2 + i * 0.12, 0x8f4a2c); }
    for (let x = X0; x < X1; x += 90) { const y = gf(x); mv.linie([[x, y], [x + 18, y - 120 - (x % 17)]], 2.4, 0x8f4a2c); }
    mv.linie(pts.slice(1, -1), 8, 0x7a3a22); mv.linie(pts.slice(1, -1).map(([x, y]) => [x, y + 8]), 3, 0xe08a5a);
    const sk = ort.schicht(32, 1), mk = sk.maler({ kontur: 4.5 });
    mk.rechteck(1700, gf(1700) - 6, 90, 230, 0xcdb590, { kontur: 4.5, schatten: 6, gleich: true }); mk.rechteck(1688, gf(1700) + 214, 114, 26, 0xa08a62, { kontur: 4 });
    rauch(ort, sk, 1745, gf(1700) + 250, { groesse: 1, hoehe: 340, drift: 120, dauer: 7, n: 7 });
    wimpelKette(mk, -300, gf(-300) + 330, 600, gf(600) + 200, 12, [ROT, GELB, 0xf0e8d8, 0x4f7a6a], { groesse: 30, sag: 70 });
    zelt(ort.schicht(26, 0.78).maler({ kontur: 4 }), 1200, 450, 380, 520, 0x3f6a8a, GELB, { bahnen: 8, fahne: ROT, phase: 1 });
    zelt(ort.schicht(22, 0.58).maler({ kontur: 3, dunst: [DU, 0.16] }), 360, 520, 300, 420, ROT, 0xf1e6cc, { bahnen: 8, fahne: GELB, phase: 3 });
    wehen(ort, ort.schicht(40, 1), { n: 3, y: 900, streu: 500, farbe: 0xfff3df, v: 40, ohneTon: true });
    Object.assign(A, { horizont: [540, 880], dach: [800, gf(800)], schornstein: [1745, gf(1700) + 250], mitte: [540, 420] });
  }
  return ort.fertig(A);
}
