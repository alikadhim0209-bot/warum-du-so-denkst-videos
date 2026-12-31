// Szenen 5: Saal des Weltverbands. Bild 21: "Der Praesident ist das Lineal!"
import * as THREE from 'three';
import { Kamera, klemm, weich, spur, stoss } from './folge.js';
import { Figur } from './figur.js';
import { saal, konfetti, vielfach, BLOOKS } from './bruecke_hilfe.js';
const V = THREE.Vector3, G = 9.81;
export function praesident(R, plan) {
  const o = saal(R), sc = o.scene, cam = new Kamera(46), t0 = plan.an('Der Präsident ist das'), tL = plan.an('Lineal', 2), tE = plan.dauer, pu = o.pult; sc.add(vielfach(o.stuhl, [[-0.62, -1.2], [0, -1.3], [0.62, -1.2], [-1.3, -1.1], [1.3, -1.1]].map(([x, z]) => ({ p: [x, 0, z] }))));
  const er = new Figur(BLOOKS.alt, { groesse: 1.25, licht: 'innen', bodenschatten: false }), G3 = [['gast1', -0.56, -1.75], ['gast3', 0.0, -1.95], ['gast2', 0.57, -1.7]].map(([n, x, z]) => { const f = new Figur(BLOOKS[n], { licht: 'innen', groesse: 0.7 }); f.g.position.set(x, 0, z); sc.add(f.g); return f; }); sc.add(er.g);
  const kf = konfetti({ t0: tL, hoch: 7, breit: 7.4, z: [-4.2, 0.6] }); sc.add(kf);
  return { scene: sc, look: { ...o.look, line: 0.64, thick: 1.2 }, cam, zeige(t) {
    cam.stelle([[t0, [0, 2.5, 4.6], [0, 2.75, -4.3], 40], [tL, [0.0, 2.62, 2.7], [0.0, 2.66, -4.3], 37, 'sanft'], [tE, [0.0, 2.64, 2.45], [0.0, 2.67, -4.3], 37]], t, { wackeln: 0.004, schlag: 0.12 * stoss(t, tL, 0.4) });
    // taucht hinter dem Pult auf: erst die Tolle, dann das Gesicht
    const u = spur([[t0 + 0.25, 0], [t0 + 0.55, 0.34], [tL - 0.12, 0.36], [tL + 0.14, 1.07, 'raus'], [tL + 0.3, 1]], t), y = pu.oben - 1.95 + 0.98 * u, s = t - tL; er.g.position.set(0, y, pu.z - 0.62);
    er.zeige({ haltung: 'steht', richtung: 0, hand: u > 0.6 ? { r: { ziel: new V(0.57 + 0.016 * Math.sin(t * 16), er.g.position.y + 1.5, pu.z - 0.6), form: 'finger', zeig: 2.9, vor: true, ellbogen: -1 }, l: { ziel: new V(-0.64, er.g.position.y + 1.72 + 0.05 * Math.sin(t * 12), pu.z - 0.6), form: 'offen', zeig: 1.9 } } : undefined, kopfneig: 0.05 * Math.sin(t * 9) * weich(0, 0.3, s), blinzeln: false, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen', klecks: 1.35, feder: s > -0.1 ? 0.85 * Math.exp(-3 * (s + 0.1)) * Math.cos((s + 0.1) * 15) : 0 } }, cam, t);
    // Gaeste springen auf: Wurf mit g, danach federn sie jubelnd weiter
    G3.forEach((f, i) => { const a = s - 0.05 - i * 0.07, T = 0.62, w = a > 0 ? a % T : 0, h = a > 0 ? Math.max(0, 3.05 * w - 0.5 * G * w * w) * (a < T ? 1 : 0.62) : 0; f.g.position.y = h; const r = [0.7, 0.95, -0.7][i]; f.zeige(a > 0 ? { haltung: 'jubelt', richtung: r, gier: r, nick: -0.35, kopfneig: [0.12, 0.1, -0.12][i], gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } } : { haltung: 'sitzt', sitzhoehe: 0.53, hinten: true, richtung: r }, cam, t); });
    kf.userData.zeige(t); o.zeige(t, cam);
  } };
}
