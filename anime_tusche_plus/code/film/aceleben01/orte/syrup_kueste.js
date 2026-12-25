// syrup_kueste.js – Syrup-Dorf an der Küste (East Blue). Wiesengrün, weiße Häuser, graue Klippen, Meerblau, Vormittag.
// opt.teil: 'strasse' (Standard) Dorfstraße, die nach links bergab führt; Wäscheleinen, Hühner, Schafe, Dorfbewohner, Kayas Villa oben auf dem Hügel
//           'oben'    Dorf von oben gesehen (Dächer im Gefälle bis zur Bucht)
//           'strand'  Strandhang von unten: Sand, Felsen, kleine Bucht mit der Flying Lamb (lamb_deck.lammAussen) und Piratenschiff mit Klauen-Zeichen
// opt.hennenFliehen: Filmzeit, ab der die Hühner flattern (E04)
// Anker: mitte, strasse_oben, strasse_unten, villa, huehner, strand, bucht, lamb, kaya, hang, horizont
// Bewegung: Wäsche und Segel im Wind, Hühner picken/laufen, Schafe grasen, Brandung, Möwen, Wolken, Rauch, Dorfbewohner (tragen/fegen/gehen), Mühle.
import { Ort, himmel, wolkenZug, voegel, rauch, berge, huegel, wellen, baum, grasKante, bueschel, stein, fass, kiste, fahne, schattenEllipse, zufall } from './bau_ort.js';
import { giebelHaus, wimpelKette, uneben, huhn, schaf, windrad, leute, kontakt, wehen, mod, mische, dunkler, heller, R, klumpen } from './o2_hilf.js';
import { lammAussen } from './lamb_deck.js';
import { ellipse } from '../flach2d/form2d.js';

const WAND = [0xf6f1e4, 0xf2ead8, 0xeee6d4, 0xf8f4ea], DACH = [0xc8643c, 0xb8553a, 0xd07a48, 0x9a4a3a, 0x3f6a8a], LADEN = [0x4f7a6a, 0x3f5f8a, 0xc89a3a, 0x8a3f3a];
const GRUEN1 = 0x7fbf5c, GRUEN2 = 0x5fa85a, KLIPPE = 0x9a9ea4, SEE = 0x5fb0dc;
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

/** Wäscheleine mit Tüchern, die im Wind wehen. */
function waesche(ort, s, x0, y0, x1, y1, n, o = {}) {
  const sag = Math.abs(x1 - x0) * 0.05, pt = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 4 * sag * u * (1 - u)], r = zufall(o.seed ?? 4);
  const m = s.maler({ kontur: 2 }); m.linie(Array.from({ length: 21 }, (_, i) => pt(i / 20)), 2.5, 0x3a2e28);
  const cols = [0xf8f4ea, 0xd8453c, 0x3f6a8a, 0xe8b84a, 0xf0e8d8, 0x4f7a6a];
  for (let i = 0; i < n; i++) {
    const [px, py] = pt((i + 0.5) / n), w = 30 + r() * 30, h = 44 + r() * 50, mt = s.maler({ kontur: 2 });
    mt.wiege((xx, yy) => [7 * Math.max(0, (py - yy) / h), 0, i * 1.7 + (o.phase ?? 0), 2.1]);
    mt.teil([[px - w / 2, py], [px + w / 2, py], [px + w / 2 - 2, py - h], [px - w / 2 + 2, py - h]], cols[Math.floor(r() * cols.length)], { kontur: 2, schatten: 3, schraffur: false });
  }
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'strasse', rz = zufall(77);
  const ort = new Ort(b, { breite: 3300, hoehe: 2800, boden: 400, ton: [0xf8e6c0, 0.04] });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, DU = 0xdcecf0, A = { mitte: [540, 400] };

  // ---- Himmel, Wolken, Möwen ----
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 640, 3000, [0xf6f4e2, 0xe0f0f0, 0xc4e4f4, 0xa4d4f0, 0x86c2ea, 0x72b2e4]);
  m0.flach(ellipse(2300, 1480, 130, 130, 0, 40), 0xfffbe6, { alpha: 0.2 }); m0.flach(ellipse(2300, 1480, 70, 70, 0, 40), 0xfffcea);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -600, y: 1700, b: 520, h: 130, v: 16, seed: 3 }, { x: 300, y: 1330, b: 540, h: 120, v: 20, seed: 6 }, { x: 1100, y: 1880, b: 460, h: 110, v: 13, seed: 8 }, { x: 1800, y: 1560, b: 500, h: 120, v: 22, seed: 10 }, { x: 2400, y: 1200, b: 400, h: 80, v: 17, seed: 12 }], { farbe: 0xffffff, schattenFarbe: 0xd2e4f2, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 7, y0: 950, y1: 1700, groesse: 24, v: 70, kontur: 2, seed: 14 });

  // ---- Meer und Klippen (hinten) ----
  const sm = ort.schicht(8, 0.18), mm = sm.maler({ kontur: 2.5, dunst: [DU, 0.35] });
  mm.rechteck(X0, 370, X1 - X0, 430, SEE, { kontur: 0 });
  berge(mm, X0, X1, 800, 70, 0x8fb8b4, { seed: 4, n: 5, tief: 60, kontur: 2 });
  wellen(sm.maler({ kontur: 2.5, dunst: [DU, 0.3] }), X0, X1, 700, 0x58a8d8, { amp: 8, len: 160, yU: 440, freq: 1.5, seed: 2 });
  wellen(sm.maler({ kontur: 3, dunst: [DU, 0.2] }), X0, X1, 600, 0x4a98cc, { amp: 12, len: 220, yU: 440, versatz: 80, freq: 1.2, phase: 2, seed: 3 });
  const sCl = ort.schicht(10, 0.3), mcl = sCl.maler({ kontur: 3, dunst: [DU, 0.2] });
  for (const [x, w, h] of [[-300, 360, 260], [1900, 420, 300], [2500, 300, 200]]) mcl.teil([[x, 480], [x + w * 0.1, 480 + h * 0.6], [x + w * 0.35, 480 + h], [x + w * 0.7, 480 + h * 0.8], [x + w, 480 + h * 0.3], [x + w + 40, 480]], KLIPPE, { kontur: 3, schatten: 10, schraffur: 18 });
  // Brandung (Schaum läuft am Ufer auf und ab)
  const sBr = ort.schicht(12, 0.35), mbr = sBr.maler({ kontur: 2 });
  for (let i = 0; i < 16; i++) mbr.linie([[X0 + i * 240 + 40, 470 + (i % 3) * 14], [X0 + i * 240 + 150, 470 + (i % 3) * 14]], 5, 0xffffff);
  ort.jeBild((t) => { mbr.mesh.position.set(Math.sin(t * 1.3) * 14, Math.sin(t * 0.9) * 5, 0); });

  const kam = [];
  if (teil === 'strasse') {
    // ---- Hügel mit Wiese und weißen Häusern, gestaffelt (hinten höher) ----
    const hoehe = teil === 'oben' ? 300 : 0;
    const hgel = (p, y0, amp, seed) => uneben(y0, amp, seed, p);
    const sH1 = ort.schicht(14, 0.4), mH1 = sH1.maler({ kontur: 3, dunst: [DU, 0.35] });
    const f1 = hgel(1, 620 + hoehe * 0.3, 70, 5); huegel(mH1, f1, X0, X1, 440, mische(GRUEN1, 0xa0d0b0, 0.4), { kontur: 3 });
    for (let x = X0 + 100; x < X1; x += 180 + rz() * 140) { const y = f1(x); const e = giebelHaus(mH1, x, y - 6, 110 + rz() * 40, 110 + rz() * 40, { wand: pick(rz, WAND), dach: pick(rz, DACH), laeden: pick(rz, LADEN), tuer: 0.2, kamin: 0.4, kontur: 2.5, seed: x, dachH: 60 }); if (e.kamin) kam.push([e.kamin, sH1]); }
    for (let x = X0; x < X1; x += 90 + rz() * 80) baum(mH1, x, f1(x) - 4, 100 + rz() * 60, mische(GRUEN2, 0xa0d0b0, 0.3), { seed: Math.round(x), kontur: 2.5, kroneB: 0.4, amp: 4 });
    // Kayas Villa auf dem höchsten Hügel (rechts)
    const sV = ort.schicht(16, 0.5), mV = sV.maler({ kontur: 3.5, dunst: [DU, 0.25] });
    const VX = 2250, fV = hgel(1, 760 + hoehe * 0.4, 50, 9); huegel(mV, fV, VX - 700, X1, 440, GRUEN1, { kontur: 3.5 });
    const VY = fV(VX);
    giebelHaus(mV, VX, VY - 6, 420, 260, { wand: 0xfaf6ec, dach: 0x3f6a8a, laeden: 0x4f7a6a, tuer: 0, fenster: [-0.7, -0.4, 0.4, 0.7], stock: 2, kamin: -0.6, kontur: 3.5, seed: 3, dachH: 140, balkon: 0 });
    mV.rechteck(VX - 260, VY - 8, 520, 40, GRUEN2, { kontur: 0 }); for (let i = 0; i < 12; i++) mV.linie([[VX - 250 + i * 46, VY + 20], [VX - 250 + i * 46, VY + 70]], 4, 0xfaf6ec);
    mV.linie([[VX - 270, VY + 70], [VX + 270, VY + 70]], 6, 0xfaf6ec);
    kam.push([[VX - 0.6 * 420 * 0.28, VY + 260], sV]);
    // Mühle auf dem linken Hügel
    const sMu = ort.schicht(15, 0.45), mMu = sMu.maler({ kontur: 3, dunst: [DU, 0.3] }), MXX = -520, MYY = f1(MXX);
    mMu.teil([[MXX - 60, MYY], [MXX + 60, MYY], [MXX + 38, MYY + 190], [MXX - 38, MYY + 190]], 0xf2ead8, { kontur: 3, schatten: 6 }); mMu.teil([[MXX - 48, MYY + 186], [MXX + 48, MYY + 186], [MXX, MYY + 260]], 0xc8643c, { kontur: 3, schatten: 4 });
    mMu.rechteck(MXX - 14, MYY, 28, 56, 0x7a5a42, { kontur: 2.5 });
    windrad(ort, sMu, MXX, MYY + 200, 120, { blaetter: 4, v: 0.7, farben: [0xf2efe4, 0xd9a63c], kontur: 3, dunst: [DU, 0.3] });
    // Häuserreihe hinter der Straße
    const sD = ort.schicht(26, 0.8), mD = sD.maler({ kontur: 4 });
    const f2 = hgel(1, 520, 18, 21);
    huegel(mD, f2, X0, X1, 400, GRUEN1, { kontur: 4 });
    let x = X0 + 30;
    while (x < X1) {
      const bw = 190 + rz() * 130, h = 190 + rz() * 130, y = f2(x + bw / 2) - 10;
      const e = giebelHaus(mD, x + bw / 2, y, bw, h, { wand: pick(rz, WAND), dach: pick(rz, DACH), laeden: rz() > 0.2 ? pick(rz, LADEN) : null, tuer: rz() > 0.4 ? (rz() - 0.5) * 1.2 : null, kamin: (rz() - 0.5) * 1.4, kontur: 4, seed: Math.round(x), blumen: rz() > 0.5 ? [0xd0453c, 0xe8b84a, 0xf0e8d8] : undefined, stock: h > 270 ? 2 : 1, stein: rz() > 0.85, dachH: 90 + rz() * 60, vordach: rz() > 0.7 ? 0xb04a40 : undefined });
      if (e.kamin) kam.push([e.kamin, sD]);
      x += bw + 20 + rz() * 60;
      if (rz() > 0.6) { baum(mD, x - 20, f2(x) - 4, 160 + rz() * 80, GRUEN2, { seed: Math.round(x), kontur: 4, kroneB: 0.4, amp: 5, frucht: rz() > 0.5 ? 0xf5a03a : undefined }); x += 80; }
    }
    waesche(ort, sD, -200, 760, 100, 790, 7, { seed: 3 }); waesche(ort, sD, 1200, 740, 1560, 770, 8, { seed: 8, phase: 2 });
    for (const [xx, n] of [[200, 3], [1020, 3], [1900, 4]]) schaf(ort, sD, xx, f2(xx) + 2, 100, { weg: 90, phase: n });
    kam.slice(0, 8).forEach(([k, s], i) => rauch(ort, s, k[0], k[1], { groesse: 0.5 + 0.15 * (i % 3), hoehe: 180, drift: 55, dauer: 6 + i * 0.7, n: 3 }));
    // Straße (flach, bergab nach links angedeutet durch Querstufen) + Vordergrund
    const sB = ort.schicht(30, 1), mb = sB.maler({ kontur: 0 });
    mb.rechteck(X0, -420, X1 - X0, 820, 0xd8c498, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.2, 0xb8a070); }
    for (let i = 0; i < 80; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 680, w = 16 + rz() * 40; mb.teil(ellipse(xx, yy, w, w * 0.32, 0, 10), mische(0xd8c498, rz() > 0.5 ? 0xffffff : 0x6a5a40, 0.12), { kontur: 1.8 }); }
    for (let xx = X0 + 40; xx < X1; xx += 300) { for (let k = 0; k < 7; k++) mb.linie([[xx + k * 28, 392], [xx + k * 28 - 6, 360 - (k % 3) * 8]], 2.5, 0x5a7a3a); }
    mb.linie([[X0, 400], [X1, 400]], 4, 0x6a5a40);
    grasKante(sB.maler({ kontur: 3 }), () => 404, X0, X1, GRUEN2, { seed: 4, h: 34 });
    // Leben auf der Straße
    const sL = ort.schicht(40, 1);
    huhn(ort, sL, 500, 392, 56, { weg: 110, phase: 0, flieht: opt.hennenFliehen }); huhn(ort, sL, 620, 386, 52, { weg: 90, phase: 2, farbe: 0xb46a3c, flieht: opt.hennenFliehen }); huhn(ort, sL, 410, 380, 50, { weg: 80, phase: 4, farbe: 0xf0e6d0, flieht: opt.hennenFliehen });
    huhn(ort, sL, 1500, 390, 54, { weg: 120, phase: 1.5, farbe: 0x8a5a3a }); huhn(ort, sL, 1620, 384, 52, { weg: 70, phase: 3 });
    schaf(ort, sL, 1100, 388, 120, { weg: 200, phase: 1 }); schaf(ort, sL, 1260, 380, 110, { weg: 150, phase: 4 });
    leute(ort, sL, [
      { x: 1750, y: 400, h: 250, tun: 'gehen', weg: 300, hemd: 0x4f7a6a, hose: 0x5a4636, phase: 0.5, werkzeug: 0xc8a45a }, { x: 250, y: 396, h: 240, tun: 'fegen', werkzeug: 0xc8a45a, hemd: 0xc89a3a, hose: 0x3d4660, phase: 1 },
      { x: 2100, y: 404, h: 230, tun: 'stehen', hemd: 0xd8453c, hose: 0x3d4660, phase: 2, hut: 0xc8a45a }, { x: 880, y: 408, h: 220, tun: 'gehen', weg: 260, hemd: 0x8a3f6a, hose: 0x2e2e36, phase: 3 },
    ]);
    // Fässer, Zaun vorn
    const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 4 });
    fass(mv, -250, -180, 170, 220, {}); kiste(mv, 1400, -190, 160, 150, {}); fass(mv, 1580, -200, 150, 200, { holz: 0x8a6444 });
    for (let xx = 700; xx < 1100; xx += 80) { mv.rechteck(xx - 8, -230, 16, 150, 0xc8a070, { kontur: 3.5 }); } mv.rechteck(690, -150, 420, 16, 0xb48656, { kontur: 3.5 }); mv.rechteck(690, -210, 420, 16, 0xb48656, { kontur: 3.5 });
    wehen(ort, ort.schicht(86, 1.1), { n: 3, y: 100, streu: 300, farbe: 0xfff3df, v: 50, ohneTon: true });
    Object.assign(A, { strasse_oben: [1500, 400], strasse_unten: [250, 400], villa: [VX, VY], huehner: [520, 392], horizont: [540, 880], kaya: [VX, VY + 20] });
  }

  if (teil === 'oben') {
    // Dorf von oben: Terrassen stufen sich von der Villa (oben rechts) hinunter bis zur Bucht (unten); Dächer groß, Gassen als Treppen
    const terr = [[1500, 1.0, 0.45, 20], [1150, 1.15, 0.62, 21], [800, 1.3, 0.8, 22], [450, 1.5, 1.0, 23]];
    terr.forEach(([yb, sk, par, sd], ti) => {
      const s = ort.schicht(14 + ti * 4, par), m = s.maler({ kontur: 3 + ti * 0.4, dunst: [DU, 0.3 - ti * 0.07] }), r = zufall(sd);
      const f = uneben(yb, 20, sd, 1); huegel(m, f, X0, X1, yb - 260 * sk, ti % 2 ? GRUEN1 : GRUEN2, { kontur: 3 + ti * 0.4 });
      let x = X0 + 30;
      while (x < X1) {
        const bw = (150 + r() * 110) * sk, h = (110 + r() * 80) * sk, y = f(x + bw / 2) - 8 * sk;
        const e = giebelHaus(m, x + bw / 2, y - h * 0.15, bw, h, { wand: pick(r, WAND), dach: pick(r, DACH), laeden: r() > 0.3 ? pick(r, LADEN) : null, tuer: r() > 0.5 ? (r() - 0.5) : null, kamin: (r() - 0.5) * 1.2, kontur: 3 + ti * 0.4, seed: Math.round(x), dachH: h * 0.55, blumen: r() > 0.7 ? [0xd0453c, 0xe8b84a, 0xf0e8d8] : undefined });
        if (e.kamin && r() > 0.5) kam.push([e.kamin, s]);
        x += bw + (20 + r() * 70) * sk;
        if (r() > 0.55) { baum(m, x - 20, f(x) - 4, (150 + r() * 70) * sk, GRUEN2, { seed: Math.round(x), kontur: 3, kroneB: 0.4, amp: 5, frucht: r() > 0.5 ? 0xf5a03a : undefined }); x += 80 * sk; }
      }
      // Treppengassen
      const mg = s.maler({ kontur: 2.5 }); for (let gx = X0 + 200 + ti * 120; gx < X1; gx += 700) { for (let k = 0; k < 6; k++) mg.rechteck(gx + k * 6, yb - 250 * sk + k * 40 * sk, 80 - k * 4, 14 * sk, 0xd8c498, { kontur: 2 }); }
    });
    const sw = ort.schicht(40, 1.0), mw2 = sw.maler({ kontur: 4 });
    waesche(ort, sw, 100, 560, 700, 610, 9, { seed: 11 }); waesche(ort, sw, 1400, 620, 2000, 570, 9, { seed: 13, phase: 2 });
    // Steg unten an der Bucht mit Booten
    mw2.rechteck(X0, 0, X1 - X0, 260, SEE, { kontur: 0 }); wellen(sw.maler({ kontur: 3 }), X0, X1, 250, 0x4a98cc, { amp: 10, len: 200, yU: 0, freq: 1.3, seed: 3 });
    mw2.rechteck(820, 200, 380, 40, 0xc8a070, { kontur: 4 }); for (let k = 0; k < 6; k++) mw2.linie([[840 + k * 64, 200], [840 + k * 64, 240]], 2.5, 0x9a7450);
    leute(ort, sw, [{ x: 1000, y: 242, h: 130, tun: 'gehen', weg: 120, hemd: 0x4f7a6a, hose: 0x5a4636, phase: 1 }]);
    kam.slice(0, 8).forEach(([k, s], i) => rauch(ort, s, k[0], k[1], { groesse: 0.5 + 0.15 * (i % 3), hoehe: 180, drift: 55, dauer: 6 + i * 0.7, n: 3 }));
    schaf(ort, ort.schicht(30, 0.9), 1700, 1180, 90, { weg: 100, phase: 2 });
    huhn(ort, ort.schicht(30, 0.9), 300, 800, 50, { weg: 100, phase: 1 }); huhn(ort, ort.schicht(30, 0.9), 420, 800, 48, { weg: 80, phase: 3 });
    Object.assign(A, { mitte: [900, 800], strasse_oben: [1500, 1150], strasse_unten: [450, 450], villa: [2250, 1700], horizont: [540, 1100] });
  }

  if (teil === 'strand') {
    // ---- Bucht: Lamm im Wasser, Piratenschiff, Felsen, Sandhang ----
    const sl = ort.schicht(18, 0.55);
    lammAussen(ort, sl, 950, 620, 0.55, { phase: 0 });
    // schwarzes Piratenschiff mit Klauen-Zeichen (kein Gesicht): Rumpf, zwei Masten, schwarzes Segel
    const sp = ort.schicht(14, 0.4), kP = sp.knoten(); kP.position.set(1900, 590, 0); const mp = sp.maler({ kontur: 3.5, eltern: kP, dunst: [DU, 0.2] });
    mp.teil([[-300, 100], [-280, 20], [300, 20], [340, 120], [220, 0], [-200, -40]], 0x2e2e36, { kontur: 3.5, schatten: 6 }); mp.teil([[-300, 100], [340, 120], [300, 40], [-280, 40]], 0x3a3a44, { kontur: 3, schatten: 4 });
    for (const mx of [-120, 100]) { mp.rechteck(mx - 8, 20, 16, 360, 0x4a3a30, { kontur: 3 }); mp.teil([[mx - 110, 330], [mx + 110, 330], [mx + 100, 120], [mx - 100, 120]], 0x2e2e36, { kontur: 3.5, schatten: 6 }); }
    mp.linie([[100, 190], [60, 130]], 4, 0xf0e8d8); mp.linie([[100, 190], [100, 120]], 4, 0xf0e8d8); mp.linie([[100, 190], [140, 130]], 4, 0xf0e8d8);   // drei Kratzer als Klauenzeichen
    const wp = fahne(mp, 100, 390, 90, 50, 0x15121a, { kontur: 3, amp: 9 }); mp.wiege(wp); mp.kreis(130, 366, 8, 0xf0e8d8, { n: 8 }); mp.wiege(null);
    ort.jeBild((t) => { kP.rotation.z = Math.sin(t * 0.7 + 1) * 0.02; kP.position.y = 590 + Math.sin(t * 0.8) * 6; });
    // Felsen im Wasser
    const sF = ort.schicht(22, 0.7), mF = sF.maler({ kontur: 4 });
    for (const [x, w, h] of [[-100, 200, 130], [1500, 260, 170], [2650, 220, 120]]) { mF.teil([[x, 400], [x + w * 0.1, 400 + h * 0.7], [x + w * 0.4, 400 + h], [x + w * 0.8, 400 + h * 0.6], [x + w, 400]], KLIPPE, { kontur: 4, schatten: 10, schraffur: 20 }); }
    wellen(sF.maler({ kontur: 3 }), X0, X1, 430, 0x58a8d8, { amp: 8, len: 130, yU: 380, freq: 1.5, seed: 12 });
    // Strandhang (Sand) mit Brandung am oberen Rand, Gras und Dünengras vorn
    const sS = ort.schicht(30, 1), mS = sS.maler({ kontur: 0 });
    const f = uneben(380, 22, 14, 1.2);
    huegel(mS, f, X0, X1, -420, 0xecd8a8, { kontur: 4 });
    for (let i = 0; i < 70; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 650, w = 10 + rz() * 30; mS.teil(ellipse(xx, yy, w, w * 0.3, 0, 10), mische(0xecd8a8, rz() > 0.5 ? 0xffffff : 0x8a7a50, 0.12), { kontur: 1.6 }); }
    for (let i = 0; i < 10; i++) { const xx = X0 + i * 330 + rz() * 100; { const w = 40 + rz() * 60; stein(mS, xx, 100 - rz() * 260, w, w * 0.6, 0x9a9ea4, { kontur: 3.5 }); } }
    for (let i = 0; i < 18; i++) { const xx = X0 + rz() * (X1 - X0), yy = f(xx) - 40 - rz() * 340; mS.linie([[xx, yy], [xx - 14, yy + 26]], 3, 0xa8b86a); mS.linie([[xx, yy], [xx + 12, yy + 28]], 3, 0xa8b86a); mS.linie([[xx, yy], [xx, yy + 34]], 3, 0x8aa05a); }
    mS.linie(Array.from({ length: 160 }, (_, i) => [X0 + i * 24, f(X0 + i * 24)]), 5, 0xffffff); mS.linie(Array.from({ length: 160 }, (_, i) => [X0 + i * 24, f(X0 + i * 24) - 8]), 3, 0xb8dcf0);
    const sB = ort.schicht(34, 1), mB = sB.maler({ kontur: 3.5 });
    kiste(mB, 300, 380, 150, 130, {}); fass(mB, 450, 372, 120, 170, {});
    mB.linie([[1300, 250], [1300, 360]], 6, 0x3a2e28); mB.teil([[1300, 360], [1390, 330], [1300, 300]], 0xf0e8d8, { kontur: 3 });
    leute(ort, sB, [{ x: 1600, y: 372, h: 230, tun: 'gehen', weg: 400, hemd: 0x3f6a8a, hose: 0x5a4636, phase: 0.8 }, { x: 760, y: 378, h: 220, tun: 'stehen', hemd: 0xe8b84a, hose: 0x3d4660, phase: 2 }]);
    voegel(ort, ort.schicht(36, 0.6), { n: 4, y0: 600, y1: 1000, groesse: 30, v: 50, kontur: 2, seed: 3 });
    Object.assign(A, { strand: [450, 340], bucht: [1000, 440], lamb: [950, 620], hang: [700, 300], kaya: [1500, 350], horizont: [540, 800] });
  }
  return ort.fertig(A);
}
