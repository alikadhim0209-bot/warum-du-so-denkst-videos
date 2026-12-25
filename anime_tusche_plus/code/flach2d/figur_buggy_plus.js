// figur_buggy_plus.js – Buggy der Clown (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
// erstelleBuggy(stil,{x,y,massstab})   1,92 m ≈ 1630 px (Ruffy 1,74 m = 1479 px).
// Merkmale (Alis Auftrag, Wiki per Abruf gesperrt – Farben vorläufig): weiß geschminktes Gesicht, GROSSE rote runde Nase, dicke rote Lippen, dunkle Augenschminke,
//   gekreuzte Knochen als Schminke auf der Stirn, blaue Haare in zwei Zöpfen (mit Bändern), roter Piratenhut mit weißem Totenkopf und Goldrand,
//   rot-weiß gestreiftes Hemd, kurzer blauer Mantel (Umhang) mit Goldsaum, dunkle Hose, schwarze Stiefel mit Goldschnalle, Gürtel mit Goldschnalle.
// Zustand: fig.zustand.teilen 0..1 = Oberkörper löst sich am Gürtel und schwebt nach oben (Hose/Beine bleiben stehen);
//          fig.zustand.handAb.L / .R = Pixel (≈0..160): die Hand löst sich vom Unterarm und schwebt;
//          fig.zustand.messerHut = 1: Strohhut in der linken Hand, Messer in der rechten Hand (Pose messer_hut).
// Posen: stehen, messer_hut, lachen, wegfliegen. Gesichter: laecheln (Standard), neutral, ernst, wut, traurig, schreck, lachen, hohn. FARBEN: siehe FB.
import { baueMensch, satz, hose, schuh, huefteFuellen, strohhut, sanft, B, kurve, ellipse, TINTE, GES } from './hilf_eastblue_plus.js';

export const FB = {
  haut: 0xf6e9de, hautS: 0xd2b2a6, hautL: 0x8a5a58, hautH: 0xffffff, nagel: 0xf2d4cc, nase: 0xe3262e, nasenS: 0x9a1420, lippe: 0xd2162c, lid: 0x5a2a7a,
  haar: 0x2f78e0, haarS: 0x1a4aa0, haarL: 0x12307a, haarG: 0x9cd0ff, braue: 0x1b2a6a, band: 0xf2c230,
  hutR: 0xc4202a, hutS: 0x7e1019, gold: 0xe2b23c, schaedel: 0xf7f4ea,
  umhang: 0x2d4399, umhangS: 0x141d52, umhangL: 0x8aa0e0, hemdW: 0xf7f4ec, hemdR: 0xd2232d, hose: 0x3d3a66, stiefel: 0x17151b, mund: 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5,
};
const C = {
  haut: satz(FB.haut, { s: FB.hautS, l: FB.hautL, g: FB.hautH, r: 0xe2c4b6 }), haar: satz(FB.haar, { s: FB.haarS, l: FB.haarL, g: FB.haarG, r: 0x2457b8 }),
  nase: satz(FB.nase, { s: FB.nasenS, l: 0x520a10, g: 0xff9a8a, r: 0xb81822 }), hut: satz(FB.hutR, { s: FB.hutS, l: 0x420810, g: 0xf27a74, r: 0xa01824 }),
  gold: satz(FB.gold, { s: 0xa8761c, l: 0x6e4a10, g: 0xfff0a0, r: 0xcf9c2c }), umhang: satz(FB.umhang, { s: FB.umhangS, l: 0x6a7ac8, g: FB.umhangL, r: 0x3552b4 }),
  hemd: satz(FB.hemdW, { s: 0xb6b9c9, r: 0xd8dae4, l: 0x7c8198, g: 0xffffff }), rot: satz(FB.hemdR, { s: 0x84141e, r: 0xb2202a, l: 0x560b12, g: 0xee6a60 }),
  hose: satz(FB.hose, { s: 0x1c1a3a, r: 0x2c2a52, l: 0x13122a, g: 0x7a78b4 }), stiefel: satz(FB.stiefel, { s: 0x07070a, r: 0x34364a, l: 0x50546c, g: 0x9aa0b8 }),
  stahl: satz(0xc3cad6, { s: 0x8890a4, r: 0xe0e6f0, l: 0x5a6074, g: 0xffffff }), griff: satz(0x4a2c1a, {}), schwarz: satz(0x15141a, { s: 0x07070a, r: 0x2c2e44, l: 0x4a4e68, g: 0x6a7090 }),
};

function spec() {
  const S = {
    beinHautSichtbar: false, name: 'buggy', hoehe: 1.92, F: FB, C, dim: { bein: 1.0, torso: 1.0, arm: 1.0, sw: 0.95, hw: 0.9, dik: 0.95 }, handGr: 1.25, fingerDick: 0.9, haarHoch: 40, teilbar: true, achselAus: true, teilHub: 170,
    zustand: { messerHut: 0 }, nullZustand: { messerHut: 0 },
    kopf: { KG: 1.06, um: [[0, -16], [22, -14], [46, 0], [66, 28], [78, 66], [84, 108], [84, 150], [78, 196], [48, 226], [0, 233]], lippeB: 7, lippeF: FB.lippe,
      ohr: [[78, 132], [92, 142], [103, 130], [100, 106], [90, 90], [80, 92]], stirnSchatten: [[-100, 176, 1], [-56, 192], [0, 188], [56, 194], [100, 180, 1], [100, 250, 1], [-100, 250, 1]],
      auge: { x: 36, y: 120, ek: 0.78, braueB: 9.5, braueF: FB.braue, braueAb: 30, iris: [0x101a40, 0x2a4690, 0x7aa0e0] } },
    arm: { farbe: C.hemd, laenge: 1, breite: 1.0, manschette: C.rot,
      zusatz(c, X, { b, r }) { for (let t = 0.03; t < 0.92; t += 0.14) c.T.linie([b.an(t, -1.02), b.an(t + 0.01, 0), b.an(t, 1.02)], 11, FB.hemdR, { ref: r, a: 1, e: 1 }); } },
    haarHinten(c) {
      const { T, H, straehne, C: CC } = c, h = ([u, v]) => H([u - c.si * 30, v]);
      const l = [[[-56, 174], [-120, 110], 46, 0.14], [[-62, 136], [-124, 50], 44, 0.12], [[56, 174], [122, 112], 46, -0.14], [[62, 136], [126, 52], 44, -0.12]];
      T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 128, 90, 98).map(h)], CC.haar, { kontur: 6, d: 8, schraff: false });
    },
    kopfVorAugen(c, l) {
      const { T, G } = c, g = (q, v = 0) => q.map((p) => G(p, v));
      for (const s of [-1, 1]) T._poly(g(ellipse(s * 36, 122, 38, 28), 2), FB.lid, { alpha: 0.4 });
    },
    kopfDetails(c, l, r) {
      const { T, G } = c, g = (q, v = 0) => q.map((p) => G(p, v));
      for (const s of [-1, 1]) { l([[s * 14, 98], [s * 36, 92], [s * 60, 100]], 4, FB.lid, { a: 0.8, e: 0.8 }); }
      for (const [a, b] of [[[-26, 148], [26, 178]], [[26, 148], [-26, 178]]]) { l([a, b], 8, 0x2a1630, { a: 1, e: 1 }); l([a, b], 5, FB.schaedel, { a: 1, e: 1 }); }
      for (const p of [[-28, 148], [-24, 144], [28, 148], [24, 144], [-28, 178], [-24, 182], [28, 178], [24, 182]]) T.flaeche([g(ellipse(p[0], p[1], 5.5, 5.5), 2)], { farbe: FB.schaedel, kontur: 2.2 });
      // dicke rote Lippenschminke um den Mund
      T.flaeche([g(ellipse(0, 40, 54, 24), 2)], { farbe: FB.lippe, kontur: 0 });
      // riesige rote Nase
      const nz = ellipse(4, 80, 38, 36).map((p) => G(p, 16));
      T.form([nz], C.nase, { d: 9, kontur: 5.5, schraff: false });
      T._poly(ellipse(-8, 94, 9, 12).map((p) => G(p, 17)), 0xffc8bc, { alpha: 0.8 });
      l([[-24, 52], [-14, 46], [-2, 44]], 3, FB.nasenS, { a: 0.5, e: 0.5 });
    },
    haarVorn(c) {
      const { T, H, P, straehne, C: CC } = c, h = ([u, v, e]) => H([u + c.si * 14, v, e]);
      const bang = [[[-84, 190], [-98, 100], 30, 0.1], [[84, 190], [100, 104], 30, -0.1], [[-66, 196], [-78, 130], 24, 0.08], [[66, 196], [80, 134], 24, -0.08]];
      T.form(bang.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), CC.haar, { kontur: 4, d: 6, schraff: false });
      // zwei Zöpfe hängen vorn über die Schultern: Glieder als überlappende Ovale
      for (const s of [-1, 1]) {
        const ph = (t) => [s * (96 + 10 * Math.sin(t * 3)) + s * t * 18, 90 - t * 290];
        for (let i = 0; i < 9; i++) { const [u, v] = ph(i / 8.5); const e = ellipse(u, v, 25 - i * 0.9, 24 - i * 0.5).map((p) => P(p)); T.form([e], CC.haar, { kontur: 4.6, d: 6, schraff: false }); T.linie([[u - 18, v + 6], [u + 6, v - 4]].map((p) => P(p)), 2.4, FB.haarL, { a: 0.7, e: 0.7 }); }
        const [bu, bv] = ph(1.0); T.form([ellipse(bu, bv - 24, 22, 14).map((p) => P(p))], satz(FB.band), { d: 5, kontur: 4.6, schraff: false });
        const sp2 = straehne([bu, bv - 36], [bu + s * 8, bv - 120], 30, s * 0.1, 3).map((p) => P(p)); T.form([sp2], CC.haar, { kontur: 4.4, d: 5, schraff: false });
      }
    },
    kopfAuf(c) {
      const { T, H } = c, n = (q) => q.map(([u, v, e]) => H([u * 0.82, (v - 150) * 0.82 + 150 + 52, e]));
      // Piratenhut: breite aufgebogene Krempe, runde Krone, Goldrand, weißer Totenkopf mit gekreuzten Knochen
      const brim = T.form([kurve(n([[-214, 196, 1], [-190, 170], [-110, 154], [0, 148], [110, 154], [190, 170], [214, 196, 1], [226, 262], [190, 234], [120, 218], [0, 212], [-120, 218], [-190, 234], [-226, 262]]))], C.hut, { d: 12, kontur: 6 });
      T.linie(n([[-206, 204], [-120, 160], [0, 154], [120, 160], [206, 204]]), 5, FB.gold, { ref: brim });
      T.linie(n([[-214, 226], [-130, 232], [0, 224], [130, 232], [214, 226]]), 3, FB.hutS, { ref: brim, a: 0.8, e: 0.8 });
      const kr = T.form([kurve(n([[-104, 196, 1], [-112, 250], [-100, 310], [-60, 352], [0, 366], [60, 352], [100, 310], [112, 250], [104, 196, 1], [56, 178], [0, 172], [-56, 178]]))], C.hut, { d: 22, kontur: 6 });
      T.falte(kr, n([[-70, 320], [-84, 260], [-80, 214]]), 11, C.hut); T.falte(kr, n([[56, 330], [74, 270], [72, 220]]), 10, C.hut);
      T.linie(n([[-98, 214], [-60, 194], [0, 190], [60, 194], [98, 214]]), 7, FB.gold, { ref: kr });
      T.flaeche([ellipse(0, 280, 46, 44).map((p) => n([p])[0])], { farbe: FB.schaedel, kontur: 4 });
      T.flaeche([n(ellipse(0, 246, 26, 20))].map((q) => q), { farbe: FB.schaedel, kontur: 4 });
      for (const sx of [-1, 1]) T.flaeche([ellipse(sx * 17, 284, 12, 14).map((p) => n([p])[0])], { farbe: 0x15131a, kontur: 0 });
      T.flaeche([[[0, 268], [-6, 256], [6, 256]].map((p) => n([p])[0])], { farbe: 0x15131a, kontur: 0 });
      for (const t of [-12, -4, 4, 12]) T.linie(n([[t, 240], [t, 252]]), 2.4, 0x15131a);
      for (const [a, b] of [[[-52, 222], [52, 188]], [[52, 222], [-52, 188]]]) { T.linie(n([a, b]), 11, 0x15131a, { a: 1, e: 1 }); T.linie(n([a, b]), 7, FB.schaedel, { a: 1, e: 1 }); }
    },
    hinten(c) {
      const { T, R, C: CC } = c, a = c.wx(0.5), w = c.wx(1), y = c.wy(1);
      const r = T.form([kurve(R([[-60, 1404], [0, 1410], [60, 1404], [150, 1374], [214, 1318], [246, 1180], [262 + a, 960], [282 + w, 700], [292 + w, 560 + y, 1], [200 + w, 540 + y], [100 + w, 566 + y], [0 + w, 546 + y], [-100 + w, 566 + y], [-200 + w, 540 + y], [-292 + w, 560 + y, 1], [-282 + w, 700], [-262 + a, 960], [-246, 1180], [-214, 1318], [-150, 1374]]))], CC.umhang, { d: 22 });
      for (const [u, o, b] of [[-220, 1150, 16], [-150, 980, 14], [220, 1120, 16], [150, 940, 14], [-60, 800, 13], [80, 780, 13]]) T.falte(r, R([[u, o], [u + (u < 0 ? -8 : 8) + a * 0.5, (o + 580) / 2], [u + (u < 0 ? -14 : 14) + w, 574 + y]]), b, CC.umhang);
      T.linie(R([[-288 + w, 576 + y], [-100 + w, 560 + y], [100 + w, 566 + y], [288 + w, 574 + y]]), 6, FB.gold, { ref: r });
    },
    vornSchulter(c) {
      const { T, R, C: CC } = c;
      for (const s of [-1, 1]) {
        const p = [[s * 40, 1412, 1], [s * 100, 1404], [s * 176, 1378], [s * 224, 1324], [s * 236, 1262, 1], [s * 206, 1278], [s * 162, 1314], [s * 106, 1350], [s * 56, 1368, 1]];
        const r = T.form([kurve(R(p))], CC.umhang, { d: 13, kontur: 6.5 });
        T.linie(R([[s * 52, 1402], [s * 104, 1392], [s * 170, 1364], [s * 214, 1320]]), 4.6, FB.umhangL, { ref: r, a: 0.3, e: 0.2 });
        T.linie(R([[s * 60, 1366], [s * 110, 1348], [s * 164, 1312], [s * 206, 1278]]), 5, FB.gold, { ref: r });
        T.flaeche([ellipse(...R([[s * 52, 1384]])[0].slice(0, 2), 9, 9)], { farbe: FB.gold, kontur: 3 });
      }
    },
    huefte(c) { huefteFuellen(c, C.hose); },
    beinKleid(c, s) { hose(c, s, { farbe: C.hose, weite: 1.0, fin: 44, knie: 52 }); },
    schuh(c, s, fp, r) { schuh(c, s, fp, r, { farbe: C.stiefel, schaft: 0.2, spitze: 14, absatz: 12 }); },
    rumpfKleid(c) {
      const { T, R, sp, C: CC } = c;
      const pts = [[-38, 1412, 1], [-92, 1394], [-150, 1366], [-190, 1326], [-190, 1256], [-176, 1180], [-156, 1090], [-134, 1010], [-128, 960], [-128, 924, 1], [128, 924, 1], [128, 960], [134, 1010], [156, 1090], [176, 1180], [190, 1256], [190, 1326], [150, 1366], [92, 1394], [38, 1412, 1], [16, 1370], [0, 1346], [-16, 1370]];
      const r = T.form([kurve(R(pts))], CC.hemd, { d: 17 });
      for (let y = 940; y < 1420; y += 52) T.clip(r, R([[-200, y], [200, y], [200, y + 26], [-200, y + 26]]), FB.hemdR);
      T.falte(r, R([[-150, 1220], [-128, 1180], [-110, 1120]]), 11, CC.hemd); T.falte(r, R([[150, 1100], [124, 1070], [104, 1020]]), 11, CC.hemd);
      T.linie(R([[0, 1340], [0, 1100], [0, 940]]), 2.4, 0x7c8198, { ref: r, a: 0.8, e: 0.8 });
      // Gürtel mit Goldschnalle
      const g = T.form([kurve(R([[-134, 986, 1], [134, 986, 1], [136, 934, 1], [-136, 934, 1]]))], CC.schwarz, { d: 9, kontur: 5.5 });
      T.linie(R([[-126, 976], [-20, 972], [126, 976]]), 2.6, 0x6a7090, { ref: g, a: 0.6, e: 0.6 });
      const sn = T.form([kurve(R([[-34, 996, 1], [34, 996, 1], [34, 924, 1], [-34, 924, 1]]))], CC.gold, { d: 6, kontur: 5.5 });
      T.form([kurve(R([[-18, 976, 1], [18, 976, 1], [18, 944, 1], [-18, 944, 1]]))], CC.schwarz, { d: 3, kontur: 4, schraff: false }); void sn;
    },
    schnitt(c, phase) {                                                                                     // sauberer Schnitt am Gürtel, wenn der Oberkörper schwebt
      const { T, R } = c, y = 930, r = c.rumpf(c.pre([0, y])), w = 128 * c.D.sw;
      T.flaeche([ellipse(r[0], r[1] + (phase === 'oben' ? 0 : 0), w, 16)], { farbe: phase === 'oben' ? 0xe8b8b0 : 0xe8b8b0, kontur: 5 });
      void R;
    },
    handNach(c, X, info) {
      const { Z, T } = c; if (!Z.messerHut || !info?.P) return;
      const w = c.W()['hand_' + X], P = info.P;
      if (X === 'L') {                                                                                    // Strohhut hängt unter der Hand
        const o = [w.p[0] + 4, w.p[1] - 236], k = 1.1, a = 0.1;
        strohhut(c, ([u, v, e]) => { const q = c.dreh([u * k, (v - 165) * k], a); return [o[0] + q[0], o[1] + q[1], e]; });
      } else {                                                                                            // Messer: Klinge nach vorn aus der Faust
        const pa = (q) => q.map(P), len = 420;
        const bl = T.form([kurve(pa([[-9, 40, 1], [-11, 80], [-11, len * 0.8], [0, len + 16], [12, len * 0.8], [10, 80], [9, 40, 1]]))], C.stahl, { d: 6, kontur: 4.6, schraff: false });
        T.linie(pa([[-2, 70], [-2, len * 0.9]]), 3, 0xffffff, { ref: bl, a: 0.8, e: 0.3 });
        T.form([kurve(pa([[-16, 22, 1], [-16, 40, 1], [16, 40, 1], [16, 22, 1]]))], C.gold, { d: 4, kontur: 4.6, schraff: false });                // Parierstange
        const gr = T.form([kurve(pa([[-9, -6, 1], [-9, 24, 1], [9, 24, 1], [9, -6, 1]]))], C.griff, { d: 4, kontur: 4.6, schraff: false }); void gr;
      }
    },
    POSEN: {
      stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [104, B]).stelle('R', [-104, B]).greife('L', [226, 840], 0.08).greife('R', [-226, 840], -0.08); },
      messer_hut(fig, Z, K) {
        K.becken.position.set(0, fig.hueftHoehe + 21, 0); K.brust.rotation.z = 0.05; K.kopf.rotation.z = -0.05; Z.messerHut = 1;
        fig.stelle('L', [104, B]).stelle('R', [-104, B]);
        fig.greife('L', [345, 1130], 0.0); Z.hand.L = 'faust'; Z.arm.L = 'hinter';
        fig.greife('R', [10, 1000], 1.45, { knick: -1 }); sanft(K, 'R'); Z.hand.R = 'faust'; Z.arm.R = 'vor';
      },
      lachen(fig, Z, K) {
        K.becken.position.set(0, fig.hueftHoehe + 15, 0); K.becken.rotation.z = 0.02; K.bauch.rotation.z = -0.06; K.brust.rotation.z = -0.1; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.2;
        fig.stelle('L', [140, B]).stelle('R', [-140, B]);
        fig.greife('L', [262, 950], 0.5); fig.greife('R', [-262, 950], -0.5); Z.hand.L = 'faust'; Z.hand.R = 'faust'; Z.arm.L = 'vor'; Z.arm.R = 'vor';
      },
      wegfliegen(fig, Z, K) {
        Z.teilen = 1; K.bauch.rotation.z = 0.05; K.brust.rotation.z = -0.12; K.hals.rotation.z = 0.08; K.kopf.rotation.z = 0.12;
        fig.stelle('L', [92, B]).stelle('R', [-92, B]);
        fig.greife('L', [470, 1500], 0.4, { knick: 1 }); fig.greife('R', [-470, 1500], -0.4, { knick: -1 }); Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.handAb.R = 130;
      },
    },
  };
  return S;
}
export const POSEN = spec().POSEN;
export function erstelleBuggy(stil, o = {}) { const fig = baueMensch(stil, spec(), o); fig.hoehe = 1.92; return fig; }
