// Kapitel 22 loslassen, Haelfte a (Z1 bis Z13): zitternde Haende, Arme durch den Schlitz, falsches Loch, Gruen wird duenn
module.exports = (H, D, T, S) => { const { Z } = H, { shape, smooth, rr } = T, R2 = require('../../engine/rig2');
  const h = (x, y, f, w = 0) => [x, y, 'grip', w, 'front', undefined, f];
  const GRIFF = { L: h(.02, .07, .72), R: h(0, .13, .88) };                       // beide Haende um DUs Gelenke
  const OFFEN = { L: [.02, .5, 'open', 0, 'front', undefined, .6], R: [0, .55, 'open', 0, 'front', undefined, .62] };
  const MUND = [-.3, -.34, 'fist', 0, 'front', undefined, .42];                   // wie H.MUND in 10, etwas hoeher, weil DUs Haende davor sind
  const BASIS = { blick: 180, kopf: 26, noblink: true };
  const M = (m = {}) => ({ ...BASIS, arms: GRIFF, ...m, extra: { schlaufe: 0, ...(m.extra || {}) } });
  const du = (o = {}) => ({ emo: 'neutral', schatten: 0, noblink: true, schnuere: { ohne: ['faden', 'mama'], alle: { schatten: 0 } }, ...o });
  // Mamas Finger schliessen sich vorn um DUs Gelenke (der Arm der Figur liegt dahinter). faust 0..2, los verschiebt den Einsatz
  const HAUT = require('../cast.js').mama10s.skin;
  const finger = (k, a, n = 2, u = 1) => { if (!a) return; const A = a.gel.L, B = a.gel.R, q = a.ppm, cx = Math.cos(A.ang), sy = Math.sin(A.ang), oben = Math.min(A.y, B.y) - A.aw * .56, unten = Math.max(A.y, B.y) + A.aw * .5, h = unten - oben;
    for (let i = n - 1; i >= 0; i--) { const d = (i ? .185 : .075) * q, X = A.x - cx * d, Y = (oben + unten) / 2 - sy * d, b = .0235 * q; H.schicht(k, [{ x: X, y: Y, r: h * .95, z: a.z - (i ? .3 : .13) }], c => { c.translate(X, Y); c.rotate(A.ang + (i ? .05 : -.04)); for (let j = 0; j < 4; j++) { const x = (j - 1.5) * b * .96, y0 = -h * .5 - b * (.32 - Math.abs(j - 1.3) * .1), l = (h * (.86 - Math.abs(j - 1.4) * .06) + b * .3) * u; shape(c, rr(x - b / 2, y0, b, l, b / 2), HAUT, { lw: Math.max(3.5, b * .17), shW: b * .25 }); } }); } };
  const szene = (k, d = {}, m = {}, o = {}) => { const { faust = 2, schnur = {}, zu = 1, ...q } = o, r = D.arme(k, { n: 2, koerper: d ? du(d) : 0, mama: M(m), ...q, schnur: false, arme: { x: .33, z: .85 } }); finger(k, r.a, faust, zu); H.schnur(k, [r.a, 'rechts'], [r.m, 'links'], { farbe: 'gruen', dick: 2, schatten: 0, enden: ['knoten', 'band'], ueber: LOSE, ...schnur }); return r; };
  const zunge = function (c) { const w = (this.dreh || 0) + (this.kopf || 0), [X, Y] = R2.kugel(R2.gesicht(w), 156)(12, 78); shape(c, smooth([[X - 9, Y - 5], [X + 11, Y - 6], [X + 13, Y + 9], [X + 2, Y + 17], [X - 8, Y + 9]]), '#ef7f86', { lw: 5, sh: false }); };
  const LOSE = [[.37, -.14, .72], [.29, -.16, .62], [.2, -.14, .7]];                                                 // die Gruene haengt zwischen den Gelenken sichtbar durch

  // 1  Die Haende auf den Knien zittern
  Z('1', 'TU.s_hocker', k => { k.sfx('shiver', '1.zittern', .2); const w = i => .02 * Math.sin(k.t * 43 + i) + .007 * Math.sin(k.t * 67 + i * 2);
    D.klinke(k, { du: { noblink: true, schatten: 0, schnuere: { alle: { schatten: 0 } } }, mama: { ...BASIS, blick: 222, kopf: 0, schatten: 0, extra: { schlaufe: 0 }, emo: 'worried', look: [0, .8], pitch: .3, arms: { L: [-.02, .74 + w(0), 'relax', 0, 'front', undefined, .5 + w(3)], R: [-.02, .74 + w(2), 'relax', 0, 'front', undefined, .5 + w(5)] } }, faden: { enden: ['knoten', 'band'], schatten: 0 } }); }, { mood: 'spannung', weg: .5, cam: [[0, 800, 620, 1.14], [2.6, 790, 630, 1.2]] });
  // 2  DU: Klinke, dann Schlitz
  Z('2', 'TU.s_links', k => { D.klinke(k, { du: { emo: 'neutral', noblink: true, schatten: 0, neigung: 8, schnuere: { alle: { schatten: 0 } }, look: [[0, .5, .5], ['2.mal', .5, .5], ['2.fest', 0, -1]] } }); });
  // 3  Ein Arm, packen, der andere, draussen, drinnen
  H.bild('3', k => { k.sfx('swish', k.at('3.durch'), .3); H.voll(k, 'e10_schlitznah', { arme: [['3.Arm', 0], ['3.Schlitz', 1, 'out']], griff: 0, dick: 2 }); });
  Z('3.Mama', 'TU.s_rechts', k => { k.sfx('thud', k.at('3.packt'), .22); const g = k.at('3.packt'); szene(k, 0, { emo: 'determined', arms: [[0, OFFEN], [Math.max(.05, g - .15), { L: h(.02, .16, .72), R: h(0, .2, .88) }]] }, { n: 1, faust: k.t > g + .1 ? 2 : 0, zu: .35 + .65 * Math.min(1, Math.max(0, (k.t - g - .1) / .13)) }); });
  H.bild('3.Dann', k => { k.sfx('swish', k.at('3.andere') - .1, .3); H.voll(k, 'e10_schlitznah', { arme: [['3.der', 1], ['3.andere+.2', 2, 'out']], griff: 1, dick: 2 }); }, { cam: [1000, 540, 1.08] });
  const weg = i => ({ nach: ['links', 800 + i * 75], randz: 1.5, rund: .3, schatten: 0 }); // vor dem Gelaender die Treppe hinunter, sonst schneidet die Wand sie ab
  Z('3.Drei', 'TU.a_aussen', k => { k.sfx('streng', .1, .25); H.arme(k, { n: 2, koerper: du({ emo: 'strain', schnuere: { ohne: ['faden', 'mama'], pferd: weg(0), leine: weg(1), jule: weg(2) } }) }); });
  Z('3.stemmt', 'TU.s_tot', k => { k.sfx('creak', k.at('3.gegen'), .25); szene(k, { emo: 'strain' }, { emo: 'determined', dangle: true }); });
  // 4  Kein Zittern mehr
  Z('4', 'TU.s_rechts', k => { szene(k, {}, { emo: 'neutral', look: [0, .6] }); }, { weg: [.4, .7, 'lin'] });
  H.bild('4.Ihre', k => { H.voll(k, 'e10_schlitznah', { arme: 2, griff: 1, dick: 2 }); }, { cam: [[0, 1080, 560, 1.12], [2.2, 1090, 565, 1.18]] });
  // 5  "Kannst du ein bisschen hoeher?"  hoeflich, wie Frau Becker
  Z('5', 'TU.s_links', k => { szene(k, { emo: 'smile', tilt: -8, look: [0, -.8] }); });
  Z('5.höher+.2', 'TU.s_rechts', k => { k.sfx('squeak', .2, .15); szene(k, {}, { emo: 'determined', dy: [[.15, 0], [.45, -26, 'out']] }); }, { weg: .5 });
  // 6  Tasten
  H.bild('6', k => { H.voll(k, 'e10_schlitznah', { arme: 2, griff: 1, taste: [['6.Knopf', 0], ['6.Loch', 0], ['6.Loch+.3', 1]], dick: 2 }); }, { cam: [[0, 1060, 540, 1.1], [1.2, 1130, 540, 1.2]] });
  Z('6.Blind', 'TU.s_links', k => { szene(k, { emo: 'sleep', overHead: zunge }); }, { weg: [.6, .8, 'lin'] });
  Z('6.Tür', 'TU.s_tot', k => { k.sfx('streng', .05, .2); szene(k, { emo: 'strain' }, { emo: 'determined', dangle: true }); }, { weg: .9 });
  Z('6.Pferdeschweif', 'TH.t_tot', k => { k.sfx('flap', .1, .25); const d = H.fliegt(k, 'du12s', [4.32, .6, 2.75], { koerper: 'links', arm: 'beide', emo: 'strain', schnuere: { faden: false } }); const w = q => .09 * Math.sin(k.wt * 9 - q * 2.2);
    H.schweif(k, d, { nach: [-.9, .3, 1.75 + 1.6 * w(4)], ueber: [[2.4, .45, 2.95 + w(1)], [1.4, .4, 2.75 + 1.3 * w(2)], [.3, .35, 2.2 + 1.5 * w(3)]], boden: null }); }, { cam: [1060, 500, 1.1] });
  // 7  Zu. Falsches Loch
  H.bild('7', k => { k.sfx('plopp', k.at('7.Zu'), .35); H.knopf(k, { ort: 'tuer', finger: 'du', sitz: 'schief', zu: [[0, .4], ['7.Zu+.12', 1, 'out']], fern: [['7.Zu+.35', 0], ['7.Zu+.75', .5]] }); });
  // 8  Die Gruene wird duenn
  const DUENN = [['8.dünn', 2], ['8.dünn+.4', 1.5]];
  const ZU = { extra: { knopf: 'schief' } };
  Z('8', 'TU.s_schlitz', k => { szene(k, {}, { extra: { ...ZU.extra, dick: DUENN } }, { schnur: { dick: DUENN } }); }, { mood: 'ruhig' });
  H.bild('8.Paketschnur', k => { k.sfx('swish', .05, .15); H.handgelenk(k, { seite: 'rechts', ort: 'tuer', schnuere: H.buch(22, null, k).filter(q => q.hand === 'rechts').map(q => ({ ...q, zug: 0, ende: 'knoten', gross: 1 })) }); }, { cam: [[0, 960, 540, 1], [2.2, 900, 540, 1.12]] });
  // 9 bis 13
  const GRAU = { extra: { knopf: 'schief', dick: 0 } };
  const duenn = { schnur: { dick: 0, enden: ['knoten', 'band'] } };
  Z('9', 'TU.s_rechts', k => { szene(k, {}, { ...GRAU, emo: 'deadpan', look: [0, 1], pitch: .4 }, duenn); });
  Z('10', 'TU.s_links', k => { szene(k, { emo: 'happy', look: [0, -.8] }, GRAU, duenn); });
  Z('11', 'TU.s_rechts', k => { szene(k, {}, { ...GRAU, emo: 'smile', arms: [[0, GRIFF], ['11.ni', { L: GRIFF.L, R: MUND }]] }, { ...duenn, faust: k.t > k.at('11.ni') ? 1 : 2 }); });
  Z('12', 'TU.s_rechts', k => { szene(k, {}, { ...GRAU, emo: 'touched' }, duenn); }, { weg: .5 });
  Z('13', 'TU.s_links', k => { szene(k, { emo: 'curious' }, GRAU, duenn); });
};
