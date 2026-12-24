// V2=1 node ep05-temperatur/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Machart wie Folge 1: grosse Gesichter, ein klarer Gegensatz, dicke schraege Schrift, Glanz und heller Rand.
// Kulissen: erstes Stuetzbild vorhandener Fahrten (build/fahrten/<fahrt>/k0.png), weichgezeichnet.
process.env.V2 = '1';
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), Z = require('../engine/thumbkit'), fs = require('fs'), path = require('path');
const { loadImage } = require('@napi-rs/canvas'), { W, H, neu, INK, ebene, schrift, schreck, strahlen, F, ruhe } = Z;
const E = C.loadEpisode('ep05-temperatur'), h = require('./shots3d/_h')(() => {}, { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf });
const fig = (k, n, o) => h.figur(k, n, { ...ruhe, ...o });
async function kulisse(fahrt) { // Stuetzbild als Kulisse anmelden (Rand der Fahrt abschneiden)
  const d = path.join(C.ROOT, 'build/fahrten', fahrt), { mass } = JSON.parse(fs.readFileSync(path.join(d, 'fahrt.json'))), im = await loadImage(path.join(d, 'k0.png')), b = W * mass, c = C.createCanvas(b, b * 9 / 16);
  c.getContext('2d').drawImage(im, (b - im.width) / 2, (b * 9 / 16 - im.height) / 2); C.plates.set(fahrt, { name: fahrt, anchors: {}, v: new Map(), img: c });
}
const farbe = (k, f, st, art = 'overlay') => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = art; c.globalAlpha = st; c.fillStyle = f; c.fillRect(0, 0, W, H); }, true);
const schein = (k, X, Y, r, f, art = 'screen') => k.draw(c => { c.globalCompositeOperation = art; const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(${f},1)`); g.addColorStop(.45, `rgba(${f},.55)`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); }, true);
// Flamme und Schneeflocke: kraeftig und mit Kontur, damit sie klein noch lesbar sind
const flamme = (x, X, Y, s, rot = 0) => { x.save(); x.translate(X, Y); x.rotate(rot * Math.PI / 180); for (const [q, f, l] of [[1, '#ff5a1a', 14], [.62, '#ffd21f', 0]]) { x.save(); x.scale(s * q, s * q); x.beginPath(); x.moveTo(0, 60); x.bezierCurveTo(-62, 54, -58, -10, -26, -44); x.bezierCurveTo(-22, -20, -12, -14, -8, -22); x.bezierCurveTo(-12, -60, 6, -92, 26, -112); x.bezierCurveTo(22, -72, 64, -34, 50, 20); x.bezierCurveTo(44, 48, 22, 60, 0, 60); x.closePath(); x.lineJoin = 'round'; if (l) { x.lineWidth = l * 2 / s; x.strokeStyle = INK; x.stroke(); } x.fillStyle = f; x.fill(); x.restore(); } x.restore(); };
const flocke = (x, X, Y, r, rot = 0) => { x.save(); x.translate(X, Y); x.rotate(rot * Math.PI / 180); x.lineCap = 'round'; for (const [f, l] of [[INK, r * .42], ['#fff', r * .2]]) { x.strokeStyle = f; x.lineWidth = l; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a); x.moveTo(0, 0); x.lineTo(c * r, s * r); for (const d of [-1, 1]) { x.moveTo(c * r * .58, s * r * .58); x.lineTo(c * r * .58 + Math.cos(a + d * .8) * r * .36, s * r * .58 + Math.sin(a + d * .8) * r * .36); } } x.stroke(); } x.restore(); };
// Zahl mit gezeichnetem Grad-Ring (das Zeichen der Schrift laeuft bei dicker Kontur zu); Lagen wie Z.schrift mit aussen
const grad = (x, t, X, Y, gr, o) => { x.save(); x.translate(X, Y); x.rotate((o.rot || 0) * Math.PI / 180); x.transform(1, 0, -.14, 1, 0, 0); x.font = `${gr}px Lilita`; x.lineJoin = 'round'; x.textBaseline = 'middle'; const b = x.measureText(t).width, r = gr * .125, l = gr * .1, p = -(b + gr * .4) / 2, X2 = p + b + gr * .22, Y2 = -gr * .24;
  const lage = (f, w) => { x.strokeStyle = f; x.lineWidth = gr * w; x.strokeText(t, p, 0); x.beginPath(); x.arc(X2, Y2, r, 0, 7); x.lineWidth = l + gr * w; x.stroke(); }; x.shadowColor = 'rgba(10,0,50,.55)'; x.shadowBlur = 22; x.shadowOffsetY = 14; lage('#fff', .4); x.shadowColor = 'transparent'; lage(o.rand, .25);
  x.fillStyle = x.strokeStyle = o.farbe || '#fff'; x.fillText(t, p, 0); x.beginPath(); x.arc(X2, Y2, r, 0, 7); x.lineWidth = l; x.stroke(); x.restore(); };
const ROT = '#d8141f', EISB = '#0f5fd0';
const HEISS = { rand: 12, farbe: '#fff6c4', leuchten: 46, licht: '#fffbe0' }, KALT = { rand: 12, farbe: '#fff', leuchten: 40, licht: '#e8f8ff' }, SCHNEE = { schnee: 1, reif: 0 };
const vorn = (a, u, hand, v = .5) => [a, u, hand, 0, 'front', undefined, v];
// Eisplatte mit gezacktem Rand; risse = Linienzuege
const eis = (x, L, o = {}) => { x.save(); x.beginPath(); L.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineTo(W + 60, H + 60); x.lineTo(L[0][0], H + 60); x.closePath(); x.lineJoin = 'round'; const g = x.createLinearGradient(0, 760, 0, H); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, 'rgba(214,241,255,.96)'); g.addColorStop(1, 'rgba(120,200,255,.93)'); x.fillStyle = g; x.fill(); x.lineWidth = 14; x.strokeStyle = INK; x.stroke();
  x.clip(); x.lineCap = 'round'; for (const R of o.risse || []) { x.beginPath(); R.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineJoin = 'round'; x.lineWidth = 9; x.strokeStyle = '#2b78d8'; x.stroke(); } x.restore(); };
// Becken heller und matter, damit es nach Eis aussieht und nicht nach Wasser
const eisflaeche = k => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); const g = c.createLinearGradient(0, 270, 0, 620); g.addColorStop(0, 'rgba(226,244,255,0)'); g.addColorStop(1, 'rgba(226,244,255,.62)'); c.fillStyle = g; c.fillRect(0, 270, W, H); }, true);
const B = {
  // 1: Regel auf einen Blick. Dasselbe Kind, links minus 50, rechts 1000 Grad
  1: { kap: 'hook', teile: [
    { set: 'e5_schneehaus_t2', blur: 4, fn: k => { k.cam([960, 540, 1]); farbe(k, '#1c7dff', .5); schein(k, 470, 620, 620, '120,200,255');
      ebene(k, KALT, () => fig(k, 'du13', { at: [470, 1537, 710], dreh: 14, kopf: 4, wert: -50, e5: SCHNEE, emo: 'scared', arms: { L: vorn(.04, .1, 'fist'), R: vorn(.04, .14, 'fist') } })); } },
    { set: 'e5_markt_a2', blur: 4, schnitt: [1010, 900], fn: k => { k.cam([960, 540, 1]); farbe(k, '#ff5a00', .6); strahlen(k, 1432, 630, 'rgba(255,240,120,.35)'); schein(k, 1432, 630, 560, '255,170,40');
      const r = ebene(k, HEISS, () => fig(k, 'du13', { at: [1432, 1537, 710], dreh: 0, kopf: -14, wert: 300, emo: 'smug', arms: { L: vorn(.62, -.04, 'open', .3), R: vorn(.62, -.04, 'open', .3) } }));
      k.draw(c => { flamme(c, r.handL[0] - 14, r.handL[1] - 150, 1.35, -8); flamme(c, r.handR[0] + 14, r.handR[1] - 150, 1.35, 8); }, true); } }],
    text: x => { x.beginPath(); x.moveTo(1010, -10); x.lineTo(900, 1090); x.lineWidth = 20; x.strokeStyle = '#fff'; x.stroke();
      for (const [a, b, r, w] of [[95, 420, 52, 10], [860, 330, 44, 25], [95, 800, 40, 0], [850, 700, 50, 15]]) flocke(x, a, b, r, w);
      grad(x, '−50', 470, 126, 190, { rot: -2, rand: EISB }); grad(x, '1000', 1452, 126, 190, { rot: -2, rand: ROT, farbe: '#ffe11f' }); } },
  // 2: Das Raetsel. DU glueht und will umarmt werden, Papa hebt die Wollhandschuhe und weicht aus
  2: { kap: 'hook', teile: [{ set: 'e5_hallenbad_l6', blur: 3, fn: k => { k.cam([960, 540, 1]); farbe(k, '#0077ff', .35); schein(k, 520, 640, 700, '255,140,30');
      ebene(k, F, () => fig(k, 'papa', { at: [1405, 1420, 640], dreh: -20, kopf: -4, rot: 5, emo: 'deadpan', look: [-.8, 0], arms: { L: vorn(.5, -.14, 'open', .4), R: vorn(.64, -.24, 'open', .3) } }));
      ebene(k, HEISS, () => fig(k, 'du13', { at: [500, 1580, 740], dreh: 30, kopf: 10, wert: 300, emo: 'sad', look: [.8, -.2], arms: { L: [.3, .9, 'open', 0, 'front'], R: [.85, -.12, 'open', 0, 'front'] } })); } }],
    text: x => { schrift(x, [['NICHT ANFASSEN!', '#ffe11f']], 960, 122, 176, { rot: -1.5 }); grad(x, '300', 270, 960, 175, { rot: -4, rand: ROT, farbe: '#ffe11f' }); } },
  // 3: Ein Finger im Wasser, und Herr Brandt steckt im Eis
  3: { kap: 'eisbahn', teile: [{ set: 'e5_hallenbad_g6', blur: 3, fn: k => { k.cam([960, 540, 1]); farbe(k, '#0a4fd0', .34); eisflaeche(k);
      ebene(k, F, () => fig(k, 'brandtn', { at: [1440, 1490, 640], dreh: -22, kopf: -6, emo: 'angry', look: [-.8, 0], sp: { skin: '#bccdf0', noseC: '#ef6a5a' }, e5: SCHNEE, arms: { L: [.3, .8, 'fist', 0, 'front'], R: [.3, .8, 'fist', 0, 'front'] } }));
      ebene(k, KALT, () => fig(k, 'du13b', { at: [400, 1500, 695], dreh: 34, kopf: 10, wert: -50, e5: SCHNEE, emo: 'awkward', look: [.9, 0], arms: { L: [.2, .7, 'relax', 0, 'front'], R: [.93, .1, 'point', 0, 'front'] } }));
      k.draw(c => eis(c, [[925, 1100], [955, 985], [965, 930], [1050, 905], [1150, 862], [1220, 890], [1300, 852], [1420, 884], [1560, 850], [1660, 888], [1760, 856], [1980, 880]], { risse: [[[955, 978], [1070, 990], [1130, 950], [1260, 975], [1330, 935]], [[1070, 990], [1140, 1050], [1260, 1040], [1330, 1090]], [[1260, 975], [1400, 1000], [1480, 960], [1620, 990], [1700, 940]]] }), true); } }],
    text: x => { schrift(x, [['NUR ', '#fff'], ['1 FINGER', '#ffe11f'], ['!', '#fff']], 960, 120, 186, { rot: -1.5 }); schreck(x, 905, 950, -24, .95); for (const [a, b, r, w] of [[960, 330, 50, 10], [1830, 420, 46, 25], [90, 420, 44, 0]]) flocke(x, a, b, r, w); } },
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters.find(c => c.id === b.kap), [cv, x] = neu();
    for (const [i, T] of b.teile.entries()) { if (!C.plates.has(T.set)) await kulisse(T.set); const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: T.set, opt: { blur: T.blur, vig: .12 }, i: 0, id: `thumb${n}_${i}`, fn: T.fn }, cx, .8); x.save(); if (T.schnitt) { x.beginPath(); x.moveTo(T.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(T.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); }
    const [z, y] = neu(); y.filter = 'saturate(1.35) contrast(1.08)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
