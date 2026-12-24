// Selbsttest des Geruests: zwei Strassenszenen mit Reissschwenk und Blende
import * as THREE from 'three';
import { folge, Kamera } from './folge.js';
import { makeCar } from './car.js';
import * as W from './world.js';
export async function build(R) {
  const strasse = (mood, c) => (R) => { const S = new THREE.Scene(), k = W.sky(S, mood, R); S.add(W.highway(mood)); const a = makeCar('coupe', c, { plate: 'DALE' }); S.add(a); const cam = new Kamera(); return { scene: S, cam, look: k.M.look, zeige: (t) => { a.position.x = t * 2; cam.stelle([[0, [7.6, 1.6, 2.6], [-1, 1.3, -0.6], 50], [3, [9, 1.4, 3], [3, 1.1, 0], 46]], t); } }; };
  return folge(R, { dauer: 3 }, [{ id: 'a', ab: 0, bau: strasse('day', 0xf00a24) }, { id: 'b', ab: 1, bau: strasse('dusk', 0x20b8b0), rein: { art: 'reiss' } }, { id: 'c', ab: 2, bau: strasse('day', 0xffffff), rein: { art: 'blende' } }]);
}
