// V2=1 node ep01-ein-bein/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Machart: riesige Gesichter, Gegensatz mit Zahl, dicke schraege Schrift, Pfeil, Glanz und heller Rand um jede Figur.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const E = C.loadEpisode('ep01-ein-bein'); require('./shots/_markt').init({ ...R, P });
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
const B = {
  // 1: Geteiltes Bild. Links Fuss unten = Ball im Gesicht, rechts Bein hoch = alles steht
  1: { set: 'sportplatz_b', kap: 'hook', blur: 4, teile: [
    { fn: k => { k.cam([960, 540, 1]); strahlen(k, 560, 470, 'rgba(255,240,120,.28)');
      boden(k, 400, 1032, 320); k.draw(c => { for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(690, 470 + i * 32); c.lineTo(950 + i % 2 * 60, 400 + i * 42); c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); } }, true);
      ebene(k, F, () => k.actor('du10', { at: [395, 1030, 535], ...ruhe, rot: -7, dreh: 24, kopf: 6, emo: 'ko', legs: 'wide', arms: { L: [.95, -.35, 'open', 0, 'front'], R: [.95, -.25, 'open', 0, 'front'] } }));
      k.draw(c => knall(c, 590, 590, 215), true); ebene(k, { rand: 9, farbe: '#fff' }, () => k.prop('ball', { at: [640, 590, 1150], rot: 20, free: true })); } },
    { schnitt: [1035, 885], fn: k => { k.freeze(true); k.cam([960, 540, 1]); eis(k, [1450, 420]);
      boden(k, 1290, 1032, 320); ebene(k, F, () => k.actor('du10', { at: [1290, 1030, 535], ...ruhe, dreh: 20, kopf: 8, legs: 'high', emo: 'smug', arms: { L: [.6, .3, 'open', 0, 'front'], R: [.42, .5, 'fist', 0, 'front'] }, look: [.8, 0] }));
      k.draw(c => { for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(1790, 545 + i * 32); c.lineTo(1910, 515 + i * 42); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); } }, true);
      ebene(k, { rand: 9, farbe: '#fff', leuchten: 22 }, () => k.prop('ball', { at: [1690, 610, 1080], free: true })); } }],
    text: x => { x.beginPath(); x.moveTo(1035, -10); x.lineTo(885, 1090); x.lineWidth = 18; x.strokeStyle = '#fff'; x.stroke();
      schrift(x, [['BEIN UNTEN', '#fff']], 480, 112, 150, { rot: -2, rand: '#d8141f', aussen: '#fff' }); schrift(x, [['BEIN HOCH', '#ffe11f']], 1460, 112, 160, { rot: -2 }); pfeil(x, [790, 905], [960, 1010], [1125, 890], { w: 32 }); } },
  // 2: Stadtfest, 1 Bein gegen 11 Tonnen
  2: { set: 'markt_b', kap: 'tragen', blur: 3, teile: [{ fn: k => {
    k.freeze(true); k.cam([960, 540, 1]); eis(k, [560, 330]);
    boden(k, 1420, 1000, 620); ebene(k, { rand: 10, farbe: '#fff' }, () => k.prop('truckfront', { at: [1415, 1010, 610], free: true }));
    k.draw(c => { for (let i = 0; i < 34; i++) { const a = -2.9 + C.rnd(i) * 1.3, r = 50 + C.rnd(i + 9) * 230; c.beginPath(); c.moveTo(1150 + Math.cos(a) * r, 1010 + Math.sin(a) * r); c.lineTo(1150 + Math.cos(a) * (r + 46), 1010 + Math.sin(a) * (r + 46)); c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = i % 2 ? '#ff9a1f' : '#fff08a'; c.stroke(); } }, true);
    boden(k, 175, 960, 200); ebene(k, EIS, () => k.actor('jule14', { at: [165, 960, 400], ...ruhe, dreh: 10, emo: 'laugh', arms: { L: [.2, .9, 'relax'], R: [.5, .05, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', y: -40, s: 1.15 } } }));
    boden(k, 590, 1035, 330); ebene(k, F, () => k.actor('du14', { at: [610, 1040, 545], ...ruhe, dreh: 38, kopf: -16, rot: 11, legs: 'oneleg', emo: 'strain', arms: { L: [.98, -.12, 'palm', 0, 'front'], R: [.98, .1, 'palm', 0, 'front'] } }));
  } }], text: x => { for (const [a, b, s, r] of [[425, 330, .9, -50], [985, 300, .95, 48], [960, 175, .75, 30]]) tropfen(x, a, b, s, r); schrift(x, [['11 TONNEN', '#fff']], 1430, 128, 172, { rot: 2, rand: '#d8141f', aussen: '#fff' }); schrift(x, [['1 BEIN', '#fff']], 250, 128, 150, { rot: -4, rand: '#12963a', aussen: '#fff' }); } },
  // 3: Zoo, einer bewegt sich
  3: { set: 'zoo_b', kap: 'zoo', blur: 2, teile: [{ fn: k => {
    k.freeze(true); k.cam([960, 540, 1]); eis(k, [640, 470]);
    [[130, 890, 430, 1], [1010, 850, 400, 2, 1], [830, 690, 270, 5], [330, 690, 270, 7, 1]].sort((a, b) => a[1] - b[1]).forEach(f => ebene(k, EIS, () => k.prop('flamingo', { at: [f[0], f[1], f[2]], s: 1.5, seed: f[3], flip: !!f[4], leg: 1, color: '#ff8fae' })));
    strahlen(k, 600, 560, 'rgba(255,220,120,.16)');
    ebene(k, { ...F, leuchten: 60 }, () => k.prop('zoo_guenther', { at: [610, 1040, 735], s: 1.1, w: 9, leg: 1, free: true, still: true, flip: true, ripple: 0 }));
    ebene(k, F, () => k.actor('du9', { at: [1500, 1640, 900], ...ruhe, dreh: -26, kopf: -8, emo: 'shocked', arms: 'cheeks', look: [-.9, 0] }));
  } }], text: x => { schrift(x, [['WARUM BEWEGT ', '#fff'], ['ER', '#ffe11f'], [' SICH?!', '#fff']], 960, 100, 138, { rot: -1.5 }); pfeil(x, [1100, 215], [1010, 340], [655, 305], { w: 30 }); schreck(x, 1215, 480, -46, .95); tropfen(x, 1850, 330, 1.15, 25); tropfen(x, 1790, 235, .8, 15); } }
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
