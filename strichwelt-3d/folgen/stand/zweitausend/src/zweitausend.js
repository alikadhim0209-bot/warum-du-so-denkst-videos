// Folge "zweitausend": Der Automat gibt dir 2.000 Euro. Einer hat's gesehen. (Ich-Perspektive)
import './zweitausend_kamera.js';
import { folge } from './folge.js';
import { haken } from './zweitausend_hilfe.js';
import { teil1 } from './zweitausend_1.js';
import { teil2 } from './zweitausend_2.js';
import { teil3 } from './zweitausend_3.js';
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 60, bloom: 0.36, thick: 1.2 }, S = [teil1, teil2, teil3].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look }; } }; } })), F = folge(R, plan, S);
  F.ueber = (x, t) => haken(x, t, Math.min(1.95, plan.an('Der Mann hinter dir flüstert') + 0.5));
  return F;
}
