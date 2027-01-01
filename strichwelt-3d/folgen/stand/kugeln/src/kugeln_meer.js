// Folge "kugeln", Meer: Wasserflaeche mit Wellen und echter Spiegelung, Unterwasserwelt (Dunst, Lichtstrahlen, Schwebeteilchen), Kugeln, Blasen, Gischt
// Wasserspiegel y = 0. Alles folgt nur aus t.
import * as THREE from 'three';
import { canvasTex, rng, newId } from './engine.js';
import { klemm } from './folge.js';
import { bildfarbe } from './world.js';
export const V = THREE.Vector3;
const S = Math.sin;
// ---------- Wellen: gleiche Rechnung in JS und GLSL ----------
// zustand: { stark, berg: {x,z,rx,rz,h}, ringe: [{x,z,r,a,w}] }
export function welle(x, z, t, o = {}) {
  let y = (o.stark ?? 1) * (0.05 * S(x * 0.55 + t * 1.3) + 0.045 * S(x * 0.31 + z * 0.62 - t * 1.5) + 0.028 * S(-x * 0.9 + z * 0.7 + t * 2.0) + 0.016 * S(x * 1.7 + z * 1.1 - t * 2.9));
  const b = o.berg; if (b && b.h) y += b.h * Math.exp(-(((x - b.x) / b.rx) ** 2 + ((z - b.z) / b.rz) ** 2));
  for (const r of o.ringe || []) { const d = Math.hypot(x - r.x, z - r.z) - r.r; y += r.a * Math.exp(-((d / r.w) ** 2)) * Math.cos((d / r.w) * 1.9); }
  return y;
}
const WELLE = `uniform float zeit, stark; uniform vec4 berg; uniform float bergh; uniform vec4 ring[3]; uniform vec3 ringw;
float welle(vec2 p){ float t=zeit; float y=stark*(.05*sin(p.x*.55+t*1.3)+.045*sin(p.x*.31+p.y*.62-t*1.5)+.028*sin(-p.x*.9+p.y*.7+t*2.)+.016*sin(p.x*1.7+p.y*1.1-t*2.9));
 vec2 q=(p-berg.xy)/berg.zw; y+=bergh*exp(-dot(q,q));
 for(int i=0;i<3;i++){ float w= i==0?ringw.x:i==1?ringw.y:ringw.z; if(ring[i].w==0.) continue; float d=(distance(p,ring[i].xy)-ring[i].z)/w; y+=ring[i].w*exp(-d*d)*cos(d*1.9); }
 return y; }`;
let SCHAUM; const schaumTex = () => (SCHAUM ??= (() => { const n = 512, t = canvasTex(n, n, (c) => { const R = rng(3), P = Array.from({ length: 90 }, () => [R() * n, R() * n]), I = c.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 1e9, b = 1e9; for (const p of P) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); if (dx > n / 2) dx = n - dx; if (dy > n / 2) dy = n - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } const v = 255 * Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 22), k = (y * n + x) * 4; I.data[k] = I.data[k + 1] = I.data[k + 2] = v; I.data[k + 3] = 255; } c.putImageData(I, 0, 0); }, { repeat: [1, 1] }); t.colorSpace = THREE.NoColorSpace; return t; })());

export class Meer {
  constructor(R, scene, look, { tief = 0x0f4a55, flach = 0x2c8a8c } = {}) {
    this.R = R; this.scene = scene; this.o = {};
    const d = R.getDrawingBufferSize(new THREE.Vector2()); this.rt = new THREE.WebGLRenderTarget(d.x >> 1, d.y >> 1, { type: THREE.HalfFloatType, samples: 0 }); this.vc = new THREE.PerspectiveCamera(); this.tm = new THREE.Matrix4();
    const u = (this.u = { zeit: { value: 0 }, stark: { value: 1 }, berg: { value: new THREE.Vector4(0, 0, 1, 1) }, bergh: { value: 0 }, ring: { value: [0, 1, 2].map(() => new THREE.Vector4()) }, ringw: { value: new V(1, 1, 1) }, sp: { value: this.rt.texture }, tm: { value: this.tm }, tief: { value: bildfarbe(tief, look) }, flach: { value: bildfarbe(flach, look) }, sonne: { value: new V(0, 1, 0) }, sonf: { value: new THREE.Color(1, 1, 1) }, nf: { value: new THREE.Color() }, nd: { value: new THREE.Vector2(30, 400) }, schaum: { value: schaumTex() }, sch: { value: new THREE.Vector4(0, 0, 1, 1) }, scha: { value: 0 }, schw: { value: 3 }, gruen: { value: new THREE.Vector4(0, 0, 1, 0) }, unten: { value: bildfarbe(0x8fe0d4, look) }, kai: { value: 0 }, klar: { value: 0 } });
    const N = 190, P = new Float32Array((N + 1) ** 2 * 3), I = [], f = (i) => { const s = (i / N) * 2 - 1, a = Math.abs(s); return Math.sign(s) * (34 * a + 1100 * a ** 5); };
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = (j * (N + 1) + i) * 3; P[k] = f(i); P[k + 2] = f(j); if (i < N && j < N) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setIndex(I);
    const VS = `${WELLE} uniform mat4 tm; varying vec3 w; varying vec4 sc; varying float vZ; void main(){ vec4 p=modelMatrix*vec4(position,1.); p.z=max(p.z,-.02); p.y+=welle(p.xz); w=p.xyz; sc=tm*vec4(p.x,p.y*.3,p.z,1.); vec4 mv=viewMatrix*p; vZ=-(viewMatrix*vec4(p.x,0.,p.z,1.)).z; gl_Position=projectionMatrix*mv; }`;
    const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: VS, fragmentShader: `${WELLE} uniform sampler2D sp, schaum; uniform vec3 tief, flach, sonne, sonf, nf, unten; uniform vec2 nd; uniform vec4 sch, gruen; uniform float scha, schw, klar; varying vec3 w; varying vec4 sc;
float kl(vec2 p){ float t=zeit; return sin(dot(p,vec2(2.3,1.1))+t*2.2+sin(p.y*1.3+t))*.5+sin(dot(p,vec2(-1.7,2.9))-t*2.6+sin(p.x*1.9-t))*.4+sin(dot(p,vec2(4.3,-2.2))+t*3.7)*.24+sin(dot(p,vec2(3.1,5.3))-t*4.1+sin(p.x*3.1))*.2; }
void main(){ float d=length(cameraPosition-w); vec2 p=w.xz; float e=.06+d*.004; float h=welle(p);
 vec2 g=vec2(welle(p+vec2(e,0.))-h,welle(p+vec2(0.,e))-h)/e; float fe=1./(1.+d*.045); float k=kl(p); g+=vec2(kl(p+vec2(e,0.))-k,kl(p+vec2(0.,e))-k)/e*.035*fe*(.5+.5*stark);
 vec3 n=normalize(vec3(-g.x,1.,-g.y)), v=normalize(cameraPosition-w);
 if(!gl_FrontFacing){ // von unten: helles Fenster zum Himmel, am Rand dunkel
  float c=clamp(-dot(v,n),0.,1.); float q=smoothstep(.45,.9,c+.14*k*.3); vec3 a=mix(nf*1.05,unten*1.25,q); a+=vec3(.9,1.,.9)*pow(max(0.,.5+.5*sin(k*3.2+length(g)*20.)),9.)*.35*smoothstep(.2,.8,c); float f=1.-exp(-d*.05); gl_FragColor=vec4(mix(a,nf,f*.85),1.); return; }
 float fr=.035+.965*pow(1.-max(dot(v,n),0.),4.2); fr=min(fr,.82);
 vec2 s=sc.xy/sc.w+g*vec2(.16,.3)*(.35+.65*fe)*clamp(6./d+.18,0.,1.); vec3 r=texture2D(sp,clamp(s,.002,.998)).rgb;
 vec3 kf=mix(tief,flach,clamp(.34+h*.9+.16*k*fe+.25*max(0.,dot(v,n))*.4,0.,1.)); float gr=gruen.w*(1.-smoothstep(gruen.z*.35,gruen.z,distance(p,gruen.xy)+1.2*k)); kf=mix(kf,vec3(.16,.27,.035),gr*.85);
 vec3 a=mix(kf,r,fr); vec3 hv=normalize(v+sonne); float gl=pow(max(dot(n,hv),0.),420.)*2.6+pow(max(dot(n,hv),0.),60.)*.10; a+=sonf*gl*(.5+.5*fe);
 // Schaum: um den Rumpf (sch: Mitte, Halbmasse) und auf Kaemmen
 vec2 q=abs(p-sch.xy)-sch.zw; float ab=length(max(q,0.))+min(max(q.x,q.y),0.); float sm=texture2D(schaum,p*.17+vec2(zeit*.02,0.)).r, s2=texture2D(schaum,p*.43-vec2(0.,zeit*.05)).r; float rand=exp(-max(ab,0.)/schw)*scha; float f=smoothstep(.95-rand*.95,1.15-rand*.6,sm*.6+s2*.55)*clamp(rand*2.,0.,1.);
 f+=smoothstep(.55,1.2,length(g))*.55*smoothstep(.3,.8,s2); float ka=exp(-max(p.y,0.)*2.2)*(.35+.3*sin(p.x*1.3+zeit*1.4))*smoothstep(.35,.8,s2); f=clamp(f+ka*.8,0.,1.);
 a=mix(a,vec3(.86,.93,.93)*(.62+.38*sonf),f*.88); a=mix(a,nf,smoothstep(nd.x,nd.y,d)*.92); if(klar>0.){ a=mix(a,vec3(.03,.36,.47)*(.85+.3*k*fe),.62*(1.-f)); a+=vec3(.55,.8,.8)*pow(max(0.,.5+.5*sin(k*3.4+length(g)*26.)),14.)*.55*fe; } gl_FragColor=vec4(a,1.-klar*(1.-fr)*(1.-f)*(1.-smoothstep(45.,110.,d))); }` });
    this.m = new THREE.Mesh(G, m); this.m.frustumCulled = false; this.m.userData.kind = 'figure';
    this.m.userData.idm = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: VS, fragmentShader: `varying float vZ; void main(){ gl_FragColor=vec4(0.,0.,${newId()}.,vZ); }` });
    scene.add(this.m);
  }
  hoehe(x, z, t) { return welle(x, z, t, this.o); }
  // o: Wellenzustand plus { schaum: {x,z,hx,hz,a,w}, gruen: {x,z,r,a} }; nach allem anderen aufrufen
  zeige(t, cam, o = {}, sonne, sonf, fog, unter) {
    this.o = o; const u = this.u, kl = o.klar || 0; u.klar.value = kl; this.m.material.transparent = kl > 0; this.m.userData.kind = kl > 0 ? 'noink' : 'figure'; // klar: Blick von oben bis zum Grund
    u.zeit.value = t; u.stark.value = o.stark ?? 1; const b = o.berg; u.bergh.value = b?.h || 0; if (b) u.berg.value.set(b.x, b.z, b.rx, b.rz);
    for (let i = 0; i < 3; i++) { const r = o.ringe?.[i]; u.ring.value[i].set(r?.x || 0, r?.z || 0, r?.r || 0, r?.a || 0); u.ringw.value.setComponent(i, r?.w || 1); }
    const s = o.schaum; u.scha.value = s?.a || 0; u.schw.value = s?.w || 3; if (s) u.sch.value.set(s.x, s.z, s.hx, s.hz); const g = o.gruen; u.gruen.value.set(g?.x || 0, g?.z || 0, g?.r || 1, g?.a || 0);
    u.sonne.value.copy(sonne).normalize(); u.sonf.value.copy(sonf); u.nf.value.copy(fog.color); u.nd.value.set(fog.near, fog.far);
    const c = cam.position; this.m.position.set(Math.round(c.x * 2) / 2, 0, Math.round(c.z * 2) / 2); this.m.updateMatrixWorld();
    if (!unter && !o.ohneSpiegel) this.spiegel(cam);
  }
  spiegel(cam) {
    const v = this.vc, R = this.R; cam.updateMatrixWorld(); const p = new V().setFromMatrixPosition(cam.matrixWorld), f = new V(0, 0, -1).transformDirection(cam.matrixWorld), up = new V(0, 1, 0).transformDirection(cam.matrixWorld);
    v.position.set(p.x, -p.y, p.z); v.up.set(up.x, -up.y, up.z); v.lookAt(p.x + f.x, -(p.y + f.y), p.z + f.z); v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix); v.layers.mask = cam.layers.mask;
    this.tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    const E = new THREE.Plane(new V(0, 1, 0), 0.02).applyMatrix4(v.matrixWorldInverse), cp = new THREE.Vector4(E.normal.x, E.normal.y, E.normal.z, E.constant), M = v.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(cp.x) + M[8]) / M[0], (Math.sign(cp.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); cp.multiplyScalar(2 / cp.dot(q)); M[2] = cp.x; M[6] = cp.y; M[10] = cp.z + 1; M[14] = cp.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    const alt = R.getRenderTarget(), au = R.shadowMap.autoUpdate; this.m.visible = false; R.shadowMap.autoUpdate = false; R.setRenderTarget(this.rt); R.clear(); R.render(this.scene, v); R.setRenderTarget(alt); R.shadowMap.autoUpdate = au; this.m.visible = true;
  }
}

// ---------- Unter Wasser: Strahlen, Schwebeteilchen ----------
const weichTex = () => (weichTex.t ??= canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }));
export class Tiefe {
  constructor(scene, { n = 520, strahlen = 22, weite = 26, mitte = [0, 24] } = {}) {
    this.g = new THREE.Group(); scene.add(this.g); this.u = { zeit: { value: 0 }, k: { value: 1 } }; const R = rng(8);
    const sg = new THREE.PlaneGeometry(1, 1, 1, 1).translate(0, -0.5, 0), sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: 'varying vec2 u; varying float i; varying float d; void main(){ u=uv; i=float(gl_InstanceID); vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.); d=-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying vec2 u; varying float i, d; uniform float zeit, k; void main(){ float q=abs(u.x-.5)*2.; float a=pow(1.-q,1.6)*smoothstep(0.,.9,u.y)*smoothstep(1.,.8,u.y)*(.55+.45*sin(zeit*(.35+.13*mod(i,5.))+i*2.1))*(.7+.3*sin(u.x*26.+i+zeit*.6)); gl_FragColor=vec4(vec3(.45,.95,.78)*a*.17*k*smoothstep(1.,6.,d)*(1.-smoothstep(22.,48.,d)),1.); }' });
    const I = (this.st = new THREE.InstancedMesh(sg, sm, strahlen)), O = new THREE.Object3D(); for (let i = 0; i < strahlen; i++) { O.position.set(mitte[0] + (R() - 0.5) * 2 * weite, -0.1, mitte[1] + (R() - 0.5) * 1.5 * weite); O.rotation.set(0, (R() - 0.5) * 1.6, 0.26 + (R() - 0.5) * 0.08); O.scale.set(1.2 + R() * 3.4, 13 + R() * 5, 1); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } I.frustumCulled = false; I.userData.kind = 'noink'; I.renderOrder = 6; this.g.add(I);
    const pg = new THREE.InstancedBufferGeometry(); pg.index = new THREE.PlaneGeometry(1, 1).index; pg.setAttribute('position', new THREE.PlaneGeometry(1, 1).attributes.position); pg.setAttribute('uv', new THREE.PlaneGeometry(1, 1).attributes.uv); const Q = new Float32Array(n * 4); for (let i = 0; i < n; i++) Q.set([R(), R(), R(), R()], i * 4); pg.setAttribute('z', new THREE.InstancedBufferAttribute(Q, 4)); pg.instanceCount = n;
    const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.u, t: { value: weichTex() }, c: { value: new V() } }, vertexShader: `attribute vec4 z; uniform float zeit; uniform vec3 c; varying vec2 u; varying float a; void main(){ u=uv; vec3 B=vec3(16.,11.,16.); vec3 p=z.xyz*B+vec3(.25*sin(zeit*.3+z.w*9.),-zeit*.07+.15*sin(zeit*.5+z.x*9.),.2*sin(zeit*.23+z.y*9.)); p=mod(p-c,B)-B*.5+c; vec4 m=viewMatrix*vec4(p,1.); float d=-m.z; a=smoothstep(.3,1.2,d)*(1.-smoothstep(5.,9.,d))*step(p.y,-.15)*(.35+.65*z.w); m.xy+=position.xy*(.012+.035*z.w*z.w); gl_Position=projectionMatrix*m; }`, fragmentShader: 'uniform sampler2D t; varying vec2 u; varying float a; void main(){ gl_FragColor=vec4(.75,.95,.8,texture2D(t,u).a*a*.8); }' });
    this.pm = pm; const p = new THREE.Mesh(pg, pm); p.frustumCulled = false; p.userData.kind = 'noink'; p.renderOrder = 7; this.g.add(p);
  }
  zeige(t, cam, k = 1) { this.u.zeit.value = t; this.u.k.value = k; this.pm.uniforms.zeit = this.u.zeit; this.pm.uniforms.c.value.copy(cam.position); }
}
// Wandernde Lichtnetze (Kaustik) auf allen Werkstoffen unter Wasser; kz = { zeit, an }
export const KAUSTIK = { zeit: { value: 0 }, an: { value: 0 } };
export function kaustik(m) {
  if (m.userData.kaustik) return m; m.userData.kaustik = true; const alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); s.uniforms.kzeit = KAUSTIK.zeit; s.uniforms.kan = KAUSTIK.an; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vKw; void main() {').replace('#include <project_vertex>', `#include <project_vertex>
 { vec4 kw=vec4(transformed,1.);
#ifdef USE_INSTANCING
 kw=instanceMatrix*kw;
#endif
 vKw=(modelMatrix*kw).xyz; }`); s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vKw; uniform float kzeit, kan;
float knetz(vec2 p){ float t=kzeit*.9; vec2 i=p; float c=1.; for(int n=0;n<3;n++){ float q=t*(1.-.3/float(n+1)); i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x)); c+=1./length(vec2(p.x/(sin(i.x+q)/.06),p.y/(cos(i.y+q)/.06))); } c/=3.; c=1.17-pow(c,1.4); return pow(abs(c),8.); }
void main() {`).replace('#include <opaque_fragment>', `if(kan>.001&&vKw.y<0.){ vec3 kn=normalize(cross(dFdx(vKw),dFdy(vKw))); float kt=clamp(knetz(mod(vKw.xz*.8+vKw.y*.25,6.2832)-250.),0.,1.3); outgoingLight*=vec3(.62,1.,.93); outgoingLight+=diffuseColor.rgb*vec3(.45,1.,.8)*kt*kan*(.25+.75*max(0.,abs(kn.y)))*exp(vKw.y*.045); }
#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => (key ? key() : '') + '|kaustik'; return m;
}

// ---------- Kuegelchen: viele Kugeln, Lage je Bild aus einer Funktion ----------
// zeige(t, f): f(i, aus) setzt aus.x,y,z,s (s = 0: unsichtbar). fein: Eckenzahl
let STYRO; const styro = () => (STYRO ??= canvasTex(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); const R = rng(4); c.lineWidth = 1.6; for (let i = 0; i < 150; i++) { const x = R() * 256, y = R() * 256, r = 10 + R() * 9; c.strokeStyle = `rgba(150,165,185,${0.2 + R() * 0.25})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } }, { repeat: [2, 1] }));
export class Kugeln {
  constructor(n, { r = 0.05, fein = 1, linie = 'keine', seed = 5, schatten = true } = {}) {
    const g = fein > 2 ? new THREE.SphereGeometry(r, fein * 7, fein * 5) : new THREE.IcosahedronGeometry(r, fein); if (fein <= 2) { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) N.setXYZ(i, P.getX(i) / r, P.getY(i) / r, P.getZ(i) / r); }
    this.mat = kaustik(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, envMapIntensity: 0.6, emissive: 0xffffff, emissiveIntensity: 0.16, ...(fein > 2 ? { map: styro() } : {}) }));
    this.m = new THREE.InstancedMesh(g, this.mat, n); this.m.frustumCulled = false; this.m.castShadow = schatten; this.m.receiveShadow = true; this.g = this.m; this.n = n; this.r = r;
    const R = rng(seed); this.z = Array.from({ length: n }, () => [R(), R(), R(), R()]); this.q = { x: 0, y: 0, z: 0, s: 1 };
    if (linie === 'keine') { this.m.userData.kind = 'figure'; this.m.userData.idm = new THREE.ShaderMaterial({ vertexShader: 'varying float z; void main(){ vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.); z=-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying float z; void main(){ gl_FragColor=vec4(0.,0.,-1.,z); }' }); }
    else { this.m.userData.kind = 'figure'; this.m.userData.idm = new THREE.ShaderMaterial({ vertexShader: 'varying float z; flat varying float k; void main(){ vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.); z=-m.z; k=float(gl_InstanceID)*3.+900001.; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying float z; flat varying float k; void main(){ gl_FragColor=vec4(0.,0.,k,z); }' }); }
  }
  zeige(t, f) {
    const A = this.m.instanceMatrix.array, q = this.q; let k = 0;
    for (let i = 0; i < this.n; i++) { q.s = 1; f(i, q, this.z[i]); if (q.s <= 0.001) continue; const w = this.z[i][0] * 40 + t * 0.7, c = Math.cos(w) * q.s, s = Math.sin(w) * q.s, j = k++ * 16; A[j] = c; A[j + 1] = 0; A[j + 2] = -s; A[j + 3] = 0; A[j + 4] = 0; A[j + 5] = q.s; A[j + 6] = 0; A[j + 7] = 0; A[j + 8] = s; A[j + 9] = 0; A[j + 10] = c; A[j + 11] = 0; A[j + 12] = q.x; A[j + 13] = q.y; A[j + 14] = q.z; A[j + 15] = 1; }
    this.m.count = k; this.m.instanceMatrix.needsUpdate = true; this.m.visible = k > 0;
  }
}
// ---------- Weiche Punkte (Gischt, Spritzer, Blasen): f(i, q, z) setzt x,y,z,g (Groesse), a (Deckung) ----------
const ringTex = () => (ringTex.t ??= canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 20, 64, 64, 60); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.78, 'rgba(255,255,255,.22)'); g.addColorStop(0.92, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(44, 42, 12, 7, -0.8, 0, 7); c.fill(); }));
const spritzTex = () => (spritzTex.t ??= canvasTex(128, 128, (c) => { const R = rng(6); for (let i = 0; i < 46; i++) { const a = R() * 6.28, d = R() * R() * 46, r = 3 + R() * 13 * (1 - d / 60); const x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } }));
export class Punkte {
  constructor(n, { art = 'weich', farbe = 0xffffff, seed = 7, ordnung = 7 } = {}) {
    const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); this.A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('o', this.A); g.setAttribute('b', this.B); this.geo = g;
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: art === 'blase' ? ringTex() : art === 'gischt' ? spritzTex() : weichTex() }, f: { value: new THREE.Color(farbe) } }, vertexShader: 'attribute vec4 o; attribute vec2 b; varying vec2 u; varying float a; void main(){ u=uv; a=b.x; vec4 m=viewMatrix*modelMatrix*vec4(o.xyz,1.); float c=cos(b.y), s=sin(b.y); m.xy+=mat2(c,s,-s,c)*position.xy*o.w; gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform sampler2D t; uniform vec3 f; varying vec2 u; varying float a; void main(){ gl_FragColor=vec4(f,texture2D(t,u).a*a); }' });
    this.g = new THREE.Mesh(g, this.m); this.g.frustumCulled = false; this.g.userData.kind = 'noink'; this.g.renderOrder = ordnung; this.n = n; const R = rng(seed); this.z = Array.from({ length: n }, () => [R(), R(), R(), R()]); this.q = {};
  }
  zeige(t, f) { const a = this.A.array, b = this.B.array, q = this.q; let k = 0; for (let i = 0; i < this.n; i++) { q.a = 0; q.d = 0; q.g = 0.1; f(i, q, this.z[i]); if (q.a <= 0.003) continue; a[k * 4] = q.x; a[k * 4 + 1] = q.y; a[k * 4 + 2] = q.z; a[k * 4 + 3] = q.g; b[k * 2] = Math.min(1, q.a); b[k * 2 + 1] = q.d; k++; } this.geo.instanceCount = k; this.g.visible = k > 0; this.A.needsUpdate = this.B.needsUpdate = true; }
}
// ---------- Baeche: Wasser stuerzt von der Kante bis zum Wasserspiegel. linien: [{ p:[x,y,z] (Schiff), n:[nx,nz] nach aussen, b: Breite }] ----------
export class Baeche {
  constructor(traeger, linien) {
    const n = linien.length, g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1, 3, 12); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); const P = new Float32Array(n * 4), N = new Float32Array(n * 3), R = rng(9); linien.forEach((l, i) => { P.set([...l.p, l.b], i * 4); N.set([...l.n, R()], i * 3); }); g.setAttribute('o', new THREE.InstancedBufferAttribute(P, 4)); g.setAttribute('ri', new THREE.InstancedBufferAttribute(N, 3)); this.k = new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1), 1); g.setAttribute('ka', this.k); g.instanceCount = n; this.L = linien;
    this.u = { zeit: { value: 0 }, k: { value: 1 }, hell: { value: new THREE.Color(0.9, 0.97, 1) } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'attribute vec4 o; attribute vec3 ri; attribute float ka; varying vec2 u; varying float h, s, a; void main(){ vec3 w=(modelMatrix*vec4(o.xyz,1.)).xyz; vec3 n=normalize((modelMatrix*vec4(ri.x,0.,ri.y,0.)).xyz); vec3 q=normalize(cross(vec3(0.,1.,0.),n)); h=max(w.y,0.); float v=1.-uv.y; float y=w.y-h*v; vec3 p=w+q*position.x*o.w*(1.+.25*v)+n*(.1+(.35+.5*ri.z)*sqrt(v*h)*.6); p.y=mix(y+.05,y,v); u=vec2(uv.x,v); s=ri.z; a=ka*smoothstep(.1,.6,h); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: `uniform float zeit, k; uniform vec3 hell; varying vec2 u; varying float h, s, a; float z(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float r(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(z(i),z(i+vec2(1,0)),f.x),mix(z(i+vec2(0,1)),z(i+vec2(1,1)),f.x),f.y); }
void main(){ float fall=sqrt(u.y*h*.2+.02)*7.; float x=u.x*9.+s*40.; float q=r(vec2(x,fall-zeit*7.5))*.62+r(vec2(x*2.7,fall*1.8-zeit*11.))*.38; float ra=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x); float d=smoothstep(.74-.5*k*a,1.02-.45*k*a,q+ra*.18)*ra; gl_FragColor=vec4(mix(vec3(.55,.74,.8),hell,smoothstep(.45,.9,q)),d*(.9-.25*u.y)*min(1.,a*k*2.)); }` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.userData.kind = 'noink'; this.m.renderOrder = 6; traeger.add(this.m);
  }
  zeige(t, k, je) { this.u.zeit.value = t; this.u.k.value = k; this.m.visible = k > 0.01; if (je) { this.L.forEach((l, i) => (this.k.array[i] = je(l, i))); this.k.needsUpdate = true; } }
}
