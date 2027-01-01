// Schaukasten zum Pruefen der Aussenorte: --q "ort=vorstadt&stimmung=tag&sicht=a,b"  (je Sicht eine Sekunde)
import * as THREE from 'three';
import { Kamera } from './folge.js';
import * as A from './orte_aussen.js';
import { makeCar } from './car.js';
const KAM = {
  autobahn: {
    vorn: [[7.6, 1.6, 4.4], [-14, 2.7, -1.5], 50], // wie orig 2
    seite: [[2.2, 1.9, 5.4], [-9, 3.4, 12.5], 50], // wie orig 16.4 (Blick nach hinten rechts)
    abend: [[9.5, 2.0, 1.2], [-20, 3.3, 2.6], 48], // wie orig 19
    nachbar: [[-1, 2.6, -5.2], [6, 3.6, 12], 48], // wie orig 25
    cockpit: [[-6, 1.35, 0], [30, 2.6, 0], 48], // wie orig 56.6
    tafel: [[46, 2.0, 1], [70, 4, 12], 48],
    bruecke: [[118, 1.8, 2], [150, 4.8, 0], 48],
    donut: [[229, 1.6, 4.6], [236, 2.4, 12.4], 50],
    portal: [[-95, 1.5, 0], [-60, 5, 0], 48],
    fern: [[3600, 5, 2], [3640, 3, 2], 50],
  },
  landstrasse: { // hier [s, y, quer] laengs der Strasse
    kurve: [[-17, 1.7, 1.2], [16, 2.2, 1.5], 50],
    stuhl: [[-4.5, 1.3, 0.4], [4.4, 1.7, 5.4], 50],
    schlauch: [[-4.4, 0.42, 1.6], [3, 0.9, 2.8], 50],
    entgegen: [[17, 1.6, -1.8], [-4, 1.7, 2.4], 50],
    schild: [[-28, 1.6, 1.2], [-19.6, 2.0, 4.8], 45],
    wald: [[-6, 2.4, -2], [-3, 2.7, 14], 50],
    tafel: [[-76, 1.6, 0.5], [-61, 3.2, 8], 50],
  },
  abschlepphof: {
    hof: [[4.8, 1.8, 3.2], [-2.5, 1.9, 16], 55],
    kasse: [[1.6, 1.6, 6.8], [-6.5, 1.9, 3.8], 52],
    tor: [[4.5, 1.7, -10.4], [-0.6, 3.1, 1], 52],
    schild: [[-2.4, 1.7, 8.3], [-4.6, 1.7, 6.6], 50],
    hoch: [[-15, 8, -3], [3, 0.5, 14], 52],
  },
  flughafen: {
    vorfahrt: [[-15, 1.8, 0.6], [3, 3.6, 8], 55],
    dach: [[-7, 1.6, -3.8], [0.4, 4.4, 9], 58],
    portal: [[-96, 1.5, 0.4], [-68, 4.0, 1], 50],
    gehsteig: [[-12.5, 1.6, 8], [5, 1.9, 9.4], 52],
    links: [[6, 1.9, 6], [-12, 2.6, -14], 52],
  },
  autohof: {
    hof: [[-2.6, 1.8, 2.2], [7.8, 1.7, 11.5], 55],
    schild: [[-8.4, 1.6, 3.6], [-8.5, 1.9, 8.2], 50],
    front: [[7.5, 2.4, -3.6], [7.2, 2.2, 11], 55],
    zelt: [[-6, 1.7, 5.2], [-11, 1.6, 12.4], 52],
  },
  stadt: {
    hydrant: [[-6.5, 1.5, 0.6], [1.2, 1.9, 7.6], 50],
    strasse: [[-34, 1.8, 1.6], [0, 3.6, 1.6], 50],
    wache: [[15.5, 1.7, -3.8], [18.8, 3.6, 9.6], 55],
    gehweg: [[-14, 1.6, 6.6], [6, 1.9, 8.2], 50],
    halte: [[-22.4, 1.6, 1.2], [-17.8, 1.7, 7.6], 50],
    kreuz: [[24, 2.0, 1.2], [48, 3.6, 3.6], 50],
    drueben: [[2, 1.7, 6.4], [-9, 4.0, -9], 50],
    halle: [[-9.5, 1.7, -3.6], [-16.2, 5.4, 12], 58],
    buehne: [[1.4, 1.5, 0.4], [6.6, 2.0, 9.6], 52],
    hoch: [[-30, 13, -6], [10, 1, 4], 50],
  },
  vorstadt: {
    einfahrt: [[8, 1.35, 11.6], [-10, 2.35, 12.8], 45], // wie orig 11
    haus: [[2.2, 1.5, 6.4], [-1.6, 3.2, 16], 50], // wie orig 14
    giebel: [[-1.6, 1.2, 8.6], [-3.6, 3.1, 16], 50], // wie orig 28
    strasse: [[-34, 1.9, 1.5], [0, 2.4, 0], 50],
    hoch: [[-46, 9, -3], [0, 0.5, 2], 50],
    kasten: [[-3.2, 1.3, 2.2], [3, 1.0, 6.2], 45],
    tuer: [[1.6, 1.75, 12.4], [1.55, 1.75, 19], 45],
    innen: [[1.55, 1.95, 21.6], [1.5, 1.75, 12], 58],
    nachts: [[-1.2, 1.7, 15.6], [-13, 2.7, 6.5], 48], // wie orig 30
    zaun: [[-6, 1.2, -3.2], [14, 0.8, -8.4], 50],
  },
};
export async function build(R, plan, q) {
  const ort = q.get('ort') || 'vorstadt', st = q.get('stimmung') || 'tag', S = (q.get('sicht') || Object.keys(KAM[ort]).join(',')).split(','), zeit = +(q.get('t') || 0), wagen = q.get('wagen') !== '0';
  const o = A[ort](R, { stimmung: st, ...(q.get('o') ? JSON.parse(q.get('o')) : {}) }), cam = new Kamera(45);
  if (wagen) { const P = JSON.parse(q.get('auto') || (ort === 'vorstadt' ? '[-3.2,0.03,11.6,-1.5708]' : '[0,0,2,0]')), c = makeCar('coupe', 0xf00a24, { plate: 'DALE', lights: st !== 'tag' }); c.position.set(P[0], P[1], P[2]); c.rotation.y = P[3]; o.scene.add(c); }
  const mach = q.get('mach') ? new Function('o', 'P', 't', 's', 'cam', 'A', q.get('mach')) : null; // Probierzeile: beliebiger Code je Bild
  return { duration: S.length, frames: (t) => [{ szene: S[Math.min(S.length - 1, Math.floor(t))], alpha: 1, dx: 0, dy: 0, zieh: 0 }], shot(s, t) { const k = KAM[ort][s]; if (!k) throw new Error('Sicht? ' + s); const pos = (v) => (ort === 'landstrasse' ? A.bahn(v[0], v[2], v[1]).p.toArray() : v); cam.stelle([[0, pos(k[0]), pos(k[1]), ...k.slice(2)]], 0, { wackeln: 0 }); o.zeige(zeit + t % 1, cam); if (mach) { mach(o, o.punkte, t % 1, s, cam, A); o.zeige(zeit + t % 1, cam); } if (q.get('info')) setTimeout(() => console.log(s, JSON.stringify(R.info.render), R.info.memory.geometries)); return { scene: o.scene, cam, look: o.look }; } };
}
