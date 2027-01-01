// Folge "suchtrupp", Teil 1: Haken (Plakat und Bruno), Grillfest, Einschlafen, Igel
import * as H from './suchtrupp_hilfe.js';
import { THREE, V, klemm, weich, misch, stoss, schnitte, S, PI, mitLampe, hoehe, griff, flaeche, linie, kreis, TUSCHE } from './suchtrupp_hilfe.js';
const haken = (plan) => ({ id: 'haken', ab: 0, ueber: (c, t, B) => H.haken(c, t, B, 0, 1.95, [['ER MERKT', '#ffffff', 1], ['ES NICHT', '#ffd21f', 1.18]], 0.105), bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('Und er') - 0.08, tn = plan.an('fleißig') - 0.1, tg = plan.an('mit!') + 0.02;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 4, b: 24, z0: -9, z1: -19 } }); const i = schnitte(cam, [[0, [[0, [0.8, 1.3, 5.2], [0.64, 1.27, 0.6], 46], [t1, [0.74, 1.32, 4.85], [0.62, 1.3, 0.6], 46]]], [t1, [[t1, [-0.75, 1.42, 4.15], [0.6, 1.3, 0.7], 50], [Sz.bis, [-0.45, 1.42, 3.75], [0.66, 1.32, 0.7], 50]]]], t); let hell = 0.92;
    if (i === 0) { const a = 0.06 + 0.26 * S(t * 2.6 + 0.6); s.figur(s.bruno, 1.0, 0.95, { gier: 0.42 + 0.08 * S(t * 2.6), koerper: 0.3, blick: [1, -0.1 + 0.2 * S(t * 2.6)], neigung: 0.05, hut: H.BLATT, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'grinsen' }, versatz: [0, 0.015 * Math.abs(S(t * 5))], ...mitLampe('r', a, [0.42, 0.84], { hand: { l: [-0.36, 0.72] } }) }, t, { tief: 0.15, l: 5, k: 1.3, echt: 0, hell: 40 }); s.geht(1, 1.5 + 0.75 * t, -3.0, 1, 0.75 * t, t, { strahl: { k: 0.9 } }); s.geht(3, 4.1 - 0.7 * t, -4.0, -1, 0.7 * t, t, { strahl: { k: 0.9 } }); s.geht(0, 0.3 + 0.6 * t, -4.6, 1, 0.6 * t, t, { strahl: { k: 0.8 } }); }
    else { // leuchtet das eigene Bild an, denkt nach, schuettelt den Kopf
      const u = weich(t1, t1 + 0.35, t), v = weich(tg, tg + 0.3, t), sch = weich(tn, tn + 0.12, t) * (1 - v) * S((t - tn) * 17); hell = 1.05 + 0.12 * u * (1 - v); const phi = misch(PI - 0.42, 0.1, v), a = { gier: -0.55 + 0.34 * sch, koerper: -0.35, neigung: -0.1 * u, blick: [-1, 0], gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'klein' } }, b = { gier: 0.5, koerper: 0.35, blick: [1, 0], gesicht: { augen: 'offen', brauen: 'hoch', mund: 'grinsen' } };
      s.figur(s.bruno, 1.1 + 0.25 * v, 1.0, { ...(v > 0.5 ? b : a), hut: H.BLATT, versatz: [0, 0.05 * S(v * PI)], ...(v > 0.5 ? mitLampe('r', 0.1, [0.42, 0.86], { hand: { l: [-0.36, 0.72] } }) : mitLampe('l', PI - 0.5, [-0.34, 0.86], { hand: { r: [0.36, 0.72] } })) }, t, { hand: v > 0.5 ? 'r' : 'l', tief: 0.5, l: v > 0.5 ? 4 : 1.1, b: v > 0.5 ? 1 : 1.3, k: 1.1, echt: 0, hell: v > 0.5 ? 30 : 8 }); void phi; s.geht(1, 3.2 + 0.7 * (t - t1), -3.0, 1, 0.7 * t, t); s.geht(3, 3.0 - 0.7 * (t - t1), -4.4, -1, 0.7 * t, t); s.geht(5, 1.9 - 0.5 * (t - t1), -5.5, -1, 0.5 * t, t);
    }
    s.plakatB.userData.blatt.material.color.setScalar(hell); s.schein(0, [0.3, 1.6, 1.9], 5, 0xffd8a0); s.ende(t);
  } };
} });
// ---------- Grillplatz: Grill, Tisch, Lichterkette. Nur Saft in Bechern ----------
const gabel = (an = 1) => griff((c, z) => { c.translate(1.6, 0); linie(c, [[0, 9], [0, -17]], 1.9, TUSCHE); linie(c, [[0, 9], [0, -17]], 1.0, '#c9ced8'); for (const x of [-1.6, 1.6]) linie(c, [[0, -15], [x, -17], [x, -21]], 1.0, '#8a90a0'); if (an) { c.save(); c.translate(0, -21.5); c.rotate(0.12); flaeche(c, [[-9, -2.4], [9, -2.4], [9, 2.4], [-9, 2.4]], '#b8502a', z.w, { ecke: 1 }); for (const x of [-4.5, 0, 4.5]) linie(c, [[x - 1, -1.8], [x + 1, 1.8]], 0.8, '#6a2a18'); linie(c, [[-6.5, -1.2], [4, -1.3]], 0.7, '#f0a070', 0.8); c.restore(); } }, { seite: 1, kante: 3.4, dreh: 0, tief: 6 });
export const becher = (seite = 1, farbe = '#f2f0ea', dampf = 0, t = 0) => griff((c, z) => { c.translate(seite * 4, 0); flaeche(c, [[-4.6, -8], [4.6, -8], [3.7, 7], [-3.7, 7]], farbe, z.w, { ecke: 0.15 }); flaeche(c, [[-4.3, -2.5], [4.3, -2.5], [4, 2.5], [-4, 2.5]], '#e8482c', 0); kreis(c, 0, -8, 4.5, '#6a3a20', 1.1, z.w * 0.7); if (dampf) for (const q of [-1.6, 1.4]) linie(c, Array.from({ length: 7 }, (_, i) => [q + 1.3 * S(i * 1.1 - t * 5 + q), -10.5 - i * 2]), 0.9, '#ffffff', 0.5); }, { seite, kante: 3.4, dreh: 0, tief: 7 });
function grillplatz(s) {
  const g = new THREE.Group(), B = new H.Bau(s.w.W), L = []; const X = 34, Z = 3.2;
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; B.stange('metall', 0.022, [X + 0.16 * Math.cos(a), 0.62, Z + 0.16 * S(a)], [X + 0.36 * Math.cos(a), 0, Z + 0.36 * S(a)], { c: 0x3a3c48 }); }
  B.geo('glanz', new THREE.SphereGeometry(0.4, 26, 12, 0, 6.3, PI / 2, PI / 2).scale(1, 0.75, 1), { p: [X, 0.86, Z], c: 0xc8301e }); B.rohr('leucht', 0.37, 0.37, 0.03, [X, 0.81, Z], { c: 0xff6a1a, l: 1.5, n: 24 }); for (let i = -4; i <= 4; i++) B.stange('metall', 0.008, [X + i * 0.08, 0.88, Z - 0.36], [X + i * 0.08, 0.88, Z + 0.36], { c: 0x8a8f9a }); for (let i = 0; i < 5; i++) B.geo('farbe', new THREE.CapsuleGeometry(0.032, 0.17, 6, 12).rotateZ(PI / 2), { p: [X - 0.1 + (i % 2) * 0.2, 0.915, Z - 0.24 + i * 0.12], c: 0xb4522c, r: [0, 0.2 * (i - 2), 0] });
  // Tisch
  const tx = 36.3, tz = 2.6; B.kasten('farbe', [1.7, 0.06, 0.9], [tx, 0.78, tz], { c: 0xffffff }); B.kasten('farbe', [1.72, 0.2, 0.92], [tx, 0.69, tz], { c: 0xe04a4a }); for (const a of [-1, 1]) for (const b of [-1, 1]) B.stange('farbe', 0.03, [tx + a * 0.75, 0.7, tz + b * 0.38], [tx + a * 0.75, 0, tz + b * 0.38], { c: 0x8a6a4a }); B.geo('glanz', new THREE.SphereGeometry(0.2, 20, 10, 0, 6.3, PI / 2, PI / 2), { p: [tx - 0.35, 1.0, tz], c: 0x3f9ad8 }); for (let i = 0; i < 12; i++) B.geo('farbe', new THREE.IcosahedronGeometry(0.055, 0), { p: [tx - 0.35 + 0.12 * Math.cos(i * 2.4), 1.01 + 0.03 * (i % 3), tz + 0.12 * S(i * 2.4)], c: [0x6ac03a, 0xe8482c, 0x9ad84a][i % 3] }); for (const [a, b, c] of [[0.1, 0.2, 0xf2c437], [0.35, -0.1, 0xf2f0ea], [0.6, 0.15, 0x6ac0e8]]) B.rohr('farbe', 0.035, 0.045, 0.12, [tx + a, 0.87, tz + b], { c, n: 14 }); B.rohr('farbe', 0.13, 0.13, 0.015, [tx - 0.02, 0.82, tz - 0.2], { c: 0xffffff, n: 20 });
  // Lichterkette zwischen den Staemmen
  const P = [[28.2, 3.1, -1.6], [31.4, 2.75, 0.4], [34.6, 2.95, -0.4], [38.2, 2.7, 0.9], [41, 3.1, -0.6]]; for (let k = 0; k < P.length - 1; k++) { const a = new V(...P[k]), b = new V(...P[k + 1]), m = a.clone().lerp(b, 0.5); m.y -= 0.75; const K = new THREE.QuadraticBezierCurve3(a, m, b); B.geo('farbe', new THREE.TubeGeometry(K, 16, 0.012, 5), { c: 0x2a2030 }); for (let i = 0; i < 7; i++) { const q = K.getPoint((i + 0.5) / 7), c = [0xffd070, 0xff8a5a, 0xffe6a8][(i + k) % 3]; B.geo('leucht', new THREE.SphereGeometry(0.055, 12, 10), { p: [q.x, q.y - 0.07, q.z], c, l: 2.2 }); L.push([q.x, q.y - 0.07, q.z, 0.3]); } } for (const q of [P[1], P[3]]) B.rohr('farbe', 0.05, 0.04, q[1] + 0.2, [q[0], q[1] / 2, q[2]], { c: 0x6a4a34 });
  g.add(B.fertig()); const sch = H.scheine(L, { farbe: 0xffc070, k: 0.6 }); g.add(sch); return g;
}
const GAESTE = [[H.LOOKS.kaeuferin, 33.1, 2.5], [H.LOOKS.reifentreter, 35.25, 2.6], [H.LOOKS.ruhigeFrau, 37.5, 2.3], [H.LOOKS.junge, 31.5, 3.2]];
const festbuehne = (s) => { if (s.fest) return; s.fest = s.dazu(grillplatz(s)); s.gast = GAESTE.map(([l]) => { const f = new H.Figur(l); s.dazu(f.g); return f; }); s.rauch = new H.Atem(s.scene, 9); };
const gaeste = (s, t) => { s.fest.visible = true; s.gast.forEach((f, i) => { const [, x, z] = GAESTE[i], hop = Math.abs(S(t * 6 + i * 2)); f.g.visible = true; f.g.position.set(x, hoehe(x, z), z); f.zeige({ licht: s.li, gier: i === 0 || i === 3 ? 0.4 : -0.4, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, sprechen: 0.5 * hop, versatz: [0, 0.025 * hop], haelt: { [i % 2 ? 'l' : 'r']: becher(i % 2 ? -1 : 1, ['#f2c437', '#f2f0ea', '#6ac0e8', '#ff9a5a'][i]) }, hand: { [i % 2 ? 'l' : 'r']: { ziel: [(i % 2 ? -1 : 1) * 0.4, 0.95 + 0.03 * hop], vor: true } } }, s.cam, t); }); s.rauch.zeige(new V(34, 0.95, 3.2), new V(0.25, 0.9, 0), t, 1, 2.2); s.schein(1, [34.3, 2.6, 3.8], 14, 0xffb060); };
const gaehnt = (t, a, d = 1.1) => { const u = klemm((t - a) / d), k = S(u * PI) ** 0.6; return { k, pose: k > 0.25 ? { gesicht: { augen: 'zu', brauen: 'hoch', mund: 'o' }, sprechen: 0.9 * k, kopfneig: -0.12 * k, neigung: -0.1 * k } : { gesicht: { augen: 'muede', brauen: 'traurig', mund: 'laecheln' } } }; };
const fest = (plan) => ({ id: 'fest', ab: plan.an('Gestern') - 0.1, rein: { art: 'reiss', dauer: 0.25 }, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s; festbuehne(s); const tg = plan.an('noch beim') + 0.15;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'festabend', 1, { ferne: false, plakat: null }); H.fliege(cam, [[Sz.ab - 0.2, [32.6, 1.75, 9.6], [34.3, 1.55, 3.0], 50], [Sz.bis, [33.6, 1.5, 7.0], [34.05, 1.35, 3.4], 50]], t, { wackeln: 0.006 }); gaeste(s, t);
    const g = gaehnt(t, tg, 1.35), b = 0.06 * S(t * 3); s.figur(s.bruno, 34.1, 4.25, { gier: 0.15, koerper: 0.1, ...g.pose, haelt: { r: gabel() }, hand: { r: { ziel: [0.48, 0.93 + b * 0.5], winkel: 0.25, vor: true }, l: [-0.4, 0.68] }, hut: null }, t); s.ende(t);
  } };
} });
const weg = (plan) => ({ id: 'weg', ab: plan.an('Nur kurz') - 0.08, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s; festbuehne(s); const v = 1.15;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'festabend', 1, { ferne: false, plakat: null }); const w = v * (t - Sz.ab), x = 29.0 - w; H.fliege(cam, [[Sz.ab, [26.2, 0.95, 7.0], [28.9, 1.25, 2.6], 52], [Sz.bis, [24.6, 0.95, 6.7], [27.5, 1.25, 2.6], 52]], t, { wackeln: 0.008 }); gaeste(s, t); const g = gaehnt(t, Sz.ab + 0.25, 1.0);
    s.figur(s.bruno, x, 2.9, { haltung: 'geht', richtung: -0.7, laufphase: w / 0.96, ...g.pose, hand: { r: [0.3, 0.72 - 0.02 * S(w * 6)], l: { ziel: [-0.42, 0.66 + 0.5 * g.k * 0.3] } }, hut: null }, t); s.ende(t);
  } };
} });
const SB = [16.0, -1.15]; // Bruno am Schlafbaum
export const schlafpose = (t, k = 1) => ({ haltung: 'sitztboden', richtung: 0.45, gier: 0.3, gesicht: { augen: 'zu', brauen: 'normal', mund: 'o' }, blinzeln: false, sprechen: 0.25 + 0.2 * S(t * 2.6), kopfneig: 0.16 + 0.03 * S(t * 2.6), neigung: -0.1 + 0.02 * S(t * 2.6), hand: { r: [0.3, 0.3], l: [-0.34, 0.24] } });
const sitz = (plan) => ({ id: 'sitz', ab: plan.an('Nur kurz', 2) - 0.08, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t0 = plan.an('hinsetzen') - 0.15;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'festabend', 1, { ferne: false, plakat: null }); H.fliege(cam, [[Sz.ab, [17.1, 1.25, 3.0], [16.05, 1.2, -1.4], 50], [Sz.bis, [16.9, 0.9, 2.5], [16.05, 0.75, -1.4], 50]], t, { wackeln: 0.006 }); const u = klemm((t - t0) / 0.55) ** 1.8, a = { neigung: -0.05, gier: 0.2, gesicht: { augen: 'muede', brauen: 'traurig', mund: 'laecheln' }, hand: { r: [0.38, 0.72], l: [-0.38, 0.72] } }, b = { ...schlafpose(t), gesicht: { augen: 'muede', brauen: 'hoch', mund: 'laecheln' }, sprechen: 0 };
    s.figur(s.bruno, SB[0], SB[1], { ...H.mische(a, b, u), hut: null, stoss: -0.3 * stoss(t, t0 + 0.55, 0.35, 7) }, t); s.ende(t);
  } };
} });
const schlaf = (plan) => ({ id: 'schlaf', ab: plan.an('Und weg') - 0.08, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, tb = plan.an('weg') + 0.1, tl = tb + 0.9, te = plan.an('Eingeschlafen') + 0.55; s.bl1 ??= s.dazu(H.mesh(H.blattgeo(0.19), H.blattstoff(), { oid: H.newId() }));
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'festabend', 1 - 0.55 * weich(Sz.ab, Sz.bis, t), { ferne: false, plakat: null }); H.fliege(cam, [[Sz.ab, [17.1, 0.7, 2.5], [16.36, 0.6, -1.1], 46], [Sz.bis, [17.0, 0.55, 2.1], [16.36, 0.55, -1.0], 46]], t, { wackeln: 0.005 });
    s.figur(s.bruno, SB[0], SB[1], { ...schlafpose(t), hut: t > tl ? H.BLATT : null, stoss: 0.08 * stoss(t, tl, 0.3, 8) }, t); const k = s.bruno.kopfpunkt(); if (t < tl) { const u = klemm((t - Sz.ab + 0.5) / (tl - Sz.ab + 0.5)); s.bl1.visible = true; s.bl1.position.set(k.x + 0.35 * S(u * 9) * (1 - u), k.y + 0.3 + 1.5 * (1 - u), k.z + 0.1); s.bl1.rotation.set(0.6 * S(u * 9), 0.5, 1.4 + 0.8 * S(u * 9 + 1)); }
    const wg = klemm((t - Sz.ab) / (te - Sz.ab)), x = misch(17.55, 16.92, wg), zu = weich(te, te + 0.3, t); s.igel.zeige(x, -0.62, PI, (17.55 - x), t, { blatt: zu < 0.5, kopf: 0.5 * S(zu * PI) + 0.1 }); if (zu >= 0.5) { s.bl1.visible = true; s.bl1.position.set(16.5, 0.3, -0.9); s.bl1.rotation.set(-0.5, 0.1, 1.9); } s.schein(0, [17.2, 1.2, 0.6], 3 * weich(Sz.ab, Sz.bis, t) + 1.5, 0xffc890); s.ende(t);
  } };
} });
export const teil = (plan) => [haken(plan), fest(plan), weg(plan), sitz(plan), schlaf(plan)];
