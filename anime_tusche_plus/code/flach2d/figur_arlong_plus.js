// figur_arlong_plus.js – Arlong, der Sägehai-Fischmensch (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026). Gruppe East Blue. Gebaut mit hilf_eastblue_plus.js.
// erstelleArlong(stil,{x,y,massstab})   ECHTE Größe 2,63 m ≈ 2233 px (Ruffy 1,74 m = 1479 px).  >>> EMPFOHLENER FILM-MASSSTAB: 0.6 (≈ 1340 px) <<<
// Merkmale (Alis Auftrag; Wiki per Abruf gesperrt – Farben vorläufig): hellblaue Haut mit hellem Bauch/Brust, lange gezackte Sägenase (hängt von der Stirn über Mund und Kinn),
//   breiter Kopf, kleine harte Augen, riesiges Haifischgebiss, schwarzes langes Haar unter einer Mütze, offenes gelbes Hemd mit blauem Wellenmuster (kurze Ärmel),
//   Kiemenschlitze an Hals und Wangen, Schwimmhäute zwischen Fingern und Zehen, Sonnen-Tattoo (Arlong-Piraten) am linken Oberarm (Bild rechts), dunkle Hose, barfuß. Sehr groß und breit.
// Posen: stehen, sitzen_thron (Steinthron hinten, Beine breit), lachen (Kopf zurück, Arme weit), getroffen. Gesichter inkl. hohn (Standard: hohn-grinsend). FARBEN: FA.
import { baueMensch, satz, hose, huefteFuellen, sanft, B, kurve, ellipse, TINTE, GES } from './hilf_eastblue_plus.js';

export const FILM_MASSSTAB = 0.6;
export const FA = {
  haut: 0x70bde8, hautS: 0x3d86bb, hautL: 0x1d4a78, hautH: 0xc6efff, bauch: 0xdcf2fb, nagel: 0xd8ecf6, haar: 0x15141c, haarG: 0x5a6486, braue: 0x15141c,
  saege: 0xd9e0e8, saegeS: 0x8a98ac, saegeL: 0x4a566a, hemd: 0xf2cc2e, hemdS: 0xb08a14, hemdMuster: 0x2a58b8, muetze: 0x2b2f58, hose: 0x2a2c4a, thron: 0x8a8a96, tat: 0x1a2f6a,
  mund: 0x4a0c18, zunge: 0xd9605e, zahn: 0xf7f9fb,
};
const C = {
  haut: satz(FA.haut, { s: FA.hautS, l: FA.hautL, g: FA.hautH, r: 0x5aa4d4 }), haar: satz(FA.haar, { s: 0x050408, r: 0x2c2e48, l: FA.haarG, g: FA.haarG }),
  saege: satz(FA.saege, { s: FA.saegeS, l: FA.saegeL, g: 0xffffff, r: 0xb8c4d2 }), hemd: satz(FA.hemd, { s: FA.hemdS, l: 0x6a520a, g: 0xfff0a0, r: 0xe0b41c }),
  muetze: satz(FA.muetze, { s: 0x13152e, l: 0x0a0a1a, g: 0x6a72b8, r: 0x3a407a }), hose: satz(FA.hose, { s: 0x101226, l: 0x0a0a18, g: 0x6a72b8, r: 0x3a3e66 }),
  thron: satz(FA.thron, { s: 0x4a4a58, l: 0x2a2a34, g: 0xd0d0dc, r: 0x74747f }), bauch: satz(FA.bauch, { s: 0xa8d0e4, l: 0x4a86aa, g: 0xffffff, r: 0xc4e2f0 }),
};
const GESA = { ...GES, laecheln: GES.hohn };

function spec() {
  const S = {
    name: 'arlong', hoehe: 2.63, F: FA, C, dim: { bein: 1.0, torso: 1.1, arm: 1.12, sw: 1.32, hw: 1.12, dik: 1.3 }, handGr: 1.4, fingerDick: 1.05, haarHoch: 30, ges: GESA, torsoX: 1.1,
    zustand: { thron: 0 }, nullZustand: { thron: 0 }, nagel: FA.nagel,
    kopf: { KG: 1.0, um: [[0, -12], [28, -10], [60, 4], [84, 30], [96, 68], [100, 110], [98, 150], [90, 194], [54, 224], [0, 232]], lippeB: 7, lippeF: FA.mund, spitzeZaehne: true, keineLachfalten: true,
      ohrenAus: false, ohr: [[96, 136], [112, 150], [126, 128], [118, 102], [104, 90], [96, 94]],
      auge: { x: 40, y: 116, ek: 0.66, braueB: 11, braueF: FA.braue, braueAb: 20, iris: [0x15121a, 0x3a2a30, 0xc89a40] } },
    arm: { farbe: C.hemd, laenge: 0.28, breite: 1.0, hautArm: true },
    armHaut(c, X, b0) {                                                                                      // Sonnen-Tattoo am linken Oberarm (Bild rechts)
      if (X !== 'L') return; const { T } = c, m = b0.an(0.2, 0), rr = 17;
      T.flaeche([ellipse(m[0], m[1], rr, rr)], { farbe: FA.tat, kontur: 2.4 });
      T.clip(0, ellipse(m[0], m[1], rr * 0.55, rr * 0.55), FA.haut);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; T.linie([[m[0] + Math.cos(a) * rr * 1.05, m[1] + Math.sin(a) * rr * 1.05], [m[0] + Math.cos(a) * rr * 1.7, m[1] + Math.sin(a) * rr * 1.7]], 3.2, FA.tat, { a: 0.9, e: 0.3 }); }
      T.clip(0, ellipse(m[0], m[1], rr * 0.28, rr * 0.28), FA.tat);
    },
    haarHinten(c) {
      const { T, H, straehne, C: CC } = c, h = ([u, v]) => H([u - c.si * 30, v]);
      const l = [[[-78, 176], [-136, 70], 50, 0.14], [[-82, 130], [-150, -30], 50, 0.12], [[-70, 96], [-130, -120], 48, 0.1], [[78, 176], [136, 72], 50, -0.14], [[82, 130], [150, -30], 50, -0.12], [[70, 96], [130, -120], 48, -0.1]];
      T.form([...l.map(([b, t, wd, k], i) => straehne(b, t, wd, k, i).map(h)), ellipse(0, 130, 100, 100).map(h)], CC.haar, { kontur: 6, d: 8, schraff: false });
    },
    koerperHaut(c, r) {
      const { T, R } = c;
      T.clip(r, R([[-96, 1330], [-20, 1350], [20, 1350], [96, 1330], [110, 1250], [78, 1150], [0, 1100], [-78, 1150], [-110, 1250]]), FA.bauch);   // heller Brust-/Bauchbereich
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) T.linie(R([[s * (62 + i * 4), 1412 - i * 18], [s * (80 + i * 4), 1404 - i * 18]]), 3.2, FA.hautL, { ref: r, a: 0.6, e: 0.6 });   // Kiemen am Hals
    },
    kopfDetails(c, l, r) {
      const { T, G } = c, g = (q, v = 0) => q.map((p) => G(p, v));
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) l([[s * (80 - i * 2), 96 - i * 14], [s * (66 - i * 2), 90 - i * 14]], 3, FA.hautL, { a: 0.6, e: 0.6 });          // Kiemen an den Wangen
      l([[-88, 150], [-60, 144], [-40, 152]], 3, FA.hautL, { a: 0.4, e: 0.4 }); l([[88, 150], [60, 144], [40, 152]], 3, FA.hautL, { a: 0.4, e: 0.4 });
      for (const s of [-1, 1]) for (const [u, v] of [[58, 84], [68, 100], [52, 68]]) l([[s * u, v], [s * u + 1.5, v + 1.5]], 2.6, FA.hautL, { a: 0.7, e: 0.7 });   // Poren/Flecken
      void T; void g; void r;
    },
    kopfAuf(c) {
      const { T, G, H, P, C: CC } = c, g = (q, v = 0) => q.map((p) => G(p, v)), h = ([u, v, e]) => H([u + c.si * 14, v, e]);
      // Mütze über dem Haar
      const m = T.form([kurve([[-104, 186, 1], [-110, 230], [-80, 272], [0, 292], [80, 272], [110, 230], [104, 186, 1], [60, 198], [0, 202], [-60, 198]].map(h))], CC.muetze, { d: 12, kontur: 6 });
      T.linie([[-98, 196], [-50, 210], [0, 214], [50, 210], [98, 196]].map(h), 5, 0xe8ecf4, { ref: m });
      T.falte(m, [[-50, 270], [-40, 240], [-36, 212]].map(h), 9, CC.muetze);
      // Sägenase: sitzt VOR dem Gesicht (nach vorn auf den Betrachter zeigend, daher kurz): beginnt am Nasenrücken und endet über dem Mund; der Mund mit den Haizähnen bleibt frei sichtbar
      const sg = 0, lft = [], rgt = [], VOR = 26;
      for (let i = 0; i <= 8; i++) { const t = i / 8, w = 24 - 12 * t, y = 124 - t * 66; lft.push([-w, y]); rgt.push([w, y]); }
      const bar = T.form([kurve([...lft, [0, 52, 1], ...rgt.reverse()].map((p) => G(p, VOR)))], CC.saege, { d: 6, kontur: 5.5, schraff: false });
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 114 - i * 15, w = 23 - 12 * ((124 - y) / 66); T.flaeche([[G([s * w, y + 7], VOR), G([s * (w + 12), y - 3], VOR), G([s * w, y - 9], VOR)]], { farbe: FA.saege, kontur: 3 }); }
      T.linie([[-5, 120], [-3, 64]].map((p) => G(p, VOR)), 3, 0xffffff, { ref: bar, a: 0.6, e: 0.6 });
      T.linie([[7, 116], [4, 66]].map((p) => G(p, VOR)), 2.4, FA.saegeL, { ref: bar, a: 0.4, e: 0.4 });
      void sg; void P;
    },
    huefte(c) { huefteFuellen(c, C.hose, { breit: 128 }); },
    beinKleid(c, s) { hose(c, s, { farbe: C.hose, weite: 1.05, fin: 50, knie: 58, ende: 0.72, umschlag: null }); },
    schuh(c, s, fp, r) {
      const { T } = c;
      for (const [u, v] of [[84, -49], [70, -45], [59, -41], [49, -37]]) T.linie([[u - 8, v + 9], [u - 10, v], [u - 8, v - 10]].map(fp), 3, FA.hautL, { ref: r });          // Zehen
      for (const u of [76, 64, 54]) T.flaeche([[fp([u, -44]), fp([u - 4, -58]), fp([u + 8, -58])]], { farbe: 0x3d86bb, kontur: 1.6 });                                   // Schwimmhaut
    },
    rumpfKleid(c) {
      const { T, R, C: CC } = c;
      for (const s of [-1, 1]) {                                                                              // offenes Hemd: zwei Hälften, kurze Ärmel, Wellenmuster
        const p = [[s * 70, 1406, 1], [s * 120, 1396], [s * 180, 1368], [s * 214, 1322], [s * 214, 1262], [s * 190, 1196], [s * 170, 1100], [s * 156, 1010], [s * 154, 940], [s * 152, 886, 1], [s * 56, 880, 1], [s * 62, 1000], [s * 70, 1130], [s * 82, 1260], [s * 88, 1340]];
        const r = T.form([kurve(R(p))], CC.hemd, { d: 16 });
        for (let k = 0; k < 6; k++) { const y = 1330 - k * 78; T.linie(R([[s * 100, y], [s * 120, y - 14], [s * 140, y], [s * 160, y - 14], [s * 180, y]]), 5, FA.hemdMuster, { ref: r, a: 0.8, e: 0.8 }); T.linie(R([[s * 96, y - 30], [s * 116, y - 44], [s * 136, y - 30], [s * 156, y - 44], [s * 176, y - 30]]), 4, FA.hemdMuster, { ref: r, a: 0.8, e: 0.8 }); }
        T.falte(r, R([[s * 180, 1240], [s * 156, 1180], [s * 140, 1120]]), 12, CC.hemd); T.falte(r, R([[s * 150, 1020], [s * 126, 980], [s * 100, 940]]), 11, CC.hemd);
        T.linie(R([[s * 80, 1396], [s * 70, 1300], [s * 60, 1190], [s * 58, 1040]]), 2.6, 0x6a520a, { ref: r, a: 0.7, e: 0.4 });
      }
      const g = T.form([kurve(R([[-150, 940, 1], [150, 940, 1], [154, 896, 1], [-154, 896, 1]]))], CC.muetze, { d: 8, kontur: 5.5, schraff: false });
      T.linie(R([[-140, 930], [0, 926], [140, 930]]), 2.6, 0x6a72b8, { ref: g, a: 0.6, e: 0.6 });
    },
    hinten(c) {
      if (!c.Z.thron) return; const { T, R, C: CC } = c;
      const rl = T.form([kurve([[-330, 280], [-330, 1900], [-230, 2060], [0, 2100], [230, 2060], [330, 1900], [330, 280]].map(([a, b]) => [a, b]))], CC.thron, { d: 20, kontur: 7 });
      for (const [a, b] of [[-190, 1700], [-60, 1900], [90, 1800], [220, 1640]]) T.falte(rl, [[a, b], [a + 8, b - 300], [a - 4, b - 600]], 16, CC.thron);
      T.linie([[-250, 1960], [-210, 1500], [-230, 600]], 6, 0xd0d0dc, { ref: rl, a: 0.3, e: 0.3 });
      for (const [x, y] of [[-250, 1800], [250, 1800], [0, 2020]]) { T.flaeche([ellipse(x, y, 34, 34)], { farbe: 0x5a5a68, kontur: 4 }); }
      T.form([kurve([[-420, 460], [-420, 640], [-290, 650], [-290, 470]])], CC.thron, { d: 8, kontur: 6, schraff: false });
      T.form([kurve([[290, 460], [290, 650], [420, 640], [420, 460]])], CC.thron, { d: 8, kontur: 6, schraff: false });
      T.form([kurve([[-360, 100], [-360, 470], [360, 470], [360, 100]])], CC.thron, { d: 12, kontur: 6.5 });
      void R;
    },
    handNach(c, X, info) {                                                                                  // Schwimmhäute zwischen den Fingern
      const { T } = c; if (!info?.P || info.faust) return; const { P, fi } = info;
      for (let i = 0; i < 3; i++) { const a = fi[i], b = fi[i + 1]; T.flaeche([[a[0], a[1], b[1], b[0]].map(([u, v]) => P([u, v])).map((p) => p)].map((q) => q), { farbe: 0x4f9ccd, kontur: 2.4 }); }
    },
    POSEN: {
      stehen(fig, Z, K) { K.becken.position.set(0, fig.hueftHoehe + 12, 0); K.kopf.rotation.z = 0.02; fig.stelle('L', [150, B]).stelle('R', [-150, B]).greife('L', [360, 840], 0.1).greife('R', [-360, 840], -0.1); Z.hand.L = 'faust'; Z.hand.R = 'faust'; },
      sitzen_thron(fig, Z, K) {
        Z.thron = 1; K.becken.position.set(0, 560, 0); K.brust.rotation.z = -0.04; K.hals.rotation.z = 0.05; K.kopf.rotation.z = 0.08;
        fig.stelle('L', [300, B], 0.3, 1).stelle('R', [-300, B], -0.3, -1);
        fig.greife('L', [420, 700], 0.3); fig.greife('R', [-420, 700], -0.3); Z.hand.L = 'faust'; Z.hand.R = 'faust'; Z.arm.R = 'vor';
      },
      lachen(fig, Z, K) {
        K.becken.position.set(0, fig.hueftHoehe + 21 - 10, 0); K.bauch.rotation.z = -0.05; K.brust.rotation.z = -0.1; K.hals.rotation.z = -0.14; K.kopf.rotation.z = -0.22;
        fig.stelle('L', [190, B]).stelle('R', [-190, B]);
        fig.greife('L', [760, 1290], null, { knick: 1 }); fig.greife('R', [-760, 1290], null, { knick: -1 }); Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'vor'; Z.arm.R = 'vor';
      },
      getroffen(fig, Z, K) {
        K.becken.position.set(-50, fig.hueftHoehe - 20, 0); K.becken.rotation.z = -0.1; K.bauch.rotation.z = 0.1; K.brust.rotation.z = 0.16; K.hals.rotation.z = 0.16; K.kopf.rotation.z = 0.2;
        fig.stelle('L', [70, B]).stelle('R', [-210, B]);
        fig.greife('L', [560, 1560], null, { knick: 1 }); fig.greife('R', [-700, 1090], null, { knick: -1 }); Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.arm.L = 'vor'; Z.arm.R = 'vor';
      },
    },
  };
  return S;
}
export const POSEN = spec().POSEN;
export function erstelleArlong(stil, o = {}) { const fig = baueMensch(stil, spec(), o); fig.hoehe = 2.63; fig.filmMassstab = FILM_MASSSTAB; return fig; }
