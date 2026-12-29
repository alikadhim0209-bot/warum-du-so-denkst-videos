// PROBE: zwei leere Schaukeln im gleichen Takt
module.exports = (S, T) => { const H = require('./_h')(T), { A, G } = H, paar = k => { const w = 27 * Math.sin(k.T * 2 * Math.PI / 2.8); H.schaukel(k, -.72, { winkel: w }); H.schaukel(k, .72, { winkel: w }); };
  S(1, 'e19_spielplatz_a', { fahrt: 'e19_spielplatz_a_schluss' }, k => { k.weg([0, 1, 'lin']); k.hand(2); paar(k); });
  S([6, 'Genau'], 'e19_spielplatz_a', { fahrt: 'e19_spielplatz_a_schluss' }, k => { k.weg([.5, 1, 'lin']); k.hand(2); paar(k); A(k, 'anton', [2.05, -1.35], { zu: [.72, 0], emo: 'curious', arms: 'pointN' }); });
};
