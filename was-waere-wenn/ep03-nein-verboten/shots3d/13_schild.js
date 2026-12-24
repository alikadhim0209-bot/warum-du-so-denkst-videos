// Kapitel 13 - Drei Schritte hinter dem Ortsschild: DU uebt das Wort. Zuschauerin: eine Kuh.
// Kulisse e3c_schild (Strasse laeuft in x-Richtung, Grenze bei x = 0, Weidezaun y = 3.4), Fahrten in sets/fahrten/e3c_schild_schild.py.
module.exports = (S, L) => {
  const O = require('./_ob')(L), E3 = require('./_e3c'), { P } = L, K = 'e3c_schild_a', vor = O.vor, cl = O.cl;
  E3.init(L);
  const PALM = { L: [.5, .2, 'palm', 0, 'front', undefined, .5], R: [.12, .85, 'relax'] };
  const F = n => ({ fahrt: 'e3c_schild_' + n });
  const KUH = [5.3, 4.8], KUHNAH = [4.35, 4.75], HIER = [2.4, .75]; // hier steht die Kuh (nah ein Stueck weiter vorn), hier stehst du nach drei Schritten
  const kuh = (k, o = {}) => E3.kuh(k, { welt: KUH, flip: true, kopf: 40, lid: .5, kauen: 1, ...o });

  P.reg('schild_wolke', (c, o) => { c.translate(o.x, o.y); c.scale(o.r, o.r); L.shape(c, L.smooth([[-130, 10], [-120, -50], [-60, -80], [0, -96], [70, -78], [128, -40], [130, 20], [90, 72], [20, 86], [-50, 80], [-110, 60]]), '#fffaf0', { lw: o.r < 1 ? 30 : 9, sh: false }); });
  // 1 Hinaus aus der Stadt
  S(1, K, F('weit'), k => { k.trans('fade', .3); k.mood('ruhig'); k.weg([0, .8, 'lin']); O.du(k, { welt: [[0, -6.2, .3], [k.d, -2.3, .5, 'lin']], blick: 3, legs: 'walk', arms: 'walk', emo: 'tired' }); k.sfx('chirp', .4, .4); });
  S([1, 'Und'], K, F('tief'), k => { const t0 = k.w('drei') - .1, d = 1.5; k.weg([0, .5, 'lin']); O.du(k, { welt: [[t0, -.2, .7], [t0 + d, HIER[0] - .1, .75, 'lin']], blick: 0, legs: [[0, 'stand'], [t0, 'walk'], [t0 + d, 'stand']], arms: [[0, 'down'], [t0, 'walk'], [t0 + d, 'down']], look: [[0, 0, .8], [t0 + .3, 0, .2]] }); });
  S([1, 'Hier'], K, F('nah'), k => { k.weg(.4); k.schaerfe(3, 4); O.du(k, { welt: vor(k, 2.2, .35, .4), dreh: [[0, 120], [.9, 28]], emo: 'neutral', look: [[.9, 0, 0], [1.2, -.4, -.3]] }); });
  S([1, 'Hier', 2], K, F('kuh'), k => { k.weg([0, .6, 'lin']); kuh(k, { welt: KUHNAH, kopf: 12 }); k.sfx('munch', .5, .5); });
  // 2-4 Ne... Nett hier.
  S(2, K, F('nah'), k => { const h = k.w('tief'); k.weg([.2, .5, 'lin']); k.schaerfe(3, 4); O.du(k, { welt: vor(k, 2.3, .3, .4), dreh: 18, emo: [[0, 'neutral'], [h, 'determined']], arms: [[0, 'down'], [h - .2, { L: [.55, .3, 'fist'], R: [.55, .3, 'fist'] }]], lean: [[h, 0], [h + .7, -6]], pitch: [[h, 0], [h + .7, -.4]], noblink: true }); k.sfx('wind', h, .4); });
  S(3, K, F('nah'), k => { k.weg(.5); k.schaerfe(3, 4); O.du(k, { welt: vor(k, 2.08, .2, .5), dreh: 12, emo: [[0, 'strain'], [.8, 'awkward']], noblink: true, look: [[0, 0, 0], [.85, .6, 0]] }); });
  S(4, K, F('weide'), k => { k.weg(.5); kuh(k, { kopf: 60 }); O.du(k, { welt: vor(k, 3.0, -.7, .5), dreh: 40, emo: 'awkward', arms: 'hips', noblink: true }); });
  S(5, K, F('kuh'), k => { k.weg([.4, .7, 'lin']); kuh(k, { welt: KUHNAH, kopf: 8, lid: .6 }); k.sfx('munch', .2, .6); k.sfx('munch', .8, .5); });
  // 6 Vierzehn Jahre nur gedacht
  S(6, K, F('stadt'), k => { k.weg([.5, .8, 'lin']); O.du(k, { welt: vor(k, 3.4, .85, .6), dreh: 20, emo: 'neutral', arms: 'think', look: [-.3, -.4] }); k.draw(c => { const n = k.p3(...vor(k, 3.4, -.55, .6), 1.95); c.translate(n.x, n.y); for (const [x, y, r] of [[215, 120, 12], [172, 86, 20]]) P.draw(c, 'schild_wolke', { r: r / 100, x, y }); P.draw(c, 'schild_wolke', { r: 1, x: 0, y: 0 }); O.text(c, 'N', 0, 4, 120, '#c4362a'); }); });
  S([6, 'Dein'], K, F('nah'), k => { k.weg([.3, .5, 'lin']); k.schaerfe(2.6, 5); O.du(k, { welt: vor(k, 1.95, .2, .4), dreh: 8, emo: [[0, 'neutral'], [.4, 'strain'], [1.0, 'surprised'], [1.6, 'awkward']], talk: [[.3, 0], [.5, 1], [.75, .1], [1.0, .9], [1.3, 0], [1.6, .6], [1.9, 0]], arms: [[0, 'down'], [1.1, 'cheeks']] }); k.sfx('squeak', .5, .3); k.sfx('creak', 1.0, .3); });
  S([6, 'Erst'], K, F('weide'), k => { k.weg(.5); kuh(k, { kopf: 60 }); const z = Math.floor(k.t / .42); O.du(k, { welt: vor(k, 2.9, -.65, .5), dreh: 30, emo: z % 2 ? 'strain' : 'determined', talk: Math.max(0, Math.sin(k.t * 15)) * .6, lean: Math.sin(k.t * 7.5) * 4, arms: { L: [.5, .3, 'fist'], R: [.5, .3, 'fist'] } }); k.sfx('squeak', .3, .25); k.sfx('squeak', .75, .25); k.sfx('squeak', 1.2, .25); });
  // 7 Nein.
  S(7, K, F('gross'), k => { k.mood('keine'); k.weg(.6); k.schaerfe(2.4, 6); O.du(k, { welt: vor(k, 1.85, 0, .6), dreh: 6, emo: [[0, 'neutral'], [.9, 'surprised']], noblink: true, look: [[0, 0, 0], [1.1, -.6, -.3], [1.6, .6, -.3]] }); });
  S(8, K, F('stadt'), k => { k.weg([0, .3, 'lin']); O.du(k, { welt: vor(k, 3.0, .6, .15), dreh: 178, emo: 'neutral', arms: 'down', noblink: true }); k.sfx('wind', .1, .4); });
  S([8, 'Keiner'], K, F('weide'), k => { k.weg([.2, .6, 'lin']); kuh(k, { kopf: 20, lid: .5 }); O.du(k, { welt: vor(k, 2.1, -.85, .4), dreh: 150, weich: 3, noblink: true }); k.sfx('munch', 1.6, .6); k.mood('neugierig'); });
  // 9 Alles auf einmal
  S(9, K, F('nah'), k => { k.weg(.3); k.mood('froehlich'); O.du(k, { welt: vor(k, 2.6, .25, .3), dreh: 4, emo: [[0, 'surprised'], [.4, 'joy']], arms: [[0, 'down'], [.3, { L: [.9, -.2, 'open', 0, 'front'], R: [.9, -.2, 'open', 0, 'front'] }], [1.5, { L: [.1, .9, 'relax'], R: [.35, -.1, 'point', 0, 'front', undefined, .4] }]] }); });
  S([9, 'Nein', 3], K, F('weide'), k => { k.weg(.5); kuh(k, { kopf: 60, lid: .3 }); O.du(k, { welt: vor(k, 2.8, -.6, .5), dreh: 42, emo: 'happy', arms: { L: [.75, .1, 'open', 0, 'front', undefined, .3], R: [.75, .1, 'open', 0, 'front', undefined, .3] }, lean: -4 }); });
  S([9, 'Nein', 4], K, F('tief'), k => { k.weg([.5, 1, 'lin']); kuh(k, { kopf: 40 }); O.du(k, { welt: [1.75, .9], dreh: 0, emo: 'joy', arms: 'up', noblink: true }); k.sfx('flap', .4, .4); for (let i = 0; i < 3; i++) k.prop('pigeon', { welt: [-1.4 + i * .5 + k.t * .8, 3.0], hoch: 1.5 + k.t * (.9 + i * .2), s: .5, schatten: 0 }); });
  S(10, K, F('kuh'), k => { const h = k.w('auf') - .1; k.weg(.5); k.mood('keine'); kuh(k, k.t < h ? { welt: KUHNAH, kopf: 8, lid: .5 } : { welt: KUHNAH, kopf: 8, lid: .05, phase: 1.6, ohren: 1 }); k.sfx('munch', .1, .5); });
  // 11-12 Ganz leise
  S(11, K, F('stadt'), k => { k.mood('traurig'); k.weg([.3, .6, 'lin']); O.du(k, { welt: vor(k, 4.0, -.65, .4), dreh: 172, emo: 'neutral', arms: 'down' }); });
  S([11, 'So'], K, F('nah'), k => { k.weg([.2, .5, 'lin']); k.schaerfe(2.6, 5); O.du(k, { welt: vor(k, 2.0, .15, .4), dreh: 24, emo: 'neutral', look: [[0, 0, .7], [1.2, .2, .8]], pitch: .4, noblink: true }); });
  S(12, K, F('gross'), k => { k.weg(.6); k.schaerfe(2.4, 6); O.du(k, { welt: vor(k, 1.85, 0, .6), dreh: 18, emo: 'smile', look: [.1, .75], pitch: .35, noblink: true }); });
  // 13 Morgen
  S(13, K, F('nah'), k => { k.mood('ruhig'); k.weg([.6, .2, 'lin']); O.du(k, { welt: vor(k, 2.6, .2, .4), dreh: 26, emo: 'smile', arms: 'down', look: [.3, -.1] }); });
  S([13, 'Dann'], K, F('weide'), k => { k.weg([.3, .6, 'lin']); kuh(k, { kopf: 60 }); O.du(k, { welt: vor(k, 2.9, -.7, .5), dreh: 50, emo: 'smile', arms: 'down' }); k.sfx('munch', .8, .4); });
  S(14, K, F('gross'), k => { k.weg(.6); k.schaerfe(2.4, 6); O.du(k, { welt: vor(k, 1.85, 0, .6), dreh: 10, emo: 'neutral', noblink: true, look: [[0, 0, 0], [.3, .5, .3]] }); });
  // 15-17 Drei Schritte zurueck: Herr Filz
  S(15, K, F('stadt'), k => { const g = .15, e = 1.75; k.weg([.2, .5, 'lin']); O.fig(k, 'filz', { welt: [-.95, 1.45], blick: -30, emo: 'smile', arms: 'behind', noblink: true }); O.du(k, { welt: [[g, 2.5, -.1], [e, .35, -.1, 'lin']], blick: 176, legs: [[0, 'stand'], [g, 'walk'], [e, 'stand']], arms: [[0, 'down'], [g, 'walk'], [e, 'down']], lean: [[e, 0], [e + .15, -6, 'out'], [e + .6, 0]] }); k.sfx('ding', k.w('Filz') - .1, .4); k.mood('schleich'); });
  S(16, K, F('filz'), k => { k.weg(.3); k.schaerfe(3.6, 5); const f = [-.75, 1.35]; O.fig(k, 'filz', { welt: f, dreh: -14, emo: 'happy', arms: [[0, 'behind'], [.5, PALM]], tilt: 5 }); O.du(k, { welt: vor(k, 1.75, -.95, .3), zu: f, weich: 2.5 }); });
  S(17, K, F('weide'), k => { k.weg(.5); k.schaerfe(3, 5); kuh(k, { kopf: 40 }); O.du(k, { welt: vor(k, 1.95, -.35, .5), dreh: 14, emo: 'tired', noblink: true, look: [[.5, 0, 0], [.8, .2, .6]] }); });
};
