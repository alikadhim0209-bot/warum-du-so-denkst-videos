// Folge "pappe": Der Dieb gesteht einem Polizisten aus Pappe alles
import { folge } from './folge.js';
const lade = async (n) => { try { return (await import(`./pappe_${n}.js`)).teil; } catch (e) { if (!/Failed to fetch|404/.test(e.message)) console.log('Teil ' + n, e.message, e.stack); return null; } };
const alle = (await Promise.all([1, 2, 3, 4, 5].map(lade))).filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: 1.2 }; } }; } }));
  return folge(R, plan, S);
}
