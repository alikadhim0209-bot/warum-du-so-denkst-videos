// Bausteine der zweiten Haelfte: Flugzeug, warme Fenster, Regenbogen
import { V, PI, THREE, mat, glow, mesh, box, zyl, canvasTex } from './tacho_hilfe.js';
// Verkehrsflugzeug, Nase nach +x, ca. 13 m lang
export function flugzeug(f = 0xe8344a) {
  const g = new THREE.Group(), weiss = mat(0xf6f8fc, { roughness: 0.5, emissive: 0x9fb0c8, emissiveIntensity: 0.35 }), rot = mat(f, { emissive: f, emissiveIntensity: 0.25 }), grau = mat(0x9fb0c4), kap = new THREE.CapsuleGeometry(0.85, 9.5, 8, 24).rotateZ(PI / 2);
  const fl = (P, d, m) => { const s = new THREE.Shape(P.map((q) => new THREE.Vector2(...q))); return mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), m); };
  g.add(mesh(kap, weiss), box(9.8, 0.16, 1.74, rot, [0, -0.1, 0]));
  for (const s of [-1, 1]) { const q = fl([[1.8, 0], [-0.9, 0], [-2.6, 6.2], [-1.6, 6.2]], 0.16, weiss); q.rotation.x = s * PI / 2; q.position.set(0, -0.3, s * 0.5); g.add(q, zyl(0.4, 0.34, 1.5, rot, [0.5, -0.85, s * 2.4], { r: [0, 0, PI / 2] })); const h = fl([[0.6, 0], [-0.7, 0], [-1.5, 2.2], [-0.9, 2.2]], 0.12, weiss); h.rotation.x = s * PI / 2; h.position.set(-4.7, 0.4, s * 0.2); g.add(h); }
  const lw = fl([[0.9, 0], [-1.1, 0], [-2.1, 2.7], [-1.1, 2.7]], 0.16, rot); lw.position.set(-4.2, 0.5, -0.08); g.add(lw);
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) g.add(box(0.24, 0.26, 0.05, 0x2b4668, [-3.6 + i * 0.55, 0.32, s * 0.8]));
  g.traverse((m) => { m.castShadow = false; }); return g;
}
// Warm erleuchtete Fenster an allen Haeusern (fuer Stimmungen ohne eigenes Licht), Schein davor, brennende Strassenlaternen
import { scheine, lichtflecken } from './orte_aussen.js';
export function fensterlicht(o) {
  const P = o.punkte, zwei = [0, 1, 1, 0, 1, 0, 1, 0, 0], M = [], S = [], F = [];
  P.haeuser.forEach((H, n) => { if (!H) return; for (const [x, y, b, h, k] of [[-7.4, 1.75, 1.1, 1.36, 1], [-4.5, 1.75, 1.1, 1.36, n % 3 !== 1], ...(zwei[n] ? [[-7.7, 4.15, 0.86, 1.28, n % 2], [-4.9, 4.15, 0.86, 1.28, 1], [-2.1, 4.15, 0.86, 1.28, n % 4 === 0]] : [])]) if (k) { const p = H.punkt(x, y, -3.5); M.push([p, b, h, H.g.rotation.y]); S.push([p.x, p.y, p.z, 1.5]); } const e = H.punkt(-6, 0, -1.2); F.push([e.x, e.z, 3.4]); });
  const I = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.86, 0.32), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }), M.length), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  M.forEach(([p, b, h, r], i) => I.setMatrixAt(i, m.compose(p, q.setFromAxisAngle(new V(0, 1, 0), r), new V(b, h, 1)))); I.frustumCulled = false; I.userData.kind = 'noink'; I.renderOrder = 3;
  const s1 = scheine(S, { farbe: 0xffb45a, k: 0.3 }), s2 = scheine(P.laternen.map(([x, y, z]) => [x, y, z, 1.5]), { farbe: 0xffd08a, k: 0.95 }), f = lichtflecken([...F, ...P.laternen.map(([x, , z]) => [x, z, 5])], { farbe: 0xffb464, k: 0.13, y: 0.085 });
  o.dazu(I, s1, s2, f);
  return { zeige(k) { I.material.opacity = k; I.visible = k > 0.02; for (const a of [s1, s2, f]) a.userData.staerke(k); } };
}
// Regenbogen in der Ferne (Ebene senkrecht zu x), weich eingeblendet
export function regenbogen({ x = 118, z = 4, r = 52, y = -8 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.4, r * 1.2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 p;void main(){p=vec2(position.x,position.y+' + (r * 0.6).toFixed(1) + ')/' + r.toFixed(1) + ';gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float k;void main(){float d=(length(p)-.86)/.16;if(d<0.||d>1.)discard;vec3 c=clamp(abs(fract(vec3(.78*(1.-d))+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);float a=smoothstep(0.,.15,d)*smoothstep(1.,.85,d)*smoothstep(.0,.35,p.y);gl_FragColor=vec4(c,a*k);}' }));
  m.position.set(x, y + r * 0.6, z); m.rotation.y = -PI / 2; m.userData.kind = 'noink'; m.renderOrder = 1; m.castShadow = false; return m;
}
