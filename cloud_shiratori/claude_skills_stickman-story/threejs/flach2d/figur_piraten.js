// figur_piraten.js – zwei eigene Piraten-Figuren im flachen 2D-Comic-Stil (Stil 3), gleiches Skelett und gleiche API
// wie figur_schwertkaempfer.js (drehe, greife, lider, mund, aktualisiere, faustForm). Eigene Entwürfe, nur aus Code.
//   'flammen' – junger Feuer-Pirat, ca. 1,85 m, athletisch-schlank: dunkle wellige Haare unter einem breitkrempigen
//               braunen Lederhut (geflochtenes rot-oranges Hutband, Flammen-Abzeichen), offene ärmellose rote Weste,
//               Flammen-Spiral-Tattoo am rechten Oberarm, Lederarmschutz links, Bandage am rechten Handgelenk,
//               Lederband mit Holzperlen und Reißzahn, Gürtel mit runder Messingschnalle, Tasche links, Dolch rechts,
//               3/4-Hose, braune Stiefel, Pflaster auf der Wange, freundliches Grinsen.
//               Rückseite (für später, fig.ruecken): großes Flammen-Rad-Tattoo zwischen den Schulterblättern.
//   'koloss'  – riesiger Piratenkapitän, ca. 3,4 m (1,85 × 'flammen'): dicker runder Bauch, breite Schultern, kurze dicke
//               Beine, große Hände; lange wilde schwarze Locken bis über die Schultern, dichter Lockenbart mit zwei kleinen
//               Zöpfen (rote Bänder), breites Grinsen mit Zahnlücken und Goldzahn, dicke rote Knollennase, gerötete Wangen,
//               dunkles petrolfarbenes Kopftuch mit Knoten, offenes weißes Hemd mit Brusthaar, langer dunkler Mantel bis
//               zu den Knöcheln (Weinrot-Aufschläge, Goldknöpfe, Stehkragen), rote Schärpe mit drei Steinschlosspistolen,
//               dunkle Hose, Stiefel mit Stulpen.
// Koordinaten: Pixel, Ursprung = Mitte zwischen den Füßen am Boden, y nach oben, +x = linke Körperseite (Bild rechts).
// 'flammen' nutzt die Maße von Zoro (≈1600 px hoch bei massstab 1), 'koloss' eigene Maße (≈1600 px hoch bei massstab 1).
// Im Paarbild: koloss massstab k, flammen massstab 0.565·k (dann ist koloss 1,85 × so hoch), linie = k / massstab.
import * as THREE from 'three';
import { Bau2D } from './bau2d.js';
import { kapsel, ellipse, strich, spiegel, glied, tropfen } from './form2d.js';
import { hand, faustHand } from './figur_schwertkaempfer.js';
import { material } from './stile.js';

const rechts = (x0) => [[x0, 4000], [3000, 4000], [3000, -600], [x0, -600]];   // Schattenbereich rechts von x0
const spiegelX = (p) => p.map(([x, y]) => [-x, y]);

/** Während fn() alle Flächen und Knochen über die Abbildung f legen (z. B. Kopf skalieren, Hand vergrößern). */
export function mitAbbildung(b, f, fn) {
  const m0 = b._mesh, k0 = b.knochen;
  b._mesh = (k, pts, mat, o) => m0.call(b, k, pts.map(f), mat, o);
  b.knochen = (n, e, r) => k0.call(b, n, e, f(r));
  try { fn(); } finally { b._mesh = m0; b.knochen = k0; }
}

/** Band um ein Glied (a→b, Breitenprofil ws) zwischen t0 und t1, je Seite um extra breiter. */
export function gliedBand(a, b, ws, t0, t1, extra = 3, n = 10) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], nn = [-u[1], u[0]];
  const r = (t, k) => { for (let i = 1; i < ws.length; i++) if (t <= ws[i][0]) { const p = ws[i - 1], q = ws[i]; return p[k] + (q[k] - p[k]) * (t - p[0]) / (q[0] - p[0]); } return ws[ws.length - 1][k]; };
  const P = (t, q) => [a[0] + u[0] * L * t + nn[0] * q, a[1] + u[1] * L * t + nn[1] * q];
  const li = [], re = [];
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; li.push(P(t, r(t, 1) + extra)); re.push(P(t, -r(t, 2) - extra)); }
  return { pts: [...li, ...re.reverse()], P, r };
}

/** Stiefel-Umriss (wie Zoro neu), Schafthöhe hoch über dem Knöchel, Breite ws, Fuß fs. */
function stiefelUmriss(ax, ay, s, hoch = 266, ws = 1, fs = 1) {
  const sp = [[-50, 318], [-20, 323], [20, 323], [50, 318], [53, 250], [47, 170], [41, 100], [39, 52], [47, 22], [58, -6], [64, -30], [61, -52], [48, -62],
    [0, -64], [-38, -62], [-50, -54], [-51, -30], [-43, 2], [-40, 52], [-42, 100], [-48, 170], [-53, 250]];
  const hs = (hoch - 52) / 266;
  return sp.map(([u, v]) => [ax + s * u * (v > 52 ? ws : ws * 0.5 + fs * 0.5), ay + (v > 52 ? 52 + (v - 52) * hs : v * fs)]);
}

/**
 * Stiefel in zwei Teilen (acebb01, Ali 13.12.: Fuß darf sich nie vom Bein lösen). HARTE REGEL:
 *  schaft → hängt am Unterschenkel (folgt jeder Beinbewegung, unten auf Knöchelhöhe offen);
 *  fuss   → hängt am Fuß-Knochen, oben eine runde Kappe um das Knöchelgelenk (Drehung um den Knöchel ändert ihren Umriss nicht),
 *  der Schaft liegt darüber und überdeckt die Naht. So bleiben Fuß, Knöchel und Unterschenkel in jeder Pose sichtbar verbunden.
 */
export function stiefelTeile(ax, ay, s, hoch = 266, ws = 1, fs = 1) {
  const hs = (hoch - 52) / 266, f = ws * 0.5 + fs * 0.5;
  const M = ([u, v]) => [ax + s * u * (v > 52 ? ws : f), ay + (v > 52 ? 52 + (v - 52) * hs : v * fs)];
  const schaft = [[-50, 318], [-20, 323], [20, 323], [50, 318], [53, 250], [47, 170], [41, 100], [39, 52], [40, 6], [0, 2], [-40, 6], [-40, 52], [-42, 100], [-48, 170], [-53, 250]].map(M);
  const sohle = [[47, 22], [58, -6], [64, -30], [61, -52], [48, -62], [0, -64], [-38, -62], [-50, -54], [-51, -30], [-43, 2]].map(M);
  const R = 42 * f, kappe = [];
  for (let i = 0; i <= 12; i++) { const th = Math.PI * (0.97 - 0.82 * i / 12); kappe.push([ax + s * R * Math.cos(th), ay + R * Math.sin(th)]); }
  return { schaft, fuss: [...sohle, ...kappe], pruef: { ecken: [schaft[8], schaft[10]], R } };
}

/** Auge mit Lid-Knochen (offen/zu über lider()), Iris, Pupille, Glanz, Lidstrich, Lidfalte. */
export function auge(b, kopf, s, o, DL, LH, haut) {
  const X = s > 0 ? 'L' : 'R', ex = s * (o.ax ?? 31), ey = o.ey ?? 1390, rx = o.rx, ry = o.ry;
  const q = (u, v) => [ex + s * u, v];                                                        // u > 0 = Außenwinkel
  const lid = b.knochen('lid_' + X, kopf, [ex, ey + ry]);
  const sk = b.teil(kopf, [q(-rx, ey + 1), q(-6, ey + ry), q(8, ey + ry - 0.5), q(rx, ey - 1), q(6, ey - ry + 0.5), q(-8, ey - ry + 1.5)],
    { farbe: 0xfaf7f2, L: 21, glatt: 1, kontur: 0.4, konturFarbe: DL });
  const bx = ex + (o.blick ?? 0), ir = o.iris;
  b.clip(sk, ellipse(bx, ey - 0.5, ir, ir), o.irisFarbe);
  b.clip(sk, ellipse(bx, ey - 0.5 - ir * 0.45, ir * 0.92, ir * 0.5), o.irisRand);
  b.clip(sk, ellipse(bx + 0.5, ey - 0.5, ir * 0.44, ir * 0.44), 0x141414);
  b.clip(sk, ellipse(bx - ir * 0.32, ey + ir * 0.3, ir * 0.27, ir * 0.27), 0xffffff);
  b.clip(sk, [[ex - 34, ey + ry - 0.5], [ex + 34, ey + ry - 0.5], [ex + 34, ey + ry + 44], [ex - 34, ey + ry + 44]], haut, { knochen: lid });
  b.flach(lid, strich([q(-rx - 2, ey + 3), q(-6, ey + ry + 2.5), q(8, ey + ry + 1), q(rx + 2, ey + ry - 3)], o.lid ?? 5.5), DL, 21.5);
  b.flach(lid, strich([q(rx + 2, ey + ry - 3), q(rx + 7, ey + ry - 6)], 3), DL, 21.5);       // Lidstrich-Spitze außen
  b.flach(kopf, strich([q(-13, ey + ry + 8), q(0, ey + ry + 9.5), q(13, ey + ry + 6)], 2), LH, 21.4);   // Lidfalte
  b.flach(kopf, strich([q(-11, ey - ry - 2), q(11, ey - ry - 1)], 2), o.unterlid ?? 0xa8765a, 21.4);
  if (o.saecke) b.flach(kopf, strich([q(-12, ey - ry - 7), q(0, ey - ry - 9), q(12, ey - ry - 6)], 1.8), LH, 21.4);
  return lid;
}

/** Gesichtsfläche (Kiefer V-förmig, Seitenkontur ohne Knick bis in die Haare). */
export function gesichtUmriss(G) {
  const r = [[G.cw, G.cy], [G.cw, G.cy], [G.gm[0], G.gm[1]], [G.jx, G.jy], [G.sw, 1356], [G.sw, 1400], [G.sw, 1446], [G.sw - 2, 1476], [40, 1488], [0, 1490]];
  return [...r, ...r.slice(0, -1).reverse().map(([u, v]) => [-u, v])];
}

// ===================================================================================================
//  Gemeinsamer Teil: Skelett, Hände, API
// ===================================================================================================
export function api(b, K, ARM, faustTeile, variante, extra) {
  const fig = {
    wurzel: b.wurzel, knochen: K, bau: b, variante, karte: (n, p) => p, griffe: [], ...extra,
    drehe(name, rad) { K[name].rotation.z = rad; return fig; },
    lider(offen) {
      for (const X of ['L', 'R']) { const l = K['lid_' + X]; if (!l.userData.zu) l.position.y = l.userData.offenY - (1 - offen) * l.userData.hub; }
      return fig;
    },
    mund(o) { K.mund_offen.scale.y = Math.max(0.001, o); K.kiefer.position.y = K.kiefer.userData.rest[1] - K.kopf.userData.rest[1] - o * 6 * (extra.kopfSkala ?? 1); return fig; },
    greife(X, ziel, handWinkel = null) {
      const A = ARM[X], s = X === 'L' ? 1 : -1;
      const L1 = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), L2 = Math.hypot(A.hg[0] - A.ell[0], A.hg[1] - A.ell[1]);
      const a1r = Math.atan2(A.ell[0] - A.sch[0], -(A.ell[1] - A.sch[1])), a2r = Math.atan2(A.hg[0] - A.ell[0], -(A.hg[1] - A.ell[1]));
      const vx = ziel[0] - A.sch[0], vy = ziel[1] - A.sch[1];
      const d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 0.5, Math.hypot(vx, vy)));
      const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
      const th = Math.atan2(vx, -vy), t1 = th + s * a;
      const e = [A.sch[0] + L1 * Math.sin(t1), A.sch[1] - L1 * Math.cos(t1)];
      const t2 = Math.atan2(ziel[0] - e[0], -(ziel[1] - e[1]));
      const P = b.weltWinkel(K.brust);
      const R1 = t1 - a1r, R2 = t2 - a2r;
      K['oberarm_' + X].rotation.z = R1 - P;
      K['unterarm_' + X].rotation.z = R2 - R1;
      if (handWinkel !== null) K['hand_' + X].rotation.z = handWinkel - R2;
      return fig;
    },
    aktualisiere() { b.aktualisiere(); return fig; },
    faustForm(X, an = true) {
      if (!faustTeile[X]) return fig;
      faustTeile[X].forEach((o) => { o.visible = an; });
      for (let i = 1; i <= 4; i++) K['finger_' + X + '_' + i + '_a'].visible = !an;
      K['daumen_' + X + '_a'].visible = !an;
      for (const o of K['hand_' + X].children) if (!o.isBone && !faustTeile[X].includes(o)) o.visible = !an;
      return fig;
    },
    schwertImMund() { return fig; },
  };
  return fig;
}

export function haende(b, K, ARM, faustTeile, F, LH, hf = 1) {
  for (const X of ['L', 'R']) {
    const s = X === 'L' ? 1 : -1, W = ARM[X].hg, ha = K['hand_' + X];
    const f = hf === 1 ? (p) => p : (p) => [W[0] + (p[0] - W[0]) * hf, W[1] + (p[1] - W[1]) * hf];
    mitAbbildung(b, f, () => {
      hand(b, ha, X, s, W, { detail: true, seite: X === 'R' ? 0.72 : 1, LH, haut: F.haut });
      const vor = ha.children.length;
      faustHand(b, ha, s, W, { LH, haut: F.haut });
      faustTeile[X] = ha.children.slice(vor).filter((o) => !o.isBone);
      faustTeile[X].forEach((o) => { o.visible = false; });
    });
  }
}

// ===================================================================================================
//  FLAMMEN – junger Feuer-Pirat
// ===================================================================================================
export const FLAMMEN = {
  haut: 0xecb98f, haar: 0x2c2420, haarDunkel: 0x120d0b, haarGlanz: 0x75645a, hose: 0x34404f, hoseLinie: 0x55647a,
  stiefel: 0x5e3b22, stiefelDunkel: 0x3e2614, guertel: 0x6a4126, guertelLinie: 0x3f2614, messing: 0xd9a63e, messingDunkel: 0x8a6420,
  weste: 0xa3332a, westeDunkel: 0x6c1d17, westeSaum: 0xd8a24a, hut: 0x6a4527, hutDunkel: 0x4a2e18, hutLinie: 0x2e1c0e,
  hutBand: 0xd8572a, hutBandDunkel: 0x8e2e14, tattoo: 0x2a3a6e, leder: 0x7c4f2c, lederDunkel: 0x4e2f18, tasche: 0x6e6438, tascheDunkel: 0x4a4224,
  bandage: 0xeee4ce, bandageLinie: 0xb8aa8a, holz: 0xa8743e, zahn: 0xf2ead8, iris: 0x9a6424, irisRand: 0x6a3e14, pflaster: 0xeccfa4, mund: 0x5a1e1c,
};
// Ace (One Piece, Fan-Figur im Comic-Stil): oranger Hut mit roter Perlenschnur und zwei Gesichtern, schwarze 3/4-Hose, schwarze Stiefel,
// rote Perlenkette, ASCE-Tattoo links, Gürtel mit A-Schnalle, orangefarbenes Armband links, Sommersprossen
export const ACE = { hut: 0xea8a2c, hutDunkel: 0xa95a18, hutLinie: 0x5a2c0c, hutBand: 0xc8282c, hutBandDunkel: 0x7a1416, hose: 0x1f2026, hoseLinie: 0x50566a,
  stiefel: 0x1c1918, stiefelDunkel: 0x0e0c0b, tattoo: 0x1c1c26, leder: 0xe27a2a, lederDunkel: 0x8c4616, guertel: 0x3a2a1e, guertelLinie: 0x1e140c,
  perle: 0xc4262a, perleGlanz: 0xf28a7a, gesicht: 0x3f78cc, gesichtDunkel: 0x1e3a6a, sommersprosse: 0xb06a44 };

export function erstelleFlammen(stil, { x = 540, y = 230, massstab = 1, linie = 1, ace = true } = {}) {
  const F = ace ? { ...FLAMMEN, ...ACE } : FLAMMEN, LW = linie;
  const st = { ...stil, kontur: (stil.kontur ?? 0) * LW };
  const b = new Bau2D(st), K = b.K, C = !!stil.schwarz;
  const S = (pl, w) => strich(pl, w * LW);
  const T = (k, pts, o = {}) => b.teil(k, pts, { randBreite: 3.4 * LW, ...o });
  b.wurzel.position.set(x, y, 0);
  b.wurzel.scale.setScalar(massstab);
  const LH = C ? 0x4a2a1c : 0xbf8660, DL = 0x15100e, LD = C ? 0x4c5668 : 0x34363e;
  const HS = C ? 0xd09c76 : 0xd6a27c, HS2 = C ? 0xba8262 : 0xc08a66, HG = 0xfde6cf;

  const becken = b.knochen('becken', null, [0, 810]);
  const bauch = b.knochen('bauch', becken, [0, 900]);
  const brust = b.knochen('brust', bauch, [0, 1010]);
  const hals = b.knochen('hals', brust, [0, 1205]);
  const kopf = b.knochen('kopf', hals, [0, 1250]);
  b.knochen('kiefer', kopf, [0, 1300]);

  // ---------- Beine: 3/4-Hose bis zur Wade, Stiefel ----------
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    const os = b.knochen('oberschenkel_' + X, becken, [s * 80, 800]);
    const us = b.knochen('unterschenkel_' + X, os, [s * 78, 420]);
    const fu = b.knochen('fuss_' + X, us, [s * 76, 62]);
    // Beine (acebb01, Ali 13.12.): Oberschenkel verjüngt zum Knie, Wade mit leichter Rundung, Knie ohne „Knieschoner“-Kreise
    // (Unterschenkel-Kontur liegt unter dem Oberschenkel → nahtloses Gelenk). Jedes Bein in eigener Ebene (L-Bein vorn).
    const lo = s > 0 ? 0.5 : 0;
    const oR = T(os, glied([s * 80, 800], [s * 78, 420], [[0, 67, 67], [0.4, 62, 60], [0.8, 51, 50], [1, 46, 46]]), { farbe: F.hose, L: 6 + lo, glatt: 1, schatten: 1 });
    const uR = T(us, glied([s * 78, 440], [s * 77, 296], [[0, 46, 46], [0.35, 50, 49], [1, 45, 45]]), { farbe: F.hose, L: 6.2 + lo, konturL: 5.99 + lo, glatt: 1, schatten: 1 });
    const kx = s * 78;
    b.clip(oR, S([[kx - 18, 452], [kx + 2, 444], [kx + 16, 450]], 2.2), LD);
    b.clip(oR, S([[kx + 12, 560], [kx + 26, 520]], 2.2), LD);
    b.clip(oR, S([[kx - 20, 700], [kx - 10, 640]], 2.2), LD);
    // umgeschlagener Hosensaum über dem Stiefelschaft
    const sm = T(us, [[kx - 56, 334], [kx, 330], [kx + 56, 334], [kx + 55, 296], [kx, 292], [kx - 55, 296]], { farbe: F.hose, L: 6.35 + lo, glatt: 1, kontur: 0.8, schatten: 1 });
    b.clip(sm, S([[kx - 56, 318], [kx + 56, 318]], 2.2), LD);
    b.clip(sm, S([[kx - 30, 330], [kx - 34, 300]], 2), LD);
    b.clip(sm, S([[kx + 22, 331], [kx + 26, 298]], 2), LD);
    // Stiefel: Schaft bis zur Wade, Knöchel schmaler, runde Spitze, kleiner Absatz
    const ax = s * 76, ay = 62, W = (u, v) => [ax + u * s, ay + v];
    const st = stiefelTeile(ax, ay, s, 248, 0.96);
    fu.userData.stiefel = st.pruef;                                           // für die Bein-Prüfung (posen.beinGetrennt)
    const fR = T(fu, st.fuss, { farbe: F.stiefel, L: 6.27 + lo, glatt: 2, schatten: 1 });                 // Fuß mit Knöchelkappe
    const sR = T(us, st.schaft, { farbe: F.stiefel, L: 6.3 + lo, konturL: 6.26 + lo, glatt: 2, schatten: 1 });   // Schaft am Unterschenkel
    b.clip(fR, [W(-90, -50), W(90, -50), W(90, -90), W(-90, -90)], F.stiefelDunkel);
    b.clip(fR, S([W(-60, -50), W(80, -50)], 2.4), 0x8a5a36);
    b.clip(fR, [W(-60, -50), W(-14, -50), W(-14, -80), W(-60, -80)], 0x4a2e1a);
    b.clip(fR, S([W(-34, -18), W(10, -4), W(54, -20)], 2.4), F.stiefelDunkel);
    b.clip(sR, S([W(-30, 70), W(6, 80), W(34, 66)], 2.4), F.stiefelDunkel);
    b.clip(sR, S([W(-26, 42), W(14, 52)], 2.2), F.stiefelDunkel);
    b.clip(sR, S([[ax - 36, ay + 220], [ax - 32, ay + 150], [ax - 28, ay + 100]], 3), 0xa87850);
    b.clip(sR, S([W(-44, 214), W(44, 214)], 3), F.stiefelDunkel);                    // Schaftnaht
  }
  // ---------- Hose oben ----------
  const hoR = T(becken, [[-150, 830], [150, 830], [153, 740], [143, 690], [40, 652], [0, 640], [-40, 652], [-143, 690], [-153, 740]],
    { farbe: F.hose, L: 10, glatt: 2, konturL: 5.9, ohneSchatten: true });
  b.flach(becken, S([[0, 770], [2, 650]], 3.4), stil.konturFarbe ?? 0x15100e, 10.5);
  for (const s of [-1, 1]) { b.clip(hoR, S([[s * 46, 784], [s * 38, 704]], 2.4), LD); b.clip(hoR, S([[s * 96, 786], [s * 106, 718]], 2.2), LD); }

  // ---------- Hals ----------
  const G = { cw: 22, cy: 1268, gm: [50, 1298], jx: 77, jy: 1330, sw: 80 };
  const kinn = [[-(G.jx + 3), G.jy + 10], [-G.jx, G.jy], [-G.cw, G.cy - 1], [G.cw, G.cy - 1], [G.jx, G.jy], [G.jx + 3, G.jy + 10]];
  const unterKinn = (dy) => [...kinn, ...kinn.slice().reverse().map(([u, v]) => [u * 0.96, v - dy])];
  const hsR = T(hals, [[-52, 1300], [-53, 1250], [-76, 1236], [-113, 1220], [-126, 1208], [0, 1096], [126, 1208], [113, 1220], [76, 1236], [53, 1250], [52, 1300]],
    { farbe: F.haut, L: 11, glatt: 2, schatten: unterKinn(24), wurf: { schwarz: unterKinn(8), schraffur: unterKinn(15).map(([u, v]) => [u, v - 7]) } });
  for (const s of [-1, 1]) {
    b.clip(hsR, S([[s * 33, 1272], [s * 23, 1242], [s * 9, 1222]], 2.4), LH);
    b.clip(hsR, S([[s * 54, 1264], [s * 80, 1240], [s * 114, 1222]], 2.2), LH);
  }

  // ---------- Oberkörper: athletisch, schlanker als Zoro ----------
  const torso0 = [[-54, 1300], [-54, 1250], [-76, 1236], [-114, 1220], [-154, 1208], [-178, 1202], [-192, 1188], [-198, 1166], [-197, 1140], [-191, 1084], [-171, 1000], [-150, 900], [-144, 822], [-144, 822]];
  const tR = T(brust, [...torso0, ...spiegelX(torso0).reverse()], { farbe: F.haut, L: 12, glatt: 2, schatten: [[138, 1250], [300, 1250], [300, 780], [124, 780], [140, 960], [158, 1100]] });
  for (const s of [-1, 1]) {
    b.clip(tR, S([[s * 76, 1214], [s * 40, 1200], [s * 10, 1198]], 2.8), LH);                              // Schlüsselbein
    const pk = [[s * 122, 1128], [s * 104, 1092], [s * 70, 1070], [s * 34, 1068], [s * 6, 1082]];          // Brustmuskel-Unterkante
    b.clip(tR, [...pk, ...pk.slice().reverse().map(([u, v]) => [u * 0.97, v - 16])], HS);
    b.clip(tR, [...pk, ...pk.slice().reverse().map(([u, v]) => [u * 0.98, v - 6])], HS2);
    b.clip(tR, S(pk, 3.6), LH);
    b.clip(tR, S([[s * 122, 1128], [s * 126, 1160], [s * 116, 1190]], 2.4), LH);
    const reihen = [[1066, 1028, 40], [1026, 990, 38], [988, 952, 36], [950, 916, 32]];
    for (const [y0, y1, w] of reihen) {
      b.clip(tR, [[s * 5, y1 + 8], [s * w * 0.55, y1 + 10], [s * w, y1 + 7], [s * w, y1 - 1], [s * w * 0.55, y1 + 1], [s * 5, y1 - 1]], HS);
      b.clip(tR, S([[s * 5, y1 + 1], [s * w * 0.55, y1 + 2], [s * w, y1]], 2.6), LH);
      b.clip(tR, [[s * 5, y0 - 2], [s * 9, y0 - 2], [s * 8, y1 + 4], [s * 5, y1 + 4]], HS);
    }
    b.clip(tR, S([[s * 42, 1066], [s * 40, 990], [s * 36, 930], [s * 30, 880]], 2.8), LH);
    b.clip(tR, S([[s * 58, 1004], [s * 74, 950], [s * 80, 880]], 2.2), LH);                               // schräger Bauchmuskel
    for (const [yy, l] of [[1050, 26], [1026, 24]]) b.clip(tR, S([[s * 112, yy + 6], [s * (112 - l), yy - 2], [s * 112, yy - 8]], 2), LH);
    b.clip(tR, S([[s * 88, 900], [s * 56, 852], [s * 28, 832]], 2.4), LH);                                // Hüftlinie (V)
  }
  b.clip(tR, S([[0, 1186], [0, 1100]], 2.2), LH);
  b.clip(tR, S([[0, 1068], [0, 904]], 2.2), LH);
  b.clip(tR, S([[-90, 1158], [-66, 1170], [-40, 1168]], 6), HG, { alpha: 0.8 });                            // Glanz linke Brust (Licht)
  b.clip(tR, S([[-104, 1128], [-94, 1144]], 4), HG, { alpha: 0.7 });
  // offene ärmellose Weste (rot), Innenkante mit Saumband, ausgefranster Saum
  if (!ace) for (const s of [-1, 1]) {
    const w0 = [[-118, 1232], [-150, 1214], [-188, 1200], [-200, 1170], [-200, 1130], [-194, 1084], [-174, 1000], [-153, 900], [-149, 830],
      [-134, 822], [-122, 836], [-110, 822], [-98, 838], [-86, 826], [-94, 960], [-104, 1090], [-110, 1180]];
    const wp = s < 0 ? w0 : spiegel(w0);
    const wR = T(brust, wp, { farbe: F.weste, L: 12.5, glatt: 1, schatten: rechts(s > 0 ? 160 : -120) });
    const ink = [[-118, 1230], [-110, 1180], [-104, 1090], [-94, 960], [-86, 830]].map(([u, v]) => [s < 0 ? u : -u, v]);
    b.clip(wR, S(ink.map(([u, v]) => [u + s * 7, v]), 8), F.westeSaum);                                   // Saumband
    b.clip(wR, S(ink.map(([u, v]) => [u + s * 13, v]), 1.6), F.westeDunkel);
    for (let k = 0; k < 12; k++) { const yy = 1210 - k * 32; const xx = (s < 0 ? -1 : 1) * (112 - (1210 - yy) * 0.055) + s * 9; b.clip(wR, S([[xx - 3, yy], [xx + 3, yy - 8]], 1.6), F.westeDunkel); }
    b.clip(wR, S([[s * 170, 1100], [s * 152, 1040], [s * 146, 960]], 2.4), F.westeDunkel);                 // Falten
    b.clip(wR, S([[s * 132, 990], [s * 128, 880]], 2.2), F.westeDunkel);
    b.clip(wR, S([[s * 184, 1150], [s * 160, 1120]], 2.2), F.westeDunkel);
  }

  // ---------- Gürtel, Schnalle, Tasche, Dolch ----------
  // Dolch in der Scheide an der rechten Hüfte (Bild links), Griff über dem Gürtel
  const dS = T(becken, kapsel([-122, 828], [-150, 660], 13, 9), { farbe: F.lederDunkel, L: 13.5, schatten: 1 });
  b.clip(dS, S([[-128, 800], [-146, 690]], 2), 0x8a5a36);
  T(becken, kapsel([-148, 672], [-151, 656], 11, 9), { farbe: F.messing, L: 13.6, kontur: 0.6 });
  const gu = T(becken, [[-152, 846], [0, 850], [152, 846], [154, 800], [0, 796], [-154, 800]], { farbe: F.guertel, L: 14, glatt: 1, schatten: 1 });
  b.clip(gu, S([[-156, 838], [156, 834]], 1.6), F.guertelLinie);
  b.clip(gu, S([[-156, 808], [156, 806]], 1.6), F.guertelLinie);
  for (const xx of [-96, 72]) b.clip(gu, [[xx - 8, 852], [xx + 8, 852], [xx + 8, 794], [xx - 8, 794]], F.guertelLinie);   // Schlaufen
  const sn = T(becken, ellipse(0, 823, 30, 27), { farbe: F.messing, L: 15, schatten: 1 });
  b.clip(sn, ellipse(0, 823, 20, 17), F.messingDunkel);
  b.clip(sn, ellipse(0, 823, 16, 13.5), F.messing);
  if (ace) { b.clip(sn, S([[-9, 812], [0, 836], [9, 812]], 3), F.messingDunkel); b.clip(sn, S([[-5, 821], [5, 821]], 2.6), F.messingDunkel); }   // A-Schnalle
  else { b.clip(sn, S([[-6, 812], [-8, 822], [-2, 832], [0, 838]], 2), F.messingDunkel);                           // Flamme eingraviert
  b.clip(sn, S([[4, 812], [7, 822], [3, 830]], 1.8), F.messingDunkel); }
  b.clip(sn, S([[-20, 836], [-12, 844]], 3), 0xfff1c0, { alpha: 0.85 });
  const dg = T(becken, kapsel([-124, 852], [-118, 908], 8, 7), { farbe: F.leder, L: 14.4, schatten: 1 });   // Dolchgriff
  for (const yy of [862, 874, 886, 898]) b.clip(dg, S([[-134, yy - 3], [-110, yy + 3]], 2), F.lederDunkel);
  T(becken, ellipse(-125, 850, 18, 5, 0.1), { farbe: F.messing, L: 14.5, kontur: 0.6 });
  T(becken, ellipse(-118, 912, 8, 7), { farbe: F.messing, L: 14.45, kontur: 0.6 });
  // Tasche an der linken Hüfte (Bild rechts), am Gürtel eingehängt
  T(becken, [[104, 852], [116, 852], [116, 790], [104, 790]], { farbe: F.lederDunkel, L: 14.6, kontur: 0.6 });
  T(becken, [[138, 852], [150, 852], [150, 790], [138, 790]], { farbe: F.lederDunkel, L: 14.6, kontur: 0.6 });
  const ta = T(becken, [[94, 806], [160, 806], [164, 728], [154, 708], [100, 708], [90, 728]], { farbe: F.tasche, L: 15, glatt: 1, schatten: 1 });
  b.clip(ta, S([[102, 724], [154, 724]], 1.6), F.tascheDunkel);
  b.clip(ta, S([[110, 740], [112, 712]], 1.6), F.tascheDunkel);
  const tk = T(becken, [[92, 808], [162, 808], [160, 766], [127, 754], [94, 766]], { farbe: F.tascheDunkel, L: 15.1, glatt: 1, kontur: 0.8, schatten: 1 });
  b.clip(tk, S([[98, 798], [156, 798]], 1.4), 0x8a8050);
  T(becken, ellipse(127, 764, 6, 6), { farbe: F.messing, L: 15.2, kontur: 0.5 });

  // ---------- Kette: Lederband mit Holzperlen und Reißzahn ----------
  if (ace) {                                                                                 // große rote Perlenkette
    const n = 13;
    for (let k = 0; k < n; k++) { const a = Math.PI * (0.06 + 0.88 * k / (n - 1)); const px = -Math.cos(a) * 70, py = 1236 - Math.sin(a) * 74;
      const pr = T(brust, ellipse(px, py, 10.5, 10), { farbe: F.perle, L: 12.95 + k * 0.001, kontur: 0.55 }); b.clip(pr, ellipse(px - 3, py + 3, 3.2, 2.8), F.perleGlanz); }
  } else {
  const kt = [[-56, 1232], [-48, 1204], [-28, 1170], [0, 1156], [28, 1170], [48, 1204], [56, 1232]];
  b.flach(brust, S(kt, 5), 0x2a1a10, 12.9);
  b.flach(brust, S(kt, 2.6), 0x8a5a36, 12.91);
  for (const [px, py] of [[-44, 1196], [-30, 1174], [30, 1174], [44, 1196], [-16, 1162], [16, 1162]]) {
    const pr = T(brust, ellipse(px, py, 7, 6.4), { farbe: F.holz, L: 12.95, kontur: 0.5 });
    b.clip(pr, ellipse(px - 2, py + 2, 2.2, 2), 0xe8c08a);
  }
  const zh = T(brust, tropfen(0, 1156, 36, 7).map(([u, v]) => [u * 0.9 + (v - 1120) * 0.1, 1156 + 1120 - v]), { farbe: F.zahn, L: 12.97, kontur: 0.6 });
  b.clip(zh, S([[3, 1150], [5, 1132]], 2), 0xc8bca0);
  T(brust, ellipse(0, 1157, 5, 4), { farbe: F.messing, L: 12.98, kontur: 0.5 });
  }

  // ---------- Arme ----------
  const ARM = { R: { sch: [-158, 1195], ell: [-168, 922], hg: [-178, 690] }, L: { sch: [158, 1195], ell: [168, 922], hg: [178, 690] } };
  const faustTeile = {};
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', A = ARM[X];
    const oa = b.knochen('oberarm_' + X, brust, A.sch), ua = b.knochen('unterarm_' + X, oa, A.ell);
    b.knochen('hand_' + X, ua, A.hg);
    const bump = (tt, c, w) => (Math.abs(tt - c) < w ? Math.cos((Math.PI / 2) * (tt - c) / w) ** 2 : 0);
    const armAus = (tt) => 36 - 3 * tt + 15 * bump(tt, 0.08, 0.42) + 12 * bump(tt, 0.58, 0.4);
    const armIn = (tt) => 41 - 8 * tt + 6 * bump(tt, 0.04, 0.34) + 23 * bump(tt, 0.55, 0.36);
    const pa = Array.from({ length: 31 }, (_, k) => { const tt = k / 30; return [tt, armAus(tt), armIn(tt)]; });
    const oaR = T(oa, glied(A.sch, A.ell, s > 0 ? pa : pa.map(([q, l, r]) => [q, r, l]), 12, [0.45, 1]), { farbe: F.haut, L: 30, glatt: 2, konturL: 11.9, schatten: 1 });
    const ul = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), uu = [(A.ell[0] - A.sch[0]) / ul, (A.ell[1] - A.sch[1]) / ul], un = [-uu[1] * s, uu[0] * s];
    const Q = (t, q) => [A.sch[0] + uu[0] * ul * t + un[0] * q, A.sch[1] + uu[1] * ul * t + un[1] * q];   // q > 0 = außen
    const bog = (t0, t1, q, n = 16) => Array.from({ length: n + 1 }, (_, k) => { const tt = t0 + (t1 - t0) * k / n; return Q(tt, q(tt, k / n)); });
    const sinb = (u) => Math.sin(Math.PI * u);
    const dSp = Q(0.46, 6);
    const dV = bog(0.1, 0.44, (tt, u) => -armIn(tt) * (0.78 - 0.68 * u * u)).concat([dSp]);
    const dH = bog(0.14, 0.44, (tt, u) => armAus(tt) * (0.86 - 0.74 * u * u)).concat([dSp]);
    b.clip(oaR, [...dV, ...bog(0.44, 0.12, (tt, u) => -armIn(tt) * (0.1 + 0.8 * u) - 10 * sinb(u))], HS, { alpha: 0.75 });
    b.clip(oaR, S(dV, 2), LH);
    b.clip(oaR, S(dH, 2), LH);
    const bA = bog(0.5, 0.86, (tt) => -armIn(tt) - 4), bI = bog(0.86, 0.5, (tt, u) => -armIn(tt) * (1 - 0.42 * sinb(u)));
    b.clip(oaR, [...bA, ...bI], HS, { alpha: 0.85 });
    b.clip(oaR, S(bI, 2.2), LH);
    b.clip(oaR, S(bog(0.46, 0.8, (tt, u) => 6 + 5 * sinb(u)), 1.8), LH);
    const tA = bog(0.46, 0.84, (tt) => armAus(tt) + 4), tI = bog(0.84, 0.46, (tt, u) => armAus(tt) * (1 - 0.34 * sinb(u)));
    b.clip(oaR, [...tA, ...tI], HS2, { alpha: 0.6 });
    b.clip(oaR, S(tI, 2), LH);
    b.clip(oaR, S(bog(0.92, 1.0, (tt, u) => 16 - 12 * u + 4 * sinb(u), 8), 2), LH);
    b.clip(oaR, S(bog(0.14, 0.04, (tt, u) => -12 + 30 * u - 6 * sinb(u), 10), 5.5), HG, { alpha: 0.85 });
    b.clip(oaR, S(bog(0.42, 0.62, (tt, u) => -armIn(tt) * (0.62 + 0.14 * sinb(u)), 12), 4), HG, { alpha: 0.75 });
    const kd = st.kontur ?? 3;
    b.flach(oa, strich(Array.from({ length: 33 }, (_, k) => 0.3 + 0.66 * k / 32).map((tt) => Q(tt, -armIn(tt) - kd * 0.45)), kd), DL, 30.6);
    b.flach(oa, strich([Q(0.22, -armIn(0.22) + 6), Q(0.27, -armIn(0.27) - 2), Q(0.31, -armIn(0.31) - 12)], kd * 0.8), DL, 30.6);
    b.flach(oa, ellipse(...Q(0.3, -armIn(0.3) - 8), 6, 4.5), HS2, 30.55);
    b.clip(oaR, S([Q(-0.02, -20), Q(0.1, -34), Q(0.22, -armIn(0.22) + 4)], 1.6), LH);
    if (s > 0 && ace) {                                                                         // ASCE-Tattoo senkrecht am linken Oberarm, S durchgestrichen
      const Lt = (pts, h0) => pts.map(([u, v]) => [A.sch[0] + (A.ell[0] - A.sch[0]) * (1195 - 1075 - h0) / (1195 - 922) + u * 0.9, 1075 + h0 + v * 0.95]);   // Ruhe-Koordinaten, aufrecht lesbar
      const BU = { A: [[[-7, -10], [0, 10], [7, -10]], [[-4, -2], [4, -2]]], S: [[[7, 7], [1, 10], [-6, 8], [-7, 3], [-3, 0.5], [4, -1], [7, -5], [5, -9], [-1, -10], [-7, -7]], [[-11, -4], [11, 4]]],
        C: [[[6, 7], [0, 10], [-6, 5], [-6, -5], [0, -10], [6, -7]]], E: [[[6, 10], [-6, 10], [-6, -10], [6, -10]], [[-6, 0], [4, 0]]] };
      [['A', 22], ['S', -6], ['C', -34], ['E', -62]].forEach(([c, h0]) => { for (const z of BU[c]) b.clip(oaR, S(Lt(z, h0), 3.4), F.tattoo); });
    }
    if (s < 0 && !ace) {                                                                         // Flammen-Tattoo (eigenes Motiv), rechter Oberarm
      const tc0 = 0.66, fl = (pts, sk = 1, dh = 0) => pts.map(([q, h]) => Q(tc0 - (h * sk + dh) / ul, q * sk + 4));
      const aussenF = [[-17, 0], [-21, 16], [-15, 32], [-23, 52], [-8, 40], [-5, 66], [6, 44], [17, 58], [14, 32], [21, 16], [17, 0], [8, -7], [0, -8], [-8, -7]];
      b.clip(oaR, fl(aussenF), F.tattoo);
      b.clip(oaR, fl(aussenF, 0.5, 6), F.haut);
      b.clip(oaR, S(fl([[-26, -14], [0, -20], [26, -14]]), 3), F.tattoo);
    }
    const fw = s > 0 ? [[0, 37, 35], [0.2, 51, 41], [0.42, 44, 37], [0.72, 30, 28], [1, 24, 23]] : [[0, 35, 37], [0.2, 41, 51], [0.42, 37, 44], [0.72, 28, 30], [1, 23, 24]];
    T(ua, glied(A.ell, A.hg, fw), { farbe: F.haut, L: 32, glatt: 1, konturL: 29.9, schatten: 1 });
    const fa = (t, q) => [A.ell[0] + (A.hg[0] - A.ell[0]) * t + q, A.ell[1] + (A.hg[1] - A.ell[1]) * t];
    const AV = C ? 0x7a4632 : 0xc98a62;
    b.flach(ua, S([fa(0.22, -6 * s), fa(0.46, -2 * s), fa(0.66, -8 * s)], 2), AV, 32.5);
    b.flach(ua, S([fa(0.03, -s * 20), fa(0.08, -s * 11)], 2), LH, 32.5);
    if (s > 0) {                                                                                 // Lederarmschutz links mit Riemen und Schnallen
      const gb = gliedBand(A.ell, A.hg, fw, 0.38, 0.9, 2);
      const ar = T(ua, gb.pts, { farbe: F.leder, L: 32.6, glatt: 1, schatten: 1 });
      for (const t of [0.48, 0.78]) {
        b.clip(ar, S([gb.P(t, gb.r(t, 1) + 6), gb.P(t, -gb.r(t, 2) - 6)], 7), F.lederDunkel);
        const bq = gb.P(t, (gb.r(t, 1) - gb.r(t, 2)) / 2);
        T(ua, [[bq[0] - 6, bq[1] + 6], [bq[0] + 6, bq[1] + 6], [bq[0] + 6, bq[1] - 6], [bq[0] - 6, bq[1] - 6]], { farbe: F.messing, L: 32.7, kontur: 0.5 });
      }
      b.clip(ar, S([gb.P(0.4, -gb.r(0.4, 2) + 4), gb.P(0.86, -gb.r(0.86, 2) + 3)], 3), 0xb0805a);
      b.clip(ar, S([gb.P(0.38, 0), gb.P(0.88, 0)], 1.6), F.lederDunkel);
    } else {                                                                                     // Bandage am rechten Handgelenk
      const gb = gliedBand(A.ell, A.hg, fw, 0.74, 1.0, 2.5);
      const bd = T(ua, gb.pts, { farbe: F.bandage, L: 32.6, glatt: 1, schatten: 1 });
      for (let t = 0.77; t < 1.0; t += 0.06) b.clip(bd, S([gb.P(t, 40), gb.P(t + 0.05, -40)], 2), F.bandageLinie);
    }
  }
  haende(b, K, ARM, faustTeile, F, LH);

  // ---------- Kopf ----------
  for (const s of [-1, 1]) {                                                                                  // Ohren
    const o = T(kopf, ellipse(s * 86, 1382, 15, 27, s * 0.12), { farbe: F.haut, L: 19, schatten: 1 });
    b.clip(o, S([[s * 80, 1398], [s * 87, 1390], [s * 87, 1372], [s * 81, 1364]], 2.6), LH);
  }
  const gR = T(kopf, gesichtUmriss(G), { farbe: F.haut, L: 20, glatt: 1, schatten: [[44, 1500], [130, 1500], [130, 1250], [10, 1250], [42, 1290], [56, 1340], [60, 1420]] });
  const SH = 0xc79574;
  for (const s of [-1, 1]) {
    b.clip(gR, [[s * 50, 1352], [s * 78, 1346], [s * 78, 1332], [s * 62, 1338]], SH, { alpha: 0.6 });
    b.clip(gR, S([[s * (G.jx - 7), 1374], [s * (G.jx - 5), G.jy + 12], [s * G.gm[0], G.gm[1] + 6], [s * (G.cw + 3), G.cy + 8]], 2.4), LH);
  }
  b.clip(gR, [[2, 1402], [10, 1372], [14, 1348], [6, 1344], [4, 1366]], SH);
  b.clip(gR, S([[-9, G.cy + 13], [0, G.cy + 10], [9, G.cy + 13]], 2), LH);
  const lidF = { rx: 17, ry: 8.2, iris: 7, irisFarbe: F.iris, irisRand: F.irisRand, blick: 0, lid: 5.2 };
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    const lid = auge(b, kopf, s, lidF, DL, LH, F.haut);
    lid.userData.offenY = lid.position.y; lid.userData.hub = 2 * lidF.ry;
    const br = b.knochen('braue_' + X, kopf, [s * 32, 1412]);
    const brR = [[-58, 1418], [-36, 1420], [-14, 1410], [-13, 1405], [-36, 1415], [-58, 1413.5]];
    T(br, s > 0 ? spiegel(brR) : brR, { farbe: 0x141214, L: 23, glatt: 1, kontur: 0 });
  }
  b.flach(kopf, S([[5, 1402], [11, 1374], [15, 1350], [10, 1344], [3, 1347]], 2.4), DL, 22);                 // Nase
  b.flach(kopf, S([[-7, 1349], [-3, 1347]], 2), 0x6a4030, 22.1);
  // Pflaster auf der rechten Wange (Bild links)
  if (ace) { for (const s2 of [-1, 1]) for (const [fx, fy] of [[50, 1350], [60, 1344], [56, 1336], [68, 1352], [44, 1342], [64, 1360]]) b.flach(kopf, ellipse(s2 * fx, fy, 2.6, 2.2), F.sommersprosse, 22.4); }
  else {
  const pf = T(kopf, [[-64, 1352], [-38, 1346], [-36, 1336], [-62, 1342]], { farbe: F.pflaster, L: 22.5, glatt: 0, kontur: 0.45, konturFarbe: DL });
  b.clip(pf, [[-56, 1350], [-44, 1347], [-43, 1338], [-55, 1341]], 0xf6e2c2);
  for (const [px, py] of [[-60, 1346], [-40, 1341]]) b.clip(pf, ellipse(px, py, 1.2, 1.2), 0xb89a70);
  }
  // Mund: freundliches, selbstbewusstes Grinsen mit oberer Zahnreihe
  const kiefer = K.kiefer;
  const mo = b.knochen('mund_offen', kiefer, [0, 1316]);
  b.flach(mo, ellipse(0, 1312, 15, 9), 0x5a2420, 22.2);
  const ml = b.knochen('mund_linie', kiefer, [0, 1316]);
  const mi = T(ml, [[-28, 1326], [-12, 1321], [0, 1320], [12, 1321], [28, 1326], [20, 1312], [0, 1305], [-20, 1312]], { farbe: F.mund, L: 22.25, glatt: 1, kontur: 0.5, konturFarbe: DL });
  b.clip(mi, [[-30, 1330], [30, 1330], [30, 1314], [-30, 1314]], 0xfafafa);
  b.clip(mi, ellipse(0, 1306, 12, 4), 0xc0504a);
  for (const xx of [-15, -5, 5, 15]) b.clip(mi, S([[xx, 1325], [xx, 1315]], 1.2), 0xb0b4ba);
  b.clip(mi, S([[-30, 1314.5], [30, 1314.5]], 1.4), 0x9aa0a8);
  for (const s of [-1, 1]) b.flach(ml, S([[s * 28, 1326], [s * 32, 1331]], 2.4), DL, 22.3);
  b.flach(ml, S([[-8, 1298], [8, 1298]], 2), 0xc99070, 22.3);
  // Haare: hinten (Volumen hinter dem Kopf), seitlich über den Ohren, Ponysträhnen unter der Hutkrempe
  const hv = [[-96, 1474], [-110, 1440], [-120, 1414], [-107, 1402], [-118, 1380], [-101, 1372], [-108, 1350], [-86, 1358], [86, 1358], [108, 1350], [101, 1372], [118, 1380], [107, 1402], [120, 1414], [110, 1440], [96, 1474]];
  const hvR = T(kopf, hv, { farbe: F.haar, L: 18, glatt: 2, schatten: 1 });
  b.clip(hvR, S([[70, 1330], [96, 1360]], 2), F.haarDunkel);
  for (const s of [-1, 1]) {
    // seitliche Strähnen fallen über die Oberkante der Ohren, wellige Spitzen
    const sl0 = [[-70, 1468], [-100, 1466], [-112, 1436], [-104, 1420], [-112, 1398], [-100, 1390], [-104, 1366], [-92, 1374], [-88, 1356], [-82, 1380], [-78, 1404], [-74, 1440]];
    const sl = s < 0 ? sl0 : spiegel(sl0);
    const sR2 = T(kopf, sl, { farbe: F.haar, L: 25, glatt: 1, kante: 4, lichtSenk: 0, schatten: 1 });
    b.clip(sR2, S([[s * 90, 1452], [s * 96, 1420], [s * 98, 1392]], 2), F.haarDunkel);
    b.clip(sR2, S([[s * 82, 1450], [s * 86, 1420], [s * 84, 1400]], 1.8), F.haarDunkel);
    if (s < 0) b.clip(sR2, S([[-96, 1458], [-100, 1430]], 3.5), F.haarGlanz);
  }
  // Stirnhaar: wellige, spitze Strähnen, enden über den Brauen
  const pony = [[-80, 1470], [-84, 1440], [-78, 1418], [-66, 1440], [-58, 1452], [-44, 1428], [-30, 1418], [-26, 1440], [-14, 1456], [0, 1436], [12, 1416], [16, 1440], [28, 1456], [42, 1430], [56, 1420], [58, 1442], [70, 1456], [80, 1442], [80, 1470]];
  const pR = T(kopf, pony, { farbe: F.haar, L: 25.5, glatt: 2, kante: 4, lichtSenk: 0, schatten: 1 });
  for (const [xx, yy] of [[-40, 1436], [12, 1430], [54, 1436]]) b.clip(pR, S([[xx + 4, yy + 26], [xx, yy + 14], [xx - 4, yy + 4]], 1.8), F.haarDunkel);
  b.clip(pR, S([[-66, 1462], [-48, 1458]], 3.4), F.haarGlanz);
  // Haarkrone (liegt unter dem Hut; sichtbar, wenn der Hut fehlt): wuschelig, wellige Spitzen nach oben/außen
  if (ace) {
    const kro = [[-96, 1460], [-104, 1474], [-92, 1484], [-90, 1500], [-80, 1504], [-86, 1518], [-66, 1516], [-64, 1534], [-46, 1526], [-36, 1544], [-20, 1532], [-6, 1548], [6, 1534], [20, 1550], [32, 1534], [48, 1544], [56, 1526], [72, 1532], [74, 1514], [88, 1514], [84, 1500], [90, 1486], [104, 1474], [96, 1460]];   // oberhalb der Krempe (y>1488) höchstens ±90 breit = ganz unter dem Hut
    const kR = T(kopf, kro, { farbe: F.haar, L: 24.6, glatt: 1, kante: 4, lichtSenk: 0, schatten: 0 });
    for (const [xx, yy] of [[-74, 1500], [-40, 1512], [-6, 1516], [30, 1512], [70, 1502]]) b.clip(kR, S([[xx - 3, yy - 14], [xx, yy], [xx + 4, yy + 12]], 1.8), F.haarDunkel);
    b.clip(kR, S([[-62, 1514], [-40, 1524], [-16, 1528]], 3.2), F.haarGlanz);
  }
  const hutAb = kopf.children.length;                                                       // ab hier: Hutteile (fig.hut(false) blendet sie aus)
  // Hut: breitkrempig, flach, Leder, geflochtenes Band mit Flammen-Abzeichen
  const kr = T(kopf, [[-158, 1474], [-110, 1484], [-50, 1490], [0, 1491], [50, 1490], [110, 1484], [158, 1474], [150, 1463], [100, 1457], [40, 1454], [0, 1453], [-40, 1454], [-100, 1457], [-150, 1463]],
    { farbe: F.hut, L: 27, glatt: 2, schatten: 1 });
  b.clip(kr, [[-160, 1466], [-60, 1470], [60, 1470], [160, 1466], [160, 1440], [-160, 1440]], F.hutDunkel);                         // Unterseite der Krempe
  b.clip(kr, S([[-150, 1478], [-100, 1486], [0, 1489], [100, 1486], [150, 1478]], 1.8), F.hutLinie);
  const ko = T(kopf, [[-92, 1484], [-94, 1530], [-80, 1576], [-38, 1590], [-8, 1582], [0, 1574], [8, 1582], [38, 1590], [80, 1576], [94, 1530], [92, 1484]],
    { farbe: F.hut, L: 27.5, glatt: 2, schatten: 1 });
  b.clip(ko, S([[0, 1572], [2, 1540]], 2.2), F.hutLinie);                                                 // Kniff oben
  b.clip(ko, S([[-50, 1570], [-60, 1530]], 2), F.hutLinie);
  b.clip(ko, S([[-62, 1560], [-70, 1520]], 5), 0xa07048, { alpha: 0.9 });                                  // Glanz links
  const bnd = T(kopf, [[-94, 1486], [-94, 1510], [0, 1513], [94, 1510], [94, 1486], [0, 1488]], { farbe: F.hutBand, L: 27.6, glatt: 1, kontur: 0.7, schatten: 1 });
  if (!ace) for (let xx = -90; xx < 92; xx += 10) { b.clip(bnd, S([[xx, 1490], [xx + 7, 1499]], 2.2), F.hutBandDunkel); b.clip(bnd, S([[xx, 1508], [xx + 7, 1499]], 2.2), F.hutBandDunkel); }
  if (ace) {                                                                                 // rote Perlen auf dem Band, zwei Gesichter (lachend, traurig)
    for (let xx = -88; xx <= 88; xx += 14.6) { const pr = T(kopf, ellipse(xx, 1499, 7.4, 8), { farbe: F.perle, L: 27.65, kontur: 0.5 }); b.clip(pr, ellipse(xx - 2, 1502, 2.2, 2.2), F.perleGlanz); }
    for (const [gx, froh] of [[-30, true], [2, false]]) {
      const gR = T(kopf, ellipse(gx, 1536, 14, 14), { farbe: F.gesicht, L: 27.8, kontur: 0.6, schatten: 1 });
      for (const ex of [-5, 5]) b.clip(gR, ellipse(gx + ex, 1540, 2.2, 3), F.gesichtDunkel);
      b.clip(gR, S(froh ? [[gx - 7, 1532], [gx, 1527], [gx + 7, 1532]] : [[gx - 7, 1527], [gx, 1532], [gx + 7, 1527]], 2.2), F.gesichtDunkel);
    }
  } else {
  const ab = T(kopf, [[-36, 1486], [-46, 1500], [-42, 1514], [-36, 1506], [-30, 1522], [-24, 1506], [-18, 1514], [-16, 1498], [-26, 1486]], { farbe: F.messing, L: 27.7, glatt: 1, kontur: 0.6, schatten: 1 });
  b.clip(ab, S([[-30, 1492], [-30, 1506]], 1.8), F.messingDunkel);
  }
  for (const m of kopf.children.slice(hutAb)) m.userData.hut = true;
  // Rückseite (für später): Flammen-Rad-Tattoo zwischen den Schulterblättern – als Bauplan vermerkt
  const ruecken = { tattoo: 'Flammen-Rad (Ring mit 8 Flammenzungen) zwischen den Schulterblättern, Farbe FLAMMEN.tattoo', mitte: [0, 1100], groesse: 150 };

  const fig = api(b, K, ARM, faustTeile, 'flammen', { pose: 'flammen', ruecken, groesse: 1.85 });
  fig.hut = (an = true) => { for (const m of K.kopf.children) if (m.userData.hut) m.visible = an; };
  // Zweite Mundform „ernst“ (acebb01, 13.12.): geschlossene Lippen ohne Zähne, beim Sprechen sichtbar offen (Kiefer, Zunge, Zähne).
  // Standard bleibt das Grinsen; fig.mundArt('ernst') schaltet um (jedes Bild neu setzen, Ruhe-Zurücksetzen stellt das Grinsen wieder her).
  // Steht ganz am Ende des Aufbaus → Reihenfolge/Nummern aller bisherigen Flächen bleiben gleich (alte Bilder unverändert).
  const ernst = [];
  const eAuf = b.knochen('mund_ernst_auf', kopf, [0, 1319]), eUnten = b.knochen('mund_ernst_unten', kopf, [0, 1319]);
  ernst.push(b.flach(eAuf, ellipse(0, 1308, 19, 12), 0x4a1a18, 22.6));                                    // Mundhöhle (wächst mit o nach unten)
  ernst.push(b.flach(eAuf, ellipse(0, 1300, 10, 4.5), 0xc0504a, 22.62));                                  // Zunge
  ernst.push(b.flach(eAuf, [[-15, 1319], [15, 1319], [13, 1315], [-13, 1315]], 0xf4efe4, 22.64));        // obere Zähne (nur im offenen Mund)
  ernst.push(b.flach(kopf, S([[-21, 1317.5], [-10, 1319.5], [0, 1320], [10, 1319.5], [21, 1317.5]], 2.6), DL, 22.66));   // Oberlippe/Mundlinie, Winkel leicht unten
  ernst.push(b.flach(eUnten, S([[-14, 1316], [0, 1315], [14, 1316]], 2.0), DL, 22.68));                  // Unterlippe (wandert mit dem Kiefer)
  ernst.push(b.flach(eUnten, S([[-8, 1309], [8, 1309]], 2), 0xc99070, 22.7));                             // Schatten unter der Unterlippe
  for (const m of ernst) m.visible = false;
  const eUntenY = eUnten.position.y;
  let mundArt = 'grinsen';
  fig.mundArt = (art = 'grinsen') => {
    mundArt = art;
    if (art !== 'ernst') return fig;                                       // Grinsen: Ruhezustand (nichts umschalten)
    for (const k of [K.mund_offen, K.mund_linie]) for (const m of k.children) if (m.isMesh) m.visible = false;
    for (const m of ernst) m.visible = true;
    return fig;
  };
  const mund0 = fig.mund;
  fig.mund = (o) => {
    mund0(o);
    if (mundArt === 'ernst') { eAuf.scale.y = Math.max(0.001, o); eUnten.position.y = eUntenY - o * 22; }
    return fig;
  };
  fig.lider(0.92);
  fig.mund(0);
  return fig;
}

// ===================================================================================================
//  KOLOSS – riesiger Piratenkapitän
// ===================================================================================================
export const KOLOSS = {
  haut: 0xe6ab84, haar: 0x1f1a1c, haarDunkel: 0x0b090a, haarGlanz: 0x5c5258, mantel: 0x232129, mantelDunkel: 0x141318, mantelLinie: 0x4c4858,
  aufschlag: 0x6e2232, aufschlagDunkel: 0x4a1420, gold: 0xe0b040, goldDunkel: 0x8a6418, hemd: 0xf1ebdd, hemdLinie: 0xb8b0a0,
  schaerpe: 0xb0302c, schaerpeDunkel: 0x6e1a18, hose: 0x4a4038, hoseLinie: 0x6e6256, stiefel: 0x2c2420, stulpe: 0x6a4a32, stulpeDunkel: 0x40281a,
  tuch: 0x2c2232, tuchDunkel: 0x16101a, holz: 0x7a4626, holzDunkel: 0x4a2814, stahl: 0x9aa2ac, stahlDunkel: 0x56606a, nase: 0xeaa48c,
  iris: 0x3a2618, irisRand: 0x1e120a, mund: 0x4a1a18, band: 0xc0302a,
};

export function erstelleKoloss(stil, { x = 540, y = 230, massstab = 1, linie = 1 } = {}) {
  const F = KOLOSS, LW = linie;
  const st = { ...stil, kontur: (stil.kontur ?? 0) * LW };
  const b = new Bau2D(st), K = b.K, C = !!stil.schwarz;
  const S = (pl, w) => strich(pl, w * LW);
  const T = (k, pts, o = {}) => b.teil(k, pts, { randBreite: 3.4 * LW, ...o });
  b.wurzel.position.set(x, y, 0);
  b.wurzel.scale.setScalar(massstab);
  const LH = C ? 0x4a2a1c : 0xbf8660, DL = 0x15100e, ML = F.mantelLinie;
  const HK = 1.3, KY = 1262;                                                    // Kopf: Vorlage-Koordinaten (Halsansatz 1250) → Figur
  const kf = ([u, v]) => [u * HK, KY + (v - 1250) * HK];

  const becken = b.knochen('becken', null, [0, 600]);
  const bauch = b.knochen('bauch', becken, [0, 780]);
  const brust = b.knochen('brust', bauch, [0, 1050]);
  const hals = b.knochen('hals', brust, [0, 1240]);
  const kopf = b.knochen('kopf', hals, [0, KY]);
  b.knochen('kiefer', kopf, kf([0, 1300]));

  // ---------- Mantel hinten (zwischen den Beinen sichtbar) ----------
  const mh = T(becken, [[-300, 690], [300, 690], [318, 90], [0, 80], [-318, 90]], { farbe: F.mantelDunkel, L: 3, glatt: 1, schatten: 1 });
  b.clip(mh, S([[-40, 600], [-30, 100]], 2.4), ML);
  b.clip(mh, S([[50, 600], [40, 100]], 2.4), ML);

  // ---------- Beine: kurz und dick, weite Hose, Stiefel mit Stulpen ----------
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    const os = b.knochen('oberschenkel_' + X, becken, [s * 120, 580]);
    const us = b.knochen('unterschenkel_' + X, os, [s * 118, 300]);
    const fu = b.knochen('fuss_' + X, us, [s * 112, 76]);
    const lo = s > 0 ? 0.5 : 0;                                                // jedes Bein eigene Ebene, nahtloses Knie (acebb01)
    const oR = T(os, glied([s * 120, 590], [s * 118, 300], [[0, 103, 103], [0.45, 98, 96], [0.85, 84, 82], [1, 80, 80]]), { farbe: F.hose, L: 6 + lo, glatt: 1, schatten: 1 });
    const uR = T(us, glied([s * 118, 318], [s * 114, 236], [[0, 80, 80], [0.4, 84, 82], [1, 76, 76]]), { farbe: F.hose, L: 6.2 + lo, konturL: 5.99 + lo, glatt: 1, schatten: 1 });
    const kx = s * 118;
    b.clip(oR, S([[kx - 26, 330], [kx, 322], [kx + 24, 330]], 2.4), F.hoseLinie);
    b.clip(oR, S([[kx + 30, 470], [kx + 50, 410]], 2.4), F.hoseLinie);
    b.clip(oR, S([[kx - 40, 500], [kx - 30, 430]], 2.4), F.hoseLinie);
    const ax = s * 112, ay = 76, W = (u, v) => [ax + u * s, ay + v];
    const st = stiefelTeile(ax, ay, s, 190, 1.5, 1.2);                       // Schaft am Unterschenkel, Fuß mit Knöchelkappe (siehe stiefelTeile)
    fu.userData.stiefel = st.pruef;                                           // für die Bein-Prüfung (posen.beinGetrennt)
    const fR = T(fu, st.fuss, { farbe: F.stiefel, L: 6.27 + lo, glatt: 2, schatten: 1 });
    const sR = T(us, st.schaft, { farbe: F.stiefel, L: 6.3 + lo, konturL: 6.26 + lo, glatt: 2, schatten: 1 });
    b.clip(fR, [W(-120, -60), W(120, -60), W(120, -110), W(-120, -110)], 0x18140f);
    b.clip(fR, S([W(-70, -60), W(96, -60)], 2.6), 0x6a6058);
    b.clip(fR, S([W(-40, -22), W(12, -6), W(64, -24)], 2.6), 0x55504c);
    b.clip(sR, S([W(-36, 64), W(6, 76), W(40, 62)], 2.6), 0x55504c);
    b.clip(sR, S([[ax - 56, ay + 150], [ax - 50, ay + 90], [ax - 40, ay + 50]], 3.4), 0x7a7880);
    // Stulpe (umgeschlagener Schaft)
    const su = T(us, [W(-84, 196), W(0, 204), W(84, 196), W(80, 150), W(0, 142), W(-80, 150)], { farbe: F.stulpe, L: 6.35 + lo, glatt: 1, schatten: 1 });
    b.clip(su, S([W(-80, 158), W(0, 150), W(80, 158)], 2), F.stulpeDunkel);
    b.clip(su, S([W(-40, 196), W(-36, 150)], 2), F.stulpeDunkel);
    b.clip(su, S([W(36, 198), W(32, 150)], 2), F.stulpeDunkel);
    // Mantelschoß seitlich am Bein, bis zum Knöchel. Eigener Knochen am Becken (folgt dem Oberschenkel nur zum Teil, siehe aktualisiere),
    // damit er bei breiter Fußstellung/Gang nicht mit dem Bein wegklappt (acebb01, Ali 13.12.).
    const sch = b.knochen('schoss_' + X, becken, [s * 120, 600]);
    const sp = [[188, 660], [312, 660], [332, 400], [348, 92], [250, 82], [176, 92], [178, 400]].map(([u, v]) => [s * u, v]);
    const msR = T(sch, sp, { farbe: F.mantel, L: 10.6, glatt: 1, schatten: rechts(s > 0 ? 250 : -190) });
    b.clip(msR, [[s * 172, 670], [s * 200, 670], [s * 192, 90], [s * 172, 90]], F.aufschlag);                 // Futter an der Innenkante
    b.clip(msR, S([[s * 200, 660], [s * 192, 92]], 2.2), F.aufschlagDunkel);
    b.clip(msR, S([[s * 270, 620], [s * 284, 400], [s * 300, 120]], 2.6), ML);
    b.clip(msR, S([[s * 230, 560], [s * 236, 200]], 2.2), ML);
    b.clip(msR, S([[s * 180, 108], [s * 346, 112]], 2.4), ML);                                             // Saumnaht
    const tc = T(sch, [[s * 214, 560], [s * 318, 560], [s * 322, 510], [s * 266, 500], [s * 212, 510]], { farbe: F.mantel, L: 10.7, glatt: 1, kontur: 0.8, schatten: 1 });   // Taschenklappe
    b.clip(tc, S([[s * 216, 548], [s * 318, 548]], 1.8), ML);
    for (const xx of [236, 296]) T(sch, ellipse(s * xx, 522, 7, 7), { farbe: F.gold, L: 10.8, kontur: 0.5 });
  }
  // ---------- Hose oben ----------
  const hoR = T(becken, [[-262, 724], [262, 724], [250, 620], [232, 540], [212, 490], [60, 450], [0, 440], [-60, 450], [-212, 490], [-232, 540], [-250, 620]],
    { farbe: F.hose, L: 10, glatt: 2, konturL: 5.9, ohneSchatten: true });
  b.flach(becken, S([[0, 690], [2, 456]], 3.4), stil.konturFarbe ?? 0x15100e, 10.5);
  for (const s of [-1, 1]) { b.clip(hoR, S([[s * 70, 690], [s * 60, 560]], 2.4), F.hoseLinie); b.clip(hoR, S([[s * 150, 690], [s * 166, 590]], 2.2), F.hoseLinie); }

  // ---------- Hals, Kragen, Rumpf ----------
  T(brust, [[-176, 1238], [-150, 1350], [0, 1372], [150, 1350], [176, 1238], [96, 1262], [0, 1270], [-96, 1262]], { farbe: F.aufschlagDunkel, L: 10.9, glatt: 1, schatten: 1 });   // Stehkragen hinten
  T(hals, [[-84, 1330], [-88, 1260], [-140, 1240], [0, 1140], [140, 1240], [88, 1260], [84, 1330]], { farbe: F.haut, L: 11, glatt: 2, schatten: 1 });
  const t0 = [[-96, 1252], [-170, 1236], [-232, 1214], [-262, 1182], [-272, 1130], [-270, 1060], [-288, 990], [-312, 900], [-310, 800], [-290, 730], [-276, 700], [-276, 700]];
  const tR = T(brust, [...t0, ...spiegelX(t0).reverse()], { farbe: F.haut, L: 12, glatt: 2, schatten: 1 });
  for (let k = 0; k < 46; k++) {                                                                                // Brusthaar im offenen Hemd
    const v = 1040 + ((k * 37) % 170), u = (((k * 53) % 100) / 100 - 0.5) * (v - 990) * 1.15;
    b.clip(tR, S([[u, v], [u + (u > 0 ? 3 : -3), v - 9]], 2), 0x2a1c16);
  }
  b.clip(tR, S([[-50, 1196], [-20, 1186]], 2.4), LH);
  b.clip(tR, S([[50, 1196], [20, 1186]], 2.4), LH);
  // Hemd: weit, vorn tief offen, über dem Bauch gespannt
  const hm = [[-232, 1216], [-96, 1254], [-72, 1254], [-48, 1130], [-24, 1040], [0, 1000], [24, 1040], [48, 1130], [72, 1254], [96, 1254], [232, 1216],
    [264, 1182], [276, 1130], [274, 1060], [292, 990], [316, 900], [314, 800], [296, 716], [-296, 716], [-314, 800], [-316, 900], [-292, 990], [-274, 1060], [-276, 1130], [-264, 1182]];
  const hR = T(brust, hm, { farbe: F.hemd, L: 12.5, glatt: 1, schatten: [[150, 1300], [400, 1300], [400, 680], [170, 680], [230, 900]] });
  for (const s of [-1, 1]) {
    b.clip(hR, S([[s * 60, 980], [s * 120, 930], [s * 200, 900]], 2.4), F.hemdLinie);                        // Spannungsfalten über dem Bauch
    b.clip(hR, S([[s * 40, 900], [s * 110, 860], [s * 220, 840]], 2.4), F.hemdLinie);
    b.clip(hR, S([[s * 60, 800], [s * 150, 780], [s * 250, 790]], 2.2), F.hemdLinie);
    b.clip(hR, S([[s * 150, 1130], [s * 120, 1060]], 2.2), F.hemdLinie);
    b.clip(hR, S([[s * 60, 1160], [s * 46, 1080]], 2), F.hemdLinie);
  }
  b.clip(hR, S([[-150, 900], [-80, 940], [-30, 950]], 5), 0xffffff, { alpha: 0.8 });                          // Glanz auf dem Bauch
  b.clip(hR, [[300, 1000], [180, 980], [230, 880], [240, 800], [300, 700]], 0xd8d0c0);                       // Rundung Bauch (Schattenseite)
  b.clip(hR, S([[180, 980], [232, 880], [242, 800]], 2.2), F.hemdLinie);
  for (const s of [-1, 1]) {                                                                                    // offener Hemdkragen
    const kz = [[-72, 1256], [-118, 1238], [-92, 1140], [-56, 1150]].map(([u, v]) => [s < 0 ? u : -u, v]);
    const kzR = T(brust, kz, { farbe: F.hemd, L: 12.6, glatt: 1, kontur: 0.8, schatten: 1 });
    b.clip(kzR, S([[s * 90, 1230], [s * 80, 1160]], 1.8), F.hemdLinie);
  }
  // Schärpe (rot) unter dem Mantel, Knoten mit Enden
  const sc = T(brust, [[-306, 820], [0, 832], [306, 820], [300, 706], [0, 698], [-300, 706]], { farbe: F.schaerpe, L: 12.8, glatt: 1, schatten: 1 });
  for (const yy of [790, 760, 730]) b.clip(sc, S([[-300, yy - 4], [-100, yy + 4], [100, yy + 4], [300, yy - 4]], 2.2), F.schaerpeDunkel);
  // Pistolen (Steinschloss) in der Schärpe: Lauf hinter der Schärpe, Schloss und Griff davor
  const pistole = (px, py, w, spiegelt) => {
    const u = [Math.sin(w), -Math.cos(w)], n = [-u[1], u[0]], m = spiegelt ? -1 : 1;
    const P = (d, q = 0) => [px + u[0] * d + n[0] * q * m, py + u[1] * d + n[1] * q * m];
    const lf = T(brust, kapsel(P(-10), P(170), 11, 10), { farbe: F.stahl, L: 12.7, schatten: 1 });            // Lauf
    b.clip(lf, S([P(0, -5), P(160, -5)], 2.4), 0xe0e6ec);
    T(brust, kapsel(P(158), P(176), 13, 13), { farbe: F.gold, L: 12.72, kontur: 0.6 });                        // Mündungsring
    const gr = T(brust, [P(-4, -13), P(-4, 15), P(-44, 22), P(-82, 46), P(-104, 74), P(-124, 70), P(-122, 44), P(-96, 16), P(-58, -13)],
      { farbe: F.holz, L: 12.9, glatt: 1, schatten: 1 });
    b.clip(gr, S([P(-30, 4), P(-70, 22), P(-104, 52)], 1.8), F.holzDunkel);
    b.clip(gr, S([P(-20, -8), P(-64, -4), P(-94, 18)], 3), 0xb07a4a, { alpha: 0.8 });
    T(brust, [P(-104, 78), P(-130, 74), P(-128, 42), P(-118, 48), P(-120, 68)], { farbe: F.gold, L: 12.95, glatt: 1, kontur: 0.6 });   // Kolbenkappe
    const sl = T(brust, [P(-2, -16), P(-2, 18), P(-48, 18), P(-56, -14)], { farbe: F.stahlDunkel, L: 12.92, glatt: 1, kontur: 0.7 });   // Schlossblech
    b.clip(sl, S([P(-10, 8), P(-44, 8)], 1.6), F.stahl);
    T(brust, [P(-42, 16), P(-62, 34), P(-56, 44), P(-46, 40), P(-34, 24)], { farbe: F.stahl, L: 12.93, glatt: 1, kontur: 0.6 });  // Hahn
    T(brust, strich([P(-12, -16), P(-28, -30), P(-48, -18)], 4.5), { farbe: F.gold, L: 12.94, kontur: 0.5 });          // Abzugsbügel
    T(brust, [P(-44, 16), P(-50, 30), P(-62, 26), P(-58, 16)], { farbe: F.stahl, L: 12.935, glatt: 1, kontur: 0.5 });     // Batterie (Pfanne)
  };
  pistole(-150, 800, -0.42, false);
  pistole(24, 812, 0.12, true);
  pistole(176, 800, 0.46, true);
  const ue = T(brust, [[-290, 812], [-150, 846], [0, 856], [150, 846], [290, 812], [292, 826], [150, 830], [0, 836], [-150, 830], [-292, 826]], { farbe: F.hemd, L: 12.81, glatt: 2, kontur: 0.8, schatten: 1 });   // Bauch hängt über die Schärpe
  b.clip(ue, S([[-260, 826], [0, 842], [260, 826]], 2), F.hemdLinie);
  const kn = T(brust, ellipse(-232, 760, 30, 26, 0.2), { farbe: F.schaerpe, L: 12.85, schatten: 1 });
  b.clip(kn, S([[-250, 770], [-232, 762], [-214, 750]], 2.2), F.schaerpeDunkel);
  T(brust, [[-250, 740], [-226, 742], [-216, 600], [-232, 576], [-248, 610]], { farbe: F.schaerpe, L: 12.84, glatt: 1, schatten: 1 });
  T(brust, [[-232, 744], [-262, 610], [-250, 590], [-228, 620], [-216, 742]], { farbe: F.schaerpe, L: 12.83, glatt: 1, schatten: 1 });
  // Mantel vorn: Seitenteile über den Rumpf, offen, Weinrot-Aufschläge, Goldknöpfe
  for (const s of [-1, 1]) {
    const m0 = [[-100, 1264], [-176, 1242], [-240, 1222], [-274, 1188], [-284, 1130], [-282, 1060], [-300, 990], [-324, 900], [-322, 800], [-306, 720], [-292, 640], [-206, 640], [-212, 760], [-200, 900], [-158, 1080]];
    const mp = s < 0 ? m0 : spiegel(m0);
    const mR = T(brust, mp, { farbe: F.mantel, L: 13, glatt: 1, schatten: rechts(s > 0 ? 250 : -200) });
    b.clip(mR, S([[s * 266, 1100], [s * 250, 1000], [s * 264, 880]], 2.6), ML);
    b.clip(mR, S([[s * 290, 840], [s * 270, 740]], 2.4), ML);
    b.clip(mR, S([[s * 240, 1200], [s * 254, 1150]], 2.2), ML);
    const rv0 = [[-100, 1264], [-158, 1080], [-200, 900], [-244, 930], [-212, 1100], [-170, 1252]];
    const rvR = T(brust, s < 0 ? rv0 : spiegel(rv0), { farbe: F.aufschlag, L: 13.1, glatt: 1, kontur: 0.7, schatten: 1 });
    b.clip(rvR, S([[s * 150, 1236], [s * 196, 1080], [s * 226, 940]], 2), F.aufschlagDunkel);
    for (const yy of [860, 790, 720]) { const xx = s * (yy > 820 ? 222 : 228); const kb = T(brust, ellipse(xx, yy, 9, 9), { farbe: F.gold, L: 13.2, kontur: 0.6 }); b.clip(kb, ellipse(xx - 2, yy + 2, 3, 3), 0xfff0b0); }
  }
  // ---------- Arme: Mantelärmel, große Aufschläge, große Hände ----------
  const ARM = { R: { sch: [-246, 1160], ell: [-334, 902], hg: [-358, 650] }, L: { sch: [246, 1160], ell: [334, 902], hg: [358, 650] } };
  const faustTeile = {};
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R', A = ARM[X];
    const oa = b.knochen('oberarm_' + X, brust, A.sch), ua = b.knochen('unterarm_' + X, oa, A.ell);
    b.knochen('hand_' + X, ua, A.hg);
    const po = [[0, 66, 74], [0.2, 80, 80], [0.6, 80, 76], [1, 74, 70]];
    const oaR = T(oa, glied(A.sch, A.ell, s > 0 ? po : po.map(([q, l, r]) => [q, r, l]), 12, [0.5, 1]), { farbe: F.mantel, L: 30, glatt: 2, konturL: 12.95, schatten: 1 });
    const ul = Math.hypot(A.ell[0] - A.sch[0], A.ell[1] - A.sch[1]), uu = [(A.ell[0] - A.sch[0]) / ul, (A.ell[1] - A.sch[1]) / ul], un = [-uu[1] * s, uu[0] * s];
    const Q = (t, q) => [A.sch[0] + uu[0] * ul * t + un[0] * q, A.sch[1] + uu[1] * ul * t + un[1] * q];
    b.clip(oaR, S([Q(0.06, -70), Q(0.0, -20), Q(0.04, 40), Q(0.12, 84)], 2.4), ML);                          // Schulternaht
    b.clip(oaR, S([Q(0.4, 40), Q(0.6, 46), Q(0.8, 40)], 2.4), ML);
    b.clip(oaR, S([Q(0.82, -60), Q(0.92, -20), Q(0.94, 20)], 2.4), ML);                                     // Ellbogenfalten
    b.clip(oaR, S([Q(0.9, -64), Q(0.98, -30)], 2.2), ML);
    const pu = s > 0 ? [[0, 72, 68], [0.4, 70, 64], [1, 62, 58]] : [[0, 68, 72], [0.4, 64, 70], [1, 58, 62]];
    const uaR = T(ua, glied(A.ell, A.hg, pu), { farbe: F.mantel, L: 32, glatt: 1, konturL: 29.9, schatten: 1 });
    b.clip(uaR, S([[A.ell[0] - s * 10, A.ell[1] - 60], [A.ell[0] - s * 30, A.ell[1] - 140]], 2.2), ML);
    // großer Aufschlag (weinrot) mit drei Goldknöpfen
    const gb = gliedBand(A.ell, A.hg, pu, 0.6, 1.0, 12);
    const au = T(ua, gb.pts, { farbe: F.aufschlag, L: 32.5, glatt: 1, schatten: 1 });
    b.clip(au, S([gb.P(0.62, 90), gb.P(0.62, -90)], 2.6), F.aufschlagDunkel);
    b.clip(au, S([gb.P(0.96, 90), gb.P(0.96, -90)], 2.2), F.aufschlagDunkel);
    for (const t of [0.7, 0.8, 0.9]) { const p = gb.P(t, s * 30); const kb = T(ua, ellipse(p[0], p[1], 7.5, 7.5), { farbe: F.gold, L: 32.6, kontur: 0.5 }); b.clip(kb, ellipse(p[0] - 2, p[1] + 2, 2.4, 2.4), 0xfff0b0); }
  }
  haende(b, K, ARM, faustTeile, F, LH, 1.38);

  // ---------- Kopf (Vorlage-Koordinaten, über kf auf Kopfgröße gebracht) ----------
  const G = { cw: 34, cy: 1262, gm: [62, 1290], jx: 86, jy: 1320, sw: 88 };
  mitAbbildung(b, kf, () => {
    // lange wilde Locken hinter Kopf und Schultern
    const lock = (pfad, amp, n) => {                                                       // Wellenkante (Locken) entlang eines Pfads
      const out = [];
      for (let i = 0; i < pfad.length - 1; i++) {
        const a = pfad[i], c = pfad[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy), nn = [dy / l, -dx / l];
        for (let k = 0; k < n; k++) { const t = k / n, w = Math.sin(Math.PI * ((i * n + k) % 4) / 4) * amp; out.push([a[0] + dx * t + nn[0] * w, a[1] + dy * t + nn[1] * w]); }
      }
      out.push(pfad[pfad.length - 1]);
      return out;
    };
    const bogenL = (cx, cy, r, a0 = 0.3) => Array.from({ length: 7 }, (_, k) => { const a = a0 + (k / 6) * Math.PI * 1.15; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });   // kleine Locke (C-Bogen)
    const hinten = [...lock([[-150, 1150], [-162, 1250], [-150, 1350], [-130, 1450], [-90, 1520], [0, 1548], [90, 1520], [130, 1450], [150, 1350], [162, 1250], [150, 1150]], 12, 6), [100, 1120], [0, 1110], [-100, 1120]];
    const hhR = T(kopf, hinten, { farbe: F.haar, L: 9, glatt: 1, schatten: 1 });
    for (const [xx, yy] of [[-130, 1300], [-120, 1220], [130, 1300], [120, 1220], [-110, 1420], [110, 1420], [-145, 1360], [145, 1360]]) b.clip(hhR, S(bogenL(xx, yy, 9), 2.2), F.haarGlanz);
    b.clip(hhR, S([[-140, 1340], [-132, 1290]], 4), F.haarGlanz);
    for (const s of [-1, 1]) {                                                                                  // Ohren (unter den Locken)
      T(kopf, ellipse(s * 92, 1384, 15, 27, s * 0.12), { farbe: F.haut, L: 19, schatten: 1 });
    }
    const gR = T(kopf, gesichtUmriss(G), { farbe: F.haut, L: 20, glatt: 1, schatten: [[46, 1500], [140, 1500], [140, 1250], [14, 1250], [44, 1290], [60, 1340], [64, 1420]] });
    for (const s of [-1, 1]) b.clip(gR, ellipse(s * 50, 1350, 20, 12), 0xe46a5a, { alpha: 0.42 });           // gerötete Wangen
    b.clip(gR, S([[-34, 1436], [-14, 1440]], 2), LH);
    b.clip(gR, S([[14, 1440], [34, 1436]], 2), LH);
    b.clip(gR, S([[-20, 1446], [20, 1446]], 1.8), LH);
    const lidK = { rx: 14, ry: 6.4, iris: 5.8, irisFarbe: F.iris, irisRand: F.irisRand, blick: 0, lid: 6, saecke: true, ax: 33 };
    for (const s of [-1, 1]) {
      const X = s > 0 ? 'L' : 'R';
      const lid = auge(b, kopf, s, lidK, DL, LH, F.haut);
      lid.userData.offenY = lid.position.y; lid.userData.hub = 2 * lidK.ry * HK;
      const br = b.knochen('braue_' + X, kopf, [s * 34, 1410]);
      const brR = [[-64, 1426], [-54, 1432], [-40, 1424], [-28, 1418], [-12, 1404], [-12, 1396], [-30, 1408], [-46, 1414], [-62, 1416]];   // buschig, außen hoch
      T(br, s > 0 ? spiegel(brR) : brR, { farbe: 0x141214, L: 23, glatt: 1, kontur: 0 });
    }
    // Bart: dicht, lockig, rund ums Gesicht bis auf die Brust; Mund bleibt frei
    const bAussen = lock([[88, 1404], [96, 1350], [92, 1290], [76, 1230], [44, 1186], [0, 1172], [-44, 1186], [-76, 1230], [-92, 1290], [-96, 1350], [-88, 1404]], 7, 5);
    const bInnen = [[-78, 1404], [-74, 1366], [-62, 1336], [-54, 1316], [-40, 1300], [-20, 1292], [0, 1290], [20, 1292], [40, 1300], [54, 1316], [62, 1336], [74, 1366], [78, 1404]];
    const baR = T(kopf, [...bAussen, ...bInnen], { farbe: F.haar, L: 22.5, glatt: 1, schatten: 1 });
    let sd = 3; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    for (let k = 0; k < 24; k++) { const a = (196 + rnd() * 148) * Math.PI / 180, r0 = 40 + rnd() * 50; const cx = Math.cos(a) * r0 * 1.05, cy = 1296 + Math.sin(a) * r0 * 1.25; if (cy > 1296 && Math.abs(cx) < 60) continue;
      b.clip(baR, S(bogenL(cx, cy, 6, rnd() * 3), 2), F.haarGlanz, { alpha: 0.8 }); }
    if (false) for (const s of [-1, 1]) {                                                                                  // (Blackbeard: keine Zöpfe) mit roten Bändern
      const zx = s * 22;
      for (let k = 0; k < 4; k++) { const yy = 1182 - k * 13; const zg = T(kopf, ellipse(zx + s * k, yy, 8 - k * 0.5, 7.5, s * 0.5), { farbe: F.haar, L: 22.6 + k * 0.001, kontur: 0.7 }); b.clip(zg, S([[zx + s * k - 4, yy + 3], [zx + s * k + 3, yy - 1]], 1.8), F.haarGlanz); }
      T(kopf, [[zx + s * 4 - 9, 1136], [zx + s * 4 + 9, 1136], [zx + s * 4 + 8, 1128], [zx + s * 4 - 8, 1128]], { farbe: F.band, L: 22.7, kontur: 0.6 });
      T(kopf, kapsel([zx + s * 4, 1128], [zx + s * 6, 1112], 4, 2.5), { farbe: F.haar, L: 22.65, kontur: 0.6 });
    }
    // Mund: breites Grinsen, obere Zahnreihe mit Lücken, ein Goldzahn
    const kiefer = K.kiefer;
    const mo = b.knochen('mund_offen', kiefer, [0, 1316]);
    b.flach(mo, ellipse(0, 1310, 20, 10), 0x5a2420, 22.8);
    const ml = b.knochen('mund_linie', kiefer, [0, 1316]);
    const mi = T(ml, [[-50, 1328], [-24, 1331], [0, 1332], [24, 1331], [50, 1328], [40, 1312], [20, 1300], [0, 1296], [-20, 1300], [-40, 1312]], { farbe: F.mund, L: 23, glatt: 1, kontur: 0.55, konturFarbe: DL });
    b.clip(mi, ellipse(0, 1301, 18, 6), 0xb8484a);                                                             // Zunge
    const zx = [-40, -30, -20, -10, 0, 10, 20, 30, 40];
    zx.forEach((xx, i) => {
      if (i === 2 || i === 6) return;                                                                            // Zahnlücken
      b.clip(mi, [[xx - 4.4, 1334], [xx + 4.4, 1334], [xx + 4, 1319 + Math.abs(xx) * 0.08], [xx - 4, 1319 + Math.abs(xx) * 0.08]], i === 4 ? F.gold : 0xf4f0e2);
      if (i === 4) b.clip(mi, S([[xx - 2, 1330], [xx - 2, 1324]], 1.6), 0xfff4c0);
    });
    for (const xx of [-14, -4, 14]) b.clip(mi, [[xx - 4, 1305], [xx + 4, 1305], [xx + 4, 1298], [xx - 4, 1298]], 0xe8e2d0);   // untere Zähne, einer fehlt
    for (const s of [-1, 1]) { const sb = T(ml, [[s * 4, 1340], [s * 30, 1337], [s * 52, 1330], [s * 64, 1314], [s * 60, 1326], [s * 48, 1336], [s * 26, 1345], [s * 4, 1347]], { farbe: F.haar, L: 23.3, glatt: 1, kontur: 0.6, schatten: 1 });   // Schnurrbart
      b.clip(sb, S([[s * 12, 1343], [s * 34, 1340], [s * 52, 1333]], 1.8), F.haarGlanz); }
    // dicke rote Knollennase
    for (const s of [-1, 1]) T(kopf, ellipse(s * 15, 1345, 8, 7, s * 0.3), { farbe: F.nase, L: 23.7, kontur: 0.5, schatten: 1 });   // Nasenflügel
    const na = T(kopf, ellipse(0, 1350, 17, 15), { farbe: F.nase, L: 23.8, kontur: 0.6, schatten: 1 });                         // Knollennase
    b.clip(na, ellipse(2, 1346, 12, 8), 0xe07a64, { alpha: 0.5 });
    b.clip(na, ellipse(-6, 1357, 5, 3.4), 0xffe0d0);
    for (const s of [-1, 1]) b.flach(kopf, ellipse(s * 8, 1343, 3.4, 2.2), 0x4a1c14, 23.9);
    b.flach(kopf, S([[4, 1404], [9, 1380], [10, 1368]], 2), 0xa8765a, 22);
    // Locken vorn: fallen seitlich über die Ohren bis auf die Schultern
    for (const s of [-1, 1]) {
      const pf = lock([[-86, 1458], [-112, 1440], [-128, 1380], [-136, 1300], [-140, 1220], [-132, 1150]], 9, 5);
      const vl = [...pf, [-110, 1160], [-104, 1240], [-98, 1320], [-92, 1390], [-84, 1430]].map(([u, v]) => [s < 0 ? u : -u, v]);
      const vR = T(kopf, vl, { farbe: F.haar, L: 24, glatt: 1, kante: 4, lichtSenk: 0, schatten: 1 });
      for (const yy of [1420, 1360, 1300, 1240, 1180]) { b.clip(vR, S(bogenL(s * 114, yy - 12, 9, s > 0 ? 3.4 : 0.2), 2.2), F.haarGlanz); b.clip(vR, S(bogenL(s * 122, yy - 40, 7, 1.6), 2), F.haarDunkel); }
      if (s < 0) b.clip(vR, S([[-118, 1400], [-126, 1340]], 4), F.haarGlanz);
    }
    // Kopftuch (petrol) mit Saum, Punkten und Knoten an der Seite
    const tu = T(kopf, [[-96, 1430], [-100, 1474], [-82, 1518], [-42, 1544], [0, 1550], [42, 1544], [82, 1518], [100, 1474], [96, 1430], [60, 1448], [0, 1454], [-60, 1448]],
      { farbe: F.tuch, L: 27, glatt: 2, schatten: 1 });
    b.clip(tu, S([[-96, 1440], [-60, 1458], [0, 1464], [60, 1458], [96, 1440]], 2.4), F.tuchDunkel);
    for (const [px, py] of [[-60, 1500], [-20, 1520], [24, 1516], [64, 1494], [-40, 1474], [4, 1488], [44, 1470], [-76, 1468]]) b.clip(tu, ellipse(px, py, 3.4, 3.4), 0xd8e8e4);
    b.clip(tu, S([[-20, 1536], [10, 1540], [50, 1528]], 2.2), F.tuchDunkel);
    T(kopf, [[-104, 1444], [-148, 1380], [-138, 1368], [-98, 1430]], { farbe: F.tuch, L: 26.9, glatt: 1, kontur: 0.8, schatten: 1 });   // Tuchenden
    T(kopf, [[-108, 1440], [-130, 1356], [-120, 1350], [-100, 1434]], { farbe: F.tuch, L: 26.95, glatt: 1, kontur: 0.8, schatten: 1 });
    const tk = T(kopf, ellipse(-104, 1448, 15, 13, 0.3), { farbe: F.tuch, L: 27.2, kontur: 0.8, schatten: 1 });
    b.clip(tk, S([[-112, 1452], [-100, 1446]], 2), F.tuchDunkel);
    for (const s of [-1, 1]) T(kopf, lock([[s * 70, 1446], [s * 84, 1430], [s * 90, 1410]], 4, 3).concat([[s * 82, 1420], [s * 66, 1440]]), { farbe: F.haar, L: 26.5, glatt: 1, kontur: 0.7 });   // Löckchen unter dem Tuch
  });

  const fig = api(b, K, ARM, faustTeile, 'koloss', { pose: 'koloss', kopfSkala: HK, groesse: 3.4 });
  const aktualisiereBasis = fig.aktualisiere;
  fig.aktualisiere = () => {                                                    // Mantelschöße: nach vorn/innen 40 %, nach außen 15 % der Beindrehung
    for (const [X, s] of [['L', 1], ['R', -1]]) {
      const r = K['oberschenkel_' + X].rotation.z;
      K['schoss_' + X].rotation.z = r * (r * s > 0 ? 0.15 : 0.4);
    }
    return aktualisiereBasis();
  };
  fig.lider(0.66);
  fig.mund(0);
  return fig;
}

// ===================================================================================================
//  Posen und Probebild
// ===================================================================================================
export function posePirat(fig) {
  const K = fig.knochen;
  const finger = (X, a, b2, c, da, db) => {
    for (let i = 1; i <= 4; i++) { K[`finger_${X}_${i}_a`].rotation.z = typeof a === 'function' ? a(i) : a; K[`finger_${X}_${i}_b`].rotation.z = b2; K[`finger_${X}_${i}_c`].rotation.z = c; }
    K['daumen_' + X + '_a'].rotation.z = da; K['daumen_' + X + '_b'].rotation.z = db;
  };
  const g = (X) => (X === 'R' ? 1 : -1);
  const locker = (X, aus = 0) => {
    fig.drehe('oberarm_' + X, (-0.05 - aus) * g(X)).drehe('unterarm_' + X, 0.1 * g(X)).drehe('hand_' + X, -0.16 * g(X));
    finger(X, (i) => (0.1 + 0.03 * i) * g(X), 0.28 * g(X), 0.22 * g(X), 0.15 * g(X), 0.25 * g(X));
  };
  const faust = (X) => finger(X, (i) => 0.04 * (i - 2.5), 2.6, 0.7, 0.55, 0.2);
  if (fig.variante === 'flammen') {                                       // rechte Faust in die Hüfte, linker Arm locker
    fig.greife('R', [-196, 872], 0.25);
    fig.faustForm('R', true); faust('R');
    locker('L', 0.05);
  } else {                                                                // Koloss: Arme leicht abgespreizt (Bauch), rechte Faust geballt
    locker('L', 0.02); locker('R', 0.02);
    faust('R'); fig.faustForm('R', true);
  }
  fig.aktualisiere();
  return fig;
}

/** Baut die Probeszene für probebild.js. art: 'flammen' | 'koloss' | 'paar'; opts: z. B. ['kopf']. */
export function probeSzene({ stil, szene, kamera, sch, B, H, art, opts = [] }) {
  const kopfZoom = opts.includes('kopf');
  const extra = [];
  sch.visible = false;
  const schatten = (sz, cx, rx) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(ellipse(cx, 228, rx, 20).map(([x2, y2]) => new THREE.Vector2(x2, y2)))),
      material(0x000000, stil, { alpha: stil.schwarz ? 0.35 : 0.16, muster: 0 }));
    m.renderOrder = -8; sz.add(m);
  };
  let fig, kopfMitte, kopfBreite;
  if (art === 'flammen') {
    fig = posePirat(erstelleFlammen(stil, { x: 540, y: 230 }));
    schatten(szene, 540, 180); szene.add(fig.wurzel);
    kopfMitte = [540, 230 + 1420]; kopfBreite = 470;
  } else if (art === 'koloss') {
    fig = posePirat(erstelleKoloss(stil, { x: 540, y: 230, massstab: 0.95 }));
    schatten(szene, 540, 330); szene.add(fig.wurzel);
    kopfMitte = [540, 230 + 0.95 * 1420]; kopfBreite = 560;
  } else {                                                                 // Paar: gleicher Maßstab, Koloss 1,85 × so hoch
    const k = 0.94, mf = 0.565 * k;
    const ko = posePirat(erstelleKoloss(stil, { x: 692, y: 230, massstab: k, linie: 1 }));
    fig = posePirat(erstelleFlammen(stil, { x: 182, y: 230, massstab: mf, linie: k / mf }));
    schatten(szene, 182, 100); schatten(szene, 692, 316);
    szene.add(fig.wurzel);
    const s2 = new THREE.Scene(); s2.add(ko.wurzel); s2.updateMatrixWorld(true); extra.push(s2);
    kopfMitte = [540, 960]; kopfBreite = B;
  }
  if (kopfZoom) {
    const w = kopfBreite, h = w * H / B;
    kamera.left = kopfMitte[0] - w / 2; kamera.right = kopfMitte[0] + w / 2;
    kamera.top = kopfMitte[1] + h * 0.3; kamera.bottom = kopfMitte[1] - h * 0.7;
    kamera.updateProjectionMatrix();
  }
  return { fig, extra };
}
