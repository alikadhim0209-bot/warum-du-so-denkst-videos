// Freie Blicke in die Morgenwelt: --q "k=[[[x,y,z],[zx,zy,zz],fov],...]&st=morgen"  (je Blick eine Sekunde)
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import * as BW from './schwelle_b.js';
export async function build(R, plan, q) {
  const K = JSON.parse(q.get('k')), st = q.get('st') || 'morgen', az = +(q.get('az') || 10), el = +(q.get('el') || 6), a = az / 57.2958;
  const o = vorstadt(R, { stimmung: st, zaun: false, schatten: +(q.get('sch') || 40), sonne: q.get('so') ? JSON.parse(q.get('so')) : [Math.cos(a) * 10, 3.2, Math.sin(a) * 10] }), cam = new Kamera(50), so = q.get('ns') ? null : BW.sonnenscheibe(o, { az, el });
  return { duration: K.length, frames: (t) => [{ szene: { id: 'p' }, alpha: 1, dx: 0, dy: 0, zieh: 0 }], shot: (id, t) => { const [p, z, f] = K[Math.min(K.length - 1, Math.floor(t))]; cam.stelle([[0, p, z, f]], 0, { wackeln: 0 }); so?.zeige(t); if (q.get('foc')) o.fokus = new (cam.position.constructor)(...JSON.parse(q.get('foc'))); o.zeige(t, cam); return { scene: o.scene, cam, look: { line: 0.66, far: +(q.get('far') || 130), bloom: 0.5, thick: 1.2, ...o.look } }; } };
}
