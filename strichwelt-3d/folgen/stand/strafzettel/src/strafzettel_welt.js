// Folge "strafzettel": Finnland im Sommer. Strasse laengs x (Fahrbahn z -3.5..3.5, eigene Spur z = 1.75, Fahrt nach +x), See auf der +z-Seite, Wald auf der -z-Seite.
// Halteplatz (Kies) x -16..32, z 3.5..9.5. Graben links und rechts ausser am Halteplatz. Rotes Holzhaus auf der Landzunge.
import * as THREE from 'three';
import { MOODS } from './world.js';
import { rng, newId, mesh, canvasTex } from './engine.js';
import { Ort } from './aussen_basis.js';
import { Bau, tafel, vielfach } from './aussen_bau.js';
export const V = THREE.Vector3, SEE = -1.55;
const S = Math.sin;
export const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
MOODS.finntag = { ...MOODS.day, sun: 0xffecc8, sunI: 3.3, fog: 0xcfe4ea, fogD: [60, 620], gnd: 0x9aa070, sunPos: [-9, 15, -12], look: { ...MOODS.day.look, sat: 1.17 } };
export const ufer = (x) => 27 + 6 * S(x * 0.031 + 1) + 2.5 * S(x * 0.083) + 30 * Math.exp(-(((x - 52) / 17) ** 2)) + 22 * Math.exp(-(((x + 190) / 20) ** 2)) + 16 * Math.exp(-(((x + 88) / 13) ** 2));
const bucht = (x) => ss(-20, -15, x) * (1 - ss(31, 36, x));
export function hoehe(x, z) {
  const a = Math.abs(z), w = 0.5 * S(x * 0.07 + z * 0.05) + 0.35 * S(x * 0.15 - z * 0.11 + 2); let h = 0;
  const gr = -0.62 * Math.exp(-(((a - 6.3) / 0.95) ** 2)); // Graben
  if (z > 0) { const b = bucht(x); h += gr * (1 - b) + 0.22 * ss(7.4, 11, a) * (1 - b) + w * 0.35 * ss(9.5, 16, a); const u = ufer(x), t = z - u; h = h + (-3.2 - h) * ss(-9, 5, t); if (z > 190) h += (5 + 15 * (0.5 + 0.5 * S(x * 0.011 + 1)) + 6 * S(x * 0.027)) * ss(205 + 22 * S(x * 0.013), 330, z) * 1.25; }
  else { h += gr + 0.3 * ss(7.4, 11, a) + w * 0.6 * ss(10, 24, a) + 15 * ss(40, 230, a) * (0.7 + 0.5 * S(x * 0.017 + 0.5)); }
  return h;
}
// ---------- Birken: hohe Baeume des Baukastens mit weissem Stamm ----------
const rinde = () => canvasTex(128, 512, (c, w, h) => { const R = rng(6); c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 46; i++) { const y = R() * h, l = 14 + R() * 60, x = R() * w; c.fillStyle = `rgba(38,30,34,${0.55 + 0.45 * R()})`; for (const d of [0, -w]) { c.beginPath(); c.ellipse(x + d, y, l / 2, 2 + R() * 4.5, 0, 0, 7); c.fill(); } } });
export class Finnland {
  constructor(R, { schatten = 22, n = 1, seed = 4 } = {}) {
    const o = (this.o = new Ort(R, { stimmung: 'finntag', schatten, sonne: [-9, 15, -12], seed })); this.scene = o.scene; this.look = o.look; this.W = o.W; this.t = [];
    this.boden(); this.strasse(); this.see(); this.pflanzen(); this.haus(); this.kleinkram();
  }
  boden() {
    const nx = 300, nz = 200, P = [], I = [], wx = (u) => { const a = (u - 0.5) * 2; return -70 + Math.sign(a) * (Math.abs(a) * 190 + 520 * Math.abs(a) ** 4); }, wz = (u) => { const a = (u - 0.42) * 2; return Math.sign(a) * (Math.abs(a) * 42 + 330 * Math.abs(a) ** 3); };
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = wx(i / nx), z = wz(j / nz); P.push(x, hoehe(x, z) - (Math.abs(z) < 4 ? 0.05 : 0), z); if (i < nx && j < nz) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.25 }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vW; void main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vW=position;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vW; float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float r2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      vec3 bod(){ vec2 p=vW.xz; float l=length(vViewPosition), fe=smoothstep(46.,8.,l), a=r2(p*.16)*.5+r2(p*.6)*.3+r2(p*2.3)*.2, k=mix(.5,r2(p*11.)*.6+r2(p*27.)*.4,fe);
        vec3 c=mix(vec3(.13,.30,.055),vec3(.33,.52,.11),a)*(.72+.56*k); c=mix(c,vec3(.52,.55,.16),smoothstep(.55,.8,r2(p*.05+7.))*.5);
        float az=abs(p.y); float bu=smoothstep(-19.,-16.,p.x)*(1.-smoothstep(32.,35.,p.x))*step(0.,p.y); float ki=max(smoothstep(4.9+.4*k,4.5,az),bu*smoothstep(9.9+1.2*(a-.5)+.3*k,9.3,p.y)); vec3 kf=vec3(.50,.45,.38)*(.66+.62*k); c=mix(c,kf,ki);
        float sa=smoothstep(${(SEE + 0.75).toFixed(2)},${(SEE + 0.3).toFixed(2)},vW.y+.25*(a-.5)); c=mix(c,vec3(.62,.55,.40)*(.75+.4*k),sa*step(0.,p.y)); c=mix(c,vec3(.10,.17,.16),smoothstep(${(SEE - 0.05).toFixed(2)},${(SEE - 0.9).toFixed(2)},vW.y)); return c; }
      void main() {`).replace('#include <color_fragment>', 'diffuseColor.rgb=bod();'); }; m.customProgramCacheKey = () => 'finnboden';
    const b = mesh(g, m, { oid: newId() }); b.castShadow = false; b.userData.soft = true; b.frustumCulled = false; this.o.dazu(b);
  }
  strasse() {
    const B = new Bau(this.W), F = new Bau(this.W); for (let x = -620; x < 420; x += 40) B.boden('asphalt', 40, 7.4, [x + 20, 0.0, 0], { c: 0xd2ced2, id: 70001 }); for (const s of [-1, 1]) F.boden('farbe', 1040, 0.12, [-100, 0.012, s * 3.3], { c: 0xffffff }); for (let x = -610; x < 410; x += 9) F.boden('farbe', 3, 0.13, [x, 0.012, 0], { c: 0xffffff });
    this.o.dazu(B.fertig({ schatten: false }), F.fertig({ schatten: false, linie: false }));
  }
  see() {
    const g = new THREE.PlaneGeometry(1400, 260, 1, 1).rotateX(-Math.PI / 2); this.uz = { value: 0 }; const m = new THREE.ShaderMaterial({ uniforms: { z: this.uz, nf: { value: new THREE.Color(0.66, 0.80, 0.88) } }, vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec3 w; uniform float z; uniform vec3 nf; float k(vec2 p){ return sin(p.x*.9+p.y*2.1+z*1.3+sin(p.y*.8+z))*.5+sin(-p.x*1.7+p.y*3.3-z*1.7)*.3+sin(p.x*3.1+p.y*6.7+z*2.3)*.2; }
      void main(){ vec3 v=cameraPosition-w; float d=length(v); v/=d; vec2 p=w.xz; float fe=1./(1.+d*.012); float a=k(p), b=k(p*.23+4.); float fr=pow(1.-max(v.y,0.),5.);
       vec3 ti=vec3(.012,.085,.17), hi=mix(vec3(.05,.30,.62),vec3(.34,.60,.82),fr); vec3 c=mix(ti,hi,clamp(.42+.5*fr+.20*a*fe+.16*b,0.,1.));
       c+=vec3(1.,.97,.88)*smoothstep(.80,.97,a*.72+b*.34)*(.35+.65*fe)*.8; c=mix(c,nf*.9,smoothstep(160.,620.,d)*.55); gl_FragColor=vec4(c,1.); }` });
    const q = new THREE.Mesh(g, m); q.position.set(-70, SEE, 140); q.userData.kind = 'noink'; q.frustumCulled = false; this.o.dazu(q);
  }
  pflanzen() {
    const Z = rng(23), L = [], B = [], frei = (x, z) => (z > 0 && z > ufer(x) - 3.5) || (x > -24 && x < 40 && z > 0 && z < 26) || (x > 36 && x < 72 && z > 18);
    // Seeseite: lockere Gruppen, damit das Wasser dazwischen leuchtet
    for (let i = 0; i < 170; i++) { const x = -480 + Z() * 700, z = 11 + Z() * 26; if (frei(x, z) || S(x * 0.06 + 1) + 0.6 * S(x * 0.021) < 0.25) continue; (Z() < 0.62 ? B : L).push({ x, z, s: 0.72 + Z() * 0.35 }); }
    // Waldseite
    for (let i = 0; i < 330; i++) { const x = -500 + Z() * 740, z = -(11.5 + Z() ** 1.4 * 95); if (z > -15 && Z() < 0.4) continue; (Z() < (z > -24 ? 0.6 : 0.3) ? B : L).push({ x, z, s: 0.75 + Z() * 0.45 }); }
    for (const [x, z, s] of [[-25, 15, 0.95], [-29.5, 12.6, 0.8], [40.5, 14, 0.9], [44, 11.5, 0.75], [66, 30, 1], [69, 24, 0.85], [-22, 20, 0.7]]) B.push({ x, z, s }); for (const [x, z, s] of [[71, 36, 1], [-34, 17, 1.05], [33, 27, 0.9]]) L.push({ x, z, s });
    const y = (q) => ({ ...q, y: hoehe(q.x, q.z) - 0.12 });
    const fern = []; for (let i = 0; i < 330; i++) { const x = -430 + Z() * 860, z = 222 + Z() * 90; fern.push({ typ: 'kiefer', x, z, y: hoehe(x, z) - 1, s: 1.5 + Z() * 1.1 }); }
    this.o.pflanze([...L.map((q) => ({ typ: 'kiefer', ...y(q) })), ...fern], { weit: 560 }); const BI = B.map((q, i) => ({ typ: 'hoch', nr: i % 4, ...y(q), r: (i * 1.7) % 6.28 })); this.o.pflanze(BI, { ton: new THREE.Color(1.16, 1.14, 0.8), weit: 420 });
    const t = rinde(), g = new THREE.CylinderGeometry(0.13, 0.31, 6.2, 12, 1, true).translate(0, 3.0, 0), I = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, envMapIntensity: 0.4 }), BI.length), M = new THREE.Matrix4(); BI.forEach((q, i) => I.setMatrixAt(i, M.compose(new V(q.x, q.y, q.z), new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), i), new V(q.s, q.s, q.s)))); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; this.o.tusche(I); this.o.dazu(I);
    const K = []; for (let i = 0; i < 300; i++) { const x = -330 + Z() * 430, r = Z() < 0.5, z = r ? 8 + Z() * 15 : -(8 + Z() * 14); if (frei(x, z) && !(x > -24 && x < 40 && z > 11.5 && z < ufer(x) - 5)) continue; K.push({ typ: Z() < 0.5 ? 'farn' : Z() < 0.6 ? 'busch' : 'horst', x, z, y: hoehe(x, z), s: 0.6 + Z() * 0.6 }); } this.o.pflanze(K);
    // Gras: nur an den Schauplaetzen
    const W = (x0, x1, z0, z1, h) => ({ x0, x1, z0, z1, hoehe: h, hang: hoehe, frei: (x, z) => hoehe(x, z) < SEE + 0.5 || (z > 0 && x > -18 && x < 34 && z < 10.3) });
    this.o.wiese([W(-16, 34, 9.8, 24, 1.5), W(-48, -16, 4.9, 20, 1.7), W(34, 60, 4.9, 20, 1.7), W(-48, 44, -17, -4.9, 1.7), W(-160, -96, 4.9, 18, 1.7), W(-160, -96, -15, -4.9, 1.7), W(-262, -222, 4.9, 16, 1.7), W(-262, -222, -12, -4.9, 1.7)], { farben: [0x2c6a18, 0xd0ee5c, 0x64ac34] });
    // Lupinen am Strassenrand
    const b = new Bau(this.W); b.rohr('farbe', 0.008, 0.008, 0.3, [0, 0.15, 0], { c: 0x4f8a34, n: 5 }); for (let i = 0; i < 7; i++) b.geo('farbe', new THREE.IcosahedronGeometry(0.052 - i * 0.0055, 0), { p: [0, 0.27 + i * 0.055, 0], c: 0xffffff, r: [i, i * 2, 0] }); const T = [], U = []; for (let i = 0; i < 900; i++) { const gx = Math.floor(i / 9), x = -300 + ((gx * 37.7) % 380) + (Z() - 0.5) * 5, s = gx % 2 ? 1 : -1, z = s * (7.4 + Z() * 2.6); if (s > 0 && x > -20 && x < 37) continue; T.push({ p: [x, hoehe(x, z) - 0.03, z], r: [0, Z() * 6, (Z() - 0.5) * 0.3], s: 1.1 + Z() * 0.7, c: [0x8a5cf0, 0xb06cf0, 0xf27ac0, 0x6f58e8, 0xffffff][(Z() * 5) | 0] }); } for (let i = 0; i < 70; i++) { const x = -15 + Z() * 48, z = 10.2 + Z() * 3.5; T.push({ p: [x, hoehe(x, z) - 0.03, z], r: [0, Z() * 6, (Z() - 0.5) * 0.3], s: 1.1 + Z() * 0.7, c: [0x8a5cf0, 0xb06cf0, 0xf27ac0, 0x6f58e8][(Z() * 4) | 0] }); }
    this.o.dazu(vielfach(b, T, { schatten: false }));
  }
  haus() {
    const B = new Bau(this.W), x = 52, z = 36, y = hoehe(x, z) - 0.05, rot = 0xb3261c, we = 0xfbf6ea; this.hausort = [x, y, z];
    B.in({ p: [x, y, z], r: [0, 0.35, 0] }, () => {
      B.kasten('beton', [9.2, 0.5, 6.2], [0, 0.2, 0], { c: 0xb8b0a8 }); B.kasten('schalung', [9, 3.4, 6], [0, 2.1, 0], { c: rot }); for (const sx of [-1, 1]) { for (const sz of [-1, 1]) B.kasten('farbe', [0.26, 3.4, 0.26], [sx * 4.46, 2.1, sz * 2.96], { c: we }); B.profil('schalung', [[-3, 0], [3, 0], [0, 2.5]], 0.16, { p: [sx * 4.42 + (sx > 0 ? -0.08 : 0.08) - 0.08, 3.8, 0], r: [0, Math.PI / 2, 0], c: rot }); }
      for (const s of [-1, 1]) B.kasten('schindel', [10.2, 0.16, 4.35], [0, 4.98, s * 1.66], { c: 0x4a4650, r: [s * 0.695, 0, 0] }); for (const sx of [-1, 1]) for (const s of [-1, 1]) B.kasten('farbe', [0.14, 0.26, 4.4], [sx * 5.1, 4.95, s * 1.68], { c: we, r: [s * 0.695, 0, 0] });
      B.kasten('ziegel', [0.8, 1.8, 0.8], [2, 6.2, 0.3], { c: 0xa85a48 }); B.kasten('beton', [0.95, 0.15, 0.95], [2, 7.1, 0.3], { c: 0x6a6468 });
      for (const fx of [-3, 3]) { B.kasten('farbe', [1.5, 1.6, 0.1], [fx, 2.3, -3.03], { c: we }); B.kasten('glas', [1.2, 1.3, 0.1], [fx, 2.3, -3.06], { c: 0x5a86ac }); B.kasten('farbe', [0.07, 1.3, 0.1], [fx, 2.3, -3.1], { c: we }); B.kasten('farbe', [1.2, 0.07, 0.1], [fx, 2.45, -3.1], { c: we }); }
      B.kasten('farbe', [1.5, 2.4, 0.1], [0, 1.65, -3.03], { c: we }); B.kasten('farbe', [1.15, 2.15, 0.1], [0, 1.6, -3.07], { c: 0x2f5d8a }); for (const sx of [-1, 1]) B.kasten('farbe', [0.14, 2.6, 0.14], [sx * 1.4, 1.6, -4.5], { c: we }); B.kasten('schindel', [3.4, 0.12, 2], [0, 3.05, -3.9], { c: 0x4a4650, r: [-0.16, 0, 0] }); B.kasten('farbe', [3.1, 0.3, 1.7], [0, 0.2, -3.9], { c: 0xa88a6a }); });
    // Steg, Ruderboot, Fahnenmast
    const sx = 20, sz = ufer(20) - 3; for (let i = 0; i < 12; i++) B.kasten('farbe', [1.5, 0.07, 0.62], [sx, SEE + 0.5, sz + i * 0.7], { c: i % 2 ? 0xa8845e : 0x9a7652 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) B.rohr('farbe', 0.08, 0.08, 1.6, [sx + s * 0.72, SEE + 0.1, sz + 1 + i * 2.2], { c: 0x6a4e3a }); this.o.dazu(B.fertig());
    const bo = new Bau(this.W), sh = [[-1.7, 0.1], [-1.5, 0.42], [1.5, 0.42], [1.9, 0.5], [1.2, -0.1], [-1.5, -0.1]]; bo.profil('farbe', sh, 0.95, { p: [0, 0, -0.47], c: 0xe8e0d0 }); bo.kasten('farbe', [2.8, 0.05, 0.75], [0, 0.405, 0], { c: 0x6a4a34 }); bo.kasten('farbe', [3.3, 0.08, 1.02], [0.05, 0.36, 0], { c: 0x2f6fb0 }); this.boot = bo.fertig(); this.boot.position.set(sx + 2.3, SEE, sz + 6); this.o.dazu(this.boot);
    const ma = new Bau(this.W); this.mast = [43.5, hoehe(43.5, 25), 25]; ma.rohr('farbe', 0.09, 0.05, 9, [43.5, this.mast[1] + 4.5, 25], { c: 0xffffff }); ma.geo('glanz', new THREE.SphereGeometry(0.13, 12, 8), { p: [43.5, this.mast[1] + 9.1, 25], c: 0xe8b830 }); this.o.dazu(ma.fertig());
    const t = canvasTex(360, 220, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b4a9c'; c.fillRect(0, 80, w, 60); c.fillRect(100, 0, 60, h); }); this.fahne = mesh(new THREE.PlaneGeometry(3, 1.84, 20, 4).translate(1.5, 0, 0), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }), { oid: newId() }); this.fahne.position.set(43.56, this.mast[1] + 7.9, 25); this.fahne.rotation.y = Math.PI; this.o.dazu(this.fahne); this.F0 = this.fahne.geometry.attributes.position.array.slice();
  }
  kleinkram() {
    const B = new Bau(this.W), Z = rng(3); for (let x = -470; x < 260; x += 34) { const z = -9.4, y = hoehe(x, z); B.rohr('farbe', 0.15, 0.1, 9, [x, y + 4.5, z], { c: 0x6a5040, n: 8 }); B.kasten('farbe', [0.1, 0.12, 1.9], [x, y + 8.5, z], { c: 0x6a5040 }); for (const d of [-0.8, 0, 0.8]) B.rohr('farbe', 0.04, 0.03, 0.15, [x, y + 8.64, z + d], { c: 0x8fa3a0, n: 6 }); }
    for (let x = -480; x < 260; x += 24) for (const s of [-1, 1]) { if (s > 0 && x > -18 && x < 35) continue; B.kasten('farbe', [0.07, 0.95, 0.12], [x, 0.42, s * 4.55], { c: 0xffffff }); B.kasten('farbe', [0.08, 0.18, 0.125], [x, 0.72, s * 4.55], { c: 0x18181c }); }
    for (let i = 0; i < 60; i++) { const x = -260 + Z() * 330, z = ufer(x) - 3 + Z() * 4; B.geo('farbe', new THREE.IcosahedronGeometry(0.4 + Z() * 0.8, 1), { p: [x, hoehe(x, z), z], c: [0x9a948e, 0x807a78, 0xb0a89e][(Z() * 3) | 0], s: [1.2, 0.7, 1] }); }
    this.o.dazu(B.fertig());
    const F = new Bau(this.W); for (let x = -470; x < 226; x += 34) for (const d of [-0.8, 0.8]) { const A = new V(x, hoehe(x, -9.4) + 8.7, -9.4 + d), E = new V(x + 34, hoehe(x + 34, -9.4) + 8.7, -9.4 + d), m = A.clone().lerp(E, 0.5); m.y -= 1.1; F.geo('farbe', new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, m, E), 10, 0.016, 3), { c: 0x20222c }); } this.o.dazu(F.fertig({ schatten: false, linie: false }));
  }
  // rundes Tempo-50-Schild, schaut nach -x; wackelt (Winkel)
  schild(zahl = '50', x = -236, z = 4.75) {
    const g = new THREE.Group(), B = new Bau(this.W); B.rohr('metall', 0.035, 0.035, 2.5, [0.03, 1.25, 0], { c: 0x9098a4 }); B.fertig({ ziel: g }); const T = tafel(0.9, 0.9, (c, w) => { const m = w / 2; c.clearRect(0, 0, w, w); c.fillStyle = '#d8141c'; c.beginPath(); c.arc(m, m, m * 0.98, 0, 7); c.fill(); c.fillStyle = '#ffd92e'; c.beginPath(); c.arc(m, m, m * 0.76, 0, 7); c.fill(); c.fillStyle = '#14101c'; c.font = `900 ${w * 0.56}px "Libre Franklin"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(zahl, m, m * 1.04); }, { grund: 'rgba(0,0,0,0)' }); T.position.set(-0.015, 2.35, 0); T.rotation.y = -Math.PI / 2; g.add(T); g.position.set(x, 0, z); g.rotation.order = 'ZYX'; this.o.dazu(g); return g;
  }
  zeige(t, cam) {
    this.uz.value = t; this.boot.position.y = SEE + 0.04 * S(t * 1.3); this.boot.rotation.set(0.04 * S(t * 1.1), 0.3 + 0.05 * S(t * 0.4), 0.03 * S(t * 1.5)); const A = this.fahne.geometry.attributes.position; for (let i = 0; i < A.count; i++) { const x = this.F0[i * 3]; A.setZ(i, 0.16 * x * S(x * 2.4 - t * 6)); A.setY(i, this.F0[i * 3 + 1] - 0.05 * x * x + 0.05 * x * S(x * 1.5 - t * 4)); } A.needsUpdate = true; this.fahne.geometry.computeVertexNormals(); this.o.zeige(t, cam);
  }
}
