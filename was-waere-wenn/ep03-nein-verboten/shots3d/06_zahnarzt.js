// Kapitel 6 - Beim Zahnarzt: Lampe, Bohrer, drei Fragen. Kulisse sets/e3b_zahnarzt.py (Fahrten a1-a5, a8).
// Patient liegt im Stuhl (Kopf rechts), DU steht am Kopfende, der Zahnarzt telefoniert hinten links bis zum Schluss.
module.exports = (S, L) => {
  const O = require('./_ob')(L), { P, shape, line, rr, ell, Look } = L, vor = O.vor, K = 'e3b_zahnarzt_a', F = id => ({ fahrt: 'e3b_zahnarzt_' + id }), D = Math.PI / 180;
  P.reg('zahnarzt_spiegel', c => { line(c, [[0, 40], [0, -40]], 13); line(c, [[0, 40], [0, -40]], 6, '#c3c9da'); shape(c, ell(0, -54, 17), '#dff3ff', { lw: 6, sh: false }); });
  P.reg('zahnarzt_latz', c => { line(c, [[-50, -16], [-34, 6]], 5, '#8b93ad'); line(c, [[50, -16], [34, 6]], 5, '#8b93ad'); shape(c, rr(-62, 0, 124, 116, 14), '#cdeefa', { lw: 7, shW: 12 }); });
  // wie ob_bohrer, aber ohne losen Schlauch: der laeuft als Kabel zum Geraet (schlauch())
  P.reg('zahnarzt_bohrer', (c, o, t) => { shape(c, rr(-18, -10, 36, 110, 14), '#dfe4ee', { lw: 7, shW: 10 }); shape(c, rr(-18, 52, 36, 16, 4), '#e2473a', { lw: 5, sh: false }); shape(c, rr(-13, -52, 26, 48, 8), '#8b93ad', { lw: 6, sh: false }); line(c, [[0, -52], [o.an ? Math.sin(t * 90) * 2.5 : 0, -86]], 8, '#c3c9da'); });
  const HX = -.28, SY = .35, KOPF = [.46, SY], DU = [1.7, .6], ZP = [-.62, 1.25], TEL = [-1.6, 1.85], GRIFF = [1.14, .42, 1.0], SCHLAUCH = [2.1, .02, .84];
  // Drehung zur Kamera (0 = zu uns, 90 = nach rechts) fuer eine Blickrichtung in der Welt, u = Weganteil
  const dreh = (k, p, f, u = .5) => { const c = vor(k, 0, 0, u), v = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(...v); return Math.atan2((f[0] * v[1] - f[1] * v[0]) / l, -(f[0] * v[0] + f[1] * v[1]) / l) / D; };
  // Patient liegt: Koerper kippt um die Huefte nach hinten, je nach Kameraseite nach rechts oder links
  const pat = (k, o = {}) => { const w = dreh(k, [HX, SY], [-1, 0]), s = -Math.sin(w * D); return k.actor('patient', { welt: [HX, SY, .2], dreh: w, ruhig: true, legs: 'sit', seat: 150, rot: 20 * s, lean: 26 * s, schatten: 0, emo: 'neutral', arms: 'lap', front: (c, i) => { const q = Math.cos(w * D), a = 26 * s * D; c.save(); c.translate(i.neck[0] - s * 74, i.neck[1] + 40); c.rotate(a + s * .1); c.scale(.62 + .38 * Math.max(0, q), 1); P.draw(c, 'zahnarzt_latz', {}, k.t); c.restore(); }, ...o }); };
  // Nah am Kopfende (a2): die Tafel steht in der Ebene des Kopfes statt der Huefte, sonst wird sie riesig
  const patNah = (k, o = {}) => { const s = -Math.sin(dreh(k, [HX, SY], [-1, 0]) * D); return pat(k, { welt: [KOPF[0], SY, .2], dx: -s * .74 * k.p3(KOPF[0], SY, 1).ppm, weich: 3, ...o }); };
  // Hand von DU genau an einen Weltpunkt (Griff der Lampe): Arm in Armlaengen, in der Bildebene
  const griff = (k, w, seite = 'L', ort = DU, q = GRIFF) => { const d = seite === 'L' ? -1 : 1, z = Math.cos(w * D), s = Math.sin(w * D), p = k.p3(...ort, 0), g = k.p3(...q), m = k.p3(...ort, .85).ppm * 1.7 / 625.3; let X = (g.x - p.x) / m - (d * 61 * z * (1 - .1 * s * s) + s * 3), Y = (g.y - p.y) / m + 316; const l = Math.hypot(X, Y), f = Math.max(0, l - 14) / l / 178; X *= f; Y *= f; return [X * z * d, Y, 'grip', 0, 'front', undefined, X * s]; };
  const RUHE = [.1, .92, 'relax'];
  const duLampe = (k, w, o = {}) => O.du(k, { welt: DU, schlag: .15, dreh: w, emo: 'deadpan', ...o, arms: { L: griff(k, w), R: RUHE } });
  // Bohrer aufrecht in der Hand, Schlauch haengt zum Geraet neben DU
  const duBohrer = (k, w, o = {}, an = 0, seite = 'R') => { const d = seite === 'L' ? -1 : 1, a = [.34, .16 + (an ? Math.sin(k.t * 70) * .006 : 0), 'grip', 0, 'front', undefined, .62];
    const r = O.du(k, { welt: DU, schlag: .15, dreh: w, emo: 'deadpan', noblink: true, hold: { [seite]: { p: 'zahnarzt_bohrer', y: -40, s: .9, an } }, arms: { L: RUHE, R: RUHE, [seite]: a }, ...o });
    const h = r['hand' + seite], g = k.p3(...SCHLAUCH), m = r.s, x = h[0], y = h[1] + 60 * m, tief = Math.max(y, g.y) + 90 * m; k.draw(c => line(c, Array.from({ length: 25 }, (_, i) => { const u = i / 24, v = 1 - u; return [v * v * v * x + 3 * v * v * u * x + 3 * v * u * u * g.x + u * u * u * g.x, v * v * v * y + 3 * v * v * u * tief + 3 * v * u * u * tief + u * u * u * g.y]; }), 8 * m * Look.strich, '#3b3f55')); return r; };
  // Zahnarzt am Telefon: Ruecken halb zu uns, wippt kaum
  const tel = (k, o = {}) => O.fig(k, 'zahnarzt', { welt: TEL, blick: 48, hold: { L: { p: 'ob_telefon', y: -10 } }, arms: 'callL', emo: 'smile', talk: [[0, .1], [.3, .5], [.6, .1], [1, .6], [1.3, .1], [1.8, .5], [2.2, .1], [2.8, .4]], ...o });

  // 1 Totale: alles normal, noch
  S(1, K, F('a1'), k => { k.trans('fade', .25); k.mood('neugierig'); k.weg([0, .5, 'lin']); O.fig(k, 'zahnarzt', { welt: ZP, zu: KOPF, hold: { R: { p: 'zahnarzt_spiegel', y: -30 } }, arms: { L: RUHE, R: [.4, .1, 'grip', 0, 'front', undefined, .5] }, lean: 5, look: [.5, .4] }); pat(k); O.du(k, { welt: DU, schlag: .15, zu: KOPF, emo: 'deadpan' }); });
  // 2 Lampe
  S([1, 'Beim'], K, F('a3'), k => { const q = k.w('Lampe'), w = -28; k.weg([0, .7, 'lin']); k.schaerfe(3.6, 4); pat(k, { look: [.2, -.6] }); O.du(k, { welt: DU, schlag: .15, dreh: w, emo: 'neutral', noblink: true, look: [[0, -.3, .2], [q - .5, -.3, .2], [q - .2, -.6, -.5], [q + .5, -.6, -.5], [q + .8, 0, 0]], arms: [[0, 'down'], [q - .35, { L: griff(k, w), R: RUHE }]] }); k.sfx('click', q, .5); });
  // 3 Der Zahnarzt geht telefonieren
  S([1, 'Dann'], K, F('a8'), k => { const q = k.w('telefonieren'), w = -40; k.weg([0, .5, 'lin']); O.fig(k, 'zahnarzt', { welt: [[0, ...ZP], [.5, ...ZP], [k.d + .1, ...TEL, 'io']], blick: [[0, 0], [.35, 0], [.95, 155], [k.d - .5, 155], [k.d + .1, 60]], legs: [[0, 'stand'], [.6, 'walk']], hold: { L: { p: 'ob_telefon', y: -10 } }, arms: [[0, 'phoneL'], [q + .1, 'callL']], emo: 'smile' }); pat(k, { kopf: [[0, 0], [q - .3, 0], [q + .3, 28]], look: [[0, 0, 0], [q, -.8, 0]], emo: [[0, 'neutral'], [q + .3, 'confused']] }); duLampe(k, w, { kopf: 0, look: [-.6, 0], emo: 'neutral' }); k.sfx('ding', .1, .5); });
  // 4 Jetzt haeltst du den Bohrer
  S(2, K, F('a4'), k => { const q = k.w('Bohrer'); k.weg([0, .5, 'lin']); k.schaerfe(3, 5); tel(k, { welt: [-2.0, 1.75] }); pat(k, { look: [.4, -.2] }); duBohrer(k, -30, { look: [[0, -.5, .3], [q - .1, -.5, .3], [q + .15, 0, 0]] }, k.t > q); k.sfx('streng', .1, .2); k.sfx('metal', q, .35); });
  // 5-10 Frage und Antwort, jede mit Schnitt
  S(3, K, F('a3'), k => { k.weg([.5, 1, 'lin']); k.schaerfe(3.6, 4); pat(k, { kopf: 24, look: [.5, -.4] }); duBohrer(k, -46, {}); });
  S(4, K, F('a2'), k => { k.weg(.4); patNah(k, { look: [-.6, -.4] }); duBohrer(k, 34, {}, 0, 'L'); });
  S(5, K, F('a5'), k => { k.weg([0, .7, 'lin']); pat(k, { look: [-.5, -.5], emo: [[0, 'neutral'], [1, 'curious']], noblink: true }); duBohrer(k, 48, {}, 0, 'L'); });
  S(6, K, F('a4'), k => { k.weg(.8); k.schaerfe(3, 5); tel(k, { welt: [-1.86, 1.75] }); pat(k); duBohrer(k, -30, { look: [[0, 0, 0], [.4, 0, 0], [.5, -.8, 0]] }); });
  S(7, K, F('a3'), k => { k.weg(1); k.cam([[0, 950, 530, 1.03], [k.d, 945, 530, 1.06, 'lin']]); k.schaerfe(3.6, 4); pat(k, { kopf: 34, look: [.6, -.4], emo: 'worried', noblink: true }); duBohrer(k, -46, {}); });
  S(8, K, F('a2'), k => { k.weg([.6, 1, 'lin']); patNah(k, { look: [-.6, -.4], emo: 'worried' }); duBohrer(k, 30, {}, 0, 'L'); });
  // 11 Eine von drei stimmt: Bild steht, Bohrer surrt kurz, hinten wird weiter telefoniert
  S(9, K, F('a8'), k => { const e = k.w('stimmt') + .2; k.weg(1); tel(k); pat(k, { kopf: [[0, 30], [e, 30], [e + .35, 10]], look: [[0, 0, 0], [.7, -.3, -.7], [e, -.3, -.7], [e + .1, .8, -.3]], emo: [[0, 'neutral'], [.7, 'think'], [e, 'worried']], noblink: true }); duBohrer(k, -30, { look: [0, 0] }, k.t > e && k.t < e + .45); k.sfx('metal', e, .3); });
};
