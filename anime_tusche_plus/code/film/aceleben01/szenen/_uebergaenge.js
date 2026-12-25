// _uebergaenge.js – Prüfstand für die neuen Übergänge (o=test:uebergaenge;ohneut:1): je Satz eine einfache Szene (Farbfläche mit Muster),
// dazwischen die neuen Vordergrund-Sorten und der Reißschwenk hoch/runter. Die Übergänge liegen um satz(n).start.
import * as THREE from 'three';
import { schriftMesh } from '../motor/buehne2d.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { gruppe } from './hilf_plus.js';

const EIN = [null, { art: 'vordergrund', sorte: 'welle' }, { art: 'vordergrund', sorte: 'rauch', richtung: 'links' }, { art: 'vordergrund', sorte: 'schnee' },
  { art: 'vordergrund', sorte: 'flamme', richtung: 'hoch' }, { art: 'vordergrund', sorte: 'wolke', richtung: 'runter' }, { art: 'vordergrund', sorte: 'nebel', richtung: 'links' },
  { art: 'vordergrund', sorte: 'blasen', richtung: 'hoch' }, { art: 'vordergrund', sorte: 'zeitung' }, { art: 'reissschwenk', richtung: 'hoch' }, { art: 'reissschwenk', richtung: 'runter' },
  { art: 'vordergrund', sorte: 'segel' }, { art: 'reissschwenk', richtung: 'links' }];
const FARBEN = [[0x2f6f9f, 0xe9c46a], [0x7a4a2a, 0x9ad0a0], [0x243b55, 0xd97a5a], [0x4f8a4a, 0xf1e3c0]];

export const szenen = EIN.map((ein, i) => ({ id: 'ue' + i, von: i + 1, bis: i + 1, ut: 'aus', ...(ein ? { ein: { dauer: 0.9, ...ein } } : {}),
  baue(b) {
    const [f1, f2] = FARBEN[i % 4], g = gruppe(b, 10);
    b.hintergrund = new THREE.Color(f1);
    g.add(flaeche(b.stil, [[-800, -800], [1900, -800], [1900, 2800], [-800, 2800]], f1, { ordnung: 0 }));
    const dinge = [];
    for (let k = 0; k < 28; k++) { const o = form(b.stil, i % 2 ? ellipse(0, 0, 70, 70, 0, 20) : [[-70, -60], [70, -60], [70, 60], [-70, 60]], f2, { ordnung: 1 + k }); o.position.set(120 + (k % 4) * 280, 150 + Math.floor(k / 4) * 270, 0); g.add(o); dinge.push(o); }
    const hud = new THREE.Group(); b.hudEbene(hud, 97);
    const m = schriftMesh(ein ? `${i}: ${ein.sorte ?? ein.art} ${ein.richtung ?? 'rechts'}` : '0: Start', { groesse: 60 }); m.position.set(540, 1500, 0); hud.add(m);
    return { zeichne(t) { dinge.forEach((o, k) => { o.rotation.z = 0.3 * Math.sin(t * 2 + k); }); b.schaue(540, 960, 1, 0); } };
  } }));
