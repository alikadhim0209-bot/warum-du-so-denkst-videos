// figur_sabofilm_plus.js – neue Figuren für „Sabos Leben der Reihe nach“ (saboleben01), Stil 3 Tusche Plus, 27.12.2026. Alle auf dem Baukasten baueMensch.
// erstelleKoala, erstelleDragon, erstelleBurgess, erstelleVater (Outlook III), erstelleStelly, erstelleFujitora (stil, { x, y, massstab }). Gleicher Maßstab = echte Größen.
// Merkmale aus dem Gedächtnis (Manga/Anime): Koala = rotbraunes kurzes Haar, rote Ballonmütze mit Schutzbrille, rosa Bluse mit Rüschen, schwarzer Rock, Stiefel.
// Dragon = 2,56 m, lange schwarze Haarzacken nach hinten, rotes eckiges Muster auf der linken Gesichtshälfte (Bild rechts), dunkelgrüner Umhang mit Kapuze.
// Burgess = 3,55 m, Ringer: blaue Maske, lange dunkle Haare, nackter Oberkörper, goldener Gürtel. Vater = Zylinder, gezwirbelter Schnurrbart, dunkelblauer Rock, Rüschen.
// Fujitora = 2,70 m, blind: Kreuz-Narben über geschlossenen Augen, lila Kimono, weißer Marine-Mantel, Stockschwert. Zustand: Z.kapuze (Dragon 0|1), Z.stock (Vater, Fujitora 0|1).
import { baueMensch, satz, kurve, ellipse, locke, rohr, TINTE } from './hilf_mensch_plus.js';

const M = (c, l) => l.map(([u, v, e]) => c.rumpf([u, v, e]));
const sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
const hautF = (h, haar, mehr = {}) => { const a = satz(h), b = satz(haar); return { haut: h, hautS: a.s, hautL: 0x8a4a2c, hautH: a.g, nagel: 0xf6d6c8, haar, haarL: b.l, haarG: b.g, braue: b.l, narbe: 0xa8483c, mund: 0x8a1c20, zunge: 0xd9605e, zahn: 0xfbfaf5, bart: haar, stoppel: b.s, ...mehr }; };
const HAUT = (h) => ({ h, s: satz(h).s === undefined ? h : mischH(h, 0x9a5236, 0.42), r: mischH(h, 0xb87850, 0.3), l: 0x8a4a2c, g: mischH(h, 0xffffff, 0.45) });
function mischH(a, b, t) { const r = [16, 8, 0].map((s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t)); return (r[0] << 16) | (r[1] << 8) | r[2]; }
const vRand = { d: 16 };

/** Langer Umhang hinter der Figur, bis kurz über den Boden. u = Wind, weit = Breite unten. */
function umhangHinten(c, f, { weit = 300, unten = 190, oben = 200 } = {}) {
  const { T, Z } = c, w = Z.wind * 70, h = Z.windY * 20;
  const r = T.form([kurve(M(c, [[-oben * 0.5, 1420, 1], [-oben, 1340], [-weit * 0.86, 1000], [-weit + w * 0.4, 600], [-weit - 14 + w, unten + h, 1], [-weit * 0.5 + w, unten - 22], [w, unten + 6], [weit * 0.5 + w, unten - 22], [weit + 14 + w, unten + h, 1], [weit + w * 0.4, 600], [weit * 0.86, 1000], [oben, 1340], [oben * 0.5, 1420, 1]]))], f, { d: 20 });
  for (const u of [-0.7, -0.36, 0, 0.36, 0.7]) T.falte(r, M(c, [[u * weit * 0.8, 1000], [u * weit + w * 0.4, 600], [u * weit * 1.04 + w, unten]]), 13, f);
}
/** Vordere Bahnen des Umhangs, offen in der Mitte: decken Schultern und hängende Arme. weg.L / weg.R = Bahn zur Seite geschlagen. */
function umhangVorn(c, f, { weit = 300, unten = 200, oben = 212, mitte = 96 } = {}) {
  const { T, Z } = c, w = Z.wind * 60;
  for (const s of [-1, 1]) {
    const auf = Z.arm[s > 0 ? 'L' : 'R'] === 'vor' ? 1 : 0, m = mitte + auf * 120;
    const r = T.form([kurve(M(c, [[s * 34, 1436, 1], [s * 118, 1420], [s * oben, 1346], [s * (oben + 34), 1180], [s * weit * 0.92 + w * 0.2, 760], [s * weit + w, unten, 1], [s * (weit * 0.7) + w, unten - 16], [s * (m + 30) + w, unten + 4, 1], [s * m + w * 0.4, 640], [s * (m - 14 + auf * 30), 1040], [s * 74, 1270], [s * 30, 1392]]))], f, vRand);
    for (const [a, b2, g] of [[0.86, 0.96, 13], [0.66, 0.74, 12], [0.46, 0.52, 11]]) T.falte(r, M(c, [[s * oben * a, 1230], [s * weit * b2 * 0.96 + w * 0.2, 760], [s * weit * b2 + w, unten + 6]]), g, f);
    T.linie(M(c, [[s * 40, 1400], [s * 82, 1262], [s * (m - 4 + auf * 30), 1030], [s * (m + 10) + w * 0.4, 640], [s * (m + 38) + w, unten + 14]]), 3, f.l, { ref: r, a: 0.7, e: 0.7 });
  }
}
/** Haarbüschel im Kopf-Raum: Liste [Basis, Spitze, Breite, Krümmung] */
const bueschel = (c, l, vor = 0) => l.map(([b, t, w, k], i) => locke(b, [t[0] + c.Z.wind * 16 * (1 + 0.3 * Math.sin(i * 2.1)), t[1] + c.Z.windY * 12], w, k).map(([u, v, e]) => c.H([u + vor * c.si, v, e])));

// ================================================================= Koala
const kC = { haut: HAUT(0xf6d2ae), top: satz(0xe58ba0), hose: satz(0x2a2530), schuh: satz(0x3a2a30), haar: satz(0xc8683a), muetze: satz(0xb02f3e), band: satz(0x2c2830), strumpf: satz(0xf0ece6) };
export function erstelleKoala(stil, o = {}) {
  const F = hautF(0xf6d2ae, 0xc8683a, { braue: 0x8a3e1e, mund: 0xa8303a });
  return baueMensch(stil, o, { name: 'koala', sk: 1.62 / 1.99, RB: 0.76, taille: 0.17, hg: 1.02, hb: 0.92, maennlich: false, oberteil: 'geschlossen', aermel: 'lang', buendchen: true, hose: 'rock', schuh: 'stiefel', rockL: 668, haarStil: 'glatze', kg: 1.14,
    V: () => ({ kb: 0.98, kiefer: 0.84, nase: 0.72, brauDick: 5.5, brauHoch: 2, augenGr: 1.24, augenAbstand: 1.04, mundBreit: 0.82, bein: 0.8, arm: 0.8, finger: 0.86, iris: [0x1c1418, 0x3a2a5a, 0x6a5a9a], merk: [] }), C: () => ({ F, ...kC }),
    deko: {
      kopfHinten(c) { const p = bueschel(c, [[[-60, 170], [-122, 34], 62, 0.2], [[-50, 130], [-104, -22], 56, 0.24], [[60, 170], [122, 34], 62, -0.2], [[50, 130], [104, -22], 56, -0.24], [[0, 120], [-40, -34], 60, 0.1], [[10, 120], [44, -34], 60, -0.1]], -20); c.T.form([...p, ellipse(...c.H([0, 126]).slice(0, 2), 100, 104)], kC.haar, { kontur: 6, d: 9, schraff: false }); },
      nachRumpf(c) {
        const { T } = c, R = (l) => M(c, l);
        const rr = T.form([kurve(R([[-46, 1420, 1], [-66, 1384], [-40, 1352], [-22, 1378], [0, 1340], [22, 1378], [40, 1352], [66, 1384], [46, 1420, 1], [0, 1402]]))], satz(0xf7dbe2), { d: 6, kontur: 5, schraff: false });
        T.linie(R([[-40, 1398], [0, 1374], [40, 1398]]), 2.6, 0x9a4a62, { ref: rr });
        for (const v of [1290, 1220, 1150]) T.form([ellipse(...c.rumpf([0, v]).slice(0, 2), 8, 8)], satz(0xf4e2c0), { d: 2, kontur: 3, schraff: false });
        for (const s of [-1, 1]) T.linie(R([[s * 22, 1190], [s * 62, 1172], [s * 104, 1200]]), 4, kC.top.l, { a: 0.3, e: 0.3 });
        const g = T.form([kurve(R([[-104, 986, 1], [0, 974], [104, 986, 1], [106, 948, 1], [0, 936], [-106, 948, 1]]))], satz(0x7a4a2c), { d: 6, kontur: 5, schraff: false }); void g;
        T.form([kurve(R([[-20, 988, 1], [20, 988, 1], [20, 936, 1], [-20, 936, 1]]))], satz(0xd8b050), { d: 4, kontur: 4, schraff: false });
      },
      kopfZusatz(c) {
        const { T } = c;
        const p = bueschel(c, [[[-84, 200], [-108, 58], 44, 0.16], [[84, 200], [108, 58], 44, -0.16], [[-56, 214], [-70, 130], 40, 0.12], [[-24, 216], [-34, 138], 38, 0.1], [[10, 216], [8, 142], 36, 0], [[40, 214], [48, 136], 38, -0.1], [[66, 212], [80, 128], 36, -0.12]], 20);
        const h = T.form([...p], kC.haar, { kontur: 4, d: 7, schraff: false }); T.linie([[-70, 190], [-40, 172], [0, 168]].map(c.H), 5, F.haarG, { ref: h });
        const m = T.form([kurve([[-104, 196, 1], [-138, 232], [-128, 286], [-70, 322], [0, 330], [74, 320], [132, 282], [138, 230], [104, 196, 1], [50, 210], [-50, 210]].map(c.H))], kC.muetze, { d: 14, kontur: 6 });
        for (const u of [-60, 0, 60]) T.linie([[u * 0.2, 326], [u, 270], [u * 1.2, 214]].map(c.H), 3, kC.muetze.l, { ref: m });
        T.form([ellipse(...c.H([0, 328]).slice(0, 2), 12, 9)], kC.muetze, { d: 3, kontur: 4, schraff: false });
        T.form([kurve([[-92, 206, 1], [-60, 180], [0, 170], [60, 180], [92, 206, 1], [40, 206], [-40, 206]].map(c.H))], kC.muetze, { d: 6, kontur: 5, schraff: false });
        T.form([kurve([[-124, 238, 1], [-60, 222], [0, 218], [60, 222], [124, 238, 1], [120, 214, 1], [60, 200], [0, 196], [-60, 200], [-120, 214, 1]].map(c.H))], kC.band, { d: 4, kontur: 4, schraff: false });
        for (const s of [-1, 1]) { T.form([ellipse(...c.H([s * 36, 226]).slice(0, 2), 31, 25)], satz(0x3a3640), { d: 4, kontur: 5, schraff: false }); T.flaeche([ellipse(...c.H([s * 36, 226]).slice(0, 2), 20, 15)], { farbe: 0x9fd0d8, kontur: 3 }); T.linie([[s * 36 - 10, 230], [s * 36 + 2, 236]].map(c.H), 4, 0xffffff); }
      },
    },
    posen: {} });
}

// ================================================================= Dragon
const dC = { haut: HAUT(0xe6b88c), top: satz(0x3a2c34), hose: satz(0x2c3a30), schuh: satz(0x2a2220), haar: satz(0x1d1b22), umhang: satz(0x2f6a44) };
export function erstelleDragon(stil, o = {}) {
  const F = hautF(0xe6b88c, 0x1d1b22, { braue: 0x121016 });
  return baueMensch(stil, o, { name: 'dragon', sk: 2.56 / 1.99, RB: 1.06, taille: 0.02, hg: 1.3, maennlich: true, oberteil: 'offen', aermel: 'lang', hose: 'lang', schuh: 'stiefel', haarStil: 'glatze', kg: 1.0, zustand: { kapuze: 0 },
    V: () => ({ kb: 1.0, kiefer: 1.1, nase: 1.18, nasenForm: 0.6, brauDick: 11, brauHoch: -5, augenGr: 0.82, augenAbstand: 1.02, mundBreit: 1.02, iris: [0x100c0c, 0x2a2018, 0x5a4630], merk: ['falten'] }), C: () => ({ F, ...dC }),
    deko: {
      hinten(c) { umhangHinten(c, dC.umhang, { weit: 320 }); },
      kopfHinten(c) {
        c.T.form([...bueschel(c, [[[-60, 190], [-176, 150], 62, 0.14], [[-60, 150], [-186, 70], 62, 0.14], [[-56, 110], [-170, -20], 60, 0.16], [[-40, 80], [-128, -86], 58, 0.16], [[60, 190], [176, 156], 62, -0.14], [[60, 150], [188, 78], 62, -0.14], [[56, 110], [172, -14], 60, -0.16], [[40, 80], [130, -84], 58, -0.16]], -26), ellipse(...c.H([0, 130]).slice(0, 2), 104, 108)], dC.haar, { kontur: 6, d: 9, schraff: false });
        if (c.Z.kapuze > 0.5) c.T.form([kurve([[-128, 10, 1], [-142, 130], [-118, 250], [-50, 306], [10, 318], [60, 304], [120, 248], [142, 130], [128, 10, 1], [0, -40]].map(c.H))], dC.umhang, { d: 14, kontur: 6 });
      },
      gesicht(c, r, l) {
        const t = 0xc0302c, o2 = { a: 0.95, e: 0.95 };                      // rotes, eckiges Muster (Bild rechts)
        void o2; const zack = (p, b) => { for (let i = 0; i < p.length - 1; i++) l([p[i], p[i + 1]], b, t, { a: 1, e: 1 }); };
        zack([[12, 208], [32, 186], [18, 166], [40, 148], [66, 160], [80, 138], [68, 112]], 7); zack([[72, 98], [48, 82], [68, 64], [46, 46], [60, 26]], 7); zack([[48, 82], [30, 72], [46, 46]], 6);
        l([[-50, 74], [-58, 60], [-54, 46]], 3.4, F.hautL);
      },
      kopfZusatz(c) {
        if (c.Z.kapuze > 0.5) {
          const k = c.T.form([kurve([[-86, -6, 1], [-96, 80], [-90, 170], [-58, 216], [0, 232], [58, 216], [90, 170], [96, 80], [86, -6, 1], [126, -14, 1], [144, 110], [128, 236], [70, 304], [0, 326], [-70, 304], [-128, 236], [-144, 110], [-126, -14, 1]].map(c.H))], dC.umhang, { d: 14, kontur: 6 });
          c.T.linie([[-104, 60], [-104, 170], [-62, 240], [0, 256], [62, 240], [104, 170], [104, 60]].map(c.H), 3, dC.umhang.l, { ref: k }); return;
        }
        const h = c.T.form([...bueschel(c, [[[-60, 206], [-128, 262], 56, 0.12], [[-30, 222], [-76, 316], 58, 0.12], [[6, 226], [2, 336], 58, 0.02], [[40, 222], [86, 312], 58, -0.12], [[64, 204], [132, 256], 54, -0.12], [[-80, 190], [-98, 88], 26, 0.06], [[80, 190], [98, 92], 26, -0.06]], 14),
          kurve([[-90, 160, 1], [-96, 204], [-66, 244], [0, 256], [66, 244], [96, 204], [90, 160, 1], [62, 202], [24, 208], [0, 184], [-24, 208], [-62, 202]].map((p) => c.H([p[0] + c.si * 12, p[1], p[2]])))], dC.haar, { kontur: 4, d: 7, schraff: false });
        for (const [a, b] of [[[-50, 226], [-84, 262]], [[-10, 236], [-14, 300]], [[38, 232], [66, 288]]]) c.T.linie([a, [(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2], b].map(c.H), 4, F.haarG, { ref: h });
      },
      vorArmen(c) {
        umhangVorn(c, dC.umhang, { weit: 312 });
        const { T } = c, k = T.form([kurve(M(c, [[-150, 1392, 1], [-96, 1450], [-50, 1436], [0, 1372], [50, 1436], [96, 1450], [150, 1392, 1], [96, 1340], [30, 1310], [0, 1300], [-30, 1310], [-96, 1340]]))], dC.umhang, { d: 10, kontur: 6 });   // Kapuze liegt um den Hals
        T.falte(k, M(c, [[-120, 1396], [-60, 1376], [-10, 1318]]), 10, dC.umhang); T.falte(k, M(c, [[124, 1392], [64, 1372], [14, 1320]]), 10, dC.umhang);
        T.form([ellipse(...c.rumpf([0, 1318]).slice(0, 2), 15, 15)], satz(0xd8b050), { d: 4, kontur: 4, schraff: false });
      },
    }, posen: {} });
}

// ================================================================= Burgess
const bC = { haut: HAUT(0xd69a6c), top: satz(0x6a2430), hose: satz(0x34305a), schuh: satz(0x4a2c20), haar: satz(0x2c2038), maske: satz(0x2e4fa0), gold: satz(0xe0b440) };
export function erstelleBurgess(stil, o = {}) {
  const F = hautF(0xd69a6c, 0x2c2038, { braue: 0x140c18 });
  return baueMensch(stil, o, { name: 'burgess', sk: 3.55 / 1.99, RB: 1.42, taille: 0.1, hg: 1.75, hb: 1.3, maennlich: true, oberteil: 'nackt', aermel: 'ohne', hose: 'lang', schuh: 'stiefel', haarStil: 'glatze', kg: 0.96,
    V: () => ({ kb: 1.12, kiefer: 1.3, nase: 1.4, nasenForm: 1, brauDick: 12, brauHoch: -6, augenGr: 0.74, augenAbstand: 1.0, mundBreit: 1.34, bein: 1.36, arm: 1.75, spitzZaehne: true, iris: [0x180808, 0x5a1a12, 0x9a4028], merk: ['stoppel'] }), C: () => ({ F, ...bC }),
    deko: {
      kopfHinten(c) { c.T.form([...bueschel(c, [[[-70, 190], [-158, 60], 70, 0.2], [[-64, 150], [-174, -40], 70, 0.24], [[-50, 110], [-140, -130], 66, 0.2], [[70, 190], [158, 66], 70, -0.2], [[64, 150], [176, -34], 70, -0.24], [[50, 110], [142, -124], 66, -0.2]], -20), ellipse(...c.H([0, 130]).slice(0, 2), 112, 110)], bC.haar, { kontur: 6, d: 9, schraff: false }); },
      haut(c) {
        const l = (p, w = 5) => c.T.linie(M(c, p), w, F.hautL);
        for (const s of [-1, 1]) { l([[s * 16, 1250], [s * 90, 1216], [s * 178, 1262]], 7); l([[s * 20, 1160], [s * 60, 1150], [s * 96, 1166]]); l([[s * 20, 1084], [s * 58, 1074], [s * 92, 1090]]); l([[s * 190, 1190], [s * 160, 1120], [s * 150, 1040]], 5); }
        l([[0, 1250], [2, 1120], [0, 990]], 6); l([[-150, 1330], [-96, 1296], [-60, 1310]], 5); c.T.linie(M(c, [[70, 1220], [96, 1180], [130, 1160]]), 6, 0x9a4a3a);
      },
      nachRumpf(c) {
        const { T } = c, b = T.form([kurve(M(c, [[-196, 1000, 1], [0, 976], [196, 1000, 1], [200, 912, 1], [0, 884], [-200, 912, 1]]))], satz(0x3a2420), { d: 10, kontur: 6 }); void b;
        T.form([kurve(M(c, [[-86, 1010, 1], [86, 1010, 1], [104, 944], [78, 872, 1], [0, 856], [-78, 872, 1], [-104, 944]]))], bC.gold, { d: 10, kontur: 6 });
        c.schrift(T, 'CHAMPION', ([u, v]) => c.rumpf([-74 + 148 * u, 926 + 34 * v]), { w: 5, farbe: 0x5a3208 });
        for (const s of [-1, 1]) T.form([ellipse(...c.rumpf([s * 142, 944]).slice(0, 2), 30, 34)], bC.gold, { d: 6, kontur: 5, schraff: false });
      },
      vorArmen(c) {
        for (const s of [-1, 1]) if (c.Z.arm[s > 0 ? 'L' : 'R'] === 'hinter') {
          const f = c.T.flaeche([kurve(M(c, [[s * 118, 1366, 1], [s * 178, 1356], [s * 226, 1332], [s * 236, 1270], [s * 206, 1216], [s * 160, 1232], [s * 128, 1290]]))], { farbe: bC.haut.h, kontur: 0 });
          c.T.linie(M(c, [[s * 110, 1378], [s * 176, 1364], [s * 222, 1340]]), 7, TINTE, { a: 0.6, e: 0.9 }); c.T.linie(M(c, [[s * 176, 1300], [s * 190, 1256], [s * 182, 1214]]), 4, F.hautL, { ref: f });
        }
      },
      gesicht(c, r) {
        const { T, G, H } = c, cl = (p) => T.clip(r, kurve(p.map((q) => G(q))), bC.maske.h);
        cl([[-110, 150, 1], [-60, 154], [0, 146], [60, 154], [110, 150, 1], [110, 260, 1], [-110, 260, 1]]); cl([[-14, 160, 1], [14, 160, 1], [18, 74, 1], [0, 66], [-18, 74, 1]]);
        for (const s of [-1, 1]) { cl([[s * 62, 160, 1], [s * 110, 160, 1], [s * 110, 60, 1], [s * 66, 74]]); cl([[s * 8, 98, 1], [s * 40, 94], [s * 74, 100, 1], [s * 82, 66], [s * 40, 62], [s * 12, 74]]); T.linie([[s * 14, 100], [s * 40, 95], [s * 62, 104]].map((q) => G(q)), 3.6, 0x14204a, { ref: r }); }
        void H;
      },
      kopfZusatz(c) {
        const { T } = c; T.form([...bueschel(c, [[[-80, 196], [-118, 40], 44, 0.16], [[80, 196], [118, 46], 44, -0.16], [[-50, 220], [-124, 236], 50, -0.1], [[50, 220], [124, 240], 50, 0.1], [[-20, 226], [-46, 300], 52, 0.12], [[22, 226], [52, 296], 52, -0.12]], 10), kurve([[-94, 176, 1], [-96, 214], [-60, 246], [0, 256], [60, 246], [96, 214], [94, 176, 1], [50, 206], [0, 212], [-50, 206]].map(c.H))], bC.haar, { kontur: 4, d: 8, schraff: false });
        const st = T.form([kurve([[-12, 150, 1], [0, 208], [12, 150, 1], [0, 140]].map((p) => c.G(p)))], bC.gold, { d: 3, kontur: 4, schraff: false }); void st;
      },
    }, posen: {} });
}

// ================================================================= Sabos Vater (Outlook III)
const vC = { haut: HAUT(0xf0cfae), top: satz(0x26386e), hose: satz(0x3a3a4a), schuh: satz(0x1c1a20), haar: satz(0x4a3626), hemd: satz(0xf6f3ea), gold: satz(0xe0b440), hut: satz(0x1e2030) };
const adelRumpf = (c, C) => {
  const { T } = c, R = (l) => M(c, l);
  T.form([kurve(R([[-58, 1396, 1], [-70, 1200], [-64, 960, 1], [64, 960, 1], [70, 1200], [58, 1396, 1]]))], C.weste ?? satz(0x8a2a34), { d: 10, kontur: 5 });
  for (const v of [1160, 1090, 1020]) T.form([ellipse(...c.rumpf([0, v]).slice(0, 2), 9, 9)], C.gold, { d: 2, kontur: 3.4, schraff: false });
  for (const s of [-1, 1]) { const k = T.form([kurve(R([[s * 30, 1418, 1], [s * 96, 1400], [s * 128, 1300], [s * 84, 1130], [s * 66, 1000, 1], [s * 56, 1180], [s * 40, 1320]]))], C.kragen ?? satz(0x35509a), { d: 9, kontur: 5 }); T.linie(R([[s * 100, 1380], [s * 118, 1300], [s * 78, 1130]]), 4, C.gold.h, { ref: k }); }
  for (const [v, b] of [[1330, 34], [1286, 40], [1236, 34]]) { const j = T.form([kurve(R([[-b, v + 40, 1], [b, v + 40, 1], [b + 10, v], [b * 0.4, v - 16], [0, v - 2], [-b * 0.4, v - 16], [-b - 10, v]]))], C.hemd, { d: 6, kontur: 4.4, schraff: false }); T.linie(R([[-b * 0.4, v + 24], [-b * 0.3, v - 4]]), 2.4, C.hemd.l, { ref: j }); T.linie(R([[b * 0.4, v + 24], [b * 0.3, v - 4]]), 2.4, C.hemd.l, { ref: j }); }
};
export function erstelleVater(stil, o = {}) {
  const F = hautF(0xf0cfae, 0x4a3626);
  return baueMensch(stil, o, { name: 'vater', sk: 1.85 / 1.99, RB: 0.98, taille: 0.02, hg: 1.16, maennlich: true, oberteil: 'geschlossen', topEnde: 700, aermel: 'lang', buendchen: true, buendC: 'hemd', hose: 'lang', schuh: 'schuh', haarStil: 'glatze', kg: 1.02, zustand: { stock: 0 },
    V: () => ({ kb: 0.92, kiefer: 0.94, nase: 1.3, nasenForm: 1, brauDick: 7, brauHoch: -3, augenGr: 0.78, augenAbstand: 1, mundBreit: 0.9, iris: [0x101418, 0x2c3c4c, 0x5a7088], merk: ['kinnbart', 'falten'] }), C: () => ({ F, ...vC }),
    deko: {
      kopfHinten(c) { c.T.form([ellipse(...c.H([-c.si * 20, 140]).slice(0, 2), 96, 104)], c.C.haar, { kontur: 6, d: 8, schraff: false }); },
      nachRumpf(c) { adelRumpf(c, vC); },
      gesicht(c, r, l) {
        for (const s of [-1, 1]) { l([[s * 2, 64], [s * 26, 58], [s * 52, 62], [s * 70, 82], [s * 60, 92]], 9, F.haar, { a: 0.5, e: 0.2 }); }       // gezwirbelter Schnurrbart
        l([[14, 128], [36, 142], [58, 128], [58, 106], [36, 92], [14, 106], [14, 128]], 4, 0xd8a830); l([[58, 104], [72, 60], [70, 10]], 2.4, 0xd8a830); // Monokel
      },
      kopfZusatz(c) {
        { const hh = c.T.form([kurve([[-86, 112, 1], [-98, 170], [-90, 226], [-50, 254], [0, 260], [50, 254], [90, 226], [98, 170], [86, 112, 1], [78, 168], [58, 200], [20, 206], [0, 198], [-20, 206], [-58, 200], [-78, 168]].map((p) => c.H([p[0] + c.si * 8, p[1], p[2]])))], c.C.haar, { kontur: 4.4, d: 6, schraff: false }); for (const u of [-60, -30, 0, 30, 60]) c.T.linie([[u, 210], [u * 0.8, 240]].map(c.H), 3, c.F.haarG, { ref: hh, a: 0.3, e: 0.3 }); }
        const { T } = c, h = T.form([kurve([[-86, 214, 1], [-92, 420], [-100, 452, 1], [0, 466], [100, 452, 1], [92, 420], [86, 214, 1], [0, 200]].map(c.H))], vC.hut, { d: 14, kontur: 6 });
        T.clip(h, kurve([[-120, 254, 1], [0, 238], [120, 254, 1], [120, 222, 1], [0, 206], [-120, 222, 1]].map(c.H)), 0x8a2a34); T.linie([[-70, 270], [-74, 420]].map(c.H), 7, vC.hut.g, { ref: h });
        T.form([kurve([[-146, 226, 1], [-80, 206], [0, 200], [80, 206], [146, 226, 1], [130, 204], [60, 182], [0, 176], [-60, 182], [-130, 204]].map(c.H))], vC.hut, { d: 6, kontur: 5.5, schraff: false });
      },
      nachAllem(c) { stock(c, 'R', satz(0x3a2418), vC.gold); },
    }, posen: {} });
}
function stock(c, X, f, knauf) {
  if (!(c.Z.stock > 0.5)) return; const h = c.W['hand_' + X].p, x = h[0], y = h[1] - 40;
  c.T.form([kurve([[x - 11, y + 20, 1], [x + 11, y + 20, 1], [x + 8, 24, 1], [x - 8, 24, 1]])], f, { d: 4, kontur: 5, schraff: false }); c.T.form([ellipse(x, y + 34, 24, 22)], knauf, { d: 6, kontur: 5, schraff: false });
}

// ================================================================= Stelly (Kind)
const sC = { haut: HAUT(0xf8dcc0), top: satz(0x6a3a86), hose: satz(0x3a2a4a), schuh: satz(0x241c28), haar: satz(0xd9b46a), hemd: satz(0xf6f3ea), gold: satz(0xe0b440), weste: satz(0xe8d9a8), kragen: satz(0x8a54a8) };
export function erstelleStelly(stil, o = {}) {
  const F = hautF(0xf8dcc0, 0xd9b46a, { braue: 0x8a6420 });
  return baueMensch(stil, o, { name: 'stelly', sk: 1.14 / 1.99, RB: 0.86, taille: -0.06, hg: 1.12, maennlich: false, oberteil: 'geschlossen', topEnde: 780, aermel: 'lang', buendC: 'hemd', hose: 'knie', schuh: 'schuh', haarStil: 'glatze', kg: 1.62,
    V: () => ({ kb: 1.06, kiefer: 1.12, nase: 0.8, nasenForm: 0, brauDick: 6, brauHoch: 0, augenGr: 0.86, augenAbstand: 1.06, mundBreit: 1.1, iris: [0x181410, 0x4a4030, 0x8a7a50], merk: ['sommer'] }), C: () => ({ F, ...sC }),
    deko: {
      kopfHinten(c) { c.T.form([ellipse(...c.H([0, 134]).slice(0, 2), 158, 160)], sC.haar, { kontur: 6, d: 9, schraff: false }); },
      nachRumpf(c) { adelRumpf(c, sC); },
      kopfZusatz(c) {
        const { T } = c, h = T.form([...bueschel(c, [[[-80, 196], [-96, 86], 34, 0.1], [[80, 196], [96, 86], 34, -0.1]], 8), kurve([[-94, 150, 1], [-100, 206], [-70, 250], [0, 268], [70, 250], [100, 206], [94, 150, 1], [80, 176], [40, 182], [0, 178], [-40, 182], [-80, 176]].map(c.H)), kurve([[-6, 262, 1], [-30, 320], [0, 356], [46, 340], [30, 310], [8, 316], [16, 262, 1]].map(c.H))], sC.haar, { kontur: 4.4, d: 7, schraff: false });
        for (const u of [-60, -30, 0, 30, 60]) T.linie([[u * 0.3, 262], [u * 0.8, 226], [u, 186]].map(c.H), 2.8, F.haarL, { ref: h });
      },
    }, posen: {} });
}

// ================================================================= Fujitora (Issho)
const fC = { haut: HAUT(0xd8a87c), top: satz(0x5a3a78), hose: satz(0x46305e), schuh: satz(0x8a6238), haar: satz(0x26222a), mantel: satz(0xf4f2ec), gold: satz(0xe0b440), guertel: satz(0x3a6a5a) };
export function erstelleFujitora(stil, o = {}) {
  const F = hautF(0xd8a87c, 0x26222a, { braue: 0x18141a, narbe: 0x8a3a30 });
  const fig = baueMensch(stil, o, { name: 'fujitora', sk: 2.7 / 1.99, RB: 1.16, taille: -0.04, hg: 1.36, maennlich: true, oberteil: 'geschlossen', aermel: 'weit', hose: 'hakama', schuh: 'sandale', haarStil: 'glatze', kg: 1.0, zustand: { stock: 0 },
    V: () => ({ kb: 1.04, kiefer: 1.2, nase: 1.3, nasenForm: 1, brauDick: 11, brauHoch: -2, augenGr: 0.9, mundBreit: 1, iris: [0xd8d8d8, 0xe8e8e8, 0xf4f4f4], merk: ['vollbart', 'falten'] }), C: () => ({ F, ...fC }),
    deko: {
      kopfHinten(c) { c.T.form([ellipse(...c.H([-c.si * 20, 140]).slice(0, 2), 96, 104)], c.C.haar, { kontur: 6, d: 8, schraff: false }); },
      hinten(c) { umhangHinten(c, fC.mantel, { weit: 330, oben: 250 }); },
      nachRumpf(c) {
        const { T } = c, R = (l) => M(c, l);
        const v = T.flaeche([kurve(R([[-46, 1424, 1], [0, 1206, 1], [46, 1424, 1], [0, 1404]]))], { farbe: fC.haut.h, kontur: 5 }); T.linie(R([[-20, 1380], [0, 1350], [20, 1380]]), 3, F.hautL, { ref: v });
        for (const s of [-1, 1]) T.form([kurve(R([[s * 40, 1430, 1], [s * 66, 1424, 1], [s * 26, 1190], [-s * 40, 1010, 1], [-s * 66, 1020, 1], [s * 2, 1200]]))], satz(0xe8dcc4), { d: 5, kontur: 4.4, schraff: false });
        T.form([kurve(R([[-150, 1024, 1], [0, 1010], [150, 1024, 1], [150, 944, 1], [0, 928], [-150, 944, 1]]))], fC.guertel, { d: 8, kontur: 5.5 });
      },
      gesicht(c, r, l) { for (const s of [-1, 1]) { l([[s * 12, 158], [s * 36, 122], [s * 64, 84]], 6.4, F.narbe, { a: 0.3, e: 0.3 }); l([[s * 64, 154], [s * 38, 120], [s * 14, 88]], 6.4, F.narbe, { a: 0.3, e: 0.3 }); } },
      kopfZusatz(c) {
        { const hh = c.T.form([kurve([[-86, 112, 1], [-98, 170], [-90, 226], [-50, 254], [0, 260], [50, 254], [90, 226], [98, 170], [86, 112, 1], [78, 168], [58, 200], [20, 206], [0, 198], [-20, 206], [-58, 200], [-78, 168]].map((p) => c.H([p[0] + c.si * 8, p[1], p[2]])))], c.C.haar, { kontur: 4.4, d: 6, schraff: false }); for (const u of [-60, -30, 0, 30, 60]) c.T.linie([[u, 210], [u * 0.8, 240]].map(c.H), 3, c.F.haarG, { ref: hh, a: 0.3, e: 0.3 }); }
      },
      vorArmen(c) {
        const { T, Z } = c, w = Z.wind * 40;
        for (const s of [-1, 1]) {                                          // Mantel lose auf den Schultern, vorn schmal, mit goldenen Schulterstücken
          const r = T.form([kurve(M(c, [[s * 70, 1432, 1], [s * 150, 1412], [s * 252, 1340], [s * 292, 1160], [s * 318 + w * 0.4, 700], [s * 334 + w, 220, 1], [s * 232 + w, 210, 1], [s * 236 + w * 0.4, 700], [s * 214, 1120], [s * 176, 1290], [s * 90, 1390]]))], fC.mantel, vRand);
          T.falte(r, M(c, [[s * 240, 1240], [s * 282 + w * 0.4, 700], [s * 290 + w, 230]]), 12, fC.mantel);
          T.form([kurve(M(c, [[s * 150, 1424, 1], [s * 252, 1376], [s * 278, 1318, 1], [s * 232, 1306], [s * 142, 1376, 1]]))], fC.gold, { d: 6, kontur: 5 });
          for (let i = 0; i < 5; i++) T.linie(M(c, [[s * (240 + i * 9), 1312], [s * (244 + i * 10), 1270]]), 6, fC.gold.h, { a: 1, e: 0.6 });
        }
      },
      nachAllem(c) { stock(c, 'R', satz(0x6a2a24), satz(0x8a5a34)); },
    }, posen: {} });
  const zeichne = fig.aktualisiere; fig.aktualisiere = () => { fig.zustand.lid = 0; return zeichne(); };                     // blind: Augen immer zu
  return fig;
}
void rohr; void TINTE; void sp;
