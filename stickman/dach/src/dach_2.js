// Folge "dach", Nr. 5 bis 8: muede, oh nein, Leiter, Zerren.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss, zitter } from './folge.js';
import { Koerper, LOOKS3, haltung, steht3, v3, UP, dachort, uni, stadt, Auto, Fluegel, muetze, Taube, Leiter, feuerwehrauto, striche, zustand, zeiten, setzeDinge, flug, bahn, bahnV, puls, BODEN, GRUND, FENSTER } from './dach_hilfe.js';

// Student am Fenster: Kopfmitte an K, Neigung nach vorn (-x) und zur Seite (+z). Rest wie Koerper.zeige
export function amfenster(k, cam, t, { kopf, lehn = 0.1, seit = 0, blick, hand = {}, kippt = 0, kopfopt, gesicht, finger, handnormale, griff, zeig, pol, vorn = v3(-1, 0, 0) }) {
  const s = k.s, ax = v3(-Math.sin(lehn), Math.cos(lehn), Math.sin(seit)).normalize(), h = kopf.clone().addScaledVector(ax, -0.81 * s), z = h.z;
  const H = haltung(s, { h, ax, vorn, blick, kopfvor: 0, kippt, hand: { l: v3(3.98, 0.42, z + 0.24), r: v3(3.98, 0.42, z - 0.24), ...hand }, pol: { al: v3(0.5, -0.7, 0.6), ar: v3(0.5, -0.7, -0.6), ...pol }, fuss: { l: v3(4.8, BODEN + 0.08, z + 0.1), r: v3(4.8, BODEN + 0.08, z - 0.1) } });
  k.zeige({ ...H, gesicht, kopfopt, zeig, griff, stange: griff ? 0.05 : undefined, finger: { l: v3(-1, 0, 0), r: v3(-1, 0, 0), ...finger }, handnormale: { l: UP.clone(), r: UP.clone(), ...handnormale }, ohnefleck: true }, cam, t); return H;
}
export const paar = (o) => { const L = { licht: 'dach', sonne: [-0.55, 0.65, 0.35] }, s1 = new Koerper(LOOKS3.student, L), s2 = new Koerper(LOOKS3.mitbewohner, L); o.scene.add(s1.g, s2.g); return [s1, s2]; };
const blinz = (t, L) => L.some((q) => t > q && t < q + 0.11);
const klar = (F, k = 6) => { for (const [g] of F.f) for (const c of g.children) if (c.isMesh && c.material.transparent) { c.renderOrder = k; c.material.opacity = 0.08; } };

// ---------- Nr. 5: viel zu brav; der Rothaarige schlaeft ein, Stirn an die Scheibe ----------
export function muede(R, plan, S) {
  const o = dachort(R, { sonne: [-6, 12, 7], fokus: [3, 0, 1], schatten: 6 }), cam = new Kamera(50), sc = o.scene; uni(o); stadt(o, { hinten: false, leute: 0 }); const a = new Auto(o, { schrift: false }), G = new Fluegel(o, 'student'), [s1, s2] = paar(o); klar(G);
  const dong = striche([[[0, 0.3, 0], [0, 0.44, 0], 0.012], [[0, 0.22, 0.24], [0, 0.32, 0.34], 0.012], [[0, 0.22, -0.24], [0, 0.32, -0.34], 0.012]], { farbe: 0xffe25a, k: 1 }); o.dazu(dong);
  return { scene: sc, look: { ...o.look, vig: 0.32 }, cam, zeige(t) {
    const Z = zustand(t, plan), u = t - S.ab, D = S.bis - S.ab, tD = plan.an('müde?') - S.ab + 0.05, wach = tD + 0.42, kipp = weich(wach + 0.75, wach + 1.25, u), k2 = stoss(u, wach + 1.25, 0.5, 3); a.zeige(Z); G.zeige(0.02 + 0.02 * Math.abs(stoss(u, tD, 0.5, 8)));
    flug(cam, [[0, [0.98, 1.46, 0.98], [3.8, 0.86, 0.955], 54], [D, [1.24, 1.3, 0.93], [3.8, 0.9, 0.945], 53]], u, { wackeln: 0.005, schlag: 0.16 * Math.max(0, stoss(u, tD, 0.4, 5)) });
    // Rothaariger: nickt dreimal tiefer, donk, faehrt hoch, laechelt, dann sackt der andere an seine Schulter
    const nick = bahn([[0, 0.05], [0.35, 0.3], [0.5, 0.06], [0.95, 0.5], [1.12, 0.12], [tD - 0.05, 0.75], [tD, 0.9], [wach, 0.85], [wach + 0.12, -0.1], [wach + 0.4, 0.05]], u), an = weich(tD - 0.34, tD, u) * (1 - weich(wach, wach + 0.13, u)), auf = u > wach, K2 = v3(misch(4.24, 4.0, an) - 0.02 * nick, 0.9 - 0.09 * nick - 0.0 * an + 0.05 * stoss(u, wach, 0.4, 4), 1.49 + 0.02 * kipp + 0.02 * k2), sch = an > 0.5;
    amfenster(s2, cam, t, { kopf: K2, lehn: 0.08 + 0.22 * an, seit: 0.05 + 0.05 * kipp, blick: sch || !auf ? v3(misch(1, 2.6, Math.max(0, nick)), misch(1.1, 0.0, Math.max(0, nick)), 1.35) : cam.position.clone(), kippt: 0.12 * nick + 0.06 * Math.sin(u * 5), hand: { l: v3(3.98, 0.43, 1.7), r: v3(3.98, 0.43, 1.2) }, kopfopt: { stauch: [1 + 0.06 * Math.max(0, stoss(u, tD, 0.35, 5)), 1 - 0.06 * Math.max(0, stoss(u, tD, 0.35, 5))] }, gesicht: auf ? { augen: u < wach + 0.3 ? 'weit' : blinz(u, [wach + 0.9, wach + 1.3]) ? 'zu' : 'muede', brauen: u < wach + 0.3 ? 'keine' : 'hoch', mund: u < wach + 0.16 ? 'o' : 'grinsen' } : { augen: nick > 0.24 ? 'zu' : 'muede', mund: sch ? 'offen' : 'klein', sprechen: sch ? 0.2 + 0.15 * Math.sin(u * 12) : 0 } });
    // Student: grinst, Blick huscht zum anderen, stupst; am Ende faellt er selbst um
    const hin = puls(u, tD + 0.05, wach + 0.35, 0.1), brav = 0.05 * Math.sin(u * 4.4), y = 1.0 + 0.02 * Math.abs(Math.sin(u * 4.4)) - 0.1 * kipp, K1 = v3(4.2, y, misch(0.42, 0.47, kipp) + 0.015 * k2), st = puls(u, tD + 0.2, wach + 0.12, 0.12);
    amfenster(s1, cam, t, { kopf: K1, lehn: 0.08, seit: 0.3 * kipp + brav * 0.6, kippt: -0.42 * kipp + brav, blick: cam.position.clone().lerp(v3(2.6, 0.7, 2.4), hin).lerp(v3(1.0, 0.4, 1.1), kipp), hand: { l: v3(3.98, 0.43, 0.68).lerp(v3(4.12, 0.62, 1.12), st), r: v3(3.98, 0.43, 0.2) }, gesicht: kipp > 0.35 ? { augen: 'zu', mund: 'laecheln' } : { augen: blinz(u, [0.4, 0.62, 1.25, wach + 0.6]) ? 'zu' : hin > 0.4 ? 'gross' : 'strahlend', brauen: 'hoch', mund: 'grinsen', blick: [0.8 * hin, 0] } });
    dong.visible = u > tD && u < tD + 0.3; dong.position.set(3.66, K2.y, K2.z); dong.scale.setScalar(0.7 + 1.4 * klemm((u - tD) / 0.3)); o.zeige(t, cam);
  } };
}

// ---------- Nr. 6: Griff an den Kopf, Reissschwenk zur Muetze, zurueck auf vier riesige Augen ----------
export function ohnein(R, plan, S) {
  const o = dachort(R, { sonne: [-6, 12, 7], fokus: [2, 0, 0], schatten: 7 }), cam = new Kamera(42), sc = o.scene; uni(o); stadt(o, { vorn: false, leute: 20 }); const a = new Auto(o, { schrift: false }), G = new Fluegel(o, 'student'), F = new Fluegel(o, 'dekan'), m = muetze(o, 0.3), tb = new Taube(o, 1.35), [s1, s2] = paar(o); klar(G);
  return { scene: sc, look: { ...o.look, vig: 0.34 }, cam, zeige(t) {
    const Z = zustand(t, plan), u = t - S.ab, D = S.bis - S.ab, tM = plan.an('Mütze') - S.ab, zur = tM + 1.32; a.zeige(Z); G.zeige(0.02); F.zeige(Z.fenster.dekan); setzeDinge(Z, { auto: a, m, taube: tb, dreh: 0.4 });
    const A = [1.7, 1.35, 0.72], P1 = [3.95, 1.02, 0.52], mp = m.position, M = [mp.x + 0.02, mp.y + 0.05, mp.z], P2 = [3.95, 0.88, 0.955];
    // Schwenk als Winkel um die Kamera: gleich schnell, weich an und aus
    const w = weich(tM - 0.12, tM + 0.2, u) - weich(zur, zur + 0.32, u), pos = v3(...A).lerp(v3(1.5, 2.95, 1.0), w).add(v3(0.12 * weich(0, tM, u) * (1 - w), 0, 0)).lerp(v3(1.08, 1.16, 0.96), weich(zur, zur + 0.32, u)), c0 = v3(...(u < tM + 0.6 ? P1 : P2)).sub(pos), c1 = v3(...M).sub(pos), g0 = Math.atan2(c0.z, c0.x), g1 = Math.atan2(c1.z, c1.x), n0 = Math.asin(c0.y / c0.length()), n1 = Math.asin(c1.y / c1.length()), g = misch(g0, g1, w), n = misch(n0, n1, w), fern = weich(tM + 0.1, zur, u);
    cam.stelle([[0, pos.toArray(), [pos.x + Math.cos(g) * Math.cos(n), pos.y + Math.sin(n), pos.z + Math.sin(g) * Math.cos(n)], misch(misch(43, 57, weich(zur - 0.4, zur, u)) - 2 * weich(zur + 0.3, D, u), 26 - 4 * fern, w)]], t, { wackeln: 0.004, rollen: 0.07 * Math.sin(Math.PI * w) });
    // Student: laechelt noch, stutzt, tastet oben, klopft, starrt
    const tast = bahn([[0, 0], [0.18, 0.35], [0.42, 1], [0.62, 0.86], [0.76, 1], [0.92, 0.88], [tM - 0.02, 1], [tM + 0.4, 1], [zur + 0.1, 0]], u), sp = weich(zur - 0.3, zur, u), tief = weich(D - 0.95, D - 0.15, u), K1 = v3(4.16 - 0.1 * sp, 1.0 - 0.02 * stoss(u, 0.42, 0.4, 5) - 0.12 * sp - 0.3 * tief, misch(0.45, 0.44, sp)), ob = K1.clone().add(v3(0.04, 0.25, -0.31)), bei = zitter(t, 4, 2.5) * 0.012 * sp;
    const schr = u > 0.36;
    amfenster(s1, cam, t, { kopf: K1.clone().add(v3(0, bei, 0)), lehn: 0.08 + 0.1 * sp, blick: sp > 0.5 ? v3(-0.3, 2.1, -0.9).lerp(cam.position, 0.55) : v3(1.4, misch(1.1, 1.9, weich(0.2, 0.5, u)), 1.1), kippt: 0.12 * tast * (1 - sp), hand: { r: v3(3.98, 0.43, 0.18).lerp(ob, klemm(tast)), l: v3(3.98, 0.43, 0.76).lerp(v3(3.9, 0.78, 0.9), 0) }, pol: { ar: v3(0.1, -0.1, -1.6) }, finger: { r: v3(-0.3, 0.1, 0.9) }, kopfopt: { schweiss: sp ? 1 : 0, stauch: [1 - 0.05 * stoss(u, 0.5, 0.4, 5), 1 + 0.05 * stoss(u, 0.5, 0.4, 5)] }, gesicht: sp > 0.5 ? { augen: 'weit', brauen: 'keine', mund: 'wellig', blick: [0, 0.4 * tief] } : schr ? { augen: 'weit', brauen: 'keine', maul: 0.35 + 0.25 * Math.sin(u * 13), froh: 0, blick: [0, 0.6] } : { augen: 'gross', brauen: 'hoch', mund: 'laecheln' } });
    const K2 = v3(4.2 - 0.12 * sp, misch(0.8, 0.88, sp) - 0.3 * tief, misch(1.5, 1.48, sp)); amfenster(s2, cam, t, { kopf: K2.add(v3(0, -bei, 0)), lehn: 0.08 + 0.1 * sp, blick: sp > 0.5 ? v3(-0.3, 2.1, -0.9).lerp(cam.position, 0.55) : v3(2.5, 0.9, 0.9), hand: { l: v3(3.98, 0.43, 1.66), r: v3(3.98, 0.43, 1.2) }, gesicht: sp > 0.5 ? { augen: 'weit', brauen: 'keine', mund: tief > 0.3 ? 'klein' : 'o', blick: [0, 0.4 * tief] } : { augen: 'muede', mund: 'klein' } });
    o.zeige(t, cam);
  } };
}

// ---------- Nr. 7: Die Leiter schiesst vom Platz bis zur Dachkante ----------
const UNTEN = v3(0.05, GRUND + 2.4, 9.4), OBEN = v3(0.05, 0.3, 2.95);
export function leiter(R, plan, S) {
  const o = dachort(R, { sonne: [7, 12, 12], fokus: [0, 0, 3], schatten: 12, dunst: [30, 160] }), cam = new Kamera(56), sc = o.scene; uni(o); stadt(o, { hinten: false, leute: 30, wagen: false }); const a = new Auto(o, { schrift: false }), G = new Fluegel(o, 'student'), F = new Fluegel(o, 'dekan'), m = muetze(o), tb = new Taube(o, 1.4), L = new Leiter(o, 23), fw = new Koerper(LOOKS3.feuerwehrmann, { licht: 'dach', sonne: [0.45, 0.65, 0.5] }), po = new Koerper(LOOKS3.polizist, { licht: 'dach', sonne: [0.45, 0.65, 0.5] }), [s1, s2] = paar(o); feuerwehrauto(o); sc.add(fw.g, po.g);
  return { scene: sc, look: { ...o.look, vig: 0.3 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), u = t - S.ab, D = S.bis - S.ab, t0 = 0.42, t1 = D - 0.3; a.zeige(Z); G.zeige(0.62); F.zeige(Z.fenster.dekan); setzeDinge(Z, { auto: a, m, taube: tb, dreh: 0.6 });
    const f = bahn([[0, 0.045], [t0 - 0.12, 0.045], [t0, 0.03], [t0 + 0.35, 0.34], [t1 - 0.2, 0.9], [t1, 1.0], [D, 1.0]], u), ank = stoss(u, t1, 0.5, 5), hoch = f + 0.004 * ank; L.zeige(UNTEN, OBEN, hoch); const sp = L.g.localToWorld(v3(0, 23, 0));
    // Kamera steigt mit der Spitze, erst dicht am Wagen, oben weiter weg
    const nah = weich(0.75, 1, f), fuehr = sp.clone().addScaledVector(L.d, -0.9); cam.stelle([[0, fuehr.clone().add(v3(misch(-2.7, -2.9, nah), misch(0.35, 1.7, nah), misch(3.9, 4.6, nah))).toArray(), fuehr.clone().add(v3(misch(0.35, 0.6, nah), misch(0.55, 0.45, nah), 0)).toArray(), misch(54, 56, nah)]], t, { wackeln: 0.012 + 0.03 * puls(u, t0, t1, 0.2), schlag: 0.35 * Math.max(0, ank), rollen: 0.04 * Math.sin(u * 5) });
    const s = fw.s, ls = (y, x, z = 0.0) => L.g.localToWorld(v3(x, y, z)), v = v3(0, 0, -1), au = L.z.z > 0 ? 1 : -1, hin = 0.12 * puls(u, t0, t1, 0.15), h = ls(23 - 1.75 - 0.25 * hin, 0, au * (0.34 + hin)), ax = L.d.clone().addScaledVector(L.z, au * 0.22 * (hin + 0.4)).normalize();
    fw.zeige({ ...haltung(s, { h, ax, vorn: v, blick: cam.position.clone().lerp(sp, 0.12), kopfvor: 0.02, hand: { l: ls(23 - 0.86, -0.24, au * 0.03), r: ls(23 - 1.02, 0.24, au * 0.03) }, fuss: { l: ls(23 - 2.72, -0.13, au * 0.05), r: ls(23 - 2.72, 0.13, au * 0.05) }, pol: { al: v3(-1, -0.4, 0.4), ar: v3(1, -0.4, 0.4) } }), griff: { l: v3(1, 0, 0), r: v3(1, 0, 0) }, stange: 0.03, gesicht: u < t0 ? { augen: 'offen', brauen: 'streng', mund: 'zu' } : { augen: f > 0.985 && u > t1 + 0.12 ? 'gross' : 'weit', brauen: 'keine', maul: f > 0.985 && u > t1 + 0.12 ? 0.25 : 0.9, froh: 0 }, kopfopt: { wind: 0.4 * puls(u, t0, t1), stauch: [1 + 0.07 * puls(u, t0, t1, 0.15), 1 - 0.07 * puls(u, t0, t1, 0.15)] }, ohnefleck: true }, cam, t);
    // Polizist winkt unten den Wagen ein
    const pp = [1.45, 9.5], q = (l, hh, w) => v3(pp[0] + l, GRUND + 2.7 + hh, pp[1] + w), wi = Math.sin(u * 13); po.zeige({ ...steht3(po.s, v3(pp[0], 0, pp[1]), v3(-0.6, 0, 1).normalize(), { y: GRUND + 2.72, blick: v3(-1.2, -16.5, 13).lerp(sp, 0.35), hand: { l: q(0.62, 1.95 + 0.12 * wi, 0.1), r: q(-0.62, 2.0 + 0.14 * wi, 0.1) } }), boden: GRUND + 2.72, gesicht: { augen: 'offen', maul: 0.6 } }, cam, t);
    // Studenten ducken sich, wenn die Spitze kommt
    const du = weich(t1 - 0.12, t1 + 0.12, u), G2 = { augen: 'weit', brauen: 'keine', mund: 'o' }; amfenster(s1, cam, t, { kopf: v3(3.72 + 0.4 * du, 1.05 - 0.62 * du, 0.6), lehn: 0.9 - 0.7 * du, blick: v3(0.3, -3 + 4 * f, 6), gesicht: G2 }); amfenster(s2, cam, t, { kopf: v3(3.74 + 0.4 * du, 0.95 - 0.6 * du, 1.3), lehn: 0.9 - 0.7 * du, blick: v3(0.3, -3 + 4 * f, 6), gesicht: G2 }); o.zeige(t, cam);
  } };
}

// ---------- Nr. 8: Der Feuerwehrmann zerrt, die Taube hupt, die Muetze hebt ab ----------
// Helm rutscht: Kopf ohne Helm malen, dann den Helm verschoben darueber (gesicht.tief in Kopfradien)
const NK = LOOKS3.feuerwehrmann.nachKopf;
export const HELMRUTSCH = { ...LOOKS3.feuerwehrmann, nachKopf(c, K, S) { const G = K.gesicht; NK.call(this, c, { ...K, gesicht: { ...G, ohnehelm: true } }, S); if (G.ohnehelm) return; c.save(); c.translate(0, G.tief || 0); NK.call({ ...this, ohneohr: true }, c, { ...K, gesicht: {} }, S); c.restore(); } };
export function zerren(R, plan, S) {
  const o = dachort(R, { sonne: [-9, 12, 3], fokus: [0.6, 0, 1.2], schatten: 7, dunst: [24, 140] }), cam = new Kamera(62), sc = o.scene; uni(o); stadt(o, { hinten: false, leute: 50, auflauf: 240, wagen: false }); const a = new Auto(o, { schrift: false }), G = new Fluegel(o, 'student'), m = muetze(o), tb = new Taube(o, 1.25), L = new Leiter(o, 23), fw = new Koerper(HELMRUTSCH, { licht: 'dach', sonne: [-0.6, 0.7, -0.1] }), [s1, s2] = paar(o); feuerwehrauto(o); sc.add(fw.g);
  const hup = striche([[[0, 0.03, 0.08], [0.02, 0.12, 0.34], 0.02], [[-0.09, 0, 0.08], [-0.24, 0.03, 0.3], 0.017], [[0.1, 0, 0.08], [0.26, 0.02, 0.28], 0.017]], { farbe: 0xffe25a, k: 1 }); o.dazu(hup);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), u = t - S.ab, D = S.bis - S.ab; a.zeige(Z); G.zeige(1); setzeDinge(Z, { auto: a, m, taube: tb, dreh: Math.PI + 0.9 }); L.zeige(UNTEN, OBEN, 0.984);
    // Taube: springt vor jedem Hupen hoch, landet mit Schwung auf dem Gummiball und drueckt ihn platt
    { const d = Z.auto.druck, hp = Math.max(...Z.hupen.map((q) => { const w = (t - q + 0.34) / 0.34; return w > 0 && w < 1 ? 4 * w * (1 - w) : 0; })), fr = d < 0.05 ? 0 : d; if (Z.taube.wo === 'hupe' && t < T.ab) tb.zeige({ p: a.punkt([-0.94, 1.41 - 0.08 * d + 0.24 * hp, 0.52]), dreh: Math.PI + 0.9 + 0.12 * Math.sin(t * 3), flug: Math.max(0.9 * hp, 0.35 * fr), schlag: hp > 0 ? 0.8 * Math.sin(t * 38) : 0.3, kopf: [0.3 * Math.sin(t * 2.6), 0.1 + 0.45 * d - 0.3 * hp], neig: 0.12 * d }); }
    flug(cam, [[0, [-2.5, 2.35, 1.55], [0.2, 0.95, 2.2], 68], [0.7, [-2.35, 2.32, 1.0], [0.1, 0.96, 2.26], 67], [1.4, [-2.1, 2.35, 0.45], [0.02, 0.97, 2.3], 64], [2.7, [-1.9, 2.75, -0.25], [0.0, 1.0, 2.32], 61], [3.35, [-1.95, 3.5, -0.95], [0.2, 1.05, 2.1], 64], [T.ab - S.ab, [-2.2, 4.5, -1.6], [0.6, 1.1, 1.65], 66], [D, [-2.2, 5.0, -2.0], [0.7, 1.5, 1.15], 66]], u, { wackeln: 0.007, schlag: Z.auto.druck * 0.12 });
    // Zug: drei Rucke im Takt des Wagens, Vorbereitung vor, Koerper weit zurueck
    const s = fw.s, zz = weich(T.zerrt, T.zerrt + 0.5, t) * (1 - weich(T.ab + 0.1, T.ab + 0.4, t)), ruck = Math.max(0, Math.sin((t - T.zerrt) * 5.2)) ** 2, zug = zz * (0.35 + 0.65 * ruck), los = weich(T.ab + 0.2, T.ab + 0.45, t), hl = a.punkt([0.46, 0.98, 1.36]), hr = a.punkt([-0.4, 0.98, 1.36]), h = v3(0.03, 0.12 - 0.16 * zug, 2.72 + 0.36 * zug), ax = v3(0, 0.93, 0.02 + 0.42 * zug).normalize(), tief = bahn([[0, 0], [1.0, 0.0], [1.35, 0.03], [2.2, 0.05], [2.5, 0.1], [3.6, 0.13], [3.85, 0.12], [D, 0.06]], u) + 0.05 * ruck * zz;
    fw.zeige({ ...haltung(s, { h, ax, vorn: v3(0, 0.05, -1), blick: los > 0.5 ? m.position.clone() : v3(-0.9, 2.2, -0.2).lerp(v3(-3.0, 1.9, 2.3), 1 - weich(1.6, 3.0, u)), hand: { l: hr.add(v3(0, 0.03, 0)), r: hl.add(v3(0, 0.03, 0)) }, fuss: { l: L.sprosse(65).add(v3(-0.13, 0.03, 0.02)), r: L.sprosse(65).add(v3(0.13, 0.03, 0.02)) }, pol: { al: v3(-1, 0.3, 0.2), ar: v3(1, 0.3, 0.2) }, kopfvor: 0.1, kippt: 0.07 * Math.sin(t * 5.2) }), gesicht: los > 0.4 ? { augen: 'weit', brauen: 'keine', maul: 0.5, froh: 0, tief } : { augen: 'gekniffen', brauen: 'wuetend', mund: 'zaehne', roetung: 0.35 + 0.5 * zz, tief }, kopfopt: { schweiss: u > 1 ? 1 : 0 }, finger: { l: v3(0, 0.05, -1), r: v3(0, 0.05, -1) }, handnormale: { l: UP.clone(), r: UP.clone() }, ohnefleck: true }, cam, t);
    const mp = m.position.clone(), bl = mp.clone().lerp(cam.position, 0.35), wo = v3(1.2, 0.9, 1.9), hh = weich(0.15, 0.5, u); amfenster(s1, cam, t, { kopf: v3(3.5, 0.66 + 0.44 * hh + 0.03 * ruck, 0.5), lehn: 1.0, blick: wo.clone().lerp(bl, weich(2.4, 2.8, u)), hand: { r: v3(3.45, 0.5, 0.2).lerp(v3(2.95, 1.25, 0.2), weich(T.ab, T.ab + 0.2, t)), l: v3(3.45, 0.5, 0.86) }, gesicht: { augen: 'weit', brauen: 'keine', maul: t > T.ab ? 0.8 : 0.3 + 0.15 * ruck, froh: 0 } }); amfenster(s2, cam, t, { kopf: v3(3.5, 0.6 + 0.4 * hh - 0.03 * ruck, 1.25), lehn: 1.0, blick: wo.lerp(bl, weich(3, 3.4, u)), hand: { l: v3(3.45, 0.5, 1.55), r: v3(3.45, 0.5, 1.02) }, gesicht: { augen: 'weit', brauen: 'keine', mund: 'o' } });
    hup.visible = Z.auto.druck > 0.3; hup.position.copy(a.punkt([-0.94, 1.31, 0.94])); o.zeige(t, cam);
  } };
}
const an = (w) => (plan) => plan.an(w) - 0.08;
export const TEIL2 = [
  { id: 'n05', ab: an('Warum sind die zwei'), bau: muede },
  { id: 'n06', ab: an('Oh nein'), bau: ohnein },
  { id: 'n07', ab: an('Polizei!'), bau: leiter },
  { id: 'n08', ab: (plan) => zeiten(plan).zerrt, bau: zerren },
];
