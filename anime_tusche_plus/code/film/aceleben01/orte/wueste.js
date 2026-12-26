// Zusatz für aceleben01 (G02): Anker mitte [540, 380], links [240, 380], rechts [840, 380] (Standplätze vorn). boden 380, breite 1700 (Teil 'duene' = Standard).
// wueste.js – Alabasta: Dünen in Schichten, ferner Palast mit Kuppeln, Sonne, Hitzeflimmern, Sandverwehungen, Ruinen-Säulen.
// Bewegt: Sonnenkranz, Flimmer-Bänder, wehender Sand (Schleier + Streifen), Karawane auf dem Dünenkamm, Fahnen am Palast,
// Palmwedel, kreisende Vögel.
import { statist } from './bau_ort2.js';
import { baueTeil } from './wueste_teile.js';
import { Zeichnung, Schwarm, Laeufer, schicht, himmel, gelaende, nebelBand, fels, ellipse, chaikin, rechteck, kapsel, zuf, dunkel, hell, mixHex, TAU, XA, XB, YA, bruch } from './bau_ort2.js';

const glocke = (u) => (u < 0 ? Math.exp(-u * u * 1.3) : Math.exp(-u * u * 2.4));
const kammFn = (hs, base) => (x) => base + Math.max(0, ...hs.map(([cx, h, w]) => h * glocke((x - cx) / w))) + 6 * Math.sin(x * 0.013);

function duenen(z, hs, base, hex, sfHex, o = {}) {
  const fn = kammFn(hs, base);
  z.f(gelaende(XA, XB, YA, fn, 30), hex);
  for (const [cx, h, w] of hs) {                                    // Schattenseite rechts vom Grat (S-Linie vom Gipfel nach unten)
    const top = base + h, yU = base - (o.tief ?? 320), p = [], sl = [];
    for (let x = cx; x <= cx + 1.7 * w; x += 30) p.push([x, base + h * glocke((x - cx) / w) + 6 * Math.sin(x * 0.013)]);
    for (let u = 0.1; u < 1; u += 0.1) p.push([cx + w * (1.7 - 1.1 * u * u), base + 6 - (base + 6 - yU) * (u * (2 - u))]);
    for (let u = 1; u >= 0; u -= 0.05) sl.push([cx + w * (0.6 * u - 0.16 * Math.sin(u * TAU)), top - (top - yU) * u]);
    z.f([...p, ...sl], sfHex);
    z.f([...sl, ...sl.slice().reverse().map(([x, y]) => [x - 34 * (o.m ?? 1), y])], sfHex, { m: 1 });
  }
  const linie = []; for (let x = XA; x <= XB; x += 30) linie.push([x, fn(x)]);
  z.linie(linie, o.k ?? z.k, z.kf);
  // Rippeln auf der Lichtseite
  for (let i = 0; i < (o.rippel ?? 14); i++) {
    const [cx, h, w] = hs[i % hs.length], x = cx - w * (0.3 + 1.0 * zuf(i, 7 + base)), y = fn(x) - 30 - 130 * zuf(i, 9 + base), l = 50 + 70 * zuf(i, 3);
    z.linie([[x, y], [x + l * 0.5, y + 7], [x + l, y + 3]], 2.6 * (o.m ?? 1), sfHex);
  }
  return fn;
}
function saeule(z, x, y, h, w, hex, o = {}) {
  const d = dunkel(hex, 0.72);
  z.f([[x + w * 0.5, y + 6], [x + w * 0.5 + h * 0.75, y - h * 0.16], [x + w * 0.5 + h * 0.75, y - h * 0.16 - w * 0.5], [x - w * 0.3, y - 8]], o.sand ?? 0xb88f5e, { m: 1 });   // Schlagschatten im Sand
  z.re(x - w * 0.72, y - 6, w * 1.44, w * 0.3, hex, { s: 5 });
  z.re(x - w * 0.6, y + w * 0.3 - 6, w * 1.2, w * 0.2, hex, { s: 4 });
  const top = o.bruch ? [[x + w * 0.5, y + h], [x + w * 0.22, y + h * 0.94], [x + w * 0.05, y + h * 1.02], [x - w * 0.2, y + h * 0.9], [x - w * 0.5, y + h * 0.97]] : [[x + w * 0.5, y + h], [x - w * 0.5, y + h]];
  z.k_([[x - w * 0.5, y + w * 0.5 - 6], [x + w * 0.5, y + w * 0.5 - 6], ...top], hex);
  z.f([[x + w * 0.16, y + w * 0.5 - 6], [x + w * 0.5, y + w * 0.5 - 6], top[0], [x + w * 0.16, y + h * (o.bruch ? 0.94 : 1)]], d);
  for (const u of [-0.28, -0.06]) z.fre(x + w * u, y + w * 0.6, 3, h * (o.bruch ? 0.84 : 0.96) - w * 0.6, d);
  if (!o.bruch) { z.re(x - w * 0.62, y + h, w * 1.24, w * 0.22, hex, { s: 4 }); z.re(x - w * 0.76, y + h + w * 0.22, w * 1.52, w * 0.26, hex, { s: 5 }); }
}

export function baue(b, opt = {}) {
  if (['sturm', 'stadt', 'gruft', 'oase'].includes(opt.teil)) return baueTeil(b, opt);   // neue Teile: wueste_teile.js; 'duene' (Standard) = dieser Code
  const dunst = 0xf2dfba, sand = 0xe6c688, sandS = 0xc79c68, stein = 0xd9c4a0, kf = 0x4a3524;
  // ---- Himmel + Sonne
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 });
  himmel(zH, [[560, 0xf6e3bd], [900, 0xf1dcb8], [1350, 0xc4dde0], [1920, 0x86bfd8]]);
  sH.plus(zH);
  const sSo = schicht(2, 0.05), zS = new Zeichnung({ k: 0 });
  zS.kreis(760, 1480, 150, 150, 0xfff6d8, { k: 0, n: 48 }); sSo.plus(zS);
  const ringe = [0, 1, 2].map((i) => { const z = new Zeichnung({ k: 0 }); z.kreis(0, 0, 200 + i * 70, 200 + i * 70, 0xfff2c4, { k: 0, a: 0.2 - i * 0.05, n: 48 }); const m = sSo.plus(z); m.position.set(760, 1480, 0); return m; });
  const voegel = new Schwarm(new Zeichnung({ k: 0 }).linie([[-16, 6], [-6, 0], [0, -4]], 3.5, 0x6a5a50).linie([[16, 6], [6, 0], [0, -4]], 3.5, 0x6a5a50), 5);
  sSo.plus(voegel);

  // ---- Palast (fern)
  const sP = schicht(12, 0.2), zP = new Zeichnung({ k: 3, kf: mixHex(kf, dunst, 0.45), dunst, dk: 0.42 });
  const pw = 0xe8d2b0, pk = 0x7fb7a8, pg = 0xd6a94a;
  zP.k_(chaikin([[XA, 610], [-60, 640], [120, 760], [240, 790], [900, 790], [1010, 740], [1180, 650], [1500, 630], [XB, 600], [XB, 300], [XA, 300]], 2), 0xdcc097, { s: 8 });   // Tafelberg
  const kuppel = (x, y, r, hex = pk) => { zP.k_(chaikin([[x - r, y], [x - r * 1.05, y + r * 0.6], [x - r * 0.5, y + r * 1.15], [x, y + r * 1.5], [x, y + r * 1.5], [x + r * 0.5, y + r * 1.15], [x + r * 1.05, y + r * 0.6], [x + r, y]], 2), hex, { s: r * 0.12 }); zP.fre(x - 2, y + r * 1.4, 4, r * 0.5, pg); zP.kreis(x, y + r * 1.95, r * 0.1, r * 0.1, pg, { k: 2 }); };
  const turm = (x, y, w, h) => { zP.re(x - w / 2, y, w, h, pw, { s: 5 }); zP.re(x - w * 0.7, y + h, w * 1.4, w * 0.3, pw); kuppel(x, y + h + w * 0.3, w * 0.55); for (let i = 1; i < 4; i++) zP.fre(x - w * 0.14, y + h * i / 4, w * 0.28, w * 0.5, 0x7a6450); };
  zP.re(250, 780, 640, 130, pw, { s: 8 });                                                             // Mauer
  for (let x = 262; x < 880; x += 36) zP.re(x, 910, 20, 16, pw, { k: 2.5 });                            // Zinnen
  for (let x = 290; x < 860; x += 62) zP.f(chaikin([[x, 792], [x, 850], [x + 16, 872], [x + 32, 850], [x + 32, 792]], 1), 0x8a7058);   // Bögen
  zP.re(520, 780, 100, 110, 0x7a6450, { k: 3 }); zP.f(chaikin([[530, 780], [530, 850], [570, 884], [610, 850], [610, 780]], 1), 0x4f4038);      // Tor
  zP.re(350, 910, 440, 150, pw, { s: 8 }); for (let x = 380; x < 770; x += 56) zP.f(chaikin([[x, 950], [x, 1000], [x + 13, 1020], [x + 26, 1000], [x + 26, 950]], 1), 0x7a6450);
  zP.re(450, 1060, 240, 90, pw, { s: 6 }); kuppel(570, 1150, 110); kuppel(400, 1060, 44); kuppel(740, 1060, 44);
  turm(280, 780, 46, 330); turm(860, 780, 46, 330); turm(440, 1060, 30, 170); turm(700, 1060, 30, 170);
  for (const [x, w, h] of [[1090, 90, 80], [1200, 130, 110], [1340, 80, 70], [60, 110, 80], [-80, 90, 60]]) { zP.re(x, 640 + (x > 1000 ? 20 : 60), w, h, 0xe2caa4, { s: 5 }); zP.fre(x + w * 0.3, 640 + (x > 1000 ? 20 : 60) + h * 0.4, w * 0.16, h * 0.3, 0x7a6450); }
  sP.plus(zP);
  const fahnen = [[280, 1255], [860, 1255], [570, 1372]].map(([x, y]) => { const z = new Zeichnung({ k: 2, kf: mixHex(kf, dunst, 0.45), dunst, dk: 0.3 }); z.fre(-1.5, -4, 3, 46, 0x6a5440); z.k_([[1, 40], [44, 34], [30, 28], [46, 20], [1, 20]], 0xb84a3a); const m = sP.plus(z); m.position.set(x, y, 0); return m; });
  const flimmer = [0, 1, 2, 3].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 640 + i * 44, 20, 0xfffaf0, 0.24, i * 3 + 1, 700, { unten: 0.9, aU: 0 }); return sP.plus(z); });

  // ---- Dünen
  const sA = schicht(16, 0.35), zA = new Zeichnung({ k: 3, kf: mixHex(kf, dunst, 0.4), dunst, dk: 0.38 });
  const fnA = duenen(zA, [[-100, 110, 300], [420, 80, 280], [900, 130, 340], [1450, 100, 320], [1950, 120, 300]], 560, sand, sandS, { m: 0.6, rippel: 8 });
  sA.plus(zA);
  // Karawane auf dem Kamm von A
  const kamelZ = new Zeichnung({ k: 2, kf: 0x4a3524 });
  kamelZ.k_(chaikin([[-30, 20], [-34, 36], [-18, 44], [-8, 58], [4, 42], [22, 38], [30, 52], [38, 70], [50, 72], [52, 62], [44, 58], [38, 30], [28, 18]], 2), 0xb08a5c);
  kamelZ.re(-14, 40, 22, 14, 0xa8503c, { k: 2 });
  const kamele = new Schwarm(kamelZ, 3), kbeine = new Schwarm(new Zeichnung({ k: 2, kf: 0x4a3524 }).k_(kapsel([0, 0], [0, -24], 3.4, 2.6, 5), 0xa07c50), 12);
  const fuehrer = statist(b.stil, 'dorf_a', { massstab: 0.045, ebene: 17, parallaxe: 0.35, seed: 4, aendern: { hut: { art: 'kopftuch', farbe: 0xeee2c8, muster: 0xd8c8a8 }, oben: { art: 'kimono', farbe: 0xeee2c8, kragen: 0xd8c8a8, unter: 0xf4f1ea, rock: { bis: 330, farbe: 0xeee2c8, weit: 196 } }, guertel: { art: 'obi', farbe: 0x9a4a3a, kordel: 0x7a3a2c, y0: 806, y1: 866 }, unten: { art: 'lang', farbe: 0xd8c8a8 } } });
  sA.plus(kbeine); sA.plus(kamele); 

  const sB = schicht(22, 0.6), zB = new Zeichnung({ k: 4, kf: mixHex(kf, dunst, 0.2), dunst, dk: 0.2 });
  const fnB = duenen(zB, [[150, 150, 380], [820, 100, 330], [1380, 170, 400], [2000, 120, 300]], 430, sand, sandS, { m: 0.8, rippel: 10 });
  // Ruinen + Palmen im Mittelgrund
  saeule(zB, 905, fnB(905) - 14, 250, 50, stein, { bruch: true }); saeule(zB, 1010, fnB(1010) - 14, 170, 50, stein, { bruch: true });
  zB.k_(chaikin([[1080, fnB(1080) - 10], [1090, fnB(1080) + 30], [1200, fnB(1080) + 42], [1215, fnB(1080) + 4], [1205, fnB(1080) - 14]], 1), stein, { s: 6 });      // liegende Trommel
  const palmF = [[70, fnB(70) - 10, 300, -0.08], [1560, fnB(1560) - 10, 260, 0.1]];
  for (const [x, y, h, n] of palmF) { const st = []; for (let u = 0; u <= 1; u += 0.1) st.push([x + n * h * u * u * 2, y + h * u]); zB.linie(st, 30, zB.kf); zB.linie(st, 21, 0x9a7a52); for (let u = 0.1; u < 1; u += 0.13) { const q = [x + n * h * u * u * 2, y + h * u]; zB.fre(q[0] - 11, q[1], 22, 3, 0x6e553a); } }
  sB.plus(zB);
  const wedel = palmF.map(([x, y, h, n]) => {
    const z = new Zeichnung({ k: 4, kf: mixHex(kf, dunst, 0.2), dunst, dk: 0.2 });
    for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.7, l = h * 0.5, e = [Math.cos(a) * l, Math.sin(a) * l * 0.6 - (Math.abs(Math.cos(a)) * l * 0.35)], m = [Math.cos(a) * l * 0.5, Math.sin(a) * l * 0.5 + l * 0.12]; z.k_(chaikin([[0, 0], [m[0] - 8, m[1] + 14], e, [m[0] + 6, m[1] - 12]], 2), i % 2 ? 0x6f9a5c : 0x86ad68); }
    z.kreis(0, -4, 12, 10, 0x8a6a44, { k: 3 });
    const m = sB.plus(z); m.position.set(x + n * h * 2, y + h, 0); return m;
  });

  const sC = schicht(34, 0.85), zC = new Zeichnung({ k: 5, kf, dunst, dk: 0.08 });
  const fnC = duenen(zC, [[-150, 150, 420], [640, 70, 360], [1250, 130, 380], [1900, 160, 380]], 360, sand, sandS, { rippel: 12 });
  sC.plus(zC);

  const sD = schicht(40, 1), zD = new Zeichnung({ k: 6, kf });
  const fnD = duenen(zD, [[-260, 170, 380], [1330, 150, 420], [2100, 150, 300]], 400, hell(sand, 0.08), sandS, { rippel: 0, m: 1.2, tief: 520 });
  saeule(zD, 150, 470, 620, 96, stein, { bruch: true }); saeule(zD, 1420, 500, 760, 100, stein);
  fels(zD, 300, 398, 150, 62, 4, stein); fels(zD, 1180, 420, 110, 50, 9, stein);
  for (let i = 0; i < 16; i++) { const x = 330 + i * 52 + 30 * zuf(i, 2), y = 120 + 250 * zuf(i, 5), l = 60 + 60 * zuf(i, 8); zD.linie([[x, y], [x + l * 0.5, y + 8], [x + l, y + 2]], 3.2, sandS); }
  sD.plus(zD);
  const schleier = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 400 + i * 60, 46, 0xf4dfae, 0.5, 5 + i * 4, 1400, { unten: 0.8 }); return sD.plus(z); });
  const streifZ = new Zeichnung({ k: 0 }); streifZ.f(chaikin([[-90, 0], [-20, 7], [70, 4], [110, -2], [40, -5], [-40, -4]], 2), 0xfbeccb, { a: 0.85 });
  const streifen = new Schwarm(streifZ, 16); sD.plus(streifen);

  const sV = schicht(84, 1.25), zV = new Zeichnung({ k: 7, kf });
  duenen(zV, [[1500, 150, 330], [-380, 120, 300]], 50, dunkel(sand, 0.9), dunkel(sandS, 0.85), { rippel: 0 });
  sV.plus(zV);

  return {
    schichten: [sH, sSo, sP, sA, fuehrer.schicht, sB, sC, sD, sV], boden: 380, breite: 1700, hoehe: 2500,
    anker: { mitte: [540, 380], links: [240, 380], rechts: [840, 380], boden_mitte: [540, 380],   // mitte/links/rechts: Zusatz für aceleben01 (G02), Standplätze vorn auf dem Sand
       palast: [570, 1000], saeule_links: [150, 470], saeule_rechts: [1420, 500], duene_fern: [900, fnA(900)], kamm: [900, fnA(900)], treibsand: [1250, 380], sonne: [760, 1480] },
    zeichne(t) {
      ringe.forEach((m, i) => { const s = 1 + 0.06 * Math.sin(t * 1.3 + i * 1.9); m.scale.set(s, s, 1); });
      voegel.setze((i) => { const a = t * 0.5 + i * 1.3; return { x: 330 + i * 40 + 150 * Math.cos(a), y: 1370 + 46 * Math.sin(a * 1.0 + i), s: 0.8, sy: 0.4 + 0.9 * Math.abs(Math.sin(t * 5 + i)) }; });
      fahnen.forEach((m, i) => { m.scale.x = 1 + 0.22 * Math.sin(t * 7 + i * 2); m.rotation.z = 0.12 * Math.sin(t * 5 + i); });
      flimmer.forEach((m, i) => { m.position.x = -bruch(t * (0.22 + i * 0.07)) * 700; m.position.y = 9 * Math.sin(t * 5.3 + i * 1.7); m.scale.y = 1 + 0.5 * Math.sin(t * 7.1 + i); });
      // Karawane: zieht langsam nach rechts über den Kamm
      const kx = (i) => -200 + bruch((t * 22 + i * 95) / 2400 + 0.18) * 2400 - (i * 0);
      kamele.setze((i) => { const x = kx(i); return { x, y: fnA(x) + 24 + 2 * Math.sin(t * 5 + i), r: Math.atan((fnA(x + 20) - fnA(x - 20)) / 40) * 0.6 }; });
      kbeine.setze((j) => { const i = Math.floor(j / 4), x = kx(i) + [-22, -14, 20, 28][j % 4]; return { x, y: fnA(x) + 44, r: 0.4 * Math.sin(t * 5 + i + (j % 2) * Math.PI) }; });
      const fx = -200 + (((t * 22 + 270) / 2400 + 0.18) * 2400) % 2400; fuehrer.lauf(t, fx, (x) => fnA(x) - 4);
      wedel.forEach((m, i) => { m.rotation.z = 0.09 * Math.sin(t * 1.9 + i * 2) + 0.03 * Math.sin(t * 5.2 + i); });
      schleier.forEach((m, i) => { m.position.x = -bruch(t * (0.16 + i * 0.09)) * 1400; m.position.y = 10 * Math.sin(t * 1.1 + i * 2); });
      streifen.setze((i) => { const u = bruch(t * (0.2 + 0.1 * zuf(i, 3)) + zuf(i, 1)), x = -300 + u * 2400, lage = zuf(i, 6); return { x, y: (lage > 0.5 ? fnD(x) : 140 + 240 * zuf(i, 4)) + 14 * Math.sin(u * 20 + i), s: 0.7 + 0.9 * zuf(i, 9), a: Math.sin(u * Math.PI) * 0.9, r: 0.1 * Math.sin(u * 14 + i) }; });
    },
  };
}
