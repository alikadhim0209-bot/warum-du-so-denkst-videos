// Satz 3: Wache. Sparschwein, Riesendrucker, alle lachen
import * as H from './pappe_hilfe.js';
import { THREE, V, PI, klemm, weich, misch, stoss } from './pappe_hilfe.js';
import { wache, schwein, muenze, DX, DY, DZ, TH } from './pappe_wache.js';
const LACHER = [H.variante(H.KOLLEGE, { bart: undefined, haarfarbe: '#5a3a26', augenringe: false, saat: 0.9 }), H.variante(H.KIM, { haar: 'dutt', haarfarbe: '#2c2630', saat: 2.2 }), H.KOLLEGE];
export const lacht = (t, k = 0) => { const w = Math.sin(t * 19 + k), q = Math.sin(t * 2.1 + k * 2); return { arme: 'aufbauch', neigung: 0.1 * q + 0.03 * w, versatz: [0, 0.012 * Math.abs(w)], kopfneig: 0.12 * q, nick: -0.25 + 0.06 * w, blinzeln: false, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: w > -0.2 ? 'schrei' : 'grinsen' } }; };
export function teil(plan) {
  const a = (w, n) => plan.an(w, n), t0 = a('Viel zu'), t1 = a('Also'), t2 = a('Kollegen') - 0.1, t3 = a('Die ganze');
  return [{ id: 'wache', ab: t0, bau(R, p) {
    const w = wache(R), cam = new H.Kamera(48), kim = new H.Figur(H.KIM, { licht: w.li }), L = LACHER.map((l) => new H.Figur(l, { licht: w.li })), pm = new H.Pappmann(H.POLIZIST, { licht: w.li, fuss: false }), steh = new H.Pappmann(H.POLIZIST, { licht: w.li }), sau = schwein(w.U), mz = muenze(w.U); w.scene.add(kim.g, ...L.map((f) => f.g), pm.g, steh.g, sau, mz);
    return { scene: w.scene, look: w.look, cam, zeige(t) {
      for (const x of [kim.g, ...L.map((f) => f.g), pm.g, steh.g, sau, mz]) x.visible = false; w.uhr.stelle(615 + (t - t0) * 2, t);
      H.schnitte(cam, [
        [t0, [[t0, [0.35, 1.55, 1.75], [0.02, 1.36, -0.5], 50], [t1, [0.1, 1.5, 1.35], [0.02, 1.36, -0.5], 50]]],
        [t1, [[t1, [DX + 0.35, 1.5, 0.75], [DX, 0.66, -1.35], 50], [t2, [DX + 0.15, 1.95, 0.72], [DX, 0.62, -0.98], 50]]],
        [t2, [[t2, [0.15, 2.0, 1.55], [-1.2, 0.98, -1.15], 52], [t3, [-0.35, 2.12, 1.75], [-1.22, 0.92, -0.85], 52]]],
        [t3, [[t3, [0.3, 1.55, 4.15], [-0.12, 1.26, 0.9], 58], [t3 + 1.8, [-0.15, 1.6, 3.95], [-0.08, 1.3, 0.9], 58]]]], t);
      const nur = (f, x, z, po) => { f.g.visible = true; f.g.position.set(x, po.hoch || 0, z); f.zeige(po, cam, t); };
      if (t < t1) { const q = t - t0, rt = q * 26, sc = weich(0.1, 0.25, q) * (1 - weich(0.72, 0.85, q)), y = 1.16 + 0.04 * sc * Math.sin(rt); sau.visible = true; sau.position.set(0.02, y, -0.33); sau.rotation.set(0, 0.25, PI - 0.15 + 0.12 * sc * Math.sin(rt * 0.5)); nur(kim, 0, -0.56, { hand: { l: { ziel: new V(-0.14, y - 0.01, -0.3), vor: true }, r: { ziel: new V(0.18, y - 0.01, -0.3), vor: true } }, hoch: 0.16, blick: [0, 0.7], nick: 0.15, gesicht: { augen: 'halb', brauen: q > 0.7 ? 'skeptisch' : 'normal', mund: q > 0.75 ? 'traurig' : 'zu' }, schaut: q > 0.8 ? cam : undefined });
        // eine einzige Muenze faellt auf den Tresen und kreiselt aus
        const f = q - 0.36, h0 = 1.03, T = Math.sqrt((2 * (h0 - TH)) / 9.81); mz.visible = f > 0; const n = Math.max(0, f - T), b = n < 0.26 ? 1.27 * n - 4.905 * n * n : 0, k = klemm((n - 0.26) / 0.5), yy = f < T ? h0 - 4.905 * f * f : TH + 0.035 + b; mz.position.set(0.02 + 0.14 * klemm(n * 3), misch(yy, TH + 0.006, k), -0.16 + 0.1 * klemm(n * 3)); mz.rotation.set(PI / 2 * (1 - k) + 0.1, n * 22 * (1 - 0.5 * k), 0); }
      else if (t < t3) { // Drucker schiebt ruckweise
        const dau = t3 - 0.12 - t1, u = klemm((t - t1) / dau), N = 15, s = u * N, r = (Math.floor(s) + weich(0.12, 0.62, s % 1)) / N, ruck = Math.sin(t * 90) * 0.0016 * (u < 1 ? 1 : 0), aus = -0.02 + 2.03 * r; pm.g.visible = true; pm.g.rotation.set(-PI / 2, 0, 0); pm.g.position.set(DX, DY + 0.0, DZ + aus); pm.zeige({ bauch: 0.03, woelb: 0.05 * Math.sin(r * 9) }); for (const q of w.drucker.walzen) q.rotation.x = aus / 0.035; w.drucker.kopf.position.x = DX + 0.62 * Math.sin(t * 15); w.drucker.g.position.set(ruck, ruck * 0.6, 0); w.drucker.lampe.material.color.set(Math.floor(t * 8) % 2 ? 0x6affa0 : 0x1a6a3a);
        const tr = weich(t3 - 0.55, t3 - 0.25, t); nur(kim, -0.55, -0.95, { richtung: -0.5, arme: { r: 'inhueften' }, haelt: { l: { was: 'tasse', farbe: '#d8382a' } }, hand: { l: [misch(-0.4, -0.16, tr), misch(1.0, 1.14, tr)] }, schaut: new V(DX, 0.6, DZ + aus), gesicht: { augen: 'halb', brauen: 'normal', mund: t > t3 - 0.7 ? 'laecheln' : 'zu' } }); }
      else { steh.g.visible = true; steh.g.position.set(-0.2, 0, 1.0); steh.g.rotation.y = 0.08; steh.zeige({ bieg: 0.02 + 0.02 * Math.sin(t * 3), flatter: [0.03, t * 9] }); w.drucker.g.position.set(0, 0, 0); w.drucker.lampe.material.color.set(0x6affa0); nur(L[0], -1.0, 0.95, { ...lacht(t, 0), koerper: 0.5, gier: 0.5 }); nur(L[1], 0.42, 0.35, { ...lacht(t, 2), koerper: -0.5, gier: -0.5 }); nur(L[2], -0.72, 0.2, { ...lacht(t, 4), koerper: 0.35, gier: 0.3, haltung: 'steht', arme: { l: 'aufbauch', r: 'zeigt' } });
        const tr = weich(t3 + 0.5, t3 + 0.85, t) * (1 - weich(t3 + 1.45, t3 + 1.7, t)); nur(kim, 0.72, 1.25, { richtung: -0.25, arme: { r: 'inhueften' }, haelt: { l: { was: 'tasse', farbe: '#d8382a' } }, hand: { l: [misch(-0.32, -0.15, tr), misch(1.0, 1.16, tr)] }, gesicht: { augen: tr > 0.6 ? 'zu' : 'halb', brauen: 'normal', mund: tr > 0.5 ? 'klein' : 'laecheln' }, schaut: cam }); }
    } }; } }];
}
