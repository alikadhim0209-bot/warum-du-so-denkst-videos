// _pruef_ueb.js – Prüfstand der Code-Prüfung (Paket code_pruefung) für Übergänge. Aufruf: o=test:pruef_ueb;ohneut:1;q:PREVIEW
// Je Satz eine einfache Szene (Farbfläche mit Muster und Schrift). Die Übergänge liegen um satz(n).start.
//   Szene 1 (Satz 2): OHNE `ein`  → zeigt, was der Motor dann macht.
//   Szene 2–7: vordergrund flamme, segel, welle, zeitung, rauch, mantel (Punkt 14 im Bauplan 7b).
//   Szene 8: blinzeln (Ausweich für H01).  Szene 9: zoomBild ohne rechteck.  Szene 10: zoomBild mit rechteck (Schale der alten Szene).
//   Szene 11: vordergrund welle mit dauer 0.9 (beginnt 0,45 s vor der Grenze).
// Die Bildnummer jeder Grenze steht beim Laden in der Konsole (Zeile „pruef_ueb: Grenze …“). Ein Bild 4 bis 8 davor zeigt den Übergang.
// Alles hängt nur an t. Kein Zufall ohne Seed.
import * as THREE from 'three';
import { schriftMesh } from '../motor/buehne2d.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { gruppe } from './hilf_plus.js';
import { satz } from '../motor/zeit.js';

const SCHALE = [760, 620, 230];                                      // Bild-Pixel: Mitte x, Mitte y, Breite (9:16) – „Schale“ der alten Szene
const EIN = [
  null,
  undefined,                                                         // ohne ein
  { art: 'vordergrund', sorte: 'flamme', richtung: 'hoch' },
  { art: 'vordergrund', sorte: 'segel' },
  { art: 'vordergrund', sorte: 'welle' },
  { art: 'vordergrund', sorte: 'zeitung' },
  { art: 'vordergrund', sorte: 'rauch', richtung: 'hoch' },
  { art: 'vordergrund', sorte: 'mantel', richtung: 'rechts' },
  { art: 'blinzeln' },
  { art: 'zoomBild' },
  { art: 'zoomBild', rechteck: (alt) => alt?.schale?.() ?? [540, 960, 360] },
  { art: 'vordergrund', sorte: 'welle', dauer: 0.9 },
];
const NAME = ['0 Start', '1 ohne ein', '2 flamme', '3 segel', '4 welle', '5 zeitung', '6 rauch', '7 mantel', '8 blinzeln', '9 zoomBild ohne', '10 zoomBild Schale', '11 welle 0.9'];
// Die Grenzen hängen an den Satzzeiten. Mit jeder neuen zeiten.json ändern sich die Bildnummern. Darum nennt die Konsole sie beim Laden.
console.log('pruef_ueb: Grenze je Übergang (Bild = Sekunde × 30): ' + NAME.slice(1).map((n, i) => n + ' → Bild ' + Math.round(satz(i + 2).start * 30)).join(' | '));
const FARBEN = [[0x2f6f9f, 0xe9c46a], [0x7a4a2a, 0x9ad0a0], [0x243b55, 0xd97a5a], [0x4f8a4a, 0xf1e3c0]];

export const szenen = EIN.map((ein, i) => ({ id: 'pu' + i, von: i + 1, bis: i + 1, ut: 'aus', ...(ein ? { ein } : {}),
  baue(b) {
    const [f1, f2] = FARBEN[i % 4], g = gruppe(b, 10);
    b.hintergrund = new THREE.Color(f1);
    g.add(flaeche(b.stil, [[-800, -800], [1900, -800], [1900, 2800], [-800, 2800]], f1, { ordnung: 0 }));
    const dinge = [];
    for (let k = 0; k < 28; k++) { const o = form(b.stil, i % 2 ? ellipse(0, 0, 70, 70, 0, 20) : [[-70, -60], [70, -60], [70, 60], [-70, 60]], f2, { ordnung: 1 + k }); o.position.set(120 + (k % 4) * 280, 150 + Math.floor(k / 4) * 270, 0); g.add(o); dinge.push(o); }
    // die „Schale“: helle Ellipse mit rotem Rand an der Stelle SCHALE (Kamera steht fest, also Welt = Bild)
    const sch = form(b.stil, ellipse(0, 0, SCHALE[2] / 2, SCHALE[2] * 0.3, 0, 28), 0xfff4d8, { ordnung: 60 }); sch.position.set(SCHALE[0], SCHALE[1], 0); g.add(sch);
    const kern = form(b.stil, ellipse(0, 0, SCHALE[2] * 0.3, SCHALE[2] * 0.16, 0, 24), 0xc0392b, { ordnung: 61 }); kern.position.set(SCHALE[0], SCHALE[1], 0); g.add(kern);
    const hud = new THREE.Group(); b.hudEbene(hud, 97);
    const m = schriftMesh(NAME[i], { groesse: 64 }); m.position.set(540, 1500, 0); hud.add(m);
    return { schale: () => SCHALE, zeichne(t) { dinge.forEach((o, k) => { o.rotation.z = 0.3 * Math.sin(t * 2 + k); }); b.schaue(540, 960, 1, 0); } };
  } }));
