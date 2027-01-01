// Teil 3: Kalle schiebt, Tom sitzt obendrauf; Texas
import { Kamera } from './folge.js';
import { Figur, LOOKS, PASSANTEN, variante } from './figur.js';
import { redet } from './figur.js';
import { Fahrzeug } from './fahrzeuge.js';
import { AUTO } from './schlauch_1.js';
import { haus } from './aussen_haus.js';
import * as H from './schlauch_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, effekt, schnitte, licht, RASEN, VOLL, ZV, Bau } from './schlauch_hilfe.js';

const schieben = (plan) => ({ id: 'schieben', ab: plan.an('Kalle schiebt') - 0.06, bau(R, plan, S) {
  const o = H.strasse(R, 'regennacht', { mitte: [0, 5] }), cam = new Kamera(46), li = licht(o, 'regennacht'), F = o.flut, tom = new Figur(H.TOM, { licht: li }), kal = new Figur(H.KALLE, { licht: li }), hz = H.treibholz(o, 30, 11, [-11, 9, -4, 5.6]), a = new Fahrzeug('kombi', { ...AUTO, grob: true }); o.scene.add(tom.g, kal.g, a.g); o.licht([-1.6, 3.6, 6.0], { k: 15, weite: 11, farbe: 0xffd2a0 }); o.licht([1.5, 3.2, 12], { k: 13, weite: 10, farbe: 0xffc88a });
  const tN = plan.an('Nichts') - 0.08, tU = plan.an('Über') - 0.08, tR = plan.an('Schieb ruhig') - 0.06, KX = 0, KZ = 7.5, AB = [S.ab + 1.15, tN + 0.16, tR + 0.5]; // hier rutschen die Fuesse weg
  const SP = AB.map((t0, k) => H.spritzer(o, { ort: [KX, VOLL, KZ], t0: t0 + 0.08, n: 34, v: [0, 2.3, -0.3], streu: 1.1, r: 0.03, boden: VOLL, seed: 4 + k, dauer: 0.1, farbe: 0xa8845a }));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [-3.7, 1.5, 6.7], [0.35, 0.98, 8.02], 46], [tN, [-3.1, 1.35, 6.75], [0.35, 1.0, 8.0], 46]]],
      [tN, [[tN, [-2.5, 1.35, 5.8], [0.3, 1.0, 7.72], 46], [tU, [-2.25, 1.3, 5.9], [0.3, 1.0, 7.72], 46]]],
      [tU, [[tU, [0.5, 1.55, 5.0], [0.55, 1.22, 8.9], 46], [tR, [0.55, 1.5, 5.5], [0.62, 1.28, 8.9], 46]]],
      [tR, [[tR, [-2.6, 1.5, 6.1], [0.4, 1.0, 8.2], 47], [S.bis, [-2.9, 1.6, 5.9], [0.4, 1.0, 8.2], 47]]]], t);
    const ru = AB.reduce((m, t0) => Math.max(m, weich(t0, t0 + 0.14, t) * (1 - weich(t0 + 0.4, t0 + 0.85, t))), 0), druck = 0.5 + 0.5 * Math.sin(t * 15);
    o.ring.zeige({ atmen: 1.4 }, t); F.zeige(VOLL, t, { h: 1.1, schaum: 1.2, ringe: [[KX, KZ, 0.42, 1.2 + ru], [KX, KZ, 0.5 + 0.8 * ru, ru]] }); hz(F, t, 0.5); SP.forEach((f) => f(t)); H.treibe(a.g, F, 7.5 + 0.2 * (t - S.ab), -1.2, t, { tief: 0.43, dreh: 0.9, l: 1.9, b: 0.8, kipp: [-0.05, 0] }); a.zeige({ licht: 1, blinker: 'warn' }, t);
    // Haende liegen oben auf der Schlauchkante; der Schlauch gibt nicht nach
    const seite = i !== 2, h1 = new V(KX - 0.2, 0.74, 8.42), h2 = new V(KX + 0.16, 0.78, 8.5), H12 = seite ? [h1, h2] : [h2, h1];
    kal.g.position.set(KX, RASEN - 0.02 - 0.12 * ru, KZ - (i === 1 ? 0.34 : seite ? 0.16 : 0) + 0.02 * druck - 0.16 * ru);
    kal.zeige({ haltung: 'steht', beine: 'breit', neigung: seite ? 0.34 + 0.03 * druck : 0, schaut: i === 2 ? [KX + 3, 1.2, KZ - 0.5] : i === 1 && t > tN + 0.35 ? cam : [KX - 1.7, 1, KZ + 3], ...(i === 2 ? { arme: 'haengt' } : { hand: { l: { ziel: H12[0], vor: true, form: 'offen' }, r: { ziel: H12[1], vor: true, form: 'offen' } } }), gesicht: i === 2 ? { augen: 'halb', brauen: 'traurig', mund: 'offen' } : ru > 0.3 ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : i === 1 ? { augen: 'zu', brauen: 'wuetend', mund: 'zaehne' } : { augen: 'weit', brauen: 'wuetend', mund: 'zaehne' }, schweiss: 0.9, nass: 1, stoss: 0.2 * Math.sin(t * 15), kopfneig: 0.05 * Math.sin(t * 17) }, cam, t);
    const red = Math.max(redet(plan, t, tU, plan.ende('hundert Tonnen Wasser')), redet(plan, t, tR, plan.ende('Schieb ruhig')));
    tom.g.position.set(0.95, 0.78, 9.0); tom.zeige({ haltung: 'sitzt', sitzhoehe: 0.02, arme: i === 2 ? { l: 'inhueften', r: 'haeltauf' } : 'verschraenkt', schaut: i === 2 && t > tU + 0.9 ? cam : [KX, 1.2, KZ], gesicht: i === 3 ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'normal', mund: 'laecheln' }, sprechen: red, nass: 0.9, kopfneig: 0.05 * Math.sin(t * 2.3) }, cam, t); o.zeige(t, cam);
  } };
} });

// grosse Wiese fuer die Waage und das Haus in Texas
function weite(R, st, { baeume = true, gras = [[-26, 26, -22, 12]] } = {}) {
  const o = new H.Ort(R, { stimmung: st, sonne: [-15, 9, -11], schatten: 24 }); o.B.boden('wiese', 900, 900, [0, 0, 0], { c: 0x86c044 }); if (baeume) { const L = [], Z = H.rng(5); for (let i = 0; i < 90; i++) { const a = Z() * 6.283, r = 48 + Z() * 60; L.push({ typ: Z() < 0.7 ? 'kugel' : 'hoch', x: Math.cos(a) * r, z: Math.sin(a) * r, s: 1 + Z() * 0.5, nr: i }); } o.pflanze(L.filter((q) => q.z > 8)); } o.dazu(o.B.fertig()); if (gras) o.wiese(gras.map(([x0, x1, z0, z1]) => ({ x0, x1, z0, z1, y: 0 }))); return o;
}
const texas = (plan) => ({ id: 'texas', ab: plan.an('In Texas') - 0.06, bau(R, plan, S) {
  const o = weite(R, 'morgen', { baeume: false, gras: [[-9.8, 10.8, 10.8, 14.6], [-9.8, -7, 14.6, 26.6], [8, 10.8, 14.6, 26.6]] }), li = licht(o, 'morgen'), cam = new Kamera(50), B = new Bau(o.W); H.fernwelt(o, { ort: 'vorstadt', skyline: false, klar: 700 });
  const h = haus(B, { p: [0.5, 0, 16.5], r: Math.PI, stock: 1, wand: 0xf7d9a0, dachc: 0xa8483a, laden: 0x2f6f5a, tuerc: 0xd8452e, vorgarten: 6, seed: 9 }); o.dazu(h.g); const Z = H.rng(14), L = []; for (let i = 0; i < 46; i++) { const a = Z() * 6.283, r = 26 + Z() * 95, x = Math.cos(a) * r, z = 18 + Math.sin(a) * r; if (Math.hypot(x - 14, z + 14) > 15) L.push({ typ: Z() < 0.8 ? 'kugel' : 'hoch', x, z, y: -1.6 - Z() * 0.8, s: 0.9 + Z() * 0.5, nr: i }); } o.pflanze(L);
  for (let i = 0; i < 40; i++) for (const q of [-24, 42]) B.kasten('farbe', [0.14, 1.6, 0.14], [-60 + i * 3, 0.5, q], { c: 0xc8a070 }); for (const [x, z, r, c] of [[-34, 44, 0.3, 0xa04838], [40, 52, -0.4, 0x6a7080], [-48, -4, 0.9, 0x8a6a4a], [56, 8, 0.2, 0xa04838]]) B.in({ p: [x, 0, z], r: [0, r, 0] }, () => { B.kasten('farbe', [9, 2.2, 7], [0, 1.1, 0], { c: 0xf4ead6 }); B.profil('schindel', [[-5, 0], [5, 0], [0, 3]], 8, { p: [0, 2.2, -4], c }); }); for (let i = 0; i < 9; i++) { const x = -96 + i * 24; B.rohr('farbe', 0.16, 0.12, 9, [x, 4.5, 64], { c: 0x6a4a34 }); B.kasten('farbe', [0.14, 0.14, 2.4], [x, 8.2, 64], { c: 0x6a4a34 }); if (i < 8) for (const q of [-0.9, 0.9]) B.geo('farbe', new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V(x, 8.3, 64 + q), new V(x + 12, 7.0, 64 + q), new V(x + 24, 8.3, 64 + q)), 12, 0.022, 4), { c: 0x22242c }); }
  o.dazu(B.fertig()); o.ring = new H.Schlauch(o); const F = new H.Flut(o, { mitte: [0, 0], weit: 1400 }), hz = H.treibholz(o, 26, 17, [-16, 18, -12, 6]);
  const mann = new Figur(variante(LOOKS.regenmann || H.TOM, { haar: 'kurz', haarfarbe: '#dcd8d2', bart: 'voll', bartfarbe: '#dcd8d2', kleidung: 'latzhose', farbe: '#3f6fb0', innen: '#d8452e', hose: '#3f6fb0', hut: { art: 'stroh', farbe: '#e8c46a' }, brille: null, schuerze: null, krawatte: null, wimpern: false }), { licht: li }), st = H.requisite('klappstuhl', { farbe: 0xff7a1a }), leute = PASSANTEN.slice(2, 5).map((l, k) => new Figur(variante(l, { farbe: ['#e0b83a', '#4f8f5a', '#5a7fb8'][k] }), { licht: li })); o.scene.add(mann.g, st, ...leute.map((f) => f.g)); st.position.set(0.2, RASEN, 11.6); st.rotation.y = Math.PI;
  const fl = new THREE.Group(); { const b = new Bau(o.W); for (let i = 0; i < 7; i++) b.kasten('schalung', [3.2, 0.07, 0.24], [0, 0, -0.84 + i * 0.28], { c: [0xc59a62, 0xb98a58][i % 2] }); for (const x of [-1.2, 1.2]) b.kasten('farbe', [0.2, 0.14, 1.9], [x, -0.1, 0], { c: 0x8f6a42 }); fl.add(b.fertig()); } o.scene.add(fl);
  const tA = plan.an('sein Haus', 2) - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[S.ab, [[S.ab, [30, 30, -34], [1, 0, 21], 52], [tA, [17, 17, -22], [0.5, 1, 20], 50]]], [tA, [[tA, [0.9, 2.0, 3.2], [0.75, 0.95, 11.3], 48], [S.bis, [0.4, 1.7, 5.5], [0.25, 0.85, 11.3], 46]]]], t, { wackeln: 0.006 });
    F.zeige(VOLL, t, { h: 1, ringe: i ? [[1.5, 6, 0.9, 0.6]] : [] }); o.ring.zeige({}, t); hz(F, t, 0.3); H.treibe(fl, F, 2.1 + 0.1 * (t - S.ab), 7.0, t, { tief: -0.02, l: 1.3, b: 0.7, dreh: 0.1 });
    leute.forEach((f, k) => { f.g.position.set(fl.position.x - 1 + k * 0.95, fl.position.y + 0.04, 7.0 + 0.2 * (k % 2)); f.zeige({ haltung: k === 0 ? 'haeltnacken' : 'steht', nach: [0.2, 1, 11.6], schaut: k === 0 ? cam : [0.2, 1, 11.6], gesicht: k === 0 ? 'betroffen' : 'staunt', kopfneig: 0.06 * Math.sin(t * 2 + k) }, cam, t); });
    mann.g.position.set(0.2, RASEN, 11.5); mann.zeige({ haltung: 'sitzt', sitzhoehe: 0.44, nach: -Math.PI / 2 * -1, schaut: cam, arme: { r: 'winkt', l: 'schoss' }, gesicht: 'freude', kopfneig: 0.05 * Math.sin(t * 2) }, cam, t); o.zeige(t, cam);
  } };
} });
export const teil3 = (plan) => [schieben(plan), texas(plan)];
