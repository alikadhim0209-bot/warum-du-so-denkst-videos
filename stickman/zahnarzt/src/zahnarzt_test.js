// Fertige Kernbilder der Folge "zahnarzt" (Bild 0, Strasse, Kitzelpinsel) und die Figurenaufstellung (--q test=figuren).
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKS3, mantel, steht3, sitzt3, klammert3, einzelschuh, v3, UP, drehung, Bau, innenort, zimmer, strasse, LATERNE, kitzelpinsel, rucksack, scheine, kegel, frageschild, rund } from './zahnarzt_hilfe.js';
const V = THREE.Vector3, w3 = (a) => new V(...a);

// Bild 0: durch den leuchtenden Lampenring auf Ole, der Stuhl kippt, der linke Turnschuh fliegt an der Linse vorbei
export function lampenring(R, plan, S) {
  const o = innenort(R), Z = zimmer(o, 1), st = Z.stuhl, cam = new Kamera(50), ole = new Koerper(LOOKS3.ole, { latz: 'zeichen' }), s = ole.s, schuh = einzelschuh(LOOKS3.ole), t0 = S.ab; o.scene.add(ole.g, schuh.g); o.scene.background.set(0x2f5a4c);
  // Kamera steht auf der Lehnennormalen bei halber Kippung; die Lampe haengt fest im Raum davor
  st.stelle(0.36); const L0 = st.lage(), ziel0 = L0.p.clone().addScaledVector(L0.lehne, 0.3), ort0 = ziel0.clone().addScaledVector(L0.normal, 2.5), vor = L0.normal.clone().negate(), hoch = L0.lehne.clone(); Z.lampe.position.copy(ort0).addScaledVector(vor, 0.72).addScaledVector(hoch, 0.077); Z.lampe.quaternion.copy(drehung(vor, hoch)); Z.lampe.scale.setScalar(0.98); Z.g.remove(Z.lampe); o.strahler(Z.lampe.position.toArray(), ziel0.toArray(), { farbe: 0xfff0d0, k: 5, winkel: 0.5, weich: 0.8, weite: 6 });
  const flug = (w) => { const x = vor.clone().negate().addScaledVector(hoch, 0.45).normalize(), z = L0.quer.clone().multiplyScalar(-0.62).addScaledVector(hoch, 0.78); z.addScaledVector(x, -z.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), w)); }; // Seitenansicht zur Linse, dreht sich ueberschlagend
  return { scene: o.scene, look: { ...o.look, bloom: 0.5, vig: 0.42 }, cam, zeige(t) {
    const u = t - t0, k = 0.2 + 0.32 * weich(-0.35, 0.95, u), ruck = stoss(u, 0.95, 0.5, 5), fahrt = weich(0.2, 4.7, u); st.stelle(k, ruck); const L = st.lage();
    cam.stelle([[0, ort0.clone().addScaledVector(vor, 0.75 * fahrt).toArray(), ziel0.clone().addScaledVector(hoch, 0).toArray(), 50]], t, { schlag: ruck * 0.4 });
    const st2 = Math.sin(u * 17), c2 = Math.cos(u * 17), p = sitzt3(s, st, { rutsch: 0.02, blick: cam.position.clone().addScaledVector(hoch, 0.15), kopfab: 0.02, beine: { l: [0.74, 0.06 + 0.1 * st2, 0.24], r: [0.74, 0.06 - 0.1 * st2, -0.24] }, pol: { al: L.quer.clone().addScaledVector(L.normal, -0.7), ar: L.quer.clone().negate().addScaledVector(L.normal, -0.7) } });
    ole.zeige({ ...p, socke: 'l', gesicht: { augen: 'weit', brauen: 'traurig', mund: 'o', maul: 0.72 + 0.12 * c2, froh: 0, feder: -0.12, zittern: 0.5 }, kopfopt: { schweiss: 1 } }, cam, t);
    const f = klemm((u + 0.25) / 1.0), sp = ort0.clone().addScaledVector(vor, 0.8 - 0.44 * f).addScaledVector(L0.quer, misch(0.02, 0.17, f)).addScaledVector(hoch, misch(-0.295, -0.11, f)); schuh.lage(sp, flug((u - 0.25) * 5), s * 0.72, 0.003); schuh.g.visible = f < 1; o.zeige(t, cam);
  } };
}
export const hookschild = (c, t) => frageschild(c, t, 'Welcher Zwilling streikt?');

// Strasse: zwei gleiche Regenmaentel, einer rast in die Praxis, einer klammert an der Laterne, Papa dazwischen
export function strassenbild(R, plan, S) {
  const o = strasse(R), cam = new Kamera(58), t0 = S.ab, papa = new Koerper(LOOKS3.papa, { licht: 'strasse' }), a = new Koerper(mantel('ole'), { licht: 'strasse', kurz: true }), b = new Koerper(mantel('mia'), { licht: 'strasse', kurz: true }), ru = rucksack(o), s = a.s, sp = papa.s; o.scene.add(papa.g, a.g, b.g); const n = new V(0, 0, 1).applyAxisAngle(UP, o.tuerwinkel), M = w3(LATERNE), T = o.tuerpunkt;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = t - t0; cam.stelle([[t0, [-0.12, 1.75, 1.6], [0.05, 0.62, -6.4], 58], [S.bis, [-0.14, 1.6, 0.85], [0.02, 0.6, -6.4], 58, 'raus']], t); o.tuer(1);
    const kl = klammert3(s, M, { r: 0.075, y: 0.66, w: 0.95, schwung: 0.4 * Math.sin(t * 9), blick: M.clone().add(v3(-1.5, 1.35, 0.6)) }); a.zeige({ ...kl, gesicht: { augen: 'gekniffen', mund: 'wellig' }, kopfopt: { wind: 0.5 } }, cam, t); ru.setze(kl, s);
    const g = t * 3.1, w = misch(0.95, 0.35, weich(0, S.bis - t0, u)), q = T.clone().addScaledVector(n, w).add(v3(0.1, 0.1, 0)), d = n.clone().negate(), l = v3(d.z, 0, -d.x), arm = (k, f) => q.clone().addScaledVector(l, k * 0.42 * s).addScaledVector(d, f * 0.3 * s).setY((0.95 + 0.25 * Math.abs(f)) * s + 0.1), sw = Math.sin(g * 6.283); b.zeige({ ...steht3(s, q, d, { gang: g, schritt: 0.55, lehn: 0.3, y: 0.1, hand: { l: arm(1, -sw), r: arm(-1, sw) } }), boden: 0.1, gesicht: { mund: 'grinsen' } }, cam, t);
    const P = v3(-0.03, 0, -4.4), dp = v3(-0.12, 0, 1).normalize(); papa.zeige({ ...steht3(sp, P, dp, { breit: 0.2, ab: 0.03, blick: cam.position.clone().add(v3(-1.6, -0.2, -1.2)), hand: { l: P.clone().add(v3(0.42, 2.22, 0.05)), r: P.clone().add(v3(-0.66, 0.98, 0.35)) } }), finger: { l: v3(0.15, 1, 0), r: v3(-0.95, -0.1, 0.2) }, handnormale: { l: v3(0, 0, 1), r: v3(0, 0, 1) }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'staunen' }, kopfopt: { wind: 0.7 } }, cam, t); o.zeige(t, cam);
  } };
}

// Der Kitzelpinsel: Zahnaerztin tritt zur Seite, Mia prustet, orange Schuhe strampeln in die Kamera
export function kitzelbild(R, plan, S) {
  const o = innenort(R, { warm: 1, sonne: [4, 9, 6] }), Z = zimmer(o, 2), st = Z.stuhl, cam = new Kamera(56), mia = new Koerper(LOOKS3.mia, { latz: 'leer' }), arzt = new Koerper(LOOKS3.aerztin), pi = kitzelpinsel(o, { s: 1.0 }), s = mia.s, sa = arzt.s, t0 = S.ab; o.scene.add(mia.g, arzt.g); st.stelle(0.24, 0, 1.45); const L = st.lage(); Z.g.remove(Z.lampe); Z.lampe.position.set(-0.12, 2.06, -0.35); Z.lampe.quaternion.copy(drehung(v3(0.22, -0.72, 0.5), v3(0, 0.5, 0.8))); Z.lampe.scale.setScalar(1.25);
  o.strahler([-0.3, 2.1, 0.0], [0, 1.0, -0.5], { farbe: 0xffd9a0, k: 9, winkel: 0.62, weich: 0.8, weite: 6 }); o.dazu(kegel([-0.3, 2.08, -0.33], [0.05, 0.8, -0.45], 0.75, { farbe: 0xffd894, k: 0.2, r0: 0.24 }));
  const F = Array.from({ length: 12 }, (_, i) => [i * 2.4, 0.42 + (i % 4) * 0.12, i * 0.37]), fun = F.map(([w, r, p]) => { const m = scheine([[0, 0, 0, 0.055 + (r % 0.03)]], { farbe: 0xffe08a, k: 0.9 }); o.dazu(m); return m; });
  return { scene: o.scene, look: { ...o.look, sat: 1.2, bloom: 0.68, vig: 0.32, lift: [0.02, 0.006, 0.012] }, cam, zeige(t) {
    const u = t - t0; cam.stelle([[t0, [0.13, 1.42, 1.42], [0.245, 0.9, -0.5], 62], [S.bis, [0.11, 1.42, 1.2], [0.225, 0.93, -0.5], 61]], t); const x = Math.sin(t * 23), y = Math.cos(t * 19), lach = 0.5 + 0.5 * Math.sin(t * 31);
    const p = sitzt3(s, st, { rutsch: 0.1, blick: cam.position.clone().add(v3(-0.25, 0.25, 0)), kippt: 0.12 + 0.03 * x, kopfab: 0.02 + 0.012 * lach, beine: { l: [0.72, -0.12 + 0.09 * x, 0.32], r: [0.72, -0.06 - 0.09 * x, -0.24] }, zehe: { l: v3(0.6, 0.45 + 0.25 * x, 0.6), r: v3(-0.5, 0.5 - 0.25 * x, 0.65) } }); const bauch = p.h.clone().addScaledVector(L.lehne, 0.16 * s).addScaledVector(L.normal, 0.24 * s); p.hand.l = bauch.clone().addScaledVector(L.quer, 0.1 * s); delete p.griff.l; p.finger = { l: L.quer.clone().multiplyScalar(-1).addScaledVector(L.lehne, 0.3) }; p.handnormale = { l: L.normal.clone() };
    mia.zeige({ ...p, gesicht: { augen: 'gekniffen', brauen: 'froh', mund: 'lachen', maul: 0.92 + 0.08 * lach, froh: 1, zopf: [0.75 + 0.25 * x, 1.0 - 0.2 * y], traene: 0.9 } }, cam, t);
    // Pinselspitze neben den Schneidezaehnen, Griff in der Hand der Zahnaerztin
    const kz = v3(0, 0, 1).applyQuaternion(p.kq), kx = v3(1, 0, 0).applyQuaternion(p.kq), ky = v3(0, 1, 0).applyQuaternion(p.kq), r = mia.kopf.r, sp = p.kopf.clone().addScaledVector(kx, r * (0.7 + 0.05 * x)).addScaledVector(ky, -r * 0.42).addScaledVector(kz, r * 0.7), hand = v3(0.56, 0.99, 0.02), ax = sp.clone().sub(hand).normalize(); pi.position.copy(sp).addScaledVector(ax, -0.54); pi.quaternion.setFromUnitVectors(UP, ax); const g = pi.position.clone().addScaledVector(ax, -0.08);
    const P = v3(0.7, 0, -1.0), d = v3(-0.28, 0, 1).normalize(); arzt.zeige({ ...steht3(sa, P, d, { lehn: -0.05, blick: cam.position.clone().add(v3(-0.5, 0.0, 0)), kippt: -0.1, hand: { r: g, l: P.clone().add(v3(0.3, 0.72, 0.16)) } }), griff: { r: ax.clone() }, stange: 0.03, gesicht: { augen: 'strahlend', mund: 'laecheln', brauen: 'hoch' } }, cam, t);
    fun.forEach((m, i) => { const [w, rr, ph] = F[i], q = (t * 0.9 + ph) % 1; m.position.copy(p.kopf).add(v3(Math.cos(w) * (rr + q * 0.2), Math.sin(w) * (rr + q * 0.2) + 0.05, 0.02)); m.scale.setScalar(1); m.visible = Math.sin(w) > -0.35 && Math.cos(w) < 0.4; m.userData.anteil?.(Math.sin(q * Math.PI)); }); o.zeige(t, cam);
  } };
}

// Alle Figuren nebeneinander
export function aufstellung(R) {
  const o = innenort(R, { schatten: 7 }), Z = zimmer(o, 2, { stuhl: false, lampe: false, decke: true }), cam = new Kamera(44), B = new Bau(o.W); Z.g.position.z = -0.35; B.geo('farbe', rund(2.5, 0.75, 0.42, 0.06, 0.02).rotateX(-Math.PI / 2), { p: [0, 0.21, -0.75], c: 0xc98a4e }); o.dazu(B.fertig());
  const L = [[LOOKS3.papa, -0.52, -0.7, { mund: 'laecheln' }, 0.42], [LOOKS3.aerztin, 0.6, -0.7, { mund: 'laecheln' }, 0.42], [LOOKS3.ole, -1.0, 0.45, { mund: 'laecheln' }, 0], [LOOKS3.mia, -0.33, 0.5, { augen: 'offen', mund: 'laecheln' }, 0], [mantel('ole'), 0.36, 0.5, {}, 0], [mantel('mia'), 1.0, 0.45, {}, 0]].map(([l, x, z, g, y]) => { const k = new Koerper(l); o.scene.add(k.g); return [k, x, z, g, y]; });
  return { scene: o.scene, look: o.look, cam, zeige(t) { cam.stelle([[0, [0, 1.9, 5.3], [0, 0.85, 0], 51]], t); L.forEach(([k, x, z, g, y]) => { const s = k.s, p = v3(x, 0, z), d = v3(-x * 0.12, 0, 1).normalize(), a = 0.33 * (k.look.breit || 1), h = (q) => p.clone().add(v3(q * a * s, 0.68 * s + y, 0.06)); k.zeige({ ...steht3(s, p, d, { y, blick: cam.position.clone(), hand: { l: h(1), r: h(-1) } }), boden: y, gesicht: g }, cam, t); }); o.zeige(t, cam); } };
}
