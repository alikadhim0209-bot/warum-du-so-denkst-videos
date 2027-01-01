// Aussenorte, Teil Wetter und Licht: Regenstriche, Aufschlaege, nasse spiegelnde Strasse, Lichtkegel, Lichtflecken, Nebelbaenke.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { rng, clamp, canvasTex } from './engine.js';
const V = THREE.Vector3;

// Regen: Striche fallen in einem Kasten, der mit der Kamera wandert. staerke 0..1. dach(x,z,y)->true = dort trocken
export class Regen {
  constructor({ n = 620, farbe = 0xdcecff, laenge = 0.5 } = {}) {
    const R = rng(5), g = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    this.n = n; this.staerke = 1; this.laenge = laenge; this.m = new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.I = new THREE.InstancedMesh(g, this.m, n); this.S = Array.from({ length: n }, () => [R(), R(), R(), R(), R()]);
    // Aufschlag: Ring und zwei Spritzer
    const T = []; for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; T.push(new THREE.PlaneGeometry(0.006, 0.075).translate(0, 0.04, 0).rotateZ((i - 1) * 0.7).rotateY(a)); }
    const ring = new THREE.RingGeometry(0.045, 0.054, 14).rotateX(-Math.PI / 2); this.m2 = new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.36, depthWrite: false, side: THREE.DoubleSide, fog: false });
    this.J = new THREE.InstancedMesh(ring, this.m2, 240); const kr = T[0]; this.K = new THREE.InstancedMesh(kr, this.m2, 240);
    for (const I of [this.I, this.J, this.K]) { I.frustumCulled = false; I.renderOrder = 8; I.userData.kind = 'noink'; I.layers.set(1); }
    this.g = new THREE.Group(); this.g.add(this.I, this.J, this.K); this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
  }
  zeige(t, cam, { staerke = this.staerke, dach = null, boden = 0, zeitlupe = 1, wind = 0.1 } = {}) {
    this.g.visible = staerke > 0.01; if (!this.g.visible) return;
    const c = cam.getWorldPosition(new V()), f = cam.getWorldDirection(new V()), yaw = Math.atan2(-f.x, -f.z), fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl, B = 13, H = 11, p = new V(), s = new V(), M = this.M, q = this.q, nu = new V(0, 0, 0);
    const mod = (a, b) => ((a % b) + b) % b; q.setFromEuler(this.e.set(0, yaw, wind));
    for (let i = 0; i < this.n; i++) {
      const a = this.S[i], y = mod(a[1] - t * zeitlupe * (0.95 + a[3] * 0.35), 1) * H - 1 + Math.floor(c.y / H) * H;
      // Weltfest: x/z laufen modulo um die Kamera, damit Schwenks stimmen
      const x = c.x + fx * 6.4 + mod(a[0] * B - c.x - fx * 6.4 + y * wind, B) - B / 2, z = c.z + fz * 6.4 + mod(a[2] * B - c.z - fz * 6.4, B) - B / 2;
      const d = Math.hypot(x - c.x, z - c.z), an = i / this.n < staerke && y > boden && d > 0.9 && !(dach && dach(x, z, y));
      if (!an) { this.I.setMatrixAt(i, M.compose(p.set(0, -99, 0), q, nu)); continue; }
      this.I.setMatrixAt(i, M.compose(p.set(x, y, z), q, s.set(0.0014 * (0.6 + d * 0.42), (0.09 + this.laenge * 0.62 * a[4] * a[4]) * (0.7 + d * 0.09), 1)));
    }
    this.I.instanceMatrix.needsUpdate = true; const hs = (a, b) => { const v = Math.sin(a * 91.7 + b * 47.3) * 9999; return v - Math.floor(v); };
    for (let i = 0; i < 240; i++) {
      const k0 = t * zeitlupe * 2.6 + this.S[i][0], j = Math.floor(k0), k = k0 - j, x = c.x + fx * 6 + (hs(i, j) - 0.5) * 12, z = c.z + fz * 6 + (hs(i + 0.37, j + 5) - 0.5) * 12, an = i / 240 < staerke && !(dach && dach(x, z, boden)), g = an ? 0.25 + k * 0.85 : 0;
      this.J.setMatrixAt(i, M.makeScale(g, 1, g).setPosition(x, boden + 0.02, z)); const h = an ? Math.sin(Math.PI * Math.min(1, k * 1.6)) : 0;
      this.K.setMatrixAt(i, M.makeScale(h, h, h).setPosition(x, boden, z));
    }
    this.J.instanceMatrix.needsUpdate = true; this.K.instanceMatrix.needsUpdate = true;
  }
}

// Nasse Flaeche: Spiegelbild, senkrecht verschmiert, mit Kraeuselung und Pfuetzen; liegt knapp ueber dem Boden
export function naesse(b, t, { p = [0, 0.018, 0], staerke = 1, grund = 0.2, pfuetzen = 0.5, w = 432, ton = 0xdfeef6, seed = 0, form = null } = {}) { // form: eigener Umriss (Geometrie in xy, y zeigt nach -z)
  const rf = new Reflector(form || new THREE.PlaneGeometry(b, t), { textureWidth: w, textureHeight: Math.round((w * 16) / 9), clipBias: 0.002, multisample: 0, shader: {
    name: 'naesse', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, zeit: { value: 0 }, st: { value: staerke }, gr: { value: grund }, pf: { value: pfuetzen }, ton: { value: new THREE.Color(ton) }, sd: { value: seed } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 u; varying vec3 w,e; void main(){ u=textureMatrix*vec4(position,1.); w=(modelMatrix*vec4(position,1.)).xyz; e=cameraPosition-w; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec4 u; varying vec3 w,e; uniform float zeit,st,gr,pf,sd; uniform vec3 ton;
float h(vec2 p){ vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float D=length(e); vec2 q=u.xy/u.w; float pu=smoothstep(.62-pf*.3,.74-pf*.3,n(w.xz*vec2(.32,.5)+sd)*.68+n(w.xz*1.3+sd)*.32);
 float ko=h(floor(w.xz*90.)); vec2 d=vec2(n(w.xz*7.+zeit*1.7)-.5,n(w.zx*9.-zeit*1.3)-.5); vec3 c=vec3(0.); float W=0.; float lg=mix(.13,.03,pu);
 for(int i=0;i<9;i++){ float k=(float(i)-3.)/5.; float g=exp(-k*k*1.4); c+=texture2D(tDiffuse,q+d*mix(vec2(.030,.05),vec2(.008,.014),pu)*(.4+ .6*ko)+vec2(0.,k*lg)).rgb*g; W+=g; } c/=W;
 float f=pow(1.-clamp(normalize(e).y,0.,1.),3.); float a=mix(gr,.5,pu)+f*.6; a*=mix(.78+.44*ko,1.,max(pu,smoothstep(5.,14.,D))); c=c*ton*(1.+.25*pu); gl_FragColor=vec4(c,clamp(a*st,0.,.94)); }` } });
  rf.material.transparent = true; rf.material.depthWrite = false; rf.rotation.x = -Math.PI / 2; rf.position.set(...p); rf.userData.kind = 'noink'; rf.renderOrder = 2; rf.layers.set(1);
  rf.userData.zeit = (t) => { rf.material.uniforms.zeit.value = t; }; rf.userData.staerke = (s) => { rf.material.uniforms.st.value = s; rf.visible = s > 0.01; };
  return rf;
}

// staerke(s) gehoert der Szene, anteil(a) dem Ueberblenden der Stimmung (Ort.mische); beides wird multipliziert
function regler(m, k, sicht) { let s0 = 1, a0 = 1; const setze = () => { m.material.uniforms.k.value = k * s0 * a0; }; m.userData.staerke = (s) => { s0 = s; if (sicht) m.visible = s > 0.01; setze(); }; m.userData.anteil = (a) => { a0 = a; setze(); }; }
// Lichtkegel (additiv): Spitze oben, Oeffnung unten. a Spitze, b Mitte unten, r unterer Halbmesser
export function kegel(a, b, r, { farbe = 0xffe2ac, k = 0.34, r0 = 0.08, weich = false } = {}) { // weich: beide Enden ausgeblendet (Sonnenstrahl statt Lampe)
  const A = new V(...a), d = new V(...b).sub(A), L = d.length(), g = new THREE.CylinderGeometry(r0, r, L, 28, 1, true).translate(0, -L / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, -1, 0), d.normalize()));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, uniforms: { c: { value: new THREE.Color(farbe) }, k: { value: k } },
    vertexShader: 'varying float h; varying vec3 n,e; void main(){ h=uv.y; vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; e=-p.xyz; gl_Position=projectionMatrix*p; }',
    fragmentShader: `varying float h; varying vec3 n,e; uniform vec3 c; uniform float k; void main(){ float r=abs(dot(normalize(n),normalize(e))); float a=${weich ? 'smoothstep(0.,.4,h)*smoothstep(1.,.45,h)' : 'pow(h,1.6)'}*pow(r,${weich ? '2.4' : '1.5'})*k; gl_FragColor=vec4(c*a,1.); }` }));
  m.position.copy(A); m.userData.kind = 'noink'; m.renderOrder = 7; regler(m, k);
  return m;
}
// Weicher Lichtfleck auf dem Boden (multipliziert nicht, sondern addiert): viele auf einmal instanziert. L: [[x,z,r,k?]]
export function lichtflecken(L, { farbe = 0xffd9a0, k = 0.3, y = 0.03 } = {}) {
  const I = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { c: { value: new THREE.Color(farbe) }, k: { value: k } },
    vertexShader: 'varying vec2 v; void main(){ v=position.xz; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ float r=length(v); gl_FragColor=vec4(c*k*pow(max(0.,1.-r),1.35),1.); }' }), L.length), M = new THREE.Matrix4();
  L.forEach(([x, z, r], i) => I.setMatrixAt(i, M.makeScale(r, 1, r).setPosition(x, y, z))); I.frustumCulled = false; I.userData.kind = 'noink'; I.renderOrder = 3; regler(I, k, true);
  return I;
}
// Runder Schein um Lampen (Tafel zur Kamera). L: [[x,y,z,r]]
export function scheine(L, { farbe = 0xffd9a0, k = 0.5 } = {}) {
  const I = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { c: { value: new THREE.Color(farbe) }, k: { value: k } },
    vertexShader: 'varying vec2 v; void main(){ v=position.xy; vec4 p=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.); p.xy+=position.xy*length(instanceMatrix[0].xyz); p.z+=.12; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec2 v; uniform vec3 c; uniform float k; void main(){ float r=length(v); float a=pow(max(0.,1.-r),2.6)+.35*pow(max(0.,1.-r*3.),2.); gl_FragColor=vec4(c*a*k,1.); }' }), L.length), M = new THREE.Matrix4();
  L.forEach(([x, y, z, r], i) => I.setMatrixAt(i, M.makeScale(r, r, r).setPosition(x, y, z))); I.frustumCulled = false; I.userData.kind = 'noink'; I.renderOrder = 7; regler(I, k, true);
  return I;
}
// Nebelbank: stehende weiche Bahnen laengs x in mehreren Tiefen. L: [[x,y,z,breite,hoehe,deckung,dreh?]]
let NT;
export function nebel(L, farbe) {
  NT ??= canvasTex(512, 256, (c) => { const R = rng(3); for (let i = 0; i < 46; i++) { const x = 90 + R() * 332, y = 118 + R() * 60, r = 36 + R() * 50; for (const s of [1]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.17)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 512, 256); } } });
  const g = new THREE.Group();
  for (const [x, y, z, b, h, k, d = 0] of L) { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: NT, transparent: true, depthWrite: false, opacity: k, fog: false, side: THREE.DoubleSide })); m.material.color.copy(farbe); m.position.set(x, y, z); m.rotation.y = d; m.userData.kind = 'noink'; m.userData.k = k; m.renderOrder = 4; m.layers.set(1); g.add(m); }
  g.userData.staerke = (s) => { g.visible = s > 0.01; g.children.forEach((m) => { m.material.opacity = m.userData.k * s; }); };
  return g;
}
