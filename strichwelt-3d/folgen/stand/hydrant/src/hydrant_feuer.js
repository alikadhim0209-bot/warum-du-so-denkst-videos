// Folge "hydrant" (uebernommen aus ziegen_feuer.js): das Feuer. Eine Front laeuft den Hang hinunter und bricht genau an der Kante zur kahlen Erde ab.
// Alles haengt am Abstand d = front(x) - z: d < 0 noch nicht erreicht, 0..2,5 m brennt, danach verkohlt. Steht die Front, bleibt d stehen und die Flammen sterben mit "kraft".
import * as THREE from 'three';
import { rng } from './engine.js';
const V = THREE.Vector3;
const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const hz = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const RAUSCH = `float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float r2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }`;

// ---------- Flammen: aufrechte Bilder zur Kamera, gezeichnete Zungen in vier Farben ----------
const FL_VS = `attribute vec4 d1, d2; varying vec2 U; varying vec3 D; varying float Z; uniform float t; uniform vec2 wind;
void main(){ U=vec2(position.x*2.,uv.y); D=vec3(d2.x,d2.y,d2.z); vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); r/=max(length(r),.001);
 float b=d1.w*mix(.62,1.,smoothstep(.2,.9,d2.y)); vec3 p=d1.xyz+r*position.x*b*1.25; p.y+=uv.y*d1.w-.06*d1.w; float q=uv.y*uv.y; p.xz+=wind*q*d1.w*(1.+.25*sin(t*3.+d2.x*20.)); p.x+=q*.16*d1.w*sin(t*4.3+d2.x*40.); vec4 mv=viewMatrix*vec4(p,1.); Z=-mv.z; gl_Position=projectionMatrix*mv; }`;
const FL_FORM = `float form(){ float y=U.y, s=D.x*37.; float n=r2(vec2(U.x*1.7+s,y*2.1-t*2.5+s))*.62+r2(vec2(U.x*3.8+s,y*4.2-t*4.3))*.38;
 float x=U.x+(r2(vec2(s,y*1.7-t*1.9))-.5)*.9*y; float w=.86*pow(max(0.,1.-y),.62)*sqrt(smoothstep(-.01,.2,y)); return (w-abs(x))*1.1+(n-.56)*(.55+.9*y)-.05-(1.-D.z)*.5-.7*smoothstep(.8,1.,y)-.7*smoothstep(.82,1.,abs(U.x)); }`;
const FL_FS = `varying vec2 U; varying vec3 D; varying float Z; uniform float t; ${RAUSCH} ${FL_FORM}
void main(){ float f=form(); float a=smoothstep(0.,.035,f); if(a<.02) discard; float k=f+(.34-U.y*.42);
 vec3 c=vec3(.80,.10,.015); c=mix(c,vec3(1.35,.30,.02),smoothstep(.10,.15,k)); c=mix(c,vec3(1.75,.72,.05),smoothstep(.32,.37,k)); c=mix(c,vec3(2.1,1.45,.42),smoothstep(.58,.64,k)); gl_FragColor=vec4(c,a*.97); }`;
const FL_ID = `varying vec2 U; varying vec3 D; varying float Z; uniform float t; ${RAUSCH} ${FL_FORM} void main(){ if(form()<.02) discard; gl_FragColor=vec4(0.,0.,-1.,Z); }`;
// ---------- Rauch: weiche Ballen, unten von der Glut angeleuchtet ----------
const RA_VS = `attribute vec4 d1, d2; varying vec2 U; varying vec4 D; varying float Z; void main(){ U=position.xy*2.; D=d2; float c=cos(d2.w),s=sin(d2.w); vec2 q=mat2(c,s,-s,c)*position.xy*d1.w; vec4 mv=viewMatrix*vec4(d1.xyz,1.); mv.xy+=q; Z=-mv.z; gl_Position=projectionMatrix*mv; }`;
const RA_FORM = `float form(){ float l=length(U), a=atan(U.y,U.x); float n=r2(U*1.6+D.x*50.)*.6+r2(U*3.7+D.x*91.)*.4; return 1.-l*1.08-(1.-n)*.62; }`;
const RA_FS = `varying vec2 U; varying vec4 D; varying float Z; uniform vec3 hell, dunkel, glut; ${RAUSCH} ${RA_FORM} void main(){ float f=form(); float a=smoothstep(0.,.22,f)*D.y; if(a<.01) discard; float n=r2(U*2.3+D.x*30.); vec3 c=mix(dunkel,hell,smoothstep(.1,.75,n*.6+f*.9)); c=mix(c,glut,D.z*(.45+.55*n)); gl_FragColor=vec4(c,a); }`;
const RA_ID = `varying vec2 U; varying vec4 D; varying float Z; ${RAUSCH} ${RA_FORM} void main(){ if(smoothstep(0.,.22,form())*D.y<.42) discard; gl_FragColor=vec4(0.,0.,-1.,Z); }`;
// ---------- Funken ----------
const FU_VS = `attribute vec4 d1, d2; varying vec2 U; varying float A; void main(){ U=position.xy*2.; A=d2.x; vec4 mv=viewMatrix*vec4(d1.xyz,1.), m2=viewMatrix*vec4(d1.xyz+d2.yzw*.035,1.); vec2 r=m2.xy-mv.xy; float l=length(r); r=l>1e-4?r/l:vec2(0.,1.); float w=max(d1.w,-mv.z*.0011); mv.xy+=r*position.y*(w*2.+l)+vec2(r.y,-r.x)*position.x*w; gl_Position=projectionMatrix*mv; }`;
const FU_FS = `varying vec2 U; varying float A; void main(){ float l=length(U); float a=smoothstep(1.,.3,l)*A; if(a<.02) discard; gl_FragColor=vec4(mix(vec3(2.6,.7,.05),vec3(3.2,2.2,.8),smoothstep(.6,.1,l)),a); }`;
function bilder(n, vs, fs, id, uni, o = {}) {
  const g = new THREE.PlaneGeometry(1, 1), d1 = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), d2 = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('d1', d1); g.setAttribute('d2', d2); d1.setUsage(THREE.DynamicDrawUsage); d2.setUsage(THREE.DynamicDrawUsage);
  const I = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o }), n); I.frustumCulled = false; I.count = 0;
  if (id) { I.userData.kind = 'figure'; I.userData.idm = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: id, uniforms: uni, side: THREE.DoubleSide }); } else I.userData.kind = 'noink';
  return { I, n, set(L) { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { d1.array.set(L[i][0], i * 4); d2.array.set(L[i][1], i * 4); } I.count = k; d1.needsUpdate = d2.needsUpdate = true; } };
}
export class Feuer {
  // front(x, t) -> z der Front; hoehe(x, z); brennbar(x, z) -> 0..1
  constructor({ front, hoehe, brennbar = () => 1, raster = 0.5, n = 520, licht = 3, tief = 5 }) {
    Object.assign(this, { front, hoehe, brennbar, raster, tief }); this.g = new THREE.Group(); this.u = { t: { value: 0 }, wind: { value: new THREE.Vector2(0, 0.3) } };
    this.ru = { hell: { value: new THREE.Color(0x8c6a5a) }, dunkel: { value: new THREE.Color(0x2c2226) }, glut: { value: new THREE.Color(0xd8561c) } };
    this.R = bilder(150, RA_VS, RA_FS, RA_ID, this.ru); this.F = bilder(n, FL_VS, FL_FS, FL_ID, this.u); this.S = bilder(340, FU_VS, FU_FS, null, {}, { blending: THREE.AdditiveBlending }); this.R.I.renderOrder = 6; this.F.I.renderOrder = 7; this.S.I.renderOrder = 8; this.g.add(this.R.I, this.F.I, this.S.I);
    this.L = Array.from({ length: licht }, () => { const l = new THREE.PointLight(0xff7a22, 0, 16, 1.5); this.g.add(l); return l; });
  }
  // zeit t; kraft 0..1; hoch (Flammenhoehe m); wind [x,z] Neigung; mitte [x] und breite: Abschnitt der Front, der gezeigt wird; rauch 0..1; tr = Zeit fuer Flammen (Zeitlupe)
  zeige(t, cam, { kraft = 1, hoch = 1.7, wind = [0.05, 0.3], mitte = 0, breite = 30, rauch = 1, funken = 1, tr = t, tief = this.tief, fern = 1 } = {}) {
    this.g.visible = kraft > 0.004; if (!this.g.visible) return; this.u.t.value = tr; this.u.wind.value.set(...wind);
    const c = cam.getWorldPosition(new V()), bl = cam.getWorldDirection(new V()), q = this.raster * fern, A = [], x0 = Math.floor((mitte - breite / 2) / q), x1 = Math.ceil((mitte + breite / 2) / q);
    for (let i = x0; i <= x1; i++) { const zf = this.front(i * q, t), j1 = Math.ceil((zf + 0.4) / q), j0 = Math.floor((zf - tief) / q);
      for (let j = j0; j <= j1; j++) { const a = hz(i, j), b = hz(i + 31, j - 17), x = (i + a - 0.5) * q, z = (j + b - 0.5) * q, d = this.front(x, t) - z; if (d < 0 || d > tief) continue; const br = this.brennbar(x, z); if (br <= 0) continue; if (d > 1.7 && hz(i + 7, j + 3) > 0.42) continue;
        const lebt = ss(0, 0.28, d) * (1 - 0.78 * ss(0.7, tief, d)) * (1 - ss(tief - 0.8, tief, d)) * br, sterb = ss(hz(i - 5, j) * 0.55, hz(i - 5, j) * 0.55 + 0.45, kraft), h = hoch * (0.55 + 0.75 * hz(i, j + 9)) * lebt * (0.25 + 0.75 * sterb) * (0.92 + 0.16 * Math.sin(tr * (5 + 4 * a) + b * 20)); if (h < 0.06 || sterb < 0.02) continue;
        const dx = x - c.x, dz = z - c.z, e = Math.hypot(dx, dz); if (dx * bl.x + dz * bl.z < -1 || e < 0.5) continue; A.push([e, [x, this.hoehe(x, z), z, h], [a, b, 0.55 + 0.45 * sterb, 0]]); } }
    A.sort((a, b) => b[0] - a[0]); this.F.set((A.length > this.F.n ? A.slice(A.length - this.F.n) : A).map((r) => r.slice(1)));
    // Rauch: jeder Ballen hat einen festen Startplatz im Takt seiner Lebenszeit
    const R = [], nr = Math.round(this.R.n * Math.min(1, rauch)); for (let i = 0; i < nr; i++) { const l = 3.6 + 2 * hz(i, 1), n = Math.floor(tr / l + hz(i, 2)), u = tr / l + hz(i, 2) - n, x = mitte + (hz(i + n * 13, 3) - 0.5) * breite, z = this.front(x, t) - 0.6 - 2.5 * hz(i, n + 5), y = this.hoehe(x, z) + hoch * 0.7 + 7.5 * u * (0.7 + 0.5 * hz(i, 6)), g = (1.3 + 4.6 * u) * (0.7 + 0.6 * hz(i, 8)); R.push([0, [x + wind[0] * 9 * u + 0.5 * Math.sin(tr + i), y, z + wind[1] * 4.5 * u * u, g], [hz(i, n), 0.72 * ss(0, 0.14, u) * (1 - ss(0.45, 1, u)) * kraft ** 0.5 * Math.min(1, rauch), Math.max(0, 1 - u * 2.6) * kraft, i + u * 0.9]]); }
    R.forEach((r) => (r[0] = Math.hypot(r[1][0] - c.x, r[1][1] - c.y, r[1][2] - c.z))); this.R.set(R.filter((r) => r[0] > 2.2).sort((a, b) => b[0] - a[0]).map((r) => r.slice(1)));
    const S = [], nf = Math.round(this.S.n * funken * kraft ** 0.6); for (let i = 0; i < nf; i++) { const l = 0.9 + 1.5 * hz(i, 11), k = tr / l + hz(i, 12), n = Math.floor(k), u = k - n, a = u * l, x = mitte + (hz(i + n * 7, 13) - 0.5) * breite, z = this.front(x, t) - 1.6 * hz(i, n + 15), v = [wind[0] * 6 + 2.2 * (hz(i, n + 1) - 0.5), 2.2 + 3.4 * hz(i, n + 2), wind[1] * 7 * hz(i, n + 4) + 0.7]; const w = 0.35 * Math.sin(a * 7 + i), vy = v[1] * Math.exp(-a * 0.5); S.push([[x + v[0] * a + w, this.hoehe(x, z) + 0.3 + (v[1] * (1 - Math.exp(-a * 0.5))) / 0.5, z + v[2] * a, 0.014 + 0.018 * hz(i, 19)], [ss(0, 0.08, u) * (1 - ss(0.55, 1, u)) * (0.7 + 0.3 * Math.sin(tr * 31 + i)), v[0] + 2.4 * Math.cos(a * 7 + i), vy, v[2]]]); }
    this.S.set(S);
    this.L.forEach((l, i) => { const x = mitte + ((i + 0.5) / this.L.length - 0.5) * Math.min(breite, 15), z = this.front(x, t) - 0.5; l.position.set(x, this.hoehe(x, z) + 1.1, z); l.intensity = 10 * kraft * (hoch / 1.7) * (0.85 + 0.1 * Math.sin(tr * 17 + i * 2) + 0.08 * Math.sin(tr * 29 + i)); });
  }
}
// Einzelne Flammen an festen Orten (Busch, Halm, letzte Zungen): zeige([[x, y, z, hoehe, saat, kraft], ...], t, { wind, tr })
export class Flammen {
  constructor(n = 60) { this.g = new THREE.Group(); this.u = { t: { value: 0 }, wind: { value: new THREE.Vector2(0, 0) } }; this.F = bilder(n, FL_VS, FL_FS, FL_ID, this.u); this.F.I.renderOrder = 7; this.g.add(this.F.I); this.l = new THREE.PointLight(0xff7a22, 0, 9, 1.5); this.g.add(this.l); }
  zeige(L, t, cam, { wind = [0.05, 0.1], licht = 6 } = {}) { const c = cam.getWorldPosition(new V()); L = L.filter((f) => f[3] > 0.02); this.u.t.value = t; this.u.wind.value.set(...wind); this.F.set(L.map((f) => [Math.hypot(f[0] - c.x, f[1] - c.y, f[2] - c.z), [f[0], f[1], f[2], f[3]], [f[4] ?? 0.3, 0.8, f[5] ?? 1, 0]]).sort((a, b) => b[0] - a[0]).map((r) => r.slice(1)));
    const m = L.reduce((a, f) => (f[3] > (a?.[3] || 0) ? f : a), null); this.l.intensity = m ? licht * Math.min(1, m[3]) * (0.9 + 0.1 * Math.sin(t * 23)) : 0; if (m) this.l.position.set(m[0], m[1] + m[3] * 0.5, m[2]); }
}
