// Folge "camping": Reicher Papa, armer Papa. Dann kommt der STURM
import { folge } from './folge.js';
import { teil1 } from './camping_1.js';
import { teil2 } from './camping_2.js';
import { teil3 } from './camping_3.js';
globalThis.UNTERTITEL_Y = 1500;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = [teil1, teil2, teil3].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, bloom: Math.min(0.5, o.look.bloom ?? 0.42), thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
