// geburtsinsel.js – Ort N2 „Insel der Geburt“ (aceleben01, Szenen A03 und Erinnerungsbild H02). Baukasten: bau_ort.js.
// Eine kleine Holzhütte am Meer. Davor Sträucher mit roten Blüten (gleiche Farben wie die Blüte in Rouges Haar).
//
// OPTIONEN
//   teil: 'zimmer' (Standard) | 'aussen'
//   zeit: 'morgen' (Standard, einzige Tageszeit: blasses Gold, Sonne tief, Gegenlicht). Wird nicht ausgewertet.
//   striche: Zahl, Standard 20 – Striche an der Wand links (nur 'zimmer'). 0 = keine Striche und keine Späne.
//   belegt: false (Standard) = Bett leer, Decke flach  ·  true = Decke wölbt sich über einem Körper (beginnt an der Hüfte bei x 322)
//           ·  Zahl t0 = ab Zeit t0 gewölbt  ·  [t0, t1] = nur in dieser Zeit gewölbt. t ist die Zeit, die die Szene an ort.zeichne(t) gibt.
//           Der Wechsel ist hart, also im Schnitt umschalten.
//   vase: false (Standard) | true = Tonvase mit Blütenzweig auf der Fensterbank bei x 610 (steht mitten vor der Sonne, darum Standard aus)
//
// MASSE (beide Teile): breite 3200 (x −1060 … 2140), hoehe 2600 (y −300 … 2300), boden = 400, ton [0xffd9a0, 0.18].
//   Gemalt ist überall mehr (x −1560 … 2640, y −900 … 3200), damit bei Zoom 0,6 kein Rand entsteht.
//   Figuren: Maßstab 0,40–0,50 (Kind 0,45–0,60) auf boden ± 60. Rouge: 0,45 (rund 646 px).
//
// TEIL 'zimmer' – Zimmer von vorn. Das breite offene Fenster ist die Lichtquelle (Gegenlicht).
//   Fenster-Öffnung: x 60 … 1120, y 630 … 1520. Horizont im Fenster y 860 (Schultern einer stehenden Figur), Sonne bei [640, 1000].
//   Bett von der Seite unter dem Fenster: x −40 … 860, Kopf links, Liegefläche y 610. Tür rechts x 1500 … 1820.
//   Ebenen: 0 Himmel + Sonne (Parallaxe 0,82) · 3 Wolken (0,84) · 6 Meer, Glitzern, ferne Insel (0,86) · 10 Blütenzweige vor dem Fenster (0,92)
//           · 12 Blütenblätter treiben am Fenster vorbei (0,95) · 20 Wand, Fensterrahmen, Dielen, Tür, Decke · 22 Striche, Wandbrett mit Krug,
//           Kräuter, Truhe, Waschtisch · 26 Vorhänge, Stange, (Vase mit Blütenzweig nur mit vase: true)
//           · 43 Lichtkeil vom Fenster auf den Dielen (höchstens rund 13 %; liegt HINTER Bett, Figuren und Hocker)
//           · 44 Bett hinten: Pfosten, Matratze, Kissen (HINTER der Figur)
//           · 72 Bettdecke, vordere Bettkante, Bettbeine (VOR der Figur im Bett: Figur im Bett auf Ebene 50–71, wer vor dem Bett steht ab 73)
//           · 84 Vordergrund: Hocker mit Waschschüssel unten links, Stoffband mit Bögen oben (1,12) · 86 Staub im Licht, Blütenblätter (1,1).
//   Anker: mitte [540,400] · fenster [590,1075] Mitte der Öffnung · fenster_steh [990,400] Stehplatz im Gegenlicht · fenster_rahmen [1120,900] Hand am Rahmen
//          · bett [410,400] · bett_liege [410,610] Höhe der Liegefläche · bett_fuss [740,610] Fersen · bett_kopf [120,683] Mitte von Rouges Gesicht
//          · bett_hand [388,750] Rouges offene Hand: sie liegt an der oberen linken Ecke der Decke (dort liegt sie auch ohne Handpunkt)
//          · decke_rand [322,610] hier beginnt die gewölbte Decke (Hüfte) · striche [−420,1050] Mitte des Strich-Felds · garp_bett [1120,400] am Fußende (Ebene ab 73)
//          · garp [1420,400] an der Tür · tuer [1660,400] · bluete_boden [20,385] hier landet die Blüte · horizont [590,860] · sonne [640,1000]
//          · vase [610,630] (nur mit vase: true belegt) · hocker [190,215] (Vordergrund, kein Sitzplatz).
//   So liegt Rouge richtig (gemessen mit figur_rouge_plus.js, Maßstab 0,45): Figur auf Ebene 50–71, schatten: false, einmal b.ebene(rouge.vorn, 74).
//     Je Bild: ruhe(rouge, t, { x: 740, y: 610, staerke: 0.3 }) → liegen(rouge, 1, { richtung: -1 }) → rouge.imBett(handSinkt, ort.anker.bett_hand) → fertig(rouge).
//     Ihr Körper reicht dann von y rund 600 bis 755, der Scheitel liegt bei x 74, die Hüfte bei x 353.
//   Dazu: ort.liegeY = 610 und ort.deckeY(x, belegt = true) = Oberkante der Decke bei x (was darunter liegt, verdeckt die Decke).
//         Gewölbt: x 322 … 868, höchste Stelle y 764 bei x 520 (an Rouge angepasst). Flach: x 228 … 868, rund y 640.
//   Bewegt: Vorhänge wehen · Wellen wogen · Glitzern flimmert · Wolken ziehen · Blütenzweige nicken · Blütenblätter treiben (am Fenster und links im Zimmer)
//           · Kräuterbündel pendeln (eines hängt an langer Schnur links über den Strichen) · Staub schwebt (im Licht und vor den Strichen)
//           · Bögen am Stoffband oben wiegen · Lichtkeil atmet.
//
// TEIL 'aussen' – Hütte mit Schilfdach am Hang über dem Strand. Für das runde Erinnerungsbild (H02): Kamera nah auf den Anker strauch.
//   Hütte: Wand x 880 … 1830, Traufe y 1350, First y 1925, Tür x 1155 … 1530 bis y 1262 (862 hoch). Gezeichnet in eigenen Maßen, Knoten mit Maßstab 1,25.
//   Ebenen: 0 Himmel + Sonne (0,08) · 3 Wolken (0,14) · 4 Möwen (0,2) · 6 Meer, Glitzern, ferne Inseln (0,22) · 14 Strandbogen mit Brandung, Hang mit
//           Bäumen (0,55) · 24 Wasser links, Sand, Wiese, Pfad · 26 Hütte · 27 Rauch · 30 Gras und Steine vor der Hütte, Bank, Eimer
//           · 32 Blütensträucher · 84 Blütenzweig vorn oben, Gras unten (1,12) · 86 Blütenblätter (1,1).
//   Anker: mitte [540,400] · huette [1343,400] Türschwelle (Mitte der Tür) · strauch [250,400] Platz vor dem großen Blütenstrauch
//          · bluete_nah [470,900] große Blüte rechts neben der Figur
//          · gestirn [560,1300] Sonne (liegt auf der Himmel-Ebene: bei Kamera nah am Strauch steht sie hinter der Figur) · strand [−400,370] Wasserkante
//          · horizont [540,1000] · bank [1685,580] Sitzfläche der Bank (180 über dem Boden: sitzen(fig, ort.anker.bank[1]), Füße auf y 380)
//          · kamin [1589,2150] · fenster [1020,1013] Fenster der Hütte.
//   Bewegt: Brandung läuft auf den Strand · Wellen · Glitzern · Sträucher, Blüten und Gras wiegen · Blütenblätter treiben · Rauch aus dem Kamin
//           · Möwen · Wolken · Vorhang im Hüttenfenster.
import { Ort, himmel, wolkenZug, voegel, wellen, huegel, grasKante, bueschel, baum, stein, rauch, treiben, klumpen, blattForm, weg, glattOffen, wind, dunkler, heller, mische, R, zufall, klemme } from './bau_ort.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';

// ---------- Farben (je Material: Grundton, Schatten, Rücklicht, Linie, Glanz) ----------
const TON = [0xffd9a0, 0.18];
const BL = { h: 0xd8262e, s: 0x7d1922, r: 0xb11f26, l: 0x460f16, g: 0xec9296, st: 0xf3c93c };          // rote Blüte, wie in Rouges Haar
const GR = { h: 0x4f8a4a, s: 0x2f5a34, r: 0x3f7440, l: 0x1f3d26, g: 0x8fc07a };                        // Blatt
const HO = { h: 0x9c7650, s: 0x6b4c30, r: 0x85613f, l: 0x4a3220, g: 0xc9a57c };                        // Holz der Hütte
const ST = { h: 0xf3ead8, s: 0xc9bfae, r: 0xddd2bd, l: 0x8f8472, g: 0xfffaf0 };                        // Vorhang-Stoff
const DE = { h: 0xe9dcc4, s: 0xb3a488, r: 0xcfc0a4, l: 0x7c6f58, g: 0xfff3d0 };                        // Bettdecke
const SCHILF = { h: 0xb99a5c, s: 0x8c7040, r: 0xa58648, l: 0x5c4826, g: 0xdcc184 };                    // Schilfdach
const MEER = 0x6fb0b8, GLITZER = 0xfff3d0, AST = 0x6a4a34, SAND = 0xf1dcae, WIESE = 0x86b060;
const LICHT = [-0.876, 0.482];
const sm = (u) => { const k = klemme(u); return k * k * (3 - 2 * k); };

// =====================================================================================================
// Bausteine
// =====================================================================================================

/** Rote Blüte: fünf große Blätter, gelber Stempel. (x, y) = Mitte, r = Radius, w = Drehung. */
export function bluete(m, x, y, r, w = 0, o = {}) {
  const kw = o.kontur ?? Math.max(1.6, r * 0.07);
  const form = (a) => { const c = Math.cos(a), s = Math.sin(a); return [[0.08, -0.13], [0.42, -0.4], [0.84, -0.42], [1.06, -0.14], [1.03, 0.14], [0.84, 0.42], [0.42, 0.4], [0.08, 0.13]].map(([u, v]) => [x + (u * c - v * s) * r, y + (u * s + v * c) * r]); };
  for (let i = 0; i < 5; i++) {
    const a = w + (i / 5) * 6.2832, lx = Math.cos(a), ly = Math.sin(a), imLicht = lx * LICHT[0] + ly * LICHT[1] > -0.25;
    m.teil(form(a), imLicht ? BL.h : BL.r, { kontur: kw, konturFarbe: BL.l, glatt: 2, schatten: r * 0.1, schattenFarbe: BL.s, schraffur: false });
    m.linie([[x + lx * r * 0.22, y + ly * r * 0.22], [x + lx * r * 0.8, y + ly * r * 0.8]], kw * 0.7, BL.l);
    if (imLicht) m.flach(ellipse(x + lx * r * 0.68 - r * 0.07, y + ly * r * 0.68 + r * 0.06, r * 0.17, r * 0.075, a, 10), BL.g);
  }
  m.flach(ellipse(x, y, r * 0.22, r * 0.22, 0, 12), BL.s);
  const sa = w + 1.0, ex = x + Math.cos(sa) * r * 0.56, ey = y + Math.sin(sa) * r * 0.56;                   // Stempel
  m.linie([[x, y], [ex, ey]], kw * 1.2 + r * 0.09, BL.l); m.linie([[x, y], [ex, ey]], r * 0.09, BL.st);
  for (const [dx, dy] of [[0, 0], [0.1, 0.06], [-0.04, 0.11], [0.09, -0.07]]) m.kreis(ex + dx * r, ey + dy * r, r * 0.055, BL.st, { kontur: kw * 0.5, konturFarbe: BL.l, n: 8 });
}

/** Ein Blatt mit Mittelrippe. */
function blatt(m, x, y, len, ang, hex = GR.h) {
  m.teil(blattForm(x, y, len, len * 0.3, ang), hex, { kontur: 2, konturFarbe: GR.l, schatten: len * 0.07, schattenFarbe: GR.s, schraffur: false });
  m.linie([[x + Math.cos(ang) * len * 0.08, y + Math.sin(ang) * len * 0.08], [x + Math.cos(ang) * len * 0.82, y + Math.sin(ang) * len * 0.82]], 1.6, GR.l);
  m.linie([[x + Math.cos(ang + 0.2) * len * 0.3, y + Math.sin(ang + 0.2) * len * 0.3], [x + Math.cos(ang + 0.14) * len * 0.62, y + Math.sin(ang + 0.14) * len * 0.62]], 1.6, GR.g);
}

/**
 * Blütenzweig, der am Ansatz (x, y) hängt und nickt. pl = Punkte relativ zum Ansatz.
 * o: dick, blatt (Blattlänge), ab (0…1, ab hier Blätter), blueten [[u 0…1, Radius, Drehung, dx, dy]], amp (Nicken), phase, seed, schritt
 */
function zweig(ort, s, x, y, pl, o = {}) {
  const k = s.knoten(); k.position.set(x, y, 0);
  const m = s.maler({ eltern: k, kontur: 2 }), g = glattOffen(pl, 2), r = zufall(o.seed ?? 5), d = o.dick ?? 14, bl = o.blatt ?? 70, sch = o.schritt ?? 2;
  m.linie(g, [d + 5, 7], GR.l); m.linie(g, [d, 3], AST);
  const ab = Math.max(1, Math.round((o.ab ?? 0.12) * (g.length - 1)));
  for (let i = ab, j = 0; i < g.length - 1; i += sch, j++) {
    const [px, py] = g[i], [qx, qy] = g[i + 1], a = Math.atan2(qy - py, qx - px), seite = j % 2 ? 1 : -1;
    blatt(m, px, py, bl * (0.75 + 0.5 * r()), a + seite * (0.6 + 0.6 * r()), r() > 0.45 ? GR.h : GR.r);
  }
  const e = g[g.length - 1], f = g[g.length - 2]; blatt(m, e[0], e[1], bl * 0.9, Math.atan2(e[1] - f[1], e[0] - f[0]) + 0.2, GR.h);
  const mb = s.maler({ eltern: k, kontur: 2, ohneTon: true });
  for (const [u, rr, w, dx = 0, dy = 0] of o.blueten ?? []) { const p = g[Math.round(u * (g.length - 1))]; m.linie([p, [p[0] + dx, p[1] + dy]], 5, AST); bluete(mb, p[0] + dx, p[1] + dy, rr, w); }
  const ph = o.phase ?? 0, amp = o.amp ?? 0.03;
  ort.jeBild((t) => { k.rotation.z = amp * Math.sin(t * 1.15 + ph) + amp * 0.45 * Math.sin(t * 2.7 + ph * 2); });
  return k;
}

/**
 * Blütenstrauch: Stämme, Laubkrone (wiegt), einzelne Blätter, rote Blüten. (x, y) = Fuß, h = Höhe, b = Breite der Krone.
 * o: seed, n (Zahl der Blüten), gr (Radius der Blüten), blueten [[dx, dy, r, w]] zusätzlich, an festen Stellen (relativ zum Fuß)
 */
function strauch(ort, s, x, y, h, b, o = {}) {
  const r = zufall(o.seed ?? 3), cy = y + h * 0.64, rx = b / 2, ry = h * 0.36;
  const ms = s.maler({ kontur: 3 });
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.5) / 5 - 0.5, pl = glattOffen([[x + u * b * 0.1, y], [x + u * b * 0.34 + (r() - 0.5) * 20, y + h * 0.24], [x + u * b * 0.8, y + h * 0.52]], 2);
    ms.linie(pl, [h * 0.03 + 6, h * 0.014 + 6], GR.l); ms.linie(pl, [h * 0.03, h * 0.014], AST);
  }
  const wf = wind(y + h * 0.25, h * 0.75, o.amp ?? h * 0.012, { phase: x * 0.01, pot: 1, freq: 1.0 });
  const ml = s.maler({ kontur: 3 }); ml.wiege(wf);
  const ks = [[x, cy, rx * 0.78, ry * 0.86]];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.2832 + r() * 0.5, rr = rx * (0.3 + 0.14 * r()); ks.push([x + Math.cos(a) * rx * 0.68, cy + Math.sin(a) * ry * 0.66, rr, rr * 0.84]); }
  klumpen(ml, ks, GR.h, { kontur: 3, konturFarbe: GR.l, schatten: h * 0.02, schattenFarbe: GR.s });
  for (let i = 0; i < Math.round(18 + b / 22); i++) {                                                       // Blätter: innen als Muster, am Rand als Zacken
    const a = r() * 6.2832, d = 0.25 + 0.8 * Math.sqrt(r()), px = x + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
    blatt(ml, px, py, h * (0.05 + 0.03 * r()), a + (r() - 0.5) * 1.2 + (d > 0.8 ? 0 : 1.2), d > 0.8 ? GR.h : r() > 0.5 ? GR.r : GR.g);
  }
  const mb = s.maler({ kontur: 2, ohneTon: true }); mb.wiege(wf);
  const gr = o.gr ?? h * 0.05;
  for (let i = 0; i < (o.n ?? 9); i++) { const a = r() * 6.2832, d = 0.2 + 0.72 * Math.sqrt(r()); bluete(mb, x + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, gr * (0.75 + 0.5 * r()), r() * 6.28); }
  for (const [dx, dy, rr, w = 0] of o.blueten ?? []) bluete(mb, x + dx, y + dy, rr, w);
}

/** Meer bis zum Horizont hy mit Wellenbändern und Glitzern unter der Sonne (sx). o: baender [[y, amp, len]], breit */
function meer(ort, s, X0, X1, hy, sx, o = {}) {
  const m = s.maler({ kontur: 0 });
  m.flach(R(X0, -1200, X1, hy), MEER);
  m.flach(R(X0, hy - 64, X1, hy), heller(MEER, 0.16)); m.flach(R(X0, hy - 24, X1, hy), heller(MEER, 0.34));
  const b = o.baender ?? [[hy - 50, 6, 110], [hy - 108, 9, 150], [hy - 170, 12, 200], [hy - 240, 16, 260]];
  const mw = s.maler({ kontur: 2, konturFarbe: dunkler(MEER, 0.4) });
  b.forEach(([y, amp, len], i) => wellen(mw, X0, X1, y, mische(MEER, 0x4a94a4, 0.12 + 0.2 * (i / b.length)), { amp, len, yU: i === b.length - 1 ? -1200 : b[i + 1][0] - 30, schaum: 0xfdf6e4, phase: i * 1.7, versatz: i * 37, seed: 5 + i }));
  const mg = s.maler({ kontur: 0, ohneTon: true }), r = zufall(o.seed ?? 9), tief = o.tief ?? 250;       // Glitzern: schmale Rauten (spitze Enden), pulsieren in der Breite
  for (let i = 0; i < (o.n ?? 44); i++) {
    const d = r() * r() * tief + 8, y = hy - d, streu = (o.breit ?? 46) + d * 0.9, x = sx + (r() + r() - 1) * streu, w = 11 + r() * (13 + d * 0.14), th = 1.5 + r() * 1.1 + d * 0.004, ph = r() * 6.28, fq = 2.2 + r() * 3.4;
    mg.wiege((px) => [(px - x) * 0.6, 0, ph, fq]);
    mg.flach([[x - w, y], [x, y + th], [x + w, y], [x, y - th]], GLITZER, { alpha: 0.92 });
  }
  mg.wiege(null);
  return m;
}

/** Morgenhimmel mit tiefer Sonne bei (sx, sy). */
function morgenHimmel(s, X0, X1, hy, sx, sy, rs = 76) {
  const m = s.maler({ kontur: 0, ohneTon: true });
  himmel(m, X0, X1, hy - 60, hy + 1140, [0xfbe7c2, 0xfadfb4, 0xf9d5a2, 0xf7c98f]);
  m.flach(R(X0, hy + 1140, X1, 5200), 0xf7c98f);
  for (const [r, a] of [[rs * 4.4, 0.1], [rs * 2.9, 0.15], [rs * 1.7, 0.26]]) m.flach(ellipse(sx, sy, r, r, 0, 56), 0xfff6dc, { alpha: a });
  m.flach(ellipse(sx, sy, rs, rs, 0, 48), 0xfffaea);
  return m;
}

/**
 * Strichliste (Ding D5): n Striche in Bündeln zu fünf (vier senkrecht, einer quer). (x, y) = Mitte des Felds.
 * Strich 60 hoch, Bündel 90 breit, Zeile 85 hoch. o: jeZeile (Bündel je Zeile, Standard 10), abstand (zwischen Bündeln, 20),
 * rille (Farbe), kante (helle Kante, null = ohne, z. B. Kreide), w (Strichbreite), seed. Rückgabe { breite, hoehe }.
 */
export function strichliste(m, x, y, n, o = {}) {
  const jz = o.jeZeile ?? 10, r = zufall(o.seed ?? 20), H = 60, BW = 90, AB = o.abstand ?? 20, ZH = 85, w = o.w ?? 7;
  const rille = o.rille ?? HO.l, kante = o.kante === undefined ? HO.g : o.kante;
  const bund = Math.ceil(n / 5), zeilen = Math.max(1, Math.ceil(bund / jz)), jeZ = Math.max(1, Math.min(jz, bund));
  const breite = jeZ * BW + (jeZ - 1) * AB, hoehe = (zeilen - 1) * ZH + H, x0 = x - breite / 2, yO = y + hoehe / 2;
  const strich = (a, c) => { if (kante != null) m.linie([[a[0] + w * 0.5, a[1] - w * 0.3], [c[0] + w * 0.5, c[1] - w * 0.3]], w * 0.75, kante); m.linie([a, c], w, rille); };
  for (let g = 0; g < bund; g++) {
    const bx = x0 + (g % jz) * (BW + AB), by = yO - Math.floor(g / jz) * ZH - H, k = Math.min(5, n - g * 5);
    for (let i = 0; i < Math.min(4, k); i++) { const sx = bx + 10 + i * 21 + (r() - 0.5) * 6, ne = (r() - 0.5) * 10, h = H * (0.86 + 0.14 * r()), ab = (H - h) * r(); strich([sx - ne / 2, by + ab], [sx + ne / 2, by + ab + h]); }
    if (k === 5) strich([bx - 4, by + 9 + r() * 9], [bx + BW - 4, by + H - 14 + r() * 8]);
  }
  return { breite, hoehe };
}

/** Senkrechtes Stoffband zwischen zwei Kanten xl(y), xr(y), von yO nach yU, unten mit Zipfeln. */
function stoffBand(xl, xr, yO, yU, n = 16, zipfel = 0) {
  const L = [], Rr = [];
  for (let i = 0; i <= n; i++) { const y = yO + ((yU - yO) * i) / n; L.push([xl(y), y]); Rr.push([xr(y), y]); }
  const unten = [];
  if (zipfel) { const a = L[n][0], c = Rr[n][0]; for (let i = 1; i < zipfel * 2; i++) unten.push([a + ((c - a) * i) / (zipfel * 2), yU + (i % 2 ? -16 : 6)]); }
  return [...L, ...unten, ...Rr.reverse()];
}

// =====================================================================================================
// Teil 'zimmer'
// =====================================================================================================
const FX0 = 60, FX1 = 1120, FY0 = 630, FY1 = 1520, WY = 540, LY = 610, HYZ = 860;
// Oberkante der Bettdecke: belegt (Körper darunter) und flach (leeres Bett). Belegt beginnt die Decke an der Hüfte (x 322) und steigt dort weich an.
// Die Wölbung ist an der echten Rouge gemessen (Maßstab 0,45: Körper bis rund y 755). Alles unter dieser Linie verdeckt die Decke.
// Die Hand liegt an der oberen linken Ecke der Decke (Anker bett_hand).
const DECKE_BELEGT = [[322, LY - 4], [332, 664], [352, 716], [388, 746], [440, 760], [520, 764], [610, 758], [690, 752], [728, 760], [760, 756], [796, 720], [834, 656], [868, LY - 14]];
const DECKE_FLACH = [[228, LY - 4], [246, 628], [280, 640], [400, 636], [540, 642], [680, 636], [790, 630], [840, 618], [868, LY - 14]];
const linear = (P, x) => { if (x <= P[0][0] || x >= P[P.length - 1][0]) return LY; for (let i = 0; i < P.length - 1; i++) if (x <= P[i + 1][0]) { const [a, b] = [P[i], P[i + 1]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return LY; };

function baueZimmer(b, opt) {
  const ort = new Ort(b, { breite: 3200, hoehe: 2600, boden: 400, ton: TON });
  const X0 = ort.x0 - 500, X1 = ort.x1 + 500, rz = zufall(77), kf = ort.kf;
  const bel = opt.belegt, [B0, B1] = bel === true ? [-1e9, 1e9] : typeof bel === 'number' ? [bel, 1e9] : Array.isArray(bel) ? bel : [1e9, 2e9];
  const SX = 640, SY = 1000;

  // ---------------------------------------------------------------- Blick aus dem Fenster
  morgenHimmel(ort.schicht(0, 0.82), X0, X1, HYZ, SX, SY, 70);
  wolkenZug(ort, ort.schicht(3, 0.84), [
    { x: -900, y: 1290, b: 380, h: 64, v: 16, seed: 2 }, { x: -380, y: 1420, b: 300, h: 52, v: 22, seed: 5 }, { x: 140, y: 1180, b: 340, h: 56, v: 13, seed: 7 },
    { x: 620, y: 1380, b: 420, h: 70, v: 19, seed: 9 }, { x: 1150, y: 1240, b: 300, h: 50, v: 15, seed: 13 }, { x: 1700, y: 1440, b: 380, h: 62, v: 24, seed: 3 },
    { x: 2300, y: 1210, b: 340, h: 54, v: 17, seed: 17 }, { x: 2800, y: 1350, b: 300, h: 50, v: 21, seed: 19 },
  ], { farbe: 0xfff6e6, schattenFarbe: 0xf0c69c, kontur: 2 });
  const s6 = ort.schicht(6, 0.86);
  meer(ort, s6, X0, X1, HYZ, SX, { tief: 240, n: 46 });
  const mi = s6.maler({ kontur: 2, dunst: [0xfbe7c2, 0.45] });                                             // ferne Insel links am Horizont
  mi.teil([[150, HYZ - 2], [196, HYZ + 22], [262, HYZ + 44], [318, HYZ + 30], [372, HYZ + 40], [440, HYZ + 14], [476, HYZ - 2]], 0x7fa08a, { kontur: 2, glatt: 1 });
  const s10 = ort.schicht(10, 0.92);                                                                        // Blütenzweige ragen oben in die Fensterecken
  zweig(ort, s10, -40, 1640, [[0, 0], [120, -90], [250, -180], [370, -230], [470, -300]], { dick: 20, blatt: 84, ab: 0.2, seed: 3, amp: 0.028, phase: 0.4, blueten: [[0.62, 46, 0.4, 14, -30], [0.86, 54, 1.4, -10, 26], [1, 44, 2.2, 18, -18]] });
  zweig(ort, s10, 20, 1500, [[0, 0], [90, -60], [170, -150], [200, -250]], { dick: 12, blatt: 70, ab: 0.3, seed: 8, amp: 0.035, phase: 2.1, blueten: [[1, 40, 0.9, 10, -22]] });
  zweig(ort, s10, 1210, 1650, [[0, 0], [-110, -70], [-210, -150], [-300, -180]], { dick: 18, blatt: 80, ab: 0.2, seed: 11, amp: 0.03, phase: 1.3, blueten: [[0.7, 46, 2.0, 6, 30], [1, 50, 0.2, -20, -14]] });
  treiben(ort, ort.schicht(12, 0.95), { n: 7, farben: [BL.h, BL.r, BL.g, BL.h], bereich: [-120, 540, 1300, 1640], v: 80, fall: 34, groesse: 24, seed: 4 });

  // ---------------------------------------------------------------- Wand mit Fensteröffnung, Decke, Dielen, Tür
  const s20 = ort.schicht(20, 1), mw = s20.maler({ kontur: 0 }), BH = 78, WO = 1840, WAND = mische(HO.h, HO.s, 0.3), WANDR = mische(HO.h, HO.s, 0.55);
  const flaechen = [[X0, WY, FX0, WO], [FX1, WY, X1, WO], [FX0, WY, FX1, FY0], [FX0, FY1, FX1, WO]];
  for (const [a, c, d, e] of flaechen) mw.flach(R(a, c, d, e), WAND);
  for (let y = WY + BH, i = 0; y <= WO; y += BH, i++) {                                                    // waagrechte Bretter
    const imF = y - BH < FY1 && y > FY0, segs = imF ? [[X0, FX0], [FX1, X1]] : [[X0, X1]];
    for (const [a, c] of segs) {
      if (i % 2) mw.flach(R(a, y - BH, c, y), WANDR, { alpha: 0.6 });
      mw.linie([[a, y], [c, y]], 5, HO.l); mw.linie([[a, y - 6], [c, y - 6]], 2, HO.g, { alpha: 0.4 });
    }
    for (let x = X0 + rz() * 320; x < X1; x += 300 + rz() * 420) {
      if (imF && x > FX0 - 14 && x < FX1 + 14) continue;
      mw.linie([[x, y - BH + 2], [x, y - 2]], 4, HO.l);
      const mx = x + 60 + rz() * 150; if (!(imF && mx > FX0 - 160 && mx < FX1 + 20)) { mw.linie([[mx, y - BH * 0.5], [mx + 50 + rz() * 70, y - BH * 0.5 + 3]], 1.8, HO.s, { alpha: 0.7 }); if (rz() > 0.6) mw.flach(ellipse(mx - 26, y - BH * 0.45, 9, 5, 0, 10), HO.l, { alpha: 0.6 }); }
    }
  }
  // Licht um das Fenster, Schatten zu den Seiten und nach oben
  for (const [d, hex] of [[150, 0xf0a060], [80, 0xffd9a0]]) for (const [a, c, e, f] of [[FX0 - d, FY0 - d, FX0, FY1 + d], [FX1, FY0 - d, FX1 + d, FY1 + d], [FX0, FY1, FX1, FY1 + d], [FX0, Math.max(WY, FY0 - d), FX1, FY0]]) mw.flach(R(a, Math.max(WY, c), e, f), hex, { alpha: 0.07 });   // außen 0xf0a060 (wie Rouges Rücklicht), innen 0xffd9a0
  // Seitenschatten der Wand. Die Kanten liegen hinter den Stützbalken (x −940 und 1900) und im Türrahmen (x 1480), außerhalb der Nahaufnahme der Striche.
  for (const [a, c, al] of [[X0, -940, 0.14], [1480, X1, 0.1], [1900, X1, 0.12]]) mw.flach(R(a, WY, c, WO), 0x2a1c18, { alpha: al });
  mw.flach(R(X0, 1620, X1, WO), 0x2a1c18, { alpha: 0.1 });
  const md = s20.maler({ kontur: 4 });
  // Dachraum über dem Deckenbalken: dunkles Schilf mit Sparren
  md.flach(R(X0, WO, X1, 3200), 0x4a3524);
  for (let x = X0; x < X1; x += 46) md.linie([[x, WO + 60], [x + 30 + rz() * 20, 3200]], 3, SCHILF.s, { alpha: 0.55 });
  for (let x = X0 + 80; x < X1; x += 520) md.teil([[x, WO + 40], [x + 60, WO + 40], [x + 360, 3200], [x + 300, 3200]], 0x5a3f28, { kontur: 4, schatten: 6 });
  md.rechteck(X0, WO, X1 - X0, 72, 0x6a4a30, { kontur: 4, schatten: 9 }); md.linie([[X0, WO + 60], [X1, WO + 60]], 3, HO.g, { alpha: 0.6 });
  for (const x of [-940, 1900]) { md.rechteck(x - 30, WY, 60, WO - WY, 0x7d5a3a, { kontur: 4, schatten: 7 }); md.teil([[x - 30, WO], [x - 150, WO], [x - 30, WO - 130]], 0x6a4a30, { kontur: 4 }); md.teil([[x + 30, WO], [x + 150, WO], [x + 30, WO - 130]], 0x6a4a30, { kontur: 4 }); }
  md.rechteck(X0, WY, X1 - X0, 34, HO.s, { kontur: 3 }); md.linie([[X0, WY + 29], [X1, WY + 29]], 2.5, HO.g, { alpha: 0.6 });   // Sockelleiste
  // Fensterrahmen: Balken, Laibung im Licht, Fensterbank
  const RA = 0x7d5a3a;
  md.flach(R(FX0, FY0, FX0 + 11, FY1), 0xe8c898); md.flach(R(FX1 - 11, FY0, FX1, FY1), 0xe8c898); md.flach(R(FX0, FY1 - 12, FX1, FY1), 0xb48a5c); md.flach(R(FX0, FY0, FX1, FY0 + 7), 0xf2d8aa);
  md.rechteck(FX0 - 40, FY0 - 6, 40, FY1 - FY0 + 44, RA, { kontur: 4, schatten: 6 }); md.rechteck(FX1, FY0 - 6, 40, FY1 - FY0 + 44, RA, { kontur: 4, schatten: 6 });
  md.rechteck(FX0 - 66, FY1, FX1 - FX0 + 132, 44, RA, { kontur: 4, schatten: 7 });
  md.rechteck(FX0 - 70, FY0 - 30, FX1 - FX0 + 140, 30, 0x8f6a46, { kontur: 4, schatten: 6 }); md.linie([[FX0 - 66, FY0 - 4], [FX1 + 66, FY0 - 4]], 4, 0xdcb98a);
  for (const x of [FX0 - 20, FX1 + 20]) for (const y of [FY0 + 40, FY1 - 20]) md.kreis(x, y, 5, HO.l, { kontur: 0, n: 8 });
  // Dielen in Perspektive
  const VX = 590, VY = 1180, reihen = [WY, 502, 452, 386, 300, 190, 50, -130, -360, -660, -960], DI = mische(HO.r, HO.l, 0.16);
  const px = (x0, y) => VX + ((x0 - VX) * (VY - y)) / (VY - WY);
  md.flach(R(X0, -960, X1, WY), DI);
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -24; c < 32; c++) { if ((r * 3 + c * 5) % 4) continue; const a = c * 170 + (r % 2) * 85, y0 = reihen[r], y1 = reihen[r + 1]; md.flach([[px(a, y0), y0], [px(a + 170, y0), y0], [px(a + 170, y1), y1], [px(a, y1), y1]], (r + c) % 3 ? HO.s : HO.h, { alpha: 0.28 }); }
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -24; c < 32; c++) { const a = c * 170 + (r % 2) * 85, y0 = reihen[r], y1 = reihen[r + 1]; md.linie([[px(a, y0), y0], [px(a, y1), y1]], 3, HO.l, { alpha: 0.75 }); }
  for (const y of reihen.slice(1)) md.linie([[X0, y], [X1, y]], 3, HO.l, { alpha: 0.75 });
  md.flach([[FX0 + 30, WY], [FX1 - 30, WY], [FX1 + 380, -40], [FX0 - 380, -40]], 0xffd9a0, { alpha: 0.2 });       // Lichtfleck vom Fenster auf den Dielen
  md.flach([[FX0 + 190, WY], [FX1 - 190, WY], [FX1 + 20, 120], [FX0 - 20, 120]], 0xfff3d0, { alpha: 0.12 });
  md.flach([[-56, 432], [876, 432], [950, 366], [-128, 366]], 0x2a1c14, { alpha: 0.2 });                        // Schatten des Betts nach vorn
  // Tür rechts
  const TX0 = 1500, TX1 = 1820, TY1 = 1430;
  md.rechteck(TX0 - 36, WY, TX1 - TX0 + 72, TY1 - WY + 40, 0x5a3f28, { kontur: 4, schatten: 7 });
  md.rechteck(TX0, WY, TX1 - TX0, TY1 - WY, 0x8a6240, { kontur: 3, schatten: 8 });
  for (let x = TX0 + 64; x < TX1; x += 64) md.linie([[x, WY + 4], [x, TY1 - 4]], 3, HO.s);
  for (const y of [760, 1240]) { md.rechteck(TX0, y, TX1 - TX0, 30, 0x3a3a44, { kontur: 3 }); for (let x = TX0 + 26; x < TX1; x += 67) md.kreis(x, y + 15, 4.5, 0x8a8e98, { kontur: 0, n: 8 }); }
  md.kreis(TX0 + 54, 990, 22, 0x3a3a44, { kontur: 3, n: 16 }); md.kreis(TX0 + 54, 990, 11, 0x8a6240, { kontur: 2, n: 12 });
  md.flach(R(TX0 + 4, WY, TX1 - 4, WY + 6), 0xffe6b8, { alpha: 0.8 });                                         // Lichtspalt unter der Tür

  // ---------------------------------------------------------------- Dinge an der Wand: Striche, Wandbrett, Kräuter, Truhe, Waschtisch
  const s22 = ort.schicht(22, 1), m22 = s22.maler({ kontur: 3.5 });
  const nStr = Math.max(0, Math.round(opt.striche ?? 20)), feld = strichliste(m22, -420, 1050, nStr, { jeZeile: 4 });
  if (nStr > 0) {                                                                                              // Späne unter den Rillen: unter der letzten Zeile, so breit wie diese Zeile
    const bund = Math.ceil(nStr / 5), letzte = bund - (Math.ceil(bund / 4) - 1) * 4, fx0 = -420 - feld.breite / 2, fx1 = fx0 + letzte * 90 + (letzte - 1) * 20, fyU = 1050 - feld.hoehe / 2;
    for (const [x, y] of [[fx0 + 2, fyU - 16], [fx1 + 6, fyU - 8], ...(letzte > 1 ? [[fx0 + 70, fyU - 58]] : [])]) m22.linie([[x, y], [x + 10, y - 9]], 3, HO.g);
  }
  m22.rechteck(-940, 1300, 300, 22, 0x7d5a3a, { kontur: 3.5, schatten: 4 });                                   // Wandbrett
  for (const x of [-910, -680]) m22.teil([[x, 1300], [x + 26, 1300], [x, 1248]], 0x6a4a30, { kontur: 3 });
  m22.teil([[-900, 1322], [-826, 1322], [-812, 1380], [-830, 1440], [-846, 1462], [-842, 1486], [-884, 1486], [-880, 1462], [-896, 1440], [-914, 1380]], 0xb9744a, { kontur: 3.5, glatt: 1, schatten: 7, schattenFarbe: 0x7c4a2c });   // Krug
  m22.linie([[-814, 1440], [-786, 1420], [-790, 1376], [-812, 1366]], 9, kf); m22.linie([[-814, 1440], [-786, 1420], [-790, 1376], [-812, 1366]], 4, 0xb9744a); m22.linie([[-896, 1420], [-830, 1420]], 3, 0xe8b48a);
  m22.teil([[-760, 1322], [-712, 1322], [-706, 1372], [-766, 1372]], 0xd9c8a8, { kontur: 3, schatten: 4 });                                   // Becher
  m22.teil([[-690, 1322], [-648, 1322], [-646, 1350], [-692, 1350]], ST.h, { kontur: 3, schatten: 3, schattenFarbe: ST.s }); m22.linie([[-688, 1336], [-650, 1336]], 2, ST.s);   // gefaltetes Tuch
  const kraut = [];
  for (const [x, l, ph, c = l * 0.42, amp = 0.035] of [[-250, 230, 0], [-160, 190, 1.7], [1320, 210, 3.1], [-585, 210, 4.4, 300, 0.03]]) {   // Kräuterbündel am Deckenbalken (pendeln). c = Länge der Schnur
    const k = s22.knoten(); k.position.set(x, WO, 0); const m = s22.maler({ eltern: k, kontur: 2.5 });                 // Das vierte hängt an langer Schnur links über den Strichen (auch in der Nahaufnahme zu sehen).
    m.linie([[0, 0], [0, -c]], 3, 0x8a7448);
    for (let i = 0; i < 9; i++) { const a = -1.571 + (i - 4) * 0.085, len = l * (0.42 + 0.08 * (i % 3)), hex = [0x7a8a54, 0x9a9a62, 0x6a7a4c][i % 3]; m.teil(blattForm((i - 4) * 4, -c - l * 0.02, len, len * 0.085, a), hex, { kontur: 2.5 }); }
    m.rechteck(-12, -c - l * 0.05, 24, 14, 0xb9744a, { kontur: 2 });
    kraut.push([k, ph, amp]);
  }
  ort.jeBild((t) => { for (const [k, ph, amp] of kraut) k.rotation.z = amp * Math.sin(t * 1.3 + ph) + amp * 0.34 * Math.sin(t * 3.1 + ph); });
  m22.flach(ellipse(-880, 468, 150, 13, 0, 20), 0x2a1c14, { alpha: 0.25 });                                     // Truhe links
  m22.rechteck(-1010, 470, 260, 150, 0x7d5a3a, { kontur: 4, schatten: 8 }); m22.teil([[-1016, 620], [-744, 620], [-756, 676], [-1004, 676]], 0x8f6a46, { kontur: 4, schatten: 6 });
  for (const x of [-960, -800]) m22.rechteck(x - 12, 470, 24, 204, 0x3a3a44, { kontur: 2.5 }); m22.rechteck(-896, 590, 32, 40, 0x8a8e98, { kontur: 2.5 });
  m22.teil([[-930, 676], [-830, 676], [-822, 700], [-938, 704]], ST.h, { kontur: 3, glatt: 1, schatten: 4, schattenFarbe: ST.s });
  const WX = 2040;                                                                                              // Waschtisch rechts: Schüssel, Kanne, Tuch
  m22.flach(ellipse(WX, 470, 150, 12, 0, 20), 0x2a1c14, { alpha: 0.25 });
  for (const dx of [-110, 110]) m22.rechteck(WX + dx - 12, 470, 24, 270, 0x6a4a30, { kontur: 3.5, schatten: 4 });
  m22.rechteck(WX - 140, 740, 280, 26, 0x8f6a46, { kontur: 4, schatten: 5 });
  m22.teil([[WX - 96, 766], [WX + 10, 766], [WX + 30, 820], [WX - 116, 820]], 0xd9c8a8, { kontur: 3.5, schatten: 6, schattenFarbe: 0xa8997c });
  m22.teil([[WX + 50, 766], [WX + 106, 766], [WX + 114, 830], [WX + 100, 880], [WX + 104, 900], [WX + 56, 900], [WX + 58, 880], [WX + 42, 830]], 0xd9c8a8, { kontur: 3.5, glatt: 1, schatten: 6, schattenFarbe: 0xa8997c });
  m22.teil([[WX - 150, 766], [WX - 104, 766], [WX - 108, 640], [WX - 146, 650]], ST.h, { kontur: 3, schatten: 5, schattenFarbe: ST.s });

  // ---------------------------------------------------------------- Vorhänge, Stange, Vase mit Blütenzweig
  const s26 = ort.schicht(26, 1), YS = 1604;
  const mst = s26.maler({ kontur: 3.5 });
  mst.linie([[-110, YS], [1290, YS]], 22, kf); mst.linie([[-110, YS], [1290, YS]], 14, 0x6a4a30); mst.linie([[-110, YS + 4], [1290, YS + 4]], 3, HO.g);
  for (const x of [-118, 1298]) mst.kreis(x, YS, 17, 0x6a4a30, { kontur: 3.5, n: 16 });
  const vl = s26.maler({ kontur: 3.5 });                                                                         // linker Vorhang: hängt frei und weht ins Fenster
  vl.wiege((x, y) => { const k = klemme((YS - y) / 880); return k > 0.02 ? [30 * k * k, 0, y * 0.0075 + 1, 1.45] : null; });
  const lL = (y) => -44 + 7 * Math.sin(y * 0.021), lR = (y) => 150 + 16 * Math.sin(y * 0.013 + 1) + (YS - y) * 0.035;
  vl.teil(stoffBand(lL, lR, YS - 6, 742, 18, 0), ST.h, { kontur: 4, schatten: 9, schattenFarbe: ST.s, schraffur: false });
  for (const u of [0.22, 0.48, 0.74]) { const pl = []; for (let y = YS - 20; y > 760; y -= 50) pl.push([lL(y) + (lR(y) - lL(y)) * u + 5 * Math.sin(y * 0.02 + u * 9), y]); vl.linie(pl, 3.5, u === 0.48 ? ST.s : ST.r); }
  { const pl = []; for (let y = YS - 20; y > 760; y -= 50) pl.push([lR(y) - 9, y]); vl.linie(pl, 5, ST.g); }
  for (let x = -40; x < 150; x += 32) vl.kreis(x + 8, YS, 9, 0xc9a57c, { kontur: 2, n: 10 });
  const vr = s26.maler({ kontur: 3.5 });                                                                         // rechter Vorhang: zur Seite gebunden, Rahmen bleibt frei
  vr.wiege((x, y) => { const k = klemme((1090 - y) / 420); return k > 0.02 ? [11 * k * k, 0, y * 0.009, 1.6] : null; });
  const tl = (y) => (y > 1100 ? 1034 + 118 * sm((YS - y) / 500) : 1152 - 12 * sm((1100 - y) / 380)), tr = (y) => (y > 1100 ? 1218 - 10 * sm((YS - y) / 500) : 1208 + 20 * sm((1100 - y) / 380));
  vr.teil(stoffBand(tl, tr, YS - 6, 700, 20, 0), ST.h, { kontur: 4, schatten: 8, schattenFarbe: ST.s, schraffur: false });
  for (const u of [0.3, 0.62]) { const pl = []; for (let y = YS - 20; y > 720; y -= 44) pl.push([tl(y) + (tr(y) - tl(y)) * u, y]); vr.linie(pl, 3.5, ST.s); }
  { const pl = []; for (let y = YS - 20; y > 1120; y -= 44) pl.push([tl(y) + 9, y]); vr.linie(pl, 5, ST.g); }
  vr.wiege(null); vr.teil([[1144, 1086], [1216, 1086], [1218, 1116], [1142, 1116]], 0xc98f6a, { kontur: 3, schatten: 3, schraffur: false });
  for (let x = 1040; x < 1216; x += 32) vr.kreis(x + 8, YS, 9, 0xc9a57c, { kontur: 2, n: 10 });
  const VA = 610;                                                                                                // Tonvase mit Blütenzweig auf der Fensterbank: nur mit opt.vase (steht mitten vor der Sonne)
  if (opt.vase) {
    const mv = s26.maler({ kontur: 3.5 });
    mv.teil([[VA - 24, FY0], [VA + 24, FY0], [VA + 36, FY0 + 34], [VA + 20, FY0 + 66], [VA + 26, FY0 + 80], [VA - 26, FY0 + 80], [VA - 20, FY0 + 66], [VA - 36, FY0 + 34]], 0xb9744a, { kontur: 3.5, glatt: 1, schatten: 6, schattenFarbe: 0x7c4a2c });
    mv.linie([[VA - 30, FY0 + 38], [VA + 30, FY0 + 38]], 3, 0xe8b48a);
    zweig(ort, s26, VA, FY0 + 78, [[0, 0], [-6, 60], [-30, 128], [-76, 176]], { dick: 8, blatt: 56, ab: 0.25, seed: 21, amp: 0.05, phase: 0.7, blueten: [[1, 42, 0.5, -8, 14]] });
  }

  // ---------------------------------------------------------------- Bett hinten: Pfosten, Matratze, Kissen (hinter der Figur)
  const s44 = ort.schicht(44, 1), m44 = s44.maler({ kontur: 4 }), BH0 = 0x7a5636;
  m44.flach(R(-2, 432, 824, 476), 0x2a1c14, { alpha: 0.6 });                                                    // Dunkel unter dem Bett
  m44.rechteck(-40, 428, 42, 470, BH0, { kontur: 4, schatten: 7 }); m44.kreis(-19, 916, 27, BH0, { kontur: 4, n: 18, schatten: 5 }); m44.rechteck(-46, 880, 54, 16, HO.s, { kontur: 3 });   // Kopfpfosten
  m44.rechteck(822, 428, 40, 318, BH0, { kontur: 4, schatten: 7 }); m44.kreis(842, 764, 23, BH0, { kontur: 4, n: 18, schatten: 4 }); m44.rechteck(816, 734, 52, 14, HO.s, { kontur: 3 });     // Fußpfosten
  m44.teil([[0, 540], [824, 540], [826, LY - 6], [812, LY], [10, LY], [-2, LY - 8]], 0xefe6d2, { kontur: 4, schatten: 7, schattenFarbe: 0xbfb394 });                                     // Matratze
  for (let x = 90; x < 820; x += 120) { m44.linie([[x, 548], [x, LY - 8]], 2.5, 0xbfb394); m44.kreis(x, 574, 4, 0xbfb394, { kontur: 0, n: 8 }); }
  m44.linie([[10, LY - 5], [812, LY - 5]], 4, 0xfffaf0);
  m44.teil(chaikin([[2, LY + 2], [70, LY - 8], [170, LY - 6], [224, LY + 8], [230, LY + 46], [212, LY + 82], [110, LY + 92], [20, LY + 80], [-4, LY + 42]], 2), 0xf8f1e2, { kontur: 4, schatten: 8, schattenFarbe: 0xc9bfae });   // Kissen
  m44.linie([[30, LY + 62], [58, LY + 40], [50, LY + 16]], 3, 0xc9bfae); m44.linie([[190, LY + 60], [176, LY + 34]], 3, 0xc9bfae);

  // ---------------------------------------------------------------- Bettdecke, vordere Bettkante, Beine (vor der Figur im Bett)
  const s72 = ort.schicht(72, 1), m72 = s72.maler({ kontur: 4 });
  for (const x of [-40, 822]) m72.rechteck(x, 418, x < 0 ? 42 : 40, 70, BH0, { kontur: 4, schatten: 6 });
  m72.rechteck(-36, 472, 894, 72, BH0, { kontur: 4, schatten: 8 }); m72.linie([[-30, 536], [852, 536]], 3.5, HO.g); m72.linie([[-30, 500], [852, 500]], 2.5, HO.s);
  for (const x of [-16, 838]) m72.kreis(x, 508, 7, HO.l, { kontur: 0, n: 10 });
  const decke = (P, breit) => {
    const m = s72.maler({ kontur: 4 }), x0 = P[0][0], saum = [[878, 522], [858, 486], [770, 478], [650, 492], [530, 478], [430, 490], [x0 + 12, 480], [x0 - 2, 500]];
    m.teil([...P, ...saum], DE.h, { kontur: 4.5, schatten: 9, schattenFarbe: DE.s, schraffur: false });
    const innen = P.map(([x, y]) => [x + 2, y - 26 - (breit ? 10 : 0)]).reverse();                              // Rücklicht vom Fenster auf der Oberkante
    m.flach([...P.slice(1, -1), ...innen.slice(1, -1)], DE.g, { alpha: 0.75 });
    if (breit) m.teil([P[0], P[1], P[2], P[3], [P[3][0] + 6, P[3][1] - 34], [P[2][0] + 34, P[2][1] - 16], [P[1][0] + 38, P[1][1] - 4], [P[0][0] + 40, P[0][1] - 2]], 0xf8f1e2, { kontur: 3.5 });   // umgeschlagener Rand an der Hüfte
    else m.teil([P[0], P[1], P[2], P[3] ?? P[2], [(P[3] ?? P[2])[0] + 34, (P[3] ?? P[2])[1] - 22], [P[2][0] + 36, P[2][1] - 30], [P[1][0] + 30, P[1][1] - 20], [P[0][0] + 26, P[0][1] - 6]], 0xf8f1e2, { kontur: 3.5 });   // umgeschlagener Rand
    const o = P[Math.floor(P.length / 2)][1];
    for (const [a, c, e, f] of [[x0 + 150, o - 60, 800, LY - 10], [x0 + 110, o - (breit ? 130 : 100), 760, LY - 44], [x0 + 190, 560, 850, 540]]) m.linie(glattOffen([[a, c], [(a + e) / 2, (c + f) / 2 + 10], [e, f]], 2), 3, DE.s);
    for (const y of [506, 516]) m.linie([[x0 + 14, y - 18], [430, y - 8], [530, y - 20], [650, y - 6], [770, y - 20], [856, y - 12]], 3, 0xc98f6a);     // zwei Zierstreifen am Saum
    return m;
  };
  const dBelegt = decke(DECKE_BELEGT, true), dFlach = decke(DECKE_FLACH, false);
  ort.jeBild((t) => { const an = t >= B0 && t < B1; dBelegt.mesh.visible = an; dFlach.mesh.visible = !an; });

  // ---------------------------------------------------------------- Vordergrund: Hocker unten links, Stoffsaum oben
  const s84 = ort.schicht(84, 1.12), m84 = s84.maler({ kontur: 5 }), HX = 190, HD = 0x5a3f28;
  for (const dx of [-104, 104]) m84.teil([[HX + dx - 16, 190], [HX + dx + 16, 190], [HX + dx * 1.12 + 15, -200], [HX + dx * 1.12 - 15, -200]], 0x4a3524, { kontur: 5, schatten: 6 });   // Beine enden bei y −200
  m84.linie([[HX - 112, -30], [HX + 112, -30]], 26, kf); m84.linie([[HX - 112, -30], [HX + 112, -30]], 16, 0x4a3524);
  m84.teil(ellipse(HX, 200, 150, 30, 0, 30), HD, { kontur: 5 }); m84.flach(ellipse(HX - 6, 206, 128, 20, 0, 26), 0x6a4a30); m84.teil([[HX - 150, 200], [HX + 150, 200], [HX + 146, 166], [HX - 146, 166]], HD, { kontur: 0 });
  m84.linie([[HX - 150, 166], [HX + 150, 166]], 5, kf); m84.linie([[HX - 150, 200], [HX - 150, 166]], 5, kf); m84.linie([[HX + 150, 200], [HX + 150, 166]], 5, kf);
  // Waschschüssel: runder Bauch, ovale Öffnung mit Wasser, Tuch hängt rechts über den Rand
  const SX0 = HX - 14, SCH = 0xd9c8a8;
  m84.teil([[SX0 - 104, 300], [SX0 - 92, 252], [SX0 - 62, 222], [SX0 + 62, 222], [SX0 + 92, 252], [SX0 + 104, 300]], SCH, { kontur: 5, glatt: 1, schatten: 9, schattenFarbe: 0xa8997c });
  m84.teil(ellipse(SX0, 300, 106, 24, 0, 30), 0xefe2c6, { kontur: 5 });                                           // Rand
  m84.teil(ellipse(SX0, 298, 88, 15, 0, 26), 0x9fbfc0, { kontur: 3 }); m84.flach(ellipse(SX0 - 24, 302, 40, 5, 0, 14), 0xdcebe8);   // Wasser mit Glanz
  m84.teil([[SX0 + 34, 304], [SX0 + 70, 322], [SX0 + 108, 310], [SX0 + 126, 262], [SX0 + 120, 214], [SX0 + 96, 204], [SX0 + 88, 244], [SX0 + 66, 286]], ST.h, { kontur: 5, glatt: 1, schatten: 6, schattenFarbe: ST.s, schraffur: false });
  m84.linie([[SX0 + 78, 306], [SX0 + 98, 262], [SX0 + 104, 222]], 3, ST.s);
  const ms = s84.maler({ kontur: 5 });
  ms.wiege((x, y) => (y < 1960 ? [7, 0, x * 0.006, 1.1] : null));
  for (let x = X0 - 200; x <= X1 + 200; x += 240) {                                                            // Bögen zwischen den Knöpfen
    const p = [[x, 1936]]; for (let i = 1; i < 12; i++) { const u = i / 12; p.push([x + 240 * u, 1936 - 86 * Math.sin(Math.PI * u) ** 0.7]); } p.push([x + 240, 1936]);
    ms.teil(p, 0x9c5a4a, { kontur: 5, schatten: 12, schattenFarbe: 0x6e3a34, schraffur: false });
  }
  ms.wiege(null);
  ms.rechteck(X0 - 200, 1930, X1 - X0 + 400, 96, 0x9c5a4a, { kontur: 5, schatten: 10, schattenFarbe: 0x6e3a34 });   // Band, hängt an einer Messingstange
  ms.linie([[X0 - 200, 2026], [X1 + 200, 2026]], 16, kf); ms.linie([[X0 - 200, 2026], [X1 + 200, 2026]], 9, 0xe3b23a);
  for (let x = X0 - 200; x <= X1 + 200; x += 240) { ms.linie([[x, 1944], [x, 2016]], 4, 0x6e3a34); ms.kreis(x, 1912, 13, 0xe3b23a, { kontur: 3, n: 12 }); }

  // ---------------------------------------------------------------- Staub im Licht, Blütenblätter im Zimmer
  const s86 = ort.schicht(86, 1.1), mst2 = s86.maler({ kontur: 0, ohneTon: true }), rs = zufall(31);
  for (let i = 0; i < 30; i++) {
    const x = -160 + rs() * 1500, y = 260 + rs() * 1240, g = 2.2 + rs() * 2.8, ph = rs() * 6.28, fq = 0.3 + rs() * 0.45, ax = 16 + rs() * 26, ay = 20 + rs() * 34;
    mst2.wiege(() => [ax, ay, ph, fq]); mst2.flach(ellipse(x, y, g, g, 0, 8), 0xfff3d0, { alpha: 0.5 + 0.3 * rs() });
  }
  for (let i = 0; i < 12; i++) {                                                                               // Staub auch links vor den Strichen (Nahaufnahme)
    const x = -730 + rs() * 600, y = 620 + rs() * 880, g = 2 + rs() * 2.4, ph = rs() * 6.28, fq = 0.35 + rs() * 0.5, ax = 18 + rs() * 26, ay = 22 + rs() * 34;
    mst2.wiege(() => [ax, ay, ph, fq]); mst2.flach(ellipse(x, y, g, g, 0, 8), 0xfff3d0, { alpha: 0.4 + 0.25 * rs() });
  }
  mst2.wiege(null);
  treiben(ort, s86, { n: 3, farben: [BL.h, BL.r], bereich: [-320, 330, 1500, 1560], v: 44, fall: 24, groesse: 26, seed: 9 });
  treiben(ort, s86, { n: 2, farben: [BL.h, BL.g], bereich: [-900, 700, -60, 1400], v: 38, fall: 20, groesse: 22, seed: 14 });   // zwei Blütenblätter treiben links durchs Zimmer

  // ---------------------------------------------------------------- Lichtkeil vom Fenster (höchstens rund 13 % Deckung)
  // Liegt auf Ebene 43: HINTER dem Bett (44), allen Figuren (ab 50), der Bettdecke (72) und dem Hocker (84). Er beginnt an der Wandkante (y 540) und fällt nur auf die Dielen.
  // Weicher Rand: vier Keile ineinander, die Ränder laufen schräg (keine waagrechten Stufen). Dazu drei helle Bahnen.
  const s43 = ort.schicht(43, 1), ml = s43.maler({ kontur: 0, ohneTon: true });
  ml.wiege((x, y) => { const k = klemme((WY - y) / 560); return [9 * k, 0, x * 0.002, 0.5]; });
  for (let i = 0; i < 4; i++) { const d = i * 46; ml.flach([[FX0 + 30 + d * 0.5, WY], [FX1 - 30 - d * 0.5, WY], [FX1 + 470 - d * 1.6, -220], [FX0 - 470 + d * 1.6, -220]], i ? 0xffd9a0 : 0xf0a060, { alpha: i ? 0.024 : 0.016 }); }
  for (const [a, c, e, f] of [[150, 300, -150, 90], [500, 660, 430, 670], [860, 1010, 1070, 1330]]) for (let i = 0; i < 2; i++) ml.flach([[a + i * 18, WY], [c - i * 18, WY], [f - i * 34, -200], [e + i * 34, -200]], 0xfff3d0, { alpha: 0.02 });
  ml.wiege(null);

  return ort.fertig({
    mitte: [540, 400], fenster: [(FX0 + FX1) / 2, (FY0 + FY1) / 2], fenster_steh: [990, 400], fenster_rahmen: [FX1, 900], bett: [410, 400], bett_liege: [410, LY],
    bett_kopf: [120, 683], bett_fuss: [740, LY], bett_hand: [388, 750], striche: [-420, 1050], garp_bett: [1120, 400], garp: [1420, 400], tuer: [1660, 400],
    bluete_boden: [20, 385], horizont: [590, HYZ], sonne: [SX, SY], vase: [VA, FY0], hocker: [HX, 215], decke_rand: [322, LY],
  }, { teil: 'zimmer', ton: TON, liegeY: LY, deckeY: (x, belegt = true) => linear(belegt ? DECKE_BELEGT : DECKE_FLACH, x) });
}

// =====================================================================================================
// Teil 'aussen'
// =====================================================================================================
function baueAussen(b, opt) {
  const ort = new Ort(b, { breite: 3200, hoehe: 2600, boden: 400, ton: TON });
  const X0 = ort.x0 - 500, X1 = ort.x1 + 500, rz = zufall(53), kf = ort.kf, HY = 1000, DU = [0xfbe7c2, 0.3];

  // ---------------------------------------------------------------- Himmel, Wolken, Möwen, Meer
  morgenHimmel(ort.schicht(0, 0.08), X0 - 600, X1 + 600, HY, 560, 1300, 92);
  wolkenZug(ort, ort.schicht(3, 0.14), [
    { x: -900, y: 1650, b: 460, h: 90, v: 15, seed: 2 }, { x: -200, y: 1880, b: 380, h: 76, v: 21, seed: 5 }, { x: 420, y: 1560, b: 420, h: 80, v: 12, seed: 7 },
    { x: 1050, y: 1800, b: 520, h: 100, v: 18, seed: 9 }, { x: 1700, y: 1620, b: 360, h: 70, v: 14, seed: 13 }, { x: 2400, y: 1900, b: 440, h: 86, v: 23, seed: 3 },
    { x: 150, y: 1260, b: 300, h: 50, v: 26, seed: 17 }, { x: 1500, y: 1330, b: 340, h: 54, v: 20, seed: 19 },
  ], { farbe: 0xfff6e6, schattenFarbe: 0xf0c69c, kontur: 2.5 });
  voegel(ort, ort.schicht(4, 0.2), { n: 5, y0: 1280, y1: 1760, groesse: 25, v: 64, kontur: 2, seed: 12, farbe: 0xfffaf0 });
  const s6 = ort.schicht(6, 0.22);
  meer(ort, s6, X0 - 400, X1 + 400, HY, 560, { baender: [[HY - 56, 7, 120], [HY - 120, 10, 160], [HY - 196, 14, 210], [HY - 290, 18, 280], [HY - 410, 24, 340]], tief: 330, n: 56, breit: 60 });
  const mi = s6.maler({ kontur: 2, dunst: [0xfbe7c2, 0.45] });
  mi.teil([[-330, HY - 2], [-270, HY + 30], [-190, HY + 62], [-110, HY + 44], [-30, HY + 70], [60, HY + 30], [120, HY - 2]], 0x7fa08a, { kontur: 2, glatt: 1 });
  mi.teil([[1040, HY - 2], [1110, HY + 40], [1220, HY + 84], [1330, HY + 58], [1450, HY + 96], [1590, HY + 40], [1680, HY - 2]], 0x7fa08a, { kontur: 2, glatt: 1 });

  // ---------------------------------------------------------------- Strandbogen mit Brandung, Hang (Parallaxe 0,55)
  const s14 = ort.schicht(14, 0.55), m14 = s14.maler({ kontur: 2.5, dunst: DU });
  const ufer = glattOffen([[-560, 430], [-520, 520], [-440, 604], [-300, 668], [-100, 704], [150, 700], [420, 672], [680, 646], [900, 640]], 3);
  const fnH = (x) => 636 + 600 * sm((x - 560) / 2100) + 16 * Math.sin(x * 0.004);                               // Hang rechts hinter der Hütte (kommt hinter dem Sand hervor)
  huegel(m14, fnH, 540, X1 + 900, -400, 0x8fb674, { kontur: 2.5 });
  grasKante(m14, fnH, 700, X1 + 900, 0x7ca862, { h: 22, schritt: 14, seed: 4, kontur: 2 });
  for (const [x, h, sd] of [[1790, 300, 3], [2060, 380, 5], [2330, 330, 8], [2620, 400, 2]]) baum(m14, x, fnH(x) - 8, h, 0x5f9a55, { seed: sd, kontur: 2.5 });
  m14.teil([...ufer, [900, -400], [-560, -400]], SAND, { kontur: 2.5 });
  m14.linie(ufer.map(([x, y]) => [x + 4, y - 16]), 22, 0xd9c090);                                                // nasser Sand
  const mf = s14.maler({ kontur: 0 });                                                                           // Brandung: Schaumband läuft auf den Sand und zurück
  mf.wiege((x) => [-10, 16, x * 0.011, 0.95]);
  mf.linie(ufer.map(([x, y], i) => [x - 4, y + 14 + 5 * Math.sin(i * 0.9)]), 15, 0xfffaf0);
  mf.wiege((x) => [-8, 12, x * 0.011 + 1.4, 0.95]);
  mf.linie(ufer.map(([x, y], i) => [x - 14, y + 44 + 6 * Math.sin(i * 0.7 + 2)]), 6, 0xfffaf0, { alpha: 0.85 });
  mf.wiege((x) => [-5, 8, x * 0.011 + 2.6, 0.95]);
  mf.linie(ufer.map(([x, y], i) => [x - 22, y + 74 + 6 * Math.sin(i * 0.8 + 4)]), 4, 0xfffaf0, { alpha: 0.7 });
  mf.wiege(null);

  // ---------------------------------------------------------------- Spielebene: Wasser links, Sand, Wiese, Pfad
  const s24 = ort.schicht(24, 1), mwa = s24.maler({ kontur: 2.5, konturFarbe: dunkler(MEER, 0.4) });
  [[474, 10, 170], [336, 14, 220], [176, 18, 270], [-20, 22, 320]].forEach(([y, amp, len], i, a) => wellen(mwa, X0 - 300, -300, y, mische(MEER, 0x4a94a4, 0.3 + 0.12 * i), { amp, len, yU: i === a.length - 1 ? -1200 : a[i + 1][0] - 40, schaum: 0xfdf6e4, phase: i * 1.3, versatz: i * 53, seed: 20 + i }));
  const mb = s24.maler({ kontur: 3 });
  const fnS = (x) => 548 + 8 * Math.sin(x * 0.006), kante = glattOffen([[-720, -1200], [-640, -400], [-540, 100], [-480, 400], [-452, fnS(-452)]], 3);
  const sand = [...kante]; for (let x = -430; x <= 260; x += 30) sand.push([x, fnS(x)]); sand.push([260, -1200]);
  mb.flach(sand, SAND);                                                                                          // ohne Kontur: geht oben weich in den Strandbogen über
  mb.linie(kante.map(([x, y]) => [x + 30 + 12 * Math.sin(y * 0.011), y]), 46, 0xd9c090);                         // nasser Sand
  for (let i = 0; i < 40; i++) { const x = -640 + rz() * 720, y = -300 + rz() * 800; if (x > -520 + (400 - y) * 0.16) mb.linie([[x, y], [x + 16 + rz() * 24, y + 2]], 2.5, 0xd9c090); }
  const fnW = (x) => 598 + 12 * Math.sin(x * 0.0042 + 1) + Math.max(0, x - 700) * 0.02;
  const wiese = [[-330, -1200], [-262, -300], [-196, 180], [-150, 470], [-104, fnW(-104)]]; for (let x = -80; x <= X1 + 240; x += 40) wiese.push([x, fnW(x)]); wiese.push([X1 + 240, -1200]);
  mb.teil(wiese, WIESE, { kontur: 3 });
  mb.flach([[-150, 470], [-104, fnW(-104)], [X1 + 240, fnW(X1 + 240)], [X1 + 240, 500]], heller(WIESE, 0.14), { alpha: 0.4 });   // heller Streifen hinten (Morgenlicht)
  grasKante(mb, fnW, -104, X1 + 240, mische(WIESE, GR.h, 0.35), { h: 34, schritt: 16, seed: 9, kontur: 2.5 });
  weg(mb, [[1342, 404], [1296, 352], [1050, 318], [640, 296], [240, 300], [-90, 322], [-176, 334]], 96, 74, 0xdcc698, { kontur: 2.5, konturFarbe: mische(WIESE, GR.s, 0.5), schatten: false });
  for (let i = 0; i < 90; i++) {                                                                                 // Grasstriche und kleine Wiesenblumen
    const x = -160 + rz() * (X1 + 300), y = -500 + rz() * 1040, im = Math.abs(y - (300 + (x > 1040 ? (x - 1040) * 0.3 : 0))) < 70 && x < 1420;
    if (x < -150 + (500 - y) * 0.12 || im) continue;
    if (i % 5) mb.linie([[x - 9, y + 12], [x, y], [x + 9, y + 14]], 2.5, mische(WIESE, GR.s, 0.4));
    else { mb.linie([[x - 9, y + 10], [x, y], [x + 10, y + 12]], 2.5, GR.s); mb.linie([[x, y], [x + 1, y + 24]], 2.5, GR.s); mb.kreis(x + 1, y + 28, 8, i % 2 ? 0xfffaf0 : 0xf3c93c, { kontur: 2, n: 10 }); mb.kreis(x + 1, y + 28, 3, i % 2 ? 0xf3c93c : 0xe8a02c, { kontur: 0, n: 8 }); }
  }
  const mfs = s24.maler({ kontur: 0 });                                                                          // Schaumkante am nahen Ufer
  mfs.wiege((x, y) => [18, 0, y * 0.006, 0.9]); mfs.linie(kante.map(([x, y]) => [x - 6 + 12 * Math.sin(y * 0.011), y]), [30, 18], 0xfffaf0);
  mfs.wiege((x, y) => [13, 0, y * 0.006 + 1.5, 0.9]); mfs.linie(kante.map(([x, y]) => [x - 52 + 16 * Math.sin(y * 0.014 + 2), y]), [9, 5], 0xfffaf0, { alpha: 0.8 }); mfs.wiege(null);
  const mst24 = s24.maler({ kontur: 3 });                                                                        // Steine an der Ecke, wo das nahe Ufer auf den Strandbogen trifft
  for (const [x, y, w, h] of [[-476, 508, 150, 84], [-386, 540, 92, 50], [-560, 470, 80, 40]]) stein(mst24, x, y, w, h, 0xa8a296, { kontur: 3 });
  bueschel(mst24, -262, 556, 52, mische(WIESE, GR.h, 0.5), { kontur: 2.5 });

  // ---------------------------------------------------------------- Hütte mit Schilfdach, Kamin, Fenster, Tür
  // Die Hütte ist in ihren eigenen Maßen gezeichnet (x 880 … 1640) und hängt an einem Knoten mit Maßstab HS = 1,25.
  // Fester Punkt ist die linke untere Ecke (880, 400). hw(x, y) rechnet einen Punkt der Zeichnung in die Welt um.
  // In der Welt: Wand x 880 … 1830, Traufe y 1350, First y 1925, Tür x 1155 … 1530 bis y 1262 (862 hoch: höher als jede Figur im Film-Maßstab).
  const HS = 1.25, hw = (x, y) => [880 + (x - 880) * HS, 400 + (y - 400) * HS];
  const s26 = ort.schicht(26, 1), kh = s26.knoten(); kh.scale.set(HS, HS, 1); kh.position.set(880 * (1 - HS), 400 * (1 - HS), 0); s26.haengeAn(kh);
  const mh = s26.maler({ kontur: 4 }), HX0 = 880, HX1 = 1640, TR = 1160, FI = 1620, WA = 0xb08a62, WAS = 0x7c5c3c;
  mh.flach(ellipse(1260, 398, 470, 22, 0, 30), 0x2a2a1c, { alpha: 0.22 });
  mh.rechteck(1404, FI - 120, 86, 300, 0x9a9488, { kontur: 4, schatten: 7 });                                    // Kamin aus Stein (hinter dem Dach)
  for (let y = FI - 80; y < FI + 170; y += 42) { mh.linie([[1404, y], [1490, y]], 2.5, 0x6a665e); mh.linie([[1432 + ((y / 42) % 2) * 26, y], [1432 + ((y / 42) % 2) * 26, y + 42]], 2.5, 0x6a665e); }
  mh.rechteck(1394, FI + 172, 106, 22, 0x7c786e, { kontur: 4 });
  mh.rechteck(HX0, 400, HX1 - HX0, TR - 400, WA, { kontur: 4, schatten: 10, schattenFarbe: WAS });               // Wand aus senkrechten Brettern
  for (let x = HX0 + 58; x < HX1; x += 58) mh.linie([[x, 474], [x, TR]], 3, WAS);
  for (let i = 0; i < 12; i++) { const x = HX0 + 20 + rz() * 720, y = 520 + rz() * 560; mh.linie([[x, y], [x + 2, y + 50 + rz() * 60]], 2, WAS, { alpha: 0.7 }); }
  mh.flach(R(HX0, TR - 150, HX1, TR), 0x3a2a1c, { alpha: 0.28 }); mh.flach(R(HX0, TR - 250, HX1, TR - 150), 0x3a2a1c, { alpha: 0.12 });   // Schatten unter der Traufe
  for (const x of [HX0, HX1 - 34]) mh.rechteck(x, 400, 34, TR - 400, 0x8f6a46, { kontur: 4, schatten: 5 });
  mh.rechteck(HX0 - 12, 400, HX1 - HX0 + 24, 74, 0x9a9488, { kontur: 4, schatten: 6 });                           // Sockel aus Feldsteinen
  for (let x = HX0 + 40 + rz() * 30; x < HX1; x += 70 + rz() * 50) mh.linie([[x, 404], [x + 6, 470]], 3, 0x6a665e); mh.linie([[HX0 - 8, 438], [HX1 + 8, 440]], 3, 0x6a665e);
  // Tür
  const DX0 = 1100, DX1 = 1400, DY1 = 1090;
  mh.rechteck(DX0 - 30, 400, DX1 - DX0 + 60, DY1 - 400 + 36, 0x6a4a30, { kontur: 4, schatten: 6 });
  mh.rechteck(DX0, 414, DX1 - DX0, DY1 - 414, 0x8a6240, { kontur: 3.5, schatten: 8 });
  for (let x = DX0 + 60; x < DX1; x += 60) mh.linie([[x, 420], [x, DY1 - 4]], 3, HO.s);
  for (const y of [560, 940]) { mh.rechteck(DX0, y, DX1 - DX0, 28, 0x3a3a44, { kontur: 3 }); for (let x = DX0 + 24; x < DX1; x += 63) mh.kreis(x, y + 14, 4.5, 0x8a8e98, { kontur: 0, n: 8 }); }
  mh.kreis(DX0 + 50, 760, 20, 0x3a3a44, { kontur: 3, n: 16 }); mh.kreis(DX0 + 50, 760, 10, 0x8a6240, { kontur: 2, n: 12 });
  mh.teil([[DX0 - 60, 384], [DX1 + 34, 384], [DX1 + 20, 416], [DX0 - 44, 416]], 0xa8a296, { kontur: 4, schatten: 5 });   // Trittstein
  // Fenster links von der Tür
  const WX0 = 922, WX1 = 1062, WY0 = 770, WY1 = 1010;
  mh.rechteck(WX0 - 16, WY0 - 16, WX1 - WX0 + 32, WY1 - WY0 + 32, 0x6a4a30, { kontur: 4, schatten: 5 }); mh.rechteck(WX0, WY0, WX1 - WX0, WY1 - WY0, 0x4a3524, { kontur: 3 });
  mh.flach(R(WX0 + 4, WY0 + 4, WX1 - 4, WY0 + 70), 0xffd9a0, { alpha: 0.3 });
  mh.rechteck(WX0 - 30, WY0 - 38, WX1 - WX0 + 60, 24, 0x8f6a46, { kontur: 4, schatten: 4 });
  mh.linie([[(WX0 + WX1) / 2, WY0], [(WX0 + WX1) / 2, WY1]], 9, kf); mh.linie([[(WX0 + WX1) / 2, WY0], [(WX0 + WX1) / 2, WY1]], 4, 0x6a4a30);
  const mvh = s26.maler({ kontur: 3 }); mvh.wiege((x, y) => { const k = klemme((WY1 - y) / 230); return [7 * k * k, 0, y * 0.02, 1.6]; });
  mvh.teil(stoffBand((y) => WX0 + 4, (y) => WX0 + 52 + 10 * Math.sin(y * 0.03), WY1 - 4, WY0 + 26, 8, 0), ST.h, { kontur: 3, schatten: 5, schattenFarbe: ST.s, schraffur: false });
  mvh.wiege(null);
  mvh.teil([[WX0 + 78, WY0 - 14], [WX0 + 122, WY0 - 14], [WX0 + 116, WY0 + 26], [WX0 + 84, WY0 + 26]], 0xb9744a, { kontur: 3, schatten: 4, schattenFarbe: 0x7c4a2c });   // Blumentopf auf der Fensterbank
  const mtb = s26.maler({ kontur: 2, ohneTon: true }); mvh.linie([[WX0 + 100, WY0 + 26], [WX0 + 104, WY0 + 70]], 4, GR.s); blatt(mvh, WX0 + 102, WY0 + 44, 34, 0.5); blatt(mvh, WX0 + 102, WY0 + 40, 30, 2.7); bluete(mtb, WX0 + 104, WY0 + 84, 26, 0.6);
  mh.kreis(DX1 + 62, 960, 24, 0xe8b84a, { kontur: 3.5, n: 14, schatten: 4 }); mh.rechteck(DX1 + 46, 984, 32, 12, 0x3a3a44, { kontur: 3 }); mh.linie([[DX1 + 62, 996], [DX1 + 62, 1040], [DX1 + 36, 1040]], 5, 0x3a3a44);   // Laterne (aus, es ist Morgen)
  // Schilfdach
  const md = s26.maler({ kontur: 5 }), EX0 = 796, EX1 = 1724, RX0 = 1000, RX1 = 1520;
  const traufe = []; for (let x = EX1, i = 0; x >= EX0; x -= 29, i++) traufe.push([x, TR - (i % 2 ? 30 : 6) - 8 * rz()]);
  md.teil([[EX0, TR + 30], [RX0, FI], [RX1, FI], [EX1, TR + 30], ...traufe], SCHILF.h, { kontur: 5, konturFarbe: SCHILF.l, schatten: 16, schattenFarbe: SCHILF.s });
  for (let k = 0; k < 8; k++) {                                                                                   // Lagen aus Schilf: kurze Striche in Reihen
    const u = (k + 0.5) / 8, y = TR + 30 + (FI - TR - 30) * u, a = EX0 + (RX0 - EX0) * u + 14, c = EX1 + (RX1 - EX1) * u - 14;
    const pl = []; for (let x = a, i = 0; x <= c; x += 26, i++) pl.push([x, y + (i % 2 ? -9 : 5)]);
    md.linie(pl, 3.5, k % 2 ? SCHILF.s : SCHILF.r);
    for (let x = a + 10; x < c; x += 34 + rz() * 30) md.linie([[x, y - 8], [x + (x - 1260) * 0.012, y - 38 - rz() * 20]], 2.5, rz() > 0.5 ? SCHILF.l : SCHILF.g, { alpha: 0.8 });
  }
  md.flach([[EX0 + 8, TR + 30], [RX0 + 4, FI - 6], [RX0 + 60, FI - 6], [EX0 + 100, TR + 30]], SCHILF.g, { alpha: 0.4 });      // Licht auf der linken Dachkante
  md.teil([[EX0 + 4, TR + 30], [EX1 - 4, TR + 30], [EX1 - 10, TR - 4], [EX0 + 10, TR - 4]], SCHILF.s, { kontur: 0 }); md.linie([[EX0 + 4, TR + 30], [EX1 - 4, TR + 30]], 4, SCHILF.l);
  md.teil([[RX0 - 26, FI - 36], [RX1 + 26, FI - 36], [RX1 + 14, FI + 34], [RX0 - 14, FI + 34]], SCHILF.r, { kontur: 5, konturFarbe: SCHILF.l, glatt: 1, schatten: 8, schattenFarbe: SCHILF.s });   // First
  for (let x = RX0 + 40; x < RX1; x += 110) { md.linie([[x - 26, FI - 44], [x + 26, FI + 62]], 12, SCHILF.l); md.linie([[x - 26, FI - 44], [x + 26, FI + 62]], 6, 0x8f6a46); md.linie([[x + 26, FI - 44], [x - 26, FI + 62]], 12, SCHILF.l); md.linie([[x + 26, FI - 44], [x - 26, FI + 62]], 6, 0x8f6a46); }
  s26.haengeAn(null);
  rauch(ort, ort.schicht(27, 1), ...hw(1447, FI + 196), { n: 6, hoehe: 430, dauer: 7, drift: 130, farbe: 0xf6efe2, groesse: 1.7, kontur: 2.5 });

  // ---------------------------------------------------------------- vor der Hütte: Bank, Eimer, Gras, Steine
  const s30 = ort.schicht(30, 1), m30 = s30.maler({ kontur: 3.5 }), BX = 1685, BS = 580;                          // Bank rechts neben der Tür: Sitzfläche 180 über dem Boden, 210 breit
  m30.flach(ellipse(BX, 398, 130, 12, 0, 20), 0x2a2a1c, { alpha: 0.22 });
  for (const dx of [-84, 84]) m30.rechteck(BX + dx - 11, 398, 22, BS - 414, 0x6a4a30, { kontur: 3.5, schatten: 3 });
  m30.linie([[BX - 84, 470], [BX + 84, 470]], 17, kf); m30.linie([[BX - 84, 470], [BX + 84, 470]], 10, 0x6a4a30);        // Querholz
  m30.teil([[BX - 105, BS - 16], [BX + 105, BS - 16], [BX + 96, BS + 20], [BX - 96, BS + 20]], 0xa57c52, { kontur: 3.5 }); m30.rechteck(BX - 105, BS - 34, 210, 20, 0x8f6a46, { kontur: 3.5, schatten: 3 });   // Sitzfläche mit sichtbarer Oberseite
  const EX = 1852;                                                                                               // Eimer rechts neben der Hütte
  m30.teil([[EX + 10, 396], [EX + 78, 396], [EX + 88, 470], [EX, 470]], 0x8f6a46, { kontur: 3.5, schatten: 6 }); for (const y of [414, 452]) m30.linie([[EX + 4, y], [EX + 84, y]], 5, 0x3a3a44);
  m30.linie([[EX + 2, 470], [EX + 18, 520], [EX + 70, 520], [EX + 86, 470]], 4, 0x3a3a44);
  for (const [x, w, h] of [[840, 70, 40], [1996, 96, 52], [1010, 46, 26]]) stein(m30, x, 392, w, h, 0xa8a296, { kontur: 3 });
  for (const [x, y, h] of [[872, 398, 62], [1044, 396, 50], [1112, 398, 58], [1822, 396, 70], [1930, 392, 54], [760, 404, 56], [2060, 398, 64], [520, 452, 50], [-30, 470, 56], [2250, 420, 60]]) bueschel(m30, x, y, h, mische(WIESE, GR.h, 0.5), { kontur: 2.5 });

  // ---------------------------------------------------------------- Blütensträucher
  const s32 = ort.schicht(32, 1);
  strauch(ort, s32, 2130, 446, 720, 520, { seed: 14, n: 8, gr: 40 });
  strauch(ort, s32, 780, 430, 330, 250, { seed: 6, n: 4, gr: 24 });
  // Großer Strauch: Blüten als Kranz. Hinter Kopf und Schultern der Figur am Anker strauch (x 120 … 380, y 880 … 1150) bleibt das Laub ruhig.
  strauch(ort, s32, 250, 446, 1000, 740, { seed: 3, n: 0, blueten: [[220, 454, 78, 0.5], [-290, 560, 56, 1.9], [-240, 770, 60, 2.6], [-200, 400, 50, 0.2], [-130, 900, 52, 1.2], [-320, 690, 42, 0.8], [-20, 930, 58, 2.2], [130, 870, 54, 0.1], [280, 670, 56, 1.5], [215, 790, 48, 2.9], [300, 520, 40, 0.9]] });

  // ---------------------------------------------------------------- Vordergrund: Blütenzweig oben links, Gras unten, Blütenblätter
  const s84 = ort.schicht(84, 1.12);
  zweig(ort, s84, -940, 2960, [[0, 0], [400, -640], [790, -1050], [1080, -1210], [1290, -1260]], { dick: 40, blatt: 120, ab: 0.16, schritt: 1, seed: 15, amp: 0.012, phase: 0.9, blueten: [[0.74, 62, 0.6, 30, -52], [0.9, 70, 1.8, -24, 46], [1, 60, 2.9, 30, -36]] });
  const mg = s84.maler({ kontur: 3 });
  grasKante(mg, (x) => 6 + 26 * Math.sin(x * 0.009), X0 - 400, X1 + 400, mische(WIESE, GR.s, 0.45), { h: 92, schritt: 28, tief: 1400, seed: 12, kontur: 3, amp: 16 });
  const rg = zufall(41), GV = mische(WIESE, GR.s, 0.45);                                                         // der Grasblock darunter: hellere Halme und Blumen (nur bei tiefer Kamera zu sehen)
  for (let i = 0; i < 150; i++) {
    const x = X0 - 300 + rg() * (X1 - X0 + 600), y = -40 - rg() * 760, h = 44 + rg() * 40;
    mg.wiege(wind(y, h, 9, { phase: x * 0.008, freq: 1.4 }));
    if (i % 6) { const hex = i % 2 ? heller(GV, 0.14) : dunkler(GV, 0.16); mg.linie([[x - 14, y], [x - 8, y + h * 0.7]], [6, 1.5], hex); mg.linie([[x, y], [x + 2, y + h]], [7, 1.5], hex); mg.linie([[x + 14, y], [x + 11, y + h * 0.6]], [6, 1.5], hex); }
    else { mg.linie([[x, y], [x + 2, y + h]], 3, GR.l); mg.kreis(x + 2, y + h + 6, 11, i % 12 ? 0xfffaf0 : BL.g, { kontur: 2.5, n: 10 }); mg.kreis(x + 2, y + h + 6, 4, 0xf3c93c, { kontur: 0, n: 8 }); }
  }
  mg.wiege(null);
  treiben(ort, ort.schicht(86, 1.1), { n: 8, farben: [BL.h, BL.r, BL.g, BL.h], bereich: [-800, 300, 2000, 1900], v: 70, fall: 30, groesse: 26, seed: 6 });

  return ort.fertig({
    mitte: [540, 400], huette: [Math.round(hw((DX0 + DX1) / 2, 400)[0]), 400], strauch: [250, 400], bluete_nah: [470, 900], gestirn: [560, 1300], strand: [-400, 370], horizont: [540, HY],
    bank: [BX, BS], kamin: hw(1447, FI + 180).map(Math.round), fenster: hw((WX0 + WX1) / 2, (WY0 + WY1) / 2).map(Math.round),
  }, { teil: 'aussen', ton: TON });
}

export function baue(b, opt = {}) {
  return opt.teil === 'aussen' ? baueAussen(b, opt) : baueZimmer(b, opt);
}
