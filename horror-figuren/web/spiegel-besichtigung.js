// Eigene Fassung fuer "Die Besichtigung": Der Spiegel ist eine Fensterscheibe bei Nacht (Spiegelung + Nacht dahinter).
// Render-Maschine mit echtem ebenen Spiegel: die Welt wird an der Spiegelebene gespiegelt ein zweites Mal gezeichnet (Farbe, Linien und Tiefe getrennt)
// und bildgenau in die Spiegelflaeche eingesetzt. Tusche, Farbe und Korn laufen danach nur einmal ueber das ganze Bild, der Spiegel sieht also genauso aus wie der Raum.
// Benutzen: const sp = ma.spiegel(breite, hoehe); Welt.add(sp); ma.zeichne(szene, kamera, t, { vor: () => ..., nach: () => ... }) – vor/nach schalten, was nur im Spiegel (nicht) zu sehen ist.
import * as M from './maschine.js'; const { THREE } = M;
const VS = 'void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', VU = 'varying vec2 vU; void main(){ vU=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
export class SpiegelMaschine extends M.Maschine {
  groesse(w, h, ss = 1) { super.groesse(w, h, ss); this.c2?.dispose(); this.g2?.dispose(); const W = Math.round(w * ss), H = Math.round(h * ss); this.c2 = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); this.g2 = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.g2.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); }
  // glas: Textur mit Staub und Schlieren (hell = Belag)
  spiegel(b, h, glas, ton = '#eef5f2') {
    const R = { value: new THREE.Vector2(this.c.width, this.c.height) };
    this.sF = new THREE.ShaderMaterial({ uniforms: { tC: { value: this.c2.texture }, tB: { value: glas || null }, uB: { value: glas ? 1 : 0 }, uR: R, uT: { value: new THREE.Color(ton) }, uL: { value: 1 } }, vertexShader: VU, fragmentShader: 'varying vec2 vU; uniform sampler2D tC,tB; uniform vec2 uR; uniform vec3 uT; uniform float uB,uL; void main(){ vec3 r=texture2D(tC,gl_FragCoord.xy/uR).rgb; vec3 c=r*uT*uL; if(uB>.5) c+=texture2D(tB,vU).rgb; gl_FragColor=vec4(c,1.); }' });
    this.sG = new THREE.ShaderMaterial({ uniforms: { tG: { value: this.g2.texture }, tD: { value: this.g2.depthTexture }, uR: R }, vertexShader: VS, fragmentShader: 'uniform sampler2D tG; uniform highp sampler2D tD; uniform vec2 uR; void main(){ vec2 u=gl_FragCoord.xy/uR; gl_FragColor=texture2D(tG,u); gl_FragDepth=texture2D(tD,u).x; }' });
    this.sF.userData = { art: 'spiegel', kante: 1 }; const m = this.netz = new THREE.Mesh(new THREE.PlaneGeometry(b, h), this.sF); m.castShadow = m.receiveShadow = false; m.userData.lose = true; return m; }
  gebuffer(scene, cam, ziel) {   // wie in maschine.js, nur fuer ein frei waehlbares Ziel und mit der Spiegelflaeche
    const r = this.r, weg = [], alt = [], bg = scene.background; scene.background = null; let g = this.gM;
    scene.traverse((o) => { if (!o.isMesh || !o.visible) { if ((o.isPoints || o.isLine || o.isSprite) && o.visible) { o.visible = false; weg.push(o); } return; } const u = o.material.userData || {}; if (u.art === 'glas' || u.art === 'tusche') { o.visible = false; weg.push(o); return; } if (u.art === 'spiegel') { alt.push([o, o.material]); o.material = this.sG; return; }
      if (!o.userData.sfm) { const id = o.userData.gid ?? u.id ?? M.neueId(); o.userData.gid = id; o.userData.sfm = this.gMat(id, u.kante ?? 1); } alt.push([o, o.material]); o.material = o.userData.sfm; });
    const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(ziel); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, cam); r.shadowMap.autoUpdate = sm; alt.forEach(([o, m]) => (o.material = m)); weg.forEach((o) => (o.visible = true)); scene.background = bg; }
  gMat(id, k) { const key = id + '|' + k; return ((this.gMs ||= {})[key] ||= new THREE.ShaderMaterial({ uniforms: { uId: { value: id }, uKante: { value: k } }, side: THREE.DoubleSide,
    vertexShader: '#include <common>\n#include <morphtarget_pars_vertex>\n#include <skinning_pars_vertex>\nvarying vec3 vN; void main(){\n#include <beginnormal_vertex>\n#include <morphinstance_vertex>\n#include <morphnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#ifdef USE_INSTANCING\nobjectNormal = mat3(instanceMatrix)*objectNormal;\n#endif\nvN = normalize(normalMatrix*objectNormal);\n#include <begin_vertex>\n#include <morphtarget_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\n}',
    fragmentShader: 'varying vec3 vN; uniform float uId,uKante; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n.xy*.5+.5, uId/255., uKante); }' })); }
  zeichne(scene, cam, t = 0, o = {}) {
    const r = this.r, n = this.netz; this.u.uT.value = t; this.u.uNear.value = cam.near; this.u.uFar.value = cam.far; const farbe = (z) => { r.setRenderTarget(z); r.setClearColor(scene.userData.himmel ?? 0x000000, 1); r.clear(); r.render(scene, cam); };
    if (n && n.visible && o.vor) { scene.updateMatrixWorld(true); const e = new THREE.Vector3(0, 0, 1).transformDirection(n.matrixWorld), p = n.getWorldPosition(new THREE.Vector3()), d = -2 * p.dot(e);
      o.vor(); n.visible = false; const S = new THREE.Matrix4().set(1 - 2 * e.x * e.x, -2 * e.x * e.y, -2 * e.x * e.z, -d * e.x, -2 * e.x * e.y, 1 - 2 * e.y * e.y, -2 * e.y * e.z, -d * e.y, -2 * e.x * e.z, -2 * e.y * e.z, 1 - 2 * e.z * e.z, -d * e.z, 0, 0, 0, 1);
      scene.matrixAutoUpdate = false; scene.matrix.copy(S); scene.updateMatrixWorld(true); farbe(this.c2); this.gebuffer(scene, cam, this.g2); scene.matrix.identity(); scene.matrixAutoUpdate = true; n.visible = true; o.nach?.(); scene.updateMatrixWorld(true); }
    farbe(this.c); this.gebuffer(scene, cam, this.g); r.setRenderTarget(null); r.render(this.pS, this.pC);
  }
}
