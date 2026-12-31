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

// ---------- Die Muetze ist ueberall dasselbe Ding (Halbkugel, Naehte, Knopf, Schirm) ----------
const MR = 0.31; // Halbmesser in der Hand; auf dem Kopf 1,17 mal so gross, damit sie passt
const lageaus = (oben, schirm) => { const y = oben.clone().normalize(), z = schirm.clone().addScaledVector(y, -schirm.dot(y)).normalize(), x = y.clone().cross(z); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const quer = (von, nach) => { const f = nach.clone().sub(von).setY(0).normalize(); return [v3(-f.z, 0, f.x), f.clone().negate()]; }; // Bild rechts, zur Kamera (waagerecht)
// Auf dem Kopf: Schirm nach hinten, lugt links hinter dem Ohr hervor. rutsch 0..1 = sackt ihm schief in die Stirn
function aufkopf(d, rechts, her, rutsch = 0) { const r = d.kopf.r, K = d.kopf.wurf.position, oben = UP.clone().addScaledVector(rechts, 0.12 + 0.12 * rutsch).addScaledVector(her, 0.1 + 0.1 * rutsch), q = lageaus(oben, rechts.clone().negate().addScaledVector(her, -0.42)); return { p: K.clone().addScaledVector(oben.normalize(), r * (0.36 - 0.07 * rutsch)).addScaledVector(her, 0.02), q, g: (r * 1.09) / MR }; }
// In der Hand: Oberseite schraeg zur Kamera, Schirm nach links zur Hand
function inhand(p, rechts, her, kipp = 0) { return { p, q: lageaus(UP.clone().multiplyScalar(0.8).addScaledVector(her, 0.75).addScaledVector(rechts, 0.1 + kipp), rechts.clone().negate().addScaledVector(UP, -0.12)), g: 0.84 }; }
const legt = (m, L) => { m.position.copy(L.p); m.quaternion.copy(L.q); m.scale.setScalar(L.g); m.updateMatrixWorld(true); };
const dazwischen = (A, B, u) => ({ p: A.p.clone().lerp(B.p, u), q: A.q.clone().slerp(B.q, u), g: misch(A.g, B.g, u) });
// Hand flach auf dem Schirm: Handmitte an der Schirmkante, Finger zeigen zur Krone
const greifer = (L) => { const y = v3(0, 1, 0).applyQuaternion(L.q), z = v3(0, 0, 1).applyQuaternion(L.q); return { h: L.p.clone().addScaledVector(z, MR * L.g * 1.62).addScaledVector(y, 0.045), finger: z.clone().negate(), normale: y }; };

// ---------- Nr. 9: Die Muetze segelt an der Linse vorbei, die Hand greift daneben ----------
export function muetzenflug(R, plan, S) {
  const o = dachort(R, { sonne: [-5, 13, -7], fokus: [0, 1, 0.5], schatten: 8, dunst: [18, 120] }), cam = new Kamera(56), sc = o.scene; uni(o); stadt(o, { vorn: true, hinten: true, leute: 30 }); const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), m = muetze(o), tb = new Taube(o, 1.25), L = new Leiter(o, 23), fw = new Koerper(HELMRUTSCH, { licht: 'dach', sonne: [-0.5, 0.7, -0.4] }); sc.add(fw.g);
  const wind = striche([[[0.3, 0.02, 0], [1.05, 0.0, 0.1], 0.016], [[0.28, 0.18, 0.05], [0.85, 0.2, 0.16], 0.012], [[0.3, -0.12, -0.03], [0.8, -0.18, 0.05], 0.012]], { k: 0.85 }); o.dazu(wind);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), u = t - S.ab, D = S.bis - S.ab; a.zeige(Z); F.zeige(Z.fenster.dekan); setzeDinge(Z, { auto: a, m, taube: tb, dreh: 2.6 }); L.zeige(UNTEN, OBEN, 0.984); const mp = m.position.clone();
    flug(cam, [[0, [1.0, 4.55, -1.9], [-0.8, 2.35, 1.85], 73], [0.75, [0.75, 4.5, -2.1], [-1.05, 2.45, 1.7], 69], [D, [0.2, 3.3, -2.0], [-2.25, 2.0, 0.3], 54]], u, { wackeln: 0.008, rollen: 0.03 });
    // Feuerwehrmann reckt sich, greift zu, Faust leer, schaut in die leere Hand
    const s = fw.s, r = weich(0.0, 0.28, u) * (1 - weich(0.75, 1.1, u)), zu = weich(0.33, 0.42, u), h = v3(0.05 - 0.12 * r, 0.12 + 0.12 * r, 2.78), greif = v3(misch(-0.5, mp.x + 0.42, r), misch(1.15, Math.min(mp.y - 0.12, 2.15), r), misch(2.0, 2.2, r)), leer = v3(-0.42, 1.15, 2.2), rh = greif.lerp(leer, weich(0.75, 1.1, u));
    fw.zeige({ ...haltung(s, { h, ax: v3(-0.15 * r, 1, 0.1).normalize(), vorn: v3(-0.1, 0, -1).normalize(), blick: u < 0.95 ? mp.clone().lerp(cam.position, 0.35) : v3(-0.3, 1.2, 1.9), hand: { r: a.punkt([0.46, 1.01, 1.36]), l: rh }, fuss: { l: L.sprosse(65).add(v3(-0.13, 0.03, 0.02)), r: L.sprosse(65).add(v3(0.13, 0.03, 0.02)) }, pol: { al: v3(-1, 0.1, 0.4), ar: v3(1, 0.3, 0.2) } }), gesicht: u < 0.95 ? { augen: 'weit', brauen: 'keine', maul: 0.7, froh: 0, tief: 0.05 } : { augen: 'halb', brauen: 'traurig', mund: 'wellig', tief: 0.12 }, finger: { l: zu > 0.5 && u < 1.1 ? v3(-0.2, 0.4, -0.3) : v3(-0.5, 0.8, -0.2), r: v3(0, 0.05, -1) }, ...(zu > 0.5 && u < 1.0 ? { griff: { l: v3(0, 0, 1) }, stange: 0.02 } : {}), handnormale: { l: v3(0.2, 0, -1), r: UP.clone() }, ohnefleck: true }, cam, t);
    wind.visible = Z.muetze.wo === 'luft'; wind.position.copy(mp); o.zeige(t, cam);
  } };
}

// ---------- Nr. 10: Stumm. Die Muetze sitzt ihm auf dem Kopf, dann nimmt er sie ab ----------
export function gelandet(R, plan, S) {
  const o = dachort(R, { sonne: [9, 12, 7], fokus: [-1.6, 0, 0], schatten: 6 }), cam = new Kamera(38), sc = o.scene; uni(o, { fassade: false }); stadt(o, { leute: 0 }); const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), m = muetze(o, MR), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.6, 0.65, 0.45] }); sc.add(d.g);
  const [re, her] = quer(v3(-0.78, 0, 2.6), v3(-2.25, 0, 0.12));
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), tl = T.landet, ab = tl + 1.5, u = t - S.ab, D = S.bis - S.ab, plumps = stoss(t, tl, 0.7, 3.2), da = weich(tl - 0.01, tl + 0.05, t); a.zeige(Z); F.zeige(Z.fenster.dekan);
    const K = v3(-2.3, 1.72 - 0.05 * plumps * da, 0.1); cam.stelle([[0, [-0.62, 1.98 - 0.05 * plumps, 2.72], [-2.25, 1.5 - 0.03 * plumps, 0.16], 43], [D, [-0.72, 1.93, 2.55], [-2.24, 1.42, 0.17], 42, 'sanft']], u, { wackeln: 0.004 });
    // rechte Hand kommt hoch, fasst den Schirm, nimmt die Muetze vor die Brust
    const hin = weich(ab - 0.4, ab - 0.04, t), vor = weich(ab, ab + 0.46, t), hoch1 = weich(tl + 0.3, tl + 0.42, t), hoch2 = weich(tl + 0.72, tl + 0.84, t), rutsch = weich(tl + 0.95, tl + 1.12, t) + 0.12 * stoss(t, tl + 1.12, 0.4, 4), skep = weich(ab + 0.25, ab + 0.5, t), luft = t < tl;
    const bild = (hand) => dekanam(d, cam, t, { kopf: K, lehn: 0.2, blick: luft ? v3(-0.2, 1.7, 1.4) : cam.position.clone().lerp(v3(-1.5, 0.95, 0.5), 0.72 * skep), hand: { r: hand.h, l: v3(-2.42, 0.62, -0.5) }, pol: { ar: v3(-0.9, -0.5, 1.1) }, kippt: 0.05 * skep + 0.03 * plumps + 0.03 * Math.sin((t - tl) * 2.6), kopfopt: { stauch: [1 + 0.05 * plumps * da, 1 - 0.05 * plumps * da] }, finger: { r: hand.finger }, handnormale: { r: hand.normale }, gesicht: { augen: blinz(t, [tl + 0.16, tl + 1.2]) ? 'zu' : skep > 0.5 ? 'halb' : 'offen', brauen: luft ? 'streng' : skep > 0.5 ? 'skeptisch' : hoch2 > 0.5 ? 'hoch' : hoch1 > 0.5 ? 'skeptisch' : 'streng', mund: 'zu', blick: [0, luft ? 0 : misch(0, -0.8, Math.max(0.5 * hoch1, hoch2)) * (1 - skep)] } });
    const ruh = { h: v3(-2.42, 0.63, 0.62), finger: v3(1, -0.3, 0), normale: UP.clone() }; bild(ruh); let A = aufkopf(d, re, her, rutsch); const B = inhand(v3(-2.2, 1.02, 0.1).addScaledVector(her, 0.5).addScaledVector(re, 0.1), re, her, 0.04 * Math.sin(t * 3));
    if (luft) { const f = klemm((tl - t) / 0.13); A = { ...A, p: A.p.clone().add(v3(0.12 * f, 0.5 * f, 0.1 * f)) }; A.q = A.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, -0.5 * f)); }
    const M = dazwischen(A, B, vor); M.p.addScaledVector(re, -0.32 * Math.sin(Math.PI * vor)).addScaledVector(her, 0.1 * Math.sin(Math.PI * vor)).y += 0.16 * Math.sin(Math.PI * Math.min(1, vor * 1.6)); legt(m, M); m.visible = true;
    const G = greifer(M), hand = { h: ruh.h.clone().lerp(G.h, hin).addScaledVector(re, -0.22 * Math.sin(Math.PI * hin)), finger: ruh.finger.clone().lerp(G.finger, hin), normale: ruh.normale.clone().lerp(G.normale, hin) }; bild(hand); o.zeige(t, cam);
  } };
}

// ---------- Nr. 11: Bogen vom Dekan um das Auto zu den Studenten ----------
export function bogenflug(R, plan, S) {
  const o = dachort(R, { sonne: [9, 13, 8], fokus: [0.4, 0, 0], schatten: 10, dunst: [22, 130] }), cam = new Kamera(56), sc = o.scene; uni(o); stadt(o, { leute: 90 }); const a = new Auto(o), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), tb = new Taube(o, 1.3), m = muetze(o, MR), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.5, 0.7, 0.45] }), [s1, s2] = paar(o); sc.add(d.g); const [re, her] = quer(v3(-0.78, 0, 2.6), v3(-2.25, 0, 0.12));
  return { scene: sc, look: { ...o.look, vig: 0.3 }, cam, zeige(t) {
    const Z = zustand(t, plan), u = t - S.ab, D = S.bis - S.ab; a.zeige(Z); F.zeige(1); G.zeige(1); setzeDinge(Z, { auto: a, m: null, taube: tb });
    flug(cam, [[0, [-0.7, 3.0, 4.0], [-2.1, 1.5, 0.4], 50], [1.1, [1.2, 4.4, 5.6], [-0.7, 1.0, 0.2], 54], [2.2, [3.3, 3.3, 4.6], [0.1, 0.95, -0.2], 54], [3.0, [3.05, 1.95, 0.35], [0.7, 0.95, -0.72], 60], [4.1, [3.0, 1.7, -0.62], [0.8, 0.95, -0.76], 63], [4.62, [1.85, 1.6, -0.35], [3.7, 1.08, 0.85], 58], [D, [1.65, 1.5, -0.1], [3.8, 1.05, 0.93], 55]], u, { wackeln: 0.006, rollen: 0.05 });
    const K = v3(-2.25, 1.75 + 0.02 * Math.sin(t * 3), 0.05), M = inhand(v3(-2.2, 1.02, 0.1).addScaledVector(her, 0.5).addScaledVector(re, 0.1), re, her, 0.05 * Math.sin(t * 5)), G2 = greifer(M); legt(m, M); m.visible = u < 2.6; dekanam(d, cam, t, { kopf: K, lehn: 0.2, blick: cam.position.clone().lerp(v3(0, 1.4, 0), weich(0.5, 1.2, u)), hand: { r: G2.h, l: v3(-2.42, 0.62, -0.5) }, pol: { ar: v3(-0.9, -0.5, 1.1) }, finger: { r: G2.finger }, handnormale: { r: G2.normale }, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' } });
    const z = zitter(t, 5, 5) * 0.012, enden = weich(D - 1.0, D - 0.4, u), bl = v3(0, 1.4, 0).lerp(cam.position, enden);
    amfenster(s1, cam, t, { kopf: v3(3.7, 1.12 + z, 0.68), lehn: 0.4, seit: 0.16, kippt: -0.12, blick: bl, hand: { l: v3(3.62, 0.72, 1.2), r: v3(3.45, 0.5, 0.4) }, gesicht: { augen: 'weit', brauen: 'keine', maul: 0.75 + 0.1 * Math.sin(t * 17), froh: 0 } }); amfenster(s2, cam, t, { kopf: v3(3.72, 1.0 - z, 1.2), lehn: 0.4, seit: -0.16, kippt: 0.12, blick: bl, hand: { r: v3(3.55, 0.6, 0.7), l: v3(3.45, 0.5, 1.6) }, gesicht: { augen: 'weit', brauen: 'keine', maul: 0.7 + 0.1 * Math.sin(t * 17 + 1), froh: 0 } }); o.zeige(t, cam);
  } };
}

// ---------- Nr. 12: Seine Augen, dann die zwei aus seiner Sicht ----------
export function durchsauto(R, plan, S) {
  const o = dachort(R, { sonne: [5, 13, 9], fokus: [0, 0, 0.4], schatten: 8 }), cam = new Kamera(30), sc = o.scene; uni(o, { fassade: false }); stadt(o, { leute: 0 }); const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), tb = new Taube(o, 1.25), m = muetze(o, MR), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.5, 0.7, 0.45] }), [s1, s2] = paar(o); sc.add(d.g); const [re, her] = quer(v3(-0.78, 0, 2.6), v3(-2.25, 0, 0.12));
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), u = t - S.ab, D = S.bis - S.ab, um = T.eingesteckt + 0.2 - S.ab, wer = u < um ? 0 : 1; a.zeige(Z); F.zeige(1); G.zeige(1); setzeDinge(Z, { auto: a, m: null, taube: tb, dreh: 0.4 });
    const st = weich(0.12, 0.62, u), weg = weich(0.6, 0.85, u);
    if (wer === 0) flug(cam, [[0, [-0.74, 1.92, 2.5], [-2.24, 1.42, 0.17], 42], [0.62, [-0.95, 1.92, 2.2], [-2.26, 1.5, 0.1], 38], [um, [-1.22, 1.86, 1.75], [-2.27, 1.585, 0.06], 34]], u, { wackeln: 0.003 }); else flug(cam, [[um, [-2.0, 1.95, 1.75], [3.7, 0.93, 0.84], 35], [D, [-1.3, 1.85, 1.6], [3.7, 0.9, 0.9], 32.5]], u, { wackeln: 0.003 });
    // Dekan: die Muetze gleitet hinter die Talarkante, dann nur noch Augen: schmal, genau in die Kamera
    const M0 = inhand(v3(-2.2, 1.02, 0.1).addScaledVector(her, 0.5).addScaledVector(re, 0.1), re, her), M = { ...M0, p: M0.p.clone().addScaledVector(her, -0.5 * st).addScaledVector(re, 0.16 * Math.sin(Math.PI * st) - 0.08 * st).add(v3(0, -0.1 * st, 0)), g: misch(0.84, 0.5, st) }, Gr = greifer(M), nick = 0.03 * stoss(u, 0.95, 0.7, 2), K = v3(-2.27, 1.75 - nick + 0.01 * Math.sin(t * 2.6), 0.05), eng = weich(0.72, 0.9, u);
    d.g.visible = wer !== 1; if (wer !== 1) dekanam(d, cam, t, { kopf: K, lehn: 0.2, blick: cam.position.clone().lerp(v3(-1.5, 1.0, 0.6), 0.5 * (1 - weich(0.45, 0.72, u))), hand: { r: Gr.h.clone().lerp(v3(-2.42, 0.62, 0.62), weg), l: v3(-2.42, 0.62, -0.5) }, pol: { ar: v3(-0.9, -0.5, 1.1) }, finger: { r: weg < 0.5 ? Gr.finger : v3(1, -0.3, 0) }, handnormale: { r: weg < 0.5 ? Gr.normale : UP.clone() }, kippt: 0.04 * eng, gesicht: { augen: blinz(u, [0.5]) ? 'zu' : eng > 0.5 ? 'wuetend' : 'halb', brauen: eng > 0.5 ? 'skeptisch' : 'streng', mund: 'zu', blick: [0, 0] } });
    m.visible = wer !== 1 && st < 0.97; legt(m, M);
    // Studenten winken steif; das Winken wird langsamer, das Laecheln kippt, beide sinken hinter die Blumen
    const v = u - um, L = D - um, muede = weich(0.55, 1.15, v), ph = 11 * (v - 0.5 * Math.max(0, v - 0.5) ** 2 * 0.8), w = Math.sin(ph) * (1 - 0.75 * muede), w2 = Math.sin(ph + 0.6) * (1 - 0.75 * muede), kipp1 = weich(0.7, 0.8, v), sinkt = weich(1.05, L - 0.06, v), tiefer = 0.58 * sinkt, z1 = v3(3.46, 1.34 + 0.03 * w - 0.22 * muede - 0.75 * sinkt, 0.2 + 0.08 * w), z2 = v3(3.46, 1.22 + 0.03 * w2 - 0.2 * muede - 0.7 * sinkt, 1.62 + 0.08 * w2), bl = cam.position.clone().lerp(v3(-2.2, 1.6, 0.4), 0.2);
    const G0 = kipp1 < 0.5 ? { augen: blinz(v, [0.35]) ? 'zu' : 'gross', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'keine', mund: sinkt > 0.1 ? 'klein' : 'wellig' }, G1 = v < 0.95 ? { augen: blinz(v, [0.6]) ? 'zu' : 'muede', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'keine', mund: 'o' };
    amfenster(s1, cam, t, { kopf: v3(3.74 + 0.5 * sinkt, 1.12 + 0.01 * w - tiefer, 0.62), lehn: 0.35 - 0.25 * sinkt, blick: bl, kippt: 0.03 * w, hand: { r: z1, l: v3(3.45, 0.5, 0.86) }, finger: { r: v3(0, 1, 0.3 * w) }, handnormale: { r: v3(-1, 0, 0) }, pol: { ar: v3(0, -0.6, -1) }, kopfopt: { schweiss: kipp1 }, gesicht: G0 }); amfenster(s2, cam, t, { kopf: v3(3.76 + 0.5 * sinkt, 1.02 - 0.01 * w - 0.94 * tiefer, 1.2), lehn: 0.35 - 0.25 * sinkt, blick: bl, kippt: 0.03 * w2, hand: { l: z2, r: v3(3.45, 0.5, 1.02) }, finger: { l: v3(0, 1, 0.3 * w2) }, handnormale: { l: v3(-1, 0, 0) }, pol: { al: v3(0, -0.6, 1) }, gesicht: G1 }); o.zeige(t, cam);
  } };
}
const an = (w) => (plan) => plan.an(w) - 0.08;
export const TEIL3 = [
  { id: 'n09', ab: (plan) => plan.an('kommt nur'), bau: muetzenflug },
  { id: 'n10', ab: (plan) => zeiten(plan).landet - 0.12, bau: gelandet },
  { id: 'n11', ab: an('Das Auto stand'), bau: bogenflug },
  { id: 'n12', ab: an('Der Dekan schaut'), bau: durchsauto },
];
