// Vorbild-Fahrten des Originals im eigenen Baukasten: 0-9 s "vorndrauf" (Original 18.7-27.6), 9-12 Kran Vorstadt, 12-15 Kran Stadt, 15-18 Landstrasse von oben hinab
import { folge, Kamera } from './folge.js';
import * as O from './orte_aussen.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur } from './figur.js';
import { LOOKS } from './figur_looks.js';
import { imWagen, bewegung } from './helfer.js';
import { anAuto, umkreise, kran, fliege, ORIGINAL } from './fahrten.js';
const glas = { glasFront: 0.35, glasSeite: 0.4 };
export async function build(R) {
  const bahn = () => {
    const o = O.autobahn(R, { stimmung: 'sonnenuntergang', werbung: [], bruecken: [] }), cam = new Kamera();
    const A = [['limo', 0xf00a24, 0, 0, 'dale'], ['kombi', 0x20c8a0, -9, 0, 'ruhig'], ['pickup', 0x2a1f4a, -10, -3.7, 'kumpel']].map(([art, farbe, dx, z, l]) => { const a = new Fahrzeug(art, { farbe, ...glas, lichtkegel: true }); o.scene.add(a.g); const f = imWagen(a, LOOKS[l === 'ruhig' ? 'ruhigeFrau' : l], 'fahrer', { licht: 'abend' }); return { a, f, dx, z }; });
    return { scene: o.scene, look: o.look, cam, zeige(t) {
      const v = 21, x = v * t; for (const q of A) { const nah = q.dx ? q.dx - 26 * Math.max(0, 1 - t / (q.z ? 6.6 : 4)) ** 1.5 : 0; q.a.g.position.set(x + nah, 0, q.z); q.a.zeige({ strecke: x + nah, licht: 1 }, t); }
      anAuto(cam, { p: [x, 0, 0] }, ORIGINAL.vorndrauf(0, 9), t); for (const q of A) q.f.zeige({ gesicht: q.dx ? 'erschrocken' : 'dreist' }, cam, t); o.zeige(t, cam);
    } };
  };
  const hoch = (ort, st, ziel, k, wer) => () => { const o = O[ort](R, { stimmung: st }), cam = new Kamera(), f = new Figur(LOOKS.dale, { licht: 'tag' }); f.g.position.set(...ziel); o.scene.add(f.g); return { scene: o.scene, look: o.look, cam, zeige(T) { const t = T - wer; kran(cam, [ziel[0], 1.3, ziel[2]], t, { t0: 0, t1: 3, ...k }); f.zeige({ haltung: 'steht', gesicht: 'dreist' }, cam, t); o.zeige(t, cam); } }; };
  return folge(R, { dauer: 18 }, [{ id: 'bahn', ab: 0, bau: bahn }, { id: 'v', ab: 9, bau: hoch('vorstadt', 'tag', [-6, 0, 2], { richtung: 185, dreh: 25, weit: 46, hoch: 19 }, 9) }, { id: 's', ab: 12, bau: hoch('stadt', 'sonnenuntergang', [-10, 0, 1.6], { richtung: 176, dreh: 12, weit: 40, hoch: 17 }, 12) }, { id: 'v2', ab: 15, bau: hoch('vorstadt', 'nacht', [-3.4, 0, 11], { richtung: -110, dreh: -30, weit: 34, hoch: 13 }, 15) }]);
}
