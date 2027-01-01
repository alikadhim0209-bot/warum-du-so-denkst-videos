// Folge "suchtrupp": ein Wald, vier Stimmungen (suchnacht, festabend, suchmorgen, tuerkei). Plaetze: Plakatbaum [0,0], Schlafbaum [16,-2], Grillplatz [34,4], Tuerkei [-40,6]
import * as THREE from 'three';
import { MOODS } from './world.js';
import { rng, newId, mesh, canvasTex } from './engine.js';
import { Ort } from './aussen_basis.js';
import { Bau, tafel } from './aussen_bau.js';
import { kegel, scheine, lichtflecken, nebel } from './aussen_wetter.js';
export const V = THREE.Vector3, S = Math.sin;
export const ss = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// Vor Sonnenaufgang: helles Blau im Nebel, damit Gesichter und Staemme lesbar bleiben
MOODS.suchnacht = { ...MOODS.mist, nacht: 0,
  verlauf: [[-4, 0x3f5fae], [0, 0x5f86d2], [3, 0x5278c8], [7, 0x3c5db2], [12, 0x2a459a], [20, 0x1c3384], [34, 0x13266c], [90, 0x0c1a54]], decke: [0.2, 0x5a76c0, 0x24408e, 1.6], wolken: [0x6f8ad0, 0x3a549c, 0],
  sun: 0xb4c8ff, sunI: 1.5, sky: 0x6c8cf0, gnd: 0x4a4a7a, hemi: 1.6, fog: 0x4a6cbc, fogD: [7, 62], sunPos: [-10, 17, 9],
  look: { ...MOODS.mist.look, sat: 1.2, con: 1.1, lift: [0.0, 0.004, 0.05], vig: 0.3, bloom: 0.6, ink: 0x060816, far: 62 }, env: 0.4 };
MOODS.festabend = { ...MOODS.dusk, verlauf: MOODS.dusk.verlauf, fog: 0xe0a08c, fogD: [16, 150], sunI: 2.7, sun: 0xffb070, sky: 0x9a7cf0, gnd: 0x6a4a50, hemi: 1.15, decke: [0.2, 0xe6a88c, 0x8a5bb0, 0.01], sunPos: [-14, 9, 12], look: { ...MOODS.dusk.look, sat: 1.22, far: 120 } };
MOODS.suchmorgen = { ...MOODS.morning, fog: 0xffd29a, fogD: [12, 130], decke: [0.2, 0xffe3bd, 0xe6b8a8, 0.01], sunI: 3.3, sunPos: [15, 9, 10], look: { ...MOODS.morning.look, far: 120 } };
MOODS.tuerkei = { ...MOODS.mist, nacht: 0, verlauf: [[-4, 0xc3cfc4], [0, 0xe4e8dc], [3, 0xd6e0da], [7, 0xbdd0d2], [12, 0x9fbcc8], [20, 0x7fa4ba], [34, 0x6290ac], [90, 0x4a7898]], decke: [0.3, 0xdfe6dc, 0x9ab4b8, 1.4], sun: 0xfff0d0, sunI: 2.0, sky: 0xbcd0d8, gnd: 0x8a7e5c, hemi: 1.35, fog: 0xd2dcd2, fogD: [9, 78], sunPos: [-9, 15, 12], look: { ...MOODS.mist.look, sat: 1.12, con: 1.08, vig: 0.24, ink: 0x0d1014, far: 78 }, env: 0.4 };
const PL = [[0, 2.5, 6], [16, 0.5, 5], [34, 4, 9], [-40, 6, 7], [-14, 6, 6]];
const frei = (x, z, rand = 0) => PL.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + rand);
export function hoehe(x, z) {
  let d = 99; for (const [a, b, r] of PL) d = Math.min(d, Math.hypot(x - a, z - b) - r);
  const w = 0.55 * S(x * 0.13 + z * 0.07) + 0.4 * S(x * 0.05 - z * 0.17 + 2) + 0.18 * S(x * 0.41 + z * 0.33);
  return w * ss(0.5, 9, d) + 9 * ss(26, 90, -z) + 7 * ss(-52, -95, x) + 5 * ss(30, 80, z);
}
const rinde = (hell, dunkel, seed) => canvasTex(256, 1024, (c, w, h) => { const R = rng(seed); c.fillStyle = hell; c.fillRect(0, 0, w, h); c.lineCap = 'round';
  for (let i = 0; i < 210; i++) { const x = R() * w, y = R() * h, l = 50 + R() * 160; c.strokeStyle = dunkel; c.globalAlpha = 0.35 + 0.5 * R(); c.lineWidth = 3 + R() * 9; for (const d of [0, -w, w]) { c.beginPath(); c.moveTo(x + d, y); c.bezierCurveTo(x + d + 12 * (R() - 0.5), y + l * 0.3, x + d + 22 * (R() - 0.5), y + l * 0.7, x + d + 8 * (R() - 0.5), y + l); c.stroke(); } }
  for (let i = 0; i < 90; i++) { c.globalAlpha = 0.5; c.strokeStyle = '#d8b48c'; c.lineWidth = 2 + R() * 3; const x = R() * w, y = R() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 5 * (R() - 0.5), y + 20 + 60 * R()); c.stroke(); } c.globalAlpha = 1; });
export const stammgeo = () => { const P = [[0.52, -0.2], [0.4, 0.06], [0.33, 0.3], [0.3, 0.8], [0.285, 2], [0.28, 5], [0.17, 10], [0.1, 14]].map(([r, y]) => new THREE.Vector2(r, y)), g = new THREE.LatheGeometry(P, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + (0.16 * S(a * 5 + 1) + 0.06 * S(a * 9)) * Math.exp(-Math.max(0, y) * 2.6) + 0.025 * S(a * 3 + y * 1.3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
export class Suchwald {
  constructor(R) {
    const o = (this.o = new Ort(R, { stimmung: 'suchnacht', schatten: 15, karte: 2048, fokusWeite: 6 })); this.scene = o.scene; this.look = o.look; this.W = o.W; this.S0 = [...o.K.sonne]; this.boden(); this.baeume(); this.dunst();
    // wenige echte Lampen, die jede Einstellung neu vergibt
    this.sp = [0, 1, 2].map(() => o.strahler([0, -9, 0], [0, -9, 1], { farbe: 0xffdf9c, k: 0, winkel: 0.42, weich: 0.7, weite: 16, abfall: 1.1 })); this.pu = [0, 1].map(() => o.licht([0, -9, 0], { farbe: 0xffc878, k: 0, weite: 9, abfall: 1.4 }));
  }
  boden() {
    const n = 220, P = [], I = [], w = (u, k) => { const a = (u - 0.5) * 2; return a * k + Math.sign(a) * 150 * Math.abs(a) ** 5; };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = w(i / n, 62) - 4, z = w(j / n, 40) + 2; P.push(x, hoehe(x, z), z); if (i < n && j < n) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0.25 }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vW; void main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n vW=position;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vW; float h2(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float r2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      vec3 bod(){ vec2 p=vW.xz; float l=length(vViewPosition), fe=smoothstep(30.,5.,l), a=r2(p*.3)*.5+r2(p*.9)*.3+r2(p*3.1)*.2, k=mix(.5,r2(p*13.)*.5+r2(p*31.)*.5,fe);
        vec3 c=mix(vec3(.24,.155,.085),vec3(.40,.27,.14),k); c=mix(c,mix(vec3(.10,.24,.06),vec3(.28,.44,.11),k),smoothstep(.46,.62,a));
        float bl=step(.86,r2(p*9.+40.))*fe; c=mix(c,mix(vec3(.66,.36,.10),vec3(.72,.52,.16),r2(p*3.)),bl*.75); return c; }
      void main() {`).replace('#include <color_fragment>', 'diffuseColor.rgb=bod();'); }; m.customProgramCacheKey = () => 'suchboden';
    const b = mesh(g, m, { oid: newId() }); b.castShadow = false; b.userData.soft = true; b.frustumCulled = false; this.o.dazu(b);
  }
  baeume() {
    const Z = rng(31), L = [], K = []; const nah = (x, z, d) => L.some((q) => Math.hypot(q.x - x, q.z - z) < d);
    const fest = [[0, 0, 1.5], [16, -2, 1.2], [-3.9, -1.9, 0.9], [4.3, -2.6, 1], [-2.4, -5.2, 1.05], [2.3, -6.4, 0.95], [6.6, 0.4, 1], [-6.3, 1.2, 0.95], [12.6, -4.2, 0.95], [19.4, -3.9, 1], [20.8, 0.8, 0.9], [11, 1.2, 1], [24.4, -1.9, 1.05], [22.2, 6.6, 1], [-11.5, 0.2, 1], [-17, 1.2, 1.1], [-19.6, 5, 0.9]]; for (const [x, z, s] of fest) L.push({ x, z, s });
    for (let i = 0; i < 900 && L.length < 230; i++) { const x = -78 + Z() * 140, z = -46 + Z() * 76; if (frei(x, z, 0.6) || nah(x, z, 2.7)) continue; L.push({ x, z, s: 0.75 + Z() * 0.5 }); }
    for (let i = 0; i < 500 && K.length < 120; i++) { const x = -78 + Z() * 140, z = -50 + Z() * 84; if (frei(x, z, 3.5) || nah(x, z, 1.5)) continue; K.push({ typ: 'kiefer', x, z, y: hoehe(x, z) - 0.1, s: 0.45 + Z() * 0.6 }); }
    const y = (q) => hoehe(q.x, q.z) - 0.06;
    this.o.pflanze(L.map((q, i) => ({ typ: 'hoch', nr: i % 4, x: q.x, z: q.z, y: y(q) + 3.1, s: q.s * 1.0, r: (i * 1.7) % 6.28 })), { ton: new THREE.Color(0.95, 0.92, 0.6), weit: 90, nah: 9, mitte: 40, schattenradius: 14 }); this.o.pflanze(K, { ton: new THREE.Color(0.8, 1, 0.8), weit: 90, nah: 14, mitte: 45, schattenradius: 14 });
    const m = new THREE.MeshStandardMaterial({ map: rinde('#a98262', '#5a3c2e', 6), roughness: 0.95, envMapIntensity: 0.35 }), I = new THREE.InstancedMesh(stammgeo(), m, L.length), M = new THREE.Matrix4(); m.map.wrapS = THREE.RepeatWrapping;
    L.forEach((q, i) => I.setMatrixAt(i, M.compose(new V(q.x, y(q), q.z), new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), i * 2.1), new V(q.s, q.s, q.s)))); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; this.o.tusche(I); this.o.dazu(I); this.L = L;
    const F = []; for (let i = 0; i < 420; i++) { const x = -60 + Z() * 105, z = -22 + Z() * 42; if (frei(x, z, -2.2)) continue; F.push({ typ: Z() < 0.72 ? 'farn' : Z() < 0.55 ? 'busch' : 'horst', x, z, y: hoehe(x, z), s: 0.7 + Z() * 0.7 }); } for (const [x, z] of [[-1.1, -0.5], [1.0, -0.7], [0.7, 0.45], [14.9, -2.4], [17.2, -2.3], [16.9, -1.5], [-2.9, 0.4], [3.2, 0.1]]) F.push({ typ: 'farn', x, z, y: hoehe(x, z), s: 0.75 }); this.o.pflanze(F, { weit: 45 });
    // Steine, Stuempfe, Pilze
    const B = new Bau(this.W); for (let i = 0; i < 46; i++) { const x = -60 + Z() * 105, z = -14 + Z() * 28; if (frei(x, z, -2.6)) continue; B.geo('farbe', new THREE.IcosahedronGeometry(0.16 + Z() * 0.3, 1), { p: [x, hoehe(x, z), z], c: [0x8a8f96, 0x74808a, 0x9aa08c][(Z() * 3) | 0], s: [1.3, 0.7, 1] }); }
    for (const [x, z] of [[0.62, 0.34], [0.78, 0.42], [-0.66, 0.3], [15.2, -1.2], [15.05, -1.05], [16.9, -1.2], [-13, 3.4], [3.3, 2.1]]) { const y = hoehe(x, z), s = 0.7 + Z() * 0.5; B.rohr('farbe', 0.022 * s, 0.03 * s, 0.11 * s, [x, y + 0.05 * s, z], { c: 0xf6ecd8, n: 8 }); B.geo('farbe', new THREE.SphereGeometry(0.07 * s, 14, 8, 0, 6.3, 0, 1.57), { p: [x, y + 0.095 * s, z], c: 0xd8402c }); } this.o.dazu(B.fertig());
  }
  dunst() { // Nebelbaenke: blau, folgen keiner Kamera
    const Z = rng(8), L = []; for (let i = 0; i < 26; i++) { const x = -58 + Z() * 100, z = -18 + Z() * 15; L.push([x, 0.8 + Z() * 0.9, z, 13 + Z() * 9, 3.2 + Z() * 2, 0.34 + Z() * 0.2]); } for (const [x, z] of [[-3, -3.4], [4, -4.6], [15, -4], [19, -3.2], [-14, -1.5]]) L.push([x, 0.7, z, 11, 2.4, 0.42]); this.ne = nebel(L, new THREE.Color(0x7d9ce0)); this.nb = this.ne.children.map((m) => m.position.x); this.o.dazu(this.ne);
  }
  // Stimmung setzen: [name, u]. Sonnenstand geht mit
  stimme(name, u = 1) { const o = this.o, k = name + u.toFixed(3); if (k === this.sk) return; this.sk = k; o.K.mische(name, u); const B = MOODS[name].sunPos, A = MOODS.suchnacht.sunPos; for (let i = 0; i < 3; i++) o.K.sonne[i] = A[i] + (B[i] - A[i]) * u; const c = { suchnacht: 0x7d9ce0, festabend: 0xf0b0a0, suchmorgen: 0xffdcae, tuerkei: 0xe2eae0 }, f = new THREE.Color(0x7d9ce0).lerp(new THREE.Color(c[name]), u); this.ne.children.forEach((m) => m.material.color.copy(f)); this.ne.userData.staerke(name === 'festabend' ? 1 - 0.85 * u : name === 'suchmorgen' ? 1 - 0.35 * u : 1); }
  lichter() { for (const l of [...this.sp, ...this.pu]) l.intensity = 0; }
  zeige(t, cam) { this.ne.children.forEach((m, i) => { m.position.x = this.nb[i] + 1.2 * S(t * 0.13 + i * 1.7) + 0.12 * t; }); this.o.zeige(t, cam); }
}
