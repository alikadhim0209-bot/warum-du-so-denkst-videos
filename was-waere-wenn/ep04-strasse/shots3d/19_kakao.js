// Folge 4, Kapitel "kakao": Herr Petersen am Boden. Ich bin wach.
//
// LAGE UND PLAETZE, gelten auch fuer 18 (Schluss) und 20 (Anfang). Alles steht in _d_teile.js als D.KAKAO:
//   const D = require('./_d_teile'); D.init(T);
//   Herr Petersen:  D.liegend(k, { ...D.KAKAO.petersen, kopfzu: [x, y], emo: 'neutral' })     sitzt (.42, -2.1), lehnt an der untersten Stufe, Beine Richtung -15 Grad, haelt das Bein
//   DU kniet:       k.actor('du14s', D.kniet(k, D.KAKAO.du))                                 (1.2, -2.9), Blick zu ihm
//   Umgekippter Stuhl (1.05, -2.05) und Scherben (.42, -2.55) stecken in den Nachtfahrten n*. Gloeckchen an der Klinke: D.KAKAO.klinke(k)
module.exports = (S, T) => {
  const H = require('./_h')(S, T), D = require('./_d_teile'); D.init(T); const Q = D.KAKAO, HELL = { amb: [.88, .92, 1] };
  const Z = (at, f, fn, o = {}) => H.Z(at, 'p.' + f, fn, { ...HELL, ...o });
  const P = (k, o = {}) => D.liegend(k, { ...Q.petersen, ...o }), DU = (k, o = {}) => k.actor('du14s', D.kniet(k, { ...Q.du, ...o }));
  const zuDU = [1.2, -2.9], HAND = { N: { welt: [.86, -2.36, .42], hand: 'relax' } };

  Z(1, 'nqk1', k => { k.mood('traurig'); P(k, { kopfzu: zuDU, emo: 'neutral' }); DU(k); }, { weg: [0, .6, 'lin'] });
  Z([1, 'Seine'], 'nqk9', k => { P(k, { kopfzu: zuDU }); DU(k, { arme: HAND, licht: undefined }); });
  Z(2, 'nqk3', k => { P(k, { kopfzu: zuDU, emo: [[0, 'neutral'], [.3, 'smile']], noblink: true }); }, { weg: [0, .5, 'lin'] });
  Z(3, 'nqk2', k => { P(k, { kopfzu: zuDU, emo: 'smile' }); DU(k); }, { weg: [0, .6, 'lin'] });
  Z([3, 'Die'], 'nqk7', k => { Q.klinke(k, 4 * Math.sin(k.t * 2.6)); k.sfx('wind', 0, .25); }, { weg: [0, .12, 'lin'] });
  Z([3, 'Schlüssel'], 'nqk3', k => { const s = k.w('ich'); P(k, { kopfzu: [[0, .3, -.9], [s - .3, .3, -.9], [s + .1, ...zuDU]], emo: 'deadpan', noblink: true }); }, { weg: [.4, .9, 'lin'] });
  Z(4, 'nqk5', k => { P(k, { kopfzu: zuDU, emo: 'calm', talk: Math.abs(Math.sin(k.t * 7)) * .4 }); DU(k); }, { weg: [0, .5, 'lin'] });
  Z([4, 'So'], 'nqk4', k => { DU(k, { emo: [[0, 'worried'], [1.1, 'confused']] }); }, { weg: [0, .5, 'lin'] });
  Z(5, 'nqk1', k => { P(k, { kopfzu: zuDU }); DU(k); }, { weg: [.5, .8, 'lin'] });
  Z([5, 'Birne'], 'nqk7', k => { Q.klinke(k); k.sfx('tick', .4, .25); }, { weg: [.85, 1, 'lin'] });
  Z([5, 'Nicht'], 'nqk3', k => { P(k, { kopfzu: zuDU, emo: [[0, 'neutral'], [1.0, 'smile']] }); }, { weg: [.5, 1, 'lin'] });
  Z(6, 'nqk4', k => { DU(k, { emo: [[0, 'worried'], [1.3, 'sad']], look: [[0, 0, 0], [1.3, 0, 0], [1.9, 0, .7]] }); }, { weg: [.3, 1, 'lin'] });
  Z(7, 'nqk6', k => { const s = k.w('schiebt') + .1, u = [[0, 0], [s, 0], [s + .7, .02, 'io']]; Q.stuhl(k, u); P(k, { kopfzu: zuDU, fuss: Q.fuss, schub: u }); k.sfx('creak', s, .6); }, { weg: 0 });
  Z([7, 'Zwei'], 'nqk4', k => { DU(k, { emo: [[0, 'worried'], [.5, 'surprised']], look: [[0, -.4, .8], [1.1, -.4, .8], [1.5, 0, 0]] }); }, { weg: [.5, .8, 'lin'] });
  Z(8, 'nqk5', k => { P(k, { kopfzu: zuDU, emo: 'calm' }); DU(k); }, { weg: [.5, 1, 'lin'] });
  Z([8, 'Ohne'], 'nqk3', k => { P(k, { kopfzu: [[0, ...zuDU], [1.2, ...zuDU], [1.9, 1.0, -3.4]], emo: 'neutral' }); }, { weg: [.2, .7, 'lin'] });
  Z([8, 'Der'], 'nqk4', k => { DU(k, { emo: [[0, 'worried'], [1.0, 'surprised']] }); }, { weg: [.6, 1, 'lin'] });
  Z(9, 'nqk2', k => { P(k, { kopfzu: [1.0, -3.4], look: [0, .4] }); DU(k); }, { weg: [.6, .9, 'lin'] });
  Z(10, 'nqk4', k => { DU(k, { emo: 'neutral' }); }, { weg: 1 });
  Z(11, 'nqk3', k => { P(k, { kopfzu: [[0, 1.0, -3.4], [.25, 1.0, -3.4], [.8, ...zuDU]], emo: [[0, 'neutral'], [.85, 'surprised'], [1.7, 'neutral']], noblink: true }); }, { weg: 1, off: -.9 });
  Z(12, 'nqk1', k => { P(k, { kopfzu: [[0, ...zuDU], [.2, .3, -3.4]], emo: 'neutral' }); DU(k, { emo: 'surprised' }); }, { weg: 1 });
  Z([12, 'mit'], 'nqk8', k => { P(k, { kopfzu: [.3, -3.4] }); DU(k, { emo: 'surprised' }); Q.klinke(k); k.sfx('wind', 0, .3); }, { weg: [.2, .7, 'lin'] });
};
