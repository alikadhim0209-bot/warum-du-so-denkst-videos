// Folge "gartenstuhl": Tropfen und Gischt (weg nur aus der Zeit), Wasserflaeche im Pool mit Ringen
import * as THREE from 'three';
import { rng, canvasTex } from './engine.js';
const V = THREE.Vector3, S = Math.sin, C = Math.cos, PI = Math.PI;
const weich = () => (weich.t ??= canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
// Spritzer: quellen = [{ t, p:[x,y,z], n, v (m/s hoch), b (m/s seitlich), r0 (Ring, aus dem es spritzt), d (Groesse) }]. Tropfen folgen der Wurfparabel, dazu Gischt
export class Spritzer {
  constructor(n = 420, gisch = 60) {
    this.n = n; this.g = new THREE.Group(); const I = (this.I = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: 0xbfeaff, roughness: 0.15, emissive: 0x4fa8d8, emissiveIntensity: 0.55, envMapIntensity: 1.2 }), n)); I.frustumCulled = false; I.userData.kind = 'figure'; I.castShadow = true;
    I.userData.idm = new THREE.ShaderMaterial({ vertexShader: 'varying float z; flat varying float k; void main(){ vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.); z=-m.z; k=float(gl_InstanceID)*3.+500001.; gl_Position=projectionMatrix*m; }', fragmentShader: 'varying float z; flat varying float k; void main(){ gl_FragColor=vec4(0.,0.,k,z); }' });
    this.P = Array.from({ length: gisch }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: weich(), transparent: true, depthWrite: false, color: 0xf4fcff })); s.userData.kind = 'noink'; s.renderOrder = 7; this.g.add(s); return s; }); this.g.add(I); const R = rng(77); this.Z = Array.from({ length: Math.max(n, 900) }, () => [R(), R(), R(), R()]);
  }
  zeige(Q, t, boden = 0) {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new V(), p = new V(), up = new V(0, 1, 0); let k = 0, w = 0; for (const s of this.P) s.visible = false;
    Q.forEach((o, j) => { const s0 = t - o.t; if (s0 < 0 || s0 > 3.2) return; const r0 = o.r0 || 0.1;
      for (let i = 0; i < o.n && k < this.n; i++) { const z = this.Z[(i * 7 + j * 131) % this.Z.length], s = s0 - 0.1 * z[3] ** 2; if (s < 0) continue; const a = z[0] * 2 * PI, h = o.v * (0.35 + 0.65 * z[1] ** 0.7), b = (o.b || 1) * (0.35 + 0.65 * z[2]) * (1.25 - 0.6 * z[1]), x = o.p[0] + C(a) * (r0 + b * s), y = o.p[1] + h * s - 4.905 * s * s, zz = o.p[2] + S(a) * (r0 + b * s); if (y < boden - 0.05) continue; const vy = h - 9.81 * s, vv = Math.hypot(vy, b), d = (o.d || 0.05) * (0.35 + 0.9 * z[3]), str = Math.min(1.9, 1 + vv * 0.09); p.set(x, y, zz); e.set(C(a) * b, vy, S(a) * b).normalize(); q.setFromUnitVectors(up, e); M.compose(p, q, new V(d / Math.sqrt(str), d * str, d / Math.sqrt(str))); this.I.setMatrixAt(k++, M); }
      const m = o.gischt ?? 16; for (let i = 0; i < m && w < this.P.length; i++) { const z = this.Z[(i * 13 + j * 57) % this.Z.length], u = s0 / (0.7 + 0.6 * z[3]); if (u >= 1) continue; const a = z[0] * 2 * PI, q2 = this.P[w++], h = o.v * (0.25 + 0.5 * z[1]); q2.visible = true; q2.position.set(o.p[0] + C(a) * (r0 + (o.b || 1) * 0.6 * s0 * z[2]), Math.max(boden, o.p[1] + h * s0 - 4 * s0 * s0), o.p[2] + S(a) * (r0 + (o.b || 1) * 0.6 * s0 * z[2])); q2.scale.setScalar((o.d || 0.05) * (7 + 16 * u)); q2.material.opacity = 0.75 * (1 - u) ** 1.3 * Math.min(1, s0 * 14); } });
    this.I.count = k; this.I.visible = k > 0; this.I.instanceMatrix.needsUpdate = true;
  }
}
// Wasserflaeche (rund, Radius r): helles Netz aus Lichtlinien, Wellenringe um Stoerer [x, z, t0, staerke]
export class Wasser {
  constructor(r, { farbe = [0x1fb4e6, 0x0d7cc4], n = 8 } = {}) {
    const U = (this.U = { t: { value: 0 }, a: { value: new THREE.Color(farbe[0]) }, b: { value: new THREE.Color(farbe[1]) }, R: { value: r }, ri: { value: Array.from({ length: 9 }, () => new THREE.Vector3(0, 0, 0)) }, q: { value: Array.from({ length: n }, () => new THREE.Vector4(0, 0, -99, 0)) } }); this.n = n;
    const g = new THREE.CircleGeometry(r, 96, 0, 2 * PI).rotateX(-PI / 2); this.g = new THREE.Group(); const ring = new THREE.RingGeometry(0.01, r, 96, 40).rotateX(-PI / 2); void g;
    const W = `uniform float t,R; uniform vec4 q[${n}]; float hoehe(vec2 p){ float h=.012*sin(p.x*2.6+t*2.1)*cos(p.y*2.2-t*1.7)+.008*sin(p.x*4.1-p.y*3.3+t*2.9); for(int i=0;i<${n};i++){ float s=t-q[i].z; if(s<0.||s>7.) continue; float d=length(p-q[i].xy), v=2.6, k=exp(-s*.75)*exp(-pow((d-v*s)*.9,2.))+.35*exp(-s*1.1)*exp(-d*.7); h+=q[i].w*k*sin(d*7.-s*17.); } return h; }`;
    const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: W + 'varying vec3 P; varying vec2 L; void main(){ vec3 p=position; p.y+=hoehe(p.xz); L=p.xz; vec4 w=modelMatrix*vec4(p,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: W + `uniform vec3 a,b; uniform vec3 ri[9]; varying vec3 P; varying vec2 L;
      vec2 hz(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
      float netz(vec2 p){ vec2 i=floor(p),f=fract(p); float d1=9.,d2=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=hz(i+g); o=.5+.38*sin(t*1.3+6.283*o); float d=length(g+o-f); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; } return d2-d1; }
      void main(){ float e=.04, h=hoehe(L), hx=hoehe(L+vec2(e,0.))-h, hz2=hoehe(L+vec2(0.,e))-h; vec3 n=normalize(vec3(-hx/e,1.,-hz2/e)), v=normalize(cameraPosition-P); float f=pow(1.-max(0.,dot(n,v)),3.);
        float k=netz(L*1.15+n.xz*.8), c=smoothstep(.13,.02,k); vec3 o=mix(b,a,.5+.5*clamp(h*14.,-1.,1.)); o=mix(o,vec3(.62,.93,1.),c*.55); o=mix(o,vec3(.62,.85,1.),f*.55); vec3 s=normalize(vec3(-.45,.75,.5)); o+=vec3(1.)*pow(max(0.,dot(reflect(-v,n),s)),60.)*1.1; float r=length(L); o=mix(o,vec3(.9,.98,1.),smoothstep(R-.10,R-.02,r)*.6); for(int i=0;i<9;i++){ if(ri[i].z<=0.) continue; vec2 dl=L-ri[i].xy; float d=length(dl)+.018*sin(atan(dl.y,dl.x)*5.+t*3.+float(i)); o=mix(o,vec3(.93,.99,1.),.85*smoothstep(.05,.015,abs(d-ri[i].z))); for(int j=0;j<2;j++){ float u=fract(t*.55+float(j)*.5+float(i)*.37); o=mix(o,vec3(.88,.98,1.),.6*(1.-u)*smoothstep(.04,.01,abs(d-ri[i].z-.1-.6*u))); } } gl_FragColor=vec4(o,1.); }` });
    const me = new THREE.Mesh(ring, m); me.userData.soft = true; this.g.add(me); this.m = me;
  }
  zeige(t, Q = [], K = []) { for (let i = 0; i < 9; i++) { const k = K[i]; this.U.ri.value[i].set(k ? k[0] : 0, k ? k[1] : 0, k ? k[2] : 0); } this.U.t.value = t; for (let i = 0; i < this.n; i++) { const a = Q[i]; this.U.q.value[i].set(a ? a[0] : 0, a ? a[1] : 0, a ? a[2] : -99, a ? a[3] : 0); } }
}
