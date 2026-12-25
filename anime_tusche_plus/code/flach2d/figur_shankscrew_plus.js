// figur_shankscrew_plus.js – Shanks’ Piraten-Crew (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (24.12.2026), Rückblende „vor 12 Jahren“. Baut auf hilf_dorf_plus.js auf.
// erstelleShanksCrew(stil, { x, y, massstab, nr }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
//  0 BEN BECKMAN (2,06 m = rund 1750 px): tiefschwarzes Haar zurückgekämmt mit einer Strähne im Gesicht, langer schwarzer ZOPF über der Schulter, schmale Augen, Zigarillo,
//    schwarzes langärmliges Hemd mit V-Ausschnitt, hellgrüne Hose, gelbes Tuch um die Hüfte, braune Stiefel, GEWEHR am Rücken (Lauf über der Schulter, Gurt quer über die Brust) (FIGUREN_REFERENZ).
//  1 LUCKY LOU (2,41 m = rund 2050 px, sehr rund, kurze Beine): grün-weiß gestreiftes Kopftuch und Hemd im selben Muster, runde Brille auf dem Kopftuch, hellbraune knielange Hose,
//    BLAUES Tuch um den Bauch, ROTE Schuhe, FLEISCHKEULE in der rechten Hand (in jeder Haltung). Film-Maßstab 0.8 empfohlen (Kopf und Ruffy zusammen im Hochformat).
//  2 YASOPP (1,83 m = rund 1555 px, schlank): blonde DREADLOCKS, Kopfbinde mit Schriftzeichen-Streifen, blaues T-Shirt, Jeans, dicke Lippen, normale Nase.
//  3–5 weitere Piraten: 3 kleiner breiter Matrose (dunkle Haut, lockiges Haar, blaues Kopftuch, goldener Zahn, ärmelloses Hemd, barfuß, Tattoo)  4 langer Dürrer mit Dreispitz und Feder, Schnurrbart,
//    roter Weste, weißem Rüschenhemd  5 kugeliger Smutje (Koch) mit weißer Kochmütze, Schürze, rotem Gesicht und Schnurrbart.
// Posen: stehen, aufschreien (erschrocken, Hände hoch), lachen_krug (Bierkrug hoch), zeigen. Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, kapsel, TINTE } from './hilf_dorf_plus.js';

const BASIS = { hautL: 0x7e4428, nagel: 0xf6d2b8, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5, gold: 0xe2b23c, schuhH: 0x8a6a48 };
const LEUTE = [
  { name: 'ben', hoehe: 2.06, sk: { schulter: 1.08, rumpf: 1.0, bein: 1.02, hueft: 1.0, arm: 1.02 }, breit: 1.0, dick: 1.04, kopfG: 1.0, kopf: { breit: 78, kief: 0.95, lang: 238, kinn: 4 }, haut: 0xe8bc94, hautS: 0xc0845c,
    haar: 0x14121a, haarS: 0x06050a, haarG: 0x585c82, braue: 0x0e0c12, hemd: 0x1f1e26, hose: 0xa8c47a, hoseL: 0x4a6a32, schuh: 0x6a4428, art: 'ben', zig: true, tuch: 0xe8c830, gewehr: true, v: 1, schmal: true },
  { name: 'lou', hoehe: 2.41, sk: { schulter: 1.2, rumpf: 1.0, bein: 0.7, hueft: 1.3, arm: 0.92 }, breit: 1.5, bauch: 0.7, dick: 1.4, kopfG: 1.16, kopf: { breit: 94, kief: 1.2, wange: 1.1, kinn: 0 }, haut: 0xe4b088, hautS: 0xbe7a56,
    haar: 0x6a3a1c, haarS: 0x3a1a0a, haarG: 0xa87040, braue: 0x4a2a14, hemd: 0x3f8f45, streifen: 0xf4f4ec, hose: 0xc8a070, hoseL: 0x6a4a2a, schuh: 0xc4262c, art: 'tuchlou', brille: true, bauchtuch: 0x2f64c8, fleisch: true, kurzhose: true },
  { name: 'yasopp', hoehe: 1.83, sk: { schulter: 0.96, hueft: 0.95, rumpf: 1.0, bein: 1.02 }, breit: 0.9, dick: 0.88, kopfG: 1.0, kopf: { breit: 78, kief: 0.95, kinn: 2 }, haut: 0xe4b48a, hautS: 0xbc8058,
    haar: 0xe8c04c, haarS: 0xa88226, haarG: 0xfff2a0, braue: 0xa88226, hemd: 0x2e6cc8, hose: 0x3a5a8c, hoseL: 0x1c2e50, schuh: 0xe8e4dc, art: 'dread', band: 0xe8e4dc, kurzarm: true, lippen: true },
  { name: 'crew3', hoehe: 1.70, sk: { schulter: 1.15, hueft: 1.08, bein: 0.9, arm: 0.96 }, breit: 1.18, dick: 1.18, kopfG: 1.08, kopf: { breit: 90, kief: 1.12, wange: 1.1, kinn: -2 }, haut: 0xa8704a, hautS: 0x7e4c30,
    haar: 0x1a1214, haarS: 0x080506, haarG: 0x5a4a60, braue: 0x120c0e, hemd: 0xeeeae0, hose: 0x8a6a44, hoseL: 0x4a321c, schuh: 0, art: 'kraus', tuch2: 0x2c5ab0, nackt: true, tattoo: true, goldzahn: true, kurzhose: true, barfuss: true },
  { name: 'crew4', hoehe: 1.96, sk: { schulter: 0.86, hueft: 0.86, bein: 1.06, arm: 1.06 }, breit: 0.82, dick: 0.82, kopfG: 0.98, kopf: { breit: 72, kief: 0.82, lang: 250, kinn: 12 }, haut: 0xf4d2b4, hautS: 0xd0a080,
    haar: 0x5a3a22, haarS: 0x2e1c10, haarG: 0xa07848, braue: 0x3e2614, hemd: 0xf4f0e6, weste: 0xb4262e, hose: 0x2a2a34, hoseL: 0x0e0e14, schuh: 0x1c1a20, art: 'dandy', schnurr: true, dreispitz: true, nase: 'lang' },
  { name: 'crew5', hoehe: 1.72, sk: { schulter: 1.1, hueft: 1.2, bein: 0.82, arm: 0.92 }, breit: 1.32, bauch: 0.55, dick: 1.28, kopfG: 1.12, kopf: { breit: 96, kief: 1.15, wange: 1.12, kinn: -4 }, haut: 0xf0b898, hautS: 0xcc8466,
    haar: 0xa06a3a, haarS: 0x6a4020, haarG: 0xe0a060, braue: 0x8a5a2a, hemd: 0xf6f4ee, hose: 0x5a5a64, hoseL: 0x2a2a34, schuh: 0x2a2018, art: 'koch', schnurr: true, koch: true, rot: true },
];

function spezi(nr) {
  const L = LEUTE[nr], KF = { ...BASIS, haut: L.haut, hautS: L.hautS, hautH: 0xffffff, haar: L.haar, haarS: L.haarS, haarL: L.haarS, haarG: L.haarG, braue: L.braue, hose: L.hose, hoseL: L.hoseL ?? 0x1a1a22, hemd: L.hemd, schuh: L.schuh, schuhH: 0x8a6a48 };
  const sat = (h, o) => satz(h, o), sk = L.sk;
  const S = {
    name: L.name, hoehe: L.hoehe, sk, breit: L.breit, bauch: L.bauch ?? 0, dick: L.dick, kopfG: L.kopfG, hg: 1.34, kopfUmriss: kopfUm(L.kopf), farben: () => KF, zig: !!L.zig,
    satz: (f) => ({
      haut: { h: f.haut, s: f.hautS, r: 0xd89c72, l: 0x7e4428, g: 0xfde0c0 }, hemd: sat(f.hemd, { g: 0xffffff }), hose: sat(f.hose, { g: 0xe8e0c0 }), schuh: sat(f.schuh || 0x3a2a1c, { g: 0x8a6a70 }), haar: { h: f.haar, s: f.haarS, r: f.haarS, l: f.haarS, g: f.haarG },
      tuch: sat(L.tuch ?? 0xe8c830), tuch2: sat(L.tuch2 ?? 0x2c5ab0), blau: sat(L.bauchtuch ?? 0x2f64c8), weste: sat(L.weste ?? 0xb4262e), weiss: sat(0xf6f4ee, { s: 0xb4b6c8, g: 0xffffff }), rotg: sat(0xc4262c), gold: sat(0xe2b23c, { g: 0xfff0a0 }), schw: sat(0x1c1b22, { g: 0x5a5a72 }),
      holz: sat(0xb07a40, { g: 0xd9a868 }), band: sat(L.band ?? 0xe8e4dc), gruen: sat(0x3f8f45),
    }),
    schuh: { art: L.barfuss ? 'barfuss' : nr === 0 || nr === 4 ? 'stiefel' : 'schuh' }, fuss: 1.02, hoseLang: !L.kurzhose, hweit: nr === 2 ? 2 : 4, hemW: nr === 2 ? 46 : 52, thighW: L.kurzhose ? 66 : 66, hl: L.kurzhose ? 0.95 : 0.78,
    aermel: { art: L.nackt ? 'nackt' : L.kurzarm ? 'kurz' : 'lang', satz: 'hemd', bund: nr !== 1 && !L.koch, dick: 1.0 }, armHaar: !!L.nackt,
    augen: { cx: 37, ek: nr === 0 ? 0.74 : 0.78, bw: nr === 0 ? 7.5 : nr === 1 ? 10 : 9, by: 24, braue: L.braue, iris: nr === 0 ? [0x0c0a10, 0x2a2430, 0x5a5068] : nr === 2 ? [0x1c2a3a, 0x3a6a90, 0x9ac0d8] : [0x1c1210, 0x4a2f22, 0x8a5e44], offen: nr === 0 ? 0.62 : 0.92 },
    nase: L.nase === 'lang' ? { rueck: [[-1, 120], [-4, 100], [-5, 70], [0, 40], [9, 44]], fl: [[12, 46], [16, 52]], w: 4.4 } : nr === 1 ? { rueck: [[-3, 112], [-10, 96], [-14, 80], [-5, 70], [14, 74]], fl: [[18, 76], [26, 84], [24, 92]], w: 5.6 } : nr === 3 ? { rueck: [[-4, 112], [-14, 92], [-18, 76], [-6, 66], [16, 70]], fl: [[20, 72], [30, 80], [28, 90]], w: 5.6 } : undefined,
    hemdV: L.v ?? 0, hemdUnten: 900, zustandNull: { stoffFarbe: 0xe8c830 },
    hemdMuster(c, r, s) { if (!L.streifen) return; for (let y = 1390; y > 900; y -= 46) c.T.linie(c.R([[s * 14, y], [s * 196, y - 8]]), 20, L.streifen, { ref: r, a: 1, e: 1 }); },
    rumpf(c) {
      const { T, C, R, rumpf } = c; c.standardRumpf();
      if (L.nackt) { /* ärmelloses Hemd: Armlöcher */ }
      if (L.v) for (const s of [-1, 1]) T.linie(R([[s * 6, 1146], [s * 24, 1250], [s * 46, 1340]]), 3, 0x6a6a80, { a: 0.4, e: 0.2 });
      if (L.koch) { const sch = T.form([kurve(R([[-96, 1180, 1], [96, 1180, 1], [128, 1060], [136, 900], [140, 560, 1], [-140, 560, 1], [-136, 900], [-128, 1060]]))], C.weiss, { d: 14, kontur: 5.5 });
        T.falte(sch, R([[-70, 1000], [-62, 800], [-70, 620]]), 12, C.weiss); T.falte(sch, R([[70, 980], [64, 800], [74, 640]]), 12, C.weiss); T.linie(R([[-60, 1180], [-24, 1230], [0, 1236], [24, 1230], [60, 1180]]), 3, 0x7a7e98, { ref: sch });
        for (let i = 0; i < 4; i++) { const p = rumpf([-20 + i * 14, 1180]); void p; } T.form([kurve(R([[-50, 860, 1], [50, 860, 1], [54, 780, 1], [-54, 780, 1]]))], C.weiss, { d: 4, kontur: 4.4, schraff: false }); }
      if (L.weste) for (const s of [-1, 1]) { const r = T.form([kurve(R([[s * 50, 1392, 1], [s * 140, 1366], [s * 160, 1300], [s * 156, 1190], [s * 140, 1060], [s * 120, 990, 1], [s * 20, 990, 1], [s * 12, 1110], [s * 30, 1230], [s * 46, 1330]]))], C.weste, { d: 12 });
        for (let i = 0; i < 5; i++) { const p = rumpf([s * 22, 1140 - i * 36]); T.form([ellipse(p[0], p[1], 7, 7)], C.gold, { d: 2, kontur: 3, schraff: false }); } T.falte(r, R([[s * 136, 1190], [s * 112, 1130], [s * 100, 1070]]), 11, C.weste); }
    },
    hosenVorn(c) {
      const { T, C, R, F } = c, BUND = [[-116, 960, 1], [0, 950], [116, 960, 1], [122, 908], [126, 870], [70, 828], [16, 800], [0, 796], [-16, 800], [-70, 828], [-126, 870], [-122, 908]];
      const r = T.flaeche([kurve(R(BUND))], { farbe: F.hose, kontur: 0 }); T.linie(R([[2, 940], [5, 870], [1, 800]]), 4.4, TINTE, { ref: r });
      for (const s of [-1, 1]) T.linie(R([[s * 58, 916], [s * 70, 890], [s * 112, 878]]), 3.4, F.hoseL, { ref: r });
      if (L.tuch && L.gewehr) {                                             // gelbes Tuch um die Hüfte mit hängendem Zipfel
        const t = T.form([kurve(R([[-134, 990, 1], [0, 980], [134, 990, 1], [136, 928, 1], [60, 922], [0, 918], [-60, 922], [-136, 928, 1]])), kurve(R([[-90, 940, 1], [-40, 936, 1], [-34, 820], [-52, 740, 1], [-100, 770, 1], [-104, 860]]))], C.tuch, { d: 10, kontur: 5.5 });
        T.falte(t, R([[-80, 930], [-76, 850], [-80, 780]]), 9, C.tuch); T.linie(R([[-120, 972], [-40, 966], [50, 968], [122, 974]]), 2.8, 0xa8881c, { ref: t, a: 0.6, e: 0.6 });
      }
      if (L.bauchtuch) { const t = T.form([kurve(R([[-150, 1060, 1], [0, 1048], [150, 1060, 1], [150, 960, 1], [0, 950], [-150, 960, 1]]))], C.blau, { d: 12, kontur: 5.5 }); T.falte(t, R([[-90, 1050], [-80, 1000], [-90, 960]]), 10, C.blau); T.falte(t, R([[70, 1050], [84, 1000], [76, 960]]), 10, C.blau);
        T.form([kurve(R([[10, 1010, 1], [60, 1030], [74, 940, 1], [30, 920, 1]]))], C.blau, { d: 4, kontur: 4.6, schraff: false }); }
    },
    vorn(c) {
      const { T, C, R, rumpf } = c;
      if (L.gewehr) {                                                       // Gurt quer über die Brust, Gewehrlauf ragt über die linke Schulter (Bild rechts) hoch
        const g = T.form([kurve(R([[-110, 1390, 1], [-86, 1400, 1], [150, 1000, 1], [124, 984, 1]]))], sat(0x4a2c18, { g: 0x8a5a3a }), { d: 5, kontur: 4.6, schraff: false }); void g;
        const a = rumpf([120, 1330]), b = rumpf([250, 1760]);
        T.linie([a, b], 24, TINTE, { a: 1, e: 1 }); T.linie([a, b], 14, 0x45465a, { a: 1, e: 1 }); T.linie([[a[0] - 3, a[1] + 6], [b[0] - 3, b[1] - 6]], 3.6, 0xaab0c8, { a: 0.5, e: 0.5 });
        T.form([kapsel([b[0] - 8, b[1] - 16], [b[0] + 10, b[1] + 44], 15, 11)], sat(0x6a4a2a), { d: 4, kontur: 4.6, schraff: false });
      }
      if (L.kurzhose || L.nackt) { /* nichts */ }
      if (L.fleisch) {                                                       // grüner Halsausschnitt / Brille: keine Teile am Rumpf nötig
      }
      if (L.tattoo) { const p = rumpf([-150, 1180]); T.linie([[p[0], p[1]], [p[0] + 16, p[1] - 30], [p[0] - 4, p[1] - 56]], 5, 0x2c5ab0, { a: 0.3, e: 0.3 }); }
    },
    kopfLinien(c, l, kf, r0) {
      const { T, C, F } = c, g = (q) => q.map((p) => c.G(p));
      if (nr === 0) { for (const s of [-1, 1]) l([[s * 32, 98], [s * 44, 92], [s * 58, 98]], 2.6, F.hautL, { a: 0.2, e: 0.2 }); l([[8, 40], [20, 42]], 2.4, F.hautL); }
      if (nr === 1) { for (const s of [-1, 1]) T.clip(r0, kurve(g([[s * 60, 70], [s * 84, 60], [s * 70, 36], [s * 48, 44]])), 0xe88a7a, { alpha: 0.55 }); }                                          // rote Pausbacken
      if (nr === 5) { for (const s of [-1, 1]) T.clip(r0, kurve(g([[s * 56, 80], [s * 82, 70], [s * 72, 44], [s * 46, 50]])), 0xe8705e, { alpha: 0.6 }); T.clip(r0, kurve(g([[-12, 104], [12, 104], [16, 80], [-16, 80]])), 0xe8705e, { alpha: 0.5 }); }
      if (nr === 3) { for (const s of [-1, 1]) l([[s * 62, 110], [s * 74, 114]], 2.4, F.hautL); }
      if (L.schnurr) { const w = nr === 4 ? 1.2 : 1; T.clip(r0, kurve(g([[-52 * w, 64], [-30, 60], [0, 62], [30, 60], [52 * w, 64], [40 * w, 54], [20, 56], [0, 58], [-20, 56], [-40 * w, 54]])), c.C.haar.h);
        l([[-54 * w, 62], [-68 * w, 48], [-60 * w, 36], [-50 * w, 42]], 5.4, F.haar); l([[54 * w, 62], [68 * w, 48], [60 * w, 36], [50 * w, 42]], 5.4, F.haar); }
      if (nr === 0) for (let i = 0; i < 8; i++) { const u = -36 + i * 10; l([[u, 12], [u + 1.5, 4 - kf]], 2, F.haarS, { a: 0.4, e: 0.4, alpha: 0.5 }); }
      if (L.lippen) l([[-30, 48], [0, 46], [30, 49]], 7, 0xc87a6a, { a: 0.3, e: 0.3 });
    },
    haarHinten(c) {
      if (L.art === 'ben') haarHintenZeichnen(c, { locken: [[[-56, 176], [-104, 108], 40, 0.14], [[56, 176], [104, 112], 40, -0.14]], kappe: [82, 100], h0: 130 });
      if (L.art === 'dread') haarHintenZeichnen(c, { locken: [[[-56, 176], [-130, 84], 30, 0.2], [[-62, 140], [-146, 30], 30, 0.18], [[-60, 104], [-128, -20], 30, 0.14], [[-50, 80], [-98, -50], 28, 0.1], [[56, 176], [132, 88], 30, -0.2], [[62, 140], [148, 34], 30, -0.18], [[60, 104], [130, -16], 30, -0.14], [[50, 80], [100, -46], 28, -0.1]], kappe: [82, 100], h0: 128 });
      if (L.art === 'tuchlou') haarHintenZeichnen(c, { locken: [], kappe: [100, 96], h0: 126 });
      if (L.art === 'kraus') haarHintenZeichnen(c, { locken: [], kappe: [100, 104], h0: 134, kringel: [[-94, 150, 26, 26], [96, 152, 26, 26], [-100, 112, 22, 22], [102, 114, 22, 22]] });
      if (L.art === 'dandy') haarHintenZeichnen(c, { locken: [[[-52, 176], [-96, 110], 38, 0.14], [[-56, 130], [-100, 56], 36, 0.1], [[52, 176], [98, 112], 38, -0.14], [[56, 130], [102, 58], 36, -0.1]], kappe: [78, 100], h0: 130 });
      if (L.art === 'koch') haarHintenZeichnen(c, { locken: [], kappe: [(L.kopf.breit + 6), 100], h0: 126 });
    },
    haarVorn(c) {
      const hz = (o) => haarVornZeichnen(c, o), fr = [[[-84, 196], [-95, 70], 32, 0.08], [[84, 196], [97, 74], 32, -0.08]];
      if (L.art === 'ben') hz({ locken: [...fr, [[-54, 210], [-76, 150], 28, 0.1], [[-26, 214], [-42, 158], 28, 0.1], [[0, 216], [6, 150], 26, 0.1], [[26, 214], [46, 156], 26, -0.1], [[52, 210], [74, 150], 26, -0.1], [[10, 216], [22, 70], 14, -0.1]],
        haube: [[-84, 170, 1], [-90, 204], [-72, 240], [-34, 256], [0, 260], [34, 256], [72, 240], [90, 204], [84, 170, 1], [64, 202], [28, 210], [0, 206], [-28, 210], [-64, 202]], linien: [[[-82, 172], [-88, 120]], [[82, 172], [88, 124]], [[-26, 196], [-30, 170]]], glanz: [[[-64, 232], [-36, 250], [-6, 254]]] });
      if (L.art === 'dread') hz({ locken: [...fr, [[-70, 206], [-110, 120], 24, 0.2], [[-46, 216], [-76, 130], 24, 0.14], [[-20, 222], [-30, 140], 24, 0.1], [[8, 224], [20, 140], 24, -0.1], [[36, 220], [60, 134], 24, -0.14], [[62, 210], [104, 124], 24, -0.2]],
        haube: [[-88, 172, 1], [-94, 206], [-76, 240], [-36, 256], [0, 262], [36, 256], [76, 240], [94, 206], [88, 172, 1], [66, 204], [28, 212], [0, 208], [-28, 212], [-66, 204]], bueschel: [[[-60, 214], [-120, 236], 36, 0.2], [[-24, 236], [-54, 290], 34, 0.14], [[18, 238], [32, 292], 34, -0.1], [[56, 220], [118, 244], 36, -0.2]], linien: [[[-84, 176], [-90, 130]], [[84, 176], [90, 132]]], glanz: [[[-70, 232], [-40, 250], [-8, 254]]] });
      if (L.art === 'dandy') hz({ locken: [...fr, [[-50, 208], [-66, 150], 28, 0.1], [[-20, 212], [-30, 152], 28, 0.1], [[14, 214], [20, 150], 26, -0.1], [[44, 210], [58, 154], 26, -0.1]],
        haube: [[-76, 166, 1], [-80, 200], [-62, 236], [-30, 250], [0, 254], [30, 250], [62, 236], [80, 200], [76, 166, 1], [58, 196], [26, 204], [0, 200], [-26, 204], [-58, 196]], linien: [[[-74, 170], [-80, 120]], [[74, 170], [80, 124]]], glanz: [[[-60, 226], [-30, 244], [0, 246]]] });
      if (L.art === 'kraus') hz({ locken: [], haube: [[-92, 170, 1], [-102, 210], [-84, 250], [-40, 270], [0, 276], [40, 270], [84, 250], [102, 210], [92, 170, 1], [70, 196], [30, 204], [0, 200], [-30, 204], [-70, 196]], kringel: [[-76, 226, 28, 26], [-44, 258, 28, 26], [-4, 268, 28, 26], [38, 258, 28, 26], [74, 228, 28, 26], [-100, 186, 22, 22], [100, 188, 22, 22]], glanz: [[[-60, 250], [-30, 264], [0, 268]]] });
      if (L.art === 'tuchlou') for (const s of [-1, 1]) c.T.linie([[s * 90, 130], [s * 94, 170], [s * 76, 200]].map((q) => c.H(q)), 12, c.F.haarS, { a: 0.1, e: 0.1, alpha: 0.9 });
    },
    kopfOben(c) {
      const { T, C, H, F } = c;
      if (L.art === 'tuchlou') {                                            // grün-weiß gestreiftes Kopftuch, Knoten hinten, Brille obenauf
        const b = T.form([kurve([[-102, 162, 1], [-106, 214], [-76, 262], [0, 280], [76, 262], [106, 214], [102, 162, 1], [60, 186], [0, 192], [-60, 186]].map(H))], C.gruen, { d: 12, kontur: 5.5 });
        for (let i = -4; i <= 4; i++) T.linie([[i * 22, 190], [i * 24, 276 - Math.abs(i) * 8]].map(H), 8, 0xf4f4ec, { ref: b, a: 1, e: 1 });
        T.form([kurve([[100, 190, 1], [140, 190], [156, 150], [126, 150], [110, 168, 1]].map(H))], C.gruen, { d: 6, kontur: 5, schraff: false });
        for (const s of [-1, 1]) { const p = H([s * 36, 232]); T.linie([[p[0] - 24, p[1] - 8], [p[0] + 24, p[1] + 8]], 4, 0x2a2a30, { a: 1, e: 1 }); const q = c.P([s * 36, 240]); T.form([ellipse(q[0], q[1], 26, 24)], sat(0xcfe8f4, { g: 0xffffff }), { d: 3, kontur: 5, schraff: false }); }
        T.linie([H([-10, 240]), H([10, 240])], 5, 0x2a2a30, { a: 1, e: 1 });
      }
      if (L.art === 'dread') { const b = T.form([kurve([[-96, 176, 1], [-60, 192], [0, 196], [60, 192], [96, 176, 1], [96, 148, 1], [60, 160], [0, 164], [-60, 160], [-96, 148, 1]].map(H))], C.band, { d: 6, kontur: 5, schraff: false });
        for (let i = 0; i < 6; i++) T.linie([[-60 + i * 22, 186], [-58 + i * 22, 168]].map(H), 6, 0x20202a, { ref: b, a: 1, e: 1 }); }
      if (L.tuch2) { const b = T.form([kurve([[-98, 182, 1], [-70, 216], [0, 228], [70, 216], [98, 182, 1], [98, 154, 1], [60, 164], [0, 168], [-60, 164], [-98, 154, 1]].map(H))], C.tuch2, { d: 8, kontur: 5.5 }); T.falte(b, [[-60, 204], [-30, 216], [0, 218]].map(H), 8, C.tuch2);
        T.form([kurve([[88, 160, 1], [132, 144], [140, 96], [112, 104], [96, 132, 1]].map(H))], C.tuch2, { d: 6, kontur: 5, schraff: false }); }
      if (L.dreispitz) { const b = T.form([kurve([[-160, 214, 1], [-120, 276], [-40, 262], [0, 300], [40, 262], [120, 276], [160, 214, 1], [100, 196], [0, 188], [-100, 196]].map(H))], C.schw, { d: 12, kontur: 6 });
        T.linie([[-150, 220], [-110, 266], [-40, 256]].map(H), 5, 0xc8a030, { ref: b, a: 0.5, e: 0.5 }); T.linie([[150, 220], [110, 266], [40, 256]].map(H), 5, 0xc8a030, { ref: b, a: 0.5, e: 0.5 });
        T.form([kurve([[60, 270, 1], [140, 400], [170, 380], [120, 300], [96, 262, 1]].map(H))], C.weiss, { d: 6, kontur: 5, schraff: false }); T.linie([[70, 276], [130, 380]].map(H), 3, 0xb4b6c8, { a: 0.4, e: 0.4 }); }
      if (L.koch) { const b = T.form([kurve([[-92, 172, 1], [-100, 220], [-120, 290], [-70, 340], [0, 354], [70, 340], [120, 290], [100, 220], [92, 172, 1], [50, 186], [0, 190], [-50, 186]].map(H))], C.weiss, { d: 14, kontur: 5.5 });
        T.falte(b, [[-80, 230], [-96, 290], [-50, 330]].map(H), 12, C.weiss); T.falte(b, [[50, 236], [70, 300], [40, 336]].map(H), 12, C.weiss); T.linie([[-90, 190], [0, 200], [90, 190]].map(H), 4, 0xb4b6c8, { ref: b }); }
    },
    vorKopf(c) {
      const { T, C, P, UM, G } = c, ow = UM[6][0] - 2;
      if (nr === 1 || nr === 5) { /* kein Zubehör */ }
      if (nr === 4) { for (const s of [-1, 1]) { const p = P([s * (ow + 12), 84]); T.form([ellipse(p[0], p[1], 8, 10)], C.gold, { d: 3, kontur: 3.4, schraff: false }); } }
      if (L.goldzahn && c.Z.mund !== 'zu' && c.Z.mund !== 'ernst') { const p = G([-10, 50 - c.Z.mundAuf * 6]); T.clip(0, ellipse(p[0], p[1], 6, 8), 0xe2b23c); }
      if (nr === 0) { const q = (a) => a.map((p) => G(p)); T.linie(q([[10, 200], [4, 150], [14, 110], [22, 92]]), 9, c.F.haar, { a: 0.2, e: 0.2 }); T.linie(q([[10, 196], [8, 150], [16, 114]]), 3, 0x585c82, { a: 0.3, e: 0.3 }); }
    },
    schulter(c, s) {
      if (nr !== 0 || s < 0) return;                                          // Zopf liegt über der linken Schulter (Bild rechts) auf die Brust
      const { T, C, F, rumpf, P } = c, a = P([92, 100]), b = rumpf([150, 1230]), c1 = rumpf([176, 1120]);
      const pts = [a, [a[0] + 28, a[1] - 100], [b[0] + 20, b[1] + 60], [b[0] + 10, b[1] - 40], c1];
      void pts; const seg = []; for (let i = 0; i <= 9; i++) { const t = i / 9; seg.push([a[0] + (c1[0] - a[0]) * t + Math.sin(t * Math.PI) * 38, a[1] + (c1[1] - a[1]) * t]); }
      T.linie(seg, 30, TINTE, { a: 1, e: 0.6 }); T.linie(seg, 21, F.haar, { a: 1, e: 0.6 });
      for (let i = 1; i < 9; i++) { const p = seg[i]; T.linie([[p[0] - 10, p[1] + 5], [p[0] + 8, p[1] - 5]], 3, 0x585c82, { a: 1, e: 1 }); }
      T.form([ellipse(seg[9][0], seg[9][1], 10, 12)], C.gold, { d: 2, kontur: 3, schraff: false });
    },
    halten(c, X) {
      if (!L.fleisch) return;
    },
    posen: {
      stehen(fig, Z, K) {
        K.kopf.rotation.z = 0.02; grund(fig, { armX: nr === 1 ? 110 : 52 });
        if (L.fleisch) { const sx = fig.ctx.sk.schulter * 170; fig.greife('R', [-sx - 150, fig.schY - 330], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'fleisch'; Z.propW.R = 0.35; }
      },
      aufschreien(fig, Z, K) {                                              // erschrocken: beide Hände hoch neben den Kopf, Mund weit auf, Rumpf zuckt zurück
        const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(0, fig.hipY + 6, 0); K.brust.rotation.z = 0.08; K.hals.rotation.z = -0.06; K.kopf.rotation.z = -0.06;
        fig.stelle('L', [140, fig.B]).stelle('R', [-140, fig.B]);
        fig.greife('R', [-sx - 130, fig.schY + 250], null, { knick: 1 }); Z.hand.R = 'offen'; Z.arm.R = 'vor';
        fig.greife('L', [sx + 130, fig.schY + 250], null, { knick: -1 }); Z.hand.L = 'offen'; Z.arm.L = 'vor'; Z.mundAuf = 0.7;
        if (L.fleisch) { Z.prop.R = 'fleisch'; Z.propW.R = 0.5; Z.hand.R = 'faust'; }
      },
      lachen_krug(fig, Z, K) {                                              // rechte Faust hebt den Bierkrug, Kopf im Nacken, linke Faust in der Hüfte
        const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(6, fig.hipY + 12, 0); K.brust.rotation.z = -0.05; K.hals.rotation.z = -0.06; K.kopf.rotation.z = -0.1;
        fig.stelle('R', [-132, fig.B]).stelle('L', [150, fig.B]);
        fig.greife('R', [-sx - 150, fig.schY + 120], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'krug'; Z.propW.R = 0.12;
        fig.greife('L', [sx + 100, fig.hipY + 140], 0.95, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
      zeigen(fig, Z, K) {                                                   // rechter Arm weit nach links (Bild), Zeigefinger, Blick folgt; linke Hand in der Hüfte
        const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(-4, fig.hipY + 10, 0); K.brust.rotation.z = 0.06; K.kopf.rotation.z = 0.04;
        fig.stelle('R', [-150, fig.B]).stelle('L', [130, fig.B]);
        fig.greife('R', [-sx - 520, fig.schY + 40], null, { knick: 1 }); Z.hand.R = 'zeigen'; Z.arm.R = 'vor'; Z.blick = [-0.6, 0];
        fig.greife('L', [sx + 100, fig.hipY + 140], 0.95, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
    },
  };
  return S;
}
const SPEZ = [];
export const POSEN = spezi(0).posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleShanksCrew(stil, { nr = 0, ...o } = {}) { const n = Math.max(0, Math.min(5, nr | 0)); return baueMensch(stil, SPEZ[n] ?? (SPEZ[n] = spezi(n)), o); }
