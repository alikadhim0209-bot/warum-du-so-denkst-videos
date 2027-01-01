// Lange Folge "dreimal" (Querformat): Dasselbe Kind, 3 Vaeter. Dann fliegt der Ball
import { folge } from './folge.js';
globalThis.UNTERTITEL_Y = 992;
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 };
  const lade = async (n) => { try { return await import(`./dreimal_${n}.js`); } catch (e) { if (!/fetch/i.test(e.message)) throw e; return {}; } };
  const alle = []; for (let n = 1; n <= 8; n++) alle.push((await lade(n))['teil' + n]);
  const huelle = (bau) => (...a) => { const o = bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; };
  const S = alle.filter(Boolean).flatMap((f) => f(plan)).map((s) => (s.felder ? { ...s, felder: s.felder.map((f) => ({ ...f, bau: huelle(f.bau) })) } : { ...s, bau: huelle(s.bau) }));
  return folge(R, plan, S);
}
