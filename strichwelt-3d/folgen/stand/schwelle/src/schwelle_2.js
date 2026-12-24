// Einstellungen 4-6: Tonnen, Zwerge, Zaun; die ruhige Woche; Garage mit Orgelpfeifen
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, BRILLE, VERKAEUFER, Figur, V, THREE, an, weich, klemm, feder, limo, licht } from './schwelle_hilfe.js';

// ---------- 4: Parallelfahrt, drei Schlaege ----------
const beute = (plan) => ({ id: 'beute', ab: plan.an('The week') - 0.04, rein: { art: 'blende', dauer: 0.24 }, bau(R, plan, S) {
  const st = 'sonnenuntergang', o = vorstadt(R, { stimmung: st, kreuzung: false }), P = o.punkte, cam = new Kamera(46), li = licht(o, st), t1 = plan.an('trash') - 0.02, t2 = plan.an('gnomes') - 0.04, t3 = plan.an('fence') - 0.42, v = 15;
  const L = limo(o, H.variante(VERKAEUFER, { gesicht: { mund: 'grinsen' } }), li, { kasten: true }), xW = (t) => -26 + v * (t - S.ab), zW = -2.3; L.a.licht && 0;
  // Dachschild: klappt nach jedem Schlag hoch und wechselt
  const dach = new THREE.Group(), brett = [['TRASH', 'CANS'], ['GARDEN', 'GNOMES'], ['FENCE', '(PER MILE)']].map((z) => { const g = new THREE.Group(); for (const s of [0, Math.PI]) { const m = H.malflaeche(1.5, 0.78, (c, w, h) => { c.fillStyle = '#fff4d6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d3202c'; c.lineWidth = h * 0.05; c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9); H.schreibe(c, z[0], w / 2, h * 0.32, h * 0.4, { f: '#d3202c', max: w * 0.84 }); H.schreibe(c, z[1], w / 2, h * 0.71, h * 0.36, { max: w * 0.84 }); }, { px: 420, leucht: 0.45 }); m.userData.male(1); m.position.set(0, 0.42, s ? -0.025 : 0.025); m.rotation.y = s; g.add(m); } g.add(H.mesh(new THREE.BoxGeometry(1.54, 0.82, 0.04), H.mat(0x8a4a24), { p: [0, 0.42, 0] })); dach.add(g); return g; }); L.a.k.add(dach); dach.position.set(-0.35, 1.44, 0);
  // Tonnen am Rand der -z-Seite, Zwerge auf dem Gehweg, Zaun
  const T = [0, 1, 2, 3, 4].map((i) => { const g = H.THREE && new THREE.Group(), k = requisite('muelltonne', { farbe: [0x3f7a4a, 0x2c5fa8, 0x8a8f9a, 0x3f7a4a, 0x2c5fa8][i] }) ; g.add(k); o.scene.add(g); g.userData.x = xW(t1) + 2.6 + i * 1.15; return g; });
  const Z = [0, 1, 2, 3, 4, 5].map((i) => { const g = H.zwerg(o.W, [0xd8322a, 0x2f8a4a, 0xf2c230][i % 3], [0x2f6fb0, 0xd8322a, 0x7a3fa0][i % 3]); g.scale.setScalar(1.7); o.scene.add(g); g.userData.x = xW(t2) + 2.2 + i * 0.95; return g; });
  const klebt = requisite('gartenzwerg', { gesicht: 'schreck' }); klebt.scale.setScalar(1.15); L.a.k.add(klebt);
  const funken = effekt.splitter({ ort: [xW(t2) + 4, 0.6, -5.2], t0: t2, n: 60 }), staub = effekt.staub({ ort: () => [xW(t1) + 3, 0.2, -4.8], t0: t1, groesse: 1.3 }); o.scene.add(funken.g, staub.g);
  // langer Lattenzaun in Fahrtrichtung, geht auf wie ein Reissverschluss
  const nZ = 170, latte = new THREE.BoxGeometry(0.09, 0.95, 0.022).translate(0, 0.475, 0), I = new THREE.InstancedMesh(latte, H.mat(0xfbf6ec), nZ), dZ = 0.145, xZ = xW(t3) + 1.4; I.castShadow = true; I.frustumCulled = false; I.userData.oid = H.newId(); o.scene.add(I); const riegel = H.mesh(new THREE.BoxGeometry(1, 0.07, 0.03).translate(0.5, 0, 0), H.mat(0xefe8dc)), riegel2 = riegel.clone(); o.scene.add(riegel, riegel2);
  const schwarz = H.vorhang(0x07060c), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new V(), g1 = new V(1, 1, 1);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xW(t), k = weich(t3 - 0.25, t3 + 0.35, t);
    L.g.position.set(x, 0, zW + 0.1 * Math.sin(t * 3)); L.a.zeige({ strecke: x, nick: 0.02 + 0.04 * H.stoss(t, t1, 0.3) + 0.03 * H.stoss(t, t2, 0.3), roll: 0.04 * Math.sin(t * 4), federn: 0.01 * Math.sin(t * 50), licht: 0.6 }, t);
    // erst parallel auf der Fahrerseite, dann schwenkt die Kamera nach vorn und schaut zurueck
    cam.stelle([[0, [x + 1.1 + 5.4 * k, 1.35 + 0.25 * k, -8.9 + 3.0 * k + 1.0 * Math.sin(Math.PI * k) * -0.6], [x + 0.25 - 1.0 * k, 1.18 - 0.1 * k, zW - 0.5 - 0.6 * k], 45 + 3 * k]], 0, { rollen: 0.02 * Math.sin(t * 5) }); cam.position.y += 0.03 * Math.sin(t * 23) * (0.5 + H.stoss(t, t1, 0.4) + H.stoss(t, t2, 0.4)); cam.updateMatrixWorld();
    L.f.zeige({ gesicht: t > t1 && t < t1 + 0.5 ? 'frech' : 'dreist', lenk: 0.25 * Math.sin(t * 6), schaut: cam }, cam, t);
    const zahl = t < t1 ? -1 : t < t2 ? 0 : t < t3 + 0.3 ? 1 : 2, tz = [t1, t2, t3 + 0.3]; brett.forEach((g, i) => { g.visible = i === zahl; const a = feder(an(tz[i] + 0.06, tz[i] + 0.5, t)); g.rotation.x = 0; g.rotation.z = -1.5 * (1 - a); g.scale.setScalar(0.3 + 0.7 * a); });
    T.forEach((g, i) => { const s = t - t1 - (g.userData.x - xW(t1) - 2.6) / v, a = (i * 0.618) % 1; if (s <= 0) { g.position.set(g.userData.x, 0.05, -4.75); g.rotation.set(0, i, 0); } else { g.position.set(g.userData.x + v * (0.75 + 0.25 * a) * s, Math.max(0.3, 0.3 + (3.2 + 2 * a) * s - 4.9 * s * s), -4.75 - (0.9 + 1.2 * a) * s); g.rotation.set(s * 3, i, -s * (8 + 5 * a)); } });
    Z.forEach((g, i) => { const s = t - t2 - (g.userData.x - xW(t2) - 2.2) / v, a = (i * 0.618) % 1; g.visible = i !== 2 || s < 0; if (s <= 0) { g.position.set(g.userData.x, 0.05, -4.9 - 0.25 * (i % 2)); g.rotation.set(0, Math.PI, 0); } else { g.position.set(g.userData.x + v * (0.8 + 0.25 * a) * s, 0.4 + (4 + 2.4 * a) * s - 4.9 * s * s, -4.9 - (0.6 + 1.3 * a) * s); g.rotation.set(s * 9, Math.PI + s * 7, s * 5 * (a - 0.4)); } });
    const sk = t - t2 - 0.12, kl = weich(0, 0.06, sk); klebt.visible = sk > 0; klebt.position.set(-0.62, 0.86 + 0.1 * (1 - kl), -0.98 - 0.4 * (1 - kl)); klebt.rotation.set(0.12, Math.PI, 0.25 + 0.05 * Math.sin(t * 30)); klebt.scale.set(1.05, 1.05, 0.55);
    // Zaun: Welle laeuft mit dem Wagen mit
    const front = x + 2.2; for (let i = 0; i < nZ; i++) { const xi = xZ + i * dZ, s = t < t3 ? -1 : (front - xi) / v, a = (i * 0.618034) % 1, zz = -4.75; if (s <= 0) { p.set(xi, 0.05, zz); E.set(0, 0, 0); } else { p.set(xi + v * (0.55 + 0.3 * a) * s, Math.max(0.05, 0.05 + (3.6 + 2.6 * a) * s - 4.9 * s * s), zz - (0.7 + 2.4 * ((a * 7) % 1)) * s); E.set(s * (5 + 7 * a), s * 4 * (a - 0.5), s * (9 - 8 * a)); } M.compose(p, Q.setFromEuler(E), g1); I.setMatrixAt(i, M); } I.instanceMatrix.needsUpdate = true; const xe = xZ + nZ * dZ, xs = Math.min(xe, Math.max(xZ, t < t3 ? xZ : front)); for (const [m, y] of [[riegel, 0.3], [riegel2, 0.78]]) { m.position.set(xs, y, -4.72); m.scale.x = Math.max(0.01, xe - xs); }
    funken.zeige(t, cam); staub.zeige(t, cam); schwarz.zeige(weich(S.bis - 0.1, S.bis - 0.03, t), cam);
    o.fokus = new V(x + 0.5, 0, -4); o.zeige(t, cam);
  } };
} });

export const teil2 = (plan) => [beute(plan)];
