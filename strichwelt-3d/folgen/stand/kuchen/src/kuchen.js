// Folge "kuchen": Er verschenkt Kuchen, damit ihm die ganze Strasse etwas schuldet
import { folge } from './folge.js';
import { teil1 } from './kuchen_1.js';
import { teil2 } from './kuchen_2.js';
import { teil3 } from './kuchen_3.js';
const TEILE = [teil1, teil2, teil3];
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.5, thick: 1.2 }, S = TEILE.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
