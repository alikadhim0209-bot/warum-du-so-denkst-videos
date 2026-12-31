// Folge "zahnarzt", Nr. 1 bis 5: ring, puppenhaus, zahn, zack, uhr.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKS3, steht3, sitzt3, mische3, einzelschuh, v3, V, UP, seite, drehung, Bau, innenort, zimmer, flur, wanduhr, frageschild, rund, scheine, kegel } from './zahnarzt_hilfe.js';
import { puppenhaus, flurzusatz, haenge, gangzahl, TAU } from './zahnarzt_teile.js';

// ---------- Nr. 1 und Nr. 25: Blick durch den Lampenring ----------
// Zeit u in Sekunden, u = 0 ist genau Bild 0. Nr. 25 ruft dieselben Bahnen mit u = t - plan.dauer (laeuft auf 0 zu), dann schliesst die Schleife.
export const RINGBLICK = {
  abstand: 2.92, ring: 0.62, hoch: 0.084, masse: 0.78, winkel: 50,
  tief: (u) => 0.05 * weich(-0.6, 1.6, u) + 0.67 * weich(1.75, 3.6, u),     // Meter durch den Ring nach unten
  heben: (u) => 0.27 * weich(1.6, 3.5, u),                                   // Blickziel wandert von der Brust zum Gesicht
};
export const KIPP = { winkel: (u) => 0.2 + 0.32 * weich(-0.35, 0.95, u), ruck: (u) => stoss(u, 0.95, 0.5, 5) };
// Schuh: f 0..1 = Weg vom Fuss zur Linse; davor (u < -0.25) sitzt er noch am Fuss
export const SCHUHBAHN = { f: (u) => (u + 0.25) / 1.0, dreh: (u) => (u - 0.25) * 5, vor: (f) => 0.82 - 0.46 * f, quer: (f) => misch(0.02, 0.19, f), hoch: (f) => misch(-0.3, -0.1, f) };
// Aufbau: Raum, Stuhl, Lampe, Kamera. figur(ctx) liefert { s, zeige(cam, t, u, L, ctx) }, schuhlook = wessen Schuh fliegt, zeit(t) = u
export function ringszene(R, plan, S, { figur, schuhlook, schuhmass = 0.72, zeit = (t) => t - S.ab }) {
  const Q = RINGBLICK, o = innenort(R), Z = zimmer(o, 1), st = Z.stuhl, cam = new Kamera(Q.winkel), schuh = einzelschuh(schuhlook); o.scene.add(schuh.g); o.scene.background.set(0x2f5a4c);
  st.stelle(0.36); const L0 = st.lage(), ziel0 = L0.p.clone().addScaledVector(L0.lehne, 0.16), ort0 = ziel0.clone().addScaledVector(L0.normal, Q.abstand), vor = L0.normal.clone().negate(), hoch = L0.lehne.clone(); Z.lampe.position.copy(ort0).addScaledVector(vor, Q.ring).addScaledVector(hoch, Q.hoch); Z.lampe.quaternion.copy(drehung(vor, hoch)); Z.lampe.scale.setScalar(Q.masse); o.strahler(Z.lampe.position.toArray(), ziel0.toArray(), { farbe: 0xfff0d0, k: 5, winkel: 0.5, weich: 0.8, weite: 6 });
  const uhr = wanduhr(o, { r: 0.15 }); uhr.stelle(9, 15); uhr.g.position.set(-0.68, 0.58, -1.735); o.dazu(uhr.g);
  const flug = (w) => { const x = vor.clone().negate().addScaledVector(hoch, 0.45).normalize(), z = L0.quer.clone().multiplyScalar(-0.62).addScaledVector(hoch, 0.78); z.addScaledVector(x, -z.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), w)); };
  const ctx = { o, Z, st, L0, ort0, ziel0, vor, hoch, cam }, F = figur(ctx);
  return { scene: o.scene, look: { ...o.look, bloom: 0.5, vig: 0.42 }, cam, zeige(t) {
    const u = zeit(t), ruck = KIPP.ruck(u), h = Q.heben(u); st.stelle(KIPP.winkel(u), ruck); const L = st.lage(), T = Q.tief(u);
    cam.up.copy(UP); cam.stelle([[0, ort0.clone().addScaledVector(vor, T).addScaledVector(hoch, h * 0.36 + 0.02 * weich(1.6, 2.6, u)).toArray(), ziel0.clone().addScaledVector(hoch, h).toArray(), Q.winkel]], t, { schlag: ruck * 0.4, wackeln: 0.008 });
    F.zeige(cam, t, u, L, ctx);
    const f = SCHUHBAHN.f(u), B = SCHUHBAHN, sp = ort0.clone().addScaledVector(vor, B.vor(f)).addScaledVector(L0.quer, B.quer(f)).addScaledVector(hoch, B.hoch(f)); schuh.lage(sp, flug(B.dreh(u)), F.s * schuhmass, 0.003); schuh.g.visible = f >= 0 && f < 1.02; o.zeige(t, cam);
  } };
}
export const lampenring = (R, plan, S) => ringszene(R, plan, S, { schuhlook: LOOKS3.ole, figur: ({ o, st, hoch }) => {
  const ole = new Koerper(LOOKS3.ole, { latz: 'zeichen' }), s = ole.s; o.scene.add(ole.g); const fest = plan.an('fest'), neun = plan.an('Neun'), ende = plan.ende('fünfzehn');
  return { s, zeige(cam, t, u, L) {
    // strampeln, dann die Fuesse langsam sinken lassen; Haende greifen die Lehnen weit oben und zucken nach
    const k = 1 - 0.6 * weich(1.6, 2.8, u), a = Math.sin(u * 17) * k, b = Math.cos(u * 17), ach = L.achse, gr = (q) => L.griff[q].clone().addScaledVector(ach, -0.2 + 0.012 * Math.sin(u * 9 + (q === 'l' ? 0 : 2)) - 0.03 * weich(1.3, 1.5, u) + 0.03 * weich(2.1, 2.5, u));
    const zi = weich(ende - 0.1, ende + 0.5, u), blick = cam.position.clone().addScaledVector(hoch, 0.15).lerp(cam.position.clone().addScaledVector(L.quer, 1.5), zi * 0.75);
    const p = sitzt3(s, st, { rutsch: 0.02, blick, kopfab: 0.02 + 0.012 * Math.sin(u * 5.2), kippt: 0.05 * Math.sin(u * 2.3) - 0.1 * zi, beine: { l: [0.72, 0.1 + 0.1 * a, 0.31], r: [0.72, 0.1 - 0.1 * a, -0.31] }, hand: { l: gr('l'), r: gr('r') }, pol: { al: L.quer.clone().addScaledVector(L.normal, 0.25).addScaledVector(L.lehne, -0.5), ar: L.quer.clone().negate().addScaledVector(L.normal, 0.25).addScaledVector(L.lehne, -0.5) } }); p.griff = { l: ach, r: ach }; p.stange = 0.035;
    const auf = 0.72 + 0.12 * b * k - 0.42 * weich(fest + 0.1, neun + 0.1, u), G = u < neun + 0.12 ? { augen: 'weit', brauen: 'traurig', mund: 'o', maul: auf, froh: 0 } : { augen: 'weit', brauen: 'traurig', mund: 'wellig' };
    ole.zeige({ ...p, socke: 'l', gesicht: { ...G, blick: [0.5 * zi, 0], feder: -0.12 + 0.25 * KIPP.ruck(u) + 0.1 * Math.sin(u * 3), zittern: 0.5 }, kopfopt: { schweiss: 1 } }, cam, t);
  } };
} });
export const hookschild = (c, t) => frageschild(c, t, 'Welcher Zwilling streikt?');

// ---------- Nr. 2: Schnitt durchs Haus ----------
export function hausbild(R, plan, S) {
  const H = puppenhaus(R), { o, A, B } = H, cam = new Kamera(50), t0 = S.ab, ole = new Koerper(LOOKS3.ole, { latz: 'zeichen' }), mia = new Koerper(LOOKS3.mia, { latz: 'leer' }), s = ole.s, zw = plan.an('Zwillingsschwester'), tm = plan.an('Mia'); o.scene.add(ole.g, mia.g);
  return { scene: o.scene, look: { ...o.look, vig: 0.3 }, cam, zeige(t) {
    const u = t - t0; cam.stelle([[t0 - 0.35, [-0.95, 1.32, 3.15], [-0.86, 1.12, 0], 46], [tm - 0.12, [0.72, 1.36, 3.55], [0.68, 1.16, 0], 46], [S.bis + 0.35, [0.0, 1.4, 6.15], [0, 1.2, 0], 47]], t);
    const kipp = (v) => 0.04 + 0.2 * weich(v, v + 0.55, t), rA = stoss(t, t0 + 0.5, 0.5, 5), rB = stoss(t, tm - 0.02, 0.6, 4.5), zu = weich(tm + 0.35, tm + 0.85, t); A.stuhl.stelle(kipp(t0 - 0.1), rA); B.stuhl.stelle(kipp(tm - 0.55), rB);
    const fig = (k, st, r, q, G, extra) => { const L = st.lage(), x = Math.sin(t * 15 + q), kraft = 0.35 + 0.65 * (1 - weich(0.3, 1.4, t - (q ? tm : t0))), innen = v3(-q * 2 + 1, 0, 0), gr = (e) => L.griff[e].clone().addScaledVector(L.achse, -0.12), vorn = L.p.clone().add(v3(0, 0.9, 3)), blick = vorn.lerp(v3(0, 1.25, 1.0), zu); const p = sitzt3(s, st, { rutsch: 0.03, blick, kippt: 0.05 * Math.sin(t * 2.7 + q), kopfab: 0.015 * Math.sin(t * 6 + q), hand: { l: gr('l'), r: gr('r') }, beine: { l: [0.76, -0.2 + 0.1 * x * kraft, 0.22], r: [0.76, -0.2 - 0.1 * x * kraft, -0.22] } }); p.griff = { l: L.achse, r: L.achse }; p.stange = 0.035; k.zeige({ ...p, ...extra, gesicht: G }, cam, t); };
    fig(ole, A.stuhl, rA, 0, { ...(zu > 0.5 ? { augen: 'gross', brauen: 'hoch', mund: 'klein' } : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }), feder: 0.2 * rA + 0.06 * Math.sin(t * 4), zittern: 0.4 }, { socke: 'l' });
    const flieg = weich(tm - 0.5, tm - 0.2, t) * (1 - weich(tm + 0.1, tm + 0.9, t)); fig(mia, B.stuhl, rB, 1, { ...(zu > 0.6 ? { augen: 'gross', brauen: 'hoch', mund: 'klein' } : t < tm - 0.45 ? { augen: 'offen', mund: 'zu' } : { augen: 'weit', brauen: 'traurig', mund: 'o', maul: 0.6 + 0.1 * Math.sin(t * 13) - 0.25 * weich(tm + 0.2, tm + 0.5, t) }), zopf: [0.9 * flieg + 0.14 * Math.sin(t * 5), 0.9 * flieg - 0.12 * Math.sin(t * 5 + 1)] }, {}); o.zeige(t, cam);
  } };
}

// ---------- Nr. 3: derselbe Zahn, Mauer dazwischen; beide tippen auf dieselbe Wange, dann surrt es ----------
export function zahnbildpaar(R, plan, S) {
  const { o, A, B } = puppenhaus(R, { x: 0.48, b: 1.3, wand: 0.09, vz: 0.62, lampen: false }), cam = new Kamera(42), t0 = S.ab, tz = plan.an('Zahn'), ole = new Koerper(LOOKS3.ole, { latz: 'zeichen' }), mia = new Koerper(LOOKS3.mia, { latz: 'leer' }), s = ole.s; o.scene.add(ole.g, mia.g);
  // Ablage quer vor der Mauer, zwei Becher mit Buerste wandern aufeinander zu
  const W = new Bau(o.W); W.geo('farbe', rund(2.3, 0.045, 0.2, 0.02, 0.008), { p: [0, 0.74, 0.92], c: 0xc98a4e }); o.dazu(W.fertig()); const bech = [-1, 1].map((k) => { const D = new Bau(o.W); D.rohr('glanz', 0.05, 0.066, 0.15, [0, 0.075, 0], { c: k < 0 ? 0x3aa5e8 : 0xff8f3a, n: 24 }); D.rohr('glanz', 0.068, 0.068, 0.018, [0, 0.142, 0], { c: 0xffffff, n: 24 }); D.stange('glanz', 0.013, [0, 0.03, 0], [k * 0.075, 0.27, 0], { c: 0xffffff }); D.kasten('farbe', [0.034, 0.075, 0.05], [k * 0.08, 0.275, 0.012], { c: k < 0 ? 0xe8413a : 0x8a5cd6 }); const g = D.fertig(); o.dazu(g); return g; });
  // die beiden Helfer: nur Aermel vom Rand, in der Hand ein rundes, weiches Poliergeraet
  const arm = [-1, 1].map((k) => { const D = new Bau(o.W); D.geo('farbe', new THREE.CapsuleGeometry(0.075, 0.5, 8, 18).rotateZ(Math.PI / 2), { p: [k * 0.36, 0, 0], c: k < 0 ? 0x7fd0ae : 0xb99be6 }); D.geo('farbe', new THREE.CylinderGeometry(0.084, 0.084, 0.05, 22).rotateZ(Math.PI / 2), { p: [k * 0.1, 0, 0], c: 0xf8f4fc }); for (let i = 0; i < 4; i++) D.geo('farbe', new THREE.CapsuleGeometry(0.017, 0.05, 5, 10).rotateZ(Math.PI / 2 + (i - 1.5) * 0.12), { p: [k * -0.02, (i - 1.5) * 0.032, 0.035], c: 0x2c1c2c }); D.geo('farbe', new THREE.SphereGeometry(0.055, 16, 12), { p: [k * 0.045, 0, 0], c: 0x2c1c2c }); D.geo('glanz', new THREE.CapsuleGeometry(0.03, 0.12, 8, 16), { p: [k * -0.02, 0.0, 0.0], c: 0xfdfdff }); D.geo('glanz', new THREE.SphereGeometry(0.045, 18, 14), { p: [k * -0.02, 0.12, 0], c: k < 0 ? 0xffd35c : 0xff8fa8 }); const g = D.fertig(); o.dazu(g); return g; });
  return { scene: o.scene, look: { ...o.look, vig: 0.34 }, cam, zeige(t) {
    const u = t - t0, su = weich(tz + 0.35, S.bis - 0.1, t), an = weich(tz + 0.3, tz + 0.6, t); cam.stelle([[t0 - 0.4, [0, 1.34, 4.0], [0, 1.02, 0], 42], [S.bis + 0.3, [0, 1.3, 3.5], [0, 1.06, 0], 42]], t, { wackeln: 0.01 + 0.0 * su }); cam.position.x += 0.0035 * su * Math.sin(t * 83); cam.position.y += 0.003 * su * Math.sin(t * 71); cam.updateMatrixWorld(); A.stuhl.stelle(0.16, 0.12 * su * Math.sin(t * 61)); B.stuhl.stelle(0.16, 0.12 * su * Math.sin(t * 59));
    const tipp = weich(tz - 0.42, tz - 0.06, t), tup = Math.max(0, Math.sin((t - tz + 0.03) * 15)) * (t > tz - 0.03 && t < tz + 0.42 ? 1 : 0), zur = weich(tz + 0.5, tz + 0.85, t);
    const fig = (k, st, q, G, extra) => { const L = st.lage(), innen = st === A.stuhl, r = k.kopf.r, blick = L.p.clone().add(v3(0, 1.0, 3)).lerp(v3(0, 1.1, 1.1), 0.75 * weich(t0 + 0.05, t0 + 0.35, t) * (1 - weich(tz + 0.15, tz + 0.4, t))); const p = sitzt3(s, st, { rutsch: 0.03, blick, tiefe: 0.17, kopfab: 0.02 + 0.03 * an * (1 - 0.3 * Math.sin(t * 7 + q)), kippt: 0.05 * Math.sin(t * 2.2 + q) + 0.018 * su * Math.sin(t * 47 + q), beine: { l: [0.74, -0.32, 0.16], r: [0.74, -0.32, -0.16] } });
      // rechter Zeigefinger tippt aussen auf die Wange, danach zurueck an die Lehne
      const kx = v3(1, 0, 0).applyQuaternion(p.kq), ky = UP.clone().applyQuaternion(p.kq), kz = v3(0, 0, 1).applyQuaternion(p.kq), wa = p.kopf.clone().addScaledVector(ky, (r / s - 0.3) * s * 0.8), ort = wa.clone().addScaledVector(kx, -r * 0.7).addScaledVector(ky, -r * 0.42).addScaledVector(kz, r * 0.72), fr = kx.clone().multiplyScalar(0.75).addScaledVector(ky, 0.55).addScaledVector(kz, -0.25).normalize(), hd = ort.clone().addScaledVector(fr, -0.135 - 0.035 * (1 - tup) * (t < tz + 0.42 ? 1 : 0.4)), lehne = L.griff.r.clone().addScaledVector(L.achse, -0.14), z = tipp * (1 - zur), H = lehne.clone().lerp(hd, z).addScaledVector(L.normal, 0.14 * Math.sin(Math.PI * z)); p.hand.r = H; p.hand.l = L.griff.l.clone().addScaledVector(L.achse, -0.14); p.griff = { l: L.achse, ...(z < 0.04 ? { r: L.achse } : {}) }; p.zeig = z > 0.04 ? { r: fr } : undefined; p.stange = 0.035; p.pol.ar = v3(-0.7, -0.6, 0.5);
      k.zeige({ ...p, ...extra, gesicht: G }, cam, t); if (z > 0.04) zeigehand(k, 'r', H, fr, kz, s); };
    const G0 = t < tz + 0.38 ? { augen: 'offen', brauen: 'hoch', mund: t < tz ? 'zu' : 'klein' } : t < tz + 0.75 ? { augen: 'weit', brauen: 'traurig', mund: 'wellig' } : { augen: 'gekniffen', brauen: 'traurig', mund: 'zaehne' }; fig(ole, A.stuhl, 0, { ...G0, blick: undefined, zittern: 1.5 * su, feder: 0.05 * Math.sin(t * 5) }, { socke: 'l' }); fig(mia, B.stuhl, 1.3, { ...G0, zittern: 1.6 * su, zopf: [0.1 + 0.35 * su * (1 + 0.4 * Math.sin(t * 27)), 0.1 + 0.35 * su * (1 + 0.4 * Math.cos(t * 25))] }, {});
    bech.forEach((g, i) => { const k = i ? 1 : -1, w = su * (0.8 + 0.2 * su); g.position.set(k * misch(0.1, 0.066, w) + 0.004 * su * Math.sin(t * 77 + i), 0.763 + 0.008 * su * Math.abs(Math.sin(t * 53 + i)), 0.92); g.rotation.set(0, k * (0.8 + 0.3 * w), 0.05 * su * Math.sin(t * 66 + i * 2)); });
    arm.forEach((g, i) => { const k = i ? 1 : -1, e = an, w = 0.006 * su; g.position.set(k * misch(1.3, 0.74, e) + w * Math.sin(t * 91), 1.66 + 0.015 * Math.sin(t * 5 + i) + w * Math.cos(t * 87), 0.12); g.rotation.z = k * 0.55; }); o.zeige(t, cam);
  } };
}
// Zeigefinger ausgestreckt, uebrige Finger eingerollt; ersetzt die Handform nach k.zeige()
import { rohrGeo, verein } from './zahnarzt_hilfe.js';
export function zeigehand(k, q, H, richtung, ruecken, s) { const f = richtung.clone().normalize(), x = ruecken.clone().cross(f).normalize(), n = f.clone().cross(x), g = s * 1.25, T = [], fin = (L, r) => { const A = L.map(([a, b, c]) => H.clone().addScaledVector(f, a * g).addScaledVector(x, b * g).addScaledVector(n, c * g)), e = A[A.length - 1]; T.push(rohrGeo([A[0], ...A, e.clone().addScaledVector(e.clone().sub(A[A.length - 2]).normalize(), r * 0.8 * g)], [0.004 * g, ...A.map((_, i) => (i === A.length - 1 ? 0.8 : 1) * r * g), 0.003 * g], 9)); }; fin([[0.02, 0.02, 0.012], [0.07, 0.022, 0.012], [0.125, 0.018, 0.006]], 0.019); for (const [i, b] of [[0, -0.008], [1, -0.032], [2, -0.052]]) fin([[0.02, b, 0.02], [0.052 - i * 0.004, b, 0.03], [0.05 - i * 0.004, b, 0.052], [0.022, b, 0.055]], 0.0165); fin([[0.0, 0.035, 0.02], [0.035, 0.046, 0.045], [0.055, 0.02, 0.058]], 0.0165); const p = new THREE.SphereGeometry(0.046 * g, 14, 10); p.translate(H.x, H.y, H.z); T.push(p); k.glied[q].hand.geo(verein(T)); }

// ---------- Flurbilder: gleiche Stellung von Papa in Nr. 4 und 5 ----------
export const PAPAFLUR = [1.05, 0, 1.15];
const papa3 = (s, P, d, look, t, o = {}) => { const g = haenge(s, P, d, look); return steht3(s, P, d, { breit: 0.15, ab: 0.012 + 0.008 * Math.sin(t * 3.1), kippt: 0.03 * Math.sin(t * 1.7), hand: { l: o.l || g.l, r: o.r || g.r }, ...o }); };
export function zackbild(R, plan, S) {
  const o = innenort(R), F = flur(o, { uhr: [9, 17] }), cam = new Kamera(48), t0 = S.ab, z = plan.an('Zack'), fe = plan.an('fertig'), ra = plan.an('raus'), papa = new Koerper(LOOKS3.papa), ole = new Koerper(LOOKS3.ole), schuh = einzelschuh(LOOKS3.ole), sp = papa.s, s = ole.s, P0 = v3(...PAPAFLUR); flurzusatz(o, F); F.schild.position.y += 0.1; o.scene.add(papa.g, ole.g, schuh.g);
  // Laufweg: aus der Tuer, vor Papa vorbei, rechts vorn hinaus
  const weg = new THREE.CatmullRomCurve3([v3(-1.8, 0, -0.32), v3(-1.72, 0, 0.45), v3(-1.1, 0, 1.45), v3(0.4, 0, 2.05), v3(2.2, 0, 2.35), v3(4.6, 0, 2.5)], false, 'centripetal'), LW = weg.getLength(), tl = z + 0.12, T = 1.02, streif = o.dazu(new THREE.Group());
  const B = new Bau(o.W), strich = []; for (let i = 0; i < 5; i++) { const D = new Bau(o.W); D.kasten('leucht', [0.7 - i * 0.07, 0.014, 0.01], [0, 0, 0], { c: i % 2 ? 0xffffff : 0x6fa8ff, l: 1.0 }); const m = D.fertig({ linie: false, schatten: false }); streif.add(m); strich.push(m); }
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = klemm((t - tl) / T), w = LW * (0.35 * u + 0.65 * u * u), auf = weich(z - 0.05, z + 0.12, t) * 1.45 + 0.12 * stoss(t, z + 0.12, 0.6, 4), sur = 1 - weich(z - 0.02, z, t); F.tueren[0].stelle(auf + 0.02 * sur * Math.sin(t * 70)); F.tueren[1].stelle(0.14); F.uhr.stelle(9, 17 + 0.6 * (t - t0));
    cam.stelle([[t0 - 0.2, [-0.62, 1.78, 5.95], [-0.72, 1.24, 0.6], 47], [z, [-0.6, 1.76, 5.95], [-0.72, 1.24, 0.6], 47], [z + 1.35, [0.52, 1.74, 5.9], [0.52, 1.22, 0.6], 47], [S.bis + 0.4, [0.54, 1.68, 5.5], [0.52, 1.24, 0.6], 47]], t);
    // Ole
    const q = weg.getPointAt(klemm(w / LW)), d = weg.getTangentAt(klemm(w / LW)).setY(0).normalize(), gz = gangzahl(w, s, 0.62), sw = Math.cos(gz * TAU), l = seite(d), H = haenge(s, q, d, LOOKS3.ole, { sw, hoch: 0.3 }); H.l = q.clone().addScaledVector(l, 0.24 * s).addScaledVector(d, 0.2 * s).setY(0.93 * s); ole.g.visible = t > z - 0.01 && u < 1; schuh.g.visible = ole.g.visible;
    if (ole.g.visible) { const p = steht3(s, q, d, { gang: gz, schritt: 0.62, lehn: 0.32, blick: q.clone().addScaledVector(d, 3).add(v3(0, 0.95, 0)), hand: H, pol: { al: d.clone().negate().addScaledVector(l, 0.6) } }); ole.zeige({ ...p, socke: 'l', gesicht: { augen: 'strahlend', mund: 'grinsen', feder: -0.7 + 0.12 * Math.sin(t * 30), zittern: 0.2 } }, cam, t); schuh.lage(q.clone().addScaledVector(l, 0.2 * s).addScaledVector(d, 0.05 * s).setY(0.95 * s + 0.02 * Math.abs(sw)), drehung(d.clone().addScaledVector(l, 0.25), UP), s * 1.05, 0.008); }
    strich.forEach((m, i) => { const e = u - 0.05 - i * 0.012, on = u > 0.12 && u < 1; m.visible = on; if (!on) return; const w2 = klemm((LW * (0.35 * e + 0.65 * e * e) - 0.45) / LW), a = weg.getPointAt(w2), dd = weg.getTangentAt(w2); m.position.copy(a).setY(0.3 + i * 0.2); m.rotation.y = -Math.atan2(dd.z, dd.x); });
    // Papa: lauscht, reisst die Daumen hoch, Fahrtwind dreht ihn einmal
    const tp = tl + T * 0.6, dr = weich(tp - 0.05, tp + 0.62, t), wi = dr * TAU, ja = weich(tl + 0.1, tl + 0.42, t), feder = stoss(t, tp + 0.62, 0.7, 3), d0 = v3(-0.42 * (1 - ja), 0, 1).normalize().applyAxisAngle(UP, wi), hopp = 0.1 * Math.abs(Math.sin(klemm((t - tp) / 0.62) * Math.PI * 2)) * (dr > 0 && dr < 1 ? 1 : 0), Pp = P0.clone(), lp = seite(d0), daum = (k) => Pp.clone().addScaledVector(lp, k * 0.52 * sp).addScaledVector(d0, 0.24 * sp).setY((0.84 + 0.03 * Math.sin(t * 9 + k) + 0.05 * feder) * sp + hopp), R0 = haenge(sp, Pp, d0, LOOKS3.papa); if (ja < 1) { R0.r = R0.r.lerp(Pp.clone().addScaledVector(d0, 0.26 * sp).addScaledVector(lp, -0.12 * sp).setY(0.98 * sp), 0.0); }
    const hd = { l: R0.l.clone().lerp(daum(1), ja), r: R0.r.clone().lerp(daum(-1), ja) }, blickO = q.clone().setY(1.2), wohin = t < tl ? v3(-1.8, 1.4, 0.2) : t < tp + 0.1 ? blickO : cam.position.clone(), nach = weich(tp + 0.35, tp + 0.7, t), bl = ole.g.visible || t < tl ? wohin : cam.position.clone(); const drehblick = Pp.clone().addScaledVector(d0, 3).setY(1.7), blick = dr > 0.02 && dr < 0.98 ? drehblick : bl.lerp(cam.position, nach);
    papa.zeige({ ...steht3(sp, Pp, d0, { y: hopp, breit: 0.15, ab: 0.014 + 0.01 * Math.sin(t * 3.3) + 0.03 * Math.max(0, feder), lehn: t < tl ? 0.06 : 0.02 * feder, kippt: t < tl ? 0.12 : 0.1 * feder, blick, hand: hd, pol: ja > 0.3 ? { al: lp.clone().add(v3(0, -0.6, 0)), ar: lp.clone().negate().add(v3(0, -0.6, 0)) } : {} }), boden: 0, daumen: ja > 0.25 ? { l: UP.clone().addScaledVector(lp, 0.12), r: UP.clone().addScaledVector(lp, -0.12) } : undefined, daumenquer: { l: lp.clone().negate(), r: lp.clone() }, gesicht: t < z ? { augen: 'offen', brauen: 'hoch', mund: 'zu', blick: [-0.4, 0] } : t < tp + 0.05 ? { augen: 'gross', brauen: 'hoch', mund: 'staunen' } : t < tp + 0.6 ? { augen: 'weit', mund: 'wellig' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfopt: { wind: 1.2 * Math.sin(Math.PI * dr) + 0.25 * feder } }, cam, t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 5: die Uhr rast, Papa wippt im Zeitraffer, das Fensterlicht wandert ----------
export function uhrbild(R, plan, S) {
  const o = innenort(R, { hemi: 1.45 }), F = flur(o, { uhr: [9, 17] }), cam = new Kamera(48), t0 = S.ab, papa = new Koerper(LOOKS3.papa), s = papa.s, P = v3(...PAPAFLUR), si = plan.an('Sitzt'); flurzusatz(o, F); F.schild.position.y += 0.1; o.scene.add(papa.g); F.tueren[0].stelle(0.05); F.tueren[1].stelle(0.14); const sch = F.schild;
  // wanderndes Fensterlicht: vier helle Felder an Wand und Boden
  const licht = new THREE.SpotLight(0xffd08a, 8, 16, 0.42, 0.25, 1.0), cv = document.createElement('canvas'); cv.width = cv.height = 256; { const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; for (const [x, y] of [[44, 40], [136, 40], [44, 132], [136, 132]]) c.fillRect(x, y, 78, 78); } licht.map = Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace }); licht.castShadow = true; licht.shadow.mapSize.set(512, 512); licht.shadow.bias = -0.002; o.dazu(licht, licht.target);
  return { scene: o.scene, look: { ...o.look, vig: 0.4 }, cam, zeige(t) {
    const u = t - t0, v = klemm(u / (S.bis - t0)), lauf = 0.3 * v + 0.7 * v * v, DA = S.bis - t0; F.uhr.stelle(9, 17 + 43 * lauf); cam.stelle([[t0 + 0.1, [0.0, 1.95, 3.15], [0.0, 1.78, 0], 46], [t0 + DA * 0.6, [0.52, 1.2, 5.3], [0.52, 1.24, 0.6], 47], [S.bis + 0.3, [0.54, 1.15, 5.1], [0.53, 1.25, 0.6], 47]], t);
    licht.position.set(misch(3.2, -3.0, v), 2.6, 5.4); licht.target.position.set(misch(-2.2, 2.6, v), 0.9 + 0.5 * Math.sin(v * 3.1), 0.2); licht.color.setHSL(misch(0.12, 0.07, v), 1, misch(0.72, 0.64, v));
    const wp = Math.sin(t * 24), d = v3(-0.16 + 0.1 * Math.sin(t * 5), 0, 1).normalize(), l = seite(d), ohrz = 0, tip = weich(t0 + 0.25, t0 + 0.5, t), H = haenge(s, P, d, LOOKS3.papa, { vor: 0.05 }), uhrA = P.clone().addScaledVector(d, 0.42 * s).addScaledVector(l, 0.1 * s).setY(1.02 * s), kopf = P.clone().setY(1.52 * s), ohrh = kopf.clone().addScaledVector(l, 0.4 * s).addScaledVector(d, 0.02).add(v3(0, -0.04, 0));
    const hl = H.l.clone().lerp(uhrA, tip).lerp(ohrh, ohrz), hr = H.r.clone().lerp(uhrA.clone().addScaledVector(l, -0.02 * s).addScaledVector(d, 0.075).add(v3(0.0, 0.05 + 0.035 * Math.max(0, Math.sin(t * 26)), 0)), tip * 0.98), blick = tip > 0.5 ? uhrA.clone() : ohrz > 0.5 ? P.clone().add(v3(1.2, 1.4, 1.2)) : v3(0.1, 2.36, 0.4), bz = P.clone().add(v3(-0.4, 1.9, 3));
    papa.zeige({ ...steht3(s, P, d, { breit: 0.15, ab: 0.02 + 0.022 * wp, lehn: 0.05 * Math.sin(t * 12), kippt: 0.05 * Math.sin(t * 9) + 0.2 * ohrz, blick: bz.lerp(blick, 0.8 * Math.max(tip, ohrz)), hand: { l: hl, r: hr }, pol: { al: l.clone().add(v3(0, -0.9 + 0.4 * ohrz, 0)), ar: l.clone().negate().addScaledVector(d, -0.8 * (1 - tip)).add(v3(0, -0.9 - 0.8 * (1 - tip), 0)) } }), gesicht: ohrz > 0.5 ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } : tip > 0.4 ? { augen: 'offen', brauen: 'hoch', mund: 'klein' } : { augen: 'halb', brauen: 'normal', mund: 'zu' }, kopfopt: { wind: 0.2 * Math.sin(t * 14) } }, cam, t); o.zeige(t, cam);
  } };
}

export const einstellungen1 = [
  { id: 'ring', ab: () => 0, bau: lampenring, ueber: hookschild },
  { id: 'puppenhaus', ab: (p) => p.an('Nebenan') - 0.06, bau: hausbild },
  { id: 'zahn', ab: (p) => p.an('Derselbe') - 0.06, bau: zahnbildpaar },
  { id: 'zack', ab: (p) => p.an('Ole', 2) - 0.06, bau: zackbild },
  { id: 'uhr', ab: (p) => p.an('Und Mia') - 0.06, bau: uhrbild },
];
