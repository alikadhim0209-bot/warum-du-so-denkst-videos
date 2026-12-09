// 2D-Engine im Stil der Vorlage "Mama" (flache Farbflaechen, Ich-Perspektive, Hochformat).
// Alles wird mit Canvas-2D gezeichnet. Raeume sind einfache Flaechen, die perspektivisch
// projiziert werden, damit Kamerafahrten (Treppe runter, Zoom) stimmen.
export const W = 1080, H = 1920;

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const seg = (t, a, b) => clamp((t - a) / (b - a));

export function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
}
// deterministisches Rauschen
export function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function wob(t, seed = 0, f = 1) {
  return Math.sin(t * 1.3 * f + seed) * 0.5 + Math.sin(t * 2.9 * f + seed * 1.7) * 0.3 + Math.sin(t * 5.3 * f + seed * 2.3) * 0.2;
}

// ---------- Kamera / Projektion ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export function makeCam(pos, look, f = 1500, roll = 0) {
  const fw = norm(sub(look, pos));
  let rt = norm(cross([0, 1, 0], fw));
  let up = cross(fw, rt);
  if (roll) {
    const c = Math.cos(roll), s = Math.sin(roll);
    const r2 = [rt[0] * c + up[0] * s, rt[1] * c + up[1] * s, rt[2] * c + up[2] * s];
    const u2 = [up[0] * c - rt[0] * s, up[1] * c - rt[1] * s, up[2] * c - rt[2] * s];
    rt = r2; up = u2;
  }
  return { pos, fw, rt, up, f, cx: W / 2, cy: H / 2 };
}
export function lerpCam(a, b, t) {
  const L = (x, y) => [lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)];
  return { pos: L(a.pos, b.pos), look: L(a.look, b.look), f: lerp(a.f, b.f, t) };
}
function toCam(cam, p) { const d = sub(p, cam.pos); return [dot(d, cam.rt), dot(d, cam.up), dot(d, cam.fw)]; }
const NEAR = 0.08;
function clipNear(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ia = a[2] >= NEAR, ib = b[2] >= NEAR;
    if (ia) out.push(a);
    if (ia !== ib) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), NEAR]); }
  }
  return out;
}
export function projPoly(cam, pts3) {
  const c = clipNear(pts3.map((p) => toCam(cam, p)));
  if (c.length < 3) return null;
  return c.map((p) => [cam.cx + (p[0] / p[2]) * cam.f, cam.cy - (p[1] / p[2]) * cam.f]);
}
export function projPoint(cam, p) {
  const c = toCam(cam, p);
  if (c[2] < NEAR) return null;
  return { x: cam.cx + (c[0] / c[2]) * cam.f, y: cam.cy - (c[1] / c[2]) * cam.f, s: cam.f / c[2], z: c[2] };
}
export function path2d(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
export function fill3(ctx, cam, pts3, color) {
  const p = projPoly(cam, pts3);
  if (!p) return null;
  path2d(ctx, p); ctx.fillStyle = color; ctx.fill();
  // feine Naht gegen Blitzer zwischen Flaechen
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke();
  return p;
}
export function poly(ctx, pts, color) { path2d(ctx, pts); ctx.fillStyle = color; ctx.fill(); }
export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
export function capsule(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// ---------- Overlays ----------
export function drawBadge(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,12,0.82)';
  rrect(ctx, 62, 180, 306, 62, 8); ctx.fill();
  ctx.font = '700 31px "Space Mono"';
  ctx.fillStyle = '#ff4136';
  ctx.textBaseline = 'middle';
  try { ctx.letterSpacing = '7px'; } catch (e) { /* aeltere Browser */ }
  ctx.fillText('FULL STORY', 84, 212);
  ctx.restore();
}
export function drawVignette(ctx, strength = 0.72) {
  const g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.22, W / 2, H * 0.5, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// Untertitel: 1-3 Woerter, Anton, weiss mit schwarzer Kontur, ein rotes Wort (*WORT*).
export function drawSubtitle(ctx, chunk, age) {
  if (!chunk) return;
  const words = chunk.split(' ');
  const size = 96;
  ctx.save();
  ctx.font = `400 ${size}px "Anton"`;
  ctx.textBaseline = 'alphabetic';
  const gap = size * 0.24;
  const parts = words.map((w) => {
    const red = w.includes('*');
    const txt = w.replace(/\*/g, '');
    return { txt, red, w: ctx.measureText(txt).width };
  });
  const total = parts.reduce((a, p) => a + p.w, 0) + gap * (parts.length - 1);
  const pop = 0.86 + 0.14 * easeOut(age / 0.09);
  const cx = W / 2, cy = H * 0.79;
  ctx.translate(cx, cy); ctx.scale(pop, pop);
  // weicher dunkler Schatten-Balken hinter dem Text
  ctx.save();
  ctx.filter = 'blur(18px)';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(-total / 2 - 50, -size * 0.95, total + 100, size * 1.15);
  ctx.restore();
  let x = -total / 2;
  for (const p of parts) {
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = '#000';
    ctx.strokeText(p.txt, x, 0);
    ctx.fillStyle = p.red ? '#ff3b2a' : '#fff';
    ctx.fillText(p.txt, x, 0);
    x += p.w + gap;
  }
  ctx.restore();
}
