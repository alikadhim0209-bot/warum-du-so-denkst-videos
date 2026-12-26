// Folge "neid": Der Nachbar gewinnt ein Auto, und er muss alles groesser haben
import { folge } from './folge.js';
import { teil1 } from './neid_1.js';
import { teil2 } from './neid_2.js';
const TEILE = [teil1, teil2];
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.5, thick: 1.2 }, S = TEILE.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
