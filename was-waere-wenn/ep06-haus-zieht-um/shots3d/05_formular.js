// Kapitel 5 - Formular. Dienstag 9:40, Schule. DU links, Frau Stoll rechts; in der Pause Tuer zum Schulflur, die Kinder ziehen von links nach rechts.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, rr, ell, smooth, col, rnd, hand } = T, SK = '#eebb92', GR = '#58b368';

  // ---------- Requisiten ----------
  P.reg('e6a_form_stapel', (c, o) => { // Klemmbrett mit einem Packen gleicher Formulare
    shape(c, rr(-76, -104, 152, 212, 10), '#a8703c', { lw: 8, shW: 18 });
    for (const [x, y, r] of [[9, 10, .07], [-7, 6, -.05], [0, 2, 0]]) { c.save(); c.translate(x, y); c.rotate(r); c.scale(.62, .62); P.draw(c, 'e6_formular', {}, 0); c.restore(); }
    shape(c, rr(-32, -120, 64, 28, 7), '#aeb6c6', { lw: 6, sh: false }); });
  P.reg('e6a_form_gross', (c, o) => { // Verspaetungsformular gross, vier Spalten; zeile: 0..1 Stiftspitze
    shape(c, rr(-268, -226, 536, 460, 20), '#a8703c', { lw: 10, shW: 30 }); shape(c, rr(-230, -190, 460, 380, 8), '#fffdf6', { lw: 9, shW: 26 }); shape(c, rr(-80, -246, 160, 62, 14), '#aeb6c6', { lw: 9, shW: 10 }); H.tx(c, 'GRUND', 0, -142, 60);
    line(c, [[-200, -110], [200, -110]], 5);
    ['BUS', 'WECKER', 'HUND', 'ZAHN'].forEach((w, i) => { const y = -66 + i * 66; shape(c, rr(-196, y - 22, 44, 44, 5), '#ffffff', { lw: 6, sh: false }); H.tx(c, w, -126, y + 2, 46, undefined, undefined, 'left'); });
    c.save(); c.translate(70, -66 + (o.zeile || 0) * 198); c.rotate(.75); c.scale(2, 2); c.translate(0, -46); P.draw(c, 'e6_kuli', {}, 0); c.restore(); c.save(); c.translate(112, -118 + (o.zeile || 0) * 198); line(c, [[26, 14], [300, 190]], 84); line(c, [[26, 14], [300, 190]], 64, '#8f2f4a'); hand(c, 'grip', 0, 0, 2.2, 1, 1.9, '#efc4a2'); c.restore(); });
  P.reg('e6a_form_blatt', (c, o) => { P.draw(c, 'e6_formular', {}, 0); if (o.griff) { c.translate(26, 98); c.rotate(-.5); shape(c, rr(-20, -13, 58, 27, 13), '#efc4a2', { lw: 6, sh: false }); } });
  P.reg('e6a_form_uhr', c => { c.scale(.93, 1.02); shape(c, ell(0, 0, 80), '#fffdf6', { lw: 1, sh: false }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, [[Math.sin(a) * 64, Math.cos(a) * 64], [Math.sin(a) * 73, Math.cos(a) * 73]], 5); } for (const [g, l, b] of [[290, 40, 11], [240, 60, 8]]) { const a = g * Math.PI / 180; line(c, [[0, 0], [Math.sin(a) * l, -Math.cos(a) * l]], b); } shape(c, ell(0, 0, 7), '#e2453a', { lw: 3, sh: false }); }); // 9:40 ueber der gebauten Wanduhr
  P.reg('e6a_form_brot', (c, o) => { // Pausenbrot (Mitte), biss: 1
    const w = q => { q.moveTo(-52, 22); q.quadraticCurveTo(-60, -40, -22, -38); if (o.biss > 1) { q.lineTo(-24, -36); q.quadraticCurveTo(-26, -16, -8, -14); q.quadraticCurveTo(-6, 4, 14, 0); q.quadraticCurveTo(20, 14, 40, 12); } else if (o.biss) { q.lineTo(2, -36); q.quadraticCurveTo(4, -14, 24, -16); q.quadraticCurveTo(26, 2, 50, 0); } else { q.lineTo(24, -38); q.quadraticCurveTo(60, -38, 52, 4); } q.lineTo(52, 22); q.closePath(); };
    c.save(); c.translate(6, 10); shape(c, w, '#c98a4a', { lw: 7, sh: false }); c.restore(); if (o.biss > 1) line(c, [[-50, 26], [44, 28]], 15, '#8fd06a'); else line(c, [[-50, 26], [56, 28]], 15, '#8fd06a'); line(c, [[-48, 18], [52, 18]], 11, '#ffd23e'); shape(c, w, '#f3d3a0', { lw: 7, shW: 12 }); });
  P.reg('e6a_form_faust', (c, o) => { // Mattis Arm von unten, gruener Aermel, Faust; Ursprung Boden, y = Hoehe der Faust in Einheiten
    const y = -(o.y || 660), x = o.x || 0; line(c, [[-6, -330], [x * .5, (y - 330) / 2], [x, y + 56]], 96); line(c, [[-6, -330], [x * .5, (y - 330) / 2], [x, y + 56]], 76, GR); for (const q of [130, 190]) line(c, [[x - 30, y + q], [x + 6, y + q + 12]], 6, '#3f9450'); line(c, [[x - 32, y + 58], [x + 32, y + 58]], 30); line(c, [[x - 32, y + 58], [x + 32, y + 58]], 15, '#8fdc9a');
    hand(c, 'fist', x, y, Math.PI, 1, 1.75, SK); });

  // ---------- Klasse ----------
  const ST = [1.02, 2.5], NAH = [.6, 2.5], DUO = [-.45, 2.4];
  const ABL = [-5, -44], BRETT = { L: [.02, .4, 'grip', 0, 'front', undefined, .75], R: [.1, .62, 'grip', 0, 'front', undefined, .6] };
  const brett = o => ({ L: { p: 'e6a_form_stapel', y: -44, rot: -6, s: 1.05, under: true, ...o } });
  const stoll = (k, o = {}) => A(k, 'stoll', o.wo || ST, undefined, { dreh: o.wo ? -42 : -58, emo: 'deadpan', arms: BRETT, hold: brett(), look: [-.1, .7], pitch: .35, ...o });
  const redet = (k, n = 'STOLL') => Math.min(.34, .5 * H.stimme(k, n));
  const wanduhr = (k, w, h, s, dx = 0, dy = 0) => k.prop('e6a_form_uhr', { welt: w, hoch: h, s, dx, dy, schatten: 0, unten: .4, tiefe: -.8 });
  // vordere Reihe von hinten: sitzt, Kopf zum Pult gedreht
  const vorn = (k, L) => L.forEach(([n, d, s, kopf]) => H.sitzt(k, n, H.vor(k, d, s), undefined, { dreh: 180, kopf, z: .46, schatten: 0, phase: s }));

  // 1 Totale: 9:40, DU steht da, Klasse guckt
  Z(1, 'klasse_n1', k => {
    H.uhr(k, '9:40', .1); k.sfx('thud', .15, .4); wanduhr(k, [2.62, 3.42], 2.72, .96, -9, 6);
    A(k, 'du13sw', DUO, undefined, { dreh: 72, kopf: [[0, 0], [1.0, 0], [1.5, -34]], arms: 'down', emo: 'neutral' });
    stoll(k); vorn(k, [['k4', 2.1, -1.0, 24], ['k9', 2.0, 1.3, -18]]);
  }, { mood: 'gemuetlich' });
  // 2 Formular aus dem Klemmbrett, darunter noch eins, darunter noch eins
  Z([1, 'Frau'], 'klasse_e2t2', k => {
    const P0 = { ...BRETT, R: [.02, .72, 'grip', 0, 'front', undefined, .72] }, P1 = { ...BRETT, R: [.95, .3, 'grip', 0, 'front', undefined, .45] };
    k.sfx('paper', .5, .5);
    const f = stoll(k, { wo: NAH, arms: [[0, P0], [.5, P0], [1.05, P1]], look: [-.1, .7], kopf: [[.75, 0], [1.35, 16]], noblink: true });
    // oberstes Blatt: liegt zuerst genau auf dem Packen, die Hand zieht es in 16 Bildern heraus
    const u = k.p01(.5, 1.05), e = f.ppm / 400, L0 = [f.handL[0] + ABL[0] * e, f.handL[1] + ABL[1] * e], R0 = [f.handR[0] - 12 * e, f.handR[1] - 62 * e], m = (i) => L0[i] + (R0[i] - L0[i]) * u;
    k.prop('e6a_form_blatt', { at: [m(0), m(1), f.ppm], s: .651, rot: -6 + 14 * u, griff: u > 0, schatten: 0, shadow: 0 });
  });
  // 3 Kugelschreiber im Anschlag, schaut nicht auf
  const STIFT = { ...BRETT, R: [.42, .2, 'grip', 0, 'front', undefined, .7] };
  Z(2, 'klasse_e2t2', k => {
    k.sfx('click', .12, .5);
    stoll(k, { wo: NAH, talk: redet(k), arms: STIFT, hold: { ...brett(), R: { p: 'e6_kuli', s: 1.25, y: -14, rot: 24 } }, look: [-.45, 1], pitch: .55, noblink: true });
  }, { cam: [1160, 500, 1.2], weg: .5 });
  // 4 DU sagt es wie eine Busverspaetung, Jule dahinter
  Z(3, 'klasse_n3', k => {
    wanduhr(k, [-2.1, 3.42], 2.32, 1.0, 3, -18);
    H.sitzt(k, 'jule', [.42, .66], undefined, { dreh: 8, kopf: [[0, -28], [.7, -28], [1.2, -52]], noblink: true });
    H.sitzt(k, 'k7', [-.42, .66], undefined, { dreh: 20, kopf: 10 });
    A(k, 'du13sw', H.vor(k, 1.6, -.58), undefined, { dreh: 34, kopf: 6, emo: 'neutral', talk: redet(k, 'DU'), look: [.5, -.1], arms: 'down' });
  }, { weg: .5 });
  // 5 Stift sucht die Spalte
  Z(4, 'klasse_e2t2', k => {
    k.sfx('paper', .1, .3);
    H.gross(k, 'e6a_form_gross', { s: 2.3, rot: -3, y: 575, grund: '#e2b06a', zeile: [[0, 0], [.55, 1], [.7, 1], [1.1, .02], [1.6, .7]] });
  }, { weg: .5 });
  // 6 Sie hebt zum ersten Mal den Kopf. DU ueberlegt wirklich
  Z(5, 'klasse_n1', k => {
    A(k, 'du13sw', DUO, undefined, { dreh: 72, emo: 'neutral', kopf: [[0, -8], [.85, -8], [1.25, -36]], look: k.t < .95 ? [.2, 0] : [.1, -.7], noblink: true });
    wanduhr(k, [2.62, 3.42], 2.72, .96, -11, 8); stoll(k, { talk: redet(k), pitch: [[0, .55], [.12, .55], [.42, 0]], look: k.t < .2 ? [-.3, 1] : [-.1, 0], hold: { ...brett(), R: { p: 'e6_kuli', s: 1.25, y: -14, rot: 24 } }, arms: STIFT, noblink: true });
  }, { cam: [1120, 520, 1.2], weg: .5 });

  // ---------- Pause ----------
  const V = .26, BA = { L: [.18, .93, 'relax'], R: [-.05, .34, 'grip', 0, 'front', undefined, .7] }, BR = (biss, s = 1.15) => ({ R: { p: 'e6a_form_brot', s, y: -16, biss } });
  // Strom: drei Reihen echter Kinder schieben sich im Flur nach vorn (-y). EINE Zeitachse fuer 7, 8 und 11: zeit = s seit Zeile 6, in 11 steht sie dort, wo 8 aufhoert. Mattis Arm steckt zwischen zwei Kindern der vorderen Reihe.
  const F0 = 1.52 + V * 3.37, faustY = z => F0 - V * z;
  const REIHEN = [[5.5, ['k4', 'k11', 'k18', 'k2', 'k21', 'k6', 'k13'], .72, -2.6], [5.05, ['k1', 'k14', 'k5', 'k20', 'k9', 'k16'], .84, -2.25], [4.5, ['k12', 'k7', 'k3', 'k10', 'k22', 'k15'], .95, -2.56]];
  const strom = (k, zeit, hub) => REIHEN.forEach(([x, namen, ab, von], r) => {
    if (hub) { if (r === 2) { k.prop('e6a_form_faust', { welt: [4.75, faustY(zeit + k.t)], y: hub, schatten: 0, weit: .8, gross: 3 }); k.prop('e6_ranzen', { welt: [4.56, faustY(zeit + k.t) - .13], hoch: .5, s: 1.05, f: '#ffb03a', schatten: 0 }); } }
    namen.forEach((n, i) => { const y0 = F0 + von + i * ab, y = y0 - V * (zeit + k.t); if (y < -.9 || y > 3.2) return;
      A(k, n + 'r', [[0, [x, y0 - V * zeit]], [k.d + .5, [x, y0 - V * (zeit + k.d + .5)], 'lin']], -90, { legs: 'walk', arms: 'walk', phase: i * 1.3 + r, emo: ['happy', 'neutral', 'smile'][(i + r) % 3], talk: 0, kopf: ((i * 2 + r) % 3 - 1) * 20 }); }); });
  const ZUG = t => [[0, 420], [.4, 745, 'out'], [t, 745], [t + .16, 650], [t + .42, 745], [t + .58, 650], [t + .84, 745]];
  const BE = { L: [.18, .93, 'relax'], R: [-.31, -.27, 'grip', 0, 'front', undefined, .62] };
  const PL = -.96, PR = 1.02, D = 1.95;
  const vorne = (k, o = {}, j = {}) => { A(k, 'jule', H.vor(k, D, PR), undefined, { dreh: -132, kopf: 20, arms: BA, hold: BR(0), ...j }); A(k, 'du13sw', H.vor(k, D, PL), undefined, { dreh: 138, kopf: -20, arms: { R: [.18, .93, 'relax'], L: [.22, .4, 'grip', 0, 'front', undefined, .66] }, hold: { L: BR(1).R }, ...o }); };
  // 7 Offene Tuer, Strom
  Z(6, 'e6_klasse_a_tuer', k => { k.sfx('bell', 0, .5); k.sfx('laugh', .5, .3); strom(k, 0); vorne(k); });
  // 8 Naeher: die Faust
  Z([6, 'Von'], 'e6_klasse_a_tuer', k => { strom(k, 3.37, ZUG(.85)); vorne(k); }, { cam: [1050, 520, 1.2], weg: .5 });
  // 9 DU sieht sie, hoert auf zu kauen
  const DW = [1.9, .1], JW = [1.36, .74];
  const zwei = (k, o, j) => { A(k, 'jule', JW, undefined, { dreh: -8, kopf: 0, look: [.4, 0], noblink: true, arms: BA, hold: BR(0), ...j }); A(k, 'du13sw', DW, undefined, { dreh: 24, kopf: 6, look: [.5, 0], arms: BA, hold: BR(1), ...o }); };
  Z([6, 'zieht'], 'e6_klasse_a_du', k => { k.sfx('munch', 0, .3); zwei(k, { talk: k.t < .45 ? .12 + .12 * Math.sin(k.t * 22) : 0, noblink: true }); });
  // 10 Moep. Mund kaum offen, Blick zur Seite
  Z(7, 'e6_klasse_a_du', k => { zwei(k, { emo: 'deadpan', talk: .35 * H.stimme(k, 'DU'), look: [-.8, .1], noblink: true }, { look: [.6, .1] }); }, { cam: [1085, 500, 1.2] });
  // 11 Die Faust geht zufrieden runter und schwimmt davon
  Z(8, 'e6_klasse_a_tuer', k => { strom(k, 5.48, [[0, 745], [.9, 745], [1.7, 400]]); vorne(k); });
  // 12 Jule sieht DU an, DU beisst ab
  Z([8, 'hören'], 'e6_klasse_a_du', k => { k.sfx('munch', .64, .4); zwei(k, { emo: 'deadpan', arms: [[0, BA], [.01, BA], [.34, BE], [.74, BE], [1.14, BA]], hold: BR(k.t < .66 ? 1 : 2), talk: k.kf([[0, 0], [.3, 0], [.44, .5], [.58, .5], [.66, 0]]), pitch: k.t > .75 ? .07 + .07 * Math.sin((k.t - .75) * 13) : 0, noblink: true }, { dreh: -30, kopf: -24, look: [-.8, 0], emo: 'deadpan', noblink: true }); });
};
