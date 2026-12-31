// Folge "dach", Nr. 9 bis 12: Muetzenflug, gelandet, Bogenflug, Blick durchs Auto.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss, zitter } from './folge.js';
import { Koerper, LOOKS3, haltung, v3, UP, dachort, uni, stadt, Auto, Fluegel, muetze, Taube, Leiter, feuerwehrauto, striche, Bau, zustand, zeiten, setzeDinge, flug, bahn, bahnV, puls, BODEN, GRUND, FENSTER } from './dach_hilfe.js';
import { amfenster, paar, HELMRUTSCH } from './dach_2.js';
const UNTEN = v3(0.05, GRUND + 2.4, 9.4), OBEN = v3(0.05, 0.3, 2.95);
const blinz = (t, L) => L.some((q) => t > q && t < q + 0.11);

// Dekan am Turmfenster: Kopfmitte an K, Unterarme frei. Rest wie Koerper.zeige
export function dekanam(d, cam, t, { kopf, lehn = 0.25, vorn = v3(1, 0, 0.1), blick, hand = {}, pol = {}, kippt = 0, ...o }) {
  const s = d.s, ax = v3(Math.sin(lehn), Math.cos(lehn), 0), h = kopf.clone().addScaledVector(ax, -0.81 * s);
  const H = haltung(s, { h, ax, vorn, blick, kippt, kopfvor: 0, hand: { l: v3(-2.42, 0.6, h.z - 0.62), r: v3(-2.42, 0.6, h.z + 0.62), ...hand }, pol: { al: v3(-0.4, -0.4, -1), ar: v3(-0.4, -0.4, 1), ...pol }, fuss: { l: v3(-3.8, BODEN + 0.2, h.z - 0.15), r: v3(-3.8, BODEN + 0.2, h.z + 0.15) } });
  d.zeige({ ...H, ohnefleck: true, ...o, finger: { l: v3(1, -0.3, 0), r: v3(1, -0.3, 0), ...o.finger }, handnormale: { l: UP.clone(), r: UP.clone(), ...o.handnormale } }, cam, t); return H;
}

// ---------- Nr. 9: Die Muetze segelt an der Linse vorbei, die Hand greift daneben ----------
export function muetzenflug(R, plan, S) {
  const o = dachort(R, { sonne: [-5, 13, -7], fokus: [0, 1, 0.5], schatten: 8, dunst: [18, 120] }), cam = new Kamera(56), sc = o.scene; uni(o); stadt(o, { vorn: true, hinten: true, leute: 30 }); const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), m = muetze(o), tb = new Taube(o, 1.25), L = new Leiter(o, 23), fw = new Koerper(HELMRUTSCH, { licht: 'dach', sonne: [-0.5, 0.7, -0.4] }); sc.add(fw.g);
  const wind = striche([[[0.3, 0.02, 0], [1.05, 0.0, 0.1], 0.016], [[0.28, 0.18, 0.05], [0.85, 0.2, 0.16], 0.012], [[0.3, -0.12, -0.03], [0.8, -0.18, 0.05], 0.012]], { k: 0.85 }); o.dazu(wind);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), u = t - S.ab, D = S.bis - S.ab; a.zeige(Z); F.zeige(Z.fenster.dekan); setzeDinge(Z, { auto: a, m, taube: tb, dreh: 2.6 }); L.zeige(UNTEN, OBEN); const mp = m.position.clone();
    flug(cam, [[0, [1.0, 4.55, -1.9], [-0.55, 2.35, 1.85], 67], [0.75, [0.75, 4.5, -2.1], [-0.85, 2.45, 1.7], 64], [D, [0.2, 3.3, -2.0], [-2.25, 2.0, 0.3], 54]], u, { wackeln: 0.008, rollen: 0.03 });
    // Feuerwehrmann reckt sich, greift zu, Faust leer, schaut in die leere Hand
    const s = fw.s, r = weich(0.0, 0.28, u) * (1 - weich(0.75, 1.1, u)), zu = weich(0.33, 0.42, u), h = v3(0.05 - 0.12 * r, 0.12 + 0.12 * r, 2.78), greif = v3(misch(-0.5, mp.x + 0.42, r), misch(1.15, Math.min(mp.y - 0.12, 2.15), r), misch(2.0, 2.2, r)), leer = v3(-0.42, 1.15, 2.2), rh = greif.lerp(leer, weich(0.75, 1.1, u));
    fw.zeige({ ...haltung(s, { h, ax: v3(-0.15 * r, 1, 0.1).normalize(), vorn: v3(-0.1, 0, -1).normalize(), blick: u < 0.95 ? mp.clone().lerp(cam.position, 0.35) : v3(-0.3, 1.2, 1.9), hand: { r: a.punkt([0.46, 1.01, 1.36]), l: rh }, fuss: { l: L.sprosse(64).add(v3(-0.13, 0.03, 0.02)), r: L.sprosse(64).add(v3(0.13, 0.03, 0.02)) }, pol: { al: v3(-1, 0.1, 0.4), ar: v3(1, 0.3, 0.2) } }), gesicht: u < 0.95 ? { augen: 'weit', brauen: 'keine', maul: 0.7, froh: 0, tief: 0.05 } : { augen: 'halb', brauen: 'traurig', mund: 'wellig', tief: 0.12 }, finger: { l: zu > 0.5 && u < 1.1 ? v3(-0.2, 0.4, -0.3) : v3(-0.5, 0.8, -0.2), r: v3(0, 0.05, -1) }, ...(zu > 0.5 && u < 1.0 ? { griff: { l: v3(0, 0, 1) }, stange: 0.02 } : {}), handnormale: { l: v3(0.2, 0, -1), r: UP.clone() }, ohnefleck: true }, cam, t);
    wind.visible = Z.muetze.wo === 'luft'; wind.position.copy(mp); o.zeige(t, cam);
  } };
}

// ---------- Nr. 10: Stumm. Die Muetze sitzt ihm auf dem Kopf, dann nimmt er sie ab ----------
export function gelandet(R, plan, S) {
  const o = dachort(R, { sonne: [9, 12, 7], fokus: [-1.6, 0, 0], schatten: 6 }), cam = new Kamera(38), sc = o.scene; uni(o, { fassade: false }); stadt(o, { leute: 0 }); const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), m = muetze(o, 0.31), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.6, 0.65, 0.45] }); sc.add(d.g);
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), tl = T.landet, ab = tl + 1.5, u = t - S.ab, D = S.bis - S.ab, plumps = stoss(t, tl, 0.7, 3.2), da = weich(tl - 0.01, tl + 0.05, t); a.zeige(Z); F.zeige(Z.fenster.dekan);
    const K = v3(-2.3, 1.72 - 0.05 * plumps * da, 0.1); cam.stelle([[0, [-0.7, 2.0 - 0.05 * plumps, 2.5], [-2.25, 1.5 - 0.03 * plumps, 0.12], 43], [D, [-0.85, 1.95, 2.25], [-2.22, 1.48, 0.14], 41, 'sanft']], u, { wackeln: 0.004 });
    // rechte Hand kommt hoch, fasst den Schirm, nimmt die Muetze vor die Brust, dreht sie
    const hin = weich(ab - 0.42, ab - 0.04, t), vor = weich(ab, ab + 0.45, t), rs = v3(-2.42, 0.62, 0.72), rk = K.clone().add(v3(-0.2, 0.22, 0.42)), rb = v3(-1.66, 1.06, 0.92), hr = rs.lerp(rk, hin).lerp(rb, vor).add(v3(0, 0, 0.2 * Math.sin(Math.PI * hin) + 0.25 * Math.sin(Math.PI * vor))), hoch = weich(tl + 0.35, tl + 0.75, t), skep = weich(ab + 0.25, ab + 0.5, t);
    const luft = t < tl, H = dekanam(d, cam, t, { kopf: K, lehn: 0.2, blick: luft ? v3(-0.2, 1.7, 1.4) : cam.position.clone().lerp(v3(-1.5, 0.95, 0.5), 0.75 * skep), hand: { r: hr }, pol: { ar: v3(-0.7, -0.3, 1.5) }, kippt: 0.05 * skep + 0.03 * plumps + 0.03 * Math.sin((t - tl) * 2.6), kopfopt: { stauch: [1 + 0.05 * plumps * da, 1 - 0.05 * plumps * da] }, finger: { r: hin > 0.5 ? v3(-0.3, 0.4, -0.9) : v3(1, -0.3, 0) }, handnormale: { r: hin > 0.5 ? v3(1, 0.2, 0) : UP.clone() }, ...(hin > 0.85 ? { griff: { r: v3(1, 0, 0) }, stange: 0.03 } : {}), gesicht: { augen: blinz(t, [tl + 0.2, tl + 0.95]) ? 'zu' : skep > 0.5 ? 'halb' : 'offen', brauen: skep > 0.5 ? 'skeptisch' : hoch > 0.5 ? 'hoch' : 'streng', mund: 'zu', blick: [0, luft ? 0 : misch(0, -0.85, hoch) * (1 - skep)], muetze: Z.muetze.wo === 'dekankopf' ? 'hinten' : undefined } });
    const inHand = Z.muetze.wo === 'dekanhand'; m.visible = luft || inHand; if (luft) { const f = klemm((tl - t) / 0.12); m.position.copy(K).add(v3(0.15 * f, 0.1 + 0.5 * f, 0.12 * f)); m.rotation.set(0.2 * f, -Math.PI / 2, 0.3 * f); } else if (inHand) { const dr = weich(ab + 0.15, ab + 0.6, t); m.position.copy(hr).add(v3(misch(0.2, 0.04, dr), misch(-0.1, 0.04, vor), misch(-0.42, -0.33, vor))); m.rotation.set(0.15 * dr, misch(-Math.PI / 2, 0.75, dr) + 0.12 * Math.sin(t * 6) * dr, 0.35 * dr); }
    o.zeige(t, cam);
  } };
}

// ---------- Nr. 11: Bogen vom Dekan um das Auto zu den Studenten ----------
export function bogenflug(R, plan, S) {
  const o = dachort(R, { sonne: [9, 13, 8], fokus: [0.4, 0, 0], schatten: 10, dunst: [22, 130] }), cam = new Kamera(56), sc = o.scene; uni(o); stadt(o, { leute: 90 }); const a = new Auto(o), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), tb = new Taube(o, 1.3), m = muetze(o, 0.29), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.5, 0.7, 0.45] }), [s1, s2] = paar(o); sc.add(d.g);
  return { scene: sc, look: { ...o.look, vig: 0.3 }, cam, zeige(t) {
    const Z = zustand(t, plan), u = t - S.ab, D = S.bis - S.ab; a.zeige(Z); F.zeige(1); G.zeige(1); setzeDinge(Z, { auto: a, m: null, taube: tb });
    flug(cam, [[0, [-0.7, 3.0, 4.0], [-2.1, 1.5, 0.4], 50], [1.1, [1.2, 4.4, 5.6], [-0.7, 1.0, 0.2], 54], [2.2, [3.3, 3.3, 4.6], [0.1, 0.95, -0.2], 54], [3.0, [3.05, 1.95, 0.35], [0.7, 0.95, -0.72], 60], [4.1, [3.0, 1.7, -0.62], [0.8, 0.95, -0.76], 63], [4.62, [1.85, 1.6, -0.35], [3.7, 1.08, 0.85], 58], [D, [1.65, 1.5, -0.1], [3.8, 1.05, 0.93], 55]], u, { wackeln: 0.006, rollen: 0.05 });
    const K = v3(-2.25, 1.75 + 0.02 * Math.sin(t * 3), 0.05), hr = v3(-1.66, 0.96, 0.92); dekanam(d, cam, t, { kopf: K, lehn: 0.2, blick: cam.position.clone().lerp(v3(0, 1.4, 0), weich(0.5, 1.2, u)), hand: { r: hr }, pol: { ar: v3(0, -0.4, 1) }, griff: { r: v3(1, 0, 0) }, stange: 0.03, finger: { r: v3(-0.3, 0.4, -0.9) }, handnormale: { r: v3(1, 0.2, 0) }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' } }); m.position.copy(hr).add(v3(0.04, 0.04, -0.33)); m.rotation.set(0.15, 0.75 + 0.12 * Math.sin(t * 6), 0.35);
    const z = zitter(t, 5, 5) * 0.012, enden = weich(D - 1.0, D - 0.4, u), bl = v3(0, 1.4, 0).lerp(cam.position, enden);
    amfenster(s1, cam, t, { kopf: v3(3.7, 1.12 + z, 0.68), lehn: 0.4, seit: 0.16, kippt: -0.12, blick: bl, hand: { l: v3(3.62, 0.72, 1.2), r: v3(3.45, 0.5, 0.4) }, gesicht: { augen: 'weit', brauen: 'keine', maul: 0.75 + 0.1 * Math.sin(t * 17), froh: 0 } }); amfenster(s2, cam, t, { kopf: v3(3.72, 1.0 - z, 1.2), lehn: 0.4, seit: -0.16, kippt: 0.12, blick: bl, hand: { r: v3(3.55, 0.6, 0.7), l: v3(3.45, 0.5, 1.6) }, gesicht: { augen: 'weit', brauen: 'keine', maul: 0.7 + 0.1 * Math.sin(t * 17 + 1), froh: 0 } }); o.zeige(t, cam);
  } };
}

// ---------- Nr. 12: Von seinen Augen durch die offenen Autofenster zu den zweien ----------
export function durchsauto(R, plan, S) {
  const o = dachort(R, { sonne: [5, 13, 9], fokus: [0, 0, 0.4], schatten: 8 }), cam = new Kamera(30), sc = o.scene; uni(o, { fassade: false }); stadt(o, { leute: 0 }); const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), tb = new Taube(o, 1.25), m = muetze(o, 0.29), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.5, 0.7, 0.45] }), [s1, s2] = paar(o); sc.add(d.g);
  const B = new Bau(o.W), vh = new THREE.Group(); for (let i = 0; i < 5; i++) B.rohr('farbe', 0.05, 0.06, 0.62, [0.03 * Math.sin(i * 2.2), -0.31, i * 0.07 - 0.14], { c: i % 2 ? 0xf6c84a : 0xffd86a, n: 10 }); vh.add(B.fertig()); o.dazu(vh);
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), u = t - S.ab, D = S.bis - S.ab, um = T.eingesteckt + 0.2 - S.ab, wer = u < um ? 0 : 1; a.zeige(Z); F.zeige(1); G.zeige(1); setzeDinge(Z, { auto: a, m: null, taube: tb, dreh: 0.4 });
    if (wer === 0) flug(cam, [[0, [-0.72, 2.0, 2.35], [-2.2, 1.42, 0.14], 50], [um, [-0.85, 1.9, 2.05], [-2.2, 1.52, 0.1], 44]], u, { wackeln: 0.003 }); else flug(cam, [[um, [-2.0, 1.95, 1.75], [3.7, 0.98, 0.84], 35], [D, [-1.3, 1.85, 1.6], [3.7, 0.98, 0.9], 32.5]], u, { wackeln: 0.003 });
    // Dekan: Augen wandern, Lider schmal; steckt die Muetze langsam in den Talar
    const steck = weich(T.eingesteckt - 0.7, T.eingesteckt - 0.02, t), weg = weich(T.eingesteckt + 0.02, T.eingesteckt + 0.4, t), hr = v3(-1.66, 0.96, 0.92).lerp(v3(-2.1, 0.86, 0.14), steck).lerp(v3(-2.36, 0.62, 0.7), weg), nick = 0.04 * stoss(t, T.eingesteckt + 0.3, 0.7, 2), K = v3(-2.27, 1.75 - nick + 0.012 * Math.sin(t * 2.6), 0.05), ziel = v3(3.6, 1.2, 0.9), wan = weich(0.25, 0.7, u);
    d.g.visible = wer !== 1; if (wer !== 1) dekanam(d, cam, t, { kopf: K, lehn: 0.2, blick: cam.position.clone().lerp(v3(1.2, 1.7, 0.7), 0.3 * wan), hand: { r: hr }, pol: { ar: v3(0, -0.4, 1) }, ...(weg < 0.3 ? { griff: { r: v3(1, 0, 0) }, stange: 0.03 } : {}), finger: { r: weg < 0.5 ? v3(-0.4, 0.1, -0.9) : v3(1, -0.3, 0) }, handnormale: { r: weg < 0.5 ? v3(1, 0.2, 0) : UP.clone() }, gesicht: { augen: blinz(u, [0.3]) ? 'zu' : 'halb', brauen: u > 0.6 ? 'skeptisch' : 'streng', mund: 'zu', blick: [misch(0, 0.55, wan), 0] } });
    m.visible = wer !== 1 && Z.muetze.wo === 'dekanhand'; m.position.copy(hr).add(v3(misch(0.04, -0.22, steck), misch(0.04, -0.06, steck), misch(-0.33, -0.08, steck))); m.rotation.set(0.15, misch(0.75, 0.3, steck), misch(0.35, 1.2, steck)); m.scale.setScalar(1 - 0.35 * steck);
    // Studenten winken steif, der Rothaarige mit dem Vorhangzipfel
    const w = Math.sin(t * 11), w2 = Math.sin(t * 11 + 0.6), G0 = { augen: blinz(u, [um + 0.5]) ? 'zu' : 'gross', brauen: 'hoch', mund: 'grinsen' }, z1 = v3(3.5, 1.32 + 0.03 * w, 0.24 + 0.07 * w), z2 = v3(3.5, 1.3 + 0.03 * w2, 1.58 + 0.07 * w2), bl = cam.position.clone().lerp(v3(-2.2, 1.6, 0.4), 0.2);
    amfenster(s1, cam, t, { kopf: v3(3.72, 1.12 + 0.01 * w, 0.62), lehn: 0.35, blick: bl, kippt: 0.03 * w, hand: { r: z1, l: v3(3.45, 0.5, 0.86) }, finger: { r: v3(0, 1, 0.2 * w) }, handnormale: { r: v3(-1, 0, 0) }, pol: { ar: v3(0, -0.6, -1) }, gesicht: G0 }); amfenster(s2, cam, t, { kopf: v3(3.74, 1.02 - 0.01 * w, 1.2), lehn: 0.35, blick: bl, kippt: 0.03 * w2, hand: { l: z2, r: v3(3.45, 0.5, 1.0) }, griff: { l: v3(0, 1, 0) }, handnormale: { l: v3(-1, 0, 0) }, pol: { al: v3(0, -0.6, 1) }, gesicht: { ...G0, augen: blinz(u, [um + 0.8]) ? 'zu' : 'muede' } }); vh.position.copy(z2).add(v3(0, 0.08, 0)); vh.rotation.x = 0.25 * w2; o.zeige(t, cam);
  } };
}
const an = (w) => (plan) => plan.an(w) - 0.08;
export const TEIL3 = [
  { id: 'n09', ab: (plan) => plan.an('kommt nur'), bau: muetzenflug },
  { id: 'n10', ab: (plan) => zeiten(plan).landet - 0.12, bau: gelandet },
  { id: 'n11', ab: an('Das Auto stand'), bau: bogenflug },
  { id: 'n12', ab: an('Der Dekan schaut'), bau: durchsauto },
];
