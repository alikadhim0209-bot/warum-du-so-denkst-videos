// V2=1 node ep03-nein-verboten/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB)
// Hintergrund: Stuetzbild k0/k1 einer gerenderten Fahrt aus build/fahrten
process.env.V2 = '1';
const C = require('../engine/core'), T = require('../engine/thumbkit'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { W, H, neu, INK, ebene, schrift, pfeil, schreck, tropfen, boden, strahlen, F, ruhe } = T, E = C.loadEpisode('ep03-nein-verboten'), P = require('../engine/props'), R = require('../engine/rig'), O = require('./shots3d/_ob')({ ...C, ...R, P });
const G = { L: [.98, -.4, 'grip', 0, 'front'], R: [.98, -.4, 'grip', 0, 'front'] };
const seil = (k, x0, y0, x1, y1, w = 20) => k.draw(c => { for (const [b, f] of [[w + 13, INK], [w, '#ffe9b8']]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = b; c.lineCap = 'round'; c.strokeStyle = f; c.stroke(); } }, true);
const ja = (k, x, y, s) => ebene(k, { rand: 12, farbe: '#fff', leuchten: 50 }, () => k.prop('ob_ja', { at: [x, y, s], voll: 1, free: true, schatten: 0 }));
const lotte = (k, x, y, s, o = {}) => { for (const d of [-1, 0, 1]) seil(k, x + d * s * .2, y - s * .5, x + d * 60 + 30, -40, 15); return ebene(k, F, () => k.actor('lotte', { at: [x, y, s], ...ruhe, dreh: -8, arms: G, legs: 'sit', seat: 60, sp: { runter: 1 }, emo: 'worried', ...o })); };
// Fensterladen mit Augen im Dunkeln
const laden = (k, x, y, w, h, f, n, g = -1) => k.draw(c => { c.save(); c.translate(x, y); c.fillStyle = '#1b0f3f'; c.strokeStyle = INK; c.lineWidth = 16; c.fillRect(0, 0, w, h); c.strokeRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { const ey = h * (.24 + i * .3), ex = w * (.5 + (i % 2 ? .06 : -.06)); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(ex + d * 34, ey, 30, 34, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 7; c.stroke(); c.beginPath(); c.arc(ex + d * 34 + 13 * g, ey + 2, 13, 0, 7); c.fillStyle = INK; c.fill(); } }
  for (const d of [0, 1]) { const bx = d ? w * .82 : -w * .3; c.fillStyle = f; c.fillRect(bx, -14, w * .48, h + 28); c.lineWidth = 14; c.strokeRect(bx, -14, w * .48, h + 28); c.lineWidth = 8; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(bx + 18, i * h / 8); c.lineTo(bx + w * .48 - 18, i * h / 8); c.stroke(); } } c.restore(); }, true);
const B = {
  1: { bg: 'obernicken_f_turm', teile: [{ fn: k => { strahlen(k, 960, 560, 'rgba(255,240,120,.26)');
    laden(k, 1560, 330, 250, 520, '#2fa197', 3); ja(k, 960, 1010, 88);
    seil(k, 172, 1090, 205, -30); ebene(k, F, () => k.actor('du14', { at: [440, 1180, 560], ...ruhe, dreh: 22, legs: 'crouch', emo: 'shocked', arms: { L: [.98, -.4, 'grip', 0, 'front'], R: [.42, .5, 'grip', 0, 'front', undefined, .55] }, look: [.9, .1], front: O.unterm({}) }));
    lotte(k, 1330, 1010, 520); } }],
    text: x => { schrift(x, [['NEIN', '#fff'], [' VERBOTEN!', '#ffe11f']], 960, 112, 168, { rot: -2, rand: '#d8141f', aussen: '#fff' }); pfeil(x, [1720, 940], [1640, 640], [1450, 610], { w: 30 }); } },
  2: { bg: 'obernicken_a_zoo', bg2: 'obernicken_f_turm', teile: [{ fn: k => { strahlen(k, 480, 560, 'rgba(255,240,120,.24)'); boden(k, 480, 1060, 340);
    ebene(k, F, () => k.actor('du14', { at: [480, 1230, 580], ...ruhe, dreh: 10, emo: 'tired', arms: O.ARMK, front: O.unterm({}) })); } },
    { schnitt: [1035, 885], zwei: 1, fn: k => { k.draw(c => { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#ff9a8a'; c.fillRect(0, 0, W, H); }, true);
      [['wirtin', 1130, 900, 300, 20], ['filz', 1300, 900, 300, 10], ['trainer', 1640, 900, 300, -10], ['chor2', 1810, 900, 300, -20], ['obst', 1050, 1130, 360, 25], ['baecker', 1850, 1130, 360, -25]].forEach(([n, x, y, s, d]) => ebene(k, { rand: 5, farbe: '#ffd9d0' }, () => k.actor(n, { at: [x, y, s], ...ruhe, dreh: d, emo: 'shocked' })));
      ebene(k, F, () => k.actor('du14', { at: [1450, 1230, 560], ...ruhe, dreh: -14, emo: 'scared', arms: 'cheeks', look: [.4, -.3] })); } }],
    text: x => { x.beginPath(); x.moveTo(1035, -10); x.lineTo(885, 1090); x.lineWidth = 18; x.strokeStyle = '#fff'; x.stroke(); schrift(x, [['DU SAGST JA', '#ffe11f']], 470, 112, 138, { rot: -2 }); schrift(x, [['DU SAGST NEIN', '#fff']], 1465, 112, 124, { rot: -2, rand: '#d8141f', aussen: '#fff' }); tropfen(x, 1700, 420, 1, 25); tropfen(x, 1190, 440, .9, -25); } },
  3: { bg: 'obernicken_f_turm', teile: [{ fn: k => { strahlen(k, 1330, 520, 'rgba(255,240,120,.26)'); laden(k, 130, 330, 270, 600, '#2fa197', 3, 1); laden(k, 640, 330, 270, 600, '#d2553a', 3, 1); lotte(k, 1400, 1130, 800); } }],
    text: x => { schrift(x, [['ALLE SAGTEN ', '#fff'], ['JA', '#ffe11f']], 560, 130, 150, { rot: -3, rand: '#d8141f', aussen: '#fff' }); pfeil(x, [1010, 1000], [930, 700], [1120, 560], { w: 34 }); } }
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname, ch = E.chapters.find(c => c.id === 'hook');
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], [cv, x] = neu(); let i = 0; await C.loadPlate('arzt_a');
    for (const t of b.teile) { const im = await loadImage(path.join(__dirname, '../build/fahrten', t.zwei ? b.bg2 : b.bg, 'k0.png')), [c, cx] = neu(), nah = t.zwei ? 1.25 : 1.05;
      const sh = { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'arzt_a', opt: { vig: .1 }, i: 0, id: `thumb${n}_${i++}`, fn: k => { k.draw(q => { q.setTransform(1, 0, 0, 1, 0, 0); q.filter = 'blur(4px)'; q.drawImage(im, W / 2 - W * nah / 2, H / 2 - H * nah / 2, W * nah, H * nah); q.filter = 'none'; }, true); t.fn(k); } };
      C.drawShot(E, sh, cx, .8); x.save(); if (t.schnitt) { x.beginPath(); x.moveTo(t.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(t.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); }
    const [z, y] = neu(); y.filter = 'saturate(1.35) contrast(1.08)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
