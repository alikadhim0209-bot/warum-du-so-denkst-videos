// Folge "jucken", Einstellungen 23 bis 26: 23 die Hand wandert, 24 Laborschirm, 25 zwei von drei, 26 Und du? (laeuft auf Bild 0 zurueck).
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKSJ, steht3, sitzt3, mische3, kratze, v3, UP, TAU, busort, Fahrgaeste, PLAETZE, STANGE, SITZHOCH, zustand, zeiten } from './jucken_hilfe.js';
import { stange, benstange, STANGENFAHRT, DAME1 } from './jucken_1.js';
import { welt, fahrt, puls, sw, wild, Glas, atemfleck, schlaf, tueteneu, tuetenhaende, zzz, labor2, LP, SCHIRM } from './jucken_teile.js';
const HIN = v3(-0.05, 0, 1).normalize();

// ---------- 23: er wacht auf, sieht alle kratzen, seine Hand steigt von allein. Festhalten hilft nicht ----------
function handwandert(R, plan, S) {
  const o = busort(R, { fokus: [0.4, 0.5, -4.4], schatten: 4 }), cam = new Kamera(46), w = welt(o, plan, { front: false, kabine: false, schild: false }), G = tueteneu(o, new Fahrgaeste(o, ['baecker'], { striche: false }), false), fl = atemfleck(o), zz = zzz(o);
  return { scene: o.scene, look: { ...o.look, vig: 0.34 }, cam, zeige(t) {
    const Z = zustand(t, plan), a = t - S.ab, W = (x, y) => weich(x, y, a), f = G.f.baecker, s = f.s, [px, pz, py] = PLAETZE.baecker; w.zeige(Z); fahrt(cam, S, t, [[0.95, 1.5, -2.72], [0.86, 1.47, -5.0], 56], [[0.84, 1.6, -2.72], [0.8, 1.54, -5.0], 62]);
    const auf = W(0.55, 0.8), li = puls(a, 0.95, 1.35, 0.16), re = puls(a, 1.3, 1.72, 0.16), juck = puls(a, 1.7, 2.3, 0.1), hebt = W(1.75, 2.5), druck = W(2.68, 2.95), wieder = W(3.1, 3.6), schreck = stoss(t, S.ab + 2.55, 0.6, 3), hoch = hebt * (1 - 0.5 * druck) + 0.45 * wieder, E = {};
    const sch = schlaf(Z), wo = v3(-1.6 * li + 1.0 * re + 0.2, 1.35, -1.5).lerp(v3(-0.25, misch(1.05, 1.9, hoch), -4.0), W(2.45, 2.6)), wach = G.sitz('baecker', Z, { lehn: -0.02 - 0.06 * schreck, blick: wo, kippt: 0.05 * juck * sw(t, 9) - 0.08 * W(2.5, 2.7) + 0.02 * sw(t, 1.1), quer: 0.03 * li - 0.03 * re }), zu = G.sitz('baecker', Z, { quer: sch.quer, kippt: sch.kippt, lehn: sch.lehn, blick: sch.blick }), T0 = tuetenhaende(Z); let H = auf < 1 ? mische3(zu, wach, auf) : wach; H = { ...H, boden: py };
    const k = f.kopfmitte(H), zitt = v3(0.012 * sw(t, 9), 0.01 * sw(t, 7.3), 0).multiplyScalar(0.4 + 0.9 * wieder), unten = T0.hand.r, oben = k.clone().add(v3(-0.52, -0.02, 0.2)), bogen = v3(-0.12, 0, 0.12).multiplyScalar(Math.sin(Math.PI * klemm(hoch))); const hr = unten.clone().lerp(oben, hoch).add(bogen).addScaledVector(zitt, hebt); H.hand.r = hr; H.pol.ar = v3(-1, -0.8, 0.3);
    const los = W(2.62, 2.75), pack = hr.clone().add(v3(0.05, -0.15, 0.07)); H.hand.l = T0.hand.l.clone().lerp(pack, los * (1 - 0.0 * wieder)); H.pol.al = v3(0.5, 0.1, 1.2); H.halt = { ...(hebt < 0.03 ? { r: T0.halt.r } : {}), ...(los < 0.05 ? { l: T0.halt.l } : {}) }; H.finger = { ...(hebt >= 0.03 ? { r: v3(0.25, 1, 0.1) } : {}), ...(los >= 0.05 ? { l: v3(-1, 0.35, 0.15) } : {}) }; H.handnormale = { r: v3(0.5, 0, 1), l: v3(0.2, 0.1, -1) };
    const blinz = puls(a, 0.72, 0.9, 0.05) + puls(a, 2.25, 2.36, 0.04), ges = a < 0.5 ? sch.gesicht : a < 0.7 ? { augen: 'halb', brauen: 'traurig', mund: 'klein' } : { augen: blinz > 0.5 ? 'zu' : schreck > 0.15 || a > 2.5 ? 'weit' : juck > 0.5 ? 'gekniffen' : li > 0.3 || re > 0.3 ? 'gross' : 'offen', brauen: a > 2.5 ? (wieder > 0.3 ? 'traurig' : 'hoch') : re > 0.4 ? 'hoch' : 'normal', mund: a > 2.5 ? (druck > 0.4 ? 'zaehne' : 'o') : juck > 0.5 ? 'wellig' : 'klein', blick: [klemm(-0.9 * li + 0.8 * re - (a > 2.45 ? 0.8 : 0), -1, 1), a > 2.45 ? misch(0.6, -0.1, hoch) : 0] };
    E.baecker = { haltung: H, kratzt: false, gesicht: ges, dazu: { kopfopt: { blinzeln: false, schweiss: 0.9 * W(2.7, 3.2) } } }; G.zeige(Z, cam, E); fl.zeige(Z); zz(k.clone().add(v3(-0.42, 0.44, 0.1)), cam, t, 1 - W(0.3, 0.5)); o.zeige(t, cam); void s;
  } };
}

// ---------- 24 und 25: das Labor ----------
function raum(R) { const o = busort(R, { sonne: [-3, 9, 4], kraft: 1.7, fokus: [0, 0.4, 0.2], schatten: 5 }), L = labor2(o), F = {}; o.K.g.visible = false; o.scene.background = new THREE.Color(0xdfeaf0); for (const n of ['bart', 'blond', 'brille']) { F[n] = new Koerper(LOOKSJ[n], { licht: 'labor', sonne: [-0.4, 0.7, 0.6] }); o.scene.add(F[n].g); } return { o, L, F }; }
const sitz = (f, n, t, x = {}) => { const [X, z] = LP[n], q = X + (x.dx || 0), d = x.d || v3(-X * 0.12, 0, -1).normalize(), l = v3(d.z, 0, -d.x), s = f.s, a = 0.012 * sw(t, 0.45, X * 5); return sitzt3(s, v3(q, 0, z), d, { hoch: 0.45, lehn: 0.08 + a, hand: { l: v3(q, 0.8, z - 0.46).addScaledVector(l, 0.15), r: v3(q, 0.8, z - 0.46).addScaledVector(l, -0.15) }, finger: { l: v3(0, 0, -1), r: v3(0, 0, -1) }, handnormale: { l: UP.clone(), r: UP.clone() }, ...x }); };
function laborschirm(R, plan, S) {
  const T = zeiten(plan), { o, L, F } = raum(R), cam = new Kamera(54);
  return { scene: o.scene, look: { ...o.look, vig: 0.24 }, cam, zeige(t) {
    L.zeige(t, T); const u = weich(S.ab + 0.35, S.bis + 0.15, t), a = klemm((t - S.ab) / (S.bis - S.ab)), f = 0.93 * u + 0.07 * a, q = 1 - (1 - f) ** 1.4; cam.stelle([[0, [misch(-0.2, 0.1, f), misch(2.08, 1.95, f) + 0.42 * Math.sin(Math.PI * q) ** 2, misch(-1.95, 2.72, q)], [misch(-0.2, 0.02, f), misch(2.05, 1.42, f), SCHIRM[2]], misch(54, 63, f)]], t, { wackeln: 0.003 });
    for (const n in F) { const j = { bart: 0, blond: 1.3, brille: 2.6 }[n], zuck = stoss(t, T.labor + 1.75 + j * 0.05, 0.6, 3); F[n].zeige({ ...sitz(F[n], n, t, { blick: v3(LP[n][0] * 0.3 + 0.12 * sw(t, 0.5, j), 1.95 + 0.05 * sw(t, 0.7, j), -3.2), kippt: 0.07 * sw(t, 0.55, j) + 0.06 * zuck }), gesicht: { augen: 'gross', brauen: 'hoch', mund: 'klein' } }, cam, t); } o.zeige(t, cam);
  } };
}
function zweivondrei(R, plan, S) {
  const T = zeiten(plan), { o, L, F } = raum(R), cam = new Kamera(54);
  return { scene: o.scene, look: { ...o.look, vig: 0.22 }, cam, zeige(t) {
    L.zeige(t, T); fahrt(cam, S, t, [[-0.04, 1.45, -2.75], [-0.04, 1.08, 0.8], 62], [[0.08, 1.38, -2.9], [0.08, 1.07, 0.8], 62]);
    const kb = weich(T.zwei + 0.1, T.zwei + 0.4, t), kt = weich(T.zwei + 0.75, T.zwei + 1.05, t), sieht = weich(T.zwei + 1.3, T.zwei + 1.5, t), and = weich(T.zwei + 1.75, T.zwei + 1.95, t), roll = weich(T.zwei + 2.15, T.zwei + 2.65, t), nach = stoss(t, T.zwei + 2.65, 0.6, 3), film = v3(0, 1.75, -3.1);
    { const f = F.blond, a = sw(t, 2.6); let H = sitz(f, 'blond', t, { blick: film.clone().add(v3(0.1, -0.15 * kb, 0)), kippt: (0.1 + 0.05 * a) * kb, quer: 0.03 * a * kb }); H = kratze(f, H, { hand: 'r', ort: { teil: 'arm', k: 'l', u: 0.42, zu: [0, 0.6, -0.8] }, art: 'kreist', takt: 2.6, weite: 0.075, f: [-1, 0.3, 0], kraft: kb }, t); f.zeige({ ...H, ...(kb > 0.02 ? { finger: { l: v3(0, 0, -1) }, handnormale: { l: UP.clone() } } : {}), gesicht: kb > 0.5 ? { augen: 'halb', brauen: 'hoch', mund: 'laecheln', roetung: 0.4 } : { augen: 'gross', brauen: 'hoch', mund: 'klein' } }, cam, t); }
    { const f = F.bart, a = sw(t, 3.1); let H = sitz(f, 'bart', t, { blick: film.clone().add(v3(-0.2, 0.25 * kt, 0)), kippt: (-0.14 + 0.05 * a) * kt, quer: 0.03 * a * kt }); H = kratze(f, H, { hand: 'r', ort: { teil: 'kopf', dir: [-0.85, -0.5, 0.15] }, art: 'schrubbt', takt: 3.1, weite: 0.075, f: [0, 1, 0.1], kraft: kt }, t); f.zeige({ ...H, ...(kt > 0.02 ? { finger: { l: v3(0, 0, -1) }, handnormale: { l: UP.clone() } } : {}), gesicht: kt > 0.5 ? { augen: 'gekniffen', brauen: 'hoch', mund: 'grinsen' } : { augen: 'offen', brauen: 'hoch', mund: 'o' } }, cam, t); }
    { const f = F.brille, dx = 0.22 * roll + 0.015 * nach, vor = film.clone(), H = sitz(f, 'brille', t, { dx, blick: vor.lerp(v3(-0.9, 1.35, -0.9), sieht).lerp(v3(-0.4, 1.35, -3.2), and * (1 - roll)), lehn: 0.06 - 0.12 * roll, quer: -0.1 * puls(t, T.zwei + 2.1, T.zwei + 2.75, 0.2) + 0.04 * nach, kippt: 0.1 * sieht * (1 - and) - 0.12 * roll }); H.hand.l = v3(LP.brille[0] - 0.12 + 0.55 * dx, 0.8, 0.42); H.hand.r = v3(LP.brille[0] + 0.12 + 0.8 * dx, 0.8, 0.42); const schr = Math.sin(Math.PI * klemm((t - T.zwei - 2.15) / 0.5)); H.fuss.r.y += 0.05 * schr; L.stuehle.brille.position.x = LP.brille[0] + dx; f.zeige({ ...H, gesicht: { augen: roll > 0.3 ? 'weit' : sieht > 0.5 ? 'gross' : 'offen', brauen: roll > 0.3 ? 'traurig' : sieht > 0.5 ? 'skeptisch' : 'normal', mund: roll > 0.3 ? 'wellig' : 'klein' } }, cam, t); }
    o.zeige(t, cam);
  } };
}

// ---------- 26: alle schauen her. Dann erwischt es Ben noch einmal, und das Bild landet auf Bild 0 ----------
function unddu(R, plan, S) {
  const T = zeiten(plan), g = T.gerade, ende = S.bis, f0 = weich(-0.4, T.baer + 0.3, 0), dreh = new THREE.Object3D(); let gl; const LS = 1.45;
  const lup = (t) => weich(S.ab + 0.02, S.ab + 0.36, t) * (1 - weich(ende - 1.3, ende - 0.92, t)), ruhe = (t) => 1 - weich(ende - 1.25, ende - 0.85, t), dort = (t, cam, k) => { const u = lup(t), hang = v3(0.79, 0.62, 0.62), auge = k.clone().add(v3(0.09, 0, 0)), zi = auge.lerp(cam.position, 0.115).add(v3(0.006 * sw(t, 1.2), 0.006 * sw(t, 2.1), 0)); return { p: hang.lerp(zi, u), roll: misch(-2.4, 0.35, u), m: misch(1, LS, u), u }; };
  const X = stange(R, plan, S, { schild: () => 0, look: { vig: 0.3 },
    kamera: (cam, t) => { const u = weich(S.ab + 0.7, ende - 0.15, t), r = 0.12 * klemm((t - S.ab) / 1.5), K = STANGENFAHRT(f0), A = [[0.03, 1.74, 2.35 + r], [0.18, 1.02, -0.8], 79]; cam.stelle([[0, misch(A[0], K[0], u), misch(A[1], K[1], u), misch(A[2], K[2], u)]], t, { wackeln: 0.004 * (1 - u) }); },
    ben: (t, Z) => { const z = weich(g + 0.55, g + 1.05, t), s = X.ben.s; if (z >= 1) return { reib: 1, gesicht: undefined }; const kalt = weich(g - 0.05, g + 0.12, t), sch = weich(g + 0.2, g + 0.5, t), p = v3(STANGE[0] - 0.88, 0, STANGE[1] + 0.2), H = steht3(s, p, v3(0.12, 0, 1).normalize(), { breit: 0.17, blick: v3(misch(-0.15, 0.9, sch), 1.2, misch(4.5, 1.4, sch) + 1), kippt: 0.08 * sw(t, 0.8) * (1 - kalt) + 0.12 * sch + 0.03 * kalt * (1 - z) * sw(t, 8), quer: 0.03 * kalt * sw(t, 7), hand: { l: p.clone().add(v3(0.3, 0.72 + 0.02 * sw(t, 1.2), 0.1)), r: p.clone().add(v3(-0.3, 0.72, 0.12)) } }), B = benstange(X.ben, Z, { reib: z }), M = z > 0 ? mische3(H, B, z) : H; if (z > 0) for (const [k, c] of [['r', 0.3], ['l', 0.7]]) M.fuss[k].y += 0.09 * Math.max(0, Math.sin(Math.PI * klemm((z - c + 0.3) / 0.6)));
      return { haltung: { ...M, gesicht: z > 0.5 ? B.gesicht : kalt > 0.5 ? { augen: sch > 0.5 ? 'gross' : 'weit', brauen: 'hoch', mund: 'zaehne', blick: [0.9 * sch, 0] } : { augen: 'offen', brauen: 'hoch', mund: 'laecheln', roetung: 0.3 }, kopfopt: { schweiss: 0.8 * kalt * (1 - z) } } }; },
    gaeste: (t, Z, cam, G) => {
      const k = ruhe(t), C = cam.position.clone(), W = wild(t, k), E = {}, rein = weich(S.ab - 0.2, S.ab + 0.2, t); if (k < 0.01) Z.kratzt = {}; else for (const n in Z.kratzt) Z.kratzt[n].kraft *= k; const basis = { dame: { ...DAME1, kippt: 0.06 }, gast1: { gesicht: { augen: 'offen', brauen: 'hoch', mund: 'o', blick: [0.8, 0] }, blick: v3(0.2, 1.2, 1.9), kippt: -0.06 }, gast2: { blick: v3(-0.3, 1.2, 1.6) } }; void rein;
      for (const n in W) { const b = basis[n] || {}, x = W[n], ziel = b.blick || PLAETZEBLICK(n); E[n] = { quer: (x.quer + (GUCKT[n] || 0)) * k + (b.quer || 0) * (1 - k), kippt: x.kippt * k + (b.kippt || 0) * (1 - k), lehn: x.lehn * k, blick: ziel.clone().lerp(C, k), kratzt: k > 0.01 ? x.kratzt : false, ...(b.hand ? { hand: { l: b.hand.l.clone(), r: b.hand.r.clone() } } : {}), gesicht: k > 0.5 ? { ...HER[n] } : b.gesicht || {} }; }
      E.baecker = k > 0.02 ? { quer: 0.16 * (1 - k), kippt: 0.32 * (1 - k) + 0.12 * k * sw(t, 2.7), blick: v3(0.6, 0.9, -3.6).lerp(C, k), kratzt: { hand: 'r', ort: { teil: 'kopf', dir: [-0.8, 0.6, 0.1] }, art: 'schrubbt', weite: 0.12, f: [0, 1, 0] }, gesicht: k > 0.5 ? { augen: 'weit', brauen: 'hoch', mund: 'zaehne' } : {} } : { kratzt: false }; E.brezel = { kratzt: false, ...(k > 0.05 ? { blick: C, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'klein' } } : {}) };
      // Dame: Riesenauge in der Lupe
      const f = G.f.dame, h = G.sitz('dame', Z, { ...E.dame, d: undefined }), q = dort(t, cam, f.kopfmitte(h)); if (q.u > 0.02) { dreh.position.copy(q.p); dreh.up.set(0, 1, 0); dreh.lookAt(cam.position); dreh.rotateZ(q.roll); const ax = v3(0, 1, 0).applyQuaternion(dreh.quaternion), gr = q.p.clone().addScaledVector(ax, -0.225 * q.m); h.hand.r = h.hand.r.clone().lerp(gr, klemm(q.u * 6)); h.griff = { r: ax }; h.stange = 0.024; h.pol.ar = v3(-0.7, -1, 0.2); E.dame.haltung = h; E.dame.kratzt = k > 0.01 ? { hand: 'l', ort: { teil: 'kopf', dir: [0.85, 0.45, 0.1] }, art: 'schrubbt', weite: 0.09, f: [0, 1, 0] } : false; } return E; },
    lupe: (t, Z, G, L, cam) => { gl ||= new Glas(null, { L: L.L, r: 0.1, M: 2.1 }); const f = G.f.dame, H = G.H.dame, q = dort(t, cam, f.kopfmitte(H)); L.zeige(f, H, Z.schwank.quer); L.K.forEach((m) => { m.visible = q.u < 0.02; }); if (q.u < 0.02) { gl.mass(1).gross(false); return; } gl.mass(q.m).stelle(q.p, cam, q.roll).start('#e6dcc8').kopf(f).fertig(); gl.gross(q.u > 0.75); } });
  return X;
}
const GUCKT = { gast1: -0.12, schueler: 0.34, frau: 0.32, gast2: -0.5, gast3: -0.5, mann: 0.1 }; // neugierig in den Gang gelehnt
const PLAETZEBLICK = (n) => v3(PLAETZE[n][0] * 0.9, 1.25, PLAETZE[n][1] + 2.5);
const HER = { dame: { augen: 'gross', brauen: 'hoch', mund: 'schief' }, schueler: { augen: 'gross', brauen: 'hoch', mund: 'grinsen' }, gast1: { augen: 'gross', brauen: 'hoch', mund: 'grinsen' }, gast2: { augen: 'gross', brauen: 'hoch', mund: 'laecheln' }, gast3: { augen: 'gross', brauen: 'skeptisch', mund: 'schief' }, frau: { augen: 'gross', brauen: 'hoch', mund: 'grinsen' }, mann: { augen: 'gross', brauen: 'hoch', mund: 'grinsen' } };
export const TEIL6 = [
  { id: '23_baecker_hand_wandert', ab: (plan) => plan.ende('Warum kratzen die anderen trotzdem') + 0.25, bau: handwandert },
  { id: '24_labor_schirm', ab: (plan) => zeiten(plan).labor - 0.3, bau: laborschirm },
  { id: '25_zwei_von_drei', ab: (plan) => zeiten(plan).zwei - 0.2, bau: zweivondrei },
  { id: '26_und_du', ab: (plan) => zeiten(plan).dich - 0.2, bau: unddu },
];
void HIN; void TAU; void SITZHOCH;
