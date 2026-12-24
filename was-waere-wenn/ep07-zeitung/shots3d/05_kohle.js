// Kapitel 5 - Kohle. Papa bringt seinen Lohn nach Hause, am naechsten Tag klatscht die Strasse.
// Elf Saecke: im Wohnzimmer 3+2+1 links und 3+2 rechts (SAECKE), an der Strasse 5+4+2 (STRASSE).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 5), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, col, rnd, clamp } = T;
  const SB = 1.5, reihe = (x, y, n, b, s) => { const p = []; for (let r = 0; n - r > 0; r++) for (let i = 0; i < n - r; i++) p.push([x + (i + r / 2) * b, y - r * .015, r * .262 * s]); return p; };
  const SAECKE = [...reihe(-1.8, .98, 3, .57, SB), ...reihe(.3, 1.12, 3, .57, SB).slice(0, 5)];
  const STRASSE = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [.5, 1], [1.5, 1], [2.5, 1], [3.5, 1], [1.5, 2], [2.5, 2]].map(([i, r]) => [5.06 + i * .37 + r * .01, 3.94 - i * .19 - r * .02, r * .28]); // quer zur Kamera, 5 + 4 + 2
  const sack = (k, [x, y, h], s, i, o = {}) => k.prop('e7_kohlensack', { welt: o.boden === undefined ? [x, y, 0] : [x, y, o.boden], hoch: h, s, rot: [-2, 1.5, 0, 2, -1][i % 5], schatten: h > .05 ? 0 : 1, breit: .3, ...o });
  const saecke = (k, L = SAECKE, s = SB, o = {}) => L.forEach((p, i) => sack(k, p, s, i, o));
  // Kohlenstaub sinkt
  const staub = (k, a = .5, t0 = 0) => k.draw(c => { for (let i = 0; i < 46; i++) { const u = ((k.t - t0) * (.16 + rnd(i) * .12) + rnd(i + 90)) % 1, x = rnd(i + 7) * 2000 - 40 + Math.sin(k.t * .8 + i) * 16, y = 330 + u * 720; c.globalAlpha = a * Math.sin(u * Math.PI) * (.3 + rnd(i + 3) * .5); c.fillStyle = col('#2f2c3f'); c.beginPath(); c.arc(x, y, 2.5 + rnd(i + 31) * 5, 0, 7); c.fill(); } c.globalAlpha = 1; });
  const gaehnen = u => function (c) { u = clamp(u); if (u < .03) return; const w = ((this.dreh || 0) + (this.kopf || 0)) * .62 * Math.PI / 180, X = Math.sin(w) * 128, r = 58 * u; shape(c, ell(X, 84, 40 * Math.cos(w) * (.5 + .5 * u), r), '#5a1f33', { lw: 9, sh: false }); c.save(); c.beginPath(); ell(X, 84, 40 * Math.cos(w) * (.5 + .5 * u), r)(c); c.clip(); c.fillStyle = '#e8788a'; c.beginPath(); c.ellipse(X, 84 + r * .8, 36, r * .5, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(X - 26, 84 - r - 4, 52, 16); c.restore(); };
  // Klatschen: beide Haende vor der Brust, tempo Schlaege je Sekunde
  const klatsch = (t, ph = 0, h = .36) => { const u = .5 + .5 * Math.cos((t * 3.4 + ph) * 6.283), x = -.27 + .2 * u; return { L: [x, h, 'palm', 0, 'front', undefined, .72], R: [x, h, 'palm', 0, 'front', undefined, .72] }; };
  // Zeitung flach auf dem Tisch; w = Drehung in Grad, Ecke unten rechts zeigt bei w -90 nach links vorn
  const OHR = 62;
  const flach = (k, X, Y, z, w, { ohr, ...o } = {}) => { const a = w * Math.PI / 180, p = (x, y) => k.p3(X + x * Math.cos(a) - y * Math.sin(a), Y + x * Math.sin(a) + y * Math.cos(a), z), g = .0025, M = p(0, 0), R = p(70 * g, 0), L = p(-70 * g, 0), V = p(0, -100 * g), B = p(0, 100 * g); k.draw(c => { c.save(); c.transform((R.x - L.x) / 140, (R.y - L.y) / 140, (V.x - B.x) / 200, (V.y - B.y) / 200, M.x, M.y); if (ohr > 0) { c.beginPath(); c.moveTo(-160, -220); c.lineTo(160, -220); c.lineTo(160, 100 - OHR); c.lineTo(70, 100 - OHR); c.lineTo(70 - OHR, 100); c.lineTo(70 - OHR, 220); c.lineTo(-160, 220); c.closePath(); c.clip(); }
    P.draw(c, 'e7_zeitung', { seite: 'v', schatten: 0, ...o }); c.restore();
    if (ohr > 0) { const pt = (x, y, h = 0) => [M.x + (R.x - L.x) / 140 * x + (V.x - B.x) / 200 * y, M.y + (R.y - L.y) / 140 * x + (V.y - B.y) / 200 * y - h * M.ppm], a1 = pt(70, 100 - OHR), a2 = pt(70 - OHR, 100), w = ohr * 2.35, m = [70 - OHR / 2, 100 - OHR / 2], f = Math.cos(w) * OHR / 2, tip = pt(m[0] + f, m[1] + f, Math.sin(w) * OHR * .707 * g); // Ecke klappt um die Falte a1-a2
      if (ohr > .3) { c.beginPath(); poly([a1, a2, pt(m[0] + f * .9, m[1] + f * .9)])(c); c.fillStyle = 'rgba(60,40,90,.28)'; c.fill(); } line(c, [a1, a2], 6, '#8a7f9a'); shape(c, poly([a1, a2, tip]), '#fff6dd', { lw: 7, sh: false }); } }); return p(66 * g, -94 * g); };
  // Gruene Tonne (4.6, 4.42): offener Deckel und Loch, u = 0 zu .. 1 offen
  const TONNE = { x0: 4.33, x1: 4.86, y0: 4.17, y1: 4.7, z: 1.03 };
  const loch = (k, u) => { if (u < .02) return; const q = (x, y, z) => { const p = k.p3(x, y, z); return [p.x, p.y]; }, { x0, x1, y0, y1, z } = TONNE; k.draw(c => { shape(c, poly([q(x0, y0, z), q(x1, y0, z), q(x1, y1, z), q(x0, y1, z)]), '#1c3a2c', { lw: 6, sh: false }); }, true); };
  const deckel = (k, u) => { // Unterseite mit Rand, Mulde und Rippen, vorn der Griff, unten zwei Scharniere
    if (u < .02) return; const { x0, x1, y1, z } = TONNE, a = u * 1.75, d = .62, X0 = x0 - .05, X1 = x1 + .05, q = (v, w, e = 0) => { const p = k.p3(X0 + (X1 - X0) * v, y1 - Math.cos(a) * d * w + Math.sin(a) * e, z + .02 + Math.sin(a) * d * w + Math.cos(a) * e); return [p.x, p.y]; };
    const feld = (v0, w0, v1, w1, e) => poly([q(v0, w0, e), q(v1, w0, e), q(v1, w1, e), q(v0, w1, e)]);
    k.draw(c => { for (const v of [.2, .7]) shape(c, feld(v, -.07, v + .1, .05, 0), '#2a2f3f', { lw: 5, sh: false });
      shape(c, feld(.36, .97, .64, 1.09, .03), '#2f7a3b', { lw: 6, sh: false }); shape(c, feld(0, 0, 1, 1, .06), '#357f3f', { lw: 7, sh: false }); shape(c, feld(0, 0, 1, 1, 0), '#4f9a45', { lw: 7, sh: false });
      shape(c, feld(.1, .1, .9, .9, 0), '#2f6d38', { lw: 4, sh: false }); for (const v of [.3, .5, .7]) line(c, [q(v, .18), q(v, .82)], 7, '#4a8f45'); }, true); };

  // ---------- 1 Jeden Abend ein Zettel ----------
  const KAST = [[419, 264], [476, 264], [534, 264], [592, 264], [410, 297], [471, 297], [533, 297], [595, 297]].map(p => [p[0] * 1.9048, p[1] * 1.9048]);
  P.reg('e7a_zettel5', (c, o) => { const b = 250, h = 118; shape(c, poly([[-b + 18, -h], [b - 18, -h], [b, h], [-b, h]]), '#ffd84a', { lw: 7, shW: 14 }); for (let i = 0; i < 8; i++) { const x = -176 + (i % 4) * 118, y = -46 + (i > 3 ? 66 : 0); shape(c, rr(x - 46, y - 22, 92, 46, 3), '#fffbe8', { lw: 3, ink: '#7a5a1a', sh: false }); if (o.voll) H.kritzel(c, x - 32, y + 6, 62, 13, '#2a2140', 3); } });
  Z(1, 'DR.block', k => {
    k.mood('gemuetlich'); const N = [[.1, 1.05], [1.35, 2.15]], F = .3; // [Schreiben von, bis]; danach Blatt abreissen
    N.forEach(([a, b]) => { k.sfx('zip', a, .2); k.sfx('paper', b + .02, .28); });
    const ziel = i => [1500 + i * 22, 560 + i * 26, 5 - i * 6];
    k.prop('e7a_zettel5', { at: [1484, 536, 400], s: 1.02, rot: 9, voll: 1, schatten: 0 });
    let hand = KAST[0], ab = 0; const t = k.t;
    N.forEach(([a, b], i) => { if (t < a || (N[i + 1] && t >= N[i + 1][0])) return; const u = clamp((t - a) / (b - a)) * 8, n = Math.floor(u), f = u - n; if (t < b + .02) k.draw(c => { for (let j = 0; j < Math.min(8, n + 1); j++) { c.save(); c.beginPath(); c.rect(KAST[j][0] - 42, KAST[j][1] - 30, j < n ? 90 : 84 * f + 4, 60); c.clip(); H.kritzel(c, KAST[j][0] - 32, KAST[j][1] + 7, 62, 13, '#2a2140', 3); c.restore(); } }); const q = KAST[Math.min(7, n)]; hand = [q[0] - 32 + (n > 7 ? 1 : f) * 62, q[1] + Math.sin(t * 40) * 5]; });
    N.forEach(([a, b], i) => { if (t < b + .02) return; const u = clamp((t - b - .02) / .42), e = 1 - Math.pow(1 - u, 3), [x, y, r] = ziel(i); k.prop('e7a_zettel5', { at: [958 + (x - 958) * e, 560 + (y - 560) * e - Math.sin(u * Math.PI) * 90, 400], s: 1.02, rot: r * e, voll: 1, schatten: 0 }); });
    if (t > 2.72) k.draw(c => { const u = clamp((t - 2.72) / .6) * 8; for (let j = 0; j < Math.min(8, Math.ceil(u)); j++) { c.save(); c.beginPath(); c.rect(KAST[j][0] - 42, KAST[j][1] - 30, 90 * clamp(u - j), 60); c.clip(); H.kritzel(c, KAST[j][0] - 32, KAST[j][1] + 7, 62, 13, '#2a2140', 3); c.restore(); } });
    const W = [[0, KAST[0][0] - 20, KAST[0][1]], [.1, KAST[0][0] - 20, KAST[0][1]]], pos = t < 1.05 && t >= .1 || t >= 1.35 && t < 2.15 ? hand : t < .1 ? [W[0][1], W[0][2]] : t < 1.35 ? [k.kf([[1.05, 1170], [1.2, 1240], [1.35, 766]]), k.kf([[1.05, 566], [1.2, 610], [1.35, 503]])] : t < 2.72 ? [k.kf([[2.15, 1170], [2.35, 1250], [2.72, 766]]), k.kf([[2.15, 566], [2.35, 620], [2.72, 503]])] : (() => { const u = clamp((t - 2.72) / .6) * 8, n = Math.min(7, Math.floor(u)); return [KAST[n][0] - 32 + (u - n) * 62, KAST[n][1] + Math.sin(t * 40) * 5]; })();
    // Aermel verlaengert: zweites Bild der Hand, um die Spitze des Aermelkegels 10 % groesser, Nahtlinie quer zum Arm, sonst sieht man das Aermelende im Bild. k.draw statt H.voll: die Hand macht den Zoom mit, die Mine sitzt auf der Schrift
    for (const v of [1, 0]) k.draw(c => { const q = Math.SQRT1_2, n = 950; c.save(); c.translate(pos[0], pos[1]); c.scale(.7, .7); c.beginPath(); (v ? [[n - 1, -3000], [n - 1, 3000], [4000, 3000], [4000, -3000]] : [[n, -3000], [n, 3000], [-4000, 3000], [-4000, -3000]]).forEach(([l, w], i) => c[i ? 'lineTo' : 'moveTo']((l - w) * q, (l + w) * q)); c.closePath(); c.clip(); if (v) { c.translate(-1682.6, -1895.6); c.scale(1.105, 1.105); c.translate(1682.6, 1895.6); } P.draw(c, 'e7_hand', { wer: 'du', art: 'stift' }, t); c.restore(); });
  }, { weg: .5, cam: [[0, 1010, 560, 1.12], [3.2, 1010, 560, 1.18]] });
  // ---------- 2 Zettelbild ----------
  Z([1, 'Papa'], 'DR.block', k => { H.satz(k, 1, 'Papa', 'Kohle'); }, { weg: .5, off: -.32 });

  // ---------- 3 Papa kommt mit dem ersten Sack rueckwaerts herein ----------
  const ZIEH = { L: [.12, .86, 'grip', 0, 'front', undefined, .1], R: [-.05, .56, 'grip', 0, 'front', undefined, .8] };
  Z(2, 'WO.woh2', k => {
    k.sfx('door', .1, .35); k.sfx('slide_down', .5, .1); const e = k.d + .5, x = [[0, 1.5, 1.0, 0, 'lin'], [e, -.6, .8, 0, 'lin']], px = k.kf([[0, 1.5], [e, -.6, 'lin']]);
    A(k, 'papa', x, 0, { legs: 'walk', arms: ZIEH, hold: { L: H.halt('papa', 'e7_aktentasche', { y: 6 }) }, lean: -9, emo: 'determined', noblink: k.t < .6, look: [.4, .4], kopf: 0 });
    k.prop('e7_kohlensack', { welt: [px + k.kf([[0, .57], [e, .65, 'lin']]), k.kf([[0, .98], [e, .78, 'lin']])], hoch: .02 + Math.abs(Math.sin(k.t * 7)) * .02, s: SB * 1.15, rot: -7 + Math.sin(k.t * 7) * 2, breit: .36 });
  }, { weg: [0, .4, 'lin'], off: .55 });
  // ---------- 4 Setzt ihn ab, streicht das Hemd glatt ----------
  Z([2, 'stellt'], 'WO.woh2', k => {
    k.sfx('thud', .28, .5); const h = k.kf([[0, .12], [.18, .14], [.28, 0, 'in']]);
    k.prop('e7_aktentasche', { welt: [-1.12, .55], hoch: .25, s: .95, breit: .16 });
    A(k, 'papa', [-.6, .6], -45, { arms: [[0, { L: [-.1, .56, 'grip', 0, 'front', undefined, .8], R: [-.1, .56, 'grip', 0, 'front', undefined, .8] }], [.45, { L: [-.12, .36, 'palm', 0, 'front', undefined, .4], R: [-.12, .36, 'palm', 0, 'front', undefined, .4] }], [.95, { L: [-.02, .52, 'palm', 0, 'front', undefined, .4], R: [-.02, .52, 'palm', 0, 'front', undefined, .4] }], [1.35, 'down']], emo: [[0, 'determined'], [.5, 'smug']], look: [[0, .3, .6], [.6, 0, 0]], pitch: [[0, .4], [.6, 0]] });
    k.prop('e7_kohlensack', { welt: [.02, .42], hoch: h, s: SB * 1.15, squash: 0, breit: .36 });
    staub(k, k.kf([[.28, 0], [.6, .4]]));
  }, { weg: .4, cam: [860, 610, 1.2] });
  // ---------- 5 Elf ----------
  Z(3, 'WO.woh8', k => {
    k.sfx('thud', .12, .4); k.sfx('thud', .42, .35); saecke(k); staub(k, .75); H.einblend(k, '11', k.w('Elf'), 1.15, { at: [960, 250], size: 230 });
  }, { weg: [0, .2, 'aus'] });
  P.reg('e7a_rechenblock', (c, o) => { const n = o.n || 0; shape(c, rr(-36, -50, 72, 100, 4), '#fffdf4', { lw: 6, shW: 9 }); line(c, [[-34, -44], [34, -44]], 11, '#3f7fd1'); H.tx(c, '11', 6, -20, 25, '#2a2140', { font: 'Baloo' }); if (n > .5) H.tx(c, '-5', 6, 6, 25, '#2a2140', { font: 'Baloo' }); if (n > 1) line(c, [[-18, 19], [-18 + 42 * Math.min(1, (n - 1) * 2), 19]], 4, '#2a2140'); if (n > 1.9) H.tx(c, '6', 6, 32, 25, '#2a2140', { font: 'Baloo' }); }); // n 0 nur 11, 1 mit -5, 2 mit Ergebnis
  // ---------- 6 Mama rechnet ----------
  const mama = (k, { n = 0, ...o } = {}) => A(k, 'mama', [.5, .78], 208, { arms: { L: [-.1, .42, 'grip', 0, 'front', undefined, .7], R: [.2, .34, 'grip', 0, 'front', undefined, .72] }, hold: { L: H.halt('mama', 'e7a_rechenblock', { n, y: -68, rot: -4, s: 1.25 }), R: H.halt('mama', 'e7_bleistift', { s: 1.15, rot: -28, x: -46, y: 16 }) }, ...o });
  Z(4, 'WO.woh4', k => { saecke(k); mama(k, { emo: 'neutral', look: [[0, 0, .9], [k.w('brutto') - .15, 0, .9], [k.w('brutto'), .2, 0]], pitch: [[0, .45], [k.w('brutto') - .1, .45], [k.w('brutto') + .2, 0]] }); }, { weg: [0, .5, 'lin'] });
  // ---------- 7 Netto ----------
  const russ = function (c) { for (const [a, b, u, v, w] of [[-66, 44, 44, 26, .4], [58, 58, 40, 24, -.4], [18, -58, 62, 26, .1], [-92, -20, 22, 30, .2], [0, 100, 34, 14, 0], [84, -8, 22, 26, -.3]]) { c.beginPath(); c.ellipse(a, b, u, v, w, 0, 7); c.fillStyle = 'rgba(34,30,48,.5)'; c.fill(); } };
  const papak = (k, o = {}) => A(k, 'papak', [-.13, .62], -62, { arms: 'hips', emo: 'smug', noblink: true, overHead: russ, ...o });
  Z(5, 'WO.woh2', k => { saecke(k); papak(k); staub(k, .4); }, { weg: .55, cam: [1000, 470, 1.2] });
  // ---------- 8 Fuenf fuers Finanzamt ----------
  Z([5, 'Fünf'], 'WO.woh4', k => {
    const n = k.w('Finanzamt'); k.sfx('swish', .5, .22); saecke(k);
    mama(k, { n: k.kf([[.3, 0], [.5, 1, 'lin'], [.75, 1], [1.05, 2, 'lin']]), emo: [[0, 'neutral'], [n + .25, 'smug']], look: [[0, 0, .9], [n, 0, .9], [n + .12, .2, 0]], noblink: k.t > n, pitch: [[0, .45], [n, .45], [n + .3, 0], [n + .48, .4], [n + .72, 0]], arms: { L: [-.1, .42, 'grip', 0, 'front', undefined, .7], R: [k.kf([[.4, .2], [.52, .27], [.8, .05]]), .36, 'grip', 0, 'front', undefined, .72] } });
  }, { weg: 1, cam: [930, 512, 1.1] });

  // ---------- 9 Freitag, neben der Tonne ----------
  Z(6, 'ST.t_tonne', k => {
    k.sfx('chirp', .3, .3); k.prop('e7_rad', { welt: [2.75, 4.42, .14], blick: 0, staender: 1 });
    H.jule(k, [3.72, 4.2], -60, { emo: [[0, 'tired'], [.55, 'sleep'], [2.2, 'tired']], overHead: gaehnen(k.kf([[.6, 0], [1.05, 1], [1.7, 1], [2.05, 0]])), noblink: true, pitch: [[.5, 0], [1.1, -.5], [2.2, 0]], extra: { tasche: 1 }, arms: 'down' });
    saecke(k, STRASSE, 1.07, { boden: .14 });
  }, { weg: [.1, .45, 'lin'] });
  // ---------- 10 Fruehstueck ----------
  Z(7, 'KU.e2k1', k => { H.uhr(k, [1.95, 2.42, 2.48], 7, 15, .155, { art: 'wand' });
    k.sfx('sip', .25, .25); H.sitz(k, 'du14', H.PL.KU.DU, { arms: H.HALTEN('L', .4, .6), hold: { L: H.halt('du14', 'e7_tasse') }, look: [.2, .3] });
    H.liest(k, 'papa', H.PL.KU.PAPA.welt, 226, { seite: 'v', ecke: 1, sitz: .46, kopf: -28, tief: .24, look: [0, .5] });
  }, { weg: [.2, .6, 'lin'] });
  // ---------- 11 Berichtigung ----------
  H.bild([7, 'nicht'], k => { H.berichtigung(k, 'Kohle', 'Applaus', { was: 'e7a_rueck', ecke: .42, t0: k.w('Applaus') - .55, welle: false }); }, { grund: 'holz' });
  // ---------- 12 Papa haelt die Seite gegen das Licht ----------
  Z(8, 'KU.e2k4', k => { k.draw(c => { c.beginPath(); poly([[1188, 757], [1207, 760], [1207, 819], [1188, 815]])(c); c.fillStyle = col('#ce7134'); c.fill(); }, true); /* schwarzer Schlitz im Stuhl der Kulisse */ H.welle(k, .02, { rueck: 1 });
    H.sitz(k, 'papa', H.PL.KU.PAPA, { blick: 200, arms: { R: [.18, .8, 'relax', 0, 'front', undefined, .5], L: [.95, -.1, 'grip', 0, 'front', undefined, .3] }, hold: { L: { ...H.halt('papa', 'e7_zeitung', { s: 1.3, seite: 'h', ecke: 1, y: -60, rot: 4 }), under: true } }, look: [-.8, -.5], pitch: -.4, kopf: -6 });
  }, { weg: .5, off: .5 });
  // ---------- 13 DU streicht die Ecke glatt, ohne hinzusehen ----------
  Z([8, 'sparen'], 'KU.e2k5', k => {
    k.sfx('swish', .3, .22); const g = k.kf([[.3, 1], [.75, 0, 'lin']]), r = () => H.sitz(k, 'du14', H.PL.KU.DU, { blick: -14, tiefe: -.6, look: [.5, 0], emo: 'neutral', arms: { L: [.05, .82, 'relax', 0, 'front', undefined, .2], R: [.02, k.kf([[0, .62], [.3, .62], [.75, .57]]), 'point', 0, 'front', undefined, k.kf([[0, .7], [.3, .7], [.75, 1]])] } });
    flach(k, 1.9, .5, .775, -58, { ohr: g, ecke: 0, glatt: 1 - g }); r();
  }, { weg: .5 });

  // ---------- 14 Papa bringt den Muell raus ----------
  const PA = [3.5, 3.95];
  Z(9, 'ST.t_tonne', k => {
    const w = k.w('raus') - .1, u = k.kf([[.15, 0], [.5, 1], [k.d, 1]]); k.sfx('creak', .2, .15); k.sfx('thud', w + .1, .4); loch(k, u); deckel(k, u);
    const f = clamp((k.t - (w - .35)) / .42), fl = f > 0;
    const r = A(k, 'papa', PA, 14, { schlag: .12, emo: 'neutral', arms: [[0, H.HALTEN('L', .62, .6)], [w - .55, { R: [.2, .85, 'relax'], L: [.1, .1, 'grip', 0, 'front', undefined, .8] }], [w, { R: [.2, .85, 'relax'], L: [.1, .3, 'open', 0, 'front', undefined, .85] }]], look: [.4, .3] });
    k.draw(c => { const a = r.handL, z = k.p3(4.6, 4.42, 1.0), g = r.ppm / 400, x = fl ? a[0] + (z.x - a[0]) * f : a[0], y0 = a[1] + 120 * g, y = fl ? y0 + (z.y + 130 * g - y0) * f - Math.sin(f * Math.PI) * 230 : y0, v = k.p3(TONNE.x0, TONNE.y0, TONNE.z), h = k.p3(TONNE.x1, TONNE.y0, TONNE.z); if (f >= 1) return; c.save(); if (f > .5) { c.beginPath(); c.moveTo(-200, -200); c.lineTo(2200, -200); c.lineTo(2200, h.y); c.lineTo(h.x, h.y); c.lineTo(v.x, v.y); c.lineTo(-200, v.y); c.closePath(); c.clip(); } c.translate(x, y); c.scale(g, g); P.draw(c, 'e7_muellbeutel', {}); c.restore(); });
  }, { weg: [.3, .7, 'lin'] });
  // ---------- 15 Die ganze Strasse klatscht ----------
  Z([9, 'ganze'], 'ST.t_tot', k => {
    k.mood('kapelle'); k.sfx('applause', .1, .5);
    const cl = o => (i, n, p) => ({ zu: PA, arms: klatsch(k.t, i * .29), emo: 'happy' });
    H.leute(k, 5, 7, { x: [-8.5, 1.8], y: [3.5, 4.2], je: cl() });
    A(k, 'papa', PA, -120, { emo: 'neutral', arms: 'down' });
    H.kranz(k, [.5, 1.5, 0], 25, { arms: klatsch(k.t, .4), emo: 'happy', noblink: false });
    H.leute(k, 11, 8, { x: [-3.35, 3.0], y: [-4.4, -3.4], je: cl() });
  }, { weg: [0, .7, 'lin'] });
  // ---------- 16 Er verbeugt sich ----------
  Z([9, 'verbeugt'], 'ST.t_tonne', k => {
    k.sfx('applause', 0, .35); const b = k.kf([[.12, 0], [.55, 1], [k.d, 1]]), u = 1 - b * .8; loch(k, u); deckel(k, u);
    A(k, 'papa', PA, -30, { schlag: .12, emo: 'proud', lean: b * 30, pitch: b * .5, look: [0, .5], arms: { L: [-.16, .44, 'palm', 0, 'front', undefined, .22], R: [.3, .85, 'relax', 0, 'back'] } });
  }, { weg: .5 });
  // ---------- 17 Mama. Eine Person klatscht, hoert auf. ----------
  Z(10, 'ST.t_tonne', k => {
    const s = k.w('raus') + .25; k.sfx('applause', 0, .1);
    A(k, 'm4', [7.2, 4.2], 190, { emo: [[0, 'smile'], [s, 'awkward']], arms: [[0, klatsch(Math.min(k.t, s), 0)], [s, 'down']] });
    A(k, 'papa', PA, [[0, -30], [.5, -30], [1.3, -8]], { emo: [[0, 'proud'], [1, 'neutral']], arms: 'down' });
    const m = A(k, 'mama', [5.15, 3.8], 200, { emo: 'deadpan', noblink: k.t > k.w('zwölf'), arms: H.BEIDE(.62, .6) }); k.draw(c => { const x = (m.handL[0] + m.handR[0]) / 2, y = Math.max(m.handL[1], m.handR[1]), g = m.ppm / 400; c.save(); c.translate(x, y + 92 * g); c.scale(g, g); P.draw(c, 'e7_stapel', { art: 'schnur' }); c.restore(); });
  }, { weg: .5 });
};
