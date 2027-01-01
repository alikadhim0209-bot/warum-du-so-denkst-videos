// Folge "lift": Alle LACHEN ueber die Putzfrau. Nur er kennt sie
import { folge } from './folge.js';
import { teil1 } from './lift_1.js';
import { teil2 } from './lift_2.js';
import { teil3 } from './lift_3.js';
globalThis.UNTERTITEL_Y = 1500;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.3, thick: 1.2 }, S = [teil1, teil2, teil3].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: 1.2 }; } }; } }));
  return folge(R, plan, S);
}
