// Renderer mit Comic-Look: Farbbild + ID/Normalen-Bild -> Tuschelinien, Bloom, Farbkorrektur
import * as THREE from 'three';

const idCache = new Map();
let nextId = 1;
const idVS = `varying vec3 vN; varying float vZ;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
#endif
 vec4 mv=modelViewMatrix*p; vN=normalize(normalMatrix*n); vZ=-mv.z; gl_Position=projectionMatrix*mv; }`;
const idFS = `uniform float id; uniform float flatN; varying vec3 vN; varying float vZ;
void main(){ vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.); gl_FragColor=vec4(flatN>.5?vec2(0.):n.xy, id, vZ); }`;
function idMaterial(mesh) {
  // userData.oid: gleiche Zahl = keine Linie zwischen den Teilen; userData.soft = nur Silhouette
  const oid = mesh.userData.oid ?? (mesh.userData.oid = nextId++);
  const key = oid + '|' + (mesh.userData.soft ? 1 : 0) + '|' + (mesh.material.side ?? 0);
  if (!idCache.has(key))
    idCache.set(
      key,
      new THREE.ShaderMaterial({
        vertexShader: idVS,
        fragmentShader: idFS,
        side: mesh.material.side ?? THREE.FrontSide,
        uniforms: { id: { value: oid }, flatN: { value: mesh.userData.soft ? 1 : 0 } },
      }),
    );
  return idCache.get(key);
}

const quadVS = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
function pass(fs, uniforms) {
  return new THREE.ShaderMaterial({ vertexShader: quadVS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
}

export class Engine {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    const r = (this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }));
    r.setPixelRatio(1);
    r.setSize(w, h);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NoToneMapping;
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.color = new THREE.WebGLRenderTarget(w, h, { ...o, samples: 4 });
    this.ids = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.edge = new THREE.WebGLRenderTarget(w, h, { ...o, type: THREE.UnsignedByteType });
    const bw = w >> 2,
      bh = h >> 2;
    this.b1 = new THREE.WebGLRenderTarget(bw, bh, o);
    this.b2 = new THREE.WebGLRenderTarget(bw, bh, o);
    this.qs = new THREE.Scene();
    this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.qs.add(this.q);
    const px = new THREE.Vector2(1 / w, 1 / h);
    this.mEdge = pass(
      `varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float thick, far;
      void main(){ vec4 c=texture2D(t,v); float z=c.w<=0.?1e4:c.w; float e=0.;
        float w=thick*clamp(9./(z+2.),.42,1.25);
        for(int i=0;i<4;i++){ vec2 d= i==0?vec2(1,0): i==1?vec2(0,1): i==2?vec2(.7,.7):vec2(.7,-.7); d*=px*w;
          vec4 a=texture2D(t,v+d), b=texture2D(t,v-d); if(a.z<-.5||b.z<-.5||c.z<-.5) continue;
          float za=a.w<=0.?1e4:a.w, zb=b.w<=0.?1e4:b.w; float zn=min(z,min(za,zb));
          float dd=abs(za+zb-2.*z)/zn; e=max(e,smoothstep(.05,.13,dd));
          float idd=(abs(a.z-c.z)>.4||abs(b.z-c.z)>.4)?1.:0.; e=max(e,idd*.95);
          float nd=length(a.xy-b.xy); e=max(e,smoothstep(.45,.8,nd)*.8); e*=1.; }
        float zm=min(z,min(texture2D(t,v+px*w*vec2(1,0)).w<=0.?1e4:texture2D(t,v+px*w*vec2(1,0)).w,1e4));
        e*=1.-smoothstep(far*.35,far,min(z,zm)); gl_FragColor=vec4(e); }`,
      { t: { value: this.ids.texture }, px: { value: px }, thick: { value: 1.15 }, far: { value: 130 } },
    );
    this.mBright = pass(
      `varying vec2 v; uniform sampler2D t; uniform float thr; void main(){ vec3 c=texture2D(t,v).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(min(c,vec3(6.))*smoothstep(thr,thr+.6,l),1.); }`,
      { t: { value: null }, thr: { value: 1.6 } },
    );
    this.mBlur = pass(
      `varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=vec3(0.); float W=0.; for(int i=-8;i<=8;i++){ float g=exp(-float(i*i)/26.); s+=texture2D(t,v+d*float(i)).rgb*g; W+=g; } gl_FragColor=vec4(s/W,1.); }`,
      { t: { value: null }, d: { value: new THREE.Vector2() } },
    );
    this.mFinal = pass(
      `varying vec2 v; uniform sampler2D c,e,b; uniform vec2 px; uniform vec3 ink,lift; uniform float bloom,sat,con,vig,expo,line;
      vec3 s(vec3 x){ return mix(12.92*x,1.055*pow(max(x,0.),vec3(1./2.4))-.055,step(.0031308,x)); }
      void main(){ vec3 a=texture2D(c,v).rgb; float k=texture2D(e,v).r*.4; k+=(texture2D(e,v+px*vec2(.8,.3)).r+texture2D(e,v-px*vec2(.8,.3)).r+texture2D(e,v+px*vec2(-.3,.8)).r+texture2D(e,v+px*vec2(.3,-.8)).r)*.15;
        a=mix(a,ink,clamp(k,0.,1.)*line); a+=texture2D(b,v).rgb*bloom; a*=expo; a=mix(a,1.-exp(-(a-.75)*1.6)*.25-.0,step(.75,a)); a=s(clamp(a,0.,1.));
        float l=dot(a,vec3(.3,.59,.11)); a=mix(vec3(l),a,sat); a=(a-.5)*con+.5+lift*(1.-l); vec2 q=v-.5; a*=1.-vig*smoothstep(.35,.85,length(q*vec2(.9,1.)));
        gl_FragColor=vec4(clamp(a,0.,1.),1.); }`,
      {
        c: { value: this.color.texture },
        e: { value: this.edge.texture },
        b: { value: this.b1.texture },
        px: { value: px },
        ink: { value: new THREE.Color(0x0d0a12) },
        lift: { value: new THREE.Vector3(0, 0, 0.02) },
        bloom: { value: 0.5 },
        line: { value: 0.62 },
        sat: { value: 1.16 },
        con: { value: 1.08 },
        vig: { value: 0.28 },
        expo: { value: 1 },
      },
    );
    // Letzter Schritt: feine Schaerfe mit zarten hellen Saeumen an dunklen Linien, wie im Original gemessen
    this.fertig = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.mScharf = pass(
      `varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float k, r, grenze;
      void main(){ vec3 a=texture2D(t,v).rgb; vec2 p=px*r; vec3 b=a*.25;
        b+=(texture2D(t,v+p*vec2(1,0)).rgb+texture2D(t,v-p*vec2(1,0)).rgb+texture2D(t,v+p*vec2(0,1)).rgb+texture2D(t,v-p*vec2(0,1)).rgb)*.125;
        b+=(texture2D(t,v+p*vec2(1,1)).rgb+texture2D(t,v-p*vec2(1,1)).rgb+texture2D(t,v+p*vec2(1,-1)).rgb+texture2D(t,v-p*vec2(1,-1)).rgb)*.0625;
        vec3 d=(a-b)*k; gl_FragColor=vec4(clamp(a+clamp(d,-grenze,grenze),0.,1.),1.); }`,
      { t: { value: this.fertig.texture }, px: { value: px }, k: { value: 0.42 }, r: { value: 1.8 }, grenze: { value: 0.12 } },
    );
  }
  quad(m, rt) {
    this.q.material = m;
    this.r.setRenderTarget(rt);
    this.r.render(this.qs, this.qc);
  }
  look(o = {}) {
    const u = this.mFinal.uniforms;
    for (const k in o)
      if (k === 'ink') u.ink.value.set(o.ink);
      else if (k === 'lift') u.lift.value.set(...o.lift);
      else if (k === 'thick' || k === 'far') this.mEdge.uniforms[k].value = o[k];
      else u[k].value = o[k];
  }
  render(scene, cam) {
    const r = this.r;
    r.setRenderTarget(this.color);
    r.render(scene, cam);
    // ID-Durchgang
    const swap = [];
    const bg = scene.background,
      fog = scene.fog;
    scene.background = null;
    scene.fog = null;
    const sh = r.shadowMap.enabled;
    r.shadowMap.enabled = false;
    scene.traverse((m) => {
      if (!m.isMesh && !m.isPoints && !m.isLine && !m.isSprite) return;
      const k = m.userData.kind;
      swap.push([m, m.material, m.visible]);
      if (k === 'figure') {
        m.material = this.figId(m);
      } else if (!m.isMesh || k === 'noink' || Array.isArray(m.material) || m.material.transparent) m.visible = false;
      else m.material = idMaterial(m);
    });
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.ids);
    r.clear();
    r.render(scene, cam);
    for (const [m, mat, vis] of swap) {
      m.material = mat;
      m.visible = vis;
    }
    scene.background = bg;
    scene.fog = fog;
    r.shadowMap.enabled = sh;
    this.quad(this.mEdge, this.edge);
    this.mBright.uniforms.t.value = this.color.texture;
    this.quad(this.mBright, this.b1);
    for (const s of [1, 2.2]) {
      this.mBlur.uniforms.t.value = this.b1.texture;
      this.mBlur.uniforms.d.value.set(s / this.b1.width, 0);
      this.quad(this.mBlur, this.b2);
      this.mBlur.uniforms.t.value = this.b2.texture;
      this.mBlur.uniforms.d.value.set(0, s / this.b1.height);
      this.quad(this.mBlur, this.b1);
    }
    this.quad(this.mFinal, this.fertig);
    this.quad(this.mScharf, null);
  }
  figId(m) {
    return (m.userData.idm ??= new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { map: { value: m.material.map } },
      vertexShader: `varying vec2 u; varying float z; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; gl_Position=projectionMatrix*p; }`,
      fragmentShader: `uniform sampler2D map; varying vec2 u; varying float z; void main(){ if(texture2D(map,u).a<.4) discard; gl_FragColor=vec4(0.,0.,-1.,z); }`,
    }));
  }
}

// ---------- Material-Helfer ----------
export const C = (h) => new THREE.Color(h);
export function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, envMapIntensity: 0.5, ...o });
}
export function glow(color, k = 2) {
  return new THREE.MeshBasicMaterial({ color: C(color).multiplyScalar(k) });
}
export function mesh(geo, m, o = {}) {
  const x = new THREE.Mesh(geo, m);
  x.castShadow = o.cast ?? true;
  x.receiveShadow = o.recv ?? true;
  if (o.p) x.position.set(...o.p);
  if (o.r) x.rotation.set(...o.r);
  if (o.oid) x.userData.oid = o.oid;
  if (o.kind) x.userData.kind = o.kind;
  if (o.soft) x.userData.soft = true;
  return x;
}
export function newId() {
  return nextId++;
}
export function canvasTex(w, h, fn, o = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (o.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...o.repeat);
  }
  return t;
}
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const lerp = (a, b, t) => a + (b - a) * t,
  clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  ss = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
