// Kulissenproben mit Figuren: Kabine a/b, Festplatz a/b. Vorlage fuer Kap. 06, 13, 14, 17 bis 20.
module.exports = (S, X) => { const { lenken, schein } = require('../../../shots3d/_gedanke.js')(X), { rnd } = X;
  // Publikum: sitzt auf den Baenken, jede Figur anders; dreh 180 = schaut zur Buehne, 0 = schaut zur Kamera
  const reihe = (k, anker, n, seite, dreh, o = {}) => { const p = k.a(anker), w = p.ppm; for (let i = 0; i < n; i++) { const id = 1 + Math.floor(rnd(i * 7 + seite * 31 + (o.seed || 0)) * 24), q = rnd(i * 3 + 5 + (o.seed || 0)); if (rnd(i * 5 + (o.seed || 0) + 2) < .07) continue; const x = p.x + (i - (n - 1) / 2) * .50 * w + (q - .5) * 9, t = k.t + q * 9; k.actor('m' + id, { at: [x, p.y, w], ruhig: true, dreh: dreh + (q - .5) * 26, kopf: (rnd(i + 40) - .5) * 24 + 5 * Math.sin(t * .7), legs: 'sit', seat: 170, arms: q > .55 ? 'lap' : 'down', emo: q > .7 ? 'happy' : q > .3 ? 'smile' : 'neutral', phase: q * 5, shadowA: .6 }); } };
  S(1, 'kabine_a', { amb: [1, .95, .86] }, k => { const f = k.a('fahrer'), r = k.a('rad'), m = f.ppm; k.cam([960, 540, 1]);
    lenken(k, { at: [f.x + 4, f.y + .10 * m, .82 * m], dreh: -20, kopf: 6, tief: .3, rad: { x: r.x, y: r.y, rx: .195 * r.ppm, ry: .10 * r.ppm, phi: -.02, malen: false }, vor: () => k.fg(), figur: { look: [.1, .2], emo: 'neutral', legs: 'sit', seat: 200 } }); });
  S(2, 'kabine_b', { amb: [.95, .92, .9] }, k => { const f = k.a('sitz'); k.cam([960, 540, 1]); k.draw(c => { c.globalCompositeOperation = 'screen'; schein(c, 960, -160, 700, '205,228,255', .35); }); });
  S(3, 'festplatz_a', { amb: [1, .94, .86] }, k => { k.cam([960, 560, 1.04]);
    k.actor('becker', { at: 'mikro', dx: 6, ruhig: true, dreh: 12, arms: 'behind', emo: 'proud' });
    for (let i = 1; i <= 5; i++) { reihe(k, 'links' + i, 8, 0, 178, { seed: i * 13 }); reihe(k, 'reihe' + i, 8, 1, 182, { seed: i * 17 }); } k.fg(); });
  S(4, 'festplatz_b', { amb: [1, .94, .86] }, k => { k.cam([960, 540, 1]);
    for (let i = 12; i >= 1; i--) { reihe(k, 'links' + i, 9, 0, 0, { seed: i * 13 }); reihe(k, 'reihe' + i, 9, 1, 0, { seed: i * 17 }); } k.fg(); });
};
