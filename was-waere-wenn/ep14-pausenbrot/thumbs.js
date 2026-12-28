// V2=1 node ep14-pausenbrot/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, fuer YouTube). Je Bild genau eine Idee:
// 1 = Riesenbrot kippt nachts auf DU · 2 = Papa streicht das Brot wie einen Schuppen · 3 = Tag 1 gegen Tag 6
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, ebene, schrift, F, ruhe, boden } = require('../engine/thumbkit');
const W = 1920, H = 1080, EP = 'ep14-pausenbrot', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
require('./shots3d/_h')(T); require('./cast');
// Hintergruende in Endqualitaet: uebergabe/ep14/platten (2016x1134, Filmbild in der Mitte). a = Bildpunkt + Zoom, b = wohin
async function kulisse(name, datei, a = [960, 540, 1], b = [960, 540], filter = 'none') {
  const img = await loadImage(path.join(C.ROOT, 'uebergabe/ep14/platten', datei)), c = C.createCanvas(2112, 1188), x = c.getContext('2d'), z = a[2]; x.imageSmoothingQuality = 'high'; x.filter = filter;
  x.drawImage(img, 96 + b[0] - (a[0] + 48) * z, 54 + b[1] - (a[1] + 27) * z, 2016 * z, 1134 * z); C.plates.set(name, { name, anchors: {}, v: new Map(), img: c });
}
const RUND = { rand: 12, farbe: '#fff' };
const figur = (k, n, o) => k.actor(n, { ...ruhe, ...o });
const brot = (k, at, L, o = {}) => k.prop('brot14', { at, L, free: true, gross: 1, ...o });
const licht = (k, x, y, f, st) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(x, y, 60, x, y, 1200); g.addColorStop(0, f); g.addColorStop(1, st); c.fillStyle = g; c.fillRect(0, 0, W, H); }, true);
const B = {
  // 1: nachts, das Brot ist hoeher als das Haus und kippt
  1: { teile: [{ bild: ['e14_haus_c8_riese_n.jpg', [820, 560, 1.12], [860, 560]], blur: 1.2, fn: k => { k.cam([960, 540, 1]); licht(k, 1250, 420, 'rgba(255,255,255,1)', 'rgba(20,0,110,.7)');
    ebene(k, { ...RUND, leuchten: 46, farbe: '#fff3c4' }, () => brot(k, [1330, 590], 2.75, { dreh: -26, roll: -13, neig: 0, bisse: 1 }));
    boden(k, 470, 1010, 260); ebene(k, F, () => figur(k, 'dus', { at: [450, 1030, 480], dreh: -22, emo: 'shocked', look: [.9, -.4], legs: 'run', arms: { L: [.95, -.85, 'open', 0, 'front'], R: [1.0, -.8, 'open', 0, 'front'] } })); } }],
    text: x => schrift(x, [['ES WÄCHST!', '#ffe11f']], 600, 135, 190, { rot: -3 }) },
  // 2: Papa haelt das Brot fuer den Schuppen
  2: { teile: [{ bild: ['e14_haus_c7_streich_t.jpg', [960, 540, 1.1], [960, 540]], blur: 3, fn: k => { k.cam([960, 540, 1]); licht(k, 1050, 480, 'rgba(255,255,255,1)', 'rgba(60,0,110,.6)');
    ebene(k, RUND, () => brot(k, [1130, 610], 2.9, { dreh: -12, bisse: 1, farbe: { k: .5, nass: 1 } }));
    ebene(k, RUND, () => figur(k, 'papaz', { at: [1420, 1290, 640], dreh: -38, emo: 'happy', look: [-.7, -.2], arms: { L: [1.15, -.35, 'grip', 0, 'front'], R: [.25, .85, 'relax'] }, hold: { L: 'pinsel14' } }));
    ebene(k, F, () => figur(k, 'dug', { at: [400, 1290, 560], dreh: 10, emo: 'awkward', look: [.8, -.3], arms: { L: [.25, .3, 'open', 0, 'front'], R: [.25, .3, 'open', 0, 'front'] } })); } }],
    text: x => schrift(x, [['PAPAS ', '#fff'], ['NEUER SCHUPPEN', '#ffe11f']], 960, 112, 150, { rot: -2 }) },
  // 3: Tag 1 in der Hand, Tag 6 so gross wie das Haus
  3: { teile: [{ bild: ['e14_haus_c7_streich_t.jpg', [420, 560, 1.5], [420, 560]], blur: 6, fn: k => { k.cam([960, 540, 1]); licht(k, 420, 560, 'rgba(255,255,255,1)', 'rgba(0,60,120,.5)');
    ebene(k, F, () => figur(k, 'du', { at: [430, 1290, 600], dreh: 14, emo: 'happy', look: [.5, .3], arms: { L: [.2, .86, 'relax'], R: [.75, .1, 'open', 0, 'front'] } })); ebene(k, { rand: 7, farbe: '#fff' }, () => brot(k, [775, 800], .52, { dreh: -20 })); } },
    { bild: ['e14_haus_c7_streich_t.jpg', [1300, 540, 1.1], [1440, 540]], blur: 2, form: x => { x.beginPath(); x.moveTo(985, 0); x.lineTo(1920, 0); x.lineTo(1920, 1080); x.lineTo(885, 1080); x.closePath(); }, fn: k => { k.cam([960, 540, 1]); licht(k, 1440, 560, 'rgba(255,255,255,1)', 'rgba(110,0,60,.6)');
    ebene(k, RUND, () => brot(k, [1500, 640], 2.55, { dreh: -22, bisse: 1 })); ebene(k, F, () => figur(k, 'dug', { at: [1130, 1040, 330], dreh: 24, emo: 'shocked', look: [.8, -.7], arms: { L: [.95, -.7, 'open', 0, 'front'], R: [.95, -.7, 'open', 0, 'front'] } })); } }],
    text: x => { x.save(); x.beginPath(); x.moveTo(985, 0); x.lineTo(885, 1080); x.strokeStyle = '#fff'; x.lineWidth = 18; x.stroke(); x.restore(); schrift(x, [['TAG 1', '#fff']], 430, 118, 180, { rot: -2 }); schrift(x, [['TAG 6', '#ffe11f']], 1440, 118, 180, { rot: -2 }); } },
};
(async () => {
  await Promise.all(global.WARTE || []); const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [cv, x] = neu();
    for (const [i, t] of b.teile.entries()) { const set = `thumb${n}_${i}`; await kulisse(set, ...t.bild); const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set, opt: { blur: t.blur, vig: .12 }, i: 0, id: set, fn: t.fn }, cx, .8); if (t.form) { x.save(); t.form(x); x.clip(); } x.drawImage(c, 0, 0); if (t.form) x.restore(); }
    const [z, y] = neu(); y.filter = 'saturate(1.3) contrast(1.06)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
