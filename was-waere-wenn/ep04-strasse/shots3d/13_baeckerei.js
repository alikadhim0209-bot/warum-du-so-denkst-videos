// Kapitel 13, Version 2 – Baeckerei: vierzehn Kuchen, und DU sagt zum ersten Mal "Nein danke."
// Kulissen: sets/e4c_baeckerei.py (a innen mit Extrabrett, b vor dem Laden), sets/e4c_nachricht.py (Strasse, Z8). Fahrten in sets/fahrten/ gleichen Namens.
module.exports = (S, { P, EASE, rnd, kf, clamp, shape, line, rr, ell, poly, smooth, col, shade, INK, hand, Look }) => {
  // Figuren (Namen aus cast.js; KUNDIN und KUNDE sind Statisten)
  const KUNDIN = 'n4t', KUNDE = 'n2t', A = 'e4c_baeckerei_a', B = 'e4c_baeckerei_b', N = 'e4c_nachricht_a', F = id => ({ fahrt: 'e4c_baeckerei_' + id }), FN = id => ({ fahrt: 'e4c_nachricht_' + id });
  const D = [-.35, .75], M = [.82, 1.28], K1 = [-1.42, 1.1], TISCH = [-2.85, 1.35], K2 = [-3.34, 1.32]; // DU, Frau Marquardt, Kundin, Stehtisch, Kunde am Stehtisch

  // ---------- Requisiten (400 Einheiten = 1 m) ----------
  P.reg('baeckerei_streusel', c => { // Stueck Streuselkuchen von der Seite
    shape(c, poly([[-46, -6], [46, -6], [46, 34], [-46, 34]]), '#e9b661', { shW: 14, lw: 8 });
    for (let i = 0; i < 9; i++) shape(c, ell(-42 + i * 10.5, -10 - (i % 3) * 5, 10, 9), ['#f6d48c', '#fbe3ac', '#eec06c'][i % 3], { lw: 5, sh: false });
  });
  P.reg('baeckerei_zange', (c, o) => { // Kuchenzange, Griff im Ursprung, zeigt nach oben; o.auf 0..1, o.stueck = Streuselkuchen dazwischen
    const a = 10 + 26 * (o.auf === undefined ? .8 : o.auf); if (o.stueck) { c.save(); c.translate(0, -172); c.rotate(-(o.rot || 0) * Math.PI / 180); P.draw(c, 'baeckerei_streusel'); c.restore(); }
    for (const d of [-1, 1]) { const p = [[0, 34], [d * a * .55, -50], [d * a, -120], [d * a * .92, -176]]; for (const [w, f] of [[25, INK], [12, d < 0 ? '#cfd8e6' : '#eef3fa']]) { c.beginPath(); smooth(p, false)(c); c.strokeStyle = col(f); c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } shape(c, ell(d * a * .92, -184, 15, 24, d * .15), '#dfe6f1', { lw: 7, sh: false }); }
    shape(c, ell(0, 34, 15, 13), '#e8504a', { lw: 7, sh: false });
  });
  P.reg('baeckerei_croissant', c => { shape(c, k => { k.moveTo(-62, 22); k.quadraticCurveTo(-54, -44, 0, -46); k.quadraticCurveTo(54, -44, 62, 22); k.quadraticCurveTo(34, -4, 0, -4); k.quadraticCurveTo(-34, -4, -62, 22); k.closePath(); }, '#e09a40', { shW: 14, lw: 8 }); for (const x of [-34, -12, 12, 34]) line(c, [[x, -40 + Math.abs(x) * .4], [x * .8, -6]], 5, '#a85a20'); });
  P.reg('baeckerei_handy', c => { shape(c, rr(-21, -44, 42, 88, 9), '#3b3f55', { lw: 7, shW: 8 }); shape(c, rr(-14, -34, 28, 62, 4), '#9fe0ff', { lw: 0.1, sh: false }); });
  P.reg('baeckerei_kanne', c => { shape(c, poly([[-34, -50], [34, -50], [42, 46], [-42, 46]]), '#dfe6f1', { lw: 8, shW: 16 }); line(c, [[40, -34], [72, -24], [66, 30], [40, 34]], 17); line(c, [[40, -34], [72, -24], [66, 30], [40, 34]], 6, '#3b3f55'); shape(c, poly([[-34, -50], [-64, -40], [-36, -20]]), '#dfe6f1', { lw: 7, sh: false }); shape(c, rr(-30, -64, 60, 16, 6), '#3b3f55', { lw: 6, sh: false }); });
  P.reg('baeckerei_teller', c => { shape(c, ell(0, 36, 78, 15), '#ffffff', { lw: 8, shW: 8 }); P.draw(c, 'baeckerei_streusel'); });
  P.reg('baeckerei_kruemel', c => { shape(c, ell(0, 0, 11, 8), '#f6d48c', { lw: 5, sh: false }); });
  P.reg('baeckerei_deckel', c => { shape(c, rr(-104, -14, 208, 28, 12), '#33476e', { lw: 9, shW: 10 }); shape(c, rr(-30, -28, 60, 16, 7), '#33476e', { lw: 8, sh: false }); });

  // ---------- Haende in der Bauchtasche ----------
  const TASCHE = { L: [-.2, .66, 'relax', 0, 'front', undefined, .34], R: [-.2, .66, 'relax', 0, 'front', undefined, .34] };
  const tasche = k => (c, i) => { const w = i.dreh || 0; if (Math.abs(w) > 100) return; const f = k.E.cast.du14.top || '#1f9d8f', W = i.B.tw * .56, h = i.B.th, x = a => i.hip[0] + Math.sin((w + a) * Math.PI / 180) * W, y = v => i.hip[1] - h * v; shape(c, poly([[x(-30), y(.46)], [x(30), y(.46)], [x(58), y(.2)], [x(58), y(.03)], [x(-58), y(.03)], [x(-58), y(.2)]]), shade(f, -.05), { shW: 14, lw: 8 }); };
  const du = (k, o = {}) => k.actor('du14', { welt: D, ruhig: true, emo: 'neutral', arms: TASCHE, ...(o.arms === undefined ? { front: tasche(k) } : {}), ...o });
  const frau = (k, o = {}) => k.actor('marquardt', { welt: M, zu: D, ruhig: true, emo: 'happy', arms: 'down', ...o });
  const kundin = (k, o = {}) => k.actor(KUNDIN, { welt: K1, blick: 8, ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const kunde = (k, o = {}) => k.actor(KUNDE, { welt: K2, blick: -20, ruhig: true, emo: 'neutral', arms: 'down', ...o });
  // Zange in ihrer Hand, zeigt zu DU
  const HIN = { L: [.12, .9, 'relax'], R: [-.05, -.1, 'grip', 0, 'front', undefined, .92] }, LEER = { L: [.12, .9, 'relax'], R: [-.05, -.1, 'open', 0, 'front', undefined, .92] };
  const ZANGE = { R: { p: 'baeckerei_zange', rot: -84, s: 1.15, stueck: 1, auf: 1 } };
  // Arm der Verkaeuferin von rechts ins Bild (Bildschirm): x, y = Hand, s = Groesse, auf = Hand oeffnet sich
  const arm = (k, x, y, s, o = {}) => k.draw(c => { const m = k.E.cast.marquardt, f = m.sleeve || m.top || '#f2a0b8'; if (o.zange !== false) { c.save(); c.translate(x + (o.zx || 0), y + (o.zy || 0)); c.scale(s, s); c.rotate(((o.zr || 0) - 84) * Math.PI / 180); P.draw(c, 'baeckerei_zange', { stueck: 1, auf: 1, rot: -84 + (o.zr || 0) }); c.restore(); }
    line(c, [[x + 46 * s, y + 4 * s], [x + 420 * s, y + 90 * s], [x + 900 * s, y + 260 * s]], 98 * s); line(c, [[x + 46 * s, y + 4 * s], [x + 420 * s, y + 90 * s], [x + 900 * s, y + 260 * s]], 84 * s, f); shape(c, rr(x + 20 * s, y - 44 * s, 34 * s, 94 * s, 12 * s), shade(f, -.12), { lw: 8 * s, sh: false }); hand(c, o.hand || 'grip', x + 4 * s, y, Math.PI, -1, s * 1.35, m.skin); }, true);
  const still = { noblink: true, noidle: true };

  // ================= Vor dem Schaufenster =================
  const SP = 2.2, spiegel = (k, x, y, blick, o = {}) => du(k, { welt: [x, 2 * SP - y], blick: Array.isArray(blick) ? blick.map(b => [b[0], -b[1], ...b.slice(2)]) : -blick, alpha: .5, schatten: 0, tiefe: -(SP - y) + .12 - .35, weich: 1.2, ...o });
  // 1 DU schlurft am Schaufenster vorbei und bleibt an sich selbst haengen
  S(1, B, F('scheibe'), k => {
    const a = .95; k.trans('fade', .25); k.mood('neugierig'); k.weg([0, .8, 'lin']); k.schaerfe(5, 3); k.sfx('ding', .1, .3);
    k.actor('marquardt', { welt: [1.0, 3.0], blick: -100, ruhig: true, emo: 'happy', arms: 'down' });
    const w = [[0, -1.75, 1.0], [a, -.8, 1.3, 'lin']], bl = [[0, 4], [a - .1, 4], [a + .3, 40]], x = k.kf(w.map(q => [q[0], q[1], ...q.slice(3)])), y = k.kf(w.map(q => [q[0], q[2], ...q.slice(3)]));
    spiegel(k, x, y, bl, { legs: [[0, 'walk'], [a, 'stand']], alpha: .4 }); du(k, { welt: w, blick: bl, legs: [[0, 'walk'], [a, 'stand']], look: [[0, 0, .3], [a - .1, 0, .3], [a + .1, .3, 0]] });
  });
  // 2 Sein Spiegelbild in der Scheibe. Dahinter winkt Frau Marquardt, sehr herzlich.
  S([1, 'auf'], B, F('spiegel'), k => {
    const z = k.w('peinlich') - .15; k.weg([0, 1, 'lin']); k.schaerfe(3.6, 4); k.sfx('tick', .35, .3);
    k.actor('marquardt', { welt: [.62, 3.02], blick: -112, ruhig: true, emo: 'joy', arms: [[0, 'down'], [.3, 'wave']] });
    spiegel(k, -.55, 1.38, 82, { alpha: .8, emo: [[0, 'neutral'], [.75, 'awkward'], [z + .1, 'deadpan']], look: [[0, 0, 0], [.5, 0, 0], [.7, .8, 0], [z - .2, .8, 0], [z, 0, 0]], arms: [[0, 'scratch'], [.75, 'down'], [z, 'face']], noblink: k.t > z });
  });

  // ================= Im Laden =================
  const kaffee = (k, ueber) => { // Kanne giesst in die Tasse auf dem Stehtisch; ueber 0..1 = laeuft ueber
    const p = k.p3(TISCH[0] + .14, TISCH[1] - .2, 1.055), s = p.ppm / 400; k.prop('cup', { welt: [TISCH[0] + .14, TISCH[1] - .2], hoch: 1.09, s: .8, schatten: 0, dick: .3 }); if (ueber) k.draw(c => { c.save(); c.translate(p.x, p.y); c.scale(s, s); line(c, [[2, -136], [0, -40]], 13, '#5a2e16'); c.save(); c.translate(70, -166); c.rotate(-.87); c.scale(.9, .9); P.draw(c, 'baeckerei_kanne'); c.restore(); shape(c, ell(6, 14, 30 + 62 * ueber, 8 + 9 * ueber), '#6b3a1c', { lw: 5, sh: false }); if (ueber > .55) line(c, [[-20, 20], [-22, 40 + 150 * (ueber - .55)]], 10, '#6b3a1c'); c.restore(); }, true); };
  // 3 Totale
  S(2, A, F('tot'), k => {
    k.weg([0, .7, 'lin']); k.schaerfe(5, 2.5); k.sfx('ding', 0, .7); k.mood('gemuetlich');
    frau(k, { emo: 'happy', arms: [[0, 'down'], [.35, 'wave']] }); 
    du(k, { welt: [[0, -2.05, -.1], [1.3, -1.2, .5, 'lin']], blick: 34, legs: 'walk' });
  });
  // 4 Vierzehn Kuchen
  S([2, 'vierzehn'], A, F('kuchen'), k => { k.weg([0, 1, 'sanft']); for (let i = 0; i < 7; i++) k.sfx('tick', .1 + i * k.d / 7.4, .28); });
  // 5 Kundin haette gern eins. Nein.
  S([2, 'Die'], A, F('zwei'), k => {
    const f = .45; k.weg([0, .35, 'lin']); k.schaerfe(4.6, 3); k.sfx('swish', f, .4);
    kundin(k, { welt: [-.7, .85], blick: 4, emo: [[0, 'smile'], [f + .35, 'awkward']], look: [.2, -.2], arms: [[0, 'pointN'], [f + .45, 'down']] });
    frau(k, { zu: [-.7, .85], emo: [[0, 'smile'], [f, 'deadpan']], arms: [[0, 'down'], [f, { R: [.12, .9, 'relax'], L: [.1, -.5, 'pointup', 0, 'front', undefined, .95] }]], rot: 0, noblink: k.t > f });
  });
  // 6 "Fuer wen sind die eigentlich alle?"
  S(3, A, { ...F('du'), off: -.12 }, k => { const e = k.w('eigentlich'); k.weg([0, .5, 'lin']); k.schaerfe(2.7, 4); du(k, { blick: 24, kopf: [[0, 14], [e - .2, 14], [e + .35, -22]], look: [[0, .5, -.3], [e, .3, 0]], emo: [[0, 'curious'], [e, 'think']] }); });
  // 7 "Fuer dich, Schatz."
  S(4, A, F('frau'), k => { k.weg([0, .6, 'lin']); k.schaerfe(3, 3.5); frau(k, { kopf: 18, emo: 'happy', tilt: [[0, 0], [.6, 6]], arms: [[0, 'down'], [.15, { R: [.12, .9, 'relax'], L: [.1, -.25, 'open', 0, 'front', undefined, .8] }]] }); });
  // 8 "Falls du mal wieder was fragst." Sie merkt nichts.
  S([4, 'Falls'], A, F('zwei'), k => {
    const g = k.le(4); k.weg([.4, 1, 'lin']); k.schaerfe(4.4, 3); k.mood('schleich');
    kunde(k, { emo: [[0, 'neutral'], [g - .5, 'surprised']], zu: [[0, TISCH], [g - .5, TISCH], [g - .1, M]] });
    frau(k, { kopf: 12, emo: [[0, 'smile'], [g + .15, 'deadpan']], noblink: k.t > g - .3, arms: [[0, { L: [.35, .55, 'open', 0, 'front', undefined, .4], R: [.35, .55, 'open', 0, 'front', undefined, .4] }], [g - .3, 'down']] });
    du(k, { blick: 24, kopf: -10, emo: [[0, 'neutral'], [g - .2, 'confused']], noblink: k.t > g - .3 });
  });
  // 9 Hand auf den Mund
  S(5, A, { ...F('frau'), off: -.3 }, k => { const h = k.w('sich') - .1; k.weg([0, 1, 'lin']); k.schaerfe(3, 3.5); k.sfx('gasp', .3, .5); k.sfx('pop', h + .25, .4);
    frau(k, { kopf: 18, noblink: true, emo: [[0, 'smile'], [.35, 'shocked'], [h + .15, 'scared']], look: [[0, 0, 0], [h + .7, 0, 0], [h + .8, .9, -.1], [h + 1.15, .9, -.1], [h + 1.25, 0, 0]], arms: [[0, 'down'], [h, 'mouth']] }); });
  // 10 Zange mit Streusel schiesst ins Bild
  S([5, 'Dann'], A, F('du'), k => {
    const g = k.w('schnell') - .1; k.weg([.5, 1, 'lin']); k.schaerfe(2.7, 4); k.sfx('whoosh2', g - .05, .7); k.sfx('boing', g + .2, .25);
    du(k, { blick: 24, kopf: -20, emo: [[0, 'confused'], [g + .1, 'deadpan']], look: [[0, .2, 0], [g, .2, 0], [g + .15, .5, .6]], lean: [[g + .05, 0], [g + .2, -5, 'out']], noblink: k.t > g - .3 });
    if (k.t > g - .02) arm(k, k.kf([[g, 2500], [g + .16, 1640, 'out'], [g + .26, 1690]]), 790 + Math.sin(k.t * 21) * 3 * clamp(1.4 - k.t + g), 1.7);
  });
  // 11 "Nein danke."
  S(6, A, { ...F('du'), off: -.06 }, k => { k.weg(1); k.cam([[0, 900, 520, 1.12], [k.d, 890, 515, 1.17]]); k.schaerfe(2.7, 4); k.mood('keine'); du(k, { blick: 24, kopf: -26, emo: 'deadpan', look: [.25, 0], noblink: true }); arm(k, 1770, 830, 1.95); });
  // 12 Stille
  S([6, 'danke'], A, { ...F('frau'), off: .56 }, k => { k.weg(1); k.schaerfe(3, 3.5); k.sfx('tick', .1, .5); k.sfx('tock', .6, .5); frau(k, { kopf: 14, ...still, emo: 'deadpan', arms: HIN, hold: ZANGE }); });
  // 13 Die Hand geht auf
  S(7, A, { ...F('du'), off: -.02 }, k => { const f = k.w('fällt') - .14; k.weg(.2); k.schaerfe(2.7, 4); const u = Math.max(0, k.t - f); k.sfx('tick', .4, .4); k.sfx('swish', f + .02, .5);
    du(k, { blick: 24, kopf: -20, emo: 'deadpan', look: [[0, .4, 0], [f, .4, 0], [f + .08, .4, .9]], noblink: true }); arm(k, 1760, 800, 2.0, { hand: k.t > f - .3 ? 'open' : 'grip', zy: 1500 * u * u * 9 + 14 * k.p01(f - .3, f), zr: -5 * k.p01(f - .3, f) - 160 * u }); });
  // 14 Aufschlag
  S([7, 'runter'], A, { ...F('boden'), off: -.03 }, k => {
    const l = .15, q = [-.24, .02]; k.weg(.5); k.schaerfe(2.4, 4); k.shake(l, .22, 7); k.sfx('metal', l, 1); k.sfx('metal', l + .3, .5); k.sfx('splat', l + .05, .35);
    du(k, { blick: 24, noblink: true });
    for (let i = 0; i < 11; i++) { const u = k.t - l, v = .5 + rnd(i) * .9, h = Math.max(.012, .02 + v * u * 1.5 - 4.9 * u * u); if (u > 0) k.prop('baeckerei_kruemel', { welt: [q[0] - .36 + (rnd(i + 9) - .5) * Math.min(u, .32) * 2.4, q[1] - .03 - rnd(i + 30) * .16 * Math.min(1, u * 4)], hoch: h, s: .6 + rnd(i + 4) * .5, schatten: .3, dick: .02 }); }
    k.prop('baeckerei_streusel', { welt: [q[0] - .36, q[1]], hoch: k.kf([[0, 1.1], [l + .03, .085, 'in'], [l + .1, .11, 'out'], [l + .17, .085, 'in']]), rot: k.kf([[0, -40], [l + .03, 0, 'lin'], [l + .1, 8], [l + .17, 0]]), s: 1, dick: .03, breit: .12 });
    k.prop('baeckerei_zange', { welt: [q[0] + .24, q[1] - .1], hoch: k.kf([[0, 1.0], [l, .06, 'in'], [l + .15, .2, 'out'], [l + .3, .05, 'in'], [l + .38, .08, 'out'], [l + .46, .045, 'in']]), rot: k.kf([[0, 150], [l, 30, 'lin'], [l + .15, -40, 'lin'], [l + .3, -96, 'lin'], [l + .38, -86], [l + .46, -91]]), s: .85, auf: .35, dick: .03, breit: .16 });
  });
  const starr = (k, ueber) => { kunde(k, { zu: D, ...still, emo: 'shocked', arms: { R: [.1, -.7, 'grip', 0, 'front', undefined, .95], L: [.12, .9, 'relax'] } }); kaffee(k, ueber); kundin(k, { zu: D, ...still, emo: 'surprised', talk: .75, arms: { L: [.12, .9, 'relax'], R: [-.28, .02, 'grip', 0, 'front', undefined, .42] }, hold: { R: { p: 'baeckerei_croissant', s: 1 } } }); };
  // 15 Alle erstarrt, die Hand ist leer
  S([7, 'Das'], A, F('tot'), k => { k.weg(.85); k.schaerfe(6, 2); k.sfx('drip', .2, .4); k.sfx('drip', .75, .4); frau(k, { ...still, emo: 'shocked', arms: LEER }); starr(k, .15 + .3 * k.t); du(k, { blick: 24, kopf: -20, emo: 'deadpan', noblink: true, look: [[0, .3, 0], [.5, .3, 0], [.6, -.6, 0]] }); });
  // 16 Zeugen, mitten in der Bewegung
  S([7, 'noch'], A, { ...F('zeuge'), off: -.1 }, k => { k.weg([0, 1, 'lin']); k.schaerfe(4, 3); k.sfx('drip', .1, .5); k.sfx('drip', .55, .5); k.sfx('drip', 1.0, .5); starr(k, clamp(.45 + .36 * k.t)); });

  // ================= Nach vier Minuten =================
  const H1 = { p: 'baeckerei_handy', s: 1, y: -34 }, HANDY = { L: H1 }, HANDYR = { R: H1 };
  // 17 Kundin am Telefon
  S(8, A, { ...F('zeuge'), off: -.2 }, k => { k.mood('spannung'); k.weg(1); k.cam([1000, 520, 1.1]); k.schaerfe(4, 4); k.sfx('ding', 0, .5); kundin(k, { welt: [-1.95, .8], blick: -40, emo: 'worried', talk: .35 + .35 * Math.sin(k.t * 23), arms: 'callN', hold: HANDY }); });
  // 18 Kalle, an den Tonnen
  S([8, 'Minuten'], N, { ...FN('tonne'), off: -.05 }, k => { const f = .28; k.weg(.5); k.schaerfe(4.5, 4); k.sfx('ding', 0, .5); k.sfx('metal', f + .26, .7);
    k.actor('kalle', { welt: [4.15, 4.0, .14], blick: -60, ruhig: true, noblink: true, emo: [[0, 'neutral'], [f - .1, 'shocked']], arms: 'callN', hold: k.t < f ? { ...HANDY, R: { p: 'baeckerei_deckel', s: .8 } } : HANDY });
    if (k.t >= f) k.prop('baeckerei_deckel', { welt: [4.42, 3.72, .14], hoch: k.kf([[f, .6], [f + .26, .03, 'in']]), rot: k.kf([[0, -8], [f, -8], [f + .26, 4]]), s: .8, dick: .05 }); });
  // 19 Frau Zoellner sagt es Timo ueber den Zaun
  S([8, 'es'], N, { ...FN('zaun'), off: -.12 }, k => { k.weg(.5); k.schaerfe(4.6, 4); k.sfx('ding', 0, .5);
    k.actor('timo', { welt: [.42, 5.5, .2], blick: -135, ruhig: true, noblink: true, emo: [[0, 'neutral'], [.35, 'shocked']], arms: 'down', hold: { L: 'cup' } });
    k.actor('zoellner', { welt: [-1.2, 4.25, .14], blick: -14, ruhig: true, noblink: true, emo: 'worried', kopf: -12, lean: 6, talk: .3 + .3 * Math.sin(k.t * 21), arms: { L: [.12, .9, 'relax'], R: [-.3, -.22, 'open', 0, 'front', undefined, .5] } }); });
  // 20 Die ganze Strasse
  S([8, 'ganze'], N, { ...FN('alle'), off: .28 }, k => {
    k.weg([0, .5, 'lin']); k.mood('keine'); const X = k.kf([[0, -.1], [k.d, .8, 'lin']]), Q = (n, w, o = {}) => k.actor(n, { welt: w, zu: [X, -.7], ruhig: true, noblink: true, noidle: true, emo: 'worried', arms: 'down', ...o });
    Q('mama', [3.95, 7.75, 2.75]); Q('papa', [-.4, 5.7, .1], { arms: 'crossed' }); Q('timo', [-2.3, 5.6, .1]); Q('petersen', [5.8, 3.9, .14]); Q('zoellner', [-1.4, 4.1, .14]); Q('marquardt', [-4.3, 4.1, .14], { arms: 'cheeks' }); Q(KUNDIN, [-3.15, 3.9, .14], { arms: 'call', hold: HANDYR }); Q(KUNDE, [2.7, 3.9, .14], { emo: 'shocked' }); Q('kalle', [4.2, 4.0, .14], { arms: 'call', hold: HANDYR });
    du(k, { welt: [[0, -.1, -.7, 0], [k.d, .8, -.7, 0, 'lin']], blick: 0, legs: 'walk', emo: 'deadpan' });
  });

  // ================= Die Nachricht =================
  const FM = [-.75, .15];
  // 21 "Das Kind will keinen Kuchen mehr."
  S(9, B, F('trauer'), k => { const w = k.w('keinen'); k.weg([0, 1, 'lin']); k.schaerfe(2.7, 5); k.mood('traurig');
    frau(k, { welt: FM, zu: undefined, blick: -32, noblink: true, emo: 'sad', look: [[0, 0, .7], [w - .15, 0, .7], [w + .05, .2, 0]], pitch: [[0, .5], [w - .1, .5], [w + .3, 0]], arms: { L: [-.2, .42, 'grip', 0, 'front', undefined, .5], R: [-.2, .42, 'grip', 0, 'front', undefined, .5] }, hold: { L: { p: 'baeckerei_teller', s: 1.1, y: -34, x: 0 } } }); });
  // 22 Andacht: Kalle legt die Hand aufs Herz, einer nach dem anderen senkt den Kopf
  S([9, 'mehr'], B, { ...F('nachbarn'), off: -.02 }, k => { const m = .2; k.weg([0, .7, 'lin']); k.schaerfe(4.2, 3); k.sfx('wind', .2, .3);
    const Q = (n, w, ab, o = {}) => k.actor(n, { welt: w, zu: FM, ruhig: true, noblink: true, emo: 'sad', arms: 'down', look: [[0, 0, 0], [ab, 0, 0], [ab + .2, 0, .8]], pitch: [[0, 0], [ab, 0], [ab + .35, .9]], lean: [[ab, 0], [ab + .35, 7, 'out']], ...o });
    Q('timo', [0, 1.3], 9, { emo: 'awkward' }); Q('petersen', [2.35, .5], .75, { emo: 'neutral' }); Q('zoellner', [.62, .95], .55);
    Q('kalle', [1.15, .2], .35, { arms: [[0, 'down'], [m, { R: [.12, .9, 'relax'], L: [-.3, .46, 'open', 0, 'front', undefined, .3] }]] });
  });
};
