// V2=1 node ep09-schatten/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Machart wie Folge 1: riesige Gesichter, dicke schraege Schrift, Glanz und heller Rand. Das Zeichen der Folge ist der blaue Schattenriss von DU, der schon etwas anderes tut.
// Kulissen: erstes Stuetzbild (k0.png, halbe Groesse reicht) der Fahrten in build/fahrten, weichgezeichnet.
process.env.V2 = '1';
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), Z = require('../engine/thumbkit'), fs = require('fs'), path = require('path');
const { loadImage } = require('@napi-rs/canvas'), { W, H, neu, INK, ebene, schrift, pfeil, schreck, tropfen, strahlen, F, ruhe } = Z;
const E = C.loadEpisode('ep09-schatten'), h = require('./shots3d/_h')(() => { }, { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf }, 1);
const fig = (k, n, o) => h.A(k, n, undefined, undefined, { ...ruhe, ...o }), klar = (k, fn) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); fn(c); }, true);
const bilder = {}, lade = async f => { const d = path.join(C.ROOT, 'build/fahrten', f); bilder[f] = { im: await loadImage(path.join(d, 'k0.png')), mass: JSON.parse(fs.readFileSync(path.join(d, 'fahrt.json'))).mass }; };
// Kulisse: z = Vergroesserung, dx/dy = Verschiebung, farbe = Ton, licht = [x, y, farbe], rand = Farbe am Bildrand
const kulisse = (k, f, o = {}) => klar(k, c => { const z = (o.z || 1.04) / bilder[f].mass, im = bilder[f].im; c.save(); c.imageSmoothingQuality = 'high'; c.filter = `blur(${o.blur || 4}px)`; c.translate(960 + (o.dx || 0), 540 + (o.dy || 0)); c.scale(z, z); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore(); c.filter = 'none';
  if (o.farbe) { c.globalCompositeOperation = 'overlay'; c.fillStyle = o.farbe; c.fillRect(0, 0, W, H); } const [x, y, l] = o.licht || [960, 500, 'rgba(255,255,255,.9)'], g = c.createRadialGradient(x, y, 60, x, y, 1150); g.addColorStop(0, l); g.addColorStop(1, o.rand || 'rgba(10,0,90,.7)'); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; });
// Schattenriss: Figur auf eigener Ebene, einfarbig blau. m = Verzerrung [a, b, c, d, e, f] (liegt leicht schraeg wie ein Schatten), schein = heller Hof dahinter
const riss = (k, o, fn) => { const alt = k.ctx, [c, x] = neu(); x.setTransform(alt.getTransform()); k.ctx = x; try { fn(); } finally { k.ctx = alt; } x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; const g = x.createLinearGradient(0, o.y0 || 100, 0, o.y1 || 1000); g.addColorStop(0, o.f0 || '#1a2fb4'); g.addColorStop(1, o.f1 || '#0d1670'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  klar(k, q => { if (o.m) q.transform(...o.m); if (o.schein) { const [s, sx] = neu(); sx.drawImage(c, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = o.schein; sx.fillRect(0, 0, W, H); q.filter = `blur(${o.hof || 26}px)`; q.drawImage(s, 0, 0); q.drawImage(s, 0, 0); } q.filter = `blur(${o.weich || 1.5}px)`; q.globalAlpha = o.a || .93; q.drawImage(c, 0, 0); q.filter = 'none'; }); };
// Tempostriche: [x, y, laenge, dicke]
const tempo = (k, L, f = '#fff') => klar(k, c => { for (const [x, y, l, d] of L) { const g = c.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, f); c.strokeStyle = g; c.lineWidth = d || 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); } });
const vorn = (a, u, hand, v = .5) => [a, u, hand, 0, 'front', undefined, v], ROT = '#d8141f', LANG = { ...(E.cast.du.dims || {}), leg: 235, hr: 128 }, FALL = { sp: { dims: { ...LANG, hr: 165, leg: 210 } }, dreh: 20, rot: 58, tilt: -16, legs: 'jump', arms: { L: vorn(1, -.12, 'open', .05), R: vorn(1, -.3, 'open', .1) } };

const ente = (k, X, Y, s, o) => klar(k, c => { c.translate(X, Y); c.rotate((o.rot || 0) * Math.PI / 180); c.scale(s, s); P.draw(c, 'e9_ente', { dreh: 90, ...o }, 0); });

// Angebissene Frikadelle auf der Gabel, nur als Umriss: Zinken sichtbar, zwei Bissboegen zum Mund hin
const gabel = (c, X, Y, rot) => { c.translate(X, Y); c.rotate(rot); c.lineCap = 'round'; c.lineJoin = 'round'; const L = (p, w) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineWidth = w; c.stroke(); }; for (const d of [-1, 0, 1]) L([[d * 30, 20], [d * 30, 112]], 13); L([[-30, 112], [-22, 132], [22, 132], [30, 112]], 16); L([[0, 130], [0, 320]], 26);
  const [f, x] = neu(); x.translate(300, 300); x.beginPath(); x.ellipse(0, 0, 122, 66, 0, 0, 7); x.fill(); x.globalCompositeOperation = 'destination-out'; for (const [a, b, q] of [[-112, -34, 40], [-104, 28, 44]]) { x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); } c.drawImage(f, -300, -300); };

const B = {
  // 1: Die Regel auf einen Blick. DU steht noch da, der eigene Schatten rennt schon los, mit einer Ente unterm Arm. M neigt den Umriss nach vorn wie einen langen Schatten auf dem Boden
  1: { kap: 'hook', teile: [{ fahrt: 'e9_schulhof_t_boden', fn: k => {
    kulisse(k, 'e9_schulhof_t_boden', { z: 1.95, dx: 700, dy: -540, blur: 4, farbe: 'rgba(255,190,60,.35)', licht: [1250, 560, 'rgba(255,255,230,1)'], rand: 'rgba(120,20,60,.6)' });
    tempo(k, [[880, 560, 230, 18], [840, 700, 250, 18], [900, 840, 220, 18]]);
    const M = [1, 0, -.26, 1, 215, 0], RENN = { at: [1315, 1035, 520], sp: { dims: { ...LANG, leg: 330 } }, dreh: 84, legs: 'run', freq: 0, phase: .2, lean: 16, arms: { L: vorn(.05, .5, 'fist', .62), R: vorn(.05, .42, 'fist', .6) } };
    riss(k, { schein: '#fff', m: M }, () => { fig(k, 'du', RENN); ente(k, 1555, 715, 2.25, { mode: 'arm', rot: -10 }); });
    ebene(k, F, () => fig(k, 'du', { at: [450, 1600, 790], dreh: 26, kopf: 8, emo: 'shocked', look: [.9, .1], arms: 'down' }));
  } }], text: x => { schrift(x, [['+60 ', '#ffe11f'], ['MIN', '#fff']], 1210, 118, 210, { rot: -2 }); } },
  // 2: Schattentheater. DU hebt das Schwert, auf dem Laken isst der Prinz schon
  2: { kap: 'prinz', teile: [{ fahrt: 'e9_aula_v_laken', fn: k => {
    kulisse(k, 'e9_aula_v_laken', { z: 1.5, dx: -130, dy: 40, blur: 3, licht: [700, 520, 'rgba(255,255,255,1)'], rand: 'rgba(90,0,60,.7)' });
    riss(k, { y0: 200, y1: 1000 }, () => { fig(k, 'duprinz', { at: [540, 1560, 740], dreh: 78, arms: { L: [.18, .93, 'relax'], R: vorn(0, .1, 'grip', .9) } });
      klar(k, c => { c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(545, 735); c.lineTo(880, 610); c.lineTo(880, 850); c.closePath(); c.fill(); c.globalCompositeOperation = 'source-over'; gabel(c, 846, 712, -.2); }); });
    ebene(k, F, () => fig(k, 'duprinz', { at: [1400, 1560, 740], dreh: -24, kopf: -8, emo: 'shocked', look: [-.9, -.1], arms: { L: [.18, .93, 'relax'], R: vorn(.85, .1, 'grip', .3) }, schwert: { rot: 14 } }));
  } }], text: x => { schrift(x, [['ER ISST ', '#fff'], ['SCHON?!', '#ffe11f']], 960, 112, 172, { rot: -1.5 }); } },
  // 3: Erst faellt der Schatten, eine Stunde spaeter DU: gleiche Haltung, gleiche Stelle. Arme und Beine muessen ganz im Bild sein, sonst ist der Umriss auf dem Handy nur ein blauer Fleck
  3: { kap: 'kissen', teile: [
    { fahrt: 'flur_n1', fn: k => { kulisse(k, 'flur_n1', { z: 2.6, dx: -2050, dy: 250, blur: 5, farbe: 'rgba(255,190,30,.35)', licht: [470, 560, 'rgba(255,255,240,1)'] });
      riss(k, { y0: 200, schein: 'rgba(255,255,255,.8)' }, () => fig(k, 'du', { at: [235, 985, 540], ...FALL })); } },
    { fahrt: 'flur_n1', schnitt: [1010, 900], fn: k => { kulisse(k, 'flur_n1', { z: 2.6, dx: -1090, dy: 250, blur: 5, farbe: 'rgba(255,20,90,.55)', rand: 'rgba(120,0,60,.6)', licht: [1430, 560, 'rgba(255,255,255,1)'] }); strahlen(k, 1450, 640, 'rgba(255,225,120,.38)');
      ebene(k, F, () => fig(k, 'du', { at: [1165, 985, 540], ...FALL, emo: 'shocked', look: [.3, .5] })); } }],
    text: x => { x.beginPath(); x.moveTo(1010, -10); x.lineTo(900, 1090); x.lineWidth = 20; x.strokeStyle = '#fff'; x.stroke();
      schrift(x, [['16:05', '#ffe11f']], 470, 112, 176, { rot: -2 }); schrift(x, [['17:05', '#fff']], 1450, 112, 176, { rot: -2, rand: ROT, aussen: '#fff' }); } },
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters.find(c => c.id === b.kap), [cv, x] = neu();
    for (const [i, T] of b.teile.entries()) { if (!bilder[T.fahrt]) await lade(T.fahrt); const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'e9_bild', opt: { vig: .12 }, i: 0, id: `thumb${n}_${i}`, fn: T.fn }, cx, .8); x.save(); if (T.schnitt) { x.beginPath(); x.moveTo(T.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(T.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); }
    const [z, y] = neu(); y.filter = 'saturate(1.35) contrast(1.08)'; y.drawImage(cv, -12, 0, W * 1.0125, H * 1.0125); y.filter = 'none'; b.text(y); // 1 % groesser: der Lichtsaum am unteren Bildrand faellt weg
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
