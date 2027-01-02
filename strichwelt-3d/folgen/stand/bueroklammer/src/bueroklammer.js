// Folge "bueroklammer": von der Bueroklammer zum Haus in 14 Tauschen
import './bueroklammer_kamera.js';
import { folge } from './folge.js';
import { teil1 } from './bueroklammer_1.js';
import { zaehler } from './bueroklammer_hilfe.js';
const lade = async (n) => { try { return await import(`./bueroklammer_${n}.js`); } catch (e) { console.log('fehlt noch: Teil ' + n, e.message); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, Z = zaehler(plan), zA = plan.an('Büroklammer', 2) - 0.05, zB = plan.an('Das ist wirklich') - 0.08;
  const S = alle.flatMap((f) => f(plan)).map((s) => ({ ...s, ueber: (x, t, B, H) => { s.ueber?.(x, t, B, H); if (t >= zA && t < zB) Z(x, t); }, bau: (...a) => { const o = s.bau(...a); return { ...o, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
