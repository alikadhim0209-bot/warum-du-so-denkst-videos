// Folge "bushund": Kalle faehrt allein Bus. Mit eigener Monatskarte. Bis er eines Tages nicht aussteigt.
import { folge } from './folge.js';
const lade = async (n) => { try { return (await import(`./bushund_${n}.js`)).teil; } catch (e) { console.log('Teil ' + n + ' fehlt: ' + e.message); return null; } };
const alle = (await Promise.all([1, 2, 3, 4, 5, 6].map(lade))).filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, bloom: 0.5 }, S = alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return Object.create(o, { look: { get() { const l = o.look; return { ...T, ...l, thick: Math.max(1.2, l.thick || 0) }; } } }); } }));
  return folge(R, plan, S);
}
