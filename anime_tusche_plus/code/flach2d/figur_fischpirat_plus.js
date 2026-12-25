// figur_fischpirat_plus.js – Fischmenschen-Pirat (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Gruppe „wesen“.
// Film ruffyleben01: Feinde auf dem Platz, „hunderttausend Fischmenschen-Piraten“ (Satz 152). Baukasten: hilf_mensch_plus.js (Skelett wie Shanks, Maßstab 850 px je Meter).
// nr = Fischart, deutlich verschieden in Haut, Kopfform, Flossen, Gebiss, Körperbau und Höhe (Fischmenschen sind größer und breiter als Menschen):
//   0 Hai (blaugrau, 2,2 m, Dreieckflosse auf dem Kopf, Spitzzähne), 1 Rochen (blauschwarz, 1,95 m, breite Seitenflügel am Kopf, helle Flecken),
//   2 Kugelfisch (gelbgrün, 1,7 m, rund und breit, Stacheln), 3 Piranha (rotorange, 1,8 m, Unterbiss mit Zähnen), 4 Zackenbarsch (grün gestreift, 2,0 m, Stachelkamm),
//   5 Wels (gelbbraun, 2,1 m, lange Barteln am Maul). Alle: keine Nase (Nasenschlitze), Kiemen am Hals, Schuppen auf Schultern und Brust, Flossenohren, weit stehende Augen, große Hände mit Schwimmhaut-Andeutung.
// Kleidung: zerrissene Westen/Hemden, Kopftuch oder Schärpe, kurze Hosen, barfuß, krumme Säbel. FARBEN: siehe ART.
// Posen: stehen, jubeln, rennen, umfallen, kippen (umkippen mit Schaum vor dem Mund: Z.schaum 0..1), droehnen (Säbel hoch). Gesichter: standard, neutral, ernst, wut, hohn, traurig, schreck, lachen.
// Schnittstelle wie Ruffy: erstelleFischpirat(stil, { x, y, massstab, nr }). Menge: mengeFischpirat(stil, {anzahl, breite, tiefe, massstab, x, y}).
import { baueMensch, satz, POSEN_BASIS, B, sanft, kapsel, kurve, TINTE, ellipse } from './hilf_mensch_plus.js';
import { erstelleMenge } from './hilf_menge_plus.js';

const ART = [
  { name: 'Hai', haut: 0x6f8fb0, bauch: 0xd9e4ee, flosse: 0x4c6a8c, hoehe: 2.2, rb: 1.16, kb: 1.04, kiefer: 1.1, top: 0x20242e, tuch: 0xc9242a, hose: 0x3b4a5c, iris: [0x101820, 0xe8d24a, 0xfff3a0], merk: ['narbeWange', 'falten', 'narbeBraue'], zaehne: true, abstand: 1.12 },
  { name: 'Rochen', haut: 0x44537a, bauch: 0xc7d0e4, flosse: 0x2c3858, hoehe: 1.95, rb: 1.05, kb: 1.14, kiefer: 0.95, top: 0x8a2a34, tuch: 0xe2b23c, hose: 0x2c3a52, iris: [0x0c1018, 0xd8442e, 0xffb08a], merk: ['augenringe', 'narbeWange', 'muttermal'], zaehne: false, abstand: 1.2, fleck: true },
  { name: 'Kugelfisch', haut: 0xc7c455, bauch: 0xf4f0b4, flosse: 0x8a9a38, hoehe: 1.7, rb: 1.3, kb: 1.28, kiefer: 1.18, top: 0x3a6a8a, tuch: 0xf3f1ea, hose: 0x6a4a2c, iris: [0x1c1810, 0x3a2a14, 0x9a7a3a], merk: ['sommer', 'falten', 'muttermal'], zaehne: false, abstand: 1.22, stacheln: true },
  { name: 'Piranha', haut: 0xd45a3a, bauch: 0xf4c49a, flosse: 0x9a2a1e, hoehe: 1.8, rb: 1.0, kb: 1.0, kiefer: 1.2, top: 0x2e2a34, tuch: 0x2c7a52, hose: 0x544036, iris: [0x1c0c08, 0x6a1a10, 0xe0603a], merk: ['narbeWange', 'augenringe', 'falten'], zaehne: true, abstand: 1.1, mundBreit: 1.18 },
  { name: 'Zackenbarsch', haut: 0x4f9a68, bauch: 0xcfe6c4, flosse: 0x2f6a46, hoehe: 2.0, rb: 1.08, kb: 1.02, kiefer: 1.04, top: 0xb06a2c, tuch: 0x1d3d78, hose: 0x40402e, iris: [0x0e1c12, 0xc8a42e, 0xf6e290], merk: ['narbeBraue', 'falten', 'sommer'], zaehne: true, abstand: 1.14, streifen: true },
  { name: 'Wels', haut: 0xb99a5c, bauch: 0xeadcb0, flosse: 0x7a6430, hoehe: 2.1, rb: 1.12, kb: 1.1, kiefer: 1.12, top: 0x5a3a5c, tuch: 0xd9d4c4, hose: 0x48382a, iris: [0x14100a, 0x3a3020, 0x9a8a60], merk: ['falten', 'augenringe', 'narbeWange'], zaehne: false, abstand: 1.18, barteln: true, mundBreit: 1.15 },
];
const spec = (nr) => ART[((nr % 6) + 6) % 6];
const dunkler = (h, f) => { const r = (h >> 16 & 255) * f, g = (h >> 8 & 255) * f, b = (h & 255) * f; return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b); };

const MAKE = (nr) => {
  const a = spec(nr);
  return {
    name: 'fischpirat', sk: a.hoehe / 1.99, RB: a.rb, hb: 1.0, taille: 0, hg: 1.5, maennlich: true, oberteil: nr % 2 ? 'trager' : 'offen', aermel: nr % 3 === 0 ? 'kurz' : 'ohne', hose: 'knie', schuh: 'barfuss', haarStil: 'flosse', kg: 1.0, bauchnabel: false,
    V: () => ({ kb: a.kb, kiefer: a.kiefer, keineNase: true, ohrenWeg: true, augenAbstand: a.abstand, augenGr: 1.1, brauDick: 7, keineBraue: false, merk: a.merk, iris: a.iris, spitzZaehne: a.zaehne, mundBreit: a.mundBreit ?? 1.05, hg: 1, finger: 1.05, haarStil: 'flosse', nr }),
    C: () => {
      const F = { haut: a.haut, hautS: satz(a.haut).s, hautL: dunkler(a.haut, 0.38), hautH: satz(a.haut).g, nagel: dunkler(a.haut, 1.18) & 0xffffff, haar: a.flosse, haarL: dunkler(a.flosse, 0.4), haarG: satz(a.flosse).g, braue: dunkler(a.haut, 0.34), bart: a.flosse, stoppel: a.flosse, narbe: 0xc86a5a, mund: 0x6a1020, zunge: 0xd9605e, zahn: 0xfbfaf5 };
      F.nagel = 0xe8e0cc;
      return { F, haut: satz(a.haut, { s: F.hautS, l: F.hautL, g: F.hautH }), top: satz(a.top, { l: dunkler(a.top, 0.3) }), hose: satz(a.hose, { l: dunkler(a.hose, 0.3) }), schuh: satz(0x3a2a1c), haar: satz(a.flosse, { l: F.haarL }), tuch: satz(a.tuch), flosse: satz(a.flosse, { l: F.haarL, g: satz(a.flosse).g }), bauch: satz(a.bauch, { s: satz(a.haut).g }) };
    },
    deko: {
      haut(c, r) {                                                      // Schuppen und Kiemen auf Hals, Schultern und Brust
        const { T, F, R } = c, A = a;
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) T.linie(R([[s * (40 + i * 6), 1418 - i * 18], [s * (52 + i * 6), 1404 - i * 18], [s * (64 + i * 6), 1414 - i * 18]]), 3.4, F.hautL, { ref: r, a: 0.4, e: 0.4 });   // Kiemen
        const reihen = [[1340, 6], [1304, 6], [1268, 6], [1232, 5]];
        for (const [v, n] of reihen) for (let k = -n; k <= n; k++) { const u = k * 21 + ((v / 36) % 2 ? 10 : 0); if (Math.abs(u) > 150) continue; T.linie(R([[u - 9, v - 4], [u, v - 14], [u + 9, v - 4]]), 2.2, F.hautL, { ref: r, a: 0.5, e: 0.5 }); }
        const bp = T.flaeche([kurve(R([[-34, 1250, 1], [34, 1250, 1], [44, 1060], [34, 940], [-34, 940], [-44, 1060]]))], { farbe: A.bauch, kontur: 0 });   // hellerer Bauch
        T.linie(R([[0, 1240], [0, 950]]), 2.4, F.hautL, { ref: bp, a: 0.8, e: 0.8 });
        for (const v of [1190, 1120, 1050, 980]) T.linie(R([[-28, v], [0, v - 6], [28, v]]), 2, F.hautL, { ref: bp, a: 0.6, e: 0.6 });
      },
      nachRumpf(c) {                                                    // Schärpe und Flossen an den Armen
        const { T, C, R, wx } = c, w = wx(0.4);
        const g = T.form([kurve(R([[-132, 990, 1], [-60, 982], [0, 980], [60, 982], [132, 990, 1], [134, 924, 1], [60, 916], [0, 914], [-60, 916], [-134, 924, 1]]))], C.tuch, { d: 12, kontur: 6 });
        T.falte(g, R([[40, 984], [52, 952], [44, 922]]), 9, C.tuch); T.falte(g, R([[-70, 984], [-58, 950]]), 8, C.tuch);
        const k = R([[-60, 950]])[0], kn = T.form([kurve([[k[0] - 30, k[1] + 22], [k[0] + 18, k[1] + 30], [k[0] + 34 + w, k[1] - 150], [k[0] - 4 + w, k[1] - 190, 1], [k[0] - 40 + w, k[1] - 140]])], C.tuch, { d: 8, kontur: 5.5 });
        T.falte(kn, [[k[0], k[1] - 20], [k[0] + 10 + w, k[1] - 100], [k[0] + 4 + w, k[1] - 160]], 7, C.tuch);
        // Säbel an der rechten Hüfte
        const o = R([[-128, 950]])[0], u = [-0.2, -0.98], S = (t, q = 0) => [o[0] + u[0] * t - u[1] * q, o[1] + u[1] * t + u[0] * q];
        const sr = T.form([kurve([S(0, -12), S(0, 12), S(560, 10), S(610, -2), S(570, -12)])], satz(0x5a4030), { d: 6, kontur: 5.5, schraff: false });
        T.linie([S(30, -3), S(520, -3)], 3, 0x9a7a60, { ref: sr }); T.form([kapsel(S(-4), S(-100), 10, 10)], satz(0x2c2018), { d: 4, kontur: 5, schraff: false }); T.form([kurve([S(0, -26), S(0, 26), S(14, 26), S(14, -26)])], satz(0xe2b23c), { d: 4, kontur: 4.6, schraff: false });
      },
      kopfHinten(c) {                                                   // Flossenohren und Kopfflosse HINTER dem Kopf
        const { T, C, H, P, F } = c, A = a, h = ([u, v, e]) => H([u, v, e]), L = (q) => q.map(h);
        for (const s of [-1, 1]) {
          const o = (q) => q.map(([u, v]) => P([s * u, v]));
          const fl = A.name === 'Rochen' ? [[70, 150], [150, 190], [250, 150], [270, 110], [210, 90], [150, 70], [86, 90]] : A.name === 'Kugelfisch' ? [[92, 140], [130, 150], [150, 120], [130, 92], [96, 100]] : [[80, 150], [124, 176], [150, 150], [148, 100], [112, 70], [84, 92]];
          const r = T.form([kurve(o(fl))], C.flosse, { d: 9, kontur: 6, schraff: false });
          for (let i = 0; i < 5; i++) { const t = i / 4; T.linie(o([[fl[0][0] + 6, fl[0][1] - 10 - t * 36], [fl[2][0] * (0.8 + t * 0.2), fl[2][1] - 6 - t * 38]]), 2.2, F.haarL, { ref: r, a: 0.6, e: 0.6 }); }
        }
        void L;
        const kr = A.name === 'Hai' ? [[-56, 220], [0, 400], [88, 214]] : A.name === 'Zackenbarsch' ? null : A.name === 'Piranha' ? [[-48, 226], [8, 330], [64, 222]] : A.name === 'Wels' ? [[-30, 226], [4, 290], [40, 226]] : A.name === 'Rochen' ? [[-70, 214], [0, 276], [70, 214]] : [[-40, 226], [0, 270], [40, 226]];
        if (kr) { const r = T.form([kurve(kr.map(([u, v]) => P([u, v])))], C.flosse, { d: 10, kontur: 6, schraff: false }); T.linie([[0, 232], [0, kr[1][1] - 20]].map(([u, v]) => P([u, v])), 3, F.haarL, { ref: r }); T.linie([[-24, 232], [-6, kr[1][1] - 40]].map(([u, v]) => P([u, v])), 2.4, F.haarL, { ref: r, a: 0.7, e: 0.7 }); }
        else for (let i = 0; i < 7; i++) { const u = -66 + i * 22, hh = 270 + 40 * Math.sin(i / 6 * Math.PI); T.form([kurve([[u - 12, 226], [u, hh], [u + 12, 226]].map(([x, y]) => P([x, y])))], C.flosse, { d: 5, kontur: 5, schraff: false }); }
      },
    gesicht(c, r, l) {                                                   // Streifen, Flecken, Barteln, Unterbiss, Stacheln
        const { T, F, G } = c, A = a;
        if (A.streifen) for (const s of [-1, 1]) for (const [x0, y0, x1, y1] of [[44, 176, 70, 120], [54, 190, 82, 140], [30, 160, 56, 100]]) l([[s * x0, y0], [s * (x0 + x1) / 2 + s * 6, (y0 + y1) / 2], [s * x1, y1]], 5.6, 0x1c4a2c, { a: 0.3, e: 0.3 });
        if (A.fleck) for (const [u, v] of [[-50, 150], [52, 154], [-22, 190], [24, 192], [-60, 104], [62, 100]]) T.clip(r, ellipse(...G([u, v]).slice(0, 2), 7, 6), 0xc7d0e4);
        if (A.stacheln) for (const [u, v] of [[-70, 150], [-60, 100], [70, 150], [62, 98], [-30, 200], [34, 202]]) l([[u, v], [u * 1.12, v + 12]], 4, 0x5a6420, { a: 1, e: 0.2 });
        if (A.barteln) for (const s of [-1, 1]) for (const [dx, dy] of [[0, 0], [10, -20]]) { const p = [[s * (42 + dx), 62 + dy], [s * (74 + dx), 46 + dy], [s * (94 + dx), 12 + dy], [s * (84 + dx), -20 + dy]]; l(p, 4.4, F.haarL, { a: 0.8, e: 0.2 }); }
        void c;
      },
      nachAllem(c) {                                                    // Unterarm-Flossen
        const { T, C, W, F } = c;
        for (const X of ['L', 'R']) {
          const s = X === 'L' ? 1 : -1, e = W['unterarm_' + X].p, h = W['hand_' + X].p, u = [h[0] - e[0], h[1] - e[1]], l2 = Math.hypot(u[0], u[1]) || 1, n = [-u[1] / l2 * s, u[0] / l2 * s];
          const P = (t, q) => [e[0] + u[0] * t + n[0] * q, e[1] + u[1] * t + n[1] * q];
          const r = T.form([kurve([P(0.12, 36), P(0.2, 90), P(0.42, 74), P(0.6, 96), P(0.78, 60), P(0.86, 34)])], C.flosse, { d: 7, kontur: 5.5, schraff: false });
          for (const t of [0.22, 0.4, 0.58, 0.74]) T.linie([P(t - 0.04, 40), P(t, 80)], 2.2, F.haarL, { ref: r, a: 0.6, e: 0.6 });
        }
      },
    },
    posen: {},
  };
};
export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.02; fig.stelle('L', [112, B]).stelle('R', [-112, B]).greife('L', [236, 850], 0.06).greife('R', [-236, 850], -0.06); },
  jubeln(fig, Z, K) { POSEN_BASIS.jubeln(fig, Z, K); },
  droehnen(fig, Z, K) {                                                  // Säbel hoch, drohend
    K.becken.position.set(0, 890, 0); K.brust.rotation.z = -0.05; K.kopf.rotation.z = 0.06; fig.stelle('L', [150, B]).stelle('R', [-150, B]); fig.greife('R', [-300, 1700], null, { knick: 1 }); Z.arm.R = 'vor'; Z.hand.R = 'faust'; fig.greife('L', [250, 900], 0.1);
  },
  kippen(fig, Z, K) {                                                    // taumelt, kippt nach hinten, Schaum vor dem Mund
    K.becken.position.set(-80, 800, 0); K.becken.rotation.z = 0.46; K.bauch.rotation.z = 0.1; K.brust.rotation.z = 0.12; K.hals.rotation.z = 0.12; K.kopf.rotation.z = 0.24;
    fig.stelle('L', [70, B]).stelle('R', [-190, B + 4]); fig.greife('L', [360, 1040]); fig.greife('R', [-620, 1020]); Z.arm.L = 'vor'; Z.arm.R = 'vor'; Z.hand.L = 'offen'; Z.hand.R = 'offen'; Z.schaum = 1; Z.lid = 0.5;
  },
};
export const LUFT = ['rennen', 'umfallen', 'kippen'];
export function erstelleFischpirat(stil, { x = 540, y = 230, massstab = 1, nr = 0 } = {}) {
  const S = MAKE(nr); S.posen = POSEN; const f = baueMensch(stil, { x, y, massstab, nr }, S);
  const alt = f.pose; f.pose = (n) => { alt(n); if (n === 'kippen') { f.zustand.mund = 'schreck'; } return f; }; return f;
}
// ---------- Menge ----------
const MV = (nr) => { const a = spec(nr); return { haut: a.haut, haar: a.flosse, top: a.top, hose: a.hose, schuh: a.haut, kopf: 'flosse', kopfFarbe: a.flosse, waffe: 'schwert', guertel: a.tuch, ermel: a.haut, offen: a.bauch, boese: true, zaehne: a.zaehne, weissAuge: a.iris[1], breit: a.rb * 1.0, hoehe: a.hoehe / 2.0, kopfGr: 1.1 }; };
export function mengeFischpirat(stil, o = {}) { return erstelleMenge(stil, o, { name: 'fischpirat', anzahlVarianten: 6, variante: MV }); }
