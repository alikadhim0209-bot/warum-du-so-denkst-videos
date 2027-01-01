// Teil 4: der stärkste Moment. Tuer offen, Regen, Scheibenwischer als Takt, Hundeaugen im Rueckspiegel. Nur drei Einstellungen.
import { THREE, V, H, M, BODEN, SITZ, PI, sin, cos, weich, lin, misch, szene, pendel, Fahrt } from './bushund_hilfe.js';
import { aufSitz, parkschild } from './bushund_2.js';
export const TAKT = 1.28; export const wisch = (t, t0 = 0) => 0.5 - 0.5 * cos((2 * PI * (t - t0)) / TAKT);
const regen = (plan) => { const t0 = plan.an('Dann kommt') - 0.06, tp = plan.an('Der Park') - 0.06, ts = plan.an('Er schaut Herrn') - 0.32;
  return szene('regen', t0, 'regen', (plan, Sz) => { const f = new Fahrt([[t0, 5.2], [tp - 0.9, 4.2], [tp + 0.1, 0.9]], -38); return [
    [t0, (s, t, a, b) => { s.fahre(t, { fahrt: f, wischer: wisch(t, t0) }); s.kam([[a, [7.9, 1.72, -0.5], [4.2, 1.72, -0.5], 41], [b, [7.1, 1.72, -0.5], [4.2, 1.74, -0.52], 38]], t); s.brumm({ gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, schaut: [9, 1.8, -0.5] }, t); s.leute(t, { nur: ['oma', 'mutter', 'zeitung'] }); aufSitz(s, t, { r: -0.1, hoch: 0.05, wedel: 0 }, H.sanft); }],
    [tp, (s, t, a, b) => { const o = weich(plan.an('Tür') - 0.1, plan.an('Tür') + 0.55, t); s.fahre(t, { x: -29, tuer: o, wischer: wisch(t, t0) }); parkschild(s); s.kam([[a, [4.34, 1.78, -0.42], [2.72, 1.5, 0.9], 62], [b, [4.0, 1.72, -0.22], [2.55, 1.52, 0.9], 56]], t); aufSitz(s, t, { r: -0.1, dreh: misch(-0.7, 0.5, weich(b - 1.15, b - 0.7, t)), hoch: 0.02, wedel: 0, ohr: -0.03 }, H.sanft, { pendel: pendel(t, { t0: a, k: 0.4, d: 0.9, takt: 0 }) }); }],
    // Hundeaugen im Spiegel; die Wischer laufen dahinter im Takt
    [ts, (s, t, a, b) => { s.fahre(t, { x: -29, tuer: 1, wischer: wisch(t, t0) }); s.kam([[a, [3.2, 2.14, -0.3], [4.28, 2.14, -0.285], 60], [b, [3.28, 2.16, -0.29], [4.28, 2.16, -0.28], 57]], t, { wackeln: 0.0015 }); const c2 = { r: 0.08, dreh: 0.38, hoch: 0.3, neig: 0.16 * weich(a + 0.7, a + 1.5, t), wedel: 0 }, g = { ...H.bitte, blick: [0, 0.15] }; aufSitz(s, t, c2, g, { pendel: 0.02 * sin(t) });
      s.bus.spiegelbild(s.R, s.scene, [4.1, 2.25, -0.25], [2.3, 1.745, 0.775], 13.6 - 1.4 * lin(a, b, t), (c) => aufSitz({ ...s, hund: s.hund, cam: c }, t, c2, g)); }],
  ]; }); };
export const teil = (plan) => [regen(plan)];
