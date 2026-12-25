// markenzeichen2d.js – Markenzeichen „One Piece“ mit „22“ darunter als Teil der Welt (CLAUDE.md Teil B), flach im Comic-Stil.
// Wie kern/markenzeichen.js, nur 2D: Bilderrahmen an der Wand, Holzschild, Aufdruck für Kiste/Fass.
// Rückgabe: THREE.Object3D (keine Group) zum Anhängen an eine Orts-Schicht:  schicht.add(rahmen(b, { x, y, breite, ordnung }))
// ordnung = renderOrder innerhalb der Schicht (über der Wand/Kiste, auf der das Zeichen sitzt).
// Regel: 2–4 Stellen im Video, mindestens 1× gut erkennbar, nie auf Gesichtern, fest am Gegenstand (rutscht nicht).
import * as THREE from 'three';
import { form, flaeche } from './effekte2d.js';
import { schriftMesh } from './buehne2d.js';

const TEXT = 'ani.verse', ZAHL = '22';   // Ali 13.12.: auch One-Piece-Videos tragen „ani.verse“

/** Schriftblock: Text, feine Linie, Zahl. Breite = Platz für den Block; Mitte = Ursprung. */
function block(b, breite, farbe, ordnung, { text = TEXT, zahl = ZAHL } = {}) {
  const o = new THREE.Object3D(), css = '#' + new THREE.Color(farbe).getHexString();
  const g1 = breite * 0.2, g2 = breite * 0.3;
  const t = schriftMesh(text, { groesse: g1, farbe: css, kontur: null, maxBreite: breite, sperrung: g1 * 0.02, ss: 3 });
  const z = schriftMesh(zahl, { groesse: g2, farbe: css, kontur: null, ss: 3 });
  t.position.y = g2 * 0.42; z.position.y = -g1 * 0.72;
  t.renderOrder = z.renderOrder = ordnung;
  const linie = flaeche(b.stil, [[-breite * 0.34, -1.5], [breite * 0.34, -1.5], [breite * 0.34, 1.5], [-breite * 0.34, 1.5]], farbe, { ordnung });
  linie.position.y = -g1 * 0.02;
  linie.scale.y = Math.max(1, breite / 110);
  o.add(t, linie, z);
  o.userData.hoehe = g1 * 1.2 + g2 * 1.1;
  return o;
}

/** Bilderrahmen an der Wand (Holzrahmen, helles Blatt, Nagel). x, y = Mitte, breite = Außenbreite in Pixeln. */
export function rahmen(b, { x = 0, y = 0, breite = 220, ordnung = 5000, holz = 0x8a5a33, blatt = 0xf3ead2, tinte = 0x1c1814, dreh = -0.02, text, zahl } = {}) {
  const o = new THREE.Object3D(), st = b.stil, w = breite / 2, h = breite * 0.36, r = breite * 0.07;
  o.add(flaeche(st, [[-w + 8, -h - 10], [w + 10, -h - 10], [w + 10, h - 8], [w, h - 8], [w, -h], [-w + 8, -h]], 0x0b0a0c, { ordnung, alpha: 0.22 }));  // Schatten an der Wand
  o.add(form(st, [[-w, -h], [w, -h], [w, h], [-w, h]], holz, { ordnung: ordnung + 1, kontur: Math.min(1, breite / 260) }));
  o.add(flaeche(st, [[-w + r * 0.35, h - r * 0.35], [w - r * 0.35, h - r * 0.35], [w - r * 0.35, h - r * 0.6], [-w + r * 0.35, h - r * 0.6]], 0xb9824f, { ordnung: ordnung + 2 }));
  o.add(form(st, [[-w + r, -h + r], [w - r, -h + r], [w - r, h - r], [-w + r, h - r]], blatt, { ordnung: ordnung + 3, kontur: Math.min(0.6, breite / 400) }));
  const bl = block(b, (breite - 2 * r) * 0.84, tinte, ordnung + 5, { text, zahl });
  bl.position.y = breite * 0.005;
  o.add(bl);
  o.add(form(st, [[-4, h + 3], [4, h + 3], [4, h + 11], [-4, h + 11]], 0x55585e, { ordnung: ordnung + 6, kontur: 0.35 }));            // Nagel
  o.position.set(x, y, 0); o.rotation.z = dreh;
  return o;
}

/** Holzschild (Brett mit Maserung, optional auf einem Pfosten). x, y = Mitte des Bretts; pfosten = Länge nach unten (0 = ohne). */
export function schild(b, { x = 0, y = 0, breite = 260, ordnung = 5000, holz = 0xa8733f, tinte = 0x2a1a10, pfosten = 0, dreh = 0.03, text, zahl } = {}) {
  const o = new THREE.Object3D(), st = b.stil, w = breite / 2, h = breite * 0.33, kf = Math.min(1, breite / 260);
  if (pfosten > 0) {
    o.add(form(st, [[-breite * 0.05, -h - pfosten], [breite * 0.05, -h - pfosten], [breite * 0.05, h * 0.3], [-breite * 0.05, h * 0.3]], 0x7a5230, { ordnung, kontur: kf }));
    o.add(flaeche(st, [[breite * 0.015, -h - pfosten], [breite * 0.05, -h - pfosten], [breite * 0.05, -h], [breite * 0.015, -h]], 0x0b0a0c, { ordnung: ordnung + 0.6, muster: 2 }));
  }
  const brett = new THREE.Object3D();
  brett.add(form(st, [[-w, -h + 6], [-w + 8, -h], [w - 6, -h + 3], [w, h - 8], [w - 10, h], [-w + 5, h - 4]], holz, { ordnung: ordnung + 1, kontur: kf }));
  for (const yy of [-h * 0.45, h * 0.5]) brett.add(flaeche(st, [[-w * 0.8, yy], [w * 0.75, yy + 3], [w * 0.75, yy + 6], [-w * 0.8, yy + 3]], 0x7a5230, { ordnung: ordnung + 2 }));  // Maserung
  for (const xx of [-w + 16, w - 16]) brett.add(form(st, [[xx - 4, -4], [xx + 4, -4], [xx + 4, 4], [xx - 4, 4]], 0x55585e, { ordnung: ordnung + 3, kontur: 0.3 }));                 // Nägel
  brett.add(block(b, breite * 0.7, tinte, ordnung + 5, { text, zahl }));
  brett.rotation.z = dreh;
  o.add(brett);
  o.position.set(x, y, 0);
  return o;
}

/** Kleiner Aufdruck/Etikett für Kiste, Fass, Tasse. grund = null → nur die Schrift (wie aufgemalt). */
export function aufdruck(b, { x = 0, y = 0, breite = 120, ordnung = 5000, grund = 0xf3ead2, tinte = 0x1c1814, dreh = 0.04, text, zahl } = {}) {
  const o = new THREE.Object3D(), st = b.stil, w = breite / 2, h = breite * 0.34;
  if (grund !== null) o.add(form(st, [[-w, -h], [w, -h + 3], [w - 2, h], [-w + 3, h - 2]], grund, { ordnung, kontur: Math.min(0.5, breite / 300) }));
  o.add(block(b, breite * (grund !== null ? 0.8 : 1), tinte, ordnung + 2, { text, zahl }));
  o.position.set(x, y, 0); o.rotation.z = dreh;
  return o;
}

// ---------------------------------------------------------------------------------------------------------------------
// ruffyleben01 (Ali 23.12.: „eingearbeitet statt aufgeklebt“): kleines Logo, das in den Träger EINGEARBEITET ist – ohne
// Grundplatte, in der Machart des Trägers. Logo: „ani.verse“ in geschwungener Schrift, darunter die „22“ in einem Ring
// zwischen zwei Linien. Farben aus der Szene wählen (farbe = Rille/Farbe/Faden, licht = helle Kante, grund = Farbe des Trägers).
//   schicht.add(zeichen(b, { art: 'geschnitzt', x, y, breite: 150, ordnung: 40, farbe: 0x6a4424, licht: 0xe8c898 }))
// art:  'geschnitzt' Holz (dunkle Rille + helle Kante)      'gebrannt' Holz (Brandzeichen, weicher Rand)
//       'gemalt'     Wand/Segel/Fass (Farbe mit Kratzern in der Farbe des Trägers → verwittert; grund angeben)
//       'gestickt'   Stoff/Kleidung (Faden mit Schatten, Stichrand ringsum)       'graviert' Metall (dunkle Rille, helle Gegenkante)
// Regeln: 2–4 Stellen im Film, 1× gut erkennbar, jedes Mal andere Machart, nie auf Gesichtern, hängt fest am Träger
// (an dessen Knoten/Schicht hängen, damit es jede Bewegung mitmacht). Kein eigenes Leuchten, keine harte Platte.
// ---------------------------------------------------------------------------------------------------------------------
const SCHOEN = 'Georgia, Gelasio, "Palatino Linotype", "Times New Roman", serif';   // Paket: Gelasio = freier Ersatz für Georgia (Linux)
const ring = (rx, ry, d, n = 28) => {
  const a = [], i = [];
  for (let k = 0; k <= n; k++) { const w = (k / n) * 2 * Math.PI; a.push([rx * Math.cos(w), ry * Math.sin(w)]); i.push([(rx - d) * Math.cos(w), (ry - d) * Math.sin(w)]); }
  return [...a, ...i.reverse()];
};
export function zeichen(b, { art = 'geschnitzt', x = 0, y = 0, breite = 150, ordnung = 5000, farbe = null, licht = null, grund = null, dreh = 0.02, text = TEXT, zahl = ZAHL } = {}) {
  const o = new THREE.Object3D(), st = b.stil, w = breite, g1 = w * 0.21, g2 = w * 0.2, d = Math.max(1.2, w * 0.014);
  const STD = { geschnitzt: [0x5a3a1e, 0xf0d2a0], gebrannt: [0x2e1a0c, null], gemalt: [0xf2ead8, null], gestickt: [0xf4e8c8, 0x30281e], graviert: [0x2a2c32, 0xe6eaf0] }[art] ?? [0x1c1814, null];
  const f = farbe ?? STD[0], l = licht ?? STD[1];
  let n = 0;
  const lage = (hex, dx, dy, alpha, sk = 1) => {
    const k = new THREE.Object3D(), css = '#' + new THREE.Color(hex).getHexString(), ord = ordnung + 0.01 * n++;
    const t = schriftMesh(text, { groesse: g1, farbe: css, kontur: null, schrift: SCHOEN, gewicht: 'italic 700', maxBreite: w * 0.96, ss: 3 });
    const z = schriftMesh(zahl, { groesse: g2, farbe: css, kontur: null, schrift: SCHOEN, gewicht: '700', ss: 3 });
    t.position.y = w * 0.12; z.position.y = -w * 0.155;
    t.material.opacity = z.material.opacity = alpha; t.renderOrder = z.renderOrder = ord;
    k.add(t, z);
    const r = flaeche(st, ring(w * 0.17, w * 0.125, d), hex, { ordnung: ord, alpha }); r.position.y = -w * 0.15; k.add(r);
    for (const s of [-1, 1]) {                                                                       // Linien links/rechts der 22, außen spitz
      const x0 = s * w * 0.2, x1 = s * w * 0.46;
      const li = flaeche(st, [[x0, d * 0.7], [x1, 0], [x0, -d * 0.7]], hex, { ordnung: ord, alpha }); li.position.y = -w * 0.15; k.add(li);
    }
    k.position.set(dx, dy, 0); k.scale.setScalar(sk);
    o.add(k);
  };
  const v = Math.max(1, w * 0.012);
  if (art === 'geschnitzt') { lage(l, v, -v, 0.75); lage(f, 0, 0, 0.92); }
  else if (art === 'graviert') { lage(l, -v * 0.8, v * 0.8, 0.6); lage(f, 0, 0, 0.85); }
  else if (art === 'gebrannt') { lage(f, 0, 0, 0.22, 1.035); lage(f, 0, 0, 0.82); }
  else if (art === 'gestickt') {
    lage(l, v * 0.8, -v * 0.8, 0.45); lage(f, 0, 0, 1);
    const N = 30, rx = w * 0.56, ry = w * 0.36;                                                       // Stichrand: kurze Fäden rund um das Zeichen
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 * Math.PI, m = flaeche(st, [[-w * 0.028, -d * 0.6], [w * 0.028, -d * 0.6], [w * 0.028, d * 0.6], [-w * 0.028, d * 0.6]], f, { ordnung: ordnung + 0.5 });
      m.position.set(rx * Math.cos(a), ry * Math.sin(a) - w * 0.01, 0); m.rotation.z = Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)); o.add(m);
    }
  } else {                                                                                            // gemalt
    lage(f, 0, 0, 0.86);
    if (grund !== null) for (let i = 0; i < 7; i++) {                                                 // Kratzer/abgeblätterte Stellen in der Farbe des Trägers
      const yy = (-0.26 + 0.075 * i + 0.02 * Math.sin(i * 7.3)) * w, xx = Math.sin(i * 4.1) * w * 0.25, br = w * (0.1 + 0.08 * Math.abs(Math.sin(i * 2.7)));
      o.add(flaeche(st, [[xx - br, yy], [xx + br, yy + d * 0.5], [xx + br * 0.8, yy + d * 1.3], [xx - br * 0.7, yy + d * 0.9]], grund, { ordnung: ordnung + 0.6, alpha: 0.8 }));
    }
  }
  o.position.set(x, y, 0); o.rotation.z = dreh;
  return o;
}
