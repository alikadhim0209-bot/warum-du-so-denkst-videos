// Folge "bierdeckel": Abschnitte zusammensetzen
import './bierdeckel_kamera.js';
import { folge } from './folge.js';
const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 };
export async function build(R, plan) {
  const alle = []; for (const n of [1, 2, 3, 4, 5, 6]) try { alle.push((await import(`./bierdeckel_${n}.js`)).default); } catch (e) { if (!/Failed to fetch|Cannot find/.test(e.message)) throw e; }
  const S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  S.forEach((s, i) => { if (i && !(s.ab > S[i - 1].ab)) throw new Error('Reihenfolge ' + s.id); });
  return folge(R, plan, S);
}
