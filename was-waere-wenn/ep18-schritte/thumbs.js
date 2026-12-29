// V2=1 node ep18-schritte/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720). Je Bild genau eine Idee, nichts verraet Mira vor der Tuer oder die Reihe:
// 1 = DU streckt sich zur Klingel, Zaehler rot auf 0 · 2 = Supermarkt voller Leute auf null, nur DU rennt mit der 3 · 3 = zwei Kinder am Bach, die Finger beruehren sich fast
// Hintergrund sind Stuetzbilder der Kulissen (build/fahrten, vorher sets/e18_*.py --fahrt s_halb, m_klingel, t_weit rechnen)
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, ebene, schrift, F, ruhe } = require('../engine/thumbkit');
const W = 1920, H0 = 1080, EP = 'ep18-schritte', E = C.loadEpisode(EP), CAST = require('./cast'), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
require('./shots3d/_h')(T);
C.plates.set('thumb18', { name: 'thumb18', anchors: {}, v: new Map(), img: C.createCanvas(2112, 1188) });
const BILD = {}, bild = f => path.join(C.ROOT, 'build/fahrten', f), flach = (k, fn, davor = true) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); fn(c); }, davor);
// Kulisse als Grund: Ausschnitt, Unschaerfe, dunkler Rand
const grund = (k, n, o = {}) => flach(k, c => { const b = BILD[n], s = (o.s || 1) * W / b.width, w = b.width * s, h = b.height * s; c.filter = `blur(${o.blur || 0}px) saturate(${o.sat || 1.25}) brightness(${o.hell || 1})`; c.drawImage(b, (W - w) / 2 + (o.x || 0), (H0 - h) / 2 + (o.y || 0), w, h); c.filter = 'none'; const g = c.createRadialGradient(W / 2, H0 / 2, 500, W / 2, H0 / 2, 1250); g.addColorStop(0, 'rgba(12,6,50,0)'); g.addColorStop(1, 'rgba(12,6,50,.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H0); });
const fig = (k, n, o, e = F) => ebene(k, e, () => k.actor(n, { ...ruhe, ...o })), K0 = { rand: 8, farbe: '#fff' };
const band = (k, x, y, zahl, s, rot = -6) => ebene(k, { rand: 10, farbe: '#fff', glanz: .4 }, () => k.draw(c => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.setTransform(k.ctx.getTransform()); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.scale(s, s); CAST.zahlband(c, zahl); c.restore(); }, true));
const B = {
  1: { grund: 'e18_strasse_m_klingel/k0.png', fn: k => { k.cam([960, 540, 1]); grund(k, 1, { x: 450, y: -90, s: 1.5 });
      fig(k, 'du', { at: [560, 1600, 1000], dreh: 24, kopf: 6, emo: 'scared', look: [.95, -.1], arms: { L: [.2, .9, 'relax', 0, 'front'], R: [1.25, -.95, 'point', 0, 'front'] } }); band(k, 300, 890, 0, 4.2, -8); }, text: x => schrift(x, [['NUR ', '#fff'], ['EINER!', '#ffe11f']], 1300, 935, 205, { rot: -3 }) },
  2: { grund: 'e18_klein_s_halb/k0.png', fn: k => { k.cam([960, 540, 1]); grund(k, 2, { blur: 5 });
      const st = { emo: 'deadpan', legs: 'stand', arms: 'down' }; fig(k, 'joghurt', { at: [330, 1270, 720], dreh: 22, look: [.8, 0], ...st }, K0); fig(k, 'leute12', { at: [1660, 1270, 700], dreh: -22, look: [-.8, 0], ...st }, K0);
      fig(k, 'du', { at: [1000, 1560, 900], emo: 'scared', look: [0, 0], arms: { L: [.3, .1, 'fist', 0, 'front'], R: [.35, .5, 'fist', 0, 'back'] }, legs: 'run' }); band(k, 640, 650, 3, 3, -8); band(k, 215, 735, 0, 2.6, 5); band(k, 1720, 735, 0, 2.6, -5); }, text: x => { schrift(x, [['BLEIB NICHT ', '#fff'], ['STEHEN', '#ffe11f']], 960, 960, 172, { rot: -2 }); } },
  3: { grund: 'e18_bach_t_weit/k0.png', fn: k => { k.cam([960, 540, 1]); grund(k, 3, { s: 1.5, y: -150, blur: 3 });
      fig(k, 'du', { at: [330, 1400, 800], dreh: 40, lean: 8, emo: 'worried', look: [.9, 0], arms: { L: [.15, .9, 'relax', 0, 'front'], R: [1.6, -.8, 'open', 0, 'front'] } }); fig(k, 'mira', { at: [1590, 1400, 800], dreh: -40, lean: -8, emo: 'worried', look: [-.9, 0], arms: { R: [.15, .9, 'relax', 0, 'front'], L: [1.6, -.8, 'open', 0, 'front'] } }); },
    text: x => schrift(x, [['1 SCHRITT ', '#ffe11f'], ['FEHLT', '#fff']], 960, 955, 200, { rot: -2 }) },
};
(async () => {
  await Promise.all(global.WARTE || []); const a = process.argv.slice(2).filter(q => q !== EP), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [c, cx] = neu(); BILD[n] = await loadImage(bild(b.grund)); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'thumb18', opt: { blur: 0, vig: .1 }, i: 0, id: 'thumb' + n, fn: b.fn }, cx, .8);
    const [z, y] = neu(); y.filter = 'saturate(1.15) contrast(1.05)'; y.drawImage(c, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 92)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
