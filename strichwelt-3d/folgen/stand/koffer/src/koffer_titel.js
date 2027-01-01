// Titelbild koffer: Fremder in Panik, roter Koffer einen Spalt offen, zwei Augen, unsere Haende am Griff
import * as THREE from 'three';
import { raumlicht } from './innen_teile.js';
import { Kamera } from './folge.js';
import { Figur } from './figur.js';
import { Wagen, ZW } from './koffer_wagen.js';
import { Welt } from './koffer_welt.js';
import { Hand, tinte } from './koffer_hand.js';
import { Koffer } from './koffer_ding.js';
import { WER, LICHTD, LOOK } from './koffer_hilfe.js';
const V = THREE.Vector3;
export async function build(R) {
  const scene = new THREE.Scene(); raumlicht(scene, R, { sonne: [-3, 5, -6], ziel: [0, 1, 1], k: 3.2, farbe: 0xffd9a8, hemi: 2.1, himmel: 0xf0f4ff, boden: 0xc9b49c, weite: 6, karte: 4096, umwelt: 0.6 });
  const w = new Wagen(), welt = new Welt(), k = new Koffer(), ti = tinte(), re = new Hand(ti, { seite: -1, m: 1.1, arm: 0.02 }), li = new Hand(ti, { seite: 1, m: 1.1, arm: 0.02 }), f = new Figur(WER.fremder, { licht: LICHTD }), cam = new Kamera(60); w.g.visible = false; { const q = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: 0x1c8f9c })); q.position.set(0, 3, 3.3); q.rotation.y = Math.PI; q.userData.oid = 99991; scene.add(q); k.augen.scale.setScalar(1.3); k.augen.position.y += 0.008; k.augen.position.x = 0; } scene.add(w.g, welt.g, k.g, re.g, li.g, f.g); f.g.position.set(0.02, -0.03, 1.5);
  const o = { scene, cam, look: { line: 0.62, thick: 1.2, far: 130, ...LOOK }, zeige(t) {
    cam.position.set(0, 1.38, 0.0); cam.lookAt(0, 1.17, 1.5); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); w.zeige(t, { tuer: 1 }); welt.zeige(t, 0);
    k.g.position.set(0, 1.03, 0.78); k.g.rotation.set(0, Math.PI, 0.05); k.g.updateMatrixWorld(true); k.zeige({ spalt: 1, augen: 1, blick: cam.position });
    const p = (d) => new V(d, 0, 0).applyMatrix4(k.g.matrixWorld), a = new V(1, 0, 0), u = new V(0, 0.62, -1); re.zeige({ G: p(0.085), a, u, ab: -8, vorn: new V(0.34, 0.42, 1), von: new V(-0.42, 0.72, 0.2), knick: [0, -0.02, 0] }); li.zeige({ G: p(-0.085), a, u, ab: -8, vorn: new V(-0.34, 0.42, 1), von: new V(0.42, 0.72, 0.2), knick: [0, -0.02, 0] });
    f.zeige({ haltung: 'haareraufen', gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, schaut: cam, blick: [0, 0], blinzeln: false, schweiss: 1, raum: 0.5 }, cam, t);
  } };
  return { duration: 5, frames: () => [{ szene: 0, alpha: 1, dx: 0, dy: 0 }], shot: (q, t) => { o.zeige(t); return o; }, ueber(x, t, B, H) { const s = B / 1080; x.save(); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; [['NICHT', 150, 200, '#ffffff'], ['AUFMACHEN!', 318, 136, '#ffd23f']].forEach(([z, y, g, c]) => { x.font = `900 ${g}px "Libre Franklin"`; x.lineWidth = 40; x.strokeStyle = '#1a0f16'; x.strokeText(z, 540, y); x.fillStyle = c; x.fillText(z, 540, y); }); x.restore(); } };
}
