// Bewegungsprobe (stumm, 8 s, 60 Bilder/s): DU winkt, der Maehdrescher kommt mit 6 km/h, der Mais faellt.
// Hintergrund: echte Einzelbilder aus sets/maisfahrt.py (build/maisfahrt/f0000.jpg ...), Orte aus build/maisfahrt/bahn.json.
// PAPA_AUS=<ordner>: schreibt statt des Films die Bilder von Papa (Tafel in der Kabine) als PNG.
const fs = require('fs'), path = require('path'), { Image, createCanvas } = require('@napi-rs/canvas');
const D = path.join(__dirname, '../../../../build/maisfahrt');
module.exports = (S, X) => {
  const { clamp } = X, { kegel, lenken } = require('../../../shots3d/_gedanke.js')(X);
  const w01 = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * u * (u * (u * 6 - 15) + 10); }, mix = (a, b, u) => a.map((v, i) => typeof v === 'number' ? v + (b[i] - v) * u : (u < .5 ? v : b[i]));
  const bahn = process.env.PAPA_AUS ? null : JSON.parse(fs.readFileSync(path.join(D, 'bahn.json')));
  // Papa: 512 x 512 = 1,30 m, Unterkante 2,08 m ueber dem Boden. Lenkt, sieht das Leuchten, zieht die Muetze ins Gesicht, lenkt weiter.
  const papa = (k, t) => {
    const c = createCanvas(512, 512), alt = k.ctx; k.ctx = c.getContext('2d');
    const zug = w01(t, 6.1, 6.55), weg = w01(t, 7.05, 7.5), hin = w01(t, 5.6, 6.05), o = Math.max(0, hin - weg), tief = .30 + .60 * zug, len = 5 * Math.sin(t * 1.35) + 2.2 * Math.sin(t * 3.3 + 1), wank = 1.6 * Math.sin(t * 3.9) + .9 * Math.sin(t * 8.3 + 1);
    const r = lenken(k, { at: [256, 690 + wank, 335], dreh: -4 + 2 * Math.sin(t * .8), kopf: 4 + 3 * Math.sin(t * .9), tief, greif: o, rad: { x: 254, y: 398, rx: 66, ry: 66 * .34, phi: len * Math.PI / 180 }, figur: { pitch: .15 + .35 * zug, tilt: 2 * Math.sin(t * 1.1) + 3 * o, look: [.25 * (1 - zug), .25 + .4 * zug], emo: [[0, 'neutral'], [5.35, 'worried'], [6.5, 'awkward']] } });
    k.ctx = alt; if (r.daneben > .01) console.log('Papa: Hand daneben', t.toFixed(2), r.daneben.toFixed(3));
    fs.writeFileSync(path.join(process.env.PAPA_AUS, 'p' + String(Math.round(k.T * 60)).padStart(4, '0') + '.png'), c.toBuffer('image/png'));
  };
  S(1, 'maisnacht_a', { vig: 0, amb: [.86, .90, 1] }, k => {
    const t = k.t; k.cam([960, 540, 1]);
    if (process.env.PAPA_AUS) return papa(k, t);
    const f = Math.min(479, Math.round(k.T * 60)), B = bahn.bilder[f];
    let q = path.join(D, `f${String(f).padStart(4, '0')}.jpg`); if (!fs.existsSync(q)) q = path.join(D, `t_f${String(f).padStart(4, '0')}.jpg`);
    if (fs.existsSync(q)) { const i = new Image(); i.src = fs.readFileSync(q); k.draw(c => { c.imageSmoothingQuality = 'high'; c.drawImage(i, 0, 0, 1920, 1080); }); }
    // Lampen: solange Mais davor steht, nur ein Schimmer; sobald die letzte Reihe faellt, blenden sie
    const frei = w01(t, 4.5, 5.4), Lp = B.lampen, g = Lp[0][2] / 100;
    kegel(k, Lp.map(([x, y], i) => { const s = Math.sign(i < 4 ? [-1, -.55, .55, 1][i] : i === 4 ? -1 : 1), o = i < 4; return [x, y, x + s * (o ? 330 : 260) * g * (i === 1 || i === 2 ? .45 : 1), y + (o ? 560 : 330) * g, (o ? 150 : 110) * g, o ? .35 + .65 * frei : frei]; }), .30, 62 * g + 14);
    // DU (Koerper immer unter 30 Grad gedreht: ab 30 Grad spiegelt rig2 die Hand, der Daumen spraenge um)
    const auf = 1 - w01(t, 2.75, 3.2) + w01(t, 3.75, 4.2), beide = w01(t, 3.75, 4.35), sch = w01(t, 5.05, 5.22) * (1 - w01(t, 5.5, 6.1)), ph = 2 * Math.PI * 1.55 * t, am = .30 * (1 + .25 * Math.sin(t * 1.9)), kraft = 1 + .25 * beide;
    const R = mix([.62, .62, 'open', 0, 'front'], [.98 + am * kraft * Math.sin(ph), -.92 + .24 * Math.sin(ph) ** 2 + .04 * Math.cos(ph), 'open', 0, 'front'], auf);
    const L = mix([.72, .62, 'open', 0, 'front'], [1.42 + am * .35 * Math.sin(ph + 2.6), -.16 + .14 * Math.sin(ph + 2.6) ** 2 + .05 * Math.cos(ph + 2.6), 'open', 0, 'front'], beide);
    k.actor('du', { at: [B.du[0], B.du[1] + 6, B.du[2]], ruhig: true, dreh: [[0, 27], [2.5, 27], [3.3, 12], [3.7, 12], [4.4, 28]], kopf: [[0, 34], [1.5, 38], [2.45, 28], [3.0, -8], [3.65, -8], [4.2, 42], [6.2, 38], [6.9, 20], [8, 22]],
      lean: -7 + 2.2 * Math.sin(ph) * auf * .8 - 7 * sch - 3 * w01(t, 6.2, 7.6), tilt: 2.4 * Math.sin(ph + .6) * auf, legs: 'sitfloor', arms: { L, R }, emo: [[0, 'scared'], [2.55, 'worried'], [3.75, 'scared']], look: [[0, .8, -.35], [2.3, .8, -.35], [2.6, -.1, .1], [3.5, -.1, .1], [3.8, .8, -.3], [6.1, .7, -.35], [6.5, .2, -.2], [8, .3, -.25]], talk: 0 });
    if (process.env.BLICK) k.draw(c => { c.fillStyle = '#fff'; c.font = '30px Baloo'; c.fillText(String(f), 20, 40); });
  });
};
