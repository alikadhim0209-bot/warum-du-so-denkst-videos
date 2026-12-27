// unterwasser.js – tiefblaues Meer, Lichtstrahlen von oben, Luftblasen, Fischschwärme, große Piraten-Galeone schräg im Bild.
// ort.schnitt(k) 0…1 teilt die Galeone sauber in zwei Hälften, die auseinander sinken (Schnittflächen + Blasen entlang des Schnitts).
// Bewegt: Lichtstrahlen schwenken, Wasseroberfläche glitzert, 3 Fischschwärme, Wal in der Ferne, Blasen (klein + groß),
// Seegras und Tang wiegen sich, Schwebeteilchen treiben, Galeone schaukelt leicht, Flagge und Wimpel wehen in der Strömung.
import { Zeichnung, Schwarm, schicht, himmel, gelaende, nebelBand, fels, ellipse, chaikin, rechteck, kapsel, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, TAU, XA, XB, YA, YB } from './bau_ort2.js';

const KF = 0x10202e;
function schiff(z) {
  const rumpf = 0x8f6044, rumpfD = 0x61402e, gold = 0xd2a850, mast = 0x6e4e38, tuch = 0xe6ddc6, tuchD = 0xc4b89c;
  const segel = (x, y0, y1, w, o = {}) => {
    z.k_(chaikin([[x - w / 2, y1], [x + w / 2, y1], [x + w * 0.56, (y0 + y1) / 2], [x + w * 0.5, y0], [x, y0 - 18], [x - w * 0.5, y0], [x - w * 0.56, (y0 + y1) / 2]], 2), tuch, { s: 9, sf: tuchD });
    for (let i = -1; i <= 1; i++) z.fre(x + i * w * 0.25 - 1.5, y0 - 6, 3, y1 - y0, tuchD);
    z.k_(kapsel([x - w * 0.56, y1 + 6], [x + w * 0.56, y1 + 6], 9), mast, { k: 3.5 });
    if (o.zeichen) { const cy = (y0 + y1) / 2 + 8, r = w * 0.13; for (const s of [-1, 1]) z.linie([[x - s * r * 1.7, cy - r * 1.5], [x + s * r * 1.7, cy + r * 1.2]], r * 0.28, 0x2c2a33); z.kreis(x, cy, r, r, 0x2c2a33, { k: 0 }); z.fre(x - r * 0.55, cy - r * 1.5, r * 1.1, r * 0.7, 0x2c2a33); for (const s of [-1, 1]) z.kreis(x + s * r * 0.4, cy + r * 0.05, r * 0.24, r * 0.3, tuch, { k: 0, n: 10 }); }
  };
  // Takelage, Masten, Segel (hinter dem Rumpf)
  for (const [a, bq] of [[[-40, 800], [-560, 210]], [[-40, 800], [540, 160]], [[250, 670], [700, 250]], [[-330, 590], [-560, 210]], [[250, 670], [-40, 440]]]) z.linie([a, bq], 3, 0x4a3a30);
  for (const [x, y0, y1] of [[-330, 190, 600], [-40, 60, 820], [250, 60, 690]]) { z.k_([[x - 13, y0], [x + 13, y0], [x + 8, y1], [x - 8, y1]], mast); z.fre(x + 3, y0, 6, y1 - y0, dunkel(mast, 0.75)); }
  z.k_(kapsel([470, 140], [710, 255], 11, 6), mast);                                         // Bugspriet
  z.k_([[690, 246], [270, 650], [330, 200]], tuch, { s: 8, sf: tuchD });                        // Klüver
  segel(-330, 300, 500, 240); segel(-40, 180, 440, 400, { zeichen: true }); segel(-40, 480, 680, 300); segel(250, 170, 390, 330); segel(250, 430, 590, 250);
  z.k_([[-90, 700], [10, 700], [20, 760], [-100, 760]], mast, { s: 5 });                         // Krähennest
  // Rumpf
  const umriss = chaikin([[-520, 60], [-548, 205], [-330, 205], [-312, 72], [262, 72], [300, 132], [520, 152], [566, 176], [476, 40], [380, -92], [250, -150], [-380, -150], [-486, -90]], 1);
  z.k_([[-540, -150], [-500, -150], [-490, 0], [-528, 0]], rumpfD);                              // Ruder
  z.k_(umriss, rumpf);
  z.f(chaikin([[-470, -100], [380, -100], [250, -150], [-380, -150], [-486, -90]], 1), rumpfD);
  for (const y of [-58, -16]) z.linie([[-498, y + 6], [-200, y - 4], [200, y - 4], [440, y + 16]], 3, rumpfD);
  z.linie([[-524, 40], [-200, 24], [200, 24], [486, 60]], 30, KF); z.linie([[-524, 40], [-200, 24], [200, 24], [486, 60]], 21, 0x3c2a26); z.linie([[-520, 53], [-200, 37], [200, 37], [484, 73]], 4, gold);
  for (let i = 0; i < 7; i++) { const x = -400 + i * 112; z.re(x - 19, -50, 38, 34, 0x2a1c1a, { k: 3.5, kf: gold }); z.kreis(x, -33, 9, 9, 0x151014, { k: 0 }); }
  for (const x of [-500, -440, -380]) z.re(x - 16, 100, 32, 44, 0x6aa0b8, { k: 3.5, kf: gold });
  z.re(-548, 200, 222, 14, gold, { k: 3 });
  for (let x = -536; x < -330; x += 34) z.re(x, 214, 8, 34, rumpfD, { k: 2.5 }); z.re(-548, 246, 222, 10, rumpfD, { k: 3 });
  for (let x = -290; x < 262; x += 46) z.re(x, 72, 8, 34, rumpfD, { k: 2.5 }); z.re(-312, 104, 580, 10, rumpfD, { k: 3 });
  z.k_([[300, 132], [520, 152], [566, 176], [560, 196], [514, 176], [300, 156]], rumpfD, { k: 3.5 });
  z.linie([[420, 60], [420, -20]], 4, 0x3a3a44); z.linie([[396, -24], [420, -46], [444, -24]], 7, 0x3a3a44); z.linie([[408, -2], [432, -2]], 6, 0x3a3a44);   // Anker
  z.f(chaikin([[-486, -90], [-380, -150], [250, -150], [380, -92], [300, -112], [-360, -124]], 1), 0x000000, { a: 0.18 });
  return umriss;
}

export function baue(b, opt = {}) {
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 });
  himmel(zH, [[200, 0x143866], [800, 0x1d5e96], [1400, 0x3a94c0], [1920, 0x7fd0e0]]); sH.plus(zH);
  const sL = schicht(2, 0.1);
  const strahlen = [0, 1, 2, 3, 4, 5].map((i) => { const z = new Zeichnung({ k: 0 }), w = 60 + 50 * zuf(i, 3); z.f([[-w * 0.35, 0], [w * 0.35, 0], [w * 2.2, -2100], [-w * 2.2, -2100]], 0xd8fff4, { a: 0, a2: 0.26, v0: -1900, v1: 0 }); const m = sL.plus(z); m.position.set(-100 + i * 260 + 80 * zuf(i, 5), 2200, 0); return m; });
  const glitzer = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 1900 - i * 50, 50, 0xeaffff, 0.6, 2 + i * 5, 800, { unten: 0.3, aU: 0.2 }); return sL.plus(z); });

  // ---- Fern: Riff-Felsen, Wal, kleiner Schwarm
  const dunst = 0x2a78aa;
  const sF = schicht(10, 0.25), zF = new Zeichnung({ k: 3.5, kf: mixHex(KF, dunst, 0.5), dunst, dk: 0.55 });
  const zinne = (x, w, h, seed) => { const p = [[x - w / 2, 150]]; for (let i = 0; i <= 8; i++) p.push([x - w / 2 + w * i / 8 + 20 * (zuf(i, seed) - 0.5), 150 + h * Math.sin(i / 8 * Math.PI) ** 0.6 * (0.7 + 0.3 * zuf(i, seed + 2))]); p.push([x + w / 2, 150]); zF.k_(p, 0x3a5a7a, { s: 10 }); };
  zinne(120, 330, 900, 3); zinne(520, 260, 520, 5); zinne(980, 380, 1100, 8); zinne(1440, 300, 700, 2); zinne(1800, 340, 950, 9); zinne(-260, 300, 700, 12);
  zF.k_(gelaende(XA, XB, YA, (x) => 430 + 60 * Math.sin(x * 0.004) + 30 * Math.sin(x * 0.013), 40), 0x2f5278);
  sF.plus(zF);
  const walZ = new Zeichnung({ k: 3, kf: mixHex(KF, dunst, 0.6), dunst, dk: 0.62 });
  walZ.k_(chaikin([[-260, 0], [-200, 60], [-60, 90], [120, 60], [230, 10], [300, 50], [340, 40], [310, -10], [340, -60], [296, -50], [230, -20], [100, -50], [-100, -60], [-220, -40]], 2), 0x35587c, { s: 8 }); walZ.f(chaikin([[-240, -10], [-100, -30], [100, -30], [-100, -58], [-220, -40]], 1), 0x7a9ab4); walZ.kreis(-190, 16, 6, 6, 0x10202e, { k: 0 }); walZ.k_([[-40, -40], [10, -110], [40, -44]], 0x35587c);
  const wal = new Schwarm(walZ, 1); sF.plus(wal);
  const fisch = (hex, hex2) => { const z = new Zeichnung({ k: 2.5, kf: KF }); z.k_([[14, 0], [36, 16], [36, -16]], hex2); z.k_(ellipse(-4, 0, 26, 12, 0, 14), hex); z.f(ellipse(-4, -4, 20, 6, 0, 10), hex2, { a: 0.6 }); z.kreis(-18, 3, 3, 3, KF, { k: 0, n: 8 }); return z; };
  const fischeF = new Schwarm(fisch(0x9fc4d8, 0xd8eef4), 26); sF.plus(fischeF);

  // ---- Galeone (zwei Hälften)
  const sS = schicht(40, 1), C = [640, 1040], NEIG = 0.2, SK = 0.74, SN = [Math.cos(-0.32), Math.sin(-0.32)];
  const haelfte = (seite) => {
    const z = new Zeichnung({ k: 5.5, kf: KF, dunst: 0x2a78aa, dk: 0.12 }); z.clips = [[0, 0, SN[0] * seite, SN[1] * seite]];
    let um; z.bei(0, 0, { r: NEIG, s: SK }, (q) => { um = schiff(q); });
    const m = sS.plus(z);
    const zf = new Zeichnung({ k: 0 }); zf.clips = [[0, 0, SN[0] * seite, SN[1] * seite], [SN[0] * seite * 16, SN[1] * seite * 16, -SN[0] * seite, -SN[1] * seite]];
    zf.bei(0, 0, { r: NEIG, s: SK }, (q) => { q.f(um, 0xe6c896); q.f(chaikin([[-470, -100], [380, -100], [250, -150], [-380, -150], [-486, -90]], 1), 0xc9a06a); for (const [x, y0, y1] of [[-330, 190, 600], [-40, 60, 820], [250, 60, 690]]) q.f([[x - 13, y0], [x + 13, y0], [x + 8, y1], [x - 8, y1]], 0xe6c896); });
    const f = sS.plus(zf);
    return { m, f };
  };
  const links = haelfte(-1), rechts = haelfte(1);
  const zFl = new Zeichnung({ k: 4, kf: KF }); zFl.k_(chaikin([[0, 24], [60, 30], [120, 18], [170, 26], [170, -22], [120, -30], [60, -18], [0, -24]], 1), 0x2c2a33); zFl.kreis(80, 2, 15, 15, 0xe6ddc6, { k: 0 }); zFl.fre(72, -18, 16, 10, 0xe6ddc6);
  const flagge = sS.plus(zFl);
  const schnittBl = new Schwarm(new Zeichnung({ k: 0 }).linie([...ellipse(0, 0, 14, 14, 0, 14), [14, 0]], 3.5, 0xeaffff, { a: 0.9 }).kreis(-4, 4, 3, 3, 0xffffff, { k: 0, n: 6 }), 40); sS.plus(schnittBl);
  const fischeN = new Schwarm(fisch(0xf0a050, 0xfbe0a0), 14); sS.plus(fischeN);
  const fischeN2 = new Schwarm(fisch(0x6ac0c8, 0xc8f0e8), 10); sS.plus(fischeN2);
  const blForm = (r) => { const z = new Zeichnung({ k: 0 }); z.kreis(0, 0, r, r, 0xcff4ff, { k: 0, a: 0.2, n: 18 }); z.linie([...ellipse(0, 0, r, r, 0, 18), [r, 0]], r * 0.12 + 1.5, 0xeaffff, { a: 0.9 }); z.linie([[-r * 0.6, r * 0.3], [-r * 0.35, r * 0.6]], r * 0.14, 0xffffff); return z; };
  const blasen = new Schwarm(blForm(12), 44); sS.plus(blasen);
  const teilchen = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 3, 3, 0xd8f4ff, { k: 0, n: 6, a: 0.7 }), 40); sS.plus(teilchen);

  // ---- Meeresboden
  const sB = schicht(44, 1), zB = new Zeichnung({ k: 6, kf: KF });
  const fnB = (x) => 300 + 26 * Math.sin(x * 0.005 + 1) + 12 * Math.sin(x * 0.017);
  const sandF = 0x6f9aa8, sandD = 0x4a7488;
  zB.k_(gelaende(XA, XB, YA, fnB, 30), sandF); zB.fre(XA, YA, XB - XA, 100 - YA, sandF, { hex2: sandD, v0: 100, v1: -250 });
  const W = wuerfel(6);
  for (let i = 0; i < 22; i++) { const x = XA + i * 130 + W(-40, 40), y = W(20, 260); zB.linie([[x, y], [x + 50, y + 7], [x + 100, y]], 3, sandD); }
  fels(zB, 130, 290, 300, 190, 4, 0x5a7890); fels(zB, 1000, 280, 240, 130, 7, 0x4f6c86); fels(zB, 1560, 300, 360, 240, 2, 0x5a7890); fels(zB, 640, 110, 150, 60, 11, 0x5a7890);
  const koralle = (x, y, h, hex, seed) => { const L = [], Wk = wuerfel(seed); const ast = (a, w, len, br, t) => { const e = [a[0] + Math.sin(w) * len, a[1] + Math.cos(w) * len]; L.push(kapsel(a, e, br, br * 0.85, 6)); if (t > 0) for (const d of [-1, 1]) ast(e, w + d * Wk(0.3, 0.7), len * 0.7, br * 0.8, t - 1); }; ast([x, y], 0, h * 0.4, h * 0.07, 3); zB.union(L, hex); };
  koralle(330, 280, 220, 0xe07a8a, 3); koralle(420, 250, 150, 0xf0a870, 5); koralle(900, 240, 180, 0xc88ad0, 8); koralle(1330, 260, 230, 0xe07a8a, 12); koralle(-80, 250, 200, 0xf0a870, 15);
  for (const [x, y, hex] of [[560, 200, 0xf2c14e], [1180, 120, 0xe8785a]]) { const st = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3, r = i % 2 ? 14 : 34; st.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7]); } zB.k_(st, hex, { k: 4 }); }
  // Truhe am Grund
  zB.re(760, 196, 120, 64, 0x7a5238, { s: 6 }); zB.k_(chaikin([[756, 260], [884, 260], [880, 296], [820, 310], [760, 296]], 1), 0x8f6044, { s: 5 }); zB.re(812, 236, 16, 34, 0xd2a850, { k: 3 }); zB.fre(760, 222, 120, 5, 0xd2a850);
  sB.plus(zB);
  const grasZ = new Zeichnung({ k: 4, kf: KF }); grasZ.k_(chaikin([[-10, 0], [10, 0], [22, 60], [4, 120], [20, 180], [6, 240], [0, 300], [-10, 240], [-2, 180], [-18, 120], [0, 60]], 2), 0x3f9a78);
  const seegras = new Schwarm(grasZ, 22); sB.plus(seegras);
  // ---- Vordergrund: dunkler Tang + große Blasen
  const sV = schicht(84, 1.2);
  const tangZ = new Zeichnung({ k: 6, kf: 0x0c1824 }); tangZ.k_(chaikin([[-22, 0], [22, 0], [50, 160], [10, 330], [44, 500], [8, 680], [0, 820], [-22, 660], [6, 500], [-30, 330], [10, 160]], 2), 0x1f5a5c);
  const tang = new Schwarm(tangZ, 6); sV.plus(tang);
  const blasenV = new Schwarm(blForm(34), 8); sV.plus(blasenV);

  let K = 0;
  const ort = {
    schichten: [sH, sL, sF, sS, sB, sV], boden: 300, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 300], galeone: C, schnitt_oben: [C[0] - SN[1] * 640, C[1] + SN[0] * 640], schnitt_unten: [C[0] + SN[1] * 220, C[1] - SN[0] * 220], zoro: [300, 1250], truhe: [820, 196] },
    /** k 0…1: Galeone in zwei Hälften, die auseinander sinken. */
    schnitt(k) { K = klemme(k); },
    zeichne(t) {
      strahlen.forEach((m, i) => { m.rotation.z = 0.12 * Math.sin(t * 0.5 + i * 1.3) + 0.05; m.material.uniforms.alpha.value = 0.65 + 0.35 * Math.sin(t * 1.3 + i * 2); });
      glitzer.forEach((m, i) => { m.position.x = (i ? -1 : 1) * bruch(t * 0.12) * 800 - (i ? 0 : 800); m.position.y = 10 * Math.sin(t * 2 + i); });
      wal.setze(() => { const u = bruch(t * 0.012 + 0.3); return { x: 1900 - u * 2600, y: 1350 + 60 * Math.sin(t * 0.4), r: 0.06 * Math.sin(t * 0.8) }; });
      const zug = (sw, v, y0, seed, ri, sp) => sw.setze((i) => { const u = bruch(t * v + seed * 0.37), cx = ri > 0 ? -400 + u * 2700 : 2300 - u * 2700; return { x: cx + (zuf(i, seed) - 0.5) * sp * 2.4, y: y0 + (zuf(i, seed + 1) - 0.5) * sp + 60 * Math.sin(u * 9 + zuf(i, seed + 2) * 3), sx: -ri * (1 + 0.14 * Math.sin(t * 12 + i)), s: 0.7 + 0.6 * zuf(i, seed + 3), r: ri * 0.1 * Math.cos(u * 9 + zuf(i, seed + 2) * 3) }; });
      zug(fischeF, 0.05, 1500, 3, 1, 240); zug(fischeN, 0.07, 620, 7, -1, 170); zug(fischeN2, 0.06, 1560, 11, 1, 150);
      // Galeone: schaukelt; bei Schnitt sinken die Hälften auseinander
      const wip = 0.015 * Math.sin(t * 0.8), hub = 10 * Math.sin(t * 0.6), e = K * K * (3 - 2 * K);
      const setz = (h, dx, dy, r) => { for (const m of [h.m, h.f]) { m.position.set(C[0] + dx, C[1] + hub + dy, 0); m.rotation.z = wip + r; } h.f.visible = K > 0.002; };
      setz(links, -170 * e, -300 * e - 30 * K, 0.3 * e); setz(rechts, 210 * e, -200 * e - 20 * K, -0.36 * e);
      { const lx = -45 * SK, ly = 835 * SK, r = NEIG + wip + 0.3 * e, c = Math.cos(r), s = Math.sin(r); flagge.position.set(C[0] - 170 * e + lx * c - ly * s, C[1] + hub - 300 * e - 30 * K + lx * s + ly * c, 0); flagge.rotation.z = r + 0.1 * Math.sin(t * 2.2); flagge.scale.set(-SK * (1 + 0.1 * Math.sin(t * 3.1)), SK, 1); }
      schnittBl.setze((i) => { if (K <= 0.002) return null; const u = bruch(t * (0.5 + 0.4 * zuf(i, 1)) + zuf(i, 2)), l = -200 + 800 * zuf(i, 3); return { x: C[0] - SN[1] * l + (zuf(i, 4) - 0.5) * 420 * e, y: C[1] + SN[0] * l + u * 500, s: (0.5 + 1.3 * zuf(i, 5)) * klemme(K * 4), a: 1 - u }; });
      blasen.setze((i) => { const u = bruch(t * (0.06 + 0.06 * zuf(i, 1)) + zuf(i, 2)), q = i % 4; const x0 = [330, 1330, 820, 1700 * zuf(i, 3)][q]; return { x: x0 + 40 * zuf(i, 4) + 22 * Math.sin(u * 16 + i), y: 250 + u * 2000, s: 0.5 + 1.1 * zuf(i, 5) + u * 0.5, a: klemme((1 - u) * 6) }; });
      blasenV.setze((i) => { const u = bruch(t * (0.07 + 0.03 * zuf(i, 6)) + zuf(i, 7)); return { x: 80 + i * 210 + 40 * Math.sin(u * 10 + i), y: -100 + u * 2400, s: 0.7 + zuf(i, 8), sx: 1 + 0.08 * Math.sin(t * 4 + i), a: klemme((1 - u) * 6) }; });
      teilchen.setze((i) => { const u = bruch(t * 0.02 + zuf(i, 9)); return { x: -200 + 2100 * zuf(i, 10) + 60 * Math.sin(t * 0.5 + i) + u * 200, y: 100 + 1900 * zuf(i, 11) + 30 * Math.sin(t * 0.7 + i * 2), s: 0.6 + zuf(i, 12), a: Math.sin(u * Math.PI) }; });
      seegras.setze((i) => { const x = XA + 150 + i * 122 + 50 * zuf(i, 13); return { x, y: fnB(x) - 20 - 180 * zuf(i, 14) * (i % 3 ? 0 : 1), s: 0.5 + 0.7 * zuf(i, 15), r: 0.16 * Math.sin(t * 1.3 + x * 0.004) + 0.05 * Math.sin(t * 3 + i), sx: i % 2 ? 1 : -1 }; });
      tang.setze((i) => ({ x: [-70, 30, 1040, 1120, 1600, 1720][i], y: -160 - 60 * zuf(i, 3), s: 0.6 + 0.4 * zuf(i, 16), r: 0.1 * Math.sin(t * 1.1 + i * 1.3) + 0.03 * Math.sin(t * 2.7 + i), sx: i % 2 ? 1 : -1 }));
    },
  };
  return ort;
}
