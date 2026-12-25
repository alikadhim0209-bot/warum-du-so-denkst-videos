// figur_admiral_plus.js – die Marine-Admirale Kizaru (Borsalino) und Akainu (Sakazuki) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe grandline.
// Aufruf: erstelleAdmiral(stil, { x, y, massstab, wer: 'kizaru' | 'akainu' }). Gleiche Schnittstelle wie Ruffy/Shanks (POSEN, GRENZEN, pose, gesicht, greife, stelle, lider, mund, blick, punkte, aktualisiere).
// MASSSTAB: Die Figur wird INTERN in „Shanks-Einheiten“ gebaut (Skelett MASSE wie Shanks) und das Wurzel-Objekt um SK vergrößert:
//   Kizaru 3,02 m = HOEHE_PX 2570 px (SK 1,52), Akainu 3,06 m = HOEHE_PX_AKAINU 2600 px (SK 1,54), Ruffy 1,74 m = 1479 px (850 px je Meter).
//   `massstab` = 1 ist der echte Maßstab. EMPFOHLENER FILM-MASSSTAB für Hochformat 1080×1920 mit Ruffy daneben: FILM_MASSSTAB = 0.6 (Kizaru ≈ 1540 px, Ruffy bleibt 1479 px bei massstab 1).
//   Liniendicken wachsen mit SK mit (der Riese wirkt gleich „tuschig“ wie die anderen, nicht dünner).
// Körperbau: beide haben DASSELBE Skelett (Gliedlängen MASSE), aber eigene Breite bw: Kizaru schlaksig-schmal (bw 0,80), Akainu massig-breit (bw 1,22). Schulter-, Hüft- und Fußabstand folgen bw.
// FARBEN (Wiki opwiki/fandom war beim Bau nicht erreichbar: HTTP 402 / SSL-Fehler; Farben und Merkmale nach Gedächtnis des Manga/Anime – bitte abnehmen lassen):
//  Kizaru: helles Gelb gestreifter Anzug (Grund F.kizaru.anzug, dunklere Nadelstreifen), braunes Hemd, orange Krawatte, runde Sonnenbrille mit bernsteinfarbenen Gläsern, schmales langes Gesicht,
//          wellig zurückgekämmtes dunkles Haar mit Koteletten, schmaler Oberlippenbart, schlaksig, Marine-Mantel (weiß, Gerechtigkeit-Schriftzeichen als abstrakte Striche auf dem Rücken) lose über den Schultern mit goldenen Schulterstücken.
//  Akainu: dunkelroter Anzug, schwarzes Hemd mit offenem Kragen, Tattoo auf der Brust (dunkelblau), Blume am Revers (links = Bild rechts), weiße Marine-Mütze mit dunkelblauem Band, Schirm und goldenem Möwen-Abzeichen,
//          kurzes schwarzes Haar mit Koteletten, kantiges Gesicht mit schweren Brauen, Stirnfalten und Augenringen, Marine-Mantel wie Kizaru.
// ZUSTAND (stufenlos 0..1, auch je Bild setzbar): fig.zustand.licht (Kizaru: Finger-Laser aus der Zeig-Hand + Lichtfunken), fig.zustand.lava (Akainu: rechter Arm/Faust aus Lava; ≥0,75 ganzer Arm, sonst ab dem Ellbogen).
// Hände: 'locker', 'offen', 'faust', 'zeig' (Zeigefinger ausgestreckt, Laserquelle).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { locke } from './tusche2d.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const HOEHE_PX = 2570, HOEHE_PX_AKAINU = 2600, FILM_MASSSTAB = 0.6;
const SK = { kizaru: 1.52, akainu: 1.54 }, BW = { kizaru: 0.80, akainu: 1.22 }, AW = { kizaru: 0.72, akainu: 1.18 };   // Skalierung, Körperbreite, Armdicke
const mk = (h, s, r, l, g) => ({ h, s, r, l, g });
export const F = {
  haut: 0xf0c8a0, hautS: 0xc88a60, hautL: 0x8a4a2c, hautH: 0xfde0c0, nagel: 0xfbdcc4,
  mantel: 0xf4f4f1, mantelS: 0xb4bccd, mantelL: 0x7d86a0, mantelR: 0xd7dbe6, navy: 0x1c2a5a, navyS: 0x0e1634, gold: 0xe2b23c, goldS: 0xa8761c,
  schuh: 0x2a2228, schuhS: 0x0f0b10, schuhG: 0x6a5a66, zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
  lava: 0xf0561a, lavaS: 0xb02a0c, lavaR: 0x8a1c08, lavaK: 0x35140e, lavaG: 0xffd060, licht: 0xfff1a0, lichtK: 0xffffff,
  kizaru: { anzug: 0xf3dc6a, anzugS: 0xc2a43a, anzugL: 0x8a7020, anzugH: 0xfff0a0, streifen: 0xb99a2a, hemd: 0x7a4a30, hemdS: 0x4c2c1c, hemdL: 0x2a160c, krawatte: 0xd8561e, haut: 0xf0c8a0,
    haar: 0x2a2220, haarS: 0x15100f, haarL: 0x0a0707, haarG: 0x74645e, brille: 0xe8903a, braue: 0x2a2220 },
  akainu: { anzug: 0xb8161c, anzugS: 0x7c0c14, anzugL: 0x4a060c, anzugH: 0xf0605a, streifen: 0x9a1018, hemd: 0x1c1820, hemdS: 0x0c0a10, hemdL: 0x3c3848, krawatte: 0x1c1820, haut: 0xe2ac80,
    haar: 0x15121a, haarS: 0x08060c, haarL: 0x020104, haarG: 0x4a4660, braue: 0x0e0b10, tattoo: 0x1d2740, blume: 0xf6e86a, blumeK: 0xe8e0d0 },
};
const palette = (wer) => {
  const w = F[wer], skin = { h: w.haut, s: wer === 'kizaru' ? 0xc88a60 : 0xb87848, r: 0xdea67c, l: F.hautL, g: F.hautH };
  return {
    haut: skin, anzug: mk(w.anzug, w.anzugS, w.anzugS === 0 ? 0 : (wer === 'kizaru' ? 0xd7bd50 : 0x9a1018), w.anzugL, w.anzugH), hemd: mk(w.hemd, w.hemdS, w.hemd, w.hemdL ?? w.hemdS, w.hemdL ?? 0x888888),
    krawatte: mk(w.krawatte, wer === 'kizaru' ? 0x9a3a14 : 0x0c0a10, wer === 'kizaru' ? 0xb84818 : 0x14111a, 0x2a0c04, wer === 'kizaru' ? 0xf08a50 : 0x3c3848),
    mantel: mk(F.mantel, F.mantelS, F.mantelR, F.mantelL, 0xffffff), gold: mk(F.gold, F.goldS, 0xcf9c2c, 0x6e4a10, 0xfff0a0), navy: mk(F.navy, F.navyS, 0x14204a, 0x3a4a86, 0x5a6ab0),
    schuh: mk(F.schuh, F.schuhS, 0x3a2e36, 0x050305, F.schuhG), haar: mk(w.haar, w.haarS, w.haar, w.haarL, w.haarG), lava: mk(F.lava, F.lavaS, F.lavaR, 0x4a0e04, F.lavaG),
    weiss: mk(0xf6f6f2, 0xb8bccb, 0xd8dae4, 0x7d86a0, 0xffffff),
  };
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 250, unterarm: 232, oberschenkel: 406, unterschenkel: 394, knoechel: 84 };      // intern (Shanks-Einheiten); echte Größe = × SK
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen (wie Shanks): Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x
const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 76], [18, 92], [11, 103]], [[6, 57], [7, 84], [3, 101], [-4, 112]], [[-7, 56], [-8, 80], [-12, 96], [-18, 106]], [[-20, 50], [-23, 69], [-26, 81], [-30, 89]]],
    d: [[20, 14], [38, 36], [38, 62]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [33, 80], [39, 98], [43, 112]], [[7, 58], [11, 90], [13, 109], [14, 124]], [[-8, 57], [-12, 86], [-15, 104], [-18, 118]], [[-22, 50], [-33, 72], [-39, 86], [-44, 97]]],
    d: [[20, 12], [48, 28], [66, 48]] },
  faust: { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
    f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]],
    d: [[26, 12], [38, 30], [30, 50]] },
};
HAND.zeig = { fl: HAND.faust.fl, f: [[[21, 52], [24, 92], [26, 128], [27, 160]], ...HAND.faust.f.slice(1)], d: HAND.faust.d };      // Zeigefinger lang und gerade, der Rest Faust
const FR = [9.0, 9.4, 9.0, 7.9];

// Münder (Kopf-Koordinaten, Kinn = 0)
const MUND = {
  laecheln: { o: [[-43, 58, 1], [-22, 50], [0, 48], [22, 50], [43, 58, 1]], u: [[33, 40], [17, 32], [0, 30], [-17, 32], [-33, 40]], zahn: 'ganz', falten: 1 },
  lachen: { o: [[-48, 60, 1], [-26, 54], [0, 52], [26, 54], [48, 60, 1]], u: [[42, 30], [24, 4], [0, -2], [-24, 4], [-42, 30]], zahn: 'oben', kiefer: 12, falten: 1 },
  zu: { linie: [[-27, 44], [-9, 41], [10, 41], [27, 45]] }, ernst: { linie: [[-25, 41], [0, 43], [25, 40]] },
  hohn: { linie: [[-26, 40], [-8, 40], [12, 44], [30, 56], [38, 60]], falten: 1 },                                   // schiefes Grinsen, rechte Bildseite hoch
  wut: { o: [[-38, 44, 1], [-19, 53], [0, 55], [19, 53], [38, 44, 1]], u: [[41, 25, 1], [19, 20], [0, 19], [-19, 20], [-41, 25, 1]], zahn: 'ganz' },
  traurig: { linie: [[-25, 37], [-9, 43], [9, 43], [25, 37]] },
  schreck: { o: [[-19, 46], [0, 55], [19, 46]], u: [[22, 24], [0, 9], [-22, 24]], kiefer: 8 },
  klein: { o: [[-21, 46, 1], [0, 47], [21, 46, 1]], u: [[14, 35], [0, 31], [-14, 35]] },
};
const GES0 = {
  lachen: { mund: 'lachen', auge: 'bogen', offen: 0.74, zorn: 0, hoch: 0.6 }, neutral: { mund: 'zu', auge: 'normal', offen: 0.74, zorn: 0, hoch: 0 },
  ernst: { mund: 'ernst', auge: 'normal', offen: 0.72, zorn: 0.7, hoch: -0.3 }, wut: { mund: 'wut', auge: 'normal', offen: 0.8, zorn: 1.2, hoch: -0.45 },
  traurig: { mund: 'traurig', auge: 'normal', offen: 0.62, zorn: -1, hoch: 0.25 }, schreck: { mund: 'schreck', auge: 'normal', offen: 1.35, zorn: -0.4, hoch: 1 },
  hohn: { mund: 'hohn', auge: 'normal', offen: 0.6, zorn: 0.35, hoch: 0.1 },
};
const GES = {
  kizaru: { standard: { mund: 'hohn', auge: 'normal', offen: 0.55, zorn: 0, hoch: 0.2 }, ...GES0 },
  akainu: { standard: { mund: 'ernst', auge: 'normal', offen: 0.78, zorn: 0.9, hoch: -0.4 }, ...GES0 },
};

export function erstelleAdmiral(stil, { x = 540, y = 230, massstab = 1, wer = 'kizaru' } = {}) {
  if (!SK[wer]) throw new Error('wer muss kizaru oder akainu sein');
  const kiz = wer === 'kizaru', bw = BW[wer], aw = AW[wer], C = palette(wer), W0 = F[wer], KG = kiz ? 0.92 : 1.1, fw = kiz ? -20 : 10, HG = kiz ? 1.22 : 1.5, tw = kiz ? 0.8 : 1.2, mw = kiz ? 0.78 : 1.06;
  const wurzel = new THREE.Group(); wurzel.name = wer; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab * SK[wer]);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 905]); kn('bauch', 'becken', [0, 1005]); kn('brust', 'bauch', [0, 1140]); kn('hals', 'brust', [0, 1368]); kn('kopf', 'hals', [0, 1418]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', sx = s * 170 * bw;
    kn('oberarm_' + X, 'brust', [sx, 1322]); kn('unterarm_' + X, 'oberarm_' + X, [sx, 1072]); kn('hand_' + X, 'unterarm_' + X, [sx, 840]);
    kn('oberschenkel_' + X, 'becken', [s * 60 * bw, 884]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 60 * bw, 478]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 60 * bw, 84]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {
    lid: 1, augeOffen: 0.74, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.15, zorn: 0 }, mund: kiz ? 'hohn' : 'ernst', auge: 'normal',
    licht: 0, lava: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0,
  };
  let W = {}, zeigS = null, faustS = null;
  const fk = () => {
    W = {};
    const lauf = (n, p, a) => {
      const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z;
      W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A);
    };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 940) / 220)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(([u, v, e]) => rumpf([u * bw, v, e]));                                        // Rumpf-Koordinaten: x wird mit der Körperbreite skaliert
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const entlang = (p, q, s, f = 1) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w * f, p[1] + u[1] * l * t + u[0] * s * w * f, e];
  };
  const wx = (t) => Z.wind * 40 * t * t, wy = (t) => Z.windY * 30 * t * t;
  const streifen = (r, fn, farbe, breite = 2.2) => { if (kiz) fn((l) => T.linie(l, breite, farbe, { ref: r, a: 0.9, e: 0.9 })); };

  // ---------- Bein: Schuh + Anzughose ----------
  const FS = 1.14;
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * FS * (0.9 + 0.1 * tw), v * FS], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const sh = T.form([kurve([[-34, 30], [26, 30], [34, -8], [60, -24], [96, -32], [112, -44], [110, -60], [92, -68], [-34, -68], [-44, -44]].map(fp))], C.schuh, { d: 10, schraff: false });
    T.linie([[-42, -64], [40, -66], [104, -62]].map(fp), 7, 0x050305, { ref: sh }); T.linie([[46, -26], [84, -33], [104, -42]].map(fp), 4.2, F.schuhG, { ref: sh });
    T.linie([[-10, 26], [-12, -8], [-4, -30]].map(fp), 2.6, 0x4a3c46, { ref: sh });
    const b = rohr([h, k, f.p], [[0, 80 * tw], [0.2, 64 * tw], [0.5, 52 * tw], [0.74, 46 * tw], [0.95, 40 * tw + 2], [1, 40 * tw + 3]], 28, 0.2), r = T.form(b.polys, C.anzug, { d: 18 });
    const Q = entlang(h, f.p, s, 1);
    streifen(r, (L) => { for (const q of [-0.72, -0.36, 0, 0.36, 0.72]) L([b.an(0.04, q), b.an(0.5, q), b.an(0.96, q)]); }, W0.streifen, 2);
    T.linie([b.an(0.22, 0.1), b.an(0.6, 0.12), b.an(0.95, 0.08)], 2.6, C.anzug.l, { ref: r, a: 0.7, e: 0.7 });                          // Bügelfalte
    T.falte(r, [b.an(0.46, 0.9), b.an(0.5, 0.4), b.an(0.54, 0.0)], 12, C.anzug); T.falte(r, [b.an(0.1, -0.9), b.an(0.18, -0.4), b.an(0.3, -0.1)], 11, C.anzug);
    T.linie([b.an(0.93, -1), b.an(0.93, 0), b.an(0.93, 1)], 3, C.anzug.l, { ref: r, a: 0.7, e: 0.7 });                                  // Saum
    T.linie([b.an(0.1, -0.95), b.an(0.4, -0.95), b.an(0.8, -0.9)], 5, C.anzug.g, { ref: r, a: 0.3, e: 0.3 });
  }
  const BUND = [[-118, 975, 1], [0, 965], [118, 975, 1], [124, 900], [112, 850], [50, 826], [0, 820], [-50, 826], [-112, 850], [-124, 900]];

  // ---------- Hand ----------
  function hand(X, arm, pal = C.haut, hg = 1) {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = HG * Z.handGr[X] * hg, m = -s * Z.daumen[X], c = Z.handBiegung[X], lava = pal === C.lava;
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    const el = (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); };
    const art = Z.hand[X], H = HAND[art] ?? HAND.locker, fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([...arm, kurve(H.fl.map(P))], pal, { d: 14 });
    const teil = (pl) => T.form(pl, pal, { kontur: 4.6, d: 5.5, schraff: false });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g * (kiz ? 0.9 : 1.05) * (art === 'zeig' && i === 0 ? 0.9 : 1), [bx, by] = f[0];
      const kurz = art === 'faust' || (art === 'zeig' && i > 0), segs = [0, 1, 2].slice(0, kurz ? 2 : 3);
      const fr = teil(segs.map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (kurz) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, pal.l, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, pal.l, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), lava ? pal.g : F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), pal.h);
      if (!kurz) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, pal.l);
      if (!kurz && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, pal.l);
      if (art === 'zeig' && i === 0) zeigS = { p: P([f[3][0], f[3][1] + 8]), d: (() => { const a = P(f[1]), b = P(f[3]), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })() };
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), pal.h);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, pal.l, { ref: dr });
    if (art === 'faust' || art === 'zeig') faustS = faustS ?? null;
    if (X === 'R') { const o = P([0, 40]); faustS = { p: o }; }
    return ref;
  }

  // ---------- Arm: Anzugärmel mit weißer Manschette (Akainu rechts: Lava) ----------
  function lavaKruste(ref, b, n, seed) {
    for (let i = 0; i < n; i++) {
      const t = 0.06 + ((i * 0.37 + seed) % 0.88), q = Math.sin(i * 2.7 + seed * 5) * 0.8, r = 0.2 + 0.12 * ((i * 3) % 4), p = b.an(t, q), u = b.an(t + 0.07, q * 0.6 + 0.3), v = b.an(t + 0.02, q * 0.6 - 0.5);
      T.clip(ref, kurve([p, [(p[0] + u[0]) / 2 + 6, (p[1] + u[1]) / 2 + 3], u, [(u[0] + v[0]) / 2 - 7, (u[1] + v[1]) / 2], v]), F.lavaK, { alpha: 0.95 });
      if (i % 2) T.linie([p, u, b.an(t + 0.16, -q)], 3.4, F.lavaG, { ref, a: 0.5, e: 0.2 });
    }
  }
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const hs = [e[0] + (h[0] - e[0]) * 0.86, e[1] + (h[1] - e[1]) * 0.86], lava = X === 'R' && !kiz && Z.lava > 0.02, ganz = Z.lava >= 0.75;
    const prof = [[0, 48 * aw], [0.12, 50 * aw], [0.3, 45 * aw], [0.5, 40 * aw], [0.57, 40 * aw], [0.72, 42 * aw], [0.9, 38 * aw], [1, 38 * aw]];
    if (lava) {
      const lp = ganz ? [a, e, hs] : [e, [e[0] + (hs[0] - e[0]) * 0.5, e[1] + (hs[1] - e[1]) * 0.5], hs];
      const bb = ganz ? [[0, 72 * aw], [0.3, 76 * aw], [0.5, 70 * aw], [0.7, 72 * aw], [1, 68 * aw]] : [[0, 62 * aw], [0.4, 68 * aw], [1, 68 * aw]];
      const b = rohr(lp, bb, 28, 0.3), ref = hand(X, b.polys, C.lava, 1.3);
      lavaKruste(ref, b, 10, 0.17); T.falte(ref, [b.an(0.3, 0.9), b.an(0.35, 0.3), b.an(0.4, -0.1)], 12, C.lava);
      if (!ganz) {                                                                                      // Rest des verbrannten Ärmels am Oberarm
        const o = rohr([a, [a[0] + (e[0] - a[0]) * 0.5, a[1] + (e[1] - a[1]) * 0.5], [a[0] + (e[0] - a[0]) * 0.97, a[1] + (e[1] - a[1]) * 0.97]], [[0, 48 * aw], [0.5, 42 * aw], [1, 40 * aw]], 28, 0.3), ro = T.form(o.polys, C.anzug, { d: 17 });
        T.falte(ro, [o.an(0.4, 0.9), o.an(0.45, 0.3), o.an(0.5, 0)], 11, C.anzug);
        T.clip(ro, kurve([o.an(0.9, -1.2), o.an(0.93, -0.5), o.an(0.88, 0), o.an(0.95, 0.5), o.an(0.9, 1.2), o.an(1.3, 1.2), o.an(1.3, -1.2)]), F.lava);
        T.linie([o.an(0.9, -1), o.an(0.94, -0.3), o.an(0.9, 0.3), o.an(0.95, 0.9)], 3.6, F.lavaG, { ref: ro, a: 0.8, e: 0.8 });
      }
      const g = W['hand_R'].p;                                                                          // Glut um die Faust
      for (const [rr, al] of [[200, 0.14], [140, 0.2], [96, 0.28]]) T.clip(0, ellipse(g[0] + 4, g[1] - 56, rr * 0.9, rr), 0xff8a2a, { alpha: al });
      return;
    }
    hand(X, [kapsel([e[0] + (h[0] - e[0]) * 0.7, e[1] + (h[1] - e[1]) * 0.7], h, 24, 23)]);
    const b = rohr([a, e, hs], prof, 28, 0.3), r = T.form(b.polys, C.anzug, { d: 17 });
    const q = (v) => v * s;
    for (const [l, w] of [[[b.an(0.5, q(0.95)), b.an(0.53, q(0.4)), b.an(0.52, q(-0.1))], 13], [[b.an(0.6, q(-0.95)), b.an(0.575, q(-0.4)), b.an(0.6, q(0.15))], 12],
      [[b.an(0.16, q(0.95)), b.an(0.22, q(0.45)), b.an(0.3, q(0.25))], 11], [[b.an(0.36, q(-0.9)), b.an(0.4, q(-0.4))], 9], [[b.an(0.78, q(0.9)), b.an(0.83, q(0.35)), b.an(0.84, q(-0.1))], 10]]) T.falte(r, l, w, C.anzug);
    streifen(r, (L) => { for (const v of [-0.6, 0, 0.6]) L([b.an(0.04, v), b.an(0.5, v), b.an(0.96, v)]); }, W0.streifen, 2);
    const mb = T.form([kurve([U(0.8, -41 * aw, 1), U(0.8, 41 * aw, 1), U(0.875, 38 * aw, 1), U(0.875, -38 * aw, 1)])], C.weiss, { d: 9, kontur: 5.5, schraff: false });   // Manschette
    T.linie([U(0.815, -36 * aw), U(0.82, 0), U(0.815, 36 * aw)], 2.4, 0x7d86a0, { ref: mb, a: 0.8, e: 0.8 });
    const kp = U(0.84, 22 * aw); T.flaeche([ellipse(kp[0], kp[1], 4.6, 4.6)], { farbe: F.gold, kontur: 2.2 });
  }
  function achsel(s) {
    if (X_lava(s)) return;
    const r = T.flaeche([kurve(R([[s * 104, 1366], [s * 150, 1356], [s * 156, 1262], [s * 136, 1236], [s * 108, 1262]]))], { farbe: W0.anzug, kontur: 0 });
    T.falte(r, R([[s * 150, 1280], [s * 132, 1262], [s * 118, 1236]]), 9, C.anzug);
  }
  const X_lava = (s) => s < 0 && !kiz && Z.lava >= 0.75;

  // ---------- Marine-Mantel (lose über den Schultern) ----------
  function mantelHinten() {
    const a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [150, 1374], [224, 1318], [270, 1180], [296 + a, 900], [320 + w, 620], [332 + w, 330 + y, 1], [236 + w, 310 + y], [150 + w, 334 + y], [60 + w, 314 + y],
      [-30 + w, 336 + y], [-120 + w, 312 + y], [-210 + w, 334 + y], [-332 + w, 324 + y, 1], [-320 + w, 620], [-296 + a, 900], [-270, 1180], [-224, 1318], [-150, 1374]]))], C.mantel, { d: 24 });
    for (const [u, o, b] of [[-250, 1150, 18], [-196, 1000, 15], [248, 1120, 18], [190, 960, 15], [-150, 860, 14], [150, 840, 14], [-4, 760, 13], [-90, 700, 12], [84, 720, 12]])
      T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8) + a * 0.5, (o + 380) / 2], [u + (u < 0 ? -18 : 18) + w, 372 + y]]), b, C.mantel);
    for (const u of [-296, 278]) T.linie(R([[u, 1080], [u * 1.06 + a, 800], [u * 1.11 + w, 420 + y]]), 5, F.mantelL, { ref: r });
    // Schriftzeichen „Gerechtigkeit“ als abstrakte Striche (kein echtes Schriftbild), dunkelblau, groß auf dem Rücken
    for (let i = 0; i < 4; i++) {
      const o = 1200 - i * 150;
      for (const [p, q] of [[[-60, o], [60, o - 6]], [[0, o + 40], [4, o - 70]], [[-46, o - 34], [-6, o - 52]], [[24, o - 40], [58, o - 70]]]) T.linie(R([p, q]), 11, F.navy, { ref: r, a: 0.9, e: 0.8 });
    }
    T.linie(R([[-326 + w, 352 + y], [-120 + w, 340 + y], [60 + w, 342 + y], [326 + w, 356 + y]]), 2.6, F.mantelL, { ref: r, a: 0.8, e: 0.8 });
  }
  function mantelSchulter(s) {
    const a = wx(0.5) * 0.6;
    const p = [[s * 40, 1412, 1], [s * 100, 1404], [s * 176, 1378], [s * 236, 1324], [s * 250, 1262, 1], [s * 216, 1280], [s * 164, 1316], [s * 106, 1350], [s * 56, 1368, 1]];
    const r = T.form([kurve(R(p))], C.mantel, { d: 13, kontur: 6.5 });
    T.linie(R([[s * 52, 1402], [s * 104, 1392], [s * 170, 1364], [s * 220, 1320]]), 4.6, 0xffffff, { ref: r, a: 0.3, e: 0.2 });
    T.falte(r, R([[s * 150, 1372], [s * 140, 1344], [s * 120, 1340]]), 9, C.mantel);
    // goldenes Schulterstück mit Fransen
    const ep = R([[s * 200, 1348]])[0], e = T.form([ellipse(ep[0], ep[1], 46 * Math.sqrt(bw), 22)], C.gold, { d: 7, kontur: 5, schraff: false });
    for (let i = -3; i <= 3; i++) T.linie([[ep[0] + i * 12, ep[1] - 10], [ep[0] + i * 12 + a * 0.3, ep[1] - 44]], 3.6, F.gold, { a: 0.9, e: 0.6 });
    T.linie([[ep[0] - 30, ep[1] + 4], [ep[0], ep[1] + 9], [ep[0] + 30, ep[1] + 4]], 2.4, F.goldS, { ref: e });
  }

  // ---------- Rumpf: Hals (Haut), Hemd, Anzugjacke ----------
  function koerper() {
    const h = [[43, 1442], [45, 1404], [74, 1386], [112, 1374], [112, 1300], [62, 1200], [0, 1116]];
    const r = T.form([kurve(R([...h, ...sp(h.slice(0, -1), -1).reverse()]))], C.haut, { d: 20 });
    const k = W.kopf, ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
    T.clip(r, ab(0), C.haut.s); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), C.haut.s);
    for (const s of [-1, 1]) { const l = (p, w) => T.linie(R(p), w, F.hautL, { ref: r }); l(sp([[14, 1364], [44, 1359], [84, 1370]], s), 4); l(sp([[28, 1426], [20, 1396], [11, 1370]], s), 3); }
    if (!kiz) T.linie(R([[0, 1354], [1, 1290], [0, 1196]]), 3.4, F.hautL, { ref: r });
  }
  function hemd() {
    const top = kiz ? [[-64, 1412, 1], [-30, 1420], [0, 1424], [30, 1420], [64, 1412, 1]] : [[-64, 1410, 1], [-18, 1382], [0, 1250], [18, 1382], [64, 1410, 1]];
    const r = T.form([kurve(R([...top.slice(0, 3), ...(kiz ? [] : []), ...top.slice(3), [56, 900, 1], [-56, 900, 1]].filter(Boolean)))], C.hemd, { d: 12, schraff: false });
    for (let v = 1330; v > 1140; v -= 62) { const p = rumpf([0, v]); T.flaeche([ellipse(p[0], p[1], 4.4, 4.4)], { farbe: 0xd9dbe4, kontur: 2 }); }
    if (!kiz) {                                                                                         // Tattoo auf der Brust (im offenen Kragen)
      const t = (p, w = 4.4) => T.linie(R(p), w, W0.tattoo, { a: 0.8, e: 0.8, alpha: 0.95 });
      t([[0, 1350], [0, 1262]], 5); t([[-22, 1346], [-8, 1300], [0, 1286], [8, 1300], [22, 1346]]); t([[-14, 1318], [0, 1304], [14, 1318]], 3.6); t([[-6, 1275], [0, 1262], [6, 1275]], 3.6);
      t([[-30, 1330], [-26, 1304]], 3.6); t([[30, 1330], [26, 1304]], 3.6);
    } else {                                                                                            // Krawatte
      const k = rumpf([0, 1344]), tr = T.form([kurve(R([[-16, 1356, 1], [16, 1356, 1], [20, 1330], [30, 1170], [0, 1124, 1], [-30, 1170], [-20, 1330]]))], C.krawatte, { d: 10, kontur: 5.5 });
      T.falte(tr, R([[-12, 1300], [-14, 1220], [-8, 1160]]), 9, C.krawatte);
      const kn2 = T.form([ellipse(k[0], k[1], 20, 18)], C.krawatte, { d: 6, kontur: 5, schraff: false });
      T.linie([[k[0] - 10, k[1] + 8], [k[0], k[1] - 2], [k[0] + 10, k[1] + 8]], 2.4, F.hautL, { ref: kn2, a: 0.1, e: 0.1, alpha: 0 });
    }
  }
  function jacke(s) {
    const a = Z.atem * 4, ho = kiz ? 0 : 6;
    const r = T.form([kurve(R([[s * 38, 1410, 1], [s * 92, 1394], [s * 150, 1366], [s * 190, 1326], [s * (190 + a), 1256], [s * (180 + a), 1180], [s * 164, 1090], [s * 150, 1010], [s * (150 + ho), 940, 1],
      [s * (150 + ho), 892, 1], [s * 20, 886, 1], [s * 14, 1140], [s * 46, 1230], [s * 70, 1310], [s * 64, 1392]]))], C.anzug, { d: 17 });
    const fa = (q, w) => T.falte(r, R(q), w, C.anzug);
    fa([[s * 172, 1240], [s * 140, 1212], [s * 120, 1172]], 13); fa([[s * 152, 1104], [s * 120, 1074], [s * 100, 1034]], 12); fa([[s * 132, 1004], [s * 100, 990], [s * 70, 996]], 11);
    fa([[s * 64, 960], [s * 70, 1000], [s * 62, 1050]], 9);
    streifen(r, (L) => { for (const u of [48, 78, 108, 138, 168]) L(R([[s * u, 1290 - u * 0.2], [s * (u + 4), 1100], [s * (u + 6), 900]])); }, W0.streifen, 2.2);
    T.linie(R([[s * 20, 1136], [s * 22, 1000], [s * 20, 892]]), 2.8, C.anzug.l, { ref: r, a: 0.9, e: 0.9 });                // Vorderkante
    T.linie(R([[s * 150, 1010], [s * 148, 940]]), 3, C.anzug.l, { ref: r });
    if (s > 0) for (const v of [1030, 960]) { const p = rumpf([s * 30 * bw, v]); T.flaeche([ellipse(p[0], p[1], 7, 7)], { farbe: C.gold.h, kontur: 2.4 }); }
    const l = T.form([kurve(R([[s * 64, 1392, 1], [s * 108, 1362], [s * 98, 1316], [s * 76, 1290], [s * 46, 1232], [s * 14, 1140], [s * 20, 1200], [s * 36, 1290], [s * 56, 1356]]))], C.anzug, { d: 7, kontur: 5, schraff: false });   // Revers
    T.linie(R([[s * 64, 1388], [s * 100, 1360], [s * 90, 1318]]), 3.2, C.anzug.g, { ref: l, a: 0.2, e: 0.2 });
    T.linie(R([[s * 96, 1330], [s * 84, 1318], [s * 70, 1320]]), 2.4, C.anzug.l, { ref: l });                              // Kerbe
    if (!kiz && s > 0) {                                                                                   // Blume am linken Revers (Bild rechts)
      const b = R([[s * 84, 1300]])[0];
      for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; T.form([ellipse(b[0] + Math.cos(w) * 14, b[1] + Math.sin(w) * 14, 11, 8, w)], mk(W0.blume, 0xc8b850, 0xe8d860, 0x7a6a14, 0xfffbd0), { d: 3, kontur: 3, schraff: false }); }
      T.form([ellipse(b[0], b[1], 8, 8)], mk(0xe8902a, 0xa85a12, 0xd8801c, 0x6a3408, 0xffd070), { d: 3, kontur: 3, schraff: false });
    }
  }
  function kragen(s) {
    const r = T.form([kurve(R([[s * 37, 1418, 1], [s * 88, 1398], [s * 80, 1334, 1], [s * 44, 1362]]))], C.hemd, { d: 8, kontur: 5.5, schraff: false });
    T.linie(R([[s * 46, 1404], [s * 60, 1366], [s * 76, 1344]]), 2.2, C.hemd.l, { ref: r });
  }
  function hosenBund() { T.flaeche([kurve(R(BUND))], { farbe: W0.anzug, kontur: 0 }); }

  // ---------- Kopf ----------
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k);
  function kopfHinten() {
    const h = ([u, v]) => H([u - si * 30, v]);
    let l, kern;
    if (kiz) { l = [[[-50, 172], [-100, 70], 40, 0.14], [[-54, 134], [-104, 20], 38, 0.12], [[-50, 100], [-90, -14], 36, 0.1], [[-40, 76], [-70, -28], 32, 0.08],
      [[50, 172], [102, 78], 40, -0.14], [[54, 134], [106, 26], 38, -0.12], [[50, 100], [92, -10], 36, -0.1], [[40, 76], [72, -24], 32, -0.08]]; kern = ellipse(0, 130, 76, 100); }
    else { l = [[[-80, 150], [-100, 100], 40, 0.1], [[80, 150], [100, 100], 40, -0.1]]; kern = ellipse(0, 128, 92, 94); }
    const r = T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), kern.map(h)], C.haar, { kontur: 6, d: 8, schraff: false });
    if (kiz) for (const [a, b] of [[[-76, 134], [-96, 100]], [[-76, 104], [-90, 50]], [[-66, 72], [-76, 14]], [[76, 136], [96, 108]], [[78, 106], [92, 60]]]) T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2 + 3], b].map(h), 3.6, W0.haarL, { ref: r });
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {
      const o = (q) => q.map(([u, v]) => P([s * (u + fw) - si * 24, v]));
      const r = T.form([kurve(o([[72, 132], [87, 142], [98, 132], [96, 108], [85, 90], [74, 92]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[79, 130], [90, 130], [89, 110], [81, 102]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 12 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = kiz ? [[0, -34 - kf], [14, -30 - kf * 0.95], [32, -12 - kf * 0.7], [48, 22 - kf * 0.3], [58, 66], [64, 112], [66, 150], [62, 196], [40, 228], [0, 238]]
      : [[0, -16 - kf], [30, -14 - kf * 0.95], [62, -2 - kf * 0.7], [84, 28 - kf * 0.3], [92, 70], [95, 112], [95, 150], [90, 196], [58, 228], [0, 236]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 20 : 8), v])))], C.haut, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-100, 160, 1], [-56, 178], [0, 172], [56, 180], [100, 166, 1], [100, 250, 1], [-100, 250, 1]].map(H)), C.haut.s);
    l([[-60 + fw, 96], [-54 + fw, 60], [-44 + fw, 34]], 5, C.haut.s, { a: 0.2, e: 0.2 });
    for (const s of [-1, 1]) auge(s, r);
    T.linie([[-2, 112], [-7, 96], [-9, 82], [-3, 75], [7, 77]].map((p) => G(p, 8)), 4.6, TINTE, { ref: r, a: 0.1, e: 0.3 });
    T.linie([[12, 80], [16, 85], [14, 90]].map((p) => G(p, 8)), 3, F.hautL, { ref: r });
    if (kiz) { l([[-30, 60], [-14, 66], [0, 63], [14, 66], [30, 60]], 7, W0.haar, { a: 0.4, e: 0.4 }); l([[-38 + 4, 76], [-44, 40], [-40, 10]], 3.4, F.hautL, { a: 0.3, e: 0.3 }); l([[34, 76], [40, 40], [36, 8]], 3.4, F.hautL, { a: 0.3, e: 0.3 }); l([[-6, 20], [0, 16], [6, 20]], 2.6, F.hautL); }   // Oberlippenbart, Wangenfalten
    else { for (const s of [-1, 1]) { l([[s * 50, 82], [s * 56, 52], [s * 48, 26]], 4, F.hautL, { a: 0.3, e: 0.3 }); l([[s * 24, 148], [s * 56, 134]], 2.8, F.hautL, { a: 0.3, e: 0.3 }); } l([[-50, 188], [0, 194], [50, 188]], 3.4, F.hautL, { a: 0.2, e: 0.2 }); l([[-40, 204], [0, 208], [40, 204]], 3, F.hautL, { a: 0.2, e: 0.2 }); }   // Stirnfalten, Wangenfalten
    mundZeichnen(l);
    haarVorn();
    if (!kiz) kappe(([u, v, e]) => { const q = dreh([u * 1.12, (v - 165) * 1.12], 0); return H([q[0], q[1] + 165 + 8, e]); });
  }
  function haarVorn() {
    let v, haube;
    if (kiz) {
      v = [[[-66 + fw, 200], [-70 + fw, 100], 30, 0.08], [[-60 + fw, 196], [-60 + fw, 120], 22, -0.06], [[66 - fw, 200], [72 - fw, 104], 30, -0.08], [[60 - fw, 196], [62 - fw, 126], 22, 0.06],
        [[-40, 224], [-52, 200], 26, 0.1], [[-12, 236], [-16, 206], 26, 0.1], [[16, 236], [20, 204], 26, -0.1], [[42, 224], [52, 198], 26, -0.1]];
      haube = kurve([[-70, 168, 1], [-74, 214], [-52, 252], [-10, 268], [34, 262], [66, 240], [76, 208], [70, 168, 1], [56, 200], [22, 214], [-8, 216], [-44, 206]].map((p) => H([p[0] + si * 14, p[1], p[2]])));
    } else {
      v = [[[-88, 170], [-96, 110], 28, 0.06], [[88, 170], [96, 110], 28, -0.06]];
      haube = kurve([[-92, 166, 1], [-96, 196], [-80, 220], [0, 226], [80, 220], [96, 196], [92, 166, 1], [74, 190], [0, 196], [-74, 190]].map((p) => H([p[0] + si * 14, p[1], p[2]])));
    }
    const polys = v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(([q, z]) => H([q + si * 10, z])));
    polys.push(haube);
    const hr = T.form(polys, C.haar, { kontur: 3.6, d: 7, schraff: false });
    const hl = (q, b, f, o = {}) => T.linie(q.map(([a, z]) => H([a + si * 14, z])), b, f, { ref: hr, ...o });
    if (kiz) {
      for (const [a, b] of [[[-50, 244], [-6, 258], [40, 246]], [[-62, 224], [-20, 244], [30, 232]], [[-40, 206], [-4, 224], [46, 216]]]) hl(a.length ? [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 8], b] : [a, b], 3.2, W0.haarL);
      hl([[-56, 236], [-24, 252], [10, 258]], 5, W0.haarG);
    } else hl([[-70, 210], [-20, 220], [30, 220]], 4, W0.haarG);
    hl([[-72 + fw, 150], [-72 + fw, 120]], 4, W0.haarG);
  }
  function kappe(N) {
    const n = (q) => q.map(N), hS = { schraffFarbe: 0x7d86a0 };
    const sch = T.form([kurve(n([[-118, 192, 1], [-80, 166], [0, 158], [80, 166], [118, 192, 1], [96, 214], [0, 220], [-96, 214]]))], C.navy, { d: 9, kontur: 5.5, schraff: false });    // Schirm
    T.linie(n([[-92, 208], [0, 214], [92, 208]]), 3, F.navyS, { ref: sch, a: 0.8, e: 0.8 }); T.linie(n([[-110, 178], [-60, 166]]), 5, 0x5a6ab0, { ref: sch });
    const c = T.form([kurve(n([[-108, 196, 1], [-124, 232], [-118, 268], [-74, 292], [0, 300], [74, 292], [118, 268], [124, 232], [108, 196, 1], [54, 184], [0, 180], [-54, 184]]))], C.weiss, { d: 18, ...hS });
    T.falte(c, n([[-70, 288], [-84, 262], [-92, 232]]), 11, C.weiss); T.falte(c, n([[54, 292], [78, 266], [88, 236]]), 10, C.weiss);
    const bd = T.form([kurve(n([[-108, 196, 1], [-112, 222, 1], [-54, 214], [0, 211], [54, 214], [112, 222, 1], [108, 196, 1], [54, 184], [0, 180], [-54, 184]]))], C.navy, { d: 10, kontur: 5 });   // Band
    T.linie(n([[-92, 210], [-50, 204], [-10, 202]]), 3.4, 0x5a6ab0, { ref: bd });
    const e = n([[0, 252]])[0];                                                                                   // goldenes Möwen-Abzeichen
    T.form([ellipse(e[0], e[1], 26, 24)], C.gold, { d: 5, kontur: 4.5, schraff: false });
    T.linie([[e[0] - 18, e[1] + 4], [e[0] - 7, e[1] + 12], [e[0], e[1] + 2], [e[0] + 7, e[1] + 12], [e[0] + 18, e[1] + 4]], 4.4, 0xfff7e0, { a: 0.8, e: 0.8 });
    T.linie([[e[0], e[1] + 2], [e[0], e[1] - 14]], 3.2, 0xfff7e0, { a: 0.8, e: 0.8 });
  }
  function auge(s, r) {
    const cx = s * (kiz ? 31 : 41), cy = 118, ek = kiz ? 0.74 : 0.82, { hoch, zorn } = Z.braue, by = cy + 26 + hoch * 9, zn = zorn * 9, g = (q) => q.map((p) => G(p));
    if (Z.auge === 'bogen' && !kiz) {
      T.linie(g([[cx - 24, cy - 4], [cx - 13, cy + 7], [cx, cy + 10], [cx + 13, cy + 7], [cx + 24, cy - 4]]), 6.5, TINTE, { a: 0.35, e: 0.35 });
    } else T.auge(([u, v]) => G([cx + s * u * ek, cy + v * ek]), { offen: Z.lid * Z.augeOffen, zorn, blick: [Z.blick[0] * s, Z.blick[1]], iris: kiz ? [0x2a1a10, 0x5a3a22, 0x9a6a44] : [0x1c1210, 0x3a2216, 0x6a4a32], haut: C.haut, gr: ek });
    if (kiz) {                                                                                                  // runde Sonnenbrille, bernsteinfarbene Gläser
      const lens = ellipse(cx, cy + 1, 37, 35).map((p) => G(p));
      T.clip(r, lens, F.kizaru.brille, { alpha: Z.auge === 'bogen' ? 0.95 : 0.82 });
      T.clip(r, kurve(ellipse(cx, cy - 8, 30, 14).map((p) => G([p[0], p[1] + 14]))), 0xffd08a, { alpha: 0.35 });
      T.linie([...lens, lens[0]], 5.4, TINTE, { a: 1, e: 1 });
      T.linie(g([[cx - s * 22, cy + 22], [cx - s * 8, cy + 28], [cx + s * 6, cy + 26]]), 3.4, 0xffffff, { a: 0.1, e: 0.1, alpha: 0.7 });
      T.linie(g([[cx + s * 36, cy + 4], [s * (74 + fw), cy + 12]]), 4.6, TINTE, { a: 1, e: 1 });
      if (s > 0) T.linie(g([[-cx + 36 + 2, cy + 3], [cx - 36 - 2, cy + 3]]), 4.2, TINTE, { a: 1, e: 1 });
    }
    const dick = kiz ? 6.4 : 13;
    const bb = kiz ? [[cx - s * 25, by + 14 - zn - 3], [cx - s * 5, by + 18 - zn * 0.3], [cx + s * 26, by + 12 + zn * 0.5]] : [[cx - s * 25, by - zn - 3], [cx - s * 5, by + 3 - zn * 0.3], [cx + s * 28, by - 3 + zn * 0.7]];
    T.linie(g(bb), dick, W0.braue, { a: 0.8, e: 0.15 });
    if (!kiz) { T.linie(g([[cx - s * 22, cy - 24], [cx, cy - 30], [cx + s * 22, cy - 24]]), 3.4, F.hautL, { a: 0.2, e: 0.2 }); T.linie(g([[cx - s * 24, cy + 4], [cx, cy - 6], [cx + s * 26, cy + 2]]), 2.6, F.hautL, { a: 0.1, e: 0.2 }); }
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.zu; const m = Z.mundAuf, strich = !!M.linie, falten = M.falten, sx = (a) => a.map(([p, q, e]) => [p * mw, q, e]);
    if (falten) for (const s of [-1, 1]) l([[s * 54 * mw, 68], [s * 61 * mw, 61], [s * 61 * mw, 50]], 4);
    l([[-10, 16 - m * 16], [1, 14 - m * 16], [11, 17 - m * 16]], 3, F.hautL);
    if (strich) { if (m < 0.06) { l(sx(M.linie), kiz ? 4.4 : 6); if (Z.mund === 'hohn') l([[40 * mw, 60], [44 * mw, 52]], 3, F.hautL); return; } M = MUND.klein; }
    const o = sx(M.o), u = sx(M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e])), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.4 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.8, -0.58, -0.36, -0.12, 0.12, 0.36, 0.58, 0.8]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-26 * mw, uy - 14], [0, uy + 13 + m * 6], [26 * mw, uy - 14], [0, uy - 28]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 9], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, o[0][1] - 9]], F.zahn);
    }
  }

  // ---------- Zusatzeffekte: Licht (Kizaru) und Lava-Glut (Akainu) ----------
  function effekte() {
    if (kiz && Z.licht > 0.02 && zeigS) {
      const L = Z.licht, [tx, ty] = zeigS.p, [dx, dy] = zeigS.d, len = 1300 * L, e = [tx + dx * len, ty + dy * len], m = [tx + dx * len / 2, ty + dy * len / 2];
      T.linie([[tx, ty], m, e], 62 * L, F.kizaru.brille, { a: 1, e: 0.4, alpha: 0.28 }); T.linie([[tx, ty], m, e], 36 * L, 0xffe07a, { a: 1, e: 0.4, alpha: 0.6 });
      T.linie([[tx, ty], m, e], 18 * L, F.licht, { a: 1, e: 0.4, alpha: 0.95 }); T.linie([[tx, ty], m, e], 7 * L, 0xffffff, { a: 1, e: 0.3 });
      for (const [r, al, f] of [[120, 0.16, 0xffe07a], [78, 0.3, 0xfff1a0], [44, 0.7, 0xffffff]]) T.clip(0, ellipse(tx, ty, r * L, r * L), f, { alpha: al });
    }
    if (kiz && Z.licht > 0.02) {                                                                                   // Lichtfunken um den Körper
      const c = W.brust.p;
      for (let i = 0; i < 14; i++) { const w = i * 2.4, rr = 300 + (i % 5) * 70, px = c[0] + Math.cos(w) * rr * 1.1, py = c[1] - 120 + Math.sin(w * 1.3) * rr * 0.9, sz = 18 + (i % 3) * 8;
        T.linie([[px - sz, py], [px, py + 2], [px + sz, py]], 4, F.licht, { a: 0.1, e: 0.1, alpha: 0.85 * Z.licht }); T.linie([[px, py - sz], [px + 2, py], [px, py + sz]], 4, F.licht, { a: 0.1, e: 0.1, alpha: 0.85 * Z.licht }); }
    }
    if (!kiz && Z.lava > 0.02 && faustS) {
      const [fx, fy] = faustS.p;
      for (let i = 0; i < 12; i++) { const w = i * 2.1 + 0.4, rr = 70 + (i % 4) * 40 * Z.lava, px = fx + Math.cos(w) * rr, py = fy + Math.sin(w) * rr * 1.2 + 40;
        T.linie([[px, py], [px + 8, py + 26], [px + 2, py + 50]], 7 - (i % 3), i % 2 ? 0xffb43a : F.lava, { a: 0.9, e: 0.1, alpha: 0.9 }); }
    }
  }

  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    begrenze(); fk(); kopfLage(); T.beginne(); zeigS = null; faustS = null;
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    mantelHinten();
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);
    koerper(); hemd();
    for (const s of [-1, 1]) jacke(s);
    for (const s of [-1, 1]) kragen(s);
    for (const X of lage('hinter')) { arm(X); achsel(X === 'L' ? 1 : -1); }
    for (const s of [-1, 1]) mantelSchulter(s);
    kopfVorn();
    for (const X of lage('vor')) { arm(X); achsel(X === 'L' ? 1 : -1); mantelSchulter(X === 'L' ? 1 : -1); }
    effekte();
    T.ende();
  }

  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'admiral_plus', wer, bw, gesichter: Object.keys(GES[wer]), farben: F, zeichner: T, masse: MASSE, hoehePx: (wer === 'akainu' ? HOEHE_PX_AKAINU : HOEHE_PX) * massstab,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[wer][n] ?? GES[wer].standard; Object.assign(Z, { mund: g.mund, auge: g.auge, augeOffen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn } }); return fig; },
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const a = W['oberarm_' + X].p, [t1, t2] = ik(a, ziel, MASSE.oberarm, MASSE.unterarm, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, MASSE.oberschenkel, MASSE.unterschenkel, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 905, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, licht: 0, lava: 0 });
}
const sanft = (K, X) => { const b = K['hand_' + X], r = Math.atan2(Math.sin(b.rotation.z), Math.cos(b.rotation.z)); b.rotation.z = Math.max(-1.05, Math.min(1.05, r)); };
const B = 84;
export const POSEN = {
  stehen(fig, Z, K) {                                                       // aufrecht-lässig, Kizaru leicht schief mit geneigtem Kopf
    const b = fig.bw, k = fig.wer === 'kizaru'; K.kopf.rotation.z = k ? 0.1 : 0.02; if (k) { K.brust.rotation.z = -0.03; K.becken.rotation.z = 0.02; }
    fig.stelle('L', [96 * b, B]).stelle('R', [-96 * b, B]).greife('L', [(k ? 206 : 218) * b, 850], 0.06).greife('R', [-(k ? 206 : 218) * b, 850], -0.06);
  },
  zeigen(fig, Z, K) {                                                       // Zeigefinger der linken Hand (Bild rechts) auf das Ziel, Kizaru: Finger-Laser
    const b = fig.bw, k = fig.wer === 'kizaru'; K.becken.position.set(6, 897, 0); K.brust.rotation.z = -0.06; K.kopf.rotation.z = 0.06;
    fig.stelle('L', [110 * b, B]).stelle('R', [-100 * b, B]);
    const s = [170 * b, 1322], w = 42 * Math.PI / 180; fig.greife('L', [s[0] + 470 * Math.cos(w), s[1] + 470 * Math.sin(w)], null, { knick: 1 }); Z.hand.L = 'zeig'; Z.arm.L = 'vor'; if (k) Z.licht = 1;
    fig.greife('R', [-206 * b, 850], -0.06);
  },
  ausholen(fig, Z, K) {                                                     // rechte Faust (Bild links) hoch hinter den Kopf gezogen, Lava-Faust
    const b = fig.bw; K.becken.position.set(10, 886, 0); K.becken.rotation.z = -0.03; K.brust.rotation.z = 0.12; K.kopf.rotation.z = -0.03;
    fig.stelle('R', [-150 * b, B]).stelle('L', [150 * b, B]);
    fig.greife('R', [-(170 * b) - 150, 1720], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; if (fig.wer === 'akainu') Z.lava = 1;
    fig.greife('L', [250 * b, 920], 0.2); Z.hand.L = 'locker';
  },
  zuschlagen(fig, Z, K) {                                                   // Faust voll nach vorn-unten durchgezogen
    const b = fig.bw; K.becken.position.set(-12, 876, 0); K.becken.rotation.z = 0.05; K.bauch.rotation.z = -0.1; K.brust.rotation.z = -0.14; K.kopf.rotation.z = 0.1;
    fig.stelle('R', [-190 * b, B]).stelle('L', [150 * b, B]);
    fig.greife('R', [-(170 * b) - 380, 1010], 0.2, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; if (fig.wer === 'akainu') Z.lava = 1;
    fig.greife('L', [230 * b, 1000], 0.5); Z.hand.L = 'faust'; sanft(K, 'L');
  },
};
