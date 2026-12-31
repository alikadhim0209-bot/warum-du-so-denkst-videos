// Folge "zahnarzt", Nr. 6 bis 9: spalt, auge, niewieder, strasse.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { redet } from './figur.js';
import { Koerper, LOOKS3, FARBEN, mantel, steht3, klammert3, mische3, einzelschuh, v3, UP, seite, drehung, Bau, innenort, flur, strasse, LATERNE, rucksack, rund, HOLZ, bildflaeche, zeichenMalen } from './zahnarzt_hilfe.js';
import { spaltbild, stofftasche, flurzusatz, haenge, gangzahl, spritzer, wellenring, TAU } from './zahnarzt_teile.js';
export const spalt1 = (R, plan, S) => spaltbild(R, plan, S);

// ---------- Nr. 7: Gegenschuss, Papas Auge im Spalt ----------
export function augenbild(R, plan, S) {
  const o = innenort(R, { sonne: [2, 6, 9] }), F = flur(o, {}), cam = new Kamera(30), t0 = S.ab, papa = new Koerper(LOOKS3.papa), s = papa.s, C = FARBEN[2]; flurzusatz(o, F); F.g.remove(F.schild); F.tueren[0].stelle(0); F.tueren[1].stelle(0); o.scene.add(papa.g);
  // Innenseite von Tuer und Rahmen dicht vor ihm
  const TZ = 2.05, B = new Bau(o.W), T = new THREE.Group(); B.geo('farbe', rund(0.98, 2.13, 0.05, 0.02, 0.01), { p: [0.49, 1.07, 0], c: C.wand }); for (const y of [0.55, 1.5]) { B.geo('farbe', rund(0.72, 0.74, 0.02, 0.05, 0.008), { p: [0.5, y, 0.028], c: C.kachel }); B.geo('farbe', rund(0.6, 0.62, 0.02, 0.04, 0.008), { p: [0.5, y, 0.034], c: 0xffb67c }); } B.geo('metall', new THREE.CapsuleGeometry(0.018, 0.12, 5, 10).rotateZ(Math.PI / 2), { p: [0.13, 1.18, 0.07], c: 0xd0a040 }); B.kasten('farbe', [0.014, 2.12, 0.054], [0.004, 1.07, 0], { c: C.leiste }); T.add(B.fertig()); T.position.set(0.21, 0.42, TZ); o.dazu(T);
  const D = new Bau(o.W); D.kasten('farbe', [0.12, 3, 0.2], [-0.23, 1.5, TZ], { c: C.leiste }); D.wand('putz', -2.2, -0.29, 3, [], TZ - 0.02, 0.14, { c: C.wand }); for (let i = 0; i < 9; i++) D.kasten('farbe', [0.16, 0.16, 0.02], [-0.4 - (i % 3) * 0.19, 0.95 + Math.floor(i / 3) * 0.19, TZ + 0.055], { c: C.kachel }); D.kasten('farbe', [0.8, 0.05, 0.05], [-0.7, 1.52, TZ + 0.06], { c: C.leiste }); D.geo('farbe', rund(0.3, 0.36, 0.03, 0.03, 0.01), { p: [-0.5, 1.9, TZ + 0.07], c: HOLZ }); D.geo('farbe', rund(0.24, 0.3, 0.03, 0.02, 0.008), { p: [-0.5, 1.9, TZ + 0.076], c: 0x58b8ea }); o.dazu(D.fertig());
  o.licht([0.1, 1.9, 2.9], { farbe: 0xffc890, k: 2.2, weite: 4 });
  return { scene: o.scene, look: { ...o.look, vig: 0.5 }, cam, zeige(t) {
    const u = t - t0, gross = weich(0.18, 0.42, u), rutsch = 0.2 * weich(0.5, 1.35, u), zi = 0.006 * gross * Math.sin(t * 63), P = v3(0.03, 0, 1.52), d = v3(-0.06, 0, 1).normalize(), l = seite(d), ab = 0.03 + rutsch / s - 0.012 * stoss(u, 0.2, 0.3, 6);
    const y = 1.6 + 0.03 - rutsch; cam.stelle([[t0 - 0.2, [0.04, 1.62, 4.1], [0.0, 1.6, 1.5], 30], [S.bis + 0.2, [0.03, 1.5, 3.55], [0.0, 1.5, 1.5], 30]], t, { wackeln: 0.006 }); T.rotation.y = -0.05 + 0.02 * Math.sin(t * 2) + 0.03 * stoss(u, 0.24, 0.4, 7);
    const ha = v3(0.165, y - 0.4 - 0.03 * Math.sin(t * 2), TZ + 0.0), Gz = { l: ha, r: P.clone().addScaledVector(l, -0.42).add(v3(0, 0.9, 0.1)) };
    papa.zeige({ ...steht3(s, P, d, { ab, kippt: 0.05 * Math.sin(t * 1.3) + 0.08 * rutsch * 5, blick: v3(-0.12, 1.55, 6), hand: Gz, pol: { al: v3(-0.4, -1, -1.2) } }), griff: { l: UP.clone() }, stange: 0.012, gesicht: { augen: u < 0.2 ? 'offen' : u < 0.3 ? 'gross' : 'weit', brauen: u < 0.2 ? 'normal' : 'hoch', mund: u < 0.24 ? 'zu' : u < 0.7 ? 'klein' : 'wellig', pupille: 1 - 0.35 * gross, blick: [0.12 * Math.sin(t * 9) * gross, 0.15 * Math.sin(t * 17) * gross], bartrutsch: zi * 6 }, kopfopt: { stauch: [1 + zi, 1 + 0.05 * stoss(u, 0.2, 0.4, 6)], schweiss: u > 0.45 ? 1 : 0 } }, cam, t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 8: "Die will nie wieder hin!" ----------
export function niewiederbild(R, plan, S) {
  const o = innenort(R), F = flur(o, { uhr: [10, 2] }), cam = new Kamera(46), t0 = S.ab, papa = new Koerper(LOOKS3.papa), ole = new Koerper(LOOKS3.ole), s = papa.s, so = ole.s, ta = stofftasche(o, { b: 0.42, h: 0.36, henkel: 0.05, zeichen: false }), nie = plan.an('nie'), hin = plan.an('hin'), ende = plan.ende('hin'); flurzusatz(o, F); F.g.remove(F.schild); F.tueren[0].stelle(0.9); F.tueren[1].stelle(0.12); o.scene.add(papa.g, ole.g); const schuh = einzelschuh(LOOKS3.ole); o.scene.add(schuh.g);
  const O0 = nie - 0.15, VO = 4.3;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = t - t0, weg = 0.34 * weich(0, 1.7, u), P = v3(1.35 - 0.1 * weg, 0, 1.55 + weg), lehn = 0.05 + 0.13 * weich(0.1, 0.7, u) - 0.09 * weich(ende + 0.1, ende + 0.5, t) + 0.02 * Math.sin(t * 7), d = v3(-0.12 + 0.05 * Math.sin(t * 1.9), 0, 1).normalize(), l = seite(d), nick = 0.03 * Math.sin((t - t0) * 9) * (t < ende ? 1 : 0.3);
    cam.stelle([[t0 - 0.25, [1.0, 1.36, 4.45], [1.13, 1.24, 1.5], 46], [S.bis + 0.2, [0.9, 1.42, 5.25], [1.08, 1.24, 1.6], 46]], t);
    // Tasche vor dem Bauch, linke Hand haelt sie unten seitlich, rechte Hand hebt sich als Schalltrichter neben den Mund und winkt ab
    const TB = P.clone().addScaledVector(d, (0.5 + lehn * 0.1) * s).setY(0.79 * s + 0.18 + 0.012 * Math.sin(t * 6)); ta.position.copy(TB); ta.rotation.set(-0.05 + lehn * 0.25, Math.atan2(d.x, d.z), 0.03 * Math.sin(t * 4.3) + 0.04 * stoss(t, hin, 0.5, 3));
    const auf = weich(t0 + 0.0, t0 + 0.3, t), ab = weich(ende + 0.05, ende + 0.35, t), wink = Math.sin((t - nie) * 13) * (t > nie && t < ende ? 1 : 0), hoch = P.clone().addScaledVector(l, -0.5 * s).addScaledVector(d, (0.42 + lehn) * s).setY(1.36 * s + 0.02 * Math.sin(t * 8)).addScaledVector(l, 0.045 * wink), brust = P.clone().addScaledVector(l, -0.29 * s).addScaledVector(d, 0.52 * s).setY(0.86 * s + 0.12), hr = brust.clone().lerp(hoch, auf * (1 - ab)), hl = TB.clone().addScaledVector(l, 0.3).addScaledVector(d, 0.02).add(v3(0, -0.06, 0)), hh = auf * (1 - ab) > 0.5;
    papa.zeige({ ...steht3(s, P, d, { breit: 0.15, lehn, ab: 0.015 + 0.012 * Math.sin(t * 5), kippt: 0.09 * weich(0.1, 0.5, u) + nick - 0.06 * ab, blick: cam.position.clone().add(v3(0, 0.05, 0)), hand: { l: hl, r: hr }, pol: { al: l.clone().add(v3(0, -0.6, -0.4)), ar: l.clone().negate().add(v3(0, -0.8, -0.1)) } }), finger: hh ? { r: UP.clone().addScaledVector(l, 0.25) } : undefined, handnormale: { r: l.clone().negate().addScaledVector(d, 0.5) }, griff: { l: UP.clone(), ...(hh ? {} : { r: UP.clone() }) }, stange: 0.02, gesicht: { augen: t > hin - 0.05 && t < ende + 0.15 ? 'gekniffen' : t < nie ? 'gross' : 'halb', brauen: t < nie ? 'hoch' : 'traurig', mund: t > ende + 0.1 ? 'schief' : 'reden', sprechen: redet(plan, t, t0, ende), blick: [0, 0] } }, cam, t);
    // Ole flitzt hinten vorbei
    const x = -2.6 + VO * Math.max(0, t - O0), q = v3(x, 0, 0.84), od = v3(1, 0, 0), g = gangzahl(x, so, 0.62), sw = Math.cos(g * TAU), on = x > -2.5 && x < 3.1; ole.g.visible = schuh.g.visible = on; if (on) { const H = haenge(so, q, od, LOOKS3.ole, { sw, hoch: 0.3 }), lo = seite(od); H.l = q.clone().addScaledVector(lo, 0.24 * so).addScaledVector(od, 0.2 * so).setY(0.93 * so); ole.zeige({ ...steht3(so, q, od, { gang: g, schritt: 0.62, lehn: 0.3, blick: q.clone().add(v3(3, 0.95, 0)), hand: H }), socke: 'l', gesicht: { augen: 'strahlend', mund: 'grinsen', feder: -0.7 + 0.1 * Math.sin(t * 30) } }, cam, t); schuh.lage(q.clone().addScaledVector(lo, 0.2 * so).setY(0.95 * so), drehung(od.clone().addScaledVector(lo, 0.25), UP), so * 1.05, 0.008); }
    o.zeige(t, cam);
  } };
}

// ---------- Strasse: gemeinsame Stellungen fuer Nr. 9 bis 12 ----------
export const MAST = v3(...LATERNE), KLW = 0.95; // KLW: Seite des Mastes, an der das Kind haengt
export const amMast = (s, t, o = {}) => klammert3(s, MAST, { r: 0.075, y: 0.66, w: KLW, schwung: 0.4 * Math.sin(t * 5.2), blick: MAST.clone().add(v3(-1.5, 1.35, 0.6)), ...o });
export const RUCKMASS = 1.22;
export const ruckzeichen = (o, zeichen = false) => { const g = rucksack(o, {}), alt = g.setze; if (zeichen) { const g0 = g, k = zeichen === 'klein' ? 0.7 : 1; { const g = new THREE.Group(); g.scale.set(k, k, 1); g.position.y = zeichen === 'klein' ? -0.045 : 0; g.position.z = zeichen === 'klein' ? 0.008 : 0; g0.add(g); const B = new Bau(o.W); B.geo('farbe', rund(0.32, 0.34, 0.03, 0.03, 0.01), { p: [0, -0.02, -0.142], c: 0xfffdf6 }); g.add(B.fertig()); const T = bildflaeche(0.3, 0.31, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); zeichenMalen(c, w, h); }, { px: 512, leucht: 0.45 }); T.rotation.y = Math.PI; T.position.set(0, -0.02, -0.1585); g.add(T); } } g.setze = (p, s) => { alt(p, s); g.scale.setScalar(s * 1.15 * RUCKMASS); g.position.addScaledVector(v3(0, 0, 1).applyQuaternion(p.q), -0.035 * s); }; return g; };
export function strassenbild(R, plan, S) {
  const o = strasse(R), cam = new Kamera(58), t0 = S.ab, papa = new Koerper(LOOKS3.papa, { licht: 'strasse' }), K = { licht: 'strasse', kurz: true }, a = new Koerper(mantel('ole'), K), b = new Koerper(mantel('mia'), K), ru = ruckzeichen(o, 'klein'), s = a.s, sp = papa.s, st = plan.an('streikt'), zw = plan.an('Zwilling'), we = plan.an('Welcher'); o.scene.add(papa.g, a.g, b.g);
  const n = v3(0, 0, 1).applyAxisAngle(UP, o.tuerwinkel), T = o.tuerpunkt, sprA = spritzer(o, { n: 26, weite: 0.9, hoch: 1.5, r: 0.016, seed: 3 }), sprB = spritzer(o, { n: 26, weite: 0.8, hoch: 1.4, r: 0.016, seed: 7 }), ringA = wellenring(o), Zi = v3(-0.03, 0, -4.4), V0 = 1.6, tz = t0 + (4.4 - 2.0) / V0;
  const gehz = (t) => { const e = klemm((t - t0) / (tz - t0)); return -2.0 - 2.4 * (e < 0.8 ? e * 1.111 : 0.889 + (1 - (1 - (e - 0.8) / 0.2) ** 2) * 0.111); };
  // Ole-Mantel: laeuft links neben Papa, springt ab 'streikt' an die Laterne. Mia-Mantel: rennt schraeg in die Praxis
  const tj = st - 0.02, TJ = 0.42, tr = st - 0.12, zA = (t) => gehz(t) + 0.15, wegB = new THREE.CatmullRomCurve3([v3(0.62, 0, gehz(tr) + 0.1), v3(0.8, 0, -4.9), T.clone().addScaledVector(n, 0.75), T.clone().addScaledVector(n, 0.2), T.clone().addScaledVector(n, -1.1)], false, 'centripetal'), LB = wegB.getLength();
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = t - t0; cam.stelle([[t0 - 0.3, [-0.02, 1.56, 1.5], [0.03, 0.98, -4.2], 58], [st + 0.35, [-0.1, 1.45, 1.45], [0.03, 0.74, -6.4], 58], [S.bis + 0.6, [-0.14, 1.62, 0.95], [0.03, 0.64, -6.4], 58]], t); o.tuer(weich(t0 + 0.9, st - 0.1, t) * 0.25 + 0.75 * weich(st + 0.35, st + 0.6, t));
    // Papa
    const zP = gehz(t), P = v3(misch(0.02, Zi.x, weich(t0, tz, t)), 0, zP), weg = zP + 2.0, dreh = weich(st + 0.0, st + 0.6, t), wi = Math.PI * (1 - dreh) - 0.12 * dreh, dp = v3(Math.sin(wi), 0, Math.cos(wi)), geht = t < tz + 0.02, gz = gangzahl(-weg, sp, 0.5), sw = Math.cos(gz * TAU), lp = seite(dp), H0 = haenge(sp, P, dp, LOOKS3.papa, { sw: geht ? sw * 0.6 : 0 });
    const hoch = weich(zw - 0.05, zw + 0.4, t), wank = Math.sin(t * 6.5), Hl = H0.l.clone().lerp(P.clone().add(v3(0.42, 2.2 + 0.04 * wank, 0.05)), hoch), Hr = H0.r.clone().lerp(P.clone().add(v3(-0.66, 0.98 + 0.03 * Math.cos(t * 5), 0.35)), weich(st + 0.3, st + 0.8, t)), schau = weich(we - 0.1, we + 0.35, t), blick = v3(-1.1, 1.2, -3.4).lerp(v3(1.5, 1.2, -3.9), weich(st + 0.75, st + 1.0, t) * (1 - weich(zw + 0.15, zw + 0.45, t))).lerp(cam.position.clone().add(v3(-0.5, 0, 0)), schau);
    papa.zeige({ ...steht3(sp, P, dp, { ...(geht ? { gang: gz, schritt: 0.5 } : { breit: 0.17, ab: 0.02 + 0.012 * Math.sin(t * 4) }), blick: dreh < 0.35 ? P.clone().addScaledVector(dp, 3).setY(1.6) : blick, kippt: 0.1 * schau * Math.sin(t * 3), hand: { l: Hl, r: Hr }, pol: hoch > 0.3 ? { al: lp.clone() } : {} }), finger: hoch > 0.4 ? { l: v3(0.15, 1, 0), r: v3(-0.95, -0.1, 0.2) } : undefined, handnormale: { l: v3(0, 0, 1), r: v3(0, 0, 1) }, gesicht: t < we - 0.05 ? { augen: 'gross', brauen: 'hoch', mund: 'staunen' } : { augen: 'offen', brauen: 'skeptisch', mund: t < we + 0.5 ? 'staunen' : 'schief' }, kopfopt: { wind: 0.7 + 0.25 * Math.sin(t * 3.7) } }, cam, t);
    // Laternenkind: gehen -> Sprung -> klammern
    const sgA = 0.42, zK = Math.max(zA(t), zA(tj)), qA = v3(-0.62, 0, Math.min(zA(t0), t < tj ? zA(t) : zA(tj))), dA = v3(0, 0, -1), gA = gangzahl(zA(t0) - qA.z, s, sgA), swA = Math.cos(gA * TAU), lauf = (tt) => { const z = t < tj ? zA(t) : zA(tj); return steht3(s, v3(-0.62, 0, z), dA, { gang: gA, schritt: sgA, hand: haenge(s, v3(-0.62, 0, z), dA, a.look, { sw: swA }), blick: v3(-0.62, 0.95, z - 3) }); };
    const kl = amMast(s, t, { schwung: 0.4 * Math.sin(t * 5.2) + 1.6 * stoss(t, tj + TJ, 0.8, 2.6), drueck: 1 }), j = klemm((t - tj) / TJ); let pA = j <= 0 ? lauf() : j >= 1 ? kl : mische3(lauf(), kl, j * j * (3 - 2 * j) * 0.5 + j * 0.5); if (j > 0 && j < 1) { const yy = 0.38 * Math.sin(Math.PI * j); for (const e of [pA.h, pA.kopf, pA.fuss.l, pA.fuss.r, pA.hand.l, pA.hand.r]) e.y += yy; } a.zeige({ ...pA, ohnefleck: j >= 1, gesicht: { augen: 'gekniffen', mund: 'wellig' }, kopfopt: { wind: 0.5 } }, cam, t); ru.setze(pA, s); sprA.zeige(t - tj, [-0.62, 0.02, zA(tj)]); ringA.zeige(t - tj, [-0.62, 0, zA(tj)], 0.5);
    // Praxiskind
    const uB = Math.max(0, t - tr), vB = 3.1, wB = Math.min(LB - 0.01, vB * uB - 0.55 * vB * (1 - Math.exp(-uB / 0.28)) * 0.28), hz = gehz(t) + 0.1, qB = t < tr ? v3(0.62, 0, hz) : wegB.getPointAt(wB / LB), dB = t < tr ? v3(0, 0, -1) : wegB.getTangentAt(Math.max(0.001, wB / LB)).setY(0).normalize(); dB.copy(v3(0, 0, -1).lerp(dB, weich(tr, tr + 0.2, t)).normalize()); const abT = qB.clone().sub(T).dot(n), yB = 0.1 * weich(0.75, 0.45, abT), stB = misch(sgA, 0.62, weich(tr, tr + 0.05, t)), gB = (t < tr ? gangzahl(gehz(t0) - hz + 0.1, s, sgA) : gangzahl(gehz(t0) - gehz(tr), s, sgA) + gangzahl(wB, s, 0.62)), swB = Math.cos(gB * TAU); b.g.visible = wB < LB - 0.05 && !(t > tr && wB >= LB - 0.06);
    if (b.g.visible) b.zeige({ ...steht3(s, qB.clone().setY(yB), dB, { gang: gB, schritt: stB, lehn: 0.3 * weich(tr, tr + 0.2, t), y: yB, blick: qB.clone().addScaledVector(dB, 3).setY(1), hand: haenge(s, qB, dB, b.look, { sw: swB, hoch: 0.25 * weich(tr, tr + 0.2, t), y: yB }) }), boden: yB, gesicht: { mund: 'grinsen' } }, cam, t); sprB.zeige(t - tr - 0.12, [0.66, 0.02, gehz(tr) - 0.2]);
    o.zeige(t, cam);
  } };
}
const zeiten = (p) => { const s = p.ende('sitzt', 2) + 0.1; return s; };
export const einstellungen2 = [
  { id: 'spalt', ab: (p) => zeiten(p), bau: spalt1 },
  { id: 'auge', ab: (p) => zeiten(p) + 1.75, bau: augenbild },
  { id: 'niewieder', ab: (p) => p.an('Die will') - 0.06, bau: niewiederbild },
  { id: 'strasse', ab: (p) => p.an('Ein halbes Jahr') - 0.06, bau: strassenbild },
];
