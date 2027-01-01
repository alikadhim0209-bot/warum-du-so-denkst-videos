// Folge "kugeln": Nils hebt ein gesunkenes Schiff mit Schaumkugeln, Kapitaen Brack wettet seine Muetze
import { folge } from './folge.js';
import { teil1 } from './kugeln_1.js';
const lade = async (n) => { try { return await import(`./kugeln_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), t4 = await lade(4), alle = [teil1, t2.teil2, t3.teil3, t4.teil4].filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
