// wolkeninsel.js – Skypiea: weißes Wolkenmeer, Himmelblau, Gold (Arche, Glocke), Rankengrün.
// opt.teil: 'meer'  (Standard) Wolkenmeer weit: Wolkenstrände in 3 Tiefen, Insel mit Ranke, goldene Glocke fern, Himmelsvögel
//           'enel'  Enels Wolke von unten gesehen (Untersicht): dicke Wolkenbank mit Trommelring-Halterung, darunter blauer Himmel, Ranke hängt herab
//           'arche' Deck der goldenen Arche von der Seite: Planken, Reling, Mast, Propeller, Wolken ziehen, Funken
// opt.wetter 'hell' (Standard) | 'gewitter' (dunkle Wolken, Wetterleuchten); opt.blitze = Filmzeiten [t1, t2, …] als Zahl-Kette "3;5;7" oder eine Zahl:
//   Blitz = dünner Strich (heller Kern, schwacher Schein, nie Vollbild-Blitz) von oben links nach unten, Dauer 0,35 s.
//   opt.baumAsche = Zeit, ab der der Baum (Teil 'meer') zu Asche zerfällt (Standard 1e9 = nie).
// Anker: mitte, wolke_enel, ast, baum, glocke, arche_deck, ranke, horizont
// Bewegung: Wolken wogen in 3 Tiefen (links/rechts + auf/ab), Himmelsvögel kreisen, Ranke wiegt, Bewohner (kleine Engel) fliehen, Wetterleuchten,
//           Propeller der Arche drehen, Arche schaukelt, Funken steigen, Flaggen wehen, Glocke pendelt.
import { Ort, himmel, wolkenZug, voegel, wolke, fahne, zufall, huegel, baum, stein, klumpen, rauch } from './bau_ort.js';
import { uneben, mod, mische, dunkler, heller, R, kontakt, leute } from './o2_hilf.js';
import { ellipse } from '../flach2d/form2d.js';

const WEISS = 0xfdfdff, BLAU = 0x7ec4f0, GOLD = 0xe8b830, GOLD_D = 0xa8761c, RANKE = 0x3fa04a, SCH = 0xc4d8ee;

/** Wolkenbank: Bauch flach, Buckel oben; wogt (Knoten wird in jeBild bewegt). ph = Phasen. */
function bank(ort, s, y, hoehe, v, ph, o = {}) {
  const k = s.knoten(), m = s.maler({ kontur: o.kontur ?? 3, eltern: k, dunst: o.dunst }), r = zufall(o.seed ?? 5), X0 = ort.x0 - 400, X1 = ort.x1 + 400;
  const pts = [[X0, y - 400]]; let x = X0; const bu = [];
  while (x < X1) { const w = 220 + r() * 260, h = hoehe * (0.5 + r() * 0.8); bu.push([x + w / 2, y + h * 0.15, w * 0.58, h]); x += w * 0.62; }
  m.flach(R(X0, y - 600, X1, y + 4), o.farbe ?? WEISS);
  for (const [cx, cy, rx, ry] of bu) m.teil(ellipse(cx, cy, rx, ry, 0, 26), o.farbe ?? WEISS, { kontur: o.kontur ?? 3, schatten: 0 });
  m.flach(R(X0, y - 120, X1, y + 4), mische(o.farbe ?? WEISS, o.schatten ?? SCH, 0.45), { alpha: 0.8 });
  m.flach(R(X0, y - 8, X1, y + 6), o.farbe ?? WEISS);
  m.linie([[X0, y + 2], [X1, y + 2]], o.kontur ?? 3, 0x7a94b8);
  ort.jeBild((t) => { k.position.set(Math.sin(t * v + ph) * 40, Math.sin(t * v * 1.7 + ph * 2) * 10, 0); });
  return { k, m };
}

function blitz(ort, s, zeiten, x0, y0, x1, y1, seed = 3) {
  const r = zufall(seed), pts = [[x0, y0]]; const n = 9;
  for (let i = 1; i < n; i++) { const u = i / n; pts.push([x0 + (x1 - x0) * u + (r() - 0.5) * 90 * (1 - u * 0.4), y0 + (y1 - y0) * u]); }
  pts.push([x1, y1]);
  const m1 = s.maler({ kontur: 0, ohneTon: true }), m2 = s.maler({ kontur: 0, ohneTon: true });
  m1.linie(pts, 22, 0xcfe4ff); m2.linie(pts, 6, 0xfffbe0);                                       // schwacher Schein + heller Kern: dünn, kein Vollbild
  m1.mesh.material.transparent = true;
  ort.jeBild((t) => { let v = 0; for (const z of zeiten) { const d = t - z; if (d >= 0 && d < 0.35) v = d < 0.08 ? 1 : (Math.floor(d * 20) % 2 ? 0.4 : 0.9); } m1.mesh.visible = m2.mesh.visible = v > 0; m1.mesh.scale.set(1, 1, 1); m2.mesh.scale.set(v, 1, 1); m1.mesh.position.x = (1 - v) * 0; });
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'meer', gew = opt.wetter === 'gewitter';
  const bz = String(opt.blitze ?? '').split(/[;,]/).map(Number).filter((n) => Number.isFinite(n) && String(opt.blitze).length);
  const asche = opt.baumAsche ?? 1e9;
  const ort = new Ort(b, { breite: 3300, hoehe: 2800, boden: 400, ton: gew ? [0x4a5a80, 0.1] : [0xd8ecff, 0.05] });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, A = { mitte: [540, 400] };
  const DU = gew ? 0x6a7a9a : 0xe8f4ff, WK = gew ? 0xb0b8c8 : WEISS, WS = gew ? 0x707890 : SCH;

  // ---- Himmel ----
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 640, 3200, gew ? [0xa8b4cc, 0x8a98b8, 0x6a7aa0, 0x4a5a88, 0x3a4878, 0x2e3a68] : [0xe8f6ff, 0xc8e8fc, 0xa8d8f8, 0x8ccaf4, 0x74bcf0, 0x5aaae8], { fuss: 3000 });
  if (!gew) { m0.flach(ellipse(2400, 2000, 190, 190, 0, 40), 0xfffbe6, { alpha: 0.2 }); m0.flach(ellipse(2400, 2000, 100, 100, 0, 40), 0xfffdf0); }
  voegel(ort, ort.schicht(2, 0.1), { n: 5, y0: 1700, y1: 2400, groesse: 26, v: 55, kontur: 2, seed: 8, farbe: gew ? 0x2a2a3a : 0x3a4a6a });
  // Wetterleuchten: ferne Wolke leuchtet kurz (nur Gewitter, Ton schwach)
  if (gew) { const w = ort.schicht(3, 0.1), mw = w.maler({ kontur: 0, ohneTon: true }); mw.flach(ellipse(700, 1900, 360, 160, 0, 30), 0xdce8ff, { alpha: 0.5 }); mw.flach(ellipse(2300, 1600, 300, 140, 0, 30), 0xdce8ff, { alpha: 0.5 }); const mm = mw.mesh; ort.jeBild((t) => { const q = mod(t, 4.3); mm.visible = q < 0.5 && Math.floor(q * 14) % 2 === 0; }); }

  // ---- Wolken in 3 Tiefen (hinten klein/blass, vorn groß) ----
  bank(ort, ort.schicht(6, 0.2), 1100, 170, 0.35, 0, { farbe: gew ? 0x8a94ac : 0xeef8ff, kontur: 2, dunst: [DU, 0.5], seed: 3, schatten: WS });
  wolkenZug(ort, ort.schicht(8, 0.25), [{ x: -300, y: 1500, b: 560, h: 120, v: 18, seed: 3 }, { x: 800, y: 1750, b: 620, h: 130, v: 24, seed: 6 }, { x: 1800, y: 1400, b: 520, h: 110, v: 16, seed: 8 }, { x: 2500, y: 1900, b: 600, h: 120, v: 20, seed: 10 }], { farbe: WK, schattenFarbe: WS, kontur: 2.5 });
  bank(ort, ort.schicht(12, 0.4), 800, 210, 0.5, 1.3, { farbe: gew ? 0xa0a8c0 : 0xf8fcff, kontur: 2.5, dunst: [DU, 0.3], seed: 4, schatten: WS });

  // ---- Himmelsinsel mit Ranke, Glocke, Bewohnern (Teil 'meer') ----
  if (teil === 'meer') {
    const sI = ort.schicht(16, 0.55), mI = sI.maler({ kontur: 3, dunst: [DU, 0.2] }), IX = 2150, IY = 780;
    mI.teil([[IX - 520, IY], [IX - 470, IY + 90], [IX - 280, IY + 150], [IX, IY + 170], [IX + 300, IY + 140], [IX + 500, IY + 70], [IX + 540, IY]], 0xd8ecf8, { kontur: 3, schatten: 10, glatt: 1 });
    huegel(mI, uneben(IY + 20, 18, 4, 1), IX - 520, IX + 540, IY, 0x7fc86a, { kontur: 3 });
    // Glocken-Turm (Goldglocke fern)
    mI.rechteck(IX - 12, IY + 20, 24, 230, 0xb48a58, { kontur: 3, schatten: 5, gleich: true });
    mI.teil([[IX - 90, IY + 250], [IX + 90, IY + 250], [IX + 60, IY + 200], [IX - 60, IY + 200]], 0xa8762c, { kontur: 3 });
    const gk = sI.knoten(), mg = sI.maler({ kontur: 3, eltern: gk });
    mg.teil([[-60, 0], [-52, 50], [-38, 82], [-48, 110], [48, 110], [38, 82], [52, 50], [60, 0], [32, -30], [-32, -30]], GOLD, { kontur: 3, glatt: 1, schatten: 10 });
    mg.rechteck(-22, 106, 44, 12, GOLD_D, { kontur: 2.4 }); mg.kreis(0, 100, 14, GOLD_D, { kontur: 2.4, n: 10 }); mg.rechteck(-6, -52, 12, 26, 0x6a4a2a, { kontur: 2 });
    mI.linie([[IX - 100, IY + 330], [IX + 100, IY + 330]], 8, 0x6a4a2a); mI.linie([[IX - 90, IY + 250], [IX - 90, IY + 330]], 8, 0x6a4a2a); mI.linie([[IX + 90, IY + 250], [IX + 90, IY + 330]], 8, 0x6a4a2a);
    gk.position.set(IX, IY + 244, 0); ort.jeBild((t) => { gk.rotation.z = Math.sin(t * 1.6) * 0.1; });
    // Kleine Häuser auf Pfählen
    for (const [dx, w] of [[-360, 130], [-190, 110], [300, 140]]) { mI.rechteck(IX + dx - w / 2, IY + 20, w, 90, 0xf4ead0, { kontur: 3, schatten: 6, gleich: true }); mI.teil([[IX + dx - w / 2 - 12, IY + 110], [IX + dx + w / 2 + 12, IY + 110], [IX + dx, IY + 190]], 0x5fa8c8, { kontur: 3 }); mI.rechteck(IX + dx - 10, IY + 20, 20, 44, 0x8a6a4a, { kontur: 2 }); }
    // Himmelsbewohner: kleine Engel mit Flügeln, fliehen hin und her
    const sE = ort.schicht(18, 0.6);
    for (let i = 0; i < 4; i++) { const k = sE.knoten(), m = sE.maler({ kontur: 1.8, eltern: k }), h = 54 + (i % 2) * 8; m.teil([[-h * 0.16, h * 0.2], [h * 0.16, h * 0.2], [h * 0.12, h * 0.72], [-h * 0.12, h * 0.72]], 0xfdfdff, { kontur: 1.8 }); m.kreis(0, h * 0.86, h * 0.13, 0xf3d4b4, { kontur: 1.8, n: 10 }); const fl = sE.maler({ kontur: 1.6, eltern: k }); fl.teil([[-h * 0.1, h * 0.55], [-h * 0.5, h * 0.9], [-h * 0.3, h * 0.45]], 0xfdfdff, { kontur: 1.6 }); fl.teil([[h * 0.1, h * 0.55], [h * 0.5, h * 0.9], [h * 0.3, h * 0.45]], 0xfdfdff, { kontur: 1.6 }); m.kreis(0, h * 1.05, h * 0.1, 0xe8b830, { kontur: 1.6, n: 10, hohl: true }); const sx = IX - 460 + i * 220; ort.jeBild((t) => { const u = mod(t * 0.2 + i * 0.27, 1), f = u < 0.5 ? u * 2 : 2 - u * 2; k.position.set(sx - 80 + f * 200, IY + 58 + Math.abs(Math.sin(t * 7 + i)) * 6, 0); k.scale.x = u < 0.5 ? 1 : -1; fl.mesh.scale.y = 0.8 + 0.4 * Math.abs(Math.sin(t * 9 + i)); }); }
  }

  // ---- Teil 'meer': Strand-Wolke, Baum (Blitz-Ziel), Ranke ----
  if (teil === 'meer') {
    const sV = ort.schicht(26, 0.85), baumHoehe = 520, BX = 800;
    bank(ort, sV, 540, 260, 0.6, 2.2, { farbe: WEISS, kontur: 3.5, seed: 9, schatten: SCH });
    const sB = ort.schicht(30, 1), mb = sB.maler({ kontur: 0 });
    mb.rechteck(X0, -420, X1 - X0, 820, WEISS, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.2, SCH); }
    for (let i = 0; i < 60; i++) { const xx = X0 + ((i * 337) % (X1 - X0)), yy = -300 + ((i * 193) % 640), w = 30 + (i * 17) % 70; mb.teil(ellipse(xx, yy, w, w * 0.26, 0, 12), mische(WEISS, SCH, 0.6), { kontur: 2 }); }
    mb.linie([[X0, 400], [X1, 400]], 4, 0x7a94b8);
    // Baum (wird bei opt.baumAsche zu Asche): intakt, dann fällt Asche, graue Stümpfe
    const kB = ort.schicht(32, 1), kBb = kB.knoten(), mBa = kB.maler({ kontur: 3.5, eltern: kBb });
    baum(mBa, BX, 400, baumHoehe, 0x4fa850, { seed: 3, kontur: 3.5, kroneB: 0.6, amp: 4 });
    const kA = kB.knoten(), mAs = kB.maler({ kontur: 3.5, eltern: kA });
    mAs.linie([[BX, 400], [BX - 4, 560], [BX + 6, 700]], [26, 12], 0x3a3a3e); mAs.linie([[BX, 560], [BX - 70, 640]], 9, 0x3a3a3e); mAs.linie([[BX + 4, 600], [BX + 66, 690]], 8, 0x3a3a3e);
    kontakt(mAs, BX + 20, 396, 120, 12, 0x6a6a72, 0.5);
    const asc = []; for (let i = 0; i < 30; i++) { const m = kB.maler({ kontur: 0, ohneTon: true }); m.kreis(0, 0, 3 + (i % 3), i % 2 ? 0x5a5a62 : 0x8a8a92, { n: 6 }); asc.push({ m: m.mesh, ph: i / 30, dx: ((i * 37) % 160) - 80 }); }
    ort.jeBild((t) => { const d = t - asche, an = d >= 0; kBb.visible = !an || d < 0.3; kA.visible = an; asc.forEach((q) => { q.m.visible = an && d < 6; if (an) { const u = Math.min(1, (d + q.ph) % 2 / 2); q.m.position.set(BX + q.dx * (0.5 + u * 0.8), 300 + (1 - u) * 420 - u * 40, 0); } }); });
    // Ranke: dicke grüne Ranke wächst von der Insel in den Himmel, wiegt
    const sR = ort.schicht(28, 0.9), mr = sR.maler({ kontur: 3.5 }), RXX = 1500, pts = []; for (let i = 0; i <= 14; i++) pts.push([RXX + Math.sin(i * 0.7) * 50, 400 + i * 130]);
    mr.wiege((x, y) => { const k = Math.max(0, (y - 400) / 1800); return [38 * k, 0, y * 0.004, 1.0]; });
    mr.linie(pts, [34, 14], RANKE); mr.linie(pts.map(([x, y]) => [x - 8, y]), [10, 4], 0x7fd06a);
    for (let i = 1; i < 14; i += 2) { mr.teil(ellipse(pts[i][0] + 50, pts[i][1], 52, 18, 0.4, 14), 0x4fb458, { kontur: 3 }); mr.teil(ellipse(pts[i + 1][0] - 52, pts[i + 1][1], 52, 18, -0.4, 14), 0x4fb458, { kontur: 3 }); }
    mr.wiege(null);
    // Muschel-Häuschen und Gras
    const sK = ort.schicht(34, 1), mk = sK.maler({ kontur: 3.5 });
    mk.teil(ellipse(2500, 420, 90, 80, 0, 20), 0xf8e0e8, { kontur: 3.5, schatten: 6 }); for (let k = 0; k < 6; k++) mk.linie([[2500, 340], [2500 - 70 + k * 28, 440]], 2.4, 0xd8a8b8);
    leute(ort, ort.schicht(36, 1), [{ x: 450, y: 404, h: 230, tun: 'stehen', hemd: 0x4a5a8a, hose: 0x2e2e36, phase: 1 }]);
    Object.assign(A, { mitte: [1000, 404], baum: [BX, 400], ast: [BX - 70, 640], glocke: [2150, 1020], ranke: [1500, 900], horizont: [540, 900], wolke_enel: [1700, 420] });
  }

  // ---- Teil 'enel': Untersicht auf die Wolke, auf der Enel sitzt ----
  if (teil === 'enel') {
    const sU = ort.schicht(18, 0.6);
    bank(ort, sU, 1300, 300, 0.45, 0.6, { farbe: gew ? 0x90a0b8 : 0xf4faff, kontur: 3, seed: 12, dunst: [DU, 0.3], schatten: WS });
    // Wolkenbauch von unten: großer, grauer Bauch, Fetzen hängen herab
    const sW = ort.schicht(28, 0.9), mW = sW.maler({ kontur: 4 }), WX = 1000, WY = 900;
    for (let x = X0 + 40; x < X1; x += 200) { const h = 120 + ((x * 7) % 100); mW.teil(ellipse(x, WY + 70 + 90 * Math.sin(x * 0.011) + 50 * Math.sin(x * 0.027 + 1) - h * 0.2, 110, h * 0.5, 0, 20), gew ? 0x98a4b8 : 0xf4faff, { kontur: 3.5 }); }
    // Halterung des Trommelrings (golden, ragt aus der Wolke), Trommel hängt, Ranke hängt herab
    const TXX = 1200; mW.linie([[TXX, WY + 80], [TXX, WY - 300]], 22, GOLD_D); mW.kreis(TXX, WY - 320, 70, GOLD, { kontur: 4, n: 28 }); mW.kreis(TXX, WY - 320, 44, 0xfff0a8, { kontur: 3, n: 24 });
    for (let i = 0; i < 8; i++) { const a = i * 0.785; mW.kreis(TXX + Math.cos(a) * 118, WY - 320 + Math.sin(a) * 118, 26, 0xf4ead0, { kontur: 3.5, n: 14 }); mW.kreis(TXX + Math.cos(a) * 118, WY - 320 + Math.sin(a) * 118, 12, GOLD, { kontur: 2.4, n: 10 }); }
    const sR = ort.schicht(30, 1), mr = sR.maler({ kontur: 3.5 }), pts = []; for (let i = 0; i <= 12; i++) pts.push([500 + Math.sin(i * 0.8) * 40, WY + 60 - i * 70]);
    mr.wiege((x, y) => { const k = Math.max(0, (WY - y) / 900); return [30 * k, 0, y * 0.004, 1.1]; }); mr.linie(pts, [30, 12], RANKE); mr.wiege(null);
    // Boden unten: Himmelblau + ferne Insel
    const sUB = ort.schicht(14, 0.4), mub = sUB.maler({ kontur: 3, dunst: [DU, 0.3] }); mub.teil(ellipse(2400, 560, 340, 90, 0, 26), 0xd8ecf8, { kontur: 3 }); huegel(mub, uneben(580, 12, 4, 1), 2100, 2700, 560, 0x7fc86a, { kontur: 3 });
    Object.assign(A, { mitte: [1000, 400], wolke_enel: [TXX, WY + 60], ast: [1500, 300], horizont: [540, 700], ranke: [500, WY] });
  }

  // ---- Teil 'arche': Deck der goldenen Arche ----
  if (teil === 'arche') {
    const sM = ort.schicht(14, 0.4); bank(ort, sM, 560, 210, 0.5, 0.9, { farbe: gew ? 0x98a2bc : 0xf4faff, kontur: 3, seed: 7, dunst: [DU, 0.25], schatten: WS });
    const sD = ort.schicht(24, 0.8), kS = sD.knoten(), mS = sD.maler({ kontur: 4.5, eltern: kS });
    // Schiffsrumpf hinter dem Deck, Mast mit goldenem Segel, Reling (Vorderseite)
    mS.teil([[X0, 400], [X1, 400], [X1, 900], [X0, 900]], GOLD, { kontur: 4.5, schatten: 18, schraffur: 40 });
    for (let x = X0; x < X1; x += 180) { mS.linie([[x, 400], [x, 900]], 3, GOLD_D); mS.kreis(x + 90, 640, 22, GOLD_D, { kontur: 3, n: 12 }); mS.kreis(x + 90, 640, 12, 0x8cc4ee, { kontur: 2, n: 10 }); }
    mS.rechteck(X0, 880, X1 - X0, 40, GOLD_D, { kontur: 4.5, schatten: 6 }); for (let x = X0; x < X1; x += 110) mS.rechteck(x, 900, 26, 150, GOLD, { kontur: 3.5 });
    mS.rechteck(X0, 1040, X1 - X0, 28, GOLD_D, { kontur: 4 });
    mS.rechteck(1200, 1060, 34, 1100, 0xb48a58, { kontur: 4 });
    const SEG = [[1234, 2050], [1900, 2000], [1860, 1500], [1234, 1380]];
    mS.teil(SEG, 0xfff4cc, { kontur: 4, schatten: 12, glatt: 0 }); mS.kreis(1560, 1720, 120, GOLD, { kontur: 4, n: 28 }); mS.kreis(1560, 1720, 60, 0xfffbe0, { kontur: 3, n: 20 });
    { const wf = fahne(mS, 1200, 2180, 220, 110, 0xe8453c, { kontur: 3.5, amp: 16 }); }
    // Propeller (4 am Rumpf, drehen)
    const sPr = ort.schicht(26, 0.82);
    for (const px of [100, 700, 1700, 2400]) { const k = sPr.knoten(), m = sPr.maler({ kontur: 3, eltern: k }); m.kreis(0, 0, 26, GOLD_D, { kontur: 3, n: 14 }); for (let a = 0; a < 4; a++) { const an = a * 1.5708; m.teil([[0, 0], [Math.cos(an - 0.22) * 140, Math.sin(an - 0.22) * 140], [Math.cos(an) * 190, Math.sin(an) * 190], [Math.cos(an + 0.22) * 140, Math.sin(an + 0.22) * 140]], 0xfff0a8, { kontur: 3, schatten: 3 }); } k.position.set(px, 650, 0); ort.jeBild((t) => { k.rotation.z = -t * 5.5; }); }
    ort.jeBild((t) => { kS.position.y = Math.sin(t * 0.8) * 6; kS.rotation.z = Math.sin(t * 0.6) * 0.004; });
    // Deckplanken
    const sB = ort.schicht(30, 1), mb = sB.maler({ kontur: 0 });
    mb.rechteck(X0, -420, X1 - X0, 820, 0xc89a64, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.3, 0x8a6a3c); for (let k = 0; k < 8; k++) mb.linie([[X0 + ((k * 331 + i * 191) % (X1 - X0)), y], [X0 + ((k * 331 + i * 191) % (X1 - X0)) + 3, y - 22 - i * 2]], 2, 0x8a6a3c); }
    mb.linie([[X0, 400], [X1, 400]], 4.5, 0x6a4a28);
    const sF = ort.schicht(34, 1), mf = sF.maler({ kontur: 3.5 }); for (const [x, w] of [[300, 120], [2000, 150]]) { mf.rechteck(x, 400, w, w * 0.9, 0xb48a58, { kontur: 3.5, schatten: 5, gleich: true }); mf.rechteck(x - 6, 400 + w * 0.9 - 6, w + 12, 14, 0x8a6a3c, { kontur: 3 }); mf.linie([[x, 400 + w * 0.45], [x + w, 400 + w * 0.45]], 2.6, 0x6a4a28); }
    // Funken steigen von den Propellern
    const fk = []; for (let i = 0; i < 14; i++) { const m = sPr.maler({ kontur: 0, ohneTon: true }); m.kreis(0, 0, 4, 0xfff0a8, { n: 6 }); fk.push({ m: m.mesh, ph: i / 14, x: 100 + ((i * 387) % 2400) }); }
    ort.jeBild((t) => fk.forEach((q) => { const u = mod(t * 0.4 + q.ph, 1); q.m.position.set(q.x + Math.sin(t * 2 + q.ph * 20) * 14, 480 + u * 360, 0); q.m.scale.setScalar(1 - u * 0.8); }));
    leute(ort, ort.schicht(36, 1), [{ x: 1400, y: 404, h: 240, tun: 'stehen', hemd: 0x4a5a8a, hose: 0x2e2e36, phase: 1 }]);
    Object.assign(A, { mitte: [900, 404], arche_deck: [900, 404], mast: [1217, 404], horizont: [540, 1200] });
  }

  // ---- Blitze (dünn), Gewitter-Regenschleier ----
  if (bz.length) blitz(ort, ort.schicht(40, 0.9), bz, 1900, 2500, 1500, teil === 'meer' ? 600 : 400, 5);
  return ort.fertig(A);
}
