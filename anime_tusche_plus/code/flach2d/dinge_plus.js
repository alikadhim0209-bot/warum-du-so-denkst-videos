// dinge_plus.js – wichtige Gegenstände im „Stil 3 Tusche Plus“ (24.12.2026, Gruppe wesen). Film ruffyleben01.
// Alle: erstelle…(stil, { x, y, massstab }) → { wurzel, zustand, aktualisiere(), punkte() }. Ursprung (0,0) = Mitte des Gegenstands, y nach oben, Pixel (850 px = 1 m).
// punkte(): { griff: {p, a} } = Stelle, an der eine Hand (Handfläche) zupackt, in Figur-Koordinaten des Gegenstands (a = Drehung); mit wurzel.position + massstab umrechnen,
// oder Gegenstand an die Hand hängen: wurzel.position = Handposition − griff.p·massstab. Weitere Punkte je Ding (spitze, ende …).
// Farben: Strohhut Stroh 0xe2bc5a, Band rot 0xc4262e; Messer Stahl 0xc4ccd4, Griff Holz 0x6a4326; Gum-Gum-Frucht lila 0x8a4ab0 mit Spiralen; Feuerfrucht orange 0xe8742a mit Flammen 0xffc040;
// Sake-Schalen rot 0xb4262a; Vivre Card Papier 0xf4f0e0 (zustand.brand 0..1 glimmt am Rand → verbrennt zu Asche); Weltregierung-Flagge weiß mit blauer Kreisschrift (zustand.brand); Zeitung grau-beige mit WANTED.
import * as THREE from 'three';
import { TuschePlus as Tusche, kurve, TINTE } from './tusche_plus.js';
import { ellipse } from './form2d.js';
import { satz, huelle, rot } from './wesen_plus.js';
import { schrift } from './hilf_mensch_plus.js';

const box = (w, h, r = 0) => kurve([[-w, -h, 1], [w, -h, 1], [w, h, 1], [-w, h, 1]].map(([x, y, e]) => rot([x, y], r)).map(([x, y]) => [x, y, 1]));
const P = (T, pts, farbe, o = {}) => T.form([pts], farbe, { kontur: 5, d: 6, schraff: false, ...o });
const W = (v) => v;
const spiral = (T, ref, c, r, turns, farbe, w = 5) => { const p = []; for (let i = 0; i <= 36; i++) { const t = i / 36, a = t * turns * Math.PI * 2, rr = r * t; p.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]); } T.linie(p, w, farbe, { ref, a: 0.6, e: 0.3 }); };

// ---------- Strohhut: o.variante 'normal' | 'messer' (Messerloch durch die Krempe) | 'genaeht' (rote Nähte) ----------
const STROH = satz(0xe2bc5a, { s: 0xa8873a, r: 0xc9a448, l: 0x5a4416, g: 0xfff0b0 }), BAND = satz(0xc4262e, { s: 0x7a1218, l: 0x3a0608, g: 0xf08078 });
export function erstelleStrohhut(stil, o = {}) {
  const Z = { rot: 0 }, variante = o.variante ?? 'normal';
  return huelle(stil, 'strohhut', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot);
    const kr = T.form([kurve([[-330, 0], [-250, -46], [0, -78], [250, -46], [330, 0], [250, 40], [0, 54], [-250, 40]].map(r))], STROH, { kontur: 6, d: 10 });
    for (let i = -6; i <= 6; i++) T.linie([[i * 44, -64 + Math.abs(i) * 6], [i * 50 + 6, 44 - Math.abs(i) * 4]].map(r), 2, STROH.l, { ref: kr, a: 0.3, e: 0.3 });
    const kp = T.form([kurve([[-170, 20], [-160, 150], [-90, 230], [0, 250], [90, 230], [160, 150], [170, 20], [0, 8]].map(r))], STROH, { kontur: 6, d: 10 });
    for (let i = -4; i <= 4; i++) T.linie([[i * 34, 22], [i * 30, 230]].map(r), 2, STROH.l, { ref: kp, a: 0.3, e: 0.3 });
    for (let j = 0; j < 4; j++) T.linie([[-170, 70 + j * 44], [0, 78 + j * 44], [170, 70 + j * 44]].map(r), 1.8, STROH.l, { ref: kp, a: 0.3, e: 0.3 });
    T.form([kurve([[-170, 20], [-174, 70], [0, 80], [174, 70], [170, 20], [0, 10]].map(r))], BAND, { kontur: 5, d: 5, schraff: false });
    if (variante === 'messer') { T.flaeche([ellipse(...r([-60, 28]), 44, 22)], { farbe: 0x2a1a0e, kontur: 4 }); T.linie([r([-110, 20]), r([-10, 36])], 2.4, TINTE, { a: 1, e: 1 }); }
    if (variante === 'genaeht') { for (const [a, b] of [[[-200, -30], [-120, 10]], [[-150, 30], [-60, -40]], [[-300, -4], [-230, -40]]]) { T.linie([a, b].map(r), 4, 0xc4262e, { a: 1, e: 1 }); for (let i = 1; i < 6; i++) T.linie([r([a[0] + (b[0] - a[0]) * i / 6 - 8, a[1] + (b[1] - a[1]) * i / 6 + 14]), r([a[0] + (b[0] - a[0]) * i / 6 + 8, a[1] + (b[1] - a[1]) * i / 6 - 14])], 3, 0xc4262e, { a: 1, e: 1 }); } }
    fig.pt = { griff: { p: r([-300, 6]), a: Z.rot }, kopf: { p: r([0, 8]), a: Z.rot } };
  });
}

// ---------- Messer (Küchen-/Kampfmesser, ca. 28 cm) ----------
export function erstelleMesser(stil, o = {}) {
  const Z = { rot: 0 };
  return huelle(stil, 'messer', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot), ST = satz(0xc4ccd4, { s: 0x7c8694, l: 0x38404a, g: 0xffffff }), HO = satz(0x6a4326, { s: 0x3a2412, l: 0x1c0e04, g: 0xb08050 });
    const kl = T.form([kurve([[-20, -22, 1], [200, -26], [236, 6, 1], [190, 24], [-20, 22, 1]].map(([x, y, e]) => (e ? [...r([x, y]), 1] : r([x, y]))))], ST, { kontur: 5, d: 6 });
    T.linie([[-10, 4], [210, 4]].map(r), 3, ST.g, { ref: kl, a: 0.3, e: 0.3 });
    P(T, kurve([[-36, -30, 1], [-20, -30, 1], [-20, 30, 1], [-36, 30, 1]].map(([x, y]) => [...r([x, y]), 1])), satz(0xd8b04a), { d: 3 });
    const gr = T.form([kurve([[-190, -28], [-36, -26, 1], [-36, 26, 1], [-190, 30]].map(([x, y, e]) => (e ? [...r([x, y]), 1] : r([x, y]))))], HO, { kontur: 5, d: 6 });
    for (const x of [-150, -100, -60]) T.flaeche([ellipse(...r([x, 0]), 7, 7)], { farbe: 0xd8b04a, kontur: 2 }); void gr;
    fig.pt = { griff: { p: r([-110, 0]), a: Z.rot }, spitze: { p: r([236, 6]), a: Z.rot } };
  });
}

// ---------- Teufelsfrucht (Gum-Gum, lila mit Spiralen) und Schatzkiste ----------
export function erstelleTeufelsfrucht(stil, o = {}) {
  const Z = { rot: 0 }, F = satz(0x8a4ab0, { s: 0x4a1e6a, r: 0x703a98, l: 0x240a38, g: 0xd8a4f0 });
  return huelle(stil, 'teufelsfrucht', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot);
    const fr = T.form([kurve([[0, -150], [-110, -120], [-160, -20], [-130, 90], [-50, 150], [0, 140], [50, 150], [130, 90], [160, -20], [110, -120]].map(r))], F, { kontur: 6, d: 14 });
    for (const [c, rr, tn] of [[[-60, 10], 70, 2.4], [[60, -30], 64, 2.2], [[0, 90], 52, 2], [[-30, -90], 40, 1.8]]) spiral(T, fr, r(c), rr, tn, F.l, 5);
    T.linie([[-70, 110], [-100, 40], [-96, -30]].map(r), 10, F.g, { ref: fr, a: 0.2, e: 0.2 });
    T.form([kurve([[0, 140], [-16, 190], [10, 230], [32, 190], [14, 138]].map(r))], satz(0x3a7a30), { kontur: 5, d: 4, schraff: false });
    T.form([kurve([[8, 200], [90, 250], [150, 226], [80, 210]].map(r))], satz(0x4a9a3c), { kontur: 4, d: 3, schraff: false });
    fig.pt = { griff: { p: r([0, -10]), a: Z.rot }, stiel: { p: r([14, 230]), a: Z.rot } };
  });
}
export function erstelleSchatzkiste(stil, o = {}) {
  // zustand.auf 0..1: Deckel klappt nach HINTEN auf (Scharnier an der hinteren Oberkante): man sieht dann die Innenseite des Deckels hinter der Kiste und das Gold darin.
  const Z = { auf: 0 }, HO = satz(0x7a4a24, { s: 0x4a2a10, l: 0x241006, g: 0xc08850 }), IN = satz(0x4a2a14, { s: 0x2a1608, l: 0x140a04, g: 0x7a5030 }), GO = satz(0xd8b04a, { s: 0x8a6a1a, l: 0x4a3408, g: 0xfff0a0 }), MU = satz(0xf2cc4e, { s: 0xb08a1e, l: 0x5a4208, g: 0xfff6b8 });
  return huelle(stil, 'kiste', o, Z, (T, Z, fig) => {
    const a = Math.max(0, Math.min(1, Z.auf)), offen = a > 0.05, hh = offen ? 70 + 330 * Math.sin(a * Math.PI / 2) : 136;
    const dom = (y0, h, w = 300) => kurve([[-w, y0, 1], [w, y0, 1], [w, y0 + h * 0.5], [w * 0.55, y0 + h * 0.92], [0, y0 + h], [-w * 0.55, y0 + h * 0.92], [-w, y0 + h * 0.5]]);
    const baender = (ref, y0, h, f) => { for (const sx of [-1, 1]) T.clip(ref, kurve([[sx * 310, y0 - 4, 1], [sx * 246, y0 - 4, 1], [sx * 246, y0 + h * 1.1, 1], [sx * 310, y0 + h * 1.1, 1]]), f); };
    if (offen) {                                                         // Deckel-Innenseite steht hinter der Kiste
      const di = T.form([dom(60, hh)], IN, { kontur: 6, d: 10 }); baender(di, 60, hh, GO.s);
      for (const x of [-200, -70, 70, 200]) T.linie([[x, 70], [x * 0.96, 60 + hh * (0.98 - Math.abs(x) / 300 * 0.36)]], 3, IN.l, { ref: di, a: 0.4, e: 0.4 });
      T.linie([[-280, 60 + hh * 0.5], [-160, 60 + hh * 0.88], [0, 60 + hh * 0.95], [160, 60 + hh * 0.88], [280, 60 + hh * 0.5]], 7, GO.h, { ref: di, a: 0.6, e: 0.6 });
      const go = T.form([kurve([[-282, 60, 1], [-250, 104], [-170, 96], [-110, 130], [-30, 112], [40, 142], [120, 110], [190, 124], [250, 98], [282, 60, 1]])], MU, { kontur: 5, d: 8, schraff: false });   // Goldhaufen
      for (const [x, y, r] of [[-200, 86, 22], [-120, 104, 24], [-40, 96, 22], [40, 116, 26], [130, 94, 22], [210, 100, 20], [-10, 76, 20], [90, 78, 20], [-160, 74, 18]]) { T.clip(go, ellipse(x, y, r, r * 0.5), MU.s); T.clip(go, ellipse(x - 2, y + 3, r * 0.86, r * 0.4), MU.g); }
    }
    const kb = T.form([kurve([[-300, -140, 1], [300, -140, 1], [300, 70, 1], [-300, 70, 1]])], HO, { kontur: 6, d: 10 });
    for (const x of [-200, -70, 70, 200]) T.linie([[x, -140], [x, 70]], 3, HO.l, { ref: kb, a: 0.4, e: 0.4 });
    T.linie([[-290, -30], [290, -30]], 3, HO.l, { ref: kb, a: 0.4, e: 0.4 });
    P(T, kurve([[-310, -150, 1], [-250, -150, 1], [-250, 80, 1], [-310, 80, 1]]), GO, { d: 3 }); P(T, kurve([[250, -150, 1], [310, -150, 1], [310, 80, 1], [250, 80, 1]]), GO, { d: 3 });
    P(T, kurve([[-306, 46, 1], [306, 46, 1], [306, 76, 1], [-306, 76, 1]]), GO, { d: 3 });
    if (!offen) {                                                        // geschlossener, gewölbter Deckel mit Goldbändern
      const dk = T.form([dom(70, hh)], HO, { kontur: 6, d: 10 }); baender(dk, 70, hh, GO.h);
      for (const x of [-200, -70, 70, 200]) T.linie([[x, 70], [x * 0.97, 70 + hh * (0.99 - Math.abs(x) / 300 * 0.4)]], 3, HO.l, { ref: dk, a: 0.4, e: 0.4 });
      T.linie([[-230, 150], [-100, 190], [40, 198]], 6, HO.g, { ref: dk, a: 0.2, e: 0.2 });
    }
    P(T, kurve([[-34, 20, 1], [34, 20, 1], [34, 92, 1], [-34, 92, 1]]), GO, { d: 3 }); T.flaeche([ellipse(0, 62, 9, 9)], { farbe: TINTE, kontur: 0 }); T.linie([[0, 60], [0, 38]], 5, TINTE, { a: 1, e: 1 });
    fig.pt = { griff: { p: [-300, 0], a: 0 }, deckel: { p: [300, offen ? 60 + hh * 0.5 : 70], a: a * 1.05 } };
  });
}

// ---------- Feuerfrucht (orange mit Flammenmuster) ----------
export function erstelleFeuerfrucht(stil, o = {}) {
  const Z = { rot: 0 }, F = satz(0xe8742a, { s: 0x9a3a10, r: 0xc85e1e, l: 0x4a1a06, g: 0xffc080 });
  return huelle(stil, 'feuerfrucht', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot);
    const fr = T.form([kurve([[0, -140], [-100, -110], [-150, -10], [-120, 90], [-40, 140], [0, 128], [40, 140], [120, 90], [150, -10], [100, -110]].map(r))], F, { kontur: 6, d: 14 });
    for (const [x, y, s] of [[-70, -40, 1], [30, -60, 1.1], [-20, 30, 1], [70, 40, 0.9], [-80, 60, 0.8]]) T.form([kurve([[x, y - 36 * s], [x - 26 * s, y - 6 * s], [x - 8 * s, y + 6 * s], [x - 12 * s, y + 48 * s], [x + 12 * s, y + 10 * s], [x + 28 * s, y + 24 * s], [x + 26 * s, y - 20 * s]].map(r))], satz(0xffc040, { s: 0xd88a20, l: 0x8a4a08 }), { kontur: 3.4, d: 3, schraff: false });
    T.linie([[-70, 100], [-96, 30], [-92, -30]].map(r), 9, F.g, { ref: fr, a: 0.2, e: 0.2 });
    T.form([kurve([[0, 128], [-14, 176], [8, 216], [28, 176], [12, 126]].map(r))], satz(0x3a7a30), { kontur: 5, d: 4, schraff: false });
    fig.pt = { griff: { p: r([0, -10]), a: Z.rot } };
  });
}

// ---------- drei rote Sake-Schalen + Flasche auf Baumstumpf (zustand.schluck: 0..3 Schalen gefüllt) ----------
export function erstelleSake(stil, o = {}) {
  const Z = { voll: 3 }, RO = satz(0xb4262a, { s: 0x6a1014, l: 0x340408, g: 0xf08078 }), HO = satz(0x8a6038, { s: 0x4a3018, l: 0x241408, g: 0xc8a070 }), GL = satz(0xe8f0e8, { s: 0xa8b8a8, l: 0x586858, g: 0xffffff });
  return huelle(stil, 'sake', o, Z, (T, Z, fig) => {
    const st = T.form([kurve([[-320, -200, 1], [320, -200, 1], [290, 120], [-290, 120]].map(([x, y, e]) => (e ? [x, y, 1] : [x, y])))], HO, { kontur: 6, d: 12 });
    for (const x of [-200, -100, 20, 140, 240]) T.linie([[x, -190], [x * 0.95, 110]], 3, HO.l, { ref: st, a: 0.4, e: 0.4 });
    T.flaeche([ellipse(0, 120, 300, 46)], { farbe: 0xc8a070, kontur: 5 }); for (const rr of [60, 130, 200]) T.linie(Array.from({ length: 30 }, (_, i) => [Math.cos(i / 29 * 6.28) * rr * 1.45, 120 + Math.sin(i / 29 * 6.28) * rr * 0.22]), 1.8, HO.l, { a: 1, e: 1 });
    const fl = T.form([kurve([[-230, 140, 1], [-150, 140, 1], [-148, 270], [-120, 330], [-124, 440, 1], [-176, 440, 1], [-180, 330], [-236, 270]])], GL, { kontur: 5, d: 8 }); T.clip(fl, kurve([[-226, 150], [-152, 150], [-150, 262], [-230, 262]]), 0xe8d8a8);
    P(T, kurve([[-170, 440, 1], [-130, 440, 1], [-132, 470, 1], [-168, 470, 1]]), satz(0x2a2a2a), { d: 2 });
    for (let i = 0; i < 3; i++) { const cx = -20 + i * 120, cy = 150, sc = T.form([kurve([[cx - 60, cy + 50, 1], [cx + 60, cy + 50, 1], [cx + 44, cy], [cx, cy - 8], [cx - 44, cy]])], RO, { kontur: 5, d: 6 }); T.flaeche([ellipse(cx, cy + 50, 60, 10)], { farbe: i < Z.voll ? 0xf0e8d0 : 0x7a1c20, kontur: 4 }); T.linie([[cx - 40, cy + 20], [cx + 40, cy + 20]], 2, 0xe8c050, { ref: sc, a: 1, e: 1 }); }
    fig.pt = { griff: { p: [-150, 300], a: 0 }, schale0: { p: [-20, 190], a: 0 }, schale1: { p: [100, 190], a: 0 }, schale2: { p: [220, 190], a: 0 } };
  });
}

// ---------- Vivre Card (Papier; zustand.brand 0..1 → Rand glimmt, verbrennt zu Asche) ----------
export function erstelleVivreCard(stil, o = {}) {
  const Z = { brand: 0, rot: 0 }, PA = satz(0xf4f0e0, { s: 0xb4ac94, r: 0xdcd4bc, l: 0x6a6450, g: 0xffffff });
  return huelle(stil, 'vivre', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot), b = Z.brand, w = 130 * (1 - b * 0.62), h = 150 * (1 - b * 0.62), wob = (i) => Math.sin(i * 2.3 + 1) * 14 * b;
    const rd = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c) / w, Math.abs(s) / h); return r([c * (k + wob(i)), s * (k + wob(i + 4)) + 0]); });
    const k = T.form([kurve(rd)], b > 0.85 ? satz(0x5a5048, { s: 0x2a2420, l: 0x0e0a08 }) : PA, { kontur: 5, d: 8 });
    if (b < 0.85) { T.linie([[-80, 70], [20, 100], [70, 40]].map(r), 4, 0x3a3a46, { ref: k, a: 1, e: 1 }); T.linie([[-60, -20], [40, 0]].map(r), 3, 0x3a3a46, { ref: k, a: 1, e: 1 }); T.linie([[-70, -60], [10, -50]].map(r), 3, 0x3a3a46, { ref: k, a: 1, e: 1 }); }
    if (b > 0.02) { const gl = Array.from({ length: 16 }, (_, i) => rd[i]); T.linie([...gl, gl[0]], 9 + b * 8, b > 0.5 ? 0xff8a20 : 0xe85a20, { a: 1, e: 1 }); for (let i = 0; i < 16; i += 2) T.form([kurve([[gl[i][0] - 8, gl[i][1]], [gl[i][0], gl[i][1] + 22 + 28 * b], [gl[i][0] + 8, gl[i][1]]])], satz(0xffc040), { kontur: 2.4, d: 2, schraff: false }); }
    fig.pt = { griff: { p: r([0, -h + 24]), a: Z.rot } };
  });
}

// ---------- Weltregierung-Flagge (weiß, blauer Kreis mit Schrift; zustand.wind (Phase), brand 0..1) ----------
export function erstelleWeltflagge(stil, o = {}) {
  const Z = { wind: 0, brand: 0 }, WE = satz(0xf6f4ee, { s: 0xb4b2b0, l: 0x5a5a5e, g: 0xffffff });
  return huelle(stil, 'weltflagge', o, Z, (T, Z, fig) => {
    const w = 520, h = 340, wv = (u) => Math.sin(u * 5 + Z.wind) * 26 * (0.3 + u), top = [], bot = [], lim = 1 - Z.brand * 0.55;
    for (let i = 0; i <= 12; i++) { const u = i / 12 * lim; top.push([-w * 0.5 + u * w, h * 0.5 + wv(u)]); } for (let i = 12; i >= 0; i--) { const u = i / 12 * lim; bot.push([-w * 0.5 + u * w, -h * 0.5 + wv(u)]); }
    T.form([[[-w * 0.5 - 24, -h * 0.5 - 80], [-w * 0.5 - 24, h * 0.5 + 340], [-w * 0.5 - 8, h * 0.5 + 340], [-w * 0.5 - 8, -h * 0.5 - 80]]], satz(0x8a6038), { kontur: 5, d: 4, schraff: false });
    const fl = T.form([[...top, ...bot]], WE, { kontur: 5, d: 8 });
    const c = [-20 + wv(0.45) * 0.5, wv(0.45)];
    T.flaeche([ellipse(c[0], c[1], 110, 110)], { farbe: 0x2a4a9a, kontur: 4 }); T.flaeche([ellipse(c[0], c[1], 76, 76)], { farbe: 0xf6f4ee, kontur: 3 }); T.flaeche([ellipse(c[0], c[1], 44, 44)], { farbe: 0x2a4a9a, kontur: 3 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; T.linie([[c[0] + Math.cos(a) * 44, c[1] + Math.sin(a) * 44], [c[0] + Math.cos(a) * 76, c[1] + Math.sin(a) * 76]], 6, 0x2a4a9a, { a: 1, e: 1 }); }
    if (Z.brand > 0.02) { T.linie([...(Z.brand > 0.5 ? top.slice(-3) : top.slice(-2)), ...bot.slice(0, 3)], 10 + Z.brand * 8, 0xff8a20, { a: 1, e: 1 }); for (let i = 0; i < 6; i++) { const p = top[top.length - 1 - (i % 3)]; T.form([kurve([[p[0] - 10, p[1] - i * 40], [p[0], p[1] - i * 40 + 40 + 30 * Z.brand], [p[0] + 10, p[1] - i * 40]])], satz(0xffc040), { kontur: 2.4, d: 2, schraff: false }); } }
    void fl; fig.pt = { griff: { p: [-w * 0.5 - 16, 0], a: 0 }, ende: { p: top[top.length - 1], a: 0 } };
  });
}

// ---------- Zeitung mit Steckbrief (WANTED, Ruffy, 3.000.000.000) ----------
export function erstelleZeitung(stil, o = {}) {
  const Z = { rot: 0 }, PA = satz(0xe0d6bc, { s: 0xa89e84, l: 0x5a5444, g: 0xf6f0dc });
  return huelle(stil, 'zeitung', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot), B = ([u, v]) => r([-260 + u * 520, -340 + v * 680]);
    const bl = T.form([kurve([[-260, -340, 1], [260, -340, 1], [260, 340, 1], [-260, 340, 1]].map(([x, y]) => [...r([x, y]), 1]))], PA, { kontur: 5, d: 8 });
    schrift(T, 'NEWS COO', ([u, v]) => B([0.1 + u * 0.8, 0.895 + v * 0.07]), { w: 4.4, ref: bl, abstand: 0.3 });
    for (let i = 0; i < 4; i++) T.linie([B([0.06, 0.86 - i * 0.012]), B([0.94, 0.86 - i * 0.012])], 1.6, 0x6a6454, { ref: bl, a: 1, e: 1 });
    // Steckbrief
    const pb = T.form([kurve([[-190, -250, 1], [190, -250, 1], [190, 210, 1], [-190, 210, 1]].map(([x, y]) => [...r([x, y + 20]), 1]))], satz(0xd8c8a0, { s: 0x9a8a60, l: 0x4a4028 }), { kontur: 4, d: 4, schraff: false });
    schrift(T, 'WANTED', ([u, v]) => r([-150 + u * 300, 164 + v * 46]), { w: 5, ref: pb, abstand: 0.2, farbe: 0x2a1e12 });
    const ph = T.form([kurve([[-120, -70, 1], [120, -70, 1], [120, 118, 1], [-120, 118, 1]].map(([x, y]) => [...r([x, y + 20]), 1]))], satz(0xf0ead0), { kontur: 4, d: 3, schraff: false });
    T.flaeche([ellipse(...r([0, 50]), 54, 62)], { farbe: 0xf4e4d0, kontur: 3 }); T.flaeche([kurve([[-60, 80], [-42, 120], [0, 132], [42, 120], [60, 80], [30, 98], [-30, 98]].map(r))], { farbe: 0x1c1410, kontur: 3 }); T.linie([[-18, 12], [-6, 8]].map(r), 4, TINTE, { a: 1, e: 1 }); T.linie([[18, 12], [6, 8]].map(r), 4, TINTE, { a: 1, e: 1 });
    T.linie([[-52, 40], [-24, 46]].map(r), 3, TINTE, { a: 1, e: 1 }); T.linie([[52, 40], [24, 46]].map(r), 3, TINTE, { a: 1, e: 1 }); T.linie([[-26, 20], [0, 4], [26, 20]].map(r), 4, TINTE, { a: 1, e: 1 }); void ph;
    schrift(T, 'MONKEY D LUFFY', ([u, v]) => r([-170 + u * 340, -120 + v * 30]), { w: 3, ref: pb, abstand: 0.12, farbe: 0x2a1e12 });
    schrift(T, '3000000000', ([u, v]) => r([-150 + u * 300, -196 + v * 40]), { w: 3.6, ref: pb, abstand: 0.14, farbe: 0x2a1e12 });
    for (let i = 0; i < 3; i++) T.linie([r([-230, -300 + i * 14 + 20]), r([230, -300 + i * 14 + 20])], 1.6, 0x6a6454, { ref: bl, a: 1, e: 1 }); void bl;
    fig.pt = { griff: { p: r([-262, 0]), a: Z.rot }, griff2: { p: r([262, 0]), a: Z.rot } };
  });
}

// ---------- Bierkrug (zustand.voll 0..1, schaum) und Flasche (o.flasche = 1) ----------
export function erstelleBierkrug(stil, o = {}) {
  const Z = { voll: 0.8, neigen: 0 }, GL = satz(0xe8d8a0, { s: 0xa89860, l: 0x5a4c20, g: 0xfff8d0 });
  return huelle(stil, 'krug', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.neigen);
    if (o.flasche) {
      const fl = T.form([kurve([[-60, -170, 1], [60, -170, 1], [62, 20], [24, 120], [22, 230, 1], [-22, 230, 1], [-24, 120], [-62, 20]].map(([x, y, e]) => (e ? [...r([x, y]), 1] : r([x, y]))))], satz(0x3a6a2a, { s: 0x1c3c14, l: 0x0a1c06, g: 0x88c070 }), { kontur: 5, d: 8 });
      T.clip(fl, kurve([[-58, -60], [58, -60], [58, 50], [-58, 50]].map(r)), 0xe8d8a0); P(T, kurve([[-24, 230, 1], [24, 230, 1], [26, 250, 1], [-26, 250, 1]].map(([x, y]) => [...r([x, y]), 1])), satz(0xd8b04a), { d: 2 });
      fig.pt = { griff: { p: r([0, 160]), a: Z.neigen } }; return;
    }
    const kr = T.form([kurve([[-110, -150, 1], [110, -150, 1], [124, 150, 1], [-124, 150, 1]].map(([x, y]) => [...r([x, y]), 1]))], GL, { kontur: 5, d: 8 });
    T.clip(kr, kurve([[-120, -146], [120, -146], [123, -150 + 296 * Z.voll], [-123, -150 + 296 * Z.voll]].map(r)), 0xd89a20);
    for (let i = 0; i < 6; i++) T.flaeche([ellipse(...r([-80 + i * 32, -100 + (i * 53) % 180]), 5, 5)], { farbe: 0xfff0b0, kontur: 0 });
    const sh = -150 + 296 * Z.voll; for (let i = 0; i < 5; i++) T.flaeche([ellipse(...r([-84 + i * 42, sh + 12]), 30, 24)], { farbe: 0xfffaf0, kontur: 4 });
    T.linie([[-104, -140], [-110, 120]].map(r), 6, 0xffffff, { ref: kr, a: 0.4, e: 0.4 });
    const hd = T.form([kurve([[124, 100], [210, 100], [236, 20], [210, -60], [124, -60], [124, -30], [180, -20], [186, 20], [180, 60], [124, 70]].map(r))], GL, { kontur: 5, d: 6, schraff: false });
    void hd; fig.pt = { griff: { p: r([180, 20]), a: Z.neigen } };
  });
}

// ---------- Handschellen + Schlüssel (Seestein: graublau mit Wellenmuster) ----------
export function erstelleHandschellen(stil, o = {}) {
  const Z = { auf: 0 }, ST = satz(0x6a7a8a, { s: 0x38444e, l: 0x161c22, g: 0xc0d0e0 }), GO = satz(0xd8b04a, { s: 0x8a6a1a, l: 0x4a3408, g: 0xfff0a0 });
  return huelle(stil, 'handschellen', o, Z, (T, Z, fig) => {
    T.linie([[-90, 0], [-45, -26], [0, -34], [45, -26], [90, 0]], 14, ST.l, { a: 1, e: 1 }); for (let i = -2; i <= 2; i++) T.flaeche([ellipse(i * 40, -30 + Math.abs(i) * 8, 20, 12, i * 0.2)], { farbe: ST.h, kontur: 4 });
    for (const s of [-1, 1]) {
      const cx = s * 200, ring = T.form([kurve(Array.from({ length: 20 }, (_, i) => { const a = i / 20 * 6.283; return [cx + Math.cos(a) * 130, Math.sin(a) * 130]; }))], ST, { kontur: 6, d: 8 });
      T.flaeche([ellipse(cx, 0, 84, 84)], { farbe: 0xe9e2d0, kontur: 5 }); for (let k = 0; k < 6; k++) T.linie(Array.from({ length: 8 }, (_, i) => [cx + Math.cos(k * 1.05 + i * 0.18) * (92 + i * 5), Math.sin(k * 1.05 + i * 0.18) * (92 + i * 5)]), 2, ST.l, { ref: ring, a: 0.6, e: 0.6 });
      P(T, kurve([[cx - 40, 120, 1], [cx + 40, 120, 1], [cx + 40, 160, 1], [cx - 40, 160, 1]]), ST, { d: 3 }); T.flaeche([ellipse(cx, 142, 8, 8)], { farbe: TINTE, kontur: 0 });
    }
    const sx = -2 * 0 + 0, sy = -260; T.flaeche([ellipse(sx - 80, sy, 34, 34)], { farbe: GO.h, kontur: 5 }); T.flaeche([ellipse(sx - 80, sy, 14, 14)], { farbe: 0xe9e2d0, kontur: 3 }); P(T, kurve([[sx - 50, sy - 8, 1], [sx + 110, sy - 8, 1], [sx + 110, sy + 8, 1], [sx - 50, sy + 8, 1]]), GO, { d: 3 }); P(T, kurve([[sx + 70, sy - 8, 1], [sx + 96, sy - 8, 1], [sx + 96, sy - 40, 1], [sx + 70, sy - 40, 1]]), GO, { d: 2 });
    fig.pt = { griff: { p: [-200, 0], a: 0 }, schluessel: { p: [30, -260], a: 0 } };
  });
}

// ---------- Eisenrohr (Aces Waffe, 1,2 m, dunkel mit Nieten) ----------
export function erstelleEisenrohr(stil, o = {}) {
  const Z = { rot: 0 }, EI = satz(0x5a626c, { s: 0x2a3038, l: 0x0e1216, g: 0xb0bcc8 });
  return huelle(stil, 'rohr', o, Z, (T, Z, fig) => {
    const r = ([x, y]) => rot([x, y], Z.rot), rb = T.form([kurve([[-510, -26, 1], [510, -26, 1], [510, 26, 1], [-510, 26, 1]].map(([x, y]) => [...r([x, y]), 1]))], EI, { kontur: 5, d: 8 });
    T.linie([[-500, 12], [500, 12]].map(r), 5, EI.g, { ref: rb, a: 0.3, e: 0.3 }); for (const x of [-420, -180, 40, 260, 440]) { T.form([kurve([[x - 6, -30, 1], [x + 6, -30, 1], [x + 6, 30, 1], [x - 6, 30, 1]].map(([a, b]) => [...r([a, b]), 1]))], EI, { kontur: 3, d: 2, schraff: false }); T.flaeche([ellipse(...r([x, 0]), 5, 5)], { farbe: EI.l, kontur: 0 }); }
    T.flaeche([ellipse(...r([510, 0]), 10, 26)], { farbe: 0x1a1e22, kontur: 4 });
    fig.pt = { griff: { p: r([-120, 0]), a: Z.rot }, spitze: { p: r([510, 0]), a: Z.rot } };
  });
}

// ---------- Essenskorb (Weidengeflecht, Brote, Fisch, Obst; Henkel zum Greifen) ----------
export function erstelleEssenskorb(stil, o = {}) {
  const Z = { rot: 0 }, WE = satz(0xb48a4a, { s: 0x6a4a20, l: 0x342208, g: 0xe0bc78 });
  return huelle(stil, 'korb', o, Z, (T, Z, fig) => {
    for (const [c, rr, f] of [[[-80, 40], 40, 0xc43a2a], [[-20, 60], 36, 0xe0a020], [[40, 46], 40, 0xc43a2a]]) T.flaeche([ellipse(c[0], c[1] + 40, rr, rr)], { farbe: f, kontur: 4 });
    T.form([kurve([[-120, 50], [-60, 100], [-10, 70], [-80, 40]])], satz(0xe8c890), { kontur: 4, d: 3, schraff: false }); T.form([kurve([[10, 60], [120, 90], [150, 70], [70, 50]])], satz(0x8aa8b8), { kontur: 4, d: 3, schraff: false });
    const kb = T.form([kurve([[-220, 40, 1], [220, 40, 1], [190, -120], [150, -170, 1], [-150, -170, 1], [-190, -120]])], WE, { kontur: 6, d: 10 });
    for (let i = -5; i <= 5; i++) T.linie([[i * 40, 40], [i * 34, -168]], 3, WE.l, { ref: kb, a: 0.4, e: 0.4 }); for (let j = 0; j < 6; j++) T.linie([[-220, 30 - j * 36], [220, 30 - j * 36]], 3, WE.l, { ref: kb, a: 0.4, e: 0.4 });
    const hd = T.linie([[-200, 40], [-190, 200], [0, 270], [190, 200], [200, 40]], 18, WE.l, { a: 1, e: 1 }); void hd; T.linie([[-196, 44], [-186, 196], [0, 262], [186, 196], [196, 44]], 10, WE.h, { a: 1, e: 1 });
    fig.pt = { griff: { p: [0, 266], a: 0 } };
  });
}
