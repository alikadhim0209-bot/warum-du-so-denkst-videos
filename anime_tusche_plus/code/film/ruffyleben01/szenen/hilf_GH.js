// hilf_GH.js – Hilfsbausteine für die Abschnitte G und H (ruffyleben01): Hammer, Fackel, Kugeln, Stein, Seezug,
// maskierte Silhouetten (CP9), Trümmer-/Bretterflug, Schiffe und Mengen auf die Bühne. Alles deterministisch aus t.
import * as THREE from 'three';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { klemme, mische, ease, anteil, zufall } from '../motor/zeit.js';
import { gruppe as gruppe0, setzeEbene } from './hilf_plus.js';

/** Gruppe auf einer Ebene; tief(g) gibt später hinzugefügten inneren Gruppen dieselbe Ebene (sonst malt three.js sie ganz hinten, hinter dem Ort). */
const gruppe = (b, ebene) => { const g = gruppe0(b, ebene); g.userData.ebene = ebene; return g; };
const tief = (g) => { g.traverse((o) => { if (o.isGroup && o !== g) o.renderOrder = g.userData.ebene; }); return g; };

/** Hammer mit Griff im Ursprung, Kopf nach −y (für halten()). */
export function hammerDing(b, ebene) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, [[-7, 46], [7, 46], [6, -120], [-6, -120]], 0x8a5a30, { ordnung: 0, kontur: 0.7 }));
  g.add(form(b.stil, [[-38, -112], [38, -112], [38, -166], [-38, -166]], 0x6a7078, { ordnung: 1, kontur: 0.8 }));
  g.add(form(b.stil, [[-38, -112], [-26, -112], [-26, -166], [-38, -166]], 0x9aa2ac, { ordnung: 2, kontur: 0 }));
  return g;
}
/** Fackel (Griff im Ursprung, Flamme nach −y). flamme(t) lässt sie flackern. */
export function fackelDing(b, ebene) {
  const g = gruppe(b, ebene), fl = new THREE.Group(); g.add(fl);
  g.add(form(b.stil, [[-6, 40], [6, 40], [8, -110], [-8, -110]], 0x7a5230, { ordnung: 0, kontur: 0.7 }));
  g.add(form(b.stil, [[-14, -100], [14, -100], [18, -140], [-18, -140]], 0x3a2a20, { ordnung: 1, kontur: 0.7 }));
  fl.add(form(b.stil, [[-26, -136], [26, -136], [34, -190], [8, -250], [0, -300], [-10, -246], [-34, -190]], 0xf08a2a, { ordnung: 2, kontur: 0.8 }));
  fl.add(form(b.stil, [[-14, -138], [14, -138], [18, -180], [0, -228], [-16, -182]], 0xffd24a, { ordnung: 3, kontur: 0 }));
  tief(g);
  return { gruppe: g, flamme(t) { fl.scale.set(1 + 0.08 * Math.sin(t * 17), 1 + 0.12 * Math.sin(t * 23 + 1), 1); fl.rotation.z = 0.06 * Math.sin(t * 9); } };
}
/** Flache Kugel/Stern, per setze(x, y, s, sichtbar) bewegt. */
export function kugel(b, ebene, farbe = 0xf08a2a, r = 20, kern = 0xffe08a) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, ellipse(0, 0, r, r, 0, 18), farbe, { ordnung: 0, kontur: 0.8 }));
  g.add(form(b.stil, ellipse(0, 0, r * 0.5, r * 0.5, 0, 14), kern, { ordnung: 1, kontur: 0 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, s = 1, an = true) { g.visible = an && s > 0.01; g.position.set(x, y, 0); g.scale.setScalar(s); } };
}
/** Kleiner Stein. */
export function steinDing(b, ebene, r = 16) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, [[-r, 0], [-r * 0.7, r * 0.8], [r * 0.3, r], [r, r * 0.3], [r * 0.8, -r * 0.3], [-r * 0.2, -r * 0.5]], 0x8a8780, { ordnung: 0, kontur: 0.8 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, rot = 0, an = true) { g.visible = an; g.position.set(x, y, 0); g.rotation.z = rot; } };
}
/**
 * Maskierte Silhouette (CP9 / Spandam): dunkler Umhang, runder Kopf mit heller Maske. setze(x, y, s, t, { arm: 0…1 (Arm vor), huete: true }).
 * Steht auf dem Boden (y = Fußpunkt), Höhe ≈ 640 · s.
 */
export function maskierter(b, ebene, { mantel = 0x1c1e2a, maske = 0xcfc9ba, huete = false, pelz = false } = {}) {
  const g = gruppe(b, ebene), k = new THREE.Group(), arm = new THREE.Group(); g.add(k); k.add(arm);
  k.add(form(b.stil, [[-64, 0], [64, 0], [80, 130], [70, 330], [104, 452], [60, 496], [-60, 496], [-104, 452], [-70, 330], [-80, 130]], mantel, { ordnung: 0, kontur: 1 }));   // Umhang mit Schultern
  k.add(form(b.stil, [[-10, 470], [10, 470], [6, 60], [-6, 60]], 0x2c2f40, { ordnung: 0.6, kontur: 0 }));                                  // Knopfleiste
  k.add(form(b.stil, [[-28, 0], [-6, 0], [-8, 40], [-30, 40]], 0x0e0f16, { ordnung: 1, kontur: 0.6 }));
  k.add(form(b.stil, [[6, 0], [28, 0], [30, 40], [8, 40]], 0x0e0f16, { ordnung: 1, kontur: 0.6 }));
  k.add(form(b.stil, [[-100, 452], [-66, 470], [-78, 250], [-104, 240]], mantel, { ordnung: 1.2, kontur: 0.8 }));                          // linker Arm hängt
  k.add(form(b.stil, ellipse(-90, 232, 15, 17, 0, 12), 0x14151c, { ordnung: 1.3, kontur: 0.7 }));
  k.add(form(b.stil, ellipse(0, 548, 54, 64, 0, 22), huete ? 0x2a2c3c : 0x14151c, { ordnung: 2, kontur: 1 }));                             // Kapuze / Kopf
  k.add(form(b.stil, [[-30, 574], [30, 574], [36, 536], [22, 500], [0, 486], [-22, 500], [-36, 536]], maske, { ordnung: 3, kontur: 0.8 })); // schmale Maske
  k.add(form(b.stil, [[-25, 548], [-7, 544], [-7, 536], [-25, 538]], 0x16131a, { ordnung: 4, kontur: 0 }));
  k.add(form(b.stil, [[25, 548], [7, 544], [7, 536], [25, 538]], 0x16131a, { ordnung: 4, kontur: 0 }));
  k.add(form(b.stil, [[-3, 532], [3, 532], [0, 508]], 0xa8a294, { ordnung: 4, kontur: 0 }));
  if (huete) { k.add(form(b.stil, [[-92, 590], [92, 590], [86, 606], [-86, 606]], 0x14151c, { ordnung: 5, kontur: 0.9 })); k.add(form(b.stil, [[-52, 606], [52, 606], [46, 668], [-46, 668]], 0x14151c, { ordnung: 5.2, kontur: 0.9 })); }
  if (pelz) k.add(form(b.stil, [[-96, 430], [96, 430], [110, 470], [60, 500], [-60, 500], [-110, 470]], 0xe8e2d2, { ordnung: 1.5, kontur: 1 }));
  arm.position.set(84, 450, 0);
  arm.add(form(b.stil, [[-16, 8], [16, 8], [15, -190], [-15, -190]], mantel, { ordnung: 6, kontur: 0.8 }));
  arm.add(form(b.stil, ellipse(0, -204, 16, 18, 0, 12), 0x14151c, { ordnung: 7, kontur: 0.7 }));
  tief(g);
  return { gruppe: g, setze(x, y, s = 0.6, t = 0, { arm: a = 0, spiegel = 1 } = {}) {
    g.position.set(x, y, 0); g.scale.set(s * spiegel, s, 1);
    k.rotation.z = 0.02 * Math.sin(t * 1.3); k.position.y = 4 * Math.abs(Math.sin(t * 1.7));
    arm.rotation.z = mische(0.1, -1.75, ease(a)); } };
}
/**
 * Brocken/Bretter (Zaun, Tor, Rumpf …): n Teile fliegen ab t0 von (x, y) ballistisch weg und bleiben liegen.
 * opt: breite (Streuung x), hoch (Anfangsschub), farbe | [farben], groesse, dauer, seed, richtung (±1), boden (Liegehöhe).
 */
export function brocken(b, { n = 10, t0 = 0, x = 540, y = 400, breite = 300, hoch = 700, farbe = 0xb08850, groesse = 36, seed = 1, richtung = 1, boden = null, ebene = 78 } = {}) {
  const g = gruppe(b, ebene), farben = Array.isArray(farbe) ? farbe : [farbe], teile = [];
  for (let i = 0; i < n; i++) {
    const w = groesse * (0.7 + 1.6 * zufall(seed, i)), h = groesse * (0.3 + 0.35 * zufall(seed, i + 40)), o = form(b.stil, [[-w, -h], [w, -h * 0.8], [w * 0.9, h], [-w * 0.8, h * 0.9]], farben[i % farben.length], { ordnung: i, kontur: 0.7 });
    g.add(o); teile.push(o);
  }
  g.visible = false;
  return { gruppe: g, zeichne(t) {
    const u = t - t0; g.visible = u > 0;
    if (u <= 0) return;
    teile.forEach((o, i) => {
      const vx = richtung * (breite * (0.25 + zufall(seed, i + 7))) , vy = hoch * (0.35 + 0.65 * zufall(seed, i + 13)), G = 1500;
      const gnd = (boden ?? y - 20) + 14 * (i % 3);
      let py = y + vy * u - 0.5 * G * u * u; const px = x + vx * Math.min(u, 1.6) * (zufall(seed, i + 3) > 0.5 ? 1 : -0.6);
      const am = py <= gnd; if (am) py = gnd;
      o.position.set(px, py, 0); o.rotation.z = am ? (zufall(seed, i + 21) - 0.5) * 0.6 : u * (zufall(seed, i + 17) - 0.5) * 14;
    });
  } };
}
/** Seezug: Lok + Wagen, ohne Gesicht, mit drehenden Rädern. setze(x, y, s, t, tempo). Fahrtrichtung nach RECHTS. */
export function seezug(b, ebene, { wagen = 2 } = {}) {
  const g = gruppe(b, ebene), raeder = [], rauch = [];
  const rad = (x, r) => { const q = new THREE.Group(); q.position.set(x, r + 4, 0); q.add(form(b.stil, ellipse(0, 0, r, r, 0, 20), 0x2a2e38, { ordnung: 30, kontur: 0.8 })); q.add(form(b.stil, ellipse(0, 0, r * 0.35, r * 0.35, 0, 12), 0xc8ccd4, { ordnung: 31, kontur: 0.4 })); q.add(form(b.stil, [[-r * 0.9, -4], [r * 0.9, -4], [r * 0.9, 4], [-r * 0.9, 4]], 0x9aa0aa, { ordnung: 31, kontur: 0.3 })); g.add(q); raeder.push(q); };
  // Lok (Bug rechts)
  g.add(form(b.stil, [[-260, 60], [260, 60], [260, 230], [210, 250], [-260, 250]], 0x2f7a8a, { ordnung: 10, kontur: 1 }));
  g.add(form(b.stil, [[-260, 250], [-60, 250], [-60, 360], [-260, 360]], 0x2a6a78, { ordnung: 11, kontur: 1 }));
  g.add(form(b.stil, [[-280, 360], [-40, 360], [-60, 392], [-260, 392]], 0xb83a2e, { ordnung: 12, kontur: 1 }));
  g.add(form(b.stil, [[-230, 276], [-90, 276], [-90, 340], [-230, 340]], 0xcfe8f0, { ordnung: 12, kontur: 0.7 }));
  g.add(form(b.stil, [[90, 250], [150, 250], [140, 330], [100, 330]], 0x30343e, { ordnung: 11, kontur: 1 }));
  g.add(form(b.stil, [[82, 330], [158, 330], [146, 366], [94, 366]], 0x30343e, { ordnung: 12, kontur: 0.8 }));
  g.add(form(b.stil, [[262, 120], [330, 100], [330, 70], [262, 70]], 0xd8d2b8, { ordnung: 11, kontur: 0.8 }));
  g.add(form(b.stil, ellipse(236, 190, 18, 18, 0, 12), 0xf6e8a0, { ordnung: 12, kontur: 0.6 }));
  for (const x of [-170, -60, 70, 190]) rad(x, 52);
  for (let i = 0; i < wagen; i++) {
    const x0 = -300 - (i + 1) * 520 + 60;
    g.add(form(b.stil, [[x0, 60], [x0 + 470, 60], [x0 + 470, 270], [x0, 270]], i % 2 ? 0x3a6aa8 : 0x2f7a8a, { ordnung: 10, kontur: 1 }));
    g.add(form(b.stil, [[x0 - 6, 270], [x0 + 476, 270], [x0 + 460, 300], [x0 + 10, 300]], 0xe8e2d0, { ordnung: 11, kontur: 0.9 }));
    for (let k = 0; k < 4; k++) g.add(form(b.stil, [[x0 + 30 + k * 108, 150], [x0 + 110 + k * 108, 150], [x0 + 110 + k * 108, 236], [x0 + 30 + k * 108, 236]], 0xcfe8f0, { ordnung: 12, kontur: 0.7 }));
    g.add(form(b.stil, [[x0 + 470, 100], [x0 + 520, 100], [x0 + 520, 90], [x0 + 470, 90]], 0x555a64, { ordnung: 9, kontur: 0.6 }));
    rad(x0 + 90, 44); rad(x0 + 380, 44);
  }
  g.visible = false; tief(g);
  return { gruppe: g, setze(x, y, s, t, tempo = 8, an = true) {
    g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s);
    for (const q of raeder) q.rotation.z = -t * tempo; g.rotation.z = 0.004 * Math.sin(t * 13);
  } };
}
/** Schiff/Ding aus dinge_plus/schiffe_plus (Hülle mit wurzel) auf die Bühne. */
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) {
  const s = erstelle(b.stil, { x, y, massstab, ...mehr });
  b.ebene(s.wurzel, ebene); setzeEbene(s, ebene);
  Object.assign(s.zustand, zustand); s.aktualisiere();
  s.ebene = ebene;
  return s;
}
/** Menge (Marine …) auf die Bühne; je Bild m.zeichne(t, { marsch, … }). */
export function mengeStell(b, erstelle, { ebene = 36, ...o } = {}) {
  const m = erstelle(b.stil, o);
  b.ebene(m.wurzel, ebene);
  return { m, wurzel: m.wurzel, zeichne(t, z = {}) { Object.assign(m.zustand, z, { t }); m.aktualisiere(); } };
}
/** Weiche Wellen-Zahl: 0…1…0 */
export const puls = (t, t0, t1) => { const u = anteil(t, t0, t1); return Math.sin(u * Math.PI); };
export { klemme, mische, ease };

// ====================================================================================================================
//  Fassung 2 (25.12.): Schnittlisten mit Lückenfüllern, Nah-Einstellungen, Boot, Pfote, Blut, Noten, Schatten
// ====================================================================================================================
/** Einstellung „Figur(en) ganz, fester Zoom“: A(ruffy, 1.45) → { auf: [ruffy], zoom: 1.45 } (Kamera folgt den Figuren). */
export const A = (figs, zoom, mehr = {}) => ({ auf: [].concat(figs), ...(zoom ? { zoom } : {}), ...mehr });
/** Nah-Einstellung (Punch-in) auf Figur oder Punkt: P(robin, 2.0, 0.6). */
export const P = (ziel, zoom = 2, tiefer = 0.6, mehr = {}) => ({ punch: ziel, zoom, tiefer, ...mehr });
/** Lückenfüller: Einstellungen ab tA (dt = Sekunden nach tA). Was nicht mind. `rest` s vor tB beginnt, entfällt (kurze Pause = früher abgeschnitten). */
export function fuell(tA, tB, shots, rest = 0.6) { return shots.map((s) => ({ ...s, t: tA + s.dt })).filter((s) => s.t < tB - rest); }
/** Schnittliste aus Teilen: sortiert nach t; Einstellungen, die kürzer als `min` s wären, entfallen (die folgende bleibt). */
export function schnitte(...teile) {
  const l = teile.flat().filter(Boolean).sort((a, b) => a.t - b.t), aus = [];
  for (let i = 0; i < l.length; i++) { const n = l[i + 1]; if (i > 0 && n && n.t - l[i].t < 0.4) continue; aus.push(l[i]); }
  return aus;
}
/** Weltpunkt eines Schiffs/Dings (punkte()[name]) – Schiff vorher aktualisieren. */
export function dingPunkt(s, name) { const p = s.punkte()[name]?.p ?? [0, 0], w = s.wurzel; return [w.position.x + p[0] * w.scale.x, w.position.y + p[1] * w.scale.y]; }
/** Wind in Haar/Hutband (Figuren mit zustand.wind). */
export function wind(f, t, s = 0.7) { if ('wind' in f.zustand) f.zustand.wind = s * (0.7 + 0.3 * Math.sin(t * 2.3)); }
/** Langes Ruderboot (nur Rumpf, von der Seite): steht VOR den Figuren (Ebene über ihnen), sie stehen bis zu den Knien darin. setze(x, y, t). */
export function bootRumpf(b, ebene, breite = 900, farbe = 0x8a5a34) {
  const g = gruppe(b, ebene), w = breite / 2;
  g.add(form(b.stil, [[-w, 130], [-w + 50, 20], [-w + 130, -30], [w - 150, -30], [w - 40, 30], [w + 30, 150], [w - 60, 118], [-w + 60, 118]], farbe, { ordnung: 0, kontur: 1 }));
  g.add(form(b.stil, [[-w + 34, 78], [w - 20, 78], [w - 10, 96], [-w + 28, 96]], 0x6a4226, { ordnung: 1, kontur: 0 }));
  g.add(form(b.stil, [[-w + 70, 22], [w - 60, 22], [w - 52, 34], [-w + 64, 34]], 0x6a4226, { ordnung: 1, kontur: 0 }));
  g.add(form(b.stil, [[-w, 130], [-w + 60, 118], [w - 60, 118], [w + 30, 150], [w + 22, 164], [w - 60, 136], [-w + 60, 136], [-w - 6, 146]], 0xb07a48, { ordnung: 2, kontur: 0.8 }));
  return { gruppe: g, setze(x, y, t = 0) { g.position.set(x, y + 7 * Math.sin(t * 1.3), 0); g.rotation.z = 0.012 * Math.sin(t * 1.1 + 1); } };
}
/** Kumas offene Hand von der Handfläche aus (Pfotenballen), Handgelenk oben, Finger nach unten; Ursprung = Mitte der Handfläche. setze(x, y, s, an). */
export function pfoteDing(b, ebene) {
  const g = gruppe(b, ebene), haut = 0xd9a878, ballen = 0xe89aa0;
  g.add(form(b.stil, [[-150, 330], [150, 330], [170, 760], [-170, 760]], 0x3a2f2e, { ordnung: 0, kontur: 1 }));                       // Ärmel (Endfix: Mantelfarbe von Kuma)
  g.add(form(b.stil, [[-165, 300], [165, 300], [172, 372], [-172, 372]], 0xc2b08e, { ordnung: 1, kontur: 1 }));                       // Manschette (Endfix: Kumas helle Manschette)
  g.add(form(b.stil, [[-180, 310], [-205, 60], [-150, -120], [150, -120], [205, 60], [180, 310]], haut, { ordnung: 2, kontur: 1 }));   // Handfläche
  for (const [x, l, i] of [[-140, 210, 0], [-48, 250, 1], [48, 250, 2], [140, 200, 3]])                                               // vier Finger, je drei Glieder
    for (let k = 0; k < 3; k++) g.add(form(b.stil, ellipse(x + (i - 1.5) * 4 * k, -120 - (k + 0.5) * l / 3, 42 - 4 * k, l / 6 + 12, 0, 14), haut, { ordnung: 3 + k * 0.1, kontur: 1 }));
  g.add(form(b.stil, ellipse(-232, 60, 44, 86, -0.5, 14), haut, { ordnung: 2.5, kontur: 1 })); g.add(form(b.stil, ellipse(-282, -34, 36, 62, -0.35, 14), haut, { ordnung: 2.6, kontur: 1 }));   // Daumen (2 Glieder)
  g.add(form(b.stil, ellipse(0, 90, 118, 96, 0, 22), ballen, { ordnung: 5, kontur: 0.8 }));                                           // großer Ballen
  for (const [x, y] of [[-140, -190], [-48, -215], [48, -215], [140, -185]]) g.add(form(b.stil, ellipse(x, y, 30, 36, 0, 14), ballen, { ordnung: 5, kontur: 0.7 }));
  g.add(form(b.stil, ellipse(-256, 20, 24, 34, -0.45, 12), ballen, { ordnung: 5, kontur: 0.7 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, s = 1, an = true, rot = 0) { g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s); g.rotation.z = rot; } };
}
/** Blutlache (dezent, dunkelrot) mit ein paar fallenden Tropfen. zeichne(t, x, y, k: Größe 0…1, tropfHoehe). */
export function blutLache(b, ebene, { n = 3 } = {}) {
  const g = gruppe(b, ebene), tr = [];
  const l = form(b.stil, [[-170, 0], [-120, 24], [-20, 34], [110, 26], [185, 4], [120, -22], [-30, -30], [-135, -18]], 0x7e1a22, { ordnung: 0, kontur: 0.5 }); g.add(l);
  g.add(form(b.stil, [[-90, 6], [-20, 16], [60, 10], [10, -8], [-60, -8]], 0x9a2a30, { ordnung: 1, kontur: 0 }));
  const tg = gruppe(b, ebene + 5);
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 6, 10, 0, 10), 0x8a1c24, { ordnung: i, kontur: 0.4 }); tg.add(o); tr.push(o); }
  return { gruppe: g, zeichne(t, x, y, k = 1, hoch = 330, breit = 70) {
    g.visible = k > 0.02; g.position.set(x, y, 0); g.scale.set(k, k, 1);
    tr.forEach((o, i) => { const d = 1.1 + 0.3 * i, v = t / d + i * 0.37, u = v - Math.floor(v); o.visible = k > 0.3 && u < 0.55; const f = u / 0.55; o.position.set(x + (i - (n - 1) / 2) * breit, y + hoch * (1 - f * f), 0); });
  } };
}
/** Notenzeichen, die von (x, y) aufsteigen. zeichne(t, x, y, an). */
export function noten(b, ebene, n = 4) {
  const g = gruppe(b, ebene), ns = [];
  for (let i = 0; i < n; i++) { const q = new THREE.Group(); q.add(form(b.stil, ellipse(0, 0, 15, 11, -0.4, 12), 0x1c1a24, { ordnung: 0, kontur: 0.3 })); q.add(form(b.stil, [[10, 0], [15, 0], [15, 58], [36, 46], [36, 54], [10, 68]], 0x1c1a24, { ordnung: 1, kontur: 0.3 })); g.add(q); ns.push(q); }
  tief(g);
  return { gruppe: g, zeichne(t, x, y, an = true) {
    ns.forEach((q, i) => { const v = t / 1.4 + i / n, u = v - Math.floor(v); q.visible = an; q.position.set(x + 60 * Math.sin(u * 5 + i) + 110 * u, y + 330 * u, 0); q.scale.setScalar(1.5 * Math.min(1, u * 5) * Math.min(1, (1 - u) * 3)); q.rotation.z = 0.3 * Math.sin(u * 7 + i); });
  } };
}
/** Flacher dunkler Schatten (Silhouette am Boden), der sich lang ziehen und wegfliegen lässt. setze(x, y, sx, sy, rot, an). */
export function schattenForm(b, ebene) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, [[-70, 0], [-40, 26], [40, 30], [120, 22], [230, 30], [300, 12], [330, -4], [300, -20], [220, -30], [120, -22], [40, -30], [-40, -24]], 0x15131c, { ordnung: 0, kontur: 1.4, konturFarbe: 0xa890ff }));
  g.add(form(b.stil, ellipse(372, 0, 44, 36, 0, 16), 0x15131c, { ordnung: 1, kontur: 1.4, konturFarbe: 0xa890ff }));
  g.add(form(b.stil, [[-60, 0], [-36, 18], [40, 22], [120, 16], [230, 22], [296, 8], [296, -12], [220, -22], [120, -16], [40, -22], [-36, -16]], 0x15131c, { ordnung: 2, kontur: 0 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, sx = 1, sy = 1, rot = 0, an = true) { g.visible = an; g.position.set(x, y, 0); g.scale.set(sx, sy, 1); g.rotation.z = rot; } };
}

// ====================================================================================================================
//  Runde 3 (25.12.): brennende Flagge, Schnee, lockeres Liegen
// ====================================================================================================================
const flammeP = [[-26, 0], [26, 0], [34, 50], [10, 104], [2, 150], [-10, 100], [-34, 52]], flammeK = [[-13, 4], [13, 4], [17, 44], [0, 88], [-16, 46]];
/**
 * Brennende Flagge: wachsendes Brandloch mit verkohltem dunklem Rand und Glut, Flammen am Lochrand und an der Oberkante, Rauch steigt auf.
 * [x, y] = Mitte der Flagge (Welt), w/h = halbe Größe. zeichne(t, t0): Brand beginnt bei t0, Loch in ca. 0,7 s groß, frisst dann weiter.
 */
export function flaggenBrand(b, ebene, [x, y], { w = 165, h = 90, himmel = 0xa8d4ee } = {}) {
  const g = gruppe(b, ebene), loch = new THREE.Group(), fl = [], ra = []; g.add(loch); g.position.set(x, y, 0); g.visible = false;
  const rand = (rx, ry, ph) => Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.2832, r = 1 + 0.13 * Math.sin(i * 2.7 + ph) + 0.07 * Math.sin(i * 5.1 + ph * 2); return [Math.cos(a) * rx * r, Math.sin(a) * ry * r]; });
  loch.add(form(b.stil, rand(132, 88, 1), 0x241610, { ordnung: 0, kontur: 0.6 }));                                    // verkohlter Rand
  loch.add(form(b.stil, rand(116, 76, 1), 0xf2801c, { ordnung: 1, kontur: 0 }));                                      // Glut
  loch.add(form(b.stil, rand(102, 64, 1), himmel, { ordnung: 2, kontur: 0 }));                                        // Loch (Himmel)
  for (let i = 0; i < 4; i++) { const o = form(b.stil, rand(13, 10, i), 0x241610, { ordnung: 3 + i, kontur: 0 }); o.position.set([-150, 138, -96, 160][i], [40, -52, -70, 56][i], 0); loch.add(o); }   // Brandflecken
  for (let i = 0; i < 7; i++) {
    const q = new THREE.Group(); q.add(form(b.stil, flammeP, i % 2 ? 0xf08a2a : 0xe8601c, { ordnung: 10 + i, kontur: 0.7 })); q.add(form(b.stil, flammeK, 0xffd24a, { ordnung: 10.5 + i, kontur: 0 }));
    g.add(q); fl.push(q);
  }
  for (let i = 0; i < 6; i++) { const q = form(b.stil, ellipse(0, 0, 34, 28, 0, 14), i % 2 ? 0x4a4a54 : 0x66666f, { ordnung: 30 + i, kontur: 0.5 }); g.add(q); ra.push(q); }
  tief(g);
  return { gruppe: g, zeichne(t, t0) {
    const u = t - t0; g.visible = u > 0; if (u <= 0) return;
    const k = Math.min(1, u / 0.7), kk = (0.18 + 0.82 * ease(k)) * (1 + 0.22 * klemme((u - 0.7) / 2.5));
    loch.scale.set(kk, kk, 1); loch.rotation.z = 0.03 * Math.sin(t * 3);
    fl.forEach((q, i) => {
      const oben = i >= 4, a = oben ? 0 : [0.5, 1.25, 1.9, 2.6][i], px = oben ? [-128, 20, 135][i - 4] : Math.cos(a) * 118 * kk, py = oben ? h - 6 : Math.sin(a) * 78 * kk;
      const an = klemme((u - (oben ? 0.35 + 0.12 * (i - 4) : 0.05 * i)) / 0.25), s = an * (oben ? 0.75 : 0.95) * (0.85 + 0.2 * Math.sin(t * 19 + i * 2.1));
      q.visible = an > 0.02; q.position.set(px, py, 0); q.scale.set(s * (1 + 0.1 * Math.sin(t * 23 + i)), s * (1 + 0.22 * Math.sin(t * 17 + i * 1.7)), 1); q.rotation.z = 0.14 * Math.sin(t * 11 + i);
    });
    ra.forEach((q, i) => { const v = u / 1.5 + i / 6, f = v - Math.floor(v); q.visible = u > 0.15 + 0.1 * i; q.position.set(-40 + 26 * i + 46 * Math.sin(f * 4 + i) + 70 * f, 70 + 420 * f, 0); q.scale.setScalar(0.5 + 1.5 * f); });
  } };
}
/** Schneeflocken im ganzen Bildfeld (Welt-Rechteck x0…x1, y0…y1), fallen langsam schräg. zeichne(t). */
export function schnee(b, ebene, { n = 70, x0 = -500, x1 = 1700, y0 = 150, y1 = 1900, seed = 3 } = {}) {
  const g = gruppe(b, ebene), fl = [];
  for (let i = 0; i < n; i++) { const r = 4 + 5 * zufall(seed, i), o = form(b.stil, ellipse(0, 0, r, r, 0, 8), 0xffffff, { ordnung: i * 0.01, kontur: 0.25 }); g.add(o); fl.push(o); }
  return { gruppe: g, zeichne(t) {
    fl.forEach((o, i) => { const v = 60 + 50 * zufall(seed, i + 100), hh = y1 - y0, yy = zufall(seed, i + 200) * hh - t * v, f = ((yy % hh) + hh) % hh;
      o.position.set(x0 + zufall(seed, i + 300) * (x1 - x0) + 24 * Math.sin(t * 1.1 + i) - 0.25 * (hh - f), y0 + f, 0); });
  } };
}
/**
 * Liegende lockern (NACH liegen()/hinfallen()): ein Knie angewinkelt, ein Arm über dem Bauch, Kopf zur Seite – damit niemand wie ein Brett liegt.
 * k = 0…1, v = Variante (0…3). Ändert nur die Pose (kleine Winkel innerhalb der Gelenkgrenzen).
 */
export function liegeLocker(fig, k = 1, v = 0) {
  const K = fig.knochen; if (!K || k <= 0) return fig;
  const a = v % 2 ? 'L' : 'R', c = v % 2 ? 'R' : 'L', sa = a === 'L' ? 1 : -1, sc = -sa;
  if (K['oberschenkel_' + a] && K['unterschenkel_' + a]) { K['oberschenkel_' + a].rotation.z += sa * 0.42 * k; K['unterschenkel_' + a].rotation.z -= sa * 0.8 * k; }
  if (K['oberarm_' + c] && K['unterarm_' + c]) { K['oberarm_' + c].rotation.z += sc * 0.3 * k; K['unterarm_' + c].rotation.z -= sc * (v > 1 ? 1.3 : 0.9) * k; }
  if (K.kopf) K.kopf.rotation.z += (v % 2 ? 0.16 : -0.14) * k;
  return fig;
}
