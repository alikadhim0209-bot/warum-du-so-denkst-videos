// Folge "kaesebank": Gino bringt Kaese als Pfand zur Bank, Aldo lacht, am Ende steht Aldo mit einer Tomate an
import './kaesebank_kamera.js';
import { folge } from './folge.js';
import * as H from './kaesebank_hilfe.js';
import { teil1 } from './kaesebank_1.js';
const lade = async (n) => { try { return await import(`./kaesebank_${n}.js`); } catch (e) { console.log('FEHLER in Teil ' + n + ': ' + (e.stack || e.message)); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
const probe = (q) => (plan) => [{ id: 'probe', ab: 0, bau(R) { const o = q.get('p') === 'stall' ? H.stall(R) : H.halle(R, { tresor: true, herbst: q.get('p') === 'herbst' }), cam = new H.THREE.PerspectiveCamera(50, 9 / 16, 0.05, 2000), L = JSON.parse(q.get('k')); return { scene: o.scene, look: o.look, cam, zeige(t) { const k = L[Math.min(L.length - 1, Math.floor(t))]; cam.fov = k[6] || 50; cam.position.set(...k.slice(0, 3)); cam.lookAt(...k.slice(3, 6)); cam.updateProjectionMatrix(); o.tuer?.stelle(Math.min(1, k[7] || 0), 0, 1); o.regeln?.(t, cam); o.zeige(t, cam); } }; } }];
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, A = q?.get?.('k') ? [probe(q)] : alle, S = A.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, zeige(t) { o.zeige(t); if (o.cam.userData.neu) o.zeige(t); }, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } }));
  return folge(R, plan, S);
}
