// Lange Folge "freund" (Querformat): Er bestellt hundert Freunde
import { folge } from './folge.js';
import { teil1 } from './freund_1.js';
import { teil2 } from './freund_2.js';
import { teil3 } from './freund_3.js';
import { rahmen } from './freund_hoch.js';
const TEILE = [teil1, teil2, teil3];
export async function build(R, plan, q) {
  globalThis.RAHMEN = null; const T = { line: 0.66, far: 130, bloom: 0.5, thick: 1.2 }, S = TEILE.flatMap((f) => f(plan)).map((s, i, A) => ({ ...s, ...(globalThis.BILDFORMAT > 1 || !['frage', 'umzug', 'stunden'].includes(s.id) ? {} : { rein: { art: 'schnitt' } }), bau: (...a) => { const o = s.bau(...a), r = globalThis.BILDFORMAT > 1 ? null : rahmen(s.id, s.ab, A[i + 1]?.ab ?? plan.dauer); return { ...o, zeige(t) { globalThis.RAHMEN = r; o.zeige(t); globalThis.RAHMEN = null; }, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
