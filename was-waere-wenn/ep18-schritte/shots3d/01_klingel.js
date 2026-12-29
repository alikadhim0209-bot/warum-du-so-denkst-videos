// 01 klingel. Bild 1: Gesicht von DU, der Arm lang. Gleiche Kameras wie 08 (m_weit, m_tuer, m_klingel) und 12 (n_). Zaehler die ganze Zeit 0.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, gl, mix, rampe } = H, { clamp, rnd } = T, B = 'e18_strasse_m', f = (n, o = {}) => ({ fahrt: B + '_' + n, ...o }), nacht = (k, v = .4) => H.raum(k, 'r_nacht', v);
  // 1 Titel ueber dem Gesicht: DU streckt sich, die Finger zittern, T-Shirt lesbar
  S(1, B, f('start'), k => { nacht(k); k.weg([0, .9, 'sanft']); const z = Math.sin(k.wt * 13), u = rampe(k, 0, .5) * (.86 + .14 * Math.sin(k.wt * 2.6)); A(k, 'du', [.5, -.86], { blick: 34, emo: 'strain', look: [.9, .2], legs: 'stand', lean: 20 * u, dx: z * 1.5, arms: { L: [-.25, .75, 'open', 0, 'front'], R: [mix(.6, 1.12, u), mix(.1, -.3, u) + z * .006, 'point', 0, 'back'] }, sp: { zahl: 0, zahlan: 'L', zahlgross: 1.3, handschuhe: 1 } }); k.sfx('stoehnen', .5, .35); k.sfx('knack', 1.2, .4); });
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
  const LEUTE = [['leute8', .9, -2.3], ['leute3', -.8, -1.3], ['joghurt', -2.6, -2.7], ['leute12', -4.6, -1.7], ['leute5', -7, -2.4], ['leute16', -.4, -7.2], ['leute9', -3.8, -6.4]];
  S(5, B, f('laengs'), k => { nacht(k, .3); k.weg([0, .1, 'lin']); const m = k.w('tausend'), w = k.w('weg'), n = i => k.t < m ? 0 : k.t < m + .8 ? 1000 : Math.max(0, Math.round(1000 * (1 - (k.t - m - .8) / Math.max(.3, w - m - .8 - i * .04)))); k.prop('uhr18', { welt: [-4.6, -8.5], h: 0, m: 0, s: .8 }); LEUTE.forEach(([q, x, y], i) => { const o = { emo: [[0, 'tired'], [m, 'joy'], [m + .9, 'determined']], sp: { zahl: n(i), zahlgross: 1.7 } }; H.geht(k, q, { weg: [[m + .7, x + .9, y], [Math.max(m + 1.2, w), x, y - .02]], ton: 0, hebe: .9, blick: [[0, -8 - 12 * (i % 3)], [m + .6, -8 - 12 * (i % 3)], [m + 1.0, 180]], arms: [[0, 'down'], [m, 'cheer'], [m + .8, 'walk']], ...o }); }); k.sfx('kirchenglocke', .2, .5); k.sfx('zaehler_voll', m, .8); k.sfx('zaehler_null', w, .8); });
  S([5, 'stehst'], B, f('laengs'), k => { nacht(k); k.weg([.1, .9, 'lin']); [['leute8', .6, -2.3, -20], ['leute3', -1.6, -1.3, -50], ['joghurt', -3.4, -2.7, 15], ['leute12', -5.6, -1.7, -30], ['leute5', -8.2, -2.4, 10], ['leute16', -1.0, -7.2, 30], ['leute9', -4.4, -6.4, -10]].sort((a, b) => a[1] - b[1]).forEach(([n, x, y, b], i) => A(k, n, [x, y], { ...H.fest(), blick: b, emo: i % 2 ? 'annoyed' : 'deadpan', arms: i % 3 ? 'crossed' : 'hips', sp: { zahl: 0, zahlgross: 1.5 } })); });
  // was uebrig ist, verfaellt: die 34 rieselt weg
  S([5, 'Was'], 'e18_klein_w', { fahrt: 'e18_klein_w_sessel' }, k => { H.raum(k, 'r_wohnung', .3); k.weg([.2, .8, 'sanft']); const v = k.w('verfällt'); A(k, 'papa', [.9, -.3], { ...H.sitzt('papa', { hoehe: .45 }), blick: -96, emo: [[0, 'curious'], [v + .15, 'worried']], look: [-.2, .8], pitch: .4, schatten: 0, arms: { L: [.12, .12, 'relax', 0, 'front', undefined, .5], R: [.3, .62, 'relax', 0, 'front'] }, sp: { zahl: k.t < v ? 34 : ' ', zahlan: 'L', zahlgross: 2 } }); k.sfx('zahlen_rieseln', v, .7); if (k.t > v) k.draw(c => { const t = k.t - v, p = k.p3(.68, -.42, .98); for (let i = 0; i < 40; i++) { c.globalAlpha = clamp(1 - t * .9); c.fillStyle = '#8dffb0'; c.fillRect(p.x + (rnd(i) - .5) * 170 + Math.sin(i + t * 4) * 10, p.y + (rnd(i + 50) - .5) * 90 + 520 * t * t * (.5 + rnd(i + 9)), 13, 13); } c.globalAlpha = 1; }); });
  // 6 der Laster wartet am Strassenende
  S(6, B, f('laster'), k => { nacht(k); k.mood('m_spannung'); k.weg([0, .8, 'sanft']); k.sfx('auto_faehrt', 1.0, .5, { dauer: 2.4, ein: .8, aus: .8 }); });
  S([6, 'deine'], B, f('du'), k => { nacht(k); k.weg([.4, 1, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 172, emo: 'worried', look: [.5, .1], sp: { zahl: undefined } }); });
  // 7 keiner macht auf
  S(7, B, f('tuer'), k => { nacht(k); k.weg([.5, 1, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 82, emo: 'worried', look: [0, -.2] }); });
};
