// Folge "gartenstuhl": Ein Mann fliegt im Gartenstuhl so hoch wie ein Flugzeug.
import { folge } from './folge.js';
const lade = async (n) => { try { return (await import(`./gartenstuhl_${n}.js`)).teil; } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return null; } };
const alle = (await Promise.all([1, 2, 3, 4].map(lade))).filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, bloom: 0.5, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a), d = Object.getOwnPropertyDescriptor(o, 'look'); return Object.create(o, { look: { get() { const l = d.get ? d.get.call(o) : d.value; return { ...T, ...l, thick: Math.max(1.2, l.thick || 0) }; } } }); } }));
  return folge(R, plan, S);
}
