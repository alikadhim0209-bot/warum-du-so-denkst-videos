// Kapitel 18 "winterfest": Fest auf dem Schulhof, Punsch bei 66 Grad, acht Kueken in Brandts Jacke, dann der Sturm.
// Papa steht nur weit hinten an der Gluehweinbude. DU 66. Punschtopf klein (TOPF), damit DU und Mama frei bleiben.
const _h = require('./_h'), R = require('../../engine/rig'), F3 = require('../../engine/fahrt');
module.exports = (S, T) => {
  const H = _h(S, T), { P, rnd, line } = T, Look = R.Look;
  const TOPF = .47, PUNSCH = [1.1, -4.99, .85], PUNSCH1 = [1.7, -4.9, .85]; // Topf vor DU, je nach Kameraseite (f2 von links, f1/s1 von rechts)
  const g = (x, y) => -.38 * Math.min(1, Math.max(0, (-x - 2.6) / 7)) * Math.min(1, Math.max(0, (-y - 3.6) / 8)); // Bodenhoehe wie in sets/e5_schulhof.py
  const auf = (x, y) => [x, y, g(x, y)];
  // Leute im Hof: [Name, x, y, blick, Optionen mit nach: [x, y] = geht dorthin, t0, t1], hinten zuerst, mit Atemwolke (Papa nie)
  // Atemwolke: beginnt klein am Mund und zieht zur Seite weg
  const hauch = (k, f) => { const d = ((f.dreh || 0) % 360 + 540) % 360 - 180, seite = d < -8 ? -1 : 1, u = ((k.t + rnd(f.head[0] | 0) * 2.6) % 2.6) / 1.2; if (Math.abs(d) >= 60) return H.atem(k, f); if (u >= 1) return;
    k.draw(c => { for (let i = 0; i < 4; i++) { const v = Math.max(0, u - i * .07), R0 = f.r * (.07 + v * .16) * (.8 + rnd(i) * .4), x = f.head[0] + Math.sin(d * Math.PI / 180) * f.r * .7 + seite * f.r * (.16 + v * .95), y = f.head[1] + f.r * (.68 - v * .22) + (rnd(i + 4) - .5) * f.r * .14; c.globalAlpha = Math.sin(u * Math.PI) * .3; const g1 = c.createRadialGradient(x, y, 0, x, y, R0); g1.addColorStop(0, 'rgba(255,255,255,.9)'); g1.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g1; c.fillRect(x - R0, y - R0, 2 * R0, 2 * R0); } }); };
  const leute = (k, L, o = {}) => L.slice().sort((a, b) => (b[2] - a[2]) * (o.gegen ? -1 : 1)).map(([n, x, y, blick, q = {}]) => { const { nach, t0 = 0, t1 = k.d + .4, atem = 1, ...r } = q, f = nach ? H.gang(k, n, auf(x, y), auf(...nach), t0, t1, r) : H.A(k, n, auf(x, y), blick, r); if (atem && !o.sturm) hauch(k, f); return f; });
  // DU haelt den Topf wirklich an beiden Griffen: Aermel und Hand von der Schulter zum Griff (die eigenen Arme haengen hinter dem Tisch)
  const haende = (k, f, ort = PUNSCH) => H.mitLicht(k, .8, () => H.imBild(k, [f.welt[0], f.welt[1], 0], c => { const p = k.p3(...ort), m = p.ppm / 400 * TOPF; for (const d of [-1, 1]) { const x = p.x + d * 128 * m, y = p.y - 122 * m, w = f.s * f.B.aw, sx = f.neck[0] + d * f.B.tw * .36 * f.s, sy = f.neck[1] + 34 * f.s, ex = (sx + x) / 2 + d * 62 * f.s, ey = Math.max(sy, y) + 40 * f.s, st = F3.strich(f.s);
    const weg = (b, farbe) => { c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(ex, ey, x, y); c.lineCap = 'round'; c.lineWidth = b; c.strokeStyle = T.col(farbe); c.stroke(); }; weg(w * .86 + 12 * f.s * st, T.INK); weg(w * .86, '#3a4a80'); c.save(); c.translate(-w * .12, -w * .14); weg(w * .4, '#4a5b9c'); c.restore();
    c.save(); c.translate(x, y); c.scale(f.s, f.s); const M = Look.strich; Look.strich = st; R.hand(c, 'grip', 0, -8, d * .5, d, 1, H.glut(66).haut); Look.strich = M; c.restore(); } }, { tiefe: -.9 }));
  const topf = (k, o = {}) => k.prop('e5_punschtopf', { welt: PUNSCH, s: TOPF, dampf: 1, ...o });
  const dunst = (k, ort = PUNSCH) => { const p = k.p3(...ort), m = p.ppm / 400 * TOPF; k.draw(c => { for (let i = 0; i < 7; i++) { const u = (k.t * .42 + i / 7) % 1, x = p.x - (70 + 230 * Math.pow(u, .7)) * m + Math.sin(u * 7 + i) * 12 * m, y = p.y - (190 + 430 * u) * m, R0 = (26 + 62 * u) * m, a = Math.sin(Math.min(1, u * 1.15) * Math.PI) * .3; if (a <= 0) continue; const g1 = c.createRadialGradient(x, y, 0, x, y, R0); g1.addColorStop(0, `rgba(255,250,245,${a})`); g1.addColorStop(1, 'rgba(255,250,245,0)'); c.fillStyle = g1; c.fillRect(x - R0, y - R0, 2 * R0, 2 * R0); } }); }; // zieht links am Kopf vorbei
  // Laken als Tuch im Raum: ort(u, v) -> Weltpunkt, u quer 0..1, v von hinten 0 nach vorn 1; knick = ab hier haengt es herab
  const tuch = (k, c, ort, { knick = 1, hand = [.3, .7], gr = 1, br = 1.9, ho = 1.1 } = {}) => {
    const N = 26, M = 12, pt = (u, v) => { const p = k.p3(...ort(u, v)); return [p.x, p.y, p.ppm]; }, st = F3.strich(pt(.5, .5)[2] / 400), rand = []; for (let i = 0; i <= N; i++) rand.push(pt(i / N, 0)); for (let i = 1; i <= M; i++) rand.push(pt(1, i / M)); for (let i = N - 1; i >= 0; i--) rand.push(pt(i / N, 1)); for (let i = M - 1; i > 0; i--) rand.push(pt(0, i / M));
    const weg = P0 => { c.beginPath(); P0.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); }, zug = (P0, b, f) => { weg(P0); c.lineCap = c.lineJoin = 'round'; c.lineWidth = b; c.strokeStyle = f; c.stroke(); }, m = pt(.5, .8)[2] / 400, reihe = v => Array.from({ length: N + 1 }, (_, i) => pt(i / N, v));
    c.save(); weg(rand); c.closePath(); c.fillStyle = T.col('#fbf7ec'); c.fill(); c.clip();
    if (knick < 1) { weg([...reihe(knick), ...reihe(1).reverse()]); c.closePath(); c.fillStyle = 'rgba(70,60,130,.16)'; c.fill(); }
    for (const v of [.9, .95]) zug(reihe(v), 11 * m, T.col('#7fb2dd')); for (const u of [.12, .27, .44, .58, .73, .88]) zug(Array.from({ length: M + 1 }, (_, i) => pt(u + Math.sin(i * .6 + u * 9) * .012, i / M)), 9 * m, 'rgba(90,90,150,.16)');
    { const e = .02, a = pt(...hand), b = pt(hand[0] + e, hand[1]), d = pt(hand[0], hand[1] + e), q = 400 * e; c.save(); c.transform((b[0] - a[0]) / (q * br), (b[1] - a[1]) / (q * br), (d[0] - a[0]) / (q * ho), (d[1] - a[1]) / (q * ho), a[0], a[1]); c.scale(gr, gr); P.draw(c, 'e5_abdruck', {}, 0); c.restore(); }
    c.restore(); zug([...rand, rand[0]], 9 * m * st, T.INK); };
  const AMTOPF = 'down', ARM = (x, y, h) => ({ L: [x, y, h, 0, 'front', undefined, .6], R: [x, y, h, 0, 'front', undefined, .6] }), AMGRIFF = ARM(.1, -.16, 'grip');
  const TASSE = { L: [.18, .93, 'relax'], R: [-.05, .36, 'grip', 0, 'front', undefined, .6] };
  const WAERMT = { L: [.2, .42, 'palm', 0, 'front', undefined, .85], R: [.2, .42, 'palm', 0, 'front', undefined, .85] };
  const PFEIFT = { L: [.34, .8, 'relax', 0, 'back'], R: [-.34, -.16, 'grip', 0, 'front', undefined, .5] };
  const OFFEN = { L: [.34, .8, 'relax', 0, 'back'], R: [.34, .8, 'relax', 0, 'back'] }, SCHUTZ = { L: [.1, .46, 'open', 0, 'mid', undefined, .5], R: [.1, .46, 'open', 0, 'mid', undefined, .5] }; // Haende ueber der Jacke mit den Kueken
  const du = (k, o = {}) => { const { ort = [1.42, -4.24], ...r } = o; return H.A(k, 'du13w', ort, -90, { wert: 66, arms: AMTOPF, emo: 'deadpan', ...r }); };
  const mama = (k, o = {}) => { const f = H.A(k, 'mamaw', [2.42, -4.2], -90, { arms: TASSE, hold: { R: 'cup' }, ...o }); hauch(k, f); return f; };
  const papa = (k, o = {}) => { const { ort = [-3.2, -4.95], ...r } = o; return H.A(k, 'papajl', ort, undefined, { zu: [2, -8], ...r }); };
  const RISS = [-1.45, -5.2]; // Brandts Platz
  const brandt = (k, o = {}) => { const { ort = RISS, blick = -60, kb, atem = 1, ...r } = o, f = H.A(k, 'brandtk', auf(...ort), blick, { arms: OFFEN, ...(kb === undefined ? {} : { e5: { kuekenblick: kb } }), ...r }); if (atem && !r.sturm) hauch(k, f); return f; };

  // ---------- 1. Fest ----------
  H.S(1, 'hof.f1', k => {
    k.sfx('laugh', .5, .2); k.sfx('bell', .15, .2);
    leute(k, [['m3', -5.6, -4.9, 95], ['m6', -4.9, -4.7, 80]]);
    papa(k, { arms: [[0, 'down'], [.8, 'wave'], [2.5, 'down']] });
    brandt(k, { ort: [-1.15, -3.7], blick: -70 });
    mama(k); const d = du(k); topf(k, { welt: PUNSCH1 }); haende(k, d, PUNSCH1);
    leute(k, [['m11', 3.6, -3.6, 200, { arms: TASSE, hold: { R: 'cup' } }], ['m14', 4.3, -3.9, 190], ['em2', -5.7, -7.9, 100], ['e5', -2.6, -8.6, 0, { nach: [-.2, -8.3] }], ['e8', -3.4, -8.9, 0, { nach: [-1.0, -8.7] }]]);
    H.schnee(k, { staerke: .5, n: 50 });
  }, { mood: 'froehlich', weg: [0, .7, 'lin'] });
  H.S([1, 'Euer'], 'hof.f2', k => {
    mama(k, { emo: 'happy', look: [[0, 0, .3], [.7, 0, .3], [.9, -.7, .1]], kopf: [[0, 0], [.7, 0], [1.1, -28]] }); const d = du(k, { look: [[0, .2, .8], [.9, .2, .8], [1.1, .7, 0]] }); topf(k, { dampf: 0 }); haende(k, d); dunst(k);
    leute(k, [['m9', 3.5, -5.0, 175, { arms: TASSE, hold: { R: 'cup' } }]]);
    H.schnee(k, { staerke: .5, n: 50 });
  }, { weg: [0, .6, 'lin'] });
  H.S([1, 'Man'], 'hof.f2', k => {
    const d = du(k, { look: [-.35, .9] }); topf(k, { dampf: 0 }); haende(k, d); dunst(k);
    H.imBild(k, [1.0, -5.45, 0], c => { // Kinderhand haelt sich zum Vergleich daneben: Hand, Bund und Aermel in einer Achse
      const p = k.p3(1.18, -5.25, .6), u = k.p01(.15, .5), m = p.ppm / 400, x = p.x - 114 * m - (1 - u) * 300, y = p.y + 8 * m + (1 - u) * 90;
      c.translate(x, y); c.scale(m * 1.25, m * 1.25); c.rotate(2.45 - .5 * u + Math.sin(k.t * 3) * .02); const M = Look.strich, L = F3.strich(m); Look.strich = L; // +x = zum Arm hin
      const arm = p0 => { p0.moveTo(34, -27); p0.lineTo(620, -58); p0.lineTo(620, 58); p0.lineTo(34, 27); p0.closePath(); }, bund = p0 => { p0.roundRect(20, -29, 24, 58, 9); };
      T.shape(c, p0 => p0.roundRect(-4, -17, 40, 34, 8), '#f3cdb0', { lw: 7, sh: false }); R.hand(c, 'open', -14, 0, Math.PI, 1, 1, '#f3cdb0'); T.shape(c, arm, '#e8853c', { lw: 8, shW: 18 }); T.shape(c, bund, '#c96a28', { lw: 7, sh: false }); Look.strich = M; }, { tiefe: -.2 });
  }, { weg: 1, cam: [[0, 905, 735, 1.52], [1.2, 912, 742, 1.6]] });

  // ---------- 2. Punsch ----------
  H.S(2, 'hof.f2', k => {
    k.sfx('bubbles', .1, .2);
    const d = du(k, { noblink: true, look: [[0, .3, .9], [1.7, .3, .9], [1.95, 0, 0]] }); topf(k, { dampf: 0 }); haende(k, d); dunst(k);
  }, { weg: .5, cam: [[0, 985, 560, 1.7], [2.7, 990, 585, 1.95]] });
  H.S([2, 'servieren'], 'hof.f4', k => { // waermen sich im Vorbeigehen
    leute(k, [['m5', -2.9, -4.85, 0, { nach: [-2.0, -5.7], t1: 1.7, arms: { L: OFFEN.L, R: [.34, .3, 'palm', 0, 'front', undefined, .85] }, emo: 'smile', atem: 0 }], ['m2', .2, -5.95, 40, { zu: [1.5, -4.5], arms: { L: [.2, .5, 'relax'], R: [-.05, k.kf([[0, .36], [.35, .36], [.8, .2]]), 'grip', 0, 'front', undefined, .6] }, hold: { R: 'cup' }, emo: 'smile' }], ['e4', -.12, -4.72, 0, { zu: [1.3, -4.75], arms: { L: [.2, .3, 'palm', 0, 'front', undefined, .85 + Math.sin(k.t * 5) * .06], R: [.2, .3, 'palm', 0, 'front', undefined, .85 - Math.sin(k.t * 5) * .06] }, emo: 'happy', atem: 0 }]], { gegen: 1 });
    topf(k, { welt: [.86, -4.66, .85] }); du(k, { ort: [1.95, -4.1], weich: 3 });
  }, { weg: 0 });
  H.S([2, 'du'], 'hof.f2', k => {
    H.gross(k, 'e5_punschtopf', { x: 640, y: 1150, s: 3.9, dampf: 1 });
    H.handruecken(k, { wer: 'du', wert: 66, x: 1330, y: [[0, 900], [.28, 640, 'out']], hoch: 720, seite: 'R', aermel: '#3f4f8c' });
  }, { weg: 1, scharf: [1, 9] });

  // ---------- 3. Acht Kueken ----------
  H.S(3, 'hof.f3', k => {
    k.sfx('chirp', .3, .35); k.sfx('chirp', .95, .25);
    brandt(k, { look: [0, .9], atem: 0 });
  }, { weg: 0, cam: [[0, 960, 645, 1.56], [1.5, 960, 625, 1.48]] });
  H.S([3, 'Herr'], 'hof.f3', k => { // pfeift aus Ruecksicht ohne Ton
    const b = brandt(k, { atem: 0, arms: [[0, OFFEN], [.25, PFEIFT], [1.45, OFFEN]], look: [[0, 0, 0], [1.35, 0, 0], [1.5, 0, .9]], emo: [[0, 'neutral'], [.55, 'calm'], [1.3, 'neutral']] }), u = k.p01(.3, .55) * (1 - k.p01(1.4, 1.65)), bl = k.p01(.6, .75) * (1 - k.p01(1.2, 1.3));
    if (u > 0) H.imBild(k, b.welt, c => { const x = b.head[0] + b.r * .04, y = b.head[1] + b.r * .62 + (1 - u) * b.r * 1.1; for (const d of [-1, 1]) if (bl > 0) { c.globalAlpha = bl * .55; c.beginPath(); c.arc(b.head[0] + d * b.r * .56, b.head[1] + b.r * .42, b.r * .2 * (1 + .06 * Math.sin(k.t * 30)), 0, 7); c.fillStyle = T.col('#e0705a'); c.fill(); } c.globalAlpha = Math.min(1, u * 3); c.translate(x, y); c.rotate(1.35); c.scale(b.s * 1.5, b.s * 1.5); P.draw(c, 'e5_pfeife', {}, k.t); }, { tiefe: -.5 });
    leute(k, [['e2', -3.0, -5.7, 0, { zu: RISS }]]);
    H.schnee(k, { staerke: .5, n: 50 });
  }, { weg: 0 });

  // ---------- 4. Verlaengerung ----------
  H.S(4, 'hof.f3', k => {
    k.sfx('chirp', 1.3, .25);
    brandt(k, { blick: -35, kopf: 10, emo: 'deadpan', arms: SCHUTZ, kb: k.kf([[0, 0], [1.3, 0], [1.5, .8]]) });
    H.schnee(k, { staerke: .5, n: 40 });
  }, { weg: 0, cam: [[0, 1040, 500, 1.66], [1.9, 1040, 505, 1.78]] });
  H.S([4, 'Noch'], 'hof.f4', k => {
    brandt(k, { ort: [-.75, -5.35], blick: undefined, zu: [1.6, -4.2], emo: 'deadpan', kb: 1, arms: SCHUTZ });
    leute(k, [['m13', -3.4, -9.2, 200, { nach: [-2.2, -9.6] }], ['m5', -4.6, -8.2, 60]], { gegen: 1 });
    topf(k); du(k, { ort: [1.4, -4.2], weich: 3 });
  }, { weg: 0, cam: [980, 580, 1.15] });
  H.S([4, 'Verlängerung'], 'hof.f3', k => {
    k.sfx('chirp', .75, .3);
    brandt(k, { atem: 0, blick: -50, emo: 'deadpan', noblink: true, arms: { L: OFFEN.L, R: [.4, .12, 'grip', 0, 'front', undefined, .6] }, hold: { R: { p: 'e5_stoppuhr', s: 1.7, y: -52, under: false } }, kb: 0, look: [[0, 0, 0], [.7, 0, 0], [.85, 0, .9]] });
  }, { weg: 0, cam: [[0, 1010, 520, 1.45], [1.1, 1010, 520, 1.5]] });

  // ---------- 5. Sturm ----------
  H.S(5, 'hof.s1', k => {
    k.sfx('wind', 0, 1); k.sfx('flap', .35, .5); k.shake(.15, .5, 7); k.sfx('metal', 1.22, .6);
    leute(k, [['m3', -5.6, -4.9, 20, { arms: 'shrug' }]], { sturm: 1 });
    papa(k, { zu: [1.05, -4.3] });
    brandt(k, { ort: [-1.2, -4.6], blick: -40, arms: SCHUTZ, sturm: 1, kb: 1, emo: 'surprised' });
    leute(k, [['m11', 3.6, -3.6, 200, { nach: [3.3, -3.3], lean: -6 }], ['m14', 4.3, -3.9, 190, { arms: 'face' }], ['e5', -.2, -8.3, 180, { nach: [-2.4, -8.6] }]], { sturm: 1 });
    mama(k, { arms: [[0, TASSE], [.5, 'down']], hold: undefined, emo: 'surprised', lean: [[0, 0], [.6, -7]] });
    du(k, { noblink: true, arms: [[0, AMGRIFF], [.62, AMGRIFF], [.78, ARM(.62, -.3, 'open')], [1.02, ARM(.62, -.3, 'open')], [1.2, ARM(.3, -.17, 'grip')]], lean: [[0, 0], [.6, -5]], emo: [[0, 'deadpan'], [.6, 'neutral']], look: [[0, .2, .8], [.55, .2, .8], [.7, .95, .3], [1.2, .95, .9]], kopf: [[0, 0], [.6, 0], [.8, 22]] });
    // das Laken flattert auf dem Tisch, zuletzt zieht DU es zu sich
    const w = k.kf([[0, .25], [.5, 1]]), zieh = k.kf([[0, 0], [1.2, 0], [1.69, .75, 'io']]);
    H.imBild(k, [1.5, -5.22, 0], c => tuch(k, c, (u, v) => { const s1 = v * (1 - zieh * .75), a = Math.max(0, s1 - .4) / .6, fl = Math.sin(k.t * 15 + u * 9 + a * 3), eng = 1 - zieh * .45; return [1.5 - zieh * .1 + (u - .5) * 1.92 * eng + .05 * w * a * fl + .16 * w * a, -4.42 - Math.min(1, s1 / .4) * .8 - a * (.05 + .22 * w * (.5 + .5 * fl)), .865 - a * .58 * (1 - .38 * w * (.5 + .5 * Math.sin(k.t * 11 + u * 7)))]; }, { knick: .4 / (1 - zieh * .75), hand: [.3, .72], ho: 1.3 }), { tiefe: -.35 });
    // Windstoss: Topf kippt, rutscht ueber die rechte Kante, faellt und rollt an
    const x = PUNSCH1[0] + k.kf([[0, 0], [.6, 0], [.92, .95, 'in'], [1.22, 1.45, 'lin'], [1.69, 1.75, 'out']]), z = k.kf([[0, .85], [.9, .85], [1.22, 0, 'in'], [1.36, .14, 'out'], [1.5, 0, 'in']]), kipp = k.kf([[0, 0], [.45, 0], [.55, -7], [.63, 3], [.9, 24], [1.22, 105, 'lin'], [1.69, 200, 'out']]);
    k.prop('e5_punschtopf', { welt: [x, -5.0 - k.kf([[0, 0], [.6, 0], [1.22, .75, 'lin']]), 0], hoch: z, s: TOPF, rot: kipp, dampf: k.t < .4 ? 1 : 0, tiefe: k.t < .95 ? -.7 : 0 }); if (k.t > 1.22) H.zisch(k, 1.22, [3.15, -5.75, .1]);
    H.schnee(k, { waagrecht: 1, staerke: k.kf([[0, .5], [.8, 1]]) }); H.windlinien(k);
  }, { mood: 'spannung', weg: [0, 1, 'lin'], cam: [[0, 960, 540, 1], [.35, 960, 540, 1], [1.2, 1080, 620, 1.4]] });
  H.S([5, 'Der', 2], 'hof.s2', k => { // rollt von hinten rechts quer durchs Bild nach vorn links hinaus
    [[.05, .5], [.55, .4], [1.0, .3], [1.45, .2], [1.95, .12], [2.4, .07]].forEach(([t, v]) => k.sfx('metal', t, v)); k.sfx('wind', .1, .6);
    const Z = 2.05, u = k.p01(0, Z, 'lin'), von = [3.4, -5.85], bis = [-4.85, -8.0], x = von[0] + (bis[0] - von[0]) * u, y = von[1] + (bis[1] - von[1]) * u, kb = k.kf([[0, .9], [Z * .55, 0], [Z, -.9]]);
    leute(k, [['m11', 5.0, -4.0, 0, { zu: [x, y] }]], { sturm: 1 }); mama(k, { arms: 'down', hold: undefined, zu: [x, y] });
    H.bitteFalten(k, 'du13w', [1.42, -4.24, 0], undefined, { zu: [x, y], wert: 66, emo: 'deadpan', tilt: 0, look: [0, .2], wind: .45 }); // hat das Laken schon an sich gezogen
    H.A(k, 'brandtk', auf(-1.55, -5.3), undefined, { zu: [x, y], arms: SCHUTZ, e5: { kuekenblick: kb }, noblink: true });
    if (u < 1) k.prop('e5_punschtopf', { welt: auf(x, y), hoch: .2 + Math.abs(Math.sin(k.t * 9)) * .1, s: .7, dreh: -k.t * 640 });
    H.schnee(k, { waagrecht: 1, n: 110 }); H.windlinien(k, { n: 6 });
  }, { weg: 0 });
  H.S([5, 'Du'], 'hof.s1', k => { // greift, was wichtig ist
    k.sfx('flap', .1, .5); k.sfx('wind', .2, .6);
    leute(k, [['m3', -5.0, -5.0, 180, { nach: [-6.6, -5.4], legs: 'run' }], ['m11', 3.0, -3.4, 0, { nach: [4.6, -3.0], legs: 'run' }]], { sturm: 1 });
    papa(k, { ort: [-3.9, -4.6], zu: [0, -5.2] });
    mama(k, { arms: 'down', hold: undefined, zu: [-.5, -3] });
    H.A(k, 'brandtk', auf(-1.75, -5.0), undefined, { zu: [k.kf([[0, 3], [.4, .4]]), -5.6], arms: SCHUTZ, e5: { kuekenblick: 1 }, emo: 'surprised' });
    H.bitteFalten(k, 'du13w', [[0, .45, -5.3, 0], [.3, .4, -5.3, 0], [1.1, -.2, -5.3, 0, 'lin']], [[0, -75], [.25, -75], [.5, -98]], { wert: 66, legs: [[0, 'stand'], [.3, 'run']], emo: 'determined', tilt: 0, wind: k.kf([[0, .35], [.5, .75]]), look: [[0, 0, .6], [.25, 0, .6], [.35, -.7, 0]] });
    H.schnee(k, { waagrecht: 1 }); H.windlinien(k);
  }, { weg: .3, cam: [980, 640, 1.5] });
  H.S([5, 'ins'], 'klasse.n6', k => { // haelt das Laken in der Faust, laesst los, es faellt gross ueber den Lehrertisch
    k.sfx('swish', .15, .3); k.sfx('crash', .5, .3); k.sfx('door', 0, .4);
    const cr = Math.cos(-6 * Math.PI / 180), sr = Math.sin(-6 * Math.PI / 180), P0 = (a, b, z) => [1.95 + a * cr - b * sr, 2.35 + a * sr + b * cr, z];
    k.draw(c => { // Tischplatte: hier liegt noch kein Schnee (den gibt es erst in Kapitel 20)
      const L = [P0(-.76, -.39, .775), P0(.76, -.39, .775), P0(.75, .37, .9), P0(-.75, .37, .87)].map(q => k.p3(...q)), m = L[0].ppm / 400; c.beginPath(); L.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fillStyle = '#7a5148'; c.fill(); c.lineWidth = 3 * m; c.strokeStyle = 'rgba(50,28,40,.35)'; c.stroke(); });
    const f = H.A(k, 'du13w', [1.05, 2.5], 0, { wert: 66, shadow: false, arms: [[0, H.HALT(.78, -.12)], [.14, H.HALT(.85, -.22)], [.26, { L: [.12, .1, 'open', 0, 'front', undefined, .85], R: [.12, .1, 'open', 0, 'front', undefined, .85] }]], look: [.6, .8], emo: 'determined' });
    const pg = k.p3(1.5, 2.35, 1), hx = (f.handR[0] - pg.x) / pg.ppm, hy = (f.handR[1] - pg.y) / pg.ppm, F0 = [1.5 + hx * .709, 2.35 - hx * .705, 1 - hy], fl = (u, v) => k.p01(.14 + (1 - u) * .05, .46 + (1 - u) * .05 + v * .05, 'io');
    k.draw(c => tuch(k, c, (u, v) => { const e = fl(u, v), a = Math.max(0, v - .72) / .28, ab = P0(-.79 + u * 1.58, .4 - Math.min(1, v / .72) * .82 - a * .02, .89 - .05 * Math.min(1, v / .72) - a * (.2 + .03 * Math.sin(u * 19)) + .012 * Math.sin(u * 13 + v * 8)), h = [F0[0] + (u - .5) * (.13 + .5 * v) + .02 * Math.sin(k.t * 14 + v * 5), F0[1] - .05 + .1 * (u - .5), F0[2] + .05 - v * .42 + .03 * Math.sin(u * 9)]; return h.map((q, i) => q + (ab[i] - q) * e + (i === 2 ? .42 * Math.sin(Math.PI * e) * (.5 + .5 * u) : 0)); }, { knick: .72, hand: [.3, .5], br: 1.6, ho: 1.05 }));
    if (k.t < .16) H.mitLicht(k, .8, () => k.draw(c => { const h = f.handR; c.translate(h[0], h[1]); c.scale(f.s, f.s); const M = Look.strich; Look.strich = F3.strich(f.s); R.hand(c, 'grip', 0, -8, -.2, 1, 1.1, H.glut(66).haut); Look.strich = M; }));
  }, { weg: [0, .5, 'lin'], cam: [800, 520, 1.36] });
  H.S([5, 'und', 2], 'hof.s1', k => {
    k.sfx('wind', 0, .8);
    const L = { legs: 'run', arms: 'run', t1: k.d + .2 };
    leute(k, [['m3', -5.6, -5.2, 0, { ...L, nach: [-9.5, -6.4] }], ['em2', -4.4, -7.4, 0, { ...L, nach: [-8.2, -9.6] }], ['m11', 3.0, -3.4, 0, { ...L, nach: [7.6, -3.6] }], ['m14', 4.6, -4.6, 0, { ...L, nach: [8.8, -6.0] }], ['e5', -1.6, -8.4, 0, { ...L, nach: [-6.0, -9.8] }], ['e2', 3.0, -7.0, 0, { ...L, nach: [7.4, -7.6] }]], { sturm: 1 });
    H.gang(k, 'papajl', auf(-3.2, -4.6), auf(-.4, -3.9), 0, k.d + .2, { legs: 'run', arms: 'run' });
    H.gang(k, 'du13w', [.2, -2.2, 0], [2.8, -4.0, 0], 0, k.d + .2, { wert: 66, legs: 'run', arms: 'run' }); H.gang(k, 'mamaw', [1.4, -2.3, 0], [4.2, -3.5, 0], 0, k.d + .2, { legs: 'run', arms: 'run' });
    H.gang(k, 'brandtk', auf(-1.7, -5.3), auf(-4.4, -7.8), 0, k.d + .2, { arms: SCHUTZ, legs: 'run' });
    H.schnee(k, { waagrecht: 1 }); H.windlinien(k);
  }, { weg: [.3, .8, 'lin'] });
};
