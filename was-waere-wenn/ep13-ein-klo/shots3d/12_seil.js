// 12 seil: 120 Leute ziehen, der Riss waechst, DU sieht das Schild. Danach gibt es nur noch den Brunnen.
module.exports = (S, X) => { const H = require('./_h')(X, { jacken: 0 }), { gl, D } = H, f = n => ({ fahrt: 'klomarkt_' + n });
  const seil = (k, zug) => D.seil(k, H.SEIL, { durch: [].concat(zug).length > 1 ? zug.map(([t, v]) => [t, .02 + .42 * (1 - v)]) : .02 + .42 * (1 - zug) });
  // 1 von oben: die ganze Stadt, das Seil quer ueber den Platz. Uhr 11:55
  S(1, 'klomarkt_a', f('s_oben'), k => { const z = [[0, 0], [k.w('nehmen'), 0], [k.w('Seil') + .3, .6]]; k.weg([0, 1, 'lin']); k.hand(3); H.rand(k, 150); seil(k, z); H.zieher(k, 58, { zug: z }); H.uhr(k, 11, 55); });
  // 2 am Seil entlang: Haende greifen, Ruck
  S(2, 'klomarkt_a', f('s_hand'), k => { const z = k.w('Zieht'), Z = [[0, .25], [z - .1, .25], [z + .15, 1]]; k.weg([0, .8]); k.hand(4); k.shake(z, .35, 7); H.rand(k, 90); seil(k, Z); H.zieher(k, 40, { zug: Z }); H.D.knoten(k); k.sfx('seil_spannt', z, .9); k.sfx('menge_stoehnt', z + .1, .8); });
  // 3 die Tuer knarrt, Staub, dann der Riss in zwei Rucken
  S(3, 'klomarkt_a', f('s_riss1'), k => { k.weg([0, .9, 'lin']); k.hand(4); k.shake(.2, 1.0, 5); seil(k, 1); D.knoten(k); H.tauben(k, .55); H.staub(k, .3, 26); k.sfx('tuer_knarrt', .1, .9); k.sfx('tauben_auf', .55, .7); });
  S([3, 'läuft'], 'klomarkt_a', f('s_riss2'), k => { k.weg([0, 1]); k.hand(4); k.shake(0, .5, 13); seil(k, 1); D.knoten(k); H.staub(k, 0, 40, { z: 3.6, breit: .6 }); H.staub(k, .5, 26, { z: 4.4, breit: .5 }); k.sfx('stein_knirscht', 0, 1); });
  // 4 ein Brocken knallt neben den Schuh
  S([3, 'Ein', 2], 'klomarkt_a', f('s_schuh'), k => { const z = k.w('knallt') + .02; k.weg([0, 1, 'lin']); k.hand(3); k.shake(z, .22, 12); H.du(k, { welt: [[z + .05, -.62, 6.72], [z + .2, -.70, 6.66]], blick: 60, legs: 'muss' }); D.brocken(k, [-.32, 6.62], z); k.sfx('ziegel_faellt', z - .03, 1); });
  // 5 noch einmal
  S(4, 'klomarkt_a', f('s_hand'), k => { const z = k.w('Zieht'), Z = [[0, .5], [z - .1, .4], [z + .12, 1]]; k.weg([.5, 1]); k.hand(4); k.shake(z, .35, 8); H.rand(k, 90); seil(k, Z); H.zieher(k, 40, { zug: Z }); k.sfx('seil_spannt', z, 1); k.sfx('menge_stoehnt', z + .1, .9); });
  // 6 DU haelt es nicht aus und guckt weg, hinten das Rathaus
  S(5, 'klomarkt_a', f('s_weg'), k => { const r = k.w('Rüber'); k.weg([0, 1]); k.hand(3); k.schaerfe([[0, 1.7], [r + .2, 1.7], [r + 1.1, 11]], 4); H.rand(k, 60); H.klopfzeichen(k, [.35, .62], { ton: .5, ruck: 2 }); H.du(k, { welt: [-.62, 6.66], blick: [[0, 60], [.45, 60], [.9, 176]], emo: [[0, 'scared'], [r, 'worried'], [r + .8, 'curious']], look: [[0, 0, .3], [r, .3, -.3]] }); });
  // 7 das Schild, langsam gross. Bei der Zahl steht nur noch die Zahl im Bild
  S([5, 'Da'], 'klomarkt_a', f('s_schild'), k => { k.weg([0, .55]); k.hand(2); H.rand(k, 60); });
  S(6, 'klomarkt_a', f('s_schild'), k => { k.weg([.55, 1]); k.hand(1.5); H.klopfzeichen(k, [2.95, 3.2], { ton: .45, ruck: 0 }); });
  // 8 Halt! Arme hoch, vor der ganzen Stadt
  S(7, 'klomarkt_a', f('s_halt'), k => { const h = k.w('Hick'), Z = [[0, 1], [1.2, .5]]; k.weg([0, 1, 'lin']); k.hand(5); k.shake(0, .3, 6); H.rand(k, 90); seil(k, Z); H.zieher(k, 34, { zug: Z, vorn: () => ({ emo: k.t > .8 ? 'confused' : 'strain' }) }); const u = gl(k.t, h, h + .07) - gl(k.t, h + .1, h + .32); H.du(k, { welt: [-.35, 5.85], blick: 90, emo: [[0, 'scared'], [h - .1, 'scared'], [h, 'shocked'], [h + .4, 'determined']], dy: -16 * u, arms: { L: [.62, -.62, 'open', 0, 'front'], R: [.62, -.62, 'open', 0, 'front'] }, legs: 'wide' }); });
  // 9 Buergermeister, DU zeigt
  S(8, 'klomarkt_a', f('s_vorn'), k => { k.weg([0, .6, 'lin']); k.hand(3); H.rand(k, 50); H.gruppe3(k, { bm: { emo: [[0, 'strain'], [.4, 'confused']] } }); });
  S(9, 'klomarkt_a', f('s_halt'), k => { k.weg([.5, 1, 'lin']); k.hand(4); H.rand(k, 90); seil(k, .4); H.zieher(k, 34, { zug: .3 }); H.du(k, { welt: [-.35, 5.85], blick: 90, emo: 'determined', arms: { L: [.95, -.16, 'point', 0, 'side'], R: [-.06, .52, 'fist', 0, 'front'] }, legs: 'muss', kopf: -18 }); });
  // 10 das Seil faellt, 480 Koepfe drehen sich zu uns
  S(10, 'klomarkt_a', f('s_alle'), k => { const l = k.w('locker'), d = k.w('drehen') - .15, Z = [[0, .5], [l - .3, .5], [l + .4, 0]]; k.weg([0, 1]); k.hand(3); seil(k, Z); H.zieher(k, 58, { zug: Z, vorn: (i, x, y) => H.dreh(k, d, i, x, y) }); H.rand(k, 170, { extra: (i, x, y) => H.dreh(k, d, i, x, y) }); k.sfx('menge_dreht', d - .1, .9); });
  // 11 er dachte, die haben sich verzaehlt
  S(11, 'klomarkt_a', f('s_vorn'), k => { const v = k.w('verzählt'); k.weg([.3, 1, 'lin']); k.hand(3); H.rand(k, 50); H.gruppe3(k, { bm: { emo: [[0, 'neutral'], [1.6, 'awkward'], [v + .4, 'worried']], look: [[0, .6, -.2], [1.7, -.7, .1], [v, 0, .7]] }, becker: { zu: H.O.bm, emo: [[0, 'curious'], [v, 'annoyed']] } }); });
  S(12, 'klomarkt_a', f('s_vorn'), k => { k.weg([1, .7]); k.hand(3); H.rand(k, 50); H.gruppe3(k, { becker: { emo: 'worried', kopf: [[0, 0], [.5, -30], [1.2, 28], [1.9, 0]] }, papa: { emo: 'think' }, bm: { emo: 'worried' } }); });
  // 12 alle gucken nach links und nach rechts
  S(13, 'klomarkt_a', f('s_alle'), k => { const l = k.w('links'), r = k.w('rechts'), kopf = i => ({ blick: 185 + 8 * Math.sin(i), kopf: [[l - .2, 0], [l + .15, -48], [r - .15, -48], [r + .25, 48], [r + 1.3, 48], [r + 1.7, 0]], emo: 'confused' }); k.weg([1, .6]); k.hand(3); D.seilboden(k); H.zieher(k, 58, { zug: 0, vorn: kopf, los: 1 }); H.rand(k, 170, { extra: kopf }); });
  // 13 Stille. Nur der Brunnen. Auf die Tuer zu
  S(14, 'klomarkt_a', f('s_still'), k => { k.weg([0, 1, 'lin']); k.hand(2); D.seilboden(k); H.du(k, { welt: [-.45, 6.3], blick: 84, legs: 'steif', emo: 'worried' }); k.sfx('stille', 0, 1, { dauer: k.d }); });
  // 14 kein Schluckauf mehr. Das macht es schlimmer
  S(15, 'klomarkt_a', f('s_halt'), k => { k.weg([.8, 1, 'lin']); k.hand(2); H.rand(k, 90, { emo: 'worried' }); H.du(k, { welt: [-.3, 6.1], blick: 90, legs: 'steif', emo: [[0, 'neutral'], [1.0, 'scared']], look: [[0, 0, .2], [.9, -.4, 0], [1.4, 0, 0]] }); });
};
