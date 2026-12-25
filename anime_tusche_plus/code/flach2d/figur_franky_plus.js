// figur_franky_plus.js – Franky (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung vor dem Zeitsprung (Water 7 / Enies Lobby bis Thriller Bark).
// Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter): Franky 2,40 m = rund 2040 px bis zum Scheitel der Tolle (Skelett = Ruffy-Skelett × 1,379,
// Schultern breiter, Rumpf/Arme/Beine in eigenen, deutlich massigeren Maßen). Export: erstelleFranky(stil, { x, y, massstab, nach2 }). nach2 (Aussehen nach den zwei Jahren,
// nur für Gruppenbild-Momente): kurze Hose und Hemd weg → Weste/Mantel-Look entfällt, hier vereinfacht: dunkles Hemd statt Hawaii, grüne Hose wird nicht gebaut – nur Outfit-/Frisurwechsel
// (Tolle kürzer, Hemd dunkelblau mit hellen Streifen, Badehose gelb-schwarz). Empfohlener Film-Maßstab neben Ruffy im Hochformat: 0,85 (sonst ragt der Scheitel aus 1920 px).
// Merkmale (FIGUREN_REFERENZ.md/opwiki): hellblaue hochstehende Tolle nach vorn mit Koteletten, dunkle Sonnenbrille, große Metallnase, Kinn mit DREI Zacken, Hawaiihemd offen
// (violett mit gelben Palmen und rosa Blüten), dunkelblaue „Battle Pants“, sehr dicke hautfarbene Unterarme mit je einem blauen Stern, sehr große goldene Kette, barfuß.
// Eigene Gesichtszüge: eckiges breites Gesicht, schwere Brauenwülste, Lachfalten, Nieten an der Metallnase, breites Grinsen.
// FARBEN: Haut 0xf0c49c · Tolle 0x3fb8f0 · Hemd 0x7a45c8 · Palmen 0xf2d33c · Blüten 0xf06aa0 · Hose 0x24337a · Gold 0xe8b73a · Nase 0x8c98aa · Stern 0x1f5fc0.
// Posen: stehen, super (Arme über dem Kopf zusammen), hammer (baut), weinen. Gesichter: grinsen (Standard), neutral, ernst, wut, traurig, schreck, lachen, weinen.
import { TuschePlus as Tusche, rohr, kurve, TINTE, locke, ellipse, kapsel, geruest, machFig, entlang, dreh, sanft, handZeichnen } from './hilf_crew2_plus.js';

export const F = {
  haut: 0xf0c49c, hautS: 0xc88a60, hautL: 0x8a4a2c, hautH: 0xfde0c0, nagel: 0xfbdcc4,
  tolle: 0x3fb8f0, tolleS: 0x1b86c4, tolleL: 0x0f5a8c, tolleH: 0xb4ecff,
  hemd: 0x7a45c8, hemdS: 0x4a2490, hemdL: 0x2c1060, hemdH: 0xb490f0, palme: 0xf2d33c, palmeS: 0xb08a14, blute: 0xf06aa0,
  hose: 0x24337a, hoseS: 0x141e50, hoseL: 0x0a1030, hoseH: 0x5a74c8, gold: 0xe8b73a, goldS: 0xa8761c,
  nase: 0x8c98aa, naseS: 0x56627a, naseH: 0xe8f0ff, glas: 0x14161f, glasH: 0x6fb6ff, rahmen: 0x0c0c12, stern: 0x1f5fc0,
  zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, traene: 0xbfe4fb, holz: 0xb07a40, stahl: 0x9aa4b4,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xdea67c, l: F.hautL, g: F.hautH }, tolle: { h: F.tolle, s: F.tolleS, r: 0x2a98d0, l: F.tolleL, g: F.tolleH },
  hemd: { h: F.hemd, s: F.hemdS, r: 0x6334aa, l: F.hemdL, g: F.hemdH }, hose: { h: F.hose, s: F.hoseS, r: 0x1c2a68, l: F.hoseL, g: F.hoseH },
  gold: { h: F.gold, s: F.goldS, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 }, nase: { h: F.nase, s: F.naseS, r: 0x748096, l: 0x30384a, g: F.naseH },
  holz: { h: F.holz, s: 0x754a22, r: 0x996632, l: 0x4a2c12, g: 0xd9a868 }, stahl: { h: F.stahl, s: 0x5c6678, r: 0x7e889a, l: 0x2c3244, g: 0xeef4ff },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 220, unterarm: 206, oberschenkel: 364, unterschenkel: 348 };
export const SKALA = 1.379;                                                                         // 2,40 m / Ruffy 1,74 m
const MUND = {
  grinsen: { o: [[-70, 66, 1], [-38, 52], [0, 48], [38, 52], [70, 66, 1]], u: [[56, 34], [28, 14], [0, 8], [-28, 14], [-56, 34]], zahn: 'ganz' },
  lachen: { o: [[-66, 64, 1], [-34, 56], [0, 54], [34, 56], [66, 64, 1]], u: [[58, 22], [30, -10], [0, -18], [-30, -10], [-58, 22]], zahn: 'oben', kiefer: 16 },
  zu: { linie: [[-36, 48], [-14, 44], [10, 44], [34, 50]] }, ernst: { linie: [[-32, 42], [0, 45], [32, 41]] },
  wut: { o: [[-50, 46, 1], [-24, 56], [0, 58], [24, 56], [50, 46, 1]], u: [[52, 24, 1], [24, 18], [0, 17], [-24, 18], [-52, 24, 1]], zahn: 'ganz' },
  traurig: { o: [[-38, 28, 1], [-20, 44], [0, 48], [20, 44], [38, 28, 1]], u: [[22, 25], [0, 29], [-22, 25]], zahn: 'ganz' },
  schreck: { o: [[-24, 42], [0, 52], [24, 42]], u: [[28, 16], [0, 0], [-28, 16]], kiefer: 10 },
  heul: { o: [[-50, 52, 1], [-26, 62], [0, 64], [26, 62], [50, 52, 1]], u: [[50, 8], [28, -24], [0, -34], [-28, -24], [-50, 8]], zahn: 'oben', kiefer: 22 },
  klein: { o: [[-26, 46, 1], [0, 47], [26, 46, 1]], u: [[16, 34], [0, 30], [-16, 34]] },
};
const GES = {
  grinsen: { mund: 'grinsen', hoch: 0.2, zorn: 0 }, lachen: { mund: 'lachen', hoch: 0.8, zorn: 0 }, neutral: { mund: 'zu', hoch: 0, zorn: 0 },
  ernst: { mund: 'ernst', hoch: -0.2, zorn: 0.8 }, wut: { mund: 'wut', hoch: -0.4, zorn: 1.3 }, traurig: { mund: 'traurig', hoch: 0.5, zorn: -1, traenen: 0.4 },
  schreck: { mund: 'schreck', hoch: 1, zorn: -0.3 }, weinen: { mund: 'heul', hoch: 0.7, zorn: -1.2, traenen: 1 },
};
const fm = (p, f) => p;                                                                               // Platzhalter (Lesbarkeit)
void fm;

export function erstelleFranky(stil, { x = 540, y = 230, massstab = 1, nach2 = false } = {}) {
  const R = geruest('franky', { x, y, massstab }, [
    ['becken', null, [0, 800]], ['bauch', 'becken', [0, 890]], ['brust', 'bauch', [0, 1010]], ['hals', 'brust', [0, 1180]], ['kopf', 'hals', [0, 1226]],
    ...[-1, 1].flatMap((s) => { const X = s > 0 ? 'L' : 'R'; return [
      ['oberarm_' + X, 'brust', [s * 160, 1142]], ['unterarm_' + X, 'oberarm_' + X, [s * 160, 922]], ['hand_' + X, 'unterarm_' + X, [s * 160, 716]],
      ['oberschenkel_' + X, 'becken', [s * 62, 782]], ['unterschenkel_' + X, 'oberschenkel_' + X, [s * 62, 418]], ['fuss_' + X, 'unterschenkel_' + X, [s * 62, 70]]]; }),
  ], SKALA);
  const { K } = R, W = R.W_, an = R.an, T = new Tusche(stil, R.haut);
  const Z = {
    lid: 1, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.2, zorn: 0 }, mund: 'grinsen', traenen: 0, nach2,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0, hammer: 0,
  };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 830) / 190)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const Rr = (l) => l.map(rumpf), sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const hemdF = () => (Z.nach2 ? { h: 0x23305c, s: 0x131b3a, r: 0x1c2748, l: 0x0a1020, g: 0x6a80c0 } : C.hemd);

  // ---------- Bein: massig, barfuß; Badehose ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl * 1.12, v * 1.12], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const fuss = kurve([[-24, 10], [22, 10], [30, -14], [54, -30], [84, -38], [100, -46], [102, -58], [86, -66], [20, -66], [-30, -66], [-37, -52], [-31, -22]].map(fp));
    const bn = rohr([h, k, f.p], [[0, 70], [0.34, 52], [0.51, 42], [0.57, 40], [0.67, 48], [0.81, 36], [0.94, 25], [1, 27]], 28, 0.2), r = T.form([...bn.polys, fuss], C.haut, { d: 16 });
    for (const [u, v, a, b] of [[94, -50, 14, 12], [78, -46, 9, 9], [66, -42, 8, 8], [54, -38, 7, 7]]) T.linie([[u - a * 0.8, v + b * 0.95], [u - a * 1.1, v], [u - a * 0.8, v - b * 1.1]].map(fp), 3.2, F.hautL, { ref: r });
    T.clip(r, ellipse(...fp([96, -48]).slice(0, 2), 7, 6), F.nagel);
    T.linie([fp([-30, -64]), fp([40, -66]), fp([96, -64])], 4, F.hautS, { ref: r, a: 0.6, e: 0.6 });                  // Sohle: nackt, nur Schattenlinie
    const Q = entlang(k, f.p, s), O = entlang(h, k, s);
    T.linie([Q(0.03, -22), Q(0.07, -6), Q(0.05, 18)], 3.6, F.hautL, { ref: r }); T.linie([Q(0.2, 20), Q(0.38, 28), Q(0.54, 18)], 3.2, F.hautL, { ref: r });
    T.linie([Q(0.2, -24), Q(0.5, -10), Q(0.85, -8)], 2.6, F.hautL, { ref: r }); T.linie([O(0.62, -s * 36), O(0.78, -s * 30), O(0.9, -s * 24)], 6, F.hautH, { ref: r });
    // Badehose: Schlauch um den Oberschenkel bis zur Mitte
    const hq = entlang(h, k, s), w = Z.wind * 5;
    const hs = T.form([kurve([hq(-0.16, 62, 1), hq(0.05, 76), hq(0.3, 78), hq(0.52, 72 + w, 1), hq(0.54, 6), hq(0.52, -66 + w, 1), hq(0.3, -64), hq(0.05, -60, 1), hq(-0.16, -50, 1)])], C.hose, { d: 18 });
    T.falte(hs, [hq(0.2, -50), hq(0.3, -20), hq(0.32, 10)], 11, C.hose); T.falte(hs, [hq(0.4, 60), hq(0.44, 36), hq(0.42, 12)], 9, C.hose);
    T.linie([hq(0.5, 70), hq(0.52, 0), hq(0.5, -64)], 5, F.hoseH, { ref: hs, a: 0.9, e: 0.9 });
    if (Z.nach2) T.linie([hq(0.44, 74), hq(0.46, 0), hq(0.44, -64)], 9, 0xf2d33c, { ref: hs, a: 1, e: 1 });
  }
  function hosenBund() {
    const BUND = [[-112, 858, 1], [0, 846], [112, 858, 1], [120, 810], [118, 770], [64, 728], [0, 704], [-64, 728], [-118, 770], [-120, 810]];
    const r = T.form([kurve(Rr(BUND))], C.hose, { d: 14 });
    T.linie(Rr([[-112, 850], [0, 838], [112, 850]]), 9, F.hoseH, { ref: r, a: 1, e: 1 });
    T.linie(Rr([[-112, 826], [0, 816], [112, 826]]), 2.8, F.hoseL, { ref: r, a: 1, e: 1 }); T.linie(Rr([[2, 840], [5, 770], [1, 704]]), 4.6, TINTE, { ref: r });
    return r;
  }

  // ---------- Hand, Arm (riesige Unterarme mit Stern) ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1;
    handZeichnen(T, { w: W['hand_' + X], s, g: 1.22 * Z.handGr[X], art: Z.hand[X], daumen: Z.daumen[X], biegung: Z.handBiegung[X], arm, armLinien, C: C.haut, hautL: F.hautL, nagel: F.nagel, haut: F.haut, FR: [10.2, 10.6, 10, 8.8] });
  }
  function stern(ref, U, t, rr) {
    const p = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r0 = i % 2 ? rr * 0.42 : rr; return [Math.cos(a) * r0, Math.sin(a) * r0]; });
    T.clip(ref, p.map(([u, v]) => U(t + u / 300, v)), F.stern, {});
  }
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    const polys = rohr([a, e, h], [[0, 50], [0.11, 54], [0.23, 50], [0.33, 51], [0.44, 44], [0.5, 50], [0.58, 66], [0.74, 72], [0.9, 56], [1, 36]], 30, 0.3).polys;
    hand(X, polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([U(0.02, -30), U(0.07, 0), U(0.03, 28)], 3.6); l([U(0.1, 36), U(0.4, 44), U(0.7, 32)], 3.2); l([U(0.12, -40), U(0.45, -48), U(0.72, -36)], 3);
      l([U(0.9, 14), U(0.95, 22), U(0.99, 16)], 2.6); l([O(0.2, -s * 36), O(0.36, -s * 34), O(0.46, -s * 28)], 5, F.hautH);
      l([U(0.3, -s * 44), U(0.55, -s * 50), U(0.82, -s * 38)], 6, F.hautH);                                   // Lichtkante auf dem Riesenunterarm
      stern(r, U, 0.42, 30);                                                                              // blauer Stern
      T.linie(Array.from({ length: 11 }, (_, i) => { const a0 = Math.PI / 2 + i * Math.PI / 5, r0 = i % 2 ? 12.6 : 30; return U(0.42 + Math.cos(a0) * r0 / 300, Math.sin(a0) * r0); }), 2, 0x143e80, { ref: r, a: 1, e: 1 });
    });
    // kurzer Hemdärmel
    const sl = T.form([kapsel(O(-0.06, 0), O(0.5, 0), 64, 66)], hemdF(), { d: 13, kontur: 5.5 });
    T.linie([O(0.46, -64), O(0.48, 0), O(0.46, 64)], 3, hemdF().l, { ref: sl, a: 0.8, e: 0.8 }); T.falte(sl, [O(0.38, 46), O(0.3, 20), O(0.34, 0)], 10, hemdF());
    if (!Z.nach2) muster(sl, (t, q) => O(t, q), 0.04, 0.4);
  }

  // ---------- Hawaii-Muster (nur im Hemd sichtbar) ----------
  function palme(ref, p, a, g = 1) {
    for (let i = -2; i <= 2; i++) { const w = a + i * 0.55; T.linie([p, [p[0] + Math.cos(w) * 26 * g, p[1] + Math.sin(w) * 26 * g], [p[0] + Math.cos(w + 0.3 * Math.sign(i || 1)) * 46 * g, p[1] + Math.sin(w) * 44 * g - 10 * g * Math.abs(i)]], 8 * g, F.palmeS, { ref, a: 1, e: 0.2 }); T.linie([p, [p[0] + Math.cos(w) * 26 * g, p[1] + Math.sin(w) * 26 * g], [p[0] + Math.cos(w + 0.3 * Math.sign(i || 1)) * 46 * g, p[1] + Math.sin(w) * 44 * g - 10 * g * Math.abs(i)]], 5 * g, F.palme, { ref, a: 1, e: 0.2 }); }
    T.linie([[p[0] + 4, p[1] - 30 * g], [p[0] + 2, p[1] - 4]], 4, 0x6a4a18, { ref, a: 1, e: 1 });
  }
  function muster(ref, pos, t0, t1) {
    if (Z.nach2) return;
    for (let i = 0; i < 3; i++) { const t = t0 + (t1 - t0) * (i + 0.5) / 3, q = (i % 2 ? 1 : -1) * 26, p = pos(t, q); palme(ref, [p[0], p[1]], 1.57, 0.7); }
    const b = pos((t0 + t1) / 2, 0); T.form([ellipse(b[0], b[1] + 18, 8, 8)], { h: F.blute, s: 0xb03a70, r: 0xd0508a, l: 0x701a40, g: 0xffc0dc }, { d: 2, kontur: 2, schraff: false });
  }

  // ---------- Rumpf, Hemd, Kette ----------
  function koerper() {
    const at = Z.atem * 6, h = [[40, 1246], [44, 1210], [80, 1190], [136, 1176], [168, 1150], [168, 1096], [156 + at, 1050], [140 + at * 0.6, 980], [118, 900], [108, 846], [110, 800]];
    const r = T.form([kurve(Rr([...h, ...sp(h, -1).reverse()]))], C.haut, { d: 22 }), k = W.kopf;
    const ks = kurve([[-90, 60], [-76, 6], [-44, -34], [0, -50], [48, -40], [88, 0], [100, 60]]).map(([u, v]) => { const q = dreh([u * 1.15, v * 1.15], k.a); return [k.p[0] + q[0], k.p[1] + q[1] + 4]; });
    T.clip(r, ks.map(([u, v]) => [u + 2, v]), F.hautS); T.clip(r, ks.map(([u, v]) => [u + 2, v - 14]), 0x3a1a18, { muster: 2 }); T.clip(r, ks.map(([u, v]) => [u + 2, v - 28]), F.hautS);
    const l = (p, w, f = F.hautL) => T.linie(Rr(p), w, f, { ref: r });
    for (const s of [-1, 1]) {
      const m = (p, w) => l(sp(p, s), w);
      m([[16, 1176], [50, 1172], [100, 1186], [132, 1180]], 4.6); m([[28, 1238], [18, 1204], [10, 1180]], 3.4);
      m([[8, 1086], [40, 1066 - at], [90, 1070 - at], [136, 1100]], 5.4);                                      // Brustmuskel
      m([[16, 1010], [46, 1006]], 3.4); m([[16, 960], [44, 958]], 3.4); m([[14, 912], [40, 910]], 3.2); m([[50, 1040], [54, 980], [48, 920]], 3.2);
    }
    l([[0, 1160], [1, 1100], [0, 1070]], 3.8); l([[0, 1050], [2, 980], [0, 900]], 3.8); l([[-6, 880], [0, 872], [6, 880]], 4);
    l([[-80, 1146], [-60, 1152], [-40, 1148]], 8, F.hautH); l([[40, 1146], [60, 1150]], 7, F.hautH);
  }
  function hemd(s) {
    const r = T.form([kurve(Rr([[s * 50, 1216, 1], [s * 64, 1160], [s * 100, 1096], [s * 112, 1000], [s * 114, 930], [s * 118, 868, 1], [s * 160, 862], [s * 190, 872, 1], [s * 186, 960], [s * 174, 1040], [s * 184, 1100, 1], [s * 156, 1130], [s * 140, 1166], [s * 140, 1196, 1], [s * 100, 1210]]))], hemdF(), { d: 15 });
    const l = (q, w, f = hemdF().s, o = {}) => T.linie(Rr(q), w, f, { ref: r, ...o });
    l([[s * 66, 1210], [s * 78, 1150], [s * 104, 1090], [s * 116, 1000], [s * 118, 930], [s * 122, 868]], 3, hemdF().l, { a: 1, e: 1 });
    l([[s * 120, 874], [s * 156, 868], [s * 188, 878]], 2.8, hemdF().l, { a: 1, e: 1 });
    T.falte(r, Rr([[s * 170, 1050], [s * 150, 1020], [s * 146, 980]]), 14, hemdF()); T.falte(r, Rr([[s * 176, 960], [s * 156, 930]]), 11, hemdF()); T.falte(r, Rr([[s * 120, 1060], [s * 134, 1030], [s * 132, 990]]), 10, hemdF());
    if (!Z.nach2) { for (const [u, v, a] of [[150, 1000, 1.7], [160, 930, 1.45]]) palme(r, rumpf([s * u, v]), a, 1); for (const [u, v] of [[134, 1100], [150, 900]]) { const p = rumpf([s * u, v]); T.form([ellipse(p[0], p[1], 11, 11)], { h: F.blute, s: 0xb03a70, r: 0xd0508a, l: 0x701a40, g: 0xffc0dc }, { d: 3, kontur: 2.6, schraff: false }); } }
    else for (const v of [1120, 1060, 1000, 940, 890]) T.linie(Rr([[s * 112, v], [s * 150, v - 4], [s * 184, v]]), 5, 0x8aa0e0, { ref: r, a: 1, e: 1 });
    // großer Kragen
    const kr = T.form([kurve(Rr([[s * 40, 1214, 1], [s * 100, 1226, 1], [s * 134, 1196], [s * 110, 1150], [s * 64, 1112], [s * 52, 1160]]))], hemdF(), { d: 7, kontur: 5, schraff: false });
    T.linie(Rr([[s * 48, 1210], [s * 70, 1150], [s * 96, 1122]]), 2.6, hemdF().l, { ref: kr }); T.linie(Rr([[s * 60, 1222], [s * 112, 1220]]), 6, hemdF().g, { ref: kr });
  }
  function kette() {
    const pts = Rr([[-96, 1180], [-84, 1112], [-48, 1050], [0, 1030], [48, 1050], [84, 1112], [96, 1180]]);
    const kv = kurve(pts, false, 10); T.linie(kv, 17, TINTE, { a: 1, e: 1 }); T.linie(kv, 11, F.goldS, { a: 1, e: 1 }); T.linie(kv.map(([u, v]) => [u - 1.5, v + 2]), 5.5, F.gold, { a: 1, e: 1 });
    for (let i = 0; i < kv.length; i += 4) T.linie([[kv[i][0] - 5, kv[i][1] - 4], [kv[i][0] + 5, kv[i][1] + 4]], 3, 0x6e4a10, { a: 1, e: 1 });
    const p = pts[3], m = T.form([ellipse(p[0], p[1] - 24, 34, 34)], C.gold, { d: 8, kontur: 5, schraff: false });
    T.linie(Array.from({ length: 11 }, (_, i) => { const a0 = Math.PI / 2 + i * Math.PI / 5, r0 = i % 2 ? 10 : 24; return [p[0] + Math.cos(a0) * r0, p[1] - 24 + Math.sin(a0) * r0]; }), 3, 0x6e4a10, { ref: m, a: 1, e: 1 });
  }

  // ---------- Hammer (Pose hammer) ----------
  function hammer() {
    const w = W.hand_R, P = ([u, v]) => { const q = dreh([u, v], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
    const st = T.form([kapsel(P([0, -90]), P([0, 330]), 17, 15)], C.holz, { d: 7, kontur: 5, schraff: false });
    for (const v of [-20, 60, 140, 220]) T.linie([P([-15, v]), P([0, v + 6]), P([15, v])], 2.4, 0x4a2c12, { ref: st });
    const kp = T.form([kurve([P([-90, 330], 1), P([-90, 430]), P([-80, 440, 1]), P([80, 440, 1]), P([90, 430]), P([90, 330]), P([80, 320, 1]), P([-80, 320, 1])].map((p) => (p.length ? p : p)))], C.stahl, { d: 11, kontur: 6, schraff: false });
    T.linie([P([-70, 410]), P([70, 410])], 6, 0xeef4ff, { ref: kp }); T.linie([P([-84, 336]), P([84, 336])], 3, 0x2c3244, { ref: kp }); T.linie([P([-84, 424]), P([84, 424])], 3, 0x2c3244, { ref: kp });
  }

  // ---------- Kopf ----------
  const KG = 1.12;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 16, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 14], wd, k, 10);
  function kopfHinten() {
    T.form([ellipse(0, 150, 96, 84).map(([u, v]) => H([u - si * 30, v]))], C.tolle, { kontur: 6, d: 8, schraff: false });
  }
  function auge() {                                                                                    // Brauen über der Sonnenbrille: Ausdruck
    const { hoch, zorn } = Z.braue, by = 156 + hoch * 12, zn = zorn * 12, g = (q) => q.map((p) => G(p));
    for (const s of [-1, 1]) T.linie(g([[s * 12, by - zn * 0.2 - 2], [s * 46, by + 4 - zn * 0.1 + 1], [s * 86, by - 2 + zn * 0.5]].map(([u, v]) => [u, v + (zorn > 0 ? -s * 0 : 0)])), 12, F.tolleL, { a: 0.8, e: 0.1 });
  }
  function brille() {
    const hoch = Z.braue.hoch > 0.8 ? 6 : 0, sh = [];
    for (const s of [-1, 1]) {
      const lens = [[s * 12, 142 + hoch], [s * 86, 146 + hoch], [s * 92, 134 + hoch, 1], [s * 88, 104 + hoch], [s * 72, 94 + hoch], [s * 28, 94 + hoch], [s * 12, 104 + hoch, 1]];
      const r = T.flaeche([kurve(lens.map((p) => G(p)))], { farbe: F.glas, kontur: 5.4 }); sh.push(r);
      T.linie([[s * 24, 134 + hoch], [s * 58, 138 + hoch], [s * 74, 130 + hoch]].map((p) => G(p)), 6, F.glasH, { ref: r, a: 0.3, e: 0.3, alpha: 0.9 }); T.linie([[s * 22, 112 + hoch], [s * 34, 122 + hoch]].map((p) => G(p)), 4, 0xffffff, { ref: r, a: 0.5, e: 0.5 });
      T.linie([[s * 86, 132 + hoch], [s * 98, 134 + hoch]].map((p) => G(p)), 7, TINTE);                           // Bügel zum Ohr
    }
    T.linie([[-14, 128 + hoch], [0, 131 + hoch], [14, 128 + hoch]].map((p) => G(p)), 8, F.rahmen);
  }
  function nase() {
    const n = [[-20, 114], [-26, 84, 1], [-24, 66], [-12, 58, 1], [12, 58, 1], [24, 66], [26, 84, 1], [20, 114]];
    const r = T.form([kurve(n.map((p) => G(p, 10)))], C.nase, { d: 8, kontur: 5, schraff: false });
    T.linie([[-12, 108], [-14, 82]].map((p) => G(p, 10)), 6, F.naseH, { ref: r }); T.linie([[-18, 76], [0, 70], [18, 76]].map((p) => G(p, 10)), 2.6, 0x30384a, { ref: r });
    for (const s of [-1, 1]) { T.form([ellipse(...G([s * 10, 64], 10).slice(0, 2), 5, 3.6)], { h: 0x2a3040, s: 0x1a1e2a, r: 0x2a3040, l: 0x1a1e2a, g: 0x5a6478 }, { d: 0.5, kontur: 0, schraff: false }); T.form([ellipse(...G([s * 19, 100], 10).slice(0, 2), 3.2, 3.2)], C.gold, { d: 1, kontur: 1.8, schraff: false }); }   // Nieten
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.grinsen; const m = Z.mundAuf, strich = !!M.linie;
    if (strich) { if (m < 0.06) { l(M.linie, 5.4); return; } M = MUND.klein; }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 24, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.6 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 3, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.82, -0.62, -0.42, -0.21, 0, 0.21, 0.42, 0.62, 0.82]) T.linie([G([t * b, oy + 20]), G([t * b * 0.94, uy - 6])], 2.2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-34, uy - 16], [0, uy + 14 + m * 6], [34, uy - 16], [0, uy - 30]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 14]), [b, o[0][1] - 10], [b * 0.55, oy - 13], [0, oy - 17], [-b * 0.55, oy - 13], [-b, o[0][1] - 10]], F.zahn);
    }
    if (Z.mund === 'grinsen' || Z.mund === 'lachen') for (const s of [-1, 1]) l([[s * 72, 76], [s * 82, 70], [s * 84, 58]], 4.4);
  }
  function kopfVorn() {
    for (const s of [-1, 1]) {
      const o = (q) => q.map(([u, v]) => P([s * u - si * 24, v]));
      const r = T.form([kurve(o([[88, 128], [106, 138], [118, 126], [114, 100], [100, 80], [88, 84]]))], C.haut, { d: 7, schraff: false, kontur: 6 });
      T.linie(o([[96, 124], [108, 124], [106, 104], [98, 96]]), 3, F.hautL, { ref: r });
    }
    const kf = Z.mundAuf * 14 + (MUND[Z.mund]?.kiefer ?? 0);
    const halb = [[0, -18 - kf, 1], [12, -2 - kf], [22, 8 - kf], [34, 4 - kf], [46, -16 - kf, 1], [58, 6 - kf * 0.9], [70, 20 - kf * 0.6], [80, 40 - kf * 0.3], [96, 80], [100, 130], [96, 180], [74, 216], [34, 232], [0, 236]];   // Kinn mit drei Zacken
    const aussen = [...halb, ...halb.slice(1, -1).map(([u, v, e]) => [-u, v, e]).reverse()];
    const r = T.form([kurve(aussen.map(([u, v, e]) => P([u + si * (v < 70 ? 20 : 8), v, e])))], C.haut, { d: 16 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-110, 166, 1], [-60, 156], [0, 152], [60, 156], [110, 164, 1], [110, 250, 1], [-110, 250, 1]].map(H)), F.hautS);   // Haarschatten
    for (const s of [-1, 1]) {
      l([[s * 80, 66], [s * 88, 56], [s * 90, 44]], 3, F.hautL); l([[s * 62, 78], [s * 72, 70]], 2.6, F.hautL);               // Wangenfalten
      l([[s * 12, 164], [s * 50, 160], [s * 92, 166]], 6, F.hautS, { a: 0.4, e: 0.4 });                                      // Brauenwulst
    }
    brille(); auge(); nase(); mundZeichnen(l);
    for (const s of [-1, 1]) { const st = [[s * 98, 168], [s * 108, 120], [s * 102, 64], [s * 92, 56], [s * 86, 100], [s * 84, 160]]; T.form([kurve(st.map(([u, v]) => H([u + si * 6, v])))], C.tolle, { kontur: 4.6, d: 6, schraff: false }); }   // Koteletten
    // Tolle: hochstehende Welle nach vorn
    const q = kurve([[-100, 160, 1], [-112, 228], [-96, 296], [-50, 352], [24, 380], [104, 366], [156, 318], [150, 262], [118, 222], [104, 166, 1], [60, 192], [0, 200], [-60, 190]].map(H));
    const hr = T.form([q, ...[[[-80, 190], [-92, 250], 40, 0.1], [[-30, 200], [-30, 262], 38, 0.12], [[30, 200], [48, 270], 40, -0.12], [[80, 190], [110, 246], 38, -0.1]].map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(H))], C.tolle, { kontur: 5.4, d: 12 });
    T.clip(hr, kurve([[-90, 264], [-60, 322], [-10, 356], [50, 366], [20, 340], [-30, 310], [-70, 262]].map(H)), F.tolleH);
    for (const l2 of [[[-80, 236], [-70, 290], [-30, 340]], [[-30, 220], [-10, 290], [40, 340]], [[30, 214], [60, 280], [110, 330]], [[80, 210], [110, 260], [140, 296]], [[-100, 190], [-96, 230]]]) T.linie(l2.map(H), 3.6, F.tolleL, { ref: hr });
  }

  // ---------- Zusammensetzen ----------
  function zeichne() {
    kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten(); hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);
    koerper(); kette(); for (const s of [-1, 1]) hemd(s);
    for (const X of lage('hinter')) arm(X);
    kopfVorn();
    if (Z.hammer) hammer();
    for (const X of lage('vor')) arm(X);
    T.ende();
  }
  const nullen = (Z0, K0) => {
    for (const n in K0) K0[n].rotation.z = 0; K0.becken.position.set(0, 800, 0);
    Object.assign(Z0, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, hammer: 0 });
  };
  const fig = machFig(R, Z, {
    name: 'franky_plus', GES, POSEN, MASSE, GRENZEN, zeichne, T, F, nullen,
    setzeGesicht: (g) => Object.assign(Z, { mund: g.mund, braue: { hoch: g.hoch, zorn: g.zorn }, traenen: g.traenen ?? 0 }),
  });
  fig.fussY = 70; fig.skala = SKALA; fig.hoehePx = 2040; fig.filmMassstab = 0.85;
  return fig;
}

export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [112, 70]).stelle('R', [-112, 70]).greife('L', [250, 740], 0.14).greife('R', [-250, 740], -0.14); },
  super(fig, Z, K) {                                                    // „SUUPER!“: breiter Stand, Hüfte raus, beide Arme über dem Kopf, Fäuste berühren sich
    K.becken.position.set(0, 780, 0); K.brust.rotation.z = 0.03; K.kopf.rotation.z = -0.05; fig.stelle('L', [220, 70]).stelle('R', [-220, 70]);
    fig.greife('L', [40, 1530], 2.9, { knick: -1 }); fig.greife('R', [-40, 1530], -2.9, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
  hammer(fig, Z, K) {                                                   // schlägt zu: rechter Arm mit Hammer über dem Kopf, linke Faust in der Hüfte, breiter Stand
    K.becken.position.set(10, 790, 0); K.bauch.rotation.z = 0.05; K.brust.rotation.z = 0.1; K.kopf.rotation.z = 0.08; fig.stelle('L', [190, 70]).stelle('R', [-160, 70]);
    fig.greife('R', [-190, 1520], -0.6, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.hammer = 1; sanft(K, 'R');
    fig.greife('L', [150, 880], 0.9); Z.hand.L = 'faust'; sanft(K, 'L');
  },
  weinen(fig, Z, K) {                                                   // heult: Kopf in den Nacken, Fäuste vor der Brust, Ellbogen nach außen
    K.brust.rotation.z = -0.02; K.hals.rotation.z = -0.05; K.kopf.rotation.z = -0.12; fig.stelle('L', [112, 70]).stelle('R', [-112, 70]);
    fig.greife('L', [130, 1330], 2.6, { knick: -1 }); fig.greife('R', [-130, 1330], -2.6, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R'); Z.hand = { L: 'faust', R: 'faust' }; Z.arm = { L: 'vor', R: 'vor' };
  },
};
