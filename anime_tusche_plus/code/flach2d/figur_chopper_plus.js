// figur_chopper_plus.js – Tony Tony Chopper (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), „Brain Point“ (kleine Menschenform) vor dem Zeitsprung.
// Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter): Chopper rund 0,9 m mit Hut = ca. 765 px bis zur Hutspitze (Ruffy 1,74 m = 1479).
// EIGENES Skelett (kurze Beine 70/65 px, kurze Arme 80/75 px, riesiger runder Kopf, Hufe statt Finger), kein Menschen-Skelett überstülpt. Export: erstelleChopper(stil, { x, y, massstab, nach2 }).
// nach2: Aussehen nach den zwei Jahren (nur Gruppenbild-Moment): etwas größer (×1,12), längeres Geweih, dunklere Hose mit gelbem Saum, blaue Rucksack-Gurte.
// Merkmale (FIGUREN_REFERENZ.md): braunes Fell, cremefarbener Schnauzenbereich und Brustfell, große BLAUE Nase, rosa Zylinder mit weißem Kreuz, Geweih (das LINKE Horn, Bild rechts,
// ist gebrochen und mit Metallplatte fixiert), kurze dunkel-weinrote Hose, Hufe, Oberkörper nur Fell. Eigene Gesichtszüge: riesige runde Backen mit Fellzacken, kleine glänzende Knopfaugen,
// Brauenfell, Fellzacken an der Stirn, Schnauze mit „w“-Mund.
// FARBEN: Fell 0x9a5a2c · Creme 0xf2dcb4 · Huf 0x6a4a34 · Nase 0x3aa8f4 · Hut 0xf26a9c · Kreuz 0xfdfdfb · Hose 0x7a2040 · Geweih 0xe8d4a8 · Metall 0x9aa4b4.
// Posen: stehen, verstecken (halb hinter einem zu dünnen Baumstamm, Hut und Geweih ragen falsch heraus), jubeln, weinen. Gesichter: normal (Standard), neutral, ernst, wut, traurig, schreck, lachen, gluecklich_traenen.
// Maße für den Film: fig.fussY = 30 (Fußhöhe), fig.hoehePx = 765.
import { TuschePlus as Tusche, rohr, kurve, TINTE, ellipse, kapsel, geruest, machFig, entlang, dreh, sanft, ik } from './hilf_crew2_plus.js';

export const F = {
  fell: 0x9a5a2c, fellS: 0x6a3a18, fellL: 0x4a2810, fellH: 0xc88a50, fellR: 0x84481f,
  creme: 0xf2dcb4, cremeS: 0xc8a878, cremeL: 0x8a6a40, cremeH: 0xfff4dc,
  huf: 0x6a4a34, hufS: 0x3a2418, hufL: 0x1e120a, hufH: 0x9a7a5a,
  nase: 0x3aa8f4, naseS: 0x1c6cb8, naseL: 0x0c3a78, naseH: 0xc8ecff,
  hut: 0xf26a9c, hutS: 0xb83a6c, hutL: 0x701a3a, hutH: 0xffa8c8, kreuz: 0xfdfdfb, kreuzS: 0xb9bccd,
  hose: 0x7a2040, hoseS: 0x4a1226, hoseL: 0x2a0814, hoseH: 0xb4507a, gelb: 0xf2c93c,
  geweih: 0xe8d4a8, geweihS: 0xb09870, geweihL: 0x6a5030, geweihH: 0xfff2d0, metall: 0x9aa4b4, metallS: 0x5c6678,
  rinde: 0x7a5232, rindeS: 0x4a2e18, rindeH: 0xa87a4a, blatt: 0x4f9a3c, blattS: 0x2c6a22,
  auge: 0x120c10, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, traene: 0xbfe4fb,
};
const C = {
  fell: { h: F.fell, s: F.fellS, r: F.fellR, l: F.fellL, g: F.fellH }, creme: { h: F.creme, s: F.cremeS, r: 0xe0c698, l: F.cremeL, g: F.cremeH },
  huf: { h: F.huf, s: F.hufS, r: 0x543824, l: F.hufL, g: F.hufH }, nase: { h: F.nase, s: F.naseS, r: 0x2a88d4, l: F.naseL, g: F.naseH },
  hut: { h: F.hut, s: F.hutS, r: 0xd8507e, l: F.hutL, g: F.hutH }, kreuz: { h: F.kreuz, s: F.kreuzS, r: 0xe0e2ec, l: 0x7a8098, g: 0xffffff },
  hose: { h: F.hose, s: F.hoseS, r: 0x621a34, l: F.hoseL, g: F.hoseH }, geweih: { h: F.geweih, s: F.geweihS, r: 0xd2bc8c, l: F.geweihL, g: F.geweihH },
  metall: { h: F.metall, s: F.metallS, r: 0x7e889a, l: 0x2c3244, g: 0xeef4ff }, rinde: { h: F.rinde, s: F.rindeS, r: 0x66431f, l: 0x2e1a0c, g: F.rindeH },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 80, unterarm: 75, oberschenkel: 70, unterschenkel: 65 };
const MUND = {
  normal: { o: [[-40, 48, 1], [-20, 42], [0, 44], [20, 42], [40, 48, 1]], u: [[30, 38], [14, 28], [0, 26], [-14, 28], [-30, 38]] },
  lachen: { o: [[-44, 52, 1], [-22, 46], [0, 46], [22, 46], [44, 52, 1]], u: [[38, 36], [20, 12], [0, 6], [-20, 12], [-38, 36]], zahn: 'oben', kiefer: 8 },
  zu: { linie: [[-26, 42], [-13, 36], [0, 44], [13, 36], [26, 42]] }, ernst: { linie: [[-24, 36], [0, 40], [24, 36]] },
  wut: { o: [[-38, 40, 1], [-18, 48], [0, 49], [18, 48], [38, 40, 1]], u: [[34, 26, 1], [16, 22], [0, 21], [-16, 22], [-34, 26, 1]], zahn: 'ganz' },
  traurig: { linie: [[-26, 28], [-10, 38], [0, 40], [10, 38], [26, 28]] },
  schreck: { o: [[-16, 42], [0, 50], [16, 42]], u: [[18, 20], [0, 6], [-18, 20]], kiefer: 6 },
  heul: { o: [[-40, 44, 1], [-20, 50], [0, 52], [20, 50], [40, 44, 1]], u: [[40, 18], [22, -6], [0, -12], [-22, -6], [-40, 18]], zahn: 'oben', kiefer: 10 },
  klein: { o: [[-18, 42, 1], [0, 43], [18, 42, 1]], u: [[12, 34], [0, 30], [-12, 34]] },
};
const GES = {
  normal: { mund: 'normal', auge: 'offen', hoch: 0.1, zorn: 0 }, neutral: { mund: 'zu', auge: 'offen', hoch: 0, zorn: 0 }, ernst: { mund: 'ernst', auge: 'offen', hoch: -0.3, zorn: 0.8 },
  wut: { mund: 'wut', auge: 'offen', hoch: -0.4, zorn: 1.3 }, traurig: { mund: 'traurig', auge: 'offen', hoch: 0.4, zorn: -1, traenen: 0.6 },
  schreck: { mund: 'schreck', auge: 'weit', hoch: 1, zorn: -0.3 }, lachen: { mund: 'lachen', auge: 'bogen', hoch: 0.7, zorn: 0 },
  gluecklich_traenen: { mund: 'lachen', auge: 'gluecklich', hoch: 0.8, zorn: -0.4, traenen: 1 },
};

export function erstelleChopper(stil, { x = 540, y = 230, massstab = 1, nach2 = false } = {}) {
  const R = geruest('chopper', { x, y, massstab }, [
    ['becken', null, [0, 170]], ['bauch', 'becken', [0, 225]], ['brust', 'bauch', [0, 285]], ['hals', 'brust', [0, 350]], ['kopf', 'hals', [0, 362]],
    ...[-1, 1].flatMap((s) => { const X = s > 0 ? 'L' : 'R'; return [
      ['oberarm_' + X, 'brust', [s * 92, 328]], ['unterarm_' + X, 'oberarm_' + X, [s * 92, 248]], ['hand_' + X, 'unterarm_' + X, [s * 92, 173]],
      ['oberschenkel_' + X, 'becken', [s * 44, 162]], ['unterschenkel_' + X, 'oberschenkel_' + X, [s * 44, 92]], ['fuss_' + X, 'unterschenkel_' + X, [s * 44, 27]]]; }),
  ], nach2 ? 1.12 : 1);
  const { K } = R, W = R.W_, an = R.an, T = new Tusche(stil, R.haut);
  const Z = {
    lid: 1, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.1, zorn: 0 }, mund: 'normal', auge: 'offen', traenen: 0, hutWinkel: 0, nach2,
    hand: { L: 'locker', R: 'locker' }, arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, atem: 0, versteck: 0,
  };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 190) / 100)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const Rr = (l) => l.map(rumpf), sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);

  // ---------- Bein: kurzes Fellbein mit Huf, Hosenbein ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const bn = rohr([h, k, f.p], [[0, 38], [0.4, 33], [0.52, 30], [0.62, 32], [0.85, 24], [1, 22]], 22, 0.2), r = T.form(bn.polys, C.fell, { d: 9 });
    const Q = entlang(k, f.p, s);
    for (const t of [0.35, 0.55, 0.75]) T.linie([Q(t, -s * 20), Q(t + 0.05, -s * 13), Q(t, -s * 6)], 2.4, F.fellL, { ref: r, a: 0.3, e: 0.3 });   // Fellstriche
    const hf = T.form([kurve([[-28, 14], [28, 14], [36, -6], [36, -28, 1], [-36, -28, 1], [-36, -6]].map(fp))], C.huf, { d: 5, kontur: 4.6, schraff: false });
    T.linie([[0, 6], [0, -28]].map(fp), 3, F.hufL, { ref: hf, a: 1, e: 1 }); T.linie([[-28, 8], [-8, 10]].map(fp), 3, F.hufH, { ref: hf });
    T.form([kurve([[-27, 20], [-8, 26], [10, 24], [28, 20], [32, 8], [0, 4], [-32, 8]].map(fp))], C.fell, { d: 3, kontur: 3.6, schraff: false });   // Fellmanschette über dem Huf
  }
  function hose() {
    const QL = entlang(W.oberschenkel_L.p, W.unterschenkel_L.p, 1), QR = entlang(W.oberschenkel_R.p, W.unterschenkel_R.p, -1), w = Z.wind * 4;
    const r = T.form([kurve([...Rr([[-92, 252, 1], [0, 246], [92, 252, 1], [108, 210], [100, 168]]), QL(0.2, 44), QL(0.62, 46 + w, 1), QL(0.7, 14), QR(0.7, 14), QR(0.62, 46 - w, 1), QR(0.2, 44), ...Rr([[-100, 168], [-108, 210]])])], C.hose, { d: 11 });
    T.falte(r, [QL(0.58, 30), QL(0.4, 22), QL(0.2, 24)], 7, C.hose); T.falte(r, [QR(0.58, 30), QR(0.4, 22), QR(0.2, 24)], 7, C.hose);
    T.linie([QL(0.62, 46 + w), QL(0.7, 14), QR(0.7, 14), QR(0.62, 46 - w)], 2.4, F.hoseL, { ref: r, a: 0.9, e: 0.9 });
    T.linie(Rr([[-92, 244], [0, 238], [92, 244]]), 5, F.hoseH, { ref: r, a: 1, e: 1 }); T.linie(Rr([[-4, 242], [-2, 190], [0, 150]]), 3, F.hoseL, { ref: r });
    if (Z.nach2) for (const [a, b] of [[QL(0.62, 46), QL(0.7, 14)], [QR(0.62, -46), QR(0.7, -14)]]) T.linie([a, b], 6, F.gelb, { ref: r });
  }

  // ---------- Rumpf: rundes Fellbäuchlein, Brustfell creme ----------
  function koerper() {
    const at = Z.atem * 3, h = [[34, 362], [46, 350], [78, 340], [104, 318 + at], [114, 270], [112, 216], [98, 176], [60, 150], [0, 146]];
    const r = T.form([kurve(Rr([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.fell, { d: 14 });
    T.clip(r, kurve(Rr([[0, 352], [30, 330], [52, 296], [58, 250], [40, 206], [0, 196], [-40, 206], [-58, 250], [-52, 296], [-30, 330]])), F.creme);   // Brust-/Bauchfell
    T.clip(r, kurve(Rr([[0, 332], [24, 312], [38, 280], [34, 230], [0, 214], [-34, 230], [-38, 280], [-24, 312]])), 0xf8ead0);
    for (const s of [-1, 1]) {
      for (const [a, b] of [[[60, 330], [70, 310]], [[84, 300], [92, 276]], [[96, 260], [100, 236]], [[44, 262], [52, 248]], [[50, 300], [60, 288]], [[80, 200], [88, 186]]]) T.linie(Rr(sp([a, b], s)), 2.8, F.fellL, { ref: r, a: 0.3, e: 0.3 });
      T.linie(Rr(sp([[56, 300], [62, 270], [54, 230]], s)), 3, F.cremeS, { ref: r, a: 0.3, e: 0.3 });
    }
    T.linie(Rr([[-8, 340], [0, 322], [8, 340]]), 3, F.cremeL, { ref: r, a: 0.5, e: 0.5 }); T.linie(Rr([[-30, 322], [-18, 296], [-30, 272]]), 3, F.cremeS, { ref: r, a: 0.4, e: 0.4 });
    for (const [a, b] of [[[-40, 332], [-52, 322]], [[40, 332], [52, 322]]]) T.linie(Rr([a, b]), 4, F.fellH, { ref: r, a: 0.4, e: 0.4 });
    if (Z.nach2) for (const s of [-1, 1]) T.linie(Rr([[s * 70, 346], [s * 80, 290], [s * 74, 236]]), 9, 0x2a62b8, { ref: r, a: 0.9, e: 0.9 });   // Rucksackgurt
  }

  // ---------- Arm mit Huf ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, w = W['hand_' + X], O = entlang(a, e, s), U = entlang(e, h, s);
    const p = rohr([a, e, h], [[0, 30], [0.2, 32], [0.5, 26], [0.78, 24], [1, 22]], 22, 0.3).polys, r = T.form(p, C.fell, { d: 9 });
    for (const t of [0.15, 0.3, 0.7]) T.linie([O(t, -s * 22), O(t + 0.06, -s * 14), O(t, -s * 8)], 2.4, F.fellL, { ref: r, a: 0.3, e: 0.3 });
    T.linie([U(0.04, -10), U(0.08, 0), U(0.05, 10)], 2.6, F.fellL, { ref: r }); T.linie([O(0.2, -s * 26), O(0.6, -s * 22)], 5, F.fellH, { ref: r });
    const P = ([u, v]) => { const q = dreh([u, -v], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
    const hf = T.form([kurve([[-14, 6, 1], [-20, 24], [-17, 46], [0, 56], [17, 46], [20, 24], [14, 6, 1]].map(P))], C.huf, { d: 4, kontur: 4.4, schraff: false });
    T.linie([[0, 26], [0, 56]].map(P), 3, F.hufL, { ref: hf, a: 1, e: 1 }); T.linie([[-14, 30], [-10, 44]].map(P), 3, F.hufH, { ref: hf });
    T.form([kurve([[-24, 8], [-14, 18], [0, 16], [14, 18], [24, 8], [24, -8], [-24, -8]].map(P))], C.fell, { d: 3, kontur: 3.6, schraff: false });
  }

  // ---------- Kopf ----------
  const KG = 1.0;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 130) ** 2)) * 90 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  function geweih() {                                                                                  // hinter Kopf und Hut; links (Bild rechts) gebrochen mit Metallplatte
    const gr = Z.nach2 ? 1.6 : 1.38;
    for (const s of [-1, 1]) {
      const B = (u, v) => H([s * u, v]);
      if (s > 0) {
        const r = T.form([kapsel(B(96, 170), B(124, 236), 18, 15), kapsel(B(124, 236), B(138, 280), 15, 13)], C.geweih, { kontur: 5, d: 5, schraff: false });
        T.linie([B(104, 196), B(130, 250)], 2.4, F.geweihL, { ref: r });
        const pl = T.form([kurve([B(116, 270, 1), B(158, 280, 1), B(152, 306, 1), B(112, 296, 1)])], C.metall, { kontur: 4.4, d: 3, schraff: false });   // Metallplatte
        for (const q of [[124, 280], [144, 292]]) T.form([ellipse(...B(q[0], q[1]).slice(0, 2), 3.4, 3.4)], { h: 0xdfe6f5, s: 0x8a94a8, r: 0xdfe6f5, l: 0x2c3244, g: 0xffffff }, { d: 0.5, kontur: 1.6, schraff: false });
        T.linie([B(124, 296), B(150, 288)], 2, 0x2c3244, { ref: pl });
        T.form([kapsel(B(146, 306), B(160, 346), 13, 10), kapsel(B(160, 346), B(206, 380), 9, 5), kapsel(B(158, 330), B(114, 372), 8, 4)], C.geweih, { kontur: 4.6, d: 4, schraff: false });
      } else {
        const m = [B(96, 170), B(132, 226 * gr * 0.9 + 8), B(152, 290 * gr), B(150, 340 * gr)];
        const r = T.form([kapsel(m[0], m[1], 17, 14), kapsel(m[1], m[2], 14, 11), kapsel(m[2], m[3], 11, 6), kapsel(m[1], B(214, 250 * gr), 11, 5), kapsel(m[2], B(220, 330 * gr), 9, 4), kapsel(m[2], B(112, 350 * gr), 9, 4), kapsel(m[3], B(190, 400 * gr), 8, 4), kapsel(m[1], B(200, 205 * gr), 9, 4)], C.geweih, { kontur: 5, d: 5, schraff: false });
        T.linie([B(100, 190), B(134, 240 * gr), B(152, 300 * gr)], 2.4, F.geweihL, { ref: r }); T.linie([B(138, 258 * gr), B(190, 256 * gr)], 2, F.geweihL, { ref: r });
      }
    }
  }
  function ohren() {                                                                                   // lange, schmale Rentierohren seitlich schräg nach oben
    for (const s of [-1, 1]) {
      const o = (q) => q.map(([u, v]) => P([s * u - si * 20, v]));
      const r = T.form([kurve(o([[96, 140], [150, 150], [220, 186], [262, 226, 1], [228, 120], [160, 88], [104, 104]]))], C.fell, { d: 8, schraff: false, kontur: 6 });
      T.clip(r, kurve(o([[118, 136], [164, 146], [222, 184], [246, 208], [216, 130], [160, 104]])), 0xe8a88a); T.linie(o([[120, 130], [170, 140], [230, 190]]), 3, F.fellL, { ref: r, a: 0.5, e: 0.5 });
      for (const [a, b] of [[[150, 96], [160, 86]], [[190, 108], [204, 100]]]) T.linie(o([a, b]), 3, F.fellH, { ref: r, a: 0.6, e: 0.4 });
    }
  }
  function auge(s) {
    const cx = s * 52, cy = 118, off = Math.max(0, Math.min(1.1, Z.lid)), { hoch, zorn } = Z.braue, g = (q) => q.map((p) => G(p));
    const by = 158 + hoch * 10, zn = zorn * 9;
    T.linie(g([[cx - s * 20, by - zn - 2], [cx, by + 3 - zn * 0.3], [cx + s * 20, by - 3 + zn * 0.6]]), 8, F.fellL, { a: 0.6, e: 0.1 });   // Brauenfell
    if (Z.auge === 'bogen') { T.linie(g([[cx - 18, cy - 2], [cx - 8, cy + 10], [cx, cy + 12], [cx + 8, cy + 10], [cx + 18, cy - 2]]), 6, TINTE, { a: 0.35, e: 0.35 }); return; }
    if (Z.auge === 'gluecklich') {                                                                       // ^ ^ – Augen zu vor Freude, Tränenglanz
      T.linie(g([[cx - 18, cy - 4], [cx - 6, cy + 10], [cx, cy + 12], [cx + 6, cy + 10], [cx + 18, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
      T.linie(g([[cx - 14, cy - 12], [cx, cy - 6], [cx + 14, cy - 12]]), 3, 0xffffff, { alpha: 0.9, a: 0.5, e: 0.5 }); return;
    }
    if (off < 0.1) { T.linie(g([[cx - 16, cy + 2], [cx, cy - 6], [cx + 16, cy + 2]]), 6, TINTE, { a: 0.35, e: 0.35 }); return; }
    const rx = 15, ry = Z.auge === 'weit' ? 23 : 18 * Math.min(1, off) + 2;
    const r = T.flaeche([g(ellipse(cx, cy, rx, ry))], { farbe: F.auge, kontur: 3.6 });
    T.clip(r, g(ellipse(cx - 5, cy + ry * 0.38, 5.4, 6.4)), 0xffffff); T.clip(r, g(ellipse(cx + 5, cy - ry * 0.4, 2.6, 3)), 0xffffff);
    T.clip(r, g(ellipse(cx, cy - ry * 0.1, rx * 0.8, ry * 0.7)), 0x2a1a18, { alpha: 0.6 });
  }
  function traenen() {
    if (Z.traenen <= 0) return;
    for (const s of [-1, 1]) {
      const n = Z.traenen, cx = s * 60, t = T.flaeche([kurve([[cx - 7, 100], [cx + 7, 100], [cx + 12, 60 - 20 * n], [cx + 8, 30 - 40 * n], [cx - 8, 30 - 40 * n], [cx - 12, 60 - 20 * n]].map((p) => G(p)))], { farbe: F.traene, kontur: 2.8 });
      T.linie([[cx - 3, 96], [cx - 4, 50 - 36 * n]].map((p) => G(p)), 3, 0xffffff, { ref: t });
    }
  }
  function mundZeichnen(l, r) {
    let M = MUND[Z.mund] ?? MUND.normal; const m = Z.mundAuf, strich = !!M.linie;
    l([[0, 70], [0, 54]], 3.4, F.fellL);                                                                 // Nasenrinne
    if (strich) { if (m < 0.06) { l(M.linie, 4.4, TINTE); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]);
    const f = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' ? F.zahn : F.mund, kontur: 3.8 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, fa) => T.clip(f, kurve(p).map((q) => G(q)), fa);
    if (M.zahn === 'ganz') { for (const t of [-0.6, -0.2, 0.2, 0.6]) T.linie([G([t * b, oy + 6]), G([t * b * 0.95, uy - 2])], 2, 0xaaa7b2, { ref: f, a: 0.8, e: 0.8 }); }
    else { c([[-18, uy - 8], [0, uy + 8 + m * 4], [18, uy - 8], [0, uy - 16]], F.zunge); if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 8]), [b, o[0][1] - 5], [0, oy - 9], [-b, o[0][1] - 5]], F.zahn); }
  }
  function kopfVorn() {
    const kf = Z.mundAuf * 9 + (MUND[Z.mund]?.kiefer ?? 0);
    const halb = [[0, -6 - kf], [44, -2 - kf * 0.9], [84, 16 - kf * 0.6], [110, 44], [128, 60, 1], [112, 74], [132, 88, 1], [114, 100], [118, 132], [110, 166], [84, 196], [44, 210], [0, 214]];   // Backen mit Fellzacken
    const aussen = [...halb, ...halb.slice(1, -1).map(([u, v, e]) => [-u, v, e]).reverse()];
    const r = T.form([kurve(aussen.map(([u, v, e]) => P([u + si * (v < 70 ? 20 : 8), v, e])))], C.fell, { d: 14 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-60, 12], [-72, 52], [-56, 100], [-22, 118], [22, 118], [56, 100], [72, 52], [60, 12], [0, 0]].map((p) => G(p))), F.creme);          // heller Schnauzenbereich
    T.clip(r, kurve([[-40, 36], [-48, 70], [-24, 96], [24, 96], [48, 70], [40, 36], [0, 28]].map((p) => G(p))), 0xf8ead0);
    for (const s of [-1, 1]) { for (const [a, b] of [[[90, 120], [104, 126]], [[96, 90], [110, 94]], [[84, 150], [96, 158]], [[100, 60], [112, 64]]]) l([[s * a[0], a[1]], [s * b[0], b[1]]], 3, F.fellL, { a: 0.3, e: 0.3 }); }
    for (const s of [-1, 1]) l([[s * 40, 40], [s * 52, 58], [s * 50, 82]], 2.6, F.cremeL, { a: 0.3, e: 0.3 });                                       // Schnauzenfalte
    for (const [a, b] of [[[-30, 178], [-26, 196]], [[0, 182], [0, 202]], [[30, 178], [26, 196]]]) l([a, b], 4, F.fellL, { a: 0.3, e: 0.3 });             // Stirnfell
    for (const s of [-1, 1]) auge(s);
    const n = T.form([ellipse(...G([0, 84], 8).slice(0, 2), 26 * KG, 22 * KG)], C.nase, { d: 6, kontur: 4.6, schraff: false });
    T.clip(n, ellipse(...G([-8, 92], 8).slice(0, 2), 8, 5), 0xffffff); T.clip(n, ellipse(...G([9, 76], 8).slice(0, 2), 12, 6), 0x1c6cb8, { alpha: 0.5 });
    for (const s of [-1, 1]) T.linie([G([s * 8, 70], 8), G([s * 12, 78], 8)], 2.4, F.naseL, { ref: n });
    mundZeichnen(l, r); traenen();
  }
  function hut() {
    const N = ([u, v, e]) => { const q = dreh([u, v - 170], Z.hutWinkel); return H([q[0], q[1] + 170, e]); }, n = (q) => q.map(N);
    const kr = T.form([kurve(n([[-132, 176, 1], [-118, 198], [-60, 208], [0, 210], [60, 208], [118, 198], [132, 176, 1], [110, 160], [0, 154], [-110, 160]]))], C.hut, { d: 9, kontur: 5.4 });
    T.linie(n([[-122, 176], [-80, 166], [-30, 162]]), 4.4, F.hutH, { ref: kr });
    const kp = T.form([kurve(n([[-86, 184, 1], [-88, 260], [-92, 400, 1], [-60, 410], [0, 414], [60, 410], [92, 400, 1], [88, 260], [86, 184, 1], [40, 172], [0, 168], [-40, 172]]))], C.hut, { d: 17, kontur: 5.4 });
    T.linie(n([[-76, 380], [-70, 300], [-70, 230]]), 6, F.hutH, { ref: kp }); T.linie(n([[-92, 404], [0, 416], [92, 404]]), 4, F.hutL, { ref: kp, a: 0.8, e: 0.8 });
    const bd = T.form([kurve(n([[-86, 184, 1], [-87, 226, 1], [-40, 220], [0, 218], [40, 220], [87, 226, 1], [86, 184, 1], [40, 172], [0, 168], [-40, 172]]))], { h: 0xd8507e, s: 0xa03060, r: 0xc04070, l: 0x701a3a, g: 0xff90b8 }, { d: 6, kontur: 4, schraff: false });
    void bd;
    const arm = (a) => { const c = Math.cos(a), si2 = Math.sin(a), L = 74, W2 = 15; return kurve(n([[-L, -W2, 1], [L, -W2, 1], [L, W2, 1], [-L, W2, 1]].map(([x, y, e]) => [x * c - y * si2, 306 + x * si2 + y * c, e]))); };
    const kz = T.form([arm(Math.PI / 4), arm(-Math.PI / 4)], C.kreuz, { d: 6, kontur: 4.4, schraff: false });      // weißes X auf dem rosa Hut
    T.linie(n([[-44, 346], [44, 262]]), 4, 0xffffff, { ref: kz, a: 0.5, e: 0.5 });
  }

  // ---------- Baumstamm zum Verstecken (Pose verstecken) ----------
  function stamm() {
    const b = 6, w = 96, top = 560, r = T.form([kurve([[b, -4, 1], [b - 6, 80], [b + 2, 200], [b - 4, 340], [b + 4, top - 80], [b - 8, top, 1], [b + w + 8, top - 6, 1], [b + w - 2, top - 90], [b + w + 4, 300], [b + w - 4, 160], [b + w + 6, -4, 1]])], C.rinde, { d: 16, kontur: 6 });
    for (const [x0, h0, h1] of [[24, 20, 280], [46, 80, 420], [66, 10, 200], [84, 150, 480]]) T.linie([[x0, h0], [x0 + 5, (h0 + h1) / 2], [x0 - 3, h1]], 3.4, F.rindeS, { ref: r, a: 0.4, e: 0.4 });
    T.form([ellipse(b + 50, 330, 12, 18)], C.rinde, { d: 2, kontur: 3, schraff: false });
    for (const [x0, y0, a] of [[b + w, 440, 0.4], [b + w + 2, 500, 0.9]]) { T.linie([[x0, y0], [x0 + 40, y0 + 20 * a]], 8, 0x2e1a0c); T.linie([[x0, y0], [x0 + 40, y0 + 20 * a]], 5, F.rinde); T.form([ellipse(x0 + 52, y0 + 26 * a, 22, 14, 0.3)], { h: F.blatt, s: F.blattS, r: 0x3a8030, l: 0x1c4a14, g: 0x8ad06a }, { d: 3, kontur: 3, schraff: false }); }
  }

  // ---------- Zusammensetzen ----------
  function zeichne() {
    kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    for (const X of lage('ganz_hinten')) arm(X);
    geweih(); ohren();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);
    hose(); koerper();
    for (const X of lage('hinter')) arm(X);
    kopfVorn(); hut();
    for (const X of lage('vor')) arm(X);
    if (Z.versteck) { stamm(); }
    T.ende();
  }
  const nullen = (Z0, K0) => {
    for (const n in K0) K0[n].rotation.z = 0; K0.becken.position.set(0, 158, 0);
    Object.assign(Z0, { arm: { L: 'hinter', R: 'hinter' }, fuss: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, versteck: 0, hutWinkel: 0 });
  };
  const fig = machFig(R, Z, {
    name: 'chopper_plus', GES, POSEN, MASSE, GRENZEN, zeichne, T, F, nullen,
    setzeGesicht: (g) => Object.assign(Z, { mund: g.mund, auge: g.auge, braue: { hoch: g.hoch, zorn: g.zorn }, traenen: g.traenen ?? 0 }),
  });
  fig.fussY = 27; fig.skala = nach2 ? 1.12 : 1; fig.hoehePx = 765;
  return fig;
}

export const POSEN = {
  stehen(fig, Z, K) { fig.stelle('L', [56, 27]).stelle('R', [-56, 27]).greife('L', [118, 190], 0.05).greife('R', [-118, 190], -0.05); K.kopf.rotation.z = 0.02; },
  verstecken(fig, Z, K) {                                               // duckt sich halb hinter den (zu dünnen) Baumstamm, rechte Seite verdeckt, spät dran: Hut und Geweih ragen seitlich heraus
    Z.versteck = 1; K.becken.position.set(-30, 150, 0); K.brust.rotation.z = -0.18; K.hals.rotation.z = 0.1; K.kopf.rotation.z = 0.22; Z.hutWinkel = -0.12;
    fig.stelle('L', [20, 27]).stelle('R', [-76, 27]);
    fig.greife('R', [-8, 330], 0.2, { knick: 1 }); Z.arm.R = 'vor'; fig.greife('L', [64, 190], 0.1, { knick: 1 }); Z.arm.L = 'hinter';
  },
  jubeln(fig, Z, K) {                                                   // beide Hufe hoch, Hut wackelt, breite Beine
    K.brust.rotation.z = 0.03; K.kopf.rotation.z = 0.08; Z.hutWinkel = 0.1; fig.stelle('L', [80, 27]).stelle('R', [-80, 27]);
    fig.greife('L', [150, 500], 2.9, { knick: -1 }); fig.greife('R', [-150, 500], -2.9, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.arm = { L: 'vor', R: 'vor' };
  },
  weinen(fig, Z, K) {                                                   // beide Hufe vor den Augen, Schultern hängen
    K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.06; K.kopf.rotation.z = -0.1; fig.stelle('L', [56, 27]).stelle('R', [-56, 27]);
    fig.greife('L', [70, 440], 2.6, { knick: -1 }); fig.greife('R', [-70, 440], -2.6, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.arm = { L: 'vor', R: 'vor' };
  },
};
