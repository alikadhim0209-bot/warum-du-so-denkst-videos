// baratie_nah.js – Nahansichten des Baratie (von baratie.js über opt.teil eingebunden):
//   'terrasse' = Tür und Terrasse mit Tischen, Sonnenschirmen, Gästen und Köchen (Boden 400, Figur steht auf den Planken)
//   'anleger'  = Steg von hinten: Planken laufen auf das Baratie zu, Pfähle, Taue, Laternen, Fischkopf (ohne Gesicht) am Ende
// Anker terrasse: mitte, tuer, tisch, schirm, kueche, rand, horizont · anleger: mitte, steg_ende, baratie, poller, horizont
// Bewegung: Wellen, Wolken, Möwen, Fahne, Rauch, Köche/Gäste/Kellner, Laternen pendeln, Fensterlicht flackert.
import { Ort, himmel, wolkenZug, voegel, wellen, rauch, fahne, schrift, ziegeldach, fass, kiste, zufall } from './bau_ort.js';
import { leute, kontakt } from './o2_hilf.js';
import { ellipse } from '../flach2d/form2d.js';

export function baueNah(b, opt, teil) {
  const ort = new Ort(b, { breite: 3300, hoehe: 2600, boden: 400, ton: [0xf8e6c0, 0.03] }), rz = zufall(91);
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, HY = 900, SEE = [0x6fb8de, 0x5aa6d4, 0x4a94c8, 0x3c82b8], A = { mitte: [540, 400] };
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, HY - 200, 2800, [0xe4f2f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2]);
  m0.flach(ellipse(2100, 1700, 150, 150, 0, 40), 0xffffff, { alpha: 0.18 }); m0.flach(ellipse(2100, 1700, 80, 80, 0, 40), 0xfffbe6);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -250, y: 1700, b: 480, h: 125, v: 15, seed: 2 }, { x: 700, y: 1500, b: 520, h: 130, v: 19, seed: 5 }, { x: 1500, y: 1800, b: 420, h: 105, v: 12, seed: 7 }, { x: 2300, y: 1400, b: 440, h: 105, v: 21, seed: 4 }], { kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 6, y0: 1000, y1: 1700, groesse: 26, v: 72, kontur: 2, seed: 14 });
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5, dunst: [0xd2e4ee, 0.2] });
  m1.rechteck(X0, 380, X1 - X0, HY - 380, SEE[0], { kontur: 2.5 });
  for (let i = 0; i < 60; i++) { const y = HY - 14 - rz() * rz() * 260, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x5aa0cc); }
  const sf = ort.schicht(14, 0.4), mf = sf.maler({ kontur: 3.5, dunst: [0xd2e4ee, 0.2] });
  for (const [x, w, h] of [[-300, 260, 200], [2200, 320, 260], [2900, 240, 160]]) mf.teil([[x, 640], [x + w * 0.1, 640 + h * 0.7], [x + w * 0.4, 640 + h], [x + w * 0.8, 640 + h * 0.6], [x + w, 640]], 0x8a8e94, { kontur: 3.5, schatten: 10, schraffur: 20 });
  wellen(sf.maler({ kontur: 3, dunst: [0xd2e4ee, 0.15] }), X0, X1, 700, SEE[1], { amp: 14, len: 200, yU: 380, freq: 1.3, phase: 1, seed: 3 });
  const WEISS = 0xfdfaf2, HO = 0xc8a070, CREME = 0xf2e8d0, DACH = 0x5f9a7a;

  if (teil === 'terrasse') {
    const sw = ort.schicht(24, 0.75), mw = sw.maler({ kontur: 4 }), E0 = 420, EH = 560, TXX = 700;
    mw.rechteck(X0, E0, X1 - X0, EH, CREME, { schatten: 12, gleich: true, schraffur: 50 });
    for (let x = X0 + 40; x < X1; x += 90) mw.linie([[x, E0], [x, E0 + EH]], 1.6, 0xd8cdae);
    mw.rechteck(X0, E0, X1 - X0, 40, 0x9a6f48, { kontur: 4 });
    const fen = sw.maler({ kontur: 3.5 });
    for (let i = 0; i < 16; i++) {
      const x = X0 + 120 + i * 330; if (Math.abs(x - TXX) < 260) continue;
      mw.teil([[x - 62, E0 + 140], [x + 62, E0 + 140], [x + 62, E0 + 330], [x, E0 + 390], [x - 62, E0 + 330]], 0x8a5f40, { glatt: 1 });
      fen.teil([[x - 48, E0 + 154], [x + 48, E0 + 154], [x + 48, E0 + 324], [x, E0 + 370], [x - 48, E0 + 324]], 0xfbe6a6, { glatt: 1, kontur: 2.5 });
      fen.linie([[x, E0 + 154], [x, E0 + 368]], 4, 0x8a5f40); fen.linie([[x - 48, E0 + 250], [x + 48, E0 + 250]], 4, 0x8a5f40);
      for (const dx of [-30, 20]) fen.flach(ellipse(x + dx, E0 + 220, 8, 14, 0, 8), 0xe89a5a, { alpha: 0.5 });
    }
    mw.rechteck(TXX - 130, E0, 260, 360, 0x8a5f40, { kontur: 4 }); mw.rechteck(TXX - 108, E0 + 8, 216, 344, 0xb4553f, { kontur: 3.5, schatten: 8, gleich: true }); mw.linie([[TXX, E0 + 10], [TXX, E0 + 350]], 4, 0x6a2e24);
    for (const sx of [-1, 1]) { mw.kreis(TXX + sx * 22, E0 + 190, 7, 0xe8c45a, { kontur: 2, n: 10 }); mw.kreis(TXX + sx * 54, E0 + 230, 28, 0x4a4e58, { kontur: 3, n: 18 }); mw.kreis(TXX + sx * 54, E0 + 230, 19, 0xfbe6a6, { kontur: 2, n: 14 }); }
    mw.rechteck(TXX - 220, E0 + 400, 440, 70, 0xe9d9a8, { kontur: 3.5 }); schrift(mw, 'BARATIE', TXX, E0 + 414, 40, 0x7a3a34, { w: 8 });
    for (let i = 0; i < 24; i++) { const xa = TXX - 360 + i * 30; mw.teil([[xa, E0 + 330], [xa + 30, E0 + 330], [xa + 30, E0 + 290], [xa + 15, E0 + 280], [xa, E0 + 290]], i % 2 ? 0xc8453c : WEISS, { kontur: 3 }); }
    ziegeldach(mw, 540, E0 + EH - 4, 5200, 220, 110, DACH, { kontur: 4, first: false });
    mw.rechteck(1500, E0 + EH + 40, 70, 220, 0xa8a49a, { schatten: 5, gleich: true }); rauch(ort, sw, 1535, E0 + EH + 270, { groesse: 0.8, hoehe: 380, drift: 120, dauer: 7, n: 6 });
    mw.rechteck(193, E0 + EH + 120, 14, 280, 0x7a5440, { kontur: 3.5 });
    const fw = fahne(mw, 207, E0 + EH + 396, 190, 110, WEISS, { kontur: 3.5, amp: 15, freq: 3.2 }); mw.wiege(fw);
    mw.teil(ellipse(300, E0 + EH + 340, 42, 20, 0, 18), 0x7fb0cc, { kontur: 3 }); mw.teil([[258, E0 + EH + 340], [232, E0 + EH + 360], [232, E0 + EH + 320]], 0x7fb0cc, { kontur: 3 }); mw.wiege(null);
    const f = fen.mesh; ort.jeBild((t) => { const q = 1 + 0.02 * Math.sin(t * 9) * Math.sin(t * 3.7); f.scale.set(1, q, 1); f.position.y = (E0 + 250) * (1 - q); });
    // Terrasse
    const st = ort.schicht(30, 1), mt = st.maler({ kontur: 4 });
    mt.rechteck(X0, -420, X1 - X0, 820, HO, { kontur: 0 });
    for (let i = 1; i < 14; i++) { const y = 400 - i * i * 2.6 - i * 18; mt.linie([[X0, y], [X1, y]], 2 + i * 0.25, 0x9a7450); for (let k = 0; k < 9; k++) { const x = X0 + ((k * 373 + i * 197) % (X1 - X0)); mt.linie([[x, y], [x + 4, y - 20 - i * 2]], 2 + i * 0.15, 0x9a7450); } }
    mt.rechteck(X0, 396, X1 - X0, 10, 0x7a5440, { kontur: 3.5 });
    const sg = ort.schicht(32, 1), mg = sg.maler({ kontur: 3.5 });
    for (const [x, c] of [[-80, 0xc8453c], [1500, 0x3f6a8a], [2200, 0xe8b84a]]) {
      kontakt(mg, x, 392, 190, 14, 0x4a2a20, 0.3);
      mg.linie([[x, 400], [x, 740]], 8, 0x7a5440);
      for (let i = 0; i < 8; i++) { const xa = x - 220 + i * 55; mg.teil([[xa, 690], [xa + 55, 690], [xa + 27, 790]], i % 2 ? WEISS : c, { kontur: 3 }); }
      mg.teil([[x - 222, 688], [x + 222, 688], [x + 190, 650], [x - 190, 650]], c, { kontur: 3.5 }); mg.kreis(x, 800, 8, 0x3a2e28, { kontur: 2, n: 8 });
    }
    const tisch = (x, c) => {
      mg.rechteck(x - 8, 400, 16, 80, 0x7a5440, { kontur: 3 }); mg.teil(ellipse(x, 480, 120, 30, 0, 24), WEISS, { kontur: 3.5 });
      mg.teil([[x - 110, 480], [x + 110, 480], [x + 96, 424], [x - 96, 424]], WEISS, { kontur: 3, schatten: 4 }); mg.kreis(x - 30, 500, 14, 0xe8b84a, { kontur: 2.5, n: 10 }); mg.rechteck(x + 20, 488, 22, 38, c, { kontur: 2.5 });
      for (const sx of [-1, 1]) { mg.rechteck(x + sx * 170 - 22, 400, 44, 80, 0x8a5f40, { kontur: 3 }); mg.rechteck(x + sx * 170 - 22, 470, 44, 12, 0x6a4630, { kontur: 3 }); }
    };
    tisch(-80, 0x3f6a8a); tisch(1500, 0xc8453c); tisch(2200, 0x4f7a6a);
    leute(ort, sg, [
      { x: -150, y: 404, h: 230, tun: 'stehen', hemd: 0x8a3f6a, hose: 0x2e2e36, phase: 1 }, { x: 1440, y: 404, h: 230, tun: 'stehen', hemd: 0xe8b84a, hose: 0x3d4660, phase: 2.5 }, { x: 1600, y: 404, h: 220, tun: 'stehen', hemd: 0x3f6a8a, hose: 0x5a4636, phase: 3.5 },
      { x: 2100, y: 404, h: 230, tun: 'stehen', hemd: 0xd8453c, hose: 0x2e2e36, phase: 0.2 }, { x: 1000, y: 420, h: 250, tun: 'gehen', weg: 500, hemd: 0xf8f4ea, hose: 0x3a3a44, hut: 0xf8f4ea, phase: 0.6, werkzeug: 0xe6e8ee }, { x: 400, y: 416, h: 250, tun: 'gehen', weg: 380, hemd: 0xf8f4ea, hose: 0x3a3a44, hut: 0xf8f4ea, phase: 2.2 },
    ]);
    const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 4 }); fass(mv, -280, -180, 170, 230, {}); fass(mv, 2400, -190, 160, 220, { holz: 0x8a6444 });
    wellen(ort.schicht(82, 1.1).maler({ kontur: 4.5 }), X0, X1, -260, SEE[3], { amp: 24, len: 360, yU: -900, versatz: 40, freq: 0.95, phase: 4, seed: 5 });
    Object.assign(A, { tuer: [TXX, 404], tisch: [-80, 400], schirm: [1500, 400], kueche: [400, 416], rand: [2200, 404], horizont: [540, HY] });
  } else {
    // Steg von hinten
    const FX = 540, FY = 760, sp = ort.schicht(30, 1), mp = sp.maler({ kontur: 4 });
    const ma = ort.schicht(20, 0.55).maler({ kontur: 3.5, dunst: [0xd2e4ee, 0.12] }), GRUEN = 0x6fae9a, WY = 700;
    ma.teil([[FX - 480, WY - 40], [FX + 380, WY - 40], [FX + 420, WY + 20], [FX - 500, WY + 20]], GRUEN, { glatt: 1, schatten: 6 }); ma.linie([[FX - 490, WY - 5], [FX + 410, WY - 5]], 8, CREME);
    ma.rechteck(FX - 360, WY + 20, 600, 150, CREME, { schatten: 6, gleich: true }); ziegeldach(ma, FX - 60, WY + 168, 700, 300, 90, DACH, { kontur: 3.5, first: false });
    ma.rechteck(FX - 150, WY + 20, 80, 110, 0xb4553f, { kontur: 3 }); for (let i = 0; i < 5; i++) ma.rechteck(FX - 330 + i * 120 + (i > 1 ? 120 : 0), WY + 70, 46, 60, 0xfbe6a6, { kontur: 2.5 });
    ma.rechteck(FX + 130, WY + 210, 40, 120, 0xa8a49a, { schatten: 4, gleich: true });
    ma.teil([[FX + 380, WY - 40], [FX + 470, WY + 60], [FX + 530, WY + 40], [FX + 540, WY - 20], [FX + 440, WY - 50]], 0x7fb0cc, { glatt: 1, schatten: 6 }); ma.kreis(FX + 480, WY + 6, 16, 0x4a4e58, { kontur: 3, n: 14 }); ma.kreis(FX + 480, WY + 6, 10, 0xaedaf0, { kontur: 2, n: 10 });
    rauch(ort, ort.schicht(21, 0.55), FX + 150, WY + 340, { groesse: 0.5, hoehe: 240, drift: 100, dauer: 6, n: 5 });
    wellen(ort.schicht(26, 0.8).maler({ kontur: 3.5 }), X0, X1, 640, SEE[2], { amp: 12, len: 240, yU: 200, freq: 1.2, phase: 2, seed: 4 });
    mp.teil([[FX - 90, FY - 40], [FX + 90, FY - 40], [FX + 900, -420], [FX - 900, -420]], HO, { kontur: 4 });
    for (let k = 1; k < 26; k++) { const u = k / 26, y = (FY - 40) - ((FY - 40) + 420) * u * u, w = 90 + 810 * u * u; mp.linie([[FX - w, y], [FX + w, y]], 1.5 + u * 5, 0x9a7450); }
    for (let i = -4; i <= 4; i++) mp.linie([[FX + i * 20, FY - 40], [FX + i * 200, -420]], 2, 0x9a7450);
    for (const sg of [-1, 1]) for (let k = 0; k < 9; k++) { const u = (k + 0.6) / 9, y = (FY - 40) - ((FY - 40) + 420) * u * u, x = FX + sg * (90 + 810 * u * u), h = 40 + u * u * 460; mp.rechteck(x - 10 - u * 14, y, 20 + u * 28, h, 0x7a5440, { kontur: 3, schatten: 4 }); mp.teil(ellipse(x, y + h, 14 + u * 20, 6 + u * 10, 0, 12), 0xa87a4c, { kontur: 2.5 }); }
    for (const sg of [-1, 1]) { const pl = []; for (let k = 0; k < 9; k++) { const u = (k + 0.6) / 9, y = (FY - 40) - ((FY - 40) + 420) * u * u, x = FX + sg * (90 + 810 * u * u), h = 40 + u * u * 460; pl.push([x, y + h * 0.8 - Math.sin((k + 0.5) * 3.14) * 10]); } mp.linie(pl, 8, 0xd8c090); }
    fass(mp, FX - 360, -220, 190, 260, {}); kiste(mp, FX + 400, -230, 170, 160, {});
    for (const sg of [-1, 1]) {
      const kl = sp.knoten(); kl.position.set(FX + sg * 880, 280, 0); const ml = sp.maler({ kontur: 3, eltern: kl });
      ml.linie([[0, 0], [0, -26]], 3, 0x3a2e28); ml.rechteck(-20, -38, 40, 12, 0x3a3432, {}); ml.teil([[-17, -38], [17, -38], [21, -92], [-21, -92]], 0xf0dc9c, {}); ml.rechteck(-22, -102, 44, 10, 0x3a3432, {});
      ort.jeBild((t) => { kl.rotation.z = Math.sin(t * 1.5 + sg) * 0.2; });
    }
    leute(ort, ort.schicht(31, 0.97), [{ x: FX + 70, y: FY - 55, h: 60, tun: 'gehen', weg: 30, hemd: 0xf8f4ea, hose: 0x3a3a44, phase: 1 }]);
    wellen(ort.schicht(82, 1.1).maler({ kontur: 4.5 }), X0, X1, -300, SEE[3], { amp: 26, len: 360, yU: -900, freq: 0.95, phase: 4, seed: 5 });
    Object.assign(A, { mitte: [540, 100], steg_ende: [540, 700], baratie: [FX, WY + 100], poller: [FX - 300, 80], horizont: [540, HY] });
  }
  return ort.fertig(A);
}
