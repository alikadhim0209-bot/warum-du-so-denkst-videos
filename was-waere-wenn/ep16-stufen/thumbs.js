// V2=1 node ep16-stufen/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, fuer YouTube). Je Bild genau eine Idee:
// 1 = ein Gesicht, halb 11, halb 42 · 2 = Baby vor der dunklen Tuer mit dem Ballon · 3 = Oma sieht, wie das Baby zur Tuer krabbelt
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, ebene, schrift, pfeil, F, ruhe, boden } = require('../engine/thumbkit');
const W = 1920, H = 1080, EP = 'ep16-stufen', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
require('./shots3d/_h')(T); require('./cast');
// Hintergruende: Bilder aus dem Film (platten/). a = Bildpunkt + Zoom, b = wohin
async function kulisse(name, datei, a = [960, 540, 1], b = [960, 540], filter = 'none') {
  const img = await loadImage(path.join(__dirname, 'platten', datei)), c = C.createCanvas(2112, 1188), x = c.getContext('2d'), z = a[2]; x.imageSmoothingQuality = 'high'; x.filter = filter;
  x.drawImage(img, 96 + b[0] - a[0] * z, 54 + b[1] - a[1] * z, 1920 * z, 1080 * z); C.plates.set(name, { name, anchors: {}, v: new Map(), img: c });
}
const RUND = { rand: 12, farbe: '#fff' };
const figur = (k, n, o) => k.actor(n, { ...ruhe, ...o });
const licht = (k, x, y, f, st) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(x, y, 60, x, y, 1200); g.addColorStop(0, f); g.addColorStop(1, st); c.fillStyle = g; c.fillRect(0, 0, W, H); }, true);
const halb = r => x => { x.beginPath(); x.rect(r ? 960 : 0, 0, 960, H); };
const kopf = (n, emo, fa, y, h) => k => { k.cam([960, 540, 1]); licht(k, 960, 560, 'rgba(255,255,255,1)', fa); ebene(k, F, () => figur(k, n, { at: [960, y, h], emo, look: [0, 0], arms: { L: [.2, .9, 'relax'], R: [.2, .9, 'relax'] } })); };
const B = {
  1: { teile: [{ bild: ['flur.jpg', [960, 400, 1.15], [960, 480]], blur: 5, fn: kopf('du', 'happy', 'rgba(0,120,120,.4)', 1790, 1150) }, { bild: ['oben.jpg', [960, 400, 1.15], [960, 480]], blur: 5, form: halb(1), fn: kopf('dum', 'shocked', 'rgba(110,0,60,.6)', 2326, 1232) }],
    text: x => { x.fillStyle = '#fff'; x.fillRect(951, 0, 18, H); schrift(x, [['11', '#fff']], 270, 200, 360, { rot: -4 }); schrift(x, [['42', '#ffe11f']], 1650, 200, 360, { rot: -4 }); } },
  2: { teile: [{ bild: ['tuer.jpg', [960, 540, 1.4], [1290, 740]], blur: 0, fn: k => { k.cam([960, 540, 1]); licht(k, 520, 700, 'rgba(255,255,255,1)', 'rgba(20,0,110,.7)');
    ebene(k, F, () => figur(k, 'dub', { at: [520, 1200, 1050], dreh: 25, emo: 'happy', look: [.9, -.4], arms: { L: [.2, .4, 'open', 0, 'front'], R: [.9, -.5, 'open', 0, 'front'] } })); } }],
    text: x => schrift(x, [['NICHT WEITER!', '#ffe11f']], 700, 135, 180, { rot: -2 }) },
  3: { teile: [{ bild: ['baby.jpg', [1500, 560, 1.9], [1330, 640]], blur: 0, fn: k => { k.cam([960, 540, 1]); licht(k, 1300, 640, 'rgba(255,255,255,.25)', 'rgba(60,0,110,.6)');
    ebene(k, F, () => figur(k, 'omaf', { at: [350, 1780, 1080], dreh: 24, emo: 'shocked', look: [.9, .1], arms: { L: [.5, .4, 'open', 0, 'front'], R: [.5, .4, 'open', 0, 'front'] } })); } }],
    text: x => { schrift(x, [['OMA, SCHNELL!', '#ffe11f']], 1180, 130, 185, { rot: -2 }); } },
};
(async () => {
  await Promise.all(global.WARTE || []); const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [cv, x] = neu();
    for (const [i, t] of b.teile.entries()) { const set = `thumb${n}_${i}`; await kulisse(set, ...t.bild); const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set, opt: { blur: t.blur, vig: .12 }, i: 0, id: set, fn: t.fn }, cx, .8); x.save(); if (t.form) { t.form(x); x.clip(); } x.drawImage(c, 0, 0); x.restore(); }
    const [z, y] = neu(); y.filter = 'saturate(1.3) contrast(1.06)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
