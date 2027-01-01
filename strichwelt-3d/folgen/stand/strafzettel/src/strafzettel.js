// Folge "strafzettel": Er lacht ueber jeden Strafzettel, bis die Strafe zu seinem Geld passt
import { folge } from './folge.js';
import * as H from './strafzettel_hilfe.js';
const lade = async (n) => { try { return (await import(`./strafzettel_${n}.js`)).teil; } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return null; } };
const alle = (await Promise.all([1, 2, 3, 4].map(lade))).filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
