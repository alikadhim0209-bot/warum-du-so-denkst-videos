// Kulissenproben mit Figuren: Kabine a/b, Festplatz a/b. Vorlage fuer Kap. 06, 13, 14, 17 bis 20.
module.exports = (S, X) => { const { lenken, schein } = require('../../../shots3d/_gedanke.js')(X), { rnd } = X;
  // Publikum: SITZT auf den Baenken (Skript Kap. 13: erst am Ende stehen alle auf). Nachbarn links, rechts, davor und dahinter sind nie dieselbe Figur und sitzen verschieden.
  // dreh 180 = schaut zur Buehne, 0 = schaut zur Kamera. nr = Reihe, seite 0/1 = Block, kipp = wie steil man von oben auf die Beine sieht
  const { BUILDS, unitsTall } = require('../../../../engine/rig.js'), cast = require('../cast.js'), KNIE = { L: [-.02, .62, 'relax', 0, 'front', undefined, .55], R: [-.02, .62, 'relax', 0, 'front', undefined, .55] }, KNIEL = { L: KNIE.L, R: [-.24, .66, 'relax', 0, 'front', undefined, .5] }, HAND = ['lap', KNIE, 'crossed', KNIEL, 'think', 'lap', KNIE, KNIEL], MIEN = ['smile', 'neutral', 'happy', 'curious', 'smile', 'neutral', 'happy'];
  const reihe = (k, anker, n, nr, seite, dreh, kipp) => { const p = k.a(anker), w = p.ppm; for (let i = 0; i < n; i++) { const z = nr * 97 + seite * 41 + i * 7, q = rnd(z), q2 = rnd(z + 3.3); if (rnd(z + 9.1) < .06) continue;
    const id = 'm' + (1 + (i * 5 + nr * 11 + seite * 7 + Math.floor(i / 5) * 2) % 24), f = cast[id], B = { ...BUILDS[f.build || 'teen'], ...(f.dims || {}) }, x = p.x + (i - (n - 1) / 2) * .50 * w + (q - .5) * .07 * w, t = k.t + q * 9;
    k.actor(id, { at: [x, p.y, w], ruhig: true, dreh: dreh + (q - .5) * 30, kopf: (q2 - .5) * 30 + 5 * Math.sin(t * .7), tilt: (q2 - .5) * 9, lean: (rnd(z + 5.7) - .5) * 7 + 1.2 * Math.sin(t * .5), legs: 'sitzbank', seat: .46 * unitsTall(B) / (f.h || B.h), kipp, beine: { L: { vor: .42 + .2 * q, aus: 1.1 + .5 * q2 }, R: { vor: .42 + .2 * q2, aus: 1.1 + .5 * q } }, arms: HAND[(i * 3 + nr * 5 + seite) % HAND.length], emo: MIEN[(i * 2 + nr * 3 + seite) % MIEN.length], phase: q * 5, shadowA: .6 }); } };
  S(1, 'kabine_a', { amb: [1, .95, .86] }, k => { const f = k.a('fahrer'), r = k.a('rad'), m = f.ppm; k.cam([960, 540, 1]);
    lenken(k, { at: [r.x + 2, f.y + .10 * m, .82 * m], dreh: 0, kopf: -7, tief: .3, rad: { x: r.x, y: r.y, rx: .195 * r.ppm, ry: .10 * r.ppm, phi: 0, malen: false }, vor: () => k.fg(), figur: { look: [.1, .2], emo: 'neutral', legs: 'sitzbank', seat: 200, beine: { L: { aus: 2.0, knie: 2.0 }, R: { aus: 2.0, knie: 2.0 } } } }); });
  S(2, 'kabine_b', { amb: [.95, .92, .9] }, k => { const f = k.a('sitz'); k.cam([960, 540, 1]); k.draw(c => { c.globalCompositeOperation = 'screen'; schein(c, 960, -160, 700, '205,228,255', .35); }); });
  S(3, 'festplatz_a', { amb: [1, .94, .86] }, k => { k.cam([960, 560, 1.04]);
    k.actor('becker', { at: 'mikro', dx: 6, ruhig: true, dreh: 12, arms: 'behind', emo: 'proud' });
    for (let i = 1; i <= 5; i++) { reihe(k, 'links' + i, 8, i, 0, 178, .2); reihe(k, 'reihe' + i, 8, i, 1, 182, .2); } k.fg(); });
  S(4, 'festplatz_b', { amb: [1, .94, .86] }, k => { k.cam([960, 540, 1]);
    for (let i = 12; i >= 1; i--) { const kipp = Math.min(.34, .12 + .22 / (.6 + .4 * i)); reihe(k, 'links' + i, 9, i, 0, 0, kipp); reihe(k, 'reihe' + i, 9, i, 1, 0, kipp); } k.fg(); });
};
