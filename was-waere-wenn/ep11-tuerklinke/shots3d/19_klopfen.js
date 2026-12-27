// 19 klopfen: Herz der Folge. Fast nichts passiert. DU vor der Turmtuer, eigene rechte Hand (L) klopft, in der linken (R) der Hut.
const KARO = require('../cast.js').nilsa.schuh;
module.exports = (S, T) => {
  const H = require('./_h')(T), Q = require('./_teil_d')(T, H), { A } = H, { P, rnd, clamp, mix } = { ...T, mix: H.mix };
  const M = 'e11_leuchtturm_s', F = (n, o) => ({ fahrt: 'e11_leuchtturm_s_' + n, ...o }), ORT = [-.1, -.62];
  const HUT = { R: { p: 'hut', s: .95 } }, HA = [.16, .82, 'grip', 0, 'mid'], RUHE = { L: [.12, .9, 'relax'], R: HA };
  const du = (k, o = {}) => H.du(k, 19, o.welt || ORT, { blick: 34, arms: RUHE, hold: HUT, ...o });
  const zimmer = { hinter: { fahrt: 'e11_nils_l_ueberdu', bei: .4 }, schein: '#ffd27a' };
  // Lichtstreifen aus dem Spalt: faellt auf den Boden vor der Tuer (u = Oeffnung 0..1)
  const schein = (k, u) => k.draw(c => { if (u <= .001) return; const b = .06 + 1.1 * u, L = [[-.40, .0], [-.40 + b * .8, .0], [-.40 + b * 1.9, -2.2], [-.62, -2.2]].map(([x, y]) => k.p3(x + (y === 0 ? .42 : .3), y, .01)); if (L.some(p => p.z < .3)) return; const g = c.createLinearGradient(L[0].x, L[0].y, L[3].x, L[3].y); g.addColorStop(0, 'rgba(255,214,130,.62)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.fill(); });
  // Warmes Licht wandert als senkrechter Streifen ueber DUs Gesicht (nur innerhalb des Kopfes)
  const gesichtslicht = (k, f, u) => { if (u > 0) Q.gesichtslicht(k, f, (x, r) => { const X = r * (1.15 - .75 * u), g = x.createRadialGradient(X, r * .22, 0, X, r * .22, r * (.4 + .95 * u)); g.addColorStop(0, 'rgba(255,220,140,.8)'); g.addColorStop(.55, 'rgba(255,210,120,.4)'); g.addColorStop(1, 'rgba(255,205,112,0)'); x.fillStyle = g; x.fillRect(-2 * r, -2 * r, 4 * r, 4 * r); }); };

  // 1  Leitbild: Faust von links, Tuerblatt rechts, zwei Zentimeter dazwischen. DUs Auge unscharf links oben. 1 s nichts. Dann drei Schlaege, nicht laut, aus dem Handgelenk · klopfen_turm genau auf dem Aufschlag · nasses Eisen, Regen nur fern
  S(1, M, F('d_faust'), k => {
    const e = k.le(1), K = [e + 1.0, e + 1.34, e + 1.68]; k.weg([[0, .1], [e, .55, 'io'], [k.d, .8, 'lin']]); k.hand(1.8, .8); k.mood('keine'); k.sfx('raum', 0, .22, { was: 'r_sturm', dumpf: .5 }); k.sfx('hall', 0, 1, { was: 'aussen' }); K.forEach((t, i) => k.sfx('klopfen_turm', t, .9 - i * .08, { von: 0, dauer: .5 }));
    Q.turmtuer(k); const z = k.p3(-.1, .075, .98); Q.regen(k, .35, { dach: 1 });
    du(k, { welt: [-.16, -.6], blick: 74, kopf: -22, weich: 1.5, arms: [[0, RUHE], [.15, 'd_klopfSL']], greif: { L: { px: [z.x, z.y], k: [[.15, 0], [.85, 1]] } }, klopfen: { L: K }, hold: k.t > .3 ? { ...HUT, L: Q.faust(k, K) } : HUT, abstand: [[0, 9], [e, 6]], emo: [[0, 'worried'], [1.2, 'neutral']], look: [.2, .1], noblink: k.t > e - .4 && k.t < K[0] + .1 });
  });
  // 2  Nils' Stimme durch die Tuer. DU zuckt, die Faust bleibt in der Luft, die Augen werden gross
  S(2, M, F('d_ohr', { lead: .06 }), k => {
    k.weg([.0, .35, 'lin']); k.hand(2); k.sfx('stimme', 0, 1, { dauer: 1.3, was: 'tuer' }); Q.turmtuer(k); du(k, { arms: [[0, { L: [.3, .0, 'klopfen', 0, 'front'], R: HA }], [1.4, { L: [.2, .4, 'fist', 0, 'front'], R: HA }]], emo: [[0, 'neutral'], [.14, 'd_gross'], [1.3, 'worried']], squash: [[.1, 0], [.2, -.05], [.42, 0]], lean: [[.1, 0], [.25, -7], [1.1, -2]], look: [.3, 0] }); Q.regen(k, .5, { dach: 1 });
  });
  // 3  Fuenf Monate. Der Mund geht auf, wieder zu, sucht. Die Augen suchen auch: oben, Boden, Hut
  S(3, M, F('d_profil'), k => {
    const m = k.w('dir'); k.weg([.1, .75, 'lin']); k.hand(2); Q.turmtuer(k);
    du(k, { welt: [-.02, -.72], blick: 62, kopf: -24, laute: [[0, 'pause'], [m - .5, 'a', .55], [m - .15, 'zu'], [m + .5, 'o', .45], [m + .85, 'zu']], emo: [[0, 'worried'], [m, 'confused'], [m + 1.2, 'sad']], look: [[0, .3, 0], [m - .2, .1, -.7], [m + .4, -.2, .8], [m + 1.3, .3, 0]], pitch: [[m + .35, 0], [m + .7, .25], [m + 1.4, .05]] }); Q.regen(k, .5, { dach: 1 });
  });
  // 4  "Paket." Sehr klein. Danach wartet DU
  S(4, M, F('d_ohr', { lead: .16 }), k => {
    k.weg([.35, .65, 'lin']); k.hand(1.8); Q.turmtuer(k); du(k, { emo: [[0, 'worried'], [.9, 'worried']], look: [[0, .3, .1], [.9, .3, .1], [1.05, 0, .6]], lean: [[0, 0], [.2, 4]], tilt: [[0, 0], [.4, -4]] }); Q.regen(k, .5, { dach: 1 });
  });
  // 5  "Fuer den Nachbarn." Die Stirn kommt fast an die Tuer. Dann 1,6 s: nur Wind, ein Tropfen laeuft vom Haar ueber die Wange. Nichts sonst
  S(5, M, F('d_ohr', { lead: .3 }), k => {
    const e = k.le(5); k.weg([.65, 1, 'lin']); k.hand(1.5, .7); k.sfx('raum', 0, .25, { was: 'r_sturm', dumpf: .4 }); Q.turmtuer(k);
    du(k, { arms: [[0, RUHE], [.4, { L: [.42, .02, 'flach', 0, 'front'], R: HA }]], emo: [[0, 'sad'], [e + .5, 'neutral']], look: [[0, .1, .5], [e, .3, .1], [e + 1.1, .1, .5]], lean: [[0, 0], [.7, 6]], pitch: [[0, .15], [.6, .1]], traenen: [[0, .15], [e + 1.5, .34]] }); Q.regen(k, .4, { dach: 1 });
  });
  // 6  Riegel. Dann der Spalt: warmer senkrechter Streifen rechts der Mitte, Staub darin. Das Licht wandert ueber DUs Gesicht, der Sturm wird leise
  S(6, M, F('d_ohr', { lead: .16 }), k => {
    const sp = k.w('Spalt') - .1, l = k.w('Licht') - .2; k.weg([[0, 1], [k.d, .55, 'io']]); k.hand(1.6, .7); k.sfx('turm_riegel', .12, .9); k.sfx('raum', 0, .25, { was: 'r_sturm', dumpf: .4 }); k.sfx('raum', sp + .3, .1, { was: 'r_sturm', dumpf: .9 }); k.sfx('tuer_knarrt', sp, .5); k.mood('m_warm');
    const auf = k.kf([[sp, 0], [sp + 1.1, .05, 'io'], [l, .06, 'lin'], [l + 1.0, .17, 'io']]); schein(k, auf); const t = Q.turmtuer(k, { auf, ...zimmer, scheinKraft: 1.3 }); Q.spaltlicht(k, t, [.43, .05], 0, auf, clamp(auf * 14) * (1 - .45 * clamp((auf - .08) / .09)));
    const f = du(k, { arms: [[0, { L: [.42, .02, 'flach', 0, 'front'], R: HA }], [.3, RUHE]], emo: [[0, 'neutral'], [.2, 'surprised'], [.55, 'd_gross'], [l, 'touched']], licht: [.02, .0, '#ffd27a', clamp(auf * 6.5)], look: [[0, .2, 0], [sp + .3, .4, 0], [l + .3, .4, -.35]], lean: [[0, 6], [.25, -4], [1, 0]], pitch: [[l, 0], [l + .8, -.15]] });
    gesichtslicht(k, f, clamp(auf * 6.5), .9); Q.regen(k, .35, { dach: 1 });
  });
  // 7  Die Tuer geht ganz auf: Nils, zum ersten Mal ganz. DU von hinten, klein, tropft. Totale der beiden, 0 Worte
  S(7, M, F('d_offen', { lead: .95 }), k => {
    k.weg([.0, .45, 'lin']); k.hand(2); k.sfx('turmtuer_auf', 0, .5); k.sfx('raum', 0, .12, { was: 'r_sturm', dumpf: .9 }); const auf = k.kf([[0, .14], [.9, .86, 'io']]); schein(k, auf); const t = Q.turmtuer(k, { auf, ...zimmer, scheinKraft: 1.3 });
    t.figur('nils', { welt: [-.16, .5, 0], blick: -84, ruhig: true, arms: [[0, { L: [.12, .9, 'relax'], R: [.6, .3, 'grip', 0, 'front'] }], [.8, 'down']], emo: 'neutral', look: [0, .5], licht: [.02, .02, '#ffd27a', .5] }); du(k, { welt: [.0, -1.1], blick: 86, emo: 'touched', kopf: -10, pitch: [[0, 0], [.8, -.25]] }); t.davor(); Q.tropft(k, [.0, -1.1], 3); Q.regen(k, .35, { dach: 1 });
  });
  // 8  DUs Blick: Weste, acht Knoepfe. Kamera gleitet am Bild hinunter
  S([7, 'Weste'], M, F('d_nils'), k => {
    const kn = k.w('Knöpfen'); k.weg([.55, 1, 'lin']); k.hand(1.8); k.cam([[0, 960, 480, 1.2], [kn + .1, 960, 640, 1.2]]); const t = Q.turmtuer(k, { auf: .86, ...zimmer }); t.figur('nils', { welt: [[0, .06, .42, 0], [kn + .1, .06, .42, .2]], blick: -94, ruhig: true, arms: 'down', emo: 'neutral', look: [0, .5], schatten: 0, licht: [.02, .02, '#ffd27a', .5] }); t.davor();
  });
  // 9  Hausschuhe, kariert, trocken, auf der Schwelle: Nils zupft die weiten Hosenbeine hoch. Davor DUs nasse Schuhe
  S([7, 'Und'], M, F('d_schwelle'), k => {
    k.weg([.1, .7, 'lin']); k.hand(2); schein(k, .82); const t = Q.turmtuer(k, { auf: .86, ...zimmer }); t.figur('nils', { welt: [.1, -.1, 0], blick: -24, ruhig: true, sp: { schuh: KARO }, arms: [[0, { L: [.12, .86, 'grip', 0, 'front'], R: [.12, .86, 'grip', 0, 'front'] }], [.5, { L: [.12, .78, 'grip', 0, 'front'], R: [.12, .78, 'grip', 0, 'front'] }]], legs: 'stand', emo: 'neutral' }); du(k, { welt: [-.5, -1.0], blick: 70, arms: { L: [.2, -.05, 'relax', 0, 'front'], R: [-.3, .5, 'grip', 0, 'back'] } }); t.davor(); Q.tropft(k, [-.5, -1.0], 5);
  });
  // 10  Die Haende: Rot, Gruen, Gelb. Er sieht selbst hin, dreht sie um. Je Farbe ein kleines Kippen
  S([7, 'an', 2], M, F('d_nils'), k => {
    const r = k.w('Rot'), g = k.w('Grün'), y = k.w('Gelb'); k.weg([.1, .6, 'lin']); k.hand(1.8); k.cam([960, 600, 1.14]); k.sfx('stoff', .1, .35); const t = Q.turmtuer(k, { auf: .86, ...zimmer });
    t.figur('nils', { welt: [.06, .42, 0], blick: -94, ruhig: true, arms: [[0, 'down'], [.12, { L: [.28, .26, 'open', 0, 'front'], R: [.28, .26, 'open', 0, 'front'] }], [g - .05, { L: [.3, .2, 'open', 0, 'front'], R: [.26, .28, 'open', 0, 'front'] }], [y, { L: [.26, .28, 'open', 0, 'front'], R: [.3, .2, 'open', 0, 'front'] }]], emo: [[0, 'neutral'], [y, 'neutral']], look: [[0, 0, .5], [.25, -.3, 1], [g - .05, -.3, 1], [g + .1, .3, 1], [y, .3, 1], [y + .4, 0, 1], [y + .6, 0, .45]], pitch: [[.1, 0], [.4, .55], [y + .4, .55], [y + .8, .08]], licht: [.02, .02, '#ffd27a', .5] }); t.davor();
  });
  // 11  "Du hast geklopft." Nils nah, kein Triumph. Fast eine Frage
  S(8, M, F('d_nils', { lead: .24 }), k => {
    k.weg([.6, .85, 'lin']); k.hand(1.6); const t = Q.turmtuer(k, { auf: .86, ...zimmer }); t.figur('nils', { welt: [.06, .42, 0], blick: -94, ruhig: true, arms: 'down', emo: [[0, 'neutral'], [.9, 'neutral']], look: [0, .45], tilt: [[.2, 0], [.8, 4]], licht: [.02, .02, '#ffd27a', .5] }); t.davor();
  });
  // 12  "Ja." DU, das ganze Licht im Gesicht, nickt einmal
  S(9, M, F('d_ohr', { lead: .08 }), k => {
    k.weg([.5, .7, 'lin']); k.hand(1.6); schein(k, .82); Q.turmtuer(k, { auf: .86, ...zimmer }); const f = du(k, { emo: [[0, 'touched'], [.3, 'neutral']], licht: [.02, 0, '#ffd27a', 1], look: [.4, -.35], laute: [[0, 'zu'], [.06, 'i', .35], [.16, 'a', .32], [.42, 'pause']], pitch: [[0, -.15], [.12, .12], [.35, -.15]], noblink: true }); gesichtslicht(k, f, 1, .9); Q.regen(k, .35, { dach: 1 });
  });
  // 13  "Geht doch." Erst nach dem Satz die Mundwinkel. 0,8 s stehen
  S(10, M, F('d_nils', { lead: .1 }), k => {
    const e = k.le(10); k.weg([.8, 1, 'lin']); k.hand(1.5); const t = Q.turmtuer(k, { auf: .86, ...zimmer }); t.figur('nils', { welt: [.06, .42, 0], blick: -94, ruhig: true, arms: 'down', emo: [[0, 'deadpan'], [e + .12, 'smile']], look: [0, .45], licht: [.02, .02, '#ffd27a', .5] }); t.davor();
  });
  // 14  Aussenseite des offenen Blatts, nah: DUs Hand greift um die Kante an die Klinke, zieht, der Vierkant gleitet heraus. Loch und schwarzer Ring bleiben · klinke
  S(11, M, F('ruettel', { lead: .14 }), k => {
    const ab = k.w('ab') - .1; k.weg([.05, .4, 'lin']); k.hand(2); k.sfx('klinke_einstecken', ab, .8); const t = Q.turmtuer(k, { auf: .86, klinke: k.t < ab ? 1 : 0, ...zimmer }), q = t.griff(k), zug = H.gl((k.t - ab) / .4) * 90;
    du(k, { welt: [-.24, -1.12], blick: 128, kopf: 14, hold: k.t < ab ? HUT : { L: { p: 'klinke', s: .62, dreht: -90 }, ...HUT }, arms: { L: [.5, .4, 'grip', 0, 'front'], R: HA }, greif: { L: { px: [q.x - 75 - zug, q.y + zug * .55], k: [[.05, 0], [ab - .25, 1]] } }, emo: [[0, 'neutral'], [ab + .3, 'smile']], look: [0, .6], pitch: [[0, 0], [.4, .2]] }); Q.regen(k, .5);
  });
  // 14b  DU geht hinein, eine Tropfspur hinter sich. Nils macht Platz
  S([11, 'gehst'], M, F('d_offen', { off: -.05 }), k => {
    k.weg([.6, 1, 'lin']); k.hand(2); k.sfx('schritte_stein', 0, .6, { dauer: .9 }); schein(k, .82); const t = Q.turmtuer(k, { auf: .86, klinke: 0, klinke2: 0, ...zimmer });
    t.figur('nils', { welt: [[0, .2, .9, 0], [.3, .34, .98, 0]], blick: -150, ruhig: true, arms: 'down', emo: 'smile', look: [0, .5] });
    t.figur('du', { welt: [[0, -.02, -.8, 0], [1.3, -.08, 1.4, 0, 'lin']], blick: 88, ruhig: true, sp: { aermel: 3 }, legs: 'walk', arms: { L: [.2, .6, 'grip', 0, 'front'], R: HA }, hold: { L: 'klinke', ...HUT }, emo: 'neutral' }); t.davor(); Q.tropft(k, [-.02, -.72], 4);
  });
  // 15  Innen: die Tuer geht zu. Draussen noch einmal Meer und Abendlicht, dann klack
  S([11, 'rein'], 'e11_nils_m', { fahrt: 'e11_nils_m_tuer', off: .42 }, k => {
    const z = k.w('zu') + .12; k.weg([.2, .4, 'lin']); k.hand(2.5); k.sfx('raum', 0, .3, { was: 'r_wohnung' }); k.sfx('hall', 0, 1, { was: 'zimmer' }); const t = Q.zimmertuer(k, { schatten: 0, blick: 180, oeffnet: 'aussen', anschlag: 'rechts', schild: undefined, klinke: 1, klinke2: 0, hinter: { fahrt: 'e11_leuchtturm_s_gegen', bei: .15 }, lauf: T.zufallen(Math.max(.02, z - .62), .62, { von: .5 }) }), hp = t.griff(k);
    H.du(k, 19, [-1.5, 1.32], { zu: [0, 0], arms: { L: [.2, .6, 'grip', 0, 'front'], R: HA }, hold: { L: 'klinke', ...HUT }, emo: 'neutral' }); A(k, 'nils', [-1.08, -.3], { blick: 42, kopf: 25, arms: 'd_klopfR', klopfen: {}, abstand: 0, greif: { R: { px: [hp.x, hp.y], k: [[0, 1], [z + .15, 1], [z + .5, 0]] } }, emo: 'smile' }); H.strahl(k, 60); Q.tropft(k, [-1.5, 1.32], 3);
  });
  // 16  Und wieder auf: der Flur, Teppich, Karton, Lampe. DU beugt sich vor. Nils zieht eine Braue hoch: siehst du. 0,8 s
  S([11, 'Und', 2], 'e11_nils_l', { fahrt: 'e11_nils_l_tuer' }, k => {
    k.weg([.4, .7, 'lin']); k.hand(2.5); const t = Q.zimmertuer(k, { lauf: T.oeffnen(.05, .75, { von: 0, bis: .8 }) }), hp = k.p3(...t.blatt(.94, .86)); const f = k.w('Flur');
    H.du(k, 19, [-1.5, 1.32], { zu: [0, 0], arms: { L: [.2, .6, 'grip', 0, 'front'], R: HA }, hold: { L: 'klinke', ...HUT }, emo: [[0, 'neutral'], [.6, 'surprised']], lean: [[.6, 0], [1.1, 8]], kopf: [[f + .2, 0], [f + .7, -30]] }); A(k, 'nils', [[0, -1.08, -.3], [.35, -1.08, -.3], [1.2, -1.1, -.62]], { blick: [[0, 42], [1.2, 42], [1.8, 100]], kopf: 25, arms: [[0, 'd_klopfR'], [.65, 'd_klopfR'], [.95, 'hips']], klopfen: {}, abstand: 0, greif: { R: { px: [hp.x, hp.y], k: [[0, 1], [.55, 1], [.9, 0]] } }, emo: [[0, 'neutral'], [1.3, 'smug']] }); H.strahl(k, 60); Q.tropft(k, [-1.5, 1.32], 3);
  });
};
