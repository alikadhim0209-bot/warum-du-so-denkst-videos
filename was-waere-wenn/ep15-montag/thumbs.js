// V2=1 node ep15-montag/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, fuer YouTube). Je Bild genau eine Idee:
// 1 = Busfahrer als Zahnarzt · 2 = Friseur als Pilot · 3 = Oma in der vierten Klasse
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, ebene, schrift, F, ruhe, boden } = require('../engine/thumbkit');
const W = 1920, H = 1080, EP = 'ep15-montag', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
require('./cast'); require('./shots3d/_h')(T); for (const f of ['01_zahnarzt', '02_losung']) require('./shots3d/' + f)(() => { }, T); // nur wegen der Requisiten (d_stuhl, e15_bohrer, d2_anleitung)
// Hintergruende in Endqualitaet: uebergabe/ep15/platten (2016x1134, Filmbild in der Mitte). a = Bildpunkt + Zoom, b = wohin
async function kulisse(name, datei, a = [960, 540, 1], b = [960, 540], filter = 'none') {
  const img = await loadImage(path.join(C.ROOT, 'uebergabe/ep15/platten', datei)), c = C.createCanvas(2112, 1188), x = c.getContext('2d'), z = a[2]; x.imageSmoothingQuality = 'high'; x.filter = filter;
  x.drawImage(img, 96 + b[0] - (a[0] + 48) * z, 54 + b[1] - (a[1] + 27) * z, 2016 * z, 1134 * z); C.plates.set(name, { name, anchors: {}, v: new Map(), img: c });
}
const RUND = { rand: 12, farbe: '#fff' };
const figur = (k, n, o) => k.actor(n, { ...ruhe, ...o });
const licht = (k, x, y, f, st) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(x, y, 60, x, y, 1200); g.addColorStop(0, f); g.addColorStop(1, st); c.fillStyle = g; c.fillRect(0, 0, W, H); }, true);
const B = {
  // 1: der Zahnarzt ist seit heute Zahnarzt und eigentlich Busfahrer
  1: { teile: [{ bild: ['e11_zahnarzt_r_d_tot.jpg', [900, 560, 1.35], [960, 560]], blur: 5, fn: k => { k.cam([960, 540, 1]); licht(k, 1000, 480, 'rgba(255,255,255,1)', 'rgba(0,70,90,.6)');
    ebene(k, RUND, () => { k.prop('d_stuhl', { at: [520, 1210], s: 1.55, free: true, dreh: 12 }); figur(k, 'du', { at: [520, 1300, 620], dreh: 24, emo: 'shocked', look: [.9, -.1], arms: { L: [.2, .75, 'fist', 0, 'front'], R: [.35, .7, 'fist', 0, 'front'] } }); });
    ebene(k, F, () => figur(k, 'fahrer', { at: [1470, 1400, 660], dreh: -26, emo: 'joy', look: [-.8, .1], arms: { L: [.95, -.12, 'kraft', 0, 'front'], R: [.3, .85, 'relax'] }, hold: { L: { p: 'e15_bohrer', an: 1, s: 1.9, rot: -62 } } })); } }],
    text: x => schrift(x, [['ERST ', '#fff'], ['SEIT HEUTE', '#ffe11f']], 960, 118, 170, { rot: -2 }) },
  // 2: der Friseur sitzt im Cockpit und liest nach, wie man fliegt
  2: { teile: [{ bild: ['e15_klein_cockpit_vorn.jpg', [680, 520, 2.1], [960, 540]], blur: 5, fn: k => { k.cam([960, 540, 1]); licht(k, 960, 560, 'rgba(255,255,255,1)', 'rgba(0,30,110,.6)');
    ebene(k, F, () => figur(k, 'friseur', { at: [640, 1330, 690], dreh: 14, emo: 'happy', look: [.8, .2], arms: { L: [.25, .8, 'relax'], R: [.8, -.2, 'kraft', 0, 'front'] } }));
    ebene(k, RUND, () => k.prop('d2_anleitung', { at: [1390, 560], s: 3.1, rot: 6, free: true })); } }],
    text: x => schrift(x, [['ER IST ', '#fff'], ['FRISEUR', '#ffe11f']], 960, 960, 185, { rot: -2 }) },
  // 3: Frau Becker sitzt wieder in der Grundschule
  3: { teile: [{ bild: ['e5_klasse_t_d_reihe.jpg', [1100, 520, 1.25], [960, 540]], blur: 5, fn: k => { k.cam([960, 540, 1]); licht(k, 960, 560, 'rgba(255,255,255,1)', 'rgba(90,20,80,.55)');
    ebene(k, RUND, () => { figur(k, 'ki3', { at: [330, 1200, 520], dreh: 34, emo: 'shocked', look: [.9, -.1] }); figur(k, 'ki8', { at: [1640, 1200, 520], dreh: -34, emo: 'shocked', look: [-.9, -.1] }); });
    ebene(k, F, () => figur(k, 'becker', { at: [960, 1440, 740], sp: { ranzen: 1 }, dreh: 6, emo: 'smug', look: [0, 0], arms: { L: [.2, .85, 'relax'], R: [.62, -.98, 'index', 0, 'front'] } })); } }],
    text: x => schrift(x, [['83 JAHRE, ', '#fff'], ['4. KLASSE', '#ffe11f']], 960, 112, 165, { rot: -2 }) },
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
