// figur_katakuri_plus.js – Charlotte Katakuri (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe neuewelt. Baut auf hilf_dorf_plus.js auf.
// erstelleKatakuri(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// GRÖSSE: echt 5,09 m = rund 4330 px (Ruffy 1,74 m = 1479 px). EMPFOHLENER FILM-MASSSTAB 0.5 (dann rund 2165 px).
// Merkmale (FIGUREN_REFERENZ.md [W] Wiki): sehr groß, robust, kurzes stacheliges weinrotes Haar (0x8a1f4a), Narben auf beiden Wangen, großer WEISSER zotteliger Schal, der Mund, Kinn und Hals verdeckt
// (der Mund ist darunter; mund() bewegt ihn nur unsichtbar, die Stimmung zeigen Augen und Brauen), kurzärmlige SCHWARZE Lederjacke offen, schwarze Hose mit Nietenbändern, schwarze Stiefel mit Sporen,
// Totenkopf auf der Gürtelschnalle, Dreizack „Mogura“. NICHT enthalten: Stachelbänder, Handschuhe, Knieschoner, rosa Tattoos (nur Wissen, nicht belegt).
// Posen: stehen, dreizack (Dreizack in der Rechten schräg nach vorn), ausweichen (weit zurückgelehnt, Arme hoch), liegen_ruecken (liegt am Boden; frei = Füße nicht am Boden-Test).
// Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

export const F = {
  haut: 0xe6b894, hautS: 0xb98462, hautL: 0x6e3c2a, hautH: 0xf8d6b8, nagel: 0xf0cdb6, narbe: 0x9a3a34,
  jacke: 0x1d1c24, jackeL: 0x08080c, hose: 0x23222c, hoseL: 0x0c0c10, schuh: 0x18161c, schuhH: 0x55505c, schal: 0xf7f4ee, schalS: 0xb9b6c6, schalL: 0x7e7c92, niete: 0xc8ccd8, gold: 0xe2b23c,
  haar: 0x8a1f4a, haarS: 0x5e1232, haarL: 0x3a0a20, haarG: 0xd0568a, braue: 0x4a1030, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const SATZ = (f) => ({
  haut: { h: f.haut, s: f.hautS, r: 0xd09a74, l: f.hautL, g: f.hautH }, hemd: satz(f.jacke, { s: 0x0e0d12, r: 0x302f3c, l: f.jackeL, g: 0x6a6a82 }), jacke: satz(f.jacke, { s: 0x0e0d12, r: 0x302f3c, l: f.jackeL, g: 0x6a6a82 }),
  hose: satz(f.hose, { s: 0x14131a, r: 0x34333e, l: f.hoseL, g: 0x6a6a82 }), schuh: satz(f.schuh, { g: f.schuhH }), schal: satz(f.schal, { s: f.schalS, r: 0xdcd9e6, l: f.schalL, g: 0xffffff }),
  haar: { h: f.haar, s: f.haarS, r: 0x6e1a3c, l: f.haarL, g: f.haarG },
});
const S = {
  name: 'katakuri', hoehe: 5.09, sk: { schulter: 1.18, rumpf: 1.0, bein: 1.12, hueft: 0.95, arm: 1.05 }, breit: 1.0, dick: 1.22, kopfG: 0.88, hg: 1.3, fingerDick: 1.1,
  profil: (y) => (y < 900 ? 0.82 : y < 1200 ? 0.82 + 0.3 * (y - 900) / 300 : 1.12),
  kopfUmriss: kopfUm({ breit: 82, kief: 1.1, wange: 1.04, kinn: 2, lang: 238 }),
  farben: () => F, satz: (f) => SATZ(f), schuh: { art: 'stiefel' }, fuss: 1.08, hoseLang: true, hweit: 6, hemW: 56, thighW: 70, hemdUnten: 900,
  aermel: { art: 'kurz', satz: 'jacke', bund: false, dick: 1.05 },
  augen: { cx: 36, ek: 0.78, bw: 10, by: 25, braue: F.braue, iris: [0x1a1014, 0x5a2a34, 0xa05060], offen: 0.72 },
  nase: { rueck: [[-2, 116], [-7, 98], [-10, 84], [-3, 76], [9, 79]], fl: [[13, 79], [18, 85], [16, 92]], w: 4.8 },
  zustandNull: {},
  armNach(c, X, b, r, sg) {                                               // rosa Tattoos am Unterarm + Stachelband
    const { T } = c, rosa = 0xe86a9a;
    for (let i = 0; i < 5; i++) { const t = 0.3 + i * 0.07; T.linie([b.an(t, -0.7), b.an(t + 0.03, 0), b.an(t, 0.7)], 3.4, rosa, { ref: r, a: 1, e: 1 }); }
    for (const t of [0.78]) { const bd = T.form([kurve([b.an(t, -1.05, 1), b.an(t, 1.05, 1), b.an(t + 0.1, 1.05, 1), b.an(t + 0.1, -1.05, 1)])], satz(0x6a6e7c, { g: 0xd0d4e0 }), { d: 5, kontur: 4.6, schraff: false }); void bd;
      for (const k of [-1, 1]) for (const dt of [0.01, 0.05, 0.09]) T.form([kurve([b.an(t + dt - 0.012, k * 1.0, 1), b.an(t + dt, k * 1.75, 1), b.an(t + dt + 0.012, k * 1.0, 1)])], satz(0xb4b8c4, { g: 0xffffff }), { d: 2, kontur: 3.4, schraff: false }); }
  },
  hoseMuster(c, r, Q) { const { T, F } = c; for (const t of [0.22, 0.62]) T.linie([Q(t, -76), Q(t, 0), Q(t, 76)], 14, 0x3a3944, { ref: r, a: 1, e: 1 }); for (let i = -3; i <= 3; i++) for (const t of [0.22, 0.62]) { const p = Q(t, i * 22); T.flaeche([ellipse(p[0], p[1], 4.4, 4.4)], { farbe: F.niete, kontur: 0 }); } },
  /** offene schwarze Lederjacke (kurzärmlig) über nackter Brust, Totenkopf-Schnalle */
  rumpf(c) {
    const { T, C, R, rumpf } = c;
    for (const s of [-1, 1]) {
      const r = T.form([kurve(R([[s * 40, 1412, 1], [s * 96, 1396], [s * 152, 1368], [s * 194, 1326], [s * 194, 1250], [s * 180, 1170], [s * 160, 1080], [s * 140, 990], [s * 132, 920, 1], [s * 34, 920, 1], [s * 30, 1010], [s * 30, 1110], [s * 36, 1220], [s * 52, 1310], [s * 50, 1380]]))], C.jacke, { d: 16 });
      T.falte(r, R([[s * 170, 1240], [s * 140, 1210], [s * 120, 1170]]), 13, C.jacke); T.falte(r, R([[s * 150, 1090], [s * 120, 1060], [s * 96, 1030]]), 12, C.jacke);
      T.linie(R([[s * 50, 1384], [s * 40, 1280], [s * 34, 1130], [s * 34, 930]]), 3, 0x6a6a82, { ref: r, a: 0.8, e: 0.4 });
      const kr = T.form([kurve(R([[s * 40, 1420, 1], [s * 96, 1404], [s * 88, 1346, 1], [s * 46, 1370]]))], C.jacke, { d: 6, kontur: 5, schraff: false }); void kr;
      for (const [u, v] of [[170, 1140], [150, 1060], [136, 990]]) { const p = rumpf([s * u, v]); T.flaeche([ellipse(p[0], p[1], 5, 5)], { farbe: F.niete, kontur: 0 }); }
    }
    for (const [x, y] of [[-16, 1290], [14, 1250], [-14, 1210], [16, 1170]]) { T.linie(R([[x - 9, y], [x, y + 9], [x + 9, y], [x, y - 9], [x - 9, y]]), 3.2, 0xe86a9a, { a: 1, e: 1 }); }
    T.linie(R([[0, 1320], [0, 1150]]), 3, 0xe86a9a, { a: 1, e: 1 });
    const g = T.form([kurve(R([[-46, 960, 1], [46, 960, 1], [46, 900, 1], [-46, 900, 1]]))], satz(0x3a3944, { g: 0xb4b8c8 }), { d: 5, kontur: 5, schraff: false }); void g;
    const p = rumpf([0, 930]); T.flaeche([ellipse(p[0], p[1], 16, 17)], { farbe: 0xe8e6e0, kontur: 3.4 }); T.flaeche([ellipse(p[0] - 6, p[1] + 3, 3.4, 4)], { farbe: 0x18161c, kontur: 0 }); T.flaeche([ellipse(p[0] + 6, p[1] + 3, 3.4, 4)], { farbe: 0x18161c, kontur: 0 });
  },
  kopfLinien(c, l) {
    const { F } = c;
    for (const s of [-1, 1]) { l([[s * 58, 80], [s * 52, 60], [s * 56, 40]], 4.6, F.narbe, { a: 0.3, e: 0.3 }); l([[s * 50, 70], [s * 64, 66]], 2.8, F.narbe); l([[s * 52, 50], [s * 66, 48]], 2.8, F.narbe); }   // Narben beider Wangen
    for (const s of [-1, 1]) { l([[s * 28, 94], [s * 38, 68]], 3, F.hautL, { a: 0.1, e: 0.3 }); l([[s * 14, 104], [s * 40, 96], [s * 66, 104]], 3.6, 0x8a5a48, { a: 0.2, e: 0.2 }); }
    l([[50, 168], [44, 140], [40, 116], [38, 96], [34, 72]], 5.4, F.narbe, { a: 0.3, e: 0.3 }); for (const v of [150, 126, 100]) l([[34, v], [56, v - 4]], 3, F.narbe);   // Narbe am linken Auge (Bild rechts)
    l([[-44, 184], [0, 188], [44, 184]], 2.4, F.hautL, { a: 0.1, e: 0.1 });
  },
  vorKopf(c) {                                                            // dicker, zotteliger heller Fellschal: wulstig um Hals und Kinn, deckt Mund und Kinn ganz; Fellbüschel oben und unten
    const { T, C, F, H } = c, f = (q) => q.map(([u, v, e]) => H([u, v, e]));
    const zot = (pts, richt, amp) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; o.push(a, [m[0] + (i % 2 ? 7 : -7), m[1] + richt * (amp + (i % 3) * 7)]); } o.push(pts[pts.length - 1]); return o; };
    const unten = zot([[-150, 10], [-132, -50], [-100, -96], [-56, -126], [0, -136], [56, -126], [100, -96], [132, -50], [150, 10]], -1, 18).reverse();
    const oben = zot([[-146, 52], [-110, 74], [-60, 80], [0, 82], [60, 80], [110, 74], [146, 52]], 1, 12);
    const r = T.form([kurve(f([...oben, [158, 36], [162, 10], ...unten, [-162, 10], [-158, 36]]))], C.schal, { d: 16, kontur: 6.2 });
    for (let i = 0; i < 14; i++) { const a = -140 + i * 21.5, b = 70 - Math.abs(a) * 0.18; T.linie(f([[a, b], [a * 1.06, (b - 90) / 2 + 10], [a * 1.12 + (i % 2 ? 6 : -6), -100 + Math.abs(a) * 0.3]]), 3.4, F.schalL, { ref: r, a: 0.1, e: 0.5, alpha: 0.75 }); }
    for (let i = 0; i < 11; i++) T.linie(f([[-120 + i * 24, 66 - (i % 2) * 8], [-114 + i * 24, 40 + (i % 3) * 6], [-120 + i * 24 + (i % 2 ? 8 : -8), 12]]), 3, 0xffffff, { ref: r, a: 0.1, e: 0.2, alpha: 0.9 });
    T.linie(f([[-130, 56], [-60, 70], [0, 72], [60, 70], [130, 56]]), 7, 0xffffff, { ref: r, a: 0.3, e: 0.3, alpha: 0.85 });
    T.linie(f([[-140, -20], [-90, -70], [0, -90], [90, -70], [140, -20]]), 6, F.schalS, { ref: r, a: 0.2, e: 0.2, alpha: 0.7 });
  },
  haarHinten(c) { haarHintenZeichnen(c, { locken: [[[-60, 190], [-96, 150], 30, 0.08], [[60, 190], [96, 150], 30, -0.08], [[-30, 230], [-52, 270], 26, 0.1], [[30, 230], [52, 270], 26, -0.1]], kappe: [84, 100], h0: 140 }); },
  haarVorn(c) {                                                           // kurze Stacheln
    haarVornZeichnen(c, {
      locken: [[[-80, 196], [-92, 150], 28, 0.06], [[80, 196], [92, 150], 28, -0.06]],
      haube: [[-84, 176, 1], [-90, 210], [-70, 242], [-36, 256], [0, 260], [36, 256], [70, 242], [90, 210], [84, 176, 1], [64, 200], [30, 206], [0, 202], [-30, 206], [-64, 200]],
      bueschel: [[[-72, 230], [-110, 280], 34, 0.18], [[-60, 236], [-84, 306], 34, 0.14], [[-32, 250], [-46, 330], 34, 0.08], [[0, 256], [2, 340], 32, 0.0], [[36, 250], [52, 328], 34, -0.08], [[64, 236], [88, 304], 34, -0.14], [[74, 230], [112, 278], 34, -0.18]],
      linien: [[[-84, 176], [-88, 150]], [[84, 176], [88, 152]], [[-26, 204], [-30, 180]], [[24, 204], [27, 182]]], glanz: [[[-60, 232], [-30, 250], [0, 254]]],
    });
  },
  posen: {
    stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; grund(fig, { fuss: 90, armX: 60 }); },
    dreizack(fig, Z, K) {                                                 // Dreizack in der Rechten schräg nach vorn, linke Hand locker vor dem Bauch
      const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(0, fig.hipY - 6, 0); K.brust.rotation.z = -0.06; K.kopf.rotation.z = 0.03;
      fig.stelle('L', [150, fig.B]).stelle('R', [-170, fig.B]);
      fig.greife('R', [-sx - 130, fig.schY - 60], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'dreizack'; Z.propW.R = 0.55;
      fig.greife('L', [sx + 40, fig.schY - 330], 0.3); sanft(K, 'L'); Z.hand.L = 'locker';
    },
    ausweichen(fig, Z, K) {                                               // Oberkörper weit zurück, Kopf nach hinten, Arme hoch zur Abwehr
      K.becken.position.set(40, fig.hipY - 14, 0); K.bauch.rotation.z = -0.25; K.brust.rotation.z = -0.35; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.2;
      fig.stelle('L', [170, fig.B]).stelle('R', [-250, fig.B]);
      fig.greife('R', [-420, fig.schY + 80], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
      fig.greife('L', [560, fig.schY - 40], null, { knick: -1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor';
    },
    liegen_ruecken(fig, Z, K) {                                           // liegt flach am Boden, Kopf links, Arme neben dem Körper, Beine leicht gespreizt
      K.becken.position.set(0, 130, 0); K.becken.rotation.z = 1.5708; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.08;
      K.oberarm_L.rotation.z = 0.2; K.oberarm_R.rotation.z = -0.2; K.unterarm_L.rotation.z = 0.15; K.unterarm_R.rotation.z = -0.15; K.oberschenkel_L.rotation.z = 0.08; K.oberschenkel_R.rotation.z = -0.08;
      Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'vor'; Z.arm.R = 'vor';
    },
  },
};
S.posen.liegen_ruecken.frei = true; S.posen.ausweichen.frei = false;
export const POSEN = S.posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleKatakuri(stil, o = {}) { return baueMensch(stil, S, o); }
