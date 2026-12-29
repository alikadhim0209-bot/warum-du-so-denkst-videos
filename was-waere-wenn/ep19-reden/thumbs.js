// V2=1 LEBEN=1 node ep19-reden/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, fuer YouTube). Je Bild genau eine Idee, nichts verraet Benno oder die Halle:
// 1 = volle Klasse, neben DU ein leerer Stuhl, auf dem ein Umriss leuchtet · 2 = DU redet, von unten loest er sich auf · 3 = Frau Voss am Tisch, der dritte Teller, der leere Stuhl
// Gerechnet wird in den Kulissen des Films: ein Shot leiht seine Fahrt, die Szene darin ist eigen.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path');
const { neu, ebene, schrift, pfeil, F } = require('../engine/thumbkit');
const W = 1920, H_ = 1080, E = C.loadEpisode('ep19-reden'), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf }, rnd = C.rnd;
const H = require('./shots3d/_h')(T), Q = require('./shots3d/_teil_a')(T, H), { A, G } = H;
const licht = (k, x, y, f, st, r = 1200) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(x, y, 60, x, y, r); g.addColorStop(0, f); g.addColorStop(1, st); c.fillStyle = g; c.fillRect(0, 0, W, H_); }, true);
// Umriss eines Unbekannten: nur eine leuchtende Form, kein Gesicht, keine Merkmale
const umriss = (k, welt, o, kante = 9e3) => { const [f, fx] = neu(), alt = k.ctx, q3 = k.q3; k.ctx = fx; k.q3 = Object.create(q3, { tiefe: { value: undefined } }); try { A(k, 'k4', welt, { ...o, licht: 0, schatten: 0, shadow: false }); } finally { k.ctx = alt; k.q3 = q3; } const [s, sx] = neu(), [r, rx] = neu(); fx.setTransform(1, 0, 0, 1, 0, 0); fx.clearRect(0, kante, W, H_); { const im = fx.getImageData(0, 0, W, H_), q = im.data; for (let i = 3; i < q.length; i += 4) q[i] = q[i] > 215 ? 255 : 0; sx.putImageData(im, 0, 0); } sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fff'; sx.fillRect(0, 0, W, H_);
  for (let i = 0; i < 40; i++) rx.drawImage(s, Math.cos(i * Math.PI / 20) * 11, Math.sin(i * Math.PI / 20) * 11); rx.globalCompositeOperation = 'destination-out'; rx.drawImage(s, 0, 0);
  k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'blur(26px)'; c.drawImage(r, 0, 0); c.drawImage(r, 0, 0); c.filter = 'none'; c.globalAlpha = .42; c.drawImage(s, 0, 0); c.globalAlpha = 1; c.drawImage(r, 0, 0); }, true); };
const OHNE = [2, 3];   // hinter dem leeren Stuhl sitzt niemand, sonst stoert ein Gesicht den Umriss
const B = {
  1: { shot: 'stuhl#13', fn: k => { k.weg([.62, .62]); k.cam([960, 560, 1]); Q.klasse(k, { ohne: OHNE }); licht(k, 620, 620, 'rgba(255,255,255,.75)', 'rgba(60,0,110,.62)'); const kante = k.p3(.6, -1.38, .715).y;
      A(k, 'anton', [-.8, -1.72], { ...G.sitzt('anton', { hoehe: .455 }), blick: 70, emo: 'joy', talk: .8, arms: 'lap' });
      ebene(k, { ...F, rand: 9, farbe: '#fff' }, () => A(k, 'du', [.02, -1.72], { schatten: 0, shadow: false, ...G.sitzt('du', { hoehe: .455 }), blick: 62, kopf: 12, emo: 'shocked', look: [-.9, .05], talk: .9, arms: { L: [.75, .12, 'point', 0, 'front'], R: [.2, .6, 'relax', 0, 'front'] } }));
      umriss(k, [.82, -1.72], { ...G.sitzt('k4', { hoehe: .455 }), blick: 90, arms: 'lap', sp: { rucksack: 0 }, tiefe: -2 }, kante); },
    text: x => { schrift(x, [['WER SITZT DA?', '#ffe11f']], 960, 940, 230, { rot: -2 }); pfeil(x, [130, 160], [110, 330], [330, 430]); } },
  2: { shot: 'stuhl#5', fn: k => { k.weg([.2, .2]); k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(1500, 0, 1920, 0); g.addColorStop(0, 'rgba(26,8,70,0)'); g.addColorStop(1, 'rgba(26,8,70,.92)'); c.fillStyle = g; c.fillRect(1500, 0, 420, H_); }, true); licht(k, 900, 480, 'rgba(255,255,255,.8)', 'rgba(20,0,110,.7)');
      const [f, fx] = neu(), alt = k.ctx; k.ctx = fx; try { ebene(k, { ...F, rand: 10, farbe: '#fff' }, () => A(k, 'du', [.0, -1.72], { schatten: 0, shadow: false, ...G.sitzt('du', { hoehe: .455 }), blick: 90, emo: 'shocked', look: [0, .5], talk: 1, arms: { L: [.55, -.25, 'open', 0, 'front'], R: [.55, -.25, 'open', 0, 'front'] } })); } finally { k.ctx = alt; }
      fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalCompositeOperation = 'destination-out'; const g = fx.createLinearGradient(0, 760, 0, 1010); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); fx.fillStyle = g; fx.fillRect(0, 760, W, 400);
      for (let i = 0; i < 1500; i++) { const u = Math.pow(rnd(i + 9), .6), y = 640 + 420 * u, r = 3 + 17 * u * rnd(i + 4); fx.beginPath(); fx.arc(300 + 1320 * rnd(i), y, r, 0, 7); fx.fill(); }
      k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f, 0, 0); for (let i = 0; i < 260; i++) { const y = 660 + 400 * rnd(i + 2), X = 520 + 880 * rnd(i); c.fillStyle = ['#ffd23e', '#ffffff', '#e8b48a', '#ffe9a0'][i % 4]; c.globalAlpha = .4 + .6 * rnd(i + 5); c.beginPath(); c.arc(X, y, 2 + 8 * rnd(i + 7), 0, 7); c.fill(); } c.globalAlpha = 1; }, true); },
    text: x => { schrift(x, [['BLOSS NICHT', '#fff']], 470, 150, 150, { rot: -4 }); schrift(x, [['AUFHÖREN!', '#ffe11f']], 1360, 930, 190, { rot: -4 }); } },
  3: { shot: 'pfeffer#9', t: 2.0, text: x => { schrift(x, [['ER SITZT DOCH DA', '#ffe11f']], 960, 945, 200, { rot: -2 }); pfeil(x, [150, 180], [120, 420], [330, 560]); } },
};
(async () => {
  await Promise.all(global.WARTE || []); const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) { const b = B[n], s = E.shots.find(s => s.id === b.shot), t = s.t0 + (b.t || .9); if (b.fn) s.fn = b.fn; if (E.shots[s.i - 1]) await C.preload(E, [E.shots[s.i - 1], s], { zeiten: [t] }); const [cv, x] = neu(); C.frame(E, x, t);
    const [z, y] = neu(); y.filter = 'saturate(1.3) contrast(1.06)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y); const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n); }
})().catch(e => { console.error(e.stack); process.exit(1); });
