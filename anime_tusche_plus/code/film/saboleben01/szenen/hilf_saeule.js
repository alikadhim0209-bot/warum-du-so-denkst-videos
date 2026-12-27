// hilf_saeule.js – Wassersäule aus Szene C04 des Ace-Films (ohne Körper), hier zum Wiederverwenden.
import { Object3D } from 'three';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { weich, huegel, klemme, mische, zufall, easeAus } from '../motor/zeit.js';
import { gruppe } from './hilf_plus.js';
const WASSER_HELL = 0xeef8fc, WASSER_SCH = 0xa9d0e6, WASSER_LINIE = 0x3c82b8;

/**
 * Wassersäule aus der Ferne (nur für C04): schießt hoch, steht kurz, fällt als Regen zurück. Dazu Ringe auf dem Wasser, ein paar Planken
 * und ein schwarzer Fetzen der Flagge, der herabsinkt und treibt. Kein Körper. u = Sekunden seit dem Einschlag.
 */
export function wasserSaeule(b, ebene, { hoehe = 560, breite = 120 } = {}) {
  const g = gruppe(b, ebene), st = b.stil, H = hoehe, B = breite;
  // Stamm: unten breit, oben schmaler, wellige Flanken. Wird in y gestreckt (0…1).
  const stamm = new Object3D();
  const li = [], re = [];
  for (let i = 0; i <= 10; i++) { const q = i / 10, w = B * (1 - 0.42 * q) + 10 * Math.sin(i * 1.9); li.push([-w + 8 * Math.sin(i * 1.3), q * H]); re.push([w + 8 * Math.sin(i * 1.7 + 1), q * H]); }
  stamm.add(form(st, chaikin([...li, ...re.reverse()], 1), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.8, ordnung: 2 }));
  stamm.add(flaeche(st, chaikin([[B * 0.2, 0], [B * 0.86, 0], [B * 0.5, H * 0.5], [B * 0.45, H * 0.96], [B * 0.22, H * 0.96], [B * 0.16, H * 0.5]], 2), WASSER_SCH, { ordnung: 3 }));   // Schattenseite rechts (Licht von links oben)
  for (const [x, w] of [[-B * 0.5, 7], [-B * 0.12, 5], [B * 0.05, 6]]) stamm.add(flaeche(st, [[x, H * 0.06], [x + w, H * 0.06], [x * 0.62 + w, H * 0.9], [x * 0.62, H * 0.9]], WASSER_SCH, { ordnung: 4 }));   // Fließlinien
  g.add(stamm);
  // Krone: Schaumballen am Kopf der Säule
  const krone = [[-0.62, 0.0, 62], [0.0, 0.1, 78], [0.6, -0.02, 58], [-0.3, 0.16, 50], [0.34, 0.15, 46]].map(([x, y, r], i) => { const o = form(st, ellipse(0, 0, r, r * 0.8, 0, 16), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.8, ordnung: 6 + i }); g.add(o); return { o, x, y }; });
  // Fuß: Gischt am Wasser
  const fuss = [[-1.25, 44], [-0.6, 60], [0, 70], [0.62, 58], [1.3, 42]].map(([x, r], i) => { const o = form(st, ellipse(0, 0, r * 1.5, r * 0.62, 0, 16), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.8, ordnung: 12 + i }); g.add(o); return { o, x }; });
  // Tropfen, Regen, Ringe
  const tropfen = Array.from({ length: 18 }, (_, i) => { const o = form(st, ellipse(0, 0, 8, 12, 0, 10), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.5, ordnung: 20 + i * 0.01 }); g.add(o); return o; });
  const regen = Array.from({ length: 16 }, (_, i) => { const o = flaeche(st, [[-2.5, 0], [2.5, 0], [2.5, 34], [-2.5, 34]], WASSER_HELL, { ordnung: 21 }); g.add(o); return o; });
  const ringe = [0, 1, 2].map((i) => { const o = form(st, ellipse(0, 0, 100, 13, 0, 24), 0x8ec4e2, { konturFarbe: WASSER_HELL, kontur: 0.9, ordnung: 0.1 * i }); g.add(o); return o; });
  // Planken (klein, fern) und der Fetzen der schwarzen Flagge
  const planken = Array.from({ length: 5 }, (_, i) => { const o = form(st, [[-24, -5], [24, -5], [22, 5], [-24, 6]], i % 2 ? 0x7a5430 : 0x5a3c1e, { kontur: 0.6, ordnung: 22 + i }); g.add(o); return o; });
  const fetzen = form(st, chaikin([[-34, -18], [-6, -22], [30, -14], [36, 6], [14, 2], [8, 20], [-12, 14], [-30, 20], [-24, 2]], 1), 0x1a181e, { kontur: 0.6, ordnung: 30 }); g.add(fetzen);
  return { gruppe: g,
    zeichne(t, t0, [x, y], an = true) {
      const u = t - t0; g.visible = an && u > 0; if (!g.visible) return;
      g.position.set(x, y, 0);
      const hoch = easeAus(u / 0.3), fall = weich(u, 0.75, 1.45), h = Math.max(0.02, hoch * (1 - 0.94 * fall)), wob = 1 + 0.035 * Math.sin(u * 23);
      stamm.visible = fall < 0.985; stamm.scale.set((1 + 0.5 * fall) * (0.75 + 0.25 * hoch) * wob, h, 1);
      for (const k of krone) { k.o.visible = fall < 0.9; k.o.position.set(k.x * B * (0.9 + 0.8 * fall) + 5 * Math.sin(u * 9 + k.x * 4), (1 + k.y) * H * h + 6 * Math.sin(u * 11 + k.x * 7), 0); k.o.scale.setScalar((0.5 + 0.5 * hoch) * (1 - 0.5 * fall)); }
      const breit = 0.7 + 0.5 * hoch + 0.9 * fall - 0.9 * weich(u, 1.4, 2.3);
      for (const f of fuss) { f.o.visible = breit > 0.25; f.o.position.set(f.x * B * breit, 8 + 5 * Math.sin(u * 7 + f.x * 3), 0); f.o.scale.set(Math.max(0.3, breit), (0.6 + 0.4 * hoch) * (1 - 0.6 * weich(u, 1.3, 2.2)), 1); }
      tropfen.forEach((o, i) => {                                                       // fliegen aus dem Kopf der Säule und fallen ins Wasser
        const a = (zufall(41, i) - 0.5) * 1.9, v = 560 + 420 * zufall(42, i), tu = u - 0.1 - 0.25 * zufall(43, i), px = Math.sin(a) * v * tu * 0.75, py = H * 0.55 + Math.cos(a) * v * tu - 900 * tu * tu;
        o.visible = tu > 0 && py > 4; o.position.set(px, py, 0); o.rotation.z = -a * (1 - tu) ; o.scale.setScalar(0.7 + 0.9 * zufall(44, i));
      });
      const rk = huegel(u, 0.7, 2.4, 0.5);                                               // Regen aus der zerfallenden Säule
      regen.forEach((o, i) => { const ph = (u * (1.5 + 0.6 * zufall(51, i)) + zufall(52, i)) % 1, px = (zufall(53, i) - 0.5) * B * 3.4; o.visible = rk > 0.05; o.position.set(px - 26 * ph, H * (0.72 - 0.7 * ph) * (0.5 + 0.5 * rk) + 10, 0); o.scale.set(1, 0.4 + rk, 1); });
      ringe.forEach((o, i) => { const ru = u - 0.25 - i * 0.5, r = ru / 1.8; o.visible = ru > 0 && r < 1; o.position.set(0, -6 - 14 * i, 0); o.scale.set(0.9 + 2.6 * r + 0.3 * i, (1 + 0.5 * i) * (1 - 0.55 * r), 1); });
      planken.forEach((o, i) => {
        const a = (zufall(61, i) - 0.5) * 1.5, v = 430 + 240 * zufall(62, i), tu = u - 0.05, px = Math.sin(a) * v * tu * 0.9, py = H * 0.2 + Math.cos(a) * v * tu - 620 * tu * tu;
        o.visible = tu > 0 && py > -6; o.position.set(px, py, 0); o.rotation.z = (2 + 5 * zufall(63, i)) * tu * (i % 2 ? 1 : -1) + i;
      });
      // Fetzen der Flagge: steigt mit der Säule, sinkt pendelnd, treibt dann auf dem Wasser
      const fu = klemme((u - 0.15) / 1.55), fy = u < 0.15 ? H * 0.3 : mische(H * 1.02, 4, fu * fu * (3 - 2 * fu)) + (fu < 0.2 ? H * 0.12 * Math.sin((fu / 0.2) * Math.PI) : 0);
      const treib = weich(u, 1.7, 1.9);
      fetzen.visible = u > 0.12; fetzen.position.set(B * 0.9 + 70 * fu + 46 * Math.sin(u * 3.1) * (1 - treib) + 14 * (u - 1.7) * treib, fy + 3 * Math.sin(u * 2.4) * treib, 0);
      fetzen.rotation.z = 0.5 * Math.sin(u * 3.1 + 0.8) * (1 - treib) + 0.06 * Math.sin(u * 2.2) * treib; fetzen.scale.set(1, 1 - 0.55 * treib, 1);
    } };
}

