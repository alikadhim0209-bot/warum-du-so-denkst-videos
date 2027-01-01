// Folge "falschrum": Emil (7) merkt, dass Papa nicht lesen kann, und bringt es ihm heimlich bei
import { folge } from './folge.js';
import { teil1 } from './falschrum_1.js';
const lade = async (n) => { try { return await import(`./falschrum_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
globalThis.UNTERTITEL_Y = 1500;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.5, thick: 1.2 }, S = (q?.titel || q?.get?.('titel') ? t3.titelbild : alle.flatMap((f) => f(plan))).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
