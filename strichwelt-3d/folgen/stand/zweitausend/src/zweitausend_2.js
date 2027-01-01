// Folge "zweitausend", Teil 2: Bildschirm, leerer Raum, die Putzfrau, der Brief (Einstellungen 8 bis 15)
import * as H from './zweitausend_hilfe.js';
import { V, THREE, PUTZ, LICHT, klemm, weich, stoss, misch, Figur, Kamera, redet, blick, zu } from './zweitausend_hilfe.js';
export const EP = [-1.1, 0.75], PP = [-1.74, 0.97]; // Eimer, Putzfrau

const putzfrau = (plan) => ({ id: 'putzfrau', ab: plan.an('Auf dem Bildschirm steht') - 0.12, bau(R, plan, S) {
  const o = H.raum(R), cam = new Kamera(60), frau = new Figur(PUTZ, { licht: LICHT }), hd = new H.Haende(), e = new H.Eimer(o.W); o.scene.add(frau.g, hd.g, e.g);
  const t0 = S.ab, tM = plan.an('Das merkt doch keiner') - 0.1, tO = plan.an('Oder Da quietscht ein'), tQ = plan.an('Da quietscht ein Eimer') - 0.12, tP = plan.an('Die Putzfrau schaut dich an'), tL = plan.an('Letzte Woche hatte hier') - 0.12, tW = plan.an('Und was hat er gemacht') - 0.12, tF = plan.an('Einen riesigen Fernseher gekauft') - 0.12, tR = plan.an('riesigen Fernseher gekauft'), tWr = plan.an('Sie wringt den Lappen') - 0.12, tG = plan.an('Ganz langsam Und dann'), tB = plan.an('Und dann kam der Brief') - 0.12, tBr = plan.ende('dann kam der'), TE = S.bis;
  // Tropfen aus dem Lappen
  const tm = new THREE.MeshStandardMaterial({ color: 0xa9d4e6, roughness: 0.15, emissive: 0x4a7a90, emissiveIntensity: 0.4 }), tr = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), tm); m.scale.y = 1.7; m.userData.kind = 'noink'; o.scene.add(m); return m; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const a1 = zu([0.25, 1.5, 0.3], [-1.3, 1, 0.83])[0], an = zu([-0.25, 1.5, 0.45], [PP[0], 1, PP[1]])[0], i = blick(cam, [
      [t0, [[t0, [0, 1.5, 0.45], 180, -1, 56], [tM, [0, 1.52, 0.2], 180, 0, 55]]],
      [tM, [[tM, [0.4, 1.5, 0.3], 222, -5, 64], [tO - 0.15, [0.35, 1.5, 0.32], 282, -6, 62], [tQ, [0.3, 1.5, 0.32], 285, -7, 61]], { ruheAn: true, ruheAus: true }],
      [tQ, [[tQ, [0.25, 1.5, 0.3], a1, -31, 58], [tP - 0.1, [0.2, 1.5, 0.31], a1, -33, 57], [tP + 0.75, [0.12, 1.5, 0.33], a1, -5.5, 56], [tL, [0.08, 1.5, 0.34], a1, -4.5, 55]], { ruheAn: true }],
      [tL, [[tL, [-0.4, 1.5, 0.5], an, -5, 54], [tW, [-0.56, 1.5, 0.55], an, -4, 52]]],
      [tW, [[tW, [0.2, 1.5, 0.32], an + 1, -12, 65], [tF, [0.12, 1.5, 0.34], an + 1, -11, 63]]],
      [tF, [[tF, [0.02, 1.5, 0.37], an, -8, 60], [tWr, [0.1, 1.5, 0.35], an, -8, 62]]],
      [tWr, [[tWr, [0.06, 1.44, 0.36], an, -19, 63], [tB, [-0.06, 1.4, 0.4], an, -20, 61]]],
      [tB, [[tB, [0.0, 1.5, 0.38], an, -11, 60], [TE, [-0.2, 1.5, 0.45], an, -12, 57]]]], t);
    // Eimer rollt herein und bleibt stehen
    const rs = weich(tQ - 0.25, tP + 0.15, t), ro = klemm((t - tQ + 0.35) / (tP + 0.25 - tQ + 0.35)), wr = 1 - (1 - ro) * (1 - ro), sx = misch(-2.75, EP[0], wr), sz = misch(0.9, EP[1], wr), dr = Math.atan2(cam.position.x - sx, cam.position.z - sz), roll = ro < 1 ? 1 : 0, sicht = t > tO - 0.25;
    e.g.visible = sicht; e.zeige(i < 2 ? -3.3 : sx, i < 2 ? 0.95 : sz, i < 2 ? 1.5 : Math.atan2(0.2 - EP[0], 0.35 - EP[1]), wr * 1.7, t, roll);
    // Putzfrau
    const d = [PP[0] - EP[0], PP[1] - EP[1]]; frau.g.position.set(i < 2 ? -3.95 : sx + d[0], 0, i < 2 ? 0.97 : sz + d[1]);
    const sp = redet(plan, t, tL, tW - 0.1) + redet(plan, t, tF, plan.ende('riesigen Fernseher gekauft')) + redet(plan, t, tB, TE), gl = e.griff(1), gr = e.griff(-1), stange = { l: { ziel: gl, form: 'faust', vor: true }, r: { ziel: gr, form: 'faust', vor: true } };
    let P = {};
    if (i <= 3) P = { hand: stange, beine: roll && i === 2 ? 'geht' : 'steht', laufphase: wr * 1.7, neigung: i === 2 ? 0.06 * (1 - ro) : 0, gesicht: { augen: t > tP + 1.2 ? 'halb' : 'offen', brauen: i === 3 ? 'skeptisch' : 'normal', mund: i === 3 ? 'schief' : 'zu' }, sprechen: i === 3 ? sp : 0, kopfneig: i === 3 ? 0.06 * Math.sin(t * 1.5) + 0.06 : 0.02 * Math.sin(t * 2) };
    else if (i === 4) { const hb = weich(tW + 0.9, tW + 1.3, t); P = { hand: stange, gesicht: { augen: hb > 0.5 ? 'halb' : 'offen', brauen: hb > 0.5 ? 'skeptisch' : 'normal', mund: hb > 0.5 ? 'laecheln' : 'zu' }, kopfneig: 0.14 * hb }; }
    else if (i === 5) { const u = weich(tR - 0.35, tR + 0.25, t), w = misch(0.16, 0.53, u) + 0.012 * Math.sin(t * 6) * u; P = { hand: { l: { ziel: [-w, misch(1.0, 1.1, u)], form: 'faust', vor: true }, r: { ziel: [w, misch(1.0, 1.1, u)], form: 'faust', vor: true } }, vorne: H.lappen('tv', misch(0.5, 1, u), t), gesicht: { augen: 'offen', brauen: 'hoch', mund: 'zu' }, sprechen: sp, kopfneig: 0.05 * Math.sin(t * 2.4), stoss: 0.15 * stoss(t, tR + 0.05, 0.5, 3) }; }
    else if (i === 6) { const u = weich(tWr, TE - 2, t) * 0.6 + 0.4 * weich(tG - 0.1, tG + 0.9, t), dy = 0.07 * u * Math.sin(t * 1.5); P = { hand: { l: { ziel: [-0.25 + 0.03 * u, 0.97 - dy], form: 'faust', vor: true }, r: { ziel: [0.25 - 0.03 * u, 0.97 + dy], form: 'faust', vor: true } }, vorne: H.lappen('dreh', u, t), gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' }, kopfneig: 0.05 + 0.05 * u, blinzeln: t < tG }; }
    else { const u = weich(tB, tBr, t); P = { arme: { l: 'haengt' }, hand: { r: { ziel: [misch(0.02, 0.06, u), misch(0.62, 0.86, u)], form: 'faust', vor: true, winkel: 0.05 * Math.sin(t * 3) - 0.1 } }, haelt: u > 0.06 ? { r: H.umschlag } : undefined, gesicht: { augen: 'halb', brauen: u > 0.9 ? 'hoch' : 'normal', mund: 'zu' }, sprechen: sp, kopfneig: -0.08 * u }; }
    frau.zeige({ haltung: 'steht', schaut: cam, blick: [0, 0.02], gurt: H.schuerze, ...P, sichtbar: sicht && i > 0 }, cam, t);
    // Tropfen
    { const p = frau.punkt(0, 0.9), r = p.clone().sub(cam.position), q = cam.position.clone().addScaledVector(r, Math.hypot(EP[0] - cam.position.x, EP[1] - cam.position.z) / Math.hypot(r.x, r.z)); tr.forEach((m, k) => { const T = 0.9, s = (t * 1 + k * 0.1 * 1.07) % T, y = q.y - 4.9 * s * s; m.visible = i === 6 && t > tWr + 0.25 && y > 0.4 && (k % 2 === 0 || t > tG - 0.1); m.position.set(q.x + 0.035 * Math.sin(k * 5), y, q.z + 0.03 * Math.cos(k * 3)); }); }
    // deine Haende
    const ge = i === 4 ? 0.05 * Math.sin((t - tW) * 5) * Math.exp(-klemm(t - tW - 1.6, 0, 9) * 3) : 0, zk = i === 1 ? 0.18 * weich(tO - 0.5, tO + 0.1, t) : i === 2 ? 0.14 : 0;
    hd.geld(cam, t, i === 4 ? { ort: [ge, -0.93 + 0.4 * ge], gr: 0.68, zit: 1.8 } : i === 6 ? { ort: [0, -1.6], gr: 0.5, zit: 0.5 } : { ort: [0, -1.0 - zk], zit: i === 1 ? 1.5 : i === 2 ? 1.5 : 0.5, gr: i === 5 || i === 7 ? 0.58 : 0.64 });
    o.zeige(t, { flur: t > tO - 0.12 ? (t < tO + 0.16 && Math.sin(t * 60) > 0 ? 0.35 : 1) : 0 });
  } };
} });
export const teil2 = (plan) => [putzfrau(plan)];
