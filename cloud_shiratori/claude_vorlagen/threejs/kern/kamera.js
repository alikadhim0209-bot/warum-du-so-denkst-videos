// kamera.js – Kamerafahrten ohne Schnitt: Keyframes mit Easing, Push-in, Mitfahren.
// Alles rein aus t berechnet (kein Aufsummieren) -> deterministisch.
import * as THREE from 'three';
import { easing, klemme, mix } from './zeit.js';

const v3 = (a) => (a.isVector3 ? a.clone() : new THREE.Vector3(...a));

/**
 * Kamerafahrt aus Keyframes:
 *   [{ t: 0, pos: [x,y,z], ziel: [x,y,z], fov: 40, ease: 'einAus' }, ...]
 * Positionen werden als Catmull-Rom-Kurve verbunden (weich, kein Knick an Keyframes).
 * ease eines Keyframes gilt fuer den Abschnitt BIS zu diesem Keyframe.
 */
export class Kamerafahrt {
  constructor(keyframes) {
    this.k = keyframes.map((k) => ({ ...k, pos: v3(k.pos), ziel: v3(k.ziel) }));
    this.kurvePos = this.k.length > 1 ? new THREE.CatmullRomCurve3(this.k.map((k) => k.pos), false, 'centripetal') : null;
    this.kurveZiel = this.k.length > 1 ? new THREE.CatmullRomCurve3(this.k.map((k) => k.ziel), false, 'centripetal') : null;
  }
  /** Liefert {pos, ziel, fov} fuer Zeit t. */
  bei(t) {
    const k = this.k;
    if (k.length === 1 || t <= k[0].t) return { pos: k[0].pos.clone(), ziel: k[0].ziel.clone(), fov: k[0].fov };
    const n = k.length - 1;
    if (t >= k[n].t) return { pos: k[n].pos.clone(), ziel: k[n].ziel.clone(), fov: k[n].fov };
    let i = 0;
    while (t > k[i + 1].t) i++;
    const a = k[i], b = k[i + 1];
    const f = (easing[b.ease ?? 'einAus'] ?? easing.einAus)(klemme((t - a.t) / (b.t - a.t)));
    const u = (i + f) / n; // Parameter auf der Kurve (gleich verteilt je Keyframe)
    return {
      pos: this.kurvePos.getPoint(u),
      ziel: this.kurveZiel.getPoint(u),
      fov: a.fov !== undefined && b.fov !== undefined ? mix(a.fov, b.fov, f) : a.fov ?? b.fov,
    };
  }
  /** Setzt die Kamera fuer Zeit t. */
  anwenden(kamera, t) {
    const z = this.bei(t);
    setzeKamera(kamera, z.pos, z.ziel, z.fov);
    return z;
  }
}

export function setzeKamera(kamera, pos, ziel, fov) {
  kamera.position.copy(pos);
  if (fov !== undefined && kamera.fov !== fov) {
    kamera.fov = fov;
    kamera.updateProjectionMatrix();
  }
  kamera.lookAt(ziel);
  kamera.updateMatrixWorld();
}

/**
 * Push-in (A2: Standbild verboten -> langsam hineinfahren mit leichter Bewegung).
 * Faehrt in `dauer` s von pos auf ziel um `anteil` naeher (Standard 15 %), mit leichtem Schweben.
 */
export function pushIn(kamera, t, { pos, ziel, dauer = 5, anteil = 0.15, schweben = 0.01, fov } = {}) {
  const p = v3(pos), z = v3(ziel);
  const f = easing.sanft(klemme(t / dauer));
  const aktuell = p.clone().lerp(z, anteil * f);
  aktuell.x += Math.sin(t * 0.7) * schweben;
  aktuell.y += Math.sin(t * 0.53 + 1.3) * schweben;
  setzeKamera(kamera, aktuell, z, fov);
}

/**
 * Mitfahren: Kamera folgt einem Ziel (Funktion t -> Vector3) mit festem Versatz.
 * Verzoegerung `nachlauf` in s (aus der Bahn zu t - nachlauf berechnet, nicht aufsummiert).
 */
export function mitfahren(kamera, t, { zielBei, versatz = [0, 1.5, 5], blickHoehe = 1.2, nachlauf = 0.25, fov } = {}) {
  const ziel = zielBei(Math.max(0, t - nachlauf));
  const jetzt = zielBei(t);
  const pos = ziel.clone().add(v3(versatz));
  const blick = jetzt.clone().lerp(ziel, 0.5);
  blick.y += blickHoehe;
  setzeKamera(kamera, pos, blick, fov);
}
