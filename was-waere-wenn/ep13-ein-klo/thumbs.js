// V2=1 node ep13-ein-klo/thumbs.js  -> uebergabe/ep13/vorschaubild.jpg (1280x720). Idee 2: Mittelpunkt
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const E = C.loadEpisode('ep13-ein-klo');
const W = 1920, H = 1080, neu = () => { const c = C.createCanvas(W, H); return [c, c.getContext('2d')]; }, INK = '#170a4a';
const mit = (maske, mal) => { const [c, x] = neu(); mal(x); x.globalCompositeOperation = 'destination-in'; x.drawImage(maske, 0, 0); return c; };
// Kante: Silhouette minus verschobene Silhouette = Lichtsaum
const saum = (maske, dx, dy, farbe, weich) => { const [c, x] = neu(); x.drawImage(maske, 0, 0); x.globalCompositeOperation = 'destination-out'; x.filter = `blur(${weich}px)`; x.drawImage(maske, dx, dy); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = farbe; x.fillRect(0, 0, W, H); return mit(maske, y => y.drawImage(c, 0, 0)); };
// Figur/Requisite auf eigener Ebene: Glanz, Schattenseite, heller Umriss, Leuchten
function ebene(k, o, fn) {
  const alt = k.ctx, [c, x] = neu(); x.setTransform(alt.getTransform()); k.ctx = x; let r; try { r = fn(); } finally { k.ctx = alt; } x.setTransform(1, 0, 0, 1, 0, 0);
  const [m, mx] = neu(); mx.drawImage(c, 0, 0); const [n, nx] = neu(); nx.drawImage(c, 0, 0); nx.globalCompositeOperation = 'destination-in'; for (let i = 0; i < 16; i++) nx.drawImage(m, Math.cos(i * Math.PI / 8) * (o.kontur || 11), Math.sin(i * Math.PI / 8) * (o.kontur || 11));
  if (o.glanz !== 0) { const g = o.glanz || 1;
    x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .75 * g; x.drawImage(mit(m, y => { const v = y.createLinearGradient(0, 0, 0, H); v.addColorStop(0, '#fff'); v.addColorStop(.45, '#888'); v.addColorStop(1, '#100050'); y.fillStyle = v; y.fillRect(0, 0, W, H); }), 0, 0);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = .34 * g; x.drawImage(saum(n, -26, -24, '#1a0060', 16), 0, 0); x.globalAlpha = .62 * g; x.drawImage(saum(n, 12, 13, o.licht || '#fff6d8', 6), 0, 0); x.globalAlpha = 1; }
  alt.save(); alt.setTransform(1, 0, 0, 1, 0, 0);
  if (o.rand) { const [s, sx] = neu(); for (let i = 0; i < 40; i++) sx.drawImage(m, Math.cos(i * Math.PI / 20) * o.rand, Math.sin(i * Math.PI / 20) * o.rand); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = o.farbe || '#fff'; sx.fillRect(0, 0, W, H);
    if (o.leuchten) { alt.filter = `blur(${o.leuchten}px)`; alt.globalAlpha = .9; alt.drawImage(s, 0, 0); alt.drawImage(s, 0, 0); alt.filter = 'none'; alt.globalAlpha = 1; } alt.drawImage(s, 0, 0); }
  alt.drawImage(c, 0, 0); alt.restore(); return r;
}
// Dicke schraege Schrift. teile: [[text, farbe], ...]; rand = Umrissfarbe
function schrift(x, teile, X, Y, gr, o = {}) {
  x.save(); x.translate(X, Y); x.rotate((o.rot || 0) * Math.PI / 180); x.transform(1, 0, -.14, 1, 0, 0); x.font = `${gr}px Lilita`; x.lineJoin = 'round'; x.textBaseline = 'middle';
  const b = teile.map(t => x.measureText(t[0]).width), g = b.reduce((a, q) => a + q, 0), st = o.mitte === false ? 0 : -g / 2, um = o.rand || INK;
  const lauf = f => { let p = st; teile.forEach((t, i) => { f(t, p); p += b[i]; }); };
  x.shadowColor = 'rgba(10,0,50,.55)'; x.shadowBlur = 22; x.shadowOffsetY = 14; x.strokeStyle = o.aussen || um; x.lineWidth = gr * (o.aussen ? .4 : .27); lauf((t, p) => x.strokeText(t[0], p, 0)); x.shadowColor = 'transparent';
  if (o.aussen) { x.strokeStyle = um; x.lineWidth = gr * .25; lauf((t, p) => x.strokeText(t[0], p, 0)); }
  lauf((t, p) => { x.fillStyle = t[1] || '#fff'; x.fillText(t[0], p, 0); }); x.restore();
}
// geschwungener Pfeil von a nach b
function pfeil(x, a, m, b, o = {}) {
  const w = o.w || 34, L = (f, l) => { x.strokeStyle = f; x.fillStyle = f; x.lineWidth = l; x.lineCap = 'round'; x.lineJoin = 'round'; }, an = Math.atan2(b[1] - m[1], b[0] - m[0]), sp = w * 2.5, e = [b[0] - Math.cos(an) * sp * .8, b[1] - Math.sin(an) * sp * .8];
  const weg = () => { x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(m[0], m[1], e[0], e[1]); }, kopf = () => { x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(b[0] - Math.cos(an - .6) * sp * 1.25, b[1] - Math.sin(an - .6) * sp * 1.25); x.lineTo(b[0] - Math.cos(an + .6) * sp * 1.25, b[1] - Math.sin(an + .6) * sp * 1.25); x.closePath(); };
  x.save(); x.shadowColor = 'rgba(10,0,50,.5)'; x.shadowBlur = 16; x.shadowOffsetY = 8; L(o.rand || INK, w + 26); weg(); x.stroke(); L(o.rand || INK, 26); kopf(); x.stroke(); x.fill(); x.shadowColor = 'transparent'; L(o.farbe || '#ffe11f', w); weg(); x.stroke(); L(o.farbe || '#ffe11f', 4); kopf(); x.fill(); x.restore();
}
const schreck = (x, X, Y, rot, s = 1, f = '#ffe11f') => { x.save(); x.translate(X, Y); x.rotate(rot * Math.PI / 180); x.scale(s, s); for (const [a, l] of [[-28, 70], [0, 92], [28, 70]]) { x.save(); x.rotate(a * Math.PI / 180); x.beginPath(); x.moveTo(-9, -60); x.lineTo(9, -60); x.lineTo(16, -60 - l); x.lineTo(-16, -60 - l); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 14; x.strokeStyle = INK; x.stroke(); x.fillStyle = f; x.fill(); x.restore(); } x.restore(); };
const tropfen = (x, X, Y, s, rot = 0) => { x.save(); x.translate(X, Y); x.rotate(rot * Math.PI / 180); x.scale(s, s); x.beginPath(); x.moveTo(0, -46); x.bezierCurveTo(12, -18, 28, 0, 28, 18); x.arc(0, 18, 28, 0, Math.PI); x.bezierCurveTo(-28, 0, -12, -18, 0, -46); x.closePath(); x.lineWidth = 11; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#6fd3ff'; x.fill(); x.beginPath(); x.ellipse(-9, 16, 6, 12, .3, 0, 7); x.fillStyle = '#fff'; x.fill(); x.restore(); };
// eiskalter, kraeftiger Pausen-Hintergrund statt Grau
const eis = (k, heller, st = .32) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; c.fillStyle = `rgba(30,150,255,${st})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(...(heller || [960, 500]), 60, ...(heller || [960, 500]), 1100); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(0,0,90,.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }, true);
const flocken = (x, n, seed) => { for (let i = 0; i < n; i++) { const r = C.rnd(i + seed) * 7 + 3; x.beginPath(); x.arc(C.rnd(i * 3 + seed) * W, C.rnd(i * 7 + seed) * H, r, 0, 7); x.fillStyle = 'rgba(255,255,255,.75)'; x.fill(); } };

const boden = (k, x, y, b) => k.draw(c => { const g = c.createRadialGradient(x, 0, 0, x, 0, b); g.addColorStop(0, 'rgba(12,4,60,.6)'); g.addColorStop(.6, 'rgba(12,4,60,.35)'); g.addColorStop(1, 'rgba(12,4,60,0)'); c.translate(0, y); c.scale(1, .2); c.fillStyle = g; c.fillRect(x - b, -b, 2 * b, 2 * b); }, true);
const strahlen = (k, X, Y, f, n = 26) => k.draw(c => { for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = .05; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a - d) * 2200, Y + Math.sin(a - d) * 2200); c.lineTo(X + Math.cos(a + d) * 2200, Y + Math.sin(a + d) * 2200); c.closePath(); c.fillStyle = f; c.fill(); } }, true);
const knall = (x, X, Y, r, f1 = '#ffe11f', f2 = '#ff7a1a') => { for (const [q, f, l] of [[1, f2, 16], [.66, f1, 0]]) { x.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, d = r * q * (i % 2 ? .62 : 1 + (C.rnd(i) - .5) * .25); x.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } x.closePath(); x.lineJoin = 'round'; if (l) { x.lineWidth = l; x.strokeStyle = INK; x.stroke(); } x.fillStyle = f; x.fill(); } };
(async () => {
  const ch = E.chapters[0], aus = process.argv[2] || path.join(__dirname, '../uebergabe/ep13/vorschaubild.jpg'), dreh = { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'klomarkt_a', opt: { vig: 0, fahrt: 'klomarkt_t_titel' }, i: 0, id: 'thumb' }; let MAL = () => {}; dreh.fn = k => { k.weg([0, 0]); MAL(k); }; await C.preload(E, [dreh], { grob: true });
  const Hh = require('./shots3d/_h')({ ...C, ...R, P, col: R.col || (v => v) }, { jacken: 12 }), still = { ruhig: true, noblink: true };
  const lauf = (cx, fn) => { MAL = fn; C.drawShot(E, dreh, cx, .8); };
  const nur = fn => { const [w1, a1] = neu(), [z, zx] = neu(); lauf(a1, k => { const alt = k.ctx; zx.setTransform(alt.getTransform()); k.ctx = zx; try { fn(k); } finally { k.ctx = alt; } zx.setTransform(1, 0, 0, 1, 0, 0); }); return z; };
  const [cv, x] = neu(), [bg, bx] = neu(); lauf(bx, k => {});
  // alles hinter DU ist grau: Platz und Schlange
  x.filter = 'saturate(.38) brightness(.92)'; x.drawImage(bg, 0, 0); x.filter = 'none'; { const [m, mx] = neu(); let q; lauf(neu()[1], k => { q = k.p3(-.03, 7.47, 1.62); q = [q.x, q.y, q.ppm]; }); mx.beginPath(); mx.arc(q[0], q[1], .122 * q[2], 0, 7); mx.fill(); x.filter = 'saturate(1.5) brightness(1.2)'; x.drawImage(mit(m, y => y.drawImage(bg, 0, 0)), 0, 0); x.filter = 'none'; }
  const reihe = nur(k => { for (let i = 13; i >= 0; i--) Hh.A(k, Hh.LEUTE ? Hh.LEUTE[i % Hh.LEUTE.length] : 'becker', [1.75 + i * .56, 6.5 + .05 * Math.sin(i * 2)], { ...still, blick: 205 + (i % 3) * 14, legs: ['kreuz', 'muss', 'steif'][i % 3], emo: ['scared', 'strain', 'worried', 'sad'][i % 4], arms: { L: [-.10, .42, 'fist', 0, 'front'], R: [.02, .42, 'fist', 0, 'front'] }, kopf: 7 * Math.sin(i * 2.3) }); });
  x.filter = 'grayscale(1) brightness(1.02) contrast(.92)'; x.drawImage(reihe, 0, 0); x.filter = 'none';
  const v = x.createLinearGradient(0, 0, W, 0); v.addColorStop(0, 'rgba(10,0,70,0)'); v.addColorStop(.45, 'rgba(10,0,70,.12)'); v.addColorStop(1, 'rgba(10,0,70,.5)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  const du = nur(k => Hh.du(k, { ...still, welt: [-.02, 5.46], blick: 244, legs: 'kreuz', emo: 'scared', look: [.1, -.1], arms: { L: [-.10, .42, 'fist', 0, 'front'], R: [.02, .42, 'fist', 0, 'front'] } }));
  const rahmen = (q, m, f, l) => { const [s, sx] = neu(); for (let i = 0; i < 40; i++) sx.drawImage(m, Math.cos(i * Math.PI / 20) * l, Math.sin(i * Math.PI / 20) * l); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = f; sx.fillRect(0, 0, W, H); q.filter = 'blur(26px)'; q.globalAlpha = .8; q.drawImage(s, 0, 0); q.filter = 'none'; q.globalAlpha = 1; q.drawImage(s, 0, 0); q.drawImage(m, 0, 0); };
  rahmen(x, du, '#ffffff', 11);
  const [z, y] = neu(); y.filter = 'saturate(1.2) contrast(1.08)'; y.drawImage(cv, 0, 0); y.filter = 'none'; schrift(y, [['BESETZT!', '#fff']], 1440, 146, 212, { rot: -3, rand: '#d8141f', aussen: '#fff' });
  const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.mkdirSync(path.dirname(aus), { recursive: true }); fs.writeFileSync(aus, k.toBuffer('image/jpeg', 93)); console.log('ok');
})().catch(e => { console.error(e.stack); process.exit(1); });
