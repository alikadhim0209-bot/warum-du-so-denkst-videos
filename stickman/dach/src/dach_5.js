// Folge "dach", Einstellungen 16 bis 19: 16 schritte (Wasserglas), 17 kissen, 18 tuerauf, 19 keinerda.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss, zitter } from './folge.js';
import { Koerper, LOOKS3, haltung, steht3, kniet3, mische3, v3, UP, scheine, Bau, zeiten } from './dach_hilfe.js';
import { innenort, zimmer, flur, Tuer, TUER, lichtstreifen, kissen, Koffer, KOFFER, Wasserglas, feder, Federn, gleite, glatt, puls, buecherstapel } from './dach_innen.js';
const V = THREE.Vector3;

// ---------- 16: Schritte ----------
export const SCHRITTE = (plan) => { const T = zeiten(plan); return [0.0, 0.5, 1.0, 1.48, 1.94, 2.34].map((x) => T.nacht + 0.06 + x); };
export function schritte(R, plan, S) {
  const o = innenort(R, { nacht: true, sonne: [-4, 6, 4], farbe: 0x8fa6ff, kraft: 0.8, hemi: 1.0, fokus: [0.5, 0, -1] }), cam = new Kamera(46); zimmer(o, { nacht: true, lampe: false }); new Tuer(o).zeige(0); const L = lichtstreifen(o, { lang: 2.7, k: 1.35 }), P = SCHRITTE(plan);
  const st = buecherstapel(o, [0.6, 0, 0.62], 5), gl = new Wasserglas(o, 1.25); gl.g.position.set(0.6, st.hoch, 0.62); o.licht([1.5, 1.1, 1.6], { farbe: 0xffc890, k: 1.6, weite: 4 }); o.dazu(scheine([[0.85, 0.06, -2.12, 0.5]], { farbe: 0xffc060, k: 0.35 }));
  const staub = scheine(Array.from({ length: 26 }, (_, i) => [0.3 + ((i * 37) % 100) / 80, 0.1 + ((i * 53) % 60) / 60, -1.9 + ((i * 29) % 100) / 45, 0.016]), { farbe: 0xffe0a0, k: 0.5 }); o.dazu(staub);
  return { scene: o.scene, look: { ...o.look, vig: 0.56 }, cam, zeige(t) {
    const letzt = Math.max(...P.map((p) => (t >= p ? p : -9))), n = t - letzt, i = P.indexOf(letzt), stark = 0.45 + 0.11 * Math.max(0, i), b = n < 3 ? stark * Math.exp(-3.1 * n) * Math.min(1, n * 30) : 0, huepf = n < 0.14 ? 0.022 * stark * 4 * (n / 0.14) * (1 - n / 0.14) : 0;
    gleite(cam, S, t, [[0.98, 0.98, 2.62], [0.68, 0.44, 0], 46], [[0.78, 0.9, 1.98], [0.7, 0.44, 0], 46], { wackeln: 0.003, schlag: 0.22 * b });
    gl.zeige(0.06 + b * 1.6, t); gl.g.position.y = st.hoch + huepf; gl.g.rotation.set(0.03 * b * Math.sin(t * 60), 0, 0.045 * b * Math.sin(t * 53)); st.zeige(b, t);
    // Fussschatten kommen Schritt fuer Schritt von rechts naeher, bleiben noch neben der Tuer
    const x = (k) => 1.5 - 0.1 * k, f = P.map((p, k) => weich(p - 0.24, p, t)).reduce((a, q) => a + q, 0), k0 = Math.floor(f); L.zeige(0.9 + 0.05 * Math.sin(t * 11) - 0.12 * b, [[x(2 * Math.ceil(f / 2)), 1.25], [x(2 * Math.floor(f / 2) + 1), 1.25]]);
    staub.position.set(0.05 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 0.7) + 0.02 * b, 0); o.zeige(t, cam);
  } };
}

// ---------- 17: Kissen als Schilde ----------
export function kissenbild(R, plan, S) {
  const o = innenort(R, { nacht: true, sonne: [4, 6, -3], farbe: 0xffc070, kraft: 1.5, hemi: 1.35, fokus: [0.2, 0, 0.4] }), cam = new Kamera(48); zimmer(o, { nacht: true, lampe: false, vorn: true, weit: 2.7, bett: false });
  const fk = new Koffer(o, [0.18, 0, 0.72], Math.PI); fk.zeige(0.03, 0.4); const L = lichtstreifen(o, { lang: 3.9, k: 2.3, unten: false }), a = new Koerper(LOOKS3.student, { licht: 'innen', sonne: [0.5, -0.1, 0.8] }), b = new Koerper(LOOKS3.mitbewohner, { licht: 'innen', sonne: [0.5, -0.1, 0.8] }), ka = kissen(o, { c2: 0x3f8fd8 }), kb = kissen(o, { c2: 0xe8505a, b: 0.58, h: 0.46 }); o.scene.add(a.g, b.g); o.licht([0.85, 0.35, -1.6], { farbe: 0xffc270, k: 5, weite: 6, abfall: 1.2 });
  // Fenster in der hinteren Wand mit Mond
  { const B = new Bau(o.W); B.in({ p: [1.45, 1.75, 2.68], r: [0, Math.PI, 0] }, () => { B.kasten('farbe', [1.0, 1.25, 0.06], [0, 0, 0], { c: 0xfff0d0 }); for (const x of [-1, 1]) for (const y of [-1, 1]) B.kasten('leucht', [0.41, 0.53, 0.07], [x * 0.225, y * 0.29, 0], { c: 0x24409a, l: 0.9 }); B.geo('leucht', new THREE.CircleGeometry(0.13, 28), { p: [-0.24, 0.34, 0.04], c: 0xfff4d0, l: 1.6 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.geo('farbe', new THREE.CylinderGeometry(0.055, 0.075, 1.6, 10), { p: [s * (0.62 + i * 0.1), -0.08, 0.05], c: i % 2 ? 0xf0a83a : 0xffc052 }); }); B.in({ p: [-0.75, 1.85, 2.68], r: [0, Math.PI, 0.03] }, () => { B.kasten('farbe', [0.8, 0.6, 0.04], [0, 0, 0], { c: 0x7a4420 }); B.kasten('farbe', [0.72, 0.52, 0.05], [0, 0, 0], { c: 0xff8a5a }); B.geo('farbe', new THREE.CircleGeometry(0.12, 24), { p: [0, 0.02, 0.03], c: 0xffe27a }); B.profil('farbe', [[-0.35, -0.25], [0.35, -0.25], [0.35, -0.08], [0, 0.0], [-0.35, -0.12]], 0.004, { p: [0, 0, 0.028], c: 0x2f7ac0 }); }); o.dazu(B.fertig()); }
  const HALT = S.ab + 0.5, WEG = S.bis + 5;
  return { scene: o.scene, look: { ...o.look, vig: 0.5 }, cam, zeige(t) {
    const u = t - S.ab, schr = Math.max(0, Math.exp(-7 * Math.max(0, t - HALT)) * (t > HALT ? 1 : 0)), z1 = 0.011 * Math.sin(t * 47), z2 = 0.012 * Math.sin(t * 53 + 1), duck = 0.07 * weich(HALT, HALT + 0.18, t) - 0.03 * weich(HALT + 0.5, HALT + 1.1, t), naeh = weich(HALT + 0.7, HALT + 1.2, t);
    gleite(cam, S, t, [[0.3, 1.04, -2.02], [0.11, 0.7, 0.9], 54], [[0.22, 1.04, -1.84], [0.11, 0.72, 0.9], 53], { wackeln: 0.005, schlag: 0.25 * schr });
    const x1 = misch(-0.45, 0.68, weich(S.ab - 0.35, S.ab + 0.2, t)), x2 = misch(-0.45, 1.02, weich(S.ab - 0.05, HALT, t)); L.zeige(0.95 + 0.04 * Math.sin(t * 9), [[x2 + 0.012 * Math.sin(t * 2.2), 1], [x1 + 0.012 * Math.sin(t * 2.2), 1]]);
    const blA = v3(0.6, misch(0.2, 0.75, naeh), -1.9), blB = v3(0.75, 0.35 + 0.2 * Math.sin(t * 2), -1.9);
    const mk = (k, s, x, z, G, kp, wd) => { const d = v3(0.12 - x * 0.18, 0, -1).normalize(), q = v3(x - 0.08 * x * naeh, 0, z), zt = wd * 0.012, Kp = v3(q.x + zt, 0.93 * s * 0.86 - duck + 0.05 * naeh * s, q.z - 0.42); G.position.copy(Kp); G.rotation.set(0.12, Math.PI + 0.08 * x, 0.08 * Math.sin(t * 2.1 + x * 4) + wd * 0.02 + x * 0.12); G.updateMatrixWorld(true); const h = (sg) => G.localToWorld(v3(sg * 0.29, 0.02, -0.03)); return steht3(s, q, d, { lehn: 0.1, ab: 0.1 + duck, breit: 0.17, hand: { l: h(1), r: h(-1) }, blick: kp, kippt: 0.05 * Math.sin(t * 1.9 + x * 3), pol: { al: v3(1, -0.7, 0.2), ar: v3(-1, -0.7, 0.2) } }); };
    const Ha = mk(a, a.s, 0.47, 1.5, ka, blA, Math.sin(t * 47)), Hb = mk(b, b.s, -0.4, 1.42, kb, blB, Math.sin(t * 53 + 1)); Ha.h.x += z1; Hb.h.x += z2;
    const zw = (t * 1.0) % 1.3 > 1.2, sieht = u > 1.55 ? [-0.7, 0] : [0.05 * Math.sin(t * 4), 0];
    a.zeige({ ...Ha, gesicht: { augen: zw ? 'zu' : 'weit', brauen: 'traurig', mund: u < 0.55 ? 'o' : 'zaehne', blick: sieht }, kopfopt: { schweiss: 1 }, finger: { l: v3(0, 0.6, -1), r: v3(0, 0.6, -1) }, handnormale: { l: v3(1, 0, 0), r: v3(-1, 0, 0) } }, cam, t);
    b.zeige({ ...Hb, gesicht: { augen: (t + 0.6) % 1.4 > 1.3 ? 'zu' : 'weit', brauen: 'hoch', mund: u > 1.0 ? 'wellig' : 'staunen' }, kopfopt: { schweiss: 0.6 }, finger: { l: v3(0, 0.6, -1), r: v3(0, 0.6, -1) }, handnormale: { l: v3(1, 0, 0), r: v3(-1, 0, 0) } }, cam, t); o.zeige(t, cam);
  } };
}

// ---------- 18: Tuer auf, das Kissen fliegt ins Leere ----------
export function tuerauf(R, plan, S) {
  const o = innenort(R, { nacht: true, sonne: [3, 6, 5], farbe: 0xffd0a0, kraft: 1.0, hemi: 1.35, fokus: [0.5, 0, -1.6] }), cam = new Kamera(50); zimmer(o, { nacht: true, lampe: false }); flur(o, { lampe: 1.2 }); const tu = new Tuer(o), L = lichtstreifen(o, { lang: 2.9, k: 1.2, unten: false }), a = new Koerper(LOOKS3.student, { licht: 'innen', sonne: [0.4, 0.4, -0.5] }), b = new Koerper(LOOKS3.mitbewohner, { licht: 'innen', sonne: [0.4, 0.4, -0.5] }), k = kissen(o, { c2: 0x3f8fd8 }), k2 = kissen(o, { c2: 0xe8505a, b: 0.58, h: 0.46 }), F = new Federn(o, 18, { gr: 0.75 }); o.scene.add(a.g, b.g);
  const AUF = S.ab + 0.36, WURF = S.ab + 0.72, KNALL = WURF + 0.42, ZIEL = v3(1.12, 1.62, -5.12), kiW = v3(1.1, 0.75, -3.6);
  return { scene: o.scene, look: { ...o.look, vig: 0.44 }, cam, zeige(t) {
    const auf = weich(AUF, AUF + 0.2, t), f = klemm((t - WURF) / (KNALL - WURF)), q = t - KNALL, m = weich(WURF - 0.05, KNALL + 0.3, t), schl = q > 0 ? Math.exp(-6 * q) * Math.min(1, q * 25) : 0; tu.zeige(-1.95 * auf + 0.05 * stoss(t, AUF + 0.2, 0.5, 4) + 0.02 * Math.sin(t * 5) * auf);
    cam.stelle([[0, [misch(0.3, 0.1, m), misch(1.28, 1.42, m), misch(2.75, 2.55, m) - 0.08 * (t - S.ab)], [misch(0.15, 0.25, m), misch(1.0, 1.16, m), -2.4], misch(51, 50, m)]], t, { wackeln: 0.006, schlag: 0.45 * schl });
    L.zeige(auf * 0.9, []);
    // Mitbewohner reisst die Tuer am Griff auf (links neben der Oeffnung), Student holt aus und wirft
    const s = a.s, dv = v3(0.5, 0, -0.87).normalize(), PA = v3(-0.36, 0, -0.62), hol = weich(S.ab - 0.05, S.ab + 0.4, t), wu = weich(WURF - 0.1, WURF + 0.04, t), nach = weich(WURF + 0.1, WURF + 0.45, t), hx = (x, y, z, r) => v3(PA.x + x, y, PA.z + z), hinten = hx(0.42, 1.55, 0.22), vornH = hx(0.3, 1.5, -0.6), unten = hx(0.2, 0.8, -0.18), HR = hx(0.3, 1.05, -0.35).lerp(hinten, hol).lerp(vornH, wu).lerp(unten, nach);
    const Ha = steht3(s, PA, dv, { lehn: 0.05 - 0.2 * hol * (1 - wu) + 0.36 * wu - 0.2 * nach, breit: 0.2, schritt: 0.2 * wu, hand: { r: HR, l: hx(-0.42, 1.05 + 0.25 * hol - 0.2 * nach, -0.4 + 0.2 * wu) }, blick: v3(0.7, 1.5, -5).lerp(v3(0.6, 1.25, -1.0), weich(KNALL + 0.5, KNALL + 0.75, t)), kippt: -0.1 * hol + 0.14 * wu, dreh: 0 }); a.zeige({ ...Ha, gesicht: t > KNALL + 0.3 ? { augen: 'weit', brauen: 'keine', mund: 'klein' } : { augen: 'weit', brauen: 'wuetend', maul: 0.7 }, finger: { r: v3(0, 0.5, -1), l: v3(0, 0.6, -1) }, handnormale: { r: v3(0, 0.4, 1), l: v3(0, 0.4, 1) } }, cam, t);
    const gr = tu.griff(1), sb = b.s, PB = v3(misch(-0.02, 0.16, weich(KNALL, KNALL + 0.4, t)), 0, -1.3), los = weich(AUF + 0.1, AUF + 0.26, t), leer = weich(KNALL + 0.4, KNALL + 0.62, t), Hb = steht3(sb, PB, v3(0.75, 0, -0.65).normalize(), { ab: 0.1 * los, lehn: 0.12 - 0.22 * auf + 0.12 * los, breit: 0.18, hand: { r: gr.clone().lerp(v3(0.2, 0.62, -1.55), los), l: v3(-0.3, 0.66, -1.62) }, blick: v3(1.0, 1.1 + 0.4 * m, -3.6).lerp(v3(0.9, 1.3, 0.6), leer), kippt: 0.08 * Math.sin(t * 4) }); b.zeige({ ...Hb, gesicht: leer > 0.3 ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : { augen: 'gekniffen', brauen: 'wuetend', mund: 'zaehne' }, finger: { r: v3(0.4, 0.3, -1), l: v3(0, -0.4, -1) }, handnormale: { r: v3(0, 0.2, 1), l: v3(-1, 0, 0) } }, cam, t); k2.position.set(-0.34, 0.1, -1.9); k2.rotation.set(-1.45, 0, 0.4);
    // Kissenflug: dreht sich, klatscht flach an die Rueckwand, rutscht nach unten aus dem Bild; Federn
    const st = HR.clone().add(v3(0, 0.05, -0.12)), p0 = hx(0.36, 1.68, -0.72); if (t < WURF) { k.position.copy(st); k.rotation.set(-0.3 * hol, 0.3, 0.4 - 0.5 * hol); k.scale.set(1, 1, 1); } else { k.position.lerpVectors(p0, ZIEL, f); k.position.y += 0.6 * f * (1 - f); const rut = Math.max(0, q - 0.22); k.position.y -= 1.9 * rut * rut; k.position.z = Math.min(k.position.z, 99) + 0.02 * rut; k.rotation.set(-6.28 * f, 0.3 * (1 - f), 5 * f * (1 - f) + 0.25 * f); const pl = q > 0 ? Math.exp(-7 * q) : 0; k.scale.set(1 + 0.4 * pl, 1 + 0.34 * pl, 1 - 0.62 * pl); }
    F.zeige([ZIEL.x, ZIEL.y, ZIEL.z + 0.16], q); o.zeige(t, cam);
  } };
}

// ---------- 19: Zwei Koepfe am Tuerrahmen ----------
export function keinerda(R, plan, S) {
  const T = zeiten(plan), o = innenort(R, { nacht: true, sonne: [-2, 6, -6], farbe: 0xffd2a0, kraft: 1.35, hemi: 1.5, fokus: [0.6, 0, -2.6] }), cam = new Kamera(44); zimmer(o, { nacht: true, vorn: true, lampe: true }); flur(o); const tu = new Tuer(o), a = new Koerper(LOOKS3.student, { licht: 'innen', sonne: [0.35, 0.5, -0.8] }), b = new Koerper(LOOKS3.mitbewohner, { licht: 'innen', sonne: [0.35, 0.5, -0.8] }), f1 = feder(o, 0.85), f2 = feder(o, 0.8), f3 = feder(o, 0.9); o.scene.add(a.g, b.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = t - S.ab, D = S.bis - S.ab; tu.zeige(-1.95 + 0.015 * Math.sin(t * 3)); gleite(cam, S, t, [[1.72, 1.04, -5.12], [0.86, 0.92, -2.3], 50], [[0.98, 1.06, -5.12], [0.78, 0.91, -2.3], 50], { wackeln: 0.005 });
    // Beide schauen um den linken Rahmen (von hier rechts): erst links, dann rechts, dann einander an
    const raus = weich(S.ab - 0.26, S.ab + 0.14, t), re = weich((T.keiner + 0.41) - 0.12, (T.keiner + 0.41) + 0.08, t), an = weich(S.ab + 1.08, S.ab + 1.26, t), bl = (y, s) => { const l = v3(3.0, y, -4.9), r = v3(-1.9, y, -4.9), c = v3(0.9, y + s * 0.7, -5.0); return l.lerp(r, re).lerp(c, an); };
    const JX = TUER.x0, mk = (k, y0, raum, blick, hy, zoff, kn) => { const s = k.s, d = v3(0.35, 0, -1).normalize(), p = v3(JX - 0.02 + raum * raus, 0, TUER.z + zoff); return kn ? kniet3(s, p, d, { lehn: 0.32, tief: 0.1, hand: { l: v3(JX + 0.04, hy, TUER.z - 0.18), r: v3(JX + 0.62, 0.06, TUER.z - 0.12) }, blick, kippt: -0.16 * raus + 0.12 * re }) : steht3(s, p, d, { lehn: 0.2, hand: { l: v3(JX + 0.04, hy, TUER.z - 0.18), r: v3(TUER.x1 - 0.03, hy - 0.12, TUER.z - 0.16) }, blick, kippt: -0.14 * raus + 0.1 * re, breit: 0.16 }); };
    const nz = weich(S.ab + 1.2, S.ab + 1.3, t), Ha = mk(a, 0, 0.5, bl(1.6, -1), 1.5, 0.16, false), Hb = mk(b, 0, 0.44, bl(0.5, 1), 0.56, -0.02, true), nies = weich(S.ab + 1.2, S.ab + 1.3, t);
    Hb.kopf.x += 0.022 * nz * Math.sin(t * 21); Hb.kopf.y += 0.012 * nz * Math.sin(t * 27); Ha.kopf.y -= 0.05 * nz;
    a.zeige({ ...Ha, gesicht: { augen: 'gross', brauen: an > 0.5 ? 'skeptisch' : 'hoch', mund: an > 0.5 ? 'wellig' : 'o', blick: [misch(-0.6, 0.6, re) * (1 - an), -0.5 * an] }, finger: { l: v3(-0.4, 0.8, -0.3), r: v3(0.4, 0.8, -0.3) }, handnormale: { l: v3(0, 0, -1), r: v3(0, 0, -1) } }, cam, t);
    b.zeige({ ...Hb, gesicht: { augen: nies > 0.5 ? 'gekniffen' : 'gross', brauen: 'normal', mund: nies > 0.5 ? 'wellig' : 'klein', blick: [misch(-0.6, 0.6, re) * (1 - an), 0.6 * an] }, finger: { l: v3(-0.4, 0.8, -0.3), r: v3(0.3, 0, -1) }, handnormale: { l: v3(0, 0, -1), r: UP.clone() } }, cam, t);
    // Feder sinkt im Pendeln und landet auf der Nase des Mitbewohners
    const n = b.kopf.netz.position.clone().add(v3(0.1, 0.03, -1).normalize().multiplyScalar(b.kopf.r * 1.12)), w = klemm(u / 1.18), pen = Math.sin(u * 5.6); f1.position.set(misch(1.1, n.x, w) + 0.16 * pen * (1 - w), misch(1.12, n.y - 0.02, w), misch(-3.35, n.z, w)); f1.rotation.set(0.35 + 0.3 * pen, 0.6 * pen, 1.2 + 0.7 * pen * (1 - w) + (nies > 0 ? 0.2 * Math.sin(t * 40) * nies : 0)); f2.position.set(1.42 + 0.12 * Math.sin(u * 4 + 1), 2.0 - 0.36 * u, -3.3); f2.rotation.set(0.4, u * 0.8, 0.6 * Math.sin(u * 4 + 1)); f3.position.set(-0.08 + 0.12 * Math.sin(u * 3.4 + 2), 1.75 - 0.32 * u, -3.7); f3.rotation.set(0.4, u * 0.7, 0.7 * Math.sin(u * 3.4 + 2)); o.zeige(t, cam);
  } };
}
export const TEIL5 = [
  { id: 'schritte', ab: (plan) => zeiten(plan).nacht - 0.08, bau: schritte },
  { id: 'kissen', ab: (plan) => plan.ende('auf der Treppe!') + 0.4, bau: kissenbild },
  { id: 'tuerauf', ab: (plan) => zeiten(plan).keiner - 2.4, bau: tuerauf },
  { id: 'keinerda', ab: (plan) => zeiten(plan).keiner - 0.08, bau: keinerda },
];
