// figur_wanovolk_plus.js – Volk von Wano (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“.
// Film ruffyleben01: Satz 194 „Das ganze Land der Samurai jubelt“: Samurai und Dorfleute. Baukasten: hilf_mensch_plus.js (Maßstab 850 px je Meter).
// nr 0–2 Samurai (1,76–1,82 m): Kimono mit weiten Ärmeln (indigo/waldgrün/dunkelrot), weiße Innenkragen, Hakama (weite plissierte Hose), Obi, Haarknoten (Chonmage), Katana + Kurzschwert links an der Hüfte, Strohsandalen.
// nr 3 Dorfbauer (1,66 m): kurzer Kimono mit hochgeschlagenem Saum, Stirnband (Hachimaki), Strohsandalen, Sichel im Obi. nr 4 Dorffrau (1,60 m): langer geblümter Kimono, breiter Obi mit Schleife, lange offene Haare mit Haarnadel.
// nr 5 Dorfältester (1,56 m): grauer Haarknoten, weißer Bart, Kimono mit Gehstock. Je nr eigene Gesichtszüge mit mind. 3 Merkmalen. Posen: stehen, jubeln, (nur Samurai) zielen = Katana ziehen (Hand am Griff).
// Schnittstelle wie Ruffy: erstelleWano(stil, { x, y, massstab, nr }). Menge: mengeWano(stil, { anzahl, breite, tiefe, massstab, x, y }) (Samurai und Dorfleute gemischt, jubeln mit zustand.jubel = 1).
import { baueMensch, satz, POSEN_BASIS, B, sanft, kapsel, kurve, TINTE, ellipse } from './hilf_mensch_plus.js';
import { erstelleMenge } from './hilf_menge_plus.js';

const TEINT = [0xeec29a, 0xd9a878, 0xf1cba6, 0xc58a5e, 0xf0d0b4, 0xdcb48c];
const LEUTE = [
  { art: 'samurai', hoehe: 1.82, haut: 0, haar: 0x15141a, kimono: 0x23386a, hose: 0x3a3a46, obi: 0xb8322e, kb: 1.0, kiefer: 1.08, nase: 1.1, brauDick: 11, merk: ['schnurr', 'narbeWange', 'falten'], iris: [0x120e0c, 0x2e1c14, 0x70502e] },
  { art: 'samurai', hoehe: 1.76, haut: 1, haar: 0x2a1d14, kimono: 0x2e5a3c, hose: 0x2a2f2a, obi: 0xe2b23c, kb: 0.92, kiefer: 0.9, nase: 0.95, brauDick: 8, merk: ['kinnbart', 'augenringe', 'narbeBraue'], iris: [0x14100c, 0x3a2a1c, 0x8a6a44] },
  { art: 'samurai', hoehe: 1.8, haut: 2, haar: 0x0e0d12, kimono: 0x7a1e2c, hose: 0x20202a, obi: 0xd9d4c4, kb: 1.1, kiefer: 1.14, nase: 1.2, nasenForm: 1, brauDick: 12, merk: ['stoppel', 'narbeWange', 'muttermal'], iris: [0x120e0c, 0x2a1c14, 0x6a4a2a] },
  { art: 'bauer', hoehe: 1.66, haut: 3, haar: 0x1c1410, kimono: 0x8a7a5a, hose: 0x8a7a5a, obi: 0x6a4a2c, kb: 1.08, kiefer: 1.0, nase: 1.2, brauDick: 9, merk: ['sommer', 'falten', 'muttermal'], iris: [0x14100c, 0x3a2a1c, 0x8a6a44] },
  { art: 'frau', hoehe: 1.6, haut: 4, haar: 0x1a1218, kimono: 0xd8688a, hose: 0xd8688a, obi: 0x2e8a96, kb: 0.9, kiefer: 0.86, nase: 0.8, brauDick: 5, merk: ['muttermal', 'sommer', 'augenringe'], iris: [0x14100c, 0x3a2418, 0x8a5a3a], laenge: -360 },
  { art: 'aeltester', hoehe: 1.56, haut: 5, haar: 0xd8d6dc, kimono: 0x6a6e78, hose: 0x6a6e78, obi: 0x4a3a2a, kb: 1.04, kiefer: 0.96, nase: 1.3, nasenForm: 2, brauDick: 13, merk: ['falten', 'vollbart', 'augenringe'], iris: [0x181410, 0x5a5448, 0x9a9488] },
];
const spec = (nr) => LEUTE[((nr % 6) + 6) % 6];
const dk = (h, f) => (Math.round((h >> 16 & 255) * f) << 16) | (Math.round((h >> 8 & 255) * f) << 8) | Math.round((h & 255) * f);

const MAKE = (nr) => {
  const L = spec(nr), sam = L.art === 'samurai', frau = L.art === 'frau', bauer = L.art === 'bauer';
  return {
    name: 'wano', sk: L.hoehe / 1.99, RB: frau ? 0.8 : sam ? 0.98 : 0.92, taille: frau ? 0.1 : 0.03, hg: frau ? 1.0 : 1.2, maennlich: !frau, oberteil: 'offen', aermel: bauer ? 'kurz' : 'weit', hose: sam ? 'hakama' : bauer ? 'knie' : 'rock', rockL: 200, schuh: 'sandale', topEnde: 926,
    haarStil: frau ? 'lang' : (L.art === 'aeltester' || sam) ? 'knoten' : 'kappe', bauchnabel: false, buendchen: false,
    V: () => ({ kb: L.kb, kiefer: L.kiefer, nase: L.nase, nasenForm: L.nasenForm, brauDick: L.brauDick, merk: L.merk, iris: L.iris, laenge: L.laenge, haarStil: frau ? 'lang' : (L.art === 'aeltester' || sam) ? 'knoten' : 'kappe', hoch: 1, breit: 1, hg: 1 }),
    C: () => {
      const hh = TEINT[L.haut], F = { haut: hh, hautS: satz(hh).s, hautL: 0x8a4a2c, hautH: satz(hh).g, nagel: 0xf6d6c8, haar: L.haar, haarL: dk(L.haar, 0.35), haarG: satz(L.haar).g, braue: dk(L.haar, 0.6), bart: L.haar === 0xd8d6dc ? 0xf0eef4 : L.haar, stoppel: dk(L.haar, 1.2), narbe: 0xa8483c, mund: frau ? 0xa8202e : 0x5c1018, zunge: 0xd9605e, zahn: 0xfbfaf5 };
      return { F, haut: satz(hh, { s: F.hautS, l: F.hautL, g: F.hautH }), top: satz(L.kimono, { l: dk(L.kimono, 0.3), g: satz(L.kimono).g }), hose: satz(sam ? L.hose : L.kimono, { l: dk(L.hose, 0.3) }), schuh: satz(0xb89a58, { s: 0x7a6430, l: 0x40300e, g: 0xe8d6a0 }),
        haar: satz(L.haar, { l: F.haarL }), obi: satz(L.obi, { l: dk(L.obi, 0.3) }), weiss: satz(0xf3f1ea, { s: 0xb4b8c8, l: 0x7c8198, r: 0xd8dae4, g: 0xffffff }), leder: satz(0x2c2420), gold: satz(0xe2b23c, { s: 0xa8761c, r: 0xcf9c2c, l: 0x6e4a10, g: 0xfff0a0 }), band: satz(0xf3f1ea, { s: 0xb4b8c8, l: 0x7c8198 }) };
    },
    deko: {
      oberteil(c, s, r) {                                                // weißer Innenkragen unter dem V-Ausschnitt (linke über rechte Seite)
        const { T, C, R } = c;
        if (s > 0) { const k = T.form([kurve(R([[44, 1408, 1], [24, 1340], [4, 1220], [-6, 1150, 1], [-18, 1156], [-14, 1226], [8, 1346], [30, 1410]]))], C.weiss, { d: 6, kontur: 5, schraff: false }); T.linie(R([[34, 1396], [14, 1320], [-2, 1200]]), 2.2, C.weiss.l, { ref: k, a: 0.8, e: 0.8 }); }
        void r;
      },
      nachRumpf(c) {                                                     // Obi und Schwerter / Sichel
        const { T, C, R, wx } = c, w = wx(0.4);
        const breit = frau ? 112 : bauer ? 44 : 70, y0 = frau ? 1070 : 930, ob = T.form([kurve(R([[-126, y0 + breit, 1], [0, y0 + breit + 6], [126, y0 + breit, 1], [128, y0 - 4, 1], [0, y0 - 8], [-128, y0 - 4, 1]]))], C.obi, { d: 10, kontur: 6 });
        for (const v of [0.25, 0.6]) T.linie(R([[-118, y0 + breit * v], [0, y0 + breit * v + 4], [118, y0 + breit * v]]), 2.4, C.obi.l, { ref: ob, a: 0.7, e: 0.7 });
        if (frau) {                                                      // Schleife hinten sichtbar als Flügel an der Seite
          for (const s of [-1, 1]) { const f = T.form([kurve(R([[s * 120, y0 + 60, 1], [s * 210 + w * s, y0 + 100], [s * 232, y0 - 20], [s * 140, y0 - 6, 1]]))], C.obi, { d: 8, kontur: 5.5 }); T.falte(f, R([[s * 150, y0 + 50], [s * 190, y0 + 30]]), 7, C.obi); }
          for (const [u, v] of [[-90, 640], [-20, 560], [60, 640], [100, 520], [-70, 470], [30, 440], [-110, 360], [80, 360]]) { const p = R([[u, v]])[0]; for (let k = 0; k < 5; k++) { const a = k * 1.2566; T.flaeche([ellipse(p[0] + Math.cos(a) * 13, p[1] + Math.sin(a) * 13, 8, 8)], { farbe: 0xf8e0e8, kontur: 0 }); } T.flaeche([ellipse(p[0], p[1], 5, 5)], { farbe: 0xe2b23c, kontur: 0 }); }
        } else if (sam) {
          const o = R([[128, 960]])[0], u = [0.28, -0.96], S = (t, q = 0) => [o[0] + u[0] * t - u[1] * q, o[1] + u[1] * t + u[0] * q];
          const sr = T.form([kurve([S(-20, -12), S(-20, 12), S(760, 11), S(790, 0), S(760, -11)])], C.leder, { d: 6, kontur: 5.5, schraff: false });
          for (const [a, b] of [[40, 60], [300, 316], [700, 720]]) T.clip(sr, [S(a, -16), S(a, 16), S(b, 16), S(b, -16)], C.gold.h);
          T.form([kapsel(S(-20), S(-140), 11, 11)], C.leder, { d: 4, kontur: 5, schraff: false });
          for (let t = -32; t > -130; t -= 16) T.linie([S(t, -9), S(t - 10, 9)], 2.4, 0xd8d4c4, { ref: 0 });
          T.form([ellipse(...S(30), 22, 22)], C.gold, { d: 5, kontur: 4.6, schraff: false });                 // Stichblatt
          const o2 = R([[116, 986]])[0], S2 = (t, q = 0) => [o2[0] + 0.1 * t - (-0.995) * q * 0 + 0 * q, o2[1] - 0.995 * t + 0.1 * q]; void S2;
        } else if (bauer) {
          const p = R([[-96, 940]])[0]; T.linie([[p[0], p[1] + 30], [p[0] - 30, p[1] - 100]], 9, TINTE, { a: 1, e: 1 }); T.linie([[p[0], p[1] + 30], [p[0] - 30, p[1] - 100]], 5, 0x8a5a30, { a: 1, e: 1 });
          T.flaeche([[[p[0] - 28, p[1] - 98], [p[0] - 70, p[1] - 130], [p[0] - 78, p[1] - 112], [p[0] - 50, p[1] - 86]]], { farbe: 0xc4cad6, kontur: 3.6 });
        }
      },
      kopfZusatz(c) {                                                    // Stirnband (Bauer), Haarnadel (Frau)
        const { T, C, H, si } = c, n = (q) => q.map(([u, v]) => H([u + si * 8, v]));
        if (bauer) { const b = T.form([kurve(n([[-98, 176, 1], [-96, 202, 1], [0, 214], [96, 202, 1], [98, 176, 1], [0, 188]]))], C.band, { d: 5, kontur: 5, schraff: false }); T.linie(n([[96, 190], [128, 170], [140, 130]]), 8, TINTE, { a: 1, e: 0.4 }); T.linie(n([[96, 190], [128, 170], [140, 130]]), 4.4, 0xf3f1ea, { a: 1, e: 0.4 }); void b; }
        if (frau) { T.linie(n([[56, 250], [96, 200], [118, 110]]), 8, TINTE, { a: 1, e: 1 }); T.linie(n([[56, 250], [96, 200], [118, 110]]), 4, 0xe2b23c, { a: 1, e: 1 }); T.flaeche([ellipse(...n([[56, 250]])[0].slice(0, 2), 16, 16)], { farbe: 0xd8402e, kontur: 4 }); }
        if (L.art === 'aeltester' || sam) { /* Knoten ist Teil der Frisur */ }
      },
      vorArmen(c) {                                                      // Gehstock des Ältesten
        const { T, Z, W } = c; if (L.art !== 'aeltester' || Z.waffe !== 'stock') return;
        const h = W.hand_R.p; T.linie([[h[0] - 6, 24], [h[0] + 2, h[1] + 130]], 16, TINTE, { a: 1, e: 1 }); T.linie([[h[0] - 6, 24], [h[0] + 2, h[1] + 130]], 9, 0x8a5a30, { a: 1, e: 1 });
        T.flaeche([ellipse(h[0] + 2, h[1] + 134, 16, 14)], { farbe: 0x8a5a30, kontur: 4 });
      },
    },
    posen: {},
  };
};
export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [78, B]).stelle('R', [-78, B]).greife('L', [212, 850], 0.06).greife('R', [-212, 850], -0.06); if (fig.nr === 5) { fig.greife('R', [-226, 830], -0.04); Z.arm.R = 'vor'; Z.hand.R = 'faust'; Z.waffe = 'stock'; } },
  jubeln(fig, Z, K) { POSEN_BASIS.jubeln(fig, Z, K); if (fig.nr % 6 >= 4) { fig.stelle('L', [70, B]).stelle('R', [-70, B]); fig.greife('L', [330, 1560], null, { knick: -1 }); fig.greife('R', [-330, 1540], null, { knick: 1 }); } },   // Kimono lang: enger Stand, Arme gebeugt
  katana(fig, Z, K) {                                                    // breiter Stand, rechte Hand packt den Griff, linke hält die Scheide
    K.becken.position.set(10, 880, 0); K.brust.rotation.z = 0.04; K.kopf.rotation.z = 0.03; fig.stelle('L', [150, B]).stelle('R', [-130, B]);
    fig.greife('L', [250, 940]); Z.hand.L = 'faust'; Z.arm.L = 'vor'; fig.greife('R', [70, 990]); Z.hand.R = 'faust'; Z.arm.R = 'vor';
  },
};
export const LUFT = ['rennen', 'umfallen'];
export function erstelleWano(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {}) { const S = MAKE(nr); S.posen = POSEN; return baueMensch(stil, { x, y, massstab, nr }, S); }

// ---------- Menge ----------
const MV = (nr) => { const L = spec(nr), sam = L.art === 'samurai', frau = L.art === 'frau'; return { haut: TEINT[L.haut], haar: L.haar, top: L.kimono, hose: sam ? L.hose : L.kimono, schuh: 0xb89a58, kopf: frau ? 'lang' : sam || L.art === 'aeltester' ? 'knoten' : 'hut', kopfFarbe: 0xd8b868, kimono: true, ermelWeit: true, rockLang: frau || L.art === 'aeltester', rock: frau || L.art === 'aeltester' ? L.kimono : null, guertel: L.obi, waffe: sam ? 'schwert' : null, ermel: L.kimono, breit: frau ? 0.8 : 0.95, hoehe: L.hoehe / 1.8, kopfGr: 1 }; };
export function mengeWano(stil, o = {}) { return erstelleMenge(stil, o, { name: 'wano', anzahlVarianten: 6, variante: MV }); }
