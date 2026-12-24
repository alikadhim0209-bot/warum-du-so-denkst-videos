// Welt-Baukasten: Himmel, Wolken, Baeume, Gras, Strasse, Haeuser, Tankstelle
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mat, glow, mesh, newId, canvasTex, rng, lerp, clamp } from './engine.js';

export const MOODS = {
  day: {
    top: 0x0c5abc,
    mid: 0x2a90e2,
    hor: 0xb9d6ea,
    sun: 0xfff3dc,
    sunI: 3.1,
    sky: 0x86b2ff,
    gnd: 0x9a938f,
    hemi: 1.35,
    fog: 0xc3e0ec,
    fogD: [22, 400],
    cloud: ['#f3f6fc', '#a9bbe2'],
    sunPos: [9, 20, 13],
    look: { sat: 1.14, con: 1.07, lift: [0, 0.004, 0.03], expo: 1.0, vig: 0.22, ink: 0x0b0a18 },
    fig: 0xffffff,
    env: 0.35,
  },
  dusk: {
    top: 0x3b2fb0,
    mid: 0x8a5bd8,
    hor: 0xffb7b0,
    sun: 0xffb070,
    sunI: 3.0,
    sky: 0x8a78ff,
    gnd: 0x4a3a66,
    hemi: 0.9,
    fog: 0xd8a4cf,
    fogD: [60, 420],
    cloud: ['#f6d9f2', '#a58bd8'],
    sunPos: [-18, 9, 10],
    look: { sat: 1.3, con: 1.12, lift: [0.01, 0, 0.05] },
    fig: 0xf4e4f6,
    env: 0.5,
  },
  rain: {
    top: 0x16304a,
    mid: 0x3a6480,
    hor: 0x9fc0c8,
    sun: 0xb9d4ea,
    sunI: 0.85,
    sky: 0x86aeca,
    gnd: 0x39424e,
    hemi: 0.95,
    fog: 0x7fa0ae,
    fogD: [18, 130],
    cloud: ['#4f7488', '#2b4a60'],
    sunPos: [-8, 16, 10],
    look: { sat: 1.12, con: 1.12, lift: [0, 0.008, 0.03] },
    fig: 0xdfe9f2,
    env: 0.4,
  },
};

function cloudTex(seed, cols) {
  return canvasTex(768, 256, (c) => {
    const R = rng(seed);
    const lens = seed % 3 === 0,
      base = 176;
    const n = lens ? 6 : 8,
      peak = 0.3 + R() * 0.4;
    const top = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        e = Math.pow(Math.sin(Math.PI * t), 0.75);
      const h = lens ? 70 * Math.exp(-(((t - peak) / 0.24) ** 2)) + 14 * e : (40 + 74 * Math.exp(-(((t - peak) / 0.2) ** 2)) + 26 * R()) * e;
      top.push([24 + t * 720, base - h]);
    }
    const bot = [];
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      bot.push([24 + t * 720, base + (lens ? 34 : 15) * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.5 + R() * 0.7)]);
    }
    const path = (dx, dy) => {
      c.beginPath();
      c.moveTo(top[0][0] + dx, top[0][1] + dy);
      for (let i = 1; i <= n; i++) {
        const a = top[i - 1],
          b = top[i],
          m = (a[0] + b[0]) / 2,
          up = lens ? 5 : 13;
        c.bezierCurveTo(
          lerp(a[0], b[0], 0.12) + dx,
          Math.min(a[1], b[1]) - up + dy + 6,
          lerp(a[0], b[0], 0.8) + dx,
          Math.min(a[1], b[1]) - up + dy,
          b[0] + dx,
          b[1] + dy,
        );
      }
      for (let i = 1; i <= n; i++) {
        const a = bot[i - 1],
          b = bot[i];
        c.quadraticCurveTo((a[0] + b[0]) / 2 + dx, Math.max(a[1], b[1]) + 5 + dy, b[0] + dx, b[1] + dy);
      }
      c.closePath();
    };
    path(0, 0);
    c.fillStyle = cols[1];
    c.fill();
    c.save();
    path(0, 0);
    c.clip();
    path(-12, lens ? -34 : -40);
    c.fillStyle = cols[0];
    c.fill();
    path(26, -58);
    c.globalAlpha = 0.55;
    c.fill();
    c.restore();
  });
}

export function sky(scene, moodName, renderer, { clouds = 96, seed = 4, yaw = 0 } = {}) {
  const M = MOODS[moodName];
  const g = new THREE.Group();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(900, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        a: { value: new THREE.Color(M.top) },
        b: { value: new THREE.Color(M.mid) },
        c: { value: new THREE.Color(M.hor) },
        g: { value: new THREE.Color(M.gnd) },
      },
      vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'varying vec3 p; uniform vec3 a,b,c,g; void main(){ float h=normalize(p).y; vec3 k=mix(c,b,smoothstep(-.01,.2,h)); k=mix(k,a,smoothstep(.15,.62,h)); k=mix(g,k,smoothstep(-.12,-.01,h)); gl_FragColor=vec4(k,1.); }',
    }),
  );
  dome.userData.kind = 'noink';
  dome.renderOrder = -10;
  g.add(dome);
  // Umgebungslicht aus dem Himmel
  const es = new THREE.Scene();
  const d2 = dome.clone();
  es.add(d2);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(es, 0, 0.1, 2000).texture;
  scene.environmentIntensity = M.env;
  const R = rng(seed);
  const T = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => cloudTex(i < 6 ? [31, 32, 34, 35, 37, 38][i] : [33, 36, 39][i - 6], M.cloud));
  for (let i = 0; i < clouds; i++) {
    const row = i % 6;
    const lens = row === 0;
    const a = yaw + (i / clouds + R() * 0.03) * Math.PI * 2,
      el = lens ? 0.205 + (i % 4) * 0.014 : row < 3 ? 0.118 + R() * 0.03 : 0.07 + R() * 0.045;
    const s = lens ? 60 + ((i * 7) % 5) * 28 : 110 + R() * 100;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(s, s / 3),
      new THREE.MeshBasicMaterial({
        map: T[lens ? 6 + (((i / 6) | 0) % 3) : i % 6],
        transparent: true,
        depthWrite: false,
        fog: false,
        opacity: lens ? 0.88 : row < 3 ? 0.84 : 0.58,
      }),
    );
    m.position.set(Math.cos(a) * Math.cos(el) * 820, Math.sin(el) * 820, Math.sin(a) * Math.cos(el) * 820);
    m.lookAt(0, 0, 0);
    m.renderOrder = lens ? -7 : row < 3 ? -8 : -7.5;
    m.userData.kind = 'noink';
    g.add(m);
  }
  scene.add(g);
  scene.fog = new THREE.Fog(M.fog, ...M.fogD);
  const sun = new THREE.DirectionalLight(M.sun, M.sunI);
  sun.castShadow = true;
  sun.shadow.mapSize.set(3072, 3072);
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 1.6;
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 120 });
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(M.sky, M.gnd, M.hemi);
  scene.add(hemi);
  const focus = (x, y, z) => {
    sun.target.position.set(x, y, z);
    sun.position.set(x + M.sunPos[0] * 2, y + M.sunPos[1] * 2, z + M.sunPos[2] * 2);
  };
  focus(0, 0, 0);
  return { M, g, sun, hemi, focus, dome };
}

// ---------- Texturen ----------
export function asphaltTex(base = 118, rep = [60, 6], wet = false) {
  return canvasTex(
    1024,
    1024,
    (c) => {
      const b0 = base - 52;
      c.fillStyle = `rgb(${b0},${b0 - 1},${b0 + 2})`;
      c.fillRect(0, 0, 1024, 1024);
      const R = rng(9);
      const n = 92,
        s = 1024 / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const x = (i + 0.5 + (R() - 0.5) * 0.7) * s,
            y = (j + 0.5 + (R() - 0.5) * 0.7) * s,
            v = base + 6 + (R() - 0.5) * (wet ? 34 : 34),
            r = s * (0.42 + R() * 0.16);
          c.fillStyle = `rgb(${v},${v - 3},${v - 4})`;
          c.beginPath();
          const k = 6,
            o = R() * 6;
          for (let q = 0; q < k; q++) {
            const a = o + (q / k) * 6.283,
              rr = r * (0.8 + R() * 0.4);
            c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          }
          c.fill();
        }
    },
    { repeat: rep },
  );
}
const leafCols = { day: [0x2f9a37, 0x48b83f, 0x1f7a3a] };

// ---------- Pflanzen ----------
function leafCluster(R, blobs, n, size) {
  // viele kleine Blattflecken auf Kugeln
  const pos = [],
    nor = [],
    col = [];
  const c0 = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const b = blobs[(R() * blobs.length) | 0];
    const u = R() * 2 - 1,
      a = R() * 6.283,
      q = Math.sqrt(1 - u * u);
    const N = new THREE.Vector3(q * Math.cos(a), u, q * Math.sin(a));
    if (N.y < -0.55) continue;
    const P = N.clone()
      .multiplyScalar(b[3] * (0.86 + R() * 0.2))
      .add(new THREE.Vector3(b[0], b[1], b[2]));
    const t = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).cross(N).normalize(),
      s = N.clone()
        .cross(t)
        .addScaledVector(N, (R() - 0.5) * 0.9);
    const z = size * (0.6 + R() * 0.8);
    const k = 5;
    const ring = [];
    for (let j = 0; j < k; j++) {
      const an = (j / k) * 6.283 + R() * 0.5,
        r = z * (0.7 + R() * 0.5);
      ring.push(
        P.clone()
          .addScaledVector(t, Math.cos(an) * r)
          .addScaledVector(s, Math.sin(an) * r),
      );
    }
    const hue = 0.315 + (R() - 0.5) * 0.05,
      L = 0.2 + 0.13 * clamp(P.y / 8) + R() * 0.07;
    c0.setHSL(hue - 0.035 * clamp(N.y), 0.52, 0.23 + 0.22 * clamp(N.y * 0.5 + 0.45) + R() * 0.07);
    for (let j = 1; j < k - 1; j++)
      for (const p of [ring[0], ring[j], ring[j + 1]]) {
        pos.push(p.x, p.y, p.z);
        const nn = N.clone()
          .lerp(new THREE.Vector3(0, 1, 0), 0.25)
          .normalize();
        nor.push(nn.x, nn.y, nn.z);
        col.push(c0.r, c0.g, c0.b);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
function road(m, avg) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec4 vCl; void main() {')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vCl=gl_Position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec4 vCl; void main() {').replace(
      '#include <map_fragment>',
      `#include <map_fragment>
 { float q=smoothstep(-.74,-.40,vCl.y/vCl.w); diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.60,.565,.545),vec3(${avg}),q); }`,
    );
  };
  return m;
}
function solid(g, color, hs = 0) {
  g = g.index ? g.toNonIndexed() : g;
  const n = g.attributes.position.count,
    c = new THREE.Color(color),
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = c.r;
    a[i * 3 + 1] = c.g;
    a[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return g;
}
function treeGeo(seed) {
  const R = rng(seed * 17);
  const h = 5.2 + R() * 1.6,
    blobs = [];
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * 0.6,
      t = i / n,
      r = (0.35 + Math.sqrt(t) * 1.0) * 2.1 * (1 - 0.25 * R());
    blobs.push([Math.cos(a) * r, h + 2.0 - t * 2.9 + (R() - 0.5) * 0.8, Math.sin(a) * r, 0.62 + R() * 0.42]);
  }
  const parts = [];
  const limb = (A, B, r0, r1) => {
    const d = B.clone().sub(A),
      L = d.length();
    const g = new THREE.CylinderGeometry(r1, r0, L, 6).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate(A.x, A.y, A.z);
    parts.push(solid(g, 0x6e4a38));
  };
  const f = new THREE.Vector3((R() - 0.5) * 0.4, h * 0.52, (R() - 0.5) * 0.4);
  limb(new THREE.Vector3(), f, 0.24, 0.16);
  for (const b of blobs) if (R() < 0.75) limb(f, new THREE.Vector3(b[0] * 0.9, b[1] - 0.2, b[2] * 0.9), 0.1, 0.035);
  for (const b of blobs) {
    const g = new THREE.IcosahedronGeometry(b[3] * 0.86, 1);
    const p = g.attributes.position,
      nn = g.attributes.normal;
    const q = solid(g.translate(b[0], b[1], b[2]), 0x3a8a48);
    parts.push(q);
  }
  parts.push(leafCluster(R, blobs, 950, 0.19));
  return mergeGeometries(parts);
}
function pineGeo(seed) {
  const R = rng(seed);
  const parts = [solid(new THREE.CylinderGeometry(0.1, 0.2, 2, 6).translate(0, 1, 0), 0x4e3527)];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      r = lerp(1.15, 0.16, t),
      y = 1.2 + t * 9.4;
    const g = new THREE.ConeGeometry(r, 1.7, 11, 1).translate(0, y + 0.6, 0);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      if (p.getY(k) < y + 0.1) {
        const s = 1 + (R() - 0.5) * 0.5;
        p.setX(k, p.getX(k) * s);
        p.setZ(k, p.getZ(k) * s);
        p.setY(k, p.getY(k) - R() * 0.3);
      }
    }
    g.computeVertexNormals();
    parts.push(solid(g, new THREE.Color().setHSL(0.42, 0.42, 0.16 + 0.05 * t + R() * 0.03)));
  }
  return mergeGeometries(parts);
}
let TG;
export function forest(list, tint = 0xffffff, cast = true) {
  // list: [x,z,scale,typ]
  TG ??= [treeGeo(1), treeGeo(2), treeGeo(3), pineGeo(4), pineGeo(5)];
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: tint, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  for (let k = 0; k < 5; k++) {
    const L = list.filter((t) => t[3] === k);
    if (!L.length) continue;
    const I = new THREE.InstancedMesh(TG[k], m, L.length);
    const M = new THREE.Matrix4(),
      q = new THREE.Quaternion();
    L.forEach((t, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t[0] * 7.7 + t[1]);
      M.compose(new THREE.Vector3(t[0], t[4] || 0, t[1]), q, new THREE.Vector3(t[2], t[2] * (1 + ((t[0] * 13.3) % 1) * 0.2), t[2]));
      I.setMatrixAt(i, M);
    });
    I.castShadow = cast;
    I.receiveShadow = true;
    I.frustumCulled = false;
    I.userData.kind = 'noink';
    g.add(I);
  }
  return g;
}
export function grass(x0, x1, z0, z1, n, h = 0.22, seed = 3, cols = [0x3f9a2c, 0x7cc943]) {
  const R = rng(seed);
  const pos = [],
    col = [],
    nor = [],
    a = new THREE.Color(cols[0]).multiplyScalar(0.6),
    b = new THREE.Color(cols[1]);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, R()),
      z = lerp(z0, z1, R()),
      an = R() * 6.28,
      w = 0.012 + R() * 0.014,
      H = h * (0.6 + R() * 0.8),
      lx = (R() - 0.5) * H * 0.8,
      lz = (R() - 0.5) * H * 0.8,
      k = 0.8 + R() * 0.35;
    const dx = Math.cos(an) * w,
      dz = Math.sin(an) * w;
    pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + lx, H, z + lz);
    for (let q = 0; q < 3; q++) {
      nor.push(0, 1, 0);
      const c = q < 2 ? a : b;
      col.push(c.r * k, c.g * k, c.b * k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.3 }), {
    cast: false,
    kind: 'noink',
  });
}

// ---------- Haus ----------
export function house(color = 0xf2f1ec, roofC = 0x7d6f74, o = {}) {
  const g = new THREE.Group();
  const w = 11,
    d = 8,
    h = o.h || 5.6;
  const sid = canvasTex(64, 512, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 64, 512);
    c.fillStyle = 'rgba(40,45,80,.42)';
    for (let y = 0; y < 512; y += 21) c.fillRect(0, y, 64, 3);
  });
  const wall = mat(color, { map: sid });
  g.add(mesh(new THREE.BoxGeometry(w, h, d), wall, { p: [0, h / 2, 0] }));
  const roof = (W, D, y, H, p) => {
    const s = new THREE.Shape();
    s.moveTo(-D / 2 - 0.5, 0);
    s.lineTo(0, H);
    s.lineTo(D / 2 + 0.5, 0);
    s.lineTo(D / 2 + 0.5, -0.22);
    s.lineTo(-D / 2 - 0.5, -0.22);
    const e = new THREE.ExtrudeGeometry(s, { depth: W + 0.8, bevelEnabled: false });
    e.translate(0, 0, -W / 2 - 0.4);
    e.rotateY(Math.PI / 2);
    const m = mesh(e, mat(roofC), { p: [p[0], y + 0.1, p[1]] });
    return m;
  };
  g.add(roof(w, d, h, 2.2, [0, 0]));
  const gw = 5.5;
  g.add(mesh(new THREE.BoxGeometry(gw, 3, 5), wall, { p: [w / 2 + gw / 2 - 1.4, 1.5, d / 2 - 1.2] }));
  const r2 = roof(5, gw, 3, 1.9, [0, 0]);
  r2.rotation.y = Math.PI / 2;
  r2.position.set(w / 2 + gw / 2 - 1.4, 3.1, d / 2 - 1.2);
  g.add(r2);
  const gd = mesh(new THREE.BoxGeometry(4, 2.3, 0.1), mat(0xffffff), { p: [w / 2 + gw / 2 - 1.4, 1.15, d / 2 + 1.33] });
  g.add(gd);
  for (let i = 1; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(4, 0.03, 0.03), mat(0x777b88), { p: [w / 2 + gw / 2 - 1.4, i * 0.57, d / 2 + 1.39] }));
  const win = (x, y) => {
    g.add(mesh(new THREE.BoxGeometry(1.15, 1.45, 0.12), mat(0xffffff), { p: [x, y, d / 2 + 0.03] }));
    g.add(
      mesh(new THREE.BoxGeometry(0.95, 1.25, 0.14), o.lit ? glow(0xffd98a, 1.4) : mat(0x3d5f86, { roughness: 0.2 }), { p: [x, y, d / 2 + 0.05] }),
    );
    g.add(mesh(new THREE.BoxGeometry(0.05, 1.25, 0.17), mat(0xffffff), { p: [x, y, d / 2 + 0.05] }));
    g.add(mesh(new THREE.BoxGeometry(0.95, 0.05, 0.17), mat(0xffffff), { p: [x, y, d / 2 + 0.05] }));
    for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.35, 1.45, 0.1), mat(o.shutter || 0x2f5a55), { p: [x + s * 0.78, y, d / 2 + 0.03] }));
  };
  for (const x of [-3.9, -1.2, 1.5]) {
    win(x, 4.2);
    if (x !== -1.2) win(x - (x > 0 ? 0.3 : 0), 1.7);
  }
  g.add(mesh(new THREE.BoxGeometry(1.1, 2.2, 0.12), mat(0x1d6f9c), { p: [-1.2, 1.1, d / 2 + 0.05] }));
  g.add(mesh(new THREE.BoxGeometry(0.9, 2, 0.9), mat(0xa65a44), { p: [-3, h + 1.8, -1] }));
  return g;
}

// ---------- Autobahn entlang x ----------
export function highway(moodName, { len = 520, lanes = 3 } = {}) {
  const g = new THREE.Group();
  const R = rng(77);
  const lw = 3.7,
    hw = (lw * lanes) / 2,
    L = len;
  const flat = (w, z, m, y = 0) => {
    const p = mesh(new THREE.PlaneGeometry(L, w), m, { r: [-Math.PI / 2, 0, 0], p: [0, y, z], cast: false, soft: true });
    g.add(p);
    return p;
  };
  flat(hw * 2 + 6, 0, road(mat(0xffffff, { map: asphaltTex(172, [L / 1.45, 12]), roughness: 0.95 }), '.415,.385,.345')); // Fahrbahn (z -hw..hw + Standstreifen)
  flat(hw * 2 + 5, -hw * 2 - 6.2, road(mat(0xffffff, { map: asphaltTex(172, [L / 1.45, 12]), roughness: 0.95 }), '.415,.385,.345')); // Gegenrichtung
  flat(
    260,
    hw + 3 + 130,
    mat(0x7fbf4a, {
      map: canvasTex(
        256,
        256,
        (c) => {
          c.fillStyle = '#fff';
          c.fillRect(0, 0, 256, 256);
          const q = rng(4);
          for (let i = 0; i < 900; i++) {
            c.fillStyle = q() > 0.5 ? 'rgba(20,70,10,.22)' : 'rgba(255,255,140,.25)';
            c.fillRect(q() * 256, q() * 256, 3 + q() * 16, 2 + q() * 4);
          }
        },
        { repeat: [L / 8, 32] },
      ),
    }),
    -0.02,
  );
  flat(240, -hw * 3 - 8.7 - 120, mat(0xb4cc6a), -0.02);
  {
    const bk = mesh(new THREE.PlaneGeometry(L, 4.3), mat(0xa4c86a), {
      r: [-Math.PI / 2 + 0.24, 0, 0],
      p: [0, 0.47, -hw * 3 - 10.9],
      cast: false,
      kind: 'noink',
    });
    g.add(bk);
  }
  const white = mat(0xffffff, { roughness: 0.7, emissive: 0x333333 }),
    yel = mat(0xffc31f, { roughness: 0.7, emissive: 0x332200 });
  const strip = (z, w, m) => {
    const s = flat(w, z, m, 0.012);
    s.userData.kind = 'noink';
  };
  const dash = (z) => {
    const n = Math.floor(L / 12),
      I = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.6, 0.17).rotateX(-Math.PI / 2), white, n),
      M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) I.setMatrixAt(i, M.makeTranslation(-L / 2 + i * 12, 0.013, z));
    I.receiveShadow = true;
    I.frustumCulled = false;
    I.userData.kind = 'noink';
    g.add(I);
    (g.userData.dashes ??= []).push(I);
  };
  strip(-hw + 0.12, 0.22, yel);
  strip(hw - 0.05, 0.18, white);
  for (let i = 1; i < lanes; i++) {
    dash(-hw + i * lw);
    dash(-hw * 3 - 6 + i * lw);
  }
  strip(-hw - 5.9 + 0.3, 0.18, yel);
  strip(-hw * 3 - 5.9, 0.18, white);
  // Betonwand Mitte
  const s = new THREE.Shape(
    [
      [-0.35, 0],
      [0.35, 0],
      [0.3, 0.12],
      [0.13, 0.38],
      [0.09, 0.95],
      [-0.09, 0.95],
      [-0.13, 0.38],
      [-0.3, 0.12],
    ].map((p) => new THREE.Vector2(...p)),
  );
  const bg = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-L / 2, 0, 0);
  g.add(mesh(bg, mat(0xfaf6ea, { emissive: 0x3a382f }), { p: [0, 0, -hw - 2.9] }));
  {
    const wx = canvasTex(
      256,
      256,
      (c) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = 'rgba(60,52,60,.8)';
        c.fillRect(0, 0, 5, 256);
        c.fillStyle = 'rgba(120,110,120,.10)';
        c.fillRect(0, 170, 256, 86);
      },
      { repeat: [158, 1] },
    );
    const wl = 340,
      wall = mesh(new THREE.BoxGeometry(wl, 3.9, 0.3), mat(0xf4ead6, { map: wx }), { p: [-wl / 2 - 26, 2.7, -hw * 3 - 13] });
    const wg = new THREE.Group();
    g.userData.wallG = wg;
    g.add(wg);
    wg.add(wall);
    wg.add(mesh(new THREE.BoxGeometry(wl, 0.22, 0.5), mat(0xf7f0e2), { p: [-wl / 2 - 26, 4.7, -hw * 3 - 13] }));
    g.userData.wall = wall;
  }
  // Leitplanke rechts
  const gz = hw + 2.7,
    steel = mat(0xb4becb, { roughness: 0.4, metalness: 0.35 });
  const gs = new THREE.Shape(
    [
      [0, 0.5],
      [0.05, 0.54],
      [0.01, 0.62],
      [0.05, 0.7],
      [0, 0.78],
      [-0.03, 0.78],
      [-0.03, 0.5],
    ].map((p) => new THREE.Vector2(...p)),
  );
  g.add(
    mesh(new THREE.ExtrudeGeometry(gs, { depth: L, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-L / 2, 0, 0), steel, { p: [0, 0, gz] }),
  );
  {
    const n = (L / 4) | 0,
      I = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.8, 0.14), steel, n),
      M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) I.setMatrixAt(i, M.makeTranslation(-L / 2 + i * 4, 0.4, gz + 0.1));
    I.castShadow = true;
    I.frustumCulled = false;
    g.add(I);
  }
  // Baeume, Masten, Haeuser
  const T = [];
  for (let i = 0; i < 230; i++) {
    const row = R();
    const x = -L / 2 + R() * L;
    T.push([x, gz + 9 + row * row * 46, 0.85 + R() * 0.6, R() < 0.22 ? 3 + ((R() * 2) | 0) : (R() * 3) | 0]);
  }
  for (let i = 0; i < 330; i++) T.push([-L / 2 + R() * L, -hw * 3 - 56 - R() * 48, 1.5 + R() * 0.75, R() < 0.16 ? 3 : (R() * 3) | 0]);
  for (let i = 0; i < 90; i++) T.push([48 + R() * 210, -hw * 3 - 17 - R() * 30, 1.0 + R() * 0.6, R() < 0.25 ? 3 : (R() * 3) | 0]);
  const free = [];
  for (let i = 0; i < 9; i++) {
    const x = -L / 2 + 30 + i * 56 + R() * 12;
    const h = house([0xf4efe4, 0xe9dcc6, 0xdfe6ea][i % 3], [0x8a5a50, 0x6b6470, 0x7d4b44][i % 3], { h: i % 2 ? 5.6 : 4.8 });
    h.position.set(x, 0, gz + 26);
    h.rotation.y = Math.PI + (R() - 0.5) * 0.3;
    h.scale.setScalar(0.95);
    g.add(h);
    free.push(x);
  }
  g.add(forest(T.filter((t) => !(t[1] > 0 && t[1] < gz + 34 && free.some((x) => Math.abs(x + 1 - t[0]) < 9.5)))));
  {
    const wood = mat(0x5a4436),
      n = 12;
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + i * 44,
        z = gz + 6.5;
      g.add(mesh(new THREE.CylinderGeometry(0.12, 0.16, 10.5, 7), wood, { p: [x, 5.2, z] }));
      g.add(mesh(new THREE.BoxGeometry(0.12, 0.14, 2.4), wood, { p: [x, 9.6, z] }));
    }
    const wire = mat(0x20222c);
    for (const z of [-1, 0, 1]) {
      const P = [];
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + i * 44;
        P.push(new THREE.Vector3(x, 9.75, gz + 6.5 + z * 1.05), new THREE.Vector3(x + 22, 8.9, gz + 6.5 + z * 1.05));
      }
      g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 220, 0.022, 4), wire, { cast: false, kind: 'noink' }));
    }
  }
  {
    const gb = grass(-170, 110, -2, 2, 2600, 0.42, 6, [0x5f8a2c, 0xb6c85a]);
    gb.rotation.x = 0.24;
    gb.position.set(0, 0.47, -hw * 3 - 10.9);
    g.add(gb);
  }
  for (let i = 0; i < 26; i++) {
    const h = mesh(new THREE.BoxGeometry(3.4 + R() * 3, 2.2 + R() * 2.4, 4), mat(0xf2efe6), {
      p: [-L / 2 + i * 21, 1.2, -hw * 3 - 50 - R() * 5],
      cast: false,
      kind: 'noink',
    });
    g.add(h);
  }
  // Bremsspuren / Fahrspuren
  {
    const tm = new THREE.MeshBasicMaterial({ color: 0x3c3a48, transparent: true, opacity: 0.13, depthWrite: false });
    for (let i = 0; i < lanes; i++)
      for (const o of [-0.8, 0.8]) {
        const m = mesh(new THREE.PlaneGeometry(L, 0.16), tm, {
          r: [-Math.PI / 2, 0, 0],
          p: [0, 0.008, -hw + (i + 0.5) * lw + o],
          cast: false,
          kind: 'noink',
        });
        g.add(m);
      }
  }
  // Masten hinter der Wand
  {
    const wood = mat(0x4a3a38);
    for (let i = 0; i < 14; i++) {
      const x = -L / 2 + i * 38,
        z = -hw * 3 - 19;
      g.add(mesh(new THREE.CylinderGeometry(0.13, 0.17, 13, 7), wood, { p: [x, 6.5, z], kind: 'noink' }));
      g.add(mesh(new THREE.BoxGeometry(0.14, 0.16, 2.8), wood, { p: [x, 12, z], kind: 'noink' }));
      g.add(mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), wood, { p: [x, 10.6, z + 0.3], kind: 'noink' }));
    }
  }
  // Grasbueschel am Rand
  g.add(grass(-L / 2, L / 2, gz + 0.4, gz + 7, 30000, 0.5, 5, [0x3f9a2c, 0xa5d64a]));
  // Schilderbruecke
  g.userData.gantry = (x, a, b) => {
    const q = new THREE.Group();
    const st = mat(0xaeb8c4, { roughness: 0.5, metalness: 0.3 });
    for (const z of [-24, hw + 3.4]) q.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 7.2, 10), st, { p: [0, 3.6, z] }));
    for (const y of [6.3, 7.1]) q.add(mesh(new THREE.BoxGeometry(0.14, 0.14, hw + 27.4), st, { p: [0, y, (hw + 3.4 - 24) / 2] }));
    for (let i = 0; i < 24; i++) {
      const m = mesh(new THREE.BoxGeometry(0.07, 1.3, 0.07), st, { p: [0, 6.7, -23.4 + i * 1.38], r: [i % 2 ? 0.75 : -0.75, 0, 0] });
      q.add(m);
    }
    [
      [a, -8.0],
      [b, -2.9],
    ].forEach(([t, z]) => {
      const tx = canvasTex(768, 384, (c) => {
        c.fillStyle = '#0d7a4e';
        c.beginPath();
        c.roundRect(0, 0, 768, 384, 30);
        c.fill();
        c.strokeStyle = '#fff';
        c.lineWidth = 12;
        c.beginPath();
        c.roundRect(14, 14, 740, 356, 24);
        c.stroke();
        c.fillStyle = '#fff';
        c.textAlign = 'center';
        c.font = '900 104px "Libre Franklin"';
        t.forEach((l, i) => c.fillText(l, 384, 384 / 2 + 36 + (i - (t.length - 1) / 2) * 128));
      });
      q.add(mesh(new THREE.BoxGeometry(0.1, 2.5, 5), mat(0x7d8794), { p: [0.02, 6.7, z] }));
      q.add(
        mesh(
          new THREE.PlaneGeometry(5, 2.5),
          new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.35 }),
          { p: [-0.05, 6.7, z], r: [0, -Math.PI / 2, 0], cast: false },
        ),
      );
    });
    q.position.x = x;
    g.add(q);
    return q;
  };
  g.userData.dim = { lw, hw, gz };
  return g;
}

// ---------- Tankstelle im Regen ----------
export function pump(num = 1) {
  const g = new THREE.Group();
  const w = mat(0xf0f2f4, { roughness: 0.4 }),
    red = mat(0xd8232c, { roughness: 0.4 }),
    dk = mat(0x1a1c22);
  g.add(mesh(new RoundedBoxGeometry(0.8, 1.75, 0.5, 3, 0.05), w, { p: [0, 1.02, 0] }));
  g.add(mesh(new RoundedBoxGeometry(0.86, 0.32, 0.56, 3, 0.05), red, { p: [0, 2.0, 0] }));
  g.add(mesh(new THREE.BoxGeometry(0.82, 0.22, 0.52), red, { p: [0, 0.26, 0] }));
  const tx = canvasTex(320, 256, (c) => {
    c.fillStyle = '#10151c';
    c.fillRect(0, 0, 320, 256);
    c.fillStyle = '#ffb52e';
    c.font = '900 76px "Libre Franklin"';
    c.textAlign = 'right';
    c.fillText('08.60', 296, 92);
    c.fillText('10.2', 296, 196);
    c.fillStyle = '#e8edf4';
    c.font = '700 26px "Libre Franklin"';
    c.textAlign = 'left';
    c.fillText('$', 20, 90);
    c.fillText('GAL', 20, 194);
  });
  const hd = canvasTex(512, 160, (c) => {
    c.fillStyle = '#d8232c';
    c.fillRect(0, 0, 512, 160);
    c.fillStyle = '#fff';
    c.font = '900 110px "Libre Franklin"';
    c.textAlign = 'center';
    c.fillText('GAS ' + num, 256, 118);
  });
  for (const s of [1, -1]) {
    g.add(
      mesh(new THREE.PlaneGeometry(0.52, 0.4), new THREE.MeshBasicMaterial({ map: tx, color: 0xd8d8d8 }), {
        p: [0, 1.52, s * 0.262],
        r: [0, s > 0 ? 0 : Math.PI, 0],
        cast: false,
      }),
    );
    g.add(
      mesh(new THREE.PlaneGeometry(0.74, 0.23), new THREE.MeshBasicMaterial({ map: hd }), {
        p: [0, 2.0, s * 0.285],
        r: [0, s > 0 ? 0 : Math.PI, 0],
        cast: false,
      }),
    );
    for (let i = 0; i < 3; i++) g.add(mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), i === 1 ? red : dk, { p: [-0.18 + i * 0.18, 1.12, s * 0.262] }));
  }
  g.add(mesh(new RoundedBoxGeometry(0.12, 0.42, 0.24, 2, 0.03), dk, { p: [0.45, 1.2, 0] }));
  return g;
}
export function nozzle() {
  const g = new THREE.Group();
  const r = mat(0xd8232c, { roughness: 0.4 }),
    s = mat(0xc7ccd4, { roughness: 0.2, metalness: 0.7 });
  g.add(mesh(new RoundedBoxGeometry(0.24, 0.09, 0.06, 2, 0.02), r));
  g.add(mesh(new THREE.TorusGeometry(0.07, 0.013, 6, 16, Math.PI), r, { p: [-0.02, -0.04, 0], r: [0, 0, Math.PI] }));
  const t = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 10), s, { p: [0.2, -0.03, 0], r: [0, 0, Math.PI / 2 - 0.35] });
  g.add(t);
  return g;
}
export function hose(a, b, sag = 0.6) {
  const m = a.clone().add(b).multiplyScalar(0.5);
  m.y = Math.max(0.06, Math.min(a.y, b.y) - sag);
  return mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        a,
        a
          .clone()
          .lerp(m, 0.55)
          .setY(lerp(a.y, m.y, 0.8)),
        m,
        b
          .clone()
          .lerp(m, 0.5)
          .setY(lerp(b.y, m.y, 0.7)),
        b,
      ]),
      40,
      0.028,
      8,
    ),
    mat(0x15161b, { roughness: 0.5 }),
  );
}

export function station() {
  const g = new THREE.Group();
  const wet = mat(0xffffff, { map: asphaltTex(70, [20, 20], true), roughness: 0.55 });
  g.add(mesh(new THREE.PlaneGeometry(120, 120), wet, { r: [-Math.PI / 2, 0, 0], cast: false, soft: true }));
  const rf = new Reflector(new THREE.PlaneGeometry(60, 60), {
    textureWidth: 540,
    textureHeight: 960,
    clipBias: 0.003,
    shader: {
      name: 'wet',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 } },
      vertexShader:
        'uniform mat4 textureMatrix; varying vec4 u; varying vec3 w; varying vec3 e; void main(){ u=textureMatrix*vec4(position,1.); w=(modelMatrix*vec4(position,1.)).xyz; e=cameraPosition-w; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D tDiffuse; varying vec4 u; varying vec3 w,e; uniform float t; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec2 q=u.xy/u.w; vec2 d=vec2(n(w.xz*9.+t*2.)-.5,n(w.zx*7.-t*1.7)-.5); float pud=smoothstep(.38,.62,n(w.xz*.55+3.)*.7+n(w.xz*1.7)*.3); vec3 c=vec3(0.); for(int i=-2;i<=2;i++) c+=texture2D(tDiffuse,q+d*mix(.05,.012,pud)+vec2(0.,float(i)*mix(.012,.002,pud))).rgb; c/=5.; float f=pow(1.-max(0.,normalize(e).y),2.2); gl_FragColor=vec4(c*vec3(.86,.95,1.05), clamp(mix(.16,.42,pud)+f*.4,0.,.8)); }`,
    },
  });
  rf.material.transparent = true;
  rf.material.depthWrite = false;
  rf.rotation.x = -Math.PI / 2;
  rf.position.y = 0.012;
  rf.userData.kind = 'noink';
  g.add(rf);
  g.userData.wet = rf;
  const white = mat(0xeef1f4),
    red = mat(0xd8232c);
  g.add(mesh(new RoundedBoxGeometry(5.4, 0.18, 1.3, 2, 0.06), mat(0xb9bcc4), { p: [0, 0.09, 0] }));
  const p1 = pump(1);
  p1.position.set(0, 0.16, 0);
  g.add(p1);
  g.userData.pump = p1;
  for (const x of [-2.2, 2.2]) g.add(mesh(new THREE.BoxGeometry(0.34, 5, 0.34), white, { p: [x, 2.5, 0] }));
  for (const x of [-2.55, 2.55]) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 10), mat(0xf2b51d), { p: [x, 0.6, 0.45] }));
  const cid = newId();
  g.add(mesh(new THREE.BoxGeometry(11, 0.7, 5), white, { p: [0, 5.3, -1.1], oid: cid }));
  g.add(mesh(new THREE.BoxGeometry(11.1, 0.3, 5.1), red, { p: [0, 5.35, -1.1] }));
  for (const x of [-3.4, 0, 3.4])
    for (const z of [-2.4, 0.2]) g.add(mesh(new THREE.BoxGeometry(1.5, 0.06, 0.6), glow(0xfff1cc, 2.6), { p: [x, 4.93, z], cast: false }));
  const L = new THREE.PointLight(0xffe2ae, 60, 16, 1.7);
  L.position.set(0, 4.4, -0.6);
  g.add(L);
  // Shop
  const shop = new THREE.Group();
  shop.add(mesh(new THREE.BoxGeometry(13, 4, 6), mat(0xd9dee2), { p: [0, 2, 0] }));
  shop.add(mesh(new THREE.BoxGeometry(13.4, 0.9, 6.4), red, { p: [0, 4, 0] }));
  const wt = canvasTex(1024, 256, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#fff2c4');
    gr.addColorStop(1, '#f2b562');
    c.fillStyle = gr;
    c.fillRect(0, 0, 1024, 256);
    const R = rng(8);
    for (let s = 0; s < 3; s++)
      for (let x = 20; x < 1000; x += 26) {
        c.fillStyle = ['#b8432f', '#2e6d8e', '#e9d7a0', '#4f8a4a', '#8a4b7a'][(R() * 5) | 0];
        const h = 26 + R() * 26;
        c.fillRect(x, 96 + s * 72 - h, 18, h);
      }
    c.fillStyle = '#6b4a2e';
    for (let s = 0; s < 3; s++) c.fillRect(0, 96 + s * 72, 1024, 8);
  });
  shop.add(
    mesh(new THREE.PlaneGeometry(8.5, 2.1), new THREE.MeshBasicMaterial({ map: wt, color: new THREE.Color(1.25, 1.2, 1.1) }), {
      p: [-1.6, 1.75, 3.02],
      cast: false,
    }),
  );
  for (const x of [-5.85, -3, -0.2, 2.65]) shop.add(mesh(new THREE.BoxGeometry(0.12, 2.2, 0.1), white, { p: [x, 1.75, 3.05] }));
  shop.add(mesh(new THREE.BoxGeometry(1.4, 2.6, 0.1), glow(0xffe3a4, 1.1), { p: [4.4, 1.3, 3.03] }));
  const st = canvasTex(1024, 128, (c) => {
    c.clearRect(0, 0, 1024, 128);
    c.fillStyle = '#fff';
    c.font = '900 104px "Libre Franklin"';
    c.textAlign = 'center';
    c.fillText('MOTOR CITY GAS', 512, 102);
  });
  shop.add(
    mesh(new THREE.PlaneGeometry(7, 0.87), new THREE.MeshBasicMaterial({ map: st, transparent: true, color: new THREE.Color(1.5, 1.5, 1.5) }), {
      p: [0, 4, 3.23],
      cast: false,
    }),
  );
  shop.position.set(-2, 0, -12.5);
  g.add(shop);
  // Preismast
  const sg = new THREE.Group();
  const sx = canvasTex(400, 640, (c) => {
    c.fillStyle = '#d8232c';
    c.fillRect(0, 0, 400, 640);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.font = '900 150px "Libre Franklin"';
    c.fillText('GAS', 200, 180);
    c.fillStyle = '#fff7dc';
    c.fillRect(24, 230, 352, 380);
    c.fillStyle = '#1d1c22';
    c.font = '900 120px "Libre Franklin"';
    c.fillText('84.9', 200, 390);
    c.fillText('89.9', 200, 550);
  });
  for (const s of [0, Math.PI])
    sg.add(
      mesh(new THREE.PlaneGeometry(2.2, 3.5), new THREE.MeshBasicMaterial({ map: sx, color: new THREE.Color(1.15, 1.12, 1.05) }), {
        p: [0, 6.2, s ? -0.17 : 0.17],
        r: [0, s, 0],
        cast: false,
      }),
    );
  sg.add(mesh(new THREE.BoxGeometry(2.35, 3.65, 0.3), white, { p: [0, 6.2, 0] }));
  sg.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 10), white, { p: [0, 2.3, 0] }));
  sg.position.set(7.6, 0, -9);
  sg.rotation.y = -0.25;
  g.add(sg);
  const R = rng(21),
    T = [];
  for (let i = 0; i < 60; i++) T.push([-45 + R() * 90, -20 - R() * 18, 0.9 + R() * 0.6, R() < 0.4 ? 3 + ((R() * 2) | 0) : (R() * 3) | 0]);
  g.add(forest(T, 0x9fb8bc, false));
  return g;
}

// ---------- Regen ----------
export function puffTex() {
  return canvasTex(256, 256, (c) => {
    const R = rng(3);
    for (let i = 0; i < 26; i++) {
      const x = 128 + (R() - 0.5) * 110,
        y = 128 + (R() - 0.5) * 90,
        r = 36 + R() * 50;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,.16)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    }
  });
}
export class Smoke {
  constructor(n) {
    const t = puffTex();
    this.p = Array.from({ length: n }, () => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0, color: 0xf2f4f8 }));
      m.renderOrder = 6;
      return m;
    });
    this.g = new THREE.Group();
    this.g.add(...this.p);
  }
  set(i, x, y, z, s, a, rot = 0) {
    const m = this.p[i];
    m.position.set(x, y, z);
    m.scale.set(s, s, 1);
    m.material.opacity = a;
    m.material.rotation = rot;
    m.visible = a > 0.004;
  }
}
export function rain(n = 900, box = [16, 9, 16]) {
  const R = rng(5);
  const g = new THREE.PlaneGeometry(0.012, 0.55);
  const m = new THREE.MeshBasicMaterial({ color: 0xd4ecff, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const I = new THREE.InstancedMesh(g, m, n);
  I.frustumCulled = false;
  I.renderOrder = 8;
  I.userData.kind = 'noink';
  const S = Array.from({ length: n }, () => [R(), R(), R(), 0.8 + R() * 0.5]);
  const ring = new THREE.InstancedMesh(
    new THREE.RingGeometry(0.8, 1, 14).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.5, depthWrite: false }),
    260,
  );
  ring.frustumCulled = false;
  ring.userData.kind = 'noink';
  const P = Array.from({ length: 260 }, () => [R(), R(), R()]);
  const gr = new THREE.Group();
  gr.add(I, ring);
  const M = new THREE.Matrix4(),
    q = new THREE.Quaternion(),
    e = new THREE.Euler();
  gr.userData.tick = (t, cam, roof) => {
    const c = cam.position;
    const f = new THREE.Vector3();
    cam.getWorldDirection(f);
    const yaw = Math.atan2(-f.x, -f.z);
    q.setFromEuler(e.set(0, yaw, 0.1));
    S.forEach((s, i) => {
      let x = c.x + (s[0] - 0.5) * box[0] * 1.2 + f.x * box[0] * 0.5,
        z = c.z + (s[2] - 0.5) * box[2] * 1.2 + f.z * box[2] * 0.5;
      const y = ((((s[1] - t * 1.5 * s[3]) % 1) + 1) % 1) * box[1];
      const hid = roof && roof(x, z, y);
      M.compose(new THREE.Vector3(x + y * 0.1, y, z), q, new THREE.Vector3(hid ? 0 : 1, s[3], 1));
      I.setMatrixAt(i, M);
    });
    I.instanceMatrix.needsUpdate = true;
    P.forEach((p, i) => {
      const k = (t * 2.2 + p[2]) % 1,
        j = Math.floor(t * 2.2 + p[2]);
      const hx = Math.sin(i * 91.7 + j * 47.3) * 9999,
        hz = Math.sin(i * 31.1 + j * 77.9) * 9999;
      const x = c.x + f.x * 7 + (hx - Math.floor(hx) - 0.5) * 14,
        z = c.z + f.z * 7 + (hz - Math.floor(hz) - 0.5) * 14;
      const s = roof && roof(x, z, 0) ? 0 : 0.02 + k * 0.13;
      M.makeScale(s * (1 - k * 0.2), 1, s).setPosition(x, 0.03, z);
      ring.setMatrixAt(i, M);
    });
    ring.instanceMatrix.needsUpdate = true;
  };
  return gr;
}
