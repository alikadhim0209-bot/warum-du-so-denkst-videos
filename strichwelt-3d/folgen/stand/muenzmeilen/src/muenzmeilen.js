// Folge "muenzmeilen": Tim kauft Muenzen zum gleichen Preis und gewinnt Flugmeilen
import './muenzmeilen_kamera.js';
import { folge } from './folge.js';
import * as H from './muenzmeilen_hilfe.js';
import { teil1 } from './muenzmeilen_1.js';
const lade = async (n) => { try { return await import(`./muenzmeilen_${n}.js`); } catch (e) { console.log('FEHLER in Teil ' + n + ': ' + (e.stack || e.message)); return {}; } };
const t2 = await lade(2), t3 = await lade(3), alle = [teil1, t2.teil2, t3.teil3].filter(Boolean);
// Ansicht zum Ausmessen: --q "k=[[x,y,z,zx,zy,zz,fov],...]&p=strasse"
const probe = (q) => () => [{ id: 'probe', ab: 0, bau(R) { const o = H[q.get('p') || 'strasse'](R), cam = new H.THREE.PerspectiveCamera(50, 9 / 16, 0.05, 2000), L = JSON.parse(q.get('k')); return { scene: o.scene, look: o.look, cam, zeige(t) { const k = L[Math.min(L.length - 1, Math.floor(t))]; cam.fov = k[6] || 50; cam.position.set(...k.slice(0, 3)); cam.lookAt(...k.slice(3, 6)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); o.zeige(t, cam); } }; } }];
export async function build(R, plan, q) {
  const T = { line: 0.66, far: 130, bloom: 0.42, thick: 1.2 }, A = q?.get?.('k') ? [probe(q)] : alle, S = A.flatMap((f) => f(plan)).map((s) => ({ ...s, bau: (...a) => { const o = s.bau(...a); return { ...o, zeige(t) { o.zeige(t); if (o.cam.userData.neu) o.zeige(t); }, get look() { return { ...T, ...o.look, thick: Math.max(1.2, o.look.thick || 0) }; } }; } })), F = folge(R, plan, S);
  // Haken-Schrift in den ersten 2 Sekunden
  F.ueber = (x, t) => { const e = Math.min(1.95, plan.ende('genau tausend Dollar') - 0.3); if (t >= e) return; const u = Math.min(1, t / 0.5 + 0.9); x.globalAlpha = Math.min(1, (e - t) / 0.15); x.translate(540, 262); x.rotate(-0.03); x.scale(u, u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const z = (s, y, g, f) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 30; x.strokeStyle = TU; x.strokeText(s, 0, y); x.fillStyle = f; x.fillText(s, 0, y); }, TU = '#17131c'; z('SPINNT DER', -68, 140, '#ffffff'); z('KOMPLETT?', 78, 150, '#ffd21f'); };
  return F;
}
