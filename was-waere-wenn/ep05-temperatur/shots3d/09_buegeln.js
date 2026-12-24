// Kapitel 9 - Buegeln (Samstag, 220 Grad). Fahrten: sets/fahrten/e5_wohnzimmer.py t1-t6 (nur t1, t2 fahren, t3-t6 stehen).
// Welt: Buegelbrett (.95, 1.35), Fenster (2.0, 2.5) offen, Tuer links (-2.95, -.42), Faltachse y -.9: Papa links, DU rechts.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, col, shade, INK } = T, R = require('../../engine/rig'), Look = R.Look;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const DUB = [.35, .72], MA = [1.35, .85], TUER = [-2.95, -.42], KL = [-2.72, -.04, 1.08], LAK = '#fbf7ec', STREIF = '#7fb2dd';

  // ---------- Requisiten ----------
  P.reg('e5b_braten', (c, o, t) => { for (const [x, l] of [[-70, 34], [-46, 56], [-20, 30], [8, 48], [36, 26], [60, 40]]) shape(c, poly([[x - 9, -8], [x + 9, -8], [x + 1, l * (o.zapfen === undefined ? 1 : o.zapfen)]]), '#e6f6ff', { lw: 5, shW: 6 }); P.draw(c, 'e5_rollbraten', { art: 'gefroren' }, t); });
  // Das eine Hemd: weiss mit blauen Querstreifen wie du13nass (Farben aus cast.js)
  P.reg('e5b_hemd', (c, o, t) => { P.draw(c, 'e5_hemd', { f: '#eef4fa', ...o }, t); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#b4d2ea'; for (let y = 48; y < 186; y += 36) c.fillRect(-60, y, 120, 17); c.restore(); });
  // Rauchfaden: duenn, kerzengerade, oben leicht gekraeuselt. Ursprung unten
  P.reg('e5b_faden', (c, o, t) => { const n = 26, L = o.ho || 300, u = o.u === undefined ? 1 : o.u; for (let j = 0; j < 2; j++) { c.beginPath(); for (let i = 0; i <= n * u; i++) { const v = i / n, x = (j ? 1 : -1) * 5 + Math.sin(v * 7 - t * 2.2 + j * 1.7) * 26 * v * v, y = -v * L; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.lineCap = 'round'; c.lineWidth = j ? 9 : 14; c.strokeStyle = j ? 'rgba(255,255,255,.75)' : 'rgba(150,140,150,.45)'; c.stroke(); } });

  // ---------- Stellung ----------
  const RAUS = { L: [.75, .1, 'relax'], R: [.75, .1, 'relax'] }, MB = [1.5, .4], BE = [2.32, 2.85, .38];
  const du = (k, o = {}, n = 'du13') => H.A(k, n, DUB, -85, { wert: 220, emo: 'deadpan', ...o });
  const mama = (k, o = {}) => H.A(k, 'mama', MA, 190, { emo: 'neutral', ...o });
  const stapel = (k, n) => k.prop('e5_waeschestapel', { welt: [.72, 1.35, .93], s: .8, n, schatten: 0 });
  const becker = (k, o = {}) => { const b = H.A(k, 'beckerw', BE, -120, { emo: 'neutral', ...o }); H.atem(k, { ...b, dreh: 70, head: [b.head[0] + b.r * .45, b.head[1] + b.r * .3] }); return b; };
  const braten = (k, o = {}) => k.prop('e5b_braten', { welt: [1.22, 1.32, .95], s: .85, zapfen: .4, schatten: 0, ...o }); // taut auf dem Buegelbrett weiter
  const tragen = (k, d, o = {}) => H.imBild(k, d.welt, (c, q) => { c.translate((d.handL[0] + d.handR[0]) / 2, (d.handL[1] + d.handR[1]) / 2 + .03 * q.ppm); c.scale(q.ppm / 400, q.ppm / 400); P.draw(c, 'e5b_braten', o, k.t); }, { tiefe: -.3 });
  // Papa mit dem Laken vor der Brust ("Fasst du mal mit an?"), wie H.bitteFalten, aber mit Loch im Handschuh und einer Ecke, die er anheben kann
  const papaLaken = (k, o = {}) => { const { hoch = 0, welt = TUER, ...r } = o, f = H.A(k, 'papal', welt, -40, { arms: H.FASST, tilt: 6, look: [0, .7], ...r }), A = f.handL, B = [f.handR[0], f.handR[1] - hoch * f.ppm], q = f.ppm / 400;
    H.imBild(k, f.welt, c => { c.save(); c.translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 6 * q); c.rotate(Math.atan2(B[1] - A[1], B[0] - A[0])); c.scale(q, q); P.draw(c, 'e5_laken', { art: 'haelt', br: Math.hypot(B[0] - A[0], B[1] - A[1]) / q + 34, ho: 250 }, k.t); c.restore();
      for (const [h, d] of [[A, -1], [B, 1]]) { c.save(); c.translate(h[0], h[1]); c.scale(f.s, f.s); const m = Look.strich; Look.strich = m * q / f.s; R.hand(c, 'grip', 0, -12, -1.4, d, f.B.aw / 54 * 1.02 * 1.42, WOLLE); if (d > 0) kuppe(c, 27, -45); Look.strich = m; c.restore(); } }, { tiefe: -.4 }); return f; };
  const WOLLE = '#8f97a3', kuppe = (c, x, y) => { shape(c, ell(x, y, 13, 11), shade(WOLLE, -.25), { lw: 0, sh: false }); shape(c, ell(x + 2, y, 8.5, 8), '#d9b49c', { lw: 4, sh: false }); };
  // Beide halten das Laken: ein Schritt zwischen den Baeuchen
  const NAH = H.HALT(.62, .2);
  const halten = (k, ab, a = {}, b = {}) => { const p = H.paar(k, { n: 'papal', arms: NAH, look: [0, .3], ...a }, { n: 'du13', wert: 220, emo: 'deadpan', arms: NAH, look: [0, .3], ...b }, 1.56, { mitte: [-.4, -.9, 0] }); const n = p.b.nah || 'R', f = 'hand' + (n === 'L' ? 'R' : 'L'); H.laken(k, p.a, { ...p.b, [f]: [Math.min(p.b[f][0], p.b['hand' + n][0]), p.b[f][1]] }, .9, { abdruck: ab }); return p; };
  const faden = (k, p, o = {}) => { const h = p.b['hand' + (p.b.nah || 'R')]; H.imBild(k, p.b.welt, (c, q) => { c.translate(h[0] - .17 * q.ppm, h[1] - .05 * q.ppm); c.scale(q.ppm / 400, q.ppm / 400); P.draw(c, 'e5b_faden', { ho: 200, ...o }, k.t); }, { tiefe: -.6 }); };
  // Laken zwischen Tuerklinke und Papa
  const klinke = (k, f, stufe) => { const p = k.p3(...KL), a = { nah: 'L', handL: [p.x - 8, p.y], handR: [p.x - 8, p.y - .03 * p.ppm], ppm: p.ppm, s: .001, B: { aw: .01 }, sp: {}, welt: [KL[0], KL[1], 0] }; H.laken(k, a, f, stufe, { abdruck: 1, welt: f.welt }); };

  // 1 Samstag. Totale: DU steht da, wo sonst die Puppe steht, Mama sortiert
  H.S(1, 'wohn.t1', k => { k.sfx('flap', .35, .3); stapel(k, 2); du(k); mama(k, { blick: 175, arms: H.BEIDE(.5, .6), hold: { R: { p: 'e5b_hemd', art: 'nass', s: .9, y: 6 } }, look: [0, .5] }); }, { weg: [0, .35, 'lin'], mood: 'froehlich' });
  // 2 Die Zahl
  H.S([1, 'zweihundertzwanzig'], 'wohn.t2', k => { H.handruecken(k, { wer: 'du', wert: 220, seite: 'R', x: [[0, 930], [1.2, 970, 'lin']], y: [[0, 900], [.28, 610, 'out']], hoch: 780, rot: -4 }); }, { weg: .5, scharf: [.6, 10], cam: [960, 540, 1.1] });
  // 3 Mama zieht das naechste Hemd aus dem Korb, DU macht den Buegel
  const HOCH = { R: [.4, -.12, 'grip', 0, 'front'], L: [.2, .8, 'relax'] };
  H.S([1, 'denn'], 'wohn.t2', k => { stapel(k, 2); du(k, { arms: [[0, 'down'], [.8, RAUS]] }); mama(k, { welt: MB, blick: 165, arms: [[0, { R: [.3, .75, 'grip', 0, 'front'], L: [.2, .8, 'relax'] }], [.35, HOCH]], hold: { R: { p: 'e5b_hemd', art: 'nass', s: 1.15, y: 8 } }, look: [[0, 0, .6], [.8, 0, 0]] }); k.sfx('drip', .7, .5); }, { weg: [0, .45, 'lin'] });
  // 4 Nasses Hemd an: fliegt, sitzt, zischt
  H.S([1, 'Nasses'], 'wohn.t2', k => {
    const an = k.t > .32, u = cl(k.t / .32); stapel(k, 2); const d = du(k, { arms: RAUS, noblink: true }, an ? 'du13nass' : 'du13'), ma = mama(k, { welt: MB, blick: 165, arms: [[0, HOCH], [.1, { R: [.95, .1, 'open', 0, 'front'], L: [.2, .8, 'relax'] }]] });
    if (!an) H.imBild(k, d.welt, (c, q) => { const m = q.ppm / 400, h = ma.handR; c.translate(h[0] + (d.neck[0] - h[0]) * u, h[1] + (d.neck[1] - h[1]) * u - Math.sin(u * 3.14) * .12 * q.ppm); c.rotate(.9 * Math.sin(u * 3.14)); c.scale(m * 1.3, m * 1.3); P.draw(c, 'e5b_hemd', { art: 'nass' }, k.t); }, { tiefe: -.6 });
    k.sfx('flap', .08, .5); H.zisch(k, .36, [-.02, .5, .5], { gross: .85, laut: .5 }); H.zisch(k, .4, [.68, .55, .48], { gross: .85, ton: false }); }, { weg: .85, cam: [860, 560, 1.12] });
  // 5 Hemd aus. Es haelt sich selbst
  H.S([1, 'Hemd', 2], 'wohn.t2', k => { const u = es(k.t / .3); stapel(k, 2); mama(k, { welt: MB, blick: 165, arms: 'hips' }); const d = du(k, { arms: { L: [1.0, -.02, 'grip', 0, 'front'], R: [.2, .92, 'relax'] }, blick: -100, look: [[0, 0, 0], [.35, -.6, 0]], noblink: true });
    H.imBild(k, d.welt, (c, q) => { const h = d.handL, m = q.ppm / 400; c.translate(d.neck[0] + (h[0] - d.neck[0]) * u, d.neck[1] - Math.sin(u * 3.14) * .25 * q.ppm + (h[1] - d.neck[1]) * u + 24 * m * u); c.rotate((1 - u) * .5); c.scale(m, m); P.draw(c, 'e5b_hemd', { art: 'steif', dampf: 1 }, k.t); }, { tiefe: -.35 }); k.sfx('swish', .02, .4); k.sfx('hiss', .1, .35); }, { weg: [.1, .4, 'lin'], cam: [860, 540, 1.1] });
  // 6 Glatt: die ganze Reihe, DU am Ende in derselben Haltung
  H.S([1, 'Glatt'], 'wohn.t1', k => { stapel(k, 6); mama(k, { arms: 'hips' }); [[-1.95, -1.05], [-1.18, -.46], [-.41, .13]].forEach(([x, y], i) => k.prop(i === 2 ? 'e5b_hemd' : 'e5_hemd', { welt: [x, y], hoch: .54, s: 1.1, art: 'steif', f: ['#ffe2a8', '#bfe0c8', '#eef4fa'][i], dampf: i === 2 })); du(k, { arms: { L: [.75, .06, 'relax'], R: [.75, .06, 'relax'] }, blick: -70, noblink: true }); }, { weg: [.6, 1, 'lin'] });
  // 7 Seide, mit zwei Fingern
  H.S([2, 'Seide'], 'wohn.t2', k => { stapel(k, 7); du(k, { blick: -60, kopf: 30, look: [.7, -.1] }); mama(k, { welt: MB, blick: 175, arms: { R: [.42, -.12, 'grip', 0, 'front'], L: [.4, .5, 'relax'] }, hold: { R: { p: 'e5_hemd', art: 'seide', s: 1.2, y: 6 } } }); }, { weg: [.35, .6, 'lin'], cam: [1010, 540, 1.15] });
  // 8 DU denkt an was Kuehles
  H.S([2, 'Denk'], 'wohn.t2', k => { const a = k.w('Kühles'); du(k, { blick: -70, emo: [[0, 'deadpan'], [a - .1, 'strain']], tilt: [[a, 0], [a + .5, 5]], noblink: true }); }, { weg: .9, cam: [[0, 740, 450, 1.12], [1.6, 740, 450, 1.2, 'lin']], scharf: [2.8, 6] });
  // 9 Fenster: Frau Becker
  H.S(3, 'wohn.t3', k => { becker(k, { arms: H.HALT(.6, .3), look: [0, .5] }); k.prop('e5b_braten', { welt: [[0, 2.3, 2.75, 1.05], [.7, 2.3, 2.72, 1.05], [k.d, 2.25, 2.4, 1.05, 'lin']], s: 1.15, schatten: 0 }); k.sfx('metal', .8, .3); }, { cam: [[0, 990, 560, 1.02], [2, 990, 560, 1.12, 'lin']] });
  // 10 In DUs Arm
  H.S([3, 'gefrorenen'], 'wohn.t2', k => {
    const a = .2, g = .55, u = cl((k.t - a) / (g - a)); stapel(k, 7); const b = becker(k, { arms: H.HALT(.7, .3) }), f = H.A(k, 'du13', [2.62, 1.75], 150, { wert: 220, emo: 'deadpan', arms: H.TRAEGT, look: [0, .3] });
    // aus Beckers Haenden im Bogen links am Gesicht vorbei genau in DUs Haende, immer vor DU gezeichnet
    if (u < 1) H.imBild(k, f.welt, (c, q) => { const m = (p, w) => (p.handL[w] + p.handR[w]) / 2, x0 = m(b, 0), y0 = m(b, 1) + .06 * b.ppm, x1 = m(f, 0), y1 = m(f, 1) + .03 * q.ppm, z = (b.ppm + (q.ppm - b.ppm) * u) / 400; c.translate(x0 + (x1 - x0) * Math.pow(u, 1.8), y0 + (y1 - y0) * Math.pow(u, 1.3)); c.scale(z, z); P.draw(c, 'e5b_braten', {}, k.t); }, { tiefe: -.3 }); else tragen(k, f);
    H.zisch(k, g, [2.3, 1.7, .72], { gross: .7, laut: .6 }); }, { weg: [.6, 1, 'lin'], cam: [1090, 470, 1.2] });
  // 11 Nur antauen
  H.S(4, 'wohn.t3', k => { becker(k, { arms: { R: [.5, -.12, 'pointup', 0, 'front'], L: [.2, .8, 'relax'] } }); const d = H.A(k, 'du13', [2.72, 1.85], 170, { wert: 220, emo: 'deadpan', arms: H.BEIDE(.24, .7, 'open'), look: [0, .2] }); tragen(k, d); H.zisch(k, .75, [2.35, 1.6, .72], { gross: .6, laut: .3 }); }, { cam: [1090, 600, 1.12] });
  // 12 Papa in der Tuer, von weit
  H.S(5, 'wohn.t1', k => { stapel(k, 7); becker(k, { welt: [1.86, 2.85, .38] }); mama(k, { blick: 200 }); braten(k); du(k, { blick: 200 }); papaLaken(k); }, { weg: [1, .7, 'lin'], mood: 'ruhig' });
  // 13 "Fasst du mal mit an?" - die Pose, die immer wiederkommt
  H.S([5, 'steht'], 'wohn.t4', k => { papaLaken(k, { noblink: k.t > 1.4 }); }, { weg: .5 });
  // 14 220
  H.S(7, 'wohn.t2', k => { stapel(k, 7); braten(k); H.A(k, 'du13', [-.05, .35], 205, { wert: 220, zahl: 'R', zahlG: .85, emo: 'deadpan', arms: { R: [.5, .07, 'open', 0, 'front'], L: [.18, .93, 'relax'] } }); }, { weg: [.2, .7, 'lin'], scharf: [3, 5], cam: [880, 520, 1.02] });
  // 15 Nur die Ecke: einen Zentimeter
  H.S(8, 'wohn.t4', k => { const e = k.w('Ecke'); papaLaken(k, { hoch: .035 * es((k.t - e) / .25), look: [[0, 0, 0], [e, .5, .6]], noblink: true }); }, { weg: .5, cam: [980, 470, 1.2] });
  // 16 Beide halten. Niemand bewegt sich
  H.S(9, 'wohn.t5', k => { stapel(k, 7); becker(k, { welt: [2.42, 2.85, .38] }); braten(k); mama(k, { welt: [2.42, 1.0], blick: 205 }); const p = halten(k, 0, { noblink: true }, { noblink: true }); faden(k, p, { u: cl(k.t / .9) }); k.sfx('hiss', .1, .3); }, { weg: .5 });
  // 17 Von der anderen Seite des Stoffs: die Hand gluht durch, geht weg, der Abdruck bleibt (Daumen links wie die Nebelhand)
  H.S(10, 'wohn.t5', k => {
    const w = k.w('Hand'), u = k.p01(w, w + .5, 'in'), X = 800, Y = 560, x = X + 1250 * u, s = 5.8;
    H.handruecken(k, { wer: 'du', wert: 220, zahl: false, seite: 'L', dreh: -1, x, y: Y + 88, hoch: 620 });
    k.draw((c, t) => { const m = Look.strich; Look.strich = 1.6; const kante = []; for (let i = 0; i <= 20; i++) kante.push([1400 + Math.sin(i * .55 + t * 1.6) * 14 + i * 3, 84 + i * 54]); const tuch = poly([...Array.from({ length: 21 }, (_, i) => [-60 + i * 73, 62 + 44 * Math.sin(i / 20 * 3.14) + (i / 20) * 22]), ...kante, [-60, 1160]]);
      shape(c, tuch, LAK, { lw: 9, shW: 40 }); c.save(); c.beginPath(); tuch(c); c.clip();
      for (const a of [90, 430, 1130, 1290]) line(c, [[a, 60], [a + 26, 420], [a - 10, 800], [a + 14, 1120]], 26, 'rgba(120,130,170,.13)'); for (const y of [962, 1022]) line(c, [[-60, y], [500, y + 16], [1000, y + 14], [1500, y - 6]], 30, STREIF);
      c.save(); c.translate(X, Y); c.scale(s, s); c.globalAlpha = .35 + .65 * cl(u * 3); P.draw(c, 'e5_abdruck', {}, t); c.restore();
      c.save(); c.translate(x, Y); c.scale(s, s); c.globalAlpha = .72; c.filter = 'blur(7px)'; c.beginPath(); H.handform(c, { plus: 1.5 }); c.fillStyle = '#ff9a3c'; c.fill(); c.restore(); c.restore();
      for (const [a, b] of [[-122, -200], [40, -225], [120, -130]]) { c.save(); c.translate(X + a, Y + b); c.scale(1.2, 1.2); P.draw(c, 'e5b_faden', { ho: 260 + a * .3 }, t + a); c.restore(); } Look.strich = m; }, true);
    k.sfx('hiss', .05, .25); k.sfx('swish', w, .35); }, { weg: .5, scharf: [.5, 12] });
  // 18 Braun, mit fuenf Fingern. Beide legen den Kopf schief
  H.S([10, 'Braun'], 'wohn.t6', k => { const f = k.w('Fingern'); halten(k, 1, { arms: H.HALT(.62, .04), tilt: [[0, 0], [f - .2, 0], [f + .3, 9]], look: [0, .6], noblink: true }, { arms: H.HALT(.62, .08), look: [0, .6], tilt: [[0, 0], [f - .1, 0], [f + .4, -9]], noblink: true }); }, { weg: .5 });
  // 19 Papa haelt ihn gegen das Licht, ehrlich interessiert
  H.S(11, 'wohn.t6', k => {
    H.A(k, 'du13', [.38, -.62], 195, { wert: 220, emo: 'deadpan', noblink: true, look: [0, 0] });
    const f = H.A(k, 'papal', [-1.05, -1.0], -35, { arms: { R: [.72, -.3, 'grip', 0, 'front'], L: [.18, .93, 'relax'] }, kopf: 18, look: [.6, 0], noblink: k.t > 1 });
    H.imBild(k, f.welt, c => { const q = f.ppm / 400; c.save(); c.translate(f.handR[0] + 40 * q, f.handR[1] - 8 * q); c.scale(q, q); P.draw(c, 'e5_laken', { art: 'haelt', br: 260, ho: 300, abdruck: 1, druckS: 1.3 }, k.t); c.restore(); }, { tiefe: -.4 }); }, { weg: .5 });
  // 20 Den Rest faltet er mit der Tuerklinke: auf 'faltet' ein Schritt zurueck ...
  const publikum = (k, o) => { stapel(k, 7); becker(k); braten(k); mama(k, { welt: [1.4, .5], blick: 195 }); H.A(k, 'du13', [.35, -.35], 175, { wert: 220, emo: 'deadpan', ...o }); };
  // ... und auf "Tuerklinke" ein Schritt vor, genau wie mit einem Menschen
  H.S(12, 'wohn.t5', k => { const z = k.w('Türklinke'); publikum(k, { noblink: k.t > z }); const v = [[0, 'stand'], [.3, 'walk'], [.8, 'stand'], [z - .3, 'walk'], [z + .15, 'stand']];
    const f = H.A(k, 'papal', [[.3, -1.75, -.2], [.8, -1.25, -.2, 'lin'], [z - .3, -1.25, -.2], [z + .15, -1.68, -.2, 'lin']], 178, { legs: v, arms: NAH, look: [0, .3], noblink: k.t > z });
    klinke(k, f, k.kf([[.3, 1.4], [.8, 2], [z - .3, 2], [z + .15, 1.2]])); k.sfx('creak', .6, .5); k.sfx('thud', .8, .12); k.sfx('thud', z + .15, .12); }, { weg: .5, cam: [[0, 780, 540, 1.2], [2.6, 880, 540, 1.08, 'lin']] });
};
