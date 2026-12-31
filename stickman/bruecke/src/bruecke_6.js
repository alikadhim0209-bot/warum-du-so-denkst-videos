// Szene 6: Einstellung 24, Schleife zu Bild 1. Sammelt die Einstellungen 14 bis 24.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, spur, stoss } from './folge.js';
import { Figur } from './figur.js';
import { effekt } from './effekte.js';
import { Koerper3D, konfetti, drehung, BLOOKS } from './bruecke_hilfe.js';
import { SK, v3, V, G, UP, liegt3, nachfedern, pinselwerk, KLEIN } from './bruecke_nacht.js';
import { malarm, HOOKBLICK } from './bruecke_1.js';
import { prachtsaal, ALT, saal4 } from './bruecke_5.js';
import { holzkiste, tag1 } from './bruecke_4.js';

function e24(R, plan) {
  const t0 = plan.ende('Lineal', 2) + 0.3, te = plan.dauer, tL = t0 + 0.5, tS = te - 0.06, o = prachtsaal(R, { dz: -4.2, spot: false }), sc = o.scene, cam = new Kamera(50), er = new Koerper3D({ ...ALT, groesse: SK, dazu: KLEIN.dazu }, { licht: 'innen' }), X = 0.13, WL = -0.1, vor = v3(Math.sin(WL), 0, Math.cos(WL)), links = v3(Math.cos(WL), 0, -Math.sin(WL)), schau = v3(-0.03, 0.72, 2.2); o.fokus = v3(0, 0, -1);
  const ki = holzkiste(o, { b: 0.62, h: 0.46, tief: 0.46 }), pin = pinselwerk(o, 0.72), arm = malarm(BLOOKS.freund1, 'innen'); ki.position.set(-0.52, 0, -1.1); ki.rotation.y = 0.12; sc.add(er.g, ki, pin, arm.g); o.strahler([-1.7, 4.2, 2.6], [0.05, 0, 0], { farbe: 0xffe0b0, k: 40, winkel: 0.42, weich: 0.9, weite: 12, schatten: true });
  const f3 = [['gast1', -1.3, -4.6], ['gast3', -0.62, -5.4], ['gast2', 1.15, -4.6]].map(([n, x, z]) => { const f = new Figur(BLOOKS[n], { licht: 'innen' }); f.g.position.set(x, 0, z); sc.add(f.g); return f; }), kf = konfetti({ n: 130, t0: t0 - 1.6, hoch: 4.6, breit: 5, z: [-5.5, -0.9], seed: 5 }), st = effekt.staub({ ort: [0.12, 0.02, 0.1], t0: tL, groesse: 0.55, n: 12 }), sp = effekt.splitter({ ort: [0.1, 0.05, 0.1], t0: tL, n: 26, v: [0, 1.7, 0.2], streu: 1.5, groesse: 0.05, farben: ['#e8ad1e', '#c4183a', '#18a7a0', '#f8f4ec'] }); sc.add(kf, st.g, sp.g);
  const basisQ = (ax) => { const y = ax.clone().normalize(), x = links.clone(), z = x.clone().cross(y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
  const flug = (t) => { const s = t - tL, L = liegt3({ x: X, z: 0, winkel: WL, blick: schau }), k = L.kopf.clone().addScaledVector(vor, 1.42 * s); k.y = L.kopf.y - 3.3 * s - 0.5 * G * s * s; const e = weich(-0.14, 0, s), kipp = misch(0.42, 0.0, weich(-0.5, -0.05, s)), ax = vor.clone().multiplyScalar(Math.cos(kipp)).add(v3(0, Math.sin(kipp), 0)), h = k.clone().addScaledVector(ax, -0.8 * SK).add(v3(0, -0.08, 0)), P = (a, b, c) => k.clone().addScaledVector(vor, a).addScaledVector(links, b).add(v3(0, c, 0)), z = Math.sin(t * 24);
    return { ...L, h: h.lerp(L.h, e), kopf: k, q: basisQ(ax).slerp(L.q, e), kq: drehung(schau.clone().sub(k), UP), hand: { l: P(0.5, 0.36, -0.3 + 0.03 * z).lerp(L.hand.l, e), r: P(0.52, -0.33, -0.27 - 0.03 * z).lerp(L.hand.r, e) }, finger: { l: vor.clone().addScaledVector(links, 0.5).add(v3(0, 0.6, 0)), r: vor.clone().addScaledVector(links, -0.5).add(v3(0, 0.6, 0)) }, fuss: { l: P(-1.18, 0.24, 0.28 + 0.12 * z).lerp(L.fuss.l, e), r: P(-1.2, -0.24, 0.2 - 0.12 * z).lerp(L.fuss.r, e) } }; };
  const N0 = (a, [p, z, f]) => [a, p, z, f], weit = [[HOOKBLICK[0][0][0], HOOKBLICK[0][0][1] + 0.02, HOOKBLICK[0][0][2] + 0.16], HOOKBLICK[0][1], 50];
  return { scene: sc, look: { ...o.look, line: 0.66, thick: 1.25 }, cam, zeige(t) {
    const s = t - tL, N = nachfedern(s); cam.stelle([N0(t0, weit), [te, ...HOOKBLICK[0], 'linear']], t, { schlag: 0.9 * stoss(t, tL, 0.4, 9), wackeln: 0.003 * (1 - weich(te - 0.5, te, t)) });
    const hopp = s > 0 ? Math.max(0, 0.75 * s - 0.5 * G * s * s) : 0, p = s < 0 ? flug(t) : liegt3({ x: X, z: 0, winkel: WL, blick: schau, kopfhoch: 0.03 + hopp + 0.012 * Math.sin(t * 5), beinhoch: [N.bein + 0.3 * weich(0.5, 0.9, s) + 0.18 * Math.sin(t * 7) * weich(0.5, 0.9, s), N.bein * 0.7 + 0.3 * weich(0.5, 0.9, s) - 0.18 * Math.sin(t * 7) * weich(0.5, 0.9, s)] });
    er.zeige({ ...p, platt: N.platt, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'eigen', maul: s < 0 ? 0.85 : spur([[tL, 1], [tL + 0.3, 0.55], [te - 0.35, 0.55], [te, 0.85]], t), froh: 1, fleck: 1, klecks: 0, feder: s < 0 ? -0.75 : N.feder, federquer: N.quer }, kopfopt: { stauch: N.stauch, blinzeln: s > 0.4 && t < te - 0.3 } }, cam, t);
    // Pinsel kommt von rechts und setzt im letzten Bild auf
    const an = klemm((tS - t) / 0.55), sp0 = v3(0.2 + 0.62 * an ** 1.4, 0.004 + 0.4 * an ** 1.2, 0.62 + 0.04 * an), g = pin.lage(sp0, v3(0.85, 0.42, 0.22), 0.05 * weich(tS - 0.05, te, t)); pin.visible = arm.g.visible = an < 1; arm.zeige(v3(1.35 + 0.4 * an, 0.85 + 0.2 * an, 0.95), g, er.kopf.lw || 0.01, pin.achse, 0.86);
    f3.forEach((f, i) => { const T = 0.52, w = (t + i * 0.17) % T; f.g.position.y = Math.max(0, 2.2 * w - 0.5 * G * w * w); f.zeige({ haltung: i === 1 ? 'klatscht' : 'jubelt', richtung: 0, schaut: er.kopf.g, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.1 * Math.sin(t * 9 + i) }, cam, t); });
    kf.userData.zeige(t); st.zeige(t, cam); sp.zeige(t, cam); o.chorzeig(t, 1); o.zeige(t, cam);
  } };
}
export const einstellungen = [...tag1, ...saal4, { id: 'e24', ab: (plan) => plan.ende('Lineal', 2) + 0.3, bau: e24 }];
