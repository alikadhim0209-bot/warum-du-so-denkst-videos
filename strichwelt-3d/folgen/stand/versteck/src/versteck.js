// Folge "versteck": Papa zaehlt bis tausend und schnarcht auf Romy. In jedem Sofa-Bild schaut ihr Fuss heraus.
import { folge } from './folge.js';
const lade = async (n) => { try { return await import(`./versteck_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t1 = await lade(1), t2 = await lade(2), t3 = await lade(3), alle = [t1.teil1, t2.teil2].filter(Boolean);
globalThis.UNTERTITEL_Y = 1500;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, tb = new URLSearchParams(location.search).has('titel'), vor = alle.flatMap((f) => f(plan)), S = (tb ? [t3.titel(plan)] : [...vor, ...(t3.teil3 ? t3.teil3(plan, vor) : [])]).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
