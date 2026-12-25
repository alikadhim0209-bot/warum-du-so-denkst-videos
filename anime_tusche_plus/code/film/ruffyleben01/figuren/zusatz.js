// zusatz.js – Zusatzteile für Figuren aus person.js (sanjigeboren01): Kochmütze, Kochjacke (mit Markenzeichen), Eisenmaske,
// Judges Helm, lange Bärte, geflochtener Schnurrbart, Umhang, Holzbein, Beinstumpf, Stirnband, eingefallenes Gesicht, Wolfskopf, Schleier.
// Aufruf nach dem Bauen: kochmuetze(fig, { hoch: 330 }); in besetzung.js über satz.nach = (fig) => { … }.
// Alle Punkte in Zoro-Maßen (wie person.js), fig.karte passt sie an Körperbau und Alter an. Jedes Teil ist schaltbar: fig.zeige(name, an).
import * as THREE from 'three';
import { ellipse, strich, chaikin } from '../flach2d/form2d.js';
import { aufdruck } from '../motor/markenzeichen2d.js';

const SCH = [[0, 0], [1, 0], [1, 1]], DL = 0x0b0a0c;
const misch = (a, c, t) => new THREE.Color(a).lerp(new THREE.Color(c), t);

function werk(fig) {
  const b = fig.bau, K = fig.knochen, kp = (n, pts) => pts.map((q) => fig.karte(n, q));
  return {
    b, K, kp,
    T: (kn, pts, o = {}) => b.teil(K[kn], kp(kn, pts), { schatten: SCH, ...o }),
    F: (kn, pts, farbe, L) => b.flach(K[kn], kp(kn, pts), farbe, L),
    S: (kn, pl, w, farbe, L) => b.flach(K[kn], strich(kp(kn, pl), w), farbe, L),
    C: (ref, kn, pts, farbe, o) => b.clip(ref, kp(kn, pts), farbe, o),
    CS: (ref, kn, pl, w, farbe) => b.clip(ref, strich(kp(kn, pl), w), farbe),
  };
}
/** Alles, was fn baut, unter einem Namen schaltbar machen (fig.zeige(name, an)). */
function schaltbar(fig, name, fn) {
  const vor = new Map(); fig.wurzel.traverse((o) => vor.set(o, o.children.length));
  fn(werk(fig));
  const neu = []; fig.wurzel.traverse((o) => { const n0 = vor.get(o); if (n0 != null) neu.push(...o.children.slice(n0)); });
  if (!fig._zusatz) { fig._zusatz = {}; const z0 = fig.zeige; fig.zeige = (n, an = true) => { if (fig._zusatz[n]) { for (const m of fig._zusatz[n]) m.visible = !!an; return fig; } return z0(n, an); }; }
  fig._zusatz[name] = (fig._zusatz[name] ?? []).concat(neu);
  if (!fig.zubehoer.includes(name)) fig.zubehoer.push(name);
  fig.aktualisiere();
  return fig;
}

/** Kochmütze. hoch: 90 = kleine Mütze (Küchenjunge), 150 = normal, 330 = sehr hoch (Jeff). */
export function kochmuetze(fig, { hoch = 150, farbe = 0xf7f5ef, y = 1470 } = {}) {
  return schaltbar(fig, 'kochmuetze', ({ T, CS }) => {
    const FL = 0xb9b6ac, y1 = y + 50, h = hoch;
    const puff = h > 220
      ? [[-78, y1 - 6], [-84, y1 + h * 0.5], [-96, y1 + h * 0.86], [-70, y1 + h], [-24, y1 + h - 10], [0, y1 + h + 8], [30, y1 + h - 8], [72, y1 + h + 2], [98, y1 + h * 0.86], [86, y1 + h * 0.5], [78, y1 - 6]]
      : [[-80, y1 - 6], [-112, y1 + h * 0.4], [-98, y1 + h * 0.9], [-50, y1 + h], [-20, y1 + h * 0.86], [8, y1 + h + 6], [44, y1 + h * 0.88], [92, y1 + h * 0.96], [114, y1 + h * 0.42], [80, y1 - 6]];
    const p = T('kopf', puff, { farbe, L: 27.5, glatt: 2 });
    if (h > 220) for (const u of [-48, -16, 18, 50]) CS(p, 'kopf', [[u, y1 + 10], [u * 1.12, y1 + h * 0.8]], 2.2, FL);
    else for (const [u, v] of [[-60, 0.3], [-10, 0.4], [40, 0.32]]) CS(p, 'kopf', [[u, y1 + 6], [u * 1.2, y1 + h * (v + 0.3)]], 2.2, FL);
    const bd = T('kopf', [[-84, y - 4], [-40, y + 2], [0, y + 4], [40, y + 2], [84, y - 4], [82, y1 + 2], [0, y1 + 8], [-82, y1 + 2]], { farbe, L: 27.6, glatt: 1 });
    CS(bd, 'kopf', [[-78, y1 - 8], [0, y1 - 2], [78, y1 - 8]], 2, FL);
  });
}

/** Piraten-Kopftuch (Rotfuß Jeff als Pirat): Tuch über dem Scheitel, Knoten mit zwei Zipfeln an der Seite (im Bild rechts). */
export function kopftuch(fig, { farbe = 0x9a2228 } = {}) {
  return schaltbar(fig, 'kopftuch', ({ T, CS }) => {
    const FD = misch(farbe, DL, 0.45);
    for (const pts of [[[92, 1458], [134, 1440], [154, 1392], [126, 1404], [100, 1434]], [[94, 1452], [120, 1384], [102, 1362], [88, 1426]]]) { const z = T('kopf', pts, { farbe, L: 27.1, glatt: 1, kontur: 0.8 }); CS(z, 'kopf', [pts[0], pts[2]], 2, FD); }
    const tu = T('kopf', [[-98, 1436], [-50, 1446], [0, 1450], [50, 1446], [98, 1436], [105, 1482], [90, 1526], [50, 1552], [0, 1560], [-50, 1552], [-90, 1526], [-105, 1482]], { farbe, L: 27.2, glatt: 2 });
    CS(tu, 'kopf', [[-98, 1454], [-50, 1463], [0, 1467], [50, 1463], [98, 1454]], 2.4, FD);                                  // Saum über der Stirn
    for (const [a, c] of [[[-46, 1542], [-62, 1476]], [[20, 1552], [38, 1478]], [[66, 1528], [84, 1474]]]) CS(tu, 'kopf', [a, c], 2, FD);   // Falten
    CS(tu, 'kopf', [[-84, 1500], [-66, 1532], [-36, 1548]], 4, misch(farbe, 0xffffff, 0.35));                                 // Glanz
    T('kopf', ellipse(99, 1452, 14, 13, 0, 14), { farbe, L: 27.3, kontur: 0.8 });                                             // Knoten
  });
}

/** Kochjacke über einem weißen Hemd (oben.art 'hemd'): zweireihige Knöpfe, Übertritt, optional Halstuch und Markenzeichen rechts auf der Brust. */
export function kochjacke(fig, { marke = false, tuch = null, knopf = 0xdad6ca, text = 'ani.verse', zahl = '22' } = {}) {
  schaltbar(fig, 'kochjacke', ({ T, S, K }) => {
    S('brust', [[52, 1196], [46, 1000], [44, 840]], 2.6, 0x9a968a, 12.3);
    for (const yy of [1130, 1056, 982, 908]) for (const xx of [-34, 30]) { const k = T('brust', ellipse(xx, yy, 9, 9), { farbe: knopf, L: 12.4, kontur: 0.45 }); void k; }
    if (tuch != null) { const t = T('brust', [[-54, 1236], [0, 1222], [54, 1236], [30, 1196], [0, 1150], [-30, 1196]], { farbe: tuch, L: 12.85, glatt: 1, kontur: 0.7 }); void t; T('brust', ellipse(0, 1206, 15, 12), { farbe: tuch, L: 12.9, kontur: 0.6 }); }
    void K;
  });
  if (marke) schaltbar(fig, 'marke', ({ K }) => {                   // „ani.verse“ + „22“ rechts auf der Brust (im Bild links), fest am Stoff
    const p = fig.karte('brust', [-72, 1104]), r = K.brust.userData.rest, w = Math.abs(fig.karte('brust', [-110, 1104])[0] - fig.karte('brust', [-36, 1104])[0]);
    const o = aufdruck({ stil: fig.bau.stil }, { x: p[0] - r[0], y: p[1] - r[1], breite: w, ordnung: 128000, grund: null, tinte: 0x24345e, dreh: 0.03, text, zahl });
    K.brust.add(o);
  });
  return fig;
}

/** Eisenmaske (Sanji als Kind im Keller): Helm um den ganzen Kopf, Gitterfenster vor den Augen, Nieten, Schloss. Figur mit frisur 'glatze' bauen. */
export function eisenmaske(fig, { y0 = 1346, y1 = 1424, farbe = 0x7a7f8a } = {}) {
  return schaltbar(fig, 'eisenmaske', ({ F, S }) => {
    const E = farbe, ED = misch(E, DL, 0.45), EH = misch(E, 0xffffff, 0.35), L = 27.6, W = 84;
    const dom = chaikin([[-114, y1 - 2], [-116, 1470], [-98, 1524], [-50, 1552], [0, 1558], [50, 1552], [98, 1524], [116, 1470], [114, y1 - 2]], 2);
    const unt = [[-114, y0 + 2], [114, y0 + 2], [110, 1300], [84, 1258], [40, 1244], [0, 1240], [-40, 1244], [-84, 1258], [-110, 1300]];
    const aussen = [...dom, [114, y0 + 2], [110, 1300], [84, 1258], [40, 1244], [0, 1240], [-40, 1244], [-84, 1258], [-110, 1300], [-114, y0 + 2]];
    void aussen;                                                                                        // Kontur in Stücken: ein durchgehender Linienzug lief quer durch das Fenster (schwarzer Balken über den Augen)
    S('kopf', [...dom, dom[0], dom[1]], 13, DL, L - 0.1); S('kopf', [...unt, unt[0], unt[1]], 13, DL, L - 0.1);
    for (const s of [-1, 1]) S('kopf', [[s * 114, y0 - 4], [s * 114, y1 + 4]], 13, DL, L - 0.1);                                      // Kontur außen (nur Rand: das Fenster bleibt offen)
    F('kopf', dom, E, L); F('kopf', unt, E, L);
    for (const s of [-1, 1]) F('kopf', [[s * 114, y1], [s * W, y1], [s * W, y0], [s * 114, y0]], E, L);
    F('kopf', [[62, 1548], [100, 1522], [116, 1470], [114, y0], [110, 1300], [84, 1258], [56, 1248], [84, 1300], [92, 1380], [92, 1470], [80, 1516]], ED, L + 0.01);   // Schattenseite
    S('kopf', [[-92, 1440], [-84, 1500], [-54, 1534]], 5, EH, L + 0.02);                                 // Glanz
    S('kopf', [[-W, y0], [W, y0], [W, y1], [-W, y1], [-W, y0]], 6, DL, L + 0.03);                         // Fensterrahmen
    for (const u of [-56, -28, 0, 28, 56]) { S('kopf', [[u, y0], [u, y1]], 11, DL, L + 0.04); S('kopf', [[u, y0 + 2], [u, y1 - 2]], 5.5, ED, L + 0.05); }   // Gitterstäbe
    S('kopf', [[-W, (y0 + y1) / 2], [W, (y0 + y1) / 2]], 9, DL, L + 0.04); S('kopf', [[-W + 2, (y0 + y1) / 2], [W - 2, (y0 + y1) / 2]], 4.5, ED, L + 0.05);
    S('kopf', [[-112, y1 + 12], [112, y1 + 12]], 3, DL, L + 0.03); S('kopf', [[-112, y0 - 12], [112, y0 - 12]], 3, DL, L + 0.03);   // Bänder
    S('kopf', [[0, 1556], [0, y1 + 12]], 3, DL, L + 0.03);
    for (const [u, v] of [[-98, y1 + 26], [-50, y1 + 30], [50, y1 + 30], [98, y1 + 26], [-98, y0 - 26], [98, y0 - 26], [-60, 1290], [60, 1290]]) { F('kopf', ellipse(u, v, 6.5, 6.5, 0, 12), DL, L + 0.06); F('kopf', ellipse(u - 1, v + 1, 3.6, 3.6, 0, 10), EH, L + 0.07); }   // Nieten
    for (const u of [-20, 0, 20]) for (const v of [1312, 1294]) F('kopf', ellipse(u, v, 4.2, 4.2, 0, 10), DL, L + 0.06);            // Atemlöcher
    F('kopf', [[-17, 1252], [17, 1252], [17, 1220], [-17, 1220]].map(([u, v]) => [u * 1.18, 1236 + (v - 1236) * 1.16]), DL, L + 0.08);   // Schloss
    F('kopf', [[-17, 1252], [17, 1252], [17, 1220], [-17, 1220]], 0xb08a3a, L + 0.09); F('kopf', ellipse(0, 1238, 4, 5, 0, 10), DL, L + 0.1);
  });
}

/** Judges Helm-Maske: Helm mit Stirnband, Nasenschutz, Wangenplatten und zwei Hörnern; die Augen bleiben frei. */
export function helmJudge(fig, { farbe = 0x3a4062, gold = 0xd9a63e } = {}) {
  return schaltbar(fig, 'helm', ({ T, CS, C }) => {
    for (const s of [-1, 1]) { const h = T('kopf', [[s * 92, 1470], [s * 150, 1520], [s * 196, 1600], [s * 150, 1568], [s * 104, 1530]], { farbe: gold, L: 27.3, glatt: 1 }); CS(h, 'kopf', [[s * 108, 1500], [s * 170, 1570]], 2.2, 0x8a6420); }
    const d = T('kopf', [[-104, 1432], [-110, 1486], [-90, 1536], [-44, 1562], [0, 1568], [44, 1562], [90, 1536], [110, 1486], [104, 1432], [50, 1440], [0, 1444], [-50, 1440]], { farbe, L: 27.5, glatt: 2 });
    CS(d, 'kopf', [[0, 1566], [0, 1446]], 7, gold); CS(d, 'kopf', [[-70, 1500], [-48, 1536]], 4, 0x8088b0);
    for (const s of [-1, 1]) { const w = T('kopf', [[s * 104, 1440], [s * 108, 1372], [s * 92, 1312], [s * 70, 1290], [s * 64, 1326], [s * 76, 1366], [s * 74, 1438]], { farbe, L: 27.45, glatt: 1 }); CS(w, 'kopf', [[s * 76, 1420], [s * 78, 1362], [s * 68, 1322]], 3, gold); }
    const st = T('kopf', [[-106, 1444], [-50, 1452], [0, 1456], [50, 1452], [106, 1444], [104, 1418], [50, 1422], [14, 1420], [9, 1348], [0, 1340], [-9, 1348], [-14, 1420], [-50, 1422], [-104, 1418]], { farbe: gold, L: 27.6, glatt: 0, kontur: 0.8 });
    C(st, 'kopf', ellipse(0, 1438, 9, 9, 0, 12), 0xc0281e); CS(st, 'kopf', [[-96, 1424], [-20, 1426]], 2, 0x8a6420); CS(st, 'kopf', [[96, 1424], [20, 1426]], 2, 0x8a6420);
  });
}

/** Langer Bart unter dem Kinn und zwei lange Schnurrbart-Enden (Judge). Am besten mit gesicht.bart 'voll' in derselben Farbe. */
export function bartLang(fig, { farbe = 0xe8c85a, bis = 1090 } = {}) {
  return schaltbar(fig, 'bart', ({ T, CS }) => {
    const BL = misch(farbe, DL, 0.4);
    const ba = T('kiefer', [[-70, 1300], [-74, 1250], [-52, 1180], [-22, bis + 30], [0, bis], [22, bis + 30], [52, 1180], [74, 1250], [70, 1300], [0, 1288]], { farbe, L: 21.85, glatt: 1 });
    for (const [u, v0, v1] of [[-40, 1270, 1180], [-14, 1264, 1130], [14, 1264, 1130], [40, 1270, 1180]]) CS(ba, 'kiefer', [[u, v0], [u * 0.6, v1]], 2.2, BL);
    for (const s of [-1, 1]) { const sn = T('kiefer', [[s * 2, 1346], [s * 30, 1350], [s * 70, 1340], [s * 110, 1310], [s * 140, 1262], [s * 150, 1210], [s * 128, 1250], [s * 96, 1290], [s * 60, 1316], [s * 26, 1330], [s * 2, 1332]], { farbe, L: 22.2, glatt: 1, kontur: 0.7 }); CS(sn, 'kiefer', [[s * 20, 1340], [s * 70, 1330], [s * 120, 1280]], 2, BL); }
  });
}

/** Jeffs langer geflochtener Schnurrbart: links und rechts ein Zopf, der bis zur Brust hängt. */
export function schnurrZopf(fig, { farbe = 0xe8c85a, bis = 1060, band = 0x3f6fb5 } = {}) {
  return schaltbar(fig, 'schnurrbart', ({ T, CS }) => {
    const BL = misch(farbe, DL, 0.4);
    // Der Bart sitzt schmal auf der Oberlippe (am Kopf, nicht am Kiefer) und schwingt nach außen; die Zöpfe hängen außen neben dem Kinn.
    // Mund und Mundwinkel (x bis ±40, unter y 1334) bleiben immer frei, auch beim Sprechen.
    for (const s of [-1, 1]) {
      const an = T('kopf', [[s * 2, 1347], [s * 28, 1349], [s * 58, 1345], [s * 86, 1330], [s * 102, 1306], [s * 97, 1294], [s * 84, 1308], [s * 62, 1329], [s * 30, 1339], [s * 2, 1340]], { farbe, L: 22.2, glatt: 1, kontur: 0.6 });
      CS(an, 'kopf', [[s * 14, 1344], [s * 56, 1338], [s * 88, 1314]], 2, BL);
      const n = Math.max(3, Math.round((1290 - bis) / 30));
      for (let i = 0; i < n; i++) { const cx = s * (98 + (i % 2 ? 4 : -3)), cy = 1284 - ((1284 - bis) * i) / (n - 1); const z = T('kopf', ellipse(cx, cy, 12 - i * 0.3, 19, s * 0.2, 16), { farbe, L: 22.25 + i * 0.002, kontur: 0.6 }); CS(z, 'kopf', [[cx - s * 8, cy + 8], [cx + s * 7, cy - 8]], 1.8, BL); }
      T('kopf', [[s * 88, bis - 12], [s * 110, bis - 12], [s * 108, bis - 28], [s * 90, bis - 28]], { farbe: band, L: 22.3, kontur: 0.6 });
      T('kopf', [[s * 92, bis - 28], [s * 106, bis - 28], [s * 102, bis - 62], [s * 98, bis - 44], [s * 94, bis - 60]], { farbe, L: 22.24, kontur: 0.6 });
    }
  });
}

/** Umhang hinter dem Körper (hängt an der Brust), mit Schulterspangen vorn. */
export function umhang(fig, { farbe = 0xf4f1ea, innen = 0xa82020, bis = 250, weit = 1, spange = 0xd9a63e } = {}) {
  return schaltbar(fig, 'umhang', ({ T, CS, C }) => {
    const w = weit, u = T('brust', [[-150, 1230], [150, 1230], [226 * w, 1140], [262 * w, 800], [286 * w, bis + 30], [150 * w, bis], [0, bis + 16], [-150 * w, bis], [-286 * w, bis + 30], [-262 * w, 800], [-226 * w, 1140]], { farbe: innen, L: 3, glatt: 1 });
    for (const s of [-1, 1]) { C(u, 'brust', [[s * 190 * w, 1200], [s * 300 * w, 1200], [s * 300 * w, bis - 20], [s * 236 * w, bis - 20], [s * 214 * w, 800]], farbe); CS(u, 'brust', [[s * 200 * w, 1100], [s * 240 * w, bis + 40]], 2.4, misch(farbe, DL, 0.35)); }
    for (const x of [-90, 0, 90]) CS(u, 'brust', [[x, 800], [x * 1.3, bis + 30]], 2.4, misch(innen, DL, 0.45));
    for (const s of [-1, 1]) { const sp = T('brust', ellipse(s * 122, 1212, 20, 17, 0, 16), { farbe: spange, L: 12.95, kontur: 0.6 }); C(sp, 'brust', ellipse(s * 122, 1212, 8, 7, 0, 10), 0x8a6420); }
  });
}

const beinWeg = (fig, X) => { fig.knochen['unterschenkel_' + X].traverse((m) => { if (m.isMesh) m.visible = false; }); };
/** Holzbein statt Unterschenkel und Fuß (Jeff: X = 'R' = sein rechtes Bein, im Bild links). */
export function holzbein(fig, X = 'R', { holz = 0x9a6a3a } = {}) {
  beinWeg(fig, X);
  return schaltbar(fig, 'holzbein', ({ T, CS }) => {
    const s = X === 'L' ? 1 : -1, c = s * 82, n = 'unterschenkel_' + X, HD = misch(holz, DL, 0.5);
    const st = T(n, [[c - 21, 360], [c + 21, 360], [c + 13, 22], [c - 13, 22]], { farbe: holz, L: 6.45 });
    CS(st, n, [[c - 6, 340], [c - 4, 40]], 2, HD); CS(st, n, [[c + 8, 300], [c + 6, 120]], 2, HD);
    T(n, [[c - 19, 26], [c + 19, 26], [c + 21, 0], [c - 21, 0]], { farbe: 0x8a8f9a, L: 6.47, kontur: 0.7 });                    // Eisenkappe am Boden
    const ma = T(n, [[c - 50, 452], [c + 50, 452], [c + 40, 346], [c - 40, 346]], { farbe: misch(holz, DL, 0.25), L: 6.6, glatt: 1 });   // Schaft am Knie
    CS(ma, n, [[c - 46, 420], [c + 46, 420]], 7, 0x8a8f9a); CS(ma, n, [[c - 42, 368], [c + 42, 368]], 7, 0x8a8f9a);
  });
}
/** Bein ab dem Knie fehlt (Jeff auf dem Felsen): Verband am Stumpf. */
export function beinStumpf(fig, X = 'R') {
  beinWeg(fig, X);
  return schaltbar(fig, 'stumpf', ({ T, CS, C }) => {
    const s = X === 'L' ? 1 : -1, c = s * 82, n = 'unterschenkel_' + X;
    const v = T(n, [[c - 50, 470], [c + 50, 470], [c + 46, 392], [c + 20, 370], [c - 20, 370], [c - 46, 392]], { farbe: 0xe8e2d0, L: 6.6, glatt: 1 });
    for (const yy of [450, 426, 402]) CS(v, n, [[c - 50, yy], [c + 50, yy - 10]], 2.2, 0x9a968a);
    C(v, n, ellipse(c + 6, 388, 22, 14, 0, 14), 0x8a1418);
  });
}

/** Stirnband (Gin): Band um die Stirn mit Streifen und Knoten an der Seite. */
export function stirnband(fig, { farbe = 0x6a8aa8, streifen = 0x24345e } = {}) {
  return schaltbar(fig, 'stirnband', ({ T, C, CS }) => {
    for (const pts of [[[92, 1452], [128, 1424], [120, 1396], [96, 1432]], [[94, 1446], [112, 1380], [98, 1372], [88, 1430]]]) T('kopf', pts, { farbe, L: 27.1, glatt: 1, kontur: 0.8 });
    const bd = T('kopf', [[-94, 1434], [-50, 1444], [0, 1448], [50, 1444], [94, 1434], [96, 1474], [50, 1486], [0, 1490], [-50, 1486], [-96, 1474]], { farbe, L: 27.2, glatt: 1 });
    for (const u of [-60, -20, 20, 60]) C(bd, 'kopf', [[u - 8, 1500], [u + 8, 1500], [u + 8, 1420], [u - 8, 1420]], streifen);
    CS(bd, 'kopf', [[-92, 1462], [0, 1470], [92, 1462]], 2, misch(farbe, DL, 0.4));
    T('kopf', ellipse(97, 1456, 13, 12, 0, 14), { farbe, L: 27.3, kontur: 0.8 });
  });
}

/** Eingefallenes, ausgehungertes Gesicht: Wangenfurchen, Augenringe, Schmutz. */
export function eingefallen(fig, { farbe = 0x8a5a44 } = {}) {
  return schaltbar(fig, 'eingefallen', ({ S, F }) => {
    for (const s of [-1, 1]) {
      S('kopf', [[s * 62, 1372], [s * 54, 1336], [s * 40, 1308]], 2.6, farbe, 22.05);
      S('kopf', [[s * 16, 1366], [s * 31, 1361], [s * 46, 1366]], 2.2, farbe, 22.05);
      F('kopf', [[s * 50, 1352], [s * 68, 1356], [s * 60, 1320], [s * 46, 1312]], misch(farbe, 0xffffff, 0.35), 20.95);
    }
  });
}
/** Zerlumpt: Flicken und Risse auf Brust und Hose, Schmutzflecken im Gesicht. */
export function zerlumpt(fig, { flicken = 0x8a7a5a, stark = false } = {}) {
  return schaltbar(fig, 'zerlumpt', ({ T, S, F }) => {
    if (stark) {                                                    // sehr zerlumpt (Kind auf dem Felsen): Fetzen am Saum, zweiter Flicken mit Naht, Loch mit Haut, Riss am Kragen
      const of = fig.satz?.oben?.farbe ?? 0xb9ad94, sm = fig.satz?.oben?.bis ?? 822;
      for (const [u, w, h] of [[-128, 20, 36], [-86, 15, 20], [-34, 22, 44], [20, 14, 22], [68, 21, 40], [122, 16, 26]]) T('brust', [[u - w, sm + 12], [u + w, sm + 12], [u + w * 0.4, sm - h], [u - w * 0.5, sm - h * 0.55]], { farbe: of, L: 12.35, kontur: 0.6 });
      T('brust', [[44, 1004], [98, 1014], [104, 962], [58, 948]], { farbe: misch(flicken, 0x3a3028, 0.3), L: 12.4, kontur: 0.5 });
      for (const [a, c] of [[[50, 1010], [46, 996]], [[72, 1016], [70, 1002]], [[92, 1018], [92, 1004]], [[104, 990], [92, 988]], [[62, 946], [64, 960]], [[86, 954], [86, 968]]]) S('brust', [a, c], 2.2, 0x3a3028, 12.46);
      T('brust', [[-84, 1132], [-40, 1150], [-30, 1118], [-52, 1096], [-80, 1104]], { farbe: fig.satz?.haut ?? 0xe2b68e, L: 12.4, kontur: 0.55 });
      for (const [a, c] of [[[-26, 1196], [-40, 1166]], [[-36, 1186], [-22, 1170]], [[130, 1040], [150, 1010]], [[-150, 930], [-132, 900]]]) S('brust', [a, c], 2.6, 0x3a3028, 12.45);
    }
    T('brust', [[-110, 1010], [-58, 1018], [-52, 960], [-104, 950]], { farbe: flicken, L: 12.4, kontur: 0.5 });
    for (const [a, c] of [[[40, 1120], [80, 1080]], [[60, 1124], [70, 1070]], [[-30, 900], [10, 880]], [[90, 940], [120, 900]]]) S('brust', [a, c], 3, 0x3a3028, 12.45);
    for (const [u, v, r] of [[-52, 1346, 9], [44, 1440, 8], [60, 1330, 6]]) F('kopf', ellipse(u, v, r, r * 0.7, 0.4, 10), 0xa88a6a, 20.96);
  });
}

/**
 * Wolfsmensch für Jabra (böser Wolf): dunkelgraues Fell (Haut wird umgefärbt), spitze Ohren, lange Schnauze mit gefletschten Zähnen,
 * schwere schräge Brauen, Wangen-, Schulter- und Armfell mit Zacken, Krallen an Händen und Füßen, buschiger Schwanz, Schnurrbart-Strähnen.
 * fig.zeige('wolf', an) schaltet alles; fig.fell(k) blendet nur die Fellfarbe (0 = Haut, 1 = Fell) für die Verwandlung.
 */
export function wolf(fig, { fell = 0x5c5f6b, hell = 0xc9ccd4 } = {}) {
  // Hautflächen merken: sie werden beim Wolf zu Fell
  const hautTeile = [], H0 = new THREE.Color(fig.satz?.haut ?? 0x9a8468), h0 = {}; H0.getHSL(h0);
  const gesehen = new Set();
  fig.wurzel.traverse((m) => {
    const c = m.material?.uniforms?.farbe?.value; if (!c || gesehen.has(m.material)) return;
    const h = {}; c.getHSL(h);
    if (Math.abs(h.h - h0.h) < 0.04 && h.s > 0.08 && h.s < 0.5 && h.l > 0.26 && h.l < 0.78) { gesehen.add(m.material); hautTeile.push([c, c.clone(), new THREE.Color(fell).multiplyScalar(Math.min(1.5, h.l / h0.l))]); }
  });
  fig.fell = (k) => { for (const [c, c0, c1] of hautTeile) c.copy(c0).lerp(c1, Math.max(0, Math.min(1, k))); return fig; };
  schaltbar(fig, 'wolf', ({ b, K, T, C, CS, F, S }) => {
    const FD = misch(fell, DL, 0.5), FH = misch(fell, 0xffffff, 0.18), ZAHN = 0xf6f3e8, HAAR = 0x1c1c22;
    const zack = (pl, tief, n) => {                                // Zackenkante entlang einer Linie (nach „links“ der Laufrichtung)
      const r = [];
      for (let i = 0; i < pl.length - 1; i++) { const [x0, y0] = pl[i], [x1, y1] = pl[i + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
        for (let q = 0; q < n; q++) { const u0 = q / n, u1 = (q + 0.62) / n; r.push([x0 + (x1 - x0) * u0, y0 + (y1 - y0) * u0], [x0 + (x1 - x0) * u1 + nx * tief, y0 + (y1 - y0) * u1 + ny * tief]); } }
      r.push(pl[pl.length - 1]); return r;
    };
    // ---- buschiger Schwanz
    const swA = zack([[70, 820], [190, 790], [300, 860], [372, 1010], [392, 1150]], 26, 3), swB = [[336, 1090], [318, 1010], [262, 930], [200, 900], [120, 880]];
    const sw = T('becken', [...swA, ...swB], { farbe: fell, L: 3, kontur: 0.8 });
    CS(sw, 'becken', [[160, 836], [270, 910], [340, 1060]], 3, FD); C(sw, 'becken', [[322, 1040], [392, 1150], [340, 1160], [306, 1080]], hell);
    for (const s of [-1, 1]) {
      // ---- spitze Ohren
      const o = T('kopf', [[s * 34, 1484], [s * 62, 1580], [s * 110, 1668], [s * 126, 1570], [s * 104, 1462]], { farbe: fell, L: 27.3, kontur: 0.8 });
      C(o, 'kopf', [[s * 62, 1500], [s * 82, 1570], [s * 106, 1630], [s * 110, 1520]], 0xb98a8e);
      // ---- Wangenfell (große Zacken)
      T('kopf', [[s * 70, 1446], [s * 134, 1436], [s * 100, 1408], [s * 150, 1380], [s * 106, 1362], [s * 144, 1322], [s * 96, 1318], [s * 112, 1280], [s * 64, 1292]], { farbe: fell, L: 19.5, kontur: 0.8 });
      // ---- schwere schräge Brauen (böser Blick)
      T('kopf', [[s * 4, 1404], [s * 30, 1424], [s * 72, 1452], [s * 80, 1436], [s * 40, 1408], [s * 8, 1392]], { farbe: FD, L: 27.1, kontur: 0.5 });
      // ---- Schulterfell
      T('brust', zack([[s * 96, 1236], [s * 150, 1262], [s * 214, 1236], [s * 232, 1160]], s * -24, 3).concat([[s * 196, 1150], [s * 150, 1196], [s * 100, 1200]]), { farbe: FH, L: 12.9, kontur: 0.7 });
      // ---- Schnurrbart-Strähnen
      S('kopf', [[s * 46, 1340], [s * 78, 1310], [s * 88, 1250], [s * 82, 1204]], 6, HAAR, 22.9);
    }
    // ---- Brustfell (heller Zackenkeil)
    T('brust', [[-56, 1176], [-30, 1150], [-40, 1118], [-12, 1096], [0, 1050], [12, 1096], [40, 1118], [30, 1150], [56, 1176], [0, 1190]], { farbe: hell, L: 12.85, kontur: 0.6 });
    // ---- Armfell mit Zacken und Krallen (aus den Ruhelagen der Knochen)
    for (const X of ['L', 'R']) {
      const s = X === 'L' ? 1 : -1, A = K['oberarm_' + X].userData.rest, E = K['unterarm_' + X].userData.rest, Hd = K['hand_' + X].userData.rest;
      if (A && E && Hd) {
        const streifen = (kn, P0, P1, r, L) => {
          const dx = P1[0] - P0[0], dy = P1[1] - P0[1], l = Math.hypot(dx, dy) || 1, nx = s, ny = 0;
          const pt = (u, d) => [P0[0] + dx * u + nx * d, P0[1] + dy * u + ny * d];
          const aussen = []; for (let q = 0; q < 4; q++) { aussen.push(pt(0.12 + q * 0.2, r - 4), pt(0.12 + q * 0.2 + 0.14, r + 26)); } aussen.push(pt(0.92, r - 4));
          b.teil(K[kn], [...aussen, pt(0.92, r - 30), pt(0.12, r - 30)], { schatten: SCH, farbe: FH, L, kontur: 0.7 });
        };
        streifen('oberarm_' + X, A, E, 52, 33.2); streifen('unterarm_' + X, E, Hd, 46, 33.4);
      }
      for (let i = 1; i <= 4; i++) {
        const kn = K[`finger_${X}_${i}_c`], R = kn?.userData.rest; if (!R) continue;
        b.teil(kn, [[R[0] - 6, R[1] - 8], [R[0] + 6, R[1] - 8], [R[0] + s * 2, R[1] - 40]], { schatten: SCH, farbe: ZAHN, L: 35.6, kontur: 0.6 });
      }
      const dk = K['daumen_' + X + '_b'], DR = dk?.userData.rest;
      if (DR) b.teil(dk, [[DR[0] - 6, DR[1] - 10], [DR[0] + 6, DR[1] - 10], [DR[0], DR[1] - 36]], { schatten: SCH, farbe: ZAHN, L: 35.6, kontur: 0.6 });
      for (const u of [-30, -4, 22]) T('fuss_' + X, [[s * (80 + u) - 8, 22], [s * (80 + u) + 8, 22], [s * (80 + u * 1.2), -2]], { farbe: ZAHN, L: 9.6, kontur: 0.6 });   // Fußkrallen
    }
    // ---- Unterkiefer mit Zähnen (bewegt sich mit dem Kiefer)
    const uk = T('kiefer', [[-50, 1326], [50, 1326], [44, 1282], [0, 1264], [-44, 1282]], { farbe: hell, L: 22.5, glatt: 1, kontur: 0.7 });
    C(uk, 'kiefer', [[-44, 1326], [44, 1326], [36, 1298], [-36, 1298]], 0x4a1a18);
    for (const u of [-30, -15, 0, 15, 30]) C(uk, 'kiefer', [[u - 7, 1298], [u + 7, 1298], [u, 1318]], ZAHN);
    // ---- lange Schnauze, gefletschte Zähne, Nase
    const sn = T('kopf', [[-58, 1384], [-24, 1398], [24, 1398], [58, 1384], [78, 1346], [62, 1316], [0, 1308], [-62, 1316], [-78, 1346]], { farbe: hell, L: 22.6, glatt: 1, kontur: 0.7 });
    C(sn, 'kopf', [[-30, 1398], [30, 1398], [20, 1366], [-20, 1366]], FH);                                                            // Nasenrücken im Fell-Ton
    C(sn, 'kopf', [[-64, 1334], [64, 1334], [58, 1314], [-58, 1314]], 0x3a1416);                                                      // Lefzen hochgezogen: dunkles Zahnfleisch
    for (const u of [-48, -32, -16, 0, 16, 32, 48]) C(sn, 'kopf', [[u - 8, 1334], [u + 8, 1334], [u, 1314]], ZAHN);                   // obere Zahnreihe
    for (const u of [-52, 52]) F('kopf', [[u - 9, 1330], [u + 9, 1330], [u, 1290]], ZAHN, 22.65);                                     // lange Fangzähne
    CS(sn, 'kopf', [[0, 1356], [0, 1338]], 2.6, FD);
    for (const [u, v] of [[-40, 1362], [-52, 1350], [-34, 1348], [40, 1362], [52, 1350], [34, 1348]]) C(sn, 'kopf', ellipse(u, v, 2.6, 2.6, 0, 8), FD);
    T('kopf', ellipse(0, 1368, 22, 15, 0, 18), { farbe: 0x1a1a1e, L: 22.7, kontur: 0.4 });                                            // Nase
    F('kopf', ellipse(-7, 1373, 6, 3.5, 0, 8), 0x8a8f9a, 22.75);
  });
  const z1 = fig.zeige;
  fig.zeige = (n, an = true) => { z1(n, an); if (n === 'wolf') fig.fell(an ? 1 : 0); return fig; };
  fig.fell(1);
  return fig;
}

/** Brautschleier hinter dem Kopf und kleines Diadem (Pudding). */
export function schleier(fig, { farbe = 0xfbf8f4, bis = 760 } = {}) {
  return schaltbar(fig, 'schleier', ({ T, CS, C }) => {
    const v = T('kopf', [[-96, 1500], [0, 1530], [96, 1500], [170, 1300], [214, 1000], [230, bis], [120, bis - 24], [0, bis - 8], [-120, bis - 24], [-230, bis], [-214, 1000], [-170, 1300]], { farbe, L: 2.5, glatt: 1 });
    for (const u of [-150, -80, 80, 150]) CS(v, 'kopf', [[u * 0.7, 1300], [u, bis + 10]], 2, 0xc9c4d0);
    const d = T('kopf', [[-52, 1500], [-30, 1522], [-14, 1508], [0, 1532], [14, 1508], [30, 1522], [52, 1500], [30, 1494], [0, 1490], [-30, 1494]], { farbe: 0xd9a63e, L: 27.6, kontur: 0.6 });
    C(d, 'kopf', ellipse(0, 1512, 5, 6, 0, 10), 0xe85a8a);
  });
}

/** Festliches Brautkleid über einem langen weißen Kleid (Pudding): drei Rüschen-Stufen am Rock, Perlenkette mit Anhänger, große Schleife an der Taille, Röschen im Haar. */
export function brautkleid(fig, { farbe = 0xfbf8f4, zart = 0xf8e2ec, rosa = 0xf0a0c0, gold = 0xd9a63e, bis = 110 } = {}) {
  return schaltbar(fig, 'brautkleid', ({ T, CS }) => {
    const FL = 0xc9bcc8, RD = misch(rosa, DL, 0.4);
    const stufe = (y1, y0, w, n, L, f) => {                        // Rüschenband: oben gerade, unten Bögen, Falten
      const pts = [[-w, y1], [w, y1]], r = w / n;
      for (let i = 0; i < n; i++) { const c = w - 2 * r * (i + 0.5); for (let q = 0; q <= 4; q++) { const a = -(Math.PI * q) / 4; pts.push([c + Math.cos(a) * r, y0 + 12 + Math.sin(a) * 14]); } }
      const t = T('rock', pts, { farbe: f, L, kontur: 0.55 });
      for (let i = 0; i < n; i++) { const c = w - 2 * r * (i + 0.5); CS(t, 'rock', [[c, y1 - 6], [c * 1.01, y0 + 8]], 1.6, FL); }
      CS(t, 'rock', [[-w, y1 - 3], [w, y1 - 3]], 2, FL);
    };
    stufe(262, bis + 2, 170, 7, 10.22, farbe);
    stufe(486, 250, 180, 7, 10.24, zart);
    stufe(700, 474, 185, 6, 10.26, farbe);
    for (const u of [-150, -90, -30, 30, 90, 150]) T('rock', ellipse(u, 716, 9, 8, 0, 12), { farbe: rosa, L: 10.3, kontur: 0.4 });   // Röschen-Borte über der obersten Stufe
    // Schleife an der Taille mit zwei Bändern
    for (const s of [-1, 1]) {
      const bd = T('becken', [[s * 4, 834], [s * 22, 836], [s * 46, 700], [s * 30, 672], [s * 16, 706]], { farbe: rosa, L: 15.25, glatt: 1, kontur: 0.55 });
      CS(bd, 'becken', [[s * 14, 826], [s * 32, 700]], 1.8, RD);
      const sl = T('becken', [[s * 6, 842], [s * 40, 876], [s * 74, 868], [s * 78, 828], [s * 44, 814]], { farbe: rosa, L: 15.3, glatt: 1, kontur: 0.55 });
      CS(sl, 'becken', [[s * 12, 842], [s * 50, 848]], 1.8, RD);
    }
    T('becken', ellipse(0, 840, 13, 14, 0, 14), { farbe: rosa, L: 15.35, kontur: 0.55 });
    // Perlenkette mit Herz-Anhänger
    for (let k = -3; k <= 3; k++) { if (k === 0) continue; T('brust', ellipse(k * 11, 1172 + k * k * 1.5, 4.8, 4.8, 0, 10), { farbe: 0xfffdf6, L: 12.9, kontur: 0.3 }); }
    T('brust', [[0, 1158], [10, 1170], [7, 1178], [0, 1174], [-7, 1178], [-10, 1170]], { farbe: rosa, L: 12.92, glatt: 1, kontur: 0.35 });
    // Röschen im Haar (beide Seiten am Diadem)
    for (const s of [-1, 1]) { const ro = T('kopf', ellipse(s * 66, 1492, 13, 12, 0, 14), { farbe: rosa, L: 27.7, kontur: 0.5 }); CS(ro, 'kopf', [[s * 60, 1494], [s * 66, 1500], [s * 72, 1493], [s * 67, 1487], [s * 63, 1491]], 1.8, RD); T('kopf', [[s * 78, 1486], [s * 94, 1480], [s * 84, 1472]], { farbe: 0x7fae6a, L: 27.65, kontur: 0.4 }); }
    void gold;
  });
}

/** Ruffy nach dem Zeitsprung: große X-förmige Narbe auf der Brust und heller Fellsaum an der kurzen Hose. */
export function ruffyNachher(fig, { narbe = 0xb4604c, fell = 0xf3ead2, bis = 470 } = {}) {
  return schaltbar(fig, 'narbe_x', ({ T, S, CS }) => {
    const NH = misch(narbe, 0xffffff, 0.4);
    for (const d of [-1, 1]) { S('brust', [[d * -56, 1150], [d * -20, 1108], [d * 22, 1062], [d * 58, 1018]], 13, narbe, 12.2); S('brust', [[d * -50, 1144], [d * 0, 1086], [d * 52, 1026]], 4.5, NH, 12.25); }
    for (const X of ['L', 'R']) {
      const c = X === 'L' ? 74 : -74;
      for (let i = 0; i < 7; i++) { const u = c - 72 + i * 24, p = T('oberschenkel_' + X, ellipse(u, bis + (i % 2 ? 4 : -4), 17, 15, 0, 12), { farbe: fell, L: 6.6 + i * 0.001, kontur: 0.55 }); CS(p, 'oberschenkel_' + X, [[u - 6, bis - 6], [u + 2, bis - 10]], 1.6, 0xb9ad90); }
    }
  });
}
