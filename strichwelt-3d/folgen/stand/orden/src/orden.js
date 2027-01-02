// Folge "orden": Paco bekommt einen Orden, war aber sechs Jahre nicht da. Und sein Chef auch nicht.
import './orden_kamera.js';
import { folge } from './folge.js';
import * as H from './orden_hilfe.js';
import * as O from './orden_orte.js';
const lade = async (n) => { try { return (await import(`./orden_${n}.js`))[`teil${n}`]; } catch (e) { console.log('FEHLER in Teil ' + n + ': ' + (e.stack || e.message)); return null; } };
const alle = (await Promise.all([1, 2, 3].map(lade))).filter(Boolean);
// Ausmessen: --q "p=saal&k=[[x,y,z,zx,zy,zz,fov],...]&f=bgm,paco"
const probe = (q) => () => [{ id: 'probe', ab: 0, bau(R) { const o = O[q.get('p')](R), cam = new H.THREE.PerspectiveCamera(50, 9 / 16, 0.05, 2000), L = JSON.parse(q.get('k')), li = H.licht(o), F = (q.get('f') || '').split(',').filter(Boolean).map((n, i, A) => { const f = (H[n] || H.gast[+n])(li); f.g.position.set((i - (A.length - 1) / 2) * 1.1, 0, +(q.get('fz') || 1)); o.scene.add(f.g); return f; }); o.ka?.zeige(+(q.get('h') || 9), 1, { bluete: 1 }); o.kal?.zeige(0, []); return { scene: o.scene, look: o.look, cam, zeige(t) { const k = L[Math.min(L.length - 1, Math.floor(t))]; cam.fov = k[6] || 50; cam.position.set(...k.slice(0, 3)); cam.lookAt(...k.slice(3, 6)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); o.zeige(t, cam); F.forEach((f, i) => f.zeige({ koerper: 0.15 * (i % 3) - 0.15 }, cam, t)); } }; } }];
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.34, thick: 1.2 }, A = q?.get?.('k') ? [probe(q)] : alle;
  const S = A.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, zeige(t) { o.zeige(t); if (o.cam.userData.neu) o.zeige(t); }, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } })), F = folge(R, plan, S);
  if (q?.get?.('k')) return F;
  F.ueber = (x, t) => { const a = Math.min(2.0, plan.an('Zwanzig') - 0.1); if (t >= a) return; const k = 1 + 0.16 * Math.exp(-t * 9) * Math.cos(t * 20), u = 1 - H.weich(a - 0.12, a, t); x.save(); x.globalAlpha = u; x.translate(540, 235); x.scale(k, k); x.rotate(-0.02); H.schrift(x, '6 JAHRE', 0, -62, 168, '#ffd21f', { max: 930, rand: '#17131c', dick: 0.2 }); H.schrift(x, 'NICHT DA!', 0, 88, 138, '#ffffff', { max: 930, rand: '#17131c', dick: 0.2 }); x.restore(); };
  return F;
}
