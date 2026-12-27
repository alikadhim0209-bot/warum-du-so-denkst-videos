// 20 klo: Nils' Zimmer, Sonntag kurz vor sechs. DU links, Nils rechts, dieselbe Achse in jedem Gegenschuss. DU tropft noch, in der linken Hand hinter dem Ruecken der Hut (kommt in 21 dran), in der rechten die Klinke.
// Rueckblenden: Nils von innen an seiner Tuer (nilsa, T-Shirt), waermerer Ton, harter Schnitt.
module.exports = (S, T) => {
  const H = require('./_h')(T), Q = require('./_teil_d')(T, H), { A } = H, { P, rnd, clamp } = T;
  const DU = Q.DU, NI = Q.NILS, L_ = 'e11_nils_l', F_ = n => ({ fahrt: 'e11_nils_l_' + n }), R_ = (n, o) => ({ fahrt: 'e11_nils_a_' + n, ...H.rueck, ...o }), RT = (n, o) => ({ ...R_(n, o), fahrt: 'e11_nils_t_' + n });
  const hut = { R: [-.25, .72, 'grip', 0, 'back'] }, KL = { L: [.12, .34, 'grip', 0, 'front'], ...hut }, TIEF = { L: [.2, .78, 'grip', 0, 'front'], ...hut };
  const du = (k, o = {}) => H.du(k, 20, o.welt || DU, { zu: NI, arms: KL, hold: { L: 'klinke', R: { p: 'hut', s: .95, x: 70 } }, ...o });
  const nils = (k, o = {}) => A(k, 'nils', o.welt || NI, { zu: DU, arms: 'down', ...o });
  const du2 = (k, o = {}) => du(k, { arms: 'hut_ruecken', hold: { B: 'hut' }, ...o });
  const luft = (k, n = 60) => H.strahl(k, n);

  // 1  Koerper: beide stehen, DU lehnt sich vor · Haende: DU Klinke vor der Brust, Hut hinten; Nils eine Hand in der Huefte · Gesicht: DU echt verwundert, Nils sieht freundlich herunter · neu: Nils' Antwort · Tropfen, Stoff · Sonnenbahn mit Staub, Holzmaserung
  S(1, L_, { ...F_('kreis'), lead: .16 }, k => {
    k.weg([.5, .68, 'lin']); k.hand(3.5); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('raum', 0, .4, { was: 'r_wohnung' }); k.mood('m_warm2'); k.sfx('tropfen', .5, .5); k.sfx('tropfen', 1.5, .4);
    Q.zimmertuer(k); nils(k, { arms: 'hipL', emo: [[0, 'neutral'], [1.3, 'smile']], tilt: [[0, 0], [1.2, 4]] });
    du(k, { emo: [[0, 'confused'], [1, 'curious']], lean: [[0, 0], [.5, 5], [2, 3]], tilt: [[0, 0], [.7, -5]] }); luft(k); Q.tropft(k, DU);
  });
  // 2  Nils allein, trocken. Daumen ueber DU hinweg nach hinten · Blick zum Schild, dann zurueck
  S(2, L_, { ...F_('d_nils'), lead: .2 }, k => {
    k.weg([.1, .3, 'lin']); k.hand(3); k.sfx('stoff', .1, .5);
    nils(k, { arms: [[0, 'down'], [.12, { L: [.12, .9, 'relax'], R: [.75, -.12, 'point', 0, 'front'] }]], greif: { R: { welt: [-1.5, .3, 1.16], k: [[.12, 0], [.45, 1]] } }, emo: [[0, 'neutral'], [.3, 'deadpan']], look: [[0, 0, .3], [.2, .2, -.1], [.8, 0, .3]] }); luft(k, 30);
  });
  // 3  Ueber Nils' Schulter: das Schild an der offenen Tuer. DU dreht erst die Augen, dann den Kopf hin, dann langsam zurueck
  S([2, 'dran'], L_, { ...F_('uebernils'), off: .12 }, k => {
    k.weg([.3, .6, 'lin']); k.hand(3); Q.zimmertuer(k);
    du(k, { welt: [-1.12, .48], kopf: [[0, 0], [.16, 0], [.5, 88], [.95, 88]], look: [[0, 0, 0], [.1, .9, -.4], [.5, .2, -.5]], emo: [[0, 'neutral'], [.4, 'worried']] });
    nils(k, { welt: [-2.0, -.3], arms: { L: [.12, .9, 'relax'], R: [.8, -.02, 'point', 0, 'front'] }, weich: 2 }); luft(k); Q.tropft(k, DU, 2);
  });
  // 4  Erklaerung mit dem Finger: 'eine' auf DUs Klinke, 'andere' auf die eigene an der Tuer · Klinke hebt sich, beide sehen auf dieselbe Stelle · neu nach 2 s: der Finger wandert
  S(3, L_, F_('kreis'), k => {
    const a = k.w('eine') - .12, b = k.w('andere') - .3; k.weg([.56, .72, 'lin']); k.hand(3.5); k.sfx('stoff', a, .5); k.sfx('stoff', b, .4); Q.zimmertuer(k);
    nils(k, { lean: [[0, 0], [a, 0], [a + .4, 7], [b, 6], [b + .4, 1]], arms: [[0, 'down'], [a, { L: [.12, .9, 'relax'], R: [.72, .52, 'point', 0, 'front'] }], [b, { L: [.12, .9, 'relax'], R: [.92, -.02, 'point', 0, 'front'] }]], emo: [[0, 'neutral'], [b, 'smile']], look: [[0, 0, .3], [a, 0, .8], [b, 0, 0], [b + .9, 0, .4]] });
    du(k, { arms: [[0, KL], [a + .1, { L: [.2, .16, 'grip', 0, 'front'], ...hut }]], look: [[0, 0, -.4], [a + .1, 0, .7], [b + .2, -.7, 0], [b + .7, 0, 0]], kopf: [[b + .2, 0], [b + .65, -55]], emo: [[0, 'curious'], [b + .4, 'think']] }); luft(k); Q.tropft(k, DU, 2);
  });
  // 5  DU nah: sieht auf die Klinke, zur Tuer, wieder auf die Klinke, nickt. Nicht ganz verstanden
  S([3, 'Wo'], L_, F_('d_du'), k => {
    const m = k.w('meine'); k.weg([.05, .5, 'lin']); k.hand(3); Q.zimmertuer(k);
    du(k, { look: [[0, 0, .75], [.5, 0, .75], [.62, -.8, 0], [m + .5, -.8, 0], [m + .7, 0, -.2]], kopf: [[0, 0], [.6, 0], [1.0, -60], [m + .6, -60], [m + 1.0, 0]], pitch: [[0, .45], [.5, .45], [.9, 0], [m + .9, 0], [m + 1.1, .3], [m + 1.3, -.05], [m + 1.5, .25], [m + 1.7, 0]], emo: [[0, 'think'], [m + .7, 'surprised'], [m + 1.05, 'think']] }); luft(k, 40); Q.tropft(k, DU, 2);
  });
  // 6  Nils nah: verlagert das Gewicht von einem Bein aufs andere, Ringe unter den Augen · Haende in den Hosentaschen-Hoehe · die Frage kommt ganz sachlich
  S(4, L_, F_('d_nilst'), k => {
    const w = k.w('Klo'); k.weg([.2, .75, 'lin']); k.hand(3);
    nils(k, { arms: [[0, 'hips'], [w - .25, { L: [.42, .5, 'palm', 0, 'front'], R: [.42, .5, 'palm', 0, 'front'] }]], emo: [[0, 'smile'], [k.w('wie'), 'tired'], [w - .1, 'deadpan']], tilt: [[0, 0], [1.2, 5], [w, -4]], lean: [[0, 0], [w - .1, 5], [w + .4, 2]], look: [[0, 0, .3], [1.1, .4, -.5], [1.9, 0, .3]] }); luft(k, 40);
  });
  // Rueckblende: Nils reisst von innen auf. Knie zusammen, Hand schon an der Klinke; dahinter liegt, wo DU gerade steckt
  const auf = (k, hinter, o = {}) => { const t0 = o.t0 || .25; k.hand(4); const t = Q.zimmertuer(k, { blick: 180, oeffnet: 'aussen', anschlag: 'rechts', schild: undefined, klinke: 1, klinke2: 0, lauf: T.oeffnen(t0, .6, { von: .5, bis: .82, klinke: false }), hinter, mitbringsel: o.mit }); t.hand = k.p3(...t.blatt(.78, .98)); return t; };
  // 7  Dienstag: Tuer auf, Wueste. Sand weht ihm auf die Hausschuhe. Er sieht hinunter, dann hinaus, die Knie gehen enger zusammen · tuer_auf, Sand, Wind
  S(5, L_, { ...RT('tuer'), lead: .14 }, k => {
    k.weg([.1, .5, 'lin']); k.sfx('raum', 0, .4, { was: 'r_wueste' }); k.sfx('schlurfen', 0, .5); const t = auf(k, 'e11_wueste_t_links', { mit: 'sand' });
    A(k, 'nilsa', [-1.24, -.5], { talk: false, sp: { haende: 0 }, zu: [.1, .1], kopf: 30, legs: 'stand', arms: [[0, 'd_klopfL'], [1.05, 'down']], klopfen: {}, abstand: 0, greif: { L: { px: [t.hand.x, t.hand.y], k: [[0, 1], [.85, 1], [1.15, 0]] } }, emo: [[0, 'd_strain'], [.8, 'surprised'], [1.35, 'deadpan']], crouch: [[0, .1], [1.1, .1], [1.4, .16]], lean: [[0, 6], [.7, -4], [1.2, 0]], look: [[0, 0, .3], [.8, 0, 0], [1.2, 0, .9]] });
    H.staub(k, [-1.6, .2], [-.6, .8], [.1, 1.6], 40, { farbe: '#ffe0a0', wind: -.7 });
  });
  // 8  Mittwoch: dieselbe Tuer, dieselbe Haltung, jetzt mit Klopapier unterm Arm: Baumarkt. Er zaehlt die Bohrmaschinen, sieht auf die Rolle
  S([5, 'Mittwoch'], L_, RT('tuer'), k => {
    const w = k.w('Mit') - .1; k.weg([.45, .85, 'lin']); k.sfx('raum', 0, .4, { was: 'r_baumarkt' }); const t = auf(k, 'e11_baumarkt_a_gegen', { t0: .12 });
    A(k, 'nilsa', [-1.24, -.5], { talk: false, sp: { haende: 1 }, zu: [.1, .1], arms: [[0, { R: [.2, .5, 'grip', 0, 'front'], L: [.5, .3, 'grip', 0, 'front'] }], [.9, { R: [.2, .5, 'grip', 0, 'front'], L: [.12, .9, 'relax'] }], [w, { R: [.36, .08, 'grip', 0, 'front'], L: [.12, .9, 'relax'] }]], greif: { L: { px: [t.hand.x, t.hand.y], k: [[0, 1], [.72, 1], [1.0, 0]] } }, hold: { R: 'klopapier' }, kopf: [[.7, 24], [1.0, 52], [1.4, 52], [1.75, 10], [w - .05, 10], [w + .25, 40]], emo: [[0, 'd_strain'], [.6, 'surprised'], [1.3, 'deadpan'], [w, 'annoyed']], look: [[w - .05, 0, 0], [w + .1, .3, .3]], crouch: [[0, .1], [1, .1], [w, .02]], lean: [[0, 6], [.6, -4], [1.1, 1]] });
  });
  // 9  Bis zum Knie im Meer: Nils neben der gruenen Tuer, die er gerade aufgestellt hat, Hosenbeine nass, ein Hausschuh schwimmt davon. Er sieht ihm nach
  S([5, 'Dann'], 'e11_strand_t', { fahrt: 'e11_strand_t_gruen', ...H.rueck }, k => {
    k.weg([.05, .4, 'lin']); k.hand(4); k.sfx('raum', 0, .5, { was: 'r_meer' }); k.sfx('waten', .1, .6); k.sfx('welle', .9, .5);
    k.tuer({ welt: [1.2, -14, -.8], blick: 90, wasser: .45, farbe: 'gruen', nass: 1, klinke: 1 });
    Q.imWasser(k, -.35, [-.2, -13.1], () => A(k, 'nilsa', [-.2, -13.1, -.84], { talk: false, sp: { haende: 2 }, blick: [[0, 100], [.7, 78], [1.5, 48]], arms: [[0, { L: [.5, .3, 'open', 0, 'front'], R: [.5, .3, 'open', 0, 'front'] }], [1.1, 'down']], emo: [[0, 'surprised'], [.9, 'tired'], [1.5, 'deadpan']], look: [[0, 0, .9], [.8, 0, .6]], schatten: 0 }));
    const x = .62 + .24 * k.t, y = -13.0 - .1 * k.t; k.prop('d_schlappen', { welt: [x, y, -.35 + Math.sin(k.wt * 2.6) * .012], rot: Math.sin(k.wt * 2.1) * 7, schatten: 0, s: 1.15 }); k.fx('spritzwasser', { welt: [-.2, -13.1, -.35], L: [.12], s: .8 });
  });
  // 10  Zurueck am Zimmer: Tuer zu, die Klinke an der Wand klappert. Nils' Schultern fallen, er sieht zur Decke, dreht sich zum Holz um · klinke_ruettelt, dumpfe Stoesse
  S(6, L_, { ...R_('spalt'), lead: .1 }, k => {
    const w = k.w('wackelt') - .15; k.weg([0, .3, 'lin']); k.hand(3.5); k.sfx('raum', 0, .4, { was: 'r_wohnung' }); Q.zimmertuer(k, { lauf: T.ruetteln(w, 1.7) });
    A(k, 'nilsa', [-1.06, -.54], { talk: false, sp: { haende: 3 }, blick: [[0, 118], [w + .9, 118], [w + 1.5, 165]], kopf: [[0, 0], [w, 0], [w + .3, -24]], arms: [[0, 'down'], [w + .55, 'down'], [w + .95, { L: [.3, .5, 'open', 0, 'front'], R: [.3, .5, 'open', 0, 'front'] }]], emo: [[0, 'neutral'], [w + .1, 'annoyed'], [w + .6, 'tired']], look: [[0, 0, .2], [w, 0, .8], [w + .55, 0, -.9]], pitch: [[w + .4, 0], [w + .7, -.4], [w + 1, 0]], squash: [[w + .5, 0], [w + .8, .05], [w + 1.1, 0]], lean: [[0, 0], [w + .8, -3]] });
  });
  // 11  Wieder jetzt: Nils macht DU nach, ruettelt mit beiden Faeusten in der Luft, voellig ernst
  S([6, 'und', 2], L_, F_('d_nilsf'), k => {
    const r = k.w('rüttelst') - .25; k.weg([.5, .8, 'lin']); k.hand(3); k.sfx('stoff', r, .7); k.sfx('stoff', r + .35, .6);
    nils(k, { arms: [[0, 'down'], [.35, { L: [.16, -.04, 'fist', 0, 'front'], R: [.16, -.04, 'fist', 0, 'front'] }]], ruetteln: [[r - .1, 0], [r + .1, .9], [r + .8, .9], [r + 1, 0]], emo: [[0, 'deadpan'], [r, 'd_strain'], [r + .85, 'deadpan']], look: [[0, 0, .3]] }); luft(k, 40);
  });
  // 12  DU ganz leise. Der Arm mit der Klinke sinkt. Kamera kommt von der Seite, beide im Bild; Nils hoert zu, sein Laecheln geht weg
  S(7, L_, { ...F_('kreis'), lead: .14 }, k => {
    const g = k.w('gebaut'); k.weg([.72, .95, 'lin']); k.hand(3); Q.zimmertuer(k); nils(k, { arms: 'down', emo: [[0, 'deadpan'], [1, 'neutral'], [g, 'worried']], look: [[0, 0, .3], [g, .2, .5]] });
    du(k, { arms: [[0, KL], [.7, TIEF], [1.7, { L: [.02, .72, 'grip', 0, 'mid'], ...hut }]], hold: [[0, { L: 'klinke', R: { p: 'hut', s: .95, x: 70 } }], [2.05, { R: { p: 'hut', s: .95, x: 70 } }]], emo: [[0, 'surprised'], [.5, 'worried']], look: [[0, 0, -.3], [.6, 0, .6], [g - .5, 0, -.4]], lean: [[0, 0], [1.2, 3]] }); luft(k);
  });
  // 13  Nils zuckt mit den Schultern, sieht weg, als waere es nichts
  S(8, L_, { ...F_('d_nils'), lead: .12 }, k => {
    const m = k.w('zur'); k.weg([.7, .95, 'lin']); k.hand(2.5); k.sfx('stoff', .2, .5);
    nils(k, { arms: [[0, 'down'], [.1, 'shrug'], [m + .35, 'down']], emo: [[0, 'neutral'], [m, 'neutral']], kopf: [[0, 0], [m, 0], [m + .45, -34]], look: [[0, 0, .3], [m - .1, 0, .3], [m + .05, -.9, .1]] }); luft(k, 40);
  });
  // 14  0,9 s nur DU. Dann der Satz, der weh tut. Langsam heran, die Augen werden groesser, der Mund bleibt klein
  S([8, 'Schule'], L_, { ...F_('d_du'), off: .52 }, k => {
    const e = k.l(9); k.weg([.35, .95, 'lin']); k.hand(2.5); Q.zimmertuer(k);
    du2(k, { emo: [[0, 'touched'], [e - .1, 'worried'], [k.w('Zimmer'), 'confused']], look: [[0, .1, -.35], [e - .35, 0, .3], [e, 0, -.35]], pitch: [[0, 0], [e - .4, .15], [e, 0]], tilt: [[0, 0], [e + .6, -5]] }); luft(k, 40); Q.tropft(k, DU, 2);
  });
  // 15  Nils ehrlich empoert, zieht den Kopf zurueck. 0,6 s stehen
  S(10, L_, { ...F_('ueberdu'), lead: .12 }, k => {
    k.weg([.1, .5, 'lin']); k.hand(3); nils(k, { arms: [[0, 'down'], [.12, { L: [.5, .3, 'open', 0, 'front'], R: [.5, .3, 'open', 0, 'front'] }], [1.35, 'down']], emo: [[0, 'neutral'], [.1, 'shocked'], [1.15, 'deadpan']], lean: [[0, 0], [.3, -6], [1.3, -2]], look: [0, .3] }); du2(k, { welt: [-1.2, -.4], weich: 3, emo: 'neutral' }); luft(k);
  });
  // 16  Rueckblende: die rote Tuer steht fertig mitten im Zimmer. Nils wischt mit dem Aermel den letzten Staub ab, tritt zurueck, stolz. Dann klappert hinten die Klinke
  S(11, L_, { ...RT('tot'), lead: .1 }, k => {
    const g = k.w('Gesellenstück'); k.weg([.1, .4, 'lin']); k.hand(3.5); k.sfx('stoff', .3, .6); k.sfx('stoff', .7, .5); k.sfx('klinke_ruettelt', g + .2, .6, { dist: 3 });
    k.tuer({ welt: [-2.42, -.02, 0], blick: 58, farbe: 'rot', nass: .5, klinke: 1 });
    A(k, 'nilsa', [-3.05, .62], { talk: false, sp: { haende: 1 }, zu: [[0, [-2.4, .1]], [g + .25, [-2.4, .1]], [g + .65, [-.4, 1.4]]], arms: [[0, { R: [.12, .9, 'relax'], L: [.6, .1, 'palm', 0, 'front'] }], [.35, { R: [.12, .9, 'relax'], L: [.66, .28, 'palm', 0, 'front'] }], [.75, { R: [.12, .9, 'relax'], L: [.6, 0, 'palm', 0, 'front'] }], [1.1, 'hips']], emo: [[0, 'neutral'], [1, 'proud'], [g + .4, 'worried']], lean: [[0, 5], [1.1, -3]] });
  });
  // 17  Nils, trocken: fuer die Pruefung. Ein Finger hebt sich
  S([11, 'Für'], L_, F_('d_nilsf'), k => {
    k.weg([.3, .55, 'lin']); k.hand(3); nils(k, { arms: [[0, 'down'], [.1, { L: [.12, .9, 'relax'], R: [.42, .02, 'thumb', 0, 'front'] }]], emo: [[0, 'neutral'], [.6, 'deadpan']], look: [0, .3] }); luft(k, 40);
  });
  // 18  DU schuldbewusst, sieht auf den gelben Streifen am eigenen Aermel, dann hoch
  S(12, L_, { ...F_('d_du'), lead: .1 }, k => {
    k.weg([.55, .85, 'lin']); k.hand(3); Q.zimmertuer(k); du2(k, { look: [[0, 0, .8], [.45, 0, .8], [.6, 0, -.35]], pitch: [[0, .35], [.45, .35], [.7, 0]], emo: [[0, 'worried'], [.6, 'worried']] }); luft(k, 40);
  });
  // 19  Zweiter Finger. Kein Vorwurf, nur Buchhaltung
  S(13, L_, { ...F_('ueberdu'), lead: .1 }, k => {
    const z = k.w('zweites') - .12; k.weg([.45, .85, 'lin']); k.hand(3); nils(k, { arms: [[0, { L: [.12, .9, 'relax'], R: [.42, .02, 'thumb', 0, 'front'] }], [z, { L: [.12, .9, 'relax'], R: [.42, -.14, 'peace', 0, 'front'] }]], emo: [[0, 'neutral'], [z + .5, 'deadpan'], [k.le(13) + .1, 'smug']], look: [0, .3] }); du2(k, { welt: [-1.2, -.4], weich: 3, pitch: [[k.le(13), 0], [k.le(13) + .4, .3]] }); luft(k);
  });
  // 20  beide seitlich, DU traut sich kaum
  S(14, L_, { ...F_('kreis'), lead: .1 }, k => {
    k.weg([.95, .84, 'lin']); k.hand(3); Q.zimmertuer(k); nils(k, { arms: [[0, { L: [.12, .9, 'relax'], R: [.3, .4, 'peace', 0, 'front'] }], [.4, 'hipL']], emo: 'neutral', look: [0, .3] }); du2(k, { emo: [[0, 'worried'], [.6, 'worried']], lean: [[0, 0], [.4, 4]] }); luft(k);
  });
  // 21  Rueckblende: drei Pruefer mit dicken Muetzen stehen aufgereiht in Nils' Zimmer und sehen sich hoeflich um, Nils hebt die Hand: bin gleich fertig · Schnee an den Schultern, Klemmbretter
  S(15, L_, { ...R_('tot'), lead: .08 }, k => {
    k.weg([.2, .6, 'lin']); k.hand(3.5); k.sfx('raeuspern', .75, .5); const w = [-3.3, -2.52, -1.78];
    ['pruef1', 'pruef2', 'pruef3'].forEach((n, i) => A(k, n, [w[i], [.55, .5, .3][i]], { blick: 62 - i * 6, kopf: [[.2 + i * .15, 0], [.6 + i * .15, i % 2 ? 40 : -38], [1.3, i % 2 ? 30 : -20]], arms: { R: [.02, .62, 'platte', 0, 'front'], L: [.1, .9, 'relax'] }, hold: { R: 'klemmbrett' }, emo: ['neutral', 'curious', 'deadpan'][i], look: [[0, 0, 0], [.5, i % 2 ? .6 : -.6, -.3]] }));
    H.staub(k, [-3.4, -1.4], [-.2, .6], [.3, 1.9], 26, { farbe: '#ffffff', r: .008 });
  });
  // 22  DU: alles haengt an diesem Wort
  S(16, L_, { ...F_('d_du'), lead: .1 }, k => { k.weg([.8, 1, 'lin']); k.hand(2.5); Q.zimmertuer(k); du2(k, { emo: 'worried', noblink: true, lean: [[0, 0], [.5, 5]], look: [0, -.35] }); luft(k, 40); });
  // 23  Rueckblende: der Stempel kommt herunter. Pock.
  S(17, L_, { ...R_('tot'), lead: .1 }, k => { k.weg([.6, .75, 'lin']); k.hand(3); const t0 = k.w('Bestanden') + .06; k.sfx('klopfen', t0, .8, { halbton: -4, dauer: .3 }); k.shake(t0, .2, 9); k.cam([960, 540, 1.15]); k.prop('d_protokoll', { at: [960, 520, 400], t0, s: 1.36, rot: -3, schatten: 0, shadow: 0 }); });
  // 24  Nils: stolz, dann die Einschraenkung mit wackelnder Hand. 0,7 s stehen
  S([17, 'Klemmt'], L_, F_('d_nilst'), k => {
    k.weg([.55, .85, 'lin']); k.hand(3); nils(k, { arms: [[0, 'down'], [.1, { L: [.12, .9, 'relax'], R: [.5, -.08, 'flat', 0, 'front'] }], [1.05, 'down']], emo: [[0, 'proud'], [.55, 'smug']], tilt: [[0, 0], [.4, 6], [.7, -2], [1, 4]], look: [0, .3] }); luft(k, 40);
  });
  // 25  DU: und heute? Nils' Laecheln bleibt stehen. Kamera zieht um beide
  S(18, L_, { ...F_('kreis'), lead: .12 }, k => {
    const h = k.w('heute'); k.weg([.84, .62, 'lin']); k.hand(3.5); Q.zimmertuer(k); nils(k, { arms: 'down', emo: [[0, 'smug'], [h, 'neutral']], look: [[0, 0, .3], [h + .3, .7, .1]] }); du2(k, { emo: [[0, 'smile'], [k.w('warum'), 'curious'], [h, 'confused']] }); luft(k);
  });
  // 26  Totale zur Tuerwand: das Holzregal ist leer, zwei Latten, helle Stellen an der Wand. Nils zeigt mit offener Hand hin
  S(19, L_, { ...F_('tuer'), lead: .1 }, k => {
    k.weg([.1, .55, 'lin']); k.hand(3.5); Q.zimmertuer(k); du2(k, { kopf: [[.35, 0], [.8, -62], [1.4, -62]], emo: 'neutral' });
    nils(k, { welt: [-1.98, -.2], kopf: [[.05, 0], [.45, 66], [1.25, 66], [1.6, 30]], arms: [[0, 'hipL'], [.1, { L: [.9, -.35, 'palm', 0, 'front'], R: [.12, .9, 'relax'] }], [1.35, 'down']], emo: [[0, 'neutral'], [.9, 'tired']] }); luft(k);
  });
  // 27  Zum ersten Mal sieht er DU lange an. Hocke halb, Haende auf den Knien, damit die Gesichter naeher sind
  S(20, L_, { ...F_('ueberdu'), lead: .12 }, k => {
    const e = k.w('Einmal'); k.weg([.2, 1, 'sanft']); k.hand(2.5); nils(k, { arms: 'down', emo: [[0, 'neutral'], [e, 'smile']], look: [0, .35], lean: [[0, 0], [e + .3, 6]], tilt: [[0, 0], [e + .3, 5]] }); du2(k, { welt: [-1.2, -.4], weich: 3 }); luft(k);
  });
  // 28  DU: die Angst von eben, ganz nah
  S(21, L_, { ...F_('d_du'), lead: .1 }, k => {
    k.weg([.55, 1, 'lin']); k.hand(2.5); Q.zimmertuer(k); du2(k, { emo: [[0, 'worried'], [k.w('nicht'), 'sad']], look: [[0, 0, .35], [.4, 0, -.35]], traenen: .22 }); luft(k, 40);
  });
  // 29  Nils, klar, sofort. Kein Zoegern, Blick fest
  S(22, L_, { ...F_('d_nils'), lead: .08 }, k => {
    k.weg([.4, .7, 'lin']); k.hand(2.5); nils(k, { arms: 'down', emo: [[0, 'neutral'], [1.75, 'neutral']], look: [[0, 0, .35], [1.8, 0, .35], [1.95, .6, .4]] }); luft(k, 40);
  });
  // 30  Kleiner: er sieht auf seine bunten Finger und reibt an einem Fleck. 0,8 s stehen
  S(23, L_, { ...F_('d_nils'), lead: .3 }, k => {
    const e = k.le(23), r = Math.sin(k.t * 9) * (k.t > .3 ? .035 : 0); k.weg([.7, 1, 'sanft']); k.hand(2); k.cam([[0, 960, 520, 1.06], [k.d, 960, 510, 1.13]]); k.sfx('stoff', .4, .35); k.sfx('stoff', 1.2, .3);
    nils(k, { arms: { L: [-.1, .04, 'open', 0, 'front'], R: [-.06 + r, 0 + r, 'pinz', 0, 'front'] }, emo: [[0, 'neutral'], [e + .1, 'smile']], pitch: [[0, 0], [.3, .7], [e + .3, .7], [e + .7, .05]], look: [[0, .4, .4], [.2, -.2, 1], [e + .3, -.2, 1], [e + .5, 0, .3]] }); luft(k, 40);
  });
};
