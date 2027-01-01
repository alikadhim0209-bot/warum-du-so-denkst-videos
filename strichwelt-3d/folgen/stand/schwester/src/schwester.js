// Folge "schwester": Max verkauft Emma im Spass fuer zwei Euro an Oma, kauft sie fuer alles zurueck, und das war der Plan der beiden
import { folge } from './folge.js';
import { teil1 } from './schwester_1.js';
const lade = async (n) => { try { return await import(`./schwester_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
globalThis.UNTERTITEL_Y = 1500;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
