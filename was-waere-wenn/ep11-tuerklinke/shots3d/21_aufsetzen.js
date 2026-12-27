// 21 aufsetzen: Nils' Zimmer, 17:52. DU links, Nils rechts. Erst stehend, dann Nils auf der Bettkante, am Ende beide nebeneinander auf der Kante (Gesichter fast gleich hoch).
module.exports = (S, T) => {
  const H = require('./_h')(T), Q = require('./_teil_d')(T, H), { A } = H, { P, shape, line, ell, rr, smooth, clamp } = T;
  const DU = Q.DU, NI = Q.NILS, L_ = 'e11_nils_l', F_ = n => ({ fahrt: 'e11_nils_l_' + n });
  const du = (k, o = {}) => H.du(k, 21, o.welt || DU, { zu: NI, arms: 'hut_ruecken', hold: { B: 'hut' }, ...o });
  const nils = (k, o = {}) => A(k, 'nils', o.welt || NI, { zu: DU, arms: 'down', ...o });
  const HUT = { hat: 'hut', hair: 'nilsflach', hatC: '#2b2740' }, luft = (k, n = 60) => H.strahl(k, n);
  const NEIG = -9;
  // Bettkante: Sitz z .47, Vorderkante y -.45. Ursprung = Sitzkante (dangle 'tief')
  const KN = [-2.5, -.46, .47], KD = [-1.72, -.46, .47];
  const sitzN = (k, o = {}) => A(k, 'nils', KN, { blick: 90, legs: 'sit', seat: 16, dangle: 'tief', arms: 'lap', schatten: 0, ...o, sp: { ...HUT, ...(o.sp || {}) } });
  const sitzD = (k, o = {}) => H.du(k, 21, KD, { blick: 90, legs: 'sit', seat: 16, dangle: 'tief', arms: 'stuetzen', schatten: 0, ...o });

  // 1  Uhr nah: Nils' Handgelenk, bunte Finger, 17:52. Der Sekundenzeiger tickt, der Daumen reibt am Glas · tick
  S(1, L_, { ...F_('d_nils'), lead: .24 }, k => {
    k.weg([.5, .8, 'lin']); k.hand(4); k.cam([960, 540, 1.2]); k.schaerfe(.3, 9); k.sfx('raum', 0, .4, { was: 'r_uhr' }); k.mood('keine'); k.prop('d_handgelenk', { at: [960, 560 + 40 * Math.exp(-6 * k.t), 400], h: 17, m: 52, s: 1.75, rot: [[0, -7], [k.d, -3]], schatten: 0, shadow: 0 });
  });
  // 2  Von hinten: der Hut hinter DUs Ruecken, beide Haende an der Krempe. DU wippt auf den Fersen. Nils gegenueber, freundlich, ahnungslos
  S([1, 'Du'], L_, F_('kreis'), k => {
    k.weg([.87, .8, 'lin']); k.hand(3); k.cam([[0, 930, 612, 1.16], [k.d, 940, 606, 1.13]]); Q.zimmertuer(k); nils(k, { arms: 'hipL', emo: 'smile', look: [0, .35] }); du(k, { lean: [[0, 0], [.6, 3], [1.3, -2], [1.9, 1]], emo: 'neutral' }); luft(k);
  });
  // 3  Nils: die Augen gehen an DU vorbei nach unten, bleiben an der Krempe haengen, kommen hoch. Er macht den Mund auf, laesst es
  S([1, 'Nils'], L_, F_('d_nils'), k => {
    const f = k.w('fragt'); k.weg([.2, .85, 'lin']); k.hand(2.5); nils(k, { arms: [[0, 'hipL'], [1.4, 'down']], look: [[0, 0, .3], [.15, -.45, .95], [1.2, -.45, .95], [1.4, 0, .3], [f + .3, 0, .3], [f + .5, .5, .1]], pitch: [[0, 0], [.35, .3], [1.25, .3], [1.6, 0]], emo: [[0, 'neutral'], [.5, 'curious'], [1.5, 'neutral'], [f, 'smile']], tilt: [[.3, 0], [.8, -5], [1.6, 2]] }); luft(k, 40);
  });
  // 4  Ganz nah: Finger druecken die Krempe, der Filz gibt nach · stoff
  S(2, L_, { ...F_('d_hutseite'), lead: .1 }, k => {
    k.weg([.1, 1, 'lin']); k.hand(2.5); k.mood('m_abschied'); k.sfx('stoff', .3, .6); k.sfx('stoff', .9, .5);
    du(k, { hold: { B: { p: 'hut', rot: [[0, -3], [.45, 4], [.9, -2], [1.3, 4]], y: [[0, 0], [.45, -6], [.9, 2], [1.3, -5]] } }, lean: [[0, 0], [.6, 2], [1.2, -1]] }); luft(k, 30);
  });
  // 5  DUs Gesicht. Nichts als das. 1 s
  S([2, 'bleibt'], L_, F_('d_du'), k => { k.weg([.4, .9, 'lin']); k.hand(2.5); Q.zimmertuer(k); du(k, { emo: [[0, 'sad'], [1.1, 'neutral']], look: [[0, 0, .6], [.75, 0, .6], [1.0, 0, -.35]], pitch: [[0, .22], [.8, .22], [1.15, 0]], traenen: .25 }); luft(k, 40); });
  // 6  Nils setzt sich auf die Bettkante, die Matratze gibt nach. DU geht einen Schritt nach, der Hut kommt nach vorn · Bett knarrt, Schritte
  S([2, 'hier'], L_, { ...F_('d_vomfenster'), off: .72 }, k => {
    k.weg([.0, .4, 'lin']); k.hand(3); k.sfx('diele', .25, .5); k.sfx('stoff', .5, .6); k.sfx('schritte_holz', .35, .5, { dauer: .8 }); Q.zimmertuer(k);
    H.du(k, 21, [[0, -1.7, .28], [.3, -1.7, .28], [1.0, -2.2, .24]], { blick: [[0, 200], [.3, 200], [1, 255]], legs: [[0, 'stand'], [.3, 'walk'], [1.0, 'stand']], arms: 'hut_ruecken', hold: { B: 'hut' }, emo: 'neutral' });
    A(k, 'nils', [[0, -2.3, -.1, .0], [.12, -2.3, -.1, 0], [.6, ...KN]], { blick: [[0, 40], [.5, 90]], legs: [[0, 'stand'], [.3, 'sit']], seat: 16, dangle: 'tief', arms: [[0, 'down'], [.35, 'stuetzen'], [1.1, 'lap']], emo: 'neutral', lean: [[0, 0], [.3, 10], [.75, 0]], squash: [[.55, 0], [.68, .05], [.85, 0]], look: [0, 0] }); luft(k);
  });
  // 7  Profil: DU auf Zehenspitzen, beide Haende an der Krempe, langsam. Nils haelt still, senkt den Kopf ein wenig. Der Hut sitzt, die Haende bleiben 0,8 s
  S([3, 'Zehenspitzen'], L_, { ...F_('d_bettkreis'), off: -.35 }, k => {
    const z = k.w('setzt') - .1, a = k.w('auf', 2) + .15, X = -1.7, Y = -.02; k.weg([.0, .3, 'lin']); k.hand(2); k.sfx('diele', .3, .35); k.sfx('stoff', z, .5); k.sfx('ablegen', a, .3);
    const da = k.t >= a + .3, nl = { blick: 74, legs: 'sit', seat: 16, dangle: 'tief', arms: 'lap', schatten: 0, sp: da ? HUT : k.t > z + .72 * (a - z) ? { hair: 'nilsflach' } : {}, emo: [[0, 'calm'], [a + .2, 'smile']], look: [[0, .3, 0], [z, .1, -.5], [a, .3, .1]], lean: [[z - .4, 0], [z + .4, NEIG], [a + 1, NEIG], [a + 1.5, NEIG * .5]], pitch: [[z - .3, 0], [a - .3, .2], [a + .9, .1]], squash: [[a - .02, 0], [a + .1, .025], [a + .3, 0]] };
    const f = A(k, 'nils', [KN[0], KN[1], KN[2] - .05], nl), s = f.ppm / 400, u = H.gl((k.t - z) / (a - z)), rein = H.gl((k.t - a + .15) / .42), zu = [f.head[0] - 2 * s + 65 * rein, f.head[1] - 150 * s + 33 * rein], w = [k.p3(X - .3, Y, .7).x, k.p3(X - .3, Y, .7).y], c = [H.mix(w[0], zu[0], u), H.mix(w[1], zu[1], u) - Math.sin(Math.PI * u) * 230 * s];
    if (!da) k.prop('d_hut', { at: [c[0], c[1] + 40 * s, 400 * s], s: 2, rot: -7 * rein, schatten: 0, shadow: 0 });
    H.du(k, 21, [[.25, X, Y, 0], [.7, X, Y, .09]], { zu: [[0, [-2.5, -.3]], [a + .3, [-2.5, -.3]], [a + .8, [-2.5, .12]]], legs: [[0, 'stand'], [.25, 'zehen']], arms: [[0, 'd_hutB'], [a + .5, 'd_hutR']], greif: { L: { px: [c[0] - 78 * s, c[1] + 14 * s], k: [[a + .5, 1], [a + 1, 0]] }, R: { px: [c[0] - 30 * s - 125 * H.gl((k.t - a - .4) / .4), c[1] + 4 * s] } }, emo: [[0, 'determined'], [.5, 'neutral'], [a + .2, 'touched']], look: [[0, 0, 0], [z, 0, -.4], [a + .3, 0, -.2]], pitch: [[z, 0], [z + .4, -.25]] }); luft(k);
  });
  // 8  "Passt." Zwei Finger an die Krempe, Kopf ein bisschen schief. Trocken, 0,5 s
  S(4, L_, { ...F_('d_kantenils'), lead: .22 }, k => {
    k.weg([.0, .4, 'lin']); k.hand(2.5); k.sfx('stoff', .15, .4); sitzN(k, { kopf: -26, arms: [[0, 'lap'], [.1, { L: [.12, .9, 'relax'], R: [.46, -.62, 'pinz', 0, 'front'] }]], emo: [[0, 'smile'], [.7, 'smug']], tilt: [[0, 0], [.5, 5]], look: [-.4, .1] }); luft(k, 40);
  });
  // 9  DU laesst sich neben Nils auf die Kante plumpsen, die Beine baumeln. Kamera beginnt den Bogen
  S(5, L_, { ...F_('d_kante'), lead: .62 }, k => {
    const e = k.w('ganze'); k.weg([0, .22, 'lin']); k.hand(3); k.sfx('stoff', .3, .6); k.sfx('diele', .36, .4);
    sitzN(k, { kopf: [[.2, 0], [.7, -46]], emo: 'smile', squash: [[.34, 0], [.42, -.02], [.6, 0]], look: [-.4, .2] });
    H.du(k, 21, [[0, KD[0], KD[1], KD[2] - .12], [.13, KD[0], KD[1], KD[2] + .07, 'out'], [.26, ...KD, 'fall']], { blick: 90, legs: 'sit', seat: 16, dangle: 'tief', swing: .25, schatten: 0, arms: 'stuetzen', emo: [[0, 'd_strain'], [.24, 'neutral'], [.7, 'worried']], squash: [[.25, 0], [.33, .11], [.5, -.02], [.62, 0]], kopf: [[.5, 0], [e - .2, 0], [e + .2, 44]], look: [[0, 0, .3], [e - .3, 0, .4], [e - .1, .5, -.2]] }); luft(k);
  });
  // 10  Nils: weiss er. Kein Blick rueber, nur die Mundwinkel. 1 s
  S(6, L_, { ...F_('d_kantenils'), lead: .1 }, k => { k.weg([.2, .7, 'lin']); k.hand(2.5); sitzN(k, { emo: [[0, 'neutral'], [.8, 'smug']], kopf: [[0, 0], [1.1, 0], [1.6, -34]], look: [[0, 0, .3], [1.0, -.6, .2]] }); luft(k, 40); });
  // 11  DU sieht auf die eigenen Fuesse, sie baumeln nicht mehr. Der Satz braucht zwei Anlaeufe
  S(7, L_, { ...F_('d_kantedu'), lead: .14 }, k => {
    const g = k.w('Das', 2) - .3; k.weg([.1, .8, 'lin']); k.hand(2.5); sitzD(k, { emo: [[0, 'worried'], [g, 'sad']], pitch: [[0, .3], [g, .3], [g + .5, .05]], look: [[0, 0, .85], [g, 0, .85], [g + .25, .6, -.2]], kopf: [[g + .1, 0], [g + .6, 40]], traenen: .2 }); luft(k, 40);
  });
  // 12  Beide: DU kratzt sich am Knie, sagt es zum Boden, Nils sieht jetzt herueber
  S(8, L_, { ...F_('d_kante'), lead: .3 }, k => {
    const g = k.w('gut'); k.weg([.24, .5, 'lin']); k.hand(3); sitzN(k, { kopf: -44, look: [-.3, .3], emo: [[0, 'neutral'], [g, 'd_gross'], [g + .45, 'smile']] }); sitzD(k, { swing: .22, emo: [[0, 'worried'], [g - .3, 'smile']], look: [[0, 0, .5], [g - .1, .6, -.1]], kopf: [[g - .2, 0], [g + .2, 40]] }); luft(k);
  });
  // 13  "Sagt Lena auch." Er gibt es zu, sieht an die Decke
  S(9, L_, { ...F_('d_kantenils'), lead: .1 }, k => { k.weg([.45, .95, 'lin']); k.hand(2.5); sitzN(k, { kopf: [[0, -38], [.6, -38], [1, 0]], look: [[0, -.3, .2], [.5, 0, -.7]], emo: [[0, 'smile'], [.6, 'love'], [.62, 'smug']], blush: 1 }); luft(k, 40); });
  // 14  Haende: DU haelt die Klinke hin, Nils' bunte Hand legt sich darum und schliesst DUs Finger. 0,6 s stehen
  S(10, L_, { ...F_('d_haende'), lead: .2 }, k => {
    const m = k.w('macht') - .1; k.weg([.1, .8, 'lin']); k.hand(2); k.sfx('stoff', .2, .5); k.sfx('ablegen', m + .4, .35);
    sitzD(k, { arms: { R: [.3, .4, 'grip', 0, 'front'], L: [.12, .9, 'relax'] }, hold: { R: { p: 'klinke', griff: k.t < m + .3 ? 'flach' : 'kraft' } }, greif: { R: { welt: [-2.06, -.2, .78], k: [[0, 0], [.5, 1]] } }, emo: 'neutral' });
    sitzN(k, { arms: { R: [.12, .9, 'relax'], L: [.3, .5, k.t > m + .25 ? 'kraft' : 'open', 0, 'front'] }, greif: { L: { welt: [[m - .1, -2.2, -.14, .84], [m + .35, -1.96, -.14, .79]], k: [[m - .8, 0], [m - .1, 1]] } } }); luft(k, 20);
  });
  // 15  Nils: behalt sie. Zeigt mit dem Daumen auf die andere an der Tuer
  S(11, L_, { ...F_('d_kantenils'), lead: .1 }, k => {
    const m = k.w('Meine') - .1; k.weg([.1, .75, 'lin']); k.hand(2.5); sitzN(k, { kopf: -40, look: [-.3, .2], emo: [[0, 'neutral'], [m, 'smile']], arms: [[0, 'lap'], [m, { R: [.12, .9, 'relax'], L: [1.02, -.02, 'point', 0, 'front'] }], [m + 1.0, 'lap']] }); luft(k, 40);
  });
  // 16  DU sieht auf die Klinke, dreht sie, versteht den Satz jetzt anders. 1 s danach
  S([11, 'Eine'], L_, F_('d_kantedu'), k => {
    const e = k.we ? k.le(11) : 1.6; k.weg([.35, 1, 'lin']); k.hand(2.5); sitzD(k, { arms: { R: [-.02, .26, 'grip', 0, 'front'], L: [.02, .36, 'relax', 0, 'front'] }, hold: { R: { p: 'klinke', rot: [[0, 0], [1.2, 14], [2.2, -4]] } }, emo: [[0, 'neutral'], [e - .3, 'touched']], pitch: [[0, .22], [e, .22], [e + .4, 0]], look: [[0, 0, .75], [e, 0, .75], [e + .2, .6, -.2]], kopf: [[e + .1, 0], [e + .5, 36]], traenen: .28 }); luft(k, 40);
  });
  // 17  Nils, Knie zusammen, wippt auf der Kante. DU sieht ihn gross an
  S(12, L_, { ...F_('d_kante'), lead: .16 }, k => {
    const g = k.w('Klo'); k.weg([.5, .64, 'lin']); k.hand(3); k.sfx('stoff', .3, .4); k.sfx('stoff', .9, .4);
    sitzD(k, { arms: { R: [-.02, .4, 'grip', 0, 'front'], L: [.12, .8, 'relax'] }, hold: { R: 'klinke' }, kopf: 40, emo: [[0, 'touched'], [.5, 'd_gross'], [g + .1, 'joy']], look: [.5, -.3], swing: .2 });
    sitzN(k, { kopf: [[0, 0], [.4, -30]], look: [-.3, .2], emo: [[0, 'neutral'], [.3, 'tired'], [g, 'd_strain']], squash: Array.from({ length: 16 }, (_, i) => [i * .13, i % 2 ? .02 : -.004]), lean: [[0, 0], [.6, 5]] }); luft(k);
  });
  // 18  Er trippelt aus der Tuer in den Flur, eine Hand am Hut. DU lacht auf der Bettkante, das erste Mal seit Tagen · schlurfen
  S([12, 'Klo'], L_, { ...F_('tuer'), off: .42 }, k => {
    k.weg([.3, .6, 'lin']); k.hand(3.5); k.sfx('schlurfen', 0, .9); k.sfx('lachen', .1, .7, { nr: 1 }); Q.zimmertuer(k, { auf: .9 });
    A(k, 'nils', [[0, -1.35, .35, 0], [1.0, .55, .02, 0, 'lin'], [1.5, .9, .5, 0, 'lin']], { blick: [[0, -10], [.8, -5], [1.1, 60]], legs: 'walk', arms: { L: [.12, .5, 'fist'], R: [.35, -.62, 'relax', 0, 'front'] }, sp: HUT, crouch: .14, lean: 9, emo: 'd_strain' });
    H.du(k, 21, [-2.05, -.46, .47], { blick: 90, legs: 'sit', seat: 16, dangle: 'tief', schatten: .6, arms: { R: [-.02, .4, 'grip', 0, 'front'], L: [-.05, .3, 'fist', 0, 'front'] }, hold: { R: 'klinke' }, kopf: -40, emo: 'laugh', lean: [[0, 0], [.4, 6], [.9, 1]], squash: [[0, 0], [.16, .035], [.32, 0], [.48, .035], [.64, 0], [.8, .035], [.96, 0]], swing: .3 }); luft(k);
  });
};
