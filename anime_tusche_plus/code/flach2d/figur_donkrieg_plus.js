// figur_donkrieg_plus.js – Don Krieg (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
// erstelleDonKrieg(stil,{x,y,massstab})   ECHTE Größe 3,20 m ≈ 2717 px (Ruffy 1,74 m = 1479 px).  >>> EMPFOHLENER FILM-MASSSTAB: 0.5 (dann ≈ 1360 px, neben Ruffy in Originalgröße passt beides ins Hochformat) <<<
// Merkmale (Alis Auftrag; Wiki per Abruf gesperrt – Farben vorläufig): riesig und massig, goldene Rüstung (Brustpanzer mit Nieten und Edelstein, Bauchplatten, Hüftplatten, Armschienen,
//   Knie- und Beinschienen), große goldene Schulterplatten mit weißen Diamanten und Stacheln, lila Stirnband, schwarzes zurückgekämmtes Haar, dicke schwarze Koteletten bis zum Kinn,
//   Stoppelbart, schwere Brauen, breiter eckiger Kiefer, dunkle Unterkleidung, schwarze Stiefel.
// Posen: stehen, drohen (Faust erhoben, Kopf vor), getroffen (zurückgeschleudert, Mund offen). Gesichter: laecheln (Standard, grimmig-grinsend), neutral, ernst, wut, traurig, schreck, lachen, hohn. FARBEN: FD.
import { baueMensch, satz, hose, schuh, huefteFuellen, sanft, B, kurve, ellipse, TINTE, GES } from './hilf_eastblue_plus.js';

export const FILM_MASSSTAB = 0.5;
export const FD = {
  haut: 0xe3b48c, hautS: 0xb77c58, hautL: 0x6e3a24, hautH: 0xf8d8b8, nagel: 0xe8c0a0, haar: 0x1a1618, haarG: 0x6a6070, stoppel: 0x4a3030, braue: 0x120e10,
  gold: 0xe6b32e, goldS: 0x9a6a12, goldL: 0x5a3a08, goldG: 0xfff2a8, lila: 0x6a2f9a, lilaS: 0x3c1660, dia: 0xf4fbff, diaS: 0x8cc4e8, unter: 0x2c2430, hose: 0x3a3040, stiefel: 0x18151a,
  mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xf6f3ea,
};
const C = {
  haut: satz(FD.haut, { s: FD.hautS, l: FD.hautL, g: FD.hautH, r: 0xd09a74 }), haar: satz(FD.haar, { s: 0x050405, r: 0x2c2a3a, l: FD.haarG, g: FD.haarG }),
  gold: satz(FD.gold, { s: FD.goldS, l: FD.goldL, g: FD.goldG, r: 0xcf9c24 }), lila: satz(FD.lila, { s: FD.lilaS, l: 0x240a3c, g: 0xb88ae0, r: 0x5a2a8a }),
  unter: satz(FD.unter, { s: 0x100c14, r: 0x403650, l: 0x5a4e70, g: 0x7a6e96 }), hose: satz(FD.hose, { s: 0x14101a, r: 0x4a3c58, l: 0x1a1220, g: 0x7a6e96 }),
  stiefel: satz(FD.stiefel, { s: 0x07070a, r: 0x34364a, l: 0x50546c, g: 0x9aa0b8 }), dia: satz(FD.dia, { s: FD.diaS, l: 0x5a8ab0, g: 0xffffff, r: 0xdaeefa }),
};
const niete = (T, p, r = 5) => { T.flaeche([ellipse(p[0], p[1], r, r)], { farbe: 0xffe27a, kontur: 2.2 }); T.clip(0, ellipse(p[0] - r * 0.3, p[1] + r * 0.3, r * 0.3, r * 0.3), 0xffffff); };
const raute = (T, x, y, b, h) => { T.flaeche([[[x, y + h], [x + b, y], [x, y - h], [x - b, y]]], { farbe: FD.dia, kontur: 3 }); T.linie([[x - b * 0.6, y], [x, y + h * 0.7], [x + b * 0.5, y + h * 0.1]], 2.4, 0xffffff, { a: 0.6, e: 0.6 }); };

function spec() {
  const S = {
    beinHautSichtbar: false, name: 'donkrieg', hoehe: 3.2, F: FD, C, dim: { bein: 1.0, torso: 1.04, arm: 1.06, sw: 1.42, hw: 1.22, dik: 1.45 }, handGr: 1.5, fingerDick: 1.1, haarHoch: 20, ges: { ...GES, laecheln: { mund: 'wut', auge: 'normal', offen: 0.7, zorn: 0.5, hoch: -0.3 } },
    torsoX: 1.1, achselAus: false,
    kopf: { KG: 1.0, um: [[0, -10], [30, -8], [62, 6], [86, 32], [98, 70], [102, 112], [101, 152], [95, 196], [58, 226], [0, 234]], lippeB: 7, lippeF: 0x3a1a18, keineLachfalten: false,
      ohr: [[98, 132], [110, 140], [118, 128], [116, 104], [106, 90], [98, 92]],
      auge: { x: 40, y: 118, ek: 0.74, braueB: 12, braueF: FD.braue, braueAb: 22, iris: [0x1a1210, 0x5a4030, 0x8a6a48] } },
    arm: { farbe: C.unter, laenge: 1, breite: 1.0,
      zusatz(c, X, { b, r, U, s }) {                                                                         // Armschiene
        const { T } = c, sh = T.form([kurve([b.an(0.58, -1.12), b.an(0.58, 1.12), b.an(0.97, 1.0), b.an(0.97, -1.0)])], C.gold, { d: 9, kontur: 6 });
        T.linie([b.an(0.62, -0.7), b.an(0.8, -0.72), b.an(0.95, -0.6)], 4, FD.goldG, { ref: sh, a: 0.5, e: 0.3 });
        for (const t of [0.64, 0.78, 0.92]) T.linie([b.an(t, -1.1), b.an(t, 1.1)], 2.6, FD.goldL, { ref: sh });
        for (const t of [0.7, 0.86]) niete(T, b.an(t, 0.1 * s), 4.6);
        void r; void U;
      } },
    haarHinten(c) {
      const { T, H, straehne, C: CC } = c, h = ([u, v]) => H([u - c.si * 30, v]);
      const l = [[[-70, 174], [-124, 130], 50, 0.12], [[-72, 140], [-120, 74], 48, 0.1], [[70, 174], [124, 132], 50, -0.12], [[72, 140], [120, 76], 48, -0.1]];
      T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 132, 98, 100).map(h)], CC.haar, { kontur: 6, d: 8, schraff: false });
    },
    kopfDetails(c, l, r) {
      const { T, G } = c, g = (q, v = 0) => q.map((p) => G(p, v));
      // dicke Koteletten bis zum Kinn
      for (const s of [-1, 1]) {
        const k = kurve([[s * 100, 196, 1], [s * 94, 130], [s * 92, 70], [s * 76, 26], [s * 46, 4, 1], [s * 56, 34], [s * 66, 70], [s * 68, 128], [s * 74, 196, 1]].map(([a, b, e]) => [a, b, e]));
        T.form([g(k, 2)], C.haar, { d: 5, kontur: 4.6, schraff: false });
        for (let i = 0; i < 6; i++) l([[s * (84 - i * 6), 140 - i * 18], [s * (82 - i * 6), 126 - i * 18]], 2.2, FD.haarG, { a: 0.6, e: 0.6 });
      }
      for (let k = 0; k < 26; k++) { const a = (k / 25) * Math.PI, u = Math.cos(a) * 58, v = 8 + Math.sin(a) * -4 + (k % 3) * 6; l([[u, v + 2], [u + 1.5, v - 3]], 2.4, FD.stoppel, { a: 0.6, e: 0.6 }); }                // Stoppeln
      for (let k = -4; k <= 4; k++) l([[k * 8, 62 + (k % 2) * 4], [k * 8 + 1.5, 58 + (k % 2) * 4]], 2.2, FD.stoppel, { a: 0.6, e: 0.6 });
      T.linie(g([[-4, 108], [-9, 90], [-12, 76], [-4, 68], [12, 70]], 8), 5.6, TINTE, { ref: r, a: 0.1, e: 0.3 });             // breite Nase
      T.linie(g([[16, 72], [22, 78]], 8), 3.2, FD.hautL, { ref: r });
      l([[-88, 98], [-70, 90], [-56, 100]], 3.4, FD.hautL, { a: 0.5, e: 0.5 }); l([[88, 98], [70, 90], [56, 100]], 3.4, FD.hautL, { a: 0.5, e: 0.5 });   // Wangenfalten
      l([[-22, 158], [-6, 150], [8, 154]], 3, FD.hautL, { a: 0.4, e: 0.4 });                                       // Stirnfalte
    },
    haarVorn(c) {
      const { T, H, P, straehne, C: CC } = c, h = ([u, v, e]) => H([u + c.si * 14, v, e]);
      // Haar: nach hinten gekämmt über dem Stirnband; Stirnband lila mit Knoten
      const kappe = kurve([[-98, 176, 1], [-102, 214], [-80, 248], [-36, 266], [0, 270], [36, 266], [80, 248], [102, 214], [98, 176, 1], [60, 192], [0, 190], [-60, 192]].map(h));
      const r = T.form([kappe], CC.haar, { kontur: 4, d: 7, schraff: false });
      for (const [a, b] of [[[-70, 250], [-62, 200]], [[-36, 262], [-30, 204]], [[0, 268], [0, 206]], [[36, 262], [32, 204]], [[72, 246], [64, 200]]]) T.linie([a, b].map(h), 3, FD.haarG, { ref: r, a: 0.7, e: 0.7 });
      const band = T.form([kurve([[-102, 150, 1], [-52, 166], [0, 170], [52, 166], [102, 150, 1], [100, 192, 1], [52, 204], [0, 208], [-52, 204], [-100, 192, 1]].map(h))], CC.lila, { d: 8, kontur: 5.5, schraff: false });
      T.linie([[-90, 172], [-50, 182], [0, 186], [50, 182], [90, 172]].map(h), 3, 0xb88ae0, { ref: band, a: 0.5, e: 0.5 });
      const kn = [[96, 168], [140, 150], [168, 100], [150, 150]].map((p) => P(p)); T.form([kurve(kn)], CC.lila, { d: 5, kontur: 4.6, schraff: false });   // Zipfel
      T.form([ellipse(P([100, 172])[0], P([100, 172])[1], 14, 14)], CC.lila, { d: 4, kontur: 4.6, schraff: false });
    },
    huefte(c) { huefteFuellen(c, C.hose, { breit: 140 }); },
    beinKleid(c, s) {
      hose(c, s, { farbe: C.hose, weite: 1.0, fin: 46, knie: 54,
        zusatz(cc, Q, r) {
          const { T } = cc, sh = T.form([kurve([Q(0.62, -60, 1), Q(0.62, 62, 1), Q(0.97, 52, 1), Q(0.97, -52, 1)])], C.gold, { d: 8, kontur: 6 });
          T.linie([Q(0.66, -40), Q(0.8, -38), Q(0.94, -30)], 4, FD.goldG, { ref: sh, a: 0.5, e: 0.3 });
          const kn = T.form([kurve([Q(0.42, -64, 1), Q(0.42, 66, 1), Q(0.6, 62, 1), Q(0.6, -62, 1)])], C.gold, { d: 8, kontur: 6 });
          for (const q of [-30, 30]) niete(T, Q(0.51, q), 4.6); void kn; void r;
        } });
    },
    schuh(c, s, fp, r) { schuh(c, s, fp, r, { farbe: C.stiefel, schaft: 0.1, spitze: 10, absatz: 12 }); },
    rumpfKleid(c) {
      const { T, R, C: CC } = c;
      const u = T.form([kurve(R([[-190, 1326, 1], [-100, 1396], [0, 1360], [100, 1396], [190, 1326, 1], [196, 1180], [150, 1000], [140, 910, 1], [-140, 910, 1], [-150, 1000], [-196, 1180]]))], CC.unter, { d: 16 });
      void u;
      // Brustpanzer: zwei gewölbte Brustschalen, Mittelsteg, Nieten, Edelstein
      const bp = T.form([kurve(R([[-160, 1346, 1], [-70, 1380], [0, 1368], [70, 1380], [160, 1346, 1], [176, 1230], [154, 1130], [112, 1056], [0, 1028], [-112, 1056], [-154, 1130], [-176, 1230]]))], CC.gold, { d: 20, kontur: 7 });
      T.linie(R([[0, 1366], [3, 1240], [0, 1032]]), 5, FD.goldL, { ref: bp });
      for (const s of [-1, 1]) {
        T.linie(R([[s * 20, 1342], [s * 100, 1330], [s * 148, 1250], [s * 130, 1150]]), 6, FD.goldG, { ref: bp, a: 0.3, e: 0.3 });
        T.falte(bp, R([[s * 40, 1160], [s * 90, 1130], [s * 124, 1100]]), 12, CC.gold);
        for (const [x, y] of [[s * 132, 1296], [s * 148, 1220], [s * 128, 1130], [s * 70, 1064]]) niete(T, c.rumpf(c.pre([x, y])), 5.4);
      }
      const gm = c.rumpf(c.pre([0, 1190])); T.flaeche([[[gm[0], gm[1] + 26], [gm[0] + 20, gm[1]], [gm[0], gm[1] - 26], [gm[0] - 20, gm[1]]]], { farbe: 0xd8301c, kontur: 4 });
      // Bauchplatten
      for (const [y0, y1, w] of [[1030, 992, 118], [992, 954, 112], [954, 916, 108]]) {
        const pl = T.form([kurve(R([[-w, y0, 1], [w, y0, 1], [w - 4, y1, 1], [-w + 4, y1, 1]]))], CC.gold, { d: 8, kontur: 6, schraff: false });
        T.linie(R([[-w + 12, y0 - 10], [w - 12, y0 - 10]]), 3, FD.goldG, { ref: pl, a: 0.4, e: 0.4 }); niete(T, c.rumpf(c.pre([-w + 20, (y0 + y1) / 2])), 3.6); niete(T, c.rumpf(c.pre([w - 20, (y0 + y1) / 2])), 3.6);
      }
      // Hüftplatten (Hängeplatten)
      for (const s of [-1, 1]) for (const [x0, x1, y1] of [[20, 96, 800], [100, 170, 830]]) {
        const pl = T.form([kurve(R([[s * x0, 916, 1], [s * x1, 916, 1], [s * (x1 + 4), y1, 1], [s * (x0 - 2), y1 - 12, 1]]))], CC.gold, { d: 8, kontur: 6, schraff: false });
        T.linie(R([[s * (x0 + 10), 900], [s * (x1 - 8), 896]]), 3, FD.goldG, { ref: pl, a: 0.4, e: 0.4 });
      }
    },
    vornSchulter(c) {
      const { T, R, C: CC } = c;
      for (const s of [-1, 1]) {                                                                              // große Schulterplatte mit Stacheln und Diamanten
        const m = c.rumpf(c.pre([s * 198, 1336])), rx = 168 * 0.92, ry = 128;
        const sp = [[-0.8, 0.45], [-0.45, 0.9], [0, 1.0], [0.45, 0.9], [0.8, 0.45]].map(([a, b]) => [m[0] + a * rx * 0.95, m[1] + b * ry]);
        const dom = ellipse(m[0], m[1] + 10, rx, ry);
        const r = T.form([dom, ...sp.map(([x, y], i) => kurve([[x - 20, y - 10], [x + (i - 2) * 6, y + 46 + (i % 2) * 14], [x + 20, y - 10]]))], CC.gold, { d: 20, kontur: 7 });
        T.linie([[m[0] - rx * 0.9, m[1] + 10], [m[0] - rx * 0.5, m[1] + ry * 0.7], [m[0], m[1] + ry * 0.92], [m[0] + rx * 0.5, m[1] + ry * 0.7], [m[0] + rx * 0.9, m[1] + 10]], 5, FD.goldL, { ref: r });
        T.linie([[m[0] - rx * 0.8, m[1] - ry * 0.4], [m[0], m[1] - ry * 0.8], [m[0] + rx * 0.8, m[1] - ry * 0.4]], 5, FD.goldG, { ref: r, a: 0.3, e: 0.3 });
        for (let i = -2; i <= 2; i++) raute(T, m[0] + i * 56, m[1] + 6 - Math.abs(i) * 14, 20, 28);
        niete(T, [m[0] - rx * 0.9, m[1] - ry * 0.1], 6); niete(T, [m[0] + rx * 0.9, m[1] - ry * 0.1], 6);
      }
    },
    POSEN: {
      stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [132, B]).stelle('R', [-132, B]).greife('L', [330, 830], 0.08).greife('R', [-330, 830], -0.08); Z.hand.L = 'faust'; Z.hand.R = 'faust'; },
      drohen(fig, Z, K) {
        K.becken.position.set(0, fig.hueftHoehe + 21 - 14, 0); K.bauch.rotation.z = -0.05; K.brust.rotation.z = -0.1; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.1;
        fig.stelle('L', [190, B]).stelle('R', [-150, B]);
        fig.greife('R', [-340, 1480], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';                 // Faust erhoben neben dem Kopf, Ellbogen außen
        fig.greife('L', [600, 1190], null, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'offen'; Z.arm.L = 'vor';
      },
      getroffen(fig, Z, K) {
        K.becken.position.set(-40, fig.hueftHoehe - 24, 0); K.becken.rotation.z = -0.1; K.bauch.rotation.z = 0.12; K.brust.rotation.z = 0.16; K.hals.rotation.z = 0.16; K.kopf.rotation.z = 0.18;
        fig.stelle('L', [60, B]).stelle('R', [-190, B]);
        fig.greife('L', [600, 1380], 0.5, { knick: 1 }); fig.greife('R', [-600, 1180], null, { knick: -1 }); sanft(K, 'R'); Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'vor'; Z.arm.R = 'vor';
      },
    },
  };
  return S;
}
export const POSEN = spec().POSEN;
export function erstelleDonKrieg(stil, o = {}) { const fig = baueMensch(stil, spec(), o); fig.hoehe = 3.2; fig.filmMassstab = FILM_MASSSTAB; return fig; }
