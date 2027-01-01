// Folge "suchtrupp", Teil 3: Er sucht ueberall, der Hund weiss Bescheid, der Ruf, und dann bleibt er stehen
import * as H from './suchtrupp_hilfe.js';
import { THREE, V, klemm, weich, misch, stoss, schnitte, S, PI, mitLampe, hoehe, griff, flaeche, linie, kreis, TUSCHE, redet, SCHRITT, MARKE } from './suchtrupp_hilfe.js';
import { becher } from './suchtrupp_1.js';
const BX = -11.5, BZ = 0.2;
const baum = (plan) => ({ id: 'baum', ab: plan.an('Er schaut') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, ta = plan.an('hinter') - 0.25, tb = plan.an('jeden') + 0.1;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: -11, b: 22, z0: -7, z1: -16 }, plakat: null }); H.fliege(cam, [[Sz.ab, [-10.9, 1.35, 5.0], [BX, 1.25, 0], 50], [Sz.bis, [-11.9, 1.35, 4.5], [BX, 1.3, 0], 50]], t, { wackeln: 0.006 });
    const links = t < tb, u = links ? weich(ta, ta + 0.16, t) * (1 - weich(tb - 0.2, tb - 0.04, t)) : weich(tb + 0.02, tb + 0.18, t), e = links ? -1 : 1, x = BX + e * misch(0.12, 0.74, u);
    s.figur(s.bruno, x, BZ - 0.62, { hut: H.BLATT, gier: e * 0.35, kopfneig: e * 0.16 * u, neigung: e * 0.14 * u, blick: [e * S(t * 9), 0.1], gesicht: { augen: 'offen', brauen: links ? 'skeptisch' : 'hoch', mund: links ? 'klein' : 'o' }, ...mitLampe(e > 0 ? 'r' : 'l', e > 0 ? -0.15 : PI + 0.15, [e * 0.42, 0.95], { hand: { [e > 0 ? 'l' : 'r']: [-e * 0.3, 0.8] } }) }, t, { hand: e > 0 ? 'r' : 'l', k: u, tief: -0.5, l: 3.2, echt: 0, hell: 30 });
    s.geht(0, -14.6 + 0.7 * (t - Sz.ab), -3.4, 1, 0.7 * t, t); s.geht(3, -8.2 - 0.7 * (t - Sz.ab), -4.2, -1, 0.7 * t, t); s.schein(0, [-10.9, 1.6, 2.4], 6, 0xffe0b0); s.ende(t);
  } };
} });
const kanne = (kipp, fluss) => griff((c, z) => { c.translate(4.6, -2); flaeche(c, [[-5, -11], [5, -11], [5.4, 12], [-5.4, 12]], '#2f8ad8', z.w, { ecke: 0.25 }); flaeche(c, [[-3.4, -15], [3.4, -15], [4, -11], [-4, -11]], '#dfe6f2', z.w, { ecke: 0.3 }); c.save(); c.textAlign = 'center'; c.fillStyle = z.farbe('#ffffff'); c.font = '900 7px "Libre Franklin"'; c.fillText('22', 0, 4); c.restore(); void kipp; void fluss; }, { seite: 1, kante: 3.6, dreh: 0, tief: 8 });
const kaffee = (plan) => ({ id: 'kaffee', ab: plan.an('Er verteilt') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s; if (!s.tisch) { const B = new H.Bau(s.w.W), x = 1.75, z = 1.75; B.kasten('farbe', [1.5, 0.05, 0.6], [x, 0.66, z], { c: 0xc89a5c }); for (const a of [-1, 1]) for (const b of [-1, 1]) B.stange('farbe', 0.022, [x + a * 0.66, 0.64, z + b * 0.24], [x + a * 0.6, 0, z + b * 0.24], { c: 0x6a4a34 }); for (let i = 0; i < 5; i++) B.rohr('farbe', 0.032, 0.042, 0.11, [x - 0.5 + i * 0.13, 0.74, z + 0.12 * (i % 2)], { c: 0xf2f0ea, n: 14 }); B.rohr('glanz', 0.075, 0.075, 0.3, [x + 0.45, 0.83, z], { c: 0x2f8ad8, n: 18 }); const g = new THREE.Group(); g.add(B.fertig()); const T = H.tafel(1.2, 0.46, [['KAFFEE', 1.25, '#3a2418'], [MARKE, 0.72, '#c8301e'], ['22', 0.72, '#c8301e']], { grund: '#fff6df', rand: '#c8301e' }); T.position.set(x, 0.4, z + 0.33); g.add(T); s.tisch = s.dazu(g); }
  const voll = plan.an('verteilt') + 0.1;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 3, b: 24, z0: -8, z1: -18 } }); H.fliege(cam, [[Sz.ab, [1.5, 1.5, 6.7], [1.62, 1.16, 1.2], 46], [Sz.bis, [1.8, 1.45, 6.1], [1.7, 1.16, 1.2], 46]], t, { wackeln: 0.006 }); s.tisch.visible = true; const u = weich(voll, voll + 0.35, t), n = S(t * 7);
    s.figur(s.bruno, 1.3, 1.2, { hut: H.BLATT, gier: 0.45, koerper: 0.25, blick: [0.9, 0.3], gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, versatz: [0, 0.012 * Math.abs(n)], haelt: { r: becher(1, '#f2f0ea', 1, t), l: kanne() }, hand: { r: { ziel: [misch(0.3, 0.52, u), misch(0.9, 1.0, u)], vor: true }, l: { ziel: [-0.5, 0.9 + 0.01 * n], winkel: -0.12, vor: true } } }, t);
    s.figur(s.falk, 2.3, 1.0, { gier: -0.35, koerper: -0.25, blick: [-0.9, 0.3], gesicht: { augen: 'halb', brauen: 'streng', mund: u > 0.9 ? 'laecheln' : 'klein' }, nick: 0.12 * S(Math.max(0, t - voll - 0.3) * 8), hand: { l: { ziel: [-0.4, 0.86], form: 'schale', zeig: 2.6 }, r: [0.4, 0.74] } }, t);
    s.geht(1, -0.6 + 0.5 * (t - Sz.ab), -2.9, 1, 0.5 * t, t); s.geht(3, 4.0 - 0.6 * (t - Sz.ab), -3.1, -1, 0.6 * t, t); s.schein(0, [1.5, 1.8, 3.6], 9, 0xffdca8); s.ende(t);
  } };
} });
const stunden = (plan) => ({ id: 'stunden', ab: plan.an('Stundenlang') - 0.08, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t0 = Sz.ab + 0.12;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) { // schaut einem Helfer unter die Muetze
    s.neu(t, 'suchnacht', 1, { ferne: { x: -12, b: 22, z0: -7, z1: -16 }, plakat: null }); H.fliege(cam, [[Sz.ab, [-14.0, 1.5, 8.5], [-13.82, 1.4, 4.6], 48], [Sz.bis, [-13.9, 1.5, 8.0], [-13.82, 1.43, 4.6], 48]], t, { wackeln: 0.006 }); const u = H.feder((t - t0) * 1.2, 12, 6);
    s.figur(s.h[5], -13.35, 4.4, { gier: -0.15, blick: [-0.8, -0.9], gesicht: { augen: 'weit', brauen: 'hoch', mund: 'klein' }, hutversatz: [0.05 * u, -0.95 * u, 0.25 * u], hand: { r: [0.4, 0.74], l: [-0.34, 0.74] } }, t);
    s.figur(s.bruno, -14.45, 4.7, { hut: H.BLATT, gier: 0.5, koerper: 0.35, blick: [1, -0.7], neigung: 0.06, gesicht: { augen: 'offen', brauen: 'skeptisch', mund: 'klein' }, versatz: [0, 0.04 * u], ...mitLampe('r', 0.9, [0.42, 0.98]) }, t, { tief: -0.25, l: 1.5, b: 0.9, k: 0.6, echt: 0, hell: 12 }); s.geht(0, -16.2 + 0.8 * (t - Sz.ab), 0.4, 1, 0.8 * t, t); s.schein(0, [-13.9, 1.8, 6.4], 6, 0xffe0b0); s.ende(t);
  } };
} });
const hund = (plan) => ({ id: 'hund', ab: plan.an('Nur der') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('schaut ihn') - 0.12, tk = plan.an('komisch') - 0.05;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: -12, b: 22, z0: -7, z1: -16 }, plakat: null }); const i = schnitte(cam, [[0, [[Sz.ab, [-14.5, 0.75, 8.2], [-14.15, 0.78, 4.6], 50], [t1, [-14.0, 0.75, 7.9], [-13.95, 0.8, 4.6], 50]]], [t1, [[t1, [-13.6, 0.95, 7.9], [-13.85, 0.98, 4.7], 48], [Sz.bis, [-13.7, 0.98, 7.3], [-13.92, 1.0, 4.7], 48]]]], t); s.hund.g.visible = true;
    if (i === 0) { const r = t - Sz.ab, w = 0.62 * Math.min(r, 1.1), sn = S(t * 24); s.hund.zeige({ x: -15.35 + w, z: 4.85, r: 0, gang: r < 1.1 ? 'geht' : undefined, weg: w, fress: 0.9 + 0.06 * sn, nick: 0.01 * sn, schwanz: 0.8 }, cam, t, { lid: 0.45, blick: [0, -0.3], laune: 0 }); s.figur(s.bruno, -13.5, 4.5, { hut: H.BLATT, gier: 0.45, koerper: 0.3, blick: [1, 0], gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.04 * S(t * 4), ...mitLampe('r', 0.1 + 0.2 * S(t * 3), [0.44, 0.9]) }, t, { l: 4, tief: 0.2, echt: 0, hell: 30 }); }
    else { const k = weich(tk, tk + 0.28, t); s.hund.zeige({ x: -14.1, z: 5.15, r: misch(0.15, -0.95, k), sitz: 1, kopf: misch(0.3, 0.02, k), dreh: misch(0.25, -0.1, k), neig: 0.28 * k, schwanz: 0 }, cam, t, { lid: misch(0.1, 0.34, k), unten: 0.3 * k, hoch: k > 0.5 ? [-0.1, 0.55] : 0, blick: [misch(0.2, 0, k), misch(0.45, 0, k)], laune: -0.45 }); s.figur(s.bruno, -13.4, 4.3, { hut: H.BLATT, gier: 0.35, koerper: 0.3, blick: [1, -0.2], gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.05 * S(t * 5), ...mitLampe('r', 0.12 + 0.2 * S(t * 3), [0.44, 0.9]) }, t, { l: 4, tief: 0.2, echt: 0, hell: 30 }); }
    s.geht(1, -15.4 + 0.6 * (t - Sz.ab), -0.6, 1, 0.6 * t, t); s.schein(0, [-13.9, 1.5, 6.6], 8, 0xffe2b8); s.ende(t);
  } };
} });
const MEGA = griff((c, z) => { c.translate(1, -7); flaeche(c, [[-7, -3], [10, -10.5], [10, 10.5], [-7, 3]], '#f2f0ea', z.w, { ecke: 0.12 }); flaeche(c, [[10, -11.5], [13, -11.5], [13, 11.5], [10, 11.5]], '#e8482c', z.w, { ecke: 0.4 }); flaeche(c, [[-9.5, -4], [-6.5, -4], [-6.5, 4], [-9.5, 4]], '#2a2230', z.w, { ecke: 0.4 }); }, { seite: 1, kante: 3.2, dreh: 0, tief: 7 });
const ruf = (plan) => ({ id: 'ruf', ab: plan.an('Dann ruft einer') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('Bruno! Bruno') - 0.1, t2 = plan.an('Bruno Kleinschmidt') - 0.05;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 2, b: 26, z0: -8, z1: -18 } }); const i = schnitte(cam, [[0, [[Sz.ab, [-3.4, 0.95, 6.6], [-3.0, 1.5, 2], 50], [t1, [-3.1, 0.95, 5.9], [-2.85, 1.52, 2], 50]]], [t1, [[t1, [2.1, 1.4, 5.5], [1.35, 1.3, 1.5], 48], [Sz.bis, [2.95, 1.4, 4.9], [2.3, 1.34, 1.5], 48]]]], t); const r = t - Sz.ab;
    if (i === 0) { const laut = weich(Sz.ab + 0.25, Sz.ab + 0.5, t), v = laut * (0.5 + 0.5 * Math.abs(S(t * 8))); s.figur(s.h[5], -3.25, 2, { gier: 0.55, koerper: 0.3, neigung: -0.08 * laut, gesicht: { augen: 'gekniffen', brauen: 'hoch', mund: 'schrei' }, sprechen: v, kopfneig: 0.02 * S(t * 30) * laut, haelt: { r: MEGA }, hand: { r: { ziel: [0.5, misch(0.9, 1.24, laut)], winkel: -0.1, vor: true, ellbogen: -1 }, l: [-0.42, 0.9] } }, t); s.geht(0, -4.9 + 0.5 * r, -1.0, 1, 0.5 * t, t); s.geht(3, -1.0 - 0.5 * r, -1.6, -1, 0.5 * t, t); s.geht(1, -1.9 - 0.4 * r, -4.0, -1, 0.4 * t, t); s.schein(0, [-2.6, 1.7, 4], 6, 0xffe0b0); }
    else { const w = 0.55 * (t - t1), x = 1.35 + w, ruft = t > t2; // Bruno ruft eifrig seinen eigenen Namen mit
      s.figur(s.bruno, x, 1.6, { haltung: 'geht', richtung: 0.5, laufphase: w / 0.96, hut: H.BLATT, gier: 0.3 + 0.2 * S(t * 3), blick: [0.8, -0.2], gesicht: ruft ? { augen: 'zu', brauen: 'hoch', mund: 'schrei' } : { augen: 'offen', brauen: 'hoch', mund: 'o' }, sprechen: ruft ? redet(plan, t, t2, Sz.bis) : 0, neigung: ruft ? -0.08 : 0, ...mitLampe('r', 0.1, [0.46, 0.9], { hand: { l: { ziel: [-0.52, 1.1], form: 'offen', zeig: 2.3 } } }) }, t, { l: 5, tief: 0.2, echt: 0, hell: 40 }); s.geht(2, 0.05 + w, 0.7, 1, w, t, { pose: { gesicht: { augen: 'gekniffen', brauen: 'hoch', mund: 'schrei' }, sprechen: redet(plan, t, t1, Sz.bis) } }); s.geht(3, 2.9 + w, -0.6, 1, w, t); s.geht(1, -0.2 + w, -2.9, 1, w, t); s.schein(0, [2, 1.8, 3.8], 6, 0xffe0b0); }
    s.ende(t);
  } };
} });
// Staerkster Moment: alle laufen weiter, nur Bruno steht. Die Zeit friert ein, die Kamera faehrt um ihn, hinter seinem Kopf kommt sein Plakat hervor
const stehen = (plan) => ({ id: 'stehen', ab: plan.an('bleibt') - 0.42, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, ts = plan.an('stehen') + 0.1, tm = plan.an('Moment') - 0.1, ti = plan.an('ja ich') - 0.05, bis = Sz.bis, P = [0.1, 2.15];
  if (!s.flocken) { const g = new THREE.BufferGeometry(), R0 = H.rng(7), p = []; for (let i = 0; i < 40; i++) p.push((R0() - 0.5) * 5, R0() * 2.6, (R0() - 0.5) * 5); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.flocken = s.dazu(new THREE.Group()); const geo = H.blattgeo(0.045), m = H.blattstoff(); s.fl = Array.from({ length: 26 }, (_, i) => { const q = H.mesh(geo, m, { oid: H.newId() }); q.userData.o = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2], R0() * 6]; s.flocken.add(q); return q; }); }
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    const tf = t < tm ? t : tm + (1 - Math.exp(-(t - tm) * 7)) / 7; s.neu(tf, 'suchnacht', 1, { ferne: { x: 0, b: 26, z0: -8, z1: -18, dir: 1 } });
    H.umkreise(cam, P, [[Sz.ab, 190, 3.5, 1.35, 1.24, 48, 0.1], [ts, 180, 3.3, 1.35, 1.26, 48, 0.05], [ti, 112, 3.2, 1.4, 1.32, 48, -0.34], [bis, 106, 2.95, 1.42, 1.34, 48, -0.36]], t, { wackeln: 0.005 });
    const w0 = 1.0 * (Math.min(t, ts) - ts), halt = klemm((ts - t) / 0.3), x = P[0] + w0, rr = t - ti, ich = weich(ti, ti + 0.18, t), denk = t > tm && t < ti;
    const f = s.figur(s.bruno, x, P[1], { ...(halt > 0 ? { haltung: 'geht', laufphase: w0 / 0.96, richtung: 0.5 } : {}), hut: H.BLATT, gier: halt > 0 ? 0.5 : 0.1, koerper: 0.1, blick: denk ? [0.6 * S((t - tm) * 3.4), -0.8] : [0, 0], blinzeln: false, gesicht: ich > 0.4 ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : denk ? { augen: 'offen', brauen: 'skeptisch', mund: 'klein' } : { augen: 'weit', brauen: 'keine', mund: 'o' }, sprechen: redet(plan, t, tm, bis), stoss: 0.3 * stoss(t, ti, 0.45, 5), ...mitLampe('r', misch(-0.1, -1.05, weich(ts, ts + 0.5, t)), [0.44, misch(0.9, 0.78, weich(ts, ts + 0.5, t))], { ellbogen: -1, hand: { l: ich > 0.02 ? { ziel: [misch(-0.44, -0.2, ich), misch(0.72, 0.92, ich)], form: 'finger', zeig: 0.9, vor: true, ellbogen: 1 } : [-0.42, 0.72] } }) }, t, { l: 3, tief: 0.1, echt: 0, hell: 30 }); void rr;
    // alle anderen laufen weiter
    const q = tf - Sz.ab; for (const [i, x0, d, z, v] of [[0, -3.6, 1, -1.6, 1.25], [1, -2.2, 1, -3.0, 1.2], [3, -5.2, 1, -2.4, 1.3], [5, -6.4, 1, -3.9, 1.2], [4, -1.3, 1, 4.4, 1.25], [6, 0.7, 1, 0.95, 1.25], [2, 0.5, 1, 3.3, 1.15], [7, 2.6, 1, 1.5, 1.1]]) { if (i === 4) continue; const w = v * q, px = x0 + d * w, vor = new V(px, 1.3, z).sub(cam.position).dot(cam.getWorldDirection(new V())), k = weich(2.4, 4, vor); s.geht(i, px, z, d, w, tf, { strahl: { k } }); if (vor < 1.9) s.h[i].g.visible = false; }
    s.flocken.visible = true; s.fl.forEach((m) => { const [a, b, c, e] = m.userData.o, y = (((b - 0.14 * t) % 2.6) + 2.6) % 2.6; m.position.set(P[0] + a + 0.15 * S(t * 0.9 + e), y + 0.15, P[1] + c + 0.1 * S(t * 0.7 + e)); m.rotation.set(t * 0.8 + e, e, t * 0.6); });
    const k = f.punkt(f.stand.kopf[0] * f.r + 0.12, f.stand.kopf[1] * f.r - 0.16, 0.06), d = new V(0.45, 0.1, 0).applyQuaternion(cam.quaternion); s.atem.zeige(k, d, t, t > ts ? 1 : 0, 1.35); s.plakatB.userData.blatt.material.color.setScalar(0.92 + 0.16 * ich); s.schein(0, [cam.position.x * 0.5 + 0.2, 1.8, cam.position.z * 0.6 + 0.9], 7, 0xffe0b0); s.schein(1, [0.5, 1.9, 1.3], 4 * ich, 0xffd8a0); s.ende(t);
  } };
} });
export const teil = (plan) => [baum(plan), kaffee(plan), stunden(plan), hund(plan), ruf(plan), stehen(plan)];
