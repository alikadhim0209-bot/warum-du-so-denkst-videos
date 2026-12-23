// Bausteine fuer die Orte: Kisten, Waende, Muster, Lampen, Nebel. Masse in Metern, y = Unterkante.
import * as THREE from 'three';
import { mat } from './maschine.js';

export function zufall(seed = 1) { let s = seed * 9301 + 49297; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// ------------------------------------------------ gezeichnete Oberflaechen
export function leinwand(w, h, malen, { wdh, glatt = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); malen(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (wdh) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...wdh); }
  if (!glatt) t.magFilter = THREE.NearestFilter; return t;
}
const ton = (h, d) => { const c = new THREE.Color(h), o = {}; c.getHSL(o); return '#' + new THREE.Color().setHSL(o.h, o.s, Math.min(1, Math.max(0, o.l * d))).getHexString(); };
export { ton };
function flecken(g, w, h, n, farbe, a, seed) { const r = zufall(seed); for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, q = (0.03 + r() * 0.12) * w, v = g.createRadialGradient(x, y, 0, x, y, q); v.addColorStop(0, farbe); v.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a * (0.4 + r() * 0.6); g.fillStyle = v; g.fillRect(x - q, y - q, 2 * q, 2 * q); } g.globalAlpha = 1; }
// Wandflaeche mit weichem Verlauf (oben/unten dunkler) + Alter
export const M = {
  putz: (f, o = {}) => leinwand(512, 512, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, ton(f, o.oben ?? 0.55)); v.addColorStop(0.35, f); v.addColorStop(0.75, f); v.addColorStop(1, ton(f, o.unten ?? 0.6)); g.fillStyle = v; g.fillRect(0, 0, w, h);
    if (o.sockel) { g.fillStyle = o.sockel; const y = h * (1 - (o.hoch ?? 0.45)); g.fillRect(0, y, w, h); const u = g.createLinearGradient(0, y, 0, h); u.addColorStop(0, 'rgba(0,0,0,0)'); u.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = u; g.fillRect(0, y, w, h); g.fillStyle = o.strich || ton(o.sockel, 0.5); g.fillRect(0, y - 5, w, 7); }
    flecken(g, w, h, o.dreck ?? 14, 'rgba(20,16,12,1)', 0.16, o.seed || 3);
    if (o.laeufer) { const r = zufall(7); for (let i = 0; i < o.laeufer; i++) { const x = r() * w, y = r() * h * 0.4, l = 60 + r() * 220, q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, 'rgba(20,14,8,.35)'); q.addColorStop(1, 'rgba(20,14,8,0)'); g.fillStyle = q; g.fillRect(x, y, 2 + r() * 7, l); } }
  }),
  kacheln: (f, fuge, nx, ny, o = {}) => leinwand(512, 512, (g, w, h) => {
    const r = zufall(o.seed || 5), a = w / nx, b = h / ny; g.fillStyle = fuge; g.fillRect(0, 0, w, h);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const z = o.zweit && (i + j) % 2 ? o.zweit : f; g.fillStyle = ton(z, 0.93 + r() * 0.12); const q = o.fuge ?? 3; g.fillRect(i * a + q / 2, j * b + q / 2, a - q, b - q); if (o.fehlt && r() < o.fehlt) { g.fillStyle = ton(fuge, 0.7); g.fillRect(i * a + q / 2, j * b + q / 2, a - q, b - q); } }
    if (o.band) { g.fillStyle = o.band; g.fillRect(0, h * 0.42, w, h * 0.1); }
    if (!o.sauber) flecken(g, w, h, 10, 'rgba(25,20,10,1)', 0.18, 9);
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.35)'); v.addColorStop(0.4, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)'); if (!o.flach) { g.fillStyle = v; g.fillRect(0, 0, w, h); }
  }, { wdh: o.wdh }),
  dielen: (f, n = 8, o = {}) => leinwand(512, 512, (g, w, h) => {
    const r = zufall(o.seed || 11), b = w / n; for (let i = 0; i < n; i++) { g.fillStyle = ton(f, 0.82 + r() * 0.34); g.fillRect(i * b, 0, b, h); g.strokeStyle = ton(f, 0.62); g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const x = i * b + b * (0.15 + r() * 0.7); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 8 - 4, h * 0.3, x + r() * 8 - 4, h * 0.7, x, h); g.stroke(); } g.fillStyle = ton(f, 0.3); g.fillRect(i * b, 0, 3, h); const y = r() * h; g.fillRect(i * b, y, b, 3); }
  }, { wdh: o.wdh }),
  erde: (f, f2, o = {}) => leinwand(512, 512, (g, w, h) => { const r = zufall(o.seed || 21); g.fillStyle = f; g.fillRect(0, 0, w, h); for (let i = 0; i < (o.n || 500); i++) { g.fillStyle = r() < 0.5 ? f2 : ton(f, 0.6 + r() * 0.7); g.globalAlpha = 0.35 + r() * 0.5; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * (o.g || 9), 1 + r() * (o.g || 9) * 0.5, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; }, { wdh: o.wdh }),
  tapete: (malen, wdh) => leinwand(256, 256, malen, { wdh }),
  verlauf: (...st) => leinwand(16, 512, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); st.forEach(([p, c]) => v.addColorStop(p, c)); g.fillStyle = v; g.fillRect(0, 0, w, h); }),
  text: (z, o = {}) => leinwand(o.w || 512, o.h || 256, (g, w, h) => { g.fillStyle = o.bg || '#111'; g.fillRect(0, 0, w, h); if (o.rand) { g.strokeStyle = o.rand; g.lineWidth = w * 0.018; g.strokeRect(w * 0.02, w * 0.02, w - w * 0.04, h - w * 0.04); } g.fillStyle = o.farbe || '#eee'; g.textAlign = o.links ? 'left' : 'center'; g.textBaseline = 'middle'; const L = [].concat(z); L.forEach((s, i) => { const [q, gr] = Array.isArray(s) ? s : [s, o.gr || h * 0.6 / L.length]; g.font = `${o.fett ?? 'bold'} ${gr}px ${o.schrift || 'Arial, Helvetica, sans-serif'}`; g.fillText(q, o.links ? w * 0.06 : w / 2, h * (i + 0.5) / L.length + (o.dy || 0), w * 0.92); }); if (o.mehr) o.mehr(g, w, h); }),
};
const kreisT = () => (kreisT.t ||= leinwand(128, 128, (g) => { const v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.35, 'rgba(255,255,255,.35)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); }));

export class Welt {
  constructor() { this.s = new THREE.Scene(); this.upd = []; this.schein_ = []; this.seed = zufall(4); }
  // o: {rx,ry,rz, map, art, glimm, kante, schatten:false}
  dazu(g, x, y, z, f, o = {}) {
    const m = f?.isMaterial ? f : mat(f, o), n = new THREE.Mesh(g, m); n.position.set(x, y, z); n.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); const u = m.userData.art;
    n.castShadow = o.schatten !== false && u !== 'glas' && u !== 'licht'; n.receiveShadow = u !== 'licht'; (o.in || this.s).add(n); return n;
  }
  box(w, h, d, x, y, z, f, o) { return this.dazu(new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, f, o); }
  zyl(r1, r2, h, x, y, z, f, o = {}) { return this.dazu(new THREE.CylinderGeometry(r1, r2, h, o.n || 20, 1, !!o.offen), x, y + h / 2, z, f, o); }
  kugel(r, x, y, z, f, o = {}) { const k = this.dazu(new THREE.SphereGeometry(r, o.n || 20, o.n2 || 14), x, y, z, f, o); if (o.sk) k.scale.set(...o.sk); return k; }
  ring(R, r, x, y, z, f, o = {}) { return this.dazu(new THREE.TorusGeometry(R, r, 8, o.n || 28), x, y, z, f, o); }
  // Rohr/Kabel durch Punkte
  rohr(p, r, f, o = {}) { return this.dazu(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, o.eckig ? 'catmullrom' : 'centripetal', 0.05), o.st || 40, r, 8), 0, 0, 0, f, o); }
  flaeche(w, h, x, y, z, f, o) { return this.dazu(new THREE.PlaneGeometry(w, h), x, y, z, f, { schatten: false, ...o }); }
  boden(w, d, map, o = {}) { return this.dazu(new THREE.PlaneGeometry(w, d), o.x || 0, o.y || 0, o.z || 0, o.farbe || '#ffffff', { map, rx: -Math.PI / 2, schatten: false, kante: o.kante ?? 1, ...o }); }
  // Zimmer: Breite, Hoehe, Tiefe, hintere Wand bei z=-t
  raum(b, h, t, vorn, wand, boden, decke, o = {}) {
    const l = t + vorn, zm = (vorn - t) / 2, W = (m) => ({ map: m, schatten: false }); const s = o.seite || wand;
    this.flaeche(b, h, 0, h / 2, -t, '#fff', W(wand)); this.flaeche(l, h, -b / 2, h / 2, zm, '#fff', { ...W(s), ry: Math.PI / 2 }); this.flaeche(l, h, b / 2, h / 2, zm, '#fff', { ...W(s), ry: -Math.PI / 2 });
    if (o.vorne !== false) this.flaeche(b, h, 0, h / 2, vorn, '#fff', { ...W(wand), ry: Math.PI });
    this.boden(b, l, boden, { z: zm }); if (decke) this.flaeche(b, l, 0, h, zm, decke, { rx: Math.PI / 2 });
    if (o.leiste) for (const [w, x, z, ry] of [[b, 0, -t + 0.02, 0], [l, -b / 2 + 0.02, zm, 1], [l, b / 2 - 0.02, zm, 1]]) this.box(w, 0.1, 0.035, x, 0, z, o.leiste, { ry: ry * Math.PI / 2 }); return this;
  }
  schild(z, w, h, x, y, p, o = {}) { const map = M.text(z, { h: Math.round(512 * h / w), ...o }); return this.box(w, h, o.dick || 0.03, x, y, p, '#ffffff', { map, art: o.licht ? 'licht' : undefined, kraft: o.licht || 1, ...o }); }
  tuer(x, z, ry, f, o = {}) {   // Tuerblatt + Zarge; o.auf = Oeffnungswinkel
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; this.s.add(g); const w = o.b || 0.92, h = o.h || 2.08, r = o.rahmen || ton(f, 0.6), i = { in: g };
    this.box(0.09, h + 0.09, 0.12, -w / 2 - 0.045, 0, 0, r, i); this.box(0.09, h + 0.09, 0.12, w / 2 + 0.045, 0, 0, r, i); this.box(w + 0.18, 0.09, 0.12, 0, h, 0, r, i);
    if (o.loch !== false && o.auf) this.flaeche(w, h, 0, h / 2, 0.012, o.innen || '#050406', { in: g, art: o.innen ? 'licht' : undefined, kraft: 1 });
    const b = new THREE.Group(); b.position.set(-w / 2, 0, 0.02); b.rotation.y = -(o.auf || 0); g.add(b); const j = { in: b };
    this.box(w, h, 0.045, w / 2, 0, 0, f, j); if (o.fuellung !== false) { this.box(w * 0.68, h * 0.3, 0.02, w / 2, h * 0.58, 0.022, ton(f, 0.88), j); this.box(w * 0.68, h * 0.34, 0.02, w / 2, h * 0.12, 0.022, ton(f, 0.88), j); }
    this.kugel(0.035, w * 0.9, 1.02, 0.06, o.knauf || '#b59a55', j); if (o.nr) this.dazu(new THREE.PlaneGeometry(0.2, 0.1), w / 2, 1.62, 0.036, '#fff', { ...j, map: M.text(o.nr, { h: 256, bg: '#b8934a', farbe: '#1d1108' }) }); return g;
  }
  fenster(w, h, x, y, z, ry, himmel, o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; this.s.add(g); const f = o.rahmen || '#d8d2c4', i = { in: g }; this.flaeche(w, h, 0, 0, 0.01, '#fff', { in: g, art: 'licht', kraft: o.kraft ?? 1, map: himmel }); const d = 0.06; this.box(w + 2 * d, d, 0.09, 0, h / 2, 0.03, f, i); this.box(w + 2 * d, d, 0.16, 0, -h / 2 - d, 0.06, f, i); this.box(d, h, 0.09, -w / 2 - d / 2, -h / 2, 0.03, f, i); this.box(d, h, 0.09, w / 2 + d / 2, -h / 2, 0.03, f, i); for (let k = 1; k < (o.nx || 2); k++) this.box(0.035, h, 0.05, -w / 2 + w * k / (o.nx || 2), -h / 2, 0.02, f, i); for (let k = 1; k < (o.ny || 2); k++) this.box(w, 0.035, 0.05, 0, -h / 2 + h * k / (o.ny || 2), 0.02, f, i); return g; }
  // viele gleiche Teile. fn(i) -> {p:[x,y,z], r:[..], s:[..], f:'#..'}
  viele(geo, n, f, fn, o = {}) {
    const m = f?.isMaterial ? f : mat(f, o), q = new THREE.InstancedMesh(geo, m, n), d = new THREE.Object3D(), c = new THREE.Color(); q.castShadow = o.schatten !== false; q.receiveShadow = true; q.frustumCulled = false;
    for (let i = 0; i < n; i++) { const e = fn(i) || { p: [0, -99, 0] }; d.position.set(...e.p); d.rotation.set(...(e.r || [0, 0, 0]), 'YXZ'); d.scale.set(...(e.s || [1, 1, 1])); d.updateMatrix(); q.setMatrixAt(i, d.matrix); if (e.f) q.setColorAt(i, c.set(e.f)); } this.s.add(q); return q;
  }
  // ------------------------------------------ Licht
  grund(oben, unten, k) { const h = new THREE.HemisphereLight(oben, unten, k); this.s.add(h); this.hemi = h; return h; }
  sonne(f, k, p, z = [0, 0.8, 0], r = 3.2) { const l = new THREE.DirectionalLight(f, k); l.position.set(...p); l.target.position.set(...z); this.s.add(l, l.target); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 0.1; c.far = 30; l.shadow.bias = -0.0015; l.shadow.normalBias = 0.025; return l; }
  spot(f, k, p, z, win = 0.6, o = {}) { const l = new THREE.SpotLight(f, k, o.weit || 14, win, o.weich ?? 0.5, o.decay ?? 1.4); l.position.set(...p); l.target.position.set(...z); this.s.add(l, l.target); if (o.schatten !== false) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0015; l.shadow.normalBias = 0.025; l.shadow.camera.near = 0.15; } return l; }
  punkt(f, k, p, weit = 6, decay = 1.5) { const l = new THREE.PointLight(f, k, weit, decay); l.position.set(...p); this.s.add(l); return l; }
  schein(x, y, z, r, f, deck = 0.5) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: kreisT(), color: f, transparent: true, opacity: deck, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.scale.set(r * 2, r * 2, 1); m.position.set(x, y, z); this.s.add(m); return m; }
  // Lichtkegel in der Luft
  strahl(p, z, r, f, deck = 0.12) { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...z), l = a.distanceTo(b), g = new THREE.CylinderGeometry(0.04, r, l, 28, 1, true); g.translate(0, -l / 2, 0); const map = M.verlauf([0, '#ffffff'], [1, '#000000']); const m = new THREE.Mesh(g, mat(f, { art: 'glas', add: true, deck, map })); m.position.copy(a); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize()); this.s.add(m); return m; }
  nebel(f, a, b) { this.s.fog = new THREE.Fog(f, a, b); this.s.userData.himmel = new THREE.Color(f); }
  himmel(...st) { const m = this.dazu(new THREE.SphereGeometry(48, 24, 16), 0, 0, 0, '#ffffff', { art: 'licht', kraft: 1, map: M.verlauf(...st), side: THREE.BackSide, kante: 0 }); m.userData.kante = 0; return m; }
  dunst(n, f, deck, bereich, gr = 3) { const r = zufall(31); for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: kreisT(), color: f, transparent: true, opacity: deck, depthWrite: false, fog: false })); m.position.set((r() - 0.5) * bereich[0], bereich[3] ?? 0.25 + r() * 0.4, -bereich[1] + r() * (bereich[2] + bereich[1])); m.scale.set(gr * (1 + r()), gr * 0.32 * (1 + r()), 1); this.s.add(m); const x0 = m.position.x, v = r() * 6; this.upd.push((t) => { m.position.x = x0 + Math.sin(t * 0.12 + v) * 0.5; }); } }
  regen(n = 900, f = '#b9c8dc', b = 9) { const r = zufall(8), g = new THREE.BufferGeometry(), a = new Float32Array(n * 6), p = []; for (let i = 0; i < n; i++) p.push([(r() - 0.5) * b, r() * 6, (r() - 0.7) * b, 0.14 + r() * 0.22, 7 + r() * 4]); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: f, transparent: true, opacity: 0.45 })); l.frustumCulled = false; this.s.add(l); const u = (t) => { p.forEach((q, i) => { const y = ((q[1] - t * q[4]) % 6 + 6) % 6; a.set([q[0], y, q[2], q[0] + 0.02, y + q[3], q[2]], i * 6); }); g.attributes.position.needsUpdate = true; }; u(0); this.upd.push(u); return l; }
  staub(n = 60, b = [3, 2.4, 3], f = '#ffffff') { const r = zufall(13), g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), p = []; for (let i = 0; i < n; i++) p.push([(r() - 0.5) * b[0], r() * b[1], (r() - 0.6) * b[2], r() * 6]); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const k = new THREE.Points(g, new THREE.PointsMaterial({ color: f, size: 0.012, transparent: true, opacity: 0.5 })); k.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = min(gl_PointSize, 6.0);\n#include <logdepthbuf_vertex>'); }; k.frustumCulled = false; this.s.add(k); const u = (t) => { p.forEach((q, i) => a.set([q[0] + Math.sin(t * 0.2 + q[3]) * 0.1, (q[1] + t * 0.02) % b[1], q[2] + Math.cos(t * 0.17 + q[3]) * 0.1], i * 3)); g.attributes.position.needsUpdate = true; }; u(0); this.upd.push(u); }
  zeit(t) { this.upd.forEach((u) => u(t)); }
}
export { THREE };
