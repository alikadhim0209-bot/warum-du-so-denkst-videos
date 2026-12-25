// germa_flotte.js – Königreich Germa im North Blue: Flotte aus riesigen Schneckenschiffen (Schnecke mit Schneckenhaus schwimmt im
// Meer, auf dem Rücken eine Burg mit Türmen, Mauern, Zinnen, Kanonen, Tor) in drei Tiefen: 3 ferne, 2 mittlere, vorn die große
// mit der Hauptburg. Ganz vorn die eigene Mauer (Wehrgang mit Brüstung, Kanone, Kugeln, Laterne) als Standfläche.
// Palette: Stahlblau/Grau + Gold, Fahnen und Banner dunkelblau mit goldener „66“.
// Optionen: keine.   Empfohlener Figuren-Maßstab: 0.3 (Figur klein auf der Mauer), boden = 420.
// Anker: mauer / mauer_links / mauer_rechts (Stehplätze auf dem Wehrgang), hauptburg_tor, hauptburg_turm (Spitze),
//        schnecke_kopf (Kopf der großen Schnecke), flotte_links, flotte_rechts (mittlere Schiffe), kanone
// Bewegt: alle Wellenbänder, jedes Schneckenschiff schaukelt für sich, Fühler/Augen wiegen, alle Fahnen mit „66“ flattern,
//         Rauch aus den Schornsteinen, Wolken ziehen, Möwen fliegen, Laterne pendelt, Lichtpunkte auf dem fernen Meer.
// Export für andere Orte: schneckenschiff(ort, schicht, cx, wy, k, o), z66(m, cx, y, h, hex, w), turm(…), zinnen(…).
import { Ort, himmel, wolkenZug, voegel, wellen, rauch, fahne, fass, kiste, dunkler, heller, mische, R, zufall, wind } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export const NAVY = 0x22386e, GOLD = 0xe8b93c, WAND = 0xa9b6c8, WAND_D = 0x7f8ea6, DACH = 0x2c4474, LICHTF = 0xffd978;
const SECHS = [[4, 5.1], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.6], [3, 3.5], [0.3, 3.5]];
/** „66“ aus Strichen, (cx, y) = Mitte der Grundlinie, h = Ziffernhöhe. */
export function z66(m, cx, y, h, hex, w) {
  const e = h / 6;
  for (const x0 of [cx - 4.7 * e, cx + 0.7 * e]) m.linie(SECHS.map(([a, b]) => [x0 + a * e, y + b * e]), w ?? h * 0.17, hex);
}
/** Zinnenreihe von x0 bis x1 auf Höhe y. */
export function zinnen(m, x0, x1, y, zw, zh, hex, o = {}) {
  const n = Math.max(2, Math.round((x1 - x0 + zw) / (2 * zw))), st = (x1 - x0 - zw) / (n - 1);
  for (let i = 0; i < n; i++) m.rechteck(x0 + i * st, y, zw, zh, hex, { kontur: o.kontur, schatten: zw * 0.12, gleich: true, schraffur: false });
}
/** Mauerfugen als kurze Striche in einem Rechteck. */
export function steine(m, x, y, w, h, bw, bh, hex, d = 2.5, seed = 3) {
  const r = zufall(seed);
  for (let yy = y + bh, i = 0; yy < y + h - 4; yy += bh, i++) {
    m.linie([[x + 3, yy], [x + w - 3, yy]], d, hex);
    for (let xx = x + (i % 2 ? bw * 0.5 : bw) + (r() - 0.5) * bw * 0.2; xx < x + w - 6; xx += bw) m.linie([[xx, yy - bh], [xx, yy]], d, hex);
  }
}
/** Turm: Schaft mit Fenstern, Kragen mit Zinnen, Kegeldach mit Goldkugel. (cx, y) = Mitte unten. Gibt die Spitze zurück. */
export function turm(m, cx, y, w, h, dachH, o = {}) {
  const wand = o.wand ?? WAND, kw = o.kontur ?? m.kontur, dach = o.dach ?? DACH;
  m.rechteck(cx - w / 2, y, w, h, wand, { kontur: kw, schatten: w * 0.09, gleich: true, schraffur: w * 0.26 });
  steine(m, cx - w / 2, y, w * 0.72, h, w * 0.3, w * 0.2, dunkler(wand, 0.22), Math.max(1.5, w * 0.018), cx);
  const fw = w * 0.2, fh = w * 0.36;
  for (const u of o.fenster ?? [0.45, 0.78]) {
    const fy = y + h * u;
    m.teil([[cx - fw / 2 - 4, fy - 4], [cx + fw / 2 + 4, fy - 4], [cx + fw / 2 + 4, fy + fh * 0.7], [cx, fy + fh + 6], [cx - fw / 2 - 4, fy + fh * 0.7]], dunkler(wand, 0.35), { kontur: kw * 0.7 });
    m.flach([[cx - fw / 2, fy], [cx + fw / 2, fy], [cx + fw / 2, fy + fh * 0.68], [cx, fy + fh], [cx - fw / 2, fy + fh * 0.68]], o.licht ?? LICHTF);
    m.linie([[cx, fy], [cx, fy + fh]], Math.max(1.5, fw * 0.12), dunkler(wand, 0.5));
  }
  const kr = w * 0.09, zh = w * 0.17;
  m.rechteck(cx - w / 2 - kr, y + h, w + 2 * kr, w * 0.13, dunkler(wand, 0.16), { kontur: kw });
  m.linie([[cx - w / 2 - kr, y + h + w * 0.035], [cx + w / 2 + kr, y + h + w * 0.035]], w * 0.035, GOLD);
  zinnen(m, cx - w / 2 - kr, cx + w / 2 + kr, y + h + w * 0.13, w * 0.2, zh, wand, { kontur: kw });
  let top = y + h + w * 0.13 + zh;
  if (dachH > 0) {
    const y0 = y + h + w * 0.13 + zh * 0.35, a = w * 0.5;
    m.teil([[cx - a, y0], [cx + a, y0], [cx + a * 0.16, y0 + dachH * 0.78], [cx, y0 + dachH], [cx - a * 0.16, y0 + dachH * 0.78]], dach, { kontur: kw });
    m.flach([[cx + a * 0.2, y0], [cx + a, y0], [cx + a * 0.16, y0 + dachH * 0.78], [cx, y0 + dachH]], dunkler(dach, 0.3));
    m.flach([[cx - a * 0.72, y0], [cx - a * 0.5, y0], [cx - a * 0.08, y0 + dachH * 0.8]], heller(dach, 0.25));
    for (const v of [0.3, 0.58]) m.linie([[cx - a * (1 - v * 0.9), y0 + dachH * v], [cx + a * (1 - v * 0.9), y0 + dachH * v]], Math.max(1.5, w * 0.025), dunkler(dach, 0.45));
    m.kreis(cx, y0 + dachH + w * 0.05, w * 0.085, GOLD, { kontur: kw * 0.8, n: 14 });
    top = y0 + dachH + w * 0.13;
  }
  return [cx, top];
}

/**
 * Schneckenschiff. (cx, wy) = Mitte an der Wasserlinie, k = Maßstab (1 ≈ 1150 px lang, 1100 px hoch). Kopf zeigt nach rechts.
 * o: dunst, kontur (Bildschirm-px), haut, haus, phase, rauchN. Die Schicht hängt während des Baus am Schiffsknoten.
 * Rückgabe: { knoten, ort(x, y) → Weltpunkt, tor, spitze, kopf }
 */
export function schneckenschiff(ort, s, cx, wy, k, o = {}) {
  const kn = s.knoten(); s.haengeAn(kn); kn.scale.set(k, k, 1); kn.position.set(cx, wy, 0);
  const kw = (o.kontur ?? 3.5) / k, m = s.maler({ kontur: kw, dunst: o.dunst });
  const HAUT = o.haut ?? 0xcdc4de, HAUS = o.haus ?? 0x5d7aa2, HD = dunkler(HAUT, 0.3), HX = -270, HY = 570;
  // Schneckenhaus (hinter der Burg)
  m.kreis(HX, HY, 440, HAUS, { schatten: 30, n: 52 });
  const sp = []; for (let a = 0; a <= Math.PI * 4.6; a += 0.14) { const r = 400 * (1 - a / (Math.PI * 5.1)); sp.push([HX + Math.cos(a + 2.6) * r, HY + Math.sin(a + 2.6) * r]); }
  m.linie(sp, 24, dunkler(HAUS, 0.5)); m.linie(sp, 7, GOLD);
  for (let i = 0; i < 12; i++) { const a = 0.4 + i * 0.3; m.linie([[HX + Math.cos(a) * 340, HY + Math.sin(a) * 340], [HX + Math.cos(a + 0.05) * 404, HY + Math.sin(a + 0.05) * 404]], 7, heller(HAUS, 0.35)); }
  // Körper der Schnecke
  m.teil([[-800, -70], [-700, 40], [-470, 128], [-100, 168], [210, 168], [330, 205], [378, 330], [392, 430], [446, 474], [520, 452], [546, 392], [512, 330], [474, 240], [486, 120], [506, 0], [490, -190], [-760, -190]], HAUT, { glatt: 2, schatten: 18 });
  m.linie([[-690, 10], [-450, 84], [-100, 112], [220, 108], [340, 130], [410, 214]], 14, heller(HAUT, 0.45));
  const rz = zufall(cx * 0.37 + 5);
  for (let i = 0; i < 12; i++) { const x = -660 + rz() * 1020, y = 20 + rz() * 90, g = 10 + rz() * 16; m.flach(ellipse(x, y, g * 1.5, g, 0, 12), HD); }
  for (const [x, y, g] of [[420, 300], [450, 250], [470, 180], [440, 130]].map((q, i) => [...q, 12 + i * 2])) m.flach(ellipse(x, y, g, g * 0.8, 0, 10), HD);
  m.linie([[470, 388], [512, 376], [540, 392]], 7, m.kf);                                     // Maul
  m.kreis(486, 420, 9, dunkler(HAUT, 0.55), { kontur: 0, n: 8 });
  // Fühler mit Augen (wiegen)
  m.wiege(wind(440, 200, 16, { freq: 1.1, phase: cx * 0.01 }));
  for (const [pl, e] of [[[[418, 446], [402, 540], [396, 610]], [396, 640]], [[[482, 462], [506, 548], [522, 606]], [526, 636]]]) {
    m.linie(pl, 32 + 2 * kw, m.kf); m.linie(pl, 32, HAUT);
    m.kreis(e[0], e[1], 40, 0xfbfaf4, { n: 22 }); m.kreis(e[0] + 12, e[1] + 2, 19, 0x1a1a2a, { kontur: 0, n: 14 }); m.flach(ellipse(e[0] + 18, e[1] + 10, 6, 6, 0, 8), 0xffffff);
  }
  for (const pl of [[[528, 420], [580, 396], [606, 400]], [[520, 368], [566, 340], [590, 340]]]) { m.linie(pl, 16 + 2 * kw, m.kf); m.linie(pl, 16, HAUT); }
  m.wiege(null);
  // Sattelgurte und Deck
  for (const x of [-370, 170]) { m.teil([[x, 170], [x + 30, 170], [x + 44, 60], [x + 40, -40], [x + 6, -40], [x + 10, 60]], NAVY, { kontur: kw * 0.8, glatt: 1 }); m.linie([[x + 15, 166], [x + 27, 60], [x + 23, -36]], 5, GOLD); }
  m.rechteck(-480, 162, 770, 54, WAND_D, { schatten: 8, gleich: true, schraffur: false });
  m.linie([[-478, 204], [288, 204]], 8, GOLD);
  for (let x = -440; x < 280; x += 60) m.linie([[x, 164], [x, 198]], 3, dunkler(WAND_D, 0.3));
  // Bergfried (hinten) mit Aufsatz, zweiter Turm
  const BX = -105;
  turm(m, 84, 216, 92, 470, 150, { fenster: [0.55, 0.85] });
  m.rechteck(BX + 70, 800, 34, 78, WAND_D, { schatten: 4, gleich: true, schraffur: false }); m.rechteck(BX + 64, 874, 46, 14, dunkler(WAND_D, 0.3), {});   // Schornstein
  turm(m, BX, 216, 250, 544, 0, { fenster: [] });
  const spitze = turm(m, BX, 816, 132, 150, 170, { fenster: [0.35] });
  for (const x of [BX - 98, BX + 98]) { m.rechteck(x - 13, 540, 26, 96, dunkler(WAND, 0.35), { kontur: kw * 0.7 }); m.flach(R(x - 8, 545, x + 8, 631), LICHTF); m.linie([[x - 8, 590], [x + 8, 590]], 3, dunkler(WAND, 0.5)); }
  // Banner am Bergfried mit „66“
  m.teil([[BX - 66, 742], [BX + 66, 742], [BX + 66, 500], [BX, 452], [BX - 66, 500]], NAVY, { schatten: 6, schraffur: false });
  m.linie([[BX - 54, 730], [BX + 54, 730], [BX + 54, 506], [BX, 468], [BX - 54, 506], [BX - 54, 730]], 5, GOLD);
  z66(m, BX, 580, 84, GOLD, 13);
  m.rechteck(BX - 78, 740, 156, 14, GOLD, { kontur: kw * 0.7 });
  // Hauptmauer mit Zinnen, Kanonenluken, Tor
  m.rechteck(-424, 216, 656, 196, WAND, { schatten: 10, gleich: true, schraffur: 40 });
  steine(m, -424, 216, 520, 196, 86, 48, dunkler(WAND, 0.22), 3, 7);
  m.linie([[-424, 392], [232, 392]], 7, GOLD);
  zinnen(m, -424, 232, 412, 36, 32, WAND, { kontur: kw });
  for (const x of [-300, -220, 30, 110]) { m.kreis(x, 306, 22, GOLD, { n: 16, kontur: kw * 0.8 }); m.kreis(x, 306, 15, 0x1c2030, { kontur: 0, n: 14 }); m.rechteck(x - 8, 298, 30, 16, 0x3a4256, { kontur: kw * 0.6 }); }
  const TX = -96;
  m.teil([[TX - 62, 216], [TX + 62, 216], [TX + 62, 330], [TX + 40, 368], [TX, 384], [TX - 40, 368], [TX - 62, 330]], WAND_D, { kontur: kw });
  m.teil([[TX - 48, 216], [TX + 48, 216], [TX + 48, 326], [TX + 30, 356], [TX, 368], [TX - 30, 356], [TX - 48, 326]], 0x5c4234, { kontur: kw * 0.7 });
  m.linie([[TX, 218], [TX, 366]], 4, 0x2a1e1a); for (const y of [250, 310]) m.linie([[TX - 46, y], [TX + 46, y]], 6, 0x3a4256);
  for (const sx of [-1, 1]) m.kreis(TX + sx * 11, 282, 6, GOLD, { kontur: kw * 0.5, n: 8 });
  // Ecktürme vorn
  const tl = turm(m, -372, 216, 124, 400, 180, {}), tr = turm(m, 186, 216, 112, 330, 160, {});
  // Deckkanone am Bug
  m.kreis(262, 232, 22, 0x4a3a30, { n: 14 }); m.teil([[238, 244], [246, 270], [352, 300], [358, 276]], 0x343c50, { kontur: kw }); m.rechteck(345, 272, 14, 34, GOLD, { kontur: kw * 0.6 });
  // Fahnen (flattern)
  const flagge = (x, y, mast, b, h, farbe, zahl) => {
    m.rechteck(x - 5, y, 10, mast, 0x4a5066, { kontur: kw * 0.7 });
    const fw = fahne(m, x + 5, y + mast - 4, b, h, farbe, { kontur: kw, amp: h * 0.13, phase: x * 0.02 + cx * 0.01 });
    m.wiege(fw);
    if (zahl) { m.linie([[x + 12, y + mast - 12], [x + b - 6, y + mast - 12]], 4, GOLD); m.linie([[x + 12, y + mast - h + 4], [x + b - 6, y + mast - h + 4]], 4, GOLD); z66(m, x + 5 + b / 2, y + mast - 4 - h * 0.78, h * 0.56, GOLD, h * 0.1); }
    else m.linie([[x + 10, y + mast - 4 - h / 2], [x + b - 8, y + mast - 4 - h / 2]], h * 0.22, NAVY);
    m.wiege(null);
  };
  flagge(spitze[0], spitze[1] - 6, 150, 170, 100, NAVY, true);
  flagge(tl[0], tl[1] - 6, 96, 96, 50, GOLD, false); flagge(tr[0], tr[1] - 6, 90, 90, 46, GOLD, false);
  // Rauch aus dem Schornstein
  rauch(ort, s, BX + 87, 892, { groesse: 2.1, hoehe: 430, drift: 300, dauer: 8, n: o.rauchN ?? 6, kontur: kw * 0.8, dunst: o.dunst, farbe: 0xe2e4ea });
  s.haengeAn(null);
  const ph = o.phase ?? cx * 0.013;
  ort.jeBild((t) => { kn.position.set(cx, wy + Math.sin(t * 0.7 + ph) * 9 * Math.sqrt(k), 0); kn.rotation.z = Math.sin(t * 0.52 + ph + 1) * 0.011; });
  const P = (x, y) => [cx + k * x, wy + k * y];
  return { knoten: kn, ort: P, tor: P(TX, 216), spitze: P(spitze[0], spitze[1]), kopf: P(470, 400) };
}

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2200, hoehe: 2900, boden: 420 });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, HY = 1190, rz = zufall(66);
  const SEE = [0x86a9c8, 0x5f8ab4, 0x47709f, 0x34578a];
  // Himmel: kühles Stahlblau, blasse Sonne hinter Dunst
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, HY - 220, 2700, [0xe9eff2, 0xcbdbe8, 0xa9c2dc, 0x88a8cf, 0x6c8fc0, 0x5378ae]);
  m0.flach(ellipse(840, 1730, 230, 230, 0, 44), 0xffffff, { alpha: 0.14 }); m0.flach(ellipse(840, 1730, 150, 150, 0, 44), 0xffffff, { alpha: 0.22 }); m0.flach(ellipse(840, 1730, 84, 84, 0, 40), 0xfdfbf0);
  wolkenZug(ort, ort.schicht(3, 0.1), [{ x: -300, y: 1900, b: 620, h: 150, v: 13, seed: 2 }, { x: 520, y: 1640, b: 520, h: 120, v: 17, seed: 5 }, { x: 1250, y: 1830, b: 560, h: 135, v: 11, seed: 7 }, { x: 40, y: 1450, b: 380, h: 84, v: 21, seed: 9 }, { x: 980, y: 1380, b: 330, h: 70, v: 16, seed: 11 }, { x: 1560, y: 1560, b: 460, h: 105, v: 19, seed: 4 }, { x: -700, y: 1600, b: 420, h: 96, v: 15, seed: 13 }],
    { kontur: 2.5, farbe: 0xf3f6f9, schattenFarbe: 0x9db0cb });
  voegel(ort, ort.schicht(6, 0.2), { n: 7, y0: 1280, y1: 1780, groesse: 24, v: 76, kontur: 2, seed: 16 });

  // fernes Meer mit drei fernen Schneckenschiffen
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5, dunst: [0xd3e0ec, 0.22] });
  m1.rechteck(X0, 500, X1 - X0, HY - 500, SEE[0], { kontur: 2.5 });
  m1.wiege((x) => [16, 0, x * 0.03, 1.7]);
  for (let i = 0; i < 70; i++) { const y = HY - 12 - rz() * rz() * 200, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x5f8ab4); }
  m1.wiege(null);
  for (const [x, k] of [[-430, 0.17], [1010, 0.14], [1640, 0.19]]) schneckenschiff(ort, s1, x, HY - 34, k, { dunst: [0xc9d8e8, 0.42], kontur: 2, rauchN: 4 });
  wellen(s1.maler({ kontur: 2.5, dunst: [0xd3e0ec, 0.16] }), X0, X1, HY - 44, SEE[0], { amp: 8, len: 120, yU: 700, freq: 1.5, phase: 0.5, seed: 2 });

  // mittlere Schneckenschiffe
  const s2 = ort.schicht(16, 0.5);
  const fl = schneckenschiff(ort, s2, 30, 1012, 0.4, { dunst: [0xc9d8e8, 0.2], kontur: 3, haus: 0x6a7fa8 });
  const fr = schneckenschiff(ort, s2, 1120, 1012, 0.36, { dunst: [0xc9d8e8, 0.24], kontur: 3, haus: 0x55759c, haut: 0xc4c8de });
  schneckenschiff(ort, s2, 1900, 1012, 0.4, { dunst: [0xc9d8e8, 0.22], kontur: 3 });
  schneckenschiff(ort, s2, -800, 1012, 0.38, { dunst: [0xc9d8e8, 0.22], kontur: 3 });
  wellen(ort.schicht(18, 0.55).maler({ kontur: 3, dunst: [0xd3e0ec, 0.08] }), X0, X1, 1004, SEE[1], { amp: 15, len: 190, yU: 500, freq: 1.3, phase: 1, seed: 3 });

  // große Schnecke mit der Hauptburg
  const s3 = ort.schicht(24, 0.75);
  const hb = schneckenschiff(ort, s3, 560, 742, 0.74, { kontur: 4, rauchN: 7 });
  wellen(ort.schicht(26, 0.82).maler({ kontur: 3.5 }), X0, X1, 734, SEE[2], { amp: 22, len: 270, yU: 100, versatz: 90, freq: 1.1, phase: 2.2, seed: 4 });

  // ---- eigene Mauer vorn (Standfläche) ----
  const sp = ort.schicht(34, 1), mp = sp.maler({ kontur: 4.5 }), ST = 0x97a4ba, STD = 0x6c7a94, TOP = 0xb6c1d2, FU = 0x56627c;
  // Brüstung hinter der Figur
  mp.rechteck(X0, 470, X1 - X0, 86, ST, { schatten: 7, gleich: true, schraffur: false });
  steine(mp, X0, 470, X1 - X0, 86, 150, 43, FU, 3, 5);
  for (let x = -1010; x < X1; x += 250) { mp.rechteck(x, 556, 130, 62, ST, { schatten: 8, gleich: true, schraffur: 22 }); mp.linie([[x + 10, 586], [x + 96, 586]], 3, FU); mp.rechteck(x - 8, 612, 146, 14, heller(ST, 0.2), {}); }
  // Lauffläche
  mp.rechteck(X0, 330, X1 - X0, 140, TOP, {});
  for (const y of [376, 426]) mp.linie([[X0, y], [X1, y]], 3, 0x8794ac);
  for (let x = -1100, i = 0; x < X1; x += 118, i++) for (let r = 0; r < 3; r++) { const xx = x + (r % 2) * 59 + (540 - x) * 0.04 * r; mp.linie([[xx, 330 + r * 47], [xx - 3, 376 + r * 47]], 3, 0x8794ac); }
  mp.flach(R(X0, 452, X1, 470), 0x7d8aa4, { alpha: 0.6 });                                    // Schatten der Brüstung
  mp.linie([[X0, 462], [X1, 462]], 5, GOLD);
  // Stirnseite
  mp.rechteck(X0, -900, X1 - X0, 1218, STD, {});
  steine(mp, X0, -900, X1 - X0, 1218, 210, 76, 0x4a5670, 3.5, 9);
  mp.rechteck(X0, 306, X1 - X0, 28, heller(ST, 0.12), { schatten: 5, gleich: true, schraffur: false });
  for (let x = -830; x < X1; x += 460) {                                                     // Wappenschilde an der Stirnseite
    mp.teil([[x - 70, 262], [x + 70, 262], [x + 70, 150], [x, 84], [x - 70, 150]], NAVY, { schatten: 6, schraffur: false });
    mp.linie([[x - 56, 250], [x + 56, 250], [x + 56, 156], [x, 104], [x - 56, 156], [x - 56, 250]], 5, GOLD); z66(mp, x, 160, 66, GOLD, 10);
  }
  // Kanone, Kugeln, Fässer, Kisten
  const kanone = (x, y) => {
    mp.teil([[x - 96, y + 22], [x + 70, y + 22], [x + 96, y + 62], [x - 70, y + 70]], 0x6a4a36, { schatten: 5, schraffur: false });
    mp.teil([[x - 80, y + 62], [x - 92, y + 112], [x + 132, y + 152], [x + 140, y + 110]], 0x343c50, { glatt: 1, schatten: 6, schraffur: false });
    for (const u of [0.12, 0.55, 0.94]) mp.linie([[x - 86 + 222 * u, y + 62 + 46 * u - 4], [x - 90 + 222 * u, y + 110 + 42 * u + 4]], 10, GOLD);
    mp.kreis(x - 92, y + 88, 13, 0x343c50, {});
    for (const dx of [-52, 44]) { mp.kreis(x + dx, y + 30, 36, 0x7a5a40, { n: 20, schatten: 4, schraffur: false }); mp.kreis(x + dx, y + 30, 11, 0x343c50, { n: 10 }); for (let i = 0; i < 4; i++) { const a = i * 0.785; mp.linie([[x + dx - Math.cos(a) * 32, y + 30 - Math.sin(a) * 32], [x + dx + Math.cos(a) * 32, y + 30 + Math.sin(a) * 32]], 4, 0x4a3426); } }
  };
  kanone(150, 452); kanone(-640, 452); kanone(1560, 452);
  for (const [x, y] of [[330, 470], [372, 470], [414, 470], [351, 504], [393, 504], [372, 538]]) mp.kreis(x, y + 20, 21, 0x2e3446, { n: 16, schatten: 4, schraffur: false });
  fass(mp, -150, 462, 120, 170, { holz: 0x8a6444 }); kiste(mp, -290, 462, 150, 130, {}); fass(mp, 1240, 462, 120, 170, {}); kiste(mp, 1390, 462, 160, 140, { holz: 0xa07850 });
  // Laternenpfahl (Laterne pendelt) und Fahnenmast mit „66“ am Rand
  const LX = 962;
  mp.rechteck(LX - 9, 456, 18, 470, 0x3c4458, {}); mp.rechteck(LX - 24, 452, 48, 20, 0x3c4458, {}); mp.linie([[LX, 916], [LX - 84, 916]], 10, 0x15121a); mp.linie([[LX, 916], [LX - 84, 916]], 5, 0x3c4458);
  const kl = sp.knoten(); kl.position.set(LX - 80, 914, 0); const ml = sp.maler({ kontur: 3, eltern: kl });
  ml.linie([[0, 0], [0, -24]], 3, 0x2a2e3a); ml.flach(ellipse(0, -66, 86, 86, 0, 24), 0xffd978, { alpha: 0.16 }); ml.flach(ellipse(0, -66, 52, 52, 0, 22), 0xffe9a6, { alpha: 0.2 });
  ml.rechteck(-22, -38, 44, 12, 0x2a2e3a, {}); ml.teil([[-18, -38], [18, -38], [23, -96], [-23, -96]], 0xffe9a6, {}); ml.linie([[0, -40], [0, -94]], 3, 0x2a2e3a); ml.teil([[-28, -96], [28, -96], [0, -122]], 0x2a2e3a, {});
  ort.jeBild((t) => { kl.rotation.z = Math.sin(t * 1.4) * 0.16; });
  for (const MX of [-520, 1640]) {
    mp.rechteck(MX - 9, 456, 18, 820, 0x3c4458, {}); mp.kreis(MX, 1286, 15, GOLD, { n: 12 });
    const fw = fahne(mp, MX + 9, 1270, 260, 170, NAVY, { kontur: 4, amp: 20, phase: MX * 0.01 });
    mp.wiege(fw); z66(mp, MX + 139, 1140, 92, GOLD, 15); mp.wiege(null);
  }
  // vorderste Welle am Mauerfuß
  wellen(ort.schicht(82, 1.1).maler({ kontur: 4.5 }), X0 - 100, X1 + 100, 50, SEE[3], { amp: 30, len: 360, yU: -1100, versatz: 40, freq: 0.95, phase: 4, seed: 5 });

  return ort.fertig({ mauer: [540, 420], mauer_links: [230, 420], mauer_rechts: [820, 420], hauptburg_tor: hb.tor, hauptburg_turm: hb.spitze, schnecke_kopf: hb.kopf, flotte_links: fl.spitze, flotte_rechts: fr.spitze, kanone: [150, 470] });
}
