// Folge "pfaendung": Walter soll sein bezahltes Haus verlieren, am Ende pfaendet er die Bank
import './pfaendung_kamera.js';
import { folge } from './folge.js';
import * as H from './pfaendung_hilfe.js';
const lade = async (n) => { try { return (await import(`./pfaendung_${n}.js`))[`teil${n}`]; } catch (e) { console.log('FEHLER in Teil ' + n + ': ' + (e.stack || e.message)); return null; } };
const alle = (await Promise.all([1, 2, 3].map(lade))).filter(Boolean);
// Ausmessen: --q "p=halle&k=[[x,y,z,zx,zy,zz,fov],...]"
const probe = (q) => () => [{ id: 'probe', ab: 0, bau(R) { const o = H[q.get('p') || 'halle'](R, q.get('s') || undefined), cam = new H.THREE.PerspectiveCamera(50, 9 / 16, 0.05, 2000), L = JSON.parse(q.get('k')); return { scene: o.scene, look: o.look, cam, zeige(t) { const k = L[Math.min(L.length - 1, Math.floor(t))]; cam.fov = k[6] || 50; cam.position.set(...k.slice(0, 3)); cam.lookAt(...k.slice(3, 6)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); o.zeige(t, cam); } }; } }];
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.38, thick: 1.2 }, A = q?.get?.('k') ? [probe(q)] : alle;
  const S = A.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, zeige(t) { o.zeige(t); if (o.cam.userData.neu) o.zeige(t); }, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } })), F = folge(R, plan, S);
  if (q?.get?.('k')) return F;
  F.ueber = (x, t) => { const a = Math.min(1.9, plan.an('Dabei') - 0.05); if (t >= a) return; const k = 1 + 0.16 * Math.exp(-t * 9) * Math.cos(t * 20), u = 1 - H.weich(a - 0.12, a, t); x.save(); x.globalAlpha = u; x.translate(540, 250); x.scale(k, k); x.rotate(-0.02); H.schrift(x, 'ER PFÄNDET', 0, -62, 138, '#ffffff', { max: 930, rand: '#17131c', dick: 0.2 }); H.schrift(x, 'DIE BANK!', 0, 78, 160, '#ffd21f', { max: 930, rand: '#17131c', dick: 0.2 }); x.restore(); };
  return F;
}
