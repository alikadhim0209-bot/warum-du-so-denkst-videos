// Pruefbilder: Liegen von oben, von der Seite, getragen wie ein Brett, Paket, alle Figuren, Bruecke bei Tag. t = 0..5 waehlt die Ansicht
import * as THREE from 'three';
import { folge, Kamera } from './folge.js';
import { Figur } from './figur.js';
import { brueckenort, farbstrich, farbeimer, BLOOKS, Koerper3D, aufDemBauch, drehung } from './bruecke_hilfe.js';
const V = THREE.Vector3, S = BLOOKS.kleiner.groesse;
export function brett(s, p, richtung = 0) { // steif wie ein Brett, Gesicht nach oben: p = Huefte, Koerperachse waagerecht
  const a = new V(Math.cos(richtung), 0, -Math.sin(richtung)), q = drehung(new V(0, 1, 0), a), l = new V(1, 0, 0).applyQuaternion(q), P = (x, y, z) => p.clone().addScaledVector(a, x * s).addScaledVector(l, z * s).add(new V(0, y * s, 0));
  return { h: p.clone(), q, kopf: P(0.8, 0.03, 0), kq: q, hand: { l: P(-0.08, 0.02, 0.25), r: P(-0.08, 0.02, -0.25) }, fuss: { l: P(-0.66, 0, 0.09), r: P(-0.66, 0, -0.09) }, zehe: { l: new V(0, 1, 0), r: new V(0, 1, 0) }, pol: { al: l, ar: l.clone().negate(), bl: new V(0, 1, 0), br: new V(0, 1, 0) } };
}
const szene = (fn, tag) => (R) => { const o = brueckenort(R, { stimmung: tag ? 'tag' : 'nacht' }), cam = new Kamera(46), z = fn(o, cam, tag ? 'tag' : 'laterne'); return { scene: o.scene, cam, look: { ...o.look, line: 0.62, thick: 1.2 }, zeige(t) { z(t); o.zeige(t, cam); } }; };
const kam = (cam, a, b, f = 46, up) => { cam.stelle([[0, a, b, f]], 0, { wackeln: 0 }); };
export async function build(R) {
  const L = [
    szene((o, cam) => { const k = new Koerper3D(BLOOKS.kleiner), e = farbeimer(o), f = new Figur(BLOOKS.freund1, { licht: 'laterne' }); f.g.position.set(1.15, 0, 0.9); e.position.set(-1.1, 0, 0.5); o.scene.add(k.g, e, f.g, ...[0.55, -1, -2.5].map((z) => farbstrich([0, 0, z], { b: 1.5 }))); return (t) => { kam(cam, [0, 5.2, 0.6], [0, 0, -0.55]); k.zeige({ ...aufDemBauch(S, { arm: 'flach', blick: new V(0, 0.25, 3) }), gesicht: 'zufrieden' }, cam, t); f.zeige({ haltung: 'kniet', nach: [0, 0, 0] }, cam, t); }; }),
    szene((o, cam) => { const k = new Koerper3D(BLOOKS.kleiner), e = farbeimer(o); e.position.set(-1.1, 0, -0.5); o.scene.add(k.g, e, farbstrich([0, 0, 0.55], { b: 1.5 })); return (t) => { kam(cam, [2.0, 0.5, -0.3], [0, 0.25, -0.5], 52); k.zeige({ ...aufDemBauch(S, { arm: 'seit', blick: new V(3, 0.5, 0.6), wange: 0.35 }), gesicht: 'schlaeft' }, cam, t); }; }),
    szene((o, cam) => { const k = new Koerper3D(BLOOKS.kleiner), a = new Figur(BLOOKS.freund1, { licht: 'laterne' }), b = new Figur(BLOOKS.freund2, { licht: 'laterne' }); a.g.position.set(0.95, 0, -0.12); b.g.position.set(-0.95, 0, -0.12); o.scene.add(k.g, a.g, b.g); return (t) => { kam(cam, [0.3, 1.25, 4.0], [0, 1.05, 0], 44); const B = brett(S, new V(-0.12, 0.98, 0.1)); a.zeige({ haltung: 'steht', richtung: -0.5, hand: { l: { ziel: new V(0.32, 0.86, 0.05) }, r: { ziel: new V(0.55, 0.86, 0.05) } }, gesicht: 'freude' }, cam, t); b.zeige({ haltung: 'steht', richtung: 0.5, hand: { l: { ziel: new V(-0.72, 0.9, 0.05) }, r: { ziel: new V(-0.55, 0.9, 0.05) } }, gesicht: 'freude' }, cam, t); k.zeige({ ...B, gesicht: 'zufrieden' }, cam, t); }; }),
    szene((o, cam) => { const N = Object.keys(BLOOKS), F = N.map((n, i) => { const f = new Figur(BLOOKS[n], { licht: 'laterne' }); f.g.position.set(-1.2 + (i % 3) * 1.2, 0, -((i / 3) | 0) * 0.01); f.reihe = (i / 3) | 0; o.scene.add(f.g); return f; }); return (t) => { kam(cam, [0, 1.1, 7.4], [0, 1.1, 0], 40); F.forEach((f, i) => { f.g.position.y = (1 - f.reihe) * 2.0; f.zeige({ haltung: 'steht', richtung: [0, 0.5, -0.8][i % 3], bodenschatten: false, gesicht: { klecks: i === 0 ? 1 : BLOOKS[N[i]].klecks } }, cam, t); }); }; }),
    szene((o, cam) => { const f = new Figur(BLOOKS.polizistin), g = new Figur(BLOOKS.bauarbeiter); f.g.position.set(-0.7, 0, 0); g.g.position.set(0.8, 0, 0.2); const e = farbeimer(o, { r: 0.29, h: 0.56 }); e.position.set(0.05, 0, 0.6); o.scene.add(f.g, g.g, e, ...[1.4, -0.4, -2, -3.5].map((z) => farbstrich([0, 0, z], { b: 1.7 }))); return (t) => { kam(cam, [0.2, 1.5, 5.4], [0, 1.0, -1], 48); f.zeige({ haltung: 'zeigt', richtung: 0.4, gesicht: 'freude' }, cam, t); g.zeige({ haltung: 'steht', richtung: -0.4, gesicht: 'staunt' }, cam, t); }; }, true),
  ];
  return folge(R, { dauer: L.length }, L.map((bau, i) => ({ id: 'p' + i, ab: i, bau })));
}
