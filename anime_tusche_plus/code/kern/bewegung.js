// bewegung.js – Gehen (Fusskontakt ohne Rutschen), Stehen/Atmen, Blinzeln, Lippen-Sync, Blick.
// Beine laufen ueber analytische 2-Knochen-IK: der Fuss steht waehrend der Standphase
// FEST an einem Weltpunkt (an die Strecke gekoppelt, nicht an die Zeit) -> kein Rutschen,
// auch bei Anlauf und Auslauf. Knie beugen immer nach vorn (Pol = Blickrichtung).
import * as THREE from 'three';
import { klemme, mix, glatt, bruch, grad, zufall, streckenAnteil } from './zeit.js';

const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _v = new THREE.Vector3();

/** Knochen so drehen, dass seine lokale -Y-Achse in Weltrichtung `richtung` zeigt, +Z nahe `vor`. */
function richteKnochen(bone, richtung, vor) {
  const y = richtung.clone().normalize().negate();
  const z = vor.clone().addScaledVector(y, -vor.dot(y)).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  _m.makeBasis(x, y, z);
  _q.setFromRotationMatrix(_m);
  bone.parent.getWorldQuaternion(_q2);
  bone.quaternion.copy(_q2.invert().multiply(_q));
  bone.updateMatrixWorld(true);
}

/** Weltdrehung eines Knochens setzen. */
function setzeWeltDrehung(bone, qWelt) {
  bone.parent.getWorldQuaternion(_q2);
  bone.quaternion.copy(_q2.invert().multiply(qWelt));
  bone.updateMatrixWorld(true);
}

/**
 * Bein-IK: Knoechel auf Weltpunkt `knoechel`, Fuss mit Weltdrehung `fussQ`.
 * Liefert den Fehler (m), falls das Ziel nicht erreichbar war (sollte 0 sein).
 */
export function beinIK(figur, S, knoechel, fussQ, vor) {
  const M = figur.masse;
  const ob = figur.knochen[`oberschenkel_${S}`];
  const us = figur.knochen[`unterschenkel_${S}`];
  const fu = figur.knochen[`fuss_${S}`];
  const H = ob.getWorldPosition(new THREE.Vector3());
  const d = knoechel.clone().sub(H);
  const laenge = d.length();
  const a = M.oberschenkel, b = M.unterschenkel;
  const dist = klemme(laenge, Math.abs(a - b) + 0.01, (a + b) * 0.9999);
  const u = d.normalize();
  const cosA = klemme((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1);
  const sinA = Math.sqrt(1 - cosA * cosA);
  const pol = vor.clone().addScaledVector(u, -vor.dot(u)).normalize();
  const K = H.clone().addScaledVector(u, a * cosA).addScaledVector(pol, a * sinA);
  const A = H.clone().addScaledVector(u, dist);
  richteKnochen(ob, K.clone().sub(H), vor);
  richteKnochen(us, A.clone().sub(K), vor);
  setzeWeltDrehung(fu, fussQ);
  return laenge - dist;
}

// ---------------------------------------------------------------------------
// Gehen
// ---------------------------------------------------------------------------
const STAND = 0.6; // Anteil Standphase je Bein
const PHI0 = 0.05; // Start/Ende in Doppel-Standphase (beide Fuesse am Boden)

/**
 * new Gehen(figur, { start:[x,z], ziel:[x,z], tStart, dauer, anlauf, auslauf, schritt })
 * Die Schrittlaenge wird leicht angepasst, damit die Figur am Ziel mit beiden Fuessen steht.
 * Echte Geschwindigkeit: Strecke / Dauer sollte ca. 1,2–1,5 m/s ergeben.
 */
export class Gehen {
  constructor(figur, o) {
    this.figur = figur;
    this.start = new THREE.Vector3(o.start[0], 0, o.start[1]);
    this.ziel = new THREE.Vector3(o.ziel[0], 0, o.ziel[1]);
    this.tStart = o.tStart ?? 0;
    this.dauer = o.dauer;
    this.anlauf = o.anlauf ?? 0.6;
    this.auslauf = o.auslauf ?? 0.6;
    this.richtung = this.ziel.clone().sub(this.start);
    this.D = this.richtung.length();
    this.richtung.normalize();
    this.seite = new THREE.Vector3(this.richtung.z, 0, -this.richtung.x); // links der Figur
    this.gier = Math.atan2(this.richtung.x, this.richtung.z);
    const L0 = o.schritt ?? 0.68;
    const m = Math.max(0, Math.round(this.D / (2 * L0) - 0.5));
    this.L = this.D / (2 * m + 1);
    this.spur = o.spur ?? 0.1; // halber Fussabstand
    this.armSchwung = o.armSchwung ?? 22;
    this.vmax = this.D / (this.dauer - this.anlauf / 2 - this.auslauf / 2);
  }
  strecke(t) {
    return this.D * streckenAnteil(t - this.tStart, this.dauer, this.anlauf, this.auslauf);
  }
  /** Bodenposition der Figur zur Zeit t (fuer Kamera). */
  positionBei(t) {
    return this.start.clone().addScaledVector(this.richtung, this.strecke(t));
  }
  geschwindigkeit(t) {
    const h = 1 / 120;
    return (this.strecke(t + h) - this.strecke(t - h)) / (2 * h);
  }

  // Fusszustand in Pfad-Koordinaten: f (vor), y (Knoechelhoehe), neigung (Grad, + = Ferse hoch)
  fuss(phi, versatz) {
    const M = this.figur.masse;
    const L2 = 2 * this.L;
    const q = phi - versatz;
    const k = Math.floor(q);
    const p = q - k;
    const pflanze = (kk) => (kk + STAND / 2 - PHI0 + versatz) * L2;
    const h = M.knoechel;
    const ballen = (f0, th) => ({ // Abrollen ueber den Ballen, th = Ferse hoch (Grad)
      f: f0 + M.ballVor - M.ballVor * Math.cos(grad(th)) + h * Math.sin(grad(th)),
      y: M.ballVor * Math.sin(grad(th)) + h * Math.cos(grad(th)),
      neigung: th,
    });
    const ferse = (f0, ph) => ({ // Aufsetzen ueber die Ferse, ph = Spitze hoch (Grad)
      f: f0 - M.ferseHinten + M.ferseHinten * Math.cos(grad(ph)) - h * Math.sin(grad(ph)),
      y: M.ferseHinten * Math.sin(grad(ph)) + h * Math.cos(grad(ph)),
      neigung: -ph,
    });
    const TH = 28, PH = 12;
    if (p < STAND) {
      const f0 = pflanze(k);
      if (p < 0.07) return ferse(f0, PH * (1 - glatt(0, 0.07, p)));
      if (p > 0.4) return ballen(f0, TH * glatt(0.4, STAND, p));
      return { f: f0, y: h, neigung: 0 };
    }
    const u = (p - STAND) / (1 - STAND);
    const a = ballen(pflanze(k), TH);
    const b = ferse(pflanze(k + 1), PH);
    const e = glatt(0, 1, u);
    return {
      f: mix(a.f, b.f, e),
      y: mix(a.y, b.y, u) + Math.sin(Math.PI * u) * 0.085,
      neigung: mix(a.neigung, b.neigung, glatt(0, 0.85, u)),
    };
  }

  /** Pose fuer Zeit t setzen. Liefert { phi, v, fehler }. */
  anwenden(t) {
    const f = this.figur;
    const K = f.knochen;
    const M = f.masse;
    const d = this.strecke(t);
    const v = this.geschwindigkeit(t);
    const tempo = klemme(v / this.vmax);
    const phi = PHI0 + d / (2 * this.L);
    const c = Math.cos(2 * Math.PI * phi);

    f.grundhaltung();
    f.wurzel.position.copy(this.start).addScaledVector(this.richtung, d);
    f.wurzel.rotation.set(0, this.gier, 0);

    // Oberkoerper: leichte Vorlage, Becken dreht mit dem vorderen Bein, Brust gegengleich
    const atem = Math.sin((2 * Math.PI * t) / 3.6);
    f.setze('becken', { y: -5 * c * tempo });
    f.setze('wirbel', { x: 3 * tempo + 1, y: 4 * c * tempo });
    f.setze('brust', { x: 1 + atem * 0.8, y: 5 * c * tempo });
    f.setze('hals', { x: -2 * tempo, y: -4 * c * tempo });
    f.setze('kopf', { x: 2 });

    // Arme gegengleich zu den Beinen (linker Arm vor, wenn rechtes Bein vor)
    const A = this.armSchwung * tempo;
    f.setze('oberarm_L', { x: A * c, z: 6 });
    f.setze('oberarm_R', { x: -A * c, z: -6 });
    f.setze('unterarm_L', { x: -(12 + 18 * Math.max(0, -c) * tempo) });
    f.setze('unterarm_R', { x: -(12 + 18 * Math.max(0, c) * tempo) });
    f.setze('schulter_L', { x: -3 * c * tempo });
    f.setze('schulter_R', { x: 3 * c * tempo });
    f.greifen('L', 0.2);
    f.greifen('R', 0.2);

    // Becken: Hoehe mit Wippen, dann so weit absenken, dass beide Beine ihr Ziel erreichen
    const fussL = this.fuss(phi, 0);
    const fussR = this.fuss(phi, 0.5);
    const wipp = 0.012 * Math.cos(4 * Math.PI * (phi - 0.3)) * tempo;
    K.becken.position.set(0, M.beckenHoehe - 0.015 + wipp, 0);
    f.wurzel.updateMatrixWorld(true);

    const welt = (fz, s) =>
      this.start.clone()
        .addScaledVector(this.richtung, fz.f)
        .addScaledVector(this.seite, s * this.spur)
        .setY(fz.y);
    const zielL = welt(fussL, 1);
    const zielR = welt(fussR, -1);
    const reich = (M.oberschenkel + M.unterschenkel) * 0.992;
    let senken = 0;
    for (const [S, z] of [['L', zielL], ['R', zielR]]) {
      const H = K[`oberschenkel_${S}`].getWorldPosition(new THREE.Vector3());
      const hor = Math.hypot(H.x - z.x, H.z - z.z);
      const maxY = z.y + Math.sqrt(Math.max(0, reich * reich - hor * hor));
      senken = Math.max(senken, H.y - maxY);
    }
    K.becken.position.y -= senken;
    f.wurzel.updateMatrixWorld(true);

    const gierQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.gier);
    const fussQ = (n) => gierQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), grad(n)));
    let fehler = 0;
    fehler = Math.max(fehler, beinIK(f, 'L', zielL, fussQ(fussL.neigung), this.richtung));
    fehler = Math.max(fehler, beinIK(f, 'R', zielR, fussQ(fussR.neigung), this.richtung));
    // Zehen bleiben beim Abrollen flach am Boden
    f.setze('zehen_L', { x: -Math.max(0, fussL.neigung) * (fussL.y < M.knoechel + 0.06 ? 1 : 0.4) });
    f.setze('zehen_R', { x: -Math.max(0, fussR.neigung) * (fussR.y < M.knoechel + 0.06 ? 1 : 0.4) });
    f.wurzel.updateMatrixWorld(true);
    return { phi, v, fehler };
  }
}

// ---------------------------------------------------------------------------
// Stehen mit Atmen und leichter Gewichtsverlagerung
// ---------------------------------------------------------------------------
export function stehen(figur, t, { position = [0, 0], gier = 0, seed = 1 } = {}) {
  const f = figur;
  const K = f.knochen;
  const M = f.masse;
  f.grundhaltung();
  f.wurzel.position.set(position[0], 0, position[1]);
  f.wurzel.rotation.set(0, gier, 0);
  const atem = Math.sin((2 * Math.PI * t) / 3.8 + seed);
  const wiegen = Math.sin((2 * Math.PI * t) / 7.3 + seed * 2);
  K.becken.position.set(wiegen * 0.012, M.beckenHoehe - 0.02, 0);
  f.setze('becken', { z: wiegen * 1.5 });
  f.setze('wirbel', { x: 1, z: -wiegen * 1.2 });
  f.setze('brust', { x: atem * 1.2 });
  f.setze('schulter_L', { z: atem * 1.5 });
  f.setze('schulter_R', { z: -atem * 1.5 });
  f.setze('hals', { x: -atem * 0.6 });
  f.wurzel.updateMatrixWorld(true);
  const vor = new THREE.Vector3(Math.sin(gier), 0, Math.cos(gier));
  const seite = new THREE.Vector3(vor.z, 0, -vor.x);
  const gierQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), gier);
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const ziel = new THREE.Vector3(position[0], M.knoechel, position[1]).addScaledVector(seite, s * 0.1);
    beinIK(f, S, ziel, gierQ, vor);
  }
}

// ---------------------------------------------------------------------------
// Gesicht: Blinzeln, Lippen-Sync, Blick
// ---------------------------------------------------------------------------

/** Deterministische Blinzel-Zeiten (alle 2,5–5 s) + eigene Zusatzzeiten. */
export function blinzelPlan(dauer, { seed = 7, erstes = 0.9, extra = [] } = {}) {
  const r = zufall(seed);
  const zeiten = [];
  for (let t = erstes; t < dauer; t += 2.5 + r() * 2.5) zeiten.push(t);
  return zeiten.concat(extra).sort((a, b) => a - b);
}

/** Lidwert 0 (offen) .. 1 (zu) fuer Zeit t. Ein Blinzeln dauert ca. 0,17 s. */
export function blinzeln(t, plan) {
  let w = 0;
  for (const s of plan) {
    const u = t - s;
    if (u < 0 || u > 0.17) continue;
    if (u < 0.06) w = Math.max(w, glatt(0, 0.06, u));
    else if (u < 0.09) w = 1;
    else w = Math.max(w, 1 - glatt(0.09, 0.17, u));
  }
  return w;
}

/**
 * Mundoeffnung 0..1 aus einer Wortzeiten-Liste [{ wort, start, ende }] (Sekunden,
 * z. B. aus ElevenLabs-Zeitstempeln oder faster-whisper). Silben = Vokalgruppen.
 * Zwischen Woertern und in Stille ist der Mund zu.
 */
export function mundOffen(t, wortzeiten = [], versatz = 0) {
  t -= versatz;
  for (const w of wortzeiten) {
    if (t < w.start || t > w.ende) continue;
    const silben = Math.max(1, (w.wort.toLowerCase().match(/[aeiouyäöü]+/g) || []).length);
    const u = ((t - w.start) / (w.ende - w.start)) * silben;
    const rand = glatt(0, 0.04, t - w.start) * glatt(0, 0.04, w.ende - t);
    const vokal = /[aä]/.test(w.wort.toLowerCase()) ? 1 : 0.8;
    return klemme(Math.pow(Math.sin(Math.PI * bruch(u)), 0.7) * vokal * rand);
  }
  return 0;
}

/** Kopf (Hals+Kopf) und Augen zu einem Weltpunkt drehen, innerhalb der Gelenkgrenzen. */
export function schaueZu(figur, punkt, anteil = 1) {
  const K = figur.knochen;
  figur.wurzel.updateMatrixWorld(true);
  const kopfPos = K.kopf.getWorldPosition(new THREE.Vector3());
  kopfPos.y += 0.1;
  const lokal = K.hals.parent.worldToLocal(new THREE.Vector3(...(punkt.isVector3 ? punkt.toArray() : punkt)));
  const vonHals = K.hals.parent.worldToLocal(kopfPos.clone());
  const d = lokal.sub(vonHals);
  const gier = (Math.atan2(d.x, d.z) * 180) / Math.PI * anteil;
  const nick = (-Math.atan2(d.y, Math.hypot(d.x, d.z)) * 180) / Math.PI * anteil;
  figur.setze('hals', { x: nick * 0.5, y: gier * 0.6 });
  figur.setze('kopf', { x: nick * 0.5, y: gier * 0.4 });
  figur.setzeBlick(gier * 0.3, -nick * 0.3);
}

/** Bequemer Gesichts-Aufruf pro Bild. */
export function gesicht(figur, t, { plan = [], wortzeiten = [], versatz = 0 } = {}) {
  figur.setzeLider(blinzeln(t, plan));
  figur.setzeMund(mundOffen(t, wortzeiten, versatz));
}
