// Folge "ziegen": 500 Ziegen gegen den Waldbrand (Ali.Clips)
import { folge } from './folge.js';
import { teil1 } from './ziegen_1.js';
const lade = async (n) => { try { return await import(`./ziegen_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
export async function build(R, plan) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { scene: o.scene, cam: o.cam, zeige: o.zeige, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
