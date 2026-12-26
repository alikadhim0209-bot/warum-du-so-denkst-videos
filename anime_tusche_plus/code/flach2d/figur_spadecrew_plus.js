// figur_spadecrew_plus.js – Aces eigene Bande, die SPADE-PIRATEN (One Piece, Fan-Figuren) im „Stil 3 Tusche Plus“ (25.12.2026). Baut auf hilf_dorf_plus.js auf,
// gleicher Aufbau wie figur_shankscrew_plus.js (LEUTE-Tabelle + Beschreibung S je Person, baueMensch macht die Figur).
// erstelleSpadeCrew(stil, { x, y, massstab, nr }) → { wurzel, zustand, aktualisiere(), punkte(), pose(n), gesicht(n), greife, stelle, lider, mund, blick }.
//  0 VIZE (1,86 m = rund 1580 px, schlank): hellblaues welliges Haar bis zum Kinn, SCHWARZE AUGENMASKE, dunkle Jacke über hellem Hemd, rote Schärpe, Stiefel.
//  1 BREITER (1,90 m = rund 1615 px, breit): rotes Kopftuch mit Punkten, Stoppelbart, braune WESTE auf nackter Brust, nackte Arme, grüne Hose, Gürtel, Stiefel.
//  2 ZOPF (1,70 m = rund 1445 px, junge Frau): kastanienrotes Haar mit langem ZOPF über der Schulter, blaues Hemd, gelbe Schärpe, kurze Hose, Stiefel.
// Posen: stehen, jubel (rechte Faust hoch, linke Faust in der Hüfte), jubel_l (gespiegelt: linke Faust hoch), lachen_krug (Bierkrug in der rechten Faust),
//        zeigen (rechter Arm zeigt nach links im Bild), still (Kopf gesenkt, Hände neben den Hüften). Gesichter: laecheln, lachen, neutral, ernst, wut, traurig, schreck, hohn.
// crewSpezi(L) baut aus einer Zeile der Tabelle die Beschreibung S – figur_deckcrew_plus.js nutzt denselben Bau mit eigener Tabelle.
import { baueMensch, satz, kopfUm, haarVornZeichnen, haarHintenZeichnen, grund, sanft, kurve, ellipse, TINTE } from './hilf_dorf_plus.js';

const BASIS = { hautL: 0x7e4428, nagel: 0xfbdcc4, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5, gold: 0xf3c93c, schuhH: 0x8a6a48 };
export const SPADE_LEUTE = [
  { name: 'spade_vize', hoehe: 1.86, sk: { schulter: 0.96, hueft: 0.92, bein: 1.04, arm: 1.02 }, breit: 0.88, dick: 0.86, kopfG: 1.0, kopf: { breit: 78, kief: 0.9, lang: 236, kinn: 4 }, haut: 0xf2d0b0, hautS: 0xc89a78,
    haar: 0x7ab8e0, haarS: 0x486a85, haarR: 0x6497b8, haarLi: 0x2a3c4d, haarG: 0xbcdcf0, braue: 0x3f6a8c, iris: [0x1c2a3a, 0x3a6a90, 0x9ac0d8],
    oben: 'jacke', hemd: 0x2c3046, innen: 0xe8e2d2, aermel: 'lang', hose: 0x3a3a48, hoseL: 0x16161e, schuh: 0x2a2018, schuhArt: 'stiefel', haarArt: 'wellig', maske: true, schaerpe: 0xb4322c, knoepfe: true, v: 1 },
  { name: 'spade_breit', hoehe: 1.90, sk: { schulter: 1.2, hueft: 1.08, bein: 0.94, arm: 1.0 }, breit: 1.22, bauch: 0.12, dick: 1.24, kopfG: 1.06, kopf: { breit: 90, kief: 1.14, wange: 1.06, kinn: 0 }, haut: 0xd9a070, hautS: 0xa86e48,
    haar: 0x2a1c16, haarS: 0x120a08, haarG: 0x6a5648, braue: 0x1c120e, iris: [0x1c1210, 0x4a2f22, 0x8a5e44],
    oben: 'weste', weste: 0x8a5a30, westeS: 0x513623, westeR: 0x714a27, westeL: 0x2f1f17, westeG: 0xc4ac98, hemd: 0x8a5a30, aermel: 'nackt', hose: 0x4a6a3c, hoseL: 0x22341c, schuh: 0x3a2a1c, schuhArt: 'stiefel',
    haarArt: 'kurz', tuch: 0xc4382c, tuchPunkte: 0xf4ead8, bart: 'stoppel', guertel: 0x2a2018, ohrring: true, armX: 84, nase: 'breit' },
  { name: 'spade_zopf', hoehe: 1.70, sk: { schulter: 0.82, hueft: 0.94, bein: 1.02, arm: 0.96 }, breit: 0.78, dick: 0.74, kopfG: 1.0, kopf: { breit: 78, kief: 0.84, lang: 230, kinn: 2 }, haut: 0xf6d6b8, hautS: 0xd0a080,
    haar: 0x9a3a26, haarS: 0x5a1c12, haarG: 0xe08a5a, braue: 0x6a2616, iris: [0x1c3a22, 0x3a8a4a, 0x9ad8a0],
    oben: 'zu', hemd: 0x3d6aa8, hemdS: 0x263f66, hemdR: 0x32578a, hemdL: 0x17243b, hemdG: 0x9eb4d4, aermel: 'kurz', hose: 0x6a4a34, hoseL: 0x32221a, kurzhose: true, schuh: 0x3a2a1c, schuhArt: 'stiefel',
    haarArt: 'zopf', zopfBand: 0xf3c93c, schaerpe: 0xe8b830, frau: true, sommer: true, armX: 40 },
];

/** Faust in der Hüfte: Abstand der Hand von der Körpermitte, passend zur Hüftbreite der Figur. */
const hx = (fig) => Math.max(128 * fig.ctx.bx(960) + 44, fig.ctx.sk.schulter * 170 + 30);
/** Aus einer Zeile L der Tabelle die Beschreibung S für baueMensch (hilf_dorf_plus.js) bauen. */
export function crewSpezi(L) {
  const KF = { ...BASIS, haut: L.haut, hautS: L.hautS, hautH: 0xffffff, haar: L.haar, haarS: L.haarS, haarL: L.haarLi ?? L.haarS, haarG: L.haarG, braue: L.braue, hose: L.hose, hoseL: L.hoseL ?? 0x1a1a22, hemd: L.hemd, schuh: L.schuh, schuhH: 0x8a6a48 };
  const sat = (h, o) => satz(h, o), frau = !!L.frau;
  const S = {
    name: L.name, hoehe: L.hoehe, sk: L.sk, breit: L.breit, bauch: L.bauch ?? 0, dick: L.dick, kopfG: L.kopfG, hg: frau ? 1.2 : 1.34, kopfUmriss: kopfUm(L.kopf), farben: () => KF, zig: false,
    satz: (f) => ({
      haut: { h: f.haut, s: f.hautS, r: frau ? 0xe0a888 : 0xd89c72, l: 0x7e4428, g: 0xfde0c0 },
      hemd: L.hemdS ? { h: f.hemd, s: L.hemdS, r: L.hemdR, l: L.hemdL, g: L.hemdG } : sat(f.hemd, { g: 0xffffff }),
      hose: sat(f.hose, { g: 0xe8e0c0 }), schuh: sat(f.schuh || 0x3a2a1c, { g: 0x8a6a70 }),
      haar: { h: f.haar, s: f.haarS, r: L.haarR ?? f.haarS, l: L.haarLi ?? f.haarS, g: f.haarG }, bart: { h: L.bartFarbe ?? f.haar, s: f.haarS, r: f.haarS, l: f.haarS, g: f.haarG },
      innen: sat(L.innen ?? 0xe8e2d2, { g: 0xffffff }), weste: L.westeS ? { h: L.weste, s: L.westeS, r: L.westeR, l: L.westeL, g: L.westeG } : sat(L.weste ?? 0x8a5a30, { g: 0xc4ac98 }),
      tuch: sat(L.tuch ?? 0xc4382c), schaerpe: sat(L.schaerpe ?? 0xb4322c), guertel: sat(L.guertel ?? 0x2a2018, { g: 0x8a6a48 }), gold: { h: 0xf3c93c, s: 0xa8761c, r: 0xa8761c, l: 0x6a4a10, g: 0xfff0a0 },
      band: sat(L.zopfBand ?? 0xf3c93c), holz: sat(0xb07a40, { g: 0xd9a868 }),
    }),
    schuh: { art: L.schuhArt ?? 'schuh' }, fuss: frau ? 0.92 : 1.02, hoseLang: !L.kurzhose, hweit: frau ? 2 : 4, hemW: frau ? 46 : 52, thighW: 66, hl: L.kurzhose ? 0.95 : 0.78,
    aermel: { art: L.aermel ?? 'lang', satz: 'hemd', bund: L.aermel === 'lang', dick: frau ? 0.96 : 1.0 }, armHaar: L.aermel === 'nackt' && !frau, keineBrust: frau || L.oben !== 'hemd',
    augen: { cx: 37, ek: frau ? 0.86 : 0.78, bw: frau ? 6 : L.breit > 1.1 ? 11 : 8.5, by: 24, braue: L.braue, iris: L.iris, offen: frau ? 1.0 : 0.92 },
    nase: L.nase === 'breit' ? { rueck: [[-3, 114], [-10, 94], [-13, 78], [-4, 68], [12, 72]], fl: [[16, 74], [24, 82], [22, 90]], w: 5.4 } : frau ? { rueck: [[-1, 106], [-4, 92], [-5, 82], [0, 77], [6, 79]], fl: null, w: 3.6 } : undefined,
    hemdV: L.v ?? 0, hemdUnten: 900, lippe: frau ? 4.4 : 5,
    profil: frau ? (y) => (y < 960 ? 1.08 : y < 1070 ? 1.08 - 0.2 * (y - 960) / 110 : y < 1250 ? 0.88 + 0.12 * (y - 1070) / 180 : 1.0) : undefined,

    rumpf(c) {
      const { T, C, F, R, sp, rumpf } = c, U = 900;
      const AUSSEN = [[92, 1394], [150, 1366], [190, 1326], [190, 1256], [176, 1180], [156, 1090], [134, 1010], [128, 960], [128, U, 1]];
      if (L.oben === 'weste') {                                            // nackter Oberkörper (deckt die Standard-Haut ab), darüber die offene Weste
        const h = [[43, 1442], [45, 1404], [74, 1386], [112, 1374], [150, 1366], [188, 1326], [188, 1256], [174, 1180], [154, 1090], [134, 1010], [128, 940, 1]];
        const r = T.form([kurve(R([...h, ...sp(h, -1).reverse()]))], C.haut, { d: 20 }), kk = c.W.kopf;
        const ks = kurve([[-80, 60], [-66, 6], [-38, -30], [0, -44], [42, -36], [78, 0], [88, 60]]).map(([u, v]) => { const q = c.dreh([u * c.KG, v * c.KG], kk.a); return [kk.p[0] + q[0], kk.p[1] + q[1] + 4]; });
        const ab = (d) => ks.map(([u, v]) => [u + 2, v + d]);
        T.clip(r, ab(0), F.hautS); T.clip(r, ab(12), 0x3a1a18, { muster: 2 }); T.clip(r, ab(26), F.hautS);
        const l = (p, w, f = F.hautL) => T.linie(R(p), w, f, { ref: r });
        for (const s of [-1, 1]) { l(sp([[14, 1364], [44, 1359], [84, 1370]], s), 4); l(sp([[10, 1258], [48, 1238], [104, 1262]], s), 4.4); l(sp([[30, 1150], [36, 1100], [30, 1050]], s), 3); }
        l([[0, 1354], [1, 1290], [0, 1200]], 3.4); l([[0, 1180], [1, 1090], [0, 1010]], 3); l([[-9, 992], [0, 984], [9, 992]], 3.4); l([[-30, 1330], [-18, 1336], [-6, 1332]], 6, F.hautH);
        for (const s of [-1, 1]) {
          const w = T.form([kurve(R([[s * 62, 1394, 1], [s * 150, 1364], [s * 190, 1322], [s * 190, 1250], [s * 176, 1170], [s * 158, 1060], [s * 150, 936, 1], [s * 44, 930, 1], [s * 38, 1080], [s * 56, 1220], [s * 70, 1320]]))], C.weste, { d: 13 });
          T.falte(w, R([[s * 170, 1190], [s * 142, 1140], [s * 126, 1076]]), 12, C.weste); T.falte(w, R([[s * 150, 1030], [s * 120, 1000], [s * 96, 990]]), 10, C.weste);
          T.linie(R([[s * 50, 940], [s * 46, 1080], [s * 62, 1216], [s * 76, 1316]]), 3, C.weste.l, { ref: w, a: 0.9, e: 0.9 });
          for (let i = 0; i < 3; i++) { const p = rumpf([s * 64, 1120 - i * 62]); T.form([ellipse(p[0], p[1], 7.5, 7.5)], C.gold, { d: 2, kontur: 3, schraff: false }); }
        }
        return;
      }
      if (L.oben === 'jacke' || L.oben === 'zu') {                           // geschlossenes Oberteil in einem Stück (bei der Jacke: das helle Hemd darunter)
        const cs = L.oben === 'jacke' ? C.innen : C.hemd, tief = L.oben === 'jacke' ? 1356 : frau ? 1322 : 1344;
        const h = [[40, 1408, 1], ...AUSSEN];
        const r = T.form([kurve(R([[0, tief], ...h, ...sp(h, -1).reverse()]))], cs, { d: 17 });
        if (L.streifen) for (let y = 1384; y > 910; y -= 50) T.linie(R([[-200, y], [0, y - 6], [200, y]]), 21, L.streifen, { ref: r, a: 1, e: 1 });
        if (L.oben === 'zu') {
          for (const s of [-1, 1]) {
            if (!frau) { T.falte(r, R([[s * 172, 1240], [s * 140, 1212], [s * 120, 1172]]), 13, cs); T.falte(r, R([[s * 152, 1104], [s * 120, 1074], [s * 100, 1034]]), 12, cs); }
            T.falte(r, R([[s * 132, 1004], [s * 100, 990], [s * 70, 996]]), 11, cs);
            if (frau) { T.linie(R([[s * 30, 1218], [s * 80, 1204], [s * 134, 1230]]), 3, cs.l, { ref: r, a: 0.3, e: 0.3 }); T.falte(r, R([[s * 150, 1120], [s * 128, 1090], [s * 116, 1050]]), 9, cs); }
            const kr = T.form([kurve(R([[s * 39, 1418, 1], [s * 92, 1396], [s * 78, 1330, 1], [s * 30, 1338]]))], cs, { d: 8, kontur: 5.5, schraff: false }); T.linie(R([[s * 48, 1402], [s * 62, 1366], [s * 72, 1342]]), 2.2, cs.l, { ref: kr });
          }
          if (!L.streifen) { T.linie(R([[0, tief - 4], [1, 1150], [0, 990]]), 2.6, cs.l, { ref: r, a: 0.9, e: 0.9 });
            for (let i = 0; i < 4; i++) { const p = rumpf([10, 1270 - i * 74]); T.form([ellipse(p[0], p[1], 5.5, 5.5)], sat(0xf4ead8), { d: 2, kontur: 2.6, schraff: false }); } }
        }
      }
      if (L.oben === 'jacke' || L.oben === 'hemd') {
        c.standardRumpf();
        if (L.knoepfe) for (let i = 0; i < 3; i++) { const p = rumpf([-22, 1090 - i * 56]); T.form([ellipse(p[0], p[1], 7, 7)], C.gold, { d: 2, kontur: 3, schraff: false }); }
        if (L.weste) for (const s of [-1, 1]) {                             // Weste über dem Hemd (wie bei den Banditen)
          const w = T.form([kurve(R([[s * 60, 1392, 1], [s * 150, 1360], [s * 172, 1300], [s * 170, 1200], [s * 150, 1040], [s * 140, 950, 1], [s * 24, 950, 1], [s * 16, 1100], [s * 36, 1230], [s * 52, 1330]]))], C.weste, { d: 12 });
          T.falte(w, R([[s * 150, 1180], [s * 124, 1130], [s * 110, 1070]]), 11, C.weste); T.linie(R([[s * 22, 1100], [s * 40, 1220]]), 2.4, C.weste.l, { ref: w, a: 0.9, e: 0.9 });
          for (let i = 0; i < 4; i++) { const p = rumpf([s * 28, 1110 - i * 40]); T.form([ellipse(p[0], p[1], 5.5, 5.5)], C.gold, { d: 2, kontur: 2.6, schraff: false }); }
        }
      }
    },
    vorn(c) {
      const { T, C, R, rumpf } = c;
      if (L.guertel) {                                                      // Ledergürtel mit goldener Schnalle
        const g = T.form([kurve(R([[-134, 976, 1], [0, 966], [134, 976, 1], [136, 928, 1], [0, 918], [-136, 928, 1]]))], C.guertel, { d: 6, kontur: 5.5, schraff: false });
        T.linie(R([[-124, 962], [0, 952], [124, 962]]), 2.6, 0x8a6a48, { ref: g, a: 0.6, e: 0.6 });
        const p = rumpf([0, 946]); T.form([kurve([[p[0] - 26, p[1] - 24, 1], [p[0] + 26, p[1] - 24, 1], [p[0] + 26, p[1] + 24, 1], [p[0] - 26, p[1] + 24, 1]])], C.gold, { d: 4, kontur: 4.6, schraff: false });
        T.form([kurve([[p[0] - 12, p[1] - 11, 1], [p[0] + 12, p[1] - 11, 1], [p[0] + 12, p[1] + 11, 1], [p[0] - 12, p[1] + 11, 1]])], C.guertel, { d: 2, kontur: 2.6, schraff: false });
      }
      if (L.schaerpe) {                                                     // Tuch um die Hüfte mit hängendem Zipfel (auf der linken Hüfte, Bild rechts)
        const t = T.form([kurve(R([[-136, 994, 1], [0, 984], [136, 994, 1], [138, 926, 1], [60, 920], [0, 916], [-60, 920], [-138, 926, 1]])), kurve(R([[56, 940, 1], [108, 944, 1], [116, 826], [92, 736, 1], [48, 770, 1], [46, 860]]))], C.schaerpe, { d: 10, kontur: 5.5 });
        T.falte(t, R([[84, 932], [80, 850], [84, 780]]), 9, C.schaerpe); T.falte(t, R([[-70, 986], [-40, 960], [-10, 950]]), 9, C.schaerpe); T.linie(R([[-122, 974], [-40, 968], [50, 970], [124, 976]]), 2.8, C.schaerpe.l, { ref: t, a: 0.6, e: 0.6 });
        const k = rumpf([82, 958]); T.form([ellipse(k[0], k[1], 22, 20)], C.schaerpe, { d: 5, kontur: 5, schraff: false });
      }
    },
    kopfLinien(c, l, kf, r0) {
      const { T, C, F, Z } = c, g = (q) => q.map((p) => c.G(p));
      if (L.sommer) for (const s of [-1, 1]) for (const [u, v] of [[44, 88], [56, 92], [50, 80]]) { const p = c.G([s * u, v]); T.clip(r0, ellipse(p[0], p[1], 3.2, 2.8), 0xc88a62); }
      if (L.rot) for (const s of [-1, 1]) T.clip(r0, kurve(g([[s * 56, 80], [s * 82, 70], [s * 72, 44], [s * 46, 50]])), 0xe8705e, { alpha: 0.5 });
      if (L.narbe) { l([[52, 110], [62, 84], [54, 60]], 5, 0xa04a44, { a: 0.3, e: 0.3 }); for (const v of [100, 86, 72]) l([[48, v], [62, v - 2]], 2.4, 0xa04a44); }
      const bw = (q) => T.clip(r0, kurve(g(q)), C.bart.h);
      if (L.bart === 'voll') { bw([[-70, 112], [-60, 70], [-46, 60], [0, 62], [46, 60], [60, 70], [70, 112], [78, 60], [60, 10], [30, -14 - kf], [0, -20 - kf], [-30, -14 - kf], [-60, 10], [-78, 60]]); T.clip(r0, kurve(g([[-46, 60], [-26, 52], [0, 54], [26, 52], [46, 60], [30, 70], [0, 66], [-30, 70]])), C.bart.s);
        for (let i = 0; i < 14; i++) { const u = -56 + i * 8; l([[u, 56 - Math.abs(u) * 0.2], [u * 0.92, 18 - Math.abs(u) * 0.25]], 2.4, F.haarS, { a: 0.5, e: 0.5 }); } }
      if (L.bart === 'kinn') { bw([[-34, 30], [-18, 22], [0, 26], [18, 22], [34, 30], [28, 8], [16, -10 - kf], [0, -14 - kf], [-16, -10 - kf], [-28, 8]]); }
      if (L.bart === 'schnurr') { bw([[-50, 68], [-28, 62], [0, 66], [28, 62], [50, 68], [44, 52], [20, 56], [0, 58], [-20, 56], [-44, 52]]); l([[-52, 62], [-62, 46], [-58, 36]], 5, F.haar); l([[52, 62], [62, 46], [58, 36]], 5, F.haar); }
      if (L.bart === 'stoppel') for (let i = 0; i < 26; i++) { const u = -52 + (i % 13) * 8.4, v = i < 13 ? 62 : 24; l([[u, v + 3 - Math.abs(u) * 0.1], [u + 1.5, v - 3 - Math.abs(u) * 0.1]], 2.2, F.haarS, { a: 0.6, e: 0.6 }); }
      if (L.maske) {                                                        // schwarze Augenmaske: liegt auf der Haut, die Augen selbst bleiben frei (eigene Fläche)
        T.clip(r0, kurve(g([[-94, 146, 1], [-50, 154], [-12, 146], [0, 138], [12, 146], [50, 154], [94, 146, 1], [98, 116], [78, 92], [40, 88], [12, 100], [0, 110], [-12, 100], [-40, 88], [-78, 92], [-98, 116]])), 0x1a1820);
        l([[-80, 142], [-46, 148], [-16, 142]], 3, 0x5a5a78, { a: 0.3, e: 0.3 }); l([[80, 142], [46, 148], [16, 142]], 3, 0x5a5a78, { a: 0.3, e: 0.3 });
        const zu = Z.lid * Z.augeOffen * 0.92 < 0.08;                       // geschlossene oder lachende Augen: heller Bogen, sonst sähe man sie auf der Maske nicht
        if (Z.auge === 'bogen' || zu) for (const s of [-1, 1]) { const cx = s * 37, cy = 118, d = Z.auge === 'bogen' ? 1 : -0.4; l([[cx - 22, cy - 4 * d], [cx - 11, cy + 6 * d], [cx, cy + 9 * d], [cx + 11, cy + 6 * d], [cx + 22, cy - 4 * d]], 5, 0xe8e2d2, { a: 0.35, e: 0.35 }); }
      }
      if (frau) {                                                           // Wimpern außen, weiche Lippenfarbe
        for (const s of [-1, 1]) { l([[s * 58, 122], [s * 68, 128], [s * 74, 136]], 3.6, TINTE, { a: 0.6, e: 0.1 }); l([[s * 54, 114], [s * 64, 116]], 2.6, TINTE, { a: 0.6, e: 0.1 }); }
        if (Z.mundAuf < 0.12) l([[-20, 38], [0, 35], [20, 38]], 6, 0xd47a72, { a: 0.3, e: 0.3 });
      }
    },
    unterGesicht(c, kf) { if (L.bart !== 'voll') return; const { T, C } = c, b = (q) => q.map((p) => c.G(p));
      T.form([kurve(b([[-50, 20, 1], [-42, -22 - kf], [-20, -60 - kf], [0, -74 - kf], [20, -60 - kf], [42, -22 - kf], [50, 20, 1]]))], C.bart, { d: 6, kontur: 5.5, schraff: false }); },
    haarHinten(c) {
      if (L.haarArt === 'wellig') haarHintenZeichnen(c, { locken: [[[-56, 176], [-128, 84], 48, 0.2], [[-60, 132], [-132, 26], 46, 0.22], [[-52, 96], [-104, -18], 40, 0.14], [[56, 176], [130, 88], 48, -0.2], [[60, 132], [134, 30], 46, -0.22], [[52, 96], [106, -14], 40, -0.14]], kappe: [90, 102], h0: 130 });
      else if (L.haarArt === 'bob') haarHintenZeichnen(c, { locken: [[[-56, 176], [-118, 70], 50, 0.1], [[-60, 126], [-112, 14], 46, 0.04], [[56, 176], [120, 74], 50, -0.1], [[60, 126], [114, 18], 46, -0.04]], kappe: [90, 102], h0: 130 });
      else if (L.haarArt === 'zopf') haarHintenZeichnen(c, { locken: [[[-56, 176], [-106, 110], 42, 0.14], [[56, 176], [108, 114], 42, -0.14]], kappe: [88, 100], h0: 128 });
      else haarHintenZeichnen(c, { locken: [], kappe: [(L.kopf?.breit ?? 84) + 6, 100], h0: 126 });
    },
    haarVorn(c) {
      const hz = (o) => haarVornZeichnen(c, o), fr = [[[-84, 196], [-95, 70], 34, 0.08], [[84, 196], [97, 74], 34, -0.08]];
      const HAUBE = [[-88, 168, 1], [-94, 204], [-76, 240], [-36, 256], [0, 260], [36, 256], [76, 240], [94, 204], [88, 168, 1], [68, 200], [30, 208], [0, 204], [-30, 208], [-68, 200]];
      if (L.haarArt === 'wellig') hz({ locken: [[[-84, 196], [-102, 56], 36, 0.16], [[84, 196], [104, 60], 36, -0.16], [[-62, 208], [-84, 124], 30, 0.18], [[-34, 214], [-58, 138], 30, 0.18], [[-6, 216], [-26, 146], 28, 0.16], [[22, 214], [42, 148], 28, -0.16], [[50, 208], [72, 130], 28, -0.16]],
        haube: HAUBE, bueschel: [[[-60, 204], [-118, 226], 52, 0.22], [[-28, 228], [-62, 280], 50, 0.18], [[10, 236], [20, 290], 50, -0.14], [[48, 222], [116, 238], 52, -0.22]], linien: [[[-86, 170], [-96, 110]], [[86, 170], [98, 114]], [[-30, 192], [-40, 162]]], glanz: [[[-72, 232], [-42, 250], [-10, 254]]] });
      if (L.haarArt === 'bob') hz({ locken: [...fr, [[-72, 206], [-90, 96], 34, 0.1], [[-44, 214], [-70, 122], 32, 0.16], [[-12, 218], [-42, 134], 32, 0.2], [[20, 216], [-4, 146], 30, 0.2], [[50, 210], [70, 140], 28, -0.12]],
        haube: HAUBE, linien: [[[-86, 172], [-92, 110]], [[86, 172], [92, 114]], [[-34, 196], [-46, 160]], [[10, 200], [0, 168]]], glanz: [[[-70, 232], [-40, 250], [-8, 254]]] });
      if (L.haarArt === 'zopf') hz({ locken: [[[-84, 196], [-100, 44], 30, 0.1], [[84, 196], [100, 60], 28, -0.1], [[-60, 208], [-74, 134], 28, 0.1], [[-30, 212], [-46, 150], 28, 0.12], [[0, 214], [-6, 150], 28, 0.1], [[30, 212], [44, 152], 28, -0.12], [[58, 208], [72, 140], 28, -0.1]],
        haube: HAUBE, linien: [[[-86, 172], [-92, 120]], [[86, 172], [92, 124]], [[-28, 194], [-32, 166]]], glanz: [[[-70, 232], [-40, 250], [-8, 254]]] });
      if (L.haarArt === 'kurz' && L.pony) hz({ locken: [[[-50, 206], [-66, 142], 28, 0.12], [[-22, 210], [-34, 136], 28, 0.14], [[8, 210], [14, 140], 28, -0.1], [[36, 206], [54, 148], 26, -0.12]], haube: null, linien: [] });
      if (L.haarArt === 'kurz' || L.haarArt === 'glatze') for (const s of [-1, 1]) c.T.linie([[s * 90, 124], [s * 94, 164], [s * 78, 196]].map((q) => c.H(q)), L.haarArt === 'kurz' ? 13 : 11, c.F.haarS, { a: 0.1, e: 0.1, alpha: L.haarArt === 'kurz' ? 0.95 : 0.6 });
      if (L.haarArt === 'glatze') c.T.linie([[-52, 196], [-22, 212], [14, 212]].map((q) => c.H(q)), 6, 0xffffff, { a: 0.1, e: 0.1, alpha: 0.5 });
    },
    kopfOben(c) {
      const { T, C, H } = c;
      if (L.tuch) {                                                         // Kopftuch über dem ganzen Schädel, Knoten mit Zipfel an der Seite
        const kn = L.tuchKnoten ?? 1;
        const b = T.form([kurve([[-102, 162, 1], [-106, 214], [-76, 260], [0, 278], [76, 260], [106, 214], [102, 162, 1], [60, 186], [0, 192], [-60, 186]].map(H))], C.tuch, { d: 12, kontur: 5.5 });
        T.falte(b, [[-70, 204], [-44, 232], [-10, 240]].map(H), 9, C.tuch); T.falte(b, [[40, 206], [62, 226], [80, 222]].map(H), 8, C.tuch);
        if (L.tuchPunkte) for (const [u, v] of [[-66, 224], [-28, 250], [16, 256], [56, 236], [-44, 204], [4, 218], [44, 206], [84, 200], [-86, 196]]) { const p = H([u, v]); T.clip(b, ellipse(p[0], p[1], 7, 7), L.tuchPunkte); }
        if (L.tuchStreifen) for (let i = -3; i <= 3; i++) T.linie([[i * 26, 190], [i * 28, 274 - Math.abs(i) * 8]].map(H), 7, L.tuchStreifen, { ref: b, a: 1, e: 1 });
        T.form([kurve([[kn * 98, 190, 1], [kn * 138, 188], [kn * 158, 140], [kn * 126, 146], [kn * 108, 166, 1]].map(H))], C.tuch, { d: 6, kontur: 5, schraff: false });
        T.form([kurve([[kn * 100, 176, 1], [kn * 128, 150], [kn * 124, 96], [kn * 104, 112], [kn * 96, 150, 1]].map(H))], C.tuch, { d: 6, kontur: 5, schraff: false });
      }
    },
    vorKopf(c) {
      const { T, C, P, UM } = c, ow = UM[6][0] - 2;
      if (L.ohrring) { const p = P([-(ow + 12), 84]); T.form([ellipse(p[0], p[1], 9, 11)], C.gold, { d: 3, kontur: 3.4, schraff: false }); }
    },
    schulter(c, s) {
      if (L.haarArt !== 'zopf' || s < 0) return;                             // langer Zopf liegt über der linken Schulter (Bild rechts) auf der Brust
      const { T, C, F, rumpf, P } = c, a = P([90, 96]), e = rumpf([150, 1080]), seg = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; seg.push([a[0] + (e[0] - a[0]) * t + Math.sin(t * Math.PI) * 34 + c.wx(t) * 0.5, a[1] + (e[1] - a[1]) * t]); }
      T.linie(seg, 34, TINTE, { a: 1, e: 0.5 }); T.linie(seg, 25, F.haar, { a: 1, e: 0.5 });
      for (let i = 1; i < 10; i++) { const p = seg[i]; T.linie([[p[0] - 12, p[1] + 6], [p[0] + 10, p[1] - 6]], 3.2, F.haarS, { a: 1, e: 1 }); }
      const q = seg[9]; T.form([ellipse(q[0], q[1], 16, 10)], C.band, { d: 3, kontur: 3.6, schraff: false });
    },
    posen: {
      stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; grund(fig, { armX: L.armX ?? 52 }); },
      jubel(fig, Z, K) {                                                    // rechte Faust hoch über dem Kopf (Jubel), linke Faust in der Hüfte, Kopf im Nacken
        const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(4, fig.hipY + 12, 0); K.brust.rotation.z = -0.05; K.hals.rotation.z = -0.04; K.kopf.rotation.z = -0.08;
        fig.stelle('R', [-136, fig.B]).stelle('L', [150, fig.B]);
        fig.greife('R', [-sx - 120, fig.schY + 320], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor';
        fig.greife('L', [hx(fig), fig.hipY + 140], 0.95, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
      jubel_l(fig, Z, K) {                                                  // linke Faust hoch, rechte Faust in der Hüfte
        const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(-4, fig.hipY + 12, 0); K.brust.rotation.z = 0.05; K.hals.rotation.z = 0.04; K.kopf.rotation.z = 0.08;
        fig.stelle('L', [136, fig.B]).stelle('R', [-150, fig.B]);
        fig.greife('L', [sx + 120, fig.schY + 320], null, { knick: -1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor';
        fig.greife('R', [-hx(fig), fig.hipY + 140], -0.95, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
      },
      lachen_krug(fig, Z, K) {                                              // rechte Faust hebt den Bierkrug, Kopf im Nacken, linke Faust in der Hüfte
        const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(6, fig.hipY + 12, 0); K.brust.rotation.z = -0.05; K.hals.rotation.z = -0.06; K.kopf.rotation.z = -0.1;
        fig.stelle('R', [-132, fig.B]).stelle('L', [150, fig.B]);
        fig.greife('R', [-sx - 150, fig.schY + 120], null, { knick: 1 }); Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.prop.R = 'krug'; Z.propW.R = 0.12;
        fig.greife('L', [hx(fig), fig.hipY + 140], 0.95, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
      zeigen(fig, Z, K) {                                                   // rechter Arm weit nach links (Bild), Zeigefinger, Blick folgt; linke Hand in der Hüfte
        const sx = fig.ctx.sk.schulter * 170; K.becken.position.set(-4, fig.hipY + 10, 0); K.brust.rotation.z = 0.06; K.kopf.rotation.z = 0.04;
        fig.stelle('R', [-150, fig.B]).stelle('L', [130, fig.B]);
        fig.greife('R', [-sx - 520, fig.schY + 40], null, { knick: 1 }); Z.hand.R = 'zeigen'; Z.arm.R = 'vor'; Z.blick = [-0.6, 0];
        fig.greife('L', [hx(fig), fig.hipY + 140], 0.95, { knick: 1 }); sanft(K, 'L'); Z.hand.L = 'faust'; Z.arm.L = 'vor';
      },
      still(fig, Z, K) {                                                    // steht still, Kopf gesenkt, Hände neben den Hüften
        grund(fig, { armX: (L.armX ?? 52) - 10 }); K.brust.rotation.z = 0.02; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.08; Z.blick = [0.05, -0.7];
      },
    },
  };
  return S;
}
const SPEZ = [];
export const POSEN = crewSpezi(SPADE_LEUTE[0]).posen;
export { GRENZEN } from './hilf_dorf_plus.js';
export function erstelleSpadeCrew(stil, { nr = 0, ...o } = {}) { const n = Math.max(0, Math.min(SPADE_LEUTE.length - 1, nr | 0)); return baueMensch(stil, SPEZ[n] ?? (SPEZ[n] = crewSpezi(SPADE_LEUTE[n])), o); }
