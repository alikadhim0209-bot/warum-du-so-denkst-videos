// Blickprobe fuer die zweite Haelfte: K = Liste [[ort],[ziel],fov], je Sekunde einer
import * as H from './kralle_hilfe.js';
import * as THREE from 'three';
export async function build(R, plan, q) {
  const A = { ...(await import('./orte_aussen.js')), ...(await import('./orte_innen.js')) }, o = A[q.get('ort') || 'stadt'](R, JSON.parse(q.get('o') || '{}')), cam = new H.Kamera(50), K = JSON.parse(q.get('K')), P = o.punkte;
  if (q.get('auto')) { const [x, y, z, r] = JSON.parse(q.get('auto')), a = H.limo(); a.g.position.set(x, y, z); a.g.rotation.y = r; a.zeige({ licht: 1, nass: o.nass }, 0); o.scene.add(a.g); }
  const F = q.get('fig') ? JSON.parse(q.get('fig')).map(([n, x, y, z]) => { const f = new H.Figur(H.LOOKS[n], { licht: o.nacht ? 'nacht' : 'tag' }); f.g.position.set(x, y, z); o.scene.add(f.g); return f; }) : [];
  const mach = q.get('mach') ? new Function('o', 'P', 't', 'cam', 'H', 'THREE', q.get('mach')) : null;
  return { duration: K.length, frames: (t) => [{ szene: 'a', alpha: 1, dx: 0, dy: 0, zieh: 0 }], shot(s, t) { const k = K[Math.min(K.length - 1, Math.floor(t))]; cam.stelle([[0, k[0], k[1], k[2] ?? 50]], 0, { wackeln: 0 }); if (mach) mach(o, P, t, cam, H, THREE); F.forEach((f) => f.zeige({ haltung: 'steht' }, cam, 0)); o.zeige(t, cam); return { scene: o.scene, cam, look: o.look }; } };
}
