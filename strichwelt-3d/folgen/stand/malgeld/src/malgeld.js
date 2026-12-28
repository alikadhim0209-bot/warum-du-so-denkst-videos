// Folge "malgeld": Er bezahlt sein Kind fuers Malen (versprochene Belohnung macht aus Spass einen Job)
import { folge } from './folge.js';
import { teil1 } from './malgeld_1.js';
import { teil2 } from './malgeld_2.js';
import { teil3 } from './malgeld_3.js';
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = [teil1, teil2, teil3].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
