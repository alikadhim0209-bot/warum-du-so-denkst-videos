// Teil 4: der stärkste Moment. Tuer offen, Regen, Scheibenwischer als Takt, Hundeaugen im Rueckspiegel. Nur drei Einstellungen.
import { THREE, V, H, M, BODEN, SITZ, PI, sin, cos, weich, lin, misch, szene, pendel, Fahrt } from './bushund_hilfe.js';
import { aufSitz, parkschild } from './bushund_2.js';
export const TAKT = 1.28; export const wisch = (t, t0 = 0) => 0.5 - 0.5 * cos((2 * PI * (t - t0)) / TAKT);
const regen = (plan) => { const t0 = plan.an('Dann kommt') - 0.06, tp = plan.an('Der Park') - 0.06, ts = plan.an('Er schaut Herrn') - 0.72, tb = plan.an('nur an') - 0.6;
  return szene('regen', t0, 'regen', (plan, Sz) => { const f = new Fahrt([[t0, 5.2], [tp - 0.9, 4.2], [tp + 0.1, 0.9]], -38); return [
    [t0, (s, t, a, b) => { s.fahre(t, { fahrt: f, wischer: wisch(t, t0) }); s.kam([[a, [7.9, 1.72, -0.5], [4.2, 1.72, -0.5], 41], [b, [7.1, 1.72, -0.5], [4.2, 1.74, -0.52], 38]], t); s.brumm({ gesicht: { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, schaut: [9, 1.8, -0.5] }, t); s.leute(t, { nur: ['oma', 'mutter', 'zeitung'] }); aufSitz(s, t, { r: -0.1, hoch: 0.05, wedel: 0 }, H.sanft); }],
    // die offene Tuer, draussen der Park: Kalle schaut hinaus, schaut zu Brumm, ruehrt sich nicht
    [tp, (s, t, a, b) => { const o = weich(plan.an('Tür') - 0.3, plan.an('Tür') + 0.3, t); s.fahre(t, { x: -1.2, tuer: o, wischer: wisch(t, t0) }); s.kam([[a, [2.72, 1.56, -1.02], [3.5, 1.36, 1.1], 68], [b, [2.8, 1.54, -0.94], [3.5, 1.36, 1.1], 65]], t); s.hund('kalle', 3.12, BODEN, 0.3, { r: -1.25, sitz: 1, dreh: misch(-0.3, 1.15, weich(ts - 0.8, ts - 0.35, t)), wedel: 0, ohr: -0.03 }, t, H.sanft, { pendel: pendel(t, { t0: a, k: 0.4, d: 0.9, takt: 0 }) }); }, 'park'],
    // Hundeaugen im Spiegel; die Wischer laufen dahinter im Takt
    [ts, (s, t, a, b) => { s.fahre(t, { x: 0, tuer: 1, wischer: wisch(t, t0) }); s.kam([[a, [3.2, 2.14, -0.3], [4.28, 2.14, -0.285], 60], [b, [3.28, 2.16, -0.29], [4.28, 2.16, -0.28], 57]], t, { wackeln: 0.0015 }); const c2 = { r: 0.08, dreh: 0.3, sitz: 1, hoch: 0.3, neig: 0.16 * weich(a + 0.4, a + 1.0, t), wedel: 0 }, g = { ...H.bitte, blick: [0, 0.15] }; s.hund('kalle', 2.7, BODEN, 0.15, c2, t, g, { pendel: 0.02 * sin(t) });
      s.bus.spiegelbild(s.R, s.scene, [4.1, 2.25, -0.25], [2.7, 1.3, 0.12], 16.5 - 1.5 * lin(a, b, t), (c) => s.hund('kalle', 2.7, BODEN, 0.15, c2, t, g)); }, 'park'],
    // sein Laecheln verschwindet
    [tb, (s, t, a, b) => { s.fahre(t, { x: 0, tuer: 1, wischer: wisch(t, t0) }); s.kam([[a, [4.56, 1.82, -0.06], [3.62, 1.8, -0.72], 67], [b, [4.5, 1.82, -0.1], [3.62, 1.8, -0.72], 65]], t, { wackeln: 0.0015 }); const q = t - a; s.brumm({ schaut: [4.28, 2.3, -0.28], nick: misch(0.1, -0.04, weich(0.35, 0.9, q)), kopfneig: 0.05 * weich(0.4, 0.9, q), blinzeln: false, gesicht: q < 0.42 ? { augen: 'offen', brauen: 'normal', mund: 'laecheln' } : q < 0.66 ? { augen: 'offen', brauen: 'normal', mund: 'zu' } : { augen: 'gross', brauen: 'traurig', mund: 'klein' } }, t); }, 'park'],
  ]; }); };
export const teil = (plan) => [regen(plan)];
