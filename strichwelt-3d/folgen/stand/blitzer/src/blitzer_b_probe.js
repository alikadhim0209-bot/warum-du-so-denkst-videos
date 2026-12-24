// Probe: Wald aus beliebiger Kamera; ?q  a=[[pos],[ziel],fov]-Liste je Sekunde in (s,y,quer), regen, klar
import { Kamera } from './folge.js';
import { wald, TEE } from './blitzer_wald.js';
export async function build(R, plan, q) {
  const o = wald(R), cam = new Kamera(), A = JSON.parse(q.get ? q.get('a') : q.a), kl = +((q.get ? q.get('klar') : q.klar) || 0), w = o.w;
  return { duration: 99, frames: (t) => [{ szene: 0, alpha: 1, dx: 0, dy: 0, zieh: 0 }], shot(_, t) { const [p, z, f] = A[Math.floor(t)]; for (const b of o.buehnen) b.visible = false; cam.stelle([[0, w(...p), w(...z), f]], t); o.stelle(t, cam, { auto: [-12, 1.75, { licht: 2 }], dale: {}, ruhig: TEE(t), klar: kl, regen: 1 - kl }); o.zeige(t, cam); return { scene: o.scene, cam, look: o.look }; } };
}
