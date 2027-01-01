// Folge "schlauch": Tom stoppt das Hochwasser mit einem Schlauch voll Wasser
import { folge } from './folge.js';
import { teil1 } from './schlauch_1.js';
import { teil2 } from './schlauch_2.js';
import { teil3 } from './schlauch_3.js';
import { teil4 } from './schlauch_4.js';
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = [teil1, teil2, teil3, teil4].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
