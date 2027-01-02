// Folge "pfandflasche": Rudi und die eine Flasche
import './pfandflasche_kamera.js';
import { folge } from './folge.js';
import { teil1 } from './pfandflasche_1.js';
const lade = async (n) => { try { return await import(`./pfandflasche_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  // Sehr lange Woerter im Untertitel (177.000 ausgeschrieben) auf Bildbreite stauchen, statt sie abzuschneiden
  const f = folge(R, plan, S), alt = f.ueber;
  f.ueber = (x, t, B, H) => { if (!x.pfSchmal) { x.pfSchmal = true; const M = 950; for (const n of ['fillText', 'strokeText']) { const o = x[n].bind(x); x[n] = (s, X, Y, m) => o(s, X, Y, Math.min(m ?? M, M)); } } alt?.(x, t, B, H); };
  return f;
}
