// hilf_N.js – Hilfsbausteine für die Abschnitte N und O (Sätze 166–182, ruffyleben01, Paket 8a): kleine Kutsche, rollender Apfel, dunkler Hut,
// Geister-Faust (Vor-Bild), Blutstropfen, Tropfen von nasser Kleidung, Ringe auf Pfützen, U-Boot, rosa Drache, Schädelinsel mit Flotte,
// Ort-Umschalter. Alles deterministisch aus t. Eigene Datei, nichts Fremdes geändert.
import * as THREE from 'three';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { klemme, mische, ease, easeAus, anteil, zufall, weich } from '../motor/zeit.js';
import { punktWelt, masse, mitGewicht, setzeBein, beinZu, armZu, kopfPunkt, haltFuesse } from '../motor/bewegung_plus.js';
import { gruppe, setzeEbene, autoUt as autoUtFrei } from './hilf_plus.js';
import { UT } from '../motor/untertitel.js';

const TAU = Math.PI * 2;
const RE = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Gruppen, die fn() neu auf die Bühne legt (Orte, Unterwasser-Blick …), einsammeln → zeige(true/false) schaltet sie. */
export function bauen(b, fn) {
  const alle = () => { const l = []; for (const h of b.halter.values()) l.push(...h.children); l.push(...b.hud.children); return l; };
  const vor = new Set(alle());
  const r = fn();
  const neu = alle().filter((g) => !vor.has(g));
  let an = true;
  return { r, gruppen: neu, zeige(v) { if (v === an) return; an = v; for (const g of neu) g.visible = v; } };
}

/** Schiff/Wesen (schiffe_plus, wesen_plus, dinge_plus) auf die Bühne. */
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) {
  const s = erstelle(b.stil, { x, y, massstab, ...mehr });
  b.ebene(s.wurzel, ebene); setzeEbene(s, ebene);
  Object.assign(s.zustand, zustand); s.aktualisiere();
  s.ebene = ebene;
  return s;
}

/** Kleine Kuchen-Kutsche (steht am Rand des Feldes). setze(x, y, s, t, rollen) */
export function kleineKutsche(b, ebene = 30) {
  const g = gruppe(b, ebene), st = b.stil;
  g.add(form(st, [[-520, 120], [520, 120], [540, 360], [500, 440], [-500, 440], [-540, 360]], 0xf6cc80, { ordnung: 0, kontur: 0.8 }));
  g.add(form(st, [[-520, 440], [520, 440], [500, 620], [380, 700], [-380, 700], [-500, 620]], 0xf4a6c0, { ordnung: 1, kontur: 0.8 }));
  g.add(form(st, [[-420, 700], [420, 700], [340, 790], [-340, 790]], 0xfff4ea, { ordnung: 2, kontur: 0.8 }));
  g.add(form(st, RE(-230, 330, 230, 580), 0x3a2a40, { ordnung: 3, kontur: 0.6 }));
  const raeder = [];
  for (const rx of [-340, 340]) {
    const r = new THREE.Group(); r.position.set(rx, 150, 0);
    r.add(form(st, ellipse(0, 0, 150, 150, 0, 24), 0xe0b070, { ordnung: 4, kontur: 0.8 }));
    r.add(form(st, ellipse(0, 0, 100, 100, 0, 20), 0x6a3a22, { ordnung: 5, kontur: 0.5 }));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; r.add(form(st, [[0, -9], [Math.cos(a) * 140, Math.sin(a) * 140 - 9], [Math.cos(a) * 140, Math.sin(a) * 140 + 9], [0, 9]], 0xfff0d6, { ordnung: 6, kontur: 0 })); }
    g.add(r); raeder.push(r);
  }
  return { gruppe: g, setze(x, y, s = 0.34, rollen = 0, an = true) { g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s); for (const r of raeder) r.rotation.z = -rollen / 150; } };
}

/** Roter Apfel (rollt). setze(x, y, drehung, an) */
export function apfel(b, ebene = 66, r = 38) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, ellipse(0, 0, r, r, 0, 20), 0xc03a3a, { ordnung: 0, kontur: 0.8 }));
  g.add(form(b.stil, ellipse(-r * 0.3, r * 0.3, r * 0.28, r * 0.28, 0, 10), 0xe86a6a, { ordnung: 1, kontur: 0 }));
  g.add(form(b.stil, [[-3, r - 4], [3, r - 4], [8, r + 22], [2, r + 24]], 0x4a3426, { ordnung: 1, kontur: 0.5 }));
  g.add(form(b.stil, [[6, r + 14], [34, r + 24], [10, r + 4]], 0x3e7a3e, { ordnung: 1, kontur: 0.5 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, rot = 0, an = true) { g.visible = an; g.position.set(x, y, 0); g.rotation.z = rot; } };
}

/** Dunkler Hut (Filzhut). setze(x, y, rot, s, an) */
export function dunklerHut(b, ebene = 68) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, ellipse(0, 0, 150, 30, 0, 20), 0x2a2230, { ordnung: 0, kontur: 0.8 }));
  g.add(form(b.stil, [[-76, 4], [76, 4], [66, 120], [40, 134], [-40, 134], [-66, 120]], 0x30283a, { ordnung: 1, kontur: 0.8 }));
  g.add(form(b.stil, RE(-70, 16, 70, 44), 0x8a3a3e, { ordnung: 2, kontur: 0.5 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, rot = 0, s = 1, an = true) { g.visible = an; g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(s); } };
}

/** Geister-Faust: blasser Arm mit Faust von (x0,y0) nach (x1,y1) – das Vor-Bild des Schlags. setze(x0, y0, x1, y1, an) */
export function geisterFaust(b, ebene = 70, farbe = 0x9ad4ff) {
  const g = gruppe(b, ebene), arm = flaeche(b.stil, RE(0, -34, 1, 34), farbe, { ordnung: 0, alpha: 0.38 }), faust = new THREE.Group();
  faust.add(flaeche(b.stil, ellipse(0, 0, 66, 58, 0, 20), farbe, { ordnung: 1, alpha: 0.5 }));
  for (let i = 0; i < 4; i++) faust.add(flaeche(b.stil, ellipse(34, -36 + i * 24, 20, 13, 0, 8), 0xffffff, { ordnung: 2, alpha: 0.35 }));
  g.add(arm, faust); g.visible = false;
  return { gruppe: g, setze(x0, y0, x1, y1, an = true) {
    g.visible = an; if (!an) return;
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
    arm.position.set(x0, y0, 0); arm.rotation.z = a; arm.scale.set(L, 1, 1);
    faust.position.set(x1, y1, 0); faust.rotation.z = a;
  } };
}

/** Kleiner roter Tropfen (Blut am Mundwinkel, dezent). setze(x, y, s, an) */
export function blutstropfen(b, ebene = 68) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, [[0, 0], [8, -14], [10, -30], [0, -40], [-10, -30], [-8, -14]], 0xa01c1c, { ordnung: 0, kontur: 0.4 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, s = 1, an = true) { g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s); } };
}

/** Tropfen, die von nasser Kleidung und Haaren fallen. zeichne(t, k) nach fertig(fig) */
export function nassTropfen(b, fig, { n = 8, ebene = null, farbe = 0xbfe4fb } = {}) {
  const g = new THREE.Group(), tr = [];
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 6, 10, 0, 10), farbe, { kontur: 0.4, ordnung: i }); g.add(o); tr.push(o); }
  b.ebene(g, ebene ?? (fig.ebene ?? 60) + 1);
  const M = masse(fig);
  return { gruppe: g, zeichne(t, k = 1) {
    const m = fig.wurzel.scale.x;
    tr.forEach((o, i) => {
      const dauer = 0.8 + 0.4 * zufall(i, 3), v = t / dauer + zufall(i, 1), u = v - Math.floor(v);
      const quelle = [['oberarm_L', 0], ['oberarm_R', 0], ['kopf', 1], ['hand_L', 0], ['hand_R', 0], ['kopf', 2], ['becken', 0], ['oberarm_L', 1]][i % 8];
      const p = punktWelt(fig, quelle[0], [(zufall(i, 5) - 0.5) * 60, quelle[0] === 'kopf' ? -M.kopfH * 0.3 : -10]);
      o.visible = k > 0.2 && u < 0.95 && fig.wurzel.visible;
      o.position.set(p[0], p[1] - 560 * m * u * u - 12 * m, 0);
      o.scale.setScalar(m * 1.6 * (0.7 + 0.5 * zufall(i, 6)) * Math.min(1, (1 - u) * 6) * Math.min(1, u * 8 + 0.2));
    });
  } };
}

/** Ringe auf einer Pfütze (laufen von einem Auftreffpunkt nach außen). setze(x, y, u 0…1, an) – u = Alter in 0…1 */
export function ringe(b, ebene = 45, n = 3) {
  const g = gruppe(b, ebene), liste = [];
  for (let i = 0; i < n; i++) { const o = flaeche(b.stil, ellipse(0, 0, 100, 22, 0, 24), 0xe8eefa, { ordnung: i, alpha: 0.5 }); g.add(o); liste.push(o); }
  g.visible = false;
  return { gruppe: g, setze(x, y, u = 0, an = true) {
    g.visible = an && u > 0 && u < 1;
    liste.forEach((o, i) => { const v = klemme(u * 1.2 - i * 0.18); o.visible = v > 0 && v < 1; o.position.set(x, y, 0); o.scale.set(0.2 + 1.4 * v, (0.2 + 1.4 * v) * (1 - 0.3 * v), 1); });
  } };
}

/** Matschhaufen als niedriger Sitz (zum Hinsetzen im Dreck). */
export function matschSitz(b, { x, boden, breite = 280, hoehe = 34, ebene = 55 } = {}) {
  const g = gruppe(b, ebene), h = breite / 2;
  g.add(form(b.stil, [[x - h, boden - 6], [x - h * 0.85, boden + hoehe], [x, boden + hoehe + 8], [x + h * 0.9, boden + hoehe], [x + h, boden - 6]], 0x6a5a4c, { ordnung: 0, kontur: 0.8 }));
  g.add(form(b.stil, [[x - h * 0.6, boden + hoehe - 4], [x, boden + hoehe + 6], [x + h * 0.6, boden + hoehe - 4], [x, boden + hoehe - 18]], 0x7e6e5e, { ordnung: 1, kontur: 0 }));
  g.visible = false;
  return { gruppe: g, sitzY: boden + hoehe, fussY: boden - 14 };
}

/** Gelbes U-Boot-Rumpf (Silhouette von der Seite, Turm, Bullaugen). setze(x, y, s, an) – Ursprung = Mitte des Rumpfes */
export function uBoot(b, ebene = 30) {
  const g = gruppe(b, ebene), st = b.stil;
  g.add(form(st, [[-640, 0], [-560, 120], [-300, 190], [300, 190], [560, 120], [640, 0], [560, -120], [300, -190], [-300, -190], [-560, -120]], 0xf0c828, { ordnung: 0, kontur: 1 }));
  g.add(form(st, [[-120, 180], [-90, 330], [90, 330], [120, 180]], 0xf0c828, { ordnung: 1, kontur: 1 }));
  g.add(form(st, RE(-100, 320, 100, 346), 0xd8a818, { ordnung: 2, kontur: 0.6 }));
  g.add(form(st, [[-20, 346], [20, 346], [20, 440], [-20, 440]], 0xc8981a, { ordnung: 1, kontur: 0.6 }));
  for (let i = -3; i <= 3; i++) { g.add(form(st, ellipse(i * 130, 0, 44, 44, 0, 14), 0x8ad0ee, { ordnung: 2, kontur: 0.8 })); g.add(form(st, ellipse(i * 130 - 10, 12, 14, 14, 0, 8), 0xe8f8ff, { ordnung: 3, kontur: 0 })); }
  g.add(form(st, [[-640, 0], [-720, 60], [-700, 150], [-640, 110], [-600, 30]], 0xd8a818, { ordnung: 1, kontur: 0.8 }));
  g.add(form(st, [[-640, 0], [-720, -60], [-700, -150], [-640, -110], [-600, -30]], 0xd8a818, { ordnung: 1, kontur: 0.8 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, s = 0.5, an = true, rot = 0) { g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s); g.rotation.z = rot; } };
}

/** Rosa Drache aus runden Gliedern entlang einer Kurve: pfad(i, n) → [x, y]; setze(pfadFn, an). Kopf bei i = 0 und schaut in Richtung des Pfades. */
export function rosaDrache(b, ebene = 45, { n = 22, groesse = 1 } = {}) {
  const g = gruppe(b, ebene), st = b.stil, seg = [];
  for (let i = n; i >= 1; i--) {
    const o = new THREE.Group(), r = (1 - i / (n + 4)) * 70 * groesse + 24 * groesse;
    o.add(form(st, ellipse(0, 0, r, r * 0.92, 0, 18), i % 2 ? 0xf49ab8 : 0xf6a8c4, { ordnung: 0, kontur: 0.9 }));
    o.add(form(st, [[-r * 0.5, r * 0.7], [0, r * 1.5], [r * 0.5, r * 0.7]], 0xfff0f6, { ordnung: -1, kontur: 0.6 }));
    g.add(o); seg.push(o);
  }
  const kopf = new THREE.Group();
  kopf.add(form(st, [[-30, -80], [140, -60], [180, -10], [170, 50], [90, 90], [-20, 80], [-60, 10]].map(([x, y]) => [x * groesse, y * groesse]), 0xf49ab8, { ordnung: 2, kontur: 1 }));
  kopf.add(form(st, ellipse(60 * groesse, 20 * groesse, 24 * groesse, 22 * groesse, 0, 12), 0xffffff, { ordnung: 3, kontur: 0.6 }));
  kopf.add(form(st, ellipse(66 * groesse, 20 * groesse, 10 * groesse, 14 * groesse, 0, 8), 0x2a1c24, { ordnung: 4, kontur: 0 }));
  kopf.add(form(st, [[-10 * groesse, 70 * groesse], [30 * groesse, 190 * groesse], [60 * groesse, 70 * groesse]], 0xfff0c8, { ordnung: 1, kontur: 0.8 }));
  kopf.add(form(st, [[150 * groesse, -30 * groesse], [190 * groesse, -34 * groesse], [188 * groesse, -6 * groesse]], 0xd8607a, { ordnung: 3, kontur: 0.4 }));
  g.add(kopf); g.visible = false;
  return { gruppe: g, kopf, segmente: seg, setze(pfad, an = true) {
    g.visible = an; if (!an) return;
    seg.forEach((o, k) => { const i = n - k, p = pfad(i, n); o.position.set(p[0], p[1], 0); });
    const p0 = pfad(0, n), p1 = pfad(1.5, n); kopf.position.set(p0[0], p0[1], 0); kopf.rotation.z = Math.atan2(p0[1] - p1[1], p0[0] - p1[0]);
  } };
}

/** Fleischkeule (Griff im Ursprung, zeigt nach −y) zum Halten. */
export function fleischDing(b, ebene) {
  const g = gruppe(b, ebene), st = b.stil;
  g.add(form(st, [[-9, 60], [9, 60], [8, -70], [-8, -70]], 0xf2eadc, { ordnung: 0, kontur: 0.7 }));
  g.add(form(st, ellipse(0, -130, 62, 78, 0, 18), 0xb4602c, { ordnung: 1, kontur: 0.9 }));
  g.add(form(st, ellipse(-18, -150, 22, 30, 0, 12), 0xd88a50, { ordnung: 2, kontur: 0 }));
  g.add(form(st, ellipse(0, -66, 20, 12, 0, 10), 0xf2eadc, { ordnung: 1, kontur: 0.6 }));
  return g;
}

/** Schädel-Insel mit Flotte am Horizont (O03). zeichne(t, { y, x }) – y = Horizontlinie in Weltpixeln. */
export function schaedelInsel(b, ebene = 20, { x = 1500, y = 560, s = 1 } = {}) {
  const g = gruppe(b, ebene), st = b.stil, boot = [];
  const insel = new THREE.Group(); insel.position.set(x, y, 0); insel.scale.setScalar(s);
  insel.add(form(st, [[-420, -10], [-380, 90], [-300, 200], [-260, 340], [-180, 440], [-60, 500], [60, 500], [180, 440], [260, 340], [300, 200], [380, 90], [430, -10]], 0x2a2c3c, { ordnung: 0, kontur: 0.8 }));
  insel.add(form(st, [[-170, 190], [-60, 260], [-40, 160]], 0xf0b040, { ordnung: 1, kontur: 0.5 }));
  insel.add(form(st, [[170, 190], [60, 260], [40, 160]], 0xf0b040, { ordnung: 1, kontur: 0.5 }));
  insel.add(form(st, [[-30, 130], [0, 190], [30, 130]], 0x14141c, { ordnung: 1, kontur: 0.4 }));
  for (const sx of [-1, 1]) insel.add(form(st, [[sx * 280, 340], [sx * 330, 560], [sx * 240, 420]], 0x3a3c50, { ordnung: 1, kontur: 0.8 }));
  g.add(insel);
  const fl = [];
  for (let i = 0; i < 7; i++) {
    const o = new THREE.Group(), tief = i % 3;
    o.add(form(st, [[-90, 0], [-70, -34], [70, -34], [100, 6], [60, 26], [-60, 26]], 0x2a1c14, { ordnung: 0, kontur: 0.8 }));
    o.add(form(st, [[-4, 20], [4, 20], [4, 90], [-4, 90]], 0x3a2a1c, { ordnung: 1, kontur: 0.4 }));
    const f = form(st, [[-14, 90], [14, 90], [18, 130], [0, 170], [-16, 128]], 0xf08a2a, { ordnung: 2, kontur: 0.5 });
    o.add(f); g.add(o); boot.push({ o, f, tief, i });
  }
  return { gruppe: g, zeichne(t, { y: yy = y } = {}) {
    insel.position.y = yy;
    for (const { o, f, tief, i } of boot) { o.position.set(-300 + i * 190 + 22 * Math.sin(t * 0.7 + i) + t * 0, yy - 70 - tief * 46 + 10 * Math.sin(t * 1.7 + i * 2), 0); o.scale.setScalar(0.55 + 0.12 * tief); o.rotation.z = 0.05 * Math.sin(t * 1.3 + i); f.scale.set(1 + 0.1 * Math.sin(t * 17 + i), 1 + 0.15 * Math.sin(t * 23 + i * 3), 1); }
  } };
}

/** Riesenwelle (Big Mom reitet darauf). */
export function riesenwelle(b, ebene = 42, { breite = 1500, hoehe = 900 } = {}) {
  const g = gruppe(b, ebene), st = b.stil, pts = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, x = -breite / 2 + u * breite; pts.push([x, hoehe * (Math.sin(u * Math.PI) ** 1.4) * (1 - 0.35 * u) + 0]); }
  pts.push([breite / 2, -300], [-breite / 2, -300]);
  g.add(form(st, pts, 0x2c5a82, { ordnung: 0, kontur: 1 }));
  const gischt = [];
  for (let i = 0; i < 9; i++) { const o = form(st, ellipse(0, 0, 70, 40, 0, 12), 0xeaf6ff, { ordnung: 2 + i * 0.01, kontur: 0.6 }); g.add(o); gischt.push(o); }
  return { gruppe: g, zeichne(t, x, y, an = true) {
    g.visible = an; g.position.set(x, y, 0);
    gischt.forEach((o, i) => { const u = i / 8, px = -breite / 2 + u * breite; o.position.set(px, hoehe * (Math.sin(u * Math.PI) ** 1.4) * (1 - 0.35 * u) + 10 + 14 * Math.sin(t * 5 + i * 2), 0); o.scale.setScalar(0.8 + 0.3 * Math.sin(t * 4 + i)); });
  } };
}

/** Wasserfontäne (Kanonenkugel) – einfache Säule, wächst und fällt. zeichne(t, x, y, u 0…1) */
export function fontaeneKugel(b, ebene = 60) {
  const g = gruppe(b, ebene), st = b.stil;
  g.add(form(st, [[-50, 0], [-36, 360], [-10, 520], [10, 520], [36, 360], [50, 0]], 0xdff0fa, { ordnung: 0, kontur: 0.9 }));
  g.add(form(st, ellipse(0, 540, 90, 50, 0, 14), 0xeef8ff, { ordnung: 1, kontur: 0.9 }));
  g.visible = false;
  return { gruppe: g, zeichne(x, y, u) { g.visible = u > 0 && u < 1; g.position.set(x, y, 0); const k = u < 0.4 ? easeAus(u / 0.4) : 1 - ease((u - 0.4) / 0.6); g.scale.set(0.8 + 0.5 * k, Math.max(0.01, k), 1); } };
}

/** Zickzack-Riss im Boden (Dach reißt). zeichne(x, y, k 0…1, richtung) */
export function riss(b, ebene = 46) {
  const g = gruppe(b, ebene), st = b.stil;
  g.add(form(st, [[0, 0], [60, 24], [90, -6], [160, 30], [210, 0], [300, 36], [292, 24], [210, -14], [160, 14], [92, -22], [58, 6]], 0x15131c, { ordnung: 0, kontur: 0.3 }));
  g.add(form(st, [[100, -4], [130, -50], [140, -4]], 0x15131c, { ordnung: 0, kontur: 0.3 }));
  g.visible = false;
  return { gruppe: g, zeichne(x, y, k, dir = 1) { g.visible = k > 0.01; g.position.set(x, y, 0); g.scale.set(dir * (0.2 + 1.6 * k), 0.4 + 0.8 * k, 1); } };
}

/** Peitsche: Griff in der Hand, Riemen schwingt von hinten-oben nach vorn und knallt (nur in der Luft). zeichne(x, y, u 0…1, dir ±1 = Wurfrichtung) */
export function peitsche(b, ebene = 68) {
  const g = gruppe(b, ebene), st = b.stil, N = 18, teile = [];
  for (let i = 0; i < N; i++) { const o = form(st, [[0, -5], [1, -5], [1, 5], [0, 5]], i === 0 ? 0x6a4a2a : 0x2a1a12, { kontur: 0.9, ordnung: i }); g.add(o); teile.push(o); }
  const spark = form(st, [[0, 40], [10, 10], [40, 0], [10, -10], [0, -40], [-10, -10], [-40, 0], [-10, 10]], 0xfff0a0, { kontur: 0.5, ordnung: 30 }); g.add(spark);
  g.visible = false;
  return { gruppe: g, zeichne(x, y, u, dir = 1) {
    g.visible = u > 0 && u < 1.15; if (!g.visible) return;
    const th = (v) => 0.05 + 2.3 * (1 - easeAus(klemme(v)));
    let px = x, py = y, tx = x, ty = y;
    teile.forEach((o, i) => {
      const ph = th(u - 0.07 * (i / N)) + 0.12 * Math.sin(u * 12 + i * 0.5) * (i / N) * (1 - klemme(u));
      const L = i === 0 ? 50 : 40, vx = dir * Math.cos(ph), vy = Math.sin(ph);
      o.position.set(px, py, 0); o.rotation.z = Math.atan2(vy, vx); o.scale.set(L, 1 - 0.5 * (i / N), 1);
      px += vx * L; py += vy * L; tx = px; ty = py;
    });
    spark.visible = u > 0.82 && u < 1.12; spark.position.set(tx, ty, 0); spark.scale.setScalar(0.8 + 0.8 * Math.sin((u - 0.82) * 10));
  } };
}

/** Zugkraft: Schatten, der über eine Landschaft zieht. zeichne(x, y, k) */
export function grossSchatten(b, ebene = 49, { rx = 720, ry = 110, alpha = 0.34 } = {}) {
  const g = gruppe(b, ebene);
  g.add(flaeche(b.stil, ellipse(0, 0, rx, ry, 0, 30), 0x0a0c1c, { ordnung: 0, alpha }));
  g.visible = false;
  return { gruppe: g, zeichne(x, y, an = true) { g.visible = an; g.position.set(x, y, 0); } };
}

export { klemme, mische, ease, easeAus, anteil, zufall, setzeEbene };

/** Strohhut (Brim, Kuppel, rotes Band), Ursprung = Mitte der Krempe. setze(x, y, rot, s, an) */
export function strohHut(b, ebene = 61) {
  const g = gruppe(b, ebene), st = b.stil;
  g.add(form(st, ellipse(0, 0, 150, 34, 0, 22), 0xe6c25a, { ordnung: 0, kontur: 0.9 }));
  g.add(form(st, [[-92, 8], [-80, 80], [-40, 118], [40, 118], [80, 80], [92, 8]], 0xeccb68, { ordnung: 1, kontur: 0.9 }));
  g.add(form(st, [[-90, 14], [90, 14], [88, 44], [-88, 44]], 0xc02828, { ordnung: 2, kontur: 0.6 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, rot = 0, s = 1, an = true) { g.visible = an; g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(s); } };
}

// ================================================================ Runde 3 (N/O1): Haltungen und Dinge
/** Schneidersitz am Boden: Hüfte tief, Knie nach außen, Unterschenkel nach innen vor dem Körper, Hände auf den Knien. lehn 0…1 = seitlich auf eine Hand gestützt (Aufsetzen). */
export function schneidersitz(fig, k = 1, { lehn = 0, haende = true } = {}) {
  return mitGewicht(fig, k, () => {
    const M = masse(fig), K = fig.knochen, f = M.f, hy = M.knoechel + 124 * f;
    K.becken.position.x = M.becken[0]; K.becken.position.y = hy + (M.becken[1] - M.hueft.L[1]);
    K.becken.rotation.z = 0.24 * lehn; K.bauch.rotation.z = 0.04 - 0.1 * lehn; K.brust.rotation.z = 0.03 - 0.06 * lehn;
    for (const X of ['L', 'R']) {
      const s = X === 'L' ? 1 : -1, h = fig.punkte()['oberschenkel_' + X].p;
      const knie = [h[0] + s * 172 * f, M.knoechel + 104 * f], kn = [knie[0] - s * 150 * f, M.knoechel + 4 * f];
      setzeBein(fig, X, knie, kn, -s * 1.45);
      if (haende) {
        const aufKnie = [knie[0] - s * 14 * f, knie[1] + 58 * f], amBoden = [s * (Math.abs(M.hueft[X][0]) + 300 * f), M.knoechel - 6 * f];
        const st = X === 'R' ? lehn : 0;
        armZu(fig, X, [mische(aufKnie[0], amBoden[0], st), mische(aufKnie[1], amBoden[1], st)], s * -0.3, 1, { knick: s });
      }
    }
    if (fig.zustand.bein) fig.zustand.bein = { L: 1, R: 1 };
  }, { fuesse: false });
}

/** Nach liegen()/hinfallen(): macht aus dem Brett eine lockere Lage (oberes Knie angewinkelt, eine Hand auf dem Bauch, ein Arm über dem Kopf, Kopf zur Seite). */
export function lockerLiegen(fig, k = 1, richtung = 1) {
  if (k <= 0) return fig;
  return mitGewicht(fig, klemme(k), () => {
    const M = masse(fig), K = fig.knochen, f = M.f, r = richtung, oben = r > 0 ? 'R' : 'L', unten = r > 0 ? 'L' : 'R', so = -r, su = r;
    beinZu(fig, oben, [so * (Math.abs(M.hueft[oben][0]) + 40 * f), M.knoechel + 0.4 * M.bein], 0, so);
    armZu(fig, unten, [su * (Math.abs(M.schulter[unten][0]) - 130 * f), M.schulter[unten][1] + 0.84 * (M.OA + M.UA)], null, 1, { knick: so });
    armZu(fig, oben, [so * 30 * f, M.hueft.L[1] + 170 * f], null, 1, { knick: so });
    K.kopf.rotation.z = r * 0.2; K.brust.rotation.z = -r * 0.05;
    if (fig.zustand.hand) fig.zustand.hand = { ...fig.zustand.hand, [unten]: 'offen', [oben]: 'locker' };
  }, { fuesse: false });
}

/** In die Hocke (Landung, Abfedern): Becken tief, Füße bleiben, Oberkörper leicht vor. k = 0…1 */
export function hocke(fig, k = 1, tiefe = 0.36) {
  if (k <= 0) return fig;
  return mitGewicht(fig, klemme(k), () => {
    const M = masse(fig), K = fig.knochen;
    haltFuesse(fig, () => { K.becken.position.y -= tiefe * M.bein; K.bauch.rotation.z += 0.05; });
    for (const X of ['L', 'R']) { const s = X === 'L' ? 1 : -1; K['oberarm_' + X].rotation.z += s * 0.45; K['unterarm_' + X].rotation.z += s * 0.35; }
  });
}

/** Glieder rudern im freien Fall (nach ruhe()). */
export function flattern(fig, t, k = 1) {
  const K = fig.knochen;
  K.oberarm_L.rotation.z += k * (1.7 + 0.5 * Math.sin(t * 17)); K.oberarm_R.rotation.z -= k * (1.5 + 0.5 * Math.sin(t * 15 + 1));
  K.unterarm_L.rotation.z += k * (0.5 + 0.4 * Math.sin(t * 19 + 2)); K.unterarm_R.rotation.z -= k * (0.5 + 0.4 * Math.sin(t * 21));
  K.oberschenkel_L.rotation.z += k * (0.45 + 0.3 * Math.sin(t * 13)); K.oberschenkel_R.rotation.z -= k * (0.35 + 0.3 * Math.sin(t * 11 + 2));
  K.unterschenkel_L.rotation.z -= k * (0.5 + 0.3 * Math.sin(t * 14 + 1)); K.unterschenkel_R.rotation.z += k * (0.4 + 0.3 * Math.sin(t * 12));
  if (fig.zustand.hand) fig.zustand.hand = { L: 'offen', R: 'offen' };
  return fig;
}

/** Kontaktschatten unter einer liegenden Figur. setze(fig, bodenY, an) */
export function liegeSchatten(b, ebene = 57) {
  const o = flaeche(b.stil, ellipse(0, 0, 100, 14, 0, 24), 0x000000, { ordnung: 1, alpha: 0.34 });
  b.ebene(o, ebene); o.visible = false;
  return { gruppe: o, setze(fig, boden, an = true) {
    o.visible = an && fig.wurzel.visible; if (!o.visible) return;
    const kp = kopfPunkt(fig), wx = fig.wurzel.position.x;
    o.position.set((kp[0] + wx) / 2, boden + 3, 0); o.scale.set(Math.abs(kp[0] - wx) / 200 + 0.6, 1, 1);
  } };
}

/** Ort-eigene Klotz-Statisten (o4_bau.leute auf einer eigenen Schicht) ausblenden. */
export function ohneStatisten(ort, ebene) { for (const s of ort.schichten ?? []) if (s.ebene === ebene) s.gruppe.visible = false; return ort; }

/** Blasses Vor-Bild einer Figur im Ausfallschritt mit gestreckter Faust (Silhouette). setze(x, y, s, an, alpha-Puls) – Ursprung = Füße, schlägt nach +x. */
export function geistFigur(b, ebene = 61, farbe = 0x9ad4ff) {
  const g = gruppe(b, ebene), st = b.stil, a = 0.42;
  const F = (pts, al = a, o = 0) => g.add(flaeche(st, pts, farbe, { ordnung: o, alpha: al }));
  F([[-170, 0], [-110, 0], [-20, 560], [-90, 600]]); F([[150, 0], [210, 0], [120, 600], [40, 560]]);                       // Beine (Ausfallschritt)
  F([[-100, 560], [130, 560], [170, 1120], [-60, 1160]]);                                                                    // Rumpf
  F([[130, 1010], [640, 1060], [640, 1140], [140, 1130]]); F(ellipse(690, 1100, 86, 76, 0, 18), a + 0.1, 1);                 // Arm + Faust
  F([[-60, 1080], [-240, 880], [-190, 840], [-20, 1000]]);                                                                   // hinterer Arm
  F(ellipse(60, 1300, 150, 160, 0, 22), a, 1); F(ellipse(60, 1410, 250, 50, 0, 22), a + 0.08, 2);                            // Kopf + Hutkrempe
  F([[-70, 1420], [190, 1420], [150, 1540], [-30, 1540]], a + 0.08, 2);
  g.visible = false;
  return { gruppe: g, setze(x, y, s = 0.4, an = true) { g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s); } };
}

/** Krater im Boden (dunkle Mulde, aufgeworfener Rand, Brocken, Risse). zeichne(x, y, k 0…1) */
export function krater(b, ebene = 47, { breite = 620 } = {}) {
  const g = gruppe(b, ebene), st = b.stil, h = breite / 2;
  g.add(form(st, ellipse(0, 0, h, 46, 0, 26), 0x4a4038, { ordnung: 0, kontur: 0.9 }));
  g.add(form(st, ellipse(0, -6, h * 0.8, 30, 0, 22), 0x2a2420, { ordnung: 1, kontur: 0 }));
  for (let i = 0; i < 9; i++) { const u = i / 8, x = -h + u * breite, r = 26 + 22 * zufall(i, 3); g.add(form(st, [[x - r, 0], [x - r * 0.5, r * 0.9], [x + r * 0.4, r * 1.1], [x + r, 0.1 * r]], i % 2 ? 0x7a6e60 : 0x8a7c6a, { ordnung: 2, kontur: 0.8 })); }
  for (const sx of [-1, 1]) g.add(form(st, [[sx * h, 0], [sx * (h + 90), 22], [sx * (h + 130), -4], [sx * (h + 210), 26], [sx * (h + 204), 14], [sx * (h + 132), -16], [sx * (h + 92), 8]], 0x15131c, { ordnung: 0, kontur: 0.3 }));
  g.visible = false;
  return { gruppe: g, zeichne(x, y, k) { g.visible = k > 0.01; g.position.set(x, y, 0); g.scale.set(0.3 + 0.7 * k, 0.3 + 0.7 * k, 1); } };
}

/** Steinblock (zum Ziehen) mit Eisenring. setze(x, y, an) – Ursprung = Mitte unten. ring() = Weltpunkt des Rings. */
export function steinblock(b, ebene = 58, { breite = 300, hoehe = 240 } = {}) {
  const g = gruppe(b, ebene), st = b.stil, h = breite / 2;
  g.add(form(st, [[-h, 0], [h, 0], [h - 10, hoehe], [-h + 14, hoehe + 8]], 0x8a8478, { ordnung: 0, kontur: 1 }));
  g.add(form(st, [[-h + 14, hoehe + 8], [h - 10, hoehe], [h - 50, hoehe + 40], [-h + 50, hoehe + 46]], 0xa8a294, { ordnung: 1, kontur: 0.9 }));
  g.add(form(st, [[-h + 30, 40], [-h + 110, 60], [-h + 70, 130]], 0x767064, { ordnung: 2, kontur: 0 })); g.add(form(st, [[40, 150], [110, 170], [60, 200]], 0x767064, { ordnung: 2, kontur: 0 }));
  g.add(form(st, ellipse(h - 4, hoehe * 0.5, 22, 30, 0, 12), 0x3a3a44, { ordnung: 3, kontur: 0.7 })); g.add(form(st, ellipse(h - 4, hoehe * 0.5, 9, 15, 0, 8), 0x8a8478, { ordnung: 4, kontur: 0 }));
  g.visible = false;
  return { gruppe: g, setze(x, y, an = true) { g.visible = an; g.position.set(x, y, 0); }, ring: () => [g.position.x + h - 4, g.position.y + hoehe * 0.5] };
}

/** Kette zwischen zwei Weltpunkten (hängt leicht durch). setze(p0, p1, an) */
export function kettenZug(b, ebene = 59, n = 12) {
  const g = gruppe(b, ebene), gl = [];
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 20, 10, 0, 10), i % 2 ? 0x4a4a56 : 0x6a6a78, { ordnung: i, kontur: 0.7 }); g.add(o); gl.push(o); }
  g.visible = false;
  return { gruppe: g, setze(p0, p1, an = true, hang = 26) {
    g.visible = an; if (!an) return;
    const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / n / 36;
    gl.forEach((o, i) => { const u = (i + 0.5) / n; o.position.set(mische(p0[0], p1[0], u), mische(p0[1], p1[1], u) - hang * Math.sin(Math.PI * u), 0); o.rotation.z = a; o.scale.set(Math.max(0.6, L), 1, 1); });
  } };
}

/** Aufschlag ins Wasser: Säule, zwei Seitenfahnen, fliegende Tropfen, Ringe. zeichne(x, y, u 0…1, s) */
export function platsch(b, ebene = 60) {
  const g = gruppe(b, ebene), st = b.stil, W = 0xdff0fa, tr = [], ri = [];
  const saeule = form(st, [[-70, 0], [-56, 300], [-90, 420], [-30, 400], [0, 560], [34, 410], [86, 430], [56, 300], [70, 0]], W, { ordnung: 2, kontur: 0.9 });
  const fahnen = [-1, 1].map((sx) => form(st, [[sx * 40, 0], [sx * 150, 180], [sx * 260, 250], [sx * 210, 150], [sx * 300, 120], [sx * 190, 60], [sx * 120, 0]], 0xcfe6f6, { ordnung: 1, kontur: 0.9 }));
  g.add(saeule, ...fahnen);
  for (let i = 0; i < 14; i++) { const o = form(st, ellipse(0, 0, 14, 20, 0, 10), 0xeef8ff, { ordnung: 3, kontur: 0.6 }); g.add(o); tr.push(o); }
  for (let i = 0; i < 3; i++) { const o = flaeche(st, ellipse(0, 0, 200, 34, 0, 26), 0xeaf4ff, { ordnung: 0, alpha: 0.5 }); g.add(o); ri.push(o); }
  g.visible = false;
  return { gruppe: g, zeichne(x, y, u, s = 1) {
    g.visible = u > 0 && u < 1; if (!g.visible) return;
    g.position.set(x, y, 0); g.scale.setScalar(s);
    const k = u < 0.3 ? easeAus(u / 0.3) : 1 - ease((u - 0.3) / 0.7);
    saeule.scale.set(0.8 + 0.5 * k, Math.max(0.02, k), 1); fahnen.forEach((o) => o.scale.set(0.5 + 0.8 * easeAus(klemme(u * 2.2)), Math.max(0.02, k * 0.9), 1));
    tr.forEach((o, i) => { const a = 0.5 + 2.1 * zufall(i, 1), v = 520 + 520 * zufall(i, 2), q = u * 1.5; o.visible = q < 1.2; o.position.set(Math.cos(a) * v * q, 60 + Math.sin(a) * v * q - 900 * q * q, 0); o.scale.setScalar(0.7 + 0.8 * zufall(i, 4)); });
    ri.forEach((o, i) => { const v = klemme(u * 1.3 - i * 0.2); o.visible = v > 0 && v < 1; o.scale.set(0.3 + 2 * v, 0.3 + 1.4 * v, 1); });
  } };
}

/** Goldene Armreife am Handgelenk + weiße Manschette, die darüber gleitet. zeichne(fig, X, schieb 0…1, an) – nach fertig(fig) */
export function armreif(b, ebene = 65) {
  const g = gruppe(b, ebene), st = b.stil;
  const r1 = form(st, [[-40, -11], [40, -11], [44, 0], [40, 11], [-40, 11], [-44, 0]], 0xf2c232, { ordnung: 1, kontur: 0.8 }), r2 = form(st, [[-40, -11], [40, -11], [44, 0], [40, 11], [-40, 11], [-44, 0]], 0xf2c232, { ordnung: 1, kontur: 0.8 });
  const gl = form(st, [[-30, -4], [-8, -4], [-8, 4], [-30, 4]], 0xfff0a8, { ordnung: 2, kontur: 0 });
  const ma = form(st, [[-47, -34], [47, -34], [50, 34], [-50, 34]], 0xffffff, { ordnung: 3, kontur: 0.8 }), kn = form(st, ellipse(30, 0, 7, 7, 0, 8), 0xe8c040, { ordnung: 4, kontur: 0.5 });
  g.add(r1, r2, gl, ma, kn); g.visible = false;
  return { gruppe: g, zeichne(fig, X, schieb = 0, an = true) {
    g.visible = an && fig.wurzel.visible; if (!g.visible) return;
    const M = masse(fig), m = fig.wurzel.scale.x, a = fig.punkte()['unterarm_' + X].a + fig.wurzel.rotation.z;
    const P = (v) => punktWelt(fig, 'unterarm_' + X, [0, -M.UA * v]);
    const p1 = P(0.9), p2 = P(0.8), pg = P(0.9), pm = P(mische(0.52, 0.86, schieb));
    for (const [o, p] of [[r1, p1], [r2, p2], [gl, pg], [ma, pm], [kn, pm]]) { o.position.set(p[0], p[1], 0); o.rotation.z = a; o.scale.setScalar(m); }
  } };
}

/** Wasserblasen-Wischer (Zeitsprung unter Wasser → an Land): eine Wasserwand mit Blasen-Saum steigt von unten durchs ganze Bild und oben hinaus.
 *  zeichne(t, tMitte, dauer) – bei tMitte ist das Bild ganz von Wasser und Blasen bedeckt (dort den Ort wechseln). Kein Weiß-/Schwarzbild. */
export function blasenWisch(b, ebene = 86) {
  const g = gruppe(b, ebene), st = b.stil, HH = 1500, BB = 1500, bl = [];
  [[0x1c6a98, -HH, HH], [0x2a80ae, -HH * 0.45, HH * 0.5], [0x3a94c0, -HH * 0.1, HH * 0.15]].forEach(([c, y0, y1], i) => g.add(flaeche(st, RE(-BB, y0, BB, y1), c, { ordnung: i })));
  for (let i = 0; i < 70; i++) {
    const rand = i < 44, r = rand ? 90 + 110 * zufall(71, i) : 30 + 70 * zufall(72, i);
    const x = rand ? -BB + ((i % 22) / 21) * 2 * BB + 60 * (zufall(73, i) - 0.5) : (zufall(74, i) - 0.5) * 2 * BB;
    const y = rand ? (i < 22 ? HH : -HH) + 70 * (zufall(75, i) - 0.5) : (zufall(76, i) - 0.5) * 1.7 * HH;
    const o = new THREE.Object3D();
    o.add(form(st, ellipse(0, 0, r, r, 0, 20), rand ? 0x9adcf0 : 0x7cc8e2, { ordnung: 4 + i * 0.01, kontur: 0.8 }));
    o.add(flaeche(st, ellipse(-r * 0.3, r * 0.3, r * 0.28, r * 0.22, 0, 10), 0xeefaff, { ordnung: 5 + i * 0.01, alpha: 0.9 }));
    o.position.set(x, y, 0); g.add(o); bl.push({ o, x, y, i });
  }
  g.visible = false;
  return { gruppe: g, zeichne(t, tMitte, dauer = 0.7, { x = 540, y = 1000 } = {}) {
    const u = (t - tMitte) / dauer;                                   // −0.5 … 0.5
    g.visible = u > -0.5 && u < 0.5; if (!g.visible) return;
    g.position.set(x, y + u * 2 * (HH + 1500), 0);
    bl.forEach(({ o, x: bx, y: by, i }) => { o.position.set(bx + 26 * Math.sin(t * 9 + i), by + 30 * Math.sin(t * 7 + i * 1.3), 0); o.scale.setScalar(0.85 + 0.2 * Math.sin(t * 11 + i * 2)); });
  } };
}

// ---------------------------------------------------------------- Endfix 25.12.: Untertitel-Lage je Wortgruppe fest
/**
 * Eine Wortgruppe behält die Lage, die beim ersten Wort galt – wechselt mittendrin die Einstellung, lag sie sonst auf einem Gesicht
 * (und der Kopf-Schutz der Kamera sprang zwischen zwei Bändern hin und her). utFest legt für Zeitfenster die Lage fest:
 *   utFest(b, t, [[a, e, lage, schutz], …]);   VOR kamera() aufrufen;  a/e = Filmzeit (a = erstes Wort der Gruppe, e = erstes Wort der nächsten)
 * lage: 'oben' | 'mitte' | 'unten' (gilt für die Gruppe, die im Fenster beginnt); schutz: Band, aus dem kamera() die Köpfe hält
 * (Standard = lage, null = kein Band → Bildausschnitt genau wie geschrieben). Dazu autoUt aus dieser Datei statt aus hilf_plus nehmen.
 */
export function utFest(b, t, fenster) {
  b.__utFest = null;
  for (const [a, e, lage, schutz = lage] of fenster) {
    if (t < a - 1e-6 || t >= e - 1e-6) continue;
    b.__utFest = lage;
    if (schutz) { const y = 1920 - UT.lage[schutz]; b.__utBand = [y - 125, y + 125]; } else b.__utBand = null;
    return lage;
  }
  return null;
}
/** autoUt wie in hilf_plus; in einem utFest-Fenster gilt die feste Lage. */
export function autoUt(b, figs, opt) {
  const l = autoUtFrei(b, figs, opt);
  return b.__utFest ? (UT.auto = b.__utFest) : l;
}
