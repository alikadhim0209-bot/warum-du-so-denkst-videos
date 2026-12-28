// 2D-Figuren-Rig (Skia-Canvas). Einheiten: Ursprung = Boden zwischen den Füßen, y nach oben negativ.
// Alles ist eine reine Funktion der Parameter, damit jedes Bild einzeln gerendert werden kann.
const INK = '#2a1468';
const LW = 9;

// ---------- Farben / Licht ----------
const Look = { freeze: 0, amb: null, strich: 1 }; // strich: Faktor fuer Umrisse (Version 2, 1 = wie bisher); amb: [r,g,b] 0..1 Multiplikator
const cache = new Map();
function parse(c) {
  if (c[0] === '#') {
    if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), c.length === 9 ? parseInt(c.slice(7, 9), 16) / 255 : 1];
  }
  const m = c.match(/[\d.]+/g).map(Number);
  return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]];
}
function col(c) {
  if (typeof c !== 'string') return c;
  const f = Math.round(Look.freeze * 16) / 16, a = Look.amb;
  if (!f && !a) return c;
  const key = c + '|' + f + '|' + (a ? a.join() : '');
  let r = cache.get(key);
  if (r) return r;
  let [R, G, B, A] = parse(c);
  if (a) { R *= a[0]; G *= a[1]; B *= a[2]; }
  if (f) {
    const l = 0.3 * R + 0.55 * G + 0.15 * B;
    const tr = l * 0.68 + 44, tg = l * 0.78 + 60, tb = l * 0.84 + 88;
    R += (tr * 0.9 + R * 0.1 - R) * f; G += (tg * 0.9 + G * 0.1 - G) * f; B += (tb * 0.9 + B * 0.1 - B) * f;
  }
  const q = v => Math.max(0, Math.min(255, Math.round(v)));
  r = `rgba(${q(R)},${q(G)},${q(B)},${A})`;
  cache.set(key, r);
  return r;
}
function shade(c, k) { // k<0 dunkler, k>0 heller
  const [r, g, b, a] = parse(c);
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgba(${f(r)},${f(g)},${f(b)},${a})`;
}

// ---------- Grundformen ----------
function shape(ctx, path, fill, o = {}) {
  const lw = o.lw === undefined ? LW : o.lw;
  ctx.beginPath(); path(ctx);
  ctx.fillStyle = col(fill); ctx.fill();
  if (o.sh !== false) {
    const w = o.shW || 34;
    ctx.save(); ctx.clip();
    ctx.lineJoin = 'round';
    ctx.translate(w * 0.36, -w * 0.36);
    ctx.beginPath(); path(ctx);
    ctx.strokeStyle = col(o.shC || 'rgba(52,16,130,0.20)'); ctx.lineWidth = w; ctx.stroke();
    if (o.hi !== false) {
      ctx.translate(-w * 0.72, w * 0.72);
      ctx.beginPath(); path(ctx);
      ctx.strokeStyle = col('rgba(255,255,255,0.22)'); ctx.lineWidth = w * 0.62; ctx.stroke();
    }
    ctx.restore();
  }
  if (lw) {
    ctx.beginPath(); path(ctx);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = col(o.ink || INK); ctx.lineWidth = lw * Look.strich; ctx.stroke();
  }
}
function line(ctx, pts, w, c = INK) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
  else for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col(c); ctx.lineWidth = Look.strich === 1 ? w : c !== INK ? (w <= 5 ? w * (.4 + .6 * Look.strich) : w) : w >= 13 ? w * (.5 + .5 * Look.strich) : w * Look.strich; ctx.stroke();
}
const rr = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
const ell = (x, y, a, b, rot = 0) => c => { c.ellipse(x, y, a, b === undefined ? a : b, rot, 0, 7); };
const poly = pts => c => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
function smooth(pts, closed = true) { // weiche Kurve durch Punkte
  return c => {
    const n = pts.length, g = i => pts[(i + n) % n];
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = closed ? g(i - 1) : pts[Math.max(0, i - 1)], p1 = g(i), p2 = g(i + 1), p3 = closed ? g(i + 2) : pts[Math.min(n - 1, i + 2)];
      c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    if (closed) c.closePath();
  };
}
function tube(ctx, a, k, b, w, c, o = {}) { // Gliedmaße: a -> Knick k -> b
  const lw = o.lw || LW;
  const p = () => {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]);
    const m1 = [(a[0] + k[0] * 1.6) / 2.6, (a[1] + k[1] * 1.6) / 2.6], m2 = [(b[0] + k[0] * 1.6) / 2.6, (b[1] + k[1] * 1.6) / 2.6];
    ctx.lineTo(m1[0], m1[1]); ctx.quadraticCurveTo(k[0], k[1], m2[0], m2[1]); ctx.lineTo(b[0], b[1]);
  };
  ctx.lineCap = o.cap || 'round'; ctx.lineJoin = 'round';
  p(); ctx.strokeStyle = col(INK); ctx.lineWidth = w + lw * 2 * Look.strich - 1; ctx.stroke();
  p(); ctx.strokeStyle = col(c); ctx.lineWidth = w; ctx.stroke();
  ctx.save(); ctx.translate(-w * 0.27, w * 0.05); p(); ctx.strokeStyle = col('rgba(52,16,130,0.20)'); ctx.lineWidth = w * 0.42; ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(w * 0.22, -w * 0.1); p(); ctx.strokeStyle = col('rgba(255,255,255,0.20)'); ctx.lineWidth = w * 0.22; ctx.stroke(); ctx.restore();
}
function ik(a, b, l1, l2, dir) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.001;
  const max = (l1 + l2) * 0.999;
  if (d > max) { b = [a[0] + dx / d * max, a[1] + dy / d * max]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = max; }
  const min = Math.abs(l1 - l2) + 4;
  const dd = Math.max(d, min);
  const x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return { k: [a[0] + dx / d * x - dy / d * h * dir, a[1] + dy / d * x + dx / d * h * dir], b };
}

// ---------- Körpermaße ----------
const BUILDS = {
  baby:    { hr: 128, tw: 118, th: 96,  leg: 44,  arm: [44, 42],  aw: 40, lw: 44, h: 0.75 },
  toddler: { hr: 132, tw: 112, th: 104, leg: 66,  arm: [54, 50],  aw: 42, lw: 46, h: 0.95 },
  kid:     { hr: 140, tw: 126, th: 138, leg: 112, arm: [70, 66],  aw: 48, lw: 52, h: 1.25 },
  teen:    { hr: 148, tw: 146, th: 182, leg: 168, arm: [92, 86],  aw: 54, lw: 60, h: 1.6 },
  adult:   { hr: 146, tw: 168, th: 226, leg: 222, arm: [114, 106], aw: 58, lw: 64, h: 1.85 },
  woman:   { hr: 144, tw: 142, th: 206, leg: 214, arm: [104, 98], aw: 48, lw: 54, h: 1.78 },
  old:     { hr: 142, tw: 162, th: 196, leg: 180, arm: [104, 98], aw: 54, lw: 60, h: 1.68 },
  big:     { hr: 150, tw: 270, th: 262, leg: 206, arm: [134, 122], aw: 92, lw: 86, h: 1.95 },
  fat:     { hr: 148, tw: 262, th: 222, leg: 168, arm: [110, 102], aw: 70, lw: 74, h: 1.75 },
};
const unitsTall = b => b.leg + b.th + b.hr * 1.86;

// ---------- Posen ----------
// Arme: [außen(+)/innen(-), unten(+), Hand, Winkelversatz, z]  in Armlängen ab Schulter
const ARMS = {
  down:    { L: [.24, .95, 'relax'], R: [.24, .95, 'relax'] },
  hips:    { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [-.02, .74, 'fist', 0, 'mid', 1] },
  hipL:    { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.24, .95, 'relax'] },
  up:      { L: [.5, -.86, 'open'], R: [.5, -.86, 'open'] },
  cheer:   { L: [.42, -.9, 'fist'], R: [.42, -.9, 'fist'], wob: .12, wf: 9 },
  wave:    { L: [.24, .95, 'relax'], R: [.86, -.42, 'open'], wobR: .16, wf: 11 },
  point:   { L: [.24, .95, 'relax'], R: [.98, -.02, 'point'] },
  pointL:  { R: [.24, .95, 'relax'], L: [.98, -.02, 'point'] },
  pointup: { L: [.24, .95, 'relax'], R: [.42, -.72, 'pointup'] },
  crossed: { L: [-.62, .46, 'fist', 0, 'front'], R: [-.58, .56, 'fist', 0, 'front'] },
  think:   { L: [-.5, .6, 'fist', 0, 'front'], R: [-.5, -.02, 'fist', 0, 'front'] },
  shrug:   { L: [.92, .18, 'palm'], R: [.92, .18, 'palm'] },
  front:   { L: [-.3, .66, 'grip', 0, 'front'], R: [-.3, .66, 'grip', 0, 'front'] },
  carry:   { L: [.02, .5, 'grip', 0, 'front'], R: [.02, .5, 'grip', 0, 'front'] },
  overhead:{ L: [.46, -.93, 'open'], R: [.46, -.93, 'open'] },
  phone:   { L: [.24, .95, 'relax'], R: [-.34, .3, 'grip', 0, 'front'] },
  call:    { L: [.24, .95, 'relax'], R: [.18, -.42, 'grip', 0, 'front'] },
  mouth:   { L: [.24, .95, 'relax'], R: [-.52, -.3, 'open', 0, 'front'] },
  face:    { L: [-.42, -.62, 'open', 0, 'front'], R: [-.42, -.62, 'open', 0, 'front'] },
  cheeks:  { L: [.12, -.56, 'open', 0, 'front'], R: [.12, -.56, 'open', 0, 'front'] },
  palm:    { L: [.24, .95, 'relax'], R: [-.5, -.86, 'open', 0, 'front'] },
  scratch: { L: [.24, .95, 'relax'], R: [.34, -.98, 'fist', 0, 'front'], wobR: .05, wf: 14 },
  balance: { L: [1, -.06, 'open'], R: [1, -.06, 'open'], wob: .13, wf: 5, anti: 1 },
  reach:   { L: [.3, .9, 'relax'], R: [1, .12, 'open'] },
  reachL:  { R: [.3, .9, 'relax'], L: [1, .12, 'open'] },
  reach2:  { L: [-.9, .1, 'open', 0, 'front'], R: [1, .12, 'open'] },
  behind:  { L: [.02, .74, 'fist', 0, 'back', 1], R: [.02, .74, 'fist', 0, 'back', 1] },
  thumb:   { L: [.24, .95, 'relax'], R: [.6, .3, 'thumb', 0, 'front'] },
  peace:   { L: [.24, .95, 'relax'], R: [.62, -.42, 'peace', 0, 'front'] },
  run:     { L: [.05, .62, 'fist'], R: [.05, .62, 'fist'], swing: .55 },
  walk:    { L: [.12, .92, 'relax'], R: [.12, .92, 'relax'], swing: .34 },
  crutch:  { L: [.42, .74, 'fist', 0, 'front'], R: [.42, .74, 'fist', 0, 'front'] },
  eat:     { L: [-.3, .62, 'grip', 0, 'front'], R: [-.4, -.02, 'grip', 0, 'front'], wobR: .08, wf: 6 },
  hug:     { L: [-.85, .35, 'open', 0, 'front'], R: [-.8, .5, 'open', 0, 'front'] },
  lap:     { L: [-.2, .8, 'relax', 0, 'front'], R: [-.2, .8, 'relax', 0, 'front'] },
  armrest: { L: [.3, .7, 'relax', 0, 'front'], R: [.3, .7, 'relax', 0, 'front'] },
  salute:  { L: [.24, .95, 'relax'], R: [.3, -.62, 'open', 0, 'front'] },
  zen:     { L: [-.42, .3, 'open', 0, 'front'], R: [-.42, .3, 'open', 0, 'front'] },
};

// ---------- Gesicht ----------
// eyes, brows [hoch(+), Winkel(+ = traurig, - = wütend)], mouth
const EMO = {
  neutral:   { eyes: 'half', brow: [0, 0], mouth: 'flat' },
  deadpan:   { eyes: 'half', brow: [-2, 0], mouth: 'flat', lid: .15 },
  smug:      { eyes: 'half', brow: [4, 0, 12], mouth: 'smirk' },
  smile:     { eyes: 'half', brow: [6, 3], mouth: 'smile' },
  happy:     { eyes: 'open', brow: [14, 6], mouth: 'smile' },
  joy:       { eyes: 'happy', brow: [16, 6], mouth: 'grin', blush: 1 },
  laugh:     { eyes: 'happy', brow: [18, 8], mouth: 'laugh', blush: 1 },
  curious:   { eyes: 'open', brow: [12, 4, 12], mouth: 'small' },
  surprised: { eyes: 'open', brow: [24, 6], mouth: 'o' },
  shocked:   { eyes: 'wide', brow: [30, 12], mouth: 'O' },
  scared:    { eyes: 'wide', brow: [24, 26], mouth: 'wavy', sweat: 1 },
  worried:   { eyes: 'open', brow: [12, 24], mouth: 'frown' },
  sad:       { eyes: 'half', brow: [8, 28], mouth: 'frown' },
  cry:       { eyes: 'closed', brow: [8, 30], mouth: 'cry', tears: 1 },
  touched:   { eyes: 'shine', brow: [14, 20], mouth: 'smile', blush: .6 },
  tearsmile: { eyes: 'shine', brow: [14, 22], mouth: 'smile', tears: .6, blush: .6 },
  angry:     { eyes: 'half', brow: [-8, -26], mouth: 'frown' },
  furious:   { eyes: 'wide', brow: [-10, -32], mouth: 'teeth', red: 1 },
  determined:{ eyes: 'open', brow: [-6, -20], mouth: 'flat' },
  strain:    { eyes: 'squint', brow: [-4, -18], mouth: 'teeth', sweat: 1, red: .5 },
  tired:     { eyes: 'half', brow: [-2, 14], mouth: 'flat', lid: .35, bags: 1 },
  sleep:     { eyes: 'closed', brow: [0, 4], mouth: 'small' },
  calm:      { eyes: 'closed', brow: [4, 4], mouth: 'smile' },
  confused:  { eyes: 'open', brow: [8, 0, 20], mouth: 'crooked' },
  awkward:   { eyes: 'half', brow: [10, 16], mouth: 'crooked', sweat: 1 },
  annoyed:   { eyes: 'half', brow: [-6, -8], mouth: 'crooked', lid: .15 },
  love:      { eyes: 'heart', brow: [16, 8], mouth: 'smile', blush: 1 },
  star:      { eyes: 'star', brow: [16, 6], mouth: 'grin', blush: .5 },
  dizzy:     { eyes: 'spiral', brow: [8, 16], mouth: 'wavy' },
  ko:        { eyes: 'x', brow: [4, 10], mouth: 'crooked' },
  think:     { eyes: 'half', brow: [6, 0, 14], mouth: 'crooked' },
  proud:     { eyes: 'closed', brow: [10, 0], mouth: 'smirk' },
};

function eye(ctx, type, x, y, w, look, o, t) {
  const E = '#2a1070';
  const sx = o.far ? .86 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(sx * w, w);
  const lash = o.lash;
  const lashes = (yy) => { if (!lash) return; const d = o.side; line(ctx, [[d * 26, yy], [d * 36, yy - 4], [d * 42, yy - 13]], 6); line(ctx, [[d * 22, yy - 3], [d * 29, yy - 9], [d * 33, yy - 19]], 5); };
  const blink = o.blink || 0;
  if (blink > .6 && !['closed', 'happy', 'x', 'squint', 'spiral'].includes(type)) type = 'closed';
  const px = look[0] * 9, py = look[1] * 8;
  const ball = (x, y, q) => { ctx.beginPath(); ctx.arc(x, y, q, 0, 7); ctx.fillStyle = col(o.iris || '#7a4a2b'); ctx.fill(); ctx.strokeStyle = col(shade(o.iris || '#7a4a2b', -.45)); ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, q * .52, 0, 7); ctx.fillStyle = col('#1c0f3a'); ctx.fill(); ctx.beginPath(); ctx.arc(x + q * .34, y - q * .38, q * .27, 0, 7); ctx.fillStyle = col('#ffffff'); ctx.fill(); };
  const under = () => { const k = o.bags === true ? 1 : o.bags; if (!k) return; ctx.beginPath(); ctx.moveTo(-31, 24); ctx.quadraticCurveTo(0, 62, 31, 24); ctx.quadraticCurveTo(0, 40, -31, 24); ctx.fillStyle = col(`rgba(110,50,140,${.30 * k})`); ctx.fill(); line(ctx, [[-28, 33], [0, 51], [28, 33]], 5, `rgba(90,35,110,${.6 * k})`); if (k > .8) line(ctx, [[-18, 48], [0, 58], [18, 48]], 4, `rgba(90,35,110,${.38 * k})`); };
  switch (type) {
    case 'half': {
      const lid = -7 + (o.lid || 0) * 22 + blink * 16, ry = 27;
      ctx.save(); ctx.beginPath(); ctx.rect(-60, lid, 120, 80); ctx.clip();
      ctx.beginPath(); ctx.ellipse(0, 2, 34, ry, 0, 0, 7); ctx.fillStyle = col('#ffffff'); ctx.fill();
      ball(px * 1.3, 4 + py * .5, 18);
      ctx.beginPath(); ctx.ellipse(0, 2, 34, ry, 0, 0, 7); ctx.strokeStyle = col(INK); ctx.lineWidth = 6 * Look.strich; ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(-60, -80, 120, 80 + lid); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, 0, 36, 30, 0, 0, 7); ctx.fillStyle = col(o.lidC); ctx.fill(); ctx.restore();
      line(ctx, [[-37, lid + 1], [0, lid - 3], [37, lid + 1]], 9); lashes(lid); under();
      break;
    }
    case 'open': case 'shine': {
      const wob = type === 'shine' ? Math.sin(t * 9) * 1.5 : 0, h = 34 * (1 - blink * .8);
      ctx.beginPath(); ctx.ellipse(0, 0, 34, h, 0, 0, 7); ctx.fillStyle = col('#ffffff'); ctx.fill();
      ctx.save(); ctx.clip(); ball(px * 1.3, py, 21); if (type === 'shine') { ctx.fillStyle = col('#ffffff'); ctx.beginPath(); ctx.ellipse(px + 8 + wob, py - 10, 9, 10, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(px - 9 - wob, py + 11, 6, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = col('rgba(140,210,255,.55)'); ctx.beginPath(); ctx.ellipse(0, h + 4, 34, 17, 0, 0, 7); ctx.fill(); } ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 0, 34, h, 0, 0, 7); ctx.strokeStyle = col(INK); ctx.lineWidth = 6 * Look.strich; ctx.stroke();
      line(ctx, [[-34, -h * .45], [0, -h * 1.42], [34, -h * .45]], 9); lashes(-h + 8); under();
      break;
    }
    case 'wide': {
      shape(ctx, ell(0, 0, 39, 41), '#ffffff', { lw: 7, sh: false });
      ctx.beginPath(); ctx.ellipse(px * 1.4, py * 1.4, 11, 12, 0, 0, 7); ctx.fillStyle = col(E); ctx.fill();
      ctx.beginPath(); ctx.ellipse(px * 1.4 + 3, py * 1.4 - 4, 3.6, 3.6, 0, 0, 7); ctx.fillStyle = col('#fff'); ctx.fill();
      break;
    }
    case 'closed': line(ctx, [[-28, 2], [0, 18], [28, 2]], 9); lashes(2); break;
    case 'happy': line(ctx, [[-28, 12], [0, -24], [28, 12]], 10); break;
    case 'squint': { const d = o.side; line(ctx, [[-d * -24, -16], [-d * 14, 0], [-d * -24, 16]].map(p => p), 9); break; }
    case 'x': line(ctx, [[-19, -19], [19, 19]], 10); line(ctx, [[19, -19], [-19, 19]], 10); break;
    case 'heart': shape(ctx, c => { c.moveTo(0, 32); c.bezierCurveTo(-62, -8, -32, -48, 0, -20); c.bezierCurveTo(32, -48, 62, -8, 0, 32); }, '#ff3d6e', { lw: 7, shW: 14 }); break;
    case 'star': { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 16 : 36, a = -Math.PI / 2 + i * Math.PI / 5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } shape(ctx, poly(p), '#ffd23e', { lw: 7, shW: 12 }); break; }
    case 'spiral': { ctx.beginPath(); for (let i = 0; i < 60; i++) { const a = i * .28 + t * 6, r = i * .55; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } ctx.strokeStyle = col(E); ctx.lineWidth = 6; ctx.stroke(); break; }
  }
  ctx.restore();
}

function mouth(ctx, type, x, y, talk, t) {
  ctx.save(); ctx.translate(x, y);
  if (talk > .06) {
    const h = 8 + talk * 40, w = 25 + talk * 12;
    const smiley = ['smile', 'grin', 'laugh', 'smirk'].includes(type), sad = ['frown', 'cry', 'wavy'].includes(type);
    const p = c => {
      if (smiley) { c.moveTo(-w, -4); c.quadraticCurveTo(0, 4, w, -4); c.quadraticCurveTo(w * .8, h * 1.15, 0, h * 1.15); c.quadraticCurveTo(-w * .8, h * 1.15, -w, -4); }
      else if (sad) { c.moveTo(-w, h * .8); c.quadraticCurveTo(-w * .7, -h * .3, 0, -h * .3); c.quadraticCurveTo(w * .7, -h * .3, w, h * .8); c.quadraticCurveTo(0, h * .55, -w, h * .8); }
      else c.ellipse(0, h * .3, w * .8, h * .62, 0, 0, 7);
    };
    shape(ctx, p, '#6d1036', { lw: 7, sh: false });
    ctx.save(); ctx.beginPath(); p(ctx); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0, h * (sad ? .72 : .98), w * .6, h * .4, 0, 0, 7); ctx.fillStyle = col('#ff6f91'); ctx.fill();
    ctx.restore();
    ctx.restore(); return;
  }
  switch (type) {
    case 'flat': line(ctx, [[-19, 4], [19, 4]], 9); break;
    case 'small': line(ctx, [[-10, 2], [0, 7], [10, 2]], 8); break;
    case 'smile': line(ctx, [[-28, -4], [0, 22], [28, -4]], 9); break;
    case 'smirk': line(ctx, [[-22, 8], [6, 16], [30, -8]], 9); break;
    case 'crooked': line(ctx, [[-20, 0], [0, 12], [20, 8]], 9); break;
    case 'frown': line(ctx, [[-24, 14], [0, -10], [24, 14]], 9); break;
    case 'o': shape(ctx, ell(0, 6, 13, 16), '#6d1036', { lw: 7, sh: false }); break;
    case 'O': shape(ctx, ell(0, 14, 25, 34), '#6d1036', { lw: 8, sh: false }); ctx.beginPath(); ctx.ellipse(0, 34, 16, 11, 0, 0, 7); ctx.fillStyle = col('#ff6f91'); ctx.fill(); break;
    case 'wavy': { ctx.beginPath(); for (let i = 0; i <= 24; i++) ctx[i ? 'lineTo' : 'moveTo'](-30 + i * 2.5, 6 + Math.sin(i * .9 + t * 14) * 5); ctx.strokeStyle = col(INK); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke(); break; }
    case 'teeth': shape(ctx, rr(-34, -8, 68, 30, 13), '#ffffff', { lw: 8, sh: false }); line(ctx, [[-30, 7], [30, 7]], 5); [-12, 12].forEach(q => line(ctx, [[q, -5], [q, 19]], 5)); break;
    case 'grin': case 'laugh': {
      const g = type === 'laugh' ? 40 + Math.abs(Math.sin(t * 12)) * 12 : 30;
      const p = c => { c.moveTo(-38, -8); c.quadraticCurveTo(0, 4, 38, -8); c.quadraticCurveTo(32, g, 0, g); c.quadraticCurveTo(-32, g, -38, -8); };
      shape(ctx, p, '#6d1036', { lw: 8, sh: false });
      ctx.save(); ctx.beginPath(); p(ctx); ctx.clip();
      ctx.fillStyle = col('#ffffff'); ctx.fillRect(-40, -12, 80, 17);
      ctx.beginPath(); ctx.ellipse(0, g, 22, 14, 0, 0, 7); ctx.fillStyle = col('#ff6f91'); ctx.fill(); ctx.restore(); break;
    }
    case 'cry': { const p = c => { c.moveTo(-34, 30); c.quadraticCurveTo(-26, -14, 0, -14); c.quadraticCurveTo(26, -14, 34, 30); c.quadraticCurveTo(0, 18, -34, 30); }; shape(ctx, p, '#6d1036', { lw: 8, sh: false }); break; }
  }
  ctx.restore();
}

function face(ctx, sp, st, t) {
  const e = Object.assign({}, EMO[st.emo] || EMO.neutral, st.faceO || {});
  const yaw = st.yaw, fx = yaw * 58, sp2 = 54 * (1 - .16 * Math.abs(yaw)), ey = 2 + st.pitch * 26;
  const old = sp.old, es = sp.eyeS || (sp.kidEyes ? 1.12 : 1);
  if (e.red) { ctx.beginPath(); ctx.ellipse(fx, 30, 120, 90, 0, 0, 7); ctx.fillStyle = col(`rgba(255,60,60,${.18 * e.red})`); ctx.fill(); }
  const bl = Math.max(e.blush || 0, sp.blush || 0);
  if (bl) for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + d * sp2 * 1.42, ey + 42, 21, 13, 0, 0, 7); ctx.fillStyle = col(`rgba(255,110,150,${.42 * bl})`); ctx.fill(); }
  // Zwinkern: deterministisch je Figur
  const seed = (sp.seed || 1) * 1.7, bt = (t + seed) % (3.1 + (sp.seed || 1) % 1.9), blink = bt < .16 && !st.noblink ? Math.sin(bt / .16 * Math.PI) : 0;
  for (const d of [-1, 1]) {
    const far = d * yaw < -.3;
    eye(ctx, e.eyes, fx + d * sp2, ey, es, st.look, { side: d, far, lash: sp.lash, iris: sp.iris, lidC: shade(sp.skin || '#f3c6a0', -.13), blink: st.freezeFace ? 0 : blink, lid: e.lid, bags: Math.max(e.bags ? 1 : 0, sp.bags === true ? 1 : sp.bags || 0) }, t);
    const ex = d === 1 && e.brow[2] ? e.brow[2] : 0;
    const by = ey - 46 * es - e.brow[0] - ex - (e.eyes === 'wide' ? 12 : 0), a = e.brow[1] * d * -1;
    ctx.save(); ctx.translate(fx + d * sp2, by); ctx.rotate(-a * Math.PI / 180);
    const bc = sp.browC || INK, bw = sp.browW || 11;
    line(ctx, [[-27, 3], [0, -5 - ex * .3], [27, 3]], bw, bc);
    ctx.restore();
  }
  const wr = sp.wrinkles || (old ? 1 : 0), WC = a => `rgba(90,30,60,${a})`;
  if (wr) {
    for (const d of [-1, 1]) { for (const [a, b] of [[4, -6], [13, 4], [22, 16]].slice(0, wr > .7 ? 3 : 2)) line(ctx, [[fx + d * (sp2 + 41), ey + a], [fx + d * (sp2 + 58), ey + b]], 4.5, WC(.5)); line(ctx, [[fx + d * 27, ey + 38], [fx + d * 50, ey + 58], [fx + d * 53, ey + 84]], 5, WC(.5)); }
    if (!sp.noForehead) for (let i = 0; i < (wr > .7 ? 3 : 2); i++) line(ctx, [[fx - 46 + i * 5, ey - 86 - i * 13], [fx, ey - 93 - i * 13 + (i % 2) * 5], [fx + 46 - i * 5, ey - 86 - i * 13]], 4.5, WC(.42));
  }
  if (sp.stubble && !sp.beard) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 146, 0, 7); ctx.clip(); ctx.beginPath(); ctx.moveTo(-150, 24); ctx.quadraticCurveTo(fx - 70, 34, fx - 46, 52); ctx.quadraticCurveTo(fx, 26, fx + 46, 52); ctx.quadraticCurveTo(fx + 70, 34, 150, 24); ctx.lineTo(150, 160); ctx.lineTo(-150, 160); ctx.closePath(); ctx.fillStyle = col(sp.stubbleC || 'rgba(50,30,70,.17)'); ctx.fill(); ctx.clip(); ctx.fillStyle = col('rgba(40,20,60,.42)'); for (let i = 0; i < 70; i++) { const a = (i * 61) % 280 - 140, b = 44 + (i * 37) % 100; ctx.fillRect(a, b, 4, 4); } ctx.restore(); }
  // Nase: knopf (Standard), rund, lang, haken, breit
  const nt = sp.nose === undefined ? 'knopf' : sp.nose, nx = fx * 1.16 + yaw * 10, ny = ey + 34, nd = yaw < -.05 ? -1 : 1, nc = (() => { const [a, b, c] = parse(sp.skin || '#f3c6a0'); return `rgb(${Math.round(a * .97)},${Math.round(b * .84)},${Math.round(c * .80)})`; })();
  const N = { knopf: k => k.ellipse(nx, ny, 15, 12, 0, 0, 7), rund: k => k.ellipse(nx, ny, 24, 21, 0, 0, 7), breit: smooth([[nx - 32, ny + 4], [nx - 15, ny - 14], [nx, ny - 20], [nx + 15, ny - 14], [nx + 32, ny + 4], [nx + 14, ny + 15], [nx, ny + 17], [nx - 14, ny + 15]]), lang: smooth([[nx - 11 * nd, ny - 30], [nx + 5 * nd, ny - 24], [nx + 25 * nd, ny + 8], [nx + 17 * nd, ny + 22], [nx - 14 * nd, ny + 16]]), haken: smooth([[nx - 12 * nd, ny - 34], [nx + 13 * nd, ny - 30], [nx + 29 * nd, ny + 2], [nx + 20 * nd, ny + 26], [nx - 14 * nd, ny + 15]]) }[nt];
  if (N) { shape(ctx, N, sp.noseC || nc, { lw: 6.5, shW: 10 }); if (nt === 'rund' || nt === 'breit') { ctx.beginPath(); ctx.ellipse(nx + 6, ny - 8, 6, 4, -.5, 0, 7); ctx.fillStyle = col('rgba(255,255,255,.5)'); ctx.fill(); } }
  if (sp.mole) { ctx.beginPath(); ctx.arc(fx + sp.mole[0], ey + sp.mole[1], 5.5, 0, 7); ctx.fillStyle = col('#5b2f2a'); ctx.fill(); }
  if (sp.plaster) { ctx.save(); ctx.translate(fx + sp.plaster[0], ey + sp.plaster[1]); ctx.rotate(-.4); shape(ctx, rr(-23, -9, 46, 18, 8), '#ffd9a8', { lw: 5, sh: false }); ctx.fillStyle = col('rgba(160,90,50,.45)'); ctx.fillRect(-8, -6, 16, 12); ctx.restore(); }
  if (sp.scar) { line(ctx, [[fx + 58, ey - 72], [fx + 74, ey - 42]], 5, WC(.55)); line(ctx, [[fx + 58, ey - 54], [fx + 74, ey - 60]], 4, WC(.55)); }
  const my = ey + 74 + st.pitch * 6;
  if (sp.lips && st.talk <= .06) { ctx.beginPath(); ctx.ellipse(fx * 1.06, my + 5, 19, 10, 0, 0, 7); ctx.fillStyle = col(sp.lips); ctx.fill(); }
  mouth(ctx, e.mouth, fx * 1.06, my, st.talk, t);
  if (sp.stache) stache(ctx, sp, fx * 1.08, my - 20);
  if (sp.freckles) for (const d of [-1, 1]) for (const [a, b] of [[0, 0], [11, 7], [-10, 8]]) { ctx.beginPath(); ctx.arc(fx + d * sp2 * 1.2 + a, ey + 38 + b, 3, 0, 7); ctx.fillStyle = col('rgba(190,100,60,.7)'); ctx.fill(); }
  if (e.tears) for (const d of [-1, 1]) {
    const ph = (t * 1.1 + (d > 0 ? .4 : 0)) % 1;
    ctx.globalAlpha = (1 - ph * .6); drop(ctx, fx + d * sp2 * 1.15, ey + 30 + ph * 66, .85); ctx.globalAlpha = 1;
  }
  if (e.sweat) { const ph = (t * .7) % 1; drop(ctx, (yaw > 0 ? -1 : 1) * 108 * .92, -66 + ph * 34, 1.1); }
}
function drop(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, c => { c.moveTo(0, -20); c.bezierCurveTo(6, -6, 14, 0, 14, 9); c.arc(0, 9, 14, 0, Math.PI); c.bezierCurveTo(-14, 0, -6, -6, 0, -20); }, '#7fdcff', { lw: 5, shW: 9 });
  ctx.restore();
}
function stache(ctx, sp, x, y) {
  const c = sp.stacheC || sp.hairC;
  if (sp.stache === 'big') shape(ctx, k => { k.moveTo(x, y - 6); k.bezierCurveTo(x + 26, y - 24, x + 56, y - 4, x + 76, y + 14); k.bezierCurveTo(x + 48, y + 22, x + 18, y + 24, x, y + 10); k.bezierCurveTo(x - 18, y + 24, x - 48, y + 22, x - 76, y + 14); k.bezierCurveTo(x - 56, y - 4, x - 26, y - 24, x, y - 6); }, c, { lw: 6, shW: 12 });
  else for (const d of [-1, 1]) shape(ctx, k => { k.moveTo(x, y - 2); k.bezierCurveTo(x + d * 24, y - 12, x + d * 44, y + 14, x + d * 66, y + 2); k.bezierCurveTo(x + d * 78, y - 6, x + d * 74, y - 20, x + d * 64, y - 18); k.bezierCurveTo(x + d * 74, y + 24, x + d * 26, y + 20, x, y + 8); k.closePath(); }, c, { lw: 6, shW: 6 });
}

// ---------- Haare (Kopfradius auf 150 normiert) ----------
function strands(ctx, list, c) { for (const s of list) line(ctx, s, 5, c); }
function cap(fr, r = 157, a0 = .06) { // Haarkappe: oben Kreis, unten Pony-Punkte (rechts -> links)
  return c => {
    c.moveTo(-r * Math.cos(a0), -r * Math.sin(a0));
    c.arc(0, 0, r, Math.PI + a0, -a0);
    fr.forEach(p => p.length === 2 ? c.lineTo(p[0], p[1]) : c.quadraticCurveTo(p[0], p[1], p[2], p[3]));
    c.closePath();
  };
}
const HAIR = {
  none: {},
  tuft: { // Markenzeichen der Hauptfigur: drei Locken oben
    front(ctx, sp, y) {
      const c = sp.hairC;
      shape(ctx, k => { k.moveTo(-34, -140); k.bezierCurveTo(-66, -176, -58, -214, -16, -216); k.bezierCurveTo(-34, -196, -26, -182, -8, -176); k.bezierCurveTo(-14, -214, 14, -244, 52, -236); k.bezierCurveTo(26, -220, 24, -200, 28, -184); k.bezierCurveTo(44, -202, 66, -204, 82, -190); k.bezierCurveTo(60, -184, 46, -168, 40, -139); k.quadraticCurveTo(4, -158, -34, -140); }, c, { shW: 18 });
      strands(ctx, [[[-20, -152], [-34, -178], [-30, -196]], [[10, -156], [2, -186], [18, -214]]], shade(c, -.35));
    }
  },
  wirbel: { // eigene Hauptfigur: wuscheliger Schopf zur Seite, kurze Seiten
    hinten(ctx, sp) { const h = sp.hairC, sk = sp.skin || '#f3c6a0'; for (const d of [-1, 1]) shape(ctx, ell(d * 154, 14, 28, 40, d * .16), sk, { shW: 12 }); shape(ctx, ell(0, 0, 150), sk, { shW: 40 });
    const k = shade(h, -.38), tuft = q => { q.moveTo(-150, -40); q.bezierCurveTo(-186, -96, -158, -166, -112, -168); q.bezierCurveTo(-116, -212, -50, -232, -24, -204); q.bezierCurveTo(4, -246, 76, -238, 80, -206); q.bezierCurveTo(126, -222, 174, -176, 152, -146); q.bezierCurveTo(186, -120, 178, -60, 152, -34); q.bezierCurveTo(140, 4, 112, 26, 96, 6); q.bezierCurveTo(78, 44, 40, 48, 26, 22); q.bezierCurveTo(4, 56, -36, 50, -44, 20); q.bezierCurveTo(-64, 40, -104, 30, -108, -2); q.bezierCurveTo(-134, 10, -150, -14, -150, -40); };
    shape(ctx, smooth([[-154, -40], [0, -150], [154, -40], [150, 40], [122, 86], [70, 104], [0, 98], [-70, 104], [-122, 86], [-150, 40]]), shade(h, -.28), { shW: 24 }); shape(ctx, tuft, h, { shW: 34 });
    for (const l of [[[-4, -104], [30, -122], [36, -88]], [[36, -88], [26, -58], [-8, -72]], [[-64, -172], [-112, -120], [-112, -54]], [[-26, -196], [-68, -140], [-60, -60]], [[84, -196], [128, -140], [120, -62]], [[60, -84], [84, -46], [74, -10]], [[-20, -44], [-14, -14], [-24, 14]]]) line(ctx, l, 8, k); },
    front(ctx, sp, y) { const s = y * 20, c = sp.hairC;
      shape(ctx, k => { k.arc(0, 0, 154, Math.PI + .02, -.02); k.lineTo(138 + s, -44); k.quadraticCurveTo(110 + s, -92, 0 + s, -98); k.quadraticCurveTo(-110 + s, -92, -138 + s, -44); k.closePath(); }, shade(c, -.28), { shW: 16 });
      shape(ctx, k => { k.moveTo(-132, -76); k.bezierCurveTo(-176, -128, -138, -178, -100, -172); k.bezierCurveTo(-108, -214, -44, -232, -20, -204); k.bezierCurveTo(4, -246, 74, -238, 78, -206); k.bezierCurveTo(124, -224, 172, -178, 150, -148); k.bezierCurveTo(186, -128, 168, -82, 142 + s, -72); k.bezierCurveTo(128 + s, -96, 112 + s, -92, 100 + s, -62); k.bezierCurveTo(84 + s, -92, 62 + s, -98, 40 + s, -70); k.bezierCurveTo(22 + s, -102, -6 + s, -108, -30 + s, -82); k.bezierCurveTo(-48 + s, -106, -84 + s, -108, -132, -76); }, c, { shW: 26 });
      strands(ctx, [[[-96, -164], [-56, -150], [-40, -104]], [[-16, -198], [26, -166], [36, -96]], [[80, -200], [104, -152], [98, -88]], [[-60, -202], [-20, -178], [0, -120]], [[134, -146], [138, -118], [126, -92]]], shade(c, -.35)); } },
  short: { front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, cap([[150, -28], [118 + s, -52], [104 + s, -78], [66 + s, -70], [48 + s, -92], [6 + s, -74], [-22 + s, -96], [-58 + s, -72], [-88 + s, -88], [-114 + s, -50], [-150, -28]]), c); strands(ctx, [[[20, -148], [40, -130], [44, -104]], [[-30, -148], [-24, -126], [-26, -106]], [[84, -122], [98, -104], [100, -90]], [[-90, -118], [-94, -106], [-90, -96]]], shade(c, -.35)); } },
  messy: { front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, k => { k.moveTo(-154, -18); k.lineTo(-172, -62); k.lineTo(-146, -72); k.lineTo(-156, -122); k.lineTo(-112, -118); k.lineTo(-104, -170); k.lineTo(-58, -146); k.lineTo(-26, -194); k.lineTo(8, -156); k.lineTo(58, -186); k.lineTo(68, -144); k.lineTo(118, -156); k.lineTo(116, -110); k.lineTo(162, -106); k.lineTo(146, -66); k.lineTo(170, -44); k.lineTo(152, -16); k.lineTo(118 + s, -56); k.lineTo(88 + s, -40); k.lineTo(58 + s, -82); k.lineTo(18 + s, -50); k.lineTo(-14 + s, -88); k.lineTo(-54 + s, -48); k.lineTo(-82 + s, -80); k.lineTo(-118 + s, -40); k.closePath(); }, c); strands(ctx, [[[-20, -168], [-14, -130], [-20, -100]], [[52, -160], [50, -130], [56, -98]], [[-92, -140], [-84, -118], [-84, -96]]], shade(c, -.35)); } },
  side: { front(ctx, sp, y) { const s = y * 20, c = sp.hairC; shape(ctx, cap([[148, -34], [128 + s, -76, 60 + s, -96], [-10 + s, -108, -62 + s, -92], [-104 + s, -70, -148, -24]]), c); strands(ctx, [[[-60, -96], [10, -140], [92, -118]], [[-48, -112], [10, -152], [70, -134]], [[-88, -84], [-104, -104], [-98, -120]]], shade(c, -.35)); } },
  bowl: { front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, cap([[158, 4], [140, 6], [124 + s, -46, 60 + s, -52], [0 + s, -60, -60 + s, -52], [-124 + s, -46, -140, 6], [-158, 4]], 160, 0), c); strands(ctx, [[[0, -156], [4, -110], [0, -64]], [[-60, -142], [-66, -100], [-56, -62]], [[64, -140], [70, -100], [58, -62]], [[112, -104], [120, -70], [116, -44]], [[-112, -104], [-120, -70], [-116, -44]]], shade(c, -.35)); } },
  bald: { back(ctx, sp) { const c = sp.hairC; for (const d of [-1, 1]) shape(ctx, smooth([[d * 128, -76], [d * 172, -62], [d * 180, -8], [d * 164, 38], [d * 130, 44]]), c, { shW: 18 }); }, front(ctx, sp) { line(ctx, [[-14, -150], [-2, -186], [22, -180]], 6, sp.hairC); line(ctx, [[6, -152], [20, -178], [40, -166]], 6, sp.hairC); } },
  oldpart: { back(ctx, sp) { HAIR.bald.back(ctx, sp); }, front(ctx, sp, y) { const s = y * 20, c = sp.hairC; shape(ctx, k => { k.moveTo(-148, -36); k.bezierCurveTo(-146, -112, -92, -168, 0, -170); k.bezierCurveTo(92, -170, 146, -112, 148, -36); k.bezierCurveTo(132 + s, -84, 92 + s, -106, 46 + s, -112); k.bezierCurveTo(-10 + s, -118, -80 + s, -112, -148, -36); }, c, { shW: 22 }); strands(ctx, [[[-96, -98], [-30, -146], [60, -130]], [[-70, -120], [-10, -158], [60, -146]]], shade(c, -.25)); } },
  bob: { back(ctx, sp) { shape(ctx, smooth([[-160, -60], [-176, 40], [-156, 132], [-90, 146], [90, 146], [156, 132], [176, 40], [160, -60], [0, -160]]), sp.hairC); }, front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, cap([[154, 60], [136, 62], [130 + s, -30, 96 + s, -66], [30 + s, -40, -50 + s, -54], [-110 + s, -62, -126 + s, -20], [-136, 62], [-154, 60]], 159, 0), c); strands(ctx, [[[10, -156], [40, -110], [84, -74]], [[-10, -156], [-50, -110], [-60, -64]]], shade(c, -.35)); } },
  long: { back(ctx, sp) { shape(ctx, smooth([[-158, -60], [-182, 60], [-178, 190], [-120, 262], [-40, 236], [40, 236], [120, 262], [178, 190], [182, 60], [158, -60], [0, -162]]), sp.hairC); }, front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, cap([[158, 90], [134, 96], [126 + s, -20, 74 + s, -92], [36 + s, -112, 10 + s, -112], [-70 + s, -92, -124 + s, -10], [-134, 96], [-158, 90]], 159, 0), c); strands(ctx, [[[6, -152], [70, -120], [112, -50]], [[-6, -152], [-78, -112], [-114, -40]], [[142, -20], [146, 20], [144, 66]], [[-142, -20], [-146, 20], [-144, 66]]], shade(c, -.35)); } },
  ponytail: { back(ctx, sp, y, t) { const c = sp.hairC, w = Math.sin(t * 2.2) * 10; shape(ctx, smooth([[96, -128], [178, -160], [226 + w, -88], [230 + w, 30], [196 + w * 1.4, 118], [176 + w, 40], [150, -40]]), c); strands(ctx, [[[150, -120], [196, -70], [204 + w, 40]]], shade(c, -.35)); }, front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, cap([[152, -6], [130 + s, -60, 70 + s, -92], [20 + s, -60, -60 + s, -62], [-116 + s, -56, -152, -6]], 158), c); strands(ctx, [[[-90, -110], [20, -150], [120, -112]], [[-40, -84], [40, -130], [128, -84]]], shade(c, -.35)); shape(ctx, ell(118, -122, 20, 26, .7), sp.tieC || '#ff5d73', { lw: 7, shW: 10 }); } },
  pigtails: { back(ctx, sp, y, t) { const w = Math.sin(t * 2.6) * 8; for (const d of [-1, 1]) shape(ctx, smooth([[d * 136, -76], [d * 196, -70], [d * 226, 10 + w], [d * 206, 92 + w], [d * 172, 70], [d * 154, 0]]), sp.hairC); }, front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, cap([[152, -10], [120 + s, -66, 60 + s, -76], [30 + s, -84, 4 + s, -104], [-24 + s, -84, -60 + s, -76], [-120 + s, -66, -152, -10]], 158), c); strands(ctx, [[[0, -156], [2, -130], [4, -104]], [[60, -144], [80, -110], [72, -82]], [[-60, -144], [-80, -110], [-72, -82]]], shade(c, -.35)); for (const d of [-1, 1]) shape(ctx, ell(d * 148, -66, 17, 21, d * .5), sp.tieC || '#a56bff', { lw: 7, shW: 9 }); } },
  bun: { back(ctx, sp) { shape(ctx, ell(0, -186, 68, 58), sp.hairC); strands(ctx, [[[-36, -196], [0, -218], [38, -190]], [[-30, -172], [4, -196], [30, -168]]], shade(sp.hairC, -.3)); for (const d of [-1, 1]) shape(ctx, smooth([[d * 130, -70], [d * 170, -40], [d * 166, 26], [d * 138, 34]]), sp.hairC, { shW: 16 }); }, front(ctx, sp, y) { const s = y * 22, c = sp.hairC; shape(ctx, cap([[154, -4], [132 + s, -60, 70 + s, -92], [36 + s, -108, 0 + s, -110], [-70 + s, -92, -132 + s, -60], [-154, -4]], 158), c); strands(ctx, [[[0, -112], [6, -130], [0, -154]], [[60, -96], [60, -126], [36, -152]], [[-60, -96], [-60, -126], [-36, -152]]], shade(c, -.3)); } },
  curly: { back(ctx, sp) { shape(ctx, c => { for (let i = 0; i < 15; i++) { const a = Math.PI * .86 + i / 14 * Math.PI * 1.28; const x = Math.cos(a) * 168, y = Math.sin(a) * 162; c.moveTo(x + 44, y); c.arc(x, y, 44, 0, 7); } }, sp.hairC, { sh: false }); }, front(ctx, sp, y) { const s = y * 18, c = sp.hairC; ctx.save(); const blobs = [[-128, -66, 40], [-92, -112, 46], [-40, -134, 48], [18, -138, 48], [74, -120, 46], [118, -76, 42], [-66, -84, 34], [-14, -94, 34], [42, -92, 34], [90, -70, 30]]; shape(ctx, k => blobs.forEach(b => { k.moveTo(b[0] + s + b[2], b[1]); k.arc(b[0] + s, b[1], b[2], 0, 7); }), c, { sh: false, lw: 15 }); ctx.fillStyle = col(c); blobs.forEach(b => { ctx.beginPath(); ctx.arc(b[0] + s, b[1], b[2] - 1, 0, 7); ctx.fill(); }); blobs.forEach((b, i) => { ctx.beginPath(); ctx.arc(b[0] + s, b[1] + 4, b[2] * .55, i, i + 3.6); ctx.strokeStyle = col(shade(c, i % 2 ? -.3 : .22)); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); }); ctx.restore(); } },
  buzz: { front(ctx, sp, y) { shape(ctx, cap([[142, -52], [110 + y * 20, -92, 0 + y * 20, -100], [-110 + y * 20, -92, -142, -52]], 154, .3), sp.hairC, { shW: 18 }); } },
  mohawk: { front(ctx, sp) { shape(ctx, poly([[-44, -136], [-58, -192], [-30, -176], [-22, -230], [6, -186], [30, -232], [34, -180], [62, -196], [46, -136], [0, -146]]), sp.hairC, { shW: 18 }); } },
};

function hat(ctx, sp, y, t) {
  const c = sp.hatC || '#e8453c', s = y * 16;
  switch (sp.hat) {
    case 'cap': shape(ctx, k => { k.moveTo(-154, -52); k.bezierCurveTo(-150, -190, 150, -190, 154, -52); k.closePath(); }, c); { const m = y < -.05 ? -1 : 1, q = Math.abs(s); shape(ctx, smooth([[-20 + q * 4, -74], [90 + q * 5, -76], [176 + q * 5, -44], [150 + q * 4, -26], [40 + q * 3, -40], [-30 + q * 3, -46]].map(p => [p[0] * m, p[1]])), shade(c, -.15), { shW: 16 }); } shape(ctx, ell(0, -158, 12, 8), c, { lw: 6, sh: false }); break;
    case 'beanie': shape(ctx, k => { k.moveTo(-156, -46); k.bezierCurveTo(-160, -206, 160, -206, 156, -46); k.closePath(); }, c); shape(ctx, rr(-164, -78, 328, 48, 20), shade(c, .2), { shW: 16 }); shape(ctx, ell(0, -184, 28), '#ffffff', { shW: 14 }); break;
    case 'police': shape(ctx, k => { k.moveTo(-138, -74); k.lineTo(-172, -140); k.bezierCurveTo(-120, -206, 120, -206, 172, -140); k.lineTo(138, -74); k.closePath(); }, c); shape(ctx, rr(-142, -98, 284, 36, 8), '#1c1c3a', { shW: 12 }); shape(ctx, k => { k.moveTo(-126 + s, -62); k.quadraticCurveTo(s, -84, 126 + s, -62); k.quadraticCurveTo(s * 2, -14, -126 + s, -62); }, '#1c1c3a', { shW: 14 }); shape(ctx, ell(0 + s, -122, 17, 20), '#ffd23e', { lw: 6, shW: 8 }); break;
    case 'helmet': shape(ctx, k => { k.moveTo(-158, -30); k.bezierCurveTo(-172, -218, 172, -218, 158, -30); k.closePath(); }, c); shape(ctx, rr(-18 + s, -178, 36, 140, 14), shade(c, .35), { lw: 6, shW: 12 }); shape(ctx, rr(-172, -50, 344, 28, 14), shade(c, -.12), { shW: 12 }); break;
    case 'fire': shape(ctx, k => { k.moveTo(-150, -44); k.bezierCurveTo(-158, -216, 158, -216, 150, -44); k.closePath(); }, c); shape(ctx, smooth([[-186, -30], [0, -70], [186, -30], [150, -8], [0, -36], [-150, -8]]), shade(c, -.12), { shW: 16 }); shape(ctx, poly([[-24 + s, -132], [s, -146], [24 + s, -132], [18 + s, -90], [s, -76], [-18 + s, -90]]), '#ffd23e', { lw: 6, shW: 10 }); break;
    case 'chef': shape(ctx, smooth([[-110, -80], [-168, -170], [-110, -232], [-40, -216], [0, -250], [50, -216], [116, -230], [166, -168], [110, -80]]), '#ffffff'); shape(ctx, rr(-120, -106, 240, 44, 8), '#ffffff', { shW: 12 }); break;
    case 'straw': shape(ctx, ell(0, -80, 218, 40), c); shape(ctx, k => { k.moveTo(-122, -84); k.bezierCurveTo(-126, -210, 126, -210, 122, -84); k.quadraticCurveTo(0, -60, -122, -84); }, c); line(ctx, [[-121, -96], [0, -70], [121, -96]], 16, '#c0392b'); break;
    case 'flat': shape(ctx, smooth([[-160, -58], [-150, -130], [-60, -176], [60, -172], [150, -120], [168, -62], [60, -84], [-60, -84]]), c); shape(ctx, smooth([[10 + s * 3, -88], [120 + s * 4, -90], [186 + s * 4, -54], [120 + s * 4, -46], [20 + s * 3, -60]]), shade(c, -.18), { shW: 14 }); break;
    case 'party': shape(ctx, poly([[-62, -132], [6, -300], [66, -130]]), c); for (const [a, b] of [[-20, -160], [14, -208], [32, -156]]) { ctx.beginPath(); ctx.arc(a, b, 10, 0, 7); ctx.fillStyle = col('#ffe14d'); ctx.fill(); } shape(ctx, ell(6, -300, 18), '#ffe14d', { lw: 6, shW: 8 }); break;
    case 'nurse': shape(ctx, poly([[-86, -120], [-108, -196], [108, -196], [86, -120], [0, -138]]), '#ffffff', { shW: 18 }); ctx.fillStyle = col('#ff4d5e'); ctx.fillRect(-7, -186, 14, 40); ctx.fillRect(-20, -173, 40, 14); break;
    case 'mask': { const fx = y * 58, m = k => { k.arc(0, 0, 153, 0, 7); k.moveTo(fx + 118, -4); k.ellipse(fx, -4, 118, 50, 0, 0, 7, true); k.moveTo(fx + 40, 66); k.ellipse(fx, 66, 40, 24, 0, 0, 7, true); }; ctx.beginPath(); m(ctx); ctx.fillStyle = col(c); ctx.fill('evenodd'); ctx.beginPath(); m(ctx); ctx.strokeStyle = col(INK); ctx.lineWidth = 9; ctx.stroke(); shape(ctx, ell(0, -166, 26), c, { shW: 12 }); break; }
    case 'crown': shape(ctx, poly([[-92, -120], [-108, -212], [-52, -164], [0, -226], [52, -164], [108, -212], [92, -120], [0, -138]]), '#ffd23e', { shW: 18 }); break;
  }
}
function glasses(ctx, sp, y, pitch) {
  const g = sp.glasses, fx = y * 58, d0 = 54 * (1 - .16 * Math.abs(y)), ey = 2 + pitch * 26, c = sp.glassC || '#e23b3b';
  for (const d of [-1, 1]) {
    const p = g === 'round' ? ell(fx + d * d0, ey, 46, 46) : g === 'sun' ? rr(fx + d * d0 - 45, ey - 30, 90, 56, 20) : rr(fx + d * d0 - 45, ey - 34, 90, 66, 16);
    ctx.beginPath(); p(ctx); ctx.fillStyle = col(g === 'sun' ? '#1d1838' : 'rgba(200,235,255,.22)'); ctx.fill();
    ctx.lineJoin = 'round'; ctx.beginPath(); p(ctx); ctx.strokeStyle = col(INK); ctx.lineWidth = 17; ctx.stroke(); ctx.beginPath(); p(ctx); ctx.strokeStyle = col(c); ctx.lineWidth = 8; ctx.stroke();
    if (g === 'sun') line(ctx, [[fx + d * d0 - 16, ey - 14], [fx + d * d0 + 6, ey - 14]], 6, 'rgba(255,255,255,.6)');
    line(ctx, [[fx + d * (d0 + 48), ey - 6], [d * 146, ey - 12]], 9, INK);
  }
  line(ctx, [[fx - 10, ey - 4], [fx, ey - 12], [fx + 10, ey - 4]], 9, INK);
}

function head(ctx, sp, st, t) { // gezeichnet um (0,0) mit Radius 150
  const H = HAIR[sp.hair || 'none'] || {}, y = st.yaw, skin = sp.skin || '#f3c6a0';
  if (sp.headS) ctx.scale(sp.headS[0], sp.headS[1]);
  const ears = () => { if (sp.ears === 0) return; const e = sp.ears || 1; for (const d of [-1, 1]) { const x = d * (150 + 4 * e) - y * 26, w = 27 * e * (1 - .35 * Math.max(0, d * y)); shape(ctx, ell(x, 14, w, 37 * e, d * .16), skin, { shW: 12, shC: 'rgba(120,30,70,.2)' }); line(ctx, [[x + d * w * .1, -6], [x + d * w * .55, 12], [x - d * w * .05, 28]], 5, 'rgba(90,30,60,.55)'); if (sp.earring) shape(ctx, ell(x + d * 3, 14 + 40 * e, 8), '#ffd23e', { lw: 5, sh: false }); } };
  if (st.back) {
    if (H.hinten) { H.hinten(ctx, sp, 0, t); if (sp.hat) hat(ctx, sp, 0, t); return; }
    shape(ctx, ell(0, 0, 150), sp.hair && !['none', 'tuft', 'bald', 'oldpart'].includes(sp.hair) ? sp.hairC : skin, { shW: 52, shC: 'rgba(90,50,190,.16)' });
    if (H.back) H.back(ctx, sp, 0, t);
    if (sp.hair === 'tuft') H.front(ctx, sp, 0, t);
    if (sp.hair === 'oldpart') shape(ctx, k => { k.moveTo(-150, 20); k.arc(0, 0, 156, Math.PI, 0); k.quadraticCurveTo(0, 70, -150, 20); }, sp.hairC);
    if (sp.hat) hat(ctx, sp, 0, t);
    return;
  }
  if (H.back) H.back(ctx, sp, y, t);
  ears();
  if (sp.beard) shape(ctx, smooth([[-146, 0], [-140, 90], [-80, 166], [0, 192], [80, 166], [140, 90], [146, 0]]), sp.stacheC || sp.hairC);
  shape(ctx, ell(0, 0, 150), skin, { shW: 54, shC: 'rgba(130,40,80,.17)', hi: false });
  if (sp.beard) shape(ctx, k => { k.moveTo(-146, 20); k.bezierCurveTo(-120, 30, -100, 34 + 0, y * 58 - 50, 34); k.quadraticCurveTo(y * 58, 14, y * 58 + 50, 34); k.bezierCurveTo(100, 34, 120, 30, 146, 20); k.bezierCurveTo(146, 90, 90, 172, 0, 176); k.bezierCurveTo(-90, 172, -146, 90, -146, 20); }, sp.stacheC || sp.hairC, { shW: 26 });
  face(ctx, sp, st, t);
  if (H.front) H.front(ctx, sp, y, t);
  if (sp.glasses) glasses(ctx, sp, y, st.pitch);
  if (sp.hat) hat(ctx, sp, y, t);
  if (sp.headset) { line(ctx, [[-150, 0], [0, -330], [150, 0]], 16, INK); for (const d of [-1, 1]) shape(ctx, rr(d * 156 - 20, -36, 40, 74, 16), sp.headset, { shW: 12 }); }
}

// ---------- Hände ----------
function hand(ctx, type, x, y, ang, side, s, skin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2); ctx.scale(side * s, s); // +y = Fingerrichtung
  const F = (x1, y1, x2, y2, w = 19) => { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col(INK); ctx.lineWidth = w + 13 * Look.strich; ctx.stroke(); ctx.strokeStyle = col(skin); ctx.lineWidth = w; ctx.stroke(); };
  const palm = (a = 25, b = 24, yy = 8) => { shape(ctx, ell(0, yy, a, b), skin, { lw: 7, shW: 14, shC: 'rgba(130,40,80,.18)', hi: false }); };
  switch (type) {
    case 'open': F(-20, 14, -30, 44); F(-3, 20, -5, 56); F(14, 16, 22, 48); palm(); F(20, 0, 41, 14, 17); ctx.beginPath(); ctx.ellipse(6, 8, 17, 16, 0, 0, 7); ctx.fillStyle = col(skin); ctx.fill(); break;
    case 'palm': F(-18, 14, -34, 34); F(-6, 20, -16, 50); F(10, 18, 8, 52); palm(); F(20, 2, 40, 20, 17); ctx.beginPath(); ctx.ellipse(6, 8, 17, 16, 0, 0, 7); ctx.fillStyle = col(skin); ctx.fill(); break;
    case 'point': palm(); F(4, 14, 6, 60, 18); F(-14, 18, -9, 22, 20); F(18, 6, 10, 24, 16); break;
    case 'pointup': palm(); F(4, 14, 4, 62, 18); F(-14, 18, -9, 22, 20); F(18, 6, 8, 22, 16); break;
    case 'drei': F(-10, 16, -32, 55, 18); F(0, 16, 0, 62, 18); F(10, 16, 32, 55, 18); palm(); F(18, 6, 4, 22, 16); break;
    case 'peace': F(-8, 16, -20, 58, 18); F(8, 16, 18, 58, 18); palm(); F(18, 6, 4, 22, 16); break;
    case 'thumb': palm(26, 24); F(-14, 20, 12, 22, 19); F(8, 0, 40, -10, 18); break;
    case 'fist': palm(27, 25, 10); for (const q of [-12, 2, 15]) line(ctx, [[q, 20], [q + 1, 32]], 6); F(20, 2, 8, 16, 15); break;
    case 'grip': palm(26, 24, 10); F(-14, 24, 14, 26, 15); F(-15, 12, 13, 14, 15); F(18, 0, 6, 2, 14); break;
    default: F(-12, 16, -14, 36, 18); F(4, 20, 3, 42, 18); palm(24, 24); F(18, 4, 24, 24, 16);
  }
  ctx.restore();
}

function shoe(ctx, x, y, yaw, ang, sp, s, side) {
  const c = sp.shoes || '#ffffff';
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  const d = Math.abs(yaw) > .25 ? Math.sign(yaw) : side * .45;
  ctx.scale(d < 0 ? -1 : 1, 1);
  const L = Math.abs(d) < .6 ? .62 : 1;
  shape(ctx, k => { k.moveTo(-30, -34); k.lineTo(24 * L, -34); k.quadraticCurveTo(38 * L, -18, 66 * L, -12); k.quadraticCurveTo(78 * L, -4, 74 * L, 8); k.lineTo(-32, 8); k.closePath(); }, c, { shW: 16, lw: 8 });
  shape(ctx, rr(-36, 2, 36 + 80 * L, 14, 7), sp.sole || '#ffffff', { lw: 7, sh: false });
  if (sp.shoeC2) line(ctx, [[4 * L, -26], [22 * L, -4]], 8, sp.shoeC2);
  ctx.restore();
}

// ---------- Rumpf ----------
function torso(ctx, sp, B, st, t) { // Ursprung Hüfte, y nach oben negativ
  const w = B.tw / 2, h = B.th, c = sp.top || '#ff8a1f', o = sp.outfit || 'tshirt', y = st.yaw;
  const bw = w * (o === 'dress' || o === 'coat' ? 1.02 : .94), belly = sp.belly || 0;
  const body = k => {
    k.moveTo(-w * .42, -h - 4); k.quadraticCurveTo(-w * .98, -h + 2, -w * 1.02, -h * .74);
    k.bezierCurveTo(-w * (1.02 + belly), -h * .4, -bw * (1.0 + belly), -h * .2, -bw, 10);
    k.quadraticCurveTo(0, 22, bw, 10);
    k.bezierCurveTo(bw * (1.0 + belly), -h * .2, w * (1.02 + belly), -h * .4, w * 1.02, -h * .74);
    k.quadraticCurveTo(w * .98, -h + 2, w * .42, -h - 4); k.closePath();
  };
  if (o === 'dress' || o === 'skirt') {
    const f = (o === 'dress' ? B.leg * .52 : B.leg * .4), sway = Math.sin(t * 2.4 + (sp.seed || 1)) * 5 + (st.legsw || 0) * 10;
    shape(ctx, k => { k.moveTo(-bw * .9, -h * .25); k.quadraticCurveTo(-bw * 1.2, f * .4, -bw * 1.55 + sway, f); k.quadraticCurveTo(sway, f + 20, bw * 1.55 + sway, f); k.quadraticCurveTo(bw * 1.2, f * .4, bw * .9, -h * .25); k.closePath(); }, o === 'dress' ? c : (sp.skirt || '#3554c9'));
  }
  if (o === 'coat') shape(ctx, k => { k.moveTo(-bw, -h * .3); k.lineTo(-bw * 1.16, B.leg * .55); k.quadraticCurveTo(0, B.leg * .62, bw * 1.16, B.leg * .55); k.lineTo(bw, -h * .3); k.closePath(); }, c);
  shape(ctx, body, c);
  ctx.save(); ctx.beginPath(); body(ctx); ctx.clip();
  const cx = y * w * .34;
  if (sp.pattern === 'stripes') for (let i = 0; i < 6; i++) { ctx.fillStyle = col(sp.top2 || '#fff'); ctx.fillRect(-w * 1.5, -h * .86 + i * h * .19, w * 3, h * .085); }
  if (sp.pattern === 'plaid') { for (let i = -4; i < 5; i++) { ctx.fillStyle = col('rgba(255,255,255,.22)'); ctx.fillRect(i * w * .4 - 3, -h * 1.1, 8, h * 1.3); ctx.fillStyle = col('rgba(30,10,60,.2)'); ctx.fillRect(i * w * .4 + 10, -h * 1.1, 14, h * 1.3); } for (let i = 0; i < 6; i++) { ctx.fillStyle = col('rgba(255,255,255,.22)'); ctx.fillRect(-w * 1.5, -h + i * h * .2, w * 3, 7); ctx.fillStyle = col('rgba(30,10,60,.2)'); ctx.fillRect(-w * 1.5, -h + i * h * .2 + 12, w * 3, 12); } }
  if (sp.pattern === 'dots') for (let i = 0; i < 28; i++) { ctx.beginPath(); ctx.arc(((i * 47) % 100 / 100 - .5) * w * 2.2, -h + (i * 31 % 100) / 100 * h * 1.1, 7, 0, 7); ctx.fillStyle = col(sp.top2 || '#fff'); ctx.fill(); }
  if (sp.pattern === 'band') { ctx.fillStyle = col(sp.top2 || '#fff'); ctx.fillRect(-w * 1.5, -h * .52, w * 3, h * .2); }
  if (sp.pattern === 'reflect') { for (const q of [.2, .42]) { ctx.fillStyle = col('#e9f0b8'); ctx.fillRect(-w * 1.5, -h * q, w * 3, 18); } }
  ctx.restore();
  if (!st.back) {
    if (o === 'hoodie') {
      line(ctx, [[-w * .5 + cx, -h * .1], [-w * .42 + cx, -h * .42], [w * .42 + cx, -h * .42], [w * .5 + cx, -h * .1]], 6, shade(c, -.3));
      shape(ctx, smooth([[-w * .8, -h + 12], [-w * .5, -h - 34], [w * .5, -h - 34], [w * .8, -h + 12], [cx + w * .1, -h + 48], [cx - w * .1, -h + 48]]), c, { shW: 24 });
      const sw = Math.sin(t * 2.6) * 4;
      for (const d of [-1, 1]) { line(ctx, [[cx + d * 22, -h + 30], [cx + d * 30 + sw, -h + 66], [cx + d * 25 + sw * 1.6, -h + 96]], 13); line(ctx, [[cx + d * 22, -h + 30], [cx + d * 30 + sw, -h + 66], [cx + d * 25 + sw * 1.6, -h + 96]], 6, sp.cord || '#fff4d6'); }
    } else if (o === 'shirt' || o === 'coat' || o === 'uniform' || o === 'cardigan') {
      if (o === 'cardigan') shape(ctx, poly([[cx - w * .3, -h - 2], [cx + w * .3, -h - 2], [cx + 7, -h * .42], [cx - 7, -h * .42]]), sp.top2 || '#ffffff', { lw: 6, shW: 12 });
      line(ctx, [[cx, o === 'cardigan' ? -h * .42 : -h + 24], [cx, 10]], 6, shade(c, -.35));
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx + 13, -h * .72 + i * h * .2, 5.5, 0, 7); ctx.fillStyle = col(sp.btn || (o === 'uniform' ? '#ffd23e' : '#ffffff')); ctx.fill(); }
      if (o !== 'cardigan') for (const d of [-1, 1]) shape(ctx, poly([[cx, -h + 26], [cx + d * w * .5, -h - 14], [cx + d * w * .62, -h + 20], [cx + d * w * .2, -h + 44]]), sp.collar || shade(c, .25), { lw: 6, shW: 10 });
      if (o === 'uniform') { shape(ctx, poly([[cx + w * .42, -h * .72], [cx + w * .7, -h * .72], [cx + w * .66, -h * .56], [cx + w * .56, -h * .5], [cx + w * .46, -h * .56]]), '#ffd23e', { lw: 5, sh: false }); ctx.fillStyle = col('#1c1c3a'); ctx.fillRect(-bw, -10, bw * 2, 18); }
    } else if (o === 'suit') {
      shape(ctx, poly([[cx - w * .34, -h], [cx + w * .34, -h], [cx, -h * .4]]), '#ffffff', { lw: 6, shW: 10 });
      shape(ctx, poly([[cx - 11, -h + 14], [cx + 11, -h + 14], [cx + 15, -h * .55], [cx, -h * .44], [cx - 15, -h * .55]]), sp.tie || '#e23b3b', { lw: 6, shW: 8 });
      for (const d of [-1, 1]) line(ctx, [[cx + d * w * .36, -h], [cx + d * w * .5, -h * .7], [cx, -h * .38]], 7);
      line(ctx, [[cx, -h * .38], [cx, 10]], 6);
    } else if (o === 'apron') {
      shape(ctx, k => { k.moveTo(cx - w * .5, -h * .82); k.lineTo(cx + w * .5, -h * .82); k.lineTo(cx + w * .82, -h * .4); k.lineTo(cx + w * .82, 34); k.quadraticCurveTo(cx, 54, cx - w * .82, 34); k.lineTo(cx - w * .82, -h * .4); k.closePath(); }, sp.apron || '#ffffff', { shW: 20 });
      for (const d of [-1, 1]) line(ctx, [[cx + d * w * .46, -h * .82], [cx + d * w * .36, -h]], 8, sp.apron || '#fff');
      line(ctx, [[cx - w * .36, -h * .34], [cx - w * .3, -h * .1], [cx + w * .3, -h * .1], [cx + w * .36, -h * .34], [cx - w * .36, -h * .34]], 5, 'rgba(42,20,104,.5)');
    } else if (o === 'track') {
      line(ctx, [[cx, -h + 10], [cx, 10]], 7, '#ffffff'); shape(ctx, rr(cx - w * .42, -h - 18, w * .84, 32, 14), c, { lw: 7, shW: 10 });
      if (sp.whistle) { line(ctx, [[cx - w * .36, -h + 6], [cx, -h * .5], [cx + w * .36, -h + 6]], 5, '#e23b3b'); shape(ctx, ell(cx, -h * .72, 11), '#d9dee8', { lw: 5, sh: false }); }
    } else if (o === 'scarfcoat') {
      line(ctx, [[cx, -h * .6], [cx, 10]], 6, shade(c, -.35)); shape(ctx, rr(cx - w * .62, -h - 24, w * 1.24, 42, 20), sp.scarf || '#e23b3b', { shW: 14 }); shape(ctx, rr(cx + 6, -h + 6, 34, 84, 10), sp.scarf || '#e23b3b', { shW: 12 });
    } else if (o === 'overall') {
      const oc = sp.over || '#3b6fd6'; shape(ctx, k => { k.moveTo(cx - w * .5, -h * .7); k.lineTo(cx + w * .5, -h * .7); k.lineTo(bw, -h * .3); k.lineTo(bw, 12); k.quadraticCurveTo(0, 24, -bw, 12); k.lineTo(-bw, -h * .3); k.closePath(); }, oc, { shW: 22 });
      for (const d of [-1, 1]) { line(ctx, [[cx + d * w * .44, -h * .7], [cx + d * w * .5, -h]], 17); line(ctx, [[cx + d * w * .44, -h * .7], [cx + d * w * .5, -h]], 8, oc); ctx.beginPath(); ctx.arc(cx + d * w * .4, -h * .64, 7, 0, 7); ctx.fillStyle = col('#ffd23e'); ctx.fill(); }
    } else line(ctx, [[cx - w * .36, -h + 2], [cx, -h + 26], [cx + w * .36, -h + 2]], 7, shade(c, -.35));
    if (sp.badge) { ctx.save(); ctx.translate(cx, -h * .46); sp.badge(ctx, { shape, line, col, ell, rr, poly }); ctx.restore(); }
  } else if (o === 'hoodie') shape(ctx, smooth([[-w * .74, -h - 6], [0, -h - 34], [w * .74, -h - 6], [w * .4, -h + 66], [0, -h + 84], [-w * .4, -h + 66]]), c, { shW: 24 });
}

// ---------- Figur ----------
const lerp = (a, b, k) => a + (b - a) * k;
function legPose(name, B, st, t) { // liefert {L:[x,y], R:[x,y], hip, kd, explicit knees}
  const g = B.tw * .27, L = B.leg, yaw = st.yaw, f = st.freq || 1.8, ph = t * f * Math.PI * 2 / 2;
  const dir = Math.abs(yaw) > .25 ? Math.sign(yaw) : 0;
  switch (name) {
    case 'walk': { const A = L * .42; const q = a => [Math.cos(a) * A * (dir || .35), -Math.max(0, Math.sin(a) * (dir >= 0 ? -1 : 1) * 1) * L * .2]; const a = q(ph), b = q(ph + Math.PI); return { L: [a[0] - g * .3, a[1]], R: [b[0] + g * .3, b[1]], hip: -Math.abs(Math.sin(ph)) * L * .03 + L * .05, kd: dir || 1, sw: Math.cos(ph) }; }
    case 'run': { const A = L * .66; const q = a => [Math.cos(a) * A * (dir || .4), -Math.max(0, -Math.sin(a) * (dir >= 0 ? 1 : -1)) * L * .5]; const a = q(ph), b = q(ph + Math.PI); return { L: a, R: b, hip: L * .1 - Math.abs(Math.sin(ph)) * L * .14, kd: dir || 1, sw: Math.cos(ph) }; }
    case 'oneleg': { const w = Math.sin(t * 5) * 4; return { L: [-g * .15, 0], R: [g * 1.5 + w + dir * 20, -L * .46 + w], hip: 0, kd: dir || 0, kdR: 1 }; }
    case 'onelegL': { const w = Math.sin(t * 5) * 4; return { R: [g * .15, 0], L: [-g * 1.5 + w + dir * 20, -L * .46 + w], hip: 0, kd: dir || 0, kdL: -1 }; }
    case 'high': return { L: [-g * .15, 0], R: [g * 1.1, -L * .78], hip: 0, kd: dir || 0, kdR: 1 };
    case 'hop': { const j = Math.abs(Math.sin(ph)), w = Math.sin(t * 5) * 4; return { L: [-g * .15, 0], R: [g * 1.4 + w + dir * 16, -L * .46 + w], hip: (1 - j) * L * .13, root: -j * L * .42, kd: dir || 0, kdR: 1 }; }
    case 'jump': return { L: [-g * 1.5, -L * .22], R: [g * 1.5, -L * .12], hip: L * .1, root: 0, kd: 0, kdL: -1, kdR: 1 };
    case 'fly': return { L: [-g * .9 - dir * L * .3, -8], R: [g * .9 - dir * L * .15, -L * .2], hip: 0, kd: dir || 0 };
    case 'crouch': return { L: [-g * 1.35, 0], R: [g * 1.35, 0], hip: L * .46, kd: dir || 0, kdL: -1, kdR: 1 };
    case 'kneel': return { L: [-g * 1.2 - dir * L * .2, 0], R: [g * .9 + dir * L * .2, 0], hip: L * .52, kd: dir || 1 };
    case 'wide': return { L: [-g * 1.9, 0], R: [g * 1.9, 0], hip: L * .06, kd: 0 };
    case 'lunge': return { L: [-L * .5 * (dir || 1), 0], R: [L * .5 * (dir || 1), 0], hip: L * .2, kd: dir || 1 };
    case 'sit': case 'sitfloor': case 'amputeesit': {
      const s = name === 'sitfloor' ? 18 : (st.seat || L * .72), k = dir ? dir * L * .5 : 0;
      const kn = d => dir ? [k + d * g * .5, -s - 4] : [d * g * 1.45, -s + (name === 'sitfloor' ? -26 : L * .1)];
      const sw = (st.swing || 0) * Math.sin(t * 4);
      const ft = d => name === 'sitfloor' ? (dir ? [dir * L * .92 + d * 8, 0] : [d * g * 1.9, 6]) : [kn(d)[0] + sw * d * 14, st.dangle ? -s + L * .52 : 0];
      const r = { L: ft(-1), R: ft(1), kL: kn(-1), kR: kn(1), hipAbs: -s };
      if (name === 'amputeesit') r.stump = 1; return r;
    }
    case 'amputee': return { L: [-g * .15, 0], R: [g, -L * .5], hip: 0, kd: 0, stump: 1 };
    case 'amputeehop': { const j = Math.max(0, Math.sin(ph)); return { L: [-g * .15, 0], R: [g, -L * .5], hip: 0, root: -j * L * .16, kd: dir || 0, stump: 1 }; }
    case 'cast': return { L: [-g * .15, 0], R: [g * 1.2 + dir * 40, -L * .16], hip: 0, kd: 0, cast: 1, kR: null };
    case 'casthop': { const j = Math.max(0, Math.sin(ph)); return { L: [-g * .15, 0], R: [g * 1.2 + dir * 40, -L * .18], hip: 0, root: -j * L * .16, kd: 0, cast: 1 }; }
    default: return { L: [-g, 0], R: [g, 0], hip: 0, kd: dir * .8 };
  }
}
function blendArm(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < .5 ? a[2] : b[2], 0, k < .5 ? a[4] : b[4], k < .5 ? a[5] : b[5]]; }

/* st: {emo,yaw,pitch,look,talk,arms,arms2,armsK,legs,legs2,legsK,lean,tilt,rot,crouch,seat,freq,back,armL,armR,squash,held:{L,R},behind,front} */
function drawChar(ctx, sp, st, t) {
  if (st && st.v2) return require('./rig2').drawChar(ctx, sp, st, t); // Version 2: drehbare Figur
  const B = Object.assign({}, BUILDS[sp.build || 'teen'], sp.dims || {});
  st = Object.assign({ emo: 'neutral', yaw: 0, pitch: 0, look: [0, 0], talk: 0, arms: 'down', legs: 'stand', lean: 0, tilt: 0, rot: 0 }, st);
  const br = st.noidle ? 0 : Math.sin(t * 2.1 + (sp.seed || 1)) , skin = sp.skin || '#f3c6a0', pants = sp.pants || '#33336b';
  let lp = legPose(st.legs, B, st, t);
  if (st.legs2 && st.legsK < 1) {
    const q = legPose(st.legs2, B, st, t), k = st.legsK; // von legs2 nach legs
    const hipOf = z => z.hipAbs !== undefined ? z.hipAbs : -(B.leg - (z.hip || 0));
    lp = Object.assign({}, k > .5 ? lp : q, { L: [lerp(q.L[0], lp.L[0], k), lerp(q.L[1], lp.L[1], k)], R: [lerp(q.R[0], lp.R[0], k), lerp(q.R[1], lp.R[1], k)], hipAbs: lerp(hipOf(q), hipOf(lp), k), root: lerp(q.root || 0, lp.root || 0, k), stump: lp.stump, cast: lp.cast, kL: k > .8 ? lp.kL : null, kR: k > .8 ? lp.kR : null });
  }
  const hipY = (lp.hipAbs !== undefined ? lp.hipAbs : -(B.leg - (lp.hip || 0))) + (st.crouch || 0) * B.leg * .4;
  ctx.save();
  ctx.translate(0, lp.root || 0);
  if (st.squash) { ctx.scale(1 + st.squash * .5, 1 - st.squash); }
  if (st.rot) { ctx.translate(0, hipY); ctx.rotate(st.rot * Math.PI / 180); ctx.translate(0, -hipY); }
  const hip = [st.hx || 0, hipY], lean = (st.lean + (sp.hunch || 0) * (st.yaw >= 0 ? 1 : -1)) * Math.PI / 180;
  const R = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const neck0 = R([0, -B.th - br * 1.6], lean), neck = [hip[0] + neck0[0], hip[1] + neck0[1]];
  // Beine
  const drawLegs = () => {
    for (const side of (st.yaw < -.25 ? ['R', 'L'] : ['L', 'R'])) {
      const d = side === 'L' ? -1 : 1, h = [hip[0] + d * B.tw * .22, hip[1]];
      let f = lp[side].slice(); f[1] -= 38 * (B.lw / 60);
      const kn = lp['k' + side], kd = lp['kd' + side] !== undefined ? lp['kd' + side] : (lp.kd || 0);
      const bare = sp.shorts || sp.outfit === 'dress' || sp.outfit === 'skirt';
      if (lp.stump && side === 'R') { // hochgeschlagenes Hosenbein
        const e = lp.hipAbs !== undefined && !st.legs2 ? [h[0] + 8, h[1] + B.leg * .2] : [h[0] + 6, h[1] + B.leg * .42];
        tube(ctx, h, [(h[0] + e[0]) / 2 + 2, (h[1] + e[1]) / 2], e, B.lw * 1.04, pants); shape(ctx, rr(e[0] - B.lw * .52, e[1] - 4, B.lw * 1.04, 20, 8), shade(pants, .18), { lw: 7, shW: 8 });
        shape(ctx, ell(e[0] + B.lw * .3, e[1] + 6, 6, 6), '#d9dee8', { lw: 4, sh: false });
        continue;
      }
      let k;
      if (kn) k = kn; else { const hl = Math.max(B.leg * .3, (B.leg - 38 * (B.lw / 60)) * .505), s = ik(h, f, hl, hl, -(kd || d * .001)); if (!kd) k = [(h[0] + f[0]) / 2 + d * Math.max(0, Math.hypot(s.k[0] - (h[0] + f[0]) / 2, s.k[1] - (h[1] + f[1]) / 2)) * .6, (h[1] + f[1]) / 2]; else k = s.k; f = s.b; }
      if (lp.cast && side === 'R') { tube(ctx, h, [(h[0] + f[0]) / 2, (h[1] + f[1]) / 2], [(h[0] + f[0]) / 2, (h[1] + f[1]) / 2], B.lw, pants); tube(ctx, [lerp(h[0], f[0], .5), lerp(h[1], f[1], .5)], [lerp(h[0], f[0], .75), lerp(h[1], f[1], .75)], f, B.lw * 1.28, '#f4f6ff'); { const m = st.yaw < -.25 ? -1 : 1, z = B.lw / 60; shape(ctx, k => { k.moveTo(f[0] - m * 40 * z, f[1] - 14 * z); k.lineTo(f[0] + m * 30 * z, f[1] - 14 * z); k.quadraticCurveTo(f[0] + m * 82 * z, f[1] - 8 * z, f[0] + m * 80 * z, f[1] + 26 * z); k.lineTo(f[0] - m * 40 * z, f[1] + 26 * z); k.closePath(); }, '#f4f6ff', { shW: 16 }); for (const q of [48, 62, 74]) line(ctx, [[f[0] + m * q * z, f[1] + 8 * z], [f[0] + m * q * z, f[1] + 24 * z]], 4); } if (sp.castArt) sp.castArt(ctx, lerp(h[0], f[0], .76), lerp(h[1], f[1], .76)); continue; }
      if (bare) { tube(ctx, h, k, f, B.lw * .74, sp.tights || skin); if (sp.shorts) tube(ctx, h, [lerp(h[0], k[0], .5), lerp(h[1], k[1], .5)], [lerp(h[0], k[0], .95), lerp(h[1], k[1], .95)], B.lw * 1.06, pants); }
      else tube(ctx, h, k, f, B.lw, pants);
      const ang = f[1] < -B.leg * .2 && !kn ? (st.yaw || d * .2) * .5 : 0;
      if (sp.shoes !== 'none') shoe(ctx, f[0], f[1] + 20 * (B.lw / 60), st.yaw, ang, sp, B.lw / 62, d);
    }
  };
  // Arme
  const armSet = q => typeof q === 'object' && q ? { L: q.L || ARMS.down.L, R: q.R || ARMS.down.R, ...q } : ARMS[q];
  const A = armSet(st.arms) || ARMS.down, A2 = st.arms2 && armSet(st.arms2), ak = st.armsK === undefined ? 1 : st.armsK;
  const arm = side => {
    const d = side === 'L' ? -1 : 1;
    let a = (st['arm' + side] || A[side]); if (A2 && ak < 1) a = blendArm(st['arm' + side + '2'] || A2[side], a, ak);
    let wob = (A['wob' + side] || A.wob || 0) * Math.sin(t * (A.wf || 6) + (A.anti && side === 'L' ? Math.PI : 0)) * (st.noidle ? 0 : 1);
    let ax = a[0], ay = a[1];
    if (A.wobR && side === 'R') { ax += wob; } else ay += wob;
    if (A.swing) { const s = (lp.sw || 0) * d; const yd = Math.abs(st.yaw) > .25 ? Math.sign(st.yaw) : 0; ax = ax * .3 + s * A.swing * (yd * d || .3); ay -= Math.abs(s) * .1; }
    const LEN = B.arm[0] + B.arm[1];
    const s0 = R([d * (B.tw * .5 - B.aw * .22) * (1 - .12 * Math.abs(st.yaw)), -B.th + B.aw * .62 - br * 1.2], lean), s = [hip[0] + s0[0], hip[1] + s0[1]];
    let e = [s[0] + d * ax * LEN, s[1] + ay * LEN];
    if (st['hand' + side]) e = st['hand' + side]; // absolutes Ziel in Figurkoordinaten
    let bend = a[5] ? -d : (ax < 0 ? -d : (ay < 0 ? -d : -d));
    const sol = ik(s, e, B.arm[0], B.arm[1], bend * -1 * -1);
    return { s, k: sol.k, h: sol.b, type: a[2], z: a[4], d, ang: Math.atan2(sol.b[1] - sol.k[1], sol.b[0] - sol.k[0]) };
  };
  const aL = arm('L'), aR = arm('R');
  const drawArm = (a, side) => {
    const sc = sp.sleeve || sp.top || '#ff8a1f', short = sp.short;
    if (short) { tube(ctx, a.s, a.k, a.h, B.aw * .72, skin); const m = [lerp(a.s[0], a.k[0], .62), lerp(a.s[1], a.k[1], .62)]; tube(ctx, a.s, [lerp(a.s[0], a.k[0], .4), lerp(a.s[1], a.k[1], .4)], m, B.aw * 1.02, sc); }
    else {
      tube(ctx, a.s, a.k, a.h, B.aw, sc);
      if (sp.outfit === 'track') { ctx.save(); line(ctx, [a.s, a.k, a.h], 7, '#ffffff'); ctx.restore(); }
      ctx.save(); ctx.translate(a.h[0], a.h[1]); ctx.rotate(a.ang); shape(ctx, rr(-6, -B.aw * .54, 18, B.aw * 1.08, 7), sp.cuff || shade(sc, -.12), { lw: 7, shW: 8 }); ctx.restore();
    }
    const hx = a.h[0] + Math.cos(a.ang) * 16, hy = a.h[1] + Math.sin(a.ang) * 16, hs = B.aw / 54 * (sp.handS || 1) * 1.02;
    const held = st.held && st.held[side];
    if (held && held.under) { ctx.save(); ctx.translate(hx, hy); held.draw(ctx, a.ang); ctx.restore(); }
    hand(ctx, a.type, hx, hy, a.ang, a.d, hs, skin);
    if (held && !held.under) { ctx.save(); ctx.translate(hx, hy); held.draw(ctx, a.ang); ctx.restore(); }
  };
  const zOf = a => a.z || (a.h[1] < neck[1] - B.hr * .2 ? 'front' : 'mid');
  if (st.behind) st.behind(ctx, { hip, neck, B });
  if (sp.cape) shape(ctx, smooth([[neck[0] - 60, neck[1]], [neck[0] + 60, neck[1]], [neck[0] + 120 - st.yaw * 160 + Math.sin(t * 6) * 20, hip[1] + 90], [neck[0] - 120 - st.yaw * 160 + Math.sin(t * 6 + 1) * 20, hip[1] + 90]]), sp.cape);
  if (sp.backpack && !st.back) shape(ctx, rr(hip[0] - B.tw * .66, neck[1] + 6, B.tw * 1.32, B.th * .8, 40), sp.backpack);
  if (zOf(aL) === 'back') drawArm(aL, 'L'); if (zOf(aR) === 'back') drawArm(aR, 'R');
  drawLegs();
  ctx.save(); ctx.translate(hip[0], hip[1]); ctx.rotate(lean); ctx.scale(1, 1 + br * .006);
  // Hals
  shape(ctx, rr(-B.hr * .2, -B.th - B.hr * .3, B.hr * .4, B.hr * .42, 12), skin, { shW: 16, shC: 'rgba(90,50,190,.35)', hi: false });
  const T = Object.assign({}, st, { legsw: lp.sw }); torso(ctx, sp, B, T, t);
  if (sp.backpack && !st.back) for (const d of [-1, 1]) { line(ctx, [[d * B.tw * .32, -B.th + 4], [d * B.tw * .4, -B.th * .7], [d * B.tw * .42, -B.th * .35]], 24); line(ctx, [[d * B.tw * .32, -B.th + 4], [d * B.tw * .4, -B.th * .7], [d * B.tw * .42, -B.th * .35]], 13, sp.backpack); }
  if (sp.backpack && st.back) shape(ctx, rr(-B.tw * .46, -B.th * .98, B.tw * .92, B.th * .86, 34), sp.backpack);
  ctx.restore();
  if (st.mid) st.mid(ctx, { hip, neck, B });
  if (zOf(aL) === 'mid') drawArm(aL, 'L'); if (zOf(aR) === 'mid') drawArm(aR, 'R');
  // Kopf
  const ht = lean * .5 + (st.tilt + (st.noidle ? 0 : Math.sin(t * 1.3 + (sp.seed || 1) * 2) * 1.1)) * Math.PI / 180;
  const hc0 = R([0, -B.hr * .9], ht), hc = [neck[0] + hc0[0] + st.yaw * 6, neck[1] + hc0[1] - (st.talk || 0) * 3];
  ctx.save(); ctx.translate(hc[0], hc[1]); ctx.rotate(ht); ctx.scale(B.hr / 150, B.hr / 150);
  head(ctx, sp, st, t);
  if (st.overHead) st.overHead(ctx);
  ctx.restore();
  if (zOf(aL) === 'front') drawArm(aL, 'L'); if (zOf(aR) === 'front') drawArm(aR, 'R');
  if (st.front) st.front(ctx, { hip, neck, B, head: hc, aL, aR });
  ctx.restore();
  return { head: hc, hip, neck, handL: aL.h, handR: aR.h, B };
}

module.exports = { INK, LW, Look, col, shade, shape, line, rr, ell, poly, smooth, tube, ik, BUILDS, ARMS, EMO, HAIR, unitsTall, drawChar, head, hand, drop, lerp, intern: { eye, mouth, stache, shoe, hat, parse } };
