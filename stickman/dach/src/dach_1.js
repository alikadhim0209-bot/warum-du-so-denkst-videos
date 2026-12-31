// Folge "dach", Nr. 1 bis 4: Herausschuss, Platz, reihum, Fenster zu.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss, zitter } from './folge.js';
import { Koerper, LOOKS3, haltung, steht3, v3, UP, dachort, uni, stadt, Auto, Fluegel, muetze, Taube, Papiere, Bau, menge, zustand, zeiten, setzeDinge, frageschild, fotoapparat, scheine, flug, bahn, bahnV, puls, BODEN, GRUND, FENSTER } from './dach_hilfe.js';
const V = THREE.Vector3;

// ---------- Nr. 1 (und Nr. 24): Dekan schiesst aus dem Fenster, Kamera zieht zurueck und hoch ----------
// Beide Bahnen haengen nur an u = Sekunden seit Bild 0. Ende der Fahrt bei u = 3,1
export const HERAUSFAHRT = (u) => [[0, [4.55, 4.05, 3.3], [-0.6, 1.22, -0.3], 58], [0.7, [4.6, 4.4, 3.75], [-0.62, 1.2, -0.28], 57], [1.7, [4.75, 6.5, 5.5], [-0.72, 0.75, -0.4], 55], [2.7, [4.8, 9.0, 6.5], [-0.78, 0.1, -0.7], 54], [3.1, [4.8, 9.4, 6.6], [-0.78, 0.0, -0.72], 54]];
// Dekan: Arme hoch (u = 0), greift ans Fensterbrett und starrt, reisst bei u = 2,6 die Arme noch einmal hoch
export function HERAUSSPIEL(s, u) {
  const z = zitter(u, 2, 2.2) * 0.05, raus = bahn([[-0.4, 0.1], [0, 0.8], [0.3, 1.02], [0.9, 0.85], [1.4, 0.5], [2.35, 0.42], [2.62, 0.95], [3.1, 0.9]], u), lehn = bahn([[-0.4, 0.1], [0, 0.45], [0.4, 0.5], [1.4, 0.78], [2.35, 0.85], [2.62, 0.4], [3.1, 0.45]], u), hoch = bahn([[-0.4, 0.75], [0, 0.98], [0.9, 0.9], [1.4, 0.62], [2.35, 0.6], [2.62, 0.95], [3.1, 0.93]], u);
  const l = bahnV([[-0.4, [-2.4, 2.0, -0.6]], [0, [-0.95, 3.4, -0.82]], [0.35, [-0.75, 3.5, -0.98]], [0.8, [-1.0, 3.25, -0.7]], [1.35, [-2.42, 0.62, -0.6]], [2.3, [-2.42, 0.62, -0.6]], [2.62, [-1.0, 3.35, -0.9]], [3.1, [-1.05, 3.3, -0.8]]], u), r = bahnV([[-0.4, [-2.4, 2.0, 0.6]], [0, [-1.25, 3.15, 0.8]], [0.35, [-1.1, 3.3, 0.98]], [0.8, [-1.3, 3.05, 0.75]], [1.42, [-2.42, 0.62, 0.6]], [2.36, [-2.42, 0.62, 0.6]], [2.66, [-1.75, 2.95, 1.12]], [3.1, [-1.8, 2.88, 1.05]]], u), oben = klemm((l.y - 0.62) / 1.6); l.y += z * oben; r.y -= z * oben;
  return { raus, lehn, hoch, hand: { l, r }, oben };
}
// optionen: zeit(t) Sekunde der Fahrt, spiel(t) Sekunde des Dekans, papier(t) Sekunden seit dem Wurf (<= 0: keine Blaetter), gesicht(t), muetze false = nicht auf dem Dach
export function herausschuss(R, plan, S, { zeit = (t) => t - S.ab, spiel = zeit, papier = (t) => 0.5 + t - S.ab, gesicht, muetze: mitMuetze = true, taube = false } = {}) {
  const o = dachort(R, { sonne: [9, 11, 8], fokus: [-1.0, 0, 0], schatten: 9 }), cam = new Kamera(54), sc = o.scene; uni(o); stadt(o, { vorn: false }); const a = new Auto(o), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), m = muetze(o, 0.25), tb = new Taube(o, 1.2), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.6, 0.65, 0.45] }), P = new Papiere(o, 9, { gr: 1.1 }), P2 = new Papiere(o, 6, { gr: 1.05, seed: 21 }), P3 = new Papiere(o, 4, { gr: 1.0, seed: 33 }); sc.add(d.g);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const u = zeit(t), w = spiel(t), pu = papier(t), Z = zustand(t, plan), s = d.s; a.zeige(Z); F.zeige(1 - 0.06 * Math.max(0, stoss(w, 0, 0.6, 3))); G.zeige(0); setzeDinge(Z, { auto: a, m: mitMuetze ? m : null, taube: taube ? tb : null }); if (!mitMuetze) m.visible = false; if (!taube) tb.zeige({}); flug(cam, HERAUSFAHRT(u), u, { wackeln: 0.008, rollen: 0.02, ruheAus: true });
    const Q = HERAUSSPIEL(s, w), H = haltung(s, { h: v3(FENSTER.dekan.x - 0.35 + Q.raus, FENSTER.dekan.y0 + Q.hoch, 0.05), ax: v3(Math.sin(Q.lehn), Math.cos(Q.lehn), 0), vorn: v3(1, 0, 0.12), hand: Q.hand, blick: v3(0.1, 1.2, 0.5).lerp(cam.position, 0.42), pol: { al: v3(-0.4, 0.2, -1), ar: v3(-0.4, 0.2, 1) }, fuss: { l: v3(-3.6, BODEN + 0.3, -0.15), r: v3(-3.6, BODEN + 0.3, 0.2) }, kopfvor: 0.06, kippt: 0.05 * Math.sin(w * 5) }), auf = Q.oben > 0.4;
    d.zeige({ ...H, gesicht: gesicht?.(t) || { augen: 'weit', brauen: 'keine', maul: misch(0.45, 1, Q.oben) - 0.08 * Math.abs(Math.sin(w * 9)), froh: 0 }, kopfopt: { wind: 0.45 * Q.oben, stauch: [1 - 0.04 * stoss(w, 2.62, 0.5, 4), 1 + 0.06 * stoss(w, 2.62, 0.5, 4)] }, finger: auf ? { l: v3(-0.1, 1, -0.25), r: v3(-0.1, 1, 0.25) } : { l: v3(1, -0.3, -0.1), r: v3(1, -0.3, 0.1) }, handnormale: auf ? { l: v3(1, 0.1, 0.5), r: v3(1, 0.1, 0.5) } : { l: UP.clone(), r: UP.clone() }, ohnefleck: true }, cam, t);
    const C = cam.position, M = [[C, H.kopf.clone().add(v3(0, 0.1, 0)), 0.62], [C, H.hand.l, 0.42], [C, H.hand.r, 0.42], [C, a.punkt([0.76, 1.1, -0.77]), 0.8]]; P.zeige([-2.2, 0.7, 1.3], pu, M); P2.zeige([-2.3, 0.9, -1.5], pu, M); P3.zeige([-0.9, -0.55, 1.6], pu, M); o.zeige(t, cam);
  } };
}


// Figur auf dem Platz (Boden y = GRUND): p [x, z], d Blickrichtung des Koerpers
const unten = (k, p, d, o) => steht3(k.s, v3(p[0], 0, p[1]), d.clone().setY(0).normalize(), { y: GRUND + 0.06, ...o });
const OHNEHUT = { ...LOOKS3.herr, nachKopf: LOOKS3.dame.nachKopf };
// Filzhut als Ding, Ursprung = Mitte der Krempe
export function filzhutding(o, r = 0.3) { const B = new Bau(o.W); B.rohr('farbe', r * 1.42, r * 1.42, 0.03, [0, 0, 0], { c: 0x6a4a30, n: 30 }); B.rohr('farbe', r * 1.0, r * 0.82, r * 0.78, [0, r * 0.39, 0], { c: 0x8a6440, n: 26 }); B.rohr('farbe', r * 1.02, r * 0.99, r * 0.2, [0, r * 0.13, 0], { c: 0x3a2818, n: 26 }); const g = B.fertig(); o.dazu(g); return g; }
const licht = { licht: 'dach', sonne: [0.45, 0.7, 0.5] };

// ---------- Nr. 2: Koepfe kippen in den Nacken, dann steil hinauf zum Auto ----------
export function platz(R, plan, S) {
  const o = dachort(R, { sonne: [8, 13, 11], fokus: [0, 0, 5], schatten: 16, dunst: [30, 160] }), cam = new Kamera(50), sc = o.scene; uni(o); stadt(o, { hinten: false, leute: 0 }); { const B = new Bau(o.W); menge(B, { n: 34, seed: 5, mitte: [6.8, 14.2], r0: 0, r1: 3.6, von: 0, bis: 6.28, streck: 1.2 }); menge(B, { n: 26, seed: 9, mitte: [4.6, 7.2], r0: 0, r1: 1.9, von: 0, bis: 6.28, streck: 2.2 }); o.dazu(B.fertig()); } const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), m = muetze(o), tb = new Taube(o, 1.9), hut = filzhutding(o, 0.29);
  const L = [['dame', 1.7, 14.1, 0.1], ['herr', -0.45, 12.35, 0.0], ['polizist', 0.95, 13.0, 0.26], ['oma', 0.55, 11.55, 0.36]].map(([n, x, z, v]) => { const k = new Koerper(n === 'herr' ? OHNEHUT : LOOKS3[n], licht); sc.add(k.g); return { k, n, x, z, v }; });
  return { scene: sc, look: { ...o.look, vig: 0.3 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), u = t - S.ab, D = S.bis - S.ab; a.zeige(Z); F.zeige(1); G.zeige(0); setzeDinge(Z, { auto: a, m, taube: tb });
    flug(cam, [[0, [-3.9, -20.75, 12.0], [0.4, -20.45, 12.65], 52], [0.36, [-3.9, -20.6, 11.95], [0.42, -20.15, 12.3], 52], [0.72, [-3.5, -17.0, 11.8], [0.2, -8.5, 4.4], 52], [1.02, [-3.1, -12.0, 11.2], [0.05, -0.9, 0.7], 46], [1.6, [-2.8, -7.0, 10.0], [0.05, 0.1, 0.4], 44], [D, [-2.5, -4.4, 9.2], [0.05, 0.4, 0.2], 42]], u, { wackeln: 0.008, ruheAus: true });
    for (const { k, n, x, z, v } of L) { const kipp = weich(0.03 + 0.35 * v, 0.28 + 0.35 * v, u), nach = stoss(u, 0.28 + 0.35 * v, 0.5, 3), e = v3(-0.5, 0, -0.5).normalize(), b = v3(x - 1.5, -20.7, z - 0.9).lerp(v3(x - 1.6, -16.6, z - 1.6), kipp + 0.1 * nach), hd = (q, h, w) => v3(x, GRUND, z).add(v3(e.z, 0, -e.x).multiplyScalar(q)).addScaledVector(e, w).setY(GRUND + h), zeig = n === 'polizist' ? weich(0.45, 0.65, u) : 0, H = unten(k, [x, z], e, { lehn: -0.16 * kipp - 0.05 * nach, blick: b, kopfab: 0.02 * kipp, hand: n === 'dame' ? { l: hd(0.2, misch(0.95, 1.22, kipp), 0.34), r: hd(-0.42, misch(0.8, 1.2, kipp), 0.25) } : n === 'herr' ? { l: hd(0.42, 0.75, 0.1), r: hd(-0.42, misch(0.75, 1.55, weich(0.5, 0.75, u)), -0.1) } : n === 'oma' ? { l: hd(0.3, 0.85, 0.2), r: hd(-0.34, misch(0.7, 1.35, kipp), 0.3) } : { l: hd(0.4, 0.8, 0.12), r: hd(-0.35, misch(0.8, 1.75, zeig), 0.42) } });
      k.zeige({ ...H, boden: GRUND + 0.06, ...(zeig > 0.3 ? { zeig: { r: v3(-0.35, 0.8, -0.35) }, handnormale: { r: v3(-0.5, 0, 0.5) } } : {}), gesicht: kipp < 0.45 ? { augen: 'offen', brauen: 'normal', mund: 'zu' } : { augen: 'weit', brauen: 'keine', maul: 0.45 + 0.35 * kipp + 0.1 * nach, froh: 0 } }, cam, t);
      if (n === 'herr') { const f = Math.max(0, u - 0.27), K = H.kopf.clone(), hi = v3(0.4, 0, 0.5).normalize(), sitz = K.clone().addScaledVector(UP, 0.21).addScaledVector(hi, 0.15 * kipp); hut.position.copy(sitz).addScaledVector(hi, 0.75 * f).add(v3(0, f > 0 ? 0.55 * f - 4.2 * f * f : 0, 0)); hut.position.y = Math.max(GRUND + 0.12, hut.position.y); hut.rotation.set(0.55 * kipp + f * 3.4, 0.4, -0.45 * kipp - f * 1.5); if (hut.position.y <= GRUND + 0.13) hut.rotation.set(Math.PI, 0.4, 0); } }
    o.zeige(t, cam);
  } };
}

// ---------- Nr. 3: jeder zeigt auf den anderen, die Reporterin springt dazwischen ----------
export function reihum(R, plan, S) {
  const o = dachort(R, { sonne: [7, 13, 11], fokus: [0, 0, 11], schatten: 8, dunst: [20, 120] }), cam = new Kamera(46), sc = o.scene; uni(o); stadt(o, { hinten: false, leute: 0 }); const k = {}, fo = fotoapparat(o, 1.0), bl = scheine([[0, 0, 0, 0.75]], { farbe: 0xfff6d8, k: 0.8 }); for (const n of ['polizist', 'herr', 'dame', 'reporterin']) { k[n] = new Koerper(LOOKS3[n], licht); sc.add(k[n].g); } o.dazu(bl);
  const w1 = plan.an('Wer war das?'), w2 = plan.an('war das?'), w3 = plan.an('das?'), spr = plan.ende('Wer war das?') + 0.02, Y = GRUND + 0.06;
  return { scene: sc, look: { ...o.look, vig: 0.32 }, cam, zeige(t) {
    const u = t - S.ab, D = S.bis - S.ab; flug(cam, [[0, [-1.15, -20.62, 14.8], [-0.76, -20.66, 10.6], 45], [0.8, [0.6, -20.6, 14.75], [0.55, -20.66, 10.6], 45], [D, [1.0, -20.6, 14.5], [0.57, -20.66, 10.7], 46]], u, { wackeln: 0.006 });
    // x-Platz, Beginn des Zeigens, Ziel; Polizist zeigt am Ende auf sich selbst und erschrickt
    const X = { polizist: -1.22, herr: 0.02, dame: 1.24 }, an = { polizist: w1 - 0.02, herr: w2 + 0.02, dame: w3 + 0.0 }, zu = { polizist: 1, herr: 1, dame: -1 };
    for (const n of ['polizist', 'herr', 'dame']) { const q = k[n], x = X[n], z = 10.7 - (n === 'herr' ? 0.12 : 0), v = zu[n], an1 = an[n], f = weich(an1 - 0.1, an1 + 0.14, t), nach = stoss(t, an1 + 0.13, 0.4, 5), selbst = n === 'polizist' ? weich(spr + 0.12, spr + 0.36, t) : 0, weg = (1 - f) * weich(an1 - 0.3, an1 - 0.1, t), nein = Math.sin((t - an1) * 15) * weich(an1 + 0.05, an1 + 0.2, t) * (1 - selbst), d = v3(0.22 * v * f, 0, 1).normalize(), arm = v > 0 ? 'l' : 'r', and = v > 0 ? 'r' : 'l', P = (a, h, c) => v3(x + a, Y + h, z + c);
      const zeigt = P(v * (0.56 + 0.04 * nach - 0.14 * weg), (n === 'dame' ? 1.12 : 0.98) + 0.03 * nach, n === 'dame' ? 0.46 : 0.3), ruhe = P(v * 0.38, 0.74, 0.16), brust = P(0.1, 0.82, 0.42), H = unten(q, [x, z], d, { lehn: 0.02 + 0.07 * f * Math.abs(nach) - 0.1 * selbst, blick: v3(x + v * (1.5 * f) + 0.75 * nein, Y + 1.35, z + 2.2), kippt: 0.06 * nein, hand: { [arm]: ruhe.clone().lerp(zeigt, f).lerp(brust, selbst), [and]: P(-v * (0.4 + 0.04 * f), 0.74 + 0.5 * (n === 'dame' ? f : 0.25 * f), 0.18 + 0.12 * f) } });
      const zr = v3(v, 0.08, 0.1).lerp(v3(-0.8, 0.2, -0.5), selbst).normalize(); q.zeige({ ...H, boden: Y, ...(f > 0.25 ? { zeig: { [arm]: zr }, handnormale: { [arm]: UP.clone() } } : {}), gesicht: n === 'herr' && t > spr + 0.12 ? { augen: 'weit', brauen: 'hoch', mund: 'schief', blick: [0.7, 0] } : selbst > 0.6 ? { augen: 'weit', brauen: 'keine', maul: 0.5, froh: 0, blick: [0.2, 0.7] } : f < 0.4 ? { augen: 'gross', brauen: 'hoch', mund: 'o', blick: [v < 0 ? 0.6 : -0.6, 0] } : { augen: 'offen', brauen: 'wuetend', mund: 'offen', sprechen: 0.4 + 0.35 * Math.sin(t * 21 + x * 3) } }, cam, t); }
    // Reporterin springt von rechts unten herein, Kamera am Auge, Blitz
    const r = k.reporterin, h = weich(spr - 0.02, spr + 0.3, t), sp = Math.max(0, Math.sin(Math.PI * klemm((t - spr + 0.02) / 0.42))), lan = stoss(t, spr + 0.4, 0.4, 4), rx = misch(2.9, 0.66, h), rz = 11.9, d = v3(misch(-0.9, -0.12, h), 0, 1).normalize(), ry = 0.22 * sp + (h < 0.02 ? -4 : 0), kn = v3(rx - 0.02, Y + ry + 0.98 + 0.02 * lan, rz + 0.36), H = unten(r, [rx, rz], d, { y: Y + ry, ab: 0.006 * Math.max(0, lan), lehn: 0.05, blick: v3(0.7, -20.55, 16), hand: { l: kn.clone().add(v3(0.19, -0.04, 0)), r: kn.clone().add(v3(-0.18, -0.03, 0)) } });
    r.zeige({ ...H, boden: Y, gesicht: t < spr + 0.42 ? { augen: 'strahlend', maul: 0.6, froh: 1 } : { augen: 'gross', brauen: 'hoch', maul: 0.45, froh: 1 }, kopfopt: { wind: 0.3 * (1 - h) } }, cam, t); fo.position.copy(kn); fo.rotation.set(0.05 * lan, 0.05, 0.03 * lan); const bz = spr + 0.5, bk = t < bz ? 0 : Math.exp(-(t - bz) * 9); bl.visible = bk > 0.03; bl.position.copy(kn).add(v3(0.2, 0.26, 0.12)); bl.scale.setScalar(Math.max(0.01, bk)); o.zeige(t, cam);
  } };
}

// ---------- Nr. 4: streng, Handflaechen offen, Fenster knallt zu, Taube hupt, ein Auge im Spalt ----------
export function fensterzu(R, plan, S) {
  const o = dachort(R, { sonne: [9, 12, 7], fokus: [-1.4, 0, 0], schatten: 7 }), cam = new Kamera(50), sc = o.scene; uni(o, { fassade: false }); stadt(o, { vorn: true, hinten: true, leute: 40 }); const a = new Auto(o, { schrift: false }), F = new Fluegel(o, 'dekan'), m = muetze(o), tb = new Taube(o, 1.35), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.6, 0.65, 0.45] }); sc.add(d.g); for (const [g] of F.f) for (const c of g.children) if (c.isMesh && c.material.transparent) { (F.glas ??= []).push(c.material); c.renderOrder = 6; }
  // Geschlossen spiegelt die Scheibe undurchsichtig (sonst schimmern Tuschelinien des Zimmers durch)
  const dicht = F.f.map(([g, v]) => { const B = new Bau(o.W), FD = FENSTER.dekan, b = FD.z - 0.16, hh = FD.y1 - FD.y0; for (const [y, h] of [[-0.19 * hh, hh * 0.62 - 0.12], [0.31 * hh, hh * 0.38 - 0.12]]) { B.kasten('farbe', [0.012, h, b], [0, y, -v * (FD.z / 2)], { c: 0xc4e6fa }); } for (const [q, d] of [[-0.12, 0.09], [0.04, 0.035]]) B.profil('farbe', [[q - 0.16, -0.34], [q - 0.16 + d, -0.34], [q + 0.1 + d, 0.2], [q + 0.1, 0.2]], 0.002, { p: [0.008, -0.34, -v * (FD.z / 2)], r: [0, Math.PI / 2, 0], c: 0xeefaff }); const m = B.fertig(); g.add(m); return m; });
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), T = zeiten(plan), s = d.s, zu = T.zu, knall = stoss(t, zu, 0.5, 6), u = t - S.ab, D = S.bis - S.ab, greif = weich(zu - 0.85, zu - 0.5, t), zieh = weich(zu - 0.36, zu, t) ** 1.6, spalt = Z.fenster.dekan; a.zeige(Z); setzeDinge(Z, { auto: a, m, taube: tb, dreh: 0.35 });
    const auf = t < zu ? 0.7 * (1 - zieh) : 0; F.zeige(auf); if (t >= zu) { F.f[0][0].rotation.y = 1.3 * spalt / 0.16 + 0.03 * Math.abs(knall); F.f[1][0].rotation.y = -0.03 * Math.abs(knall); } for (const g of F.glas) g.opacity = 0.24; for (const m of dicht) m.visible = t >= zu - 0.02;
    flug(cam, [[0, [2.0, 2.75, 2.55], [-2.2, 1.36, 0.02], 43], [zu - S.ab, [1.5, 2.55, 2.75], [-2.2, 1.4, 0.05], 41], [D, [0.62, 2.3, 2.75], [-2.15, 1.46, -0.22], 38]], u, { wackeln: 0.006, schlag: knall * 0.5 });
    // Kanten der Fluegel, an denen er zieht
    const FD = FENSTER.dekan, kante = (v) => { const w = FD.z - 0.05, g = auf * 2.3; return v3(FD.x + 0.06 + w * Math.sin(g), 1.2 - 0.25 * weich(zu, zu + 0.2, t), v * FD.z - v * w * Math.cos(g)); }, nein = Math.sin((t - S.ab) * 5.6) * (1 - greif) * weich(S.ab, S.ab + 0.2, t), takt = zitter(t, 3, 1.6), hinten = weich(zu - 0.3, zu, t), hupt = Z.hupen[0], schub = weich(zu + 0.26, zu + 0.5, t), zuck = t > hupt ? Math.exp(-(t - hupt) * 5) * weich(hupt, hupt + 0.05, t) : 0, h = v3(misch(misch(-2.78, -3.25, hinten), -2.93 - 0.13 * zuck, schub), misch(misch(0.74, 0.6, hinten), 0.42 + 0.05 * zuck, schub), misch(0, -0.42, weich(zu + 0.05, zu + 0.3, t))), offenL = v3(-1.95, 1.4 + 0.05 * takt, -0.82), offenR = v3(-1.95, 1.36 - 0.05 * takt, 0.86);
    const blick = v3(-0.2, 1.2, 2.4).lerp(cam.position, 0.55).add(v3(0, 0, 0)), H = haltung(s, { h, ax: v3(misch(0.28 + 0.03 * Math.sin(t * 3), misch(0.12, 0.32 - 0.12 * zuck, schub), hinten), 1, 0).normalize(), vorn: v3(1, 0, 0.18), blick: t < zu + 0.2 ? v3(-0.2, misch(0.4, 1.4, greif), 1.6 + 2.2 * nein).lerp(cam.position, 0.35) : blick, kippt: 0.05 * nein - 0.1 * zuck, kopfvor: 0.05, hand: { l: offenL.lerp(kante(-1), greif).lerp(v3(-3.0, 0.5, -0.6), weich(zu - 0.05, zu + 0.05, t)), r: offenR.lerp(kante(1), greif).lerp(v3(-3.0, 0.5, 0.35), weich(zu - 0.05, zu + 0.05, t)) }, pol: { al: v3(-0.2, -1, -0.6), ar: v3(-0.2, -1, 0.6) }, fuss: { l: v3(-3.6, BODEN + 0.2, -0.15), r: v3(-3.6, BODEN + 0.2, 0.15) } });
    d.zeige({ ...H, gesicht: t < zu - 0.45 ? { augen: 'halb', brauen: 'wuetend', mund: 'offen', sprechen: 0.35 + 0.35 * Math.sin(t * 20) } : t < zu + 0.15 ? { augen: 'zu', brauen: 'wuetend', mund: 'zaehne' } : t < hupt + 0.02 ? { augen: 'wuetend', brauen: 'wuetend', mund: 'zu', blick: [0.35 * Math.sin((t - zu) * 9), 0] } : t < hupt + 0.2 ? { augen: 'zu', brauen: 'hoch', mund: 'zaehne' } : { augen: 'weit', brauen: 'keine', mund: 'wellig', blick: [0.75, 0.05] }, finger: greif < 0.5 ? { l: v3(0.35, 0.8, -0.5), r: v3(0.35, 0.8, 0.5) } : {}, handnormale: { l: v3(0.8, 0.2, 0.4), r: v3(0.8, 0.2, 0.4) }, ...(greif >= 0.5 ? { griff: { l: UP.clone(), r: UP.clone() }, stange: 0.04 } : {}), ohnefleck: true }, cam, t);
    o.zeige(t, cam);
  } };
}
const an = (w) => (plan) => plan.an(w) - 0.08;
export const TEIL1 = [
  { id: 'n01', ab: () => 0, bau: herausschuss, ueber: (c, t) => frageschild(c, t) },
  { id: 'n02', ab: an('Auf dem Dach'), bau: platz },
  { id: 'n03', ab: an('Wer war das?'), bau: reihum },
  { id: 'n04', ab: an('Niemand weiß es'), bau: fensterzu },
];
