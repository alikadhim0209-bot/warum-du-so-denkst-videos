// Saetze 4 und 5: um die Ecke, Gestaendnis, Warten, Wind, Sturz, Stille, Lachen
import * as H from './pappe_hilfe.js';
import { THREE, V, PI, klemm, weich, misch, stoss, rng } from './pappe_hilfe.js';
import { abend, fallen } from './pappe_1.js';
import { Rad } from './pappe_rad.js';
import { moped, kuchen, blase } from './pappe_dinge.js';
import { FARBEN } from './pappe_bahnhof.js';
const E0 = [1.16, 0, -0.8];
// Blaetter im Wind (Richtung -x), am Boden rollend; w = Windstaerke 0..1, s = zurueckgelegter Weg
class Blaetter { constructor(n = 46, seed = 4) { const z = rng(seed), s = new THREE.Shape(); s.moveTo(-0.07, 0); s.quadraticCurveTo(0, 0.07, 0.07, 0); s.quadraticCurveTo(0, -0.07, -0.07, 0); const geo = new THREE.ShapeGeometry(s, 6), F = [0xe8862a, 0xd9482a, 0xf0b52e, 0x9aae3a]; this.g = new THREE.Group(); this.L = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: F[i % 4], side: 2 })); m.userData.kind = 'noink'; m.castShadow = true; this.g.add(m); return { m, x: z() * 14, z: -3.4 + z() * 6.4, h: z() ** 2, p: z() * 6.3, v: 0.75 + z() * 0.6, r: 1 + z() * 2 }; }); }
  zeige(weg, w, t) { for (const l of this.L) { const s = weg * l.v, x = 7 - ((l.x + s) % 14), y = 0.03 + w * (0.06 + 1.9 * l.h) * (0.55 + 0.45 * Math.sin(s * 1.7 + l.p)); l.m.position.set(x, y, l.z + 0.25 * w * Math.sin(s * 1.3 + l.p)); l.m.rotation.set(-PI / 2 + w * 1.4 * Math.sin(s * l.r * 1.6 + l.p), 0, l.p + s * l.r * 1.1); l.m.scale.setScalar(1.15); } } }
export function teil(plan) {
  const a = (w, n) => plan.an(w, n), e = (w, n) => plan.ende(w, n), t0 = a('Ede kommt'), tst = a('Und erstarrt') - 0.12, dr = a('Drei') - 0.05, mo = a('Ein Moped'), ku = a('Kuchen') - 0.08, sg = a('Der Polizist sagt'), em = a('Eine Minute'), zm = a('Zehn'), wi = a('Dann kommt'), fa = a('Und der Polizist'), um = a('um', a.length ? undefined : 0), la = a('Ede lacht'), sch = a('schlapp') - 0.1, kl = a('Er klemmt');
  const auf = plan.an('fällt') + 0.56, kb = auf - H.STURZ.dauer, face = auf + 0.68; void um;
  return [{ id: 'ecke', ab: t0, bau(R, p) {
    const s = abend(R), { o, cam, ede, pm } = s; if (!s.x) { const B3 = [0, 1, 2].map((i) => { const r = new Rad(o.W, { farbe: FARBEN[[0, 1, 3][i]][0], art: FARBEN[[0, 1, 3][i]][1] }), b = blase(); o.scene.add(r.g, b); return { g: r.g, b, r }; }), M = { g: moped(o.W), b: blase() }, K = { g: kuchen(o.W), b: blase() }, bl = new Blaetter(), st = H.effekt.staub({ ort: [-0.95, 0.04, 0], t0: auf, groesse: 0.9, dauer: 0.8, dichte: 0.35 }); o.scene.add(M.g, M.b, K.g, K.b, bl.g, st.g); s.x = { B3, M, K, bl, st }; const ru = s.ruhe; s.ruhe = () => { ru(); for (const q of [...B3, M, K]) q.g.visible = q.b.visible = false; bl.g.visible = st.g.visible = false; }; }
    const X = s.x; return { scene: s.scene, look: s.look, cam, zeige(t) {
      s.ruhe(); const li = 1122; H.schnitte(cam, [
        [t0, [[t0, [2.3, 1.15, 2.6], [4.9, 1.05, -2.6], 50], [tst, [1.5, 1.35, 2.7], [3.3, 1.1, -1.9], 50]]],
        [tst, [[tst, [0.16, 1.5, 1.35], [1.16, 1.34, -0.8], 50], [dr, [0.35, 1.48, 0.85], [1.16, 1.42, -0.8], 50]]],
        [dr, [[dr, [0.0, 1.6, 2.15], [1.14, 1.52, -0.8], 50], [mo, [0.1, 1.62, 1.85], [1.14, 1.54, -0.8], 50]]],
        [mo, [[mo, [0.42, 1.62, 2.1], [1.14, 1.54, -0.8], 50], [sg, [0.5, 1.62, 1.9], [1.14, 1.56, -0.8], 50]]],
        [sg, [[sg, [1.5, 0.5, 0.62], [0, 1.22, 0], 50], [em, [1.18, 0.62, 0.4], [0, 1.34, 0], 50]]],
        [em, [[em, [2.75, 1.55, 3.5], [0.42, 1.55, -0.6], 50], [wi, [2.45, 1.5, 3.25], [0.42, 1.52, -0.6], 50]]],
        [wi, [[wi, [1.5, 1.0, 2.1], [0.12, 1.12, 0], 46], [fa, [1.25, 1.1, 1.9], [0.06, 1.15, 0], 46]]],
        [fa, [[fa, [1.9, 1.4, 4.1], [0.5, 1.15, -0.3], 50], [kb + 0.45, [1.6, 1.4, 4.2], [0.35, 1.1, -0.3], 51], [auf, [0.6, 1.55, 4.6], [-0.24, 0.86, -0.1], 58], [face, [0.52, 1.55, 4.5], [-0.26, 0.84, -0.1], 58]]],
        [face, [[face, [0.1, 1.28, 0.42], [1.16, 1.42, -0.8], 48], [sch, [0.2, 1.3, 0.3], [1.16, 1.42, -0.8], 48]]],
        [sch, [[sch, [0.5, 1.45, 3.4], [0.62, 0.98, -0.5], 50], [kl, [0.55, 1.4, 3.05], [0.68, 1.0, -0.5], 50]]],
      ], t);
      o.uhr.stelle(t < em ? li : t < zm ? li + 1 : li + 10, t * 1); let w = 0, kipp = 0, weg = 0;
      // Wind: nimmt zu, nach dem Aufschlag fast weg
      if (t >= wi) { const v = (x) => weich(wi + 0.3, wi + 1.3, x) * (1 - 0.85 * weich(auf - 0.2, auf + 0.5, x)); w = v(t); for (let q = wi; q < t; q += 0.05) weg += v(q) * 0.05 * 5.2; X.bl.g.visible = true; X.bl.zeige(weg + 2, w, t); }
      if (t >= fa) { const q = t - kb; kipp = q < 0 ? 0.05 * w * (1 + Math.sin(t * 8.5)) : H.STURZ.winkel(q); if (q < 0) kipp = misch(kipp, 0.1, weich(kb - 0.25, kb, t)); } else if (t >= wi) kipp = 0.045 * w * (1 + Math.sin(t * 8.5));
      const nach = t - auf, liegt = nach >= 0, fed = liegt ? 0.1 * Math.exp(-nach * 9) * Math.abs(Math.cos(nach * 22)) : 0, om = t > kb ? klemm((t - kb) / 1.41) : 0;
      pm.zeige({ kipp: kipp - fed * 0.35, bieg: liegt ? -0.24 * Math.exp(-nach * 8) * Math.cos(nach * 26) : 0.03 + 0.012 * Math.sin(t * 2) + 0.16 * w * (0.7 + 0.3 * Math.sin(t * 8.5)) * (1 - om) - 0.24 * om ** 3, flatter: [0.02 + 0.13 * w * (1 - om * 0.6) * (liegt ? 0 : 1), t * 16], dreh: 0.12 * w * Math.sin(t * 6.1) * (1 - om) });
      if (t >= auf) { X.st.g.visible = true; X.st.zeige(t, cam); }
      // Ede
      const zi = 0.01 * Math.sin(t * 47), hoch = { hand: { l: [-0.52 + zi, 1.62], r: [0.52 - zi, 1.62] }, handform: 'offen', schweiss: 0.9, versatz: [zi * 0.4, 0], koerper: -0.4, gier: -0.5, nach: pm.g, haltung: 'steht' };
      if (t < tst) { const q = t - t0, L = 1.75 * q, P = [[6.1, -4.9], [5.55, -2.9], [3.2, -1.5], [1.16, -0.8]]; let r = L + 0.9, i = 0, x = 0, z = 0, d; for (; i < 3; i++) { d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (r < d || i === 2) { const k = r / d; x = misch(P[i][0], P[i + 1][0], k); z = misch(P[i][1], P[i + 1][1], k); break; } r -= d; } ede.g.position.set(x, 0, z); s.sch.g.visible = false;
        ede.zeige({ haltung: 'geht', laufphase: L / H.SCHRITT.geht, nach: [P[i + 1][0], 0, P[i + 1][1]], gesicht: { augen: 'halb', brauen: 'frech', mund: 'klein' }, hand: { r: { ziel: [0.34, 0.86] } }, haelt: { r: schneider }, kopfneig: 0.05 * Math.sin(L * 5) }, cam, t); }
      else if (t < dr) { const q = t - tst, v = weich(0, 0.16, q), hh = weich(0.3, 0.48, q); ede.g.position.set(misch(1.5, 1.16, v), 0, -0.8); const nz = weich(0.42, 0.46, q); s.sch.g.visible = q > 0.34; fallen(s.sch.g, [1.5, 0.78, -0.5], q - 0.34, [0.2, 0.6, 0.35]); ede.zeige({ ...hoch, hand: { l: [-0.52 + zi, misch(0.85, 1.62, hh)], r: [misch(0.34, 0.52, hh), misch(0.86, 1.62, hh)] }, handform: q > 0.34 ? 'offen' : 'faust', haelt: q > 0.34 ? undefined : { r: schneider }, gesicht: q < 0.12 ? { augen: 'halb', brauen: 'frech', mund: 'klein' } : { augen: 'weit', brauen: 'hoch', mund: q > 0.3 ? 'schrei' : 'o' }, blinzeln: false, versatz: [nz * zi, 0.05 * stoss(t, tst + 0.14, 0.3, 2)] }, cam, t); }
      else { s.sch.g.visible = true; fallen(s.sch.g, [1.5, 0.78, -0.5], 9, [0.2, 0.6, 0.35]); ede.g.position.set(...E0);
        if (t < sg) { ede.zeige({ ...hoch, hand: { l: [-0.5 + zi, 1.3], r: [0.5 - zi, 1.3] }, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, sprechen: H.redet(p, t, dr, sg), nick: 0.1 * Math.sin(t * 7) }, cam, t); }
        else if (t < wi) { const q = weich(em, wi, t), b = (t > zm ? 0.16 : 0.05) * Math.sin(t * 2.6); ede.zeige({ ...hoch, hand: { l: [-0.52, 1.62 - 0.6 * q + b + zi], r: [0.52, 1.62 - 0.6 * q - b - zi] }, gesicht: t < zm ? { augen: 'weit', brauen: 'hoch', mund: 'wellig' } : { augen: 'gross', brauen: 'traurig', mund: 'zaehne' }, kopfneig: 0.05 * Math.sin(t * 2.6), blinzeln: t > zm }, cam, t); }
        else if (t < face) { const sh = t - auf; ede.zeige({ ...hoch, hand: { l: [-0.5, 1.4 + zi], r: [0.5, 1.4 - zi] }, wind: -0.9 * w, gesicht: t < kb + 0.3 ? { augen: 'weit', brauen: 'traurig', mund: 'wellig' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, schaut: t > kb ? pm.punkt(0, 1.4, 0) : pm.g, blinzeln: false, versatz: [0, 0.05 * stoss(t, auf + 0.02, 0.26, 2)] }, cam, t); void sh; }
        else if (t < sch) { const q = t - face, m = la - face; ede.zeige({ haltung: 'steht', nach: pm.g, hand: q < m - 0.1 ? { l: [-0.5, 1.4], r: [0.5, 1.4] } : { l: [-0.34, 1.0], r: [0.34, 1.0] }, handform: 'offen', koerper: -0.3, gier: -0.35, blick: [-0.3, q < m ? 0.8 : 0.2], nick: q < m ? 0.18 : 0, gesicht: q < 0.34 ? { augen: 'weit', brauen: 'hoch', mund: 'strich' } : q < m ? { augen: 'zu', brauen: 'hoch', mund: 'strich' } : q < m + 0.25 ? { augen: 'halb', brauen: 'frech', mund: 'schief' } : { augen: 'strahlend', brauen: 'hoch', mund: Math.sin(t * 19) > -0.2 ? 'schrei' : 'grinsen' }, blinzeln: false, versatz: [0, q > m + 0.25 ? 0.014 * Math.abs(Math.sin(t * 19)) : 0] }, cam, t); }
        else { const L = Math.sin(t * 20); ede.zeige({ haltung: 'steht', nach: pm.g, koerper: -0.2, gier: -0.25, hand: { l: [-0.17, 0.82] }, arme: { r: 'zeigt' }, neigung: 0.14 + 0.05 * L, nick: -0.2 + 0.08 * L, versatz: [0, 0.03 * Math.abs(Math.sin(t * 10))], gesicht: { augen: 'strahlend', brauen: 'hoch', mund: L > -0.3 ? 'schrei' : 'grinsen' }, blinzeln: false }, cam, t); } }
      // Beute ploppt auf
      const qt = cam.quaternion, rx = new V(1, 0, 0).applyQuaternion(qt), plop = (q, t1, x, y, r, sk, mitte, dreh = 0) => { if (t < t1) return; const k = klemm((t - t1) / 0.13), g = k < 1 ? k * 1.18 : 1 + 0.18 * Math.exp(-(t - t1 - 0.13) * 14) * Math.cos((t - t1 - 0.13) * 30), c = new V(1.16, y + 0.012 * Math.sin(t * 3 + x * 9), -0.8).addScaledVector(rx, x); q.g.visible = q.b.visible = true; q.b.position.copy(c).addScaledVector(new V(0, 0, 1).applyQuaternion(qt), -0.28); q.b.quaternion.copy(qt); q.b.scale.setScalar(r * g); q.g.quaternion.copy(qt).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, -0.35 + dreh, 0))); q.g.scale.setScalar(sk * g); q.g.position.copy(c).add(new V(mitte[0], mitte[1], 0).multiplyScalar(-sk * g).applyQuaternion(q.g.quaternion)); };
      if (t >= dr && t < mo) { const ts = [a('Drei'), a('Fahrräder'), a('gibt er')]; X.B3.forEach((q, i) => plop(q, ts[i], [-0.43, 0, 0.43][i], [2.26, 2.47, 2.26][i], 0.215, 0.25, [0, 0.45])); }
      if (t >= mo && t < sg) { plop(X.M, a('Moped'), -0.38, 2.26, 0.25, 0.25, [-0.1, 0.55]); plop(X.K, ku, 0.38, 2.26, 0.25, 0.4, [0, 0.3]); }
      o.zeige(t, cam);
    } }; } }];
}
// Bolzenschneider in der Hand (cm, Ursprung Faust)
export const schneider = (c, z) => { c.save(); c.rotate(-0.35); c.lineCap = 'round'; const l = (x0, y0, x1, y1, w, f) => { for (const [q, col] of [[w + 2, '#1d1019'], [w, f]]) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } }; for (const s of [-1, 1]) { l(s * 2, 2, s * 1, -24, 2.6, '#e02a1e'); l(s * 2.2, 8, s * 1.9, -5, 3.4, '#2a2830'); } l(0, -25, 0, -31, 6, '#6a7080'); for (const s of [-1, 1]) l(s * 2.4, -32, s * 0.7, -40, 2.8, '#b8bcc8'); c.restore(); };
