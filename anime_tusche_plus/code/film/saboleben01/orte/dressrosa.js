// dressrosa.js – Dressrosa (M01–M06): helle Steinhäuser, Blumenrot, Himmelblau; Rosa nur an Doflamingo (hier nie im Ort). Neu gebaut, boden = 420, 3400 breit.
// Teile (opt.teil): 'stadt' (Standard) | 'arena' | 'gang' | 'dach'
//   stadt : Straße zwischen Steinhäusern, Brunnen, Marktstände, Fahnen, Wäsche; weit hinten Kolosseum auf Hügel, rote Blumenfelder; links Palast (Fenster oben, anker palastfenster).
//           opt.ansicht 'weit' ist nur Kamerasache (Anker kolosseum / palast). Spielzeug-Passanten (Blechsoldat, Stoffbär), Tauben, Blütenblätter.
//   arena : Kolosseum-Kampfplatz von innen: Sandboden, Wasserring (Graben) rund um den Platz, Podest mit Truhe, Publikumsränge hoch an drei Seiten. opt.ansicht 'oben' = Blick von oben
//           (Ort wird dann 2200 hoch; Boden = Sandkreis als Ellipse, Anker bei Höhe 'oben'). Publikum jubelt und wippt.
//   gang  : Steingang unter der Arena, Gitter oben mit Lichtstreifen, Schatten des Publikums wandern oben im Licht, Fackeln. opt.ansicht egal.
//   dach  : Dachfirst über der Stadt, Himmelsblau, ein riesiger Vogelkäfig aus Fäden spannt sich am Himmel (opt.kaefig: 0…1 Zerreißen-Fortschritt, [t0,t1] Filmzeit).
// Anker (alle Teile): mitte [540,420], links [200,420], rechts [900,420]. stadt: brunnen [1260,420], palastfenster [-460, 1480] (Blick von unten), kolosseum [2000,680],
//   stand [-80,420]. arena: podest [540,560] (Oberseite des Podests, Truhe daneben auf [610,560]), ring [540,420], publikum [540,1500], oben [540, 700] (nur ansicht:oben),
//   gang: gitter [540,1050], lichtfleck [540,420]. dach: first [540,420], kaefig [540,1500], kante [140,420].
// Bewegung je Ansicht ≥ 4: Fahnen/Wäsche wehen, Tauben fliegen, Blütenblätter treiben, Brunnen sprudelt, Wolken ziehen, Passanten gehen, Publikum jubelt, Wasserring wellt, Fäden schwingen, Staub im Licht.
import { Ort, himmel, wolkenZug, huegel, ziegeldach, fahne, rauch, voegel, wolkenZug as wz, stein, kiste, fass, dunkler, heller, mische, zufall, R, wind, blattForm, wellen, schattenEllipse } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { blendMat, schleier, flocken, leute, lichtStrahlen, mod, k01, sm } from './o4_bau.js';

const STEIN = [0xe6dcc8, 0xdcd0b8, 0xe8d8bc, 0xd8cab0, 0xeadfce], DACH = [0xc8583e, 0xb84a38, 0xd06a44], BLUME = 0xd04a4e;

/** Steinhaus mit Fenstern, Fensterläden, Dach, Tür, Blumenkasten. */
function haus(m, x, y, w, h, f, o = {}) {
  const kw = o.kontur ?? m.kontur, r = zufall(o.seed ?? Math.round(x));
  m.teil([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], f, { kontur: kw, schatten: w * 0.07, schraffur: false });
  for (let j = 1; j < 10; j++) m.linie([[x - w / 2 + 3, y + h * j / 10], [x + w / 2 - 3, y + h * j / 10]], 1.8, dunkler(f, 0.1));
  const sk = o.sk ?? 2.3, dh = Math.min(h * 0.42, 340 * sk), dw = Math.min(w * 0.3, 80 * sk);                                                                               // Tür mit Bogen
  m.teil([[x - dw / 2, y], [x + dw / 2, y], [x + dw / 2, y + dh], [x, y + dh + dw * 0.32], [x - dw / 2, y + dh]], 0x6a4a34, { kontur: kw, glatt: 0 });
  m.kreis(x + dw * 0.28, y + dh * 0.5, 3.4 * sk, 0xe6c060, { kontur: 1, n: 8 });
  const n = Math.max(1, Math.round(w / (60 * sk))), g = o.etagen ?? Math.max(1, Math.round((h - dh) / (230 * sk)));
  for (let e = 0; e < g; e++) for (let i = 0; i < n; i++) {
    const fx = x - w / 2 + (i + 0.5) * w / n, fy = y + dh + 30 * sk + e * (h - dh - 120 * sk) / g, fw = 46 * sk * 0.85, fh = 70 * sk * 0.85;
    if (Math.abs(fx - x) < dw && e === 0) continue;
    m.rechteck(fx - fw / 2, fy, fw, fh, 0x42586e, { kontur: kw * 0.8 }); m.linie([[fx, fy], [fx, fy + fh]], 2, 0xe8e0d0); m.linie([[fx - fw / 2, fy + fh * 0.55], [fx + fw / 2, fy + fh * 0.55]], 2, 0xe8e0d0);
    m.teil([[fx - fw / 2 - 22, fy + 4], [fx - fw / 2 - 2, fy + 4], [fx - fw / 2 - 2, fy + fh - 4], [fx - fw / 2 - 22, fy + fh - 4]], [0x4a8a78, 0xc85a4a, 0x4a6a98][(i + e) % 3], { kontur: kw * 0.6 });
    m.teil([[fx + fw / 2 + 2, fy + 4], [fx + fw / 2 + 22, fy + 4], [fx + fw / 2 + 22, fy + fh - 4], [fx + fw / 2 + 2, fy + fh - 4]], [0x4a8a78, 0xc85a4a, 0x4a6a98][(i + e) % 3], { kontur: kw * 0.6 });
    if (r() > 0.4) { m.rechteck(fx - fw / 2 - 4, fy - 22, fw + 8, 22, 0x7a5236, { kontur: kw * 0.6 }); for (let k = 0; k < 5; k++) m.kreis(fx - fw / 2 + 8 + k * (fw - 16) / 4, fy - 26, 11, [BLUME, 0xf0c050, 0xe87a8a][k % 3], { kontur: 1.2, n: 7 }); }
  }
  const dc = o.dach ?? DACH[Math.floor(r() * 3)];
  const dhh = Math.min(h * 0.2, 90 * sk); m.teil([[x - w / 2 - 14, y + h], [x + w / 2 + 14, y + h], [x + w / 2 - 14, y + h + dhh], [x - w / 2 + 14, y + h + dhh]], dc, { kontur: kw, schatten: 6, schraffur: false });
  for (let k = 1; k < 8; k++) m.linie([[x - w / 2 + k * w / 8 - 4, y + h + 3], [x - w / 2 + k * w / 8 + 4, y + h + dhh - 3]], 2, dunkler(dc, 0.2));
  if (o.schornstein) { m.rechteck(x + w * 0.22, y + h + 6, 60, dhh * 1.8, 0xb09a84, { kontur: kw * 0.8 }); }
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'stadt';
  if (teil === 'arena') return arena(b, opt);
  if (teil === 'gang') return gang(b, opt);
  if (teil === 'dach') return dach(b, opt);
  return stadt(b, opt);
}

// ===================================================== STADT =====================================================
function stadt(b, opt) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3800, boden: 420 }), rz = zufall(26);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420;
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, 500, 2800, [0xf4e8d0, 0xcfe4ee, 0x9ccae6, 0x70aedc, 0x4e90cc]);
  const sun = s0.maler({ kontur: 0 }); sun.flach(ellipse(1800, 1700, 200, 200, 0, 36), 0xfff2c8, { alpha: 0.28 }); sun.flach(ellipse(1800, 1700, 110, 110, 0, 30), 0xfff8e0);
  wolkenZug(ort, ort.schicht(2, 0.1), [{ x: 0, y: 1750, b: 600, h: 70, v: 10, seed: 1 }, { x: 1100, y: 2000, b: 720, h: 84, v: 8, seed: 3 }, { x: 1900, y: 1500, b: 520, h: 62, v: 12, seed: 5 }, { x: -700, y: 2100, b: 600, h: 70, v: 9, seed: 7 }], { farbe: 0xffffff, schattenFarbe: 0xc4d8ea, kontur: 2.5 });
  voegel(ort, ort.schicht(3, 0.14), { n: 5, y0: 1300, y1: 1900, groesse: 30, v: 60, farbe: 0xf8f4ee, spitze: 0xb0b8c4, kontur: 2, seed: 4 });
  // fern: Kolosseum auf Hügel + rote Blumenfelder
  const DU = [0xb8d4e8, 0.4];
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 3, dunst: DU });
  huegel(m1, (x) => 560 + 90 * Math.sin(x * 0.0035) + 40 * Math.sin(x * 0.011), X0, X1, 380, 0x8ab478, { kontur: 3 });
  for (let i = 0; i < 6; i++) { const x = X0 + 200 + i * 640 + rz() * 100, y = 560 + 90 * Math.sin(x * 0.0035) - 10; m1.teil([[x - 260, y - 10], [x - 120, y + 60 + rz() * 40], [x + 140, y + 70], [x + 280, y - 10]], BLUME, { kontur: 3, glatt: 1, schatten: 6, schraffur: false }); for (let k = 0; k < 14; k++) m1.kreis(x - 220 + rz() * 440, y + 6 + rz() * 50, 8, [0xe86a6a, 0xf4a0a0, 0xc03a44][k % 3], { kontur: 1.2, n: 7 }); }
  const KX = 2000, KY = 700;
  m1.teil([[KX - 560, KY - 60], [KX - 500, KY + 240], [KX - 380, KY + 330], [KX + 380, KY + 330], [KX + 500, KY + 240], [KX + 560, KY - 60]], 0xe8dcc4, { kontur: 3.5, glatt: 1, schatten: 24, schraffur: false });
  for (let k = 0; k < 3; k++) { const yy = KY + 20 + k * 100; for (let i = 0; i < 12; i++) { const xx = KX - 470 + i * 86 + (k % 2) * 20; m1.teil([[xx - 20, yy], [xx + 20, yy], [xx + 20, yy + 56], [xx, yy + 80], [xx - 20, yy + 56]], 0x5a4a46, { kontur: 2.5, glatt: 0 }); } }
  m1.teil([[KX - 580, KY + 330], [KX + 580, KY + 330], [KX + 560, KY + 360], [KX - 560, KY + 360]], 0xc8b898, { kontur: 3.5 });
  // Stadt-Hintergrund (2 Tiefen)
  const s2 = ort.schicht(16, 0.5), m2 = s2.maler({ kontur: 3, dunst: [0xc0d6e8, 0.28] });
  for (let i = 0; i < 12; i++) { const x = X0 + 150 + i * 330 + rz() * 70, w = 420 + rz() * 160, h = 1000 + rz() * 800; haus(m2, x, 400, w, h, STEIN[i % 5], { kontur: 3, seed: i + 10, schornstein: i % 3 === 0 }); }
  const s3 = ort.schicht(26, 0.75), m3 = s3.maler({ kontur: 3.5, dunst: [0xc0d6e8, 0.12] });
  for (let i = 0; i < 8; i++) { const x = X0 + 200 + i * 500 + rz() * 90; if (Math.abs(x - 540) < 500) continue; haus(m3, x, 410, 520 + rz() * 140, 1100 + rz() * 700, STEIN[(i + 2) % 5], { kontur: 3.5, seed: i + 50 }); }
  // Palast links: breiter Sockel, hohe Fassade, Dach, Turm; großes Palastfenster mit Balkon (anker palastfenster, Blick von unten)
  const sP = ort.schicht(24, 0.8), mP = sP.maler({ kontur: 4, dunst: [0xc0d6e8, 0.14] }), PX = -420;
  mP.teil([[PX - 640, 400], [PX + 640, 400], [PX + 640, 2300], [PX - 640, 2300]], 0xe8dcc4, { kontur: 4, schatten: 40, schraffur: false });
  for (let j = 1; j < 24; j++) mP.linie([[PX - 636, 400 + j * 80], [PX + 636, 400 + j * 80]], 2, 0xd4c8ae);
  mP.teil([[PX - 700, 2300], [PX + 700, 2300], [PX + 560, 2560], [PX - 560, 2560]], 0xc8583e, { kontur: 4, schatten: 12 });
  for (let k = 0; k < 14; k++) mP.linie([[PX - 660 + k * 100, 2306], [PX - 640 + k * 96, 2554]], 3, dunkler(0xc8583e, 0.2));
  mP.teil([[PX - 220, 2560], [PX + 220, 2560], [PX + 130, 3180], [PX, 3480], [PX - 130, 3180]], 0xe8dcc4, { kontur: 4, glatt: 0, schatten: 14 });
  mP.kreis(PX, 3000, 60, 0x42586e, { kontur: 4, n: 14 }); mP.linie([[PX, 3480], [PX, 3640]], 6, 0x6a4a34);
  for (const yy of [560, 1000, 1760]) for (let i = 0; i < 5; i++) { const xx = PX - 520 + i * 260; mP.teil([[xx - 62, yy], [xx + 62, yy], [xx + 62, yy + 240], [xx, yy + 330], [xx - 62, yy + 240]], 0x42586e, { kontur: 3.5 }); mP.linie([[xx, yy], [xx, yy + 290]], 3, 0xe8e0d0); mP.linie([[xx - 62, yy + 150], [xx + 62, yy + 150]], 3, 0xe8e0d0); }
  // Großes Palastfenster mit Balkon (Mitte, Höhe ≈ 1340)
  mP.rechteck(PX - 150, 1260, 300, 380, 0x2a3850, { kontur: 4.5 }); mP.linie([[PX, 1260], [PX, 1640]], 4, 0xe8e0d0); mP.linie([[PX - 150, 1450], [PX + 150, 1450]], 4, 0xe8e0d0);
  mP.rechteck(PX - 240, 1200, 480, 50, 0xd8cab0, { kontur: 4.5 });
  for (let i = 0; i < 12; i++) mP.rechteck(PX - 224 + i * 40, 1250, 14, 90, 0xd8cab0, { kontur: 2.5 });
  mP.rechteck(PX - 244, 1336, 488, 18, 0xd8cab0, { kontur: 4 });
  for (const f of [[PX - 520, 1900, 0xd04a4e], [PX + 340, 1900, 0x4a8abe]]) { mP.linie([[f[0], 1700], [f[0], f[1] + 260]], 9, 0x6a4a34); fahne(mP, f[0], f[1] + 260, 300, 190, f[2], { kontur: 3 }); }
  // Boden: Pflastersteinstraße
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], 0xc8b898, { kontur: 3.5, schatten: 16 });
  m4.rechteck(X0, BO - 140, X1 - X0, 8, 0xd8caa8, { kontur: 0 });                                                                 // Bordstein
  for (let j = 0; j < 7; j++) { const y = BO - 22 - j * (30 + j * 8); m4.linie([[X0, y], [X1, y]], 2.2, 0xa8987a); for (let x = X0 + ((j * 71) % 100); x < X1; x += 100 + j * 24) m4.linie([[x, y], [x + 4, y - 26 - j * 7]], 2, 0xa8987a); }
  for (let i = 0; i < 24; i++) m4.flach(ellipse(X0 + rz() * (X1 - X0), -120 + rz() * 480, 16 + rz() * 28, 4 + rz() * 5, 0, 10), i % 2 ? 0xb8a88a : 0xd8caa8, { art: 2 });
  // Häuser vorn (Mittelgrund, beidseitig)
  const s5 = ort.schicht(34, 1), m5 = s5.maler({ kontur: 4 });
  for (const [x, w, h, f] of [[-900, 760, 1600, 0], [-1380, 560, 1300, 4], [1950, 760, 1500, 1], [2400, 560, 1300, 3]]) haus(m5, x, BO - 4, w, h, STEIN[f], { kontur: 4, seed: x, schornstein: f % 2 === 0 });
  // Brunnen (anker brunnen) mit Wasserfontäne
  const BX = 1260, mB = s5.maler({ kontur: 4 });
  mB.teil([[BX - 300, BO - 8], [BX + 300, BO - 8], [BX + 272, BO + 150], [BX - 272, BO + 150]], 0xd8cab0, { kontur: 4, schatten: 14 });
  mB.flach(ellipse(BX, BO + 150, 272, 40, 0, 24), 0x7ac0e0); mB.rechteck(BX - 40, BO + 150, 80, 400, 0xd8cab0, { kontur: 4, schatten: 8 }); mB.teil([[BX - 160, BO + 540], [BX + 160, BO + 540], [BX + 120, BO + 600], [BX - 120, BO + 600]], 0xd8cab0, { kontur: 4 });
  mB.flach(ellipse(BX, BO + 600, 124, 22, 0, 20), 0x7ac0e0);
  { const sW = ort.schicht(36, 1), bm = blendMat(ort, () => 0.9), mw = sW.maler({ kontur: 0, ohneTon: true }); bm.maler(mw);
    mw.wiege((x, y) => [4, 3, y * 0.05, 3]);
    for (let i = -2; i <= 2; i++) mw.linie([[BX + i * 12, BO + 600], [BX + i * 70, BO + 800 - Math.abs(i) * 28], [BX + i * 130, BO + 620]], 9, 0xc8ecf8, { alpha: 0.9 });
    mw.linie([[BX, BO + 600], [BX, BO + 750]], 13, 0xe6f8ff); }
  // Marktstände, Kisten, Wäscheleinen, Fahnen
  for (const [x, c] of [[-80, BLUME], [900, 0xe8b440], [1620, 0x4a8abe]]) {
    mB.rechteck(x - 190, BO + 4, 380, 190, 0x8a6a46, { kontur: 3.5, schatten: 10 }); mB.rechteck(x - 210, BO + 190, 420, 28, 0x6a4a34, { kontur: 3.5 });
    for (let k = 0; k < 7; k++) mB.kreis(x - 150 + k * 50, BO + 245, 26, [0xe05a4a, 0xf0b040, 0x78b850][k % 3], { kontur: 2.5, n: 10 });
    mB.linie([[x - 190, BO + 194], [x - 190, BO + 700]], 9, 0x6a4a34); mB.linie([[x + 190, BO + 194], [x + 190, BO + 700]], 9, 0x6a4a34);
    const dach = [[x - 250, BO + 680], [x + 250, BO + 680], [x + 200, BO + 830], [x - 200, BO + 830]]; mB.teil(dach, c, { kontur: 3.5, schatten: 6 });
    for (let k = 0; k < 5; k++) mB.flach([[x - 250 + k * 100, BO + 680], [x - 250 + (k + 0.5) * 100, BO + 680], [x - 200 + k * 80 + 40, BO + 830], [x - 200 + k * 80, BO + 830]], 0xf4ecdc, { alpha: 0.95 });
  }
  const leine = (x0, x1, y0, y1, c) => { const sag = 90; const pl = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pl.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * sag]); } m3.linie(pl, 3, 0x6a5a4a);
    const sW = ort.schicht(32, 0.9); for (let k = 0; k < 4; k++) { const u = 0.12 + k * 0.22, px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * sag; const kn = sW.knoten(); kn.position.set(px, py, 0); const m = sW.maler({ kontur: 2.5, eltern: kn }); m.teil([[-40, 0], [40, 0], [48, -150], [-48, -150]], [0xf0e8d8, c, 0x78a8d0, 0xe8c860][k % 4], { kontur: 2.5, glatt: 0, schatten: 4 }); ort.jeBild((t) => { kn.rotation.z = Math.sin(t * 1.6 + k + x0) * 0.08; kn.scale.x = 1 + Math.sin(t * 1.9 + k) * 0.06; }); } };
  leine(-1100, -300, 1500, 1460, 0xd04a4e); leine(1500, 2200, 1420, 1480, 0x4a8abe);
  const sF = ort.schicht(37, 1);
  { const mFa = sF.maler({ kontur: 3 }); for (const [x, y, c] of [[-1000, 1700, BLUME], [200, 1700, 0x4a8abe], [800, 1750, 0xe8b440], [1700, 1700, BLUME]]) { mFa.linie([[x, y - 360], [x, y + 200]], 10, 0x6a4a34); fahne(mFa, x, y, 380, 220, c, { kontur: 3 }); } }
  // Spielzeug-Passanten + gewöhnliche Dressrosa-Leute
  const sL = ort.schicht(52, 1);
  leute(ort, sL, -700, 300, BO - 30, 600, { kopf: 'blech', hemd: 0x8a8a96, hose: 0x5a6a86, tempo: 0.3, phase: 0.2, tragen: 'speer', blech: true });
  leute(ort, sL, 1900, 700, BO - 70, 540, { kopf: 'mensch', hemd: 0x2f4a6a, hose: 0x4a3a2a, tempo: 0.28, phase: 1.5, tragen: 'korb' });
  leute(ort, sL, 600, 1700, BO - 20, 580, { kopf: 'mensch', hemd: 0x6a3a4a, hose: 0x2a3550, tempo: 0.3, phase: 3, tragen: 'kiste' });
  leute(ort, sL, -400, 200, BO - 80, 420, { kopf: 'mensch', hemd: 0x5a4a2a, hose: 0x3a3a4a, tempo: 0.4, phase: 2.2 });
  // Stoffbär (Spielzeug-Passant, wiegt beim Gehen)
  { const kn = sL.knoten(), m = sL.maler({ kontur: 3.5, eltern: kn }); kn.scale.set(2.4, 2.4, 1); m.teil(ellipse(0, 70, 44, 54, 0, 16), 0xb88a5a, { schatten: 6, schraffur: false }); m.teil(ellipse(0, 150, 38, 34, 0, 16), 0xb88a5a, { schatten: 5 }); for (const sx of [-1, 1]) { m.kreis(sx * 28, 178, 15, 0xb88a5a, { n: 10 }); m.kreis(sx * 28, 178, 8, 0xe8b890, { n: 8, kontur: 0 }); m.rechteck(sx * 30 - 12, 0, 24, 30, 0x9a6e44, { kontur: 3 }); }
    m.flach(ellipse(-12, 154, 4, 4, 0, 6), 0x14101a); m.flach(ellipse(12, 154, 4, 4, 0, 6), 0x14101a); m.kreis(0, 138, 9, 0x3a2a24, { n: 8, kontur: 1.5 }); m.linie([[-44, 70], [-70, 40]], 12, 0xb88a5a); m.linie([[44, 70], [70, 40]], 12, 0xb88a5a); m.kreis(-20, 80, 6, 0xd04a4e, { n: 8, kontur: 1.5 });
    ort.jeBild((t) => { const u = mod(t * 40 + 400, 3000); kn.position.x = -900 + u; kn.rotation.z = Math.sin(t * 6) * 0.07; kn.position.y = BO - 60 + Math.abs(Math.sin(t * 6)) * 12; }); }
  // Tauben, Blütenblätter, Staub
  voegel(ort, ort.schicht(38, 1), { n: 4, y0: 700, y1: 1200, groesse: 40, v: 90, farbe: 0xc8c8d0, spitze: 0x7a7a88, kontur: 2.4, seed: 8 });
  flocken(ort, ort.schicht(60, 1), { n: 50, bereich: [X0, 0, X1, 1600], v: 40, fall: 36, groesse: 7, farbe: 0xf4a0b0, seed: 41, schwank: 40 });
  flocken(ort, ort.schicht(86, 1.2), { n: 12, bereich: [X0, 0, X1, 1400], v: 50, fall: 60, groesse: 13, farbe: 0xf0809a, seed: 42, schwank: 60 });
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 4.5 });
  for (let i = 0; i < 9; i++) { const x = X0 + 100 + i * 420 + rz() * 100; m84.teil([[x - 60, -40], [x + 60, -40], [x + 46, 20], [x - 46, 20]], 0xb86a44, { kontur: 4.5, schatten: 4 }); for (let k = 0; k < 7; k++) m84.kreis(x - 44 + k * 15, 36 + rz() * 20, 14, [BLUME, 0xf0c050, 0xe87a8a][k % 3], { kontur: 2.5, n: 8 }); }
  return ort.fertig({
    mitte: [540, BO], links: [200, BO], rechts: [900, BO], brunnen: [BX, BO], palastfenster: [PX, 1340], kolosseum: [KX, KY], stand: [-80, BO],
  });
}

// ===================================================== ARENA =====================================================
function arena(b, opt) {
  const oben = opt.ansicht === 'oben';
  const ort = new Ort(b, { breite: 3400, hoehe: oben ? 2600 : 3600, boden: 420 }), rz = zufall(27);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420;
  const s0 = ort.schicht(0, 0.04), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, 1500, 3600, [0xe8f0f4, 0xb8dcee, 0x8cc4e6, 0x68a8dc]);
  wolkenZug(ort, ort.schicht(2, 0.1), [{ x: 0, y: 3000, b: 600, h: 70, v: 10, seed: 3 }, { x: 1400, y: 3250, b: 640, h: 76, v: 8, seed: 5 }], { farbe: 0xffffff, schattenFarbe: 0xc4d8ea, kontur: 2.5 });
  const rang = (s, y0, h, f, dunst) => {                                                                                         // Zuschauerränge als Bänder
    const m = s.maler({ kontur: 3.5, dunst }); m.teil([[X0, y0], [X1, y0], [X1, y0 + h], [X0, y0 + h]], f, { kontur: 3.5, schatten: 10, schraffur: false });
    for (let x = X0 + 40; x < X1; x += 340) m.teil([[x - 44, y0], [x + 44, y0], [x + 44, y0 + h * 0.8], [x, y0 + h * 0.92], [x - 44, y0 + h * 0.8]], 0x5a4a46, { kontur: 2.5, glatt: 0 });
    return m;
  };
  // Tribünen hinten (hoch), Publikum in 3 Reihen
  const sT = ort.schicht(12, 0.3); rang(sT, 1500, 1500, 0xe0d4bc, [0xb8d4e8, 0.3]);
  const sT2 = ort.schicht(20, 0.5); rang(sT2, 1040, 1000, 0xd8caae, [0xb8d4e8, 0.18]);
  const farb = [0xd04a4e, 0x4a8abe, 0xe8b440, 0x5a9a68, 0x9a5aa8, 0xe8e0d0];
  for (const [ebene, par, y0, y1, n, h, sd] of [[14, 0.34, 1900, 2500, 44, 250, 3], [18, 0.44, 1450, 1900, 38, 290, 5], [22, 0.58, 1080, 1400, 32, 330, 7]]) {
    const sp = ort.schicht(ebene, par), r = zufall(sd), knoten = [];
    for (let i = 0; i < n; i++) { const x = X0 + 30 + (i / n) * (X1 - X0) + r() * 20, y = y0 + r() * (y1 - y0) * 0.35, kn = sp.knoten(), m = sp.maler({ kontur: 2.4, eltern: kn, dunst: ebene < 20 ? [0xb8d4e8, 0.3] : null });
      const c = farb[i % 6], hc = [0xe8c8a0, 0xd8a878, 0xb88860, 0xf0d0b0][i % 4];
      m.teil([[-h * 0.18, 0], [h * 0.18, 0], [h * 0.2, h * 0.55], [-h * 0.2, h * 0.55]], c, { kontur: 2.4 }); m.kreis(0, h * 0.7, h * 0.16, hc, { n: 10, kontur: 2.4 });
      m.linie([[-h * 0.18, h * 0.45], [-h * 0.3, h * 0.9]], 5, hc); m.linie([[h * 0.18, h * 0.45], [h * 0.3, h * 0.9]], 5, hc);
      kn.position.set(x, y, 0); knoten.push([kn, r() * 6.28, 3 + r() * 2, y]); }
    ort.jeBild((t) => { for (const [kn, ph, fq, y] of knoten) { const j = Math.max(0, Math.sin(t * fq + ph)); kn.position.y = y + j * 16; kn.rotation.z = Math.sin(t * fq * 0.5 + ph) * 0.06; } });
  }
  // Arena-Mauer + Bogenreihe
  const s3 = ort.schicht(30, 0.9), m3 = s3.maler({ kontur: 4 });
  m3.teil([[X0, 440], [X1, 440], [X1, 1040], [X0, 1040]], 0xe8dcc4, { kontur: 4, schatten: 14, schraffur: false });
  for (let x = X0 + 100; x < X1; x += 420) { m3.teil([[x - 110, 440], [x + 110, 440], [x + 110, 760], [x, 900], [x - 110, 760]], 0x4a3a38, { kontur: 3.5, glatt: 0 }); m3.linie([[x - 110, 440], [x - 110, 760], [x, 900], [x + 110, 760], [x + 110, 440]], 5, 0xb8a888); }
  for (let j = 1; j < 8; j++) m3.linie([[X0, 440 + j * 75], [X1, 440 + j * 75]], 2, 0xd4c8ae);
  m3.rechteck(X0, 1030, X1 - X0, 36, 0xc8b898, { kontur: 4 });
  for (const x of [-180, 1260]) { const kn = ort.schicht(32, 0.95), mf = kn.maler({ kontur: 3.5 }); mf.rechteck(x - 12, 1040, 24, 700, 0x6a4a34, { kontur: 3.5 }); fahne(mf, x + 12, 1740, 360, 210, x < 0 ? 0xd04a4e : 0x4a8abe, { kontur: 3 }); }
  // Sandboden + Wasserring
  const s4 = ort.schicht(40, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], 0xe0c898, { kontur: 3.5, schatten: 14 });
  for (let i = 0; i < 50; i++) m4.flach(ellipse(X0 + rz() * (X1 - X0), -150 + rz() * 560, 20 + rz() * 40, 4 + rz() * 6, 0, 10), i % 2 ? 0xd0b884 : 0xeedcb0, { art: 2 });
  // Wasserring: breiter Graben quer über den Boden (Kante vorn, Wasser wellt) – Standplatz (Platz) liegt dahinter auf Boden 420
  const sW = ort.schicht(41, 1), mw = sW.maler({ kontur: 3.5 }); mw.teil([[X0, 110], [X1, 110], [X1, -110], [X0, -110]], 0x58a8d0, { kontur: 3.5 });
  mw.rechteck(X0, 108, X1 - X0, 16, 0xc8b898, { kontur: 3.5 }); mw.rechteck(X0, -120, X1 - X0, 14, 0xc8b898, { kontur: 3.5 });
  { const bm = blendMat(ort, () => 0.8), ml = sW.maler({ kontur: 0, ohneTon: true }); bm.maler(ml); ml.wiege((x) => [10, 0, x * 0.02, 1.4]);
    for (let i = 0; i < 26; i++) ml.linie([[X0 + i * 150 + rz() * 40, -80 + rz() * 160], [X0 + i * 150 + 70, -80 + rz() * 160]], 4, 0xcdeaf6, { alpha: 0.8 }); }
  // Podest mit Truhe (auf dem Platz)
  const sPd = ort.schicht(42, 1), mp = sPd.maler({ kontur: 4 });
  mp.teil([[100, BO + 4], [980, BO + 4], [920, 640 - 10], [160, 640 - 10]], 0xd0c0a0, { kontur: 4, schatten: 14 }); for (let i = 0; i < 4; i++) mp.linie([[116 + i * 12, BO + 40 + i * 52], [964 - i * 12, BO + 40 + i * 52]], 2.5, 0xa89878);
  mp.rechteck(140, 632, 800, 36, 0xe0d0b0, { kontur: 4 });
  mp.rechteck(660, 668, 270, 170, 0x8a5a38, { kontur: 4, schatten: 8 }); mp.teil([[660, 838], [930, 838], [904, 920], [686, 920]], 0x9a6a44, { kontur: 4 }); mp.rechteck(768, 820, 52, 54, 0xe6c060, { kontur: 3 });
  for (const x of [664, 904]) mp.rechteck(x, 668, 26, 170, 0x4a3a30, { kontur: 2.5 });
  // Kampfplatz-Staub, Fahnen-Konfetti, Leben
  flocken(ort, ort.schicht(55, 1), { n: 40, bereich: [X0, 300, X1, 1500], v: 30, fall: 25, groesse: 6, farbe: 0xf0d8a0, seed: 51, schwank: 30 });
  flocken(ort, ort.schicht(61, 1), { n: 30, bereich: [X0, 500, X1, 1700], v: 40, fall: 50, groesse: 8, farbe: 0xf06a7a, seed: 52, schwank: 50 });
  voegel(ort, ort.schicht(3, 0.14), { n: 4, y0: 1900, y1: 2300, groesse: 36, v: 55, farbe: 0xf8f4ee, spitze: 0xb0b8c4, kontur: 2, seed: 4 });
  // Blick von oben: Sandkreis mit Wasserring (Ellipse) auf zweiter Ebene
  if (oben) {
    const sO = ort.schicht(44, 1), mo = sO.maler({ kontur: 4 });
    mo.flach(R(X0, 420, X1, 2600), 0xe8dcc4);
    mo.kreis(540, 1300, 1500, 0xc8b898, { ry: 1040, kontur: 4, n: 60 }); mo.kreis(540, 1300, 1400, 0x58a8d0, { ry: 960, kontur: 3.5, n: 60 }); mo.kreis(540, 1300, 1190, 0xc8b898, { ry: 800, kontur: 4, n: 60 }); mo.kreis(540, 1300, 1120, 0xe0c898, { ry: 740, kontur: 3, n: 60 });
    mo.rechteck(380, 1200, 320, 220, 0xd0c0a0, { kontur: 4, schatten: 10 }); mo.rechteck(540, 1280, 90, 60, 0x8a5a38, { kontur: 3.5 });
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, x = 540 + Math.cos(a) * 1560, y = 1300 + Math.sin(a) * 1090; mo.kreis(x, y, 18, farb[i % 6], { n: 8, kontur: 2 }); }
    return ort.fertig({ mitte: [540, 1300], oben: [540, 1300], podest: [540, 1420], ring: [540, 1300], truhe: [584, 1340], publikum: [540, 2200], links: [200, BO], rechts: [900, BO] });
  }
  return ort.fertig({ mitte: [540, BO], links: [200, BO], rechts: [900, BO], podest: [400, 640], truhe: [795, 668], ring: [540, BO], publikum: [540, 1500], oben: [540, 700] });
}

// ===================================================== GANG =====================================================
function gang(b, opt) {
  const ort = new Ort(b, { breite: 3400, hoehe: 2000, boden: 420 }), rz = zufall(28);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420;
  const s0 = ort.schicht(0, 0.03), m0 = s0.maler({ kontur: 0 });
  m0.rechteck(X0 - 300, -400, X1 - X0 + 600, 3200, 0x2a2638, { kontur: 0 });
  // Rückwand: Steinquader
  const s1 = ort.schicht(20, 1), m1 = s1.maler({ kontur: 3 });
  m1.rechteck(X0, BO, X1 - X0, 980, 0x5a5468, { kontur: 3, schatten: 16 });
  for (let j = 0; j < 10; j++) { const y = BO + j * 92 + 40; m1.linie([[X0, y], [X1, y]], 2.4, 0x3a3648); for (let x = X0 + (j % 2) * 90; x < X1; x += 180) m1.linie([[x, y], [x, y + 92]], 2.4, 0x3a3648); }
  for (let i = 0; i < 40; i++) m1.rechteck(X0 + rz() * (X1 - X0), BO + 20 + rz() * 1000, 50 + rz() * 80, 40 + rz() * 30, [0x625c74, 0x504a60][i % 2], { kontur: 0 });
  // Decke mit Gitter: Lichtstreifen fallen herab; oben Schatten des Publikums
  const sC = ort.schicht(10, 1), mc = sC.maler({ kontur: 3.5 });
  mc.rechteck(X0, 1480, X1 - X0, 520, 0x3a364a, { kontur: 3.5, schatten: 10 });
  for (let x = X0 + 100; x < X1; x += 360) { mc.teil([[x - 40, 1480], [x + 40, 1480], [x + 60, 1700], [x - 60, 1700]], 0x4a4660, { kontur: 3.5, schatten: 6, schraffur: false }); mc.linie([[x - 40, 1700], [x, 1760], [x + 40, 1700]], 4, 0x2a2638); }
  const gx0 = -400, gx1 = 1500;
  mc.rechteck(gx0, 1400, gx1 - gx0, 120, 0xcfd8e4, { kontur: 0 });
  const sGi = ort.schicht(11, 1), mg = sGi.maler({ kontur: 3 });
  for (let x = gx0; x <= gx1; x += 60) mg.rechteck(x - 4, 1400, 8, 140, 0x2a2638, { kontur: 2 }); mg.rechteck(gx0, 1480, gx1 - gx0, 10, 0x2a2638, { kontur: 2 }); mg.rechteck(gx0, 1400, gx1 - gx0, 10, 0x2a2638, { kontur: 2 });
  { const sP = ort.schicht(9, 1), bm = blendMat(ort, () => 1), mp = sP.maler({ kontur: 0, ohneTon: true }); bm.maler(mp);                // Silhouetten oben im Licht, wandern
    mp.wiege((x, y) => [Math.sin(x * 0.01) * 6, 0, x * 0.02, 0.8]);
    for (let i = 0; i < 18; i++) { const x = gx0 + 30 + i * 100 + rz() * 30, h = 70 + rz() * 40; mp.teil([[x - h * 0.2, 1404], [x + h * 0.2, 1404], [x + h * 0.22, 1404 + h * 0.6], [x - h * 0.22, 1404 + h * 0.6]], 0x4a4660, { kontur: 0 }); mp.kreis(x, 1404 + h * 0.8, h * 0.18, 0x4a4660, { n: 10, kontur: 0 }); } }
  // Lichtstreifen durch das Gitter (schräg, schwanken)
  const sLs = ort.schicht(45, 1), bmL = blendMat(ort, (t) => 0.75 + 0.1 * Math.sin(t * 0.7)), ml = sLs.maler({ kontur: 0, ohneTon: true }); bmL.maler(ml);
  for (let x = gx0 + 40; x < gx1; x += 120) { ml.flach([[x, 1400], [x + 56, 1400], [x + 56 - 150, BO], [x - 150, BO]], 0xf4f0d8, { alpha: 0.2 }); }
  lichtStrahlen(ort, ort.schicht(46, 1), { n: 4, yOben: 1400, yUnten: BO, farbe: 0xfff4d0, alpha: 0.12, breite: 70, neig: -0.28, seed: 4 });
  flocken(ort, ort.schicht(47, 1), { n: 60, bereich: [gx0 - 200, BO, gx1, 1400], v: 12, fall: -4, groesse: 3, farbe: 0xfff4d0, seed: 6, schwank: 10 });
  // Boden und Pfeiler
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], 0x6a647a, { kontur: 3.5, schatten: 14 });
  for (let j = 0; j < 6; j++) { const y = BO - 20 - j * (30 + j * 10); m4.linie([[X0, y], [X1, y]], 2.2, 0x4a4660); for (let x = X0 + ((j * 53) % 90); x < X1; x += 100 + j * 24) m4.linie([[x, y], [x + 4, y - 28 - j * 7]], 2, 0x4a4660); }
  for (const x of [-700, 2000]) { const s = ort.schicht(34, 1), m = s.maler({ kontur: 4 }); m.rechteck(x - 60, BO - 10, 120, 1200, 0x6a647a, { kontur: 4, schatten: 14 }); m.rechteck(x - 80, BO - 14, 160, 40, 0x5a546a, { kontur: 4 }); m.rechteck(x - 80, 1180, 160, 40, 0x5a546a, { kontur: 4 }); }
  // Fackeln mit Flamme
  for (const x of [-100, 1500, 2300, -1000]) {
    const s = ort.schicht(36, 1), m = s.maler({ kontur: 3.5 }); m.rechteck(x - 6, 780, 12, 80, 0x5a3a24, { kontur: 3 }); m.teil([[x - 22, 860], [x + 22, 860], [x + 14, 900], [x - 14, 900]], 0x3a3030, { kontur: 3 });
    const kn = s.knoten(); kn.position.set(x, 900, 0); const mf = s.maler({ kontur: 2.5, eltern: kn }); mf.teil([[-18, 0], [18, 0], [12, 40], [0, 76], [-12, 40]], 0xf08a30, { glatt: 1, kontur: 2.5 }); mf.teil([[-9, 4], [9, 4], [5, 30], [0, 52], [-5, 30]], 0xffd070, { glatt: 1, kontur: 0 });
    const gl = s.maler({ kontur: 0, ohneTon: true }), bm = blendMat(ort, (t) => 0.8 + 0.2 * Math.sin(t * 9 + x)); bm.maler(gl); gl.flach(ellipse(x, 930, 200, 200, 0, 28), 0xffa850, { alpha: 0.12 });
    ort.jeBild((t) => { kn.scale.set(1 + 0.12 * Math.sin(t * 11 + x), 1 + 0.16 * Math.sin(t * 8.3 + x * 0.7), 1); kn.rotation.z = Math.sin(t * 6 + x) * 0.07; });
  }
  // Rinnsal und Ratten
  { const s = ort.schicht(32, 1), m = s.maler({ kontur: 2.5 }); m.flach(ellipse(1200, 300, 240, 28, 0, 24), 0x5a7a98); m.flach(ellipse(1180, 296, 180, 14, 0, 20), 0x7a9ab8); }
  { const s = ort.schicht(48, 1), kn = s.knoten(), m = s.maler({ kontur: 2.2, eltern: kn }); m.teil(ellipse(0, 12, 22, 12, 0, 12), 0x6a5a58, { schatten: 3 }); m.kreis(24, 14, 9, 0x6a5a58, { n: 10 }); m.linie([[-22, 10], [-48, 18], [-64, 8]], 3, 0xc8a090); m.flach(ellipse(28, 16, 2, 2, 0, 6), 0x14101a);
    ort.jeBild((t) => { const u = mod(t * 60, 2800); kn.position.set(-500 + u, 340 + 6 * Math.sin(t * 10), 0); }); }
  const s84 = ort.schicht(84, 1.1), m84 = s84.maler({ kontur: 4.5 });
  for (let i = 0; i < 6; i++) { const x = X0 + 200 + i * 640; m84.teil([[x - 80, -40], [x + 80, -40], [x + 60, 40], [x - 60, 40]], 0x4a4660, { kontur: 4.5 }); m84.rechteck(x - 12, -20, 24, 36, 0x5a546a, { kontur: 3 }); }
  return ort.fertig({ mitte: [540, BO], links: [200, BO], rechts: [900, BO], gitter: [540, 1050], lichtfleck: [540, BO] });
}

// ===================================================== DACH =====================================================
function dach(b, opt) {
  const ort = new Ort(b, { breite: 3400, hoehe: 3400, boden: 420 }), rz = zufall(29);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 420;
  const kp = opt.kaefig ?? 0, kf = (t) => (Array.isArray(kp) ? sm(kp[0], kp[1], t) : kp);
  const s0 = ort.schicht(0, 0.04), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, 380, 3400, [0xfaf0d8, 0xd8ecf0, 0xa4d2ec, 0x76b4e0, 0x5498d4]);
  wolkenZug(ort, ort.schicht(2, 0.1), [{ x: 0, y: 1800, b: 640, h: 74, v: 12, seed: 2 }, { x: 1300, y: 2400, b: 740, h: 86, v: 9, seed: 4 }, { x: 2000, y: 1500, b: 560, h: 66, v: 14, seed: 6 }, { x: -800, y: 2600, b: 640, h: 70, v: 10, seed: 8 }], { farbe: 0xffffff, schattenFarbe: 0xc4d8ea, kontur: 2.5 });
  // Vogelkäfig aus Fäden: große Halbkugel, Fäden schwingen; zerreißt (kaefig 0 → 1)
  const sK = ort.schicht(6, 0.18), CX = 540, CY = 1200, CR = 1700;
  { const bm = blendMat(ort, (t) => 1 - k01((kf(t) - 0.35) / 0.4) * 0.9), mk = sK.maler({ kontur: 0, ohneTon: true }); bm.maler(mk);
    mk.wiege((x, y) => [Math.sin(y * 0.01) * 4, 0, x * 0.01, 1.2]);
    for (let i = -9; i <= 9; i++) { const pl = []; for (let j = 0; j <= 16; j++) { const a = (j / 16) * Math.PI; pl.push([CX + Math.cos(a) * CR * 0.62 * (1 - Math.abs(i) / 14) + i * CR * 0.07 * Math.cos(a), CY + Math.sin(a) * CR * 0.95 + (1 - Math.abs(i) / 10) * 40]); } mk.linie(pl, 9, 0xfff4f0, { alpha: 0.9 }); mk.linie(pl, 3.5, 0xe0a0b0, { alpha: 0.95 }); }
    for (let r = 1; r <= 6; r++) { const pl = []; for (let j = 0; j <= 28; j++) { const a = (j / 28) * 6.283; pl.push([CX + Math.cos(a) * CR * 0.62 * Math.sin(r * 0.26) * 1.1, CY + 300 + r * 200 + Math.sin(a) * 60]); } mk.linie(pl, 7, 0xfff4f0, { alpha: 0.9 }); mk.linie(pl, 3, 0xe0a0b0, { alpha: 0.9 }); } }
  // Risse bei Zerreißen: abgerissene Fadenenden hängen herab
  { const bm = blendMat(ort, (t) => k01((kf(t) - 0.25) / 0.2)), mr = sK.maler({ kontur: 0, ohneTon: true }); bm.maler(mr); mr.wiege((x, y) => [Math.sin(y * 0.02) * 10, 0, x * 0.03, 1.6]);
    for (let i = 0; i < 20; i++) { const x = CX - 700 + rz() * 1400, y = CY + 400 + rz() * 900; mr.linie([[x, y], [x + 20, y - 80], [x + 8, y - 160]], 3, 0xfff4f0, { alpha: 0.9 }); } }
  // ferne Stadt
  const s1 = ort.schicht(12, 0.35), m1 = s1.maler({ kontur: 3, dunst: [0xb8d4e8, 0.4] });
  huegel(m1, (x) => 360 + 70 * Math.sin(x * 0.004) + 30 * Math.sin(x * 0.013), X0, X1, 280, 0x8ab478, { kontur: 3 });
  for (let i = 0; i < 20; i++) { const x = X0 + 60 + i * 180 + rz() * 50, h = 190 + rz() * 240, w = 150 + rz() * 60; haus(m1, x, 330, w, h, STEIN[i % 5], { kontur: 3, seed: i + 70, etagen: 2 }); }
  const s2 = ort.schicht(22, 0.65), m2 = s2.maler({ kontur: 3.5, dunst: [0xb8d4e8, 0.16] });
  for (let i = 0; i < 11; i++) { const x = X0 + 150 + i * 330 + rz() * 80; haus(m2, x, 280, 260 + rz() * 80, 330 + rz() * 230, STEIN[(i + 1) % 5], { kontur: 3.5, seed: i + 90, schornstein: i % 2 === 0 }); }
  // Dachfläche (Boden): Ziegelreihen, First in der Mitte, Dachfenster, Schornstein, Wäsche
  const s4 = ort.schicht(30, 1), m4 = s4.maler({ kontur: 3.5 });
  m4.teil([[X0, -1200], [X0, BO], [X1, BO], [X1, -1200]], 0xc8583e, { kontur: 3.5, schatten: 14 });
  for (let j = 0; j < 14; j++) { const y = BO - 12 - j * 30; m4.linie([[X0, y], [X1, y]], 2.4, 0x8a3a2a); for (let x = X0 + (j % 2) * 40; x < X1; x += 80) m4.flach(ellipse(x, y - 8, 40, 14, 0, 12), j % 2 ? 0xd06a48 : 0xb84a34, { art: 2 }); }
  m4.rechteck(X0, BO, X1 - X0, 28, 0x8a3a2a, { kontur: 3.5 }); m4.rechteck(X0, BO + 22, X1 - X0, 10, 0xe8dcc4, { kontur: 3.5 });
  // Schornsteine, Dachfenster, Kamin mit Rauch
  const s5 = ort.schicht(34, 1), m5 = s5.maler({ kontur: 4 });
  for (const x of [-420, 1580]) { m5.rechteck(x - 50, BO + 20, 100, 260, 0xb09a84, { kontur: 4, schatten: 8 }); m5.rechteck(x - 62, BO + 270, 124, 30, 0x8a7a64, { kontur: 4 }); for (let j = 0; j < 4; j++) m5.linie([[x - 48, BO + 70 + j * 56], [x + 48, BO + 70 + j * 56]], 2, 0x8a7a64); }
  { const x = 1000; m5.teil([[x - 100, BO + 20], [x + 100, BO + 20], [x + 100, BO + 180], [x, BO + 270], [x - 100, BO + 180]], 0xe8dcc4, { kontur: 4, glatt: 0, schatten: 8 }); m5.rechteck(x - 56, BO + 60, 112, 120, 0x42586e, { kontur: 3.5 }); m5.linie([[x, BO + 60], [x, BO + 180]], 3, 0xe8e0d0); m5.linie([[x - 56, BO + 120], [x + 56, BO + 120]], 3, 0xe8e0d0); }
  { const rs = ort.schicht(33, 0.95); for (const x of [-420, 1580]) { const rr = rz(); void rr; } }
  // Wäscheleine, Fahnen, Tauben
  { const s = ort.schicht(36, 1); for (const [x0, x1] of [[-200, 380], [1200, 1800]]) { const pl = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pl.push([x0 + (x1 - x0) * u, 640 - Math.sin(u * Math.PI) * 50]); } s.maler({ kontur: 0 }).linie(pl, 3, 0x6a5a4a);
      for (let k = 0; k < 5; k++) { const u = 0.1 + k * 0.19, px = x0 + (x1 - x0) * u, py = 640 - Math.sin(u * Math.PI) * 50, kn = s.knoten(); kn.position.set(px, py, 0); const m = s.maler({ kontur: 2.5, eltern: kn }); m.teil([[-20, 0], [20, 0], [24, -80], [-24, -80]], [0xf0e8d8, 0xd04a4e, 0x78a8d0, 0xe8c860, 0xf4a0b0][k], { kontur: 2.5, glatt: 0, schatten: 4 }); ort.jeBild((t) => { kn.rotation.z = Math.sin(t * 1.7 + k + x0) * 0.09; kn.scale.x = 1 + Math.sin(t * 2 + k) * 0.07; }); } } }
  voegel(ort, ort.schicht(38, 1), { n: 5, y0: 800, y1: 1500, groesse: 44, v: 90, farbe: 0xc8c8d0, spitze: 0x7a7a88, kontur: 2.4, seed: 8 });
  flocken(ort, ort.schicht(60, 1), { n: 36, bereich: [X0, 0, X1, 2000], v: 40, fall: 30, groesse: 7, farbe: 0xf4a0b0, seed: 61, schwank: 40 });
  rauch(ort, ort.schicht(33, 0.97), -420, BO + 300, { n: 6, groesse: 1.8, farbe: 0xe8e4e0, hoehe: 800, dauer: 9, drift: 120 });
  return ort.fertig({ mitte: [540, BO + 28], first: [540, BO + 28], links: [200, BO + 28], rechts: [900, BO + 28], kaefig: [540, 1500], kante: [140, BO + 28] });
}
