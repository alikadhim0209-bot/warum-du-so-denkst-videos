// figur_garp_plus.js – Monkey D. Garp (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Marine-Held, Ruffys Opa.
// Baut auf hilf_dorf_plus.js auf (Zeichner, Skelett, Hände, Kopf, Gesichter wie Shanks/Ruffy plus). Schnittstelle wie Ruffy:
// erstelleGarp(stil, {x, y, massstab}) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// GRÖSSE: echt 2,87 m (= rund 2440 px, Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.62 (dann steht Garp rund 1510 px hoch, Kopf und Ruffy passen zusammen ins Hochformat).
// Merkmale (FIGUREN_REFERENZ.md „Garp“, Wiki „Erscheinung“ nicht abrufbar → Referenzdatei gilt): sehr kräftiger Oberkörper, schmale Hüfte, graues Haar mit schwarzen Strähnen,
// sehr buschige Brauen, grauer Henriquatre-Bart (Schnurr- und Kinnbart verbunden), hakenförmige Narbe um das LINKE Auge (Bild rechts), breite kantige Kiefer, große Nase, Falten;
// weißer Doppelreiher mit goldenen Knöpfen, dunkelblaues Hemd, hellblaue Krawatte, weißer Marine-Mantel lose über den Schultern, rot-schwarz gestreifte Epauletten, weiße Hose, schwarze Schuhe.
// Posen: stehen, packen (rechte Faust hoch am Kragen eines Kindes), werfen, lachen. Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

export const F = {
  haut: 0xeab68c, hautS: 0xc08058, hautL: 0x7e4428, hautH: 0xfad8b8, nagel: 0xf6d2b8, narbe: 0x9a3a30,
  anzug: 0xf6f5f0, hemd: 0x233a72, kravatte: 0x78b4e4, mantel: 0xfafafa, hose: 0xf0efe8, hoseL: 0x8d8c98, schuh: 0x1f1d26, gold: 0xe2b23c, rot: 0xc2242c, schwarz: 0x1c1b22,
  haar: 0xa8a9b4, haarS: 0x6e6f80, haarL: 0x42434f, haarG: 0xe6e7ee, schwarzHaar: 0x24242c, braue: 0x8c8d9a, bart: 0xb4b5c0, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const SATZ = (f) => ({
  haut: { h: f.haut, s: f.hautS, r: 0xd89c72, l: f.hautL, g: f.hautH }, anzug: satz(f.anzug, { s: 0xaeb0c4, r: 0xd4d6e4, l: 0x7a7e98, g: 0xffffff }), hemd: satz(f.hemd, { g: 0x6a80c0 }),
  kravatte: satz(f.kravatte), mantel: satz(f.mantel, { s: 0xa9abc0, r: 0xd0d2e0, l: 0x7a7e98, g: 0xffffff }), hose: satz(f.hose, { s: 0xaeb0c4, r: 0xd0d2e0, l: 0x7a7e98, g: 0xffffff }),
  schuh: satz(f.schuh, { g: 0x5a5a72 }), haar: { h: f.haar, s: f.haarS, r: 0x8a8b9a, l: f.haarL, g: f.haarG }, bart: { h: f.bart, s: f.haarS, r: 0x9a9bab, l: f.haarL, g: f.haarG }, gold: satz(f.gold, { g: 0xfff0a0 }),
  rot: satz(f.rot), schw: satz(f.schwarz, { g: 0x5a5a72 }),
});
const S = {
  name: 'garp', hoehe: 2.87, sk: { schulter: 1.25, rumpf: 1.05, bein: 0.95, hueft: 0.9, arm: 1 }, breit: 1, dick: 1.28, kopfG: 1.1, hg: 1.5, fingerDick: 1.15,
  profil: (y) => (y < 900 ? 0.8 : y < 1200 ? 0.8 + 0.38 * (y - 900) / 300 : 1.18),
  kopfUmriss: kopfUm({ breit: 90, kief: 1.22, wange: 1.06, kinn: 3 }),
  farben: () => F, satz: (f) => SATZ(f), schuh: { art: 'schuh' }, fuss: 1.05, hoseLang: true, hweit: 4,
  aermel: { art: 'lang', satz: 'anzug', bundSatz: 'hemd', dick: 0.96 },
  augen: { cx: 38, ek: 0.78, bw: 16, by: 24, braue: F.braue, iris: [0x1c1810, 0x4a3a22, 0x8a7a50] },
  nase: { rueck: [[-3, 116], [-9, 96], [-12, 80], [-4, 70], [12, 73]], fl: [[16, 76], [22, 82], [20, 90]], w: 5.6 },
  zustandNull: { stoffFarbe: 0xd62b2b },
  /** weißer Marine-Mantel hinter dem Körper, fällt bis zu den Waden */
  hinten(c) {
    const { T, C, R, wx, wy } = c, a = wx(0.5), w = wx(1), y = wy(1);
    const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [150, 1374], [224, 1318], [262, 1180], [286 + a, 900], [300 + w, 640], [312 + w, 400 + y, 1], [200 + w, 380 + y], [100 + w, 404 + y], [0 + w, 384 + y], [-100 + w, 404 + y], [-200 + w, 380 + y], [-312 + w, 400 + y, 1], [-300 + w, 640], [-286 + a, 900], [-262, 1180], [-224, 1318], [-150, 1374]]))], C.mantel, { d: 24 });
    for (const [u, o, b] of [[-250, 1150, 18], [-196, 1000, 15], [248, 1120, 18], [190, 960, 15], [-150, 860, 14], [150, 840, 14], [-4, 760, 13], [-90, 700, 12], [84, 720, 12]]) T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8) + a * 0.5, (o + 420) / 2], [u + (u < 0 ? -18 : 18) + w, 410 + y]]), b, C.mantel);
    T.linie(R([[-300 + w, 420 + y], [-100 + w, 410 + y], [100 + w, 412 + y], [300 + w, 424 + y]]), 2.6, 0x7a7e98, { ref: r, a: 0.8, e: 0.8 });
  },
  haarHinten(c) {                                                         // kurzes Haar: nur eine flache Kappe, nichts hängt über den Nacken
    haarHintenZeichnen(c, { locken: [[[-70, 176], [-92, 140], 36, 0.06], [[70, 176], [92, 142], 36, -0.06]], kappe: [88, 94], h0: 140 });
  },
  /** Doppelreiher: Hemd und Krawatte in der Mitte, weißes Sakko mit Revers, zwei Knopfreihen */
  rumpf(c) {
    const { T, C, F, R, sp } = c;
    const sh = T.form([kurve(R([[-60, 1400, 1], [60, 1400, 1], [34, 1250], [10, 1100], [0, 1000], [-10, 1100], [-34, 1250]]))], C.hemd, { d: 8, kontur: 5, schraff: false });
    const kr = T.form([kurve(R([[-16, 1380, 1], [16, 1380, 1], [22, 1330], [26, 1180], [8, 1090, 1], [-8, 1090, 1], [-26, 1180], [-22, 1330]]))], C.kravatte, { d: 6, kontur: 4.4, schraff: false });
    T.linie(R([[-6, 1320], [-8, 1220], [-6, 1130]]), 3, 0x3a78b0, { ref: kr, a: 0.6, e: 0.6 }); T.form([kurve(R([[-18, 1400, 1], [18, 1400, 1], [14, 1360, 1], [-14, 1360, 1]]))], C.kravatte, { d: 4, kontur: 4.4, schraff: false });
    void sh;
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R([[s * 36, 1412, 1], [s * 92, 1396], [s * 150, 1368], [s * 192, 1328], [s * 196, 1256], [s * 180, 1180], [s * 160, 1090], [s * 140, 1000], [s * 132, 930], [s * 130, 860, 1],
        [-s * 4, 860, 1], [-s * 6, 1010], [s * 8, 1110], [s * 36, 1220], [s * 54, 1300], [s * 58, 1360]]))], C.anzug, { d: 17 });
      const fa = (q, w) => T.falte(r, R(q), w, C.anzug);
      fa([[s * 176, 1240], [s * 144, 1212], [s * 124, 1172]], 13); fa([[s * 156, 1090], [s * 124, 1064], [s * 104, 1030]], 12); fa([[s * 134, 960], [s * 110, 940], [s * 80, 940]], 11);
      const lp = T.form([kurve(R([[s * 56, 1396, 1], [s * 100, 1370], [s * 74, 1286, 1], [s * 40, 1210], [s * 12, 1120, 1], [s * 8, 1110], [s * 42, 1222], [s * 58, 1300]]))], C.anzug, { d: 6, kontur: 4.6, schraff: false });
      T.linie(R([[s * 60, 1392], [s * 80, 1330], [s * 40, 1210]]), 2.6, 0x7a7e98, { ref: lp });
      T.linie(R([[s * 98, 1366], [s * 70, 1294], [s * 36, 1220]]), 2.2, 0x7a7e98, { ref: r });
      T.linie(R([[s * 8, 1110], [s * 4, 1010], [s * 4, 862]]), 3, 0x6a6e88, { ref: r });                                     // Mittelkante
      for (const [u, v] of [[34, 1150], [38, 1070], [42, 990], [86, 1130], [90, 1060], [94, 990]]) { const p = c.rumpf([s * u, v]); T.form([ellipse(p[0], p[1], 8.6, 8.6)], C.gold, { d: 3, kontur: 3.4, schraff: false }); }   // Doppelreihe
      T.linie(R([[s * 108, 960], [s * 150, 952]]), 3, 0x7a7e98, { ref: r }); T.linie(R([[s * 110, 940], [s * 152, 934]]), 3, 0x7a7e98, { ref: r });   // Taschenklappe
    }
  },
  /** Mantel auf den Schultern + Epauletten (rot-schwarz gestreift) */
  schulter(c, s) {
    const { T, C, R, wx } = c, a = wx(0.5) * 0.6;
    const r = T.form([kurve(R([[s * 40, 1416, 1], [s * 100, 1408], [s * 180, 1384], [s * 236, 1330], [s * 252, 1268, 1], [s * 214, 1284], [s * 162, 1318], [s * 106, 1352], [s * 56, 1372, 1]]))], C.mantel, { d: 13, kontur: 6.5 });
    T.linie(R([[s * 52, 1406], [s * 104, 1396], [s * 172, 1370], [s * 220, 1326]]), 4.6, 0xffffff, { ref: r, a: 0.3, e: 0.2 }); T.falte(r, R([[s * 150, 1376], [s * 140, 1346], [s * 120, 1340]]), 9, C.mantel);
    const ep = T.form([kurve(R([[s * 150, 1392, 1], [s * 232, 1352, 1], [s * 244, 1312, 1], [s * 164, 1346, 1]]))], C.schw, { d: 5, kontur: 4.6, schraff: false });
    for (let i = 0; i < 5; i++) { const t = 0.12 + i * 0.18; const p = [150 + 82 * t, 1392 - 40 * t], q = [164 + 80 * t, 1346 - 34 * t]; T.linie([R([[s * p[0], p[1]]])[0], R([[s * q[0], q[1]]])[0]], 8, i % 2 ? c.F.schwarz : c.F.rot, { ref: ep, a: 1, e: 1 }); }
    void a;
  },
  kopfLinien(c, l, kf, r0) {
    const { T, C, F } = c;
    // Falten: Stirn, Lachfalten, Nasenfalte
    for (const v of [182, 168]) l([[-48, v], [0, v + 3], [48, v]], 2.6, F.hautL, { a: 0.1, e: 0.1 });
    for (const s of [-1, 1]) { l([[s * 62, 112], [s * 76, 120]], 2.4, F.hautL); l([[s * 62, 104], [s * 78, 102]], 2.4, F.hautL); l([[s * 30, 94], [s * 40, 66], [s * 38, 46]], 3.4, F.hautL, { a: 0.1, e: 0.3 }); }
    // Narbe: Haken um das linke Auge (Bild rechts)
    l([[58, 166], [74, 142], [76, 112], [64, 88], [44, 80], [30, 90]], 6.4, F.narbe, { a: 0.3, e: 0.2 }); l([[66, 128], [72, 126]], 3, F.narbe); l([[58, 98], [62, 92]], 3, F.narbe);
    // Henriquatre-Bart (Teil im Gesicht): Schnurrbart und Kinnbart verbunden
    const b = (q) => q.map((p) => c.G(p));
    T.clip(r0, kurve(b([[-48, 74], [-30, 60], [0, 62], [30, 60], [48, 74], [40, 36], [30, 0], [18, -12 - kf], [0, -16 - kf], [-18, -12 - kf], [-30, 0], [-40, 36]])), C.bart.h);
    T.clip(r0, kurve(b([[-44, 72], [-24, 58], [0, 56], [24, 58], [44, 72], [34, 62], [0, 48], [-34, 62]])), C.bart.s);
    for (let i = 0; i < 12; i++) { const u = -38 + i * 7; l([[u, 62 - Math.abs(u) * 0.25], [u * 0.95, 42 - Math.abs(u) * 0.3 - kf * 0.3]], 2.4, F.haarL, { a: 0.6, e: 0.6 }); }
    for (let i = 0; i < 7; i++) { const u = -24 + i * 8; l([[u, 18 - kf * 0.5], [u * 0.9, -4 - kf]], 2.4, F.haarL, { a: 0.6, e: 0.6 }); }
  },
  unterGesicht(c, kf) {                                                   // Kinnbart ragt unter das Kinn
    const { T, C } = c, b = (q) => q.map((p) => c.G(p));
    T.form([kurve(b([[-34, 10, 1], [-30, -20 - kf], [-12, -44 - kf], [0, -56 - kf], [12, -44 - kf], [30, -20 - kf], [34, 10, 1]]))], C.bart, { d: 6, kontur: 5.5, schraff: false });
  },
  haarVorn(c) {                                                           // kurz und flach (Original): Kappe über der Stirn, kurze Koteletten, keine Stacheln
    const f = c.F;
    haarVornZeichnen(c, {
      locken: [[[-86, 196], [-92, 140], 30, 0.04], [[86, 196], [92, 142], 30, -0.04]],
      haube: [[-90, 176, 1], [-94, 206], [-76, 236], [-40, 250], [0, 254], [40, 250], [76, 236], [94, 206], [90, 176, 1], [66, 196], [30, 202], [0, 198], [-30, 202], [-66, 196]],
      linien: [[[-86, 176], [-90, 150]], [[86, 176], [90, 152]], [[-30, 200], [-34, 178]], [[24, 200], [27, 180]], [[-2, 204], [3, 176]]],
      glanz: [[[-66, 228], [-36, 244], [-6, 248]]],
    });
    // schwarze Strähnen im grauen Haar
    const hl = (q, w, col) => c.T.linie(q.map(([a, z]) => c.H([a + c.si * 14, z])), w, col, { a: 0.1, e: 0.1 });
    for (const q of [[[-60, 238], [-52, 212]], [[-10, 250], [-6, 222]], [[36, 246], [42, 218]], [[70, 230], [80, 204]]]) hl(q, 5, f.schwarzHaar);
  },
  posen: {
    stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; grund(fig, { armX: 70 }); },
    packen(fig, Z, K) {                                                   // rechte Faust hoch, hält ein Kind am Kragen; linke Faust in der Hüfte
      const c = fig.ctx; K.becken.position.set(10, fig.hipY + 4, 0); K.bauch.rotation.z = 0.04; K.brust.rotation.z = -0.1; K.kopf.rotation.z = 0.05;
      fig.stelle('L', [150, fig.B]).stelle('R', [-190, fig.B]);
      fig.greife('R', [-330, fig.schY + 300], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'stoff'; Z.propW.R = 0.1;
      fig.greife('L', [330, fig.schY - 330], 0.5); sanft(K, 'L'); Z.hand.L = 'faust'; void c;
    },
    werfen(fig, Z, K) {                                                   // Schwung: Rumpf gedreht, rechter Arm weit nach hinten-oben, linker nach vorn
      K.becken.position.set(-18, fig.hipY - 8, 0); K.becken.rotation.z = 0.05; K.bauch.rotation.z = 0.1; K.brust.rotation.z = 0.2; K.kopf.rotation.z = -0.1;
      fig.stelle('R', [-220, fig.B]).stelle('L', [215, fig.B]);
      fig.greife('R', [-640, fig.schY + 160], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
      fig.greife('L', [470, fig.schY - 120], 0.9); Z.hand.L = 'offen'; Z.arm.L = 'vor';
    },
    lachen(fig, Z, K) {                                                   // Kopf in den Nacken, Fäuste in den Hüften: „Bwahahaha“
      K.becken.position.set(0, fig.hipY + 12, 0); K.bauch.rotation.z = -0.03; K.brust.rotation.z = 0.06; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.16;
      fig.stelle('L', [150, fig.B]).stelle('R', [-150, fig.B]);
      fig.greife('L', [300, fig.hipY + 130], 1.0, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      fig.greife('R', [-300, fig.hipY + 130], -1.0, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
    },
  },
};
export const POSEN = S.posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleGarp(stil, o = {}) { return baueMensch(stil, S, o); }
