// 16 funk (Teil D). Rueckblende: Kueche am Herbstabend (sets/e12d_kueche.py), dazwischen Papa in der Kabine (_kabine_d.js), am Ende wieder heute Nacht.
// Orte: DU sitzt links am Tisch [1.05, .6], Mama steht am Fenster [.85, 1.42], ab der Uebergabe hinter dem Tisch [1.8, 1.5], rechts ist Papas Platz gedeckt und leer. Handfunkgeraet: Mama hat es in ihrer Hand R (Bild rechts), DU nimmt es mit R.
// Was DU denkt (Papa von hinten, ohne Gesicht) geht bei "Guck halt hoch" auf und bleibt bis zum Ende der Kueche. Mama sieht es, DU nie.
module.exports = (S, X) => {
  const H = require('./_h')(X), { A, gl } = H, K = require('./_kabine_d')(X), { P, shape, line, ell, rr, smooth, clamp } = X, HA = require('../../engine/haende.js'), GR = HA.GRIFFE, HAUT = require('../cast.js').papa.skin;
  const KU = 'e12d_kueche_a', fa = n => ({ fahrt: 'e12d_kueche_' + n }), DS = [1.05, .6, 0], MA = [.85, 1.42, 0], MT = [1.8, 1.5, 0];

  // ---------- Handfunkgeraet: Taste vorn unter dem Lautsprecher (Daumen), Antenne oben ----------
  P.reg('d_handfunk', (c, o) => { line(c, [[13, -38], [14, -68]], 9, '#22242f'); shape(c, ell(14, -70, 5.5, 5.5), '#22242f', { lw: 5, sh: false }); shape(c, rr(-20, -42, 40, 84, 8), '#39405a', { lw: 6.5, shW: 6 }); 
    shape(c, rr(-14, -34, 28, 15, 3), o.an ? '#c8f7a8' : '#8fb58a', { lw: 3.5, sh: false }); for (let i = 0; i < 5; i++) line(c, [[-11, -14 + i * 4], [11, -14 + i * 4]], 2.6, '#171a26'); shape(c, rr(-9, 6, 21, 17, 4), '#ff9a3a', { lw: 4, sh: false }); shape(c, ell(13, 34, 3, 3), o.an ? '#ff4d3a' : '#5b2a2a', { lw: 0, sh: false }); });
  GR.d_handfunk = { griff: 'handy', bei: [8, 30], an: [0, 8], lage: 'steht', s: 1.35 };
  const funk = (an, o = {}) => ({ p: 'd_handfunk', an, innen: true, ...o });
  // Papas Stimme kommt aus dem Geraet: kleine Bogen neben dem Lautsprecher, solange er spricht
  const stimme = (k, h, a, b, s = 1) => k.draw(c => { if (k.t < a || k.t > b) return; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = ((k.t * 1.5 + i / 3) % 1), r = (34 + 62 * u) * s; c.globalAlpha = .75 * Math.sin(u * Math.PI) * gl(k.t, a, a + .12) * (1 - gl(k.t, b - .12, b)); c.strokeStyle = '#fff3cf'; c.lineWidth = 6 * s; for (const d of [-1, 1]) { c.beginPath(); c.arc(h[0], h[1] - 20 * s, r, d > 0 ? -.55 : Math.PI - .55, d > 0 ? .55 : Math.PI + .55); c.stroke(); } } });
  // Weit draussen faehrt der Maehdrescher: zwei Lampen auf dem dunklen Huegel
  P.reg('d_fern', (c, o, t) => { for (const [x, r] of [[-14, 1], [12, .9]]) { const g = c.createRadialGradient(x, 0, 1, x, 0, 46 * r); g.addColorStop(0, 'rgba(255,238,180,.95)'); g.addColorStop(.25, 'rgba(255,214,120,.5)'); g.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = g; c.fillRect(x - 50, -50, 100, 100); } c.fillStyle = 'rgba(255,226,150,.16)'; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-150, 26); c.lineTo(-150, 60); c.fill(); });
  const fern = k => k.prop('d_fern', { welt: [H.mix(.35, .1, k.t / 3) - .012 * k.t, 4.0], hoch: 1.62 + .004 * Math.sin(k.t * 5), schatten: 0, shadow: false, s: .8 });

  // ---------- Gedankenbild: Papa von hinten, 1000 breit, Ursprung Unterkante Mitte ----------
  P.reg('d_papahinten', (c, o, t) => { const W = Math.sin(t * 1.6) * 5, HE = '#fff0cf', BL = '#2f5f7a', G = '#3f8a4e', HA = '#7a4a2c', HAUT = '#fff1e2'; c.save(); c.scale(1.22, 1.22); c.translate(0, W * .4 + 40);
    shape(c, smooth([[-330, 0], [-345, -170], [-290, -300], [-150, -352], [0, -362], [150, -352], [290, -300], [345, -170], [330, 0]]), HE, { lw: 16, shW: 50 }); line(c, [[-222, 0], [-228, -150]], 9, '#d9c49a'); line(c, [[222, 0], [228, -150]], 9, '#d9c49a');
    shape(c, smooth([[-196, 0], [-190, -150], [0, -176], [190, -150], [196, 0]]), BL, { lw: 14, shW: 34 }); line(c, [[-128, -150], [-60, -236], [118, -342]], 44, '#1d3d52'); line(c, [[128, -150], [60, -236], [-118, -342]], 44, '#1d3d52'); line(c, [[-128, -150], [-60, -236], [118, -342]], 30, BL); line(c, [[128, -150], [60, -236], [-118, -342]], 30, BL); shape(c, ell(0, -246, 26, 24), '#d9a441', { lw: 8, sh: false });
    c.translate(0, -340); c.rotate(.03 * Math.sin(t * 1.1)); shape(c, rr(-62, -60, 124, 84, 26), HAUT, { lw: 14, shW: 18 }); for (const d of [-1, 1]) shape(c, ell(d * 188, -200, 34, 48), HAUT, { lw: 13, shW: 10 });
    shape(c, smooth([[-186, -210], [-172, -80], [-110, -24], [0, -12], [110, -24], [172, -80], [186, -210], [100, -330], [-100, -330]]), HAUT, { lw: 15, shW: 40 }); shape(c, smooth([[-184, -230], [-178, -120], [-120, -84], [-70, -104], [-20, -78], [40, -100], [96, -82], [140, -108], [178, -126], [184, -230], [0, -280]]), HA, { lw: 12, shW: 20 });
    shape(c, g => { g.moveTo(-198, -190); g.bezierCurveTo(-206, -470, 206, -470, 198, -190); g.quadraticCurveTo(0, -150, -198, -190); g.closePath(); }, G, { lw: 16, shW: 34 }); for (const x of [-86, 0, 86]) line(c, [[x * .1, -396], [x, -300], [x * 1.12, -172]], 7, '#2f6a3c'); shape(c, ell(0, -398, 22, 12), G, { lw: 8, sh: false });
    shape(c, g => { g.moveTo(-58, -168); g.bezierCurveTo(-52, -262, 52, -262, 58, -168); g.quadraticCurveTo(0, -156, -58, -168); g.closePath(); }, HA, { lw: 10, sh: false }); line(c, [[-62, -176], [0, -166], [62, -176]], 20, '#2f6a3c'); c.restore(); });
  const denkt = (k, a, o = {}) => { const r = H.denk(k, a, { p: 'd_papahinten', hoehe: .8, breit: .5, wolke: 1, hoch: .14, hell: .42, ...o }); return r; };

  const du = (k, o = {}) => A(k, 'du', DS, { legs: 'sit', seat: 96, blick: -20, tiefe: 0, arms: { L: [.05, .62, 'relax', 0, 'front'], R: [-.02, .6, 'relax', 0, 'front'] }, ...o });
  const mama = (k, o = {}) => A(k, 'mama', MA, o);
  const MUND = { L: [.2, .95, 'relax'], R: [.12, .24, 'grip', 0, 'front', undefined, .5] };

  // ===== Z1 =====
  // Mama steht am Spuelfenster, sieht den Lichtern draussen nach und hebt das Geraet. neu: Lichter wandern, sie dreht sich herein. Anschluss an 15: dort zoegert Papas Hand am Mikrofon, hier greift eine Hand zu
  S(1, KU, fa('fen'), k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); k.weg([0, 1, 'lin']); k.hand(3); k.sfx('stoff', .5, .35); fern(k);
    mama(k, { welt: [1.12, 1.5, 0], blick: [[0, 178], [.9, 172], [1.6, 205]], emo: [[0, 'neutral'], [1.2, 'smile']], look: [[0, .3, 0], [1.3, .1, .1]], hold: { R: funk(0) }, arms: [[0, { L: [.2, .95, 'relax'], R: [.1, .7, 'grip', 0, 'front', undefined, .4] }], [.25, { L: MUND.L, R: [.2, .3, 'grip', 0, 'front', undefined, .5] }]] }); });
  // Papa klein in der dunklen Kabine
  S([1, 'bis'], 'e12d_kabine_weit', {}, k => { k.sfx('r_drescher', 0, .4, { dauer: k.d }); k.cam([[0, 960, 540, 1.05], [k.d, 955, 500, 1.35, 'lin']]); k.hand(3); K.kabine(k, { licht: 1, figur: { emo: 'neutral' } }); });

  // ===== Z2 =====
  S(2, KU, fa('mama'), k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); k.weg([0, .8, 'lin']); k.hand(3); k.schaerfe(1.9, 5); k.sfx('funk', 0, .45); fern(k);
    mama(k, { blick: [[0, -70], [.8, -78]], emo: [[0, 'smile'], [.8, 'neutral']], look: [[0, .3, .1], [.7, -.1, 0]], tilt: [[0, 3], [.9, -3]], hold: { R: funk(1) }, arms: MUND }); });
  S([2, 'Essen'], KU, fa('ofen'), k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); k.weg([0, 1, 'lin']); k.hand(3); fern(k);
    mama(k, { welt: [.35, 1.3, 0], blick: [[0, -80], [.5, -120]], kopf: [[0, 0], [.35, -14]], emo: 'smile', look: [[0, 0, 0], [.3, -.8, .3]], lean: [[0, 0], [.5, -3]], hold: { R: funk(1) }, arms: [[0, MUND], [.25, { L: [.85, .3, 'point', 0, 'front'], R: MUND.R }]] }); });

  // ===== Z3 =====
  S(3, 'e12d_kabine_vorn', {}, k => { k.sfx('r_kabine', 0, .45, { dauer: k.d }); const g = k.w('Gib'); k.cam([[0, 990, 560, 1.12], [k.d, 1010, 580, 1.3, 'lin']]); k.hand(4); k.sfx('funk', .05, .4); K.kabine(k, { mik: 3, taste: 1, licht: 1, kopf: [[0, 4], [g, 8], [g + .8, 2]], figur: { emo: [[0, 'neutral'], [g, 'smile']], lean: [[0, 0], [g, 3]] } }); });

  // ===== Z4 ===== Uebergabe ueber den Tisch, dann fragt die Stimme aus dem Geraet
  S(4, KU, { ...fa('tisch'), off: -.35 }, k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); const t = .75, W = k.w('Was'); k.weg([0, .9, 'lin']); k.hand(3); k.sfx('stoff', .1, .4); fern(k); const geben = [1.63, .98, .92];
    mama(k, { welt: MT, blick: [[0, -128], [.9, -122]], lean: [[0, 8], [t, 10], [t + .5, 0]], emo: 'smile', look: [[0, .2, .8]], hold: { R: k.t < t ? funk(0) : undefined }, arms: [[0, MUND], [t + .15, 'down']], greif: { R: { welt: geben, k: [[0, .6], [.4, 1], [t + .1, 1], [t + .5, 0]] } } });
    const a = du(k, { blick: [[0, 35], [t + .3, 25], [t + .8, -20]], emo: [[0, 'curious'], [W, 'neutral']], look: [[0, .1, -.5], [W, .3, .1]], hold: { R: k.t >= t ? funk(1) : undefined }, greif: { R: { welt: [[0, geben], [t + .05, geben], [t + .55, [1.42, .42, .9]]], k: [[0, 0], [.4, 1]] } } }); if (k.t > t) stimme(k, a.handR, t, W, .7); });
  S([4, 'Was'], 'e12d_kabine_vorn', {}, k => { k.sfx('r_kabine', 0, .45, { dauer: k.d }); k.cam([[0, 1000, 620, 1.45], [k.d, 1010, 640, 1.6, 'lin']]); k.hand(3); K.kabine(k, { mik: 3, taste: [[0, 1], [.95, 1], [1.05, 0]], licht: 1, kopf: [[0, 3], [1, 9]], figur: { emo: [[0, 'smile'], [1, 'worried']], tilt: [[0, 0], [.8, 5]] } }); });

  // ===== Z5 ===== das Bild geht auf
  S(5, KU, fa('du'), k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); const g = k.w('Guck'); k.weg([0, .85, 'lin']); k.hand(3); fern(k); k.sfx('leuchten', g - .2, .4);
    mama(k, { welt: MT, blick: [[0, -120], [g, -126]], emo: [[0, 'neutral'], [g + .5, 'curious']], look: [[0, .3, .2], [g + .2, .4, .2], [g + .5, .1, -.8]], pitch: [[g + .3, 0], [g + .8, -.35]], arms: 'crossed' });
    const a = du(k, { emo: [[0, 'neutral'], [g, 'sad']], look: [[0, .3, .5], [g, .2, .6]], pitch: .25, hold: { R: funk(0) }, arms: { L: [.05, .62, 'relax', 0, 'front'], R: [.02, .42, 'grip', 0, 'front', undefined, .5] } });
    denkt(k, a, { an: [[g - .15, 0], [g + .3, 1.08], [g + .55, 1]], breit: [[g, .4], [k.d, .52]] }); });
  S([5, 'Wie'], KU, fa('hoch'), k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(2.2, 4); fern(k);
    k.draw(c => { const p = k.p3(1.1, 1.0, 1.95); c.globalCompositeOperation = 'screen'; c.globalAlpha = .5; H.schein(c, p.x, p.y, 900, '255,240,205', .5); });
    mama(k, { welt: MT, blick: -112, emo: [[0, 'curious'], [.45, 'touched']], look: [[0, -.35, -.9], [.95, -.35, .7]], pitch: [[0, -.35], [.9, -.3], [1.3, .3]], tilt: [[0, 0], [.7, 5]], arms: [[0, 'crossed'], [.6, { L: [.02, .55, 'relax', 0, 'front'], R: [-.2, .24, 'flach', 0, 'front'] }]], licht: [-.02, .03, '#fff0c8', .5] }); });

  // ===== Z6 =====
  S(6, KU, { ...fa('nix'), off: -.12 }, k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); const n = k.w('Nix'); k.weg([0, .9, 'lin']); k.hand(2.5); k.schaerfe(1.8, 5); fern(k); k.sfx('funk', n - .1, .3);
    mama(k, { welt: MT, blick: -125, emo: 'touched', look: [-.1, .5], arms: { L: [.02, .55, 'relax', 0, 'front'], R: [-.2, .24, 'flach', 0, 'front'] } });
    const a = du(k, { emo: [[0, 'sad'], [n - .05, 'neutral'], [n + .7, 'sad']], look: [[0, .2, .6], [n, .5, .1], [n + .6, .2, .7]], hold: { R: funk(k.t < n + .5 ? 1 : 0) }, arms: { L: [.05, .62, 'relax', 0, 'front'], R: [.12, .34, 'grip', 0, 'front', undefined, .5] }, greif: { R: { welt: [1.66, .25, .96], k: 1 } }, pitch: [[0, .15], [n + .8, .35]] }); denkt(k, a, { breit: .42, hoch: .1 }); });

  // ===== Z7 =====
  S(7, 'e12d_kabine_vorn', { off: -.3 }, k => { k.sfx('r_kabine', 0, .45, { dauer: k.d }); const e = k.we('gut'); k.cam([[0, 1010, 640, 1.58], [k.d, 1000, 620, 1.44, 'lin']]); k.hand(3); K.kabine(k, { mik: 3, taste: [[0, 0], [.18, 0], [.26, 1], [e, 1], [e + .06, 0]], licht: 1, kopf: [[0, 8], [e, 2]], figur: { emo: [[0, 'worried'], [.35, 'smile']], pitch: [[0, 0], [e + .1, .4]] } }); });
  S([7, 'gut', 1], KU, { ...fa('zurueck'), off: .48 }, k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); const G = [1.63, .98, .92], t = .5; k.weg([0, 1, 'lin']); k.hand(3); fern(k); k.sfx('stoff', .15, .4);
    mama(k, { welt: MT, blick: -128, lean: [[0, 4], [.4, 10]], emo: 'touched', look: [[0, -.2, -.6], [.35, .1, .8]], hold: { R: k.t >= t ? funk(0) : undefined }, greif: { R: { welt: G, k: [[0, .2], [.4, 1]] } } });
    const a = du(k, { blick: [[0, -10], [.4, 30]], emo: 'sad', look: [.2, .5], hold: { R: k.t < t ? funk(0) : undefined }, greif: { R: { welt: G, k: [[0, .3], [.42, 1], [t + .1, 1], [.9, .4]] } } }); denkt(k, a, { breit: .44, hoch: .12 }); });

  // ===== Z8 ===== heute Nacht: Daumen auf der Taste, er drueckt nicht
  S(8, 'e12d_kabine_seite', { off: -.1 }, k => { k.sfx('r_kabine', 0, .45, { dauer: k.d }); k.cam([[0, 1000, 540, 1.12], [k.d, 1130, 590, 1.66]]); k.hand(4); K.kabine(k, { mik: 2, taste: 0, licht: .85, figur: { emo: [[0, 'neutral'], [1.2, 'sad']], look: [[0, -.2, .6], [1.1, -.5, .2]] } }); });
  // Daumen nah: liegt auf der Taste, zittert, hebt sich wieder. Das rote Licht bleibt aus
  S([8, 'gefragt.'], 'e12d_kabine_vorn', {}, k => { const t = k.t; k.cam([[0, 1000, 560, 1.12], [k.d, 1000, 548, 1.24, 'lin']]); k.hand(4); k.sfx('r_kabine', 0, .45, { dauer: k.d }); k.sfx('stoff', .9, .2); k.ctx.save(); k.ctx.filter = 'blur(11px)'; K.kabine(k, { papa: false, licht: .7 }); k.ctx.restore();
    k.draw(c => { const h = HA.HAND.platte.v, s = 6.4, b = 2.2 * Math.sin(t * 19) + 1.4 * Math.sin(t * 7), an = gl(t, .1, .45), weg = gl(t, .95, 1.35), nah = an * (1 - weg) + .05 * an * Math.sin(t * 23); c.translate(1000 + b * .5, 560 + b + 5 * Math.sin(t * 1.7)); c.rotate(.05 + .012 * Math.sin(t * 1.3));
      const hand = teil => { c.save(); c.translate(76, 200); c.rotate(Math.PI); c.scale(s, s); if (teil === 'D') { c.translate(19, 2); c.rotate(-.42 * (1 - nah)); c.translate(-19, -2); } HA.teile(c, h, teil, HAUT, false); c.restore(); };
      line(c, Array.from({ length: 60 }, (_, i) => [20 * Math.sin(i * .9) + i * 1.2, -300 - i * 9]), 13, '#23242e'); line(c, Array.from({ length: 60 }, (_, i) => [20 * Math.sin(i * .9) + i * 1.2, -300 - i * 9]), 6, '#5a5d70');
      shape(c, rr(-50, 250, 250, 700, 60), '#fff0cf', { lw: 13, shW: 50 }); shape(c, rr(-62, 226, 274, 84, 26), '#e7d3a6', { lw: 12, sh: false });
      hand([...h.ord].filter(f => f !== 'D').join('')); c.save(); c.scale(5, 5); c.rotate(-.02); P.draw(c, 'e12funk', { taste: 0 }, t); c.restore(); hand('D'); }); });
};
