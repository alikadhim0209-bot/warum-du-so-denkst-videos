// V2=1 node ep20-geschenke/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720). Je Bild genau eine Idee, nichts verraet, was auf dem Zettel steht oder von wem er ist:
// 1 = Haus am Seil, der Zettel riesig davor, DU erschrocken · 2 = DU unter dreihundert Geschenken · 3 = Uwe zieht mit aller Kraft, der Zettel bewegt sich nicht
// Hintergrund sind Stuetzbilder der Kulissen (build/fahrten): zettel_l, k06_voll_g, k01_riesig_l. Fuer die Endfassung vorher in voller Groesse rechnen (ohne FAHRT_MASS)
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, ebene, schrift, F, ruhe } = require('../engine/thumbkit');
const W = 1920, H0 = 1080, EP = 'ep20-geschenke', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
require('./cast'); require('./requisiten'); require('./shots3d/_h')(T);
C.plates.set('thumb20', { name: 'thumb20', anchors: {}, v: new Map(), img: C.createCanvas(2112, 1188) });
const BILD = {}, bild = f => path.join(C.ROOT, 'build/fahrten', f), flach = (k, fn, davor = true) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); fn(c); }, davor);
const grund = (k, n, o = {}) => flach(k, c => { const b = BILD[n], s = (o.s || 1) * W / b.width, w = b.width * s, h = b.height * s; c.imageSmoothingQuality = 'high'; c.filter = `blur(${o.blur || 0}px) saturate(${o.sat || 1.3}) brightness(${o.hell || 1})`; c.drawImage(b, (W - w) / 2 + (o.x || 0), (H0 - h) / 2 + (o.y || 0), w, h); c.filter = 'none'; const g = c.createRadialGradient(W / 2, H0 / 2, 560, W / 2, H0 / 2, 1300); g.addColorStop(0, 'rgba(12,6,50,0)'); g.addColorStop(1, 'rgba(12,6,50,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H0); });
const fig = (k, n, o, e = F) => ebene(k, e, () => k.actor(n, { ...ruhe, ...o }));
const B = {
  1: { grund: 'e20_haus_zettel_l/k0.png', fn: k => { k.cam([960, 540, 1]); grund(k, 1, { s: 1.1, x: -90, y: -60 });
      fig(k, 'du', { at: [1660, 1440, 800], dreh: -30, emo: 'scared', look: [-.8, .75], arms: 'down' }); }, text: x => { schrift(x, [['NICHT', '#fff']], 380, 740, 200, { rot: -4 }); schrift(x, [['ANFASSEN', '#ffe11f']], 470, 930, 178, { rot: -4 }); } },
  2: { grund: 'e20_zimmer_k06_voll_g/k0.png', fn: k => { k.cam([960, 540, 1]); grund(k, 2, { s: 1.18, y: 95, sat: 1.4 });
      fig(k, 'du', { at: [960, 1440, 800], emo: 'surprised', look: [0, -.9], pitch: -.2, arms: { L: [.75, -.55, 'open', 0, 'front'], R: [.75, -.55, 'open', 0, 'front'] } }); }, text: x => schrift(x, [['ZU ', '#fff'], ['LEICHT!', '#ffe11f']], 960, 965, 215, { rot: -2 }) },
  3: { grund: 'e20_haus_k01_riesig_l/k0.png', fn: k => { k.cam([960, 540, 1]); grund(k, 3, { s: 1.1, x: -40, y: 54 });
      fig(k, 'uwe', { at: [1165, 1160, 600], dreh: -62, lean: 14, emo: 'strain', look: [-.8, .4], arms: { L: [1.25, -.5, 'kraft', 0, 'front'], R: [-1.35, -.36, 'kraft', 0, 'front'] } }, { rand: 8, farbe: '#fff' }); }, text: x => schrift(x, [['NUR EIN ', '#fff'], ['ZETTEL?', '#ffe11f']], 960, 960, 190, { rot: -2 }) },
};
(async () => {
  await Promise.all(global.WARTE || []); const a = process.argv.slice(2).filter(q => q !== EP), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [c, cx] = neu(); BILD[n] = await loadImage(bild(b.grund)); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'thumb20', opt: { blur: 0, vig: .1 }, i: 0, id: 'thumb' + n, fn: b.fn }, cx, .8);
    const [z, y] = neu(); y.filter = 'saturate(1.15) contrast(1.05)'; y.drawImage(c, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 90)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
