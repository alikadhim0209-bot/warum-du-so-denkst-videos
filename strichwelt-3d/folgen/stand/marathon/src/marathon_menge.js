// Folge "marathon": billige Menge. Echte Strichfiguren werden einmal in einen Bilderbogen gemalt, der Grafikrechner stellt Hunderte davon auf.
// Jeder hat eigenen Takt, eigene Groesse, eigenes Aussehen. Zustaende: ruhig, jubel, tuch (winkt mit Taschentuch), staunt.
import * as THREE from 'three';
import { Figur } from './figur.js';
import { PUBLIKUM } from './marathon_leute.js';
import { rng } from './engine.js';
const V = THREE.Vector3, ZB = 120, ZH = 200, MB = 1.56, MH = 2.6, UN = 0.1; // Zelle in Bildpunkten, Meter
const TUCH = { was: 'taschentuch', gross: 1.15 };
const POSEN = [];
for (let i = 0; i < 2; i++) POSEN.push({ haltung: 'steht', gier: i ? 0.35 : -0.3, kopfneig: i ? 0.05 : -0.05 });
for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; POSEN.push({ haltung: 'steht', gesicht: { augen: 'strahlend', brauen: 'hoch', mund: i % 3 === 1 ? 'grinsen' : 'offen' }, hand: { r: [0.42 + 0.12 * Math.sin(a), 1.92 + 0.12 * Math.cos(a)], l: [-0.42 - 0.12 * Math.sin(a + 1), 1.9 - 0.12 * Math.cos(a)] }, kopfneig: 0.08 * Math.sin(a) }); }
for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283; POSEN.push({ haltung: 'steht', gesicht: { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, hand: { r: [0.5 + 0.17 * Math.sin(a), 1.95] }, haelt: { r: { ...TUCH, winkel: 0.5 * Math.cos(a) } } }); }
for (let i = 0; i < 2; i++) POSEN.push({ haltung: 'fassungslos', gier: i ? 0.25 : -0.2 });
let BOGEN = {};
function bogen(R, licht) {
  const key = JSON.stringify(licht); if (BOGEN[key]) return BOGEN[key];
  const cv = document.createElement('canvas'); cv.width = ZB * PUBLIKUM.length; cv.height = ZH * POSEN.length; const c = cv.getContext('2d'), alt = Figur.bildhoehe; Figur.bildhoehe = 1080;
  const cam = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 50); cam.zoom = 1; cam.position.set(0, 1, 10); cam.lookAt(0, 1, 0); cam.top = 1080 / (ZH / MH) / 2; cam.bottom = -cam.top; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const S = new THREE.Scene(); PUBLIKUM.forEach((L, i) => { const f = new Figur(L, { licht, guete: 1.35, schatten: false }); S.add(f.g); POSEN.forEach((p, j) => { f.zeige({ blinzeln: false, strich: 1.15, ...p }, cam, 0.4); const n = f.netz, w = n.scale.x, h = n.scale.y, k = ZH / MH, X = (n.position.x - w / 2 + MB / 2) * k, Y = (MH - UN - (n.position.y + h / 2)) * k; c.save(); c.beginPath(); c.rect(i * ZB, j * ZH, ZB, ZH); c.clip(); c.drawImage(f.cv, 0, 0, f.cv.width, f.cv.height, i * ZB + X, j * ZH + Y, w * k, h * k); c.restore(); }); f.entsorgen(); });
  Figur.bildhoehe = alt; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return (BOGEN[key] = { t, n: PUBLIKUM.length, m: POSEN.length });
}
export class Menge {
  // orte: [[x, y, z, groesse?, dunkel?], ...]
  constructor(R, scene, orte, { licht, seed = 5 } = {}) {
    const B = bogen(R, licht), Z = rng(seed), n = orte.length, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(MB, MH).translate(0, MH / 2 - UN, 0); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
    const A = new Float32Array(n * 4), C = new Float32Array(n * 4); orte.forEach((o, i) => { const l = Math.floor(Z() * B.n); A.set([o[0], o[1], o[2], (o[3] ?? 1) * (0.94 + Z() * 0.12)], i * 4); C.set([l, Z(), 0.8 + Z() * 0.5, o[4] ?? 1], i * 4); });
    g.setAttribute('ort', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('wer', new THREE.InstancedBufferAttribute(C, 4)); g.instanceCount = n;
    const u = (this.u = { bo: { value: B.t }, uT: { value: 0 }, uJ: { value: 0 }, uW: { value: 0 }, uS: { value: 0 }, uH: { value: 1 }, nf: { value: new THREE.Color() }, nd: { value: new THREE.Vector2(50, 500) }, kv: { value: new V() }, hell: { value: 1.7 } });
    const VS = `attribute vec4 ort, wer; uniform float uT,uJ,uW,uS,uH; varying vec2 vU; varying float vZ, vD;
      vec4 steh(){ float z=fract(wer.y*7.31), ja=step(z,uJ), wi=(1.-ja)*step(fract(wer.y*3.7),uW), st=step(fract(wer.y*5.1+.3),uS); float ze=uT*wer.z; float fr;
        if(st>.5) fr=12.+step(.5,fract(ze*.3+wer.y)); else if(ja>.5) fr=2.+floor(fract(ze*1.25+wer.y)*6.); else if(wi>.5) fr=8.+floor(fract(ze*1.1+wer.y)*4.); else fr=step(.55,fract(ze*.17+wer.y)+.1*sin(ze));
        vU=vec2((wer.x+uv.x)/${B.n}., 1.-(fr+1.-uv.y)/${B.m}.); vec3 R=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])); float h=ja*(1.-st)*abs(sin((ze*2.5+wer.y)*3.1416))*.2*uH; float wa=.02*sin(ze*1.7+wer.y*40.)*position.y; vec3 p=ort.xyz+R*(position.x+wa)*ort.w+vec3(0.,position.y*ort.w*(1.+.01*sin(ze*2.3+wer.y*9.))+h,0.); vD=wer.w; vec4 mv=viewMatrix*vec4(p,1.); vZ=-mv.z; return projectionMatrix*mv; }`;
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: VS + ' void main(){ gl_Position=steh(); }', fragmentShader: 'uniform sampler2D bo; uniform vec3 nf; uniform vec2 nd; uniform float hell; varying vec2 vU; varying float vZ,vD; void main(){ vec4 k=texture2D(bo,vU,-.6); if(k.a<.5) discard; vec3 c=k.rgb/max(k.a,.01)*hell*vD; c=mix(c,nf,smoothstep(nd.x,nd.y,vZ)); gl_FragColor=vec4(c,1.); }' });
    const M = (this.g = new THREE.Mesh(g, m)); M.frustumCulled = false; M.userData.kind = 'figure'; M.userData.idm = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: VS + ' void main(){ gl_Position=steh(); }', fragmentShader: 'uniform sampler2D bo; varying vec2 vU; varying float vZ,vD; void main(){ if(texture2D(bo,vU,-.6).a<.5) discard; gl_FragColor=vec4(0.,0.,-1.,vZ); }' }); M.castShadow = false; this.scene = scene; scene.add(M);
  }
  zeige(t, { jubel = 0, tuch = 0, staunt = 0, hoch = 1 } = {}) { const u = this.u, f = this.scene.fog; u.uT.value = t; u.uJ.value = jubel; u.uW.value = tuch; u.uS.value = staunt; u.uH.value = hoch; if (f) { u.nf.value.copy(f.color); u.nd.value.set(f.near ?? 50, f.far ?? 500); } this.g.visible = true; return this; }
}
