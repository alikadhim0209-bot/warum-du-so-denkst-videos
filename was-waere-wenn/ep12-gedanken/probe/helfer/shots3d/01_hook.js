module.exports = (S, X) => { const H = require('../../../shots3d/_h.js')(X);
  const eins = (z, p, br, w) => S(z, 'garten_a', {}, k => { k.cam([960, 540, 1]); const a = k.actor('du9', { at: [960, 1500, 420], ruhig: true, dreh: 10, emo: 'worried' }); H.denk(k, a, { p, breit: br, wolke: w }); H.meter(k, 120, 95); });
  eins(1, 'denkkuchen', 1.2, 0); eins(2, 'denkloeffel', 1, 1); eins(3, 'denkhilfe', .5, 0); eins(4, 'denkvase', 1, 1);
  S(5, 'garten_b', {}, k => { k.cam([960, 540, 1]); const a = k.actor('du', { at: [560, 1500, 420], ruhig: true, dreh: 10, emo: 'worried' }); H.denk(k, a, { p: 'denkzeugnis', breit: .6 }); H.papa(k, { at: [1350, 1550, 420], dreh: -20, tief: .95, arms: 'down', emo: 'neutral' }); });
  S(6, 'maisnacht_a', {}, k => { k.cam([960, 540, 1]); const F = H.fahrt(k, 60, 120, { zoom: 1.8, mitte: [960, 420] }); H.meter(k, 200, 190); });
  S(7, 'maisnacht_b', {}, k => { k.cam([960, 540, 1]); H.scheinwerfer(k, .35); });
  S(8, 'garten_b', {}, k => { k.cam([960, 540, 1]); const a = k.actor('du', { at: [560, 1500, 420], ruhig: true, dreh: 10, emo: 'worried' }); H.denk(k, a, { p: 'denkapfel', breit: .3 }); H.papa(k, { at: [1350, 1550, 420], dreh: 40, tief: -.2, emo: 'smile' }); });
};
