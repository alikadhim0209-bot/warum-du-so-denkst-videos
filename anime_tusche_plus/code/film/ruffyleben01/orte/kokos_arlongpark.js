// kokos_arlongpark.js – Kokos-Dorf und Arlong Park (East Blue). Mandarinen-Orange, Blattgrün, Staubgelb; Arlong Park rot/Stein, Becken türkis.
// opt.zeit: 'tag' (Standard, Mittag) | 'abend' (Rückblende: rotes Abendlicht, Silhouetten) | 'kerze' (nur Kartenzimmer: Kerzenlicht)
// opt.teil: 'dorf'    Dorf weit: Mandarinenhaine, Windräder, Häuser, Staub, Arlong Park fern auf dem Hügel
//           'park'    Parktor mit Becken (Wasser bewegt sich), Arlongs Steinstuhl, Mauer mit Zackenkrone
//           'karten'  Kartenzimmer: Regalgang bis zur Decke voller Karten-Rollen, Kerzen, Tisch, Fenster; Karten flattern
//           'strasse' Dorfstraße tief gesehen (Kamera niedrig): Zaun, Häuser, Mandarinenbäume, Geldkiste unter dem Mandarinenbaum
//           'turm'    Arlong-Park-Turm von unten, 3 Stockwerke; opt.einsturz = [t1, t2, t3] (Filmzeit, in der Stockwerk 3, 2, 1 einstürzen; Trümmer bleiben liegen,
//                     danach flattern Karten aus den Fenstern)
// Anker: mitte, tor, becken, stuhl, mandarinenbaum, geldkiste, turm, regal, tisch, fenster, strasse, horizont
// Bewegung: Windräder, Mandarinenblätter, Staub, Beckenwasser, Dorfbewohner/Fischmenschen (mit Rolle), Fahnen, Kerzenflammen, flatternde Karten, Staub bei Einsturz.
import { Ort, himmel, wolkenZug, voegel, rauch, berge, huegel, wellen, baum, grasKante, fass, kiste, fahne, schrift, zufall, stein } from './bau_ort.js';
import { giebelHaus, zelt, windrad, laterne, fackel, leute, kontakt, wehen, uneben, mod, mische, dunkler, heller, R } from './o2_hilf.js';
import { ellipse } from '../flach2d/form2d.js';

const MANDA = 0xf5a03a, LAUB = 0x5fa85a, STAUB = 0xe6cf98, STEIN = 0xb8aea0, ROTP = 0xb04a40;
const WAENDE = [0xf2e4c4, 0xe8d2a6, 0xf0dcc0, 0xe0c898], DAECHER = [0xc2693f, 0xa8553a, 0xcf7a4c, 0x8a5a3a];
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

function mandarinenBaum(m, x, y, h, sd) { baum(m, x, y, h, LAUB, { seed: sd, kontur: 3, frucht: MANDA, kroneB: 0.42, amp: 6, dick: 0.05 }); }

/** Arlong-Park-Turm: 3 Stockwerke (Stein, rote Bänder), Fenster, Dach, Fahne. Gibt die Stockwerk-Knoten zurück. */
function turmBauen(ort, s, x, y, bw, fh, opt) {
  const kn = [0, 1, 2].map(() => { const k = s.knoten(); k.position.set(0, 0, 0); return k; });
  const et = (i) => {
    const m = s.maler({ kontur: 4.5, eltern: kn[i] }), y0 = y + i * fh, w = bw * (1 - i * 0.08);
    m.rechteck(x - w / 2, y0, w, fh, i % 2 ? 0xc4baa8 : STEIN, { schatten: 10, gleich: true, schraffur: 40 });
    for (let k = 1; k < 5; k++) m.linie([[x - w / 2 + 4, y0 + (fh * k) / 5], [x + w / 2 - 4, y0 + (fh * k) / 5]], 1.8, 0x8a8070);
    for (let k = 0; k < 6; k++) m.linie([[x - w / 2 + 20 + k * (w - 40) / 5 + (k % 2) * 10, y0 + 6], [x - w / 2 + 20 + k * (w - 40) / 5 + (k % 2) * 10, y0 + fh * 0.3]], 1.6, 0x8a8070);
    m.rechteck(x - w / 2 - 8, y0 + fh - 26, w + 16, 26, ROTP, { kontur: 4, schatten: 4, gleich: true });
    for (let k = 0; k < 7; k++) m.teil([[x - w / 2 - 8 + k * (w + 16) / 7, y0 + fh], [x - w / 2 - 8 + (k + 1) * (w + 16) / 7, y0 + fh], [x - w / 2 - 8 + (k + 0.5) * (w + 16) / 7, y0 + fh + 28]], 0xf8f4ea, { kontur: 2.6 });   // Zackenkante
    for (const dx of [-0.26, 0.26]) { m.teil([[x + dx * w - 36, y0 + fh * 0.28], [x + dx * w + 36, y0 + fh * 0.28], [x + dx * w + 36, y0 + fh * 0.7], [x + dx * w, y0 + fh * 0.84], [x + dx * w - 36, y0 + fh * 0.7]], 0x2a2420, { glatt: 1, kontur: 3.5 }); m.linie([[x + dx * w, y0 + fh * 0.28], [x + dx * w, y0 + fh * 0.84]], 3, 0x8a6a4a); }
    if (i === 0) { m.rechteck(x - 50, y0, 100, fh * 0.5, 0x5a3c2a, { kontur: 4, schatten: 6, gleich: true }); m.linie([[x, y0 + 4], [x, y0 + fh * 0.5 - 4]], 3, 0x2a2420); m.kreis(x + 26, y0 + fh * 0.25, 6, 0xe8c45a, { kontur: 2, n: 8 }); }
  };
  [0, 1, 2].forEach(et);
  const md = s.maler({ kontur: 4.5, eltern: kn[2] }), yt = y + 3 * fh - fh * 0.0;
  md.teil([[x - bw * 0.52, yt + 26], [x + bw * 0.52, yt + 26], [x + bw * 0.1, yt + fh * 0.7], [x - bw * 0.1, yt + fh * 0.7]], 0x8f2c32, { kontur: 4.5, schatten: 8 });
  md.linie([[x, yt + fh * 0.7], [x, yt + fh * 0.7 + 90]], 6, 0x3a2e28);
  const wf = fahne(md, x + 4, yt + fh * 0.7 + 88, 110, 64, 0x15121a, { kontur: 3.5, amp: 11, freq: 3.4 }); md.wiege(wf); md.kreis(x + 56, yt + fh * 0.7 + 54, 10, 0xfdfaf2, { n: 10 }); md.wiege(null);
  return { kn, fh };
}

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'dorf', zeit = opt.zeit ?? 'tag', abend = zeit === 'abend', kerze = zeit === 'kerze', rz = zufall(88);
  const ort = new Ort(b, { breite: 3300, hoehe: 2800, boden: 400, ton: abend ? [0xe8603c, 0.2] : kerze ? [0xffa040, 0.18] : [0xf6e0a8, 0.04] });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, DU = abend ? 0xe8a070 : 0xe8e4cc, A = { mitte: [540, 400] };
  const A_ = (tag, ab) => (abend ? ab : tag);
  const HIM = abend ? [0xffd8a0, 0xf8a870, 0xe8786a, 0xb85a78, 0x6a4a7a, 0x3a3866] : [0xf6f0d8, 0xe4eed8, 0xc6e4ec, 0xa8d6f0, 0x8ac4ea, 0x74b4e4];

  if (teil === 'karten') return kartenZimmer(ort, b, opt, kerze, X0, X1);

  // ---- Himmel, Wolken, Vögel ----
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 300, X1 + 300, 640, 3000, HIM);
  const sunY = abend ? 760 : 1700, sunX = abend ? 2600 : 600;
  m0.flach(ellipse(sunX, sunY, abend ? 240 : 150, abend ? 240 : 150, 0, 40), abend ? 0xffd070 : 0xfffbe6, { alpha: 0.2 }); m0.flach(ellipse(sunX, sunY, abend ? 130 : 70, abend ? 130 : 70, 0, 40), abend ? 0xffe4a0 : 0xfffcea);
  wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -500, y: 1800, b: 520, h: 130, v: 14, seed: 3 }, { x: 400, y: 1400, b: 540, h: 120, v: 19, seed: 6 }, { x: 1200, y: 2000, b: 460, h: 110, v: 12, seed: 8 }, { x: 1900, y: 1600, b: 500, h: 120, v: 21, seed: 10 }, { x: 2500, y: 1250, b: 400, h: 80, v: 16, seed: 12 }], { farbe: abend ? 0xf8c0a0 : 0xffffff, schattenFarbe: abend ? 0xc07080 : 0xd2e4f2, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 6, y0: 1000, y1: 1700, groesse: 24, v: 70, kontur: 2, seed: 14, farbe: abend ? 0x3a2a3a : undefined });
  // ---- ferne Berge und Arlong Park auf dem Hügel ----
  const sb = ort.schicht(8, 0.18), mb = sb.maler({ kontur: 2.5, dunst: [DU, 0.45] });
  berge(mb, X0, X1, 760, 170, abend ? 0x7a5a70 : 0x9ab0a0, { seed: 5, n: 9, tief: 400, kontur: 2 });
  const sf = ort.schicht(12, 0.32), mf = sf.maler({ kontur: 3, dunst: [DU, 0.3] }), fH = uneben(560, 50, 9, 1.2);
  huegel(mf, fH, X0, X1, 400, abend ? 0x8a6a50 : mische(0xb8c070, 0xa0d0b0, 0.3), { kontur: 3 });
  const PX = 1900, PYY = fH(PX);                                                 // Arlong Park fern: Mauer, Turm, rote Dächer
  mf.rechteck(PX - 380, PYY - 6, 760, 150, abend ? 0x7a4a48 : STEIN, { kontur: 3, schatten: 8, gleich: true });
  for (let k = 0; k < 14; k++) mf.teil([[PX - 380 + k * 54, PYY + 144], [PX - 380 + (k + 1) * 54, PYY + 144], [PX - 380 + (k + 0.5) * 54, PYY + 176]], abend ? 0x5a3a3c : 0xf8f4ea, { kontur: 2.4 });
  mf.rechteck(PX - 110, PYY + 144, 220, 230, abend ? 0x8a4a48 : 0xc4baa8, { kontur: 3, schatten: 8, gleich: true }); mf.teil([[PX - 130, PYY + 370], [PX + 130, PYY + 370], [PX + 20, PYY + 470], [PX - 20, PYY + 470]], abend ? 0x6a2a30 : 0x8f2c32, { kontur: 3, schatten: 6 });
  for (const dx of [-60, 60]) mf.rechteck(dx + PX - 12, PYY + 220, 24, 70, 0x2a2420, { kontur: 2.5 });
  mf.linie([[PX, PYY + 470], [PX, PYY + 540]], 4, 0x3a2e28); { const w = fahne(mf, PX + 2, PYY + 538, 80, 46, 0x15121a, { kontur: 3, amp: 8 }); }
  for (const [x, w] of [[PX - 520, 160], [PX + 520, 200]]) { mf.rechteck(x - w / 2, PYY - 4, w, 80, abend ? 0x8a5a50 : 0xc8a888, { kontur: 3 }); mf.teil([[x - w / 2 - 10, PYY + 76], [x + w / 2 + 10, PYY + 76], [x, PYY + 130]], abend ? 0x6a3a34 : 0xa8553a, { kontur: 3 }); }

  // Mandarinenhaine (mittlere Tiefe)
  const sm = ort.schicht(18, 0.5), mm = sm.maler({ kontur: 3, dunst: [DU, 0.22] }), fM = uneben(500, 24, 3, 1);
  huegel(mm, fM, X0, X1, 400, abend ? 0x7a6a40 : 0x92b85c, { kontur: 3 });
  for (let x = X0 + 30; x < X1; x += 110 + rz() * 90) mandarinenBaum(mm, x, fM(x) - 6, 120 + rz() * 70, Math.round(x));
  // Dorfhäuser in zwei Reihen
  const haeuser = (ebene, par, yBase, h0, h1, seed, dunst, kw) => {
    const s = ort.schicht(ebene, par), m = s.maler({ kontur: kw, dunst: [DU, dunst] }), r = zufall(seed); let x = X0 + 20; const kam = [];
    while (x < X1) { const bw = 150 + r() * 120, h = h0 + r() * (h1 - h0); const e = giebelHaus(m, x + bw / 2, yBase + (r() - 0.5) * 16, bw, h, { wand: pick(r, WAENDE), dach: pick(r, DAECHER), laeden: r() > 0.3 ? 0x4f7a6a : null, tuer: r() > 0.4 ? (r() - 0.5) : null, kamin: (r() - 0.5) * 1.2, kontur: kw, seed: Math.round(x), blumen: r() > 0.6 ? [0xd0453c, MANDA, 0xf0e8d8] : undefined, dachH: 70 + r() * 40, stein: r() > 0.85 }); if (e.kamin) kam.push(e.kamin); x += bw + 40 + r() * 140; if (r() > 0.5) { mandarinenBaum(m, x - 30, yBase - 6, 140 + r() * 60, Math.round(x)); x += 70; } }
    kam.slice(0, 4).forEach((k, i) => rauch(ort, s, k[0], k[1], { groesse: 0.5, hoehe: 170, drift: 50, dauer: 6 + i, n: 3 }));
    return s;
  };
  if (teil === 'dorf' || teil === 'strasse') haeuser(22, 0.6, 455, 120, 200, 4, 0.14, 3);
  // Windräder (drehen sich) auf Pfählen in den Feldern
  const swr = ort.schicht(20, 0.55);
  for (const [x, y, r, v] of [[300, 560, 90, 1.2], [1100, 590, 110, 0.9], [2300, 570, 100, 1.4]]) windrad(ort, swr, x, y + 210, r, { blaetter: 6, v, pfahl: 220, farben: [0xf2efe4, MANDA], kontur: 3, phase: x * 0.01, dunst: [DU, 0.2] });

  if (teil === 'dorf') {
    const sd = ort.schicht(30, 1), md = sd.maler({ kontur: 0 });
    md.rechteck(X0, -420, X1 - X0, 820, STAUB, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; md.linie([[X0, y], [X1, y]], 2 + i * 0.2, 0xc8b078); }
    for (let i = 0; i < 70; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 680, w = 16 + rz() * 40; md.teil(ellipse(xx, yy, w, w * 0.32, 0, 10), mische(STAUB, rz() > 0.5 ? 0xffffff : 0x6a5a40, 0.12), { kontur: 1.8 }); }
    md.linie([[X0, 400], [X1, 400]], 4, 0x6a5a40);
    grasKante(sd.maler({ kontur: 3 }), () => 404, X0, X1, LAUB, { seed: 4, h: 30 });
    const sL = ort.schicht(40, 1);
    leute(ort, sL, [{ x: 700, y: 400, h: 240, tun: 'gehen', weg: 400, hemd: 0x4f7a6a, hose: 0x5a4636, phase: 0.3 }, { x: 1500, y: 398, h: 230, tun: 'gehen', weg: 260, hemd: 0xc89a3a, hose: 0x3d4660, phase: 1.6, werkzeug: 0xc8a45a }, { x: 2100, y: 404, h: 240, tun: 'fegen', werkzeug: 0xc8a45a, hemd: 0x8a3f6a, hose: 0x2e2e36, phase: 2 }, { x: 250, y: 398, h: 220, tun: 'stehen', hemd: 0xd8453c, hose: 0x3d4660, phase: 2.8 }]);
    const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 4 }); fass(mv, -250, -180, 170, 220, {}); kiste(mv, 1500, -190, 160, 150, {});
    wehen(ort, ort.schicht(38, 1), { n: 7, y: 260, streu: 260, farbe: 0xe8c898, v: 80, ohneTon: true });
    Object.assign(A, { strasse: [900, 400], horizont: [540, 880], turm: [PX, PYY + 140] });
  }

  if (teil === 'strasse') {
    const sz = ort.schicht(26, 0.8), mz = sz.maler({ kontur: 4 });
    mz.rechteck(X0, 340, X1 - X0, 16, 0xc8a070, { kontur: 3.5 }); for (let x = X0 + 20; x < X1; x += 110) mz.rechteck(x, 330, 14, 120, 0xb48656, { kontur: 3.5 }); mz.rechteck(X0, 400, X1 - X0, 12, 0xb48656, { kontur: 3.5 });
    const sd = ort.schicht(30, 1), md = sd.maler({ kontur: 0 });
    md.rechteck(X0, -420, X1 - X0, 780, STAUB, { kontur: 0 });
    for (let i = 0; i < 14; i++) { const y = 340 - i * i * 2.2 - i * 18; md.linie([[X0, y], [X1, y]], 2 + i * 0.2, 0xc8b078); }
    for (let i = 0; i < 70; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 620, w = 16 + rz() * 40; md.teil(ellipse(xx, yy, w, w * 0.32, 0, 10), mische(STAUB, rz() > 0.5 ? 0xffffff : 0x6a5a40, 0.12), { kontur: 1.8 }); }
    md.linie([[X0, 340], [X1, 340]], 4, 0x6a5a40);
    const sB = ort.schicht(34, 1), mB = sB.maler({ kontur: 4 }), MBX = 1600;
    mandarinenBaum(mB, MBX, 330, 380, 5); kontakt(mB, MBX, 326, 200, 16, 0x3a2a1a, 0.3);
    // Geldkiste vergraben: aufgerissener Boden, Holzkiste mit Goldsäcken
    mB.teil(ellipse(MBX + 220, 318, 130, 26, 0, 18), 0x8a6a40, { kontur: 3.5 }); kiste(mB, MBX + 220, 322, 170, 120, { holz: 0x9a7048 });
    for (const [dx, dy] of [[-40, 128], [10, 134], [50, 120]]) mB.kreis(MBX + 220 + dx, 322 + dy - 20, 15, 0xe0b94a, { kontur: 2.5, n: 12 });
    leute(ort, ort.schicht(36, 1), [{ x: 700, y: 326, h: 240, tun: 'gehen', weg: 400, hemd: 0x4f7a6a, hose: 0x5a4636, phase: 1 }, { x: 1100, y: 330, h: 230, tun: 'hacken', werkzeug: 0xc8a45a, hemd: 0xc89a3a, hose: 0x3d4660, phase: 0.2 }]);
    const sv = ort.schicht(84, 1.15), mv = sv.maler({ kontur: 4 }); fass(mv, 100, -200, 170, 230, {}); kiste(mv, 1900, -210, 170, 150, {});
    wehen(ort, ort.schicht(38, 1), { n: 6, y: 220, streu: 240, farbe: 0xe8c898, v: 90, ohneTon: true });
    Object.assign(A, { mitte: [540, 330], strasse: [700, 330], mandarinenbaum: [MBX, 330], geldkiste: [MBX + 220, 322], horizont: [540, 880] });
  }

  if (teil === 'park') {
    // Mauer mit Zackenkrone, großes Tor (Rotholz), Becken (türkis), Arlongs Steinstuhl auf Podest
    const sw = ort.schicht(24, 0.75), mw = sw.maler({ kontur: 4.5 });
    mw.rechteck(X0, 400, X1 - X0, 360, abend ? 0x9a6a5a : STEIN, { schatten: 12, gleich: true, schraffur: 50 });
    for (let k = 1; k < 7; k++) mw.linie([[X0, 400 + k * 52], [X1, 400 + k * 52]], 2, 0x8a8070); for (let x = X0; x < X1; x += 130) for (let k = 0; k < 7; k++) mw.linie([[x + (k % 2) * 65, 400 + k * 52], [x + (k % 2) * 65, 452 + k * 52]], 2, 0x8a8070);
    mw.rechteck(X0, 740, X1 - X0, 30, ROTP, { kontur: 4.5, gleich: true });
    for (let x = X0; x < X1; x += 90) mw.teil([[x, 770], [x + 90, 770], [x + 45, 840]], 0xf8f4ea, { kontur: 3 });
    const TXX = 700;
    mw.rechteck(TXX - 230, 400, 460, 620, 0xa8a090, { kontur: 4.5 }); mw.teil([[TXX - 200, 400], [TXX + 200, 400], [TXX + 200, 800], [TXX, 940], [TXX - 200, 800]], 0x5a2a28, { glatt: 1, kontur: 4.5, schatten: 10 });
    for (let k = 1; k < 8; k++) mw.linie([[TXX - 198 + k * 50, 400], [TXX - 198 + k * 50, 820 - Math.abs(k - 4) * -8 + 40]], 3, 0x3a1a18);
    for (const y of [520, 720]) mw.rechteck(TXX - 200, y, 400, 24, 0x2a2e36, { kontur: 3 }); mw.linie([[TXX, 400], [TXX, 940]], 5, 0x1a1210); for (const sx of [-1, 1]) mw.kreis(TXX + sx * 36, 640, 12, 0xe8c45a, { kontur: 3, n: 12 });
    for (let k = 0; k < 6; k++) mw.teil([[TXX - 240 + k * 80, 1020], [TXX - 160 + k * 80, 1020], [TXX - 200 + k * 80, 1100]], 0xf8f4ea, { kontur: 3 });
    mw.linie([[TXX + 300, 770], [TXX + 300, 1160]], 7, 0x3a2e28); const wf = fahne(mw, TXX + 304, 1158, 130, 76, 0x15121a, { kontur: 3.5, amp: 12 }); mw.wiege(wf); mw.kreis(TXX + 364, 1120, 12, 0xfdfaf2, { n: 10 }); mw.wiege(null);
    // Boden (Steinplatten) und Becken
    const sd = ort.schicht(30, 1), md = sd.maler({ kontur: 0 });
    md.rechteck(X0, -420, X1 - X0, 820, abend ? 0xb8907a : 0xcfc6b0, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; md.linie([[X0, y], [X1, y]], 2 + i * 0.2, 0xa89e88); for (let k = 0; k < 9; k++) md.linie([[X0 + ((k * 347 + i * 191) % (X1 - X0)), y], [X0 + ((k * 347 + i * 191) % (X1 - X0)) + 4, y - 20 - i * 2]], 2, 0xa89e88); }
    md.linie([[X0, 400], [X1, 400]], 4, 0x5a5448);
    const BXX = 1750, sBc = ort.schicht(32, 1), mbk = sBc.maler({ kontur: 4.5 });
    mbk.teil([[BXX - 400, 400], [BXX + 400, 400], [BXX + 340, 160], [BXX - 340, 160]], 0x58c4d4, { kontur: 4.5 });
    mbk.teil([[BXX - 420, 410], [BXX + 420, 410], [BXX + 400, 380], [BXX - 400, 380]], STEIN, { kontur: 4.5, schatten: 5 });
    mbk.teil([[BXX - 360, 180], [BXX + 360, 180], [BXX + 340, 150], [BXX - 340, 150]], STEIN, { kontur: 4.5, schatten: 5 });
    wellen(sBc.maler({ kontur: 2.5 }), BXX - 380, BXX + 380, 300, 0x7ad4e0, { amp: 8, len: 110, yU: 190, freq: 1.8, seed: 3 });
    wellen(sBc.maler({ kontur: 2.5 }), BXX - 340, BXX + 340, 240, 0x3ea8c0, { amp: 7, len: 90, yU: 180, versatz: 40, freq: 1.5, phase: 2, seed: 4 });
    // Arlongs Steinstuhl
    const sS = ort.schicht(34, 1), mS = sS.maler({ kontur: 4.5 }), SX = 200;
    kontakt(mS, SX, 392, 260, 18, 0x2a2a30, 0.3);
    for (const [w, h] of [[420, 30], [340, 30]]) { /* Podeststufen */ }
    mS.rechteck(SX - 210, 396, 420, 36, STEIN, { kontur: 4.5, schatten: 5, gleich: true }); mS.rechteck(SX - 170, 432, 340, 36, 0xc4baa8, { kontur: 4.5, schatten: 5, gleich: true });
    mS.rechteck(SX - 110, 468, 220, 100, 0x8a8070, { kontur: 4.5, schatten: 8, gleich: true });
    mS.teil([[SX - 130, 568], [SX + 130, 568], [SX + 120, 900], [SX + 60, 960], [SX - 60, 960], [SX - 120, 900]], 0x9a9080, { kontur: 4.5, schatten: 10 });
    for (const sx of [-1, 1]) { mS.rechteck(SX + sx * 150 - 26, 468, 52, 150, 0x8a8070, { kontur: 4.5, schatten: 6 }); mS.rechteck(SX + sx * 150 - 34, 610, 68, 22, ROTP, { kontur: 3.5 }); }
    for (let k = 0; k < 5; k++) mS.teil([[SX - 100 + k * 40, 960], [SX - 60 + k * 40, 960], [SX - 80 + k * 40, 1010]], 0xf8f4ea, { kontur: 2.6 });
    for (const [dx, dy] of [[-60, 700], [0, 740], [60, 700]]) mS.linie([[SX + dx, dy], [SX + dx, dy + 80]], 3, 0x6a6050);
    // Wachen (Fischmenschen = blau-graue Männchen), Fackeln
    leute(ort, ort.schicht(36, 1), [{ x: 1000, y: 404, h: 270, tun: 'stehen', hemd: 0x4a6a8a, hose: 0x2e2e36, haut: 0x6a8aa8, phase: 1, werkzeug: 0x6a6e78 }, { x: 420, y: 404, h: 270, tun: 'stehen', hemd: 0x5a5a8a, hose: 0x2e2e36, haut: 0x7a8aa0, phase: 2.5 }, { x: 2400, y: 404, h: 270, tun: 'gehen', weg: 300, hemd: 0x4a6a8a, hose: 0x2e2e36, haut: 0x6a8aa8, phase: 0.4 }]);
    for (const x of [500, 920, 2300]) fackel(ort, ort.schicht(35, 1), x, 400, { h: 160, gross: 1.2 });
    const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 4 }); fass(mv, -250, -180, 170, 220, {}); kiste(mv, 2300, -190, 160, 150, {});
    Object.assign(A, { tor: [TXX, 404], becken: [BXX, 404], stuhl: [SX, 568], horizont: [540, 960], mitte: [900, 404] });
  }

  if (teil === 'turm') {
    const sp = ort.schicht(14, 0.4), mp = sp.maler({ kontur: 4 }), PXX = 1500, FH = 380, BW = 560;
    // Hintergrund: Mauer und Hof
    const sw = ort.schicht(22, 0.75), mw = sw.maler({ kontur: 4.5 });
    mw.rechteck(X0, 400, X1 - X0, 230, abend ? 0x9a6a5a : STEIN, { schatten: 10, gleich: true, schraffur: 50 }); mw.rechteck(X0, 600, X1 - X0, 24, ROTP, { kontur: 4.5, gleich: true });
    for (let x = X0; x < X1; x += 90) mw.teil([[x, 624], [x + 90, 624], [x + 45, 680]], 0xf8f4ea, { kontur: 3 });
    const sd = ort.schicht(30, 1), md = sd.maler({ kontur: 0 });
    md.rechteck(X0, -420, X1 - X0, 820, abend ? 0xb8907a : 0xcfc6b0, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; md.linie([[X0, y], [X1, y]], 2 + i * 0.2, 0xa89e88); }
    md.linie([[X0, 400], [X1, 400]], 4, 0x5a5448);
    // Turm (3 Stockwerke) in eigener Schicht
    const st = ort.schicht(34, 1), T = turmBauen(ort, st, PXX, 400, BW, FH, opt), es = opt.einsturz ?? [1e9, 1e9, 1e9];
    // Trümmerhaufen und Staub (erscheinen beim Einsturz)
    const sT = ort.schicht(36, 1), trm = [];
    for (let i = 0; i < 3; i++) { const m = sT.maler({ kontur: 4, ohneTon: false }); m.teil([[PXX - 300 - i * 60, 400], [PXX - 220 - i * 40, 400 + 60 + i * 36], [PXX - 60, 400 + 100 + i * 20], [PXX + 90, 400 + 70 + i * 20], [PXX + 240 + i * 40, 400 + 40 + i * 30], [PXX + 320 + i * 60, 400]], i % 2 ? 0xc4baa8 : STEIN, { kontur: 4, schatten: 8, schraffur: 20 }); for (let k = 0; k < 6; k++) m.rechteck(PXX - 200 - i * 30 + k * 80, 400 + 20 + (k % 3) * 20, 40 + (k % 2) * 20, 24, 0x8a8070, { kontur: 3 }); m.mesh.visible = false; trm.push(m); }
    const staub = []; for (let i = 0; i < 14; i++) { const m = sT.maler({ kontur: 0, ohneTon: true }); m.flach(ellipse(0, 0, 70, 50, 0, 14), 0xd8cdb4, { alpha: 0.7 }); m.mesh.visible = false; staub.push({ m, dx: (rz() - 0.5) * 600, ph: rz() }); }
    // Karten-Blätter, die nach dem Einsturz aus den Fenstern flattern
    const bl = []; for (let i = 0; i < 12; i++) { const m = sT.maler({ kontur: 1.6, ohneTon: false }); m.teil([[-22, -16], [22, -16], [22, 16], [-22, 16]], 0xf0e4c0, { kontur: 1.6 }); m.linie([[-14, -4], [10, 6]], 1.6, 0x8a6a4a); m.kreis(8, -6, 3, 0xc8453c, { n: 6 }); m.mesh.visible = false; bl.push({ m, ph: rz() * 6, x0: PXX + (rz() - 0.5) * 400 }); }
    ort.jeBild((t) => {
      T.kn.forEach((k, i) => {
        const t0 = es[2 - i] ?? 1e9, q = Math.max(0, Math.min(1, (t - t0) / 0.7)); // Stockwerk 3 stürzt zuerst (es[0]), dann 2, dann 1
      });
      // Stürzen von oben nach unten: Etage 3 bei es[0], Etage 2 bei es[1], Etage 1 bei es[2]
      const fall = [es[2], es[1], es[0]];   // je Etage 0,1,2
      T.kn.forEach((k, i) => {
        const t0 = fall[i], q = Math.max(0, Math.min(1, (t - t0) / 0.6)), e = q * q * (3 - 2 * q), sh = (t > t0 && t < t0 + 0.7) ? Math.sin(t * 60) * 4 * (1 - q) : 0;
        const stufe = i;                                                                      // Etage i sackt in die Trümmer
        k.position.set(sh + (i % 2 ? 1 : -1) * 20 * e, -e * (FH * 0.78 + (2 - i) * 4), 0); k.rotation.z = (i % 2 ? 1 : -1) * 0.06 * e; k.visible = !(t > t0 + 0.7 && i > 0 && e >= 1 && false);
      });
      trm.forEach((m, i) => { m.mesh.visible = t > es[i]; const q = Math.min(1, Math.max(0, (t - es[i]) / 0.5)); m.mesh.scale.set(1, 0.2 + 0.8 * q, 1); });
      staub.forEach((q, i) => { const e = es[i % 3], u = (t - e) / 3; q.m.mesh.visible = u > 0 && u < 1; if (u > 0 && u < 1) { q.m.mesh.position.set(PXX + q.dx * (0.4 + u), 430 + u * 380 + q.ph * 80, 0); const g = 0.6 + u * 2.2; q.m.mesh.scale.set(g, g, 1); q.m.mesh.scale.z = 1; } });
      bl.forEach((q, i) => { const u = (t - es[2] - 0.4) / 4; q.m.mesh.visible = u > 0; if (u > 0) { const v = u % 1; q.m.mesh.position.set(q.x0 + Math.sin(t * 2 + q.ph) * 60 + v * 160, 700 + 300 * Math.sin(Math.min(1, v) * 1.2) - v * 120 * 0, 0); q.m.mesh.rotation.z = t * 3 + q.ph; q.m.mesh.scale.set(Math.cos(t * 4 + q.ph) * 0.7 + 0.3 * (Math.cos(t * 4 + q.ph) >= 0 ? 1 : -1), 1, 1); } });
    });
    leute(ort, ort.schicht(32, 1), [{ x: 500, y: 404, h: 250, tun: 'gehen', weg: 200, hemd: 0x4a6a8a, hose: 0x2e2e36, haut: 0x6a8aa8, phase: 1 }, { x: 2400, y: 404, h: 250, tun: 'stehen', hemd: 0x5a5a8a, hose: 0x2e2e36, haut: 0x7a8aa0, phase: 2 }]);
    wehen(ort, ort.schicht(38, 1), { n: 5, y: 260, streu: 240, farbe: 0xd8cdb4, v: 60, ohneTon: true });
    Object.assign(A, { turm: [PXX, 400], tor: [PXX, 404], mitte: [540, 404], fenster: [PXX, 400 + FH * 1.55], horizont: [540, 960] });
  }
  return ort.fertig(A);
}

// ---------------------------------------------------------------------------------------------------------------------
/** Kartenzimmer (Innenraum): Regalgang bis zur Decke, Karten-Rollen, Kerzen (flackern), Schreibtisch, Fenster mit Nacht/Tag, flatternde Blätter. */
function kartenZimmer(ort, b, opt, kerze, X0, X1) {
  const rz = zufall(19), A = { mitte: [540, 400] }, WAND = kerze ? 0x8a6a4a : 0xc8a874, HOLZ = 0x7a5440;
  const s0 = ort.schicht(0, 0.1), m0 = s0.maler({ kontur: 0 });
  m0.rechteck(X0 - 200, -420, X1 - X0 + 400, 3200, WAND, { kontur: 0 });
  for (let x = X0; x < X1; x += 70) m0.linie([[x, 400], [x, 2600]], 2, mische(WAND, 0x3a2a1a, 0.25));
  // Fenster mit Nachthimmel und Vorhang
  const FX = 1250, sF = ort.schicht(6, 0.3), mF = sF.maler({ kontur: 4 });
  mF.rechteck(FX - 190, 900, 380, 620, 0x2a3a6a, { kontur: 5 }); for (let k = 0; k < 14; k++) mF.kreis(FX - 170 + rz() * 340, 920 + rz() * 580, 3, 0xfdfaf2, { n: 6 }); mF.kreis(FX + 90, 1360, 34, 0xf8f0c8, { kontur: 0, n: 20 });
  mF.linie([[FX, 900], [FX, 1520]], 8, HOLZ); mF.linie([[FX - 190, 1210], [FX + 190, 1210]], 8, HOLZ); mF.rechteck(FX - 220, 880, 440, 30, HOLZ, { kontur: 4.5 }); mF.rechteck(FX - 220, 1520, 440, 30, HOLZ, { kontur: 4.5 });
  // Boden
  const sb = ort.schicht(20, 1), mb = sb.maler({ kontur: 0 });
  mb.rechteck(X0, -420, X1 - X0, 820, 0x9a6a44, { kontur: 0 }); for (let i = 0; i < 14; i++) { const y = 400 - i * i * 2.4 - i * 18; mb.linie([[X0, y], [X1, y]], 2 + i * 0.25, 0x6a4630); for (let k = 0; k < 9; k++) { const x = X0 + ((k * 373 + i * 197) % (X1 - X0)); mb.linie([[x, y], [x + 4, y - 20 - i * 2]], 2 + i * 0.15, 0x6a4630); } }
  mb.rechteck(X0, 392, X1 - X0, 14, 0x5a3a28, { kontur: 3.5 });
  // Regale bis zur Decke mit Karten-Rollen, Büchern, Globus
  const sr = ort.schicht(12, 0.6), mr = sr.maler({ kontur: 3.5 });
  const regal = (x0, x1) => {
    mr.rechteck(x0, 404, x1 - x0, 1900, HOLZ, { kontur: 4.5, schatten: 8, gleich: true });
    for (let y = 420; y < 2250; y += 240) {
      mr.rechteck(x0 + 16, y, x1 - x0 - 32, 200, 0x3a2a1c, { kontur: 0 });
      for (let x = x0 + 28; x < x1 - 40; x += 36 + rz() * 22) { const h = 130 + rz() * 60, c = [0xf0e4c0, 0xe0d0a0, 0xd8c090, 0xc8a870][Math.floor(rz() * 4)]; if (rz() > 0.35) { mr.rechteck(x, y + 8, 28, h, c, { kontur: 2.4, schatten: 3 }); mr.linie([[x + 2, y + h - 16], [x + 26, y + h - 16]], 3, 0xc8453c); mr.teil(ellipse(x + 14, y + h + 8, 14, 5, 0, 10), c, { kontur: 2 }); } else { mr.rechteck(x, y + 8, 22, h - 20, [0x3f6a8a, 0x8a3f3a, 0x4f7a6a, 0xc89a3a][Math.floor(rz() * 4)], { kontur: 2.4 }); } }
      mr.rechteck(x0, y - 14, x1 - x0, 20, 0x8a6244, { kontur: 3.5 });
    }
  };
  regal(X0, 300); regal(760, 1000); regal(1600, X1);
  mr.kreis(1450, 520, 70, 0x3f6a8a, { kontur: 4, n: 28 }); mr.linie([[1450, 450], [1450, 590]], 5, 0xe0b94a); mr.rechteck(1420, 404, 60, 30, HOLZ, { kontur: 4 }); mr.linie([[1450, 436], [1450, 460]], 6, HOLZ);
  // Schreibtisch mit Karte, Kompass, Kerzen
  const st = ort.schicht(30, 1), mt = st.maler({ kontur: 4 }), TX = 460;
  mt.rechteck(TX - 280, 404, 560, 20, HOLZ, { kontur: 4.5 }); mt.rechteck(TX - 250, 404 - 200, 500, 200, 0x8a6244, { kontur: 4.5, schatten: 8, gleich: true }); mt.rechteck(TX - 280, 404, 560, 18, 0x5a3c2a, { kontur: 4.5 });
  mt.teil([[TX - 240, 440], [TX + 220, 440], [TX + 230, 470], [TX - 250, 470]], 0xf0e4c0, { kontur: 3, schatten: 4 }); mt.linie([[TX - 200, 455], [TX - 80, 452], [TX + 40, 460], [TX + 180, 450]], 2.2, 0x8a6a4a); mt.kreis(TX + 100, 460, 6, 0xc8453c, { n: 8 });
  mt.kreis(TX - 150, 478, 26, 0xe0b94a, { kontur: 3, n: 18 }); mt.kreis(TX - 150, 478, 18, 0xf6efd8, { kontur: 2, n: 14 }); mt.linie([[TX - 150, 478], [TX - 142, 490]], 3, 0xc8453c);
  const flam = [];
  for (const x of [TX - 260, TX + 240, 1020]) { mt.rechteck(x - 12, 404 + 20, 24, 56, 0xf6efd8, { kontur: 3 }); mt.rechteck(x - 22, 404 + 14, 44, 8, 0x8a7a4a, { kontur: 2.6 }); mt.linie([[x, 404 + 76], [x, 404 + 86]], 2, 0x3a2e28); const k = st.knoten(); k.position.set(x, 404 + 90, 0); const mf = st.maler({ kontur: 2, eltern: k, ohneTon: true }); mf.flach(ellipse(0, 20, 70, 80, 0, 18), 0xffc060, { alpha: 0.12 }); mf.teil([[-8, 0], [8, 0], [6, 18], [0, 34], [-6, 18]], 0xe8732c, { glatt: 1 }); mf.flach([[-4, 2], [4, 2], [2, 14], [0, 22], [-2, 14]], 0xf8d868); flam.push(k); }
  const sk = ort.schicht(34, 1), mk = sk.maler({ kontur: 3 }), bw = [];
  for (let i = 0; i < 7; i++) { const x = 100 + i * 330 + (i % 2) * 40, y = 1350 + (i % 3) * 120, k = sk.knoten(); k.position.set(x, y, 0); const m = sk.maler({ kontur: 2, eltern: k }); m.wiege((xx, yy) => [6 * Math.max(0, (yy + 150) / 150), 0, i, 2.2]); m.teil([[-40, 0], [40, 0], [40, -150], [-40, -150]], 0xf0e4c0, { kontur: 2, schatten: 3, schraffur: false }); m.linie([[-24, -30], [10, -44], [28, -70]], 2, 0x8a6a4a); m.kreis(10, -100, 4, 0xc8453c, { n: 6 }); m.wiege(null); mk.linie([[x - 24, y + 4], [x + 24, y + 4]], 3, 0x5a3c2a); bw.push({ k, i }); }
  leute(ort, ort.schicht(32, 1), [{ x: 1180, y: 404, h: 240, tun: 'gehen', weg: 120, hemd: 0x4f7a6a, hose: 0x5a4636, phase: 1 }]);
  ort.jeBild((t) => { flam.forEach((k, i) => { const f = 1 + 0.18 * Math.sin(t * 13 + i * 2) + 0.08 * Math.sin(t * 23 + i); k.scale.set(1.05 - 0.07 * f, f, 1); k.rotation.z = 0.1 * Math.sin(t * 7 + i); }); bw.forEach(({ k, i }) => { k.rotation.z = Math.sin(t * 1.6 + i) * 0.06; }); });
  Object.assign(A, { regal: [150, 404], tisch: [TX, 404], fenster: [FX, 1200], mitte: [900, 404], horizont: [540, 960] });
  return ort.fertig(A);
}
