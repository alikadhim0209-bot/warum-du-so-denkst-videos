// Folge "finder": 500 Euro GEFUNDEN. Sie gehoeren deinem FEIND (Ich-Perspektive, Schulbus im Regen)
import { folge } from './folge.js';
import { teil1 } from './finder_1.js';
import { teil2 } from './finder_2.js';
import { teil3 } from './finder_3.js';
import { titel } from './finder_titel.js';
globalThis.UNTERTITEL_Y = 1500;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = (q?.get?.('titel') ? [titel()] : [teil1, teil2, teil3].flatMap((f) => f(plan))).sort((a, b) => a.ab - b.ab).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
