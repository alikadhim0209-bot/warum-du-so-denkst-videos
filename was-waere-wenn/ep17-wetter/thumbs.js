// V2=1 node ep17-wetter/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720). Je Bild genau eine Idee, nichts verraet den Hund:
// 1 = DU mit einer Traene, Flehende daneben, halb Sonne, halb Unwetter · 2 = DU lacht, dahinter die riesige Sonne, der Boden reisst · 3 = Wieland in Regenmantel und Schirm in der Hitze
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const { neu, ebene, schrift, tropfen, strahlen, F, ruhe, INK } = require('../engine/thumbkit');
const W = 1920, H0 = 1080, EP = 'ep17-wetter', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
const H = require('./shots3d/_h')(T); require('./cast'); require('./requisiten');
const leer = () => { const c = C.createCanvas(2112, 1188); C.plates.set('thumb17', { name: 'thumb17', anchors: {}, v: new Map(), img: c }); }; leer();
const flach = (k, fn, davor = true) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); fn(c); }, davor);
const verlauf = (c, y0, y1, ...f) => { const g = c.createLinearGradient(0, y0, 0, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
const wolke = (k, x, y, s, o = {}) => { const q = Object.create(k); q.p3 = () => ({ x, y, z: 9, ppm: s }); q.draw = (...a) => k.draw(...a); H.wolke(q, 1, { welt: [0, 0, 0], dunkel: 1, ...o }); };
const sonne = (k, x, y, r) => { strahlen(k, x, y, 'rgba(255,246,170,.5)', 22); flach(k, c => { const g = c.createRadialGradient(x, y, r * .6, x, y, r * 3); g.addColorStop(0, 'rgba(255,240,120,.95)'); g.addColorStop(1, 'rgba(255,220,60,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H0); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#ffe11f'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#fff8c8'; c.stroke(); }); };
const blitz = (c, x, y, s, sp = 1) => { c.save(); c.translate(x, y); c.scale(s * sp, s); c.beginPath(); [[0, 0], [-70, 170], [-14, 160], [-84, 350], [70, 120], [12, 128], [64, 0]].forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.closePath(); c.lineJoin = 'round'; c.shadowColor = '#fff6a0'; c.shadowBlur = 60; c.lineWidth = 22; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#ffe11f'; c.fill(); c.restore(); };
const boden = (c, y, f1, f2) => { c.beginPath(); c.moveTo(0, y + 30); c.quadraticCurveTo(960, y - 40, W, y + 30); c.lineTo(W, H0); c.lineTo(0, H0); c.closePath(); c.fillStyle = verlauf(c, y, H0, f1, f2); c.fill(); };
const risse = (c, y) => { c.strokeStyle = 'rgba(90,48,20,.75)'; c.lineCap = 'round'; for (let i = 0; i < 34; i++) { let x = C.rnd(i * 5 + 2) * W, q = y + 30 + C.rnd(i * 7 + 1) * (H0 - y); c.lineWidth = 4 + (q - y) / 60; c.beginPath(); c.moveTo(x, q); for (let j = 0; j < 4; j++) { x += (C.rnd(i * 11 + j) - .5) * 190; q += (C.rnd(i * 13 + j) - .4) * 46; c.lineTo(x, q); } c.stroke(); } };
const fig = (k, n, o, e = F) => ebene(k, e, () => k.actor(n, { ...ruhe, ...o })), K0 = { rand: 8, farbe: '#fff' }, FLEH = { L: [.35, -.35, 'open', 0, 'front'], R: [.35, -.35, 'open', 0, 'front'] };
const B = {
  1: { fn: k => { k.cam([960, 540, 1]); flach(k, c => { c.fillStyle = verlauf(c, 0, 900, '#23a8ff', '#bdf0ff'); c.fillRect(0, 0, 960, H0); c.fillStyle = verlauf(c, 0, 900, '#0b0a2c', '#3b3f7c'); c.fillRect(960, 0, 960, H0); });
      k.draw(() => { }, true); flach(k, c => { c.save(); c.beginPath(); c.rect(0, 0, 960, H0); c.clip(); c.restore(); }); sonne(k, 250, 200, 125); flach(k, c => { c.fillStyle = verlauf(c, 0, 900, '#0b0a2c', '#3b3f7c'); c.fillRect(960, 0, 960, H0); boden(c, 900, '#d9b65a', '#8a6326'); });
      wolke(k, 1600, 190, 800); flach(k, c => { blitz(c, 1400, 300, .75); blitz(c, 1850, 280, .75, -1); });
      fig(k, 'sommer', { at: [270, 1500, 690], dreh: 30, emo: 'worried', look: [.9, -.1], arms: FLEH }, K0); fig(k, 'harms', { at: [1650, 1470, 690], dreh: -30, emo: 'worried', look: [-.9, -.1], arms: FLEH }, K0);
      fig(k, 'du', { at: [960, 1540, 900], emo: 'worried', look: [0, 0], arms: { L: [.2, .9, 'relax'], R: [.2, .9, 'relax'] } }); }, text: x => { tropfen(x, 1096, 716, 1.6); schrift(x, [['WEIN ', '#fff'], ['DOCH!', '#ffe11f']], 960, 950, 230, { rot: -2 }); } },
  2: { fn: k => { k.cam([960, 540, 1]); flach(k, c => { c.fillStyle = verlauf(c, 0, 900, '#ff9d1f', '#ffe48a'); c.fillRect(0, 0, W, H0); }); sonne(k, 1330, 470, 560); flach(k, c => { boden(c, 780, '#d8a24a', '#9a5f22'); risse(c, 800); });
      fig(k, 'du', { at: [1330, 1800, 1080], dreh: -12, emo: 'laugh', look: [-.3, 0], arms: { L: [.2, .9, 'relax'], R: [.2, .9, 'relax'] } }); ; },
    text: x => { schrift(x, [['BITTE', '#fff']], 440, 420, 210, { rot: -4 }); schrift(x, [['NICHT', '#ffe11f']], 440, 630, 230, { rot: -4 }); schrift(x, [['LACHEN', '#fff']], 440, 840, 190, { rot: -4 }); } },
  3: { fn: k => { k.cam([960, 540, 1]); flach(k, c => { c.fillStyle = verlauf(c, 0, 900, '#0f7fe0', '#8fe0ff'); c.fillRect(0, 0, W, H0); }); sonne(k, 1610, 230, 150); flach(k, c => { boden(c, 850, '#e0bd62', '#a06f2c'); risse(c, 880); });
      fig(k, 'bad3', { at: [330, 1330, 590], dreh: 20, emo: 'laugh', look: [.8, 0] }, K0); fig(k, 'bad7', { at: [1610, 1330, 590], dreh: -20, emo: 'laugh', look: [-.8, 0] }, K0);
      fig(k, 'wieland', { at: [960, 1500, 800], emo: 'determined', look: [0, -.3], arms: { L: [.46, .3, 'grip', 0, 'front'], R: [.14, .9, 'relax'] }, hold: { L: { p: 'schirm17', auf: 1, s: 1 } } }); }, text: x => schrift(x, [['ER WEISS ES', '#ffe11f']], 960, 950, 200, { rot: -2 }) },
};
(async () => {
  await Promise.all(global.WARTE || []); const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'thumb17', opt: { blur: 0, vig: .1 }, i: 0, id: 'thumb' + n, fn: b.fn }, cx, .8);
    const [z, y] = neu(); y.filter = 'saturate(1.2) contrast(1.05)'; y.drawImage(c, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
