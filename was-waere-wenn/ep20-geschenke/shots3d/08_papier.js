// 08 papier. Samstag, 16:12 bis etwa 16:20, das Haus haengt. Muster fuer die anderen Kapitel.
// Anschluss: DU Omas Socken, Papa kariert, Zettel bis Z8 Knaeuel (Kulisse l), ab Z9 aufgezogen (z). Seil: zwei Straenge (ab 07 Z10), in den Totalen nicht zu zaehlen.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, mix, gl } = H, { shape, line, rr, smooth, ell } = T;
  const HA = n => 'e20_haus_' + n, fh = n => ({ fahrt: 'e20_haus_' + n }), ff = n => ({ fahrt: 'e20_flur_' + n }), fz = n => ({ fahrt: 'e20_zimmer_' + n });
  const wind = (k, st = .5, vol = .3) => { k.sfx('raum', 0, vol, { was: 'r_sturmwind', dauer: k.d }); };
  // Punkt auf dem Seil: u 0 = Zettel, 1 = Loch im Haus
  const SEIL = [[.35, 11.2, .27], [-1.1, 1.6, 9.0]], seil = u => SEIL[0].map((v, i) => mix(v, SEIL[1][i], u));
  const kippe = (x, y, z = 0) => { const a = 9 * Math.PI / 180; return [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)]; };   // Hausmass -> Welt in den schiefen Raeumen

  // Weit · langsam heran · Uwe stemmt sich, Fuesse fest · beide Haende am Seil · sieht nach oben, ernst · bei „trotzdem“ greift er nach · Seil aechzt · Teilchen im Wind
  S(1, HA('l'), fh('k08_uwe_l'), k => { k.weg([0, 1]); k.hand(4); wind(k); k.sfx('seil_spannt', .3, .5); const z = .025 * Math.sin(k.t * 2.6), g = k.w('trotzdem');
    H.wagenDran(k, H.RINNE, -1); A(k, 'uwe', [1.35, 9.95, .05], { blick: 132, kopf: [[0, 0], [g, 16]], emo: [[0, 'strain'], [k.w('hilft'), 'determined'], [g, 'worried']], legs: 'wide', lean: [[0, 7], [g, 7], [g + .35, 12]], look: [-.3, -.8], pitch: -.4, greif: { L: seil(.15 + z * .1), R: seil(.128 + z * .1) } }); H.wind(k, { staerke: .5, n: 16 }); });
  // Totale tief · hinauf · die Leiter faehrt aus und haelt · — · — · Hydraulik
  S(2, HA('f'), fh('k08_leitertot_f'), k => { k.weg([0, 1]); k.hand(3); wind(k); k.sfx('hydraulik', .1, .5);
    H.wagenDran(k, H.RINNE, -1); A(k, 'feuer1', [1.02, 5.05, 5.2], { blick: 90, emo: 'curious', arms: 'pointup', look: [0, -1], schatten: 0 }); A(k, 'feuer2', [3.4, 9.6, .05], { blick: 100, emo: 'surprised', arms: 'hips', look: [-.3, -1] }); });
  // Nah oben · herum · er reckt sich auf Zehen · eine Hand am Holm, ein Finger nach oben · sieht auf den fehlenden Meter, dann zu uns · Blick · Wind
  S([2, 'Die', 2], HA('f'), fh('k08_leiter_f'), k => { k.weg([0, 1]); k.hand(5); wind(k); const m = k.w('Meter');
    H.wagenDran(k, H.RINNE, -1); A(k, 'feuer1', [1.02, 5.05, 5.2], { blick: 75, kopf: [[0, 0], [m + .2, 0], [m + .6, 30]], emo: [[0, 'strain'], [m + .3, 'deadpan']], arms: { L: [.25, .3, 'grip', 0, 'front'], R: [.5, -.92, 'point', 0, 'front'] }, legs: [[0, 'stand'], [.35, 'zehen']], look: k.t < m + .4 ? [0, -1] : [.5, 0], schatten: 0 }); });
  // Halb · seitlich · Papa rutscht, haelt sich am Tisch · zeigt nach oben · Papa Angst, DU sieht zu den Geschenken · — · Kartons reiben
  S(3, 'e20_zimmer_s', fz('k08_streit_s'), k => { k.weg([0, 1]); k.hand(4); k.sfx('raum', 0, .3, { was: 'r_wohnung', dauer: k.d }); k.sfx('geschenke_druecken', .1, .4);
    A(k, 'papa', kippe(1.35, -.1), { blick: 222, kopf: -22, emo: 'scared', legs: 'wide', lean: -8, arms: [[0, 'balance'], [k.w('raus') - .1, { L: [.95, -.62, 'point', 0, 'back'], R: [.45, .5, 'open', 0, 'front'] }]] });
    A(k, 'du', kippe(-.75, -.4), { blick: -25, sp: { socken: 1 }, emo: [[0, 'neutral'], [.9, 'surprised']], arms: 'down', look: [.5, -.4] }); H.staub(k, [-3, 3], [-2, 2], [.4, 2.2], 26); });
  // Nah auf DU · heran · DU steht fest · Haende gehen hoch, will etwas festhalten · empoert, Blick zu Papa · 0,5 s stehen lassen · —
  S(4, 'e20_zimmer_s', fz('tot_s'), k => { k.weg([.2, 1]); k.cam([[0, 960, 640, 1.12], [k.d, 930, 620, 1.2]]); k.sfx('raum', 0, .3, { was: 'r_wohnung', dauer: k.d });
    A(k, 'papa', kippe(1.55, -.75), { blick: -165, ...H.sitzt('papa', { boden: 'lang' }), emo: 'shocked', look: [-.8, 0] });
    A(k, 'du', kippe(-.35, -.55), { blick: -48, sp: { socken: 1 }, emo: [[0, 'annoyed'], [k.w('ausgepackt') + .4, 'neutral']], arms: [[0, 'down'], [.25, 'shrug'], [k.le(4) + .15, 'down']], look: [.8, 0] }); });
  // Tief am Boden · heran · Papa kaempft sich bergauf, sitzt dann und rutscht zurueck · Arme rudern, dann hinten aufgestuetzt · entschlossen, dann gefasst · bei „Dann“ kippt es · Teppich, Stoff
  S(5, 'e20_zimmer_s', fz('k08_teppich_s'), k => { k.weg([0, 1]); k.hand(3); k.sfx('raum', 0, .3, { was: 'r_wohnung', dauer: k.d }); const d = k.w('Dann'), p = kippe(1.5, -.35), q = kippe(-.1, -.35), z = kippe(1.95, -.35);
    H.schritte ? H.schritte(k, 'schritte_holz', 0, d - .4, .3, .5) : [0, 1, 2, 3].forEach(i => k.sfx('schritte_holz', i * d / 4, .5)); k.sfx('stoff', d + .15, .7); k.sfx('holz', d + 1.25, .5);
    if (k.t < d) A(k, 'papa', [[0, ...p], [d - .25, ...q, 'out'], [d, ...q]], { blick: 180, legs: [[0, 'walk'], [d - .25, 'wide']], arms: [[0, 'walk'], [d - .3, 'balance']], lean: 16, emo: [[0, 'determined'], [d - .2, 'surprised']] });
    else A(k, 'papa', [[d, ...q], [d + 1.25, ...z, 'in']], { blick: 200, ...H.sitzt('papa', { boden: 'lang' }), emo: [[d, 'surprised'], [d + .5, 'deadpan']], lean: -6 }); });
  // Weit unten · mitgehen · sie geht drei Schritte, bleibt vor dem Zettel stehen · Zange rechts, Block links · sieht NUR das Papier · bei Z7 zeigt sie darauf · Schritte auf Stein
  S(6, HA('l'), fh('k08_amt_l'), k => { k.weg([0, 1]); k.hand(3); wind(k, .4, .22); const t = k.l(7) - .25; for (let s = .2; s < t; s += .42) k.sfx('schritte_stein', s, .5);
    A(k, 'uwe', [-.72, 9.75, .05], { blick: 35, emo: 'strain', legs: 'wide', lean: 6, look: [0, -1], pitch: -.4, greif: { B: seil(.155) } });
    A(k, 'amtfrau', [[0, 2.5, 11.9, .05], [t, 1.05, 11.35, .05, 'lin']], { blick: [[0, 200], [t, 170], [t + .4, 130]], legs: [[0, 'walk'], [t, 'stand']], hold: { L: 'greifzange20', R: 'block20' }, arms: [[0, 'down'], [k.l(7) + .3, 'down']], emo: [[0, 'neutral'], [k.l(7), 'annoyed']], pitch: [[t, 0], [t + .4, .6]], look: [-.4, .6] }); });
  // Tief, nah am Zettel · heran · Knie gebeugt, zieht zweimal mit dem ganzen Koerper · Zange packt den Zettel, verbiegt sich beim zweiten Mal · ungerührt, dann verwundert · Zange krumm · Metall
  S(8, HA('l'), fh('k08_zieh_l'), k => { k.weg([0, 1]); k.hand(3); wind(k, .4, .22); const n = k.w('noch'), zug = k.t < n - .1 ? Math.max(0, Math.sin((k.t - .7) * 2.4)) : gl((k.t - n) / .35); k.sfx('stoehnen', n, .4); k.sfx('stange', n + .3, .6);
    A(k, 'amtfrau', [1.05, 11.0, .05], { blick: 128, legs: 'crouch', crouch: .3 + .25 * zug, lean: -10 * zug + 4, pitch: .7, look: [-.5, .8], emo: [[0, 'neutral'], [n, 'strain'], [n + .8, 'surprised']], hold: { R: { p: 'greifzange20', zu: 1, krumm: gl((k.t - n - .1) / .5), rot: -38, lage: 'steht', s: .62 } }, arms: { L: [-.25, .62, 'kraft', 0, 'front'], R: [.28, .5 - .12 * zug, 'kraft', 0, 'front'] } }); });
  // Froschblick vom Zettel aus · steht fast · sie beugt sich herein · Haende auf den Knien · Brille, Augen werden gross · bei Z10 zeigt sie · Papier knistert
  S(9, HA('z'), fh('k08_hoch_z'), k => { k.weg([0, 1]); k.hand(2); wind(k, .4, .22); k.sfx('papier', .5, .6); const b = k.w('aufgezogen'), s = k.l(10);
    H.wagenDran(k, H.RINNE, -1); A(k, 'amtfrau', [[0, .75, 10.0, .05], [b, .55, 10.55, .05]], { blick: 92, legs: 'stand', lean: [[0, 0], [b, 4]], pitch: [[0, .2], [b, .8]], look: [0, 1], emo: [[0, 'curious'], [s, 'surprised']], arms: [[0, 'down'], [s + .1, 'pointN']] }); });
  // Halb von oben · heran · DU liegt auf dem Bauch, Kopf ueber dem Loch · Haende an der Kante · sieht hinunter · Socke wippt · Diele, Wind durchs Loch
  S(11, 'e20_flur_s', ff('k08_loch_s'), k => { k.weg([0, 1]); k.hand(2); wind(k, .5, .4); k.sfx('stoff', .1, .5); k.sfx('diele', .5, .4);
    A(k, 'du', kippe(-.82, .78, .1), { dreh: 78, rot: 99, sp: { socken: 1 }, emo: 'curious', legs: 'stand', arms: { L: [.62, -.55, 'flach', 0, 'back'], R: [.62, -.6, 'flach', 0, 'back'] }, look: [.6, .2], schatten: .4 }); });
  // Steil hinunter, zehn Meter · hinab · zwei kleine Leute, der Zettel hell dazwischen · sie formt einen Trichter · — · Z12: der Ruf kommt an · Wind, Stimme fern
  S([11, 'guckst'], HA('z'), fh('k08_tiefe_z'), k => { k.weg([0, 1]); k.hand(6); wind(k, .7, .5); const r = k.l(12);
    A(k, 'amtfrau', [.95, 10.75, .05], { blick: 110, emo: 'curious', arms: [[0, 'down'], [r - .2, 'mouth']], pitch: [[0, .5], [r - .2, -.8]] }); A(k, 'uwe', [-.75, 11.7, .05], { blick: 20, emo: 'curious', arms: 'down', pitch: [[0, .4], [r + .2, -.7]] }); });
  // Halb · heran · Papa sackt an die Wand, Hinterkopf schlaegt an · Haende vor dem Bauch · Augen zu Decke · nach dem Satz 0,5 s · dumpfer Schlag
  S(13, 'e20_flur_s', ff('k08_wand_s'), k => { k.weg([0, 1]); k.hand(2); wind(k, .4, .3); const g = k.w('Gott'); k.sfx('holz', g + .25, .6); k.shake(g + .25, .2, 5);
    A(k, 'papa', kippe(2.65, .8), { blick: -115, emo: [[0, 'shocked'], [g + .2, 'scared']], arms: [[0, 'cheeks'], [g + .15, 'down']], tilt: [[g, 0], [g + .25, 9, 'in']], lean: [[g, 0], [g + .25, -7, 'in']], pitch: [[g, 0], [g + .25, -.6]] }); });
  // DER ZETTEL, bildfuellend · ganz langsam heran · — · ihr Finger faehrt die Zeilen entlang, stockt am falschen N · nur Schrift und die zwei gemalten Leute · nach dem letzten Wort geht der Finger weg · Papier, sonst nur Wind
  S(14, HA('z'), fh('nah_z'), k => { k.weg([0, 1, 'lin']); k.hand(1.5); wind(k, .2, .16); k.sfx('papier', .15, .35); const w = (n, i) => k.w(n, i), e = k.le(14);
    const U = 80, P = [[0, 560, 720], [w('Einmal'), 625, 505 + U], [w('Einmal') + .5, 880, 440 + U], [w('Das') + .1, 950, 425 + U], [w('falsch'), 945, 412 + U], [w('Einmal', 2), 640, 505 + U], [w('nicht'), 945, 425 + U], [w('nicht') + .3, 1195, 385 + U], [w('allein'), 650, 622 + U], [w('allein') + .35, 990, 565 + U], [w('sein'), 1115, 560 + U], [e - .05, 1320, 495 + U], [e + .4, 1500, 1300]], x = k.kf(P.map(p => [p[0], p[1]])), y = k.kf(P.map(p => [p[0], p[2]])) + 6;
    if (k.t < e + .45) k.draw(c => { c.translate(x, y); c.rotate(-.12); c.scale(.72, .72); c.fillStyle = 'rgba(40,20,70,.16)'; c.beginPath(); c.ellipse(22, 40, 46, 26, .3, 0, 7); c.fill(); const h = '#eec3a0';
      line(c, [[120, 330], [260, 900]], 214, '#1f1440'); line(c, [[120, 330], [260, 900]], 194, '#33548a'); shape(c, rr(8, 262, 214, 70, 20), '#ffffff', { lw: 9, sh: false });
      shape(c, smooth([[30, 120], [112, 92], [190, 128], [212, 220], [192, 290], [64, 292], [22, 220]]), h, { lw: 9, shW: 18 }); for (const i of [2, 1, 0]) shape(c, rr(74 + i * 40, 98 + i * 14, 44, 92 - i * 8, 21), h, { lw: 8, shW: 8 });
      shape(c, smooth([[-22, 14], [-14, -8], [8, -12], [24, 6], [50, 70], [74, 142], [58, 186], [26, 176], [0, 90]]), h, { lw: 9, shW: 12 }); shape(c, ell(-4, 4, 12, 15), '#f7dcc6', { lw: 5, sh: false }); shape(c, smooth([[34, 226], [0, 196], [-18, 160], [2, 142], [32, 164], [66, 200]]), h, { lw: 8, shW: 8 }); }); });
  // Halb, DU vorn am Loch, Mama dahinter unscharf · heran · DU sitzt · Haende auf den Knien · ratlos nach unten, dann zu ihr · Mama sieht DU an · Wind
  S(15, 'e20_flur_s', ff('k08_du_s'), k => { k.weg([0, .3]); k.hand(1.5); wind(k, .2, .16); const e = k.le(15) + .1;
    A(k, 'mama', kippe(.66, 1.95), { blick: -108, emo: 'worried', arms: 'down', look: [-.6, .5], weich: 4 });
    A(k, 'du', kippe(-.42, 1.0), { blick: [[0, -78], [e, -78], [e + .6, -40]], ...H.sitzt('du', { boden: 'knie' }), sp: { socken: 1 }, emo: 'confused', pitch: [[0, .6], [.9, .1]], look: k.t < .8 ? [.2, 1] : k.t < e ? [.2, .1] : [.8, -.5] }); });
  // DER MOMENT. Gross, Mamas Gesicht · Kamera fast still · sie atmet ein, sagt „Du.“ · — · Augen offen, gefasst, sieht DU an · danach nur ein Lidschlag · Stille
  S(16, 'e20_flur_s', { ...ff('k08_mama_s'), lead: .75 }, k => { k.weg([0, 1, 'lin']); k.sfx('raum', 0, .08, { was: 'r_sturmwind', dauer: k.d });
    A(k, 'mama', kippe(.66, 1.95), { blick: -108, emo: 'gefasst20', arms: 'down', look: [-.45, .55], pitch: .15, traenen: .3, noblink: k.t < k.le(16) + .5 ? 1 : 0 }); });
  // Gross, DUs Gesicht · Kamera fast still · nichts ringsum bewegt sich · — · erst der Blick zu ihr, dann hinunter zum Zettel, dann begreift DU: Brauen hoch, Mund geht einen Spalt auf · 2 s · Stille
  S([16, 'Du'], 'e20_flur_s', { ...ff('k08_dunah_s'), off: .62 }, k => { k.weg([0, 1, 'lin']); k.sfx('raum', 0, .08, { was: 'r_sturmwind', dauer: k.d });
    A(k, 'du', kippe(-.42, 1.0), { blick: -72, kopf: [[0, 14], [.7, 14], [1.2, 2]], ...H.sitzt('du', { boden: 'knie' }), sp: { socken: 1 }, emo: [[0, 'neutral'], [1.15, 'wach20'], [1.7, 'gefasst20']], pitch: [[.7, 0], [1.2, .5]], look: k.t < .75 ? [.75, -.45] : [.25, .9], traenen: [[1.2, 0], [2.2, .3]], noblink: 1 }); });
};
