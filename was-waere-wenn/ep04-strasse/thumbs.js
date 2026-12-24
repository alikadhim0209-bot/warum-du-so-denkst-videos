// V2=1 node ep04-strasse/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Hintergruende sind die fertigen Fahrtbilder aus build/fahrten (erst die Kamerafahrten rechnen).
// Machart: riesige Gesichter, Gegensatz mit Zahl, dicke schraege Schrift, Pfeil, Glanz und heller Rand um jede Figur.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const E = C.loadEpisode('ep04-strasse');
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
const bild = {}, hg = (k, f, o = {}) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${o.blur || 5}px) saturate(1.15)`; const z = o.z || 1.08, w = W * z, h = H * z; c.drawImage(bild[f], -(w - W) * (o.x === undefined ? .5 : o.x), -(h - H) * (o.y === undefined ? .5 : o.y), w, h); c.filter = 'none'; if (o.dunkel) { c.fillStyle = `rgba(20,8,80,${o.dunkel})`; c.fillRect(0, 0, W, H); } }, true);
const licht = (k, x, y, r, f = '255,214,120', a = .8) => k.draw(c => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${f},${a})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }, true);
const ARM = { L: [.1, .62, 'relax', 0, 'front', undefined, .55], R: [.1, .62, 'relax', 0, 'front', undefined, .55] };
const B = {
  // 1: DU schlaeft riesig vorn, dahinter starren alle: 3:12 UHR
  1: { bilder: ['strasse_slm2'], fn: k => { k.cam([960, 540, 1]); hg(k, 'strasse_slm2', { dunkel: .28 }); licht(k, 960, 420, 900, '255,214,120', .35);
    [['kalleb', 200, 860, 500, 34], ['zoellnerb', 1730, 850, 500, -30], ['mamab', 505, 860, 430, 20], ['papab', 1430, 860, 430, -18]].forEach(([n, x, y, p, d]) => ebene(k, { rand: 9, farbe: '#ffe28a' }, () => k.actor(n, { at: [x, y + 160, p], ...ruhe, dreh: d, emo: 'shocked', arms: 'down', look: [d > 0 ? .6 : -.6, .2] })));
    ebene(k, { ...F, leuchten: 18 }, () => k.actor('du14p', { at: [960, 1530, 780], ...ruhe, dreh: 0, emo: 'sleep', arms: ARM, tilt: 4 })); },
    text: x => { schrift(x, [['3:12 UHR', '#ffe11f']], 960, 120, 200, { rot: -2 }); x.save(); schrift(x, [['Z', '#fff'], ['z', '#fff']], 1290, 330, 150, { rot: -12 }); x.restore();  } },
  // 2: links DU ahnungslos, rechts vierzehn Fenster
  2: { bilder: ['strasse_slw1'], fn: k => { k.cam([960, 540, 1]); hg(k, 'strasse_slw1', { z: 1.45, x: 1, y: 0, blur: 3, dunkel: .1 });
    ebene(k, { ...F, leuchten: 55 }, () => k.actor('du14', { at: [470, 1420, 800], ...ruhe, dreh: 30, emo: 'confused', arms: 'think', look: [.8, -.2] }));
    [['marquardt', 1090, 500], ['kalle', 1410, 500], ['petersen', 1730, 500]].forEach(([n, x, p], i) => ebene(k, { rand: 10, farbe: '#ffe28a' }, () => k.actor(n, { at: [x, i === 1 ? 1340 : 1250, p], ...ruhe, dreh: -22, emo: i === 1 ? 'worried' : 'awkward', arms: i === 1 ? { L: [.2, .9, 'relax'], R: [-.05, .02, 'point', 0, 'front', undefined, .75] } : { L: [.2, .92, 'relax'], R: [.08, .5, 'palm', 0, 'front', undefined, 1.0] }, hold: i !== 1 ? { R: { p: 'kuchenstueck', sorte: i, y: -8, s: 1.3 } } : null, look: [-.8, 0] }))); },
    text: x => { schrift(x, [['14 NACHBARN', '#fff']], 1370, 90, 150, { rot: 2, rand: '#d8141f', aussen: '#fff' }); schrift(x, [['1 GEHEIMNIS', '#ffe11f']], 1370, 240, 125, { rot: 2 }); schrift(x, [['?', '#ffe11f']], 130, 250, 330, { rot: -12 }); } },
  // 3: der Plan am Zaun
  3: { bilder: ['strasse_sdz0'], fn: k => { k.cam([960, 540, 1]); hg(k, 'strasse_sdz0', { blur: 6 }); strahlen(k, 620, 560, 'rgba(255,240,120,.25)');
    ebene(k, { rand: 12, farbe: '#fff', leuchten: 40 }, () => k.prop('plan', { at: [560, 700, 920], s: 1.0, rot: -5, free: true, schatten: 0 }));
    ebene(k, F, () => k.actor('du8', { at: [1480, 1600, 1130], ...ruhe, dreh: -28, emo: 'shocked', arms: 'cheeks', look: [-.9, 0] })); },
    text: x => { schrift(x, [['JEDE NACHT?!', '#fff']], 1330, 110, 170, { rot: 2, rand: '#d8141f', aussen: '#fff' }); pfeil(x, [1120, 330], [1010, 250], [890, 330], { w: 34 }); } }
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname; require('./shots3d/_h')(E, { ...R, P, ...C });
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0]; await C.loadPlate('strasse_a'); for (const f of b.bilder) { const i = new (require('@napi-rs/canvas').Image)(); i.src = fs.readFileSync(path.join(C.ROOT, 'build/fahrten', f, 'k0.png')); await (i.decode ? i.decode() : 0); bild[f] = i; }
    const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'strasse_a', opt: { vig: .12 }, i: 0, id: `thumb${n}`, fn: b.fn }, cx, .8);
    const [z, y] = neu(); y.filter = 'saturate(1.35) contrast(1.08)'; y.drawImage(c, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
