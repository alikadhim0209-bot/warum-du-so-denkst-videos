// Folge "stuhl": Warum kostet dieser STUHL eine Million? (Selbstgebautes ueberschaetzen wir)
import { folge } from './folge.js';
import { teil1 } from './stuhl_1.js';
import { teil2 } from './stuhl_2.js';
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.5, thick: 1.2 }, S = [teil1, teil2].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
