// Beispiel: Figur geht 3 s ueber eine Wiese, Kamera faehrt mit, Sonne mit Schatten, Figur blinzelt.
// Nutzt nur den Kern. ?ansicht=vorn -> Figur steht frontal (fuer figur_vorn.png).
import * as THREE from 'three';
import { erstelleBuehne } from 'kern/buehne.js';
import { sonne } from 'kern/licht.js';
import { boden, himmel, wolken, baum, laterne, stein } from 'kern/welt.js';
import { erstelleFigur } from 'kern/figur.js';
import { Gehen, stehen, blinzelPlan, gesicht, schaueZu } from 'kern/bewegung.js';
import { mitfahren, setzeKamera } from 'kern/kamera.js';

const ansicht = new URLSearchParams(location.search).get('ansicht');
const b = erstelleBuehne({ fov: 38 });
const { szene, kamera } = b;

const licht = sonne(szene, { richtung: [-0.55, 0.75, 0.55], schattenGroesse: b.vorschau ? 2048 : 4096, schattenBereich: 6 });
const sky = himmel(szene, { nebelDichte: 0.01 });
boden(szene, { art: 'gras' });
const wolk = wolken(szene, { anzahl: 7 });
const baeume = [
  baum(szene, { position: [-3.5, 0, -5], hoehe: 4.5, seed: 11 }),
  baum(szene, { position: [1.5, 0, -7], hoehe: 5.5, seed: 12 }),
  baum(szene, { position: [5, 0, -4.5], hoehe: 4, seed: 13 }),
  baum(szene, { position: [-7, 0, -9], hoehe: 6, seed: 14 }),
];
laterne(szene, { position: [3.2, 0, -1.6], hoehe: 3.6 });
stein(szene, { position: [-1.2, 0, 1.2], groesse: 0.25, seed: 4 });
stein(szene, { position: [2.4, 0, 0.9], groesse: 0.18, seed: 9 });

const figur = erstelleFigur();
szene.add(figur.wurzel);

const DAUER = 3;
const gehen = new Gehen(figur, { start: [-1.6, 0], ziel: [1.6, 0], dauer: DAUER, anlauf: 0.5, auslauf: 0.5 });
const plan = blinzelPlan(DAUER, { erstes: 0.8, extra: [2.3] });

b.registriere((t) => {
  if (ansicht === 'kopf') { // Nahaufnahme Gesicht (Pruefung)
    stehen(figur, 0, { position: [0, 0] });
    gesicht(figur, 0, { plan: [] });
    setzeKamera(kamera, new THREE.Vector3(0.25, 1.68, 0.75), new THREE.Vector3(0, 1.64, 0), 30);
  } else if (ansicht === 'vorn') {
    stehen(figur, 0, { position: [0, 0] });
    gesicht(figur, 0, { plan: [] });
    setzeKamera(kamera, new THREE.Vector3(0, 1.0, 4.6), new THREE.Vector3(0, 0.9, 0), 38);
  } else {
    gehen.anwenden(t);
    schaueZu(figur, gehen.positionBei(t + 1).setY(1.55).add(new THREE.Vector3(0, 0, 1.5)), 0.4);
    gesicht(figur, t, { plan });
    mitfahren(kamera, t, {
      zielBei: (tt) => gehen.positionBei(tt),
      versatz: [3.0, 1.15, 3.1],
      blickHoehe: 0.95,
      nachlauf: 0.15,
    });
  }
  // lebendiger Hintergrund
  for (const bm of baeume) bm.aktualisiere(t);
  wolk.aktualisiere(t);
  sky.folge(kamera.position);
  licht.folge(figur.wurzel.position.clone(), kamera.position);
});
