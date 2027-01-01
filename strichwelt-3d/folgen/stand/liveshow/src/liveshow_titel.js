// Titelbild liveshow: der Moderator starrt uns an, der rote Schraubenschluessel in unserer Hand, hinter ihm der Vulkan
import * as THREE from 'three';
import { Kamera } from './folge.js';
import { Figur } from './figur.js';
import { Studio, TISCH } from './liveshow_studio.js';
import { Hand, tinte } from './liveshow_hand.js';
import { schluessel, JACKE, BUND, S, SGR } from './liveshow_ding.js';
import { vulkan } from './liveshow_bilder.js';
import { WER, LOOK, studiolicht } from './liveshow_hilfe.js';
const V = THREE.Vector3;
export async function build(R) {
  const st = new Studio(R), scene = st.scene, cam = new Kamera(66), ti = tinte(), re = new Hand(ti, { seite: -1, m: 1.1, arm: 0.0195, aermel: S(JACKE, { roughness: 0.95 }), bund: S(BUND, { roughness: 0.95 }) }), sl = schluessel(), L = studiolicht(1); scene.add(re.g, sl); st.mk.visible = false;
  const F = (l, x, y, z) => { const f = new Figur(l, { licht: L }); scene.add(f.g); f.g.position.set(x, y, z); return f; }, mod = F(WER.moderator, 1.3, -0.06, -0.06);
  const o = { scene, cam, look: LOOK, zeige(t) {
    cam.position.set(0, 1.2, 0); cam.lookAt(2, 1.37, -0.02); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); st.zeige(t, { u: 1, rot: 0, an: [1, 1, 1, 1, 1, 1], band: { name: 0, rot: 0, q: -1, A: 0, B: 0, min: 0 }, sieht: { regie: true, bank: false, wand: false } }); const w = st.wand; vulkan(w.c, w.px, w.py, 2.2, { q: 1.6, rot: 1 }); w.t.needsUpdate = true;
    const ax = new V(-0.1, 0.9, -0.34).normalize(), p = new V(0.66, 0.9, 0.15), X = ax, Z = new V().crossVectors(X, new V(-1, 0.2, 0.2)).normalize(), Y = new V().crossVectors(Z, X); sl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); sl.position.copy(p); sl.scale.setScalar(1.25);
    re.zeige({ G: p, a: ax, u: new V(-1, 0.3, 0.55), rh: [SGR[0] * 1.25, SGR[1] * 1.25], zu: 1, von: new V(0, 0.72, 0.36), knick: [0, -0.05, 0.08], ab: 10 });
    mod.zeige({ haltung: 'sitzt', sitzhoehe: 0.47, licht: L, raum: 0.4, schaut: cam, blick: [0, 0], blinzeln: false, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'staunen' }, hand: { l: { ziel: [-0.3, 0.84], vor: true }, r: { ziel: [0.12, 0.84], vor: true } } }, cam, t);
  } };
  return { duration: 5, frames: () => [{ szene: 0, alpha: 1, dx: 0, dy: 0 }], shot: (q, t) => { o.zeige(t); return o; }, ueber(x, t, B) { const s = B / 1080; x.save(); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; [['PLÖTZLICH', 150, 166, '#ffffff'], ['LIVE IM TV!', 322, 166, '#ffd23f']].forEach(([z, y, g, c]) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 40; x.strokeStyle = '#1a0f16'; x.strokeText(z, 540, y); x.fillStyle = c; x.fillText(z, 540, y); }); x.restore(); } };
}
