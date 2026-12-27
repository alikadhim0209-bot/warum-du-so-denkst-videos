// trommel_schnee.js – Drum-Königreich (Trommel-Berge). Weiß, Eisblau, dunkle Tannen, Schlossgrau, Fackel-Orange; Schneefall, bedeckt.
// opt.teil: 'berge' (Standard) Trommel-Berge weit: Gipfel in drei Tiefen, Tannenwald, kleines Dorf mit Fackelträgern fern, Schlossberg mit Burg ganz hinten
//           'tuer'   Tür von der Seite: Holzhaus im Schnee, Tür mit Klinke, Fenster mit Licht, Vordach mit Schneelast, Fackel, Holzstapel
//           'hof'    Schlosshof mit Mauer: Schlossmauer mit Zinnen, Tor, Fahne mit Kirschblüten-Totenkopf, Fackeln, Zinnen-Wachen
// Anker: mitte, tuer, mauer, tor, fackel, dorf, schloss, horizont, huegel
// Bewegung: Schneeflocken in 3 Tiefen, Fackelflammen flackern, Fahne weht, Atemwolken der Leute, Schnee rutscht periodisch vom Dach, Rauch, Wolken ziehen, Krähen,
//           Fackelträger ziehen fern über den Hang, Tannen wiegen.
import { Ort, himmel, wolkenZug, voegel, rauch, berge, huegel, baum, fahne, schrift, fass, kiste, zufall, stein, klumpen } from './bau_ort.js';
import { giebelHaus, flocken, tanne, fackel, leute, kontakt, uneben, mod, mische, dunkler, heller, R, maennchen } from './o2_hilf.js';
import { ellipse } from '../flach2d/form2d.js';

const SCHNEE = 0xf4f8fb, SCHATTEN = 0xc8d8e8, EIS = 0xb8d4e8, TANNE = 0x2f5a46, GRAU = 0x8a909c;

/** Atemwolken einer Figur: kleine Kreise, die im Takt aufsteigen. (x, y) = Mundhöhe. */
function atem(ort, s, x, y, ph = 0) {
  const ks = [0, 1, 2].map((i) => { const m = s.maler({ kontur: 1.8, ohneTon: true }); m.kreis(0, 0, 10 + i * 3, 0xffffff, { n: 10 }); m.mesh.material.transparent = true; return m.mesh; });
  ort.jeBild((t) => ks.forEach((k, i) => { const u = mod(t * 0.45 + i / 3 + ph, 1), p = Math.sin(Math.PI * u); k.position.set(x + u * 50, y + u * 60, 0); k.scale.setScalar(0.3 + u * 1.2); k.visible = mod(t * 0.45 + ph, 3) < 2.1 && p > 0.05; }));
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'berge', rz = zufall(101);
  const ort = new Ort(b, { breite: 3300, hoehe: 2800, boden: 400, ton: [0xc8d8f0, 0.08] });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, DU = 0xdce6f0, A = { mitte: [540, 400] };

  // ---- Himmel: bedeckt, Wolkenbänke, Krähen ----
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 640, 3000, [0xe8eef4, 0xdae4ee, 0xc8d6e4, 0xb4c6da, 0xa0b4cc, 0x8aa0bc]);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -600, y: 1900, b: 700, h: 150, v: 12, seed: 3 }, { x: 300, y: 1500, b: 640, h: 130, v: 16, seed: 6 }, { x: 1300, y: 2050, b: 700, h: 150, v: 10, seed: 8 }, { x: 2000, y: 1650, b: 620, h: 130, v: 18, seed: 10 }, { x: 2600, y: 1300, b: 520, h: 100, v: 14, seed: 12 }], { farbe: 0xdce4ee, schattenFarbe: 0xb0c0d4, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 4, y0: 1100, y1: 1700, groesse: 22, v: 40, kontur: 2, seed: 7, farbe: 0x3a3a46 });
  flocken(ort, ort.schicht(4, 0.15), { n: 70, v: 55, groesse: 3, alpha: 0.7, seed: 1, periode: 1500, neig: -0.12, sway: 14 });     // Flocken ganz hinten

  // ---- Gipfel in drei Tiefen ----
  const sg1 = ort.schicht(8, 0.18), mg1 = sg1.maler({ kontur: 2.5, dunst: [DU, 0.5] });
  berge(mg1, X0, X1, 800, 360, 0xc4d2e2, { seed: 11, n: 8, tief: 500, kontur: 2, schnee: SCHNEE });
  const sg2 = ort.schicht(12, 0.32), mg2 = sg2.maler({ kontur: 3, dunst: [DU, 0.32] });
  berge(mg2, X0, X1, 640, 280, 0xa8bad0, { seed: 5, n: 8, tief: 400, kontur: 2.5, schnee: SCHNEE });
  // Schlossberg mit Burg (grau, mit Fenster-Lichtern) ganz hinten rechts
  const SX = 2200, sS = ort.schicht(10, 0.25), mS = sS.maler({ kontur: 3, dunst: [DU, 0.35] });
  mS.teil([[SX - 500, 640], [SX - 260, 900], [SX - 120, 1180], [SX, 1290], [SX + 140, 1160], [SX + 300, 900], [SX + 520, 640]], 0xb4c6d8, { kontur: 3, schatten: 18, schraffur: 24 });
  mS.teil([[SX - 140, 1160], [SX - 40, 1296], [SX + 60, 1280], [SX + 140, 1160]], SCHNEE, { kontur: 2 });
  for (const [dx, w, h] of [[-90, 70, 190], [0, 90, 280], [90, 70, 210]]) { mS.rechteck(SX + dx - w / 2, 1250, w, h, 0x8a909c, { kontur: 3, schatten: 5, gleich: true }); mS.teil([[SX + dx - w / 2 - 8, 1250 + h], [SX + dx + w / 2 + 8, 1250 + h], [SX + dx, 1250 + h + w * 0.8]], 0xa8553a, { kontur: 3 }); mS.rechteck(SX + dx - 7, 1250 + h * 0.5, 14, 26, 0xf3dc9c, { kontur: 1.8 }); }
  mS.rechteck(SX - 160, 1190, 320, 70, 0x8a909c, { kontur: 3, schatten: 5, gleich: true }); for (let k = 0; k < 8; k++) mS.rechteck(SX - 160 + k * 40, 1258, 22, 20, 0x8a909c, { kontur: 2 });
  // Wald: dunkle Tannen mit Schnee, in zwei Reihen
  const sT = ort.schicht(16, 0.5), mT = sT.maler({ kontur: 3, dunst: [DU, 0.2] }), fT = uneben(560, 40, 4, 1);
  huegel(mT, fT, X0, X1, 400, SCHNEE, { kontur: 3 });
  for (let x = X0 + 20; x < X1; x += 60 + rz() * 70) tanne(mT, x, fT(x) - 8, 190 + rz() * 160, { gruen: mische(TANNE, 0x5a7a90, 0.22), kontur: 3 });
  // ferner Fackelzug (kleine dunkle Gestalten mit Fackeln ziehen langsam den Hang entlang)
  const sF = ort.schicht(18, 0.6), mF = sF.maler({ kontur: 2.2, dunst: [DU, 0.15] });
  for (let i = 0; i < 5; i++) {
    const k = sF.knoten(), x = 300 + i * 90 + (i % 2) * 20, h = 62, ph = i * 0.9; const m = sF.maler({ kontur: 1.8, eltern: k });
    m.teil([[-h * 0.2, h * 0.2], [h * 0.2, h * 0.2], [h * 0.16, h * 0.78], [-h * 0.16, h * 0.78]], 0x2a2a36, { kontur: 1.8 }); m.kreis(0, h * 0.92, h * 0.14, 0xe8b48a, { kontur: 1.8, n: 10 });
    m.linie([[-h * 0.1, h * 0.2], [-h * 0.12, 0]], 4, 0x2a2a36); m.linie([[h * 0.1, h * 0.2], [h * 0.12, 0]], 4, 0x2a2a36); m.linie([[h * 0.2, h * 0.6], [h * 0.34, h * 1.1]], 3, 0x5a4030);
    const mf = sF.maler({ kontur: 0, eltern: k, ohneTon: true }); mf.flach(ellipse(h * 0.34, h * 1.3, h * 0.28, h * 0.4, 0, 12), 0xffc060, { alpha: 0.18 }); mf.teil([[h * 0.3, h * 1.12], [h * 0.38, h * 1.12], [h * 0.34, h * 1.42]], 0xe8732c, { glatt: 1 });
    ort.jeBild((t) => { const u = mod(t * 0.02 + i * 0.04, 1), xx = x + u * 900; k.position.set(xx, fT(xx) + 4 + Math.abs(Math.sin(t * 2.6 + ph)) * 3, 0); mf.mesh.scale.y = 1 + 0.15 * Math.sin(t * 12 + ph); });
  }
  flocken(ort, ort.schicht(20, 0.6), { n: 70, v: 90, groesse: 4, alpha: 0.85, seed: 2, periode: 1500, neig: -0.15, sway: 18 });

  if (teil === 'berge') {
    // Vorne: verschneiter Hang mit Fichten, Dorfhäuser, Fackeln
    const sH = ort.schicht(26, 0.8), mH = sH.maler({ kontur: 4 });
    const f = uneben(470, 20, 8, 1); huegel(mH, f, X0, X1, 400, SCHNEE, { kontur: 4 });
    for (let x = X0 + 40; x < X1; x += 230 + rz() * 200) { const bw = 170 + rz() * 90, y = f(x); const e = giebelHaus(mH, x + bw / 2, y - 8, bw, 120 + rz() * 60, { wand: [0x9a7a5a, 0xa88a64, 0x8a6a4a][Math.floor(rz() * 3)], dach: 0xf4f8fb, laeden: 0x4f6a8a, holz: 0x5a4030, tuer: rz() > 0.5 ? 0.3 : -0.3, kamin: 0.4, kontur: 4, seed: Math.round(x), dachH: 90, stock: 1, licht: 0xf3dc9c }); mH.flach([[x + bw / 2 - bw * 0.55, y + 118], [x + bw / 2 + bw * 0.55, y + 118], [x + bw / 2, y + 190]], SCHNEE); if (e.kamin) rauch(ort, sH, e.kamin[0], e.kamin[1], { groesse: 0.55, hoehe: 200, drift: 40, dauer: 6, n: 3 }); }
    for (let x = X0 + 100; x < X1; x += 250 + rz() * 180) tanne(mH, x, f(x) - 6, 260 + rz() * 160, { gruen: TANNE, kontur: 4 });
    const sB = ort.schicht(30, 1), mB = sB.maler({ kontur: 0 });
    mB.rechteck(X0, -420, X1 - X0, 820, SCHNEE, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; mB.linie([[X0, y], [X1, y]], 2 + i * 0.2, SCHATTEN); }
    for (let i = 0; i < 60; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 650, w = 20 + rz() * 60; mB.teil(ellipse(xx, yy, w, w * 0.28, 0, 10), mische(SCHNEE, SCHATTEN, 0.5), { kontur: 1.8 }); }
    mB.linie([[X0, 400], [X1, 400]], 4, 0x7a8aa0);
    leute(ort, ort.schicht(36, 1), [{ x: 800, y: 396, h: 230, tun: 'gehen', weg: 300, hemd: 0x3f4a6a, hose: 0x2e2e36, phase: 0.5, hut: 0x5a4030 }, { x: 1700, y: 404, h: 240, tun: 'stehen', hemd: 0x6a3a3a, hose: 0x2e2e36, phase: 2 }]);
    fackel(ort, ort.schicht(35, 1), 1400, 400, { h: 170, gross: 1.2 }); fackel(ort, ort.schicht(35, 1), 250, 400, { h: 170, gross: 1.2 });
    atem(ort, ort.schicht(37, 1), 840, 640, 0); atem(ort, ort.schicht(37, 1), 1735, 650, 1.1);
    flocken(ort, ort.schicht(88, 1.2), { n: 36, v: 220, groesse: 8, alpha: 0.95, seed: 3, periode: 1500, neig: -0.2, sway: 28 });
    Object.assign(A, { mitte: [900, 400], dorf: [700, 440], schloss: [SX, 1250], horizont: [540, 900], huegel: [1500, 470] });
  }

  if (teil === 'tuer') {
    const sw = ort.schicht(24, 0.75), mw = sw.maler({ kontur: 4.5 }), HX = 1100, HW = 900, HY0 = 400, HH = 560;
    mw.rechteck(X0, 400, X1 - X0, 40, SCHNEE, { kontur: 0 });
    // Haus: Holzbohlen, große Tür, Fenster, Vordach, Dach mit dickem Schnee
    mw.rechteck(HX - HW / 2, HY0, HW, HH, 0x8a6a4a, { kontur: 4.5, schatten: 12, gleich: true });
    for (let k = 0; k < 14; k++) { const y = HY0 + k * 40; mw.linie([[HX - HW / 2, y], [HX + HW / 2, y]], 2.4, 0x5a4030); for (let q = 0; q < 6; q++) mw.linie([[HX - HW / 2 + 40 + ((q * 173 + k * 97) % (HW - 80)), y], [HX - HW / 2 + 40 + ((q * 173 + k * 97) % (HW - 80)), y + 40]], 1.6, 0x5a4030); }
    const TD = HX - 60; mw.rechteck(TD - 110, HY0, 220, 340, 0x5a4030, { kontur: 4.5 }); mw.rechteck(TD - 90, HY0 + 8, 180, 324, 0x7a5a3c, { kontur: 3.5, schatten: 8, gleich: true });
    for (let k = -1; k <= 1; k++) mw.linie([[TD + k * 45, HY0 + 10], [TD + k * 45, HY0 + 330]], 2.6, 0x4a3422); for (const y of [60, 260]) mw.rechteck(TD - 90, HY0 + y, 180, 18, 0x3a3a44, { kontur: 3 });
    mw.rechteck(TD + 56, HY0 + 150, 24, 56, 0x3a3a44, { kontur: 2.6 }); mw.kreis(TD + 68, HY0 + 150, 10, 0xe0b94a, { kontur: 2.4, n: 10 });
    mw.rechteck(TD - 130, HY0 - 10, 260, 22, 0xc4baa8, { kontur: 4 }); mw.rechteck(TD - 130, HY0 - 40, 260, 30, SCHNEE, { kontur: 3.5 });
    for (const dx of [-340, 260]) { mw.rechteck(HX + dx - 70, HY0 + 200, 140, 170, 0x5a4030, { kontur: 4 }); mw.rechteck(HX + dx - 56, HY0 + 214, 112, 142, 0xf3dc9c, { kontur: 3 }); mw.linie([[HX + dx, HY0 + 214], [HX + dx, HY0 + 356]], 4, 0x5a4030); mw.linie([[HX + dx - 56, HY0 + 285], [HX + dx + 56, HY0 + 285]], 4, 0x5a4030); mw.rechteck(HX + dx - 84, HY0 + 192, 168, 18, SCHNEE, { kontur: 3 }); }
    // Dach mit Schnee (das periodisch abrutscht)
    const dach = [[HX - HW / 2 - 60, HY0 + HH - 10], [HX + HW / 2 + 60, HY0 + HH - 10], [HX + 160, HY0 + HH + 280], [HX - 160, HY0 + HH + 280]];
    mw.teil(dach, 0x5a4030, { kontur: 4.5, schatten: 12 });
    const ks = sw.knoten(), msn = sw.maler({ kontur: 4, eltern: ks });
    msn.teil([[HX - HW / 2 - 70, HY0 + HH], [HX + HW / 2 + 70, HY0 + HH], [HX + 170, HY0 + HH + 300], [HX - 170, HY0 + HH + 300]], SCHNEE, { kontur: 4, schatten: 10, schattenFarbe: SCHATTEN });
    for (let k = 0; k < 9; k++) msn.teil(ellipse(HX - HW / 2 - 40 + k * 110, HY0 + HH - 2, 60, 24, 0, 14), SCHNEE, { kontur: 3 });
    mw.rechteck(HX + 280, HY0 + HH + 160, 80, 220, 0x7a7a84, { kontur: 4, schatten: 5, gleich: true }); rauch(ort, sw, HX + 320, HY0 + HH + 390, { groesse: 0.8, hoehe: 340, drift: 70, dauer: 7, n: 6 });
    const abg = sw.knoten(), mab = sw.maler({ kontur: 3.5, eltern: abg });                     // abrutschender Schneeklumpen
    klumpen(mab, [[0, 0, 70, 44], [-60, -6, 46, 32], [64, -8, 50, 34]], SCHNEE, { schatten: 5, kontur: 3.5, n: 14 });
    ort.jeBild((t) => {
      const per = 9, q = mod(t, per), g = q > 6.5 ? Math.min(1, (q - 6.5) / 1.1) : 0, e = g * g;
      abg.visible = g > 0 && g < 1; abg.position.set(HX - 250 - e * 40, HY0 + HH + 220 - e * (HH + 200), 0); abg.rotation.z = -e * 2.2; abg.scale.setScalar(1 - 0.25 * e);
      ks.position.y = q > 7.2 ? -Math.min(1, (q - 7.2) * 0.9) * 8 : 0; ks.scale.y = q > 7.2 ? 1 - Math.min(1, (q - 7.2)) * 0.05 : 1;
    });
    // Boden, Holzstapel, Fackel, Zaun
    const sd = ort.schicht(30, 1), md = sd.maler({ kontur: 0 });
    md.rechteck(X0, -420, X1 - X0, 820, SCHNEE, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; md.linie([[X0, y], [X1, y]], 2 + i * 0.2, SCHATTEN); }
    for (let i = 0; i < 50; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 650, w = 20 + rz() * 60; md.teil(ellipse(xx, yy, w, w * 0.28, 0, 10), mische(SCHNEE, SCHATTEN, 0.5), { kontur: 1.8 }); }
    md.linie([[X0, 400], [X1, 400]], 4, 0x7a8aa0);
    md.linie([[TD - 150, 396], [TD + 150, 396], [TD + 190, 330], [TD - 190, 330]], 2, SCHATTEN);                        // Trittspuren zur Tür
    for (let k = 0; k < 6; k++) md.teil(ellipse(TD - 160 + k * 60, 300 - (k % 2) * 30, 18, 8, 0, 8), SCHATTEN, { kontur: 1.6 });
    const sh = ort.schicht(34, 1), mh = sh.maler({ kontur: 3.5 });
    for (let r = 0; r < 4; r++) for (let q = 0; q < 6 - r; q++) { mh.kreis(HX + 380 + q * 44 + r * 22, 420 + r * 40, 22, 0xb48656, { kontur: 3, n: 12 }); mh.kreis(HX + 380 + q * 44 + r * 22, 420 + r * 40, 12, 0xd8b684, { kontur: 0, n: 10 }); }
    mh.rechteck(HX + 360, 566, 300, 20, SCHNEE, { kontur: 3 });
    fackel(ort, sh, TD - 220, 400, { h: 200, gross: 1.3 });
    for (let x = X0 + 20; x < X1; x += 160) if (Math.abs(x - HX) > 700) { mh.rechteck(x, 400, 14, 120, 0x7a5a3c, { kontur: 3 }); mh.linie([[x - 20, 480], [x + 180, 480]], 6, 0x7a5a3c); mh.linie([[x - 20, 440], [x + 180, 440]], 6, 0x7a5a3c); mh.rechteck(x - 10, 516, 190, 14, SCHNEE, { kontur: 3 }); }
    for (let x = X0 + 100; x < X1; x += 360) if (Math.abs(x - HX) > 700) tanne(mh, x, 380, 400, { gruen: TANNE, kontur: 4 });
    leute(ort, ort.schicht(36, 1), [{ x: 2100, y: 396, h: 240, tun: 'gehen', weg: 300, hemd: 0x3f4a6a, hose: 0x2e2e36, phase: 1, hut: 0x5a4030 }]);
    atem(ort, ort.schicht(37, 1), 2140, 640, 0.6);
    flocken(ort, ort.schicht(88, 1.2), { n: 36, v: 220, groesse: 8, alpha: 0.95, seed: 3, periode: 1500, neig: -0.2, sway: 28 });
    Object.assign(A, { mitte: [TD + 340, 400], tuer: [TD, 404], fackel: [TD - 220, 400], horizont: [540, 900], dorf: [HX, 400] });
  }

  if (teil === 'hof') {
    // Schlossmauer mit Zinnen, Tor, Fahne mit Kirschblüten-Totenkopf, Fackeln, Wächter
    const sw = ort.schicht(22, 0.7), mw = sw.maler({ kontur: 4.5 }), MH = 620;
    mw.rechteck(X0, 400, X1 - X0, MH, GRAU, { schatten: 14, gleich: true, schraffur: 50 });
    for (let k = 1; k < 12; k++) { const y = 400 + k * 52; mw.linie([[X0, y], [X1, y]], 2, 0x6a707c); for (let x = X0 + (k % 2) * 60; x < X1; x += 120) mw.linie([[x, y], [x, y + 52]], 2, 0x6a707c); }
    for (let x = X0; x < X1; x += 130) mw.rechteck(x, 400 + MH, 90, 80, GRAU, { kontur: 4.5, schatten: 4, gleich: true });                   // Zinnen
    for (let x = X0; x < X1; x += 130) mw.rechteck(x - 6, 400 + MH + 78, 102, 20, SCHNEE, { kontur: 3.5 });
    mw.rechteck(X0, 400 + MH - 12, X1 - X0, 16, SCHNEE, { kontur: 3 });
    const TX = 1000, TW = 520;
    mw.rechteck(TX - TW / 2 - 40, 400, TW + 80, MH + 340, 0x7a808c, { kontur: 4.5, schatten: 12, gleich: true });
    mw.teil([[TX - TW / 2 + 30, 400], [TX + TW / 2 - 30, 400], [TX + TW / 2 - 30, 780], [TX + TW / 4, 920], [TX, 960], [TX - TW / 4, 920], [TX - TW / 2 + 30, 780]], 0x4a3422, { glatt: 0, kontur: 4.5, schatten: 10 });
    for (let k = 1; k < 10; k++) mw.linie([[TX - TW / 2 + k * TW / 10, 400], [TX - TW / 2 + k * TW / 10, 880]], 3, 0x2e2014); for (const y of [520, 720]) mw.rechteck(TX - TW / 2, y, TW, 26, 0x3a3a44, { kontur: 3.5 }); mw.linie([[TX, 400], [TX, 960]], 6, 0x1a1210); for (const sx of [-1, 1]) mw.kreis(TX + sx * 46, 640, 15, 0xe0b94a, { kontur: 3, n: 12 });
    for (let x = TX - TW / 2 - 40; x < TX + TW / 2 + 40; x += 70) mw.rechteck(x, 400 + MH + 340, 52, 70, 0x7a808c, { kontur: 4, gleich: true });
    mw.rechteck(TX - TW / 2 - 52, 400 + MH + 330, TW + 104, 18, SCHNEE, { kontur: 3.5 });
    // Fahne: Kirschblüte als Totenkopf-Zeichen (Schädel aus Blütenblättern, kein Gesicht eines Fahrzeugs)
    const FX = 1700; mw.linie([[FX, 400 + MH], [FX, 400 + MH + 400]], 8, 0x3a2e28);
    const wf = fahne(mw, FX + 4, 400 + MH + 398, 240, 150, 0xf8f4ea, { kontur: 3.5, amp: 16, freq: 3 }); mw.wiege(wf);
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; mw.teil(ellipse(FX + 124 + Math.cos(a) * 26, 400 + MH + 322 + Math.sin(a) * 26, 18, 12, a, 10), 0xe88aa8, { kontur: 2 }); }
    mw.kreis(FX + 124, 400 + MH + 322, 10, 0xfdfaf2, { kontur: 2.4, n: 10 }); mw.linien([[[FX + 92, 400 + MH + 262], [FX + 156, 400 + MH + 282]], [[FX + 156, 400 + MH + 262], [FX + 92, 400 + MH + 282]]], 6, 0x2a2a32); mw.wiege(null);
    sw.haengeAn(null);
    // Hof: Schnee, Spuren, Fackeln, Wächter
    const sd = ort.schicht(30, 1), md = sd.maler({ kontur: 0 });
    md.rechteck(X0, -420, X1 - X0, 820, SCHNEE, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; md.linie([[X0, y], [X1, y]], 2 + i * 0.2, SCHATTEN); for (let k = 0; k < 9; k++) md.linie([[X0 + ((k * 347 + i * 191) % (X1 - X0)), y], [X0 + ((k * 347 + i * 191) % (X1 - X0)) + 4, y - 20 - i * 2]], 2, SCHATTEN); }
    md.linie([[X0, 400], [X1, 400]], 4, 0x6a707c);
    for (let k = 0; k < 8; k++) md.teil(ellipse(TX - 200 + k * 60, 120 + (k % 2) * 40, 20, 8, 0, 8), SCHATTEN, { kontur: 1.6 });
    for (const x of [600, 1400, 400, 2200]) fackel(ort, ort.schicht(34, 1), x, 400, { h: 200, gross: 1.3 });
    leute(ort, ort.schicht(36, 1), [{ x: 750, y: 404, h: 270, tun: 'stehen', hemd: 0x3f4a6a, hose: 0x2e2e36, phase: 0.5, hut: 0x8a909c, werkzeug: 0x6a6e78 }, { x: 1250, y: 404, h: 270, tun: 'stehen', hemd: 0x3f4a6a, hose: 0x2e2e36, phase: 1.8, hut: 0x8a909c, werkzeug: 0x6a6e78 }, { x: 2000, y: 400, h: 250, tun: 'gehen', weg: 300, hemd: 0x6a3a3a, hose: 0x2e2e36, phase: 0.2 }]);
    atem(ort, ort.schicht(37, 1), 790, 680, 0); atem(ort, ort.schicht(37, 1), 1290, 680, 1.3);
    const sk = ort.schicht(34, 1), mk = sk.maler({ kontur: 4 }); kiste(mk, 160, 400, 150, 130, {}); fass(mk, 330, 396, 120, 170, {}); mk.rechteck(150, 520, 160, 14, SCHNEE, { kontur: 3 });
    flocken(ort, ort.schicht(88, 1.2), { n: 36, v: 220, groesse: 8, alpha: 0.95, seed: 3, periode: 1500, neig: -0.2, sway: 28 });
    Object.assign(A, { mitte: [1000, 404], tor: [TX, 404], mauer: [700, 404], fackel: [600, 400], horizont: [540, 1100] });
  }
  return ort.fertig(A);
}
