// Kamerafahrten im Stil des Originals: eine lange, weiche Fahrt statt vieler Schnitte.
// Unterschied zu cam.stelle: dort haelt die Kamera an JEDEM Schluesselbild an (stop and go). Hier laeuft sie in einem Schwung durch alle Punkte.
import * as THREE from 'three';
import { an31 } from './kamera31.js';
const V = THREE.Vector3;

// Weiche Bahn durch Schluesselwerte K = [[t, [zahlen]], ...] (Hermite, ungleiche Abstaende, kein Ueberschwingen bei gleichen Nachbarwerten)
export function schwung(K, t, { ruheAn = false, ruheAus = false } = {}) {
  const n = K.length; if (n === 1 || t <= K[0][0]) return n > 1 && !ruheAn ? K[0][1].map((v, k) => v + tang(K, 0, k) * Math.max(-0.5, t - K[0][0])) : [...K[0][1]];
  if (t >= K[n - 1][0]) return ruheAus ? [...K[n - 1][1]] : K[n - 1][1].map((v, k) => v + tang(K, n - 1, k) * Math.min(0.5, t - K[n - 1][0]));
  if (n === 2 && an31()) { const h = K[1][0] - K[0][0], u = (t - K[0][0]) / h; t = K[0][0] + h * (0.6 * u + 0.4 * u * u * (3 - 2 * u)); } // Regel 31: weich an, weich aus, ohne zu stehen
  let i = 1; while (t >= K[i][0]) i++;
  const a = K[i - 1], b = K[i], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
  return a[1].map((v, k) => { const w = b[1][k], m0 = i === 1 && ruheAn ? 0 : tang(K, i - 1, k), m1 = i === n - 1 && ruheAus ? 0 : tang(K, i, k); return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * w + (u3 - u2) * h * m1; });
}
// Steigung im Punkt i: gewichtetes Mittel, an Umkehrpunkten 0 (monoton, also kein Ausbrechen)
function tang(K, i, k) {
  const s = (j) => (K[j + 1][1][k] - K[j][1][k]) / (K[j + 1][0] - K[j][0]), n = K.length;
  if (i === 0) return s(0); if (i === n - 1) return s(n - 2);
  const a = s(i - 1), b = s(i); if (a * b <= 0) return 0;
  const h0 = K[i][0] - K[i - 1][0], h1 = K[i + 1][0] - K[i][0], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
  return (w1 + w2) / (w1 / a + w2 / b);
}
const flach = (K, fov0) => K.map(([t, p, z, f = fov0]) => [t, [...p, ...z, f]]);
const setz = (cam, W, t, o) => cam.stelle([[0, [W[0], Math.max(o.boden ?? 0.28, W[1]), W[2]], [W[3], W[4], W[5]], W[6]]], t, o);

// 1) Freie Fahrt: K = [[t, [x,y,z], [zx,zy,zz], fov], ...]  Weltkoordinaten
export const fliege = (cam, K, t, o = {}) => setz(cam, schwung(flach(K, o.fov ?? 50), t, o), t, o);

// 2) Kamera haengt an einem fahrenden Auto (oder an irgendetwas mit Ort und Richtung): Punkte in Autokoordinaten [vor, hoch, rechts]
//    traeger: {p:[x,y,z]|Vector3, r: Drehung um y}  – r=0 heisst Fahrt nach +x. Hoehe zaehlt ab Fahrbahn (nick/federn des Autos wackeln die Kamera nicht).
export function anAuto(cam, traeger, K, t, o = {}) {
  const W = schwung(flach(K, o.fov ?? 50), t, o), p = traeger.p.isVector3 ? traeger.p.toArray() : traeger.p, c = Math.cos(traeger.r || 0), s = Math.sin(traeger.r || 0);
  const um = (a, b, d) => [p[0] + a * c + d * s, (o.hoch ?? 0) + b, p[2] - a * s + d * c];
  return setz(cam, [...um(W[0], W[1], W[2]), ...um(W[3], W[4], W[5]), W[6]], t, o);
}
// 3) Umkreisen: K = [[t, winkel, abstand, hoehe, zielhoehe, fov, seitversatz], ...] um mitte [x,z] (darf je Bild wandern).
//    winkel in Grad: 0 = Kamera steht auf +x, 90 = auf +z, -90 = auf -z. seitversatz schiebt das Ziel quer zur Blickrichtung (+ = Motiv rueckt nach links im Bild).
export function umkreise(cam, [mx, mz], K, t, o = {}) {
  const [w, d, h, zh, f, q] = schwung(K.map(([a, w, d, h, zh = 1.4, f = 50, q = 0]) => [a, [w, d, h, zh, f, q]]), t, o), a = (w * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return setz(cam, [mx + c * d, h, mz + s * d, mx - s * -q, zh, mz + c * -q, f], t, o);
}
// 4) Kran: von nah (Motiv) nach hoch und weit, so dass die Welt aufgeht. ziel [x,y,z] Motiv, richtung in Grad (wo die Kamera steht), nah/weit = Abstand, tief/hoch = Hoehe
export function kran(cam, ziel, t, { t0 = 0, t1 = 3, richtung = -90, dreh = 20, nah = 6, weit = 38, tief = 1.6, hoch = 17, fov = [46, 56], blickweit = 14, rueckwaerts = false, ...o } = {}) {
  let u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); u = u * u * (3 - 2 * u); if (rueckwaerts) u = 1 - u;
  const g = u ** 1.35, a = ((richtung + dreh * u) * Math.PI) / 180, d = nah * (weit / nah) ** g, h = tief + (hoch - tief) * g, c = Math.cos(a), s = Math.sin(a);
  return setz(cam, [ziel[0] + c * d, h, ziel[2] + s * d, ziel[0] - c * blickweit * g, ziel[1] * (1 - g) + 1.5 * g, ziel[2] - s * blickweit * g, fov[0] + (fov[1] - fov[0]) * g], t, o);
}

// Abgemessene Fahrten des Originals (Autokoordinaten [vor, hoch, rechts]); mit anAuto(cam, traeger, ORIGINAL.xyz(t0), t) benutzen
export const ORIGINAL = {
  // 18.7-27.6 s: EINE Fahrt von 9 s. Erst frontal vor dem Wagen, dann langsam links herum, bis Verfolger und Nachbarwagen und die Haeuser am Rand zu sehen sind
  vorndrauf: (a = 0, l = 9) => [[a, [8.6, 1.75, 0.5], [-9, 2.35, -1.1], 46], [a + l * 0.33, [8.4, 1.8, -0.4], [-9, 2.4, -1.6], 47], [a + l * 0.55, [7.2, 1.95, -3.3], [-9, 2.5, -1.2], 49], [a + l, [5.2, 2.35, -5.6], [-10, 2.3, 2.6], 50]],
  // 16.2-18.6 s: von der Seite neben dem Wagen her, der Wagen zieht nach vorn aus dem Bild, der naechste rueckt nach
  seite: (a = 0, l = 2.4) => [[a, [1.9, 1.55, -5.6], [-0.9, 1.7, 3], 50], [a + l, [-3.6, 1.6, -5.9], [-4.6, 1.75, 3], 50]],
  // 1.2-4.4 s: tief am Strassenrand, Wagen kommt aus der Ferne ins Bild (Kamera steht in der Welt, Punkte relativ zum Endpunkt des Wagens)
  ankunft: (a = 0, l = 3.2) => [[a, [9.5, 1.5, -2.2], [-14, 2.3, 0.4], 48], [a + l, [6.4, 1.6, -3.4], [-12, 2.0, 1.2], 50]],
};
