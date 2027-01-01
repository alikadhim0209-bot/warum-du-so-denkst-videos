// Lange Folge "kiste" (Querformat): NICHT OEFFNEN! Nur die Juengste hoert nicht auf Opa
import { folge } from './folge.js';
globalThis.UNTERTITEL_Y = 992;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 };
  const lade = async (n) => { try { return await import(`./kiste_${n}.js`); } catch (e) { console.log('Teil ' + n + ':', e.stack || e.message); return {}; } };
  const alle = []; for (let n = 1; n <= 7; n++) alle.push((await lade(n))['teil' + n]);
  const S = alle.filter(Boolean).flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
