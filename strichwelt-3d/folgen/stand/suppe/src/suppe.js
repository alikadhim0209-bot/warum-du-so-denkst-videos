// Folge "suppe": Du isst nur Suppe und sollst 50 Euro zahlen (Ich-Perspektive)
import './suppe_kamera.js';
import { folge } from './folge.js';
import { haken } from './suppe_hilfe.js';
import { teil1 } from './suppe_1.js';
import { teil2 } from './suppe_2.js';
import { teil3 } from './suppe_3.js';
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 60, bloom: 0.36, thick: 1.2 }, S = [teil1, teil2, teil3].flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look }; } }; } })), F = folge(R, plan, S);
  F.ueber = (x, t) => haken(x, t, Math.min(1.95, plan.an('Alle nicken') - 0.12));
  return F;
}
