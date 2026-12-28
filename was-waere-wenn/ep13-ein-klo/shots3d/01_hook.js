// 01 hook: 9 Uhr. DU haemmert, von innen klopft es zurueck, dahinter die ganze Schlange. Musterkapitel fuer Folge 13.
module.exports = (S, X) => { const H = require('./_h')(X, { jacken: 14, fan: 0 }), { gl, mix } = H, f = n => ({ fahrt: 'klomarkt_' + n });
  const alle = (k, bis = 58, o = {}) => H.schlange(k, 0, bis, o);
  // 1 DU von der Tuer aus: beide Faeuste, Gesicht gross; hinten Buergermeister und Schlange
  S(1, 'klomarkt_a', f('h_gesicht'), k => { k.weg([0, .9, 'lin']); k.hand(5); k.schaerfe(1.7, 5); const T = [.12, .36, .60, .84, 1.08, 1.32, 1.56].filter(z => z < k.d - .05); alle(k, 14); H.bm(k, { look: [[0, .2, 0], [.8, .7, .1]] }); H.haemmern(k, T, { hoch: .84, weit: .2, welt: [-.02, 6.72], emo: 'scared', kopf: 3 * Math.sin(k.t * 21) }); for (const z of T) k.shake(z, .09, 3); });
  // 2 ueber die Schulter: die Tuer, das KLO-Schild, das rote Schild
  S(2, 'klomarkt_a', f('h_faust'), k => { k.weg([0, 1, 'lin']); k.hand(4); const T = [.18, .42, .72, .96, 1.3, 1.54, 1.9]; H.tauben(k); H.haufen(k); H.haemmern(k, T, { emo: 'strain' }); });
  S([2, 'einzige'], 'klomarkt_a', f('h_zurueck'), k => { k.weg([[0, .02], [k.d, .16, 'lin']]); k.hand(3); alle(k, 6); H.bm(k); H.haemmern(k, [.2, .5, .85, 1.15, 1.6].filter(z => z < k.d - .1), { ton: .5 }); });
  // 3 von innen klopft es zurueck: DU erstarrt mit erhobener Faust, Staub rieselt, langsam heran
  S(3, 'klomarkt_a', f('h_gesicht'), k => { const z = k.w('klopft'); k.weg([.5, 1]); k.hand(2); k.schaerfe(1.7, 5); alle(k, 14, { emo: 'shocked' }); H.bm(k, { look: [[0, .3, 0], [z, .9, .1]], emo: [[0, 'strain'], [z + .1, 'shocked']] });
    H.du(k, { arms: 'klopfen_an', greif: { R: [.2, 7.32, .98], L: [-.2, 7.28, .88] }, emo: [[0, 'strain'], [z + .06, 'shocked']], lean: [[0, 7], [z + .05, 7], [z + .3, -5]], look: [[0, .3, 0], [z + .1, .1, -.1]] }); H.klopfzeichen(k, [z, z + .26, z + .52].filter(q => q < k.d - .05)); });
  // 4 Besetzt.
  S(4, 'klomarkt_a', f('h_bgm'), k => { k.weg([0, 1]); k.hand(3); k.schaerfe(2.4, 5); alle(k, 3); H.du(k, { blick: 175, emo: 'annoyed', kopf: 6 }); H.bm(k, { zu: [.1, 5.2], look: [[0, .8, 0], [k.d * .7, 0, 0]] }); });
  // 5 Seit drei Stunden: der Tuerstein von unten, Tauben; dann die Kamera weit zurueck ueber alle Leute
  S(5, 'klomarkt_a', f('h_stein'), k => { k.weg([0, 1, 'lin']); k.hand(3); H.tauben(k, 1.1); H.staub(k, .5, 20, { x: .38 }); });
  S([5, 'Und'], 'klomarkt_a', f('h_faust'), k => { k.weg([.4, 1, 'lin']); k.hand(3); H.haufen(k); H.du(k, { arms: 'klopfen_an', greif: { R: [.2, 7.3, 1.1], L: [-.14, 7.3, 1.1] }, lean: 12, emo: 'worried', kopf: 10 }); });
  S(6, 'klomarkt_a', f('h_zurueck'), k => { k.weg([[0, .12], [k.d, 1, 'sanft']]); k.hand(3); alle(k, 58); H.bm(k); H.du(k, { blick: [[0, 90], [.5, 90], [1.1, -80]], emo: 'worried' }); H.uhr(k, 9, 0); });
  // 7 Frau Becker schaut hinter der Schlange hervor
  S(7, 'klomarkt_a', f('h_becker'), k => { k.weg([0, 1]); k.hand(4); k.schaerfe(1.9, 5); alle(k, 16, { ohne: [0] }); A2(k); });
  const A2 = k => H.A(k, 'becker', [[0, .62, 5.62], [.35, .46, 5.72]], { zu: H.O.du, legs: 'muss', freq: 1.2, arms: [[0, 'down'], [.15, 'pointR'], [1.1, 'pointupR']], emo: [[0, 'angry'], [1.0, 'smile']], lean: [[0, 0], [.2, 9], [1.1, 2]] });
};
