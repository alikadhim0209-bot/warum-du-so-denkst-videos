// 01 klingel. Bild 1: Gesicht von DU, der Arm lang. Gleiche Kameras wie 08 (m_weit, m_tuer, m_klingel) und 12 (n_). Zaehler die ganze Zeit 0.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, gl, mix, rampe } = H, { clamp, rnd } = T, B = 'e18_strasse_m', f = (n, o = {}) => ({ fahrt: B + '_' + n, ...o }), nacht = (k, v = .4) => H.raum(k, 'r_nacht', v);
  // 1 Titel ueber dem Gesicht: DU streckt sich, die Finger zittern, T-Shirt lesbar
  S(1, B, f('du', { off: -.35 }), k => { nacht(k); k.weg([0, .9, 'sanft']); H.vorTuer(k, 'du', { blick: 146, kopf: 0, emo: 'determined', look: [-.9, -.15], greif: { L: { welt: [.62, -.22, 1.02 + Math.sin(k.wt * 12) * .006] } }, sp: { zahl: undefined } }); k.sfx('stoehnen', .5, .35); });
  // 2 weit: allein vor einer fremden Tuer. Uhr am Strassenrand
  S(2, B, f('weit'), k => { nacht(k); k.weg([.45, 1, 'sanft']); k.prop('uhr18', { welt: [-2.6, -2.5], h: 21, m: 14, s: .8 }); H.vorTuer(k, 'du', { u: .9, sp: { zahlgross: 2 } }); });
  S([2, 'Dein'], B, f('tuer'), k => { nacht(k); k.weg([.3, .7, 'sanft']); const n = k.w('null'); H.zaehler(k, 0, { s: mix(.9, 1.06, rampe(k, 0, k.d)) }); k.sfx('zaehler_null', n, .8); });
  // 3 die Klingel, riesig. Der Finger kommt, es fehlt ein Fingerbreit
  S(3, B, f('tuer'), k => { nacht(k); k.weg([.2, .6, 'sanft']); H.vorTuer(k, 'du', { u: 0, look: [.4, -.2] }); });
  S([3, 'Du'], B, f('tuer'), k => { nacht(k); k.weg([.5, .9, 'sanft']); H.vorTuer(k, 'du', { u: rampe(k, .15, .9), emo: 'strain' }); k.sfx('stoehnen', .2, .3); });
  S([3, 'Ein', 2], B, f('klingel'), k => { nacht(k, .3); k.weg([0, .5, 'sanft']); const x = mix(420, 815, rampe(k, 0, .7)); H.finger(k, x, 560); k.sfx('stoff', .1, .3); });
  // 4 Hallo?
  S(4, B, f('tuer'), k => { nacht(k); k.weg([.6, .9, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 40, emo: 'worried', look: [.1, -.9], pitch: -.6 }); });
  // 5 die Regel. Mitternacht: 1000. Dann laeuft es herunter, die Leute bleiben stehen
  S(5, B, f('laengs', { blur: 8 }), k => { nacht(k, .3); k.weg([0, .2, 'lin']); const m = k.w('tausend'), w = k.w('weg'); const n = k.t < m ? 0 : k.t < m + 1.0 ? 1000 : Math.max(0, Math.round(1000 * (1 - (k.t - m - 1.0) / Math.max(.3, w - m - 1.0)))); H.zaehler(k, n); k.sfx('uhr_zwoelf', .2, .5); k.sfx('zaehler_voll', m, .8); k.sfx('zaehler_null', w, .8); });
  S([5, 'stehst'], B, f('laengs'), k => { nacht(k); k.weg([.1, .9, 'lin']); [['leute8', .6, -2.3, -20], ['leute3', -1.6, -1.3, -50], ['joghurt', -3.4, -2.7, 15], ['leute12', -5.6, -1.7, -30], ['leute5', -8.2, -2.4, 10], ['leute16', -1.0, -7.2, 30], ['leute9', -4.4, -6.4, -10]].sort((a, b) => a[1] - b[1]).forEach(([n, x, y, b], i) => A(k, n, [x, y], { ...H.fest(), blick: b, emo: i % 2 ? 'annoyed' : 'deadpan', arms: i % 3 ? 'crossed' : 'hips', sp: { zahl: 0, zahlgross: 1.5 } })); });
  // was uebrig ist, verfaellt: die 34 rieselt weg
  S([5, 'Was'], B, f('laengs', { blur: 8 }), k => { nacht(k, .3); k.weg([.9, 1, 'lin']); const v = k.w('verfällt'); H.zaehler(k, k.t < v ? 34 : '', { haut: '#dca37a' }); k.sfx('zahlen_rieseln', v, .7); if (k.t > v) k.draw(c => { const t = k.t - v; c.font = '400px Lilita'; for (let i = 0; i < 46; i++) { const x = 760 + rnd(i) * 400, y = 400 + rnd(i + 50) * 260 + 700 * t * t * (.5 + rnd(i + 9)), a = clamp(1 - t * .9); c.globalAlpha = a; c.fillStyle = '#8dffb0'; c.fillRect(x + Math.sin(i + t * 4) * 14, y, 20, 20); } c.globalAlpha = 1; }); });
  // 6 der Laster wartet am Strassenende
  S(6, B, f('laster'), k => { nacht(k); k.mood('m_spannung'); k.weg([0, .8, 'sanft']); k.sfx('laster_an', 1.0, .5); });
  S([6, 'deine'], B, f('du'), k => { nacht(k); k.weg([.4, 1, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 172, emo: 'worried', look: [.5, .1], sp: { zahl: undefined } }); });
  // 7 keiner macht auf
  S(7, B, f('tuer'), k => { nacht(k); k.weg([.5, 1, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 82, emo: 'worried', look: [0, -.2] }); });
};
