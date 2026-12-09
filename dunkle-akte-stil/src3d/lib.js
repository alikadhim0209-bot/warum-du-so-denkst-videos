// Kleine Helfer fuer die 3D-Szenen (Three.js). Einheiten: Meter, y nach oben.
import * as THREE from 'three';
export { THREE };
export { clamp, lerp, ease, easeOut, seg, rnd } from '/src2d/engine.js';
import { clamp, lerp } from '/src2d/engine.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const MATS = new Map();
// geteiltes Material je Farbe (flach schattiert, matt)
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!MATS.has(key)) MATS.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0, flatShading: true, ...o }));
  return MATS.get(key);
}
export const glowMat = (color, k = 1) => mat(color, { emissive: color, emissiveIntensity: k });
export function add(parent, geo, m, x = 0, y = 0, z = 0, sh = true) {
  const me = new THREE.Mesh(geo, typeof m === 'number' ? mat(m) : m); me.position.set(x, y, z); me.castShadow = sh; me.receiveShadow = true; parent.add(me); return me;
}
export const box = (parent, w, h, d, m, x = 0, y = 0, z = 0, sh = true) => add(parent, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
export const cyl = (parent, r1, r2, h, m, x = 0, y = 0, z = 0, seg = 8) => add(parent, new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z);
export const sph = (parent, r, m, x = 0, y = 0, z = 0, d = 1) => add(parent, new THREE.IcosahedronGeometry(r, d), m, x, y, z);
export function grp(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; }
// Punkt auf einem Streckenzug (q 0..1, nach Laenge)
export function along(pts, q) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); L.push(d); tot += d; }
  let d = clamp(q) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? clamp(d / L[i]) : 0, a = pts[i], b = pts[i + 1]; return { p: [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], dir: Math.atan2(b[0] - a[0], b[2] - a[2]), dist: clamp(q) * tot, tot }; } d -= L[i]; }
}
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
