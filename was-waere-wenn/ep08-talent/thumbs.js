// V2=1 node ep08-talent/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Machart wie Folge 1: riesige Gesichter, dicke schraege Schrift, Glanz und heller Rand um jede Figur. Kulissen = Stuetzbild (k0.png) der Fahrten in build/fahrten.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), TK = require('../engine/thumbkit'), fs = require('fs'), path = require('path');
const { W, H, neu, ebene, schrift, strahlen, F, ruhe } = TK, D = Math.PI / 180;
const E = C.loadEpisode('ep08-talent'), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
const N = require('./shots3d/_h')(() => { }, T, 1); // Requisiten e8_* anmelden
const GRAU = '#a9abb0', ROT = '#ff3a2a', LILA = '#b04dff', BLAU = '#2f8bff';

const bilder = {}, lade = async f => bilder[f] = await require('@napi-rs/canvas').loadImage(path.join(C.ROOT, 'build/fahrten', f, 'k0.png'));
// Kulisse: Fahrtbild weich und satt; z = Vergroesserung, dx/dy = Verschiebung, licht = [x, y, farbe], rand = Farbe am Bildrand
const kulisse = (k, f, o = {}) => k.draw(c => { const z = o.z || 1.04; c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.filter = `blur(${o.blur || 4}px)`; c.translate(960 + (o.dx || 0), 540 + (o.dy || 0)); c.scale(o.spiegel ? -z : z, z); c.drawImage(bilder[f], -960, -540, W, H); c.restore(); c.filter = 'none';
  if (o.farbe) { c.globalCompositeOperation = 'overlay'; c.fillStyle = o.farbe; c.fillRect(0, 0, W, H); } const [x, y, h] = o.licht || [960, 500, 'rgba(255,255,255,.9)'], g = c.createRadialGradient(x, y, 60, x, y, 1150); g.addColorStop(0, h); g.addColorStop(1, o.rand || 'rgba(10,0,90,.7)'); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }, true);
const klar = (k, fn) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); fn(c); }, true);
const req = (c, n, x, y, s, rot, o = {}) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(s, s); P.draw(c, n, o, 0); c.restore(); };
// leuchtende Hand: farbiger Schein hinter der Figur bzw. darueber
const schein = (k, x, y, r, f, a = 1) => klar(k, c => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, f); g.addColorStop(.45, f + 'aa'); g.addColorStop(1, f + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); });
// Talent-Punkt wie im Video: weisser Kern, farbiger Hof
const talent = (k, x, y, s, f, a = 1) => klar(k, c => req(c, 'e8_punkt', x, y, 1, 0, { f, s2: s, deck: a }));
// Schweif hinter einem fliegenden Ball
const schweif = (k, a, b, w) => klar(k, c => { const g = c.createLinearGradient(...a, ...b); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.95)'); c.strokeStyle = g; c.lineCap = 'round'; const n = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; for (const [q, l] of [[-1, .25], [0, 0], [1, .3]]) { const X = Math.cos(n) * w * q, Y = Math.sin(n) * w * q; c.lineWidth = w * .34; c.beginPath(); c.moveTo(a[0] + (b[0] - a[0]) * l + X, a[1] + (b[1] - a[1]) * l + Y); c.lineTo(b[0] + X, b[1] + Y); c.stroke(); } });

const B = {
  // 1: Null zu acht. Der Torwart laesst den Ball gut gelaunt rein, seine Hand ist grau. Du faengst auf der Tribuene mit links
  1: { kap: 'hook', fahrten: ['e8_stadion_block', 'e8_stadion_tor'], teile: [{ fn: k => {
    kulisse(k, 'e8_stadion_block', { z: 1.5, dx: 60, dy: -60, blur: 5, farbe: 'rgba(50,30,220,.42)', licht: [480, 480, 'rgba(190,170,255,.9)'] });
    schein(k, 170, 850, 380, ROT, 1);
    ebene(k, F, () => k.actor('du14s', { at: [455, 1330, 610], ...ruhe, dreh: 16, emo: 'shocked', look: [.6, -.1], arms: { L: [.46, .46, 'grip', 0, 'front'], R: [.62, -.5, 'open', 0, 'front'] }, hold: { L: N.halt('du14s', 'e8_pommes', { s: 2, x: 0, y: -14 }) } }));
    ebene(k, { rand: 10, farbe: '#fff', leuchten: 26 }, () => klar(k, c => req(c, 'e8_ball', 880, 474, 1, 10, { r: 118 })));
  } }, { schnitt: [1090, 940], fn: k => {
    kulisse(k, 'e8_stadion_tor', { z: 1.95, dx: 560, dy: -60, blur: 3, licht: [1450, 420, 'rgba(255,255,255,.9)'] });
    schweif(k, [1540, 130], [1755, 330], 80);
    ebene(k, { rand: 9, farbe: '#fff' }, () => klar(k, c => req(c, 'e8_ball', 1790, 365, 1, 40, { r: 92 })));
    ebene(k, F, () => k.actor('torwart', { at: [1412, 1430, 550], ...ruhe, dreh: 12, emo: 'joy', arms: { L: [.52, .02, 'open', 0, 'front'], R: [.46, -.22, 'open', 0, 'front'] }, sp: { handFarbe: { L: GRAU } } }));
  } }], text: x => { x.beginPath(); x.moveTo(1090, -10); x.lineTo(940, 1090); x.lineWidth = 18; x.strokeStyle = '#fff'; x.stroke(); schrift(x, [['0:8', '#ffe11f']], 1270, 130, 250, { rot: -3 }); } },
  // 2 (Favorit): Der Haendedruck. Sein Talent springt auf deine Hand, seine wird grau
  2: { kap: 'orgel', fahrten: ['e8_strasse_k_poli'], teile: [{ fn: k => {
    kulisse(k, 'e8_strasse_k_poli', { z: 1.2, blur: 6, farbe: 'rgba(40,20,220,.5)', licht: [960, 560, 'rgba(170,200,255,.9)'] }); strahlen(k, 1040, 640, 'rgba(150,210,255,.25)'); schein(k, 1010, 720, 560, '#0a1a8c', 1);
    ebene(k, F, () => k.actor('polizist', { at: [440, 1430, 580], ...ruhe, dreh: 16, emo: 'shocked', arms: 'behind', look: [.5, .9] }));
    ebene(k, F, () => k.actor('du14', { at: [1480, 1330, 600], ...ruhe, dreh: -16, emo: 'joy', arms: 'behind', look: [-.5, .6] }));
    ebene(k, { rand: 12, farbe: '#fff', glanz: .3 }, () => klar(k, c => req(c, 'e8_haendedruck', 960, 875, .66, 0, { links: 'polizist', rechts: 'du', geber: 'links', talent: 'polizist', grundlos: 1, zu: 1, rueckenR: 1, grau: 1, leucht: 0 })));
    // der Punkt springt im Bogen von der grauen Hand auf deine
    klar(k, c => { for (let i = 0; i < 9; i++) { const u = i / 8, x = 760 + 330 * u, y = 740 - Math.sin(u * 2.5) * 250; req(c, 'e8_punkt', x, y, 1, 0, { f: BLAU, s2: .6 + u * u * 1.5, deck: .4 + .6 * u }); } });
  } }], text: x => { schrift(x, [['WEG!', '#fff']], 450, 100, 170, { rot: -3, rand: '#d8141f', aussen: '#fff' }); schrift(x, [['MEINS!', '#ffe11f']], 1480, 96, 165, { rot: -3 }); } },
  // 3: Du leihst dir das Talent vom Sportlehrer. Er kann am besten Geschenke einpacken
  3: { kap: 'schleife', fahrten: ['e8_sportplatz_klasse'], teile: [{ fn: k => {
    kulisse(k, 'e8_sportplatz_klasse', { z: 1.15, blur: 5, licht: [960, 420, 'rgba(255,255,255,.9)'] });
    ebene(k, { rand: 9, farbe: '#fff' }, () => klar(k, c => { req(c, 'e8_band', 915, 798, 2.3, 6, { laenge: .48, durch: .3, flatter: 0 }); req(c, 'e8_band', 903, 798, 2.3, 100, { laenge: .3, flatter: 1 }); }));
    ebene(k, F, () => k.actor('ben', { at: [1420, 1430, 680], ...ruhe, dreh: -12, emo: 'shocked', look: [-.6, 0], sp: { schleife: 1 } }));
    schein(k, 190, 740, 420, LILA, 1);
    ebene(k, F, () => k.actor('du14', { at: [500, 1490, 670], ...ruhe, dreh: 14, emo: 'shocked', arms: { L: [.62, -.5, 'open', 0, 'front'], R: [.7, -.3, 'grip', 0, 'front'] }, look: [.4, .2], sp: { handFarbe: { L: '#c98aff', R: '#c98aff' } } }));
    talent(k, 185, 735, 1.05, LILA);
  } }], text: x => { schrift(x, [['FALSCHES ', '#fff'], ['TALENT!', '#ffe11f']], 960, 96, 168, { rot: -2 }); } },
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters.find(c => c.id === b.kap) || E.chapters[0], [cv, x] = neu(); for (const f of b.fahrten) await lade(f);
    b.teile.forEach((Q, i) => { const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'e8_bild', opt: { vig: .12 }, i: 0, id: `thumb${n}_${i}`, fn: Q.fn }, cx, .8); x.save(); if (Q.schnitt) { x.beginPath(); x.moveTo(Q.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(Q.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); });
    const [z, y] = neu(); y.filter = 'saturate(1.35) contrast(1.08)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
