// Titelbild: Piet kurbelt mit aller Kraft, die Leute staunen, der Zylinder schwimmt. Der Fang wird nicht verraten
import * as H from './schlagloch_hilfe.js';
import { folge } from './folge.js';
import { teil } from './schlagloch_5.js';
export async function build(R, plan, q) {
  const A = teil(plan), s = A.find((x) => x.id === 'biegt'), fest = plan.an('Er zieht') - 0.06 + (+(q?.get?.('zeit') ?? 0.3));
  return folge(R, plan, [{ id: 'titel', ab: 0, bau(R, p) { const o = s.bau(R, p, { ab: s.ab, bis: A[1].ab }); return { ...o, get look() { return { line: 0.66, far: 130, bloom: 0.42, ...o.look, thick: 1.2 }; }, zeige(t) { o.zeige(fest); const c = o.cam; H.fliege(c, [[0, [-2.5,1.15,-1.7],[0.8,0.75,-0.12],48], [9, [-2.5,1.15,-1.7],[0.8,0.75,-0.12],48]], t, { wackeln: 0 }); } }; }, ueber(x, t, B) { H.haken(x, t, B, -1, 99, ['WAS BEISST', 'DA AN?'], 0.075); } }]);
}
