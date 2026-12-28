// V2=1 node ep12-gedanken/thumbs.js  -> uebergabe/ep12/vorschaubild.jpg (1280x720). Idee 10: Kopf offen
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const E = C.loadEpisode('ep12-gedanken');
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
//REST
const LD = path.join(__dirname, '../build/lagen'), lade = async f => C.loadImage ? C.loadImage(f) : require('@napi-rs/canvas').loadImage(f);
(async () => {
  const ch = E.chapters[0], aus = process.argv[2] || path.join(__dirname, '../uebergabe/ep12/vorschaubild.jpg'), [cv, x] = neu(); await C.loadPlate('maisnacht_a');
  // Hintergrund: Mais im weissen Schein des Baeren, warmes Licht der Maschine von rechts
  for (const n of [0, 1, 2]) { const q = li => { for (const e of ['', '_prev']) { const f = path.join(LD, `her_${n}_${li}${e}.png`); if (fs.existsSync(f)) return f; } }, [t, a] = neu(); a.drawImage(await lade(q('kalt')), -560, -60, 2900, 1631); a.globalCompositeOperation = 'lighter'; a.globalAlpha = .75; a.drawImage(await lade(q('warm')), -560, -60, 2900, 1631); a.globalAlpha = .5; a.drawImage(await lade(q('hell')), -560, -60, 2900, 1631); x.filter = 'blur(5px)'; x.drawImage(t, 0, 0); x.filter = 'none'; }
  const g = x.createRadialGradient(600, 330, 40, 600, 330, 1000); g.addColorStop(0, 'rgba(200,226,255,.8)'); g.addColorStop(.4, 'rgba(90,140,255,.28)'); g.addColorStop(1, 'rgba(10,0,70,.6)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const [fig, fx] = neu(), [pap, px] = neu(), INFO = {};
  const lauf = (cx, fn) => C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'maisnacht_a', opt: { vig: 0 }, i: 0, id: 'thumb', fn }, cx, .8);
  const nur = (ziel, fn) => { const [w1, a1] = neu(); lauf(a1, k => { k.cam([960, 540, 1]); const alt = k.ctx; ziel.setTransform(alt.getTransform()); k.ctx = ziel; try { fn(k); } finally { k.ctx = alt; } ziel.setTransform(1, 0, 0, 1, 0, 0); }); };
  const still = { ruhig: true, noblink: true, shadow: false };
  nur(fx, k => { const a = k.actor('du', { at: [560, 1600, 640], ...still, dreh: 9, emo: 'shocked', look: [.1, -1], arms: { L: [.62, -.42, 'open', 0, 'front'], R: [.62, -.42, 'open', 0, 'front'] } }); INFO.h = a.head; INFO.r = a.r; });
  const Hh = require('./shots3d/_h')({ ...C, ...R, P, col: R.col || (v => v) }); nur(px, k => Hh.papa(k, { at: [1560, 1455, 500], ...still, tief: 1.08, dreh: -22, emo: 'awkward', arms: { L: [.36, -.66, 'grip', 0, 'front'], R: [.36, -.66, 'grip', 0, 'front'] } }));
  console.log(JSON.stringify(INFO)); const [hx, hy] = INFO.h, r = INFO.r, ys = hy - .56 * r, bw = .95 * r, bh = .2 * r;
  const rahmen = (q, m, f, l) => { const [s, sx] = neu(); for (let i = 0; i < 40; i++) sx.drawImage(m, Math.cos(i * Math.PI / 20) * l, Math.sin(i * Math.PI / 20) * l); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = f; sx.fillRect(0, 0, W, H); q.filter = 'blur(26px)'; q.globalAlpha = .8; q.drawImage(s, 0, 0); q.filter = 'none'; q.globalAlpha = 1; q.drawImage(s, 0, 0); q.drawImage(m, 0, 0); };
  // Papa hinten rechts
  rahmen(x, pap, '#ffffff', 8);
  // Deckel (Haare) nach links aufgeklappt
  const schnitt = (q, unten) => { q.beginPath(); if (unten) { q.moveTo(-50, H + 50); q.lineTo(-50, ys); q.lineTo(hx - bw * 1.4, ys); q.ellipse(hx, ys, bw * 1.4, bh * 1.2, 0, Math.PI, 0, true); q.lineTo(W + 50, ys); q.lineTo(W + 50, H + 50); } else { q.moveTo(-50, -900); q.lineTo(-50, ys); q.lineTo(hx - bw * 1.4, ys); q.ellipse(hx, ys, bw * 1.4, bh * 1.2, 0, Math.PI, 0, true); q.lineTo(W + 50, ys); q.lineTo(W + 50, -900); } q.closePath(); q.clip(); };
  const [dk, dx] = neu(); dx.save(); dx.translate(hx - bw * 1.02, ys); dx.rotate(-1.05); dx.translate(-(hx - bw * 1.02), -ys); schnitt(dx, false); dx.drawImage(fig, 0, 0); dx.restore();
  const [ut, ux] = neu(); ux.save(); schnitt(ux, true); ux.drawImage(fig, 0, 0); ux.restore();
  const [oe, ox] = neu(); ox.beginPath(); ox.ellipse(hx, ys + 4, bw, bh, 0, 0, 7); ox.fillStyle = '#5a1f35'; ox.fill(); ox.lineWidth = 16; ox.strokeStyle = INK; ox.stroke();
  const [ba, bx] = neu(), hb = 780; bx.save(); bx.beginPath(); bx.rect(-50, -400, W + 100, ys + 404); bx.ellipse(hx, ys + 4, bw - 8, bh - 8, 0, 0, 7); bx.clip(); bx.translate(hx + 20, ys + .46 * hb); bx.scale(hb / 1000, hb / 1000); const S = { X: null }; P.draw(bx, 'denkbaer', { lw: 1 }, .4); bx.restore();
  const [alles, al] = neu(); al.drawImage(dk, 0, 0); al.drawImage(oe, 0, 0); al.drawImage(ut, 0, 0); rahmen(x, alles, '#ffffff', 12);
  const l = x.createRadialGradient(hx, ys, 10, hx, ys, 560); l.addColorStop(0, 'rgba(225,240,255,.85)'); l.addColorStop(1, 'rgba(225,240,255,0)'); x.fillStyle = l; x.fillRect(0, 0, W, H); x.drawImage(oe, 0, 0); rahmen(x, ba, '#ffffff', 7); { const [v, vx] = neu(); vx.drawImage(ut, 0, 0); vx.globalCompositeOperation = 'destination-in'; vx.beginPath(); vx.rect(0, ys, W, H); vx.fill(); x.drawImage(v, 0, 0); }
  x.beginPath(); x.ellipse(hx, ys + 4, bw, bh, 0, 0, Math.PI); x.lineWidth = 16; x.strokeStyle = INK; x.stroke();
  const [z, y] = neu(); y.filter = 'saturate(1.25) contrast(1.08)'; y.drawImage(cv, 0, 0); y.filter = 'none'; schrift(y, [['NICHT', '#fff']], 1440, 150, 215, { rot: -4, rand: '#d8141f', aussen: '#fff' }); schrift(y, [['GUCKEN!', '#ffe11f']], 1420, 365, 215, { rot: -4 });
  const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(aus, k.toBuffer('image/jpeg', 93)); console.log('ok');
})().catch(e => { console.error(e.stack); process.exit(1); });
