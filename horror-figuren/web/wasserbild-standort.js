// Menschen spiegeln sich im See (27.12.): Jedes Koerperteil wird ein zweites Mal gezeichnet, an der Wasserflaeche gespiegelt. Es haengt an denselben Knochen und derselben Mimik,
// geht also immer im selben Moment mit. Das Wasser liegt halb durchsichtig darueber und dunkelt das Bild ab.
import { THREE } from '/maschine.js';
export class Wasserbild {
  constructor(see, hoehe, leute) { this.see = see; this.p = []; const M = new THREE.Matrix4().makeScale(1, -1, 1); M.elements[13] = 2 * hoehe;
    for (const f of leute) for (const o of f.netze) { if (!o.isSkinnedMesh) continue; const m = new THREE.SkinnedMesh(o.geometry, o.material); m.bindMode = 'detached'; m.skeleton = o.skeleton; m.bindMatrix.copy(o.bindMatrix); m.morphTargetInfluences = o.morphTargetInfluences; m.morphTargetDictionary = o.morphTargetDictionary; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.updateMatrixWorld = function () { this.matrixWorld.copy(M); this.bindMatrixInverse.identity(); }; m.updateWorldMatrix = m.updateMatrixWorld; m.visible = false; see.spie.add(m); this.p.push([m, o, f]); } }
  // vor jedem Bild: nur zeigen, wer wirklich da steht
  stelle(an) { for (const [m, o, f] of this.p) { m.visible = an && f.obj.visible && o.visible && !(this.weg || []).includes(f); m.material = o.material; m.morphTargetInfluences = o.morphTargetInfluences; } }
}
