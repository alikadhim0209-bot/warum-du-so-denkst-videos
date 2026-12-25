// samurailand.js – Wano: Pagode, Kirschbäume mit fallenden Blüten, rote Bogenbrücke, Fluss, spitzer Berg, Laternen.
// opt.teil = 'schmiede': alte Schmiede (Amboss, Esse mit glühendem Feuer, Blasebalg, Werkzeug, Wasserbottich) für den alten Schmied.
// Bewegt (außen): Blüten fallen, Nebelbänder ziehen, Flusswellen wandern, Samurai gehen über die Brücke, Papierlaternen pendeln
// und flackern, Kraniche fliegen, Baumkronen und Blütenzweig wiegen sich, Fahnen an der Pagode.
// Bewegt (Schmiede): Flammen + Funken + Glutschein, Blasebalg pumpt, Dampf über dem Bottich, Laterne pendelt, Papierstreifen
// am Seil wehen, draußen fallen Blüten.
import { statist } from './bau_ort2.js';
import { Zeichnung, Schwarm, Laeufer, schicht, himmel, gelaende, nebelBand, fels, flammenForm, flacker, grasKante, fugen, ellipse, chaikin, rechteck, kapsel, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, TAU, XA, XB, YA, YB } from './bau_ort2.js';

const ROSA = 0xf6b6c8, ROSA2 = 0xfbd6e0, ROSAD = 0xe08aa6, STAMM = 0x5a4038, ROT = 0xc8473a;
function kirschbaum(z, x, y, h, seed, o = {}) {
  const W = wuerfel(seed), L = [];
  const ast = (a, w, len, br, t, ends) => { const e = [a[0] + Math.sin(w) * len, a[1] + Math.cos(w) * len]; L.push(kapsel(a, e, br, br * 0.65, 5)); if (t > 0) for (const d of [-1, 1]) ast(e, w + d * W(0.35, 0.7), len * W(0.6, 0.75), br * 0.62, t - 1, ends); else ends.push(e); };
  const ends = []; ast([x, y - 4], o.neig ?? 0, h * 0.34, h * 0.05, 3, ends);
  L.push([[x - h * 0.08, y - 2], [x + h * 0.09, y - 2], [x + h * 0.04, y + h * 0.1], [x - h * 0.04, y + h * 0.1]]);
  z.union(L, STAMM);
  const bl = []; for (const e of ends) for (let k = 0; k < 2; k++) bl.push(ellipse(e[0] + W(-0.1, 0.1) * h, e[1] + W(-0.02, 0.12) * h, h * W(0.13, 0.2), h * W(0.09, 0.14), 0, o.n ?? 16));
  if (!o.ohneKrone) { z.union(bl, ROSA); for (let i = 0; i < bl.length; i += 2) { const c = bl[i][0], d = bl[i][8]; z.f(ellipse((c[0] + d[0]) / 2 - h * 0.05, (c[1] + d[1]) / 2 + h * 0.03, h * 0.07, h * 0.04, 0, 12), ROSA2); z.f(ellipse((c[0] + d[0]) / 2 + h * 0.03, (c[1] + d[1]) / 2 - h * 0.06, h * 0.08, h * 0.03, 0, 12), ROSAD, { a: 0.55 }); } }
  return bl;
}
function dachForm(x, y, w, h) { return chaikin([[x - w / 2 - h * 0.5, y + h * 0.16], [x - w / 2 - h * 0.2, y], [x + w / 2 + h * 0.2, y], [x + w / 2 + h * 0.5, y + h * 0.16], [x + w / 2 + h * 0.1, y + h * 0.3], [x + w * 0.36, y + h], [x - w * 0.36, y + h], [x - w / 2 - h * 0.1, y + h * 0.3]], 1); }
function pagode(z, x, y, w, n, o = {}) {
  let yy = y, ww = w; const dachF = o.dach ?? 0x4a5468, wandF = 0xf2e8d6;
  z.re(x - ww * 0.62, yy - 4, ww * 1.24, 26, 0xa8a09a, { s: 5 }); yy += 22;
  for (let i = 0; i < n; i++) {
    const hh = ww * 0.36;
    z.re(x - ww / 2, yy, ww, hh, wandF); z.fre(x + ww * 0.3, yy, ww * 0.2, hh, dunkel(wandF, 0.84));
    for (let k = 0; k <= 4; k++) z.fre(x - ww / 2 + k * ww / 4 - 3, yy, 6, hh, ROT);
    z.fre(x - ww / 2, yy + hh * 0.55, ww, 5, ROT);
    if (i === 0) { z.re(x - ww * 0.1, yy, ww * 0.2, hh * 0.8, 0x6a4a38, { k: z.k * 0.7 }); z.kreis(x + ww * 0.05, yy + hh * 0.4, 3, 3, 0xe0c060, { k: 0, n: 8 }); } else for (const s of [-1, 1]) z.re(x + s * ww * 0.25 - ww * 0.06, yy + hh * 0.1, ww * 0.12, hh * 0.36, 0x7a6a5a, { k: z.k * 0.6 });
    z.re(x - ww * 0.56, yy + hh * 0.86, ww * 1.12, hh * 0.14, ROT, { k: z.k * 0.7 });
    yy += hh;
    z.k_(dachForm(x, yy, ww * 1.1, ww * 0.24), dachF, { s: z.k });
    for (let k = -3; k <= 3; k++) z.linie([[x + k * ww * 0.17, yy + 4], [x + k * ww * 0.115, yy + ww * 0.22]], 2.5, dunkel(dachF, 0.7));
    yy += ww * 0.24; ww *= 0.8;
  }
  z.re(x - 5, yy, 10, w * 0.5, 0xc9a24a, { k: z.k * 0.6 }); for (let k = 0; k < 5; k++) z.kreis(x, yy + w * (0.08 + k * 0.08), 12 - k * 1.6, 5, 0xc9a24a, { k: z.k * 0.5, n: 12 });
  return yy;
}
const blueteZ = () => new Zeichnung({ k: 0 }).f(chaikin([[-8, 0], [0, 6], [9, 1], [0, -6]], 1), ROSA2).f([[-2, 0], [3, 3], [5, 0]], ROSAD);
const blueteFall = (t, i, o) => { const u = bruch(t * (o.v ?? 0.06) * (0.7 + 0.6 * zuf(i, 1)) + zuf(i, 2)); return { x: o.x0 + (o.x1 - o.x0) * zuf(i, 3) - u * (o.drift ?? 260) + 50 * Math.sin(u * 11 + i), y: o.y1 - u * (o.y1 - o.y0), r: u * 16 + i, sy: 0.3 + 0.7 * Math.abs(Math.sin(u * 26 + i)), s: (o.s ?? 1) * (0.7 + 0.8 * zuf(i, 5)), a: klemme((1 - u) * 8) }; };

function baueSchmiede(b, opt) {
  const kf = 0x1f1714, lehm = 0x9a8266, lehmD = 0x7a6450, holz = 0x6a4a36, holzD = 0x4a3226, erde = 0x8a7258;
  // Blick durch die Tür
  const sF = schicht(8, 0.85), zF = new Zeichnung({ k: 3.5, kf: 0x5a3a48 });
  zF.fre(-120, 400, 640, 1100, 0xf6c89a, { hex2: 0x8a5a8a, v0: 700, v1: 1400 });
  zF.k_([[-120, 400], [-120, 760], [60, 900], [150, 1160], [200, 900], [330, 780], [520, 720], [520, 400]], 0x8a6a8a, { s: 6 });
  zF.k_(gelaende(-120, 520, 300, (x) => 590 + 14 * Math.sin(x * 0.02), 40), 0x8aa070);
  kirschbaum(zF, 300, 590, 520, 5); sF.plus(zF);
  const bluetenA = new Schwarm(blueteZ(), 16); sF.plus(bluetenA);
  // Wand, Boden, Türöffnung
  const sW = schicht(12, 1), z = new Zeichnung({ k: 5, kf });
  const TX = 70, TW = 300, TY = 520, TH = 800;
  const wv = { hex2: dunkel(lehm, 0.55), v0: 1100, v1: 2500 };
  z.fre(XA, 520, TX - XA, YB, lehm, wv); z.fre(TX + TW, 520, XB, YB, lehm, wv); z.fre(TX, TY + TH, TW, YB, lehm, wv);
  for (let i = 0; i < 40; i++) { const x = XA + zuf(i, 3) * (XB - XA), y = 560 + zuf(i, 5) * 1700; if (x > TX - 60 && x < TX + TW + 20 && y < TY + TH + 20) continue; z.linie([[x, y], [x + 40, y + 6], [x + 70, y - 4]], 3, lehmD); }
  for (const x of [-360, TX - 40, TX + TW, 720, 1210, 1640]) { z.re(x, 520, 40, 2100, holz, { s: 6 }); }
  z.re(XA, 1900, XB - XA, 50, holz, { s: 6 }); z.re(XA, 1320, TX + TW + 40 - XA, 44, holz, { s: 6 }); z.re(XA, 2260, XB - XA, 70, holzD, { s: 8 });
  z.fre(XA, YA, XB - XA, 520 - YA, erde, { hex2: dunkel(erde, 0.72), v0: 520, v1: -100 }); z.fre(XA, 516, XB - XA, 5, kf);
  for (let i = 0; i < 30; i++) { const x = XA + i * 95 + 50 * zuf(i, 7), y = 40 + 440 * zuf(i, 9); z.linie([[x, y], [x + 50, y + 5], [x + 90, y - 3]], 3, dunkel(erde, 0.75)); }
  z.f([[TX, 520], [TX + TW, 520], [TX + TW + 330, 180], [TX + 120, 180]], 0xffd8a0, { a: 0.2 });                       // Abendlicht durch die Tür
  z.re(TX - 6, TY, TW + 12, 16, holzD, { k: 4 });                                                                         // Schwelle
  // offene Schiebetür (zur Seite geschoben) mit Griffmulde
  z.re(TX + TW + 40, 520, 250, 800, 0xb89a74, { s: 8 }); for (let y = 620; y < 1300; y += 130) z.fre(TX + TW + 44, y, 242, 5, holzD); for (let x = TX + TW + 100; x < TX + TW + 280; x += 62) z.fre(x, 524, 5, 792, holzD); z.re(TX + TW + 56, 880, 16, 50, holzD, { k: 3 });
  // Esse: Steinblock, Kohlebett, Abzugshaube
  const EX = 900, EY = 520;
  z.k_([[EX - 150, 1180], [EX + 150, 1180], [EX + 90, 1900], [EX - 90, 1900]], 0x6f6258, { s: 12 }); z.re(EX - 170, 1150, 340, 40, 0x5a4e48, { s: 6 });
  z.re(EX - 230, EY, 460, 300, 0x8a8078, { s: 12 }); fugen(z, EX - 224, EY + 6, 448, 288, 112, 74, 0x5e554e, 3.5);
  z.k_(chaikin([[EX - 90, EY + 30], [EX - 90, EY + 130], [EX, EY + 180], [EX + 90, EY + 130], [EX + 90, EY + 30]], 1), 0x2a1e1c, { k: 5 });   // Luftloch
  z.re(EX - 250, EY + 300, 500, 36, 0x9a9088, { s: 6 }); z.k_(ellipse(EX, EY + 338, 190, 22), 0x2a1e1c, { k: 5 });
  // Werkzeugwand: Hämmer, Zangen an Haken + Klingenrohlinge
  z.re(440, 1420, 250, 16, holzD, { k: 4 });
  for (const [x, typ] of [[470, 0], [530, 1], [590, 0], [650, 1]]) { z.fre(x - 2, 1400, 4, 24, kf); if (typ === 0) { z.re(x - 6, 1210, 12, 200, holz, { k: 3.5 }); z.re(x - 30, 1180, 60, 44, 0x5a5a66, { s: 4, k: 4 }); } else { z.linie([[x - 8, 1410], [x + 4, 1290], [x - 12, 1190]], 8, kf); z.linie([[x + 8, 1410], [x - 4, 1290], [x + 12, 1190]], 8, kf); z.linie([[x - 8, 1410], [x + 4, 1290], [x - 12, 1190]], 3.5, 0x5a5a66); z.linie([[x + 8, 1410], [x - 4, 1290], [x + 12, 1190]], 3.5, 0x5a5a66); } }
  for (const y of [1600, 1680]) { z.re(430, y - 8, 14, 30, holzD, { k: 3 }); z.re(690, y - 8, 14, 30, holzD, { k: 3 }); z.k_([[400, y + 8], [700, y + 10], [730, y + 16], [700, y + 22], [400, y + 20]], 0xb8bcc8, { k: 3.5 }); z.re(380, y + 6, 40, 16, 0x4a3a34, { k: 3 }); }
  // Kohlekorb + Holzstapel rechts
  z.k_(chaikin([[1300, 520], [1280, 640], [1460, 640], [1440, 520]], 1), 0x9a7a4a, { s: 7 }); for (let x = 1300; x < 1450; x += 30) z.linie([[x, 524], [x - 6, 636]], 3, 0x6a5030); z.union([ellipse(1330, 650, 34, 22), ellipse(1380, 660, 40, 26), ellipse(1420, 648, 30, 20)], 0x2c2626);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4 - i; k++) z.kreis(1540 + k * 52 + i * 26, 546 + i * 44, 26, 26, 0xa07a50, { k: 4, s: 4 });
  sW.plus(z);
  // Glut, Flammen, Funken, Schein
  const zg = new Zeichnung({ k: 0 }); zg.kreis(0, 0, 420, 330, 0xff9040, { k: 0, a: 0.14, n: 30 }); zg.kreis(0, 0, 250, 200, 0xffb860, { k: 0, a: 0.14, n: 30 });
  const schein = sW.plus(zg); schein.position.set(EX, EY + 400, 0);
  const glutZ = new Zeichnung({ k: 0 }); for (let i = 0; i < 12; i++) glutZ.kreis(-150 + i * 27 + 10 * zuf(i, 2), 6 * zuf(i, 4), 18, 10, i % 3 ? 0xff7a30 : 0xffc050, { k: 0, n: 10 });
  const glut = sW.plus(glutZ); glut.position.set(EX, EY + 342, 0);
  const feuer = new Schwarm(flammenForm(), 7); sW.plus(feuer);
  const funken = new Schwarm(new Zeichnung({ k: 0 }).f([[-4, 0], [0, 7], [4, 0], [0, -7]], 0xffd070), 22); sW.plus(funken);
  // Blasebalg (pumpt): Kasten fest, Balg + Griff beweglich
  const zb = new Zeichnung({ k: 5, kf }); zb.re(EX + 255, 560, 60, 150, holz, { s: 5 }); zb.k_([[EX + 230, 640], [EX + 255, 660], [EX + 255, 690], [EX + 230, 700]], 0x4a4450, { k: 4 }); sW.plus(zb);
  const zbalg = new Zeichnung({ k: 5, kf }); zbalg.k_([[0, 0], [150, 30], [150, -30]], 0x8a5a3a, { s: 6 }); for (let k = 1; k < 5; k++) zbalg.linie([[k * 30, k * 6], [k * 30, -k * 6]], 3, holzD); zbalg.re(150, -34, 16, 68, holz, { k: 4 }); zbalg.k_(kapsel([166, 0], [250, 0], 8), holz, { k: 4 });
  const balg = sW.plus(zbalg); balg.position.set(EX + 315, 636, 0);
  // Shimenawa-Seil mit Papierstreifen über der Esse + Laterne
  const zs = new Zeichnung({ k: 4, kf }); const seil = []; for (let u = 0; u <= 1.001; u += 0.05) seil.push([EX - 200 + u * 450, 1960 - 70 * Math.sin(u * Math.PI)]); zs.linie(seil, 22, kf); zs.linie(seil, 14, 0xd8c08a); sW.plus(zs);
  const shide = new Schwarm(new Zeichnung({ k: 3, kf }).k_([[-12, 0], [12, 0], [12, -26], [26, -26], [26, -56], [40, -56], [40, -90], [14, -90], [14, -60], [0, -60], [0, -30], [-12, -30]], 0xf8f4ec), 4); sW.plus(shide);
  const zl = new Zeichnung({ k: 4, kf }); zl.fre(-1.5, 0, 3, 200, kf); zl.k_(chaikin([[-40, 0], [-52, -60], [-40, -120], [40, -120], [52, -60], [40, 0]], 2), 0xf6d28a, { s: 6 }); zl.re(-30, -6, 60, 12, 0x2a2020, { k: 3 }); zl.re(-30, -126, 60, 12, 0x2a2020, { k: 3 }); for (const y of [-34, -62, -90]) zl.fre(-48, y, 96, 2, 0xc9a060);
  const laterne = sW.plus(zl); laterne.position.set(560, 1900, 0);
  // ---- Wasserbottich + Amboss (eigene Ebene, hinter den Figuren)
  const sA = schicht(38, 1), za = new Zeichnung({ k: 6, kf });
  za.f(ellipse(300, 420, 150, 20), 0x2a2020, { a: 0.3 }); za.k_([[200, 424], [400, 424], [416, 590], [184, 590]], 0x8a6442, { s: 9 }); for (const x of [240, 290, 340]) za.linie([[x, 428], [x - 4, 586]], 3, holzD); for (const y of [460, 550]) za.re(190, y, 220, 14, 0x5a5a66, { k: 3.5 }); za.k_(ellipse(300, 590, 116, 18), 0x6aa0b8, { k: 5 }); za.f(ellipse(280, 592, 50, 6), 0xbfe0ea);
  const AX = 560;
  za.f(ellipse(AX + 20, 404, 170, 22), 0x2a2020, { a: 0.3 }); za.k_(chaikin([[AX - 90, 410], [AX + 90, 410], [AX + 80, 570], [AX - 80, 570]], 1), 0x7a5a40, { s: 9 }); za.k_(ellipse(AX, 570, 80, 14), 0x9a7a58, { k: 5 }); for (const r of [50, 26]) za.linie([...ellipse(AX, 570, r, r * 0.17, 0, 20), [AX + r, 570]], 2.5, 0x6a4a36);
  za.k_([[AX - 50, 570], [AX + 50, 570], [AX + 36, 600], [AX + 30, 640], [AX + 110, 664], [AX + 110, 700], [AX - 100, 700], [AX - 170, 676], [AX - 100, 664], [AX - 30, 640], [AX - 36, 600]], 0x55555f, { s: 7, l: 5 });
  za.fre(AX - 96, 690, 202, 6, 0x8a8a96);
  sA.plus(za);
  const dampf = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 30, 24, 0xffffff, { k: 0, a: 0.4, n: 16 }), 8); sA.plus(dampf);
  const esseFuss = [EX, EY + 345];
  return {
    schichten: [sF, sW, sA], boden: 330, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 330], amboss: [AX, 700], schmied: [760, 330], esse: esseFuss, bottich: [300, 590], tuer: [TX + TW / 2, 520], blasebalg: [EX + 565, 636], werkzeug: [560, 1300] },
    zeichne(t) {
      bluetenA.setze((i) => blueteFall(t, i, { x0: 60, x1: 520, y0: 560, y1: 1350, v: 0.08, drift: 120 }));
      const pump = 0.5 + 0.5 * Math.sin(t * 2.4), luft = 0.75 + 0.5 * Math.max(0, Math.cos(t * 2.4));
      balg.scale.x = 0.62 + 0.38 * pump;
      schein.scale.set(luft * (1 + 0.08 * Math.sin(t * 13)), luft * (1 + 0.08 * Math.sin(t * 11)), 1);
      glut.material.uniforms.hellig.value = 0.8 + 0.3 * luft + 0.1 * Math.sin(t * 9);
      feuer.setze((i) => { const f = flacker(t * 1.3, i, EX - 130 + i * 43, EY + 340 + (i % 2) * 8, (110 + 70 * zuf(i, 2)) * luft); return f; });
      funken.setze((i) => { const u = bruch(t * (0.45 + 0.4 * zuf(i, 1)) + zuf(i, 2)); return { x: EX - 120 + 240 * zuf(i, 3) + 60 * Math.sin(u * 7 + i) * u, y: EY + 380 + u * 620, a: 1 - u, s: 0.6 + zuf(i, 5), r: u * 9 }; });
      shide.setze((i) => { const u = 0.2 + i * 0.2; return { x: EX - 200 + u * 450 - 14, y: 1960 - 70 * Math.sin(u * Math.PI) - 8, r: 0.14 * Math.sin(t * 2.2 + i * 1.3) + 0.05 * Math.sin(t * 5.1 + i) }; });
      laterne.rotation.z = 0.07 * Math.sin(t * 1.3);
      dampf.setze((i) => { const u = bruch(t * 0.16 + i / 8); return { x: 300 + 50 * Math.sin(u * 6 + i * 2) + (i % 3 - 1) * 30, y: 600 + u * 420, s: 0.5 + 1.4 * u, a: (1 - u) * klemme(u * 5) }; });
    },
  };
}

export function baue(b, opt = {}) {
  if (opt.teil === 'schmiede') return baueSchmiede(b, opt);
  const dunst = 0xf6dcd4, kf = 0x2a2028;
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 }); himmel(zH, [[520, 0xfdeedd], [900, 0xf8d8d0], [1400, 0xbcdcea], [1920, 0x84bee0]]); sH.plus(zH);
  const sW = schicht(2, 0.08);
  const wolken = [0, 1, 2].map((i) => { const z = new Zeichnung({ k: 3, kf: 0xd0a8b0 }); const y = 0; z.union([kapsel([-220, y], [220, y], 30), kapsel([-120, y + 40], [260, y + 40], 26), kapsel([-300, y - 36], [80, y - 36], 22)], 0xfff6f0); const m = sW.plus(z); m.position.y = 1650 - i * 260; m.scale.set(1 - i * 0.15, 1 - i * 0.15, 1); return m; });
  const kranich = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[0, 5], [12, 10], [34, 12], [50, 2], [30, 4], [12, -3], [0, -5], [-12, -3], [-30, 4], [-50, 2], [-34, 12], [-12, 10]], 1), 0xffffff).linie([[0, 0], [-26, -10]], 3, 0xffffff).linie([[0, 0], [30, -6]], 2.5, 0x3a3038), 5); sW.plus(kranich);

  // ---- Fern: spitzer Berg, Hügel, Burg auf dem Felsen
  const sF = schicht(10, 0.2), zF = new Zeichnung({ k: 3.5, kf: mixHex(kf, dunst, 0.45), dunst, dk: 0.42 });
  zF.k_(chaikin([[XA, 660], [0, 760], [180, 900], [330, 1210], [390, 1500], [420, 1620], [420, 1620], [470, 1480], [520, 1180], [640, 900], [860, 760], [1100, 700], [XB, 660], [XB, 300], [XA, 300]], 1), 0x8f9ab8, { s: 12 });
  zF.k_(chaikin([[350, 1330], [390, 1500], [420, 1620], [420, 1620], [470, 1480], [500, 1300], [468, 1350], [440, 1290], [412, 1360], [384, 1300]], 1), 0xfbfbff, { k: 3 });
  zF.k_(chaikin([[620, 660], [840, 900], [1000, 960], [1160, 880], [1300, 940], [1480, 820], [1700, 700], [XB, 680], [XB, 300], [620, 300]], 2), 0x9fb09a, { s: 9 });
  zF.k_(chaikin([[1180, 880], [1200, 1040], [1170, 1120], [1330, 1120], [1300, 1040], [1320, 900]], 1), 0xa89a98, { s: 6 });
  pagode(zF, 1250, 1110, 110, 3);
  sF.plus(zF);
  const nebel1 = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 760 + i * 190, 70, 0xfff4ee, 0.6, 5 + i, 1500); return sF.plus(z); });

  // ---- Mittelgrund: Pagode, Kirschbäume, Häuser
  const sM = schicht(24, 0.5), zM = new Zeichnung({ k: 4.5, kf: mixHex(kf, dunst, 0.18), dunst, dk: 0.2 });
  const fnM = (x) => 600 + 30 * Math.sin(x * 0.004 + 1) + 14 * Math.sin(x * 0.012);
  kirschbaum(zM, 470, fnM(470), 520, 3); kirschbaum(zM, 1180, fnM(1180), 600, 7); kirschbaum(zM, -160, fnM(-160), 560, 9); kirschbaum(zM, 1700, fnM(1700), 520, 12);
  const pTop = pagode(zM, 820, fnM(820) - 10, 330, 5);
  for (const [x, w] of [[130, 230], [1380, 260], [-380, 220]]) { const y = fnM(x) - 10; zM.re(x - w / 2, y, w, w * 0.42, 0xf2e8d6, { s: 6 }); for (let k = 0; k <= 4; k++) zM.fre(x - w / 2 + k * w / 4 - 3, y, 6, w * 0.42, 0x7a5a44); zM.re(x - w * 0.1, y, w * 0.2, w * 0.3, 0xe8d8b8, { k: 3 }); zM.fre(x - 1.5, y, 3, w * 0.3, 0x7a5a44); zM.kreis(x - 8, y + w * 0.14, 3, 3, 0x3a3038, { k: 0, n: 8 }); zM.k_(dachForm(x, y + w * 0.42, w * 1.1, w * 0.3), 0x5a6478, { s: 6 }); zM.re(x + w * 0.2, y + w * 0.12, w * 0.16, w * 0.16, 0xe8d8b8, { k: 3 }); }
  zM.k_(gelaende(XA, XB, YA, fnM, 40), 0xa8c08a); zM.f(grasKante(XA, XB, 0, 12, 4, 22).map(([x, y]) => [x, y + fnM(x)]), 0xa8c08a);
  sM.plus(zM);
  const fahnen = new Schwarm(new Zeichnung({ k: 3, kf: mixHex(kf, dunst, 0.18), dunst, dk: 0.2 }).fre(-2, -10, 4, 130, 0x5a4038).k_([[2, 116], [40, 112], [38, 20], [2, 24]], 0xc8473a).kreis(20, 70, 10, 10, 0xfff6f0, { k: 0, n: 12 }), 2); sM.plus(fahnen);
  const kronen = [[470, 3], [1180, 7]].map(([x, seed]) => null);
  const nebel2 = [0].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 610, 50, 0xfff4ee, 0.5, 15 + i, 1600); return sM.plus(z); });

  // ---- Nah: Fluss, rote Bogenbrücke, großer Kirschbaum, Steinlaterne
  const sN = schicht(36, 0.85), zN = new Zeichnung({ k: 5.5, kf, dunst, dk: 0.04 });
  zN.fre(XA, 380, XB - XA, 200, 0x8ec4d8, { hex2: 0xb8dce6, v0: 400, v1: 580 }); zN.fre(XA, 576, XB - XA, 6, mixHex(kf, 0x8ec4d8, 0.4));
  zN.k_(gelaende(XA, XB, 560, (x) => 590 + 8 * Math.sin(x * 0.01), 40), 0x9ab87e, { k: 4 });
  const BX0 = 60, BX1 = 800, bog = (x) => 500 + 190 * Math.sin(((x - BX0) / (BX1 - BX0)) * Math.PI);
  zN.f(chaikin([[BX0 + 40, 470], [430, 420], [BX1 - 40, 470], [BX1 - 80, 440], [430, 400], [BX0 + 80, 440]], 2), 0xa85a52, { a: 0.4 });       // Spiegelung
  for (const x of [200, 430, 660]) { zN.re(x - 16, 400, 32, bog(x) - 410, 0x9a3a30, { s: 5 }); zN.re(x - 22, 396, 44, 14, 0x6a6460, { k: 3 }); }
  const deck = [], deckU = []; for (let x = BX0; x <= BX1; x += 37) { deck.push([x, bog(x)]); deckU.unshift([x, bog(x) - 34]); }
  zN.k_([...deck, ...deckU], ROT, { s: 5 }); zN.linie(deck.map(([x, y]) => [x, y - 28]), 4, 0x8a2a24);
  const gel = deck.map(([x, y]) => [x, y + 86]); zN.linie(gel, 20, kf); zN.linie(gel, 12, ROT); zN.linie(deck.map(([x, y]) => [x, y + 46]), 6, 0x9a3a30);
  for (let x = BX0; x <= BX1; x += 74) { zN.re(x - 9, bog(x), 18, 104, ROT, { k: 3.5 }); zN.k_(chaikin([[x - 11, bog(x) + 104], [x + 11, bog(x) + 104], [x + 8, bog(x) + 122], [x, bog(x) + 136], [x - 8, bog(x) + 122]], 1), 0x3a3038, { k: 3 }); }
  for (const x of [BX0 - 20, BX1 + 20]) { zN.re(x - 44, 560, 88, 50, 0xa8a09a, { s: 5 }); }
  const baumBl = kirschbaum(zN, 1540, 590, 1150, 21, { neig: -0.42, ohneKrone: true, n: 30 });
  // Steinlaterne (Tōrō)
  const TL = 940; zN.re(TL - 36, 588, 72, 22, 0xa8a09a, { s: 4 }); zN.re(TL - 14, 610, 28, 130, 0xa8a09a, { s: 4 }); zN.re(TL - 40, 740, 80, 18, 0xa8a09a, { s: 4 }); zN.re(TL - 30, 758, 60, 60, 0xb8b0aa, { s: 4 }); zN.re(TL - 14, 770, 28, 34, 0xffe2a0, { k: 3 }); zN.k_(dachForm(TL, 818, 80, 40), 0x8a8480, { s: 4 }); zN.kreis(TL, 866, 10, 10, 0xa8a09a, { k: 3 });
  sN.plus(zN);
  const zKr = new Zeichnung({ k: 5.5, kf }); zKr.union(baumBl, ROSA); for (let i = 0; i < baumBl.length; i += 2) { const c = baumBl[i][0], d = baumBl[i][15]; zKr.f(ellipse((c[0] + d[0]) / 2 - 50, (c[1] + d[1]) / 2 + 28, 70, 38, 0, 18), ROSA2); zKr.f(ellipse((c[0] + d[0]) / 2 + 30, (c[1] + d[1]) / 2 - 56, 84, 30, 0, 18), ROSAD, { a: 0.5 }); }
  const krone = sN.plus(zKr);
  const wellen = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[-50, 0], [-10, 5], [40, 2], [60, -2], [10, -4], [-30, -3]], 1), 0xffffff, { a: 0.8 }), 24); sN.plus(wellen);
  const samurai = [
    statist(b.stil, 'koshiro', { massstab: 0.14, ebene: 37, parallaxe: 0.85, seed: 8, aendern: { frisur: { art: 'zopf_hoch', farbe: 0x1c1c22, band: 0xe8e2d0 }, gesicht: { augen: 'scharf', iris: 0x3a2a20, brauen: 'dick', nase: 'normal', offen: 0.78 }, oben: { art: 'kimono', farbe: 0x3a4a72, kragen: 0x2a3654, unter: 0xf4f1ea, rock: { bis: 120, farbe: 0x3a4a72, saum: 0x2a3654 } }, unten: { art: 'lang', farbe: 0x3a4a72 }, zubehoer: [{ art: 'schwert', typ: 'wado', ort: 'hand_R', scheide: true, name: 'katana', kipp: -1.0 }], ausdruck: 'ernst' } }),
    statist(b.stil, 'kozaburo', { massstab: 0.14, ebene: 38, parallaxe: 0.85, seed: 9, aendern: { haut: 0xe8bc94, linien: 1, frisur: { art: 'zopf_hoch', farbe: 0x3a2a22, band: 0x7a2a2a }, gesicht: { augen: 'scharf', iris: 0x3a2a20, brauen: 'dick', nase: 'breit', bart: 'stoppel', offen: 0.7 }, oben: { art: 'kimono', farbe: 0x7a3a44, kragen: 0x5a2a32, unter: 0xe8e2d0, rock: { bis: 330, farbe: 0x7a3a44, weit: 194 } }, unten: { art: 'lang', farbe: 0x3a3440 }, zubehoer: [{ art: 'schwert', typ: 'shusui', ort: 'hand_R', scheide: true, name: 'katana' }] } }),
  ];
  // Papierlaternen an einer Schnur (zwischen Brückenkopf und Baum)
  const schnur = (u) => [820 + u * 500, 1000 - 110 * Math.sin(u * Math.PI) + u * 120];
  const zsn = new Zeichnung({ k: 0 }); const sl = []; for (let u = 0; u <= 1.001; u += 0.05) sl.push(schnur(u)); zsn.linie(sl, 3.5, 0x4a4048); zsn.re(812, 590, 16, 420, 0x6a4a38, { k: 4, kf }); sN.plus(zsn);
  const lampZ = new Zeichnung({ k: 4, kf }); lampZ.fre(-1.5, 0, 3, 16, kf); lampZ.k_(chaikin([[-22, -16], [-30, -50], [-22, -84], [22, -84], [30, -50], [22, -16]], 2), 0xf8d070, { s: 4 }); lampZ.re(-16, -20, 32, 8, 0x3a3038, { k: 2.5 }); lampZ.re(-16, -88, 32, 8, 0x3a3038, { k: 2.5 }); lampZ.fre(-26, -52, 52, 2, 0xd0a040);
  const lampen = new Schwarm(lampZ, 5); sN.plus(lampen);
  const lampHof = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 70, 70, 0xffe090, { k: 0, a: 0.22, n: 22 }), 5); sN.plus(lampHof);

  // ---- Boden: Uferweg
  const sB = schicht(40, 1), zB = new Zeichnung({ k: 6, kf });
  const fnB = (x) => 430 + 10 * Math.sin(x * 0.007) + 5 * Math.sin(x * 0.025);
  const weg = 0xd8c4a0, gras = 0x9cc47e;
  zB.k_(gelaende(XA, XB, YA, fnB, 30), gras); zB.f(grasKante(XA, XB, 0, 18, 6, 24).map(([x, y]) => [x, y + fnB(x) - 2]), gras);
  zB.f(chaikin([[XA, 330], [300, 350], [800, 320], [1400, 350], [XB, 330], [XB, 110], [1300, 90], [700, 120], [200, 90], [XA, 110]], 2), weg); zB.fre(XA, YA, XB - XA, 60 - YA, gras, { hex2: dunkel(gras, 0.8), v0: 60, v1: -250 });
  const W = wuerfel(8);
  for (let i = 0; i < 26; i++) { const x = XA + i * 110 + W(-30, 30), y = W(130, 310); zB.k_(ellipse(x, y, W(14, 30), W(6, 11)), dunkel(weg, 0.86), { k: 2.5 }); }
  for (let i = 0; i < 40; i++) { const x = XA + i * 72 + W(-20, 20), y = i % 2 ? W(350, 420) : W(10, 80); zB.kreis(x, y, 5, 3, ROSA2, { k: 0, n: 8 }); }
  fels(zB, 1010, 420, 120, 56, 5, 0xa8a09a); fels(zB, 80, 426, 90, 40, 3, 0xa8a09a);
  sB.plus(zB);
  const blueten = new Schwarm(blueteZ(), 56); sB.plus(blueten);
  // ---- Vordergrund: Blütenzweig oben links
  const sV = schicht(84, 1.2), zv = new Zeichnung({ k: 6, kf });
  zv.union([kapsel([0, 0], [300, -90], 22, 14), kapsel([300, -90], [520, -210], 14, 8), kapsel([200, -60], [330, -230], 12, 6), kapsel([420, -150], [600, -130], 9, 5)], STAMM);
  const zw = []; for (const [x, y] of [[300, -90], [520, -210], [330, -230], [600, -130], [180, -40], [440, -170]]) for (let k = 0; k < 2; k++) zw.push(ellipse(x + (zuf(x + k, 2) - 0.5) * 110, y + (zuf(x + k, 4) - 0.5) * 80, 52 + 30 * zuf(x + k, 6), 36 + 16 * zuf(x + k, 8), 0, 22));
  zv.union(zw, ROSA); for (const e of zw) zv.f(ellipse(e[0][0] - 60, e[0][1] + 12, 24, 12, 0, 12), ROSA2);
  const zweig = sV.plus(zv); zweig.position.set(-160, 1990, 0);

  return {
    schichten: [sH, sW, sF, sM, sN, ...samurai.map((l) => l.schicht), sB, sV], boden: 380, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 380], pagode: [820, fnM(820)], pagode_spitze: [820, pTop], bruecke_mitte: [430, bog(430)], bruecke_links: [BX0, 600], bruecke_rechts: [BX1, 600], baum: [1540, 590], steinlaterne: [TL, 588], berg: [420, 1620] },
    zeichne(t) {
      wolken.forEach((m, i) => { m.position.x = -400 + bruch(t * (0.012 + i * 0.006) + i * 0.4) * 2500; });
      kranich.setze((i) => { const u = bruch(t * 0.035 + 0.2); return { x: -200 + u * 2200 - i * 70 * (i % 2 ? 1 : 0.6), y: 1450 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 44 + 40 * Math.sin(u * 6), s: 0.8, sx: -1, sy: 0.3 + Math.abs(Math.sin(t * 5 + i * 0.8)) }; });
      nebel1.forEach((m, i) => { m.position.x = -bruch(t * (0.02 + i * 0.012)) * 1500; m.position.y = 12 * Math.sin(t * 0.5 + i); });
      nebel2.forEach((m, i) => { m.position.x = -1600 + bruch(t * 0.03) * 1600; });
      fahnen.setze((i) => ({ x: i ? 1000 : 640, y: fnM(820) + 10, sx: (i ? 1 : -1) * (1 + 0.14 * Math.sin(t * 5 + i * 2)), r: 0.03 * Math.sin(t * 2 + i) }));
      krone.position.set(10 * Math.sin(t * 0.8), 6 * Math.sin(t * 1.1 + 1), 0); krone.rotation.z = 0.006 * Math.sin(t * 0.9);
      wellen.setze((i) => { const u = bruch(t * (0.05 + 0.04 * zuf(i, 1)) + zuf(i, 2)); return { x: -300 + u * 2300, y: 395 + 170 * zuf(i, 3), s: 0.6 + 0.8 * zuf(i, 4), a: Math.sin(u * Math.PI) }; });
      const by = (x) => (x > BX0 && x < BX1 ? bog(x) : 600); samurai[0].pendel(t, { x0: BX0 - 120, x1: BX1 + 110, y: by, pause: 2.5, phase: 0.12 }); samurai[1].pendel(t, { x0: 560, x1: 330, y: by, pause: 5, phase: 0.05, pose: 'arme_verschraenkt' });
      lampen.setze((i) => { const p = schnur(0.14 + i * 0.18); return { x: p[0], y: p[1], r: 0.16 * Math.sin(t * 1.8 + i * 1.2) + 0.04 * Math.sin(t * 4.3 + i) }; });
      lampHof.setze((i) => { const p = schnur(0.14 + i * 0.18); return { x: p[0], y: p[1] - 50, s: 1 + 0.14 * Math.sin(t * 8 + i * 2) + 0.07 * Math.sin(t * 19 + i) }; });
      blueten.setze((i) => blueteFall(t, i, { x0: -200, x1: 2100, y0: 40, y1: 2100, v: 0.05, drift: 420, s: 1.2 }));
      zweig.rotation.z = 0.025 * Math.sin(t * 1.2) + 0.01 * Math.sin(t * 3.1);
    },
  };
}
