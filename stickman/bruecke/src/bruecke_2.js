// Szenen 2: Nacht auf der Bruecke, Einstellungen 4 bis 8 (Bild 2 bis 6).
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, spur, stoss, zitter } from './folge.js';
import { effekt } from './effekte.js';
import { brueckenort, farbstrich, farbeimer, tropfen, BLOOKS, KOERPER } from './bruecke_hilfe.js';
import { V, v3, G, UP, SK, S1, S2, kleinen, freund, kniet3, steht3, haltung, liegt3, mische3, spur3, messschritt, nachfedern, pinselwerk, spritzer, bodennebel } from './bruecke_nacht.js';

// Pinsel fuer stehende Strichfiguren (Einheit 1/30 Kopfradius, y nach unten, Ursprung in der Faust)
export const pinselflach = Object.assign((c, z) => { const { flaeche, w } = z; flaeche(c, [[-2, 6], [2, 6], [2.6, -8], [-2.6, -8]], '#c9762f', w); flaeche(c, [[-6, -8], [6, -8], [6.6, -15], [-6.6, -15]], '#c9cfe0', w); flaeche(c, [[-6.6, -15], [6.6, -15], [7.4, -30], [2.4, -34], [-1, -30.5], [-4.4, -33], [-7.4, -29]], '#ffffff', w); flaeche(c, [[-6, -15.4], [6, -15.4], [6.2, -19], [2, -17.6], [-2, -20], [-6.2, -18]], '#7a3f22', 0); }, { raum: 40 });
const Z1 = v3(0, 0, 1), FROH = { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' };
// Freund malt den Strich st waehrend [ts, ts+d]; kniet bei k (Weltpunkt), Blickrichtung r
function malt(f1, pin, st, t, ts, d, k, r, cam, o = {}) {
  const u = klemm((t - ts) / d), ue = u * u * (3 - 2 * u), an = 1 - weich(ts - 0.24, ts, t), ab = weich(ts + d, ts + d + 0.3, t), sp = st.userData.spitze(ue), rueck = o.rueck || v3(0.3, 0, 0), g = pin.lage(sp.addScaledVector(rueck, an + ab).add(v3(0, 0.24 * Math.max(an, ab), 0)), o.achse || v3(0.5, 0.75, 0), 0.05 * Math.sin(Math.PI * u)); st.userData.setze(t < ts ? 0 : Math.max(0.03, ue));
  f1.zeige({ ...kniet3(S1, k, r, { lehn: 0.45 + 0.15 * Math.sin(Math.PI * u), blick: o.blick || sp.clone().lerp(v3(0, 0, sp.z), 0.5), hand: { [o.hand || 'r']: g }, ...(o.k || {}) }), gesicht: o.gesicht || FROH }, cam, t); f1.greift(g, pin.achse, 0.95);
}
// ---------- 4 (Bild 2): Kran hoch ueber das Gelaender, Fluss und Stadt oeffnen sich ----------
export function studenten(R, plan) {
  const o = brueckenort(R, { phase: 10.2 }), sc = o.scene, cam = new Kamera(52), t0 = plan.an('Studenten messen') - 0.06, t1 = plan.an('Er ist der Kleinste') - 0.06, tl = plan.an('messen') + 0.1, ts = tl + 0.24, tl2 = plan.ende('Brücke', 2) + 0.18; o.mond.userData.stelle(1.5, 0.27); o.fokus = v3(0, 0, -1);
  const er = kleinen(), f1 = freund(1), f2 = freund(2), pin = pinselwerk(o), eimer = farbeimer(o), S = [-5.6, -4.1, -2.6, -1.1, 0.4].map((z, i) => farbstrich([0.1, 0, z], { b: 1.6, seed: 90 + i })); eimer.position.set(-0.95, 0, 0.95); eimer.rotation.y = -0.42; sc.add(er.g, f1.g, f2.g, pin, eimer, ...S); bodennebel(o, [[1, -16, 16, 10], [6, -26, 20, 12], [8, -9, 14, 9]], { k: 0.3 });
  const A = messschritt(0.1, -0.15 - KOERPER, t0 - 0.5, tl), B = messschritt(0.1, -0.15, tl2 - 0.9, tl2), st = effekt.staub({ ort: [0.1, 0.02, -0.2], t0: tl, groesse: 0.7, n: 12 }), tr = tropfen(spritzer(15, 26, (q, u) => ({ t0: ts + u * 0.4, p: [S[4].userData.spitze(u).x, 0.05, 0.4], v: [-1.3 * q() + 0.2, 0.7 + 1.1 * q(), 1.4 * q() - 0.5], r: 0.008 + 0.012 * q() * q() }))); sc.add(st.g, tr);
  return { scene: sc, look: { ...o.look, line: 0.6, thick: 1.15, bloom: 0.62, far: 150 }, cam, zeige(t) {
    cam.stelle([[t0, [-2.05, 1.42, 3.25], [0.1, 0.42, -1.0], 52], [t1, [-3.6, 7.2, 8.6], [0.9, 0.5, -7], 58, 'sanft']], t, { wackeln: 0.006 });
    const N = nachfedern(t - tl), p = t < tl ? spur3(A, t) : t < tl2 - 0.9 ? liegt3({ x: 0.1, z: -0.15, blick: v3(0.1, 0.5, 3), beinhoch: N.bein }) : spur3(B, t); er.zeige({ ...p, platt: N.platt, gesicht: { ...FROH, augen: 'offen', fleck: 1, tupfer: 0.15, feder: N.feder, federquer: N.quer }, kopfopt: { stauch: N.stauch } }, cam, t);
    malt(f1, pin, S[4], t, ts, 0.4, v3(1.18, 0, 0.2), v3(-1, 0, 0.12).normalize(), cam, { k: { hand: { r: v3(1.0, 0.5, 0.7) } }, hand: 'l' }); const g = pin.griff; f1.zeige({ ...kniet3(S1, v3(1.2, 0, 0.15), v3(-0.95, 0, 0.3).normalize(), { lehn: 0.45, blick: v3(0, 0.1, 0.4), hand: { l: g, r: v3(0.85, 0.42, -0.2) }, pol: { al: v3(0.4, 0.5, 0.6) } }), gesicht: FROH }, cam, t);
    const z = weich(ts + 0.2, ts + 0.5, t), w = 0.05 * Math.sin(t * 8); f2.zeige({ ...steht3(S2, v3(-0.98, 0, -1.7), v3(0.45, 0, 0.9).normalize(), { blick: v3(0.1, 0.2, 0), lehn: 0.1, hand: { l: v3(-0.42, 1.35 + 0.35 * z + w, -1.45), r: v3(-1.15, 0.95, -1.35) } }), finger: { l: UP } , gesicht: FROH }, cam, t);
    st.zeige(t, cam); tr.userData.zeige(t); o.zeige(t, cam);
  } };
}
// ---------- 5 (Bild 3): zwei Grosse suchen ueber alles hinweg, dann sinkt der Blick auf den Kleinsten ----------
export function kleinste(R, plan) {
  const o = brueckenort(R, { phase: 5 }), sc = o.scene, cam = new Kamera(42), t0 = plan.an('Er ist der Kleinste') - 0.06, tK = plan.an('Kleinste') - 0.02, tH = plan.ende('Kleinste') + 0.28, t1 = plan.an('Also ist er') - 0.06; o.mond.userData.stelle(1.5, 0.16); o.fokus = v3(0, 0, 0);
  const er = kleinen(), f1 = freund(1), f2 = freund(2), S = [-1.2, -2.7, -4.2, -5.7].map((z, i) => farbstrich([0, 0, z], { b: 1.7, seed: 110 + i })); sc.add(er.g, f1.g, f2.g, ...S); o.strahler([-1.8, 4.4, 3.6], [0, 1.2, 0], { farbe: 0xffc27a, k: 30, winkel: 0.5, weich: 0.9, weite: 12, schatten: true }); bodennebel(o, [[0, -8, 10, 6], [4, -14, 14, 8]], { k: 0.34 });
  const hock = steht3(SK, v3(0, 0, 0.5), Z1, { ab: 0.42, lehn: 0.95, blick: v3(0, 0.2, 2) }), auf = (y, b) => steht3(SK, v3(0, 0, 0.5), Z1, { y, blick: b, breit: 0.16, hand: { l: v3(0.2, 0.72 * SK + y, 0.6), r: v3(-0.2, 0.72 * SK + y, 0.6) }, pol: { al: v3(1, 0.15, -0.3), ar: v3(-1, 0.15, -0.3) } });
  return { scene: sc, look: { ...o.look, line: 0.64, thick: 1.2 }, cam, zeige(t) {
    cam.stelle([[t0, [0.0, 2.02, 4.15], [0, 2.02, 0], 42], [tK - 0.12, [0, 2.0, 4.12], [0, 1.98, 0], 42, 'rein'], [tK + 0.5, [0, 1.5, 4.0], [0, 1.36, 0], 42, 'sanft'], [t1, [0, 1.46, 3.9], [0, 1.34, 0], 42, 'raus']], t, { wackeln: 0.004 });
    const such = 1 - weich(tK - 0.16, tK + 0.06, t), wand = Math.sin((t - t0) * 5.2), ho = t - tK - 0.05, hopp = ho > 0 ? Math.max(0, 1.7 * ho - 0.5 * G * ho * ho) : 0, u = weich(tK - 0.1, tK + 0.16, t), druck = weich(tH - 0.08, tH + 0.06, t) * (1 - weich(tH + 0.42, tH + 0.46, t)), los = t - tH - 0.45, feder = (ho > 0 ? 0.8 * Math.exp(-3.4 * ho) * Math.cos(ho * 16) : -0.3) * (1 - druck) + 1.25 * druck + (los > 0 ? -1.1 * Math.exp(-3.2 * los) * Math.cos(los * 18 + 0.4) : 0);
    const sauer = weich(tH - 0.2, tH, t), p = mische3(hock, auf(hopp, v3(misch(0, -0.35, sauer * (1 - weich(t1 - 0.5, t1 - 0.2, t))), misch(1.4, 1.75, sauer), 4)), u); er.zeige({ ...p, gesicht: { augen: 'halb', brauen: 'wuetend', mund: t > tH + 0.44 ? 'wellig' : 'klein', blick: [druck > 0.3 ? -0.3 : 0, druck > 0.3 ? -0.9 : 0], roetung: 0.35 * weich(tK + 0.1, tK + 0.5, t), fleck: 1, tupfer: 0.15, feder, federquer: 0.12 * Math.sin(t * 5) }, kopfopt: { stauch: [1 + 0.07 * druck, 1 - 0.09 * druck], blinzeln: t > tH + 0.6 } }, cam, t);
    const ziel = v3(0, 1.1, 0.6), weit = v3(3.2 * wand, 2.1, 6), k1 = v3(0, 1.62 + 0.34 * (1 - druck), 0.6), greif = weich(tH - 0.4, tH - 0.12, t) * (1 - weich(tH + 0.55, tH + 0.9, t));
    f1.zeige({ ...steht3(S1, v3(-0.44, 0, 0), v3(0.12, 0, 1).normalize(), { blick: weit.clone().lerp(ziel, 1 - such), lehn: 0.1 * (1 - such), kippt: 0.05 * wand * such, hand: { r: v3(-0.72, 0.95, 0.12).lerp(v3(-0.64, 2.0, 0.42), such), l: v3(-0.12, 0.9, 0.1).lerp(k1, greif) }, pol: { ar: v3(-1, -0.2, 0.2), al: v3(0.5, 0.9, 0.2) } }), gesicht: such > 0.5 ? { augen: 'offen', brauen: 'hoch', mund: 'zu', blick: [0.6 * wand, 0] } : t > tK + 0.35 ? FROH : { augen: 'offen', brauen: 'hoch', mund: 'laecheln', blick: [0.3, 0.8] } }, cam, t);
    f2.zeige({ ...steht3(S2, v3(0.45, 0, -0.06), v3(-0.12, 0, 1).normalize(), { blick: v3(-2.4 * wand, 2.0, 6).lerp(ziel, 1 - such), lehn: 0.1 * (1 - such), kippt: -0.05 * wand * such, hand: { l: v3(0.74, 0.92, 0.1).lerp(v3(0.65, 1.9, 0.36), such), r: v3(0.17, 0.9, 0.05) }, pol: { al: v3(1, -0.2, 0.2) } }), gesicht: such > 0.5 ? { augen: 'offen', brauen: 'hoch', mund: 'zu', blick: [-0.6 * wand, 0] } : t > tK + 0.5 ? FROH : { augen: 'offen', brauen: 'hoch', mund: 'laecheln', blick: [-0.3, 0.8] } }, cam, t); o.zeige(t, cam);
  } };
}
// ---------- 6 (Bild 4): ueber den Scheitel gepeilt. Er ist das Lineal ----------
export function lineal(R, plan) {
  const o = brueckenort(R, { phase: -2 }), sc = o.scene, cam = new Kamera(48), t0 = plan.an('Also ist er') - 0.06, tl = plan.an('Also') + 0.22, tL = plan.an('Lineal'), t1 = plan.an('Für die ganze Brücke') - 0.06; o.mond.userData.stelle(0.19, 0.2); o.fokus = v3(0, 0, -0.6);
  const er = kleinen(), f1 = freund(1), pin = pinselwerk(o, 0.85), eimer = farbeimer(o), S = [0.55, -1.05, -2.6, -4.1].map((z, i) => farbstrich([-0.15, 0, z], { b: 1.6, seed: 130 + i })), st = effekt.staub({ ort: [0.05, 0.02, 0], t0: tl, groesse: 0.6, n: 12 }); eimer.position.set(0.52, 0, -1.75); eimer.rotation.y = -0.1; sc.add(er.g, f1.g, pin, eimer, st.g, ...S); o.strahler([-1.8, 4.2, 2.4], [0, 0.2, -0.4], { farbe: 0xffc27a, k: 34, winkel: 0.5, weich: 0.9, weite: 12, schatten: true }); bodennebel(o, [[0, -8, 10, 6], [4, -14, 14, 8]], { k: 0.34 });
  const W = 0.38, B = (t) => v3(0.35, 0.95, 2.4), sprung = steht3(SK, v3(-0.1, 0, -0.5), Z1, { y: 0.12, lehn: 1.05, blick: v3(0.3, 0.6, 3), hand: { l: v3(0.35, 0.9, 0.3), r: v3(-0.35, 0.9, 0.3) } });
  return { scene: sc, look: { ...o.look, line: 0.64, thick: 1.2 }, cam, zeige(t) {
    const s = t - tl, q = t - tL - 0.04; cam.stelle([[t0, [0.42, 1.0, 2.45], [-0.08, 0.2, -0.5], 49], [t1, [0.36, 0.9, 2.12], [-0.08, 0.2, -0.5], 48, 'sanft']], t, { wackeln: 0.003, schlag: 0.5 * stoss(t, tl, 0.35, 9) });
    const N = nachfedern(s), stramm = weich(tL - 0.05, tL + 0.06, t), bb = q > 0 ? 0.05 * Math.exp(-4 * q) * Math.abs(Math.sin(q * 26)) : 0, flach = liegt3({ x: 0.02, z: 0, winkel: W, blick: B(t), beinhoch: Math.max(N.bein, 0.04) }), steif = liegt3({ x: 0.02, z: 0, winkel: W, blick: B(t), arm: 'seit', kopfhoch: 0.04 + bb, beinhoch: 0.05 + bb }), dau = weich(tL + 0.3, tL + 0.5, t), z = 0.006 * Math.sin(t * 30) * Math.exp(-3 * Math.max(0, t - tL - 0.5));
    let p = s < 0 ? mische3(sprung, flach, klemm((t - (tl - 0.3)) / 0.3), klemm((t - (tl - 0.3)) / 0.3) ** 2) : mische3(flach, steif, stramm); p = { ...p, hand: { ...p.hand, l: p.hand.l.clone().lerp(v3(0.43, 0.17 + z, 0.3), dau) } }; p.h = p.h.clone().add(v3(0, bb, 0));
    er.zeige({ ...p, platt: N.platt, gesicht: { augen: t > tL && t < tL + 0.25 ? 'gross' : 'offen', brauen: 'hoch', mund: 'grinsen', fleck: 1, tupfer: 0.18, feder: N.feder + (q > 0 ? 1.0 * Math.exp(-3 * q) * Math.cos(q * 20) : 0), federquer: N.quer + (q > 0 ? 0.6 * Math.exp(-3 * q) * Math.sin(q * 23) : 0) }, kopfopt: { stauch: N.stauch } }, cam, t); er.daumen(p.hand.l, UP, dau * 1.2, v3(-1, 0, 0));
    // peilt mit einem Auge am Pinsel vorbei, schiebt ihn auf und ab
    const pe = weich(tl + 0.1, tl + 0.45, t), auf = 0.05 * Math.sin((t - tl) * 4.2), g = pin.lage(v3(-0.4, 0.98 + auf, -0.98).lerp(v3(-1.0, 0.6, -1.0), 1 - pe), v3(0.03, -1, 0.02), 0), nk = 0.07 * Math.sin((t - tl) * 4.2 + 1);
    f1.zeige({ ...kniet3(S1, v3(-0.62, 0, -1.72), v3(0.22, 0, 1).normalize(), { tief: 0.27, lehn: 0.72 + 0.08 * pe, blick: v3(0.05, 0.6, 1.4), kippt: 0.16 * pe + nk, hand: { l: g, r: v3(-0.95, 0.4, -1.45) }, pol: { al: v3(1, -0.3, 0) } }), gesicht: pe > 0.5 ? { augen: 'offen', augenR: 'zu', brauen: 'skeptisch', mund: t > tL ? 'grinsen' : 'schief' } : FROH }, cam, t); f1.greift(g, pin.achse, 0.95); st.zeige(t, cam); o.zeige(t, cam);
  } };
}
// ---------- 7 (Bild 5): das Grinsen faellt, die Kamera schiesst hoch, die Bruecke nimmt kein Ende ----------
export function ganzebruecke(R, plan) {
  const o = brueckenort(R, { spiegel: [0, 60], phase: 9.5 }), sc = o.scene, cam = new Kamera(58), t0 = plan.an('Für die ganze Brücke') - 0.06, t1 = plan.an('Hält er das durch') - 0.06, tg = plan.an('ganze') - 0.05; o.fokus = v3(1, 0, -2); o.pool.k = 34; o.mond.userData.stelle(0.392, 0.118);
  const er = kleinen(), f1 = freund(1), f2 = freund(2), pin = pinselwerk(o, 0.9), eimer = farbeimer(o); eimer.position.set(1.45, 0, 1.2); o.dunst.children.slice(0, 3).forEach((m) => (m.visible = false));
  const S = [0.55, 2.05, 3.55, 5.05, 6.55].map((z, k) => farbstrich([0, 0, z], { b: 1.9, t: 0.24, seed: 30 + k })); sc.add(er.g, f1.g, f2.g, pin, eimer, ...S); o.spiegelboden(11, 64, { p: [7.9, -0.15, -22], staerke: 0.75, grund: 0.05, pfuetzen: 0.62, w: 320, seed: 8 });
  bodennebel(o, [[0, -7, 13, 8], [9, -3, 13, 8], [6, -17, 18, 11], [1, -30, 20, 14], [10, -36, 24, 16], [5, -58, 30, 24], [9, 4, 12, 7]], { k: 0.36, y: 0.4 });
  return { scene: sc, look: { ...o.look, line: 0.6, bloom: 0.62, thick: 1.1, far: 160 }, cam, zeige(t) {
    const e = tg + 1.35; cam.stelle([[t0, [0.12, 1.32, 1.72], [0.0, 1.14, 0], 42], [tg, [0.1, 1.36, 1.95], [0, 1.14, 0], 42, 'rein'], [tg + 0.42, [-0.5, 4.2, 6.2], [0.7, 0.6, -3.4], 50, 'rein'], [e, [-3.1, 12.6, 16.2], [3.0, 2.7, -17], 58, 'raus'], [t1, [-3.4, 13.4, 17.4], [3.1, 2.7, -17], 58, 'sanft']], t, { wackeln: 0.006 });
    const dreh = weich(tg + 0.05, tg + 0.4, t), a = Math.PI * dreh, d = v3(Math.sin(a), 0, Math.cos(a)), faellt = weich(t0 + 0.22, t0 + 0.42, t), seufz = 0.05 * weich(tg + 0.9, tg + 1.2, t), lin = v3(0, 0, -1), zeig = 0.04 * Math.sin(t * 7);
    er.zeige({ ...steht3(SK, v3(0, 0, 0), d, { ab: seufz, lehn: seufz * 2, blick: dreh > 0 ? v3(0, 1.25, 0).addScaledVector(d, 5) : v3(0.1, 1.32, 3), hand: { l: undefined } }), gesicht: { augen: faellt > 0.5 ? 'weit' : 'offen', brauen: faellt > 0.5 ? 'traurig' : 'hoch', mund: faellt > 0.5 ? 'wellig' : 'grinsen', blick: [0.7 * faellt, 0], fleck: 1, tupfer: 0.18, feder: 0.9 * faellt * (1 - weich(tg + 0.2, tg + 0.7, t)), federquer: 0.12 * Math.sin(t * 5) } }, cam, t);
    const g = pin.lage(v3(0.5, 1.82 + zeig, -0.95), v3(0.12, -0.35, 0.94)); f1.zeige({ ...steht3(S1, v3(0.98, 0, 0.12), v3(-0.18, 0, -1).normalize(), { blick: v3(1.5, 1.4, -30), hand: { l: g, r: v3(1.38, 0.82, 0.1) } }), gesicht: FROH }, cam, t); f1.greift(g, pin.achse, 0.95);
    const j = Math.max(0, Math.sin(t * 7)) * 0.06; f2.zeige({ ...steht3(S2, v3(-0.98, 0, 0.1), v3(0.12, 0, -1).normalize(), { y: j, blick: v3(2, 1.6, -30), hand: { l: v3(-1.45, 1.95 + zeig, -0.2), r: v3(-0.66, 0.82, 0.05) } }), gesicht: FROH }, cam, t); o.zeige(t, cam);
  } };
}
// ---------- 8 (Bild 6): Zeitraffer am Gelaender. Hin, Strich, hoch, immer muerber ----------
export function haelterdurch(R, plan) {
  const ZA = -60, o = brueckenort(R, { phase: -57.5, spiegel: [ZA + 18, 60] }), sc = o.scene, cam = new Kamera(46), t0 = plan.an('Hält er das durch') - 0.06, tw = plan.ende('durch'), t1 = plan.an('Nein') - 0.06; o.fokus = v3(0, 0, ZA + 2);
  const L = [plan.an('er', 4) + 0.02, tw + 0.32, tw + 1.62], M = [0, 0.5, 1], er = kleinen(), f1 = freund(1), pin = pinselwerk(o), S = [-2, -1, 0, 1, 2, 3].map((i) => farbstrich([0, 0, ZA + 0.55 + i * KOERPER], { b: 1.5, seed: 150 + i })); sc.add(er.g, f1.g, pin, ...S);
  const K = L.map((tl, i) => messschritt(0, ZA + (i - 1) * KOERPER, i ? L[i - 1] + 0.3 + 0.1 * i : t0 - 0.35, tl, { muede: M[i], blick: v3(1.6, 0.6, ZA + i * KOERPER + 1.6) })), stb = L.map((tl, i) => effekt.staub({ ort: [0, 0.02, ZA + i * KOERPER], t0: tl, groesse: 0.6, n: 10 })); stb.forEach((s) => sc.add(s.g));
  const tr = tropfen(L.flatMap((tl, i) => spritzer(30 + i, 14, (q, u) => ({ t0: tl + 0.1 + u * 0.22, p: [0.75 - 1.5 * u, 0.05, ZA + 0.55 + i * KOERPER], v: [-1.2 * q() + 0.3, 0.7 + 1.3 * q(), 1.2 * q() - 0.5], r: 0.009 + 0.012 * q() * q() })))); sc.add(tr); bodennebel(o, [[4, ZA + 2, 8, 5], [6, ZA - 2, 9, 6]], { k: 0.25 });
  return { scene: sc, look: { ...o.look, line: 0.62, thick: 1.15, bloom: 0.6 }, cam, zeige(t) {
    const z = spur([[t0, ZA - 1.35], [L[0] + 0.1, ZA - 0.55], [L[1] + 0.05, ZA + KOERPER - 0.55], [L[2] + 0.1, ZA + 2 * KOERPER - 0.5], [t1, ZA + 2 * KOERPER - 0.3]], t), v = klemm((t - t0) / (t1 - t0)); cam.stelle([[t0, [3.75, 1.12, z + 0.42], [0, 0.62, z + 0.32], 47]], t, { wackeln: 0.004, schlag: 0.2 * L.reduce((a, tl) => a + stoss(t, tl, 0.3, 9), 0) });
    const m = klemm((t - t0) / (L[2] + 0.6 - t0)); o.mond.userData.stelle(-Math.PI / 2 + misch(0.2, -0.13, m), 0.125 + 0.1 * Math.sin(Math.PI * (0.12 + 0.7 * m)));
    const i = t < L[0] ? 0 : t < K[1][0][0] ? 0 : t < L[1] ? 1 : t < K[2][0][0] ? 1 : 2, s = t - L[i], N = nachfedern(s, 1 - 0.3 * M[i]); let p = s < 0 ? spur3(K[i], t) : liegt3({ x: 0, z: ZA + i * KOERPER, blick: v3(1.6 + 0.6 * M[i], 0.5, ZA + i * KOERPER + 1.6), beinhoch: N.bein, wange: 0 }), dau = 0;
    if (i === 2 && s > 0.3) { dau = weich(L[2] + 0.5, L[2] + 0.95, t); const zi = 0.012 * Math.sin(t * 38) + 0.01 * Math.sin(t * 23), ho = v3(-0.12 + zi, 0.3 + 0.012 * Math.sin(t * 31), ZA + 3 + 0.62 + zi); p = { ...p, hand: { ...p.hand, r: p.hand.r.clone().lerp(ho, dau) }, finger: dau > 0.05 && p.finger ? { l: p.finger.l } : p.finger }; }
    er.zeige({ ...p, platt: N.platt, gesicht: { augen: ['offen', 'halb', 'muede'][i], brauen: ['hoch', 'traurig', 'traurig'][i], mund: ['grinsen', 'wellig', dau > 0.6 ? 'laecheln' : 'offen'][i], fleck: 1, tupfer: 0.2 + 0.35 * i * (s > -0.4 ? 1 : 0.6) + 0.1, feder: N.feder, federquer: N.quer }, kopfopt: { stauch: N.stauch, schweiss: 0.4 + 0.3 * i } }, cam, t); er.daumen(p.hand.r, v3(0.12 * Math.sin(t * 30), 1, 0), dau * 1.6, v3(0, 0, -1));
    S.forEach((q, k) => { if (k < 2) q.userData.setze(1); else if (k - 2 !== i) q.userData.setze(k - 2 < i ? 1 : 0); }); const fz = spur([[t0, ZA + 0.1], ...L.flatMap((tl, j) => [[tl + 0.02, ZA + 0.35 + j * KOERPER], [tl + 0.4, ZA + 0.35 + j * KOERPER]])], t);
    malt(f1, pin, S[2 + i], t, L[i] + 0.1, 0.22 + 0.06 * i, v3(-1.12, 0, fz), v3(1, 0, 0.1).normalize(), cam, { achse: v3(-0.55, 0.75, 0.05), rueck: v3(-0.25, 0, i < 2 ? -0.2 : -0.45), hand: 'r', blick: v3(0.2, 0.3, fz - 0.2) }); stb.forEach((q) => q.zeige(t, cam)); tr.userData.zeige(t); o.zeige(t, cam);
  } };
}
export const einstellungen2 = [
  { id: 'e04', ab: (plan) => plan.an('Studenten messen') - 0.06, bau: studenten },
  { id: 'e05', ab: (plan) => plan.an('Er ist der Kleinste') - 0.06, bau: kleinste },
  { id: 'e06', ab: (plan) => plan.an('Also ist er') - 0.06, bau: lineal },
  { id: 'e07', ab: (plan) => plan.an('Für die ganze Brücke') - 0.06, bau: ganzebruecke },
  { id: 'e08', ab: (plan) => plan.an('Hält er das durch') - 0.06, bau: haelterdurch },
];
