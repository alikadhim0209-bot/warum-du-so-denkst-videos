// V2=1 node ep11-tuerklinke/thumbs.js [1|2|3 ...] [--out ordner]  -> thumbnail_1.jpg ... (1280x720, fuer YouTube). Je Bild genau eine Idee:
// 1 = nur DU in Farbe, alle anderen grau · 2 = Tuer statt Kopf · 3 = zu viel auf einmal
const C = require('../engine/core'), R = require('../engine/rig'), P = require('../engine/props'), fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const { neu, ebene, schrift, F, ruhe, boden } = require('../engine/thumbkit');
const W = 1920, H = 1080, EP = 'ep11-tuerklinke', E = C.loadEpisode(EP), T = { ...R, P, rnd: C.rnd, clamp: C.clamp, EASE: C.EASE, kf: C.kf }, { shape, line, rr, ell, shade } = R;
require('./shots3d/_h')(T); const CAST = require('./cast');
async function kulisse(name, fahrt, a = [960, 540, 1], b = [960, 540], filter = 'none') {
  const img = await loadImage(path.join(C.ROOT, 'build/fahrten', fahrt, 'k0.png')), c = C.createCanvas(2112, 1188), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.filter = filter;
  const z = a[2]; x.drawImage(img, 96 + b[0] - a[0] * z, 54 + b[1] - a[1] * z, W * z, H * z); C.plates.set(name, { name, anchors: {}, v: new Map(), img: c });
}
const RUND = { rand: 12, farbe: '#fff' }, RAND = { rand: 8, farbe: '#fff' };
const figur = (k, n, o) => k.actor(n, { ...ruhe, ...o });
const licht = (k, x, y, f, st) => k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(x, y, 60, x, y, 1200); g.addColorStop(0, f); g.addColorStop(1, st); c.fillStyle = g; c.fillRect(0, 0, W, H); }, true);
// alles, was fn malt, in Grau (kuehl und etwas dunkler)
const grau = (k, fn) => { const alt = k.ctx, [c, x] = neu(); x.setTransform(alt.getTransform()); k.ctx = x; try { fn(); } finally { k.ctx = alt; } alt.save(); alt.setTransform(1, 0, 0, 1, 0, 0); alt.filter = 'grayscale(1) brightness(.92) contrast(1.05)'; alt.drawImage(c, 0, 0); alt.restore(); };
// Tuerblatt von vorn, unten Mitte bei (x, y)
const blatt = (k, x, y, w, h, C1, o = {}) => k.draw(c => { c.translate(x, y); c.rotate((o.rot || 0) * Math.PI / 180); shape(c, rr(-w / 2, -h, w, h, 8), C1, { lw: 14, shW: 26 });
  for (const [y0, q] of [[.943, .157], [.736, .162], [.457, .376]]) for (const m of [0, 1]) { const b = w * .33, X = -w / 2 + (m ? w * .55 : w * .12); shape(c, rr(X, -h * y0, b, h * q, 6), shade(C1, -.12), { lw: 8, shW: 12 }); line(c, [[X + 12, -h * y0 + h * q - 12], [X + b - 12, -h * y0 + h * q - 12], [X + b - 12, -h * y0 + 14]], 6, 'rgba(255,255,255,.35)'); }
  c.save(); c.beginPath(); c.rect(-w / 2 + 8, -h + 8, w - 16, h - 16); c.clip(); c.fillStyle = 'rgba(255,255,255,.18)'; for (const [X, b] of [[-w * .15, 50], [w * .08, 18]]) { c.beginPath(); c.moveTo(X, 0); c.lineTo(X + b, 0); c.lineTo(X + b + 280, -h); c.lineTo(X + 280, -h); c.fill(); } c.restore();
  if (o.haende) for (const d of [-1, 1]) for (let i = 0; i < 4; i++) shape(c, rr(d * w / 2 - (d < 0 ? 20 : 44), -h * .5 + d * 30 + i * 32, 64, 32, 15), i === 1 ? '#d8432f' : '#e7b083', { lw: 9, sh: false }); }, true);
const B = {
  // 1: Antarktis, die einzige Tuer ist verbraucht, alle gucken DU an
  1: { teile: [{ bild: ['e11_eis_t_gegen', [960, 480, 1.1], [960, 420], 'grayscale(1) brightness(.8) contrast(1.15)'], blur: 4, fn: k => { k.cam([960, 540, 1]);
    grau(k, () => { const N = CAST.WK; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 130 + i * 332 + (r % 2 ? -150 : 0), y = 900 + r * 150, d = (960 - x) / 960; if (r === 2 && x > 300 && x < 1720) continue; figur(k, N[(r * 6 + i * 5) % N.length], { at: [x, y, 270 + r * 55], dreh: d * 55, emo: ['furious', 'annoyed', 'shocked', 'annoyed'][(i + r) % 4], look: [d, .1], arms: 'down' }); } });
    grau(k, () => { k.draw(c => { shape(c, rr(1130, 215, 560, 1000, 8), '#8a8f9c', { lw: 14, shW: 20 }); }, true); blatt(k, 1410, 1215, 480, 960, '#b9c0cc'); k.draw(c => { const g = c.createRadialGradient(1262, 745, 30, 1262, 745, 175); g.addColorStop(0, 'rgba(8,6,16,1)'); g.addColorStop(.55, 'rgba(8,6,16,.92)'); g.addColorStop(1, 'rgba(8,6,16,0)'); c.fillStyle = g; c.fillRect(1080, 560, 370, 370); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 120 + 60 * C.rnd(i); line(c, [[1262 + Math.cos(a) * 70, 745 + Math.sin(a) * 70], [1262 + Math.cos(a) * r, 745 + Math.sin(a) * r]], 16, 'rgba(8,6,16,.55)'); } }, true); }); // verbrannter Ring ums Schloss
    ebene(k, RAND, () => k.draw(c => { c.translate(1272, 745); c.scale(-4.2, 4.2); c.rotate(-.1); P.draw(c, 'klinke', { stift: false }, 0); }, true));
    ebene(k, F, () => figur(k, 'duw', { at: [640, 1330, 590], dreh: 12, emo: 'shocked', look: [.4, 0], arms: { R: [1.25, -.38, 'open', 0, 'front'], L: [.2, .86, 'relax'] } })); } }],
    text: x => schrift(x, [['NUR EINMAL!', '#ffe11f']], 960, 118, 205, { rot: -2 }) },
  // 2: Tuer statt Kopf: Sie laeuft auf Hausschuhen durch die Wueste
  2: { teile: [{ bild: ['e11_wueste_t_kreis', [1300, 520, 1.55], [1010, 500]], blur: 4, fn: k => { k.cam([960, 540, 1]); licht(k, 1250, 560, 'rgba(255,255,255,1)', 'rgba(80,0,90,.7)');
    boden(k, 1290, 1000, 420); ebene(k, F, () => { k.ctx.save(); k.ctx.beginPath(); k.ctx.rect(900, 820, 800, 400); k.ctx.clip(); figur(k, 'nilsa', { at: [1290, 1040, 560], legs: 'walk', arms: 'down' }); k.ctx.restore(); blatt(k, 1290, 900, 440, 800, '#d23b2f', { rot: 3, haende: 1 }); });
    ebene(k, RUND, () => figur(k, 'dus', { at: [400, 1370, 600], dreh: 34, emo: 'shocked', look: [.9, 0], arms: { L: [.2, .86, 'relax'], R: [.75, -.5, 'point', 0, 'front'] } })); } }],
    text: x => schrift(x, [['WER IST DAS?', '#ffe11f']], 560, 118, 165, { rot: -2 }) },
  // 3: zu viel auf einmal: 28 Kinder und einer mehr
  3: { teile: [{ bild: ['e11_schule_s_schlange', [960, 540, 1.1], [960, 540]], blur: 5, fn: k => { k.cam([960, 540, 1]); licht(k, 960, 560, 'rgba(255,255,255,1)', 'rgba(50,0,120,.75)'); const N = CAST.WK;
    for (let r = 0; r < 3; r++) ebene(k, { rand: 5, farbe: '#fff' }, () => { for (let i = 0; i < 7; i++) { const x = 60 + i * 300 + (r % 2 ? 150 : 0), y = 960 + r * 190; if (r === 2 && Math.abs(x - 1300) < 330) continue; if (r === 1 && Math.abs(x - 1300) < 150) continue; figur(k, N[(r * 7 + i * 3 + 1) % N.length], { at: [x, y, 330 + r * 50], dreh: ((i * 37 + r * 20) % 50) - 25, emo: ['happy', 'laugh', 'happy', 'smug'][(i + r) % 4], arms: 'down' }); } });
    ebene(k, F, () => k.prop('pinguin', { at: [1300, 1230, 640], dreh: -38, kopf: 0, schnabel: .6, free: true })); } }],
    text: x => schrift(x, [['28 ', '#fff'], ['ODER 29?', '#ffe11f']], 960, 118, 190, { rot: -2 }) },
};
(async () => {
  const a = process.argv.slice(2), io = a.indexOf('--out'), out = io >= 0 ? a.splice(io, 2)[1] : __dirname;
  for (const n of a.length ? a : Object.keys(B)) {
    const b = B[n], ch = E.chapters[0], [cv, x] = neu();
    for (const [i, t] of b.teile.entries()) { const set = `thumb${n}_${i}`; await kulisse(set, ...t.bild); const [c, cx] = neu(); C.drawShot(E, { ch, t0: ch.lines[0].t0 - 50, d: 5, t1: 0, set, opt: { blur: t.blur, vig: .12 }, i: 0, id: set, fn: t.fn }, cx, .8); x.drawImage(c, 0, 0); }
    const [z, y] = neu(); y.filter = 'saturate(1.3) contrast(1.06)'; y.drawImage(cv, 0, 0); y.filter = 'none'; b.text(y);
    const k = C.createCanvas(1280, 720), q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(z, 0, 0, 1280, 720); fs.writeFileSync(path.join(out, `thumbnail_${n}.jpg`), k.toBuffer('image/jpeg', 93)); console.log('ok', n);
  }
})().catch(e => { console.error(e.stack); process.exit(1); });
