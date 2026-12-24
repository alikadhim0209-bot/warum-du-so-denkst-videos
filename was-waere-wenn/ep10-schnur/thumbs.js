// V2=1 node ep10-schnur/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Kulissen sind die Stuetzbilder k0.png der Fahrten dieser Folge, Figuren aus cast.js, Schnuere aus shots3d/_schnur.js, Machart aus engine/thumbkit.js. Oskars Lolli und das Tau werden hier gemalt.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, ebene, schrift, F, ruhe } = require('../engine/thumbkit');
const W = 1920, H = 1080, EP = 'ep10-schnur', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
require('./shots3d/_e10')(T); const { strang, kringel } = require('./shots3d/_schnur')(T, require('../engine/fahrt'));
async function kulisse(name, fahrt, a = [960, 540, 1], b = [960, 540]) {
  const img = await loadImage(path.join(C.ROOT, 'build/fahrten', fahrt, 'k0.png')), c = C.createCanvas(2112, 1188), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const z = a[2]; x.drawImage(img, 96 + b[0] - a[0] * z, 54 + b[1] - a[1] * z, W * z, H * z); C.plates.set(name, { name, anchors: {}, v: new Map(), img: c });
}
const RUND = { rand: 12, farbe: '#fff' }, RAND = { rand: 9, farbe: '#fff' }, SEIL = { rand: 7, farbe: '#fff', glanz: .5 };
// Figur zeichnen und dabei die Handgelenke merken: fig.gel.L / .R = { x, y, ang, aw }
const figur = (k, n, o) => { const gel = {}, f = k.actor(n, { ...ruhe, ...o, front(c, i) { const m = c.getTransform(), z = Math.hypot(m.a, m.b); for (const q of ['L', 'R']) { const a = i['a' + q]; if (a) gel[q] = { x: m.a * a.h[0] + m.c * a.h[1] + m.e, y: m.b * a.h[0] + m.d * a.h[1] + m.f, ang: a.ang, aw: 50 * z }; } } }); return Object.assign(f, { gel }); };
// Schnur von a nach b (Bildpunkte), haengt um h durch; w = Breite, d = Dicke wie im Film (2 Gartenschlauch, 3 Baumstamm)
const bogen = (a, b, h, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * u * (1 - u) * h]; });
const seil = (k, a, b, farbe, w, h = 0, o = {}) => k.draw(c => { const P = bogen(a, b, h); strang(c, o.w1 ? P.map(([x, y], i) => ({ x, y, w: w + (o.w1 - w) * i / (P.length - 1) })) : P, { farbe, dick: 1.5, w, kontur: 9, drall: .95, ...o }); }, true);
const binde = (k, g, art, farbe, w, d = 1.5, y = 0) => k.draw(c => { c.translate(g.x - Math.cos(g.ang) * 24, g.y - Math.sin(g.ang) * 24); c.rotate(g.ang - Math.PI / 2); kringel(c, art, farbe, d, w, g.aw, { fein: 1.4, y }); }, true);
const messen = (k, n, o) => { const alt = k.ctx, [, x] = neu(); x.setTransform(alt.getTransform()); k.ctx = x; const g = figur(k, n, o).gel; k.ctx = alt; return g; }; // Handgelenke vorab, damit die Schnur hinter der Hand liegen kann
// dickes gedrehtes Tau entlang einer Kurve durch die Punkte q: glatter Koerper, dunkle S-Fugen zwischen den Straengen, feine Fasern, Schatten unten
const tau = (c, q, w, f, eng = .5) => { const g = (a, b, d, e, u) => .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u), Q = []; for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < 80; j++) { const z = [q[Math.max(0, i - 1)], q[i], q[i + 1], q[Math.min(q.length - 1, i + 2)]]; Q.push([0, 1].map(n => g(z[0][n], z[1][n], z[2][n], z[3][n], j / 80))); }
  Q.push(q[q.length - 1]); const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const ges = L[L.length - 1];
  const an = (s, v) => { s = Math.max(0, Math.min(ges, s)); let i = 1; while (i < Q.length - 1 && L[i] < s) i++; const [a, b] = [Q[i - 1], Q[i]], l = L[i] - L[i - 1] || 1, u = (s - L[i - 1]) / l, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return [a[0] + (b[0] - a[0]) * u - y * v * w, a[1] + (b[1] - a[1]) * u + x * v * w]; };
  const zug = (fn, br, farbe) => { c.beginPath(); fn.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.lineWidth = br; c.strokeStyle = farbe; c.lineCap = c.lineJoin = 'round'; c.stroke(); }, st = w * eng, quer = (s, m) => Array.from({ length: 15 }, (_, i) => { const v = -m + 2 * m * i / 14; return an(s + w * (.95 * v - .1 * Math.sin(v * 2 * Math.PI)), v); });
  const N = Math.round(ges / 2), rund = s => { const r = w * .4, q = Math.min(s, ges - s, r) / r; return Math.sqrt(Math.max(0, 1 - (1 - q) ** 2)); }, kante = d => Array.from({ length: N + 1 }, (_, i) => { const s = ges * i / N; return an(s, d * rund(s) * (.45 + .075 * Math.abs(Math.sin(Math.PI * (s - d * w * .475) / st)))); }), form = () => { c.beginPath(); [...kante(1), ...kante(-1).reverse()].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
  c.save(); form(); c.lineWidth = 24; c.lineJoin = 'round'; c.strokeStyle = R.INK; c.stroke(); c.fillStyle = f[0]; c.fill(); c.clip(); // welliger Rand: jeder Strang woelbt sich
  for (let s = -Math.ceil(w / st) * st; s < ges + w; s += st) { zug(quer(s + st * .8, .6), st * .3, f[2]); zug(quer(s + st * .3, .3), st * .09, 'rgba(255,255,255,.6)'); zug(quer(s, .6), 12, R.INK); } c.restore(); };
const licht = (k, x, y, f, st) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(x, y, 60, x, y, 1200); g.addColorStop(0, f); g.addColorStop(1, st); c.fillStyle = g; c.fillRect(0, 0, W, H); }, true);
const p = g => [g.x, g.y];
// Oskars Lolli wie in shots3d/_h.js (dort ein Zusatz, den nur H.A malt)
const R2 = require('../engine/rig2'), lolli = w => c => { const [X, Y] = R2.kugel(R2.gesicht(w), 156)(0, 74), d = Math.sin(w * Math.PI / 180) < -.3 ? -1 : 1; R.line(c, [[X, Y + 2], [X + d * 70, Y + 30]], 14); R.line(c, [[X, Y + 2], [X + d * 70, Y + 30]], 7, '#ffffff'); R.shape(c, R.ell(X + d * 9, Y + 5, 23, 20), '#e8453c', { lw: 7, shW: 8 }); c.beginPath(); c.arc(X + d * 9, Y + 5, 11, .5, 4.4); c.lineWidth = 5; c.strokeStyle = '#ffd9d2'; c.stroke(); };
const B = {
  // 1: Marktplatz, acht Uhr: links zieht Herr Brandt, rechts zieht Oskar (so steht es im Skript)
  1: { teile: [{ bild: ['e10_markt_t_mitte', [960, 540, 1.15], [960, 560]], blur: 4, fn: k => { k.cam([960, 540, 1]); licht(k, 960, 560, 'rgba(255,255,255,1)', 'rgba(50,0,120,.75)');
    const DU = { at: [960, 1330, 620], emo: 'shocked', arms: { L: [.86, -.45, 'open', 0, 'front'], R: [.86, -.45, 'open', 0, 'front'] } }, g = messen(k, 'du12', DU);
    const BR = { at: [175, 1360, 410], dreh: 50, lean: -14, emo: 'furious', arms: { L: [-.2, .62, 'fist', 0, 'front'], R: [.6, .55, 'fist', 0, 'front'] } }, OS = { at: [1735, 1265, 580], dreh: -42, lean: 10, emo: 'smug', arms: { L: [.95, .05, 'fist', 0, 'front'], R: [-.2, .62, 'fist', 0, 'front'] }, overHead: lolli(-42) }, b = messen(k, 'brandt', BR), j = messen(k, 'oskar', OS);
    ebene(k, F, () => figur(k, 'du12', DU)); // Leuchten hinter den Schnueren
    ebene(k, SEIL, () => { seil(k, p(g.L), [-60, 330], 'gelb', 58); seil(k, p(g.R), [1980, 330], 'rot', 58); }); // gelb = Mamas Brot, rot = Jule im Bus
    ebene(k, SEIL, () => { seil(k, p(g.L), p(b.R), 'rot', 66); seil(k, p(g.R), p(j.L), 'rot', 66); });
    ebene(k, RAND, () => figur(k, 'brandt', BR)); ebene(k, RAND, () => figur(k, 'oskar', OS));
    ebene(k, RUND, () => { figur(k, 'du12', DU); binde(k, g.L, 'band', 'gelb', 42, 1.5, 14); binde(k, g.R, 'band', 'rot', 42, 1.5, 14); for (const q of [g.L, g.R]) binde(k, q, 'band', 'rot', 42, 1.5, -30); }); } }],
    text: x => schrift(x, [['VERSPROCHEN!', '#ffe11f']], 960, 112, 205, { rot: -2 }) },
  // 2: DU geht am Ufer nach Hause und merkt nicht, dass der Dampfer mitkommt
  2: { teile: [{ bild: ['e10_see_h_ufer', [840, 500, 1.3], [960, 600]], blur: 2, fn: k => { k.cam([960, 540, 1]);
    ebene(k, RAND, () => { k.prop('e10_dampfer', { at: [1500, 905, 400], s: .3, dreh: -90, schief: -4, free: true }); });
    const BR = { at: [1085, 748, 190], dreh: -50, emo: 'shocked', arms: { L: [.95, .1, 'fist', 0, 'front'], R: [.2, .8, 'fist', 0, 'front'] } }, DU = { at: [335, 1290, 630], dreh: -20, emo: 'happy', look: [.95, 0], arms: { L: [.2, .9, 'relax'], R: [.92, -.28, 'open', 0, 'front'] } }, b = messen(k, 'brandt', BR), g = messen(k, 'du12', DU);
    ebene(k, F, () => figur(k, 'du12', DU));
    ebene(k, SEIL, () => seil(k, p(g.R), p(b.L), 'rot', 74, 60, { w1: 54 }));
    ebene(k, RAND, () => figur(k, 'brandt', BR));
    ebene(k, RUND, () => { figur(k, 'du12', DU); binde(k, g.R, 'band', 'rot', 56); }); } }],
    text: x => schrift(x, [['HÄNGT DA WAS?', '#ffe11f']], 1275, 112, 163, { rot: -2 }) },
  // 3: Je laenger einer wartet, desto dicker: duenne Schnur nach einem Tag, Baumstamm nach dreissig Jahren
  3: { teile: [
    { bild: ['e10_strasse_t_lang', [960, 540, 1.1], [900, 540]], blur: 4, fn: k => { k.cam([960, 540, 1]);
      const DU = { at: [335, 1370, 610], dreh: 8, emo: 'smug', look: [.9, .2], arms: { L: [.2, .9, 'relax'], R: [1, -.8, 'open', 0, 'front'] } }, g = messen(k, 'du12', DU).R;
      ebene(k, F, () => figur(k, 'du12', DU));
      ebene(k, SEIL, () => seil(k, p(g), [g.x + 6, 1130], 'orange', 32, 0, { dick: 1.2, kontur: 7 }));
      ebene(k, RUND, () => { figur(k, 'du12', DU); binde(k, g, 'band', 'orange', 24, 1.2); }); } },
    { schnitt: [1035, 885], bild: ['e10_markt_t_nahr', [960, 540, 1.1], [960, 540]], blur: 4, fn: k => { k.cam([960, 540, 1]);
      const BM = { at: [1255, 1330, 600], dreh: 8, emo: 'strain', arms: { L: [.2, .9, 'relax'], R: [.95, -.62, 'open', 0, 'front'] } }, g = messen(k, 'bm', BM).R, HANF = ['#f6cd86', '#a8702c', 'rgba(120,60,10,.42)'];
      ebene(k, F, () => figur(k, 'bm', BM));
      ebene(k, { ...RAND, glanz: .5 }, () => k.draw(c => tau(c, [[g.x + 4, g.y + 10], [1745, 790], [1650, 940], [1400, 1005], [1100, 1010], [780, 1000]], 205, HANF, .42), true)); // baumdick, liegt schwer vor ihm und laeuft aus dem Bild
      ebene(k, { ...RAND, glanz: .5 }, () => k.draw(c => { c.translate(g.x - 4, g.y + 4); c.rotate(.14); tau(c, [[-106, 14], [106, -14]], 96, HANF, .5); }, true)); } }],
    text: x => { x.beginPath(); x.moveTo(1035, -10); x.lineTo(885, 1090); x.lineWidth = 18; x.strokeStyle = '#fff'; x.stroke();
      schrift(x, [['1 TAG', '#ffe11f']], 440, 120, 200, { rot: -2 }); schrift(x, [['30 JAHRE', '#fff']], 1470, 115, 190, { rot: -2, rand: '#d8141f', aussen: '#fff' }); } },
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [cv, x] = neu();
    for (const [i, t] of b.teile.entries()) { const set = `thumb${n}_${i}`; await kulisse(set, ...t.bild); const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set, opt: { blur: t.blur, vig: .12 }, i: 0, id: set, fn: t.fn }, cx, .8);
      x.save(); if (t.schnitt) { x.beginPath(); x.moveTo(t.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(t.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); }
    const [z, y] = neu(); y.filter = 'saturate(1.3) contrast(1.06)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
