// 16 funk (Teil D). Rueckblende: Kueche am Herbstabend (sets/e12d_kueche.py), dazwischen Papa in der Kabine (_kabine_d.js), am Ende wieder heute Nacht.
// Orte: DU sitzt links am Tisch [1.05, .6], Mama steht am Fenster [.85, 1.42], ab der Uebergabe hinter dem Tisch [1.8, 1.5], rechts ist Papas Platz gedeckt und leer. Handfunkgeraet: Mama hat es in ihrer Hand R (Bild rechts), DU nimmt es mit R.
// Was DU denkt (Papa von hinten, ohne Gesicht) geht bei "Guck halt hoch" auf und bleibt bis zum Ende der Kueche. Mama sieht es, DU nie.
module.exports = (S, X) => {
  const H = require('./_h')(X), { A, gl } = H, K = require('./_kabine_d')(X), { P, shape, line, ell, rr, smooth, clamp } = X, GR = require('../../engine/haende.js').GRIFFE;
  const KU = 'e12d_kueche_a', fa = n => ({ fahrt: 'e12d_kueche_' + n }), DS = [1.05, .6, 0], MA = [.85, 1.42, 0], MT = [1.8, 1.5, 0];

  // ---------- Handfunkgeraet: Taste vorn unter dem Lautsprecher (Daumen), Antenne oben ----------
  P.reg('d16_funk', (c, o) => { line(c, [[13, -38], [14, -68]], 9, '#22242f'); shape(c, ell(14, -70, 5.5, 5.5), '#22242f', { lw: 5, sh: false }); shape(c, rr(-20, -42, 40, 84, 8), '#39405a', { lw: 6.5, shW: 6 }); 
    shape(c, rr(-14, -34, 28, 15, 3), o.an ? '#c8f7a8' : '#8fb58a', { lw: 3.5, sh: false }); for (let i = 0; i < 5; i++) line(c, [[-11, -14 + i * 4], [11, -14 + i * 4]], 2.6, '#171a26'); shape(c, rr(-9, 6, 21, 17, 4), '#ff9a3a', { lw: 4, sh: false }); shape(c, ell(13, 34, 3, 3), o.an ? '#ff4d3a' : '#5b2a2a', { lw: 0, sh: false }); });
  GR.d16_funk = { griff: 'handy', bei: [8, 30], an: [0, 8], lage: 'steht', s: 1.35 };
  const funk = (an, o = {}) => ({ p: 'd16_funk', an, innen: true, ...o });
  // Uebergabe ohne Sprung: das Geraet liegt beim Wechsel noch genau dort und so gross wie in der gebenden Hand und rueckt dann in die nehmende
  const nimmt = (k, t, an, x, y, gr) => { const u = 1 - gl(k.t, t, t + .35); return funk(an, { x: x * u, y: y * u, s: 1 + (gr - 1) * u }); };
  // Papas Stimme kommt aus dem Geraet: kleine Bogen neben dem Lautsprecher, solange er spricht
  const stimme = (k, h, zeiten, s = 1) => k.draw(c => { const z = zeiten.find(q => k.t >= q[0] && k.t <= q[1]); if (!z) return; const [a, b] = z; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = ((k.t - a) * 1.8 + i / 3) % 1, r = (46 + 118 * u) * s; c.globalAlpha = .9 * Math.sin(u * Math.PI) * gl(k.t, a, a + .06) * (1 - gl(k.t, b - .06, b)); c.lineWidth = 11 * s; c.strokeStyle = '#fff3cf'; c.beginPath(); c.arc(h[0] + 34 * s, h[1] - 26 * s, r, -.6, .6); c.stroke(); } });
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
  const raum = k => k.sfx('r_wohnung', 0, .3, { dauer: k.d }), rauschen = k => k.sfx('r_kabine', 0, .45, { dauer: k.d }), HALT = [1.66, .25, .96];
  const denkt = (k, a, o = {}) => { const r = H.denk(k, a, { p: 'd_papahinten', hoehe: .8, breit: .5, wolke: 1, hoch: .14, hell: .42, ...o }); return r; };

  const du = (k, o = {}) => A(k, 'du', DS, { legs: 'sit', seat: 96, blick: -20, tiefe: 0, arms: { L: [.05, .62, 'relax', 0, 'front'], R: [-.02, .6, 'relax', 0, 'front'] }, ...o });
  const mama = (k, o = {}) => A(k, 'mama', MA, o);
  const MUND = { L: [.2, .95, 'relax'], R: [.12, .24, 'grip', 0, 'front', undefined, .5] };

  // Papa in der Kabine: Lider gesenkt, Mund still oder redend
  X.EMO.papa_still = { eyes: 'closed', brow: [0, 0], mouth: 'flat' };
  const papa = (k, o) => K.kabine(k, { ...o, figur: { emo: 'papa_still', ...(o.figur || {}) } });

  // ===== Z1 =====
  // Mama steht am Spuelfenster, sieht den Lichtern draussen nach und hebt das Geraet. neu: Lichter wandern, sie dreht sich herein. Anschluss an 15: dort zoegert Papas Hand am Mikrofon, hier greift eine Hand zu
  S(1, KU, fa('fen'), k => { k.sfx('r_wohnung', 0, .3, { dauer: k.d }); k.weg([0, 1, 'lin']); k.hand(3); k.sfx('stoff', .5, .35); fern(k);
    mama(k, { welt: [1.12, 1.5, 0], blick: [[0, 178], [.9, 172], [1.6, 205]], emo: [[0, 'neutral'], [1.2, 'smile']], look: [[0, .3, 0], [1.3, .1, .1]], hold: { R: funk(0) }, arms: [[0, { L: [.2, .95, 'relax'], R: [.1, .7, 'grip', 0, 'front', undefined, .4] }], [.25, { L: MUND.L, R: [.18, .22, 'grip', 0, 'front', undefined, .5] }]] }); });
  // Papa klein in der dunklen Kabine
  S([1, 'bis'], 'e12d_kabine_weit', {}, k => { k.sfx('r_drescher', 0, .4, { dauer: k.d }); k.cam([[0, 960, 540, 1.05], [k.d, 955, 500, 1.35, 'lin']]); k.hand(3); papa(k, { licht: 1, figur: {} }); });

  // ===== Z2 ===== der ganze Funkspruch in einer Fahrt, bei "Essen" zeigt sie zum Ofen
  S(2, KU, fa('ofen'), k => { raum(k); const e = k.w('Essen'); k.weg([0, .06], [e - .35, .22], [e + .45, .82], [k.d, 1, 'lin']); k.hand(3); k.sfx('funk', 0, .45); fern(k);
    mama(k, { welt: [.35, 1.3, 0], noblink: k.t < e + .1, blick: [[0, -78], [e - .2, -82], [e + .3, -120]], kopf: [[0, 0], [e - .2, 0], [e + .15, -14]], emo: [[0, 'smile'], [.9, 'neutral'], [e, 'smile']], look: [[0, .25, 0], [e - .25, .1, 0], [e, -.8, .3]], lean: [[0, 2], [e - .2, 0], [e + .3, -3]], hold: { R: funk(1) }, arms: [[0, MUND], [e - .2, { L: [.85, .3, 'point', 0, 'front'], R: MUND.R }]] }); });

  // ===== Z3 =====
  S(3, 'e12d_kabine_vorn', {}, k => { rauschen(k); const g = k.w('Gib'); k.cam([[0, 990, 560, 1.12], [k.d, 1010, 580, 1.3, 'lin']]); k.hand(4); k.sfx('funk', .05, .4); papa(k, { mik: 3, taste: 1, kopf: [[0, 4], [g, 8], [k.d, 4]], figur: { emo: [[0, 'papa_still'], [g, 'calm']], lean: [[0, 0], [g, 3]] } }); });
  // Uebergabe ueber den Tisch, fertig vor "Und?"; Papas Stimme kommt aus dem Geraet
  S([3, 'Kind.'], KU, fa('tisch'), k => { raum(k); const t = .62, geben = [1.63, .98, .92]; k.weg([0, .05], [k.d, .95, 'lin']); k.hand(3); k.sfx('stoff', .1, .4); fern(k);
    mama(k, { welt: MT, blick: [[0, -128], [.9, -122]], lean: [[0, 8], [t, 10], [t + .5, 0]], emo: 'smile', look: [[0, .2, .8]], hold: { R: k.t < t ? funk(1) : undefined }, arms: [[0, MUND], [t + .15, 'down']], greif: { R: { welt: geben, k: [[0, .75], [.3, 1], [t + .06, 1], [t + .45, 0]] } } });
    const a = du(k, { blick: [[0, 35], [t + .2, 25], [t + .6, 0]], emo: [[0, 'curious'], [t + .3, 'neutral']], look: [[0, .1, -.3], [t + .3, .3, .3]], hold: { R: k.t >= t ? nimmt(k, t, 1, 24.1, 1.8, .832) : undefined }, greif: { R: { welt: [[0, ...geben], [t + .05, ...geben], [t + .4, 1.66, .6, .96]], k: [[0, .2], [.36, 1]] } } });
    stimme(k, k.t < t ? k.p3 && [k.p3(...geben).x, k.p3(...geben).y] : a.handR, [[k.w('Kind'), k.we('Kind')], [k.w('Und'), k.we('Und')]], 1); });

  // ===== Z4 =====
  S([4, 'Was'], 'e12d_kabine_vorn', {}, k => { rauschen(k); const e = k.we('du'); k.cam([[0, 1000, 620, 1.45], [k.d, 1010, 640, 1.6, 'lin']]); k.hand(3); papa(k, { mik: 3, taste: [[0, 1], [e, 1], [e + .08, 0]], kopf: [[0, 3], [e, 5], [e + .35, 10]], figur: { emo: 'papa_still', tilt: [[0, 0], [e, 1], [e + .35, 6]] } }); });

  // ===== Z5 ===== das Bild geht auf
  S(5, KU, fa('du'), k => { raum(k); const g = k.w('Guck'); k.weg([0, .85, 'lin']); k.hand(3); fern(k); k.sfx('leuchten', g - .2, .4);
    mama(k, { welt: MT, blick: [[0, -120], [g, -126]], emo: [[0, 'neutral'], [g + .5, 'curious']], look: [[0, .3, .2], [g + .2, .4, .2], [g + .5, .1, -.8]], pitch: [[g + .3, 0], [g + .8, -.35]], arms: 'crossed' });
    const a = du(k, { emo: [[0, 'neutral'], [g, 'sad']], look: [[0, .3, .5], [g, .2, .6]], pitch: .25, hold: { R: funk(0) }, greif: { R: { welt: HALT, k: 1 } } });
    denkt(k, a, { an: [[g - .15, 0], [g + .3, 1.08], [g + .55, 1]], breit: [[g, .38], [k.d, .42]], hoch: .1 }); });
  S([5, 'Wie'], KU, { ...fa('hoch'), off: -.28 }, k => { raum(k); k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(2.2, 4); fern(k);
    k.draw(c => { const p = k.p3(1.1, 1.0, 1.95); c.globalCompositeOperation = 'screen'; c.globalAlpha = .5; H.schein(c, p.x, p.y, 900, '255,240,205', .5); });
    mama(k, { welt: MT, blick: -112, emo: [[0, 'curious'], [.45, 'touched']], look: [[0, -.35, -.9], [.95, -.35, .7]], pitch: [[0, -.35], [.9, -.3], [1.3, .3]], tilt: [[0, 0], [.7, 5]], arms: [[0, 'crossed'], [.6, { L: [.02, .55, 'relax', 0, 'front'], R: [-.2, .24, 'flach', 0, 'front'] }]], licht: [-.02, .03, '#fff0c8', .5] }); });

  // ===== Z6, Z7 ===== eine ruhige Einstellung: "Nix.", Pause, "Na gut." aus dem Geraet, DU gibt es zurueck, Mama haelt es noch
  S(6, KU, { ...fa('nix'), off: -.23 }, k => { raum(k); const n = k.w('Nix'), e = k.we('Nix'), na = k.w('Na'), gu = k.we('gut'), t = gu + .22, G = [1.66, .8, .97]; k.weg([0, 0], [k.d, 1, 'lin']); k.hand(2.5); fern(k); k.sfx('funk', n - .1, .3); k.sfx('funk', na - .08, .3); k.sfx('stoff', gu - .1, .35);
    mama(k, { welt: MT, blick: -126, lean: [[0, 0], [gu - .2, 0], [t, 8], [t + .5, 3]], emo: 'touched', look: [[0, -.1, .4], [gu, -.1, .8], [t + .3, -.2, .5]], hold: { R: k.t >= t ? nimmt(k, t, 0, -5.1, -5.6, 1.228) : undefined }, arms: { L: [.02, .55, 'relax', 0, 'front'], R: [-.2, .24, k.t >= t ? 'grip' : 'flach', 0, 'front'] }, greif: { R: { welt: [[0, ...G], [t + .1, ...G], [t + .5, 1.8, 1.1, .88]], k: [[gu - .3, 0], [t - .05, 1]] } } });
    const a = du(k, { blick: [[0, -20], [gu, -20], [t, -8]], noblink: k.t > na - .25 && k.t < gu + .25, emo: [[0, 'sad'], [n - .05, 'neutral'], [e + .15, 'sad'], [na, 'neutral'], [gu + .05, 'sad']], look: [[0, .2, .6], [n, .5, .1], [e + .2, .2, .7], [na, .7, .4], [gu, .2, .7]], pitch: [[0, .15], [e + .3, .3], [na, .2], [gu + .1, .4]], hold: { R: k.t < t ? funk(k.t < e + .1 ? 1 : 0) : undefined }, greif: { R: { welt: [[0, ...HALT], [gu - .05, ...HALT], [t - .05, ...G], [t + .1, ...G], [t + .55, 1.6, .3, .86]], k: 1 } } });
    stimme(k, a.handR, [[na, gu]], 1); denkt(k, a, { breit: .34, hoch: .1 }); });

  // ===== Z8 ===== heute Nacht, eine Einstellung: weich zum Daumen auf der Taste. Er drueckt nicht, das rote Licht bleibt aus
  S(8, 'e12d_kabine_vorn', {}, k => { rauschen(k); k.cam([[0, 1000, 570, 1.2], [.35, 1000, 575, 1.23], [k.d - .15, 1082, 815, 2.45], [k.d, 1083, 816, 2.48, 'lin']]); k.hand(3); k.sfx('stoff', 1.3, .2); papa(k, { mik: 3, taste: [[0, 0], [.7, 0], [1.25, .37], [1.5, .3], [1.75, .39], [2.0, .33], [k.d, .38]], licht: .85, kopf: [[0, 2], [1.4, 7]], figur: { pitch: [[0, 0], [1.4, .4]] } }); });
};
