// V2=1 node ep02-lautstaerke/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Machart: riesige Gesichter, Gegensatz mit Zahl, dicke schraege Schrift, Pfeil, Glanz und heller Rand um jede Figur.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const E = C.loadEpisode('ep02-lautstaerke'); const E2 = require('./shots3d/_see.js')({ ...R, ...C, P });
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
const F = { rand: 12, farbe: '#fff', leuchten: 40 }, EIS = { rand: 7, farbe: '#dff3ff' }, ruhe = { ruhig: true, noblink: true, shadow: false };
const HAUT = { overHead: E2.keksmund({ raus: 46, y: 6 }) };
const schall = (k, X, Y, f, n = 4, r0 = 300, dr = 150, w = 34) => k.draw(c => { for (let i = 0; i < n; i++) { c.beginPath(); c.arc(X, Y, r0 + i * dr, 0, 7); c.lineWidth = w * (1 - i * .15) + 14; c.strokeStyle = 'rgba(23,10,74,.55)'; c.stroke(); c.lineWidth = w * (1 - i * .15); c.strokeStyle = f; c.stroke(); } }, true);
const mal = (k, name, X, Y, s, o = {}, rot = 0) => k.draw(c => { c.translate(X, Y); c.rotate(rot * Math.PI / 180); c.scale(s, s); P.draw(c, name, o); }, true);
const F2 = { rand: 8, farbe: '#fff' };
const B = {
  // 1: Keks, Knopf auf 200, Fenster fliegen, Irmi trinkt Kakao
  1: { set: 'klasse_a', kap: 'hook', blur: 3, teile: [{ fn: k => {
    k.cam([960, 540, 1]); strahlen(k, 420, 640, 'rgba(255,235,120,.34)'); schall(k, 420, 690, '#ff3b2f', 6, 420, 190, 44);
    for (const [x, y, s, r] of [[1180, 330, .8, 24], [1850, 330, .85, -20], [790, 300, .6, -32]]) ebene(k, { rand: 6, farbe: '#fff' }, () => mal(k, 'e2_fenster', x, y, s, {}, r));
    ebene(k, F, () => k.actor('du13', { at: [400, 1610, 800], ...ruhe, dreh: 10, emo: 'shocked', arms: 'down', look: [.5, .1], ...HAUT }));
    ebene(k, F, () => k.actor('irmi', { at: [1560, 1440, 740], ...ruhe, dreh: -14, emo: 'calm', arms: { L: [.3, .9, 'relax'], R: [.62, .12, 'grip', 0, 'front'] }, hold: { R: { p: 'e2_becher', s: 1.5, y: 34, dampf: 1 } } }));
    ebene(k, { rand: 10, farbe: '#fff', leuchten: 30 }, () => mal(k, 'e2_knopf', 960, 740, .92, { zahl: 200 }, -4));
  } }], text: x => { schrift(x, [['LAUTSTÄRKE: ', '#fff'], ['200', '#ffe11f']], 1010, 118, 160, { rot: -2, rand: '#d8141f', aussen: '#fff' }); pfeil(x, [1060, 330], [1170, 250], [1330, 400], { w: 32 }); } },
  // 2: 0 Dezibel auf dem See, keiner hoert ihn
  2: { set: 'seetag_a', kap: 'winken', blur: 4, teile: [{ fn: k => {
    k.cam([960, 540, 1]); eis(k, [620, 520], .22);
    [['m3', 1330, 870, 330], ['irmimantel', 1560, 875, 325], ['quastangel', 1780, 870, 335]].forEach(([n, x, y, h]) => { boden(k, x, y, 120); ebene(k, F2, () => k.actor(n, { at: [x, y, h], ...ruhe, dreh: -10, emo: 'happy', arms: 'wave' })); });
    ebene(k, F, () => k.actor('du13', { at: [500, 1610, 960], ...ruhe, dreh: 8, emo: 'scared', talk: 1, arms: { L: [.95, 1.5, 'open', 0, 'front'], R: [.95, 1.5, 'open', 0, 'front'] } }));
    k.draw(c => { const g = c.createLinearGradient(0, 880, 0, 1080); g.addColorStop(0, 'rgba(40,150,230,.78)'); g.addColorStop(1, 'rgba(10,60,150,.95)'); c.beginPath(); c.moveTo(-20, 1100); c.lineTo(-20, 900); for (let i = 0; i <= 24; i++) c.lineTo(i * 82, 900 + Math.sin(i * 1.3) * 16); c.lineTo(1960, 1100); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke(); }, true);
    ebene(k, { rand: 10, farbe: '#fff', leuchten: 26 }, () => mal(k, 'e2_knopf', 1000, 890, .5, { zahl: 0 }, 5));
  } }], text: x => { schrift(x, [['NIEMAND ', '#fff'], ['HÖRT DICH', '#ffe11f']], 960, 105, 176, { rot: -1.5, rand: '#0b4fc4', aussen: '#fff' }); tropfen(x, 905, 480, 1.1, 30); tropfen(x, 95, 480, 1, -30); schrift(x, [['HUHU!', '#fff']], 1560, 262, 112, { rot: 4 }); } },
  // 3: geteilt, 0 Dezibel gegen 200
  3: { set: 'ziegelei_a', kap: 'schornstein', blur: 3, teile: [{ fn: k => {
      k.cam([960, 540, 1]); eis(k, [430, 500], .3); schall(k, 470, 740, 'rgba(255,255,255,.7)', 1, 400, 0, 6);
      ebene(k, F, () => k.actor('du13', { at: [450, 1600, 920], ...ruhe, dreh: 16, emo: 'calm', arms: 'down', look: [.7, 0] }));
    } }, { schnitt: [1035, 885], fn: k => { k.cam([960, 540, 1]); strahlen(k, 1350, 720, 'rgba(255,90,40,.4)'); schall(k, 1350, 720, '#ff2f2f', 5, 380, 130, 46);
      ebene(k, { rand: 8, farbe: '#fff' }, () => mal(k, 'e2_schornstein', 1880, 1120, .55, {}, -14)); ebene(k, F, () => k.actor('du13', { at: [1350, 1600, 920], ...ruhe, dreh: -10, emo: 'furious', talk: 1, arms: 'down' })); } }],
    text: x => { x.beginPath(); x.moveTo(1035, -10); x.lineTo(885, 1090); x.lineWidth = 18; x.strokeStyle = '#fff'; x.stroke(); schrift(x, [['0 DEZIBEL', '#fff']], 480, 112, 160, { rot: -2, rand: '#0b4fc4', aussen: '#fff' }); schrift(x, [['200 DEZIBEL', '#ffe11f']], 1460, 112, 158, { rot: -2, rand: '#d8141f', aussen: '#fff' }); } }
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters.find(c => c.id === b.kap), [cv, x] = neu(); await C.loadPlate(b.set);
    b.teile.forEach((T, i) => { const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: b.set, opt: { blur: b.blur, vig: .12 }, i: 0, id: `thumb${n}_${i}`, fn: T.fn }, cx, .8); x.save(); if (T.schnitt) { x.beginPath(); x.moveTo(T.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(T.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); });
    const [z, y] = neu(); y.filter = 'saturate(1.35) contrast(1.08)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y); 
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
