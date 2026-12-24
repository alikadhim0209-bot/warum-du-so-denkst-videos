// Kapitel 21 "acht" - die Enthuellung: Papa ohne Handschuhe, auf dem Handruecken eine blaue 8. Ruhig, Gesichter gut lesbar.
// Bildrichtung: Fenster links (-x), Papa links, DU rechts, Achse y .9 (Papa -1.05, DU .05). Der Wind kommt vom kaputten Fenster, also im Bild nach rechts.
// Papas Haende sind von Anfang an bloss und blass, mit Schneeklumpen auf dem Ruecken (schneehand). Die 8 liegt bis zum Wort "Acht" unter Schnee.
const _h = require('./_h'), CAST = require('../cast'), R1 = require('../../engine/rig'), R2 = require('../../engine/rig2');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, rnd } = T, D = Math.PI / 180, cl = v => Math.max(0, Math.min(1, v));
  // Das Tafelbild aus Kapitel 07 steht noch da: in allen Blicken auf die Tafel hinter den Figuren zeichnen
  { const S0 = H.S; H.S = (at, fahrt, fn, o) => S0(at, fahrt, k => { if (/^klasse\.n(1|10|11)$/.test(fahrt) && !(fahrt === 'klasse.n11' && [3, 4, 5, 6, 11].includes([].concat(at)[0])) /* neben der grossen 8 keine zweite Zahl */) H.tafel(k, 'eimer', { ort: [-.45, 3.385, 1.7] }); return fn(k); }, o); }
  const PA = [-1.05, .9], DA = [.05, .9], DW = [.2, .9] /* DU mit ausgestreckter Hand: deutlich Luft zu Papas Hand */, DV = [.36, 1.0] /* DU vorn im Bild von n11 */, PV = [-1.24, 1.02] /* Papa vorn im Bild von n12, macht DUs Gesicht frei */, EI = [-3.055, -.87, .945], BLAU = H.BLAU, TAFEL = [-.45, 3.385, 1.7];
  // ---------- Requisiten ----------
  P.reg('e5c_acht_bein', (c, o) => { // Bein, das ueber die Fensterbank haengt: Ursprung = Huefte (draussen), u 0..1 schwingt es herein
    const u = o.u, K = [70 + 40 * u, -70 + 34 * u], F = [K[0] + 34 - 10 * u, K[1] + 40 + 190 * u], f = '#5a4b6e'; tube(c, [4, -52], [34, -78], K, 78, f, { cap: 'round' }); tube(c, K, [(K[0] + F[0]) / 2 + 4, (K[1] + F[1]) / 2], F, 70, f, { cap: 'round' });
    c.save(); c.translate(F[0], F[1]); shape(c, smooth([[-42, -20], [36, -20], [92, 14], [96, 40], [-44, 40]]), '#4a2f22', { lw: 8, shW: 14 }); line(c, [[-44, 42], [96, 42]], 14, '#c98f6a'); shape(c, smooth([[-30, -24], [6, -40], [44, -20], [80, 2], [40, 6], [-20, -4]]), '#f6fbff', { lw: 5, sh: false }); c.restore();
  });
  P.reg('e5c_acht_zweig', c => { line(c, [[-70, 30], [0, 0], [96, -34]], 25); line(c, [[0, 0], [36, 34]], 18); line(c, [[-70, 30], [0, 0], [96, -34]], 13, '#6a4a3a'); line(c, [[0, 0], [36, 34]], 8, '#6a4a3a'); });
  P.reg('e5c_acht_bett', (c, o, t) => { // DU im Bett nah, Kopf links: Kissen, Figur, Decke. Ursprung = Kissen unten Mitte. Lappen und Hand kommen gross darueber
    const sp = { ...CAST.du13n }, B = R1.BUILDS.teen, H0 = B.leg + B.th + B.hr * .9, atem = Math.sin(t * 1.7) * 3, kr = B.hr;
    const HO = '#d99a52'; shape(c, rr(-292, -372, 330, 700, 22), HO, { lw: 9, shW: 40 }); shape(c, rr(-292, -372, 34, 700, 16), shade(HO, .16), { lw: 7, sh: false }); // Kopfteil
    shape(c, rr(-280, -34, 1300, 330, 14), shade(HO, -.06), { lw: 9, shW: 20 }); for (const x of [-240, 220]) { shape(c, rr(x, 62, 430, 170, 14), HO, { lw: 7, shW: 16 }); shape(c, ell(x + 215, 130, 13), '#3f7fd1', { lw: 6, shW: 5 }); } // Bettkasten mit Schubladen
    shape(c, smooth([[-250, 10], [-270, -70], [-170, -124], [0, -104], [150, -120], [226, -60], [200, 10], [0, 22]]), '#fff6e2', { lw: 9, shW: 24 });
    c.save(); c.beginPath(); c.rect(-900, -1200, 900 + kr * 1.04 + 130, 1500); c.clip(); c.translate(0, -30 - kr * .95); c.rotate(-72 * D); c.translate(0, H0); R2.drawChar(c, sp, { v2: 1, ruhig: 1, dreh: 16, kopf: 0, emo: o.emo || 'neutral', look: o.look || [0, 0], noblink: true, talk: 0, legs: 'stand', arms: 'down', zwinker: 0 }, t); c.restore();
    const x0 = kr * 1.04, h = kr * 1.5, L = 900; c.save(); c.translate(x0, atem * .4); shape(c, smooth([[-10, 60], [-34, -h * .5], [-6, -h - atem], [L * .3, -h * 1.1 - atem], [L * .66, -h * .9], [L, -h * .8], [L, 80]]), '#f0862e', { lw: 9, shW: 40 });
    for (const [x, y] of [[170, -120], [330, -60], [420, -190], [560, -100], [260, -230], [90, -30]]) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 11 : 26; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fillStyle = col('#ffe9b8'); c.fill(); }
    shape(c, smooth([[-18, 60], [-46, -h * .5], [-18, -h - 10 - atem], [44, -h * 1.05 - 8 - atem], [14, -h * .5], [40, 64]]), '#ffe9c4', { lw: 8, sh: false }); c.restore();
  });
  P.reg('e5c_acht_faust', (c, o) => { const f = '#7b4a2a'; // derselbe Faeustling wie in Kapitel 20: Oeffnung unten, Ursprung = Oeffnung
    const p = k => { k.moveTo(26, -8); k.bezierCurveTo(32, -40, 34, -70, 26, -88); k.bezierCurveTo(16, -104, -16, -104, -26, -88); k.bezierCurveTo(-30, -80, -31, -66, -30, -58); k.bezierCurveTo(-42, -64, -54, -50, -47, -40); k.bezierCurveTo(-42, -32, -33, -30, -29, -30); k.lineTo(-26, -8); k.closePath(); }; shape(c, p, f, { lw: 6, shW: 16 });
    c.save(); c.beginPath(); p(c); c.clip(); for (let i = 0; i < 5; i++) for (let j = -3; j < 3; j++) line(c, [[j * 14 + 2, -24 - i * 14], [j * 14 + 7, -29 - i * 14], [j * 14 + 12, -24 - i * 14]], 2.6, shade(f, .16)); c.restore();
    shape(c, rr(-31, -14, 62, 20, 8), shade(f, .16), { lw: 5, shW: 8 }); for (let i = -3; i < 4; i++) line(c, [[i * 8, -9], [i * 8, 1]], 2.6, shade(f, -.2)); });
  P.reg('e5c_acht_nestrand', c => { for (let i = 0; i < 9; i++) { const x = -13 + i * 3.3, y = -3.5 + 4 * Math.sin((i + .5) / 9 * Math.PI), q = [[x - 5, y - 1.5 + 2.4 * rnd(i)], [x, y + 1.2], [x + 5, y - 1.5 + 2.4 * rnd(i + 9)]]; line(c, q, 3.4, '#6f5a22'); line(c, q, 2.2, i % 2 ? '#c9b45e' : '#b39c48'); } });
  // ---------- Bausteine ----------
  // Haare im Wind wie in Kapitel 20: spitze Straehnen hinter dem Kopf, nach +x geweht
  const straehnen = (k, st = 1) => (c, i) => { const r = i.B.hr, K = i.neck[1] - r * .8; for (let j = 0; j < 5; j++) { const x = i.neck[0] + r * (.42 + .1 * rnd(j)), y = K - r * (.86 - j * .17), L = r * (.95 - .1 * j + .25 * rnd(j + 3)) * st, w = Math.sin(k.t * 12 + j * 1.6) * r * .1, h = r * .11; shape(c, p => { p.moveTo(x - r * .3, y - h); p.quadraticCurveTo(x + L * .5, y - h * 1.6 + w, x + L, y + w * 1.5 - r * .04); p.quadraticCurveTo(x + L * .5, y + h * .9 + w, x - r * .3, y + h * 1.4); p.closePath(); }, '#5a3320', { lw: 7, shW: 6 }); } };
  const du = (k, ort, blick, o = {}) => H.A(k, 'du13', ort, blick, { wert: 66, zahl: true, emo: 'deadpan', ...o });
  const pa = (k, ort, blick, o = {}) => H.A(k, 'papast', ort, blick, { licht: H.kante(66, 1, .4), hell: .62, behind: straehnen(k, .85), ...o });
  const klumpen = (c, i) => { for (const a of [i.aL, i.aR]) { if (/hinten/.test(a.eb)) continue; c.save(); c.translate(a.h[0], a.h[1]); c.rotate(a.ang - Math.PI / 2); for (const [x, y, b, h] of [[-9, 14, 15, 9], [10, 31, 10, 7], [-12, 38, 7, 5]]) shape(c, smooth([[x - b, y + h * .5], [x - b * .7, y - h * .5], [x, y - h], [x + b * .8, y - h * .5], [x + b, y + h * .5], [x, y + h]]), '#f6fbff', { lw: 3, sh: false }); c.restore(); } };
  const SCHNEEHAND = { sp: { handschuh: BLAU }, e5: { unterarm: null }, front: klumpen };
  const p0 = (k, ort, blick, o = {}) => pa(k, ort, blick, { ...SCHNEEHAND, ...o });          // vor der Enthuellung
  const p8 = (k, ort, blick, o = {}) => pa(k, ort, blick, { wert: 8, zahl: true, ...o });     // danach: blau mit 8
  const wind = (k, o = {}) => H.schnee(k, { waagrecht: 1, richtung: -1, n: 36, staerke: .8, ...o });
  const nest = (k, o = {}) => { k.prop('e5_ei', { welt: EI, s: 1.5, riss: 1, nr: 9, schatten: 0, ...o }); k.prop('e5c_acht_nestrand', { welt: EI, s: 1.35, schatten: 0, tiefe: -.06 }); k.prop('e5c_acht_faust', { welt: [EI[0] + .02, EI[1], EI[2] + .055], s: .92, schatten: 0, tiefe: -.1 }); };
  const HAENGEN = { L: [.2, .92, 'relax'], R: [.2, .92, 'relax'] };
  const brust = k => { const v = H.vorKamera(k, .8, .02, .56); return H.A(k, 'papast', v, undefined, { dreh: 0, hell: .35, schatten: 0, weich: 7, arms: { L: [-.25, .5, 'relax', 0, 'back', undefined, -.3], R: [-.25, .5, 'relax', 0, 'back', undefined, -.3] }, sp: { handschuh: '#55617a' }, e5: { unterarm: null }, behind: undefined, wert: undefined, noblink: true }); }; // Papas Jacke als Hintergrund der Handbilder
  const hand = (k, o) => H.handruecken(k, { wer: 'papa', wert: 8, hell: .8, ...o });
  const naheHand = (s = 'R', u = .32, w = .62) => ({ ...HAENGEN, [s]: [.12, u, 'relax', 0, 'front', undefined, w] });
  const deckel = (k, x, y, q, z, weg) => { if (z <= .05 || weg >= 1) return; H.mitLicht(k, .85, () => k.draw(c => { c.translate(x + weg * 60, y + weg * weg * 900); c.rotate(weg * .5); c.scale(q * z, q); // Schnee auf dem Handruecken: verdeckt die Zahl bis zum Wort
    shape(c, smooth([[-122, 104], [-104, 40], [-84, 26], [-62, -22], [-18, -18], [22, -48], [58, -22], [92, -8], [98, 44], [124, 88], [104, 134], [62, 126], [34, 154], [-18, 136], [-62, 152], [-92, 128]]), '#f6fbff', { lw: 6, shW: 20, shC: 'rgba(120,150,220,.3)' }); for (const [a, b] of [[-40, 40], [30, 22], [56, 84], [-20, 98]]) { c.beginPath(); c.arc(a, b, 15, .3, 2.6); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = col('#c9dcf4'); c.stroke(); }
    for (const [a, b, r0] of [[-118, 146, 12], [122, 146, 9], [104, -40, 8]]) shape(c, ell(a, b, r0), '#f6fbff', { lw: 5, sh: false }); }, true)); };
  const TASSE = { L: [.02, .4, 'open', 0, 'front', undefined, .3], R: [.02, .4, 'open', 0, 'front', undefined, .3] };

  // ---------- 1: Papa steigt durchs Fenster ----------
  H.S(1, 'klasse.n8', k => {
    k.mood('ruhig'); nest(k); const u = k.kf([[0, 0], [.55, 0], [1.15, 1, 'io']]), y = -.02;
    p0(k, [[0, -4.12, y, .34], [.55, -4.12, y, .3], [1.15, -4.02, y, .58, 'io']], [[0, -12], [1.2, -4]], { arms: { L: [.3, .8, 'relax', 0, 'back'], R: [.3, .8, 'relax', 0, 'back'] }, tilt: [[0, 0], [.6, -7], [1.2, 6]], look: [.3, .3], emo: 'deadpan', schatten: 0 });
    if (u > 0) k.prop('e5c_acht_bein', { welt: [-3.7, y - .06, 1.2], s: .82, u, schatten: 0, unten: 1.2, weit: 1.2, gross: 1.2 });
    du(k, [-2.35, 1.75], 215, { look: [-.6, -.1] });
    wind(k, { n: 60 }); k.sfx('wind', 0, .55); k.sfx('streng', .55, .4); k.sfx('snow', 1.05, .5);
  }, { weg: [0, .5, 'lin'] });
  H.S([1, 'Fenster'], 'klasse.n11', k => {
    const b = 1.0; // steht auf der Bank, das zweite Bein haengt am Ast; dann reicht es ihm
    { const g = Math.max(0, k.t - b), z = Math.sin(k.t * 18) * 5 * (g ? 0 : 1), E = g ? [250 + Math.sin(g * 26) * 60 * Math.exp(-g * 5), 420 + Math.cos(g * 26) * 40 * Math.exp(-g * 5)] : [452, 700 + z]; // Zweig am grossen Ast, haengt am Schuh, schnellt beim Losreissen zurueck
      k.draw(c => { c.beginPath(); poly([[-60, 232], [0, 208], [100, 172], [240, 104], [700, 104], [700, 1100], [-60, 1100]])(c); c.clip(); /* oben kommt er unter dem grossen Ast hervor */ const A = [64, 120], M = g ? [170, 330] : [230, 610]; for (const [w, f] of [[25, INK], [13, '#4a3340']]) { c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(...M, ...E); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col(f); c.stroke(); } if (!g) { line(c, [[...E], [E[0] + 50, E[1] - 46]], 20); line(c, [[...E], [E[0] + 50, E[1] - 46]], 9, '#4a3340'); } }); }
    const f = p0(k, [[0, -3.45, .12, .45], [b, -3.4, .12, .45], [b + .3, -2.8, .3, 0, 'in']], [[0, 0], [k.d, 12]], { legs: [[0, 'high'], [b + .1, 'wide'], [b + .5, 'stand']], arms: [[0, { L: [.55, .3, 'fist'], R: [.55, .1, 'fist'] }], [b + .5, 'down']], tilt: [[0, 3], [.35, -7], [.65, 6], [b, -4], [b + .3, 5], [k.d, 0]], emo: 'deadpan', look: k.t < b + .2 ? [.2, .8] : [.4, 0], pitch: [[0, .6], [b + .2, 0]] });
    du(k, [-1.75, 1.95], 208, {}); wind(k, { n: 48 }); k.sfx('creak', .3, .3); k.sfx('crack', b, .3); k.sfx('snow', b + .28, .6); k.sfx('thud', b + .3, .25);
  }, { weg: 0 });
  // ---------- 2: Er steht im Wind und sagt es, weil es stimmt ----------
  H.S(2, 'klasse.n8', k => {
    nest(k); const p = p0(k, [-2.42, .1], -28, { kopf: 14, arms: HAENGEN, look: [.5, 0], behind: straehnen(k, 1.25) });
    wind(k); k.sfx('wind', 0, .45);
  }, { weg: [.5, 1, 'lin'] });
  H.S([2, 'Dein'], 'klasse.n5', k => {
    const r = Math.sin(k.t * 23) * (k.t > .12 && k.t < .8 ? 1 : 0);
    p0(k, [2.98, -.16], 0, { noblink: true, kopf: [[0, 0], [.72, 0], [1.05, -80]], dx: r * 5, arms: { L: [.0, .0, 'grip', 0, 'front', undefined, .8], R: [.0, .0, 'grip', 0, 'front', undefined, .8] }, lean: [[0, 4], [.75, 4], [1.1, 0]] });
    wind(k, { n: 20, staerke: .5 }); k.shake(.12, .6, 2); k.sfx('door', .12, .4); k.sfx('knock', .42, .3);
  }, { weg: 0 });
  H.S([2, 'Hier'], 'klasse.n11', k => {
    const p = p0(k, PA, 2, { kopf: -18, arms: HAENGEN, noblink: true, behind: straehnen(k, 1.35) });
    wind(k, { n: 60, staerke: 1.1 }); k.sfx('wind', 0, .6);
  }, { weg: 0, cam: [900, 520, 1.12] });
  // ---------- 3: Ja, Papa ----------
  H.S(3, 'klasse.n10', k => {
    const p = p0(k, PA, 0, { arms: HAENGEN }); du(k, DA, 180, { emo: [[0, 'deadpan'], [.5, 'smile']], kopf: 42, look: [-.6, 0] });
    wind(k, { n: 26 });
  }, { weg: 0 });
  // ---------- 4: die Haende ----------
  H.S(4, 'klasse.n12', k => {
    const b = k.w('Handschuhe') - .15; p0(k, PV, 0, { arms: HAENGEN, weich: 3 }); // Arme bleiben unten: im Bild darf nichts nach Beruehrung aussehen
    du(k, DA, 180, { kopf: 14, look: k.t < b ? [-.7, -.15] : [-.7, .75], pitch: [[0, 0], [b + .1, .5]], emo: [[0, 'smile'], [.6, 'neutral']], noblink: true }); wind(k, { n: 22, staerke: .6 }); k.sfx('wind', 0, .25);
  }, { weg: 0 });
  H.S([4, 'und'], 'klasse.n11', k => {
    brust(k); const y = k.kf([[0, 980], [.45, 640, 'out'], [k.d, 632]]);
    hand(k, { seite: 'R', dreh: -1, x: 610, y, hoch: 640, rot: 9, schnee: 1 }); hand(k, { seite: 'L', dreh: -1, x: 1310, y: y + 8, hoch: 640, rot: -9, schnee: 1 });
    for (let i = 0; i < 7; i++) { const t = k.t - .2 - i * .12; if (t > 0) k.draw(c => { c.beginPath(); c.arc(430 + i * 175 + Math.sin(i * 7) * 60, 560 + (i % 3) * 60 + t * t * 900, 7 + i % 3 * 3, 0, 7); c.fillStyle = col('#f6fbff'); c.fill(); }, true); }
    k.sfx('snow', .15, .2);
  }, { weg: 0 });
  // ---------- 5, 6: Acht ----------
  H.S(5, 'klasse.n11', k => {
    k.mood('keine'); brust(k); const a = k.w('Handrücken') - .1, b = k.w('eine') + .15, z = k.kf([[0, -1], [a, -1], [b, 1, 'io']]);
    hand(k, { seite: 'R', dreh: z, x: 960, y: 650, hoch: 800, rot: [[0, 6], [b, 0]], schnee: 1, zahl: false }); deckel(k, 960, 650, 800 / 560, z, 0);
    for (let i = 0; i < 5; i++) { const t = k.t - b + .3 - i * .26; if (t > 0) k.draw(c => { c.beginPath(); c.arc(860 + i * 47 + Math.sin(i * 7) * 30, 830 + t * t * 800, 7 + i % 3 * 3, 0, 7); c.fillStyle = col('#f6fbff'); c.fill(); }, true); }
  }, { weg: 0 });
  H.S([5, 'Blau'], 'klasse.n12', k => {
    du(k, [-.25, .8], 184, { kopf: 24, look: [-.5, .6], pitch: .35, emo: 'neutral', noblink: true }); wind(k, { n: 10, staerke: .3 });
  }, { weg: 0, cam: [930, 560, 1.4] });
  H.S(6, 'klasse.n11', k => { brust(k); const a = Math.max(0, k.w('Acht') - .06); hand(k, { seite: 'R', x: 960, y: 700, hoch: 1060, schnee: 1 }); deckel(k, 960, 700, 1060 / 560, 1, cl((k.t - a) / .3)); k.sfx('snow', a, .15); k.sfx('heart', a + .1, .3); }, { weg: 0 });
  // ---------- 7: drei Bilder von damals, die Hand ist jetzt blau ----------
  H.S(7, 'bad.l9', k => {
    hand(k, { seite: 'R', dreh: -1, x: 850, y: 640, hoch: 760, rot: 14, aermel: '#a8442f', hell: 1 }); H.gross(k, 'e5_schluessel', { x: 868, y: 690, s: 2.5, rot: 62, reif: [[0, .4], [.7, 1]] }); k.sfx('tick', 0, .25);
  }, { weg: 0, amb: null, cam: [[0, 930, 560, 1.03], [1.3, 905, 580, 1.1, 'lin']] });
  H.S([7, 'Die'], 'kueche.s5', k => {
    H.A(k, 'papast', [.65, 3.42], -100, { e5: { schnee: 0 }, look: [-.3, 0], arms: 'down', noblink: true }); H.nebelhand(k, { drauf: -1, weg: 99, haut: BLAU }); k.sfx('tick', 0, .25);
  }, { weg: 0 });
  H.S([7, 'Der', 2], 'zimmer.sz2', k => {
    H.gross(k, 'e5c_acht_bett', { x: 640, y: 850, s: 1.75, emo: 'sleep' }); H.gross(k, 'e5_lappen', { x: 560, y: 420, s: 3.1, rot: -62, reif: 1 }); hand(k, { seite: 'R', x: 770, y: 250, hoch: 520, rot: -118, aermel: '#a8442f', hell: 1, zahl: false, lang: 1100 }); k.draw(c => { c.translate(818, 222); c.rotate(-.42); H.txr(c, '8', 0, 0, 170, '#2f7fe0', '#ffffff', .15); }, true); k.sfx('tick', 0, .25);
  }, { weg: .5, scharf: [.5, 6] });

  // ---------- 8 bis 10: zwei Leute verhandeln wie am Kuechentisch ----------
  H.S(8, 'klasse.n11', k => {
    k.mood('spannung'); const b = k.w('Bei') - .1, m = k.w('mir');
    p8(k, PA, -6, { kopf: [[0, 8], [.2, -52], [b, -52], [b + .4, 6]], arms: [[0, HAENGEN], [m - .1, naheHand('R', .3)]], look: k.t > m + .1 ? [.1, .8] : [0, 0] });
    du(k, DV, 178, { weich: 3 }); wind(k, { n: 24, staerke: .6 }); k.sfx('wind', 0, .3);
  }, { weg: 0 });
  H.S(9, 'klasse.n12', k => {
    p8(k, PV, 0, { weich: 3 }); const m = k.w('mir'); du(k, DA, 180, { kopf: 12, look: [-.5, 0], arms: [[0, HAENGEN], [m - .1, naheHand('L', .3)]] }); wind(k, { n: 18, staerke: .6 });
  }, { weg: 0 });
  H.S([9, 'Dann'], 'klasse.n10', k => {
    p8(k, PA, 0, { arms: HAENGEN, look: [.4, 0] }); const l = k.w('lies') - .1; du(k, DW, 180, { kopf: 34, look: [-.6, 0], lean: [[0, 0], [l, 2]], arms: [[0, HAENGEN], [l, { L: [.3, .42, 'palm', 0, 'front', undefined, .28], R: [.3, .42, 'palm', 0, 'front', undefined, .28] }]], emo: 'determined' }); wind(k, { n: 24, staerke: .6 });
  }, { weg: 0, cam: [1040, 590, 1.12] });
  H.S(10, 'klasse.n11', k => {
    p8(k, PA, -4, { kopf: -4, arms: HAENGEN, look: [.3, .1], tilt: [[0, 0], [.6, 4]] }); wind(k, { n: 24, staerke: .6 });
  }, { weg: 0, cam: [880, 500, 1.18] });
  H.S([10, 'Das', 2], 'klasse.n3', k => {
    const z = k.w('hat'), kl = t => k.t > t && k.t < t + .16 ? 1 : 0; const an = Math.max(kl(z), kl(z + .26), kl(z + .52));
    k.prop('e5_ei', { welt: EI, s: 1.7, schatten: 0, nr: 9, riss: 1, klopf: an }); k.prop('e5c_acht_nestrand', { welt: EI, s: 1.5, schatten: 0, tiefe: -.06 }); k.prop('e5c_acht_faust', { welt: [EI[0] + .005, EI[1], EI[2] + .09 + an * .008], s: .92, schatten: 0, tiefe: -.1, rot: Math.sin(k.t * 60) * 2.4 * an });
    if (an) { const p = k.p3(...EI), q = p.ppm / 400; k.draw(c => { for (const d of [-1, 1]) for (const v of [-.35, .1, .5]) { const w = Math.cos(v), h = -Math.sin(v); line(c, [[p.x + d * w * 26 * q, p.y - 16 * q + h * 26 * q], [p.x + d * w * 36 * q, p.y - 16 * q + h * 36 * q]], 9, '#fff6e2'); } }, true); } wind(k, { n: 14, staerke: .4 }); for (const d of [0, .26, .52]) k.sfx('knock', z + d, .3);
  }, { weg: 0, cam: [1120, 630, 1.2] });
  // ---------- 11: seine Hand, deine Hand ----------
  H.S(11, 'klasse.n10', k => {
    k.mood('neugierig'); const a = k.w('seine') - .1;
    p8(k, PA, 0, { arms: naheHand('L', .34), look: [.3, .7] }); du(k, DW, 180, { kopf: 30, look: [-.7, .6], pitch: [[0, 0], [a, .3]], arms: [[0, HAENGEN], [.9, naheHand('R', .4, .25)]] }); wind(k, { n: 20, staerke: .5 });
  }, { weg: 0, cam: [950, 640, 1.18] });
  H.S([11, 'dann'], 'klasse.n11', k => {
    const a = k.w('deine') - .28; 
    hand(k, { seite: 'R', x: 560, y: k.kf([[0, 646], [k.d, 640]]), hoch: 720, rot: -4 }); H.handruecken(k, { wer: 'du', wert: 66, seite: 'R', x: 1330, y: k.kf([[0, 1500], [a, 1500], [a + .32, 640, 'out'], [k.d, 634]]), hoch: 660, rot: -4 }); k.sfx('ding', a + .3, .25);
  }, { weg: 0, scharf: [.5, 9] });
  // ---------- 12 bis 14: der Tee ----------
  H.S(12, 'klasse.n12', k => {
    du(k, [-.3, .78], 184, { kopf: 44, look: [-.5, 0], emo: 'surprised', noblink: true, arms: HAENGEN }); wind(k, { n: 14, staerke: .5 });
  }, { weg: 0, cam: [960, 480, 1.12] });
  H.S(13, 'klasse.n11', k => {
    p8(k, [-.62, .7], -14, { kopf: [[0, 40], [.35, 48]], arms: HAENGEN, emo: 'neutral', sp: { bags: 1.1 }, look: [.1, 0], noblink: true, tilt: [[0, 0], [.4, -5]] }); wind(k, { n: 14, staerke: .5 });
  }, { weg: 0 });
  H.S(14, 'klasse.n10', k => {
    const h = k.w('hundert') - .15, d = k.w('du'); p8(k, PA, 0, { look: k.t > d ? [.2, .8] : [.4, .4], arms: [[0, HAENGEN], [d + .15, { L: [.02, .4, 'open', 0, 'front', undefined, .3], R: [.02, .4, 'open', 0, 'front', undefined, .3] }]] });
    du(k, DW, 180, { kopf: 32, look: [-.6, .2], arms: [[0, HAENGEN], [h, TASSE]] }); wind(k, { n: 16, staerke: .5 });
  }, { weg: 0 });
  H.S([14, 'und'], 'klasse.n12', k => {
    const v = k.w('vier'); p8(k, PV, 0, { weich: 3 }); du(k, DA, 180, { kopf: 14, look: [-.5, 0], arms: { L: [.14, .34, 'open', 0, 'front', undefined, .55], R: [.14, .34, 'open', 0, 'front', undefined, .55] }, emo: [[0, 'deadpan'], [v, 'happy']], noblink: true }); wind(k, { n: 14, staerke: .5 }); k.sfx('ding', v, .3);
  }, { weg: 0 });
  // ---------- 15, 16: die Tafel ----------
  const tafel = (k, u) => H.tafel(k, 'rechnung', { ort: TAFEL, u });
  const tq = (k, x, y) => H.tafelPunkt(k, x, y, TAFEL); // Kreidespitze folgt der Schrift
  const schreibt = (k, punkte, ohne) => { const x = k.kf(punkte.map(([t, a]) => [t, a, 'lin'])), y = k.kf(punkte.map(([t, , b]) => [t, b, 'lin'])), q = tq(k, x, y + Math.sin(k.t * 38) * 6); // grosse Hand mit Kreide, Spitze auf der Tafel
    if (!ohne) k.draw(c => { c.translate(q.x, q.y); c.rotate(-.62); line(c, [[2, 4], [12, 62]], 17); line(c, [[2, 4], [12, 62]], 11, '#ffffff'); }, true); H.handruecken(k, { wer: 'du', wert: 66, seite: 'R', x: q.x + 104, y: q.y + 112, hoch: 250, rot: -44, beug: [.55, .5, .85, .95, 1], lang: 900 }); };
  const nah = (k, x, y, z) => { const q = tq(k, x, y); k.cam([q.x, q.y, z]); };
  H.S(15, 'klasse.n4', k => {
    tafel(k, 0); H.gang(k, 'du13', [1.5, 1.75], [.86, 2.66], 0, 1.5, { wert: 66, zahl: true, emo: 'neutral', blick: [[0, 128], [1.3, 128], [1.9, 158]], kopf: [[0, 0], [1.3, 0], [1.9, 20]], look: [-.4, -.4] }); wind(k, { n: 14, staerke: .4 }); for (const t of [.35, .85, 1.35]) k.sfx('snow', t, .14);
  }, { weg: [0, .8, 'lin'] });
  H.S([15, 'nimmst'], 'klasse.n4', k => { // Kreide aus dem Schnee auf der Leiste
    nah(k, 330, 190, 1.9); tafel(k, 0); const g = k.w('Kreide') + .02, q = tq(k, 300, 262);
    if (k.t < g) k.draw(c => { c.translate(q.x, q.y); c.rotate(-.62); line(c, [[2, 4], [12, 62]], 17); line(c, [[2, 4], [12, 62]], 11, '#ffffff'); }, true);
    schreibt(k, [[0, 520, 430], [g - .1, 302, 264], [g + .08, 300, 262], [k.d, 318, 60]], k.t < g); k.sfx('snow', g - .05, .2); k.sfx('tick', g, .3);
  }, { weg: .8 });
  H.S([15, 'Sechs'], 'klasse.n4', k => {
    nah(k, 405, 55, 2.1); const p = k.w('plus'), a = k.w('acht'); tafel(k, [[0, 0], [.08, 0], [.62, .085, 'lin'], [p, .09], [p + .22, .118, 'lin'], [a, .122], [a + .3, .17, 'lin'], [k.d, .2]]);
    schreibt(k, [[0, 318, 0], [.08, 318, -10], [.35, 345, 24], [.62, 378, -4], [p, 385, 8], [p + .22, 408, 10], [a, 432, -6], [a + .3, 452, 24], [k.d, 500, 60]]); for (const t of [.1, .35, p, a]) k.sfx('squeak', t, .14);
  }, { weg: .8 });
  H.S([15, 'Vier'], 'klasse.n4', k => { // DU schreibt weiter, vorn links haelt Papa nur das Thermometer (das Ei bleibt im Nest)
    nah(k, 262, 78, 1.72); const e = k.w('Durch'); tafel(k, [[0, .2], [.05, .2], [.5, .4, 'lin'], [e, .4], [e + .5, .6, 'lin']]);
    schreibt(k, [[0, 384, 66], [.05, 388, 62], [.24, 416, 98], [.5, 460, 72], [.7, 470, 120], [e - .1, 398, 138], [e, 404, 132], [e + .22, 428, 150], [e + .5, 464, 168], [k.d, 500, 200]]);
    const Q = tq(k, 262, 78), Z = 1.72, bx = v => Q.x + (v - 960) / Z, by = v => Q.y + (v - 540) / Z, y = 570 + Math.sin(k.t * 1.8) * 6; H.mitLicht(k, .7, () => H.gross(k, 'e5_thermo', { x: bx(400), y: by(y - 190), s: 1.76 / Z, rot: 8, wert: 29, messen: 1, wackel: 1.2 * Math.sin(k.t * 2.3) })); hand(k, { seite: 'R', x: bx(335), y: by(y + 230), hoch: 470 / Z, rot: 24, beug: [.5, .75, .8, .85, .9], lang: 1200 });
    for (const t of [.08, .3, e, e + .25]) k.sfx('squeak', t, .12); wind(k, { n: 10, staerke: .3 });
  }, { weg: .5 });
  H.S(16, 'klasse.n4', k => {
    nah(k, 470, 140, 2.0); tafel(k, [[0, .6], [.08, .6], [.62, .8, 'lin'], [.8, .8], [1.3, 1, 'lin']]);
    schreibt(k, [[0, 470, 175], [.08, 474, 176], [.35, 506, 214], [.62, 552, 214], [.8, 464, 238], [1.03, 578, 236], [1.06, 468, 251], [1.3, 578, 247], [1.65, 690, 330]]); for (const [t, v] of [[.1, .15], [.38, .13], [.8, .16], [1.06, .16]]) k.sfx('squeak', t, v);
  }, { weg: .8 });
  // ---------- 17: Dreizehn Jahre ----------
  H.S(17, 'klasse.n4', k => {
    tafel(k, 1); p8(k, [-.55, 2.6], 5, { kopf: 10, look: [.5, -.3], arms: HAENGEN }); wind(k, { n: 10, staerke: .3 });
  }, { weg: 0, cam: [1010, 590, 1.2] });
  H.S([17, 'Und'], 'klasse.n4', k => {
    tafel(k, 1); const e = k.we('Mathe') + .1; p8(k, [.1, 1.9], -40, { kopf: [[0, 42], [.3, 42], [.7, 14]], look: [.1, 0], arms: HAENGEN, emo: [[0, 'neutral'], [e, 'smile']], noblink: true, lean: [[0, 0], [e, 0], [e + .14, -2], [e + .3, 0], [e + .44, -1.5], [e + .62, 0]] }); wind(k, { n: 8, staerke: .25 });
  }, { weg: [.4, .8, 'lin'] });
};
