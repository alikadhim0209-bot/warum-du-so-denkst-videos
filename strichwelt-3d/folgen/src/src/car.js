// Prozedurale Autos: Karosserie als Loft (Querschnitte entlang der Laenge) + Glaskabine. Vorne = +x
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, glow, mesh, newId, lerp, clamp, ss, canvasTex } from './engine.js';

export const TYPES = {
  coupe: {
    L: 4.72,
    W: 1.88,
    wb: 2.86,
    r: 0.37,
    top: [
      [-2.36, 0.92],
      [-2.33, 1.1],
      [-2.05, 1.1],
      [-1.4, 1.035],
      [0, 0.975],
      [0.95, 0.95],
      [1.7, 0.87],
      [2.2, 0.77],
      [2.36, 0.7],
    ],
    sill: 0.24,
    F: 1.02,
    RF: 0.16,
    RR: -0.86,
    R: -1.98,
    roof: 1.44,
    tw: 0.6,
    mod: 1,
    bulge: 0.16,
    taper: 0.3,
  },
  rover: {
    L: 4.75,
    W: 1.98,
    wb: 2.85,
    r: 0.4,
    top: [
      [-2.37, 1.0],
      [-2.3, 1.12],
      [-1.5, 1.12],
      [0, 1.1],
      [1.1, 1.09],
      [2.0, 1.05],
      [2.26, 1.0],
      [2.37, 0.93],
    ],
    sill: 0.32,
    F: 1.12,
    RF: 0.5,
    RR: -1.95,
    R: -2.2,
    roof: 1.8,
    tw: 0.72,
    rails: true,
    mod: 2,
    bulge: 0.09,
    taper: 0.13,
  },
  sedan: {
    L: 4.6,
    W: 1.82,
    wb: 2.72,
    r: 0.335,
    top: [
      [-2.3, 0.8],
      [-2.18, 0.97],
      [-1.5, 1.0],
      [0, 0.955],
      [1.0, 0.93],
      [1.9, 0.8],
      [2.2, 0.7],
      [2.3, 0.62],
    ],
    sill: 0.25,
    F: 1.02,
    RF: 0.18,
    RR: -1.02,
    R: -1.78,
    roof: 1.42,
    tw: 0.6,
  },
  suv: {
    L: 4.6,
    W: 1.92,
    wb: 2.75,
    r: 0.39,
    top: [
      [-2.3, 0.95],
      [-2.24, 1.08],
      [-1.5, 1.09],
      [0, 1.07],
      [1.05, 1.06],
      [2.0, 0.98],
      [2.24, 0.9],
      [2.3, 0.8],
    ],
    sill: 0.33,
    F: 1.08,
    RF: 0.42,
    RR: -1.92,
    R: -2.16,
    roof: 1.76,
    tw: 0.7,
    rails: true,
    trim: true,
  },
  box80: {
    L: 4.55,
    W: 1.76,
    wb: 2.6,
    r: 0.315,
    top: [
      [-2.27, 0.84],
      [-2.22, 0.96],
      [-1.4, 0.965],
      [0, 0.945],
      [0.95, 0.93],
      [2.1, 0.83],
      [2.24, 0.8],
      [2.27, 0.72],
    ],
    sill: 0.27,
    F: 0.98,
    RF: 0.38,
    RR: -0.92,
    R: -1.42,
    roof: 1.4,
    tw: 0.62,
    box: true,
  },
};
function prof(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++)
    if (x <= pts[i][0]) {
      const [a, ya] = pts[i - 1],
        [b, yb] = pts[i];
      return lerp(ya, yb, (x - a) / (b - a));
    }
  return pts[pts.length - 1][1];
}
function smoothProf(pts, x) {
  let s = 0;
  for (const d of [-0.09, -0.045, 0, 0.045, 0.09]) s += prof(pts, x + d);
  return s / 5;
}
function gridGeo(P, crease = 0.5) {
  // P[i][j] = [x,y,z]
  const pos = [],
    idx = [];
  const n = P.length,
    m = P[0].length;
  for (const r of P) for (const p of r) pos.push(...p);
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < m - 1; j++) {
      const a = i * m + j,
        b = a + 1,
        c = a + m,
        d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return crease ? toCreasedNormals(g, crease) : (g.computeVertexNormals(), g);
}
function bar(a, b, w, t, m, o) {
  const A = new THREE.Vector3(...a),
    B = new THREE.Vector3(...b),
    d = B.clone().sub(A);
  const x = mesh(new THREE.BoxGeometry(d.length() + 0.02, w, t), m, o);
  x.position.copy(A).add(B).multiplyScalar(0.5);
  x.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  return x;
}

function glassTex(kind) {
  return ((glassTex.c ??= {})[kind] ??= canvasTex(256, 256, (c) => {
    if (kind === 0) {
      c.fillStyle = 'rgba(38,40,104,.62)';
      c.fillRect(0, 0, 256, 256);
      const g = c.createLinearGradient(0, 256, 0, 0);
      g.addColorStop(0, 'rgba(150,160,235,.38)');
      g.addColorStop(0.35, 'rgba(120,130,220,.10)');
      g.addColorStop(1, 'rgba(20,22,70,.25)');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = 'rgba(190,205,255,.30)';
      c.beginPath();
      c.moveTo(196, 256);
      c.lineTo(256, 256);
      c.lineTo(256, 90);
      c.lineTo(214, 0);
      c.lineTo(180, 0);
      c.fill();
      c.fillStyle = 'rgba(170,185,255,.16)';
      c.beginPath();
      c.moveTo(0, 256);
      c.lineTo(60, 256);
      c.lineTo(20, 0);
      c.lineTo(0, 0);
      c.fill();
    } else if (kind === 3) {
      const g = c.createLinearGradient(0, 256, 60, 0);
      g.addColorStop(0, 'rgba(24,36,120,.90)');
      g.addColorStop(0.5, 'rgba(32,60,170,.82)');
      g.addColorStop(1, 'rgba(14,18,60,.94)');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    } else if (kind === 1) {
      const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, 'rgba(70,130,225,.55)');
      g.addColorStop(0.3, 'rgba(160,205,250,.42)');
      g.addColorStop(1, 'rgba(90,120,210,.34)');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = 'rgba(255,255,255,.42)';
      for (const [a, w] of [
        [20, 22],
        [92, 34],
        [176, 26],
      ]) {
        c.beginPath();
        c.moveTo(a, 256);
        c.lineTo(a + w, 256);
        c.lineTo(a + w + 46, 0);
        c.lineTo(a + 46, 0);
        c.fill();
      }
    } else {
      const g = c.createLinearGradient(0, 0, 256, 256);
      g.addColorStop(0, '#5fb4e6');
      g.addColorStop(0.5, '#a8dcf7');
      g.addColorStop(1, '#3f8fce');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = '#1b2036';
      c.lineWidth = 10;
      c.strokeRect(0, 0, 256, 256);
    }
  }));
}
function wheel(r) {
  const g = new THREE.Group();
  const id = newId(),
    id2 = newId();
  const rr = r * 0.66;
  const tm = mat(0x25252b, { roughness: 0.95 }),
    dk = mat(0x14141b, { roughness: 0.5, metalness: 0.3 }),
    hi = mat(0x9fc4ff, { roughness: 0.25, metalness: 0.6, envMapIntensity: 1.6, emissive: 0x1c3d74, emissiveIntensity: 0.6 });
  const pts = [
    [rr, -0.1],
    [r - 0.05, -0.125],
    [r - 0.012, -0.1],
    [r, -0.07],
    [r, 0.07],
    [r - 0.012, 0.1],
    [r - 0.05, 0.125],
    [rr, 0.1],
  ].map((p) => new THREE.Vector2(...p));
  const tire = mesh(new THREE.LatheGeometry(pts, 44), tm, { oid: id });
  tire.rotation.x = Math.PI / 2;
  g.add(tire);
  const back = mesh(new THREE.CylinderGeometry(rr, rr, 0.1, 36), mat(0x090a10), { oid: id2 });
  back.rotation.x = Math.PI / 2;
  g.add(back);
  const rim = mesh(new THREE.TorusGeometry(rr - 0.012, 0.014, 8, 44), hi, { kind: 'noink' });
  rim.position.z = 0.098;
  g.add(rim);
  const rim2 = mesh(new THREE.TorusGeometry(rr - 0.035, 0.02, 8, 44), dk, { kind: 'noink' });
  rim2.position.z = 0.09;
  g.add(rim2);
  for (let i = 0; i < 5; i++)
    for (const o of [-0.17, 0.17]) {
      const a = (i / 5) * Math.PI * 2;
      const A = new THREE.Vector3(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.1),
        B = new THREE.Vector3(Math.cos(a + o) * (rr - 0.03), Math.sin(a + o) * (rr - 0.03), 0.085);
      g.add(bar(A.toArray(), B.toArray(), 0.062, 0.03, dk, { kind: 'noink' }));
      g.add(bar(A.clone().setZ(0.117).toArray(), B.clone().setZ(0.102).toArray(), 0.008, 0.006, hi, { kind: 'noink' }));
    }
  const hub = mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.05, 20), dk, { kind: 'noink' });
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.1;
  g.add(hub);
  return g;
}
// Front/Heck moderner Autos: Flaechen folgen der Aussenhaut
function modernFace(G, T, { top, wall, yb, paint, lights, plate, dark, black }) {
  const L2 = T.L / 2;
  const navy = mat(0x0d1230, { roughness: 0.35, envMapIntensity: 0.7 }),
    blk = mat(0x0b0b12, { roughness: 0.5 });
  const drl = glow(0xf4f8ff, lights ? 3.4 : 2.7),
    red = lights ? glow(0xff2418, 2.2) : glow(0xff3a30, 1.05);
  G.userData.drl = drl;
  G.userData.tl = red;
  // s: Weg ab Mitte entlang der Haut; Front bis Ecke, dann Seite entlang nach hinten
  const P = (e, side, s, y, off = 0.008) => {
    const w = wall(L2 * e, y);
    const b = T.bulge;
    if (s <= w) {
      const k = s / w;
      return [e * (L2 + b * (1 - k * k) + off), y, side * (s + off * k)];
    }
    const x = L2 - (s - w);
    return [e * x, y, side * (wall(e * x, y) + off)];
  };
  const W0 = (e, y) => wall(L2 * e, y);
  const patch = (e, side, s0, s1, y0, y1, m, o = {}) => {
    const g = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        row = [];
      const s = lerp(s0, s1, t);
      const a = typeof y0 === 'function' ? y0(t) : y0,
        b = typeof y1 === 'function' ? y1(t) : y1;
      for (let j = 0; j <= 3; j++) row.push(P(e, side, s, lerp(a, b, j / 3), o.off));
      g.push(row);
    }
    const q = m.clone();
    q.side = THREE.DoubleSide;
    const x = mesh(gridGeo(g, 0), q, { cast: false, kind: o.ink ? undefined : 'noink' });
    if (m === drl || m === red) ((x.material = m), (m.side = THREE.DoubleSide));
    G.add(x);
    return x;
  };
  const tube = (e, side, pts, w, m) => {
    const c = new THREE.CatmullRomCurve3(
      pts.map(([s, y]) => new THREE.Vector3(...P(e, side, s, y, 0.016))),
      false,
      'catmullrom',
      0.15,
    );
    G.add(mesh(new THREE.TubeGeometry(c, 30, w, 6), m, { cast: false, kind: 'noink' }));
  };
  const rover = T.mod === 2;
  const yt = top(L2 - 0.02);
  const y0 = T.sill + 0.05;
  const em = (e, y) => {
    const x = mesh(new THREE.TorusGeometry(0.032, 0.005, 6, 22), mat(0xa9b8ee, { emissive: 0x5566aa }), {
      p: [e * (L2 + T.bulge + 0.016), y, 0],
      r: [0, Math.PI / 2, 0],
      cast: false,
      kind: 'noink',
    });
    x.scale.x = 1.55;
    G.add(x);
  };
  for (const s of [1, -1]) {
    const w = W0(1, yt - 0.1);
    if (!rover) {
      patch(1, s, 0, w * 0.62, yt - 0.115, yt - 0.045, navy);
      patch(
        1,
        s,
        w * 0.6,
        w + 0.5,
        (t) => lerp(yt - 0.17, yt - 0.02, Math.pow(Math.max(0, (t - 0.45) / 0.55), 1.3)),
        (t) => lerp(yt - 0.03, yt + 0.045, t),
        blk,
      );
      tube(
        1,
        s,
        [
          [w * 0.63, yt - 0.15],
          [w * 0.635, yt - 0.045],
          [w * 0.9, yt - 0.035],
          [w * 1.06, yt - 0.02],
          [w + 0.24, yt + 0.012],
          [w + 0.46, yt + 0.04],
        ],
        0.021,
        drl,
      );
      for (const q of [0.74, 0.92])
        patch(1, s, w * q, w * (q + 0.13), yt - 0.14, yt - 0.075, mat(0x1a2444, { emissive: 0x1c3a86, emissiveIntensity: 0.35 }), { off: 0.014 });
      patch(1, s, 0, w * 0.66, y0 - 0.01, y0 + 0.1, blk);
      patch(1, s, w + 0.03, w + 0.065, y0 + 0.05, y0 + 0.24, blk);
    } else {
      patch(1, s, 0, w * 0.68, yt - 0.33, yt - 0.085, navy);
      patch(
        1,
        s,
        w * 0.69,
        w + 0.34,
        (t) => lerp(yt - 0.24, yt - 0.1, Math.max(0, (t - 0.6) / 0.4)),
        (t) => yt - 0.05 + 0.03 * t,
        blk,
      );
      tube(
        1,
        s,
        [
          [w * 0.71, yt - 0.22],
          [w * 0.715, yt - 0.085],
          [w * 0.9, yt - 0.075],
          [w + 0.08, yt - 0.045],
          [w + 0.3, yt - 0.015],
        ],
        0.024,
        drl,
      );
      for (const q of [0.78, 0.92])
        patch(1, s, w * q, w * (q + 0.1), yt - 0.2, yt - 0.11, mat(0x1a2444, { emissive: 0x1c3a86, emissiveIntensity: 0.35 }), { off: 0.014 });
      patch(1, s, 0, w + 0.3, y0 - 0.045, y0 + 0.27, blk);
      patch(1, s, w + 0.02, w + 0.055, y0 + 0.16, y0 + 0.4, blk);
      patch(1, s, 0, w * 0.4, y0 + 0.03, y0 + 0.07, mat(0x3a5a8c), { off: 0.014 });
    }
    // Heck
    const r = W0(-1, 0.9),
      tr = top(-L2 + 0.02);
    if (!rover) {
      patch(-1, s, 0, r * 0.55, tr - 0.155, tr - 0.05, blk);
      patch(
        -1,
        s,
        r * 0.55,
        r + 0.28,
        (t) => tr - 0.18 + 0.03 * t,
        (t) => tr - 0.035 + 0.01 * t,
        mat(0x5e0a14, { roughness: 0.3 }),
      );
      tube(
        -1,
        s,
        [
          [0, tr - 0.1],
          [r * 0.6, tr - 0.1],
          [r + 0.1, tr - 0.1],
          [r + 0.26, tr - 0.095],
        ],
        0.012,
        red,
      );
      tube(
        -1,
        s,
        [
          [r * 0.62, tr - 0.055],
          [r + 0.1, tr - 0.052],
          [r + 0.27, tr - 0.045],
          [r + 0.275, tr - 0.14],
          [r + 0.1, tr - 0.155],
          [r * 0.62, tr - 0.165],
        ],
        0.009,
        red,
      );
      patch(-1, s, 0, r * 0.8, y0 - 0.01, y0 + 0.15, blk);
      patch(-1, s, 0, 0.32, 0.55, 0.74, mat(0x7c0716));
    } else {
      patch(-1, s, r * 0.72, r + 0.16, 0.98, 1.1, mat(0x7a0c14, { emissive: 0x500000 }));
      patch(-1, s, 0, r * 0.98, y0 - 0.02, y0 + 0.2, blk);
    }
  }
  G.userData.damage = () => {
    if (!rover) {
      const s = 1,
        r = W0(-1, 0.9),
        tr = top(-L2 + 0.02);
      patch(-1, s, r * 0.3, r + 0.62, y0 - 0.02, y0 + 0.34, blk, { off: 0.02 });
      const crack = mat(0xffffff, { emissive: 0xffc8cc, emissiveIntensity: 0.7 });
      let k = 1;
      const R = () => {
        k = (k * 16807) % 2147483647;
        return k / 2147483647;
      };
      for (let i = 0; i < 16; i++) {
        const a = r * 0.75 + R() * 0.5,
          b = tr - 0.02 - R() * 0.16;
        tube(
          -1,
          s,
          [
            [a, b],
            [a + (R() - 0.5) * 0.16, b + (R() - 0.5) * 0.1],
            [a + (R() - 0.5) * 0.28, b + (R() - 0.5) * 0.14],
          ],
          0.0035,
          crack,
        );
      }
      const f = new THREE.Group();
      const sh = new THREE.Shape();
      sh.moveTo(0, 0);
      sh.lineTo(0.62, 0.02);
      sh.lineTo(0.58, 0.34);
      sh.lineTo(0.12, 0.36);
      sh.lineTo(-0.02, 0.22);
      const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
      const fl = mesh(eg, paint);
      f.add(fl);
      const lo = mesh(new RoundedBoxGeometry(0.62, 0.12, 0.06, 2, 0.02), blk, { p: [0.3, -0.02, 0.03] });
      f.add(lo);
      f.scale.set(0.3, 1.25, 1);
      f.position.set(-L2 + 0.02, y0 - 0.06, W0(-1, 0.5) + 0.06);
      f.rotation.set(0, Math.PI + 0.42, 0.1);
      G.add(f);
      G.userData.flap = f;
    } else {
      for (const s of [1, -1]) {
        let k = 7;
        const R = () => {
          k = (k * 16807) % 2147483647;
          return k / 2147483647;
        };
        for (let i = 0; i < 9; i++) {
          const a = R() * W0(1, 0.8) * 0.9,
            b = yt - 0.28 + R() * 0.2;
          tube(
            1,
            s,
            [
              [a, b],
              [a + (R() - 0.5) * 0.12, b - R() * 0.08],
              [a + (R() - 0.5) * 0.22, b - R() * 0.13],
            ],
            0.002,
            mat(0x56628e),
          );
        }
      }
    }
  };
  em(1, rover ? yt - 0.17 : yt - 0.08);
  if (!rover) {
    const lip = mesh(new RoundedBoxGeometry(0.2, 0.035, W0(-1, 0.95) * 1.9, 3, 0.016), paint, {
      p: [-L2 + 0.09, top(-L2 + 0.1) + 0.012, 0],
      r: [0, 0, -0.16],
    });
    G.add(lip);
  }
  const pt = canvasTex(256, 128, (c) => {
    c.fillStyle = '#f3f6fb';
    c.beginPath();
    c.roundRect(0, 0, 256, 128, 12);
    c.fill();
    c.strokeStyle = '#26407c';
    c.lineWidth = 6;
    c.strokeRect(6, 6, 244, 116);
    c.fillStyle = '#26407c';
    c.textAlign = 'center';
    c.font = '900 58px "Libre Franklin"';
    c.fillText(plate, 128, 92, 220);
    c.font = '900 18px "Libre Franklin"';
    c.fillText('OHIO', 128, 34);
  });
  G.add(
    mesh(new THREE.PlaneGeometry(0.36, 0.17), new THREE.MeshBasicMaterial({ map: pt }), {
      p: [-(L2 + T.bulge + 0.02), rover ? 0.74 : 0.645, 0],
      r: [0, -Math.PI / 2, 0],
      cast: false,
      kind: 'noink',
    }),
  );
}

// Glatte Kabinenschale: Dach/Scheiben als eine Flaeche, Seiten als eine Flaeche; Fenster per Textur ausgestanzt
function roundPoly(p, r, n = 7) {
  const o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = new THREE.Vector2(...p[i - 1]),
      b = new THREE.Vector2(...p[i]),
      c = new THREE.Vector2(...p[i + 1]);
    const ra = Math.min(r[i] ?? 0.15, a.distanceTo(b) * 0.48, b.distanceTo(c) * 0.48);
    const A = b.clone().add(a.clone().sub(b).setLength(ra)),
      C = b.clone().add(c.clone().sub(b).setLength(ra));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      o.push([(1 - t) ** 2 * A.x + 2 * t * (1 - t) * b.x + t * t * C.x, (1 - t) ** 2 * A.y + 2 * t * (1 - t) * b.y + t * t * C.y]);
    }
  }
  o.push(p[p.length - 1]);
  const q = [];
  for (let i = 0; i < o.length - 1; i++) {
    const d = Math.hypot(o[i + 1][0] - o[i][0], o[i + 1][1] - o[i][1]),
      m = Math.max(1, Math.ceil(d / 0.09));
    for (let k = 0; k < m; k++) q.push([lerp(o[i][0], o[i + 1][0], k / m), lerp(o[i][1], o[i + 1][1], k / m)]);
  }
  q.push(o[o.length - 1]);
  return q;
}
function cabin(G, T, { top, wall, paint, wsM, sdM }) {
  const { F, RF, RR, R, roof, tw } = T,
    rover = T.mod === 2;
  const bt = (x) => top(x) - 0.012;
  const NAVY = '#12162a';
  const css = '#' + paint.color.getHexString();
  const P = roundPoly(
    [
      [F, bt(F)],
      [RF, roof - 0.01],
      [(RF + RR) / 2, roof + 0.035],
      [RR, roof - 0.015],
      [R, bt(R)],
    ],
    { 1: rover ? 0.16 : 0.34, 2: 0.5, 3: rover ? 0.14 : 0.55 },
  );
  const H = (x, y) => clamp((y - bt(x)) / (roof - bt(x)));
  const Z = (x, y) => {
    const h = H(x, y);
    return lerp(wall(x, top(x)) - 0.06, tw, h) + 0.035 * Math.sin(Math.PI * h);
  };
  const arc = [0];
  for (let i = 1; i < P.length; i++) arc.push(arc[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const A = arc[arc.length - 1];
  const at = (x, fromEnd) => {
    for (let i = 0; i < P.length; i++) if (P[i][0] <= x) return arc[i] / A;
    return 1;
  };
  const v1 = at(RF + 0.02),
    v2 = at(RR - (rover ? 0.02 : 0.1));
  const pm = (tex) => {
    const m = paint.clone();
    m.color.set(0xffffff);
    m.map = tex;
    m.alphaTest = 0.5;
    m.side = THREE.DoubleSide;
    m.onBeforeCompile = paint.onBeforeCompile;
    return m;
  };
  const gl = (m) => {
    m.polygonOffset = true;
    m.polygonOffsetFactor = 2;
    m.polygonOffsetUnits = 2;
    return m;
  };
  // Dach + Front-/Heckscheibe
  const N = 14,
    pos = [],
    uv = [],
    uvG = [],
    idx = [];
  P.forEach(([x, y], i) => {
    const z = Z(x, y),
      t = arc[i] / A;
    const f = t < v1 ? 1 - t / v1 : 0,
      b = t > v2 ? (t - v2) / (1 - v2) : 0;
    for (let j = 0; j <= N; j++) {
      const q = (j / N) * 2 - 1;
      const cr = 1 - q * q;
      pos.push(
        x + 0.09 * cr * Math.min(1, f * 1.6) - 0.07 * cr * Math.min(1, b * 1.6),
        y + 0.03 * cr * (1 - Math.max(f, b)) - 0.022 * Math.pow(Math.abs(q), 9),
        q * z,
      );
      uv.push(j / N, 1 - t);
      uvG.push(j / N, t < v1 ? t / v1 : (1 - t) / (1 - v2));
    }
  });
  for (let i = 0; i < P.length - 1; i++)
    for (let j = 0; j < N; j++) {
      const a = i * (N + 1) + j,
        c = a + N + 1;
      idx.push(a, a + 1, c, a + 1, c + 1, c);
    }
  const geo = (p, u, ix) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  };
  const tt = canvasTex(1024, 2048, (c) => {
    c.fillStyle = css;
    c.fillRect(0, 0, 1024, 2048);
    const pane = (a, b, i0, i1) => {
      const ya = a * 2048,
        yb = b * 2048;
      const p = () => {
        c.beginPath();
        c.moveTo(i0[0] * 1024, ya);
        c.lineTo((1 - i0[0]) * 1024, ya);
        c.lineTo((1 - i1[0]) * 1024, yb);
        c.lineTo(i1[0] * 1024, yb);
        c.closePath();
      };
      c.lineJoin = 'round';
      c.globalCompositeOperation = 'destination-out';
      p();
      c.fill();
      c.lineWidth = 26;
      c.stroke();
      c.globalCompositeOperation = 'source-over';
      c.strokeStyle = NAVY;
      c.lineWidth = 20;
      p();
      c.stroke();
    };
    pane(v1 * 0.07, v1 * 0.955, [0.05], [0.06]);
    c.fillStyle = NAVY;
    c.fillRect(30, v1 * 0.0, 964, v1 * 2048 * 0.085);
    pane(v2 + (1 - v2) * 0.06, 1 - (1 - v2) * 0.1, [0.07], [0.07]);
    if (!rover) {
      const a = lerp(v1, v2, 0.16) * 2048,
        b = lerp(v1, v2, 0.74) * 2048;
      const g = c.createLinearGradient(0, a, 900, b);
      g.addColorStop(0, '#58b4e8');
      g.addColorStop(0.5, '#a9e0fa');
      g.addColorStop(1, '#3d8fd0');
      c.fillStyle = g;
      c.strokeStyle = NAVY;
      c.lineWidth = 12;
      c.beginPath();
      c.roundRect(200, a, 624, b - a, 26);
      c.fill();
      c.stroke();
    }
  });
  const oid = newId();
  const rm = mesh(geo(pos, uv, idx), pm(tt), { oid, kind: 'noink' });
  G.add(rm);
  const pane2 = (f, m) => {
    const gm = mesh(
      geo(
        pos,
        uvG,
        idx.filter((_, k) => f(Math.floor(Math.floor(k / 6) / N))),
      ),
      gl(m),
      { cast: false, recv: false, kind: 'noink' },
    );
    gm.renderOrder = 3;
    G.add(gm);
  };
  pane2((i) => arc[i] / A < v1, wsM);
  pane2((i) => arc[i + 1] / A > v2, new THREE.MeshBasicMaterial({ map: glassTex(3), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  // Seiten
  const xa = R - 0.15,
    xb = F + 0.12,
    ya = Math.min(bt(F), bt(R)) - 0.06,
    yb = roof + 0.1,
    K = 480,
    cw = Math.round((xb - xa) * K),
    ch = Math.round((yb - ya) * K);
  const X = (x) => (x - xa) * K,
    Y = (y) => (yb - y) * K;
  const roofY = (x) => {
    for (let i = 1; i < P.length; i++)
      if (P[i][0] <= x) {
        const [x0, y0] = P[i - 1],
          [x1, y1] = P[i];
        return lerp(y0, y1, (x - x0) / (x1 - x0 || 1e-6));
      }
    return bt(x);
  };
  const st = canvasTex(cw, ch, (c) => {
    c.fillStyle = css;
    c.fillRect(0, 0, cw, ch);
    const pts = [];
    const M = 5;
    for (let i = M; i < P.length - M; i++) {
      const [x0, y0] = P[i - 1],
        [x1, y1] = P[i + 1];
      const L = Math.hypot(x1 - x0, y1 - y0),
        nx = (-(y1 - y0) / L) * -1,
        ny = (x1 - x0) / L;
      const o = 0.062;
      const q = [P[i][0] + ((y1 - y0) / L) * o * -1, P[i][1] + ((x1 - x0) / L) * o];
      if (q[1] > bt(q[0]) + 0.05) pts.push(q);
    }
    const p = () => {
      c.beginPath();
      c.moveTo(X(pts[0][0]), Y(bt(pts[0][0]) + 0.035));
      for (const q of pts) c.lineTo(X(q[0]), Y(q[1]));
      const e = pts[pts.length - 1];
      for (let k = 0; k <= 12; k++) {
        const x = lerp(e[0], pts[0][0], k / 12);
        c.lineTo(X(x), Y(bt(x) + 0.035));
      }
      c.closePath();
    };
    c.lineJoin = 'round';
    c.globalCompositeOperation = 'destination-out';
    p();
    c.fill();
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = NAVY;
    c.lineWidth = 0.036 * K;
    p();
    c.stroke();
    c.save();
    p();
    c.clip();
    const pil = (x0, x1, w) => {
      c.lineWidth = w * K;
      c.beginPath();
      c.moveTo(X(x0), Y(bt(x0)));
      c.lineTo(X(x1), Y(roof + 0.05));
      c.stroke();
    };
    pil(-0.22, rover ? -0.27 : -0.4, 0.1);
    pil(rover ? -1.2 : -1.16, rover ? -1.22 : -0.86, rover ? 0.1 : 0.065);
    c.restore();
  });
  for (const s of [1, -1]) {
    const p = [],
      u = [],
      ug = [],
      ix = [],
      m = 7;
    P.forEach(([x, y], i) => {
      const b = bt(x) - 0.03;
      for (let j = 0; j <= m; j++) {
        const yy = lerp(b, y - (j === m ? 0.022 : 0), j / m);
        p.push(x, yy, s * (Z(x, yy) + 0.002));
        u.push((x - xa) / (xb - xa), (yy - ya) / (yb - ya));
        ug.push((x - R) / (F - R), (yy - ya) / (roof - ya));
      }
    });
    for (let i = 0; i < P.length - 1; i++)
      for (let j = 0; j < m; j++) {
        const a = i * (m + 1) + j,
          c = a + m + 1;
        s > 0 ? ix.push(a, a + 1, c, a + 1, c + 1, c) : ix.push(a, c, a + 1, a + 1, c, c + 1);
      }
    const g = geo(p, u, ix);
    {
      const n = g.attributes.normal;
      for (let i = 0; i < n.count; i++) if (n.getZ(i) * s < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    }
    G.add(mesh(g, pm(st), { oid, kind: 'noink' }));
    const q = mesh(geo(p, ug, ix), gl(sdM), { cast: false, recv: false, kind: 'noink' });
    q.renderOrder = 3;
    G.add(q);
    if (T.rails) {
      const x0 = RF - 0.12,
        x1 = RR + 0.14;
      const cv = new THREE.CatmullRomCurve3(
        [
          [x0, 0.0],
          [x0 - 0.1, 0.05],
          [(x0 + x1) / 2, 0.06],
          [x1 + 0.1, 0.05],
          [x1, 0.0],
        ].map(([x, d]) => new THREE.Vector3(x, roofY(x) + d, s * (tw - 0.06))),
        false,
        'catmullrom',
        0.25,
      );
      G.add(mesh(new THREE.TubeGeometry(cv, 40, 0.021, 8), mat(0x1a1d2c, { roughness: 0.4 }), { kind: 'noink' }));
    }
  }
  const fs = new THREE.Shape();
  fs.moveTo(0.1, 0);
  fs.quadraticCurveTo(-0.02, 0.06, -0.06, 0.06);
  fs.lineTo(-0.07, 0);
  G.add(
    mesh(new THREE.ExtrudeGeometry(fs, { depth: 0.02, bevelEnabled: false }), mat(0x1a1d2c), {
      p: [RR + 0.05, roofY(RR + 0.05) + 0.02, -0.01],
      kind: 'noink',
    }),
  );
}
export function makeCar(type, color, { lights = false, plate = 'MOY-86', interior = 0x3a3338, tankSide = 1, trim } = {}) {
  const T = TYPES[type],
    G = new THREE.Group();
  const { L, W, wb, r, sill, F, RF, RR, R, roof, tw } = T;
  const hw = W / 2,
    xw = [wb / 2 + 0.02, -wb / 2];
  const paint = T.mod
    ? new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, envMapIntensity: 0.35 })
    : new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.6 });
  if (T.mod)
    paint.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'outgoingLight += vec3(.0,.004,.115)*smoothstep(.35,1.,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)); outgoingLight += diffuseColor.rgb*vec3(.10,.10,.12);\n#include <opaque_fragment>',
      );
    };
  const dark = mat(0x15151a, { roughness: 0.6 }),
    black = mat(0x08080b, { roughness: 1 }),
    chrome = mat(0xdfe4ea, { roughness: 0.15, metalness: 0.9, envMapIntensity: 1.4 });
  const body = newId();
  const top = (x) => (T.box ? prof(T.top, x) : smoothProf(T.top, x));
  const plan = (x) => {
    const e = Math.max(0, Math.abs(x) - (L / 2 - 0.5)) / 0.5;
    const front = x > 0 ? 1 : 0.7;
    return hw * (1 - (T.taper ?? (T.box ? 0.1 : 0.22)) * front * Math.pow(e, 2.2)) * (1 - 0.035 * ss(0.6, L / 2, Math.abs(x)));
  };
  const wall = (x, y) => {
    const t = top(x),
      k = (y - sill) / (t - sill);
    let w = 1 - 0.05 * Math.pow(1 - clamp(k), 3) - 0.02;
    if (k > 0.62) w -= (k - 0.62) * 0.13;
    else w += 0;
    if (T.mod) w = 0.985 - 0.055 * Math.pow(1 - clamp(k), 3) - 0.22 * Math.pow(Math.max(0, k - 0.62), 1.6) + 0.01 * ss(0.35, 0.62, k);
    else if (k > 0.5 && k < 0.66) w += 0.012;
    return plan(x) * w;
  };
  const ra = r + 0.075;
  const yb = (x) => {
    let y = sill + 0.05 * ss(L / 2 - 0.45, L / 2, Math.abs(x));
    for (const c of xw) {
      const d = Math.abs(x - c);
      if (d < ra) y = Math.max(y, r + Math.sqrt(ra * ra - d * d));
    }
    return y;
  };
  const xs = [];
  for (let i = 0; i <= 150; i++) xs.push(-L / 2 + (L * i) / 150);
  for (const c of xw)
    for (const s of [-1, 1]) {
      xs.push(c + s * (ra - 0.0005));
      xs.push(c + s * (ra + 0.0005));
      xs.push(c + s * (ra - 0.012));
    }
  xs.sort((a, b) => a - b);
  const V = [0, 0.12, 0.3, 0.5, 0.56, 0.64, 0.8, 0.93];
  for (const s of [1, -1]) {
    const side = xs.map((x) => {
      const y0 = yb(x),
        y1 = top(x);
      const row = V.map((v) => {
        const y = lerp(y0, y1, v);
        return [x, y, s * wall(x, y)];
      });
      const w = wall(x, y1);
      row.push([x, y1 - 0.012, s * (w - 0.012)], [x, y1 + 0.004, s * (w - 0.055)]);
      return row;
    });
    if (s < 0) side.reverse();
    {
      const g = gridGeo(side, 0),
        pa = g.attributes.position,
        na = g.attributes.normal,
        m = side[0].length;
      const w = (x, y) => wall(clamp(x, -L / 2, L / 2), y);
      for (let i = 0; i < pa.count; i++) {
        const j = i % m,
          x = pa.getX(i),
          y = pa.getY(i);
        let n;
        if (j < 8) n = new THREE.Vector3(-(w(x + 0.03, y) - w(x - 0.03, y)) / 0.06, -(w(x, y + 0.02) - w(x, y - 0.02)) / 0.04, 1);
        else if (j === 8) n = new THREE.Vector3(0, 0.7, 0.75);
        else n = new THREE.Vector3(0, 1, 0.12);
        n.z *= s;
        n.normalize();
        na.setXYZ(i, n.x, n.y, n.z);
      }
      G.add(mesh(g, paint, { oid: body }));
    }
    // Haube / Heck
    for (const [a, b] of [
      [F - 0.02, L / 2],
      [-L / 2, R + 0.02],
    ]) {
      const X = [];
      for (let i = 0; i <= 24; i++) X.push(lerp(a, b, i / 24));
      const g = X.map((x) => {
        const y = top(x),
          w = wall(x, y) - 0.055;
        return [1, 0.82, 0.78, 0.5, 0.25, 0].map((k, i) => [
          x,
          y + 0.004 + 0.028 * (1 - k * k) * 1 + (i === 2 ? 0.014 : i > 2 ? 0.014 : 0),
          s * w * k,
        ]);
      });
      if (s < 0) g.reverse();
      G.add(mesh(gridGeo(g, 0.3), paint, { oid: body }));
    }
    // Radhaus
    for (const c of xw) {
      const h = mesh(
        new THREE.CylinderGeometry(ra + 0.005, ra + 0.005, 0.34, 32, 1, true, Math.PI / 2, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0x050507, side: THREE.DoubleSide }),
        { cast: false },
      );
      h.rotation.x = Math.PI / 2;
      h.position.set(c, r, s * (hw - 0.235));
      G.add(h);
      const d = mesh(new THREE.CircleGeometry(ra + 0.005, 32, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x050507, side: THREE.DoubleSide }), {
        cast: false,
      });
      d.position.set(c, r, s * (hw - 0.37));
      G.add(d);
      const w = wheel(r);
      w.position.set(c, r, s * (hw - 0.125));
      if (s < 0) w.rotation.y = Math.PI;
      w.userData.wheel = s;
      (G.userData.wheels ??= []).push(w);
      G.add(w);
    }
    // Zierleisten, Tuerfugen, Griffe
    const line = (pts, w = T.mod ? 0.0042 : 0.009, m = T.mod ? new THREE.MeshBasicMaterial({ color: T.mod === 1 ? 0x4a0410 : 0x4c4e5c }) : black) => {
      const c = new THREE.CatmullRomCurve3(
        pts.map((p) => new THREE.Vector3(...p)),
        false,
        'catmullrom',
        0.1,
      );
      G.add(mesh(new THREE.TubeGeometry(c, 24, w, 5), m, { cast: false, kind: 'noink' }));
    };
    const seam = (x0, x1) => {
      const p = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        let y = lerp(sill + 0.05, top(x0) - 0.01, t),
          x = lerp(x1, x0, t);
        y = Math.max(y, yb(x) + 0.01);
        p.push([x, y, s * (wall(x, y) + 0.001)]);
      }
      line(p);
    };
    seam(F - 0.12, F - 0.1);
    seam(-0.28, -0.28);
    seam(RR - 0.1, RR + 0.22);
    {
      const p = [];
      for (let i = 0; i <= 24; i++) {
        const x = lerp(xw[1] + ra + 0.02, xw[0] - ra - 0.02, i / 24);
        p.push([x, sill + 0.05, s * (wall(x, sill + 0.05) + 0.001)]);
      }
      line(p);
    }
    for (const x of [-0.12, -1.05]) {
      const y = top(x) - 0.16;
      G.add(mesh(new RoundedBoxGeometry(0.2, 0.035, 0.035, 2, 0.012), T.box ? chrome : paint, { p: [x, y, s * (wall(x, y) + 0.012)] }));
    }
    if (T.trim || trim) {
      for (const c of xw) {
        const q = [];
        for (let i = 0; i <= 24; i++) {
          const a = (Math.PI * i) / 24;
          const x = c + Math.cos(a) * (ra + 0.02),
            y = Math.max(r + Math.sin(a) * (ra + 0.02), sill);
          q.push([x, y, s * (wall(x, y) + 0.004)]);
        }
        line(q, 0.03, dark);
      }
      const p = [];
      for (let i = 0; i <= 16; i++) {
        const x = lerp(xw[1] + ra, xw[0] - ra, i / 16);
        p.push([x, sill + 0.02, s * (wall(x, sill + 0.02) - 0.01)]);
      }
      line(p, 0.05, dark);
    }
    if (T.box) {
      const p = [];
      for (let i = 0; i <= 30; i++) {
        const x = lerp(-L / 2 + 0.06, L / 2 - 0.06, i / 30),
          y = 0.6;
        let yy = Math.max(y, yb(x));
        p.push([x, y, s * (wall(x, yy) + 0.004)]);
      }
      line(p, 0.02, dark);
    }
    // Tankdeckel
    if (s === tankSide) {
      const x = xw[1] - 0.02,
        y = top(x) - 0.16;
      const w = wall(x, y);
      if (!T.mod) G.add(mesh(new RoundedBoxGeometry(0.19, 0.17, 0.02, 2, 0.008), paint, { p: [x, y, s * (w + 0.004)] }));
      G.userData.tank = new THREE.Vector3(x, y, s * w);
    }
    // Spiegel
    G.add(
      mesh(new RoundedBoxGeometry(0.13, T.mod ? 0.125 : 0.14, 0.22, 5, 0.05), paint, {
        p: [F - 0.2, top(F) + (T.mod ? 0.085 : 0.1), s * (hw + 0.05)],
      }),
    );
    G.add(bar([F - 0.18, top(F) + 0.03, s * (hw - 0.1)], [F - 0.18, top(F) + 0.07, s * (hw + 0.04)], 0.04, 0.04, dark));
  }
  // Front- und Heckflaeche
  for (const e of [1, -1]) {
    const x = (e * L) / 2,
      rows = [];
    const y0 = yb(x),
      y1 = top(x);
    for (const v of [...V, 1]) {
      const y = lerp(y0, y1, v),
        w = wall(x, y) - (v === 1 ? 0.055 : 0);
      const row = [];
      for (let k = -6; k <= 6; k++) row.push([x + e * (T.bulge ?? 0.035) * (1 - (k / 6) ** 2), y, (k / 6) * w]);
      rows.push(row);
    }
    if (e < 0) rows.reverse();
    G.add(mesh(gridGeo(rows, 0.4), paint, { oid: body }));
    if (T.mod) {
      const w = wall(x, y1) - 0.055,
        a = [],
        b = [];
      for (let k = -12; k <= 12; k++) {
        const q = k / 12;
        a.push([x - e * 0.03, y1 + 0.004 + 0.042 * (1 - q * q), q * w]);
        b.push([x + e * T.bulge * (1 - q * q), y1 - 0.004, q * w]);
      }
      const m = a.map((p, i) => [lerp(p[0], b[i][0], 0.7), lerp(p[1], b[i][1], 0.3), p[2]]);
      const g = [a, m, b];
      if (e > 0) g.reverse();
      G.add(mesh(gridGeo(g, 0), paint, { oid: body }));
    }
    if (!T.mod)
      G.add(
        mesh(new RoundedBoxGeometry(0.14, 0.17, W * 0.86, 3, 0.05), T.box ? mat(0x9aa0a8, { roughness: 0.4, metalness: 0.5 }) : dark, {
          p: [x - e * 0.01, y0 + 0.09, 0],
        }),
      );
  }
  const xf = L / 2,
    yh = top(xf - 0.05);
  // Grill, Lichter
  if (T.mod) modernFace(G, T, { top, wall, yb, paint, lights, plate, dark, black });
  else {
    const gh = type === 'suv' ? 0.2 : 0.11,
      gy = yh - (type === 'suv' ? 0.2 : 0.1);
    G.add(mesh(new RoundedBoxGeometry(0.05, gh, W * 0.5, 2, 0.02), black, { p: [xf + 0.02, gy, 0] }));
    for (let i = 1; i < 4; i++)
      G.add(
        mesh(new THREE.BoxGeometry(0.02, 0.008, W * 0.48), chrome, { p: [xf + 0.05, gy - gh / 2 + (gh * i) / 4, 0], kind: 'noink', cast: false }),
      );
    const em = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 20), chrome, { p: [xf + 0.055, gy, 0] });
    em.rotation.z = Math.PI / 2;
    em.scale.z = 1.5;
    G.add(em);
    const hl = lights ? glow(0xfff4d8, 3.2) : mat(0xf2f6ff, { roughness: 0.1, emissive: 0xdfeaff, emissiveIntensity: 0.55 });
    const tl = lights ? glow(0xff2a1c, 1.9) : mat(0xc01818, { roughness: 0.2, emissive: 0xaa0808, emissiveIntensity: 0.5 });
    G.userData.tl = tl;
    G.userData.hl = hl;
    for (const s of [1, -1]) {
      const hb = mesh(new RoundedBoxGeometry(0.2, 0.12, 0.34, 3, 0.03), hl, { p: [xf - 0.07, yh - 0.1, s * (hw * 0.64)], r: [0, -s * -0.18, 0] });
      G.add(hb);
      const hf = mesh(new RoundedBoxGeometry(0.19, 0.15, 0.38, 3, 0.03), dark, { p: [xf - 0.085, yh - 0.1, s * (hw * 0.64)], r: [0, s * 0.18, 0] });
      G.add(hf);
      const ty = top(-xf + 0.08) - 0.13;
      const tb = mesh(new RoundedBoxGeometry(0.16, 0.13, 0.42, 3, 0.025), tl, { p: [-xf + 0.045, ty, s * (hw * 0.66)], r: [0, -s * 0.1, 0] });
      G.add(tb);
      G.add(
        mesh(new THREE.BoxGeometry(0.03, 0.06, 0.12), mat(0xffa21f, { emissive: 0xff8a00, emissiveIntensity: 0.4 }), {
          p: [xf + 0.03, yh - 0.27, s * hw * 0.72],
        }),
      );
    }
    if (!T.box) G.add(mesh(new THREE.BoxGeometry(0.03, 0.035, W * 0.5), tl, { p: [-xf - 0.025, top(-xf + 0.08) - 0.13, 0] }));
    const pt = canvasTex(256, 128, (c) => {
      c.fillStyle = '#f5f7fb';
      c.fillRect(0, 0, 256, 128);
      c.strokeStyle = '#26407c';
      c.lineWidth = 8;
      c.strokeRect(5, 5, 246, 118);
      c.fillStyle = '#26407c';
      c.textAlign = 'center';
      c.font = '900 64px "Libre Franklin"';
      c.fillText(plate, 128, 92);
      c.font = '700 20px "Libre Franklin"';
      c.fillText('MICHIGAN', 128, 32);
    });
    for (const e of [1, -1]) {
      const p = mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.5 }), {
        p: [e * (xf + (e > 0 ? 0.07 : 0.062)), e > 0 ? sill + 0.17 : top(-xf) - 0.22, 0],
        r: [0, (e * Math.PI) / 2, 0],
        cast: false,
      });
      G.add(p);
    }
  }
  // Kabine
  const zb = wall(0, top(0)) - 0.05,
    bt = (x) => top(x) - 0.005;
  const roofId = newId();
  const Rz = tw;
  const A0 = [F, bt(F), zb * 0.93],
    A1 = [RF, roof - 0.03, Rz],
    C1 = [RR, roof - 0.035, Rz],
    C0 = [R, bt(R), zb * 0.93];
  if (!T.mod) {
    const rg = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        x = lerp(RF + 0.05, RR - 0.05, t);
      const row = [];
      for (let j = 0; j <= 10; j++) {
        const k = (j / 10) * 2 - 1;
        row.push([x, roof + 0.035 * (1 - k ** 4) - 0.035 * Math.pow(Math.abs(t * 2 - 1), 3), -k * (Rz + 0.045)]);
      }
      rg.push(row);
    }
    rg.reverse();
    const rm = mesh(gridGeo(rg, 0.5), paint.clone(), { oid: roofId });
    rm.material.side = THREE.DoubleSide;
    G.add(rm);
  }
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x9fc4e8,
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.2,
    envMapIntensity: 1.5,
    side: THREE.DoubleSide,
    depthWrite: false,
    clearcoat: 1,
  });
  G.userData.glass = glass;
  const wsM = new THREE.MeshBasicMaterial({ map: glassTex(0), transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    sdM = new THREE.MeshBasicMaterial({ map: glassTex(1), transparent: true, side: THREE.DoubleSide, depthWrite: false });
  G.userData.wsM = wsM;
  G.userData.sdM = sdM;
  const gq = (a, b, c, d, bow = 0, gm) => {
    const g = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6,
        row = [];
      for (let j = 0; j <= 6; j++) {
        const u = j / 6;
        const p = [0, 1, 2].map((k) => lerp(lerp(a[k], b[k], u), lerp(d[k], c[k], u), t));
        p[0] += bow * (1 - (u * 2 - 1) ** 2);
        row.push(p);
      }
      g.push(row);
    }
    const gg = gridGeo(g, 0);
    {
      const uv = [];
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) uv.push(j / 6, i / 6);
      gg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    }
    const x = mesh(gg, T.mod ? gm : glass, { cast: false, recv: false });
    x.renderOrder = 5;
    G.add(x);
  };
  if (T.mod) cabin(G, T, { top, wall, paint, wsM, sdM });
  else {
    const mz = (p) => [p[0], p[1], -p[2]];
    gq(A0, mz(A0), mz(A1), A1, 0.07, wsM);
    gq(C0, mz(C0), mz(C1), C1, -0.06, wsM);
    const pil = trim === 'black' || type === 'suv' || type === 'rover' ? dark : paint;
    for (const s of [1, -1]) {
      const S = (p) => [p[0], p[1], s * p[2]];
      const B0 = [F - 0.22, bt(F - 0.22), zb],
        B1 = [RF - 0.04, roof - 0.035, Rz + 0.02],
        D0 = [R + 0.16, bt(R + 0.16), zb],
        D1 = [RR + 0.02, roof - 0.04, Rz + 0.02];
      gq(S(B0), S(D0), S(D1), S(B1), 0, sdM);
      G.add(bar(S(A0), S(A1), 0.055, 0.06, paint));
      G.add(bar(S([F - 0.03, bt(F), zb * 0.97]), S([RF - 0.01, roof - 0.03, Rz + 0.01]), 0.05, 0.05, paint));
      G.add(bar(S(C0), S(C1), type === 'suv' || type === 'rover' ? 0.1 : 0.13, 0.06, paint));
      G.add(bar(S([R + 0.1, bt(R), zb * 0.98]), S([RR + 0.02, roof - 0.04, Rz + 0.015]), 0.1, 0.05, paint));
      for (const q of [
        [S(C0), S([R + 0.1, bt(R), zb * 0.98]), S([RR + 0.02, roof - 0.04, Rz + 0.015]), S(C1)],
        [S(A0), S([F - 0.05, bt(F), zb * 0.97]), S([RF - 0.02, roof - 0.03, Rz + 0.01]), S(A1)],
      ]) {
        const m = paint.clone();
        m.onBeforeCompile = paint.onBeforeCompile;
        m.side = THREE.DoubleSide;
        G.add(
          mesh(
            gridGeo(
              [
                [q[0], q[1]],
                [q[3], q[2]],
              ],
              0,
            ),
            m,
            { oid: body + 7000 },
          ),
        );
      }
      G.add(bar(S([-0.28, bt(-0.28), zb]), S([-0.33, roof - 0.03, Rz + 0.02]), 0.07, 0.035, dark));
      if (type === 'suv' || type === 'rover') G.add(bar(S([-1.22, bt(-1.2), zb]), S([-1.22, roof - 0.03, Rz + 0.02]), 0.1, 0.035, dark));
      if (T.mod) {
        const k = 0.014,
          o = (p) => S([p[0], p[1], p[2] + 0.035]);
        for (const [p, q, w] of [
          [[F - 0.16, bt(F - 0.16) + 0.012, zb], [RF - 0.06, roof - 0.06, Rz + 0.02], 0.035],
          [[RF - 0.06, roof - 0.065, Rz + 0.02], [RR + 0.04, roof - 0.065, Rz + 0.02], 0.035],
          [[RR + 0.04, roof - 0.065, Rz + 0.02], [R + 0.42, bt(R) + 0.012, zb], 0.04],
          [[F - 0.16, bt(F) + 0.015, zb], [R + 0.42, bt(R) + 0.015, zb], 0.04],
        ])
          G.add(bar(o(p), o(q), w, k, dark, { kind: 'noink' }));
        if (T.mod === 1) {
          G.add(bar(o([-0.36, bt(-0.3), zb]), o([-0.36, roof - 0.06, Rz + 0.02]), 0.1, k, dark, { kind: 'noink' }));
          G.add(bar(o([-1.16, bt(-1.1), zb]), o([-1.0, roof - 0.1, Rz + 0.015]), 0.07, k, dark, { kind: 'noink' }));
        }
      }
      G.add(bar(S([RF + 0.02, roof - 0.025, Rz + 0.02]), S([RR - 0.02, roof - 0.025, Rz + 0.02]), 0.045, 0.045, paint));
      G.add(bar(S([F - 0.05, bt(F) + 0.012, zb + 0.012]), S([R + 0.05, bt(R) + 0.012, zb + 0.012]), 0.025, 0.03, T.box ? chrome : dark));
      if (T.rails) {
        G.add(bar(S([RF - 0.15, roof + 0.06, Rz - 0.02]), S([RR + 0.15, roof + 0.06, Rz - 0.02]), 0.03, 0.04, dark));
        for (const x of [RF - 0.15, RR + 0.15]) G.add(mesh(new THREE.BoxGeometry(0.06, 0.07, 0.04), dark, { p: [x, roof + 0.03, s * (Rz - 0.02)] }));
      }
    }
  }
  if (T.mod) {
    for (const s of [1, -1])
      G.add(bar([F + 0.11, bt(F) + 0.035, s * 0.12], [F + 0.03, bt(F) + 0.05, s * 0.62], 0.018, 0.018, black, { kind: 'noink' }));
    G.add(mesh(new RoundedBoxGeometry(0.05, 0.16, 0.26, 2, 0.02), mat(0x23233a), { p: [F - 0.32, bt(F) + 0.06, 0] }));
  }
  // Innenraum
  const im = mat(interior, { roughness: 0.8 });
  const fl = sill + 0.08;
  G.add(mesh(new THREE.BoxGeometry(F - R + 0.3, 0.05, W - 0.22), mat(0x17151a), { p: [(F + R) / 2, fl, 0] }));
  G.add(mesh(new RoundedBoxGeometry(0.52, 0.3, W - 0.3, 3, 0.08), T.mod ? mat(0x24263a) : im, { p: [F - 0.22, bt(F) - (T.mod ? 0.1 : 0.13), 0] }));
  if (T.mod) G.add(mesh(new RoundedBoxGeometry(0.34, 0.14, 0.46, 3, 0.06), mat(0x24263a), { p: [F - 0.34, bt(F) + 0.07, -0.4] }));
  for (const x of [0.0, -0.95])
    for (const z of x === 0 ? [0.38, -0.38] : [0.38, -0.38]) {
      const sy = fl + 0.3;
      G.add(mesh(new RoundedBoxGeometry(0.5, 0.2, 0.5, 3, 0.07), im, { p: [x + 0.05, sy, z] }));
      G.add(mesh(new RoundedBoxGeometry(0.16, 0.62, 0.5, 3, 0.07), im, { p: [x - 0.25, sy + 0.33, z], r: [0, 0, 0.16] }));
      G.add(mesh(new RoundedBoxGeometry(0.11, 0.18, 0.28, 3, 0.05), im, { p: [x - 0.35, Math.min(sy + 0.76, roof - 0.2), z] }));
    }
  const sw = mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 28), mat(0x111114), { p: [F - 0.5, bt(F) + 0.03, -0.38], r: [0, Math.PI / 2, 0] });
  sw.rotation.set(0, Math.PI / 2, 0);
  sw.rotateX(-0.35);
  G.add(sw);
  G.add(mesh(new THREE.BoxGeometry(0.02, 0.07, 0.24), dark, { p: [RF + 0.06, roof - 0.13, 0] }));
  // Fahrer sitzt links (US) -> z negativ
  G.userData.seat = new THREE.Vector3(0.02, fl + 0.34, -0.38);
  G.userData.T = T;
  G.userData.paint = paint;
  G.userData.top = top;
  return G;
}
export function rollWheels(car, dist) {
  for (const w of car.userData.wheels) w.rotation.z = (-dist / car.userData.T.r) * w.userData.wheel;
}
