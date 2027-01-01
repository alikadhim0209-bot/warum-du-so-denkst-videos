// Folge "suchtrupp", Teil 2: Gerti wartet, Bruno wacht auf, der Suchtrupp, er hilft mit
import * as H from './suchtrupp_hilfe.js';
import { THREE, V, klemm, weich, misch, stoss, schnitte, S, PI, mitLampe, hoehe, griff, flaeche, linie, kreis, TUSCHE, redet, SCHRITT } from './suchtrupp_hilfe.js';
import { wohnzimmer } from './orte_innen.js';
import { schlafpose } from './suchtrupp_1.js';
// alter Telefonhoerer neben dem Ohr (nie vor dem Gesicht)
const hoerer = griff((c, z) => { c.translate(-1.5, 1); flaeche(c, [[-1.8, -13], [1.8, -13], [1.8, 13], [-1.8, 13]], '#d8402c', z.w, { ecke: 0.6 }); for (const s of [-1, 1]) flaeche(c, [[-5, s * 11], [1.6, s * 10], [2.2, s * 17], [-5.4, s * 17.5]], '#c02a1e', z.w, { ecke: 0.7 }); linie(c, Array.from({ length: 16 }, (_, i) => [1 + 1.1 * S(i * 1.9), 17 + i * 1.7]), 0.9, '#2a1a20'); }, { seite: -1, kante: 4, dreh: 0, tief: 7 });
const nacht = (plan) => ({ id: 'nacht', ab: plan.an('Seine Frau') - 0.1, rein: { art: 'reiss', dauer: 0.25 }, bau(R, plan, Sz) {
  const bu = H.buehne(R), o = wohnzimmer(R, { stimmung: 'nacht', rahmenbild: (c, w, h) => { c.fillStyle = '#8ac4d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0a526'; c.beginPath(); c.ellipse(w / 2, h * 1.02, w * 0.36, h * 0.3, 0, 0, 7); c.fill(); const k = bu.kopfB, b = w * 0.82; c.drawImage(k, (w - b) / 2, h * 0.16, b, (b * k.height) / k.width); }, tapete: ['#3f6a72', '#4a7880', '#e0a24a'] }), cam = new H.Kamera(50), ge = new H.Figur(H.GERTI), g = new THREE.Group(); o.scene.add(ge.g, g); const X = 0.15, Z = -1.35;
  // grosse Wanduhr
  const ut = H.canvasTex(512, 512, (c) => { c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.fillStyle = '#1c1420'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 74px "Libre Franklin"'; for (let i = 1; i <= 12; i++) { const a = (i * PI) / 6; c.fillText(i, 256 + 192 * S(a), 262 - 192 * Math.cos(a)); } });
  const u = new THREE.Group(); u.add(H.mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 40).rotateX(PI / 2), H.mat(0xa85a2c, { roughness: 0.4 }), { oid: H.newId() }), H.mesh(new THREE.CircleGeometry(0.3, 40), new THREE.MeshBasicMaterial({ map: ut, color: 0xe8e2dc }), { p: [0, 0, 0.037], oid: H.newId() })); const ze = (l, b, f) => { const m = H.mesh(new THREE.BoxGeometry(b, l, 0.008).translate(0, l * 0.42, 0), new THREE.MeshBasicMaterial({ color: f })), q = new THREE.Group(); q.add(m); q.position.z = 0.045; u.add(q); return q; }, hs = ze(0.17, 0.03, 0x1c1420), hm = ze(0.25, 0.02, 0x1c1420); hm.position.z = 0.052; u.position.set(0.1, 2.28, -2.14); g.add(u);
  const T = [plan.an('Mitternacht'), plan.an('Ein Uhr'), plan.an('Zwei Uhr'), plan.an('Dann ruft')].map((x) => x - 0.07), uhr = (t) => { let h = 22.6; [[T[0], 24], [T[1], 25], [T[2], 26]].forEach(([a, b], i) => { const v = i ? b - 1 : 22.6; if (t > a) h = misch(v, b, 1 - (1 - klemm((t - a) / 0.3)) ** 3); }); return h; };
  const li = H.licht(o.look, { ton: '#f2f0ff', rand: '#ffb860', seite: -1 }), lamp = new THREE.PointLight(0xffc890, 9, 6, 1.4); lamp.position.set(-0.9, 1.7, 0.4); o.scene.add(lamp);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[Sz.ab - 0.1, [0.75, 1.5, 2.6], [0.3, 1.5, -1.7], 50], [T[0], [0.65, 1.5, 2.3], [0.3, 1.52, -1.7], 50]]], [T[0], [[T[0], [-0.5, 1.35, 1.35], [0.12, 1.55, -1.7], 50], [T[1], [-0.42, 1.38, 1.15], [0.12, 1.55, -1.7], 50]]], [T[1], [[T[1], [0.75, 1.62, 0.65], [0.15, 1.66, -1.7], 50], [T[2], [0.66, 1.64, 0.5], [0.15, 1.67, -1.7], 50]]], [T[2], [[T[2], [0.08, 1.5, -0.02], [0.13, 1.68, -1.6], 54], [T[3], [0.1, 1.5, -0.14], [0.13, 1.68, -1.6], 54]]], [T[3], [[T[3], [-0.55, 1.35, 1.25], [0.2, 1.38, -1.5], 50], [Sz.bis, [-0.4, 1.38, 0.95], [0.2, 1.42, -1.5], 50]]]], t);
    const h = uhr(t); hs.rotation.z = -(h / 12) * 2 * PI; hm.rotation.z = -(h % 1) * 2 * PI; ge.g.position.set(X, 0, Z); const ta = t - T[3], tip = Math.max(0, S(t * 13));
    const P = [
      { gier: 0.75, koerper: 0.5, blick: [1, -0.1], gesicht: { augen: 'offen', brauen: 'hoch', mund: 'zu' }, hand: { r: [0.3, 0.74], l: [-0.16, 0.74] } },
      { gier: -0.1, blick: [0.2, -0.8], arme: 'verschraenkt', gesicht: { augen: 'halb', brauen: 'streng', mund: 'traurig' }, kopfneig: 0.08 * tip },
      { gier: 0.3, blick: [-0.3, -0.9], arme: 'inhueften', gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' }, versatz: [0, 0.02 * tip] },
      { gier: 0.05, blick: [0.5 * S(t * 7), 0], hand: { r: [0.36, 0.95], l: [-0.36, 0.95] }, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'wellig' }, schweiss: 0.5, kopfneig: 0.03 * S(t * 20) },
      { gier: -0.35, koerper: -0.1, blick: [-0.7, 0], gesicht: { augen: 'weit', brauen: 'traurig', mund: 'offen' }, sprechen: H.LOOKS && Math.abs(S(t * 11)) * 0.8, haelt: { r: hoerer }, hand: { r: { ziel: [0.5, misch(0.8, 1.3, weich(0, 0.3, ta))], winkel: 0.08, vor: true, ellbogen: -1 }, l: [-0.42, 0.9 + 0.07 * S(t * 9)] }, neigung: -0.04 },
    ][i]; ge.zeige({ licht: li, ...P }, cam, t); o.zeige(t, cam, { lampe: 0.9 });
  } };
} });
const SB = [16.0, -1.15];
const auf = (plan) => ({ id: 'auf', ab: plan.an('Um fünf') - 0.1, rein: { art: 'reiss', dauer: 0.25 }, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, ta = plan.an('wacht') + 0.1;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 16, b: 22, z0: -9, z1: -17 }, plakat: null }); const tn = ta + 0.24; schnitte(cam, [[0, [[Sz.ab, [16.9, 0.85, 2.0], [16.25, 0.95, -1.2], 48], [tn, [16.8, 0.85, 1.7], [16.2, 0.95, -1.2], 48]]], [tn, [[tn, [16.25, 0.92, 0.6], [16.06, 0.86, -1.15], 48], [Sz.bis, [16.15, 0.92, 0.4], [16.04, 0.87, -1.15], 48]]]], t); const a = weich(ta, ta + 0.08, t), r = t - ta;
    s.figur(s.bruno, SB[0], SB[1], { ...schlafpose(t), hut: H.BLATT, ...(a > 0.5 ? { gier: 0.2 + 0.5 * S(r * 5) * weich(ta + 0.35, ta + 0.6, t), sprechen: 0, blick: [0.9 * S(r * 5), 0], gesicht: { augen: 'weit', brauen: 'hoch', mund: 'o' }, kopfneig: 0, neigung: 0.02, stoss: 0.35 * stoss(t, ta, 0.4, 6) } : {}) }, t); if (s.bl1) { s.bl1.visible = true; s.bl1.position.set(16.5, 0.3 + 0.1 * klemm(r * 5) * klemm(1 - r * 2), -0.9); s.bl1.rotation.set(-0.5, 0.1, 1.9); }
    for (const [i, x0, d, z] of [[0, 18.6, -1, -3.5], [1, 14.4, 1, -4.6], [3, 20.0, -1, -5.4]]) { const w = 1.0 * (t - Sz.ab); s.geht(i, x0 + d * w, z, d, w, t, { strahl: { l: 6, k: 1.2 } }); } const q = S((t - Sz.ab) * 2.4); s.schein(0, [16.5 + q * 1.4, 1.5, 0.3], 7, 0xffe0a8); s.ende(t);
  } };
} });
const ueberall = (plan) => ({ id: 'ueberall', ab: plan.an('Überall') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, th = plan.an('Hunde') - 0.15, ru = plan.an('Rufe') - 0.1;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 16, b: 26, z0: -8, z1: -18 }, plakat: null }); H.fliege(cam, [[Sz.ab, [15.2, 1.45, 5.9], [16.1, 1.28, 1.2], 50], [Sz.bis, [15.7, 1.4, 5.3], [16.1, 1.26, 1.2], 50]], t, { wackeln: 0.012 }); const r = t - Sz.ab;
    s.figur(s.bruno, 16.1, 1.4, { gier: 0.9 * S(r * 4.2), koerper: 0.3 * S(r * 4.2 - 0.4), blick: [S(r * 4.2), 0], hut: H.BLATT, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'o' }, hand: { r: [0.44, 0.8 + 0.04 * S(r * 8)], l: [-0.44, 0.8 - 0.04 * S(r * 8)] }, versatz: [0, 0.02 * Math.abs(S(r * 8))] }, t);
    for (const [i, x0, d, z, v] of [[0, 14.1, 1, -0.9, 1.0], [1, 18.5, -1, -2.0, 1.1], [2, 18.9, -1, 0.4, 0.9], [3, 13.2, 1, -3.0, 1.0], [5, 19.0, -1, -4.4, 1.1], [4, 15.6, 1, -4.9, 1]]) { const w = v * r, ruft = t > ru && i < 4; s.geht(i, x0 + d * w, z, d, w, t, { pose: ruft ? { gesicht: { augen: 'gekniffen', brauen: 'hoch', mund: 'schrei' }, sprechen: Math.abs(S(t * 9 + i)) } : {}, strahl: { l: 5.5, k: 1.1 } }); }
    const w = 3.6 * (t - th); if (t > th - 0.2) { s.hund.g.visible = true; s.hund.zeige({ x: 13.9 + w, z: 2.2, r: 0, gang: 'rennt', weg: w, ohrv: 0.3 * S(w * 4), schwanz: 1, kopf: 0.1 }, cam, t, { laune: 0.9, zunge: 1, hoch: 0.5 }); } s.schein(0, [15.6, 1.7, 3.0], 7, 0xffd8a0); s.ende(t);
  } };
} });
// Flugblatt mit demselben Gesicht wie am Baum
export const flugblatt = (s, seite = 1, g = 1) => { s.fb ??= {}; const k = seite + '|' + g; return (s.fb[k] ??= griff((c, z) => { c.translate(seite * 8.6 * g, -11.5 * g); c.rotate(seite * 0.05); flaeche(c, [[-9 * g, -12.5 * g], [9 * g, -12.5 * g], [9 * g, 12.5 * g], [-9 * g, 12.5 * g]], '#fff6df', z.w, { ecke: 0.05 }); c.drawImage(s.plakatB.userData.blatt.material.map.image, -8.6 * g, -12.1 * g, 17.2 * g, 24.2 * g); }, { seite, kante: 4.5, dreh: -0.1, tief: 8 })); };
const los = (plan) => ({ id: 'los', ab: plan.an('Was ist') - 0.14, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('Ein Mann') - 0.1, tz = plan.an('verschwunden') - 0.35;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 17, b: 22, z0: -8, z1: -17 }, plakat: null }); const i = schnitte(cam, [[0, [[Sz.ab, [17.4, 1.45, 4.3], [16.35, 1.33, 1.2], 50], [t1, [17.2, 1.45, 3.9], [16.3, 1.35, 1.2], 50]]], [t1, [[t1, [16.2, 1.35, 3.75], [16.78, 1.28, 1.0], 48], [Sz.bis, [16.35, 1.36, 3.4], [16.74, 1.3, 1.0], 48]]]], t);
    const br = { hut: H.BLATT, blinzeln: false }, hz = weich(tz, tz + 0.25, t); s.geht(3, 14.4 + 0.9 * (t - Sz.ab), -2.6, 1, 0.9 * t, t); s.geht(1, 19.4 - 0.9 * (t - Sz.ab), -1.9, -1, 0.9 * t, t); s.geht(5, 18.6 - 0.8 * (t - t1), -3.6, -1, 0.8 * t, t);
    if (i === 0) { s.figur(s.bruno, 15.95, 1.2, { ...br, gier: 0.45, koerper: 0.25, blick: [1, 0], gesicht: { augen: 'weit', brauen: 'hoch', mund: 'offen' }, sprechen: redet(plan, t, Sz.ab, t1), hand: { r: { ziel: [0.5, 0.86 + 0.05 * S(t * 8)], form: 'offen', zeig: 0.6 }, l: { ziel: [-0.5, 0.86 - 0.05 * S(t * 8)], form: 'offen', zeig: 2.5 } } }, t); s.figur(s.h[0], 17.05, 0.7, { gier: -0.5, koerper: -0.3, blick: [-1, 0], gesicht: { augen: 'offen', brauen: 'traurig', mund: 'zu' }, ...mitLampe('r', 0.1, [0.42, 0.85]) }, t, { l: 4, tief: 0.3 }); }
    else { s.figur(s.h[0], 16.9, 1.0, { gier: -0.35, koerper: -0.2, blick: [-0.8, 0], gesicht: { augen: 'weit', brauen: 'traurig', mund: 'offen' }, sprechen: redet(plan, t, t1, Sz.bis), kopfneig: 0.04 * S(t * 9), ...mitLampe('r', 0.25, [0.44, 0.84], { haelt: { l: flugblatt(s, -1, 1.15) }, hand: { l: { ziel: [misch(-0.3, -0.36, hz), misch(0.66, 0.88, hz)], winkel: 0.05 * S(t * 12) * (1 - hz), vor: true } } }) }, t, { l: 4, tief: 0.3 }); }
    s.schein(0, [16.6, 1.8, 3.4], 6, 0xffe0b0); s.ende(t);
  } };
} });
const arm = (plan) => ({ id: 'arm', ab: plan.an('Der arme') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('Klar') - 0.06, tk = plan.an('hilft') + 0.02;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 15, b: 22, z0: -8, z1: -17 }, plakat: null }); const i = schnitte(cam, [[0, [[Sz.ab, [15.75, 1.32, 3.85], [16.04, 1.24, 1.2], 46], [t1, [15.8, 1.32, 3.6], [16.04, 1.25, 1.2], 46]]], [t1, [[t1, [17.2, 1.1, 5.0], [16.25, 1.2, 1.2], 50], [Sz.bis, [17.0, 1.1, 4.5], [16.25, 1.24, 1.2], 50]]]], t); s.geht(3, 13.6 + 0.9 * (t - Sz.ab), -2.6, 1, 0.9 * t, t); s.geht(1, 18.3 - 0.9 * (t - Sz.ab), -2.1, -1, 0.9 * t, t);
    if (i === 0) { const n = S((t - Sz.ab) * 6); s.figur(s.bruno, 15.95, 1.2, { hut: H.BLATT, gier: 0.12, blick: [0.75, 0.9], kopfneig: 0.1 + 0.05 * n, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'traurig' }, traenen: 0.5, haelt: { r: flugblatt(s, 1, 1.2) }, hand: { r: { ziel: [0.34, 0.74], winkel: 0.04 * n, vor: true }, l: { ziel: [0.14, 1.02 + 0.008 * n], form: 'schale', zeig: 0.5, vor: true, ellbogen: -1 } } }, t); }
    else { const an = t > tk ? 1 : 0, u = weich(tk, tk + 0.25, t), m = 0.3 * stoss(t, tk + 0.02, 0.3, 7); s.figur(s.bruno, 16.05, 1.3, { hut: H.BLATT, gier: 0.35, koerper: 0.25, blick: [0.9, 0], gesicht: { augen: an ? 'strahlend' : 'offen', brauen: 'hoch', mund: 'grinsen' }, stoss: m, ...mitLampe('r', misch(0.9, 0.05, u) + 0.02 * S(t * 9), [0.44, misch(0.98, 0.9, u)], { an, hand: { l: [-0.4, 0.72] } }) }, t, { l: 5.5, k: an * (1 + Math.max(0, 1 - (t - tk) * 5)), tief: 0.05, echt: 0, hell: 50 }); s.figur(s.h[0], 14.95, 0.5, { gier: 0.3, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' }, ...mitLampe('l', PI - 0.2, [-0.42, 0.85]), }, t, { hand: 'l', l: 3.5, tief: 0.4 }); }
    s.schein(0, [16.4, 1.8, 3.4], 6, 0xffe0b0); s.ende(t);
  } };
} });
export const teil = (plan) => [nacht(plan), auf(plan), ueberall(plan), los(plan), arm(plan)];
