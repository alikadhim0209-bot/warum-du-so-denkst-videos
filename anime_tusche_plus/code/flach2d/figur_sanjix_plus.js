// figur_sanjix_plus.js – Sanji, weitere Fassungen (Kopie von figur_sanji_plus.js, dort nichts geändert; Gesicht und Kopf-Design bleiben gleich). Stil „Tusche Plus“ (24.12.2026).
// erstelleSanjiX(stil, { x, y, massstab, fassung, rauch, zigarette }) – fassung:
//   'hochzeit' – Whole Cake Island: weißer Anzug (Weiß/Creme, Goldknöpfe), weißes Hemd, weinrote Krawatte, rote Rose am Revers, dunkle Schuhe.
//   'regen'    – klatschnass im Regen: dunklerer Anzug mit blauem Nässe-Glanz, Haare dunkler und als Strähnen im Gesicht klebend, Tropfen an Haar, Kinn und Schultern; hält einen Korb (Bento: rote Box + Reisbällchen).
//   'nach2'    – nach dem Zeitsprung: Haarvorhang auf der ANDEREN Seite (rechtes Auge, Bild links, verdeckt; linkes Auge sichtbar, schmal und kühl, kein rundes Auge), Kinnbart (Ziegenbart), schwarzer Anzug.
//              (Wiki war nicht abrufbar, 402: Outfit nach Wissen – Farben bitte bei Bedarf prüfen.)
// Posen: stehen, taschen, tritt (hoher Seitentritt, Arme zum Gleichgewicht; Luftpose), verliebt, abwenden (dreht sich weg, Hand vor dem Gesicht), stehen_korb (Korb in der linken Hand), weinen (Kopf gesenkt, wischt sich die Wange).
// Gesichter wie Sanji plus „weinen“ (Mund offen, dicke Tränen). Zigarette + Rauch bleiben (Option zigarette: false schaltet ab).
// FARBEN zusätzlich: Weißanzug f2f0ea (S cfcbc1) · Hemd weiß fbfbfd · Krawatte 8e1c34 · Rose c4263e / Blatt 3d7a3a · Regen: Anzug 1a1b24, Glanz 6c7ca8, Haar nass caa83c · Korb b9873f (S 7e5522) · Bento-Box c4262e · Reis fbfaf5 · Nori 1f2a22 · Bart d8b445.
// figur_sanji_plus.js – Sanji (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), gleiche Machart und Schnittstelle wie figur_ruffy_plus.js.
// Fassung East Blue / Baratie (vor dem Zeitsprung), 1,77 m (Ruffy 1,74 m im selben Pixel-Maßstab: 1 m ≈ 850 Einheiten).
// Merkmale (opwiki „Erscheinung“ + Alis abgenommener Sanji v3): schlank mit langen Beinen, glattes blondes Haar, das das LINKE Auge
// (Bild rechts) verdeckt, sichtbare rechte Braue mit Kringel am äußeren Ende (nach oben gekringelt), Zigarette im Mundwinkel mit Rauchfaden,
// schwarzer Zweireiher mit 2 × 3 Goldknöpfen, blaues Nadelstreifen-Hemd, schwarze Krawatte, schwarze Anzughose, schwarze Lederschuhe, kein Kinnbart.
// Eigene Züge: schmales Gesicht mit V-Kinn, halb geschlossenes schmales Auge, spitze Nase (Linie nach Bild rechts), schiefes Lächeln.
// FARBEN (F): Haut f3c9a4 · Haar f2d25c / Schatten c79a30 / Glanz fff0a8 · Anzug 24252f / Schatten 121218 / Naht 6a7290 · Hemd 4f86d0 / Streifen 9cc2f2
//             Krawatte 1b1b22 · Knopf e0ab3a · Schuh 1d1c22 / Sohle 3a3038 · Zigarette f6f2e8 / Filter d9a05a / Glut f0642a · Braue 1e1812 · Herz e8336a
// Schnittstelle: drehe, greife, stelle, lider, mund, blick, gesicht, pose, punkte, aktualisiere. Zusatz: Option rauch / zigarette, fig.zustand.rauch (0..1),
// .rauchZeit (Phase für Animation), .zigarette, Hand 'tasche' (Hand steckt in der Hosentasche, Daumen draußen), Gesicht 'verliebt' (Herz-Auge).
import * as THREE from 'three';
import { TuschePlus as Tusche, rohr, kurve, TINTE } from './tusche_plus.js';
import { ellipse, kapsel as kapsel0 } from './form2d.js';
const kapsel = (a, b, r1, r2) => kapsel0(a, b, r1, r2, 12);

export const F = {
  haut: 0xf3c9a4, hautS: 0xcf9068, hautL: 0x8a4a2c, hautH: 0xfde4c8, nagel: 0xfbdcc4,
  haar: 0xf2d25c, haarS: 0xc79a30, haarL: 0x8f6a1c, haarH: 0xfff0a8, braue: 0x1e1812,
  anzug: 0x24252f, anzugS: 0x121218, anzugL: 0x6a7290, anzugH: 0x4c5270, anzugD: 0x08080c,
  hemd: 0x4f86d0, hemdS: 0x2f5a9e, hemdL: 0x1f3f78, hemdH: 0x8ab6ee, streifen: 0x9cc2f2, krawatte: 0x1b1b22,
  knopf: 0xe0ab3a, knopfS: 0x9a6c1c, schuh: 0x1d1c22, schuhS: 0x0c0b0e, schuhH: 0x8e94aa, sohle: 0x3a3038,
  zig: 0xf6f2e8, zigS: 0xcfc8b8, filter: 0xd9a05a, glut: 0xf0642a, asche: 0x8f8f92, rauch: 0xdfe2e8, herz: 0xe8336a, rot: 0xe8788a,
  zahn: 0xfbfaf5, mund: 0x5c1018, zunge: 0xd9605e,
  korb: 0xb9873f, korbS: 0x7e5522, korbL: 0x4a2f10, korbH: 0xe0b868, lack: 0xc4262e, lackS: 0x7a1418, reis: 0xfbfaf5, nori: 0x1f2a22, rose: 0xc4263e, blatt: 0x3d7a3a, tropfen: 0xbfe4fb,
};
// Farbsätze für form(): h Grundton, s Schatten, r Rücklicht, l Innenlinie/Schraffur, g Glanz
const C = {
  haut: { h: F.haut, s: F.hautS, r: 0xe2ad84, l: F.hautL, g: F.hautH }, haar: { h: F.haar, s: F.haarS, r: 0xddb845, l: F.haarL, g: F.haarH },
  anzug: { h: F.anzug, s: F.anzugS, r: 0x40445a, l: F.anzugD, g: F.anzugH }, hemd: { h: F.hemd, s: F.hemdS, r: 0x4374b8, l: F.hemdL, g: F.hemdH },
  krawatte: { h: F.krawatte, s: 0x0c0c10, r: 0x34364a, l: F.anzugD, g: 0x5a6078 }, knopf: { h: F.knopf, s: F.knopfS, r: 0xc8962c, l: 0x6e4a10, g: 0xfff0a0 },
  schuh: { h: F.schuh, s: F.schuhS, r: 0x3c3e4c, l: F.anzugD, g: F.schuhH }, zig: { h: F.zig, s: F.zigS, r: 0xe6e0d2, l: 0x8a8274, g: 0xffffff },
  korb: { h: F.korb, s: F.korbS, r: 0x9a6c2e, l: F.korbL, g: F.korbH }, lack: { h: F.lack, s: F.lackS, r: 0xa31f24, l: 0x4d0c10, g: 0xe8625c }, rose: { h: F.rose, s: 0x7a1428, r: 0xa31f30, l: 0x4d0a14, g: 0xf0707e },
};
// Paletten je Fassung: Grundwerte merken, beim Zeichnen je Fassung überschreiben
const F0 = { ...F }, C0 = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, { ...v }]));
function setzePalette(fas) {
  Object.assign(F, F0); for (const k in C0) Object.assign(C[k], C0[k]);
  if (fas === 'hochzeit') {
    Object.assign(F, { anzug: 0xf2f0ea, anzugS: 0xcfcbc1, anzugL: 0xa8a49a, anzugH: 0xffffff, anzugD: 0x6a665c, hemd: 0xfbfbfd, hemdS: 0xd2d6e2, hemdL: 0x8d92a8, hemdH: 0xffffff, streifen: 0xe4e8f2, krawatte: 0x8e1c34 });
    Object.assign(C.anzug, { h: F.anzug, s: F.anzugS, r: 0xe0ddd2, l: F.anzugD, g: 0xffffff }); Object.assign(C.hemd, { h: F.hemd, s: F.hemdS, r: 0xe4e6ee, l: F.hemdL, g: 0xffffff });
    Object.assign(C.krawatte, { h: F.krawatte, s: 0x5c0f20, r: 0x7a1730, l: 0x2a0610, g: 0xc4506a });
  } else if (fas === 'regen') {
    Object.assign(F, { anzug: 0x1a1b24, anzugS: 0x0b0b12, anzugH: 0x6c7ca8, anzugL: 0x5a6890, hemd: 0x3d6cae, hemdS: 0x264a84, haar: 0xcaa83c, haarS: 0x8f6e1c, haarL: 0x6a4e10, haarH: 0xeedc8a });
    Object.assign(C.anzug, { h: F.anzug, s: F.anzugS, r: 0x2c3044, g: F.anzugH }); Object.assign(C.hemd, { h: F.hemd, s: F.hemdS }); Object.assign(C.haar, { h: F.haar, s: F.haarS, r: 0xa98a2c, l: F.haarL, g: F.haarH });
  }
}
// Hüfte weiter als bei Ruffy: Sanji tritt hoch zur Seite
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.5, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 2.4, unterschenkel: 2.5, fuss: 0.9 };
const OA = 226, UA = 210, OS = 388, US = 370;                           // Knochenlängen Arm und Bein
const dreh = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// Handformen: Handgelenk = Ursprung, +y zu den Fingern, Daumen bei +x. f: 4 × [Ansatz, Gelenk 1, Gelenk 2, Spitze], Zeigefinger zuerst
const HAND = {
  locker: { fl: [[-19, -8], [-27, 22], [-28, 50], [-12, 62], [14, 62], [27, 46], [25, 14], [18, -8]],
    f: [[[19, 52], [22, 76], [18, 92], [11, 103]], [[6, 57], [7, 84], [3, 101], [-4, 112]], [[-7, 56], [-8, 80], [-12, 96], [-18, 106]], [[-20, 50], [-23, 69], [-26, 81], [-30, 89]]],
    d: [[20, 14], [38, 36], [38, 62]] },
  offen: { fl: [[-19, -8], [-29, 22], [-30, 50], [-12, 62], [14, 62], [29, 46], [26, 14], [18, -8]],
    f: [[[21, 52], [30, 80], [34, 98], [37, 112]], [[7, 58], [10, 90], [11, 109], [12, 124]], [[-8, 57], [-11, 86], [-13, 104], [-15, 118]], [[-22, 50], [-30, 72], [-35, 86], [-39, 97]]],
    d: [[20, 12], [46, 30], [60, 52]] },
  faust: { fl: [[-20, -8], [-31, 16], [-33, 40], [-26, 56], [0, 61], [25, 57], [32, 40], [29, 14], [19, -8]],
    f: [[[21, 44], [22, 58], [21, 64], [20, 60]], [[7, 48], [7, 63], [7, 69], [7, 64]], [[-7, 47], [-8, 61], [-8, 67], [-8, 62]], [[-21, 42], [-23, 54], [-23, 60], [-22, 55]]],
    d: [[26, 12], [38, 30], [30, 50]] },
};
const FR = [9.2, 9.6, 9.1, 7.9];

// Münder (Kopf-Koordinaten, Kinn = 0): o = Oberkante links → rechts, u = Unterkante rechts → links
const MUND = {
  laecheln: { linie: [[-24, 41], [-8, 37], [10, 38], [25, 45], [30, 52]] },
  zu: { linie: [[-22, 40], [0, 39], [22, 40]] },
  ernst: { linie: [[-22, 39], [0, 41], [22, 37]] },
  traurig: { linie: [[-22, 33], [-8, 40], [8, 40], [22, 33]] },
  wut: { o: [[-34, 42, 1], [-17, 50], [0, 51], [17, 50], [34, 42, 1]], u: [[36, 24, 1], [17, 19], [0, 18], [-17, 19], [-36, 24, 1]], zahn: 'ganz' },
  schreck: { o: [[-17, 42], [0, 50], [17, 42]], u: [[20, 20], [0, 4], [-20, 20]], kiefer: 8 },
  lachen: { o: [[-40, 55, 1], [-20, 48], [0, 46], [20, 48], [40, 55, 1]], u: [[34, 26], [18, 6], [0, 0], [-18, 6], [-34, 26]], zahn: 'oben', kiefer: 8 },
  verliebt: { o: [[-37, 56, 1], [-19, 48], [0, 46], [19, 48], [37, 56, 1]], u: [[31, 30], [16, 13], [0, 9], [-16, 13], [-31, 30]], zahn: 'oben', kiefer: 4 },
  klein: { o: [[-16, 43, 1], [0, 44], [16, 43, 1]], u: [[10, 33], [0, 30], [-10, 33]] },
  weinen: { o: [[-26, 38, 1], [-10, 46], [10, 46], [26, 38, 1]], u: [[22, 24], [8, 12], [-8, 12], [-22, 24]], kiefer: 6 },
};
const GES = {
  laessig: { mund: 'laecheln', auge: 'halb', lid: 0.74, zorn: 0, hoch: 0, pupille: 1 }, neutral: { mund: 'zu', auge: 'halb', lid: 0.86, zorn: 0, hoch: 0, pupille: 1 },
  ernst: { mund: 'ernst', auge: 'halb', lid: 0.82, zorn: 0.7, hoch: -0.3, pupille: 1 }, wut: { mund: 'wut', auge: 'halb', lid: 1, zorn: 1.2, hoch: -0.4, pupille: 0.85, zigW: -0.1 },
  traurig: { mund: 'traurig', auge: 'halb', lid: 0.9, zorn: -1, hoch: 0.3, pupille: 1.1, traenen: 0.7 }, schreck: { mund: 'schreck', auge: 'weit', lid: 1.1, zorn: -0.4, hoch: 1, pupille: 0.55 },
  lachen: { mund: 'lachen', auge: 'bogen', lid: 1, zorn: 0, hoch: 0.7, pupille: 1 }, weinen: { mund: 'weinen', auge: 'halb', lid: 0.62, zorn: -1, hoch: 0.7, pupille: 1.1, traenen: 1 }, verliebt: { mund: 'verliebt', auge: 'herz', lid: 1, zorn: -0.3, hoch: 0.9, pupille: 1, rot: 1 },
};
const herz = (cx, cy, gr) => Array.from({ length: 40 }, (_, i) => {
  const t = i / 40 * Math.PI * 2; return [cx + gr * Math.sin(t) ** 3, cy + gr * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + gr * 0.12];
});

export function erstelleSanjiX(stil, { x = 540, y = 230, massstab = 1, rauch = true, zigarette = true, fassung = 'nach2' } = {}) {
  const FAS = fassung, HOCH = FAS === 'hochzeit', REGEN = FAS === 'regen', NACH = FAS === 'nach2';
  const wurzel = new THREE.Group(); wurzel.name = 'sanjix'; wurzel.position.set(x, y, 0); wurzel.scale.setScalar(massstab);
  const K = {}, ruhe = {};
  const kn = (n, e, p) => {
    const b = new THREE.Bone(), q = e ? ruhe[e] : [0, 0];
    b.name = n; b.position.set(p[0] - q[0], p[1] - q[1], 0); (e ? K[e] : wurzel).add(b); K[n] = b; ruhe[n] = p;
  };
  kn('becken', null, [0, 846]); kn('bauch', 'becken', [0, 930]); kn('brust', 'bauch', [0, 1045]); kn('hals', 'brust', [0, 1218]); kn('kopf', 'hals', [0, 1276]);
  for (const s of [-1, 1]) {
    const X = s > 0 ? 'L' : 'R';
    kn('oberarm_' + X, 'brust', [s * 124, 1162]); kn('unterarm_' + X, 'oberarm_' + X, [s * 124, 1162 - OA]); kn('hand_' + X, 'unterarm_' + X, [s * 124, 1162 - OA - UA]);
    kn('oberschenkel_' + X, 'becken', [s * 52, 828]); kn('unterschenkel_' + X, 'oberschenkel_' + X, [s * 52, 828 - OS]); kn('fuss_' + X, 'unterschenkel_' + X, [s * 52, 828 - OS - US]);
  }
  const haut = new THREE.Group(); wurzel.add(haut);
  const T = new Tusche(stil, haut);
  const Z = {                                                         // Zustand: alles stufenlos
    lid: 1, lidGes: 0.74, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0, zorn: 0 }, mund: 'laecheln', auge: 'halb',
    pupille: 1, traenen: 0, rot: 0, zigW: 0.38, herzen: 0, rauch: rauch ? 1 : 0, rauchZeit: 0, zigarette: zigarette ? 1 : 0,
    hand: { L: 'locker', R: 'locker' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, daumen: { L: 1, R: 1 },
    arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, handBiegung: { L: 0, R: 0 }, atem: 0, korb: null,
  };
  let W = {};
  const fk = () => {                                                  // Vorwärtskinematik in Figur-Koordinaten
    W = {};
    const lauf = (n, p, a) => {
      const b = K[n], q = dreh([b.position.x, b.position.y], a), P = [p[0] + q[0], p[1] + q[1]], A = a + b.rotation.z;
      W[n] = { p: P, a: A }; for (const c of b.children) if (c.isBone) lauf(c.name, P, A);
    };
    lauf('becken', [0, 0], 0);
  };
  const an = (n, p) => { const w = W[n], q = dreh([p[0] - ruhe[n][0], p[1] - ruhe[n][1]], w.a); return [w.p[0] + q[0], w.p[1] + q[1]]; };
  const rumpf = (p) => {                                              // Rumpf-Haut: weich zwischen Becken, Bauch und Brust
    const t = Math.min(1, Math.max(0, (p[1] - 876) / 190)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const R = (l) => l.map(rumpf);
  const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  /** Koordinaten an einem Glied: t entlang (0..1), q quer (positiv = Außenseite der Körperhälfte s) */
  const entlang = (p, q, s) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return (t, w, e) => [p[0] + u[0] * l * t - u[1] * s * w, p[1] + u[1] * l * t + u[0] * s * w, e];
  };
  const hell = (ref, p, w = 2.2, o = {}) => T.linie(p, w, F.anzugL, { ref, a: 0.5, e: 0.5, ...o });   // helle Naht auf dunklem Stoff

  // ---------- Schuh und Hosenbein ----------
  function schuh(s) {
    const X = s > 0 ? 'L' : 'R', f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const r = T.form([kurve([[-30, 32], [26, 32], [36, -2], [60, -19], [90, -27], [108, -39], [115, -54], [110, -70, 1], [-38, -70, 1], [-43, -46], [-37, -8]].map(fp))], C.schuh, { d: 10, kontur: 6.5 });
    T.clip(r, [[-60, -60], [130, -60], [130, -90], [-60, -90]].map(fp), F.sohle);                       // Sohle
    T.clip(r, [[-60, -60], [-6, -60], [-6, -90], [-60, -90]].map(fp), 0x1a1418);                        // Absatz
    T.linie([[-40, -59], [112, -59]].map(fp), 2.4, F.schuhH, { ref: r, a: 0.8, e: 0.8 });
    T.linie([[60, -20], [70, -38], [66, -58]].map(fp), 2.4, F.anzugL, { ref: r });                      // Kappennaht
    for (const [u, v] of [[26, -6], [36, -14], [46, -20]]) T.linie([[u - 8, v - 7], [u + 5, v + 6]].map(fp), 2.2, F.anzugL, { ref: r });   // Schnürung
    T.linie([[78, -31], [94, -39], [103, -48]].map(fp), 5, F.schuhH, { ref: r });                       // Glanz auf der Spitze
    T.linie([[-33, -14], [-36, -40]].map(fp), 3.4, F.schuhH, { ref: r });
  }
  function hosenbein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X].p;
    const O = entlang(h, k, s), Q = entlang(k, f, s), e = Q(0.84, 0);
    const bn = rohr([h, k, [e[0], e[1]]], [[0, 57], [0.25, 50], [0.5, 40], [0.56, 39], [0.75, 36], [1, 33]], 28, 0.22);
    const r = T.form([...bn.polys, kurve([Q(0.8, 33, 1), Q(1.0, 36, 1), Q(1.014, 0), Q(1.0, -36, 1), Q(0.8, -33, 1)])], C.anzug, { d: 17 });
    hell(r, [O(0.12, 3), O(0.5, 1), O(0.92, 0)], 2.2, { a: 0.2, e: 0.6 }); hell(r, [Q(0.06, 0), Q(0.5, 0), Q(0.96, 0)], 2.2, { a: 0.6, e: 0.6 });   // Bügelfalte
    T.falte(r, [O(0.9, -34), O(0.96, -10), O(0.99, 16)], 11, C.anzug); T.falte(r, [Q(0.05, 30), Q(0.09, 8), Q(0.07, -12)], 9, C.anzug);              // Knie
    T.falte(r, [O(0.16, -44), O(0.26, -22), O(0.3, 2)], 11, C.anzug); T.falte(r, [O(0.5, 42), O(0.56, 24), O(0.56, 8)], 9, C.anzug);
    T.falte(r, [Q(0.84, -30), Q(0.89, -8), Q(0.87, 16)], 10, C.anzug); T.falte(r, [Q(0.93, 30), Q(0.95, 12), Q(0.94, -4)], 8, C.anzug);             // Stauchfalten über dem Schuh
    hell(r, [Q(0.975, 35), Q(0.988, 0), Q(0.975, -35)], 2.2, { a: 0.9, e: 0.9 });                     // Saumnaht
    T.linie([O(0.2, -s * 38), O(0.45, -s * 33), O(0.7, -s * 29)], 5.5, F.anzugH, { ref: r });          // Licht von links
    T.linie([Q(0.2, -s * 27), Q(0.5, -s * 25)], 4.5, F.anzugH, { ref: r });
  }

  // ---------- Hand ----------
  const handLage = (X) => {
    const s = X === 'L' ? 1 : -1, w = W['hand_' + X], g = 1.06 * Z.handGr[X], m = -s * Z.daumen[X];
    const P = ([u, v, e]) => { const q = dreh([u * m * g, -v * g], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    return { P, g, w, el: (p, a, b = a) => { const q = P(p); return ellipse(q[0], q[1], a * g, b * g, w.a); } };
  };
  const teil = (pl) => T.form(pl, C.haut, { kontur: 4.6, d: 5.5, schraff: false });
  function hand(X) {
    const { P, g, el } = handLage(X), c = Z.handBiegung[X];
    const H = HAND[Z.hand[X]] ?? HAND.locker, faust = Z.hand[X] === 'faust', fi = H.f.map((f) => f.map(([a, b], j) => [a + c * j * j * 2.2, b]));
    const ref = T.form([kurve(H.fl.map(P))], C.haut, { d: 12 });
    for (const i of [3, 2, 1, 0]) {
      const f = fi[i], q = f.map(P), r = FR[i] * g, [bx, by] = f[0];
      const fr = teil([0, 1, 2].slice(0, faust ? 2 : 3).map((j) => kapsel(q[j], q[j + 1], r * (1 - 0.06 * j), r * (0.95 - 0.06 * j))));
      if (faust) T.linie([[bx - 6, by + 5], [bx, by + 9], [bx + 6, by + 5]].map(P), 2.6, F.hautL, { ref: fr });
      else {
        for (const j of [1, 2]) T.linie([[f[j][0] - 5, f[j][1] - 1], [f[j][0], f[j][1] + 1.5], [f[j][0] + 5, f[j][1] - 1]].map(P), 2.2, F.hautL, { ref: fr });
        T.clip(fr, el([f[3][0], f[3][1] + 1], 4.6, 6), F.nagel);
      }
      T.clip(ref, el([bx, by - 4], 10.5, 8), F.haut);                                                // Fingeransatz in den Handrücken einbinden
      if (!faust) T.linie([[bx - 5, by - 2], [bx, by + 1], [bx + 5, by - 2]].map(P), 2.4, F.hautL);
      if (!faust && i) T.linie([[bx * 0.55, 22], [bx * 0.85, 40]].map(P), 2, F.hautL);
    }
    const d = H.d.map(P), dr = teil([kapsel(d[0], d[1], 12 * g, 10.5 * g), kapsel(d[1], d[2], 10.5 * g, 9 * g)]);
    T.clip(ref, el([H.d[0][0] - 5, H.d[0][1] + 1], 13), F.haut);
    T.linie([[H.d[1][0] - 7, H.d[1][1] - 2], [H.d[1][0], H.d[1][1] + 1], [H.d[1][0] + 7, H.d[1][1] - 2]].map(P), 2.2, F.hautL, { ref: dr });
  }
  /** Hand in der Hosentasche: nur der Handansatz ist zu sehen, die Finger stecken im Stoff, der Daumen liegt außen auf der Hose. */
  const taschenAnsatz = (X) => { const { P } = handLage(X); T.form([kurve([[-20, -10, 1], [-25, 10], [-27, 27, 1], [27, 27, 1], [25, 8], [20, -10, 1]].map(P))], C.haut, { d: 9, kontur: 6 }); };
  /** Beule der Hand im Stoff: wird VOR Hose und Beinen gezeichnet, nur der Teil außerhalb der Hüfte bleibt sichtbar. */
  const taschenBeule = (X) => { const { P } = handLage(X); T.form([kurve([[-23, 22, 1], [33, 22, 1], [38, 56], [28, 90], [2, 98], [-20, 80], [-26, 50]].map(P))], C.anzug, { d: 10 }); };
  function taschenRand(X) {
    const { P, g, el } = handLage(X);
    T.linie([[-33, 30], [-2, 27], [33, 29]].map(P), 6, TINTE, { a: 0.5, e: 0.5 });                    // Tascheneingriff
    T.linie([[-30, 38], [-2, 35], [30, 37]].map(P), 2.2, F.anzugL, { a: 0.4, e: 0.4 });
    const dp = [[19, 10], [37, 28], [41, 52]], d = dp.map(P), dr = teil([kapsel(d[0], d[1], 11.5 * g, 10.2 * g), kapsel(d[1], d[2], 10.2 * g, 8.8 * g)]);
    T.linie([[dp[1][0] - 7, dp[1][1] - 2], [dp[1][0], dp[1][1] + 1], [dp[1][0] + 7, dp[1][1] - 2]].map(P), 2.2, F.hautL, { ref: dr });
    T.clip(dr, el([dp[2][0], dp[2][1] + 2], 5, 6.4), F.nagel);
  }

  // ---------- Arm: Sakkoärmel, Hemdmanschette, Hand ----------
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    const tasche = Z.hand[X] === 'tasche';
    if (tasche) taschenAnsatz(X); else hand(X);
    const m = T.form([kurve([U(0.9, 24, 1), U(1.035, 23, 1), U(1.035, -23, 1), U(0.9, -24, 1)])], C.hemd, { d: 6, kontur: 5, schraff: false });   // Manschette schaut heraus
    T.linie([U(1.0, 22), U(1.005, 0), U(1.0, -22)], 2, F.hemdL, { ref: m, a: 0.9, e: 0.9 });
    const en = U(0.82, 0), b = rohr([a, e, [en[0], en[1]]], [[0, 31], [0.1, 36], [0.3, 35], [0.5, 31], [0.57, 30], [0.72, 31], [1, 27]], 28, 0.3);
    const r = T.form([...b.polys, kurve([U(0.78, 27, 1), U(0.965, 28, 1), U(0.977, 0), U(0.965, -28, 1), U(0.78, -27, 1)])], C.anzug, { d: 14 });
    T.falte(r, [O(0.88, -26), O(0.95, -6), O(0.97, 14)], 10, C.anzug); T.falte(r, [U(0.05, 26), U(0.1, 6), U(0.08, -12)], 9, C.anzug);     // Ellbogen
    T.falte(r, [O(0.3, 30), O(0.4, 12), O(0.42, -4)], 9, C.anzug); T.falte(r, [U(0.5, -24), U(0.6, -8), U(0.62, 6)], 8, C.anzug);
    hell(r, [O(0.5, -26), O(0.64, -17), O(0.78, -22)], 2);                                             // Bizeps zeichnet sich im Stoff ab
    hell(r, [U(0.935, 28), U(0.945, 0), U(0.935, -28)], 2.2, { a: 0.9, e: 0.9 });                      // Ärmelsaum
    hell(r, [U(0.2, 28), U(0.6, 26), U(0.92, 24)], 1.8, { a: 0.3, e: 0.8 });                           // Ärmelnaht außen
    for (const t of [0.85, 0.9]) { const p = U(t, 18); T.clip(r, ellipse(p[0], p[1], 4, 4), F.knopf); T.clip(r, ellipse(p[0] - 1, p[1] + 1, 1.4, 1.4), 0xfff0a0); }   // Ärmelknöpfe
    T.linie([O(0.14, -s * 25), O(0.36, -s * 25), O(0.6, -s * 20)], 5, F.anzugH, { ref: r });           // Licht von links
    if (tasche) taschenRand(X);
    schulterStueck(s);
  }
  /** Schulter: Fläche ohne Kontur über dem Ärmelansatz, damit der Ärmel ohne Strich in die Schulter übergeht. */
  function schulterStueck(s) {
    T.flaeche([kurve(R([[s * 82, 1206, 1], [s * 112, 1195], [s * 138, 1177], [s * 146, 1150], [s * 132, 1120, 1], [s * 100, 1136, 1]]))], { farbe: F.anzug, kontur: 0 });
    T.linie(R([[s * 126, 1150], [s * 116, 1132], [s * 112, 1118]]), 6, F.anzugS, { a: 0.1, e: 0.4 });     // Achselfalte
  }

  // ---------- Rumpf: Hose oben, Hals, Hemd, Krawatte, Zweireiher ----------
  const BUND = [[-98, 900, 1], [98, 900, 1], [104, 840], [106, 800], [60, 770], [14, 748], [0, 744], [-14, 748], [-60, 770], [-106, 800], [-104, 840]];
  const hosenBund = () => T.flaeche([kurve(R(BUND))], { farbe: F.anzug });
  function hosenVorn() {
    const r = T.flaeche([kurve(R(BUND))], { farbe: F.anzug, kontur: 0 });
    T.linie(R([[2, 806], [4, 772], [1, 746]]), 4, F.anzugD, { ref: r, a: 0.8, e: 0.4 }); hell(r, R([[9, 804], [10, 776], [5, 752]]), 2);   // Hosenschlitz
    for (const s of [-1, 1]) T.falte(r, R(sp([[70, 790], [48, 776], [22, 768]], s)), 9, C.anzug);
  }
  function hals() {
    const r = T.form([kurve(R([[-33, 1300], [33, 1300], [36, 1252], [44, 1222], [-44, 1222], [-36, 1252]]))], C.haut, { d: 12 }), k = W.kopf;
    const ks = kurve([[-84, 60], [-70, 6], [-40, -30], [0, -44], [44, -36], [82, 0], [92, 60]]).map(([u, v]) => { const q = dreh([u * 0.82, v * 0.82], k.a); return [k.p[0] + q[0] + 2, k.p[1] + q[1] + 12]; });
    T.clip(r, ks, F.hautS); T.clip(r, ks.map(([u, v]) => [u, v + 10]), 0x3a1a18, { muster: 2 }); T.clip(r, ks.map(([u, v]) => [u, v + 20]), F.hautS);   // Kinnschatten
    for (const s of [-1, 1]) T.linie(R(sp([[26, 1270], [19, 1252], [9, 1240]], s)), 2.6, F.hautL, { ref: r });
  }
  function hemd() {
    const r = T.form([kurve(R([[-46, 1240, 1], [46, 1240, 1], [34, 1110], [0, 1036, 1], [-34, 1110]]))], C.hemd, { d: 9, kontur: 5 });
    for (let u = -40; u <= 40; u += 10) T.linie(R([[u, 1240], [u * 0.92, 1140], [u * 0.8, 1044]]), 1.7, F.streifen, { ref: r, a: 1, e: 1 });   // Nadelstreifen
    const k = T.form([kurve(R([[-9, 1200, 1], [9, 1200, 1], [14, 1118], [0, 1058, 1], [-14, 1118]]))], C.krawatte, { d: 5, kontur: 4, schraff: false });
    T.linie(R([[-4, 1194], [-7, 1124], [-3, 1080]]), 2.4, F.anzugL, { ref: k });
    const n = T.form([kurve(R([[-13, 1226, 1], [13, 1226, 1], [9, 1198, 1], [-9, 1198, 1]]))], C.krawatte, { d: 4, kontur: 4, schraff: false });
    T.linie(R([[-7, 1221], [-4, 1204]]), 2.2, F.anzugL, { ref: n });
  }
  function jacke() {
    const at = Z.atem * 4, h = [[46, 1228, 1], [74, 1215], [112, 1199], [142, 1180], [151, 1136], [146 + at, 1080], [128 + at * 0.6, 1000], [120, 930], [124, 860], [132, 802, 1]];
    const r = T.form([kurve(R([...h, [60, 796], [0, 792], [-60, 796], ...sp(h, -1).reverse(), [0, 1048, 1]]))], C.anzug, { d: 19 });
    const fa = (q, w) => T.falte(r, R(q), w, C.anzug);
    T.linie(R([[0, 1046], [15, 960], [25, 872], [31, 796]]), 4, F.anzugD, { ref: r, a: 0.9, e: 0.9 }); hell(r, R([[5, 1040], [20, 960], [30, 872], [36, 798]]), 2.2, { a: 0.3, e: 0.9 });   // Schließkante, links über rechts
    for (const s of [-1, 1]) {
      fa(sp([[142, 1118], [124, 1094], [112, 1068]], s), 10); fa(sp([[126, 1012], [106, 990], [98, 962]], s), 11); fa(sp([[122, 960], [108, 944]], s), 8);   // Achsel, Taille
      hell(r, R(sp([[124, 852], [94, 848], [64, 850]], s)), 2.2, { a: 0.8, e: 0.8 }); hell(r, R(sp([[124, 852], [123, 832], [66, 830], [64, 850]], s)), 1.8, { a: 0.8, e: 0.8 });   // Taschenklappe
      hell(r, R(sp([[128, 810], [70, 805], [34, 802]], s)), 2, { a: 0.8, e: 0.6 });                   // Saumnaht
      hell(r, R(sp([[112, 1120], [96, 1094], [66, 1084]], s)), 1.8, { a: 0.2, e: 0.2 });               // Brust zeichnet sich im Stoff ab
    }
    fa([[56, 936], [78, 946], [98, 964]], 7); fa([[-32, 936], [-56, 944], [-74, 960]], 7);             // Zug an den Knöpfen
    hell(r, R([[66, 1106], [90, 1109], [112, 1106]]), 2.2, { a: 0.8, e: 0.8 });                        // Brusttasche
    T.linie(R([[-128, 1150], [-134, 1096], [-126, 1040]]), 6, F.anzugH, { ref: r }); T.linie(R([[-108, 930], [-110, 880], [-116, 836]]), 5, F.anzugH, { ref: r });   // Licht von links
    for (const v of [1010, 936, 862]) for (const u of [-32, 56]) {                                     // Goldknöpfe 2 × 3
      const p = rumpf([u + (1010 - v) * 0.04, v]), k = T.form([ellipse(p[0], p[1], 10.5, 11)], C.knopf, { d: 4, kontur: 3.6, schraff: false });
      T.clip(k, ellipse(p[0] - 3, p[1] + 3.4, 2.8, 2.8), 0xfff3c0); for (const q of [-2, 3]) T.clip(k, ellipse(p[0] + q, p[1] - 1, 1.3, 1.3), 0x6a4410);
    }
    if (REGEN) for (const [a, b, w] of [[-98, 1160, 90], [60, 1040, 120], [-52, 900, 90], [90, 840, 70]]) { T.linie(R([[a, b], [a + 8, b - w * 0.5], [a + 4, b - w]]), 3.2, F.anzugH, { ref: r, a: 0.5, e: 0.2 }); const p = rumpf([a + 8, b - w * 0.5]); T.clip(T.flaeche([ellipse(p[0], p[1], 5, 7)], { farbe: F.tropfen, kontur: 1.6 }), ellipse(p[0] - 1.5, p[1] + 2, 1.5, 2), 0xffffff); }
    for (const s of [-1, 1]) {                                                                         // spitze Revers, darüber der Hemdkragen
      const rv = T.form([kurve(R(sp([[46, 1230, 1], [82, 1213], [96, 1162, 1], [77, 1148, 1], [91, 1135, 1], [52, 1092], [2, 1048, 1], [25, 1142]], s)))], C.anzug, { d: 8, kontur: 4.6 });
      hell(rv, R(sp([[83, 1134], [48, 1097], [10, 1062]], s)), 2, { a: 0.6, e: 0.3 }); hell(rv, R(sp([[90, 1162], [76, 1152], [86, 1140]], s)), 1.8);
      const kr = T.form([kurve(R(sp([[12, 1247, 1], [40, 1241], [49, 1219, 1], [28, 1196, 1], [8, 1221]], s)))], C.hemd, { d: 6, kontur: 4.6, schraff: false });
      T.linie(R(sp([[17, 1243], [12, 1223], [27, 1201]], s)), 2, F.hemdL, { ref: kr });
    }
    if (HOCH) rose();
  }

  // ---------- Kopf ----------
  const KG = 0.97;                                                                                     // Kopfgröße
  let P, G, H, si;                                                                                     // P fest am Kopf, G auf der Gesichtskugel (Drehung), H Haar
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    const P0 = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; }, M = NACH ? -1 : 1;     // nach2: Kopf gespiegelt (Haarvorhang rechts)
    P = ([u, v, e]) => P0([M * u, v, e]);
    G = ([u, v, e], vor = 0) => P0([M * (u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 82 + vor) * si * 0.9), v, e]);
    H = ([u, v, e]) => P0([M * (u + si * 16), v, e]);
  }
  const wehen = (l) => l.map(([u, v, e]) => (e && v < 110 ? [u + Z.wind * 12, v + Z.windY * 8, e] : [u, v, e]));   // Spitzen gehen mit dem Wind
  function kopfHinten() {                                                                              // Nackenhaar: Strähnen hinter dem Kiefer
    const l = wehen([[-60, 150], [-96, 150], [-100, 90], [-95, 34, 1], [-84, 64, 1], [-70, 38, 1], [-56, 86], [56, 86], [70, 38, 1], [84, 64, 1], [95, 34, 1], [100, 90], [96, 150], [60, 150]]);
    const r = T.form([kurve(l.map(([u, v, e]) => H([u - si * 24, v, e])))], C.haar, { kontur: 6, d: 9, schraff: false });
    T.clip(r, kurve([[-110, 160, 1], [110, 160, 1], [110, 96], [0, 80], [-110, 96]].map(H)), F.haarS);     // liegt im Schatten des Kopfes
    for (const s of [-1, 1]) T.linie([[s * 90, 96], [s * 90, 50]].map(H), 2.4, F.haarL, { ref: r });
  }
  const VORN = [[-94, 44, 1], [-100, 70], [-104, 110], [-102, 160], [-90, 206], [-62, 236], [-20, 247], [20, 246], [58, 236], [88, 208], [102, 160], [104, 110], [100, 74],
    [94, 46, 1], [84, 78, 1], [76, 40, 1], [64, 76, 1], [54, 46, 1], [40, 86, 1], [28, 66, 1], [16, 104], [4, 150], [-10, 190], [-28, 216, 1],
    [-46, 204], [-64, 180], [-74, 146], [-74, 100], [-80, 52, 1], [-86, 80, 1]];
  function kopfVorn() {
    const M0 = MUND[Z.mund] ?? MUND.laecheln, kf = Z.mundAuf * 12 + (M0.kiefer ?? 0);
    const um = [[0, -2 - kf], [20, 2 - kf * 0.95], [44, 22 - kf * 0.6], [64, 54], [76, 96], [80, 140], [76, 190], [50, 222], [0, 230]];
    const r = T.form([kurve([...um, ...sp(um.slice(1, -1), -1).reverse()].map(([u, v]) => P([u + si * (v < 70 ? 18 : 8), v])))], C.haut, { d: 14 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    const haar = kurve(wehen(VORN).map(H));
    T.clip(r, haar.map(([u, v]) => [u + 9, v - 13]), F.hautS);                                         // Schatten der Haare auf Stirn und Wange
    l([[-60, 50], [-52, 32], [-38, 16]], 2.6, F.hautL); l([[-66, 92], [-60, 80], [-50, 74]], 2.2, F.hautL);   // Kieferkante, Wangenknochen
    if (Z.rot > 0) for (const i of [0, 1, 2]) l([[-62 + i * 9, 76], [-56 + i * 9, 88]], 3, F.rot);     // rote Wange
    auge();
    T.linie([[0, 114], [7, 96], [13, 80], [6, 72], [-3, 74]].map((p) => G(p, 8)), 4.2, TINTE, { ref: r, a: 0.1, e: 0.3 });   // spitze Nase, Linie nach Bild rechts
    l([[-8, 74], [-4, 72]], 2.4, F.hautL);
    mundZeichnen(l);
    if (NACH) {                                                                                         // Kinnbart (Ziegenbart) unter dem Mund
      const bt = T.form([kurve([[-30, 30], [-28, 12], [-18, -3], [0, -9], [18, -3], [28, 12], [30, 30], [18, 24], [8, 27], [0, 22], [-8, 27], [-18, 24]].map((p) => G(p)))], { h: 0xd8b445, s: 0xa8832a, r: 0xc29a34, l: F.haarL, g: F.haarH }, { d: 4, kontur: 4, schraff: false });
      for (const [a, b] of [[-18, 14], [-6, 10], [6, 10], [18, 14]]) T.linie([G([a, 26]), G([a * 0.8, b - 6])], 2, F.haarL, { ref: bt, a: 0.9, e: 0.9 });
    }
    const hr = T.form([haar], C.haar, { kontur: 5, d: 10, schraff: false });
    const hl = (q, w, f = F.haarL) => T.linie(wehen(q).map(H), w, f, { ref: hr });
    hl([[-26, 214], [8, 232], [50, 222], [80, 190]], 2.6); hl([[-10, 190], [30, 206], [66, 176], [84, 120], [84, 78, 1]], 2.6); hl([[16, 150], [44, 150], [62, 110], [64, 76, 1]], 2.4);   // Strähnen des Vorhangs
    hl([[14, 110], [34, 110], [40, 86, 1]], 2.2); hl([[92, 170], [96, 110], [94, 46, 1]], 2.2);
    hl([[-30, 218], [-62, 214], [-86, 176], [-92, 110]], 2.6); hl([[-52, 202], [-76, 170], [-82, 110], [-86, 80, 1]], 2.2);
    hl([[-6, 236], [32, 236], [62, 222]], 8, F.haarH); hl([[72, 196], [88, 160], [92, 128]], 6, F.haarH); hl([[-70, 222], [-90, 192], [-96, 160]], 7, F.haarH);   // Glanz
    braue();
    if (REGEN) nass();
    if (Z.zigarette > 0) zigarette();
    for (let i = 0; i < 3 && Z.herzen > 0; i++) {                                                      // schwebende Herzen (verliebt)
      const [u, v, g] = [[122, 252, 22], [156, 196, 15], [-130, 244, 13]][i], p = P([u, v + 6 * Math.sin(Z.rauchZeit + i * 2)]);
      const hz = T.flaeche([herz(p[0], p[1], g * Z.herzen)], { farbe: F.herz, kontur: 4 }); T.clip(hz, ellipse(p[0] - g * 0.45, p[1] + g * 0.4, g * 0.2, g * 0.16), 0xffffff);
    }
  }
  /** Regen: Haarsträhnen kleben im Gesicht, Tropfen an Haar und Kinn. */
  function nass() {
    const sn = [[[-14, 214], [-26, 176], [-33, 146], [-35, 130]], [[34, 220], [28, 180], [20, 150], [18, 132]], [[70, 200], [66, 160], [58, 132]], [[-52, 200], [-58, 160], [-60, 132]]];
    for (const q of sn) T.linie(q.map((p) => G(p)), 7, F.haar, { a: 0.9, e: 0.15, n: 6 }), T.linie(q.map(([u, v]) => G([u + 3, v - 2])), 2.2, F.haarL, { a: 0.8, e: 0.1 });
    for (const [u, v, r] of [[-35, 128, 6], [18, 130, 5], [58, 130, 5.5], [92, 170, 5], [-90, 120, 5], [-60, 60, 4], [60, 70, 4]]) { const p = G([u, v]), t = T.flaeche([ellipse(p[0], p[1], r * 0.8, r * 1.2)], { farbe: F.tropfen, kontur: 2.2 }); T.clip(t, ellipse(p[0] - r * 0.25, p[1] + r * 0.3, r * 0.22, r * 0.3), 0xffffff); }
    const k = G([0, -4]), kt = T.flaeche([kurve([[k[0] - 8, k[1] + 2], [k[0] + 8, k[1] + 2], [k[0] + 6, k[1] - 22], [k[0], k[1] - 36], [k[0] - 6, k[1] - 22]])], { farbe: F.tropfen, kontur: 2.6 });
    T.linie([[k[0] - 2, k[1] - 4], [k[0] - 2, k[1] - 22]], 2.4, 0xffffff, { ref: kt });
  }
  /** Rose am Revers (Hochzeit). */
  function rose() {
    const p = rumpf([86, 1100]), bl = T.form([kurve([[p[0] - 4, p[1] - 6], [p[0] + 22, p[1] - 36], [p[0] + 40, p[1] - 14], [p[0] + 14, p[1] - 2]])], { h: F.blatt, s: 0x25521f, r: 0x2f6a2c, l: 0x14300f, g: 0x7ac074 }, { d: 3, kontur: 3.6, schraff: false });
    void bl;
    const r = T.form([ellipse(p[0], p[1], 20, 18)], C.rose, { d: 6, kontur: 4, schraff: false });
    for (const [a, b, c2] of [[6, 5, 0], [12, 10, 2], [6, 12, 4]]) T.linie(Array.from({ length: 10 }, (_, i) => { const t = i / 9 * 4.2 + c2; return [p[0] + Math.cos(t) * (a - i * 0.5), p[1] + Math.sin(t) * (b - i * 0.5)]; }), 2.2, 0x4d0a14, { ref: r, a: 0.9, e: 0.9 });
  }
  /** Korb mit Bento (Regen): hängt am Henkel in der Faust. */
  function korbZeichnen() {
    const X = Z.korb, { P } = handLage(X), f = P([0, 34]), hx = f[0], ty = f[1] - 70;
    const bx = (u, v) => [hx + u, ty + v];
    const box = T.form([kurve([bx(-62, 6), bx(34, -6), bx(40, 38), bx(-56, 50)])], C.lack, { d: 4, kontur: 4.4, schraff: false });
    T.linie([bx(-54, 14), bx(30, 4)], 4, 0xf0726a, { ref: box }); T.linie([bx(-52, 30), bx(34, 22)], 2.4, 0xd9a82c, { ref: box, a: 1, e: 1 });
    const reis = T.form([kurve([bx(40, 8), bx(78, 18), bx(56, 58), bx(30, 40)])], { h: F.reis, s: 0xd2d6de, r: 0xe8eaf0, l: 0x7d8398, g: 0xffffff }, { d: 3, kontur: 4, schraff: false });
    T.linie([bx(44, 34), bx(58, 52)], 8, F.nori, { ref: reis, a: 1, e: 1 });
    const b = T.form([kurve([bx(-100, 0, 1), bx(100, 0, 1), bx(90, -64), bx(76, -122), bx(-76, -122), bx(-90, -64)])], C.korb, { d: 10, kontur: 5.4 });
    for (let v = -22; v > -118; v -= 20) T.linie([bx(-100 + (-v) * 0.12, v), bx(0, v + 4), bx(100 - (-v) * 0.12, v)], 2.4, F.korbL, { ref: b, a: 0.9, e: 0.9 });
    for (let u = -86; u <= 86; u += 20) T.linie([bx(u, 0), bx(u * 0.82, -122)], 2, F.korbL, { ref: b, a: 0.6, e: 0.6 });
    T.linie([bx(-96, -4), bx(96, -4)], 8, F.korbH, { ref: b, a: 1, e: 1 }); T.linie([bx(-80, -94), bx(-70, -60)], 5, F.korbH, { ref: b });
    const hd = T.linie([bx(-98, -2), bx(-78, 62), bx(0, 100), bx(78, 62), bx(98, -2)], 9, F.korbS, { a: 1, e: 1 }); void hd;
    T.linie([bx(-98, -2), bx(-78, 62), bx(0, 100), bx(78, 62), bx(98, -2)], 3, F.korbH, { a: 1, e: 1 });
  }
  const AX = -36, AY = 112;                                                                            // sichtbares rechtes Auge (Bild links)
  function braue() {                                                                                   // dünn, dunkel, außen nach oben eingekringelt
    const { hoch, zorn } = Z.braue, h = hoch * 9, b = (u, v, k) => G([u, v + h - zorn * 10 * k]);
    T.linie([b(-8, 141, 1), b(-27, 149, 0.6), b(-47, 153, 0.3), b(-62, 157, 0.1), b(-74, 166, 0), b(-79, 181, 0), b(-71, 193, 0), b(-58, 193, 0), b(-50, 182, 0), b(-54, 171, 0), b(-63, 169, 0), b(-67, 177, 0)],
      7, F.braue, { a: 0.55, e: 0.45, n: 8 });
  }
  function auge() {
    const s = -1, cx = AX, cy = AY, off = Math.max(0, Math.min(1.15, Z.lid * Z.lidGes)), { zorn } = Z.braue, g = (q) => q.map((p) => G(p));
    if (Z.auge === 'herz') {
      const hz = T.flaeche([g(herz(cx, cy, 27))], { farbe: F.herz, kontur: 4.4 });
      T.clip(hz, g(ellipse(cx - 11, cy + 10, 6, 4.4, 0.5)), 0xffffff); T.clip(hz, g(herz(cx + 3, cy - 4, 13)), 0xb81e4e, { alpha: 0.35 });
      return;
    }
    if (Z.auge === 'bogen' || off < 0.08) {                                                           // lachend zu (Bogen hoch) oder Blinzeln (Bogen runter)
      const k = Z.auge === 'bogen' ? 13 : -8, y0 = Z.auge === 'bogen' ? cy - 4 : cy - 7;
      T.linie(g([[cx - 25, y0], [cx - 14, y0 + k * 0.8], [cx, y0 + k], [cx + 14, y0 + k * 0.8], [cx + 25, y0]]), 6.2, TINTE, { a: 0.35, e: 0.35 });
      return;
    }
    const rx = 25, ry = 19 * (Z.auge === 'weit' ? 1.22 : 1), ps = [];
    for (let i = 0; i < 40; i++) {                                                                    // schmale Ellipse, oben vom Lid beschnitten; Wut zieht das Lid innen herunter
      const a = i / 40 * Math.PI * 2, u = cx + rx * Math.cos(a), innen = (cx - u) * s / rx;           // +1 = Nasenseite
      const lid = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (6 + 8 * innen) : 0) - (zorn < 0 ? -zorn * 7 * Math.max(0, -innen) : 0);
      ps.push([u, Math.min(cy + ry * Math.sin(a), Math.max(cy - ry + 3, off >= 1 && !zorn ? 1e4 : lid))]);
    }
    const r = T.flaeche([g(ps)], { farbe: 0xfffdf8, kontur: 3.6 });
    T.clip(r, kurve(g([[cx - 32, cy + 40, 1], [cx + 32, cy + 40, 1], [cx + 28, cy + 9], [cx, cy + 12], [cx - 28, cy + 9]])), 0xcfd3e4);   // Lidschatten im Weiß
    const px = cx + Z.blick[0] * 12, pr = 8.2 * Z.pupille, lidP = cy - ry + 2 * ry * Math.min(1, off) - (zorn > 0 ? zorn * (6 + 8 * Math.max(0, (cx - px) * s / rx)) : 0), py = Math.min(cy - 1 + Z.blick[1] * 9, lidP - pr * 0.45);   // die Pupille rutscht nie unter das Lid (sonst weiße Augen)
    T.clip(r, g(ellipse(px, py, pr, pr * 1.06)), TINTE); T.clip(r, g(ellipse(px - pr * 0.32, py + pr * 0.36, pr * 0.27, pr * 0.27)), 0xffffff);
    T.linie(g(ps.filter((_, i) => i <= 20 && i % 4 === 0)), 7, TINTE, { a: 0.3, e: 0.3 });             // kräftiger Lidstrich
    T.linie(g([[cx - 20, cy - ry - 3], [cx - 4, cy - ry - 6], [cx + 12, cy - ry - 4]]), 2.2, F.hautL); // Unterlid
    if (Z.traenen > 0) {
      const n = 92 * Z.traenen, t = T.flaeche([kurve(g([[cx - 8, cy - 16], [cx + 8, cy - 16], [cx + 10, cy - n * 0.65], [cx + 6, cy - n], [cx - 6, cy - n], [cx - 10, cy - n * 0.65]]))], { farbe: 0xbfe4fb, kontur: 3 });
      T.linie(g([[cx - 3, cy - 24], [cx - 4, cy - n * 0.85]]), 3.4, 0xffffff, { ref: t });
    }
  }
  function mundZeichnen(l) {
    let M = MUND[Z.mund] ?? MUND.laecheln; const m = Z.mundAuf, strich = !!M.linie;
    const lippe = () => l([[-8, 27 - m * 18], [2, 25 - m * 18], [11, 28 - m * 18]], 2.6, F.hautL);
    if (strich) {
      if (m < 0.06) { l(M.linie, 4.8); if (Z.mund === 'laecheln') l([[27, 58], [34, 52], [34, 45]], 3.2); lippe(); return; }
      M = MUND.klein;
    }
    const o = M.o, u = M.u.map(([a, b, e]) => [a * (strich ? 0.8 + 0.4 * m : 1), b - m * 20, e]), offen = M.zahn === 'ganz' && m > 0.12;
    const r = T.flaeche([kurve([...o, ...u]).map((p) => G(p))], { farbe: M.zahn === 'ganz' && !offen ? F.zahn : F.mund, kontur: 4.2 });
    const uy = Math.min(...u.map((p) => p[1])), oy = o[Math.floor(o.length / 2)][1], b = Math.abs(o[0][0]), c = (p, f) => T.clip(r, kurve(p).map((q) => G(q)), f);
    if (M.zahn === 'ganz' && !offen) {
      const mi = (x) => (oy + uy) / 2 + (o[0][1] - oy) * (x / b) ** 2 * 0.62;
      T.linie([-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((t) => G([t * b, mi(t * b)])), 2.8, 0x8d8a96, { ref: r, a: 0.7, e: 0.7 });
      for (const t of [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78]) T.linie([G([t * b, oy + 16]), G([t * b * 0.94, uy - 5])], 2, 0xaaa7b2, { ref: r, a: 0.8, e: 0.8 });
    } else {
      c([[-22, uy - 14], [0, uy + 11 + m * 5], [22, uy - 14], [0, uy - 26]], F.zunge);
      if (M.zahn) c([...o.map(([x0, v]) => [x0, v + 12]), [b, o[0][1] - 8], [b * 0.55, oy - 11], [0, oy - 14], [-b * 0.55, oy - 11], [-b, o[0][1] - 8]], F.zahn);
    }
    if (Z.mund === 'lachen' || Z.mund === 'verliebt') for (const s of [-1, 1]) l([[s * (b + 4), 64], [s * (b + 10), 57], [s * (b + 10), 48]], 3.4);   // Lachfalten
    else lippe();
  }
  function zigarette() {                                                                               // im rechten Mundwinkel (Bild links), Filter im Mund, Glut und Asche an der Spitze
    const M0 = MUND[Z.mund] ?? MUND.laecheln, strich = !!M0.linie && Z.mundAuf < 0.06, M = M0.linie ? MUND.klein : M0;
    const z = strich ? [M0.linie[0][0] + 6, M0.linie[0][1]] : [M.o[0][0] + 7, M.o[0][1] - 5 - Z.mundAuf * 6];
    const a = G(z), b = G([z[0] - 72 * Math.cos(Z.zigW), z[1] - 72 * Math.sin(Z.zigW)]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const at = (t, q) => [a[0] + d[0] * t - d[1] * q, a[1] + d[1] * t + d[0] * q], band = (t0, t1) => [at(t0, 9), at(t1, 9), at(t1, -9), at(t0, -9)];
    const r = T.form([[at(-3, 5.6), at(L, 5.6), at(L, -5.6), at(-3, -5.6)]], C.zig, { d: 4, kontur: 4, schraff: false });
    T.clip(r, band(-6, 22), F.filter); T.clip(r, band(22, 24.4), 0xa87838); T.clip(r, band(L - 13, L + 3), F.asche); T.clip(r, band(L - 5, L + 3), F.glut);
    if (Z.rauch <= 0) return;
    const sp0 = at(L + 3, 0), fa = (dx, ph) => Array.from({ length: 14 }, (_, i) => [sp0[0] - 3 + dx * (i / 13) - i * 2.1 + 9 * Math.sin(i * 0.72 + Z.rauchZeit + ph) * (i / 13) + Z.wind * i * 3, sp0[1] + 5 + i * 12]);
    T.linie(fa(0, 0), 6, F.rauch, { alpha: 0.62 * Z.rauch, a: 0.5, e: 0.05, n: 5 }); T.linie(fa(12, 0.9), 3.4, F.rauch, { alpha: 0.45 * Z.rauch, a: 0.3, e: 0.05, n: 5 });   // dünner Rauchfaden
  }

  // ---------- Zusammensetzen ----------
  const begrenze = () => { for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g) { const r = Math.atan2(Math.sin(K[n].rotation.z), Math.cos(K[n].rotation.z)); K[n].rotation.z = Math.max(-g, Math.min(g, r)); } } };
  function zeichne() {
    setzePalette(FAS); begrenze(); fk(); kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    for (const X of lage('ganz_hinten')) arm(X);
    kopfHinten();
    for (const X of ['R', 'L']) if (Z.hand[X] === 'tasche' && Math.abs(K['oberschenkel_' + X].rotation.z) < 0.8) taschenBeule(X);   // nicht am hochgerissenen Bein
    hosenBund();
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) { schuh(s); hosenbein(s); }              // größere Zahl = weiter vorn
    hosenVorn(); hals(); hemd(); jacke();
    if (Z.korb) korbZeichnen();
    for (const X of lage('hinter')) arm(X);
    kopfVorn();
    for (const X of lage('vor')) arm(X);
    T.ende();
  }

  /** Zwei-Knochen-IK: setzt Winkel für Glied a (Länge L1) und b (L2) zum Ziel. */
  const ik = (a, ziel, L1, L2, knick) => {
    const v = [ziel[0] - a[0], ziel[1] - a[1]], d = Math.min(L1 + L2 - 0.5, Math.max(Math.abs(L1 - L2) + 20, Math.hypot(...v)));
    const t1 = Math.atan2(v[0], -v[1]) + knick * Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
    return [t1, Math.atan2(ziel[0] - a[0] - L1 * Math.sin(t1), -(ziel[1] - a[1] + L1 * Math.cos(t1)))];
  };
  const fig = {
    wurzel, knochen: K, zustand: Z, variante: 'sanjix_plus', fassung: FAS, gesichter: Object.keys(GES), farben: F, zeichner: T,
    drehe(n, r) { K[n].rotation.z = r; return fig; },
    lider(o) { Z.lid = o; return fig; }, mund(o) { if (typeof o === 'number') Z.mundAuf = o; else Z.mund = o; return fig; }, blick(a, b) { Z.blick = [a, b]; return fig; },
    gesicht(n) { const g = GES[n]; Object.assign(Z, { mund: g.mund, auge: g.auge, lidGes: g.lid, braue: { hoch: g.hoch, zorn: g.zorn }, pupille: g.pupille, traenen: g.traenen ?? 0, rot: g.rot ?? 0, zigW: g.zigW ?? 0.38 }); return fig; },
    /** Hand X zum Punkt (Figur-Koordinaten). knick = ±1 Ellbogenseite. */
    greife(X, ziel, handWinkel = null, { knick = X === 'L' ? 1 : -1 } = {}) {
      fk(); const [t1, t2] = ik(W['oberarm_' + X].p, ziel, OA, UA, knick);
      K['oberarm_' + X].rotation.z = t1 - W.brust.a; K['unterarm_' + X].rotation.z = t2 - t1; K['hand_' + X].rotation.z = handWinkel === null ? 0 : handWinkel - t2; return fig;
    },
    /** Fuß X (Knöchel) zum Punkt. */
    stelle(X, ziel, fussWinkel = 0, knick = X === 'L' ? 1 : -1) {
      fk(); const [t1, t2] = ik(W['oberschenkel_' + X].p, ziel, OS, US, knick);
      K['oberschenkel_' + X].rotation.z = t1 - W.becken.a; K['unterschenkel_' + X].rotation.z = t2 - t1; K['fuss_' + X].rotation.z = fussWinkel - t2; return fig;
    },
    ort(n) { fk(); return W[n]; }, punkte: () => { fk(); return W; },
    aktualisiere() { zeichne(); wurzel.updateMatrixWorld(true); return fig; },
    pose(n) { null0(fig, Z, K); POSEN[n](fig, Z, K); return fig; },
  };
  return fig;
}

function null0(fig, Z, K) {
  for (const n in K) K[n].rotation.z = 0; K.becken.position.set(0, 846, 0);
  Object.assign(Z, { arm: { L: 'hinter', R: 'hinter' }, handGr: { L: 1, R: 1 }, dehn: { L: 1, R: 1 }, fuss: { L: 1, R: 1 }, daumen: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, bein: { L: 0, R: 0 }, herzen: 0, korb: null, dreh: 0, blick: [0, 0] });
}
/** Beide Hände in die Hosentaschen: Handgelenk am Tascheneingriff (am Becken ausgerichtet), Ellbogen nach außen. */
function inTaschen(fig, Z) {
  for (const X of ['L', 'R']) {
    const s = X === 'L' ? 1 : -1, b = fig.ort('becken'), q = dreh([s * 101, -47], b.a);
    fig.greife(X, [b.p[0] + q[0], b.p[1] + q[1]], b.a - s * 0.14); Z.hand[X] = 'tasche'; Z.arm[X] = 'hinter';
  }
}
export const POSEN_LUFT = ['tritt'];
export const POSEN = {
  abwenden(fig, Z, K) {                                                 // dreht sich weg: Kopf zur Seite gesenkt, rechte Hand vor dem Gesicht, linke Faust geballt
    K.becken.position.set(0, 842, 0); K.brust.rotation.z = -0.08; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.22; Z.dreh = -0.95; Z.blick = [-0.6, -0.5];
    fig.stelle('L', [86, 70]).stelle('R', [-70, 70]); fig.greife('L', [150, 760], 0.1); Z.hand.L = 'faust';
    fig.greife('R', [-58, 1320], 2.9, { knick: -1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
  },
  stehen_korb(fig, Z, K) {                                              // nass, Schultern hängen, Korb mit Bento in der linken Hand
    K.becken.position.set(0, 843, 0); K.bauch.rotation.z = 0.04; K.brust.rotation.z = 0.07; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.13;
    fig.stelle('L', [78, 70]).stelle('R', [-78, 70]); fig.greife('L', [168, 728], 0.05); Z.hand.L = 'faust'; Z.korb = 'L'; fig.greife('R', [-168, 740], -0.1);
  },
  weinen(fig, Z, K) {                                                   // Kopf gesenkt, wischt sich mit der rechten Hand über die Wange, Korb hängt schlaff in der linken
    K.becken.position.set(0, 842, 0); K.bauch.rotation.z = 0.06; K.brust.rotation.z = 0.1; K.hals.rotation.z = 0.08; K.kopf.rotation.z = 0.2;
    fig.stelle('L', [78, 70]).stelle('R', [-78, 70]); fig.greife('L', [172, 724], 0.05); Z.hand.L = 'faust'; Z.korb = 'L';
    fig.greife('R', [-80, 1300], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
  },
  stehen(fig) { fig.stelle('L', [80, 70]).stelle('R', [-80, 70]).greife('L', [174, 750], 0.1).greife('R', [-174, 750], -0.1); },
  taschen(fig, Z, K) {                                                  // lässig: Hände in den Hosentaschen, Gewicht leicht auf dem rechten Bein
    K.becken.position.set(-8, 842, 0); K.brust.rotation.z = 0.03; K.kopf.rotation.z = -0.05;
    fig.stelle('R', [-74, 70]).stelle('L', [92, 70]); inTaschen(fig, Z);
  },
  tritt(fig, Z, K) {                                                    // hoher Seitentritt: Standbein gebeugt, Trittbein gestreckt nach oben-seitlich, Hände bleiben in den Taschen
    K.becken.position.set(-150, 842, 0); K.becken.rotation.z = 0.28; K.bauch.rotation.z = 0.08; K.brust.rotation.z = 0.06; K.hals.rotation.z = -0.12; K.kopf.rotation.z = -0.16;
    fig.stelle('R', [-208, 70]);
    const h = fig.ort('oberschenkel_L').p, w = 2.41;                    // Bein 48° über der Waagerechten, Sohle zum Ziel
    fig.stelle('L', [h[0] + 800 * Math.sin(w), h[1] - 800 * Math.cos(w)], w); Z.bein = { L: 1, R: 0 };
    fig.greife('L', [330, 1000], null, { knick: 1 }).greife('R', [-330, 940], null, { knick: -1 }); Z.hand = { L: 'offen', R: 'offen' }; Z.arm = { L: 'vor', R: 'vor' };   // Arme zum Gleichgewicht
  },
  verliebt(fig, Z, K) {                                                 // beide Hände übereinander am Herz, Körper schwingt, Kopf geneigt
    K.becken.position.set(0, 843, 0); K.becken.rotation.z = -0.04; K.bauch.rotation.z = 0.05; K.brust.rotation.z = 0.07; K.hals.rotation.z = 0.06; K.kopf.rotation.z = 0.13;
    fig.stelle('L', [64, 70]).stelle('R', [-76, 70]);
    fig.greife('R', [-34, 1042], 2.2); Z.hand.R = 'offen'; Z.arm.R = 'vor';
    fig.greife('L', [74, 1012], -2.45); Z.hand.L = 'offen'; Z.arm.L = 'vor'; Z.herzen = 1;
  },
};
