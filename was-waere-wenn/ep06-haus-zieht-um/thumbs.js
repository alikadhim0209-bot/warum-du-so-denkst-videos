// V2=1 node ep06-haus-zieht-um/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Kulissen sind die Stuetzbilder k0.png der Fahrten dieser Folge, Figuren aus cast.js, Machart aus engine/thumbkit.js.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, INK, ebene, schrift, boden, F, ruhe } = require('../engine/thumbkit');
const W = 1920, H = 1080, EP = 'ep06-haus-zieht-um', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
require('./shots3d/_fahrzeuge')(T, E.cast); require('./shots3d/_dinge')(T, E.cast);
async function kulisse(name, fahrt, a = [960, 540, 1], b = [960, 540]) {
  const img = await loadImage(path.join(C.ROOT, 'build/fahrten', fahrt, 'k0.png')), c = C.createCanvas(2112, 1188), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const z = a[2]; x.drawImage(img, 96 + b[0] - a[0] * z, 54 + b[1] - a[1] * z, W * z, H * z); C.plates.set(name, { name, anchors: {}, v: new Map(), img: c });
}
const RAND = { rand: 9, farbe: '#fff' };
const zzz = (x, X, Y) => { for (const [dx, dy, g] of [[0, 0, 80], [55, -75, 110]]) { x.font = `${g}px Lilita`; x.lineJoin = 'round'; x.lineWidth = g * .24; x.strokeStyle = INK; x.strokeText('Z', X + dx, Y + dy); x.fillStyle = '#fff'; x.fillText('Z', X + dx, Y + dy); } };
const punkt = (x, X, Y) => { x.beginPath(); x.ellipse(X, Y, 13, 19, .2, 0, 7); x.fillStyle = '#d8141f'; x.fill(); }; // Loch der 6 sauber schliessen (sonst Farbrest)
// Verkehrszeichen Kreisverkehr: blauer Kreis, drei weisse Pfeile gegen den Uhrzeigersinn, Pfosten nach unten
const kreisschild = (c, X, Y, r, fuss) => { c.save(); c.translate(X, Y); c.lineCap = 'butt'; for (const [f, b] of [[INK, 34], ['#c9d0de', 16]]) { c.beginPath(); c.moveTo(0, r * .9); c.lineTo(0, fuss - Y); c.lineWidth = b; c.strokeStyle = f; c.stroke(); }
  for (const [q, f] of [[1.1, INK], [1, '#fff'], [.92, '#1767d8']]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.fillStyle = f; c.fill(); }
  for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * 2.0944); c.beginPath(); c.arc(0, 0, r * .55, -.35, -1.45, true); c.lineWidth = r * .2; c.strokeStyle = '#fff'; c.stroke(); c.rotate(-1.4); c.translate(r * .55, 0); c.beginPath(); c.moveTo(-r * .25, 0); c.lineTo(r * .25, 0); c.lineTo(-r * .03, -r * .36); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); } c.restore(); };
const B = {
  // 1: Ein Haus, mittendurch geschnitten: links Lindenstrasse um 22:00, rechts Kreisverkehr um 6:00. Beide Fahrten haben dieselbe Kamera, das Haus passt auf den Bildpunkt
  1: { teile: [
    { bild: ['e6_linde_n_tot', [968, 0, 1.05], [960, 0]], fn: k => { k.cam([960, 540, 1]);
      ebene(k, F, () => k.actor('du13p', { at: [312, 1400, 640], ...ruhe, dreh: 16, kopf: 6, rot: -4, emo: 'sleep', arms: 'down' })); k.draw(c => zzz(c, 565, 440), true); } },
    { schnitt: [1035, 885], bild: ['e6_kreisel_t_tot', [968, 0, 1.05], [960, 0]], fn: k => { k.cam([960, 540, 1]);
      ebene(k, F, () => k.actor('du13p', { at: [1610, 1386, 645], ...ruhe, dreh: -16, kopf: -6, emo: 'shocked', arms: 'down', look: [-.5, .5] }));
      ebene(k, RAND, () => k.draw(c => kreisschild(c, 1185, 560, 112, 1000), true));
      ebene(k, RAND, () => k.prop('e6_auto', { at: [1660, 1112, 118], f: '#ffc52e', fahrer: 'fahrer1', free: true })); ebene(k, RAND, () => k.prop('e6_auto', { at: [1190, 1122, 118], f: '#e2453a', fahrer: 'schirip', free: true })); } }],
    text: x => { x.beginPath(); x.moveTo(1035, -10); x.lineTo(885, 1090); x.lineWidth = 18; x.strokeStyle = '#fff'; x.stroke();
      schrift(x, [['22:00', '#ffe11f']], 340, 125, 200, { rot: -2 }); schrift(x, [['6:00', '#fff']], 1590, 106, 196, { rot: 2, rand: '#d8141f', aussen: '#fff' }); punkt(x, 1436, 115); } },
  // 2: Eisscholle: DU haelt den Stecker vom Haus hin, die Robbe guckt drauf
  2: { teile: [{ bild: ['e6_eis_t_tot', [968, 0, 1.06], [1000, 0]], blur: 1.5, fn: k => { k.cam([960, 540, 1]);
    boden(k, 420, 1050, 330); boden(k, 1500, 1050, 460);
    ebene(k, RAND, () => k.prop('e6_robbe', { at: [1560, 1065, 800], flip: true, free: true, look: [1, 1.4] }));
    ebene(k, F, () => { k.actor('du13ps', { at: [380, 1390, 700], ...ruhe, dreh: 30, kopf: 0, emo: 'curious', look: [.9, .25], arms: { L: [.18, .93, 'relax'], R: [.72, .02, 'grip', 0, 'front'] }, hold: { R: { p: 'e6_stecker', s: 1.7 } } });
      k.draw(c => { for (const [f, l] of [[INK, 66], ['#ff9a2e', 40]]) { c.beginPath(); c.moveTo(556, 838); c.lineTo(405, 850); c.bezierCurveTo(230, 870, 190, 980, 250, 1130); c.lineWidth = l; c.lineCap = 'butt'; c.strokeStyle = f; c.stroke(); } }, true); }); } }],
    text: x => schrift(x, [['STROM?', '#ffe11f']], 1130, 125, 230, { rot: -2 }) },
  // 3: Das Haus steht im vollen Stadion auf dem Mittelkreis, DU putzt sich davor die Zaehne
  3: { teile: [{ bild: ['e6_stadion_a_weit', [960, 460, 1.75], [600, 600]], fn: k => { k.cam([960, 540, 1]);
    ebene(k, F, () => k.actor('du13p', { at: [1500, 1610, 830], ...ruhe, dreh: -24, kopf: 0, emo: 'deadpan', look: [-.8, 0], arms: { L: [.18, .93, 'relax'], R: [.1, -.1, 'grip', 0, 'front'] }, hold: { R: { p: 'e6_zahnbuerste', s: 1.6, rot: -60, schaum: 1 } } })); } }],
    text: x => { schrift(x, [['HEIMSPIEL?!', '#ffe11f']], 640, 130, 205, { rot: -2 }); } },
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [cv, x] = neu();
    for (const [i, t] of b.teile.entries()) { const set = `thumb${n}_${i}`; await kulisse(set, ...t.bild); const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set, opt: { blur: t.blur, vig: .12 }, i: 0, id: set, fn: t.fn }, cx, .8);
      x.save(); if (t.schnitt) { x.beginPath(); x.moveTo(t.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(t.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); }
    const [z, y] = neu(); y.filter = 'saturate(1.3) contrast(1.06)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
