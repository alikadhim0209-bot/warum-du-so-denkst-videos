// 08 handschuh. Z1 dasselbe Bild wie 01 Z2. DU hat noch EINEN roten Handschuh (eigene linke Hand = R), wirft ihn auf die Klingel. Keine Musik. Lider offen.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, gl, mix, rampe } = H, { P, shape, rr } = T, B = 'e18_strasse_m', f = (n, o = {}) => ({ fahrt: B + '_' + n, ...o }), nacht = (k, v = .35) => H.raum(k, 'r_nacht', v);
  const EINS = { handschuhe: 1 }, uhr = k => k.prop('uhr18', { welt: [-2.6, -2.5], h: 21, m: 14, s: .8 });
  const gross = (k, x, y, rot, s) => k.draw(c => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); P.draw(c, 'handschuh18', {}, 0); c.restore(); });
  S(1, B, f('weit'), k => { k.mood('keine'); nacht(k); k.weg([.45, 1, 'sanft']); uhr(k); H.vorTuer(k, 'du', { u: .9, sp: { ...EINS, zahlgross: 2 } }); });
  S(2, B, f('tuer'), k => { nacht(k); k.weg([0, .5, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 74, look: [0, -.8], pitch: -.5, sp: EINS }); });
  S(3, B, f('du'), k => { nacht(k); k.weg([.1, .7, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 152, emo: 'scared', look: [-.5, -.7], pitch: -.4, sp: { ...EINS, zahl: undefined } }); });
  // 4 Handschuh aus, zielen
  S(4, B, f('du'), k => { nacht(k); k.weg([.7, 1, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 176, emo: [[0, 'worried'], [1.0, 'determined']], look: [0, .6], hold: { L: { p: 'handschuh18', s: 1.3 } }, arms: { L: [.05, .12, 'kraft', 0, 'front', undefined, .5], R: [.14, .92, 'relax', 0, 'front'] }, sp: { zahl: undefined, handschuhe: 0 } }); });
  S([4, 'Du', 2], B, f('tuer'), k => { nacht(k); k.weg([.4, .9, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 58, emo: 'determined', look: [.3, -.2], hold: { L: { p: 'handschuh18', s: 1.2 } }, arms: [[0, { L: [.1, .1, 'kraft', 0, 'front', undefined, .5], R: [.16, .92, 'relax', 0, 'front'] }], [.5, { L: [.3, -.5, 'kraft', 0, 'front', undefined, -.4], R: [.2, .3, 'open', 0, 'front'] }]], sp: { zahlan: 'R', handschuhe: 0 }, lean: [[0, 0], [.5 - .1, 0], [.5 + .2, -7]]}); });
  // 5 Flug, Treffer genau auf dem Wort
  S(5, B, f('klingel', { off: -.5 }), k => { nacht(k, .25); const t = k.w('klingelt'), u = k.t / t; k.weg([.3, .8, 'sanft']); k.sfx('wusch', Math.max(0, t - .45), .5); k.sfx('klatsch', t, .7); k.sfx('klingel', t + .02, 1); k.shake(t, .2, 6); if (k.t < t) { const w = Math.max(0, 1 - (t - k.t) / .5); gross(k, mix(-300, 930, w), mix(900, 640, w) - 220 * Math.sin(w * Math.PI), 1.2 + w * 5, 4.4); } else { const q = k.t - t; k.fx('impact', { x: 960, y: 560, t0: t, s: 1.4 }); gross(k, 930 - 60 * q, 660 + 1500 * q * q, 6.2 + q * 1.5, 4.4); } });
  S([5, 'klingelt'], B, f('du', { off: .55 }), k => { nacht(k, .25); k.weg([.2, .8, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 160, emo: [[0, 'surprised'], [.35, 'joy']], look: [-.4, -.1], arms: { L: [.2, .1, 'fist', 0, 'front'], R: [.2, .1, 'fist', 0, 'front'] }, sp: { zahl: undefined, handschuhe: 0 } }); });
  // 6 nichts. Das Strahlen geht langsam weg
  S(6, B, f('tuer'), k => { nacht(k, .2); k.weg([.6, 1, 'lin']); H.vorTuer(k, 'du', { u: 0, blick: 70, emo: [[0, 'happy'], [1.0, 'worried']], look: [0, -.1], arms: { L: [.2, .15, 'fist', 0, 'front'], R: [.2, .15, 'fist', 0, 'front'] }, sp: { zahl: 0, handschuhe: 0 } }); k.prop('handschuh18', { welt: [1.0, -.25, .02], rot: 80, s: .9 }); });
  // 7 leere Zimmer
  S(7, B, f('fenster'), k => { nacht(k, .2); k.weg([0, .9, 'sanft']); });
  S([7, 'nicht'], B, f('du'), k => { nacht(k, .2); k.weg([.3, .9, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 158, emo: 'worried', look: [-.4, .1], traenen: [[0, .1], [1.8, .3]], sp: { zahl: undefined, handschuhe: 0 } }); });
  // 8 gegenueber
  S(8, B, f('gegen'), k => { nacht(k); k.weg([0, .6, 'sanft']); });
  const LIN = (k, o = {}) => { A(k, 'lindner', [1, -11.45, .42], { blick: 90, arms: 'stuetzen', emo: 'deadpan', ruhig: true, schatten: 0, ...o }); };
  S([8, 'auf'], B, f('gegenauf', { off: -.35 }), k => { nacht(k); k.sfx('fenster_auf', .1, .7); k.weg([0, .3, 'sanft']); LIN(k, { emo: 'curious' }); });
  S(9, B, f('gegenauf'), k => { nacht(k); k.weg([.3, .7, 'sanft']); LIN(k, { emo: 'curious', look: k.t > k.w('Taschenlampe') ? [.6, 0] : [0, .2] }); });
  // 11 aus ihrem Fenster gesehen: DU klein auf der anderen Strassenseite
  S(11, B, f('ausfenster'), k => { nacht(k); k.weg([0, .7, 'sanft']); A(k, 'du', [.62, -.98], { blick: -86, emo: 'worried', ...H.fest(), arms: 'down', sp: { zahl: 0, zahlgross: 2.2 } }); });
  S(12, B, f('gegenauf'), k => { nacht(k, .25); k.weg([.7, 1, 'sanft']); LIN(k, { emo: 'calm', look: [0, .2] }); });
  S([12, 'dir'], B, f('du', { off: .4 }), k => { nacht(k, .2); k.weg([.5, 1, 'sanft']); H.vorTuer(k, 'du', { u: 0, blick: 196, emo: [[0, 'worried'], [.35, 'surprised']], look: [.2, 0], sp: { zahl: undefined, handschuhe: 0 } }); });
  // 13 gespiegelt: Mira vor DUs Tuer, mit Taschenlampe
  const D = 'e18_strasse_d', g = (n, o = {}) => ({ fahrt: D + '_' + n, ...o }), LA = { hold: { L: { p: 'taschenlampe18', an: 1 } }, arms: { L: [.2, .55, 'kraft', 0, 'front'], R: [.16, .92, 'relax', 0, 'front'] } }, MI = (k, o = {}) => H.vorTuer(k, 'mira', { ...o, sp: { backpack: '#5f7fc0', ...(o.sp || {}) } });
  S(13, D, g('weits', { off: .62 }), k => { nacht(k); k.weg([0, .7, 'sanft']); MI(k, { u: .9, sp: { zahlgross: 2 } }); });
  S([13, 'Vor'], D, g('tuer'), k => { nacht(k); k.weg([0, .5, 'sanft']); MI(k, { u: 0, ...LA, blick: 70, look: [0, -.4], sp: { zahlan: 'R' } }); });
  S([13, 'Auf'], D, g('tuer', { blur: 10 }), k => { nacht(k); k.weg([.5, .6, 'lin']); H.zaehler(k, 0, { haut: T.shade ? '#b97a50' : '#b97a50' }); });
  S([13, 'Die'], D, g('klingel'), k => { nacht(k, .3); k.weg([0, .5, 'sanft']); H.finger(k, mix(300, 610, rampe(k, 0, .7)), 560, { haut: '#b97a50' }); });
};
