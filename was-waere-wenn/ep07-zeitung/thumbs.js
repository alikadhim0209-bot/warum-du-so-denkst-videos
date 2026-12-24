// V2=1 node ep07-zeitung/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, unter 2 MB, fuer YouTube)
// Machart wie Folge 1: riesige Gesichter, dicke schraege Schrift, Pfeil, Glanz und heller Rand um jede Figur. Kulissen = Stuetzbild (k0.png) der Fahrten in build/fahrten.
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), TK = require('../engine/thumbkit'), fs = require('fs'), path = require('path');
const { W, H, neu, ebene, schrift, pfeil, tropfen, strahlen, F, ruhe } = TK, D = Math.PI / 180;
const E = C.loadEpisode('ep07-zeitung'), { shape, line, rr } = R, T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf };
const N = require('./shots3d/_h')(() => { }, T, 1); // Requisiten e7_* anmelden, dazu Handschrift

const bilder = {}, lade = async f => bilder[f] = await require('@napi-rs/canvas').loadImage(path.join(C.ROOT, 'build/fahrten', f, 'k0.png'));
// Kulisse: Fahrtbild weich und satt; z = Vergroesserung, dx/dy = Verschiebung, licht = [x, y, farbe], rand = Farbe am Bildrand
const kulisse = (k, f, o = {}) => k.draw(c => { const z = o.z || 1.04; c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.filter = `blur(${o.blur || 4}px)`; c.translate(960 + (o.dx || 0), 540 + (o.dy || 0)); c.scale(o.spiegel ? -z : z, z); c.drawImage(bilder[f], -960, -540, W, H); c.restore(); c.filter = 'none';
  if (o.farbe) { c.globalCompositeOperation = 'overlay'; c.fillStyle = o.farbe; c.fillRect(0, 0, W, H); } const [x, y, h] = o.licht || [960, 500, 'rgba(255,255,255,.9)'], g = c.createRadialGradient(x, y, 60, x, y, 1150); g.addColorStop(0, h); g.addColorStop(1, o.rand || 'rgba(10,0,90,.7)'); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }, true);
const text = (c, s, x, y, gr, f, max) => { c.font = `${gr}px Lilita`; const b = c.measureText(s).width, m = Math.min(1, max / b); c.save(); c.translate(x, y); c.scale(m, 1); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, 0, 0); c.restore(); };
const klar = (k, fn) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); fn(c); }, true);

// Riesenzeitung: Ursprung Mitte, b breit, h hoch, zeilen = Schlagzeile, feld = gelbes Anzeigenfeld statt Schlagzeile im Blatt
const zeitung = (c, x, y, b, h, rot, zeilen, gr, feld) => { c.save(); c.translate(x, y); c.rotate(rot * D); const spalten = (y0, y1) => { for (let s = 0; s < 3; s++) for (let y = y0; y < y1; y += 30) line(c, [[-b * .45 + s * b * .31, y], [-b * .45 + s * b * .31 + b * .27, y]], 11, '#aaa0b4'); };
  shape(c, rr(-b / 2 + 14, -h / 2 + 16, b, h, 8), '#d8ccb0', { lw: 12, sh: false }); shape(c, rr(-b / 2, -h / 2, b, h, 8), '#fffaf0', { lw: 12, shW: 40 });
  line(c, [[-b * .45, -h / 2 + 34], [b * .45, -h / 2 + 34]], 14, '#2a2440'); const oben = feld ? 112 : 52, y0 = -h / 2 + oben;
  if (feld) { spalten(-h / 2 + 72, y0 - 8); shape(c, rr(-b * .46, y0, b * .92, gr * zeilen.length * .98 + 44, 10), feld, { lw: 12, shW: 26, shC: 'rgba(190,110,0,.3)' }); }
  zeilen.forEach((z, i) => text(c, z[0], 0, y0 + (feld ? 22 : 0) + gr * (.52 + i * .98), gr, z[1] || '#1c1433', b * (feld ? .84 : .82)));
  spalten(y0 + gr * zeilen.length + (feld ? 90 : 34), h / 2 - 18); c.restore(); };
// Finger, die ein Blatt an der Kante halten; d = 1 rechte, -1 linke Kante
const griff = (c, x, y, d, rot = 0) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(d, 1); for (let i = 0; i < 4; i++) shape(c, rr(-62 + Math.abs(i - 1.3) * 9, -88 + i * 44, 104, 46, 23), '#f2a676', { lw: 10, shW: 10 }); c.restore(); };
// Gelber Zettel aus der Druckerei: Heftrand oben, acht Kaestchen (alle voll), grosse Schrift
const zettel = (c, x, y, b, h, rot, zeilen, gr) => { c.save(); c.translate(x, y); c.rotate(rot * D); shape(c, rr(-b / 2 + 12, -h / 2 + 16, b, h, 8), '#d99a00', { lw: 12, sh: false }); shape(c, rr(-b / 2, -h / 2, b, h, 8), '#ffd21f', { lw: 12, shW: 34, shC: 'rgba(190,110,0,.3)' }); shape(c, rr(-b / 2 - 8, -h / 2 - 14, b + 16, 44, 10), '#8a4a1a', { lw: 11, shW: 12 });
  for (let i = 0; i < 8; i++) { const q = b * .092, X = (i - 3.5) * b * .112; shape(c, rr(X - q / 2, -h / 2 + 52, q, q, 6), '#fffaf0', { lw: 7, sh: false }); line(c, [[X - q * .24, -h / 2 + 52 + q * .52], [X - q * .04, -h / 2 + 52 + q * .74], [X + q * .3, -h / 2 + 52 + q * .24]], 9, '#d8141f'); }
  zeilen.forEach((z, i) => text(c, z, 0, -h / 2 + 142 + gr * (.5 + i * .97), gr, '#1c1433', b * .88)); c.restore(); };
const stift = (c, x, y, rot, s) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.scale(s, s); P.draw(c, 'e7_bleistift', { gross: 1, kurz: 1, f: '#ff5a36' }); c.restore(); };
// Fallstriche ueber einer stuerzenden Figur: [x, y unten, laenge]
const fall = (k, L) => klar(k, c => { for (const [x, y, l] of L) { const g = c.createLinearGradient(0, y - l, 0, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.95)'); c.strokeStyle = g; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - l); c.lineTo(x, y); c.stroke(); } });

const B = {
  // 1: Mathe faellt aus. Riesige Schlagzeile, hinter der DU grinst; Herr Brandt faellt wirklich aus
  1: { kap: 'hook', fahrten: ['e7_klasse_fass'], teile: [{ fn: k => {
    kulisse(k, 'e7_klasse_fass', { z: 1.75, dx: 40, dy: 345, blur: 2, farbe: 'rgba(70,20,160,.16)', licht: [1200, 420, 'rgba(255,255,255,.1)'], rand: 'rgba(40,0,90,.75)' });
    [[895, 122, -18, 1.25, 1], [1150, 945, 20, 1.75, 3]].forEach(b => ebene(k, { rand: 7, farbe: '#fff' }, () => k.prop('e7_mathebuch', { at: [b[0], b[1], 400], rot: b[2], s: b[3], art: 'flug', i: b[4], free: true })));
    ebene(k, { rand: 8, farbe: '#fff' }, () => k.prop('e7_geodreieck', { at: [1722, 940, 400], rot: 12, s: .78, free: true }));
    fall(k, [[1190, 215, 200], [1290, 185, 190], [1390, 175, 185], [1800, 190, 190], [1870, 300, 270]]);
    ebene(k, F, () => k.actor('brandt', { at: [1185, 600, 420], ...ruhe, dreh: 20, rot: 97, emo: 'shocked', legs: 'wide', arms: { L: [.66, -.6, 'open', 0, 'front'], R: [.66, -.6, 'open', 0, 'front'] } }));
    ebene(k, F, () => k.actor('du14', { at: [470, 1158, 560], ...ruhe, dreh: 24, kopf: 6, emo: 'smug', arms: 'down', look: [.8, -.2] }));
    ebene(k, { rand: 10, farbe: '#fff', leuchten: 30, glanz: .35 }, () => klar(k, c => zeitung(c, 480, 880, 900, 560, -4, [['MATHE'], ['FÄLLT AUS', '#d8141f']], 190)));
    ebene(k, { rand: 8, farbe: '#fff', glanz: .5 }, () => klar(k, c => { griff(c, 40, 1040, -1, -4); griff(c, 948, 985, 1, -4); }));
  } }], text: x => { } },
  // 2: Heute geschrieben, morgen woertlich wahr
  2: { kap: 'kohle', fahrten: ['e7_druckerei_nah', 'e7_strasse_t_drueb'], teile: [{ fn: k => {
    kulisse(k, 'e7_druckerei_nah', { z: 1.1, blur: 5, farbe: 'rgba(60,40,255,.4)', licht: [430, 480, 'rgba(200,200,255,1)'] });
    ebene(k, F, () => k.actor('du14', { at: [440, 1030, 470], ...ruhe, dreh: 22, kopf: 4, emo: 'joy', arms: 'down', look: [.5, .5] }));
    ebene(k, F, () => klar(k, c => { const arm = [[560, 700], [690, 640], [770, 655], [800, 720], [806, 800]]; line(c, arm, 112, '#170a4a'); line(c, arm, 88, '#1f9d8f'); }));
    ebene(k, { rand: 10, farbe: '#fff', leuchten: 26, glanz: .3 }, () => klar(k, c => zettel(c, 400, 860, 680, 500, -4, ['VIEL', 'KOHLE!'], 172)));
    ebene(k, { rand: 8, farbe: '#fff', glanz: .5 }, () => klar(k, c => griff(c, 66, 850, -1, -4)));
    ebene(k, { rand: 9, farbe: '#fff', glanz: .4 }, () => klar(k, c => { stift(c, 706, 1050, -64, .9); griff(c, 796, 862, 1, 24); }));
  } }, { schnitt: [1035, 885], fn: k => {
    kulisse(k, 'e7_strasse_t_drueb', { z: 1.1, blur: 4, licht: [1450, 420, 'rgba(255,255,255,1)'] }); strahlen(k, 1450, 500, 'rgba(255,240,120,.3)');
    ebene(k, { rand: 8, farbe: '#fff' }, () => { for (const [x, y, s] of [[1140, 880, 1.6], [1760, 880, 1.6]]) k.prop('e7_kohlensack', { at: [x, y, 400], s, free: true }); });
    ebene(k, F, () => k.actor('papak', { at: [1450, 1108, 485], ...ruhe, dreh: -10, emo: 'shocked', arms: { L: [.75, -.55, 'open', 0, 'front'], R: [.75, -.55, 'open', 0, 'front'] }, look: [0, .8] }));
    ebene(k, { rand: 10, farbe: '#fff' }, () => { for (const [x, y, s] of [[1140, 1068, 2], [1752, 1068, 2], [1446, 1100, 2.2]]) k.prop('e7_kohlensack', { at: [x, y, 400], s, free: true }); });
  } }], text: x => { x.beginPath(); x.moveTo(1035, -10); x.lineTo(885, 1090); x.lineWidth = 18; x.strokeStyle = '#fff'; x.stroke();
    schrift(x, [['HEUTE', '#fff']], 480, 105, 160, { rot: -2, rand: '#d8141f', aussen: '#fff' }); schrift(x, [['MORGEN', '#ffe11f']], 1460, 105, 160, { rot: -2 }); pfeil(x, [775, 535], [930, 420], [1066, 655], { w: 34 }); } },
  // 3: Die ganze Stadt steht hinter dir
  3: { kap: 'rede', fahrten: ['e7_markt_a_ueber'], teile: [{ fn: k => {
    kulisse(k, 'e7_markt_a_ueber', { z: 1.15, dy: 60, blur: 4, farbe: 'rgba(90,20,200,.35)', licht: [1000, 420, 'rgba(255,120,190,1)'] });
    const L = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'm12', 'm13', 'm14', 'm15', 'm16']; let q = 0;
    for (const [n, y, ppm] of [[21, 560, 170], [17, 690, 220], [12, 860, 290], [8, 1150, 420]]) { const V = ['m4', 'm9', 'm1', 'm6', 'm12', 'm3', 'm14', 'm13']; ebene(k, { rand: 5, farbe: '#ffb7ea', glanz: .6 }, () => { for (let i = 0; i < n; i++) { const X = (i + .5) / n * 2080 - 80; k.actor(n === 8 ? V[i] : L[q * 5 % 16], { at: [X, y + C.rnd(q++) * 24, ppm], ...ruhe, dreh: (960 - X) / 40, emo: 'neutral', look: [(960 - X) / 1400, .3] }); } }); klar(k, c => { c.fillStyle = 'rgba(60,10,150,.2)'; c.fillRect(0, 0, W, H); }); }
    ebene(k, { ...F, leuchten: 60 }, () => k.actor('du14', { at: [960, 1660, 800], ...ruhe, dreh: 10, emo: 'scared', phase: .64, arms: 'down', look: [-.95, 0] }));
  } }], text: x => { schrift(x, [['3000 ', '#ffe11f'], ['HINTER DIR', '#fff']], 960, 108, 178, { rot: -2 }); tropfen(x, 1318, 470, 1.35, 32); tropfen(x, 602, 470, 1.35, -32); } },
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters.find(c => c.id === b.kap) || E.chapters[0], [cv, x] = neu(); for (const f of b.fahrten) await lade(f);
    b.teile.forEach((Q, i) => { const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set: 'e7_bild', opt: { vig: .12 }, i: 0, id: `thumb${n}_${i}`, fn: Q.fn }, cx, .8); x.save(); if (Q.schnitt) { x.beginPath(); x.moveTo(Q.schnitt[0], 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(Q.schnitt[1], H); x.clip(); } x.drawImage(c, 0, 0); x.restore(); });
    const [z, y] = neu(); y.filter = 'saturate(1.35) contrast(1.08)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
