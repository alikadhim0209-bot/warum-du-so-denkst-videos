// figur_bandit_plus.js – Bergräuber und Banditen (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026). Baut auf hilf_dorf_plus.js auf.
// erstelleBandit(stil, { x, y, massstab, nr }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
// nr 0 = Anführer HIGUMA (1,90 m = rund 1615 px): langes schwarzes Haar, hinten teils zusammengebunden, Kinnbart, Narbe als X über dem RECHTEN Auge (Bild links), langer BRAUNER Mantel
//   (Rücken schwarz mit gelbem senkrechtem Muster), hellbraunes Hemd, ORANGE Halskette mit runden Anhängern, schwarze Hose, schwarze Schuhe, Säbel an der rechten Hüfte (FIGUREN_REFERENZ Nachtrag 1).
// nr 1–5 = fünf deutlich verschiedene Räuber (Statur, Kopfform, Haut, Haar, Bart, Kleidung, Zubehör):
//   1 breiter Glatzkopf mit rotem Vollbart, Lederweste über grünem Hemd, Ohrring   2 hagerer Langer mit fettigem langem Haar, Schnurrbart, rotem Kopftuch, rot-weiß gestreiftem Hemd, Wangennarbe
//   3 kleiner breiter Kerl, Stirnband, grauer Vollbart, nackte Arme mit Tattoo, Lederweste   4 mittelgroß, struppiges braunes Haar mit Lederkappe, Dreitagebart, blaues Hemd, Zahnlücke
//   5 Riese mit blondem Zopf, Augenklappe, rotem Ziegenbart, weißer Fellweste über schwarzem Hemd, Fellkragen.
// Posen: stehen, bier_schuetten (R Hand kippt eine Flasche, Bier läuft heraus), drohen (Säbel hoch), rudern (beide Fäuste am Ruder), kind_halten (R Faust hoch am Kragen), stossen.
// Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn. Größe: siehe LEUTE.hoehe. Film-Maßstab 1.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, kapsel, TINTE } from './hilf_dorf_plus.js';

const BASIS = { hautL: 0x7e4428, nagel: 0xf6d2b8, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5, gold: 0xe2b23c, schuhH: 0x6a5040 };
const sat = (h, o) => satz(h, o);
// ---------- Beschreibungen der sechs Räuber ----------
const LEUTE = [
  { // 0 Higuma
    name: 'higuma', hoehe: 1.90, sk: { schulter: 1.05, rumpf: 1.0, bein: 1.0, hueft: 1.0 }, breit: 1.0, dick: 1.0, kopfG: 1.04, kopf: { breit: 80, kief: 1.0, kinn: 6, lang: 236 },
    haut: 0xe2b088, hautS: 0xb87a56, haar: 0x1e1c24, haarS: 0x0c0b10, haarG: 0x6a6e90, braue: 0x15141a, hemd: 0xc9a070, mantel: 0x6b4426, hose: 0x25232c, schuh: 0x1c1a22, art: 'langhaar', bart: 'ziege', narbe: 'x-rechts', hosel: true, saebel: true, mantelLang: true, kette: true,
  },
  { name: 'bandit1', hoehe: 1.78, sk: { schulter: 1.12, hueft: 1.12 }, breit: 1.22, bauch: 0.42, dick: 1.16, kopfG: 1.06, kopf: { breit: 92, kief: 1.1, wange: 1.1 }, haut: 0xe6b690, hautS: 0xc0805c, haar: 0xb4401c, haarS: 0x7a2a10, haarG: 0xf08a50, braue: 0x8a3014,
    hemd: 0x5a7a3a, weste: 0x6a4a2a, hose: 0x4a3a2a, schuh: 0x2a1c14, art: 'glatze', bart: 'voll', ohrring: true, hoseLang: false },
  { name: 'bandit2', hoehe: 1.86, sk: { schulter: 0.88, hueft: 0.9, arm: 1.04, bein: 1.04 }, breit: 0.86, dick: 0.84, kopfG: 1.0, kopf: { breit: 74, kief: 0.86, lang: 244, kinn: 10 }, haut: 0xf2cfb0, hautS: 0xcf9c80, haar: 0x2a2630, haarS: 0x100e14, haarG: 0x6a6a90, braue: 0x1a1820,
    hemd: 0xd8d4cc, streifen: 0xc43a3a, tuch: 0xc43a3a, hose: 0x5a6478, schuh: 0x2a2018, art: 'fettig', bart: 'schnurr', narbe: 'wange' },
  { name: 'bandit3', hoehe: 1.64, sk: { schulter: 1.22, hueft: 1.1, bein: 0.88, arm: 0.95 }, breit: 1.15, dick: 1.22, kopfG: 1.1, kopf: { breit: 90, kief: 1.18, wange: 1.1, kinn: 0 }, haut: 0xc48a5c, hautS: 0x9e6440, haar: 0xb8b8c0, haarS: 0x80808c, haarG: 0xffffff, braue: 0x80808c,
    hemd: 0x6a4a2a, weste: 0x6a4a2a, nackt: true, hose: 0x7a5a38, schuh: 0x3a2a1c, art: 'glatze', bart: 'voll', stirnband: 0x2c4a8a, tattoo: true },
  { name: 'bandit4', hoehe: 1.74, sk: { schulter: 1.0 }, breit: 0.98, dick: 0.98, kopfG: 1.04, kopf: { breit: 82, kief: 0.95, kinn: -2 }, haut: 0xf0c090, hautS: 0xca8c64, haar: 0x6a4428, haarS: 0x3e2614, haarG: 0xa87a50, braue: 0x4a2c14,
    hemd: 0x3a5a9a, hose: 0x5a5a64, schuh: 0x3a2a1c, art: 'struppig', bart: 'stoppel', kappe: 0x7a4e2a, zahnluecke: true, kurzarm: true },
  { name: 'bandit5', hoehe: 2.0, sk: { schulter: 1.22, hueft: 1.1 }, breit: 1.18, dick: 1.18, kopfG: 1.06, kopf: { breit: 90, kief: 1.14, lang: 232, kinn: 6 }, haut: 0xd8a070, hautS: 0xb07448, haar: 0xe6c260, haarS: 0xb08a30, haarG: 0xfff0a0, braue: 0xb08a30,
    hemd: 0x25242c, fell: 0xf2efe6, hose: 0x44382e, schuh: 0x2a1e16, art: 'zopf', bart: 'ziege', bartFarbe: 0xc8481c, augenklappe: true },
];

function spezi(nr) {
  const L = LEUTE[nr], KF = { ...BASIS, haut: L.haut, hautS: L.hautS, hautH: 0xffffff, haar: L.haar, haarS: L.haarS, haarL: L.haarS, haarG: L.haarG, braue: L.braue, hose: L.hose, hoseL: 0x1a1a22, hemd: L.hemd, schuh: L.schuh, mantel: L.mantel ?? 0, bartF: L.bartFarbe ?? L.haar, bartS: L.bartFarbe ? 0x7a2a10 : L.haarS };
  const farben = (o) => KF, sk = L.sk, S = {
    name: L.name, hoehe: L.hoehe, sk, breit: L.breit, bauch: L.bauch ?? 0, dick: L.dick, kopfG: L.kopfG, hg: 1.36, kopfUmriss: kopfUm(L.kopf), farben,
    satz: (f) => ({
      haut: { h: f.haut, s: f.hautS, r: 0xd89c72, l: 0x7e4428, g: 0xfde0c0 }, hemd: sat(f.hemd, { g: 0xffffff }), hose: sat(f.hose), schuh: sat(f.schuh, { g: 0x6a5a70 }), haar: { h: f.haar, s: f.haarS, r: f.haarS, l: f.haarS, g: f.haarG },
      bart: { h: f.bartF, s: f.bartS, r: f.bartS, l: f.haarS, g: f.haarG }, mantel: sat(f.mantel || 0x6b4426, { g: 0xb08050 }), weste: sat(L.weste ?? 0x6a4a2a, { g: 0xb08050 }), fell: sat(L.fell ?? 0xf2efe6, { s: 0xb8b4b0, g: 0xffffff }),
      gold: sat(0xe2b23c, { g: 0xfff0a0 }), orange: sat(0xe8832a, { g: 0xffd080 }), tuch: sat(L.tuch ?? 0xc43a3a), band: sat(L.stirnband ?? 0x2c4a8a), kappe: sat(L.kappe ?? 0x7a4e2a), klappe: sat(0x1c1a22, { g: 0x5a5a72 }), scheide: sat(0x2c2a34, { g: 0x7a80a0 }),
    }),
    schuh: { art: L.hosel || nr === 5 || nr === 1 ? 'stiefel' : 'schuh' }, fuss: 1.02, hoseLang: L.hoseLang !== false, hweit: nr === 2 ? 0 : 4, hemW: nr === 2 ? 46 : 52, zig: false,
    aermel: { art: L.nackt ? 'nackt' : L.kurzarm ? 'kurz' : 'lang', satz: 'hemd', bund: true, dick: 1.0 }, armHaar: !!L.nackt,
    augen: { cx: 37, ek: 0.76, bw: nr === 3 || nr === 5 ? 12 : 9.5, by: 24, braue: L.braue, iris: nr === 5 ? [0x1c2a3a, 0x3a6a90, 0x9ac0d8] : [0x1c1210, 0x4a2f22, 0x8a5e44], offen: 0.92 },
    nase: nr === 1 ? { rueck: [[-3, 114], [-10, 94], [-13, 78], [-4, 68], [12, 72]], fl: [[16, 74], [24, 82], [22, 90]], w: 5.4 } : nr === 2 ? { rueck: [[-1, 118], [-5, 96], [-7, 74], [0, 60], [9, 64]], fl: [[12, 64], [16, 70]], w: 4.2 } : undefined,
    zustandNull: { stoffFarbe: 0xc24a2a },
    hemdMuster(c, r, s) { if (!L.streifen) return; for (let y = 1380; y > 920; y -= 52) c.T.linie(c.R([[s * 20, y], [s * 190, y - 8]]), 24, L.streifen, { ref: r, a: 1, e: 1 }); },
    hinten(c) {
      if (!L.mantelLang) return;
      const { T, C, R, wx, wy } = c, a = wx(0.5), w = wx(1), y = wy(1);
      const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [150, 1374], [210, 1318], [236, 1180], [250 + a, 900], [270 + w, 640], [290 + w, 380 + y, 1], [150 + w, 360 + y], [0 + w, 386 + y], [-150 + w, 360 + y], [-290 + w, 380 + y, 1], [-270 + w, 640], [-250 + a, 900], [-236, 1180], [-210, 1318], [-150, 1374]]))], sat(0x1c1a22, { g: 0x5a5a72 }), { d: 24 });
      for (const u of [-200, -120, -40, 40, 120, 200]) T.linie(R([[u, 1250], [u * 1.06 + a, 820], [u * 1.12 + w, 400 + y]]), 11, 0xe8b830, { ref: r, a: 0.8, e: 0.8 });                // gelbes senkrechtes Muster
      for (const [u, o, b] of [[-190, 1100, 15], [180, 1060, 15], [-90, 720, 12], [90, 700, 12]]) T.falte(r, R([[u, o], [u * 1.04 + a * 0.5, (o + 400) / 2], [u * 1.1 + w, 400 + y]]), b, sat(0x1c1a22));
      void C;
    },
    rumpf(c) {
      c.standardRumpf(); const { T, C, R, sp, rumpf } = c;
      if (L.fell) { for (const s of [-1, 1]) { const r = T.form([kurve(R([[s * 40, 1400, 1], [s * 112, 1388], [s * 168, 1340], [s * 192, 1260], [s * 180, 1180], [s * 150, 1040], [s * 140, 960, 1], [s * 22, 960, 1], [s * 14, 1110], [s * 30, 1220], [s * 46, 1320]]))], C.fell, { d: 14 });
        for (let i = 0; i < 9; i++) T.linie(R([[s * (50 + i * 15), 1300 - i * 20], [s * (46 + i * 15), 1270 - i * 20]]), 3, 0xb8b4b0, { ref: r, a: 0.3, e: 0.3 }); }
        T.form([kurve(R([[-110, 1396, 1], [-60, 1424], [0, 1430], [60, 1424], [110, 1396, 1], [150, 1360], [120, 1330], [60, 1372], [0, 1380], [-60, 1372], [-120, 1330], [-150, 1360]]))], C.fell, { d: 10, kontur: 5.5 }); }
      else if (L.weste) for (const s of [-1, 1]) {
        const r = T.form([kurve(R([[s * 60, 1392, 1], [s * 150, 1360], [s * 172, 1300], [s * 170, 1200], [s * 150, 1040], [s * 140, 950, 1], [s * 24, 950, 1], [s * 16, 1100], [s * 36, 1230], [s * 52, 1330]]))], C.weste, { d: 12 });
        T.falte(r, R([[s * 150, 1180], [s * 124, 1130], [s * 110, 1070]]), 11, C.weste); T.linie(R([[s * 22, 1100], [s * 40, 1220]]), 2.4, 0x2a1c10, { ref: r, a: 0.9, e: 0.9 });
        for (let i = 0; i < 4; i++) T.linie(R([[s * 20, 1110 - i * 40], [s * 52, 1114 - i * 40]]), 2.4, 0xd8c8a0, { ref: r, a: 0.8, e: 0.8 });
      }
      if (L.mantelLang) for (const s of [-1, 1]) {
        const r = T.form([kurve(R([[s * 42, 1410, 1], [s * 100, 1394], [s * 160, 1366], [s * 200, 1324], [s * 210, 1240], [s * 196, 1130], [s * 186, 980], [s * 196, 760], [s * 214, 560], [s * 222, 440, 1], [s * 120, 424], [s * 76, 450, 1], [s * 54, 680], [s * 40, 900], [s * 26, 1060], [s * 34, 1180], [s * 52, 1290], [s * 52, 1370]]))], C.mantel, { d: 18 });
        for (const [u, o, b] of [[184, 1180, 14], [196, 980, 14], [206, 760, 13], [92, 600, 11], [70, 840, 11]]) T.falte(r, R([[s * u, o], [s * (u - 8), o - 160], [s * (u - 4), o - 320]]), b, C.mantel);
        T.linie(R([[s * 54, 1394], [s * 80, 1320], [s * 40, 1190], [s * 30, 1060]]), 2.6, 0x3a2412, { ref: r }); T.linie(R([[s * 214, 520], [s * 130, 500], [s * 80, 520]]), 3, 0x3a2412, { ref: r, a: 0.7, e: 0.7 });
      }
    },
    vorn(c) {
      const { T, C, R, rumpf, F, an } = c;
      if (L.kette) { const pt = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pt.push([-58 + 116 * t, 1344 - Math.sin(Math.PI * t) * 80]); }
        for (const [x, y] of pt) { const p = rumpf([x, y]); T.form([ellipse(p[0], p[1], 11, 11)], C.orange, { d: 3, kontur: 3.6, schraff: false }); T.clip(0, ellipse(p[0] - 3, p[1] + 3, 3.4, 3.4), 0xffe8b0); } }
      if (L.stirnband == null && !L.hosel && !L.fell && !L.weste) { const g = T.flaeche([kurve(R([[-134, 964, 1], [0, 954], [134, 964, 1], [136, 922, 1], [0, 912], [-136, 922, 1]]))], { farbe: 0x3a2a1c, kontur: 4.5 }); void g; }
      if (L.saebel) {                                                       // Säbel in schwarzer Scheide am Gürtel, rechte Hüfte (Bild links)
        const o = [-120, 1000], u = [-0.3, -0.954], Sx = (t, q = 0) => { const p = an('becken', [o[0] + u[0] * t - u[1] * q, o[1] * 0 + c.hipY + (o[1] - 884) + u[1] * t + u[0] * q]); return p; };
        const sr = T.form([kurve([Sx(110, -15), Sx(110, 15), Sx(760, 13), Sx(800, 0), Sx(760, -13)])], C.scheide, { d: 9, kontur: 6 });
        for (const [a, b] of [[110, 136], [470, 490], [740, 800]]) T.clip(sr, [Sx(a, -22), Sx(a, 22), Sx(b, 22), Sx(b, -22)], 0xe2b23c);
        const gr = T.form([kapsel(Sx(0), Sx(104), 12, 12)], sat(0x3d2c26), { d: 6, kontur: 5.5, schraff: false }); T.form([kurve([Sx(100, -30), Sx(100, 30), Sx(124, 30), Sx(124, -30)])], C.gold, { d: 5, kontur: 5, schraff: false });
        for (let t = 16; t < 98; t += 16) T.linie([Sx(t, -12), Sx(t + 10, 12)], 2.6, 0x7a6258, { ref: gr, a: 1, e: 1 }); void F;
      }
    },
    kopfLinien(c, l, kf, r0) {
      const { T, C, F } = c, g = (q) => q.map((p) => c.G(p));
      if (L.narbe === 'x-rechts') { l([[-60, 168], [-26, 92]], 6.2, 0x8a2a24, { a: 0.3, e: 0.3 }); l([[-28, 166], [-60, 96]], 6.2, 0x8a2a24, { a: 0.3, e: 0.3 }); }
      if (L.narbe === 'wange') { l([[56, 108], [66, 80], [58, 56]], 5.4, 0xa04a44, { a: 0.3, e: 0.3 }); for (const v of [100, 86, 72, 62]) l([[52, v], [64, v - 2]], 2.4, 0xa04a44); }
      if (L.tattoo) { for (const s of [-1, 1]) l([[s * 48, 190], [s * 62, 176]], 3, 0x2c4a8a); }
      if (L.zahnluecke) { /* im Mund gezeichnet: kleiner dunkler Fleck siehe vorKopf */ }
      // Bärte (Teil im Gesicht)
      const bw = (q) => T.clip(r0, kurve(g(q)), C.bart.h);
      if (L.bart === 'voll') { bw([[-70, 112], [-60, 70], [-46, 60], [0, 62], [46, 60], [60, 70], [70, 112], [78, 60], [60, 10], [30, -14 - kf], [0, -20 - kf], [-30, -14 - kf], [-60, 10], [-78, 60]]); T.clip(r0, kurve(g([[-46, 60], [-26, 52], [0, 54], [26, 52], [46, 60], [30, 70], [0, 66], [-30, 70]])), C.bart.s);
        for (let i = 0; i < 14; i++) { const u = -56 + i * 8; l([[u, 56 - Math.abs(u) * 0.2], [u * 0.92, 18 - Math.abs(u) * 0.25]], 2.4, F.haarS, { a: 0.5, e: 0.5 }); } }
      if (L.bart === 'ziege') { bw([[-40, 70], [-24, 56], [0, 60], [24, 56], [40, 70], [32, 32], [24, 2], [12, -12 - kf], [0, -16 - kf], [-12, -12 - kf], [-24, 2], [-32, 32]]);
        for (let i = 0; i < 6; i++) { const u = -18 + i * 7; l([[u, 18], [u * 0.9, -6 - kf]], 2.4, F.haarS, { a: 0.5, e: 0.5 }); } }
      if (L.bart === 'schnurr') { bw([[-50, 68], [-28, 62], [0, 66], [28, 62], [50, 68], [44, 52], [20, 56], [0, 58], [-20, 56], [-44, 52]]); l([[-52, 62], [-62, 46], [-58, 36]], 5, F.haar); l([[52, 62], [62, 46], [58, 36]], 5, F.haar); }
      if (L.bart === 'stoppel') for (let i = 0; i < 26; i++) { const u = -52 + (i % 13) * 8.4, v = i < 13 ? 62 : 24; l([[u, v + 3 - Math.abs(u) * 0.1], [u + 1.5, v - 3 - Math.abs(u) * 0.1]], 2.2, L.haarS ? F.haarS : 0, { a: 0.6, e: 0.6 }); }
    },
    unterGesicht(c, kf) { if (L.bart !== 'voll' && L.bart !== 'ziege') return; const { T, C } = c, b = (q) => q.map((p) => c.G(p)), w = L.bart === 'voll' ? 1 : 0.55, d = L.bart === 'voll' ? 60 : 56;
      T.form([kurve(b([[-44 * w - 6, 20, 1], [-42 * w, -22 - kf], [-20 * w, -d - kf], [0, -d - 14 - kf], [20 * w, -d - kf], [42 * w, -22 - kf], [44 * w + 6, 20, 1]]))], C.bart, { d: 6, kontur: 5.5, schraff: false }); },
    haarHinten(c) {
      if (L.art === 'langhaar' || L.art === 'fettig') haarHintenZeichnen(c, { locken: [[[-56, 176], [-118, 80], 46, 0.14], [[-60, 130], [-124, 10], 46, 0.12], [[-56, 90], [-108, -52], 42, 0.1], [[56, 176], [120, 84], 46, -0.14], [[60, 130], [126, 14], 46, -0.12], [[56, 90], [110, -48], 42, -0.1]], kappe: [88, 100], h0: 128 });
      else if (L.art === 'zopf') haarHintenZeichnen(c, { locken: [[[-56, 176], [-100, 120], 40, 0.14], [[56, 176], [104, 124], 40, -0.14]], kappe: [88, 98], h0: 126 });
      else if (L.art === 'struppig') haarHintenZeichnen(c, { locken: [[[-56, 176], [-110, 112], 44, 0.14], [[-60, 130], [-112, 60], 40, 0.12], [[56, 176], [112, 116], 44, -0.14], [[60, 130], [114, 64], 40, -0.12]], kappe: [88, 96], h0: 126 });
      else if (L.art === 'glatze') haarHintenZeichnen(c, { locken: [], kappe: [(L.kopf?.breit ?? 84) + 6, 100], h0: 126 });
    },
    haarVorn(c) {
      const hz = (o) => haarVornZeichnen(c, o), fr = [[[-84, 196], [-95, 70], 34, 0.08], [[84, 196], [97, 74], 34, -0.08]];
      if (L.art === 'langhaar') hz({ locken: [...fr, [[-76, 190], [-76, 100], 28, -0.06], [[76, 190], [76, 104], 28, 0.06], [[-54, 208], [-70, 134], 30, 0.1], [[-26, 212], [-40, 150], 30, 0.12], [[0, 214], [6, 140], 28, 0.1], [[26, 212], [34, 154], 28, -0.1], [[52, 208], [64, 156], 28, -0.1]], haube: [[-86, 168, 1], [-92, 204], [-74, 238], [-36, 252], [0, 256], [36, 252], [74, 238], [92, 204], [86, 168, 1], [66, 196], [30, 204], [0, 200], [-30, 204], [-66, 196]], linien: [[[-84, 170], [-90, 120]], [[84, 170], [90, 124]], [[-28, 190], [-32, 160]]], glanz: [[[-66, 226], [-38, 244], [-8, 246]]] });
      if (L.art === 'fettig') hz({ locken: [[[-80, 196], [-92, 40], 32, 0.08], [[80, 196], [94, 44], 32, -0.08], [[-60, 210], [-62, 118], 26, 0.1], [[60, 210], [62, 122], 26, -0.1], [[-34, 214], [-30, 150], 26, 0.12], [[34, 214], [30, 154], 26, -0.12]], haube: [[-80, 166, 1], [-86, 200], [-66, 232], [-30, 246], [0, 248], [30, 246], [66, 232], [86, 200], [80, 166, 1], [60, 190], [28, 198], [0, 196], [-28, 198], [-60, 190]], linien: [[[-70, 190], [-76, 100]], [[70, 190], [76, 104]]], glanz: [[[-58, 224], [-30, 238], [-4, 240]]] });
      if (L.art === 'struppig') hz({ locken: [...fr, [[-76, 190], [-76, 112], 26, -0.06], [[76, 190], [76, 116], 26, 0.06], [[-50, 206], [-64, 140], 28, 0.1], [[-20, 210], [-30, 150], 28, 0.12], [[12, 212], [22, 140], 28, 0.1], [[42, 208], [52, 154], 28, -0.1]], haube: [[-88, 166, 1], [-94, 204], [-76, 240], [-36, 256], [0, 260], [36, 256], [76, 240], [94, 204], [88, 166, 1], [68, 198], [30, 206], [0, 202], [-30, 206], [-68, 198]], bueschel: [[[-60, 204], [-116, 224], 52, 0.16], [[-30, 226], [-70, 274], 50, 0.12], [[6, 234], [-12, 286], 52, 0.1], [[40, 228], [70, 276], 50, -0.1], [[66, 206], [118, 232], 52, -0.16]], linien: [[[-86, 170], [-92, 120]], [[86, 170], [92, 124]]], glanz: [[[-72, 232], [-40, 248], [-8, 252]]] });
      if (L.art === 'zopf') hz({ locken: [...fr, [[-60, 208], [-72, 136], 28, 0.1], [[-30, 212], [-44, 150], 28, 0.12], [[0, 214], [-4, 146], 28, 0.1], [[30, 212], [44, 152], 28, -0.12], [[58, 208], [70, 140], 28, -0.1]], haube: [[-88, 168, 1], [-94, 204], [-76, 240], [-36, 256], [0, 260], [36, 256], [76, 240], [94, 204], [88, 168, 1], [68, 200], [30, 208], [0, 204], [-30, 208], [-68, 200]], linien: [[[-86, 172], [-92, 120]], [[86, 172], [92, 124]], [[-28, 194], [-32, 166]]], glanz: [[[-70, 232], [-40, 250], [-8, 254]]] });
      if (L.art === 'glatze') { const f = c.F; for (const s of [-1, 1]) c.T.linie([[s * 88, 120], [s * 92, 160], [s * 74, 196]].map(([a, z]) => c.H([a, z])), 14, f.haarS, { a: 0.1, e: 0.1, alpha: 0.7 }); c.T.linie([[-50, 232], [-10, 248], [30, 244]].map((q) => c.H(q)), 8, 0xffffff, { a: 0.1, e: 0.1, alpha: 0.5 }); }
    },
    kopfOben(c) {
      const { T, C, H } = c;
      if (L.stirnband) { const b = T.form([kurve([[-96, 176, 1], [-60, 190], [0, 194], [60, 190], [96, 176, 1], [96, 150, 1], [60, 160], [0, 164], [-60, 160], [-96, 150, 1]].map(H))], C.band, { d: 6, kontur: 5, schraff: false }); T.linie([[-70, 176], [-20, 184], [30, 184]].map(H), 4, 0x6a8ad0, { ref: b, a: 0.5, e: 0.5 }); }
      if (L.tuch) { const b = T.form([kurve([[-98, 176, 1], [-70, 214], [0, 232], [70, 214], [98, 176, 1], [98, 150, 1], [60, 160], [0, 164], [-60, 160], [-98, 150, 1]].map(H))], C.tuch, { d: 10, kontur: 5.5 }); T.falte(b, [[-60, 200], [-40, 220], [-10, 224]].map(H), 8, C.tuch);
        T.form([kurve([[88, 160, 1], [130, 140], [140, 90], [112, 100], [96, 130, 1]].map(H))], C.tuch, { d: 6, kontur: 5, schraff: false }); }                                         // Knoten mit Zipfel
      if (L.kappe) { const b = T.form([kurve([[-96, 168, 1], [-98, 214], [-70, 256], [0, 272], [70, 256], [98, 214], [96, 168, 1], [60, 188], [0, 194], [-60, 188]].map(H))], C.kappe, { d: 12, kontur: 5.5 }); T.linie([[-80, 222], [-30, 252], [30, 252]].map(H), 5, 0xc8905a, { ref: b, a: 0.3, e: 0.3 }); for (const x of [-60, -20, 20, 60]) T.linie([[x, 192], [x * 1.1, 250]].map(H), 2.6, 0x3a2410, { ref: b, a: 0.6, e: 0.6 }); }
    },
    vorKopf(c) {
      const { T, C, P, UM, G } = c, ow = UM[6][0] - 2;
      if (L.ohrring) { const p = P([-(ow + 12), 84]); T.form([ellipse(p[0], p[1], 10, 12)], C.gold, { d: 3, kontur: 3.6, schraff: false }); T.clip(0, ellipse(p[0], p[1], 5, 7), 0xe9e2d0); }
      if (L.augenklappe) { const q = (a) => a.map((p) => G(p)); T.linie(q([[-92, 176], [-40, 150], [30, 104]]), 7, TINTE, { a: 1, e: 1 }); T.form([kurve(q([[-58, 130], [-34, 150], [-8, 138], [-12, 100], [-40, 82], [-62, 98]]))], C.klappe, { d: 6, kontur: 5, schraff: false }); }
      if (L.zahnluecke && c.Z.mund !== 'zu' && c.Z.mund !== 'ernst') { const p = G([8, 47 - c.Z.mundAuf * 6]); T.clip(0, ellipse(p[0], p[1], 5, 7), 0x2a0a10); }
    },
    posen: {
      stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; grund(fig, { armX: nr === 1 ? 70 : 46 }); },
      bier_schuetten(fig, Z, K) {                                           // rechte Faust hält die Flasche schräg nach unten, Bier läuft heraus; linke Faust in der Hüfte
        K.becken.position.set(6, fig.hipY + 9, 0); K.bauch.rotation.z = 0.04; K.brust.rotation.z = -0.1; K.kopf.rotation.z = 0.06;
        fig.stelle('L', [140, fig.B]).stelle('R', [-150, fig.B]);
        fig.greife('R', [-380, fig.schY - 30], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'flasche'; Z.propW.R = 2.7; Z.giessen = 1;
        fig.greife('L', [fig.ctx.sk.schulter * 170 + 100, fig.hipY + 140], 0.95, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
      drohen(fig, Z, K) {                                                   // Säbel hoch über dem Kopf, linke Hand zeigt, breiter Stand
        K.becken.position.set(0, fig.hipY + 4, 0); K.brust.rotation.z = 0.06; K.kopf.rotation.z = -0.04; fig.stelle('L', [165, fig.B]).stelle('R', [-165, fig.B]);
        fig.greife('R', [-300, fig.schY + 340], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'saebel'; Z.propW.R = 0.25;
        fig.greife('L', [380, fig.schY - 20], 0.2); Z.hand.L = 'zeigen'; Z.arm.L = 'vor';
      },
      rudern(fig, Z, K) {                                                   // gebückt, beide Fäuste am Ruder, Ruder liegt schräg vor dem Körper
        K.becken.position.set(0, fig.hipY - 10, 0); K.bauch.rotation.z = 0.12; K.brust.rotation.z = 0.12; K.kopf.rotation.z = -0.08;
        fig.stelle('L', [190, fig.B]).stelle('R', [-190, fig.B]);
        const sx = fig.ctx.sk.schulter * 170;
        fig.greife('R', [-sx - 40, fig.schY - 260], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'ruder';
        fig.greife('L', [sx - 100, fig.schY - 170], null, { knick: 1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor'; Z.prop.L = 'ruder';
      },
      kind_halten(fig, Z, K) {                                              // rechte Faust hoch, hält ein Kind am Kragen; hämisches Grinsen
        K.becken.position.set(8, fig.hipY + 6, 0); K.brust.rotation.z = -0.08; K.kopf.rotation.z = 0.05; fig.stelle('L', [140, fig.B]).stelle('R', [-170, fig.B]);
        fig.greife('R', [-320, fig.schY + 300], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'stoff'; Z.propW.R = 0.1;
        fig.greife('L', [fig.ctx.sk.schulter * 170 + 100, fig.hipY + 140], 0.95, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
      stossen(fig, Z, K) {                                                  // schubst mit beiden offenen Händen zur Seite (Bild links), Oberkörper vor
        K.becken.position.set(-10, fig.hipY - 4, 0); K.bauch.rotation.z = 0.06; K.brust.rotation.z = 0.2; K.kopf.rotation.z = 0.04;
        fig.stelle('R', [-210, fig.B]).stelle('L', [150, fig.B]);
        fig.greife('R', [-560, fig.schY - 40], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
        fig.greife('L', [150, fig.schY - 120], null, { knick: -1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor';
      },
    },
  };
  return S;
}
const SPEZ = LEUTE.map((_, i) => null);
export const POSEN = spezi(0).posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleBandit(stil, { nr = 0, ...o } = {}) { const n = Math.max(0, Math.min(5, nr | 0)); return baueMensch(stil, SPEZ[n] ?? (SPEZ[n] = spezi(n)), o); }
