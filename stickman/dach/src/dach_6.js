// Folge "dach", Einstellungen 20 bis 24: 20 kiste, 21 ausderkiste, 22 champagner, 23 glueckwunsch (Lage aus dach_4.js), 24 draussen (Fahrt aus dach_1.js).
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss, zitter } from './folge.js';
import { rng } from './engine.js';
import { Koerper, LOOKS3, haltung, steht3, kniet3, mische3, v3, UP, scheine, kegel, Bau, muetze, zeiten, zustand, dachort, uni, stadt, Auto, Fluegel, Papiere, flug, FENSTER, BODEN } from './dach_hilfe.js';
import { innenort, zimmer, flur, Tuer, kiste, KISTE, KIS, Tuch, flasche, kissen, feder, gleite, puls } from './dach_innen.js';
import { turmbild } from './dach_4.js';
import { HERAUSFAHRT, HERAUSSPIEL } from './dach_1.js';
const V = THREE.Vector3;

// ---------- 20: Nur eine Kiste ----------
export function kistenbild(R, plan, S) {
  const T = zeiten(plan), o = innenort(R, { nacht: true, sonne: [1.2, 6, -7], farbe: 0xffd2a0, kraft: 0.85, hemi: 1.15, fokus: [0, 0, -3] }), cam = new Kamera(56); zimmer(o, { nacht: true, vorn: true, lampe: true }); flur(o, { lx: KISTE[0], lampe: 0.75, treppe: false, rueck: false }); new Tuer(o).zeige(-1.95); const k = kiste(o), tu = new Tuch(o), a = new Koerper(LOOKS3.student, { licht: 'innen', sonne: [-0.5, 0.7, -0.5] }), b = new Koerper(LOOKS3.mitbewohner, { licht: 'innen', sonne: [-0.5, 0.7, -0.5] }), kg = kegel([KISTE[0], 2.42, -3.05], [KISTE[0], 0.02, -2.95], 0.95, { farbe: 0xffe0a0, k: 0.5, r0: 0.16 }); o.scene.add(a.g, b.g); o.dazu(kg);
  const st = scheine(Array.from({ length: 24 }, (_, i) => [KISTE[0] + (((i * 37) % 100) / 100 - 0.5) * 1.1, 0.5 + ((i * 53) % 100) / 60, -3 + (((i * 29) % 100) / 100 - 0.5) * 0.9, 0.018]), { farbe: 0xffe8b0, k: 0.6 }); o.dazu(st);
  const kk = kissen(o, { c2: 0x3f8fd8 }); kk.position.set(0.62, 0.1, -4.35); kk.rotation.set(-1.5, 0, 0.5); const fe = [[0.1, -4.5, 0.4], [-0.35, -4.15, 2.1], [0.95, -3.95, 1.1], [-0.7, -4.45, 3.3], [0.25, -4.0, 5]].map(([x, z, r]) => { const f = feder(o, 0.9); f.position.set(x, 0.035, z); f.rotation.set(-1.5, 0, r); return f; }), fl = feder(o, 0.8);
  { const B = new Bau(o.W); B.kasten('farbe', [6, 0.04, 2.4], [0, -0.022, -6.52], { c: 0x7a4426 }); o.dazu(B.fertig()); } // Boden bis unter die Kamera
  const TIPP = [T.kiste + 0.36, T.kiste + 0.72, T.kiste + 1.12];
  return { scene: o.scene, look: { ...o.look, vig: 0.5 }, cam, zeige(t) {
    const tip = Math.max(...TIPP.map((q) => weich(q - 0.18, q, t) * (1 - weich(q + 0.03, q + 0.2, t)))), ruck = TIPP.reduce((m, q) => m + stoss(t, q, 0.3, 6), 0);
    gleite(cam, S, t, [[-0.1, 1.75, -7.05], [-0.21, 0.62, -2.9], 56], [[-0.32, 0.85, -7.0], [-0.225, 0.66, -2.9], 57], { wackeln: 0.005 });
    k.position.set(KISTE[0] - 0.012 * ruck, 0, KISTE[2]); k.rotation.z = 0.02 * ruck; k.scale.set(1.04, 1.36, 1); tu.zeige([KISTE[0] - 0.014 * ruck, 0, KISTE[2]], t, { b: KIS.b * 1.04 + 0.03, h: KIS.h * 1.36 + 0.02, ab: 0.24 + 0.004 * Math.sin(t * 4), welle: 0.06 * Math.abs(ruck) });
    // Mitbewohner stupst mit der Schuhspitze, Student haelt sich an seinen Schultern fest
    const sb = b.s, PB = v3(0.2, 0, -2.98), db = v3(-0.8, 0, -0.6).normalize(), Hb = steht3(sb, PB, db, { lehn: -0.06 - 0.12 * tip, breit: 0.14, hand: { l: v3(0.3, 0.62 + 0.1 * tip, -3.42), r: v3(-0.18, 0.72 + 0.12 * tip, -2.72) }, blick: v3(KISTE[0] + 0.25, 0.7, -4.0), kippt: 0.1 * Math.sin(t * 3) }); const fr = Hb.fuss.r; fr.lerp(v3(KISTE[0] + KIS.b / 2 + 0.12, 0.17, -3.02), tip); fr.y += 0.05 * Math.sin(Math.PI * tip);
    b.zeige({ ...Hb, gesicht: { augen: ruck * ruck > 0.02 ? 'zu' : 'offen', brauen: 'skeptisch', mund: 'schief' }, finger: { l: v3(-0.3, 0.2, -1), r: v3(-0.3, 0.2, 1) }, handnormale: { l: UP.clone(), r: UP.clone() } }, cam, t);
    const PA = v3(0.68, 0, -2.68), da = v3(-0.72, 0, -0.7).normalize(), zuck = Math.abs(ruck) * 0.05, Ha = steht3(a.s, PA, da, { lehn: 0.1 - 0.12 * tip, breit: 0.15, hand: { l: v3(0.4, 0.92, -3.08), r: v3(0.12, 0.94, -2.64) }, blick: v3(KISTE[0] + 0.3, 0.8, -4.2), kippt: -0.1 + 0.05 * Math.sin(t * 2.2) }); Ha.kopf.y += zuck + 0.006 * Math.sin(t * 40);
    a.zeige({ ...Ha, gesicht: { augen: 'weit', brauen: 'traurig', mund: tip > 0.5 ? 'zaehne' : 'wellig' }, kopfopt: { schweiss: 1 }, finger: { l: v3(-1, -0.2, 0), r: v3(-1, -0.2, 0) }, handnormale: { l: UP.clone(), r: UP.clone() } }, cam, t);
    fe.forEach((f, i) => { f.position.y = 0.035 + 0.02 * Math.max(0, Math.sin(t * 2 + i * 2)); }); const uf = t - S.ab; fl.position.set(-0.25 + 0.16 * Math.sin(uf * 3.6), 0.95 - 0.42 * uf, -3.9); fl.rotation.set(0.3, 0, 0.8 * Math.sin(uf * 3.6)); st.position.set(0.04 * Math.sin(t), 0.05 * Math.sin(t * 0.8), 0); o.zeige(t, cam);
  } };
}

// ---------- 21: Blick aus der Kiste ----------
export function ausderkiste(R, plan, S) {
  const o = innenort(R, { nacht: true, sonne: [2, 6, -5], farbe: 0xffd2a0, kraft: 0.7, hemi: 1.5, fokus: [KISTE[0], 0.5, KISTE[2]] }), cam = new Kamera(84), X = KISTE[0], ZZ = -3.12; flur(o, { lx: X + 1.6, lampe: 0.9 });
  // Innenwaende der Kiste mit Stroh
  const B = new Bau(o.W), R0 = rng(5), b = 0.6, h = 0.7, tt = 0.92; for (let i = 0; i < 4; i++) { const y = 0.0875 + i * 0.175; for (const s of [-1, 1]) { B.kasten('schalung', [0.03, 0.166, tt], [X + s * (b / 2 + 0.015), y, ZZ], { c: [0xd09a58, 0xc48c4a, 0xd8a666][(i + (s > 0 ? 1 : 0)) % 3] }); B.kasten('schalung', [b + 0.06, 0.166, 0.03], [X, y, ZZ + s * (tt / 2 + 0.015)], { c: [0xc48c4a, 0xd8a666, 0xd09a58][i % 3] }); } } for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.kasten('schalung', [0.05, h, 0.05], [X + sx * (b / 2 - 0.02), h / 2, ZZ + sz * (tt / 2 - 0.02)], { c: 0xa8703a });
  for (let i = 0; i < 190; i++) { const a = R0() * 6.283, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c) / (b / 2), Math.abs(s) / (tt / 2)), y0 = 0.12 + R0() * 0.3, ein = 0.03 + R0() * 0.13; const A = [X + c * q * 0.99, y0, ZZ + s * q * 0.99], E = [X + c * (q - ein) + (R0() - 0.5) * 0.12, y0 + 0.05 + R0() * 0.18, ZZ + s * (q - ein) + (R0() - 0.5) * 0.12]; B.stange('farbe', 0.0035 + 0.002 * R0(), A, E, { c: [0xffdc7a, 0xf2c050, 0xffe89a][i % 3], n: 5 }); } o.dazu(B.fertig());
  const tu = new Tuch(o, { c: '#e02a3e' }), a = new Koerper(LOOKS3.student, { licht: 'innen', sonne: [0.1, -0.8, 0.4] }), m = new Koerper(LOOKS3.mitbewohner, { licht: 'innen', sonne: [-0.1, -0.8, 0.4] }); o.scene.add(a.g, m.g); o.licht([X, 0.35, ZZ], { farbe: 0xffe2a0, k: 0.9, weite: 3 });
  const hal = Array.from({ length: 9 }, (_, i) => { const C = new Bau(o.W); C.stange('farbe', 0.005, [0, 0, 0], [0.1 + 0.02 * (i % 3), 0.02, 0], { c: [0xffdc7a, 0xffe89a][i % 2], n: 5 }); const g = C.fertig(); o.dazu(g); return g; });
  const WEG = S.ab + 0.14, STAUN = S.ab + 1.02, KIEFER = S.ab + 1.3;
  return { scene: o.scene, look: { ...o.look, vig: 0.5, expo: 1.1 }, cam, zeige(t) {
    const u = klemm((t - S.ab) / (S.bis - S.ab)), w = weich(WEG, WEG + 0.42, t), hoch = 0.1 + 0.075 * u; cam.stelle([[0, [X + 0.02 * Math.sin(t * 0.9), hoch, ZZ - 0.02 + 0.03 * u], [X, 1.3, ZZ - 0.24], 84]], t, { wackeln: 0.003 });
    tu.netz.visible = w < 0.995; tu.zeige([X, 0, ZZ], t, { b, h: h + 0.02 + 0.35 * Math.sin(Math.PI * Math.min(1, w * 0.7)), tt, ab: 0.16, zieh: [2.1 * w, 0], welle: 0.5 * Math.sin(Math.PI * w) + 0.05 });
    // Koepfe kommen von vorn herein, erst der Student, dann der Mitbewohner; Augen, dann Kiefer
    const mk = (k, sx, ein, ty) => { const e = weich(ein, ein + 0.32, t), s = k.s, st = weich(STAUN, STAUN + 0.14, t), d = v3(-sx * 0.1, 0, 1).normalize(), le = misch(0.35, 1.06, e) - 0.08 * st + 0.02 * Math.sin(t * 3 + sx * 4) + 0.05 * weich(KIEFER + 0.2, KIEFER + 0.4, t) * Math.sin(t * 9 + sx), hy = misch(1.0, ty, e) - 0.81 * s * Math.cos(le) + 0.05 * st, hz = ZZ - 0.16 - 0.81 * s * Math.sin(le) - 0.35 * (1 - e); return haltung(s, { h: v3(X + sx * 0.31, hy, hz), ax: UP.clone().multiplyScalar(Math.cos(le)).addScaledVector(d, Math.sin(le)), vorn: d, blick: cam.position.clone().add(v3(0, 0, 0.05)), kippt: sx * 0.08 + 0.06 * Math.sin(t * 2.4 + sx * 2), hand: { l: v3(X + sx * 0.31 + (sx > 0 ? -0.02 : 0.2), h + 0.045, ZZ - tt / 2 - 0.02), r: v3(X + sx * 0.31 - (sx > 0 ? 0.2 : -0.02), h + 0.045, ZZ - tt / 2 - 0.02) } }); };
    const st = weich(STAUN, STAUN + 0.12, t), ki = weich(KIEFER, KIEFER + 0.2, t), ki2 = weich(KIEFER + 0.16, KIEFER + 0.36, t), G = (k, z) => ({ augen: st > 0.4 ? 'weit' : (t + z) % 1.1 > 1.02 ? 'zu' : 'offen', brauen: st > 0.4 ? 'keine' : 'skeptisch', blick: [(z ? 0.75 : -0.75) * puls(t, KIEFER + 0.42, KIEFER + 0.78, 0.08), 0], ...(k > 0.05 ? { maul: Math.min(1, 0.15 + 0.85 * k + 0.1 * stoss(t, KIEFER + 0.25, 0.5, 5)), froh: 0 } : { mund: st > 0.4 ? 'o' : 'klein' }) }), fi = { l: v3(0, 0.1, 1), r: v3(0, 0.1, 1) }, hn = { l: UP.clone(), r: UP.clone() };
    const Ha = mk(a, 1, S.ab + 0.22, 1.56), Hm = mk(m, -1, S.ab + 0.4, 1.4);
    // Haende erst hinter der Kistenwand; seine rechte packt die Tuchkante von oben und schiebt das Tuch weg, dann legen sich alle auf den Rand
    const rand = weich(WEG + 0.34, WEG + 0.58, t); for (const H of [Ha, Hm]) for (const e of ['l', 'r']) if (!(H === Hm && e === 'r')) { H.hand[e].y -= 0.3 * (1 - rand); H.hand[e].z -= 0.2 * (1 - rand); } fi.l.set(0, misch(1, 0.1, rand), rand); fi.r.copy(fi.l); hn.l.set(0, rand, -1 + rand); hn.r.copy(hn.l);
    const zug = Hm.hand.r.clone(), ab1 = weich(WEG + 0.02, WEG + 0.13, t), fasst = t < WEG + 0.14; if (fasst) Hm.hand.r.copy(v3(X - b / 2 + 0.19 + Math.min(0.1, 2.1 * w) - 0.42 * ab1, h - 0.03, ZZ - tt / 2 + 0.17)); else { Hm.hand.r.y -= 0.3 * (1 - rand); Hm.hand.r.z -= 0.16 * (1 - rand); } a.zeige({ ...Ha, gesicht: G(ki, 0), kopfopt: { schweiss: 0.5 }, finger: fi, handnormale: hn }, cam, t); m.zeige({ ...Hm, gesicht: G(ki2, 0.5), finger: fasst ? { ...fi, r: v3(0.75, 0.55, 0.2) } : fi, handnormale: fasst ? { ...hn, r: v3(-0.2, 0.1, 1) } : hn, ...(fasst ? { griff: { r: v3(0.15, 0.6, 1) }, stange: 0.02 } : {}) }, cam, t);
    hal.forEach((g, i) => { const q = t - WEG - 0.1 - 0.05 * i, x = X + ((i * 37) % 50) / 100 - 0.25, z = ZZ + ((i * 53) % 70) / 100 - 0.4; g.visible = q > 0 && q < 0.75; g.position.set(X + (i % 2 ? 1 : -1) * (0.2 + 0.05 * (i % 3)) + 0.03 * Math.sin(q * 5 + i), 0.98 - 0.42 * q, z); g.rotation.set(q * 2 + i, q * 1.5 + i, q * 2.4); }); o.zeige(t, cam);
  } };
}

// ---------- 22: Champagner ----------
export function champagner(R, plan, S) {
  const T = zeiten(plan), o = innenort(R, { nacht: true, sonne: [2.5, 6, -7], farbe: 0xffdcae, kraft: 1.5, hemi: 1.5, fokus: [KISTE[0], 0.4, KISTE[2]], schatten: 2 }), cam = new Kamera(40), X = KISTE[0], Z = KISTE[2]; flur(o, { lx: X, lampe: 1.0, treppe: false, rueck: false }); const k = kiste(o); o.scene.environmentIntensity = 0.9;
  const FL = [[-0.36, 0.1, 0.05, 0.1], [0.36, 0.1, 0.05, -0.1], [-0.19, 0.12, 0.17, 0.05], [0.2, 0.12, 0.17, -0.06], [0, 0.13, -0.1, 0]].map(([x, y, z, r]) => { const f = flasche(o, { s: 1.08 }); f.position.set(X + x, y, Z + z); f.rotation.set(0, Math.PI, r); f.ruhe = r; return f; }), m = muetze(o, 0.145); const tu = new Tuch(o); tu.netz.visible = true;
  const gl = scheine([[X - 0.36, 0.72, Z - 0.02, 0.13], [X + 0.4, 0.66, Z - 0.02, 0.1], [X - 0.14, 0.78, Z + 0.1, 0.1], [X + 0.24, 0.8, Z + 0.1, 0.12]], { farbe: 0xfff4c8, k: 1.2 }); o.dazu(gl); const kg = kegel([X, 2.42, -3.05], [X, 0.02, -2.95], 0.95, { farbe: 0xffe0a0, k: 0.2, r0: 0.16 }); o.dazu(kg);
  const hal = Array.from({ length: 12 }, (_, i) => { const C = new Bau(o.W); C.stange('farbe', 0.005, [0, 0, 0], [0.1, 0.02, 0], { c: [0xffdc7a, 0xffe89a][i % 2], n: 5 }); const g = C.fertig(); o.dazu(g); return g; });
  return { scene: o.scene, look: { ...o.look, vig: 0.5, bloom: 0.75 }, cam, zeige(t) {
    const u = t - S.ab; gleite(cam, S, t, [[X + 0.16, 1.16, -4.62], [X, 0.54, Z], 48], [[X + 0.05, 1.04, -4.2], [X, 0.58, Z], 48], { wackeln: 0.004 });
    FL.forEach((f, i) => { f.rotation.z = f.ruhe + 0.02 * Math.sin(t * 9 + i * 2) * Math.exp(-1.6 * u); }); const w = stoss(t, S.ab + 0.02, 0.8, 4), M = FL[4]; m.position.set(M.position.x, M.position.y + 0.61 * 1.08, M.position.z); m.rotation.set(-0.12 + 0.12 * w, Math.PI + 0.35 + 0.08 * Math.sin(t * 2), 0.1 + 0.1 * w); m.translateY(0);
    tu.zeige([X - 0.27, 0, Z - 0.37], t, { b: 0.3, h: KIS.h + 0.015, tt: 0.05, ab: 0.2, welle: 0.05 }); gl.userData.staerke(0.65 + 0.35 * Math.sin(t * 13)); hal.forEach((g, i) => { const q = u + 0.12 + 0.03 * i; g.position.set(X + ((i * 37) % 90) / 100 - 0.45 + 0.03 * Math.sin(q * 5 + i), 1.12 + ((i * 17) % 30) / 100 - 0.42 * q, Z - 0.25 + ((i * 53) % 40) / 100); g.rotation.set(q * 2 + i, q * 1.5 + i, q * 2.4); }); o.zeige(t, cam);
  } };
}

// ---------- 23: Glueckwunsch vom Dekan ----------
export const glueckwunsch = (R, plan, S) => turmbild(R, plan, S, { nacht: true });

// ---------- 24: Vierter Morgen. Fahrt aus Nr. 1 rueckwaerts gelesen, letztes Bild = Bild 0 ----------
export function draussen(R, plan, S) {
  const war = plan.ende('wer das war!') - 0.256, D = S.bis - S.ab, o = dachort(R, { sonne: [9, 11, 8], fokus: [-1.0, 0, 0], schatten: 9 }), cam = new Kamera(54), sc = o.scene; uni(o); stadt(o, { vorn: false }); const a = new Auto(o), F = new Fluegel(o, 'dekan'), G = new Fluegel(o, 'student'), d = new Koerper(LOOKS3.dekan, { licht: 'dach', sonne: [0.6, 0.65, 0.45] }), P = new Papiere(o, 9, { gr: 1.1 }), P2 = new Papiere(o, 6, { gr: 1.05, seed: 21 }), P3 = new Papiere(o, 4, { gr: 1.0, seed: 33 }); sc.add(d.g);
  const lage = (Q, z) => ({ h: v3(FENSTER.dekan.x - 0.35 + Q.raus, FENSTER.dekan.y0 + Q.hoch, z), ax: v3(Math.sin(Q.lehn), Math.cos(Q.lehn), 0), vorn: v3(1, 0, 0.12), fuss: { l: v3(-3.6, BODEN + 0.3, -0.15), r: v3(-3.6, BODEN + 0.3, 0.2) }, kopfvor: 0.06 });
  return { scene: sc, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan), s = d.s, v = t - S.ab; a.zeige(Z); F.zeige(1); G.zeige(0); flug(cam, [[0, [-0.35, 2.12, 2.75], [-2.2, 1.5, 0.36], 41], [1.55, [-0.62, 2.02, 2.45], [-2.13, 1.61, 0.4], 38], [2.35, [1.1, 2.75, 3.2], [-2.0, 1.5, 0.25], 45], [D, HERAUSFAHRT(0)[0][1], HERAUSFAHRT(0)[0][2], HERAUSFAHRT(0)[0][3]]], v, { wackeln: 0.003, rollen: 0.02, ruheAus: true });
    // steht streng am offenen Fenster, Haende am Brett; bei "war!" geht er kurz in die Knie und reisst die Arme hoch bis zur Lage von Bild 0
    const hol = weich(war - 0.2, war, t) * (1 - weich(war, war + 0.1, t)), w = 0.4 * (1 - weich(war + 0.16, S.bis - 0.1, t)), hin = weich(war, war + 0.24, t), Q = HERAUSSPIEL(s, w), at = Math.sin(t * 2.3), nick = 0.05 * Math.sin(t * 5.2) * (t < war - 0.2 ? 1 : 0), zuck = Math.max(0.55 * puls(t, S.ab + 0.55, S.ab + 0.85, 0.07), 0.8 * puls(t, S.ab + 1.15, S.ab + 1.5, 0.07), weich(S.ab + 1.85, S.ab + 1.97, t) * (1 - weich(war - 0.24, war - 0.14, t))) * (1 + 0.1 * Math.sin(t * 34));
    const A = haltung(s, { ...lage({ raus: 0.58, hoch: 0.62 - 0.14 * hol + 0.012 * at, lehn: 0.2 + 0.16 * hol + 0.02 * at }, 0.3), hand: { l: v3(-2.95, 0.9, 0.2), r: v3(-2.95, 0.86, 0.3) }, blick: v3(0.1, 1.2 + nick, 0.5).lerp(cam.position, 0.92), pol: { al: v3(-0.3, -0.3, -1), ar: v3(-0.3, -0.3, 1) }, kippt: 0.05 * at }), E = haltung(s, { ...lage(Q, 0.05), hand: Q.hand, blick: v3(0.1, 1.2, 0.5).lerp(cam.position, 0.42), pol: { al: v3(-0.4, 0.2, -1), ar: v3(-0.4, 0.2, 1) }, kippt: 0.05 * Math.sin(w * 5) });
    const H = mische3(A, E, hin), auf = hin > 0.5; d.zeige({ ...H, gesicht: auf ? { augen: 'weit', brauen: 'keine', maul: misch(0.45, 1, Q.oben) - 0.08 * Math.abs(Math.sin(w * 9)), froh: 0 } : { augen: hol > 0.3 ? 'zu' : (t - S.ab) % 1.9 > 1.81 ? 'zu' : 'flach', brauen: zuck > 0.6 ? 'skeptisch' : 'streng', mund: 'winkel', winkel: Math.max(0, zuck), roetung: 0.1 + 0.25 * zuck, blick: [0.12 * Math.sin(t * 1.7), 0] }, kopfopt: { wind: 0.45 * Q.oben * hin }, finger: auf ? { l: v3(-0.1, 1, -0.25), r: v3(-0.1, 1, 0.25) } : { l: v3(1, -0.3, -0.1), r: v3(1, -0.3, 0.1) }, handnormale: auf ? { l: v3(1, 0.1, 0.5), r: v3(1, 0.1, 0.5) } : { l: UP.clone(), r: UP.clone() }, ohnefleck: true }, cam, t);
    const pu = 0.5 + t - S.bis, C = cam.position, M = [[C, H.kopf.clone().add(v3(0, 0.1, 0)), 0.62], [C, H.hand.l, 0.42], [C, H.hand.r, 0.42], [C, a.punkt([0.76, 1.1, -0.77]), 0.8]]; P.zeige([-2.2, 0.7, 1.3], pu, M); P2.zeige([-2.3, 0.9, -1.5], pu, M); P3.zeige([-0.9, -0.55, 1.6], pu, M); o.zeige(t, cam);
  } };
}
export const TEIL6 = [
  { id: 'kiste', ab: (plan) => zeiten(plan).kiste - 0.08, bau: kistenbild },
  { id: 'ausderkiste', ab: (plan) => plan.ende('Nur eine Kiste.') + 0.5, bau: ausderkiste },
  { id: 'champagner', ab: (plan) => zeiten(plan).champagner - 0.08, bau: champagner },
  { id: 'glueckwunsch', ab: (plan) => zeiten(plan).glueck - 0.056, bau: glueckwunsch },
  { id: 'draussen', ab: (plan) => zeiten(plan).draussen - 0.08, bau: draussen },
];
