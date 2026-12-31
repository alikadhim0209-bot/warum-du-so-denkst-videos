// Folge "jucken", Einstellungen 14 bis 17: 14 Schuss durch den Gang, 15 Brezel und Baecker (Zeichen GROSS 2), 16 Dame kneift die Augen, 17 Schleichen.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKSJ, steht3, kratze, v3, UP, TAU, busort, Fahrgaeste, Haengelupe, KRATZPLAN, zustand, zeiten } from './jucken_hilfe.js';
import { welt, fahrt, puls, sw, wild, Glas, mitBrezel, brezelfrau, atemfleck, schlaf, Idee, DAMEWIND, schleicht, luftlinien, zzz, tueteneu, tuetenhaende } from './jucken_teile.js';
const V = THREE.Vector3;

// ---------- 14: schnelle Fahrt durch die Gangmitte, rechts und links kratzt alles, hinten vollkommene Ruhe ----------
function gangschuss(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { fokus: [0, 0.4, -2.4], schatten: 7 }), cam = new Kamera(60), w = welt(o, plan, { front: false, kabine: false, schild: false }), G = tueteneu(o, mitBrezel(o, new Fahrgaeste(o))), L = new Haengelupe(o), fl = atemfleck(o), zz = zzz(o);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const a = klemm((t - S.ab) / (S.bis - S.ab)), u = klemm((t - S.ab - 0.05) / 1.75), f = 0.9 * (u * u * (3 - 2 * u)) + 0.1 * a; cam.stelle([[0, [misch(-0.04, 0.2, f), misch(1.34, 1.27, f), misch(0.62, -2.3, f)], [misch(0.0, 0.32, f), misch(1.12, 1.16, f), misch(-3.4, -5.3, f)], misch(68, 74, f)]], t, { wackeln: 0.003 });
    const E = wild(t, 1, { gast1: { d: v3(0.25, 0, 1).normalize() } }), auf = weich(T.letzte + 1.2, T.letzte + 1.8, t); E.brezel = brezelfrau(G, Z, { seit: T.brezel - 1.75, stufe0: 0, blick: v3(misch(0, 0.2, auf), 1.35, -2) }); E.baecker = schlaf(Z); const H = G.zeige(Z, cam, E); L.zeige(G.f.dame, H.dame, 0.05 * sw(t, 1.3)); fl.zeige(Z); G.f.baecker.zeige({ ...H.baecker, ...tuetenhaende(Z), gesicht: E.baecker.gesicht, ...E.baecker.dazu }, cam, t); zz(G.f.baecker.kopfmitte(H.baecker).add(v3(-0.22, 0.24, 0.1)), cam, t, auf); o.zeige(t, cam);
  } };
}

// ---------- 15: gleitet von der Brezel zum Schlaefer. Tuete mit grossem Zeichen ----------
function letztereihe(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { fokus: [0.3, 0.4, -4.6], schatten: 4 }), cam = new Kamera(56), w = welt(o, plan, { front: false, kabine: false, schild: false, links: true }), G = tueteneu(o, mitBrezel(o, new Fahrgaeste(o, ['brezel', 'baecker']))), fl = atemfleck(o), zz = zzz(o);
  return { scene: o.scene, look: { ...o.look, vig: 0.26 }, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const u = weich(T.brezel + 0.95, T.schlaeft + 0.7, t), a = klemm((t - S.ab) / (S.bis - S.ab)), f = 0.9 * u + 0.1 * a;
    cam.stelle([[0, [misch(-0.2, 0.2, f), misch(1.4, 1.34, f), misch(-3.42, -3.0, f)], [misch(-0.4, 1.0, f), misch(1.24, 1.12, f), -5.15], misch(60, 65, f)]], t, { wackeln: 0.004 });
    const E = { brezel: brezelfrau(G, Z, { seit: T.brezel - 0.25, stufe0: 1, blick: v3(misch(-0.1, 0.5, u), 1.35, -2.4) }), baecker: schlaf(Z) }, H = G.zeige(Z, cam, E); fl.zeige(Z); G.f.baecker.zeige({ ...H.baecker, ...tuetenhaende(Z), gesicht: E.baecker.gesicht, ...E.baecker.dazu }, cam, t); zz(G.f.baecker.kopfmitte(H.baecker).add(v3(-0.24, 0.26, 0.1)), cam, t, u); o.zeige(t, cam);
  } };
}

// ---------- 16: Verdacht. Blick zur Brezel, Blick zum Baecker, dann steigt die Lupe vor ihr Auge ----------
function verdacht(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { sonne: [-5, 8, -3], fokus: [0, 0.4, -3], schatten: 5 }), cam = new Kamera(42), w = welt(o, plan, { schild: false, heck: false }), G = new Fahrgaeste(o, ['mann', 'frau', 'gast1'], { sonne: [-0.5, 0.7, -0.5] }), da = new Koerper(LOOKSJ.dame, { sonne: [-0.5, 0.7, -0.5] }), gl = new Glas(o, { r: 0.135, M: 2.5 }); o.scene.add(da.g);
  return { scene: o.scene, look: { ...o.look, vig: 0.3 }, cam, zeige(t) {
    const Z = zustand(t, plan), s = da.s; w.zeige(Z); fahrt(cam, S, t, [[-0.02, 1.4, -5.2], [0.05, 1.19, -3.3], 47], [[0.08, 1.42, -4.86], [0.08, 1.24, -3.3], 47]);
    const zb = T.warum + 0.12, li = weich(zb, zb + 0.2, t) * (1 - weich(zb + 0.55, zb + 0.8, t)), re = weich(zb + 0.6, zb + 0.85, t), zu = weich(zb + 1.0, zb + 1.35, t), hebt = weich(T.warum + 1.25, T.warum + 1.62, t), nach = stoss(t, T.warum + 1.62, 0.5, 4), d = v3(0, 0, -1), p = v3(0.06, 0, -3.36 - 0.06 * zu);
    const H = steht3(s, p, d, { lehn: 0.1 + 0.1 * zu + 0.012 * sw(t, 0.5), blick: v3(-0.75 * li + 0.42 * re * (1 - 0.7 * hebt), 1.24 + 0.05 * re, -4.7), kippt: -0.1 * li + 0.12 * re - 0.16 * hebt, hand: { l: p.clone().add(v3(-0.33, 0.66, -0.06)) }, finger: { l: v3(-0.1, -1, -0.15) }, handnormale: { l: v3(1, 0, 0) } });
    const k = da.kopfmitte(H), ob = v3(0, 1, 0).applyQuaternion(H.kq), qu = v3(1, 0, 0).applyQuaternion(H.kq), vo = v3(0, 0, 1).applyQuaternion(H.kq), r = da.kopf.r, auge = k.clone().addScaledVector(qu, -0.3 * r).addScaledVector(ob, -0.02 * r).addScaledVector(vo, 0.92 * r), zi = auge.clone().lerp(cam.position, 0.2).add(v3(0.01 * sw(t, 1.1), 0.012 * nach + 0.004 * sw(t, 3), 0)), unten = p.clone().add(v3(0.4, 0.82, -0.42)); gl.stelle(unten.lerp(zi, hebt), cam, -0.12 - 0.5 * (1 - hebt)); H.hand.r = gl.griffpunkt(1.0); H.griff = { r: gl.achse() }; H.stange = 0.024; H.pol.ar = v3(0.9, -0.8, 0.1);
    const blinz = puls(t, T.warum + 1.95, T.warum + 2.1, 0.05), ges = { augen: blinz > 0.5 ? 'zu' : zu > 0.4 && !(hebt > 0.6 && t < T.warum + 1.9) ? 'halb' : 'offen', brauen: zu > 0.4 ? 'wuetend' : re > 0.4 || li > 0.4 ? 'skeptisch' : 'normal', mund: zu > 0.4 ? 'schief' : 'klein', blick: [klemm(0.9 * li - 0.75 * re * (1 - hebt), -1, 1), 0.05], roetung: 0 }; da.zeige({ ...H, gesicht: ges, kopfopt: { blinzeln: false } }, cam, t); gl.start('#efe2cc').kopf(da).fertig();
    // dahinter warten und kratzen das Ehepaar und der Mann mit dem Schnurrbart
    const E = {}; for (const [n, x, z, dx] of [['mann', 0.36, -2.45, 0.1], ['frau', -0.36, -2.3, -0.1], ['gast1', 0.02, -1.6, 0]]) { const g = G.f[n], a = Math.sin(t * KRATZPLAN[n].takt * TAU); E[n] = { haltung: steht3(g.s, v3(x, 0, z), v3(dx, 0, -1).normalize(), { blick: v3(0.15 + 0.4 * re, 1.35, -5), lehn: 0.08 + 0.03 * a, kippt: 0.12 * a }), gesicht: { augen: n === 'gast1' ? 'gross' : 'offen', brauen: 'hoch', mund: 'o' } }; }
    E.mann.kratzt = { an: undefined, ort: { teil: 'kopf', dir: [-0.5, 0.95, 0.1] }, art: 'kreist', weite: 0.09, f: [0.5, 1, 0] }; E.frau.kratzt = { an: undefined, hand: 'l', ort: { teil: 'arm', k: 'r', u: 0.4, zu: [0, 0.4, -1] }, weite: 0.09, f: [1, 0.2, 0] }; E.gast1.kratzt = { weite: 0.09 }; G.zeige(Z, cam, E); o.zeige(t, cam);
  } };
}

// ---------- 17: die Schlange schleicht auf uns zu, die Kamera weicht kniehoch zurueck; ueber der Dame die Idee vom Flohkoenig ----------
function schleichen(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { sonne: [-5, 8, -3], fokus: [0, 0.4, -2.4], schatten: 6 }), cam = new Kamera(58), w = welt(o, plan, { schild: false, heck: false }), F = {}, gl = new Glas(o, { r: 0.13, M: 1.9 }).klar(), id = new Idee(o), luft = luftlinien(o, 6), opt = { sonne: [-0.5, 0.7, -0.5] }; for (const n of ['dame', 'schueler', 'mann', 'frau', 'gast1']) { F[n] = new Koerper(n === 'dame' ? DAMEWIND : LOOKSJ[n], { ...opt, kurz: n === 'dame' }); o.scene.add(F[n].g); }
  const REI = [['schueler', -0.27, 0.6, { hand: 'l' }], ['mann', 0.34, 0.75, { an: undefined, ort: { teil: 'kopf', dir: [-0.45, 0.95, 0.15] }, art: 'kreist', f: [0.5, 1, 0] }], ['frau', -0.27, 1.25, { an: undefined, ort: { teil: 'kopf', dir: [0.7, 0.75, 0.2] }, f: [-0.4, 1, 0] }], ['gast1', 0.1, 1.75, {}]];
  return { scene: o.scene, look: { ...o.look, vig: 0.28 }, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const a = klemm((t - S.ab) / (S.bis - S.ab)), weg = 0.95 * a, z0 = -1.95 - weg, d = v3(0, 0, -1), dk = v3(0.12, 0, -1).normalize(); fahrt(cam, S, t, [[-0.06, 0.85, -4.25], [0.1, 1.17, -2.0], 60], [[0.05, 1.02, -5.05], [0.1, 1.22, -2.6], 60], { f: a });
    const wind = Math.max(0, -Z.schnarch) * weich(S.ab, S.ab + 0.3, t), hin = weich(T.koenig - 0.1, T.koenig + 0.25, t), da = F.dame, s = da.s, p = v3(0.06, 0, z0), H = schleicht(s, p, dk, weg, { lehn: 0.24, blick: v3(0.62, 1.55, -5.2), kippt: 0.06 * sw(t, 0.8) });
    const M = p.clone().add(v3(0.26 + 0.01 * sw(t, 7), 1.16 + 0.012 * sw(t, 9) + 0.05 * hin, -0.56)); gl.stelle(M, cam, -0.2); H.hand.r = gl.griffpunkt(1); H.griff = { r: gl.achse() }; H.stange = 0.024; H.hand.l = p.clone().add(v3(-0.32, 0.7 + 0.03 * sw(t, 1.3), -0.3)); H.finger = { l: v3(-0.6, 0.1, -0.6) }; H.handnormale = { l: v3(0, 1, 0) }; H.pol.al = v3(-1, -0.6, 0.2); H.pol.ar = v3(0.8, -0.9, 0);
    da.zeige({ ...H, gesicht: { augen: 'halb', brauen: hin > 0.5 ? 'skeptisch' : 'wuetend', mund: (t > T.nichtsjuckt && t < T.nichtsjuckt + 1.0) || (t > T.koenig && t < T.koenig + 1.3) ? (Math.sin(t * 38) > 0 ? 'offen' : 'klein') : 'schief', blick: [-0.6, 0.35] }, kopfopt: { wind } }, cam, t);
    REI.forEach(([n, x, dz, k], i) => { const f = F[n], P = KRATZPLAN[n], b = Math.sin(t * P.takt * TAU); let h = schleicht(f.s, v3(x, 0, z0 + dz), d, weg, { phase: 0.27 * (i + 1), lehn: 0.2, ab: 0.02 + 0.03 * (i % 2), blick: v3(0.4, 1.35, -5), kippt: 0.1 * b }); h = kratze(f, h, { ...P, weite: P.weite * 1.6, ...k }, t); f.zeige({ ...h, gesicht: [{ augen: 'gross', brauen: 'hoch', mund: 'zaehne' }, { augen: 'offen', brauen: 'hoch', mund: 'o' }, { augen: 'weit', mund: 'wellig' }, { augen: 'offen', brauen: 'skeptisch', mund: 'wellig' }][i] }, cam, t); });
    luft(v3(0.5, 1.05, -4.2), p.clone().add(v3(0.05, 1.3, -0.1)), wind, t); const ka = v3(0, 0, -1).applyQuaternion(cam.quaternion), auf = weich(T.koenig - 0.05, T.koenig + 0.22, t); id.zeige(cam.position.clone().addScaledVector(ka, 1.2).add(v3(0, 0, 0)).addScaledVector(v3(0, 1, 0).applyQuaternion(cam.quaternion), 0.4).addScaledVector(v3(1, 0, 0).applyQuaternion(cam.quaternion), 0.0), 0.62, cam, t, { auf, krone: t - (T.koenig + 0.62), schnarch: Z.schnarch }); o.zeige(t, cam);
  } };
}
export const TEIL4 = [
  { id: '14_schuss_durch_den_gang', ab: (plan) => zeiten(plan).letzte, bau: gangschuss },
  { id: '15_brezel_und_baecker', ab: (plan) => zeiten(plan).brezel, bau: letztereihe },
  { id: '16_dame_kneift_augen', ab: (plan) => zeiten(plan).warum, bau: verdacht },
  { id: '17_schleichen', ab: (plan) => zeiten(plan).nichtsjuckt, bau: schleichen },
];
void V; void UP;
