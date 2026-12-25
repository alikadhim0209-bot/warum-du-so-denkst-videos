// figur_robin_plus.js – Nico Robin (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gebaut nach figur_nami_plus.js (gleicher Zeichner,
// gleicher Pixel-Maßstab ca. 850 px je Meter: Ruffy 1,74 m = 1479 → Robin 1,88 m = rund 1598 bis zum Scheitel). Eigenes Skelett auf Basis der
// schlanken Frauen-Maße (lange Beine, schmale Schultern), über `skala` (1,106) auf 1,88 m gebracht. Export: erstelleRobin(stil, { x, y, massstab, outfit, handschellen }).
// Optionen: outfit 'cowgirl' (Standard; Alabasta/Schiff: weißer Cowboyhut, lila Schnür-Top, lila Weste mit Goldrand, lila Minirock mit weißen Fransen, weiße Stiefel)
//           outfit 'enies' (Enies Lobby: dunkles, sehr kurzes Kleid mit Spitze, dunkle Stiefel über dem Knie, kein Hut), handschellen (an/aus; Seestein-Fesseln mit Kette).
//           Auch je Bild über fig.zustand.handschellen = true/false.
// Merkmale (FIGUREN_REFERENZ.md + opwiki „Erscheinung“): lange schwarze Haare mit Pony und kleinem Spalt, im Anime BLAUE Augen, helle Haut, schlank, lange Beine;
// eigene Gesichtszüge (nicht Nami): längeres schmales Gesicht, hohe Wangenknochen, ruhige halbgeschlossene Mandelaugen mit schwerem Lid und langen Wimpern,
// dünne hohe Brauen, gerade Nase, volle dunkelrosa Lippen, Schönheitspunkt links unter dem Mund (Bild links), feine Lachfältchen.
// FARBEN: Haut 0xf2cba6 · Haar 0x1c1a24 (Glanz blauviolett) · Iris blau 0x3a78c8 · Lila 0x7b3fa8 · Weiß 0xf8f6ee · Gold 0xe8b73a ·
//         Kleid Enies 0x2a1f1c · Spitze 0x6e5a52 · Seestein-Metall 0x7f8aa0 (Wiki: Kleid braun, hier sehr dunkel gehalten).
// Posen: stehen, sitzen (lässig auf Stuhl/Reling, Z.sitz), arme_kreuzen (Kräfte-Geste), rufen_weinen. Gesichter: kuehl_laecheln, neutral, ernst, wut, traurig,
//        schreck, lachen, weinen_schrei. API wie Ruffy: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere.
import { TuschePlus as Tusche, rohr, kurve, TINTE, locke, ellipse, kapsel, geruest, machFig, entlang, dreh, ik, sanft, handZeichnen, L0 } from './hilf_crew2_plus.js';

export const F = {
  haut: 0xf2cba6, hautS: 0xd3996e, hautL: 0x96543a, hautH: 0xffe6cc, nagel: 0xfde0d0, wange: 0xe3877a, lippe: 0xc4586a, lippeS: 0x8a3042,
  haar: 0x1c1a24, haarS: 0x0a0a10, haarL: 0x4a5a8c, haarH: 0x6475b4, braue: 0x15131a,
  lila: 0x7b3fa8, lilaS: 0x4c2272, lilaL: 0x2e1248, lilaH: 0xb98ce0, weiss: 0xf8f6ee, weissS: 0xb9bccd, weissL: 0x7a8098,
  gold: 0xe8b73a, goldS: 0xa8761c, kleid: 0x2a1f1c, kleidS: 0x120c0a, kleidL: 0x6e5a52, kleidH: 0x8a7468, spitze: 0x7a6258,
  metall: 0x8e99b0, metallS: 0x4a5266, tuch: 0xa8795a, iris: [0x14305a, 0x3a78c8, 0x9ad2f2], zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e, traene: 0xbfe4fb,
};
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xe5b08a, l: F.hautL, g: F.hautH }, haar: { h: F.haar, s: F.haarS, r: 0x2a2c44, l: F.haarL, g: F.haarH },
  lila: { h: F.lila, s: F.lilaS, r: 0x66318f, l: F.lilaL, g: F.lilaH }, weiss: { h: F.weiss, s: F.weissS, r: 0xdcdde8, l: F.weissL, g: 0xffffff },
  gold: { h: F.gold, s: F.goldS, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 }, kleid: { h: F.kleid, s: F.kleidS, r: 0x3a2c28, l: F.kleidL, g: F.kleidH },
  metall: { h: F.metall, s: F.metallS, r: 0x6a7590, l: 0x2c3244, g: 0xdfe6f5 },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 205, unterarm: 192, oberschenkel: 360, unterschenkel: 350 };
export const SKALA = 1.106;                                                                         // 1,88 m: Nami-Maße (1,70 m) × 1,106
const MUND = {
  kuehl: { linie: [[-26, 33], [-9, 29], [9, 29], [28, 38]], winkel: [[26, 36], [32, 41], [33, 47]] },
  lachen: { o: [[-33, 43, 1], [-16, 39], [0, 38], [16, 39], [33, 43, 1]], u: [[28, 27], [16, 9], [0, 3], [-16, 9], [-28, 27]], zahn: 'oben', kiefer: 8 },
  zu: { linie: [[-20, 33], [0, 30], [20, 33]] }, ernst: { linie: [[-19, 31], [0, 33], [19, 30]] },
  wut: { o: [[-28, 31, 1], [-13, 40], [0, 41], [13, 40], [28, 31, 1]], u: [[30, 15, 1], [13, 12], [0, 11], [-13, 12], [-30, 15, 1]], zahn: 'ganz' },
  traurig: { linie: [[-18, 27], [-6, 32], [6, 32], [18, 27]] },
  schreck: { o: [[-14, 40], [0, 46], [14, 40]], u: [[16, 23], [0, 10], [-16, 23]], kiefer: 6 },
  schrei: { o: [[-30, 40, 1], [-15, 44], [0, 45], [15, 44], [30, 40, 1]], u: [[30, 14], [16, -6], [0, -12], [-16, -6], [-30, 14]], zahn: 'oben', kiefer: 14 },
  klein: { o: [[-16, 36, 1], [0, 37], [16, 36, 1]], u: [[11, 27], [0, 24], [-11, 27]] },
};
const GES = {
  kuehl_laecheln: { mund: 'kuehl', auge: 'offen', offen: 0.8, zorn: 0.2, hoch: 0.1, asym: 0.5, pupille: 1 },
  neutral: { mund: 'zu', auge: 'offen', offen: 0.85, zorn: 0, hoch: 0, asym: 0, pupille: 1 },
  ernst: { mund: 'ernst', auge: 'offen', offen: 0.78, zorn: 0.75, hoch: -0.3, asym: 0, pupille: 1 },
  wut: { mund: 'wut', auge: 'offen', offen: 0.92, zorn: 1.25, hoch: -0.45, asym: 0, pupille: 0.85 },
  traurig: { mund: 'traurig', auge: 'offen', offen: 0.7, zorn: -1, hoch: 0.35, asym: 0, pupille: 1.05, traenen: 1 },
  schreck: { mund: 'schreck', auge: 'offen', offen: 1.25, zorn: -0.35, hoch: 1, asym: 0, pupille: 0.6 },
  lachen: { mund: 'lachen', auge: 'bogen', offen: 1, zorn: 0, hoch: 0.7, asym: 0, pupille: 1 },
  weinen_schrei: { mund: 'schrei', auge: 'weinen', offen: 0.3, zorn: -1.2, hoch: 0.6, asym: 0, pupille: 1, traenen: 1 },
};
const BEINW = [[0, 55], [0.18, 52], [0.38, 41], [0.5, 31.5], [0.56, 30.5], [0.66, 35], [0.8, 25], [0.94, 16.5], [1, 18]];
const ARMW = [[0, 27], [0.15, 27], [0.35, 23], [0.5, 20.5], [0.6, 22.5], [0.76, 19.5], [0.93, 14.5], [1, 15]];
const FUSS = [[-15, 8], [15, 8], [21, -14], [40, -30], [64, -40], [77, -48], [79, -58], [68, -63], [17, -61], [-21, -57], [-27, -47], [-22, -20]];
const STIEFEL = [[-25, 14], [25, 14], [31, -10], [52, -28], [80, -38], [93, -50], [95, -63], [82, -70], [30, -70], [8, -70], [4, -80, 1], [-26, -80, 1], [-31, -62], [-29, -26]];
const SEITE = [[1140, 124], [1104, 120], [1068, 103], [1040, 101], [1000, 91], [942, 71], [900, 72], [846, 86]];
const breite = (y) => { let i = 0; while (i < SEITE.length - 2 && y < SEITE[i + 1][0]) i++; const a = SEITE[i], b = SEITE[i + 1], t = Math.min(1, Math.max(0, (a[0] - y) / (a[0] - b[0]))); return a[1] + (b[1] - a[1]) * t; };

export function erstelleRobin(stil, { x = 540, y = 230, massstab = 1, outfit = 'cowgirl', handschellen = false } = {}) {
  const R = geruest('robin', { x, y, massstab }, [
    ['becken', null, [0, 798]], ['bauch', 'becken', [0, 886]], ['brust', 'bauch', [0, 1000]], ['hals', 'brust', [0, 1166]], ['kopf', 'hals', [0, 1198]],
    ...[-1, 1].flatMap((s) => { const X = s > 0 ? 'L' : 'R'; return [
      ['oberarm_' + X, 'brust', [s * 104, 1134]], ['unterarm_' + X, 'oberarm_' + X, [s * 104, 1134 - MASSE.oberarm]], ['hand_' + X, 'unterarm_' + X, [s * 104, 1134 - MASSE.oberarm - MASSE.unterarm]],
      ['oberschenkel_' + X, 'becken', [s * 46, 780]], ['unterschenkel_' + X, 'oberschenkel_' + X, [s * 46, 420]], ['fuss_' + X, 'unterschenkel_' + X, [s * 46, 70]]]; }),
  ], SKALA);
  const { K } = R, W = R.W_, an = R.an, T = new Tusche(stil, R.haut);
  const Z = {
    lid: 1, mundAuf: 0, blick: [0, 0], blickG: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.1, zorn: 0.2, asym: 0.5 }, mund: 'kuehl', auge: 'offen', offen: 0.8,
    pupille: 1, traenen: 0, hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 },
    handBiegung: { L: 0, R: 0 }, atem: 0, outfit, handschellen, sitz: 0, hut: outfit === 'cowgirl' ? 1 : 0,
  };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 828) / 186)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const Rr = (l) => l.map(rumpf), sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const cow = () => Z.outfit === 'cowgirl';

  // ---------- Bein, Fuß, Stiefel ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const bn = rohr([h, k, f.p], BEINW, 28, 0.2), r = T.form([...bn.polys, kurve(FUSS.map(fp))], C.haut, { d: 14 });
    const O = entlang(h, k, s), Q = entlang(k, f.p, s);
    T.linie([Q(0.02, -12), Q(0.055, -2), Q(0.04, 11)], 3, F.hautL, { ref: r }); T.linie([Q(-0.06, 13), Q(-0.02, 17), Q(0.02, 14)], 2.4, F.hautL, { ref: r });
    T.linie([O(0.56, -s * 26), O(0.72, -s * 22), O(0.86, -s * 17)], 5, F.hautH, { ref: r });
    // Stiefel: cowgirl weiß bis zur Wade, Enies dunkel über dem Knie
    const sc = cow() ? C.weiss : C.kleid, bs = cow() ? F.weissL : F.kleidL;
    const schaft = cow() ? rohr([Q(0.4, 0), f.p], [[0, 31], [0.45, 26], [1, 21]], 20, 0.2)
      : rohr([O(0.5, 0), k, f.p], [[0, 36], [0.28, 37], [0.36, 36], [0.55, 33], [0.8, 26], [1, 21]], 30, 0.2);
    const st = T.form([...schaft.polys, kurve(STIEFEL.map(fp))], sc, { d: 12, kontur: 6 });
    const ti = cow() ? 0.4 : 0.0;
    T.linie(cow() ? [Q(0.4, -33), Q(0.4, 0), Q(0.4, 33)] : [O(0.5, -36), O(0.5, 0), O(0.5, 36)], 6, cow() ? F.weissS : F.kleidL, { ref: st, a: 0.9, e: 0.9 });   // Stulpe / Schaftrand
    T.linie([fp([-27, -66]), fp([30, -66]), fp([90, -63])], 4, cow() ? F.weissL : 0x080506, { ref: st, a: 0.9, e: 0.9 });                                   // Sohle
    for (const t of cow() ? [0.58, 0.74] : [0.6, 0.76]) T.linie([Q(t, -18), Q(t + 0.012, 0), Q(t, 18)], 2.4, bs, { ref: st });                           // Knitterfalten am Schaft
    T.linie([fp([22, -18]), fp([50, -34]), fp([76, -44])], 3.2, bs, { ref: st });
    if (cow()) { T.linie([Q(0.46, -s * 24), Q(0.7, -s * 20), Q(0.92, -s * 15)], 5, 0xffffff, { ref: st }); }
    else { T.linie([Q(0.2, -s * 25), Q(0.5, -s * 22), Q(0.85, -s * 15)], 4, F.kleidH, { ref: st }); T.linie([O(0.7, -s * 28), O(0.9, -s * 24)], 4, F.kleidH, { ref: st }); }
    void ti;
  }

  // ---------- Rock bzw. Kleid ----------
  function unten() {
    const QL = entlang(W.oberschenkel_L.p, W.unterschenkel_L.p, 1), QR = entlang(W.oberschenkel_R.p, W.unterschenkel_R.p, -1), w = Z.wind * 8;
    const a = QL(0.43, -50), b = QR(0.43, -50), mi = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sit = Z.sitz, hL = W.oberschenkel_L.p, hR = W.oberschenkel_R.p;
    const SL = sit ? [[hL[0] + 98, hL[1] + 30]] : [QL(0.22, 65)], SR = sit ? [[hR[0] - 98, hR[1] + 30]] : [QR(0.22, 65)];
    const SAUM = sit ? [[hL[0] + 104, hL[1] - 26, 1], [hL[0] + 44, hL[1] - 60], [0, hL[1] - 68], [hR[0] - 44, hR[1] - 60], [hR[0] - 104, hR[1] - 26, 1]] : [QL(0.405, 73 + w, 1), QL(0.44, 28), mi, QR(0.44, 28), QR(0.405, 73 - w, 1)];
    if (cow()) {
      const r = T.form([kurve([...Rr([[-83, 853, 1], [0, 849], [83, 853, 1], [100, 826], [107, 792]]), ...SL, ...SAUM, ...SR, ...Rr([[-107, 792], [-101, 826]])])], C.lila, { d: 16 });
      const fa = (p, b0) => T.falte(r, p, b0, C.lila);
      const m2 = SAUM[2]; if (!sit) { fa([QL(0.42, 46), QL(0.32, 40), QL(0.2, 44)], 11); fa([QL(0.43, 4), QL(0.34, -4), QL(0.26, -2)], 10); fa([QR(0.43, 8), QR(0.33, 2), QR(0.24, 6)], 10); } fa([m2, [m2[0] + 3, m2[1] + 40], [m2[0], m2[1] + 74]], 12); if (sit) { fa([[hL[0] + 60, hL[1] - 50], [hL[0] + 70, hL[1]], [hL[0] + 50, hL[1] + 40]], 11); fa([[hR[0] - 60, hR[1] - 50], [hR[0] - 70, hR[1]], [hR[0] - 50, hR[1] + 40]], 11); }
      T.linie(Rr([[-92, 838], [0, 834], [92, 838]]), 7, F.gold, { ref: r, a: 0.9, e: 0.9 }); T.linie(Rr([[-92, 838], [0, 834], [92, 838]]), 2.4, F.goldS, { ref: r, a: 0.9, e: 0.9 });   // goldener Gürtelsaum
      const saum = SAUM.map(([u, v]) => [u, v]);
      T.linie(saum, 5, F.weiss, { ref: r, a: 1, e: 1 });
      const lenS = []; for (let i = 0; i < saum.length - 1; i++) lenS.push(Math.hypot(saum[i + 1][0] - saum[i][0], saum[i + 1][1] - saum[i][1]));
      const tot = lenS.reduce((p, c) => p + c, 0), n = 17;
      for (let j = 0; j <= n; j++) {                                                                  // weiße Fransen am Saum
        let d = j / n * tot, i = 0; while (i < lenS.length - 1 && d > lenS[i]) { d -= lenS[i]; i++; }
        const q = d / lenS[i], P0 = [saum[i][0] + (saum[i + 1][0] - saum[i][0]) * q, saum[i][1] + (saum[i + 1][1] - saum[i][1]) * q], sw = Math.sin(j * 2.3) * 4 + Z.wind * 6, ln = 34 + (j % 3) * 6;
        const strang = [[P0[0], P0[1] + 3], [P0[0] + sw * 0.4, P0[1] - ln * 0.5], [P0[0] + sw, P0[1] - ln]];
        T.linie(strang, 9, TINTE, { a: 1, e: 0.5 }); T.linie(strang, 5, F.weiss, { a: 1, e: 0.5 });
      }
    }
  }
  function kleidEnies() {                                                                             // Kleid in einem Stück: Oberkörper + Rock
    const QL = entlang(W.oberschenkel_L.p, W.unterschenkel_L.p, 1), QR = entlang(W.oberschenkel_R.p, W.unterschenkel_R.p, -1), w = Z.wind * 6, at = Z.atem * 4;
    const a = QL(0.4, -50), b = QR(0.4, -50), mi = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], sit = Z.sitz, hL = W.oberschenkel_L.p, hR = W.oberschenkel_R.p;
    const SL = sit ? [[hL[0] + 90, hL[1] + 30]] : [QL(0.2, 66)], SR = sit ? [[hR[0] - 90, hR[1] + 30]] : [QR(0.2, 66)];
    const SAUM = sit ? [[hL[0] + 96, hL[1] - 26, 1], [hL[0] + 40, hL[1] - 58], [0, hL[1] - 64], [hR[0] - 40, hR[1] - 58], [hR[0] - 96, hR[1] - 26, 1]] : [QL(0.36, 62 + w, 1), QL(0.4, 28), mi, QR(0.4, 28), QR(0.36, 62 - w, 1)];
    const rechts = [[40, 1162], [72, 1180, 1], [96, 1130], [100 + at, 1090], [92, 1040], [76, 985], [68, 940], [72, 896], [90, 850], [104, 812]];
    const poly = kurve([...Rr([[-40, 1162], [0, 1148], [40, 1162]]), ...Rr(rechts.slice(1)), ...SL, ...SAUM, ...SR, ...Rr(sp(rechts.slice(1), -1)).reverse()]);
    const r = T.form([poly], C.kleid, { d: 15 });
    const l = (q, wd, f = F.kleidL, o = {}) => T.linie(Rr(q), wd, f, { ref: r, ...o });
    for (const s of [-1, 1]) {
      T.falte(r, Rr(sp([[70, 1000], [56, 960], [60, 930]], s)), 9, C.kleid); T.falte(r, Rr(sp([[92, 840], [82, 810]], s)), 8, C.kleid);
      l(sp([[48, 1060], [56, 1020], [52, 990]], s), 3, F.kleidH, { a: 0.3, e: 0.3 });
    }
    T.falte(r, [SAUM[2], [SAUM[2][0] + 2, SAUM[2][1] + 36], [SAUM[2][0], SAUM[2][1] + 66]], 11, C.kleid);
    const spitze = (pts, off = 0) => {                                                                // Spitzenborte: Girlanden in Spitzenfarbe
      for (let i = 0; i < pts.length - 1; i++) {
        const A = pts[i], B = pts[i + 1], n = Math.max(2, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 14));
        for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, p0 = [A[0] + (B[0] - A[0]) * t0, A[1] + (B[1] - A[1]) * t0], p1 = [A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1], m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 - 8 + off];
          T.linie([p0, m, p1], 3.2, F.spitze, { ref: r, a: 0.9, e: 0.9 }); }
      }
    };
    const ausschnitt = Rr([[-40, 1162], [-20, 1152], [0, 1148], [20, 1152], [40, 1162]]);
    T.linie(ausschnitt, 6, F.spitze, { ref: r, a: 1, e: 1 }); spitze(ausschnitt.map(([u, v]) => [u, v - 8]));
    const saum = SAUM.map(([u, v]) => [u, v]);
    T.linie(saum.map(([u, v]) => [u, v + 10]), 14, F.spitze, { ref: r, a: 1, e: 1 }); T.linie(saum.map(([u, v]) => [u, v + 10]), 7, F.kleid, { ref: r, a: 1, e: 1 });
    spitze(saum.map(([u, v]) => [u, v + 24]), 4);
    for (const s of [-1, 1]) { T.linie(Rr(sp([[72, 1178], [96, 1132]], s)), 4, F.spitze, { ref: r, a: 1, e: 1 }); }                    // Spitzenrand am Armloch
  }
  function torsoHaut() {                                                                               // Haut von Hals bis Hüfte (Bauch frei beim Cowgirl)
    const at = Z.atem * 4, h = [[0, 1164], [20, 1172], [34, 1194, 1], [66, 1184], [100, 1166], [118, 1140], [112, 1104], [103 + at, 1068], [101 + at, 1040], [91, 1000], [71, 942], [72, 900], [86, 846, 1], [0, 840]];
    const r = T.form([kurve(Rr([...h, ...sp(h.slice(1, -1), -1).reverse()]))], C.haut, { d: 15 });
    T.linie(Rr([[0, 1010], [1, 950], [0, 890]]), 2.6, F.hautL, { ref: r, a: 0.3, e: 0.3 });
    T.linie(Rr([[-6, 900], [0, 893], [6, 900]]), 3, F.hautL, { ref: r });                           // Nabel
    for (const s of [-1, 1]) { T.linie(Rr(sp([[22, 1168], [50, 1160], [80, 1170], [108, 1160]], s)), 3, F.hautL, { ref: r, a: 0.2, e: 0.5 }); T.linie(Rr(sp([[40, 990], [50, 940]], s)), 2.4, F.hautL, { ref: r, a: 0.2, e: 0.3 }); }
    return r;
  }
  function cowOberteil() {                                                                             // lila Schnür-Top
    const b = (y) => breite(y) - 4, top = [[-86, 1118, 1], [-40, 1134], [0, 1124], [40, 1134], [86, 1118, 1]], r = T.form([kurve(Rr([...top, [b(1070), 1070], [b(1030), 1030], [60, 1016], [0, 1012], [-60, 1016], [-b(1030), 1030], [-b(1070), 1070]]))], C.lila, { d: 12 });
    for (let i = 0; i < 5; i++) {                                                                      // Schnürung
      const yy = 1112 - i * 20; T.linie(Rr([[-16, yy], [16, yy - 14]]), 3, F.gold, { ref: r, a: 1, e: 1 }); T.linie(Rr([[16, yy], [-16, yy - 14]]), 3, F.gold, { ref: r, a: 1, e: 1 });
    }
    T.linie(Rr([[-70, 1116], [-40, 1130], [0, 1120], [40, 1130], [70, 1116]]), 3.6, F.gold, { ref: r }); T.linie(Rr([[-60, 1018], [0, 1014], [60, 1018]]), 3, F.gold, { ref: r });
    for (const s of [-1, 1]) T.falte(r, Rr(sp([[78, 1090], [66, 1068], [64, 1046]], s)), 9, C.lila);
  }
  function cowWeste(s) {                                                                               // offene lila Weste mit Goldrand
    const r = T.form([kurve(Rr([[s * 40, 1186, 1], [s * 72, 1190, 1], [s * 116, 1166], [s * (breite(1110) + 4), 1108], [s * (breite(1040) + 2), 1040], [s * (breite(1000) + 2), 996, 1], [s * 62, 1000], [s * 58, 1060], [s * 50, 1130]]))], C.lila, { d: 12 });
    T.linie(Rr([[s * 40, 1184], [s * 50, 1130], [s * 58, 1060], [s * 62, 1002]]), 6, F.gold, { ref: r, a: 1, e: 1 }); T.linie(Rr([[s * (breite(1000) + 2), 998], [s * 62, 1000]]), 6, F.gold, { ref: r, a: 1, e: 1 });
    T.linie(Rr([[s * 40, 1184], [s * 50, 1130], [s * 58, 1060], [s * 62, 1002]]), 2, F.goldS, { ref: r }); T.falte(r, Rr([[s * 100, 1090], [s * 90, 1056], [s * 92, 1020]]), 9, C.lila);
    for (const [u, v] of [[84, 1150], [100, 1112], [94, 1050]]) { const p = rumpf([s * u, v]); T.form([ellipse(p[0], p[1], 5, 5)], C.gold, { d: 2, kontur: 2.4, schraff: false }); }   // Nieten
  }
  function weisseSchulter(s) {                                                                         // Schulterkappe der Weste: über dem Armansatz
    const r = T.form([kurve(Rr([[s * 70, 1196, 1], [s * 108, 1190, 1], [s * 132, 1162], [s * 128, 1122, 1], [s * 104, 1130], [s * 80, 1160]]))], C.lila, { d: 9, kontur: 5 });
    T.linie(Rr([[s * 72, 1195], [s * 108, 1189], [s * 131, 1160]]), 5.5, F.gold, { ref: r, a: 1, e: 1 }); T.linie(Rr([[s * 100, 1170], [s * 114, 1150]]), 3, F.goldS, { ref: r });
  }
  const KG = 1.06;
  function hals() {
    const k = W.kopf, r = T.form([kapsel(an('brust', [0, 1146]), [k.p[0], k.p[1] + 18], 25, 22)], C.haut, { d: 11 });
    const ks = kurve([[-72, 56], [-58, 8], [-34, -24], [0, -37], [36, -28], [68, 2], [80, 56]]).map(([u, v]) => { const q = dreh([u * KG, v * KG], k.a); return [k.p[0] + q[0] + 2, k.p[1] + q[1] + 4]; });
    T.clip(r, ks, F.hautS);
    for (const s of [-1, 1]) T.linie([an('brust', [s * 14, 1172]), an('brust', [s * 30, 1160])], 3, F.hautL, { ref: r, a: 0.2, e: 0.6 });   // Halsmuskel
  }

  // ---------- Handschellen: Seestein-Ringe mit Kette ----------
  function fessel(X) {
    const s = X === 'L' ? 1 : -1, e = W['unterarm_' + X].p, h = W['hand_' + X].p, U = entlang(e, h, s);
    const r = T.form([kurve([U(0.8, 21, 1), U(0.84, 0), U(0.8, -21, 1), U(0.935, -20, 1), U(0.965, 0), U(0.935, 20, 1)])], C.metall, { d: 6, kontur: 4.6, schraff: false });
    T.linie([U(0.83, 16), U(0.835, 0), U(0.83, -16)], 2, 0x2c3244, { ref: r }); T.linie([U(0.9, 17), U(0.905, 0), U(0.9, -17)], 2.4, 0x2c3244, { ref: r });
    for (const q of [-10, 8]) T.linie([U(0.86, q), U(0.93, q)], 2, 0x2c3244, { ref: r, a: 1, e: 1 });                  // Seestein-Wirbel
    T.linie([U(0.84, -17), U(0.85, -9)], 4, C.metall.g, { ref: r });
  }
  function kette() {
    const a = W.hand_L.p, b = W.hand_R.p, d = Math.hypot(a[0] - b[0], a[1] - b[1]), hang = Math.max(16, 70 - d * 0.1), n = Math.max(3, Math.round(d / 30));
    const pt = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * hang];
    for (let i = 0; i < n; i++) {
      const p0 = pt(i / n), p1 = pt((i + 1) / n), m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      T.form([ellipse(m[0], m[1], 15, 7.5, ang)], C.metall, { d: 2, kontur: 3.4, schraff: false });
      T.flaeche([ellipse(m[0], m[1], 8, 2.5, ang)], { farbe: F.metallS, kontur: 0 });
    }
  }

  // ---------- Hand, Arm ----------
  function hand(X, arm, armLinien) {
    const s = X === 'L' ? 1 : -1;
    handZeichnen(T, { w: W['hand_' + X], s, g: 0.95 * Z.handGr[X], art: Z.hand[X], daumen: Z.daumen[X], biegung: Z.handBiegung[X], arm, armLinien, C: C.haut, hautL: F.hautL, nagel: F.nagel, haut: F.haut });
  }
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    hand(X, rohr([a, e, h], ARMW, 28, 0.3).polys, (r) => {
      const l = (p, w, f = F.hautL) => T.linie(p, w, f, { ref: r });
      l([U(0.02, -9), U(0.05, 0), U(0.03, 9)], 2.6); l([U(0.1, 12), U(0.3, 11), U(0.5, 4)], 2.4); l([U(0.9, 6), U(0.95, 10), U(0.99, 7)], 2.2);
      l([O(0.56, -s * 15), O(0.72, -s * 14), O(0.86, -s * 12)], 4.5, F.hautH);
    });
    if (Z.handschellen) fessel(X);
  }

  // ---------- Kopf ----------
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 92) ** 2)) * 74 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 14, v, e]);
  }
  const straehne = (b, t, wd, k, i) => locke(b, [t[0] + Z.wind * 14 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + Z.windY * 12], wd, k, 12);
  function haarHinten() {                                                                              // lange glatte Haare bis zur Taille hinter dem Körper
    const h = ([u, v]) => H([u - si * 28, v]) , w = (t) => Z.wind * 14 * t;
    const aussen = [[0, 244], [64, 236], [98, 184], [104, 110], [108, 20], [114, -110], [120, -240], [112, -318], [76, -346 + w(1) * 0], [34, -338], [0, -352], [-34, -338], [-76, -346], [-112, -318], [-120, -240], [-114, -110], [-108, 20], [-104, 110], [-98, 184], [-64, 236]];
    const r = T.form([kurve(aussen.map(h))], C.haar, { kontur: 6.5, d: 12 });
    for (const [a, b] of [[[-90, 90], [-108, -200]], [[-56, 60], [-70, -290]], [[88, 86], [108, -200]], [[54, 56], [68, -286]], [[0, 30], [-2, -300]]]) T.linie([a, [(a[0] + b[0]) / 2 + 4, (a[1] + b[1]) / 2], b].map(h), 4, F.haarL, { ref: r });
    for (const [a, b] of [[[-110, -150], [-112, -318]], [[112, -150], [114, -312]], [[-30, -100], [-36, -330]]]) T.linie([a, b].map(h), 3, F.haarS, { ref: r, a: 0.3, e: 0.3 });
  }
  function auge(s) {
    const AG = 1.24, M = ([u, v, e]) => G([s * (37.5 + u * AG), 102 + v * AG, e]), m = (q) => q.map(M);
    const { hoch, zorn: z, asym } = Z.braue, by = 40 + (hoch + s * asym * 0.5) * 8, ab = Math.max(0, -z);
    T.linie(m([[-20, by - 6 - z * 8], [-2, by + 6 - z * 3], [14, by + 7 - ab * 2], [30, by - 2 - ab * 6]]), 4.2, F.braue, { a: 0.5, e: 0.1 });   // dünne hohe Braue
    const offen = Z.offen * Math.max(0, Math.min(1, Z.lid));
    if (Z.auge === 'bogen') { T.linie(m([[-24, -4], [-11, 8], [4, 12], [18, 8], [30, -5]]), 6.5, TINTE, { a: 0.35, e: 0.4 }); T.linie(m([[25, 1], [35, 0], [43, 5]]), 3.6, TINTE, { a: 0.9, e: 0.1 }); return; }
    if (Z.auge === 'weinen') {                                                                         // fest zugekniffen, Träne läuft
      T.linie(m([[-24, 2], [-10, -8], [6, -10], [20, -6], [32, 5]]), 7, TINTE, { a: 0.3, e: 0.5 }); T.linie(m([[26, 0], [37, -2], [44, 3]]), 3.6, TINTE, { a: 0.9, e: 0.1 });
      for (const [dx, len] of [[18, 54], [32, 30]]) { const t = T.flaeche([kurve(m([[dx - 4, -12], [dx + 4, -12], [dx + 7, -len * 0.6], [dx + 3, -len], [dx - 3, -len], [dx - 7, -len * 0.6]]))], { farbe: F.traene, kontur: 2.6 }); T.linie(m([[dx, -22], [dx + 1, -len * 0.8]]), 3, 0xffffff, { ref: t }); }
      return;
    }
    if (offen < 0.1) { T.linie(m([[-24, 3], [-10, -6], [4, -9], [18, -6], [31, 4]]), 6, TINTE, { a: 0.3, e: 0.5 }); T.linie(m([[26, 0], [36, -3], [43, 0]]), 3.4, TINTE, { a: 0.9, e: 0.1 }); return; }
    const o = 15 * offen, u = 11.5 * (0.45 + 0.55 * offen), zz = -Math.max(0, z) * 4.5, tr = ab * 4;
    const a = T.flaeche([kurve(m([[-24, -3, 1], [-12, o * 0.8 + zz], [4, o + zz * 0.3], [18, o * 0.74 - tr], [30, 3 - tr * 0.4, 1], [17, -u * 0.85], [2, -u], [-13, -u * 0.75]]))], { farbe: 0xfffcf6, kontur: 0 });
    T.clip(a, kurve(m([[-32, o + 12, 1], [36, o + 12, 1], [31, o * 0.5 - tr], [4, o * 0.74], [-25, o * 0.46 + zz]])), 0xd0d0e0);   // schweres Oberlid wirft Schatten
    const p = Z.pupille, bx = s * (Z.blick[0] + Z.blickG[0]) * 8, bz = 1 + (Z.blick[1] + Z.blickG[1]) * 6;
    const k = (dx, dy, rx, ry, f) => T.clip(a, m(ellipse(bx + dx * p, bz + dy * p, rx * p, ry * p)), f);
    k(0, 0, 13.4, 15.6, F.iris[0]); k(0, 0, 11.4, 13.6, F.iris[1]); k(0, -5, 9.2, 7.8, F.iris[2]); k(0, 0.5, 5.4, 6.8, 0x0c0a10);
    k(-s * 4.6, 5.8, 4, 4.6, 0xffffff); k(s * 4.6, -6.6, 1.9, 2.2, 0xffffff);
    T._poly(kurve(m([[-27, -5, 1], [-12, o * 0.8 + zz + 1], [4, o + zz * 0.3 + 2], [19, o * 0.74 - tr + 1.5], [42, 12 - tr, 1], [31, 1 - tr * 0.4], [18, o * 0.74 - tr - 6.5], [4, o + zz * 0.3 - 6], [-12, o * 0.8 + zz - 4.5]])), TINTE);   // kräftiger Wimpernkeil
    T.linie(m([[27, 3 - tr * 0.4], [38, 2 - tr], [47, 6 - tr]]), 3.6, TINTE, { a: 0.9, e: 0.1 }); T.linie(m([[22, o * 0.6 - tr], [34, o * 0.78 - tr], [41, o + 4 - tr]]), 3.2, TINTE, { a: 0.9, e: 0.1 });
    T.linie(m([[-9, -u * 0.8], [4, -u - 0.5], [20, -u * 0.75]]), 2.6, F.hautL); T.linie(m([[-15, o + 8 + zz], [4, o + 12 + zz * 0.3], [23, o * 0.8 + 9 - tr]]), 2.2, F.hautL);
    if (Z.traenen > 0) {
      const n = Z.traenen, t = T.flaeche([kurve(m([[15, -u - 1], [21, -u - 8 * n], [23, -u - 19 * n], [17, -u - 25 * n], [11, -u - 19 * n], [11, -u - 8 * n]]))], { farbe: F.traene, kontur: 2.6 });
      T.linie(m([[15, -u - 8 * n], [15, -u - 17 * n]]), 2.6, 0xffffff, { ref: t });
    }
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.kuehl; const m = Z.mundAuf, strich = !!M.linie;
    if (strich) {
      if (m < 0.06) {
        const ob = M.linie, un = [...ob].reverse().map(([a, b], i, ar) => [a * 0.93, b - 6 + (i === 0 || i === ar.length - 1 ? 7 : 0)]);
        T.flaeche([kurve([...ob, ...un].map((p) => G(p)))], { farbe: F.lippe, kontur: 3.4 });
        T.linie(ob.map((p) => G(p)), 3.2, F.lippeS, { a: 0.8, e: 0.8 }); if (un.length > 3) T.linie(un.slice(1, -1).map(([a, b]) => G([a * 0.5, b + 3])), 3, 0xe8909a, { a: 0.5, e: 0.5 });
        if (M.winkel) l(M.winkel, 3); l([[-8, 19], [1, 17], [9, 19]], 2.4, F.hautL); return;
      }
      M = MUND.klein;
    }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 18, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const f = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 3.8 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, fa) => T.clip(f, kurve(p).map((q) => G(q)), fa);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x0) => (oy + uy) / 2 + (o[0][1] - oy) * (x0 / b) ** 2 * 0.62;
      T.linie([-1, -0.5, 0, 0.5, 1].map((t) => G([t * b, mi(t * b)])), 2.6, 0x8d8a96, { ref: f, a: 0.7, e: 0.7 });
      for (const t of [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72]) T.linie([G([t * b, oy + 12]), G([t * b * 0.94, uy - 4])], 2, 0xaaa7b2, { ref: f, a: 0.8, e: 0.8 });
    } else {
      c([[-18, uy - 9], [0, uy + 9 + m * 4], [18, uy - 9], [0, uy - 18]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 9]), [b, o[0][1] - 6], [b * 0.55, oy - 8], [0, oy - 10], [-b * 0.55, oy - 8], [-b, o[0][1] - 6]], F.zahn);
    }
    T.linie([...o].map((p) => G(p)), 3, F.lippeS, { a: 0.6, e: 0.6 });
    if (Z.mund === 'lachen' || Z.mund === 'schrei') for (const s of [-1, 1]) l([[s * 36, 50], [s * 41, 45], [s * 41, 38]], 3);
  }
  function hutZeichnen() {
    const N = ([u, v, e]) => H([u, v, e]), n = (q) => q.map(N);
    const krempe = [[-196, 204, 1], [-150, 186], [-84, 176], [0, 172], [84, 176], [150, 186], [196, 204, 1], [170, 236], [110, 226], [0, 220], [-110, 226], [-170, 236]];
    const kr = T.form([kurve(n(krempe))], C.weiss, { d: 10, kontur: 5.5 });                            // Krempe, an den Seiten hochgebogen
    T.linie(n([[-190, 212], [-140, 200], [-80, 194]]), 5, 0xffffff, { ref: kr }); T.linie(n([[-170, 232], [-100, 224], [0, 218], [100, 224], [170, 232]]), 2.6, F.weissL, { ref: kr, a: 0.8, e: 0.8 });
    const kp = T.form([kurve(n([[-96, 200, 1], [-102, 250], [-90, 296], [-60, 316], [-24, 322], [0, 328], [24, 322], [60, 316], [90, 296], [102, 250], [96, 200, 1], [50, 186], [0, 182], [-50, 186]]))], C.weiss, { d: 16, kontur: 5.5 });
    T.linie(n([[-30, 318], [0, 296], [30, 318]]), 3.2, F.weissL, { ref: kp, a: 0.5, e: 0.5 });             // Delle in der Krone
    T.falte(kp, n([[-60, 316], [-50, 280], [-56, 244]]), 10, C.weiss); T.falte(kp, n([[62, 314], [58, 276], [64, 240]]), 9, C.weiss);
    const bd = T.form([kurve(n([[-98, 202, 1], [-100, 236, 1], [-50, 228], [0, 224], [50, 228], [100, 236, 1], [98, 202, 1], [50, 190], [0, 186], [-50, 190]]))], C.lila, { d: 8, kontur: 4.5, schraff: false });
    T.linie(n([[-90, 226], [-50, 220], [-10, 217]]), 3.5, F.lilaH, { ref: bd });
    for (const q of [-70, -30, 10, 50, 86]) T.form([ellipse(...N([q, 212]).slice(0, 2), 4, 4)], C.gold, { d: 1.5, kontur: 2, schraff: false });
  }
  function kopfVorn() {
    const kf = Z.mundAuf * 10 + (MUND[Z.mund]?.kiefer ?? 0);
    const um = [[0, -3 - kf], [16, 0 - kf * 0.95], [38, 18 - kf * 0.6], [58, 54], [70, 100], [74, 148], [70, 196], [46, 230], [0, 240]];   // länger, schmaler, ausgeprägter Wangenknochen
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 18 : 7), v])))], C.haut, { d: 13 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    T.clip(r, kurve([[-110, 178, 1], [-60, 166], [0, 162], [60, 166], [110, 176, 1], [110, 250, 1], [-110, 250, 1]].map(H)), F.hautS);   // Haarschatten auf der Stirn
    for (const s of [-1, 1]) { l([[s * 56, 92], [s * 62, 70], [s * 54, 50]], 3, F.wange, { a: 0.2, e: 0.2 }); for (const i of [0, 1]) l([[s * (50 + i * 8) - 3, 64 - i], [s * (50 + i * 8) + 3, 73 - i]], 2.4, F.wange); }   // Wangenknochen, Wangenstriche
    for (const s of [-1, 1]) auge(s);
    T.clip(r, kurve([[3, 86], [8, 66], [5, 56], [-1, 60]].map((p) => G(p, 6))), F.hautS);              // gerade, schmale Nase
    T.linie([[-4, 62], [1, 56], [8, 58]].map((p) => G(p, 6)), 3, F.hautL, { ref: r, a: 0.2, e: 0.3 });
    mundZeichnen(l, r);
    T.form([ellipse(...G([-24, 20]).slice(0, 2), 2.6, 2.6)], { h: 0x4a2418, s: 0x2a1410, r: 0x4a2418, l: 0x2a1410, g: 0x6a3a28 }, { d: 0.5, kontur: 0, schraff: false });   // Schönheitspunkt links unter dem Mund
    // Pony mit kleinem Spalt + Seitenhaar, vorn über die Schultern
    const v = [[[-76, 200], [-84, 150], 40, 0.1], [[-52, 208], [-58, 160], 42, 0.12], [[-24, 212], [-24, 164], 38, 0.14], [[-3, 212], [-14, 168], 30, 0.12], [[6, 212], [16, 168], 30, -0.12], [[26, 210], [38, 164], 38, -0.14], [[52, 206], [66, 158], 42, -0.12], [[76, 198], [86, 150], 40, -0.1]];
    const hp = (i) => ([q, z]) => H([q + si * (i < 8 ? 34 : 8), z]);
    const hr = T.form([kurve([[-88, 150], [-94, 198], [-62, 236], [0, 248], [62, 236], [94, 198], [88, 150], [56, 186], [0, 194], [-52, 184]].map(H)), ...v.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(hp(i))),
      ...[-1, 1].map((s0) => kurve([[86, 196], [100, 130], [108, 20], [112, -110], [108, -196], [84, -202], [66, -120], [64, 0], [68, 100], [62, 176]].map(([u, w]) => H([s0 * u + si * 8, w]))))], C.haar, { kontur: 5.5, d: 11 });
    T.clip(hr, kurve([[-64, 214], [-30, 232], [10, 234], [38, 226], [8, 222], [-34, 216], [-58, 202]].map(H)), F.haarH);
    for (const q of [[[-56, 206], [-66, 178], [-68, 154]], [[-28, 210], [-38, 184], [-40, 164]], [[34, 208], [42, 184], [46, 164]], [[62, 202], [72, 178], [76, 154]], [[-92, 130], [-102, -40], [-100, -170]], [[92, 130], [102, -40], [100, -166]], [[-80, 150], [-86, 20], [-84, -120]], [[80, 150], [86, 20], [84, -120]]])
      T.linie(q.map(([a, b]) => H([a + si * 10, b])), 3.2, F.haarL, { ref: hr });
    if (Z.hut) hutZeichnen();
  }

  // ---------- Zusammensetzen ----------
  function zeichne() {
    kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    for (const X of lage('ganz_hinten')) arm(X);
    haarHinten();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);
    if (cow()) { unten(); hals(); torsoHaut(); cowOberteil(); for (const s of [-1, 1]) cowWeste(s); }
    else { hals(); torsoHaut(); kleidEnies(); }
    for (const X of lage('hinter')) arm(X);
    if (cow()) for (const s of [-1, 1]) weisseSchulter(s);
    kopfVorn();
    for (const X of lage('vor')) { arm(X); if (cow() && W['unterarm_' + X].p[1] < W['oberarm_' + X].p[1] - 40) weisseSchulter(X === 'L' ? 1 : -1); }
    if (Z.handschellen) kette();
    T.ende();
  }
  const nullen = (Z0, K0) => {
    for (const n in K0) K0[n].rotation.z = 0; K0.becken.position.set(0, 798 - 2, 0); K0.unterschenkel_L.position.y = -360; K0.unterschenkel_R.position.y = -360;
    Object.assign(Z0, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, sitz: 0 });
  };
  const fig = machFig(R, Z, {
    name: 'robin_plus', GES, POSEN, MASSE, GRENZEN, zeichne, T, F, nullen,
    setzeGesicht: (g) => Object.assign(Z, { mund: g.mund, auge: g.auge, offen: g.offen, braue: { hoch: g.hoch, zorn: g.zorn, asym: g.asym }, pupille: g.pupille, traenen: g.traenen ?? 0, blickG: g.blick ?? [0, 0] }),
  });
  fig.fussY = 70; fig.skala = SKALA; fig.hoehePx = 1598;
  return fig;
}

export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [64, 70]).stelle('R', [-64, 70]).greife('L', [148, 744], 0.1).greife('R', [-148, 744], -0.1); },
  sitzen(fig, Z, K) {                                                   // lässig auf Stuhl/Reling: Becken tief, Oberschenkel nach vorn (verkürzt), linker Arm auf dem Knie, rechter am Stuhlrand
    Z.sitz = 1; K.becken.position.set(0, 470, 0); K.bauch.rotation.z = 0.05; K.brust.rotation.z = 0.1; K.hals.rotation.z = -0.04; K.kopf.rotation.z = -0.08;
    for (const [X, s, L, ziel] of [['L', 1, 74, [112, 70]], ['R', -1, 74, [-92, 70]]]) {
      K['unterschenkel_' + X].position.y = -L; fig.punkte(); const h = fig.ort('oberschenkel_' + X).p;
      const [t1, t2] = ik(h, ziel, L, 350, s > 0 ? 1 : -1); K['oberschenkel_' + X].rotation.z = t1 - fig.ort('becken').a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = -t2;
    }
    fig.greife('L', [150, 450], 0.5, { knick: -1 }); sanft(K, 'L'); Z.hand.L = 'locker'; Z.arm.L = 'vor';
    fig.greife('R', [-176, 580], -0.3); Z.hand.R = 'locker';
  },
  arme_kreuzen(fig, Z, K) {                                             // Hana-Hana-Geste: Arme vor der Brust gekreuzt, Hände an den Oberarmen
    K.brust.rotation.z = -0.03; K.kopf.rotation.z = 0.05; fig.stelle('L', [70, 70]).stelle('R', [-70, 70]);
    fig.greife('L', [-74, 1012], 2.2, { knick: 1 }); Z.hand.L = 'locker'; Z.arm.L = 'vor'; sanft(K, 'L');
    fig.greife('R', [78, 968], -2.2, { knick: -1 }); Z.hand.R = 'locker'; Z.arm.R = 'vor'; sanft(K, 'R');
  },
  rufen_weinen(fig, Z, K) {                                             // ruft weinend: Kopf zurück, beide Arme hoch (gefesselt: Kette über dem Kopf), Hände offen
    K.brust.rotation.z = 0.03; K.hals.rotation.z = -0.05; K.kopf.rotation.z = -0.16; fig.stelle('L', [74, 70]).stelle('R', [-74, 70]);
    fig.greife('L', [118, 1470], 2.9, { knick: -1 }); fig.greife('R', [-118, 1470], -2.9, { knick: 1 }); sanft(K, 'L'); sanft(K, 'R');
    Z.hand = { L: 'offen', R: 'offen' }; Z.arm = { L: 'vor', R: 'vor' };
  },
};
