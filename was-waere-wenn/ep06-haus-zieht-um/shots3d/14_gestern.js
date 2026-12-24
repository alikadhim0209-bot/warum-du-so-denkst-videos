// Kapitel 14 "gestern": Matti zieht unten an der Schnur, das Dach macht einen Witz daraus. "Papa war gestern hier."
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, gang } = H, { rnd } = T;
  const SONNE = { tint: '#ffd9a6' }, HAUT = { noblink: true };
  const MW = [4.75, -8.35, -.07]; // Matti am Wasser
  const M = [2.95, -6.85], D = [2.6, -5.8], M2 = [3.36, -6.2], D2 = [1.7, -6.35], leise = (k, u = .55) => u * H.stimme(k, 'MATTI'); // sitzen zwischen den Spuren (1,6 und 3,6)
  const RUHE = [.18, .93, 'relax'], HOCH = [.5, -.84, 'fist', 0, 'front', undefined, .25], TIEF = [.53, -.38, 'fist', 0, 'front', undefined, .3];
  // Faust zieht ab t0 n-mal; seite R | L | beide; vorher schon oben, wenn t0 < .3
  const zieh = (t0, n, seite = 'R', takt = .46, vorher) => { const P1 = a => seite === 'beide' ? { L: a, R: a } : seite === 'L' ? { L: a, R: RUHE } : { L: RUHE, R: a }, q = [[0, vorher || P1(HOCH)]]; if (vorher) q.push([Math.max(.02, t0 - .32), P1(HOCH)]); for (let i = 0; i < n; i++) q.push([t0 + i * takt, P1(TIEF)], [t0 + (i + .5) * takt, P1(HOCH)]); return q; };
  const WEIT = { R: [.85, -.9, 'fist', 0, 'front', undefined, .1], L: RUHE };
  const KL = Array.from({ length: 26 }, (_, i) => `k${i + 1}b`);
  // Dach, Sitzordnung wie Kapitel 13: hinten dach15..28 = k15b..k20b, juleb, DU, k21b..k26b; vorn k1b..k14b mit Luecke in der Mitte. o.hinten = Blick vom First: nur hinten, ohne 23 bis 25 (dort steht Matti)
  const dach = (k, fn, o = {}) => { let du; for (let i = 15; i <= 28; i++) { if (o.hinten && i > 22 && i < 26) continue; const n = i === 21 ? 'juleb' : i === 22 ? 'du13t' : `k${i < 21 ? i : i - 2}b`; const r = H.sitzt(k, n, 'dach' + i, -90, { boden: 7.83, phase: i * .7, ...fn(i, n) }); if (i === 22) du = r; }
    if (!o.hinten) for (let i = 1; i <= 14; i++) H.sitzt(k, `k${i}b`, [i < 8 ? -3.42 + (i - 1) * .6 : 1.98 + (i - 8) * .5, .82, 6.95], -90, { boden: 6.75, noblink: true, phase: i * .7, ...fn(i) }); return du; };
  const ziegel = k => { k.prop('e6_ziegel', { welt: [.45, -2.0, .05], schatten: .6 }); k.prop('e6_ziegel', { welt: [1.1, -2.5, .05], rot: 14, schatten: .6 }); }; // liegen seit Kapitel 13 im Sand
  const lach = (i, t0 = 0) => ({ emo: [[0, 'smile'], [t0 + rnd(i) * .3, ['laugh', 'joy', 'laugh'][i % 3]]], tilt: (rnd(i + 3) - .5) * 14, arms: zieh(t0 + .15 + rnd(i + 9) * .4, 9, i % 4 === 1 ? 'beide' : i % 2 ? 'L' : 'R', .42 + rnd(i + 5) * .1, t0 > 0 ? 'lap' : undefined) });

  // ================= Mittwochnachmittag, Strand =================
  Z(1, 'strand_t_dach', k => {
    A(k, 'mattiz', MW, 100, { look: [0, .5] });
    dach(k, i => i === 22 ? { kopf: -12, look: [-.2, .6], arms: 'lap' } : { look: [rnd(i) - .5, .1], kopf: (rnd(i + 2) - .5) * 70, emo: 'smile' }, { hinten: 1 });
    k.sfx('wind', 0, .2);
  }, { mood: 'froehlich', ...SONNE, fahrt: 'e6c_strand_t_nahdach', weg: [0, .55, 'lin'] });
  Z([1, 'neben'], 'strand_t_wasser', k => { ziegel(k);
    A(k, 'mattiz', MW, -128, { look: [-.3, .8], pitch: .5, ...HAUT });
  }, { ...SONNE });
  Z([1, 'Er', 2], 'strand_t_wasser', k => { ziegel(k);
    const OB = [1.15, -.75, 'fist', 0, 'front', undefined, 0], UN = [1.1, .15, 'fist', 0, 'front', undefined, 0];
    A(k, 'mattiz', [5.0, -8.6, -.09], [[0, 178], [.5, 166]], { look: [[0, -.3, .5], [.25, -.2, -1]], pitch: [[0, .2], [.4, -.5]], arms: [[0, 'down'], [.12, { R: OB, L: RUHE }], [.82, { R: OB, L: RUHE }], [.98, { R: UN, L: RUHE }], [1.2, { R: OB, L: RUHE }], [1.38, { R: UN, L: RUHE }], [1.62, { R: OB, L: RUHE }]], ...HAUT });
  }, { weg: .5, ...SONNE });
  Z([1, 'Dann'], 'strand_t_dach', k => {
    A(k, 'mattiz', MW, 100, { noblink: true, arms: [[0, WEIT], [.35, { R: [.9, -.2, 'fist', 0, 'front', undefined, .1], L: RUHE }], [.58, WEIT], [.8, { R: [.9, -.2, 'fist', 0, 'front', undefined, .1], L: RUHE }], [1.03, WEIT]] });
    dach(k, i => i === 22 ? { kopf: -12, look: [-.2, .6] } : { kopf: (rnd(i + 2) - .5) * 50, emo: 'smile' }, { hinten: 1 });
  }, { ...SONNE, fahrt: 'e6c_strand_t_nahdach', weg: [.7, 1, 'lin'] });
  Z([1, 'Alle'], 'strand_t_dachv', k => {
    const t = k.w('drehen') - .25;
    dach(k, (i, n) => { if (i === 22) return { emo: [[0, 'neutral'], [t + .5, 'awkward']], look: [[0, .2, .5], [t + .45, -.6, 0], [t + .8, .6, 0]], noblink: true }; const li = (i <= 14 ? i : i - 14) < 8, a = rnd(i) * .25; return { kopf: [[0, (rnd(i + 2) - .5) * 40], [t + a, (rnd(i + 2) - .5) * 40], [t + a + .35, i <= 14 ? (li ? 78 : -78) : li ? 62 : -62]], emo: 'neutral' }; });
  }, { weg: [0, .35, 'lin'], ...SONNE });
  Z(2, 'strand_t_dachv', k => {
    const FA = { R: [1.0, -.85, 'fist', 0, 'front', undefined, .3], L: RUHE }, FB = { R: [1.05, -.2, 'fist', 0, 'front', undefined, .3], L: RUHE };
    dach(k, i => i === 22 ? { emo: 'smile', look: [[0, -.5, 0], [.6, .5, 0]], kopf: [[0, -25], [.45, -25], [.95, 25]], tiefe: -.5, arms: [[0, FA], [.25, FB], [.48, FA], [.71, FB], [.94, FA]], noblink: true } : { kopf: ((i <= 14 ? i : i - 14) < 8 ? 1 : -1) * 55, emo: 'smile' });
  }, { weg: [.4, .6, 'lin'], cam: [1090, 450, 1.2], ...SONNE });
  Z(3, 'strand_t_dachv', k => {
    const z = .62, q = y => ({ L: [.95, y, 'fist', 0, 'front', undefined, .35], R: [.95, y, 'fist', 0, 'front', undefined, .35] });
    dach(k, i => i === 22 ? { emo: 'joy', tiefe: -.5, arms: [[0, q(-.85)], [z, q(-.2)], [z + .23, q(-.85)], [z + .46, q(-.2)], [z + .85, { L: [.25, .55, 'palm', 0, 'front', undefined, .7], R: [.95, .3, 'palm', 0, 'front', undefined, .1] }]], lean: [[0, 0], [z + .75, 0], [z + 1.1, 9]], pitch: [[0, 0], [z + .75, 0], [z + 1.1, 1.25]], look: [[0, 0, 0], [z + .7, 0, 0], [z + .9, 0, 1]], dy: [[0, 0], [z + .75, 0], [z + 1.1, 40]], noblink: true } : { kopf: ((i <= 14 ? i : i - 14) < 8 ? 1 : -1) * 50, emo: 'smile' });
  }, { weg: [.6, 1, 'lin'], ...SONNE });
  Z([3, '=Die'], 'strand_t_dachv', k => {
    dach(k, i => i === 22 ? { emo: 'joy', arms: 'lap', look: [.5, 0], kopf: 20 } : lach(i, .1)); k.sfx('laugh', .1, .6);
  }, { weg: [0, .4, 'lin'], cam: [800, 451, 1.2], ...SONNE });
  Z(4, 'strand_t_tot', k => { ziegel(k);
    dach(k, i => i === 22 ? { emo: 'joy', arms: zieh(.3, 6, 'beide') } : lach(i)); k.sfx('laugh', 0, .5);
  }, SONNE);
  Z([4, 'Achtundzwanzig', 2], 'strand_t_dach', k => {
    A(k, 'mattiz', MW, 100, { arms: WEIT, look: [0, -.4], noblink: true });
    dach(k, i => i === 22 ? { emo: 'joy', arms: zieh(.2, 3, 'beide'), kopf: 40 } : lach(i), { hinten: 1 });
  }, { cam: [880, 470, 1.2], ...SONNE });
  Z(5, 'strand_t_wasser', k => { ziegel(k);
    const n = k.w('nimmt'); const OBEN = { R: [1.1, -.65, 'fist', 0, 'front', undefined, -.25], L: RUHE };
    A(k, 'mattiz', [5.35, -8.95], [[0, -88], [n + .5, -88], [n + 1.4, -80]], { kopf: [[0, -26], [n + .35, -26], [n + 1.1, 0]], emo: 'neutral', look: [[0, -.4, -1], [n + .35, -.4, -1], [n + 1.0, -.15, .45]], pitch: [[0, -.5], [n + .3, -.5], [n + 1.2, .3]], arms: [[0, OBEN], [n + .02, OBEN], [n + .4, { R: [.85, .2, 'fist', 0, 'front', undefined, 0], L: RUHE }], [n + .85, { R: RUHE, L: RUHE }]], ...HAUT });
  }, { mood: 'traurig', weg: [.35, .6, 'lin'], ...SONNE });
  Z(6, 'strand_t_tot', k => { ziegel(k);
    A(k, 'mattiz', [2.75, -4.3], -80, { legs: 'sitfloor', arms: 'lap', look: [0, .4] });
    k.prop('e6_schulbus', { welt: [[0, -4.5, -3.6], [1.4, -13.5, -3.6, 'in']], flip: true, v: 7, fahrer: 'busfahrer', leute: KL.slice(0, 8) }); k.sfx('engine', 0, .3);
  }, { ...SONNE });
  Z([6, 'sitzt'], 'strand_t_sand', k => { ziegel(k);
    if (k.t > k.d - 1.95) gang(k, 'du13t', [-.75, -4.3], D, k.d - 1.95, k.d, { noblink: true });
    A(k, 'mattiz', M, -100, { legs: 'sitfloor', arms: 'lap', look: [0, .4], pitch: .25 }); k.sfx('wind', 0, .2);
  }, SONNE);
  Z([6, 'Du'], 'strand_t_sand', k => { ziegel(k);
    A(k, 'du13t', D, -95, { legs: [[0, 'stand'], [.04, 'crouch'], [.44, 'sitfloor']], arms: [[0, 'down'], [.3, 'lap']], kopf: [[0, 0], [.5, 0], [.9, 30]], look: [.4, .1] });
    A(k, 'mattiz', M, -100, { legs: 'sitfloor', arms: 'lap', look: [0, .4], pitch: .25 });
  }, { weg: .8, cam: [1000, 520, 1.08], ...SONNE });
  const HANDSPUR = { L: [.0, .5, 'relax', 0, 'front', undefined, .4], R: [.8, .66, 'open', 0, 'front', undefined, .1] };
  Z(7, 'strand_t_sandg', k => { ziegel(k);
    A(k, 'du13t', D2, -70, { legs: 'sitfloor', arms: 'lap', look: [.4, .3], kopf: 12, noblink: true });
    A(k, 'mattiz', M2, -80, { talk: leise(k), tiefe: -.25, legs: 'sitfloor', arms: [[0, 'lap'], [.25, HANDSPUR]], look: [[0, .1, .5], [1.0, .1, .5], [1.3, -.1, .05]], pitch: [[0, .35], [1.0, .35], [1.5, .1]], ...HAUT });
  }, { scharf: [2.7, 4], cam: [[0, 960, 540, 1], [2.7, 985, 545, 1.045]], ...SONNE });
  Z(8, 'strand_t_sandg', k => { ziegel(k);
    A(k, 'du13t', D2, [[0, -65], [.4, -52]], { legs: 'sitfloor', arms: 'lap', emo: 'smile', look: [.5, .2], tilt: 5 });
    A(k, 'mattiz', M2, -80, { legs: 'sitfloor', arms: HANDSPUR, look: [-.1, .3], pitch: .2, noblink: true });
  }, { cam: [[0, 850, 462, 1.17], [1.8, 860, 451, 1.2]], ...SONNE });
  Z(9, 'strand_t_sand', k => { ziegel(k);
    const h = k.w('Heute');
    A(k, 'du13t', D, -80, { legs: 'sitfloor', arms: 'lap', look: [.5, .2], kopf: 18, noblink: true });
    A(k, 'mattiz', M, -100, { talk: leise(k, .7), legs: 'sitfloor', arms: 'lap', kopf: [[0, -62], [h + .75, -62], [h + 1.2, 0]], look: [[0, -.5, -.2], [h + .7, -.5, -.2], [h + .95, .1, 0]], noblink: true });
  }, { weg: [.35, .65, 'lin'], cam: [1040, 590, 1.2], ...SONNE });

  // ================= Abend, Mattis Zimmer =================
  // Drei Wecker auf dem Bett: rot ist fertig, gelb und blau folgen. ROT und GELB links neben ihm, BLAU rechts
  const ROT = [-2.02, 1.42, .6], GELB = [-1.67, 1.36, .6], BLAU = [-.88, 1.52, .62], stufe = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, mi = (a, b, u) => a.map((v, i) => typeof v === 'number' ? v + (b[i] - v) * u : v);
  T.P.reg('gs_wecker', (c, o, t) => { T.P.draw(c, 'e6_wecker', o, t); if (o.hand) for (let i = 0; i < 3; i++) T.shape(c, T.rr(o.hand * 44 - 15, -78 + i * 18, 30, 17, 8), H.C.matti.skin, { lw: 6, sh: false }); }); // Finger ueber dem Rand
  const uhrBett = (k, f, w) => k.prop('e6_wecker', { welt: w, f, tiefe: -.35, schatten: .25 });
  const uhrHand = (k, r, f, ziel, u, hand = -1) => { // Bildpunkt der Hand auf die Ebene y = 1.5 zurueckrechnen: der Wecker bleibt ein Ding in der Welt, gleicher Strich wie abgestellt
    const Y = 1.5, px = r.handL[0] + .05 * r.ppm, py = r.handL[1] + .16 * r.ppm; let X = -1.5, Zz = .8; for (let n = 0; n < 4; n++) { const a = k.p3(X, Y, Zz), b = k.p3(X + .1, Y, Zz), c = k.p3(X, Y, Zz + .1); X += .1 * (px - a.x) / (b.x - a.x); Zz += .1 * (py - a.y) / (c.y - a.y); }
    const w = mi([X, Y, Zz], ziel, u); w[2] += Math.sin(u * Math.PI) * .05; k.prop('gs_wecker', { welt: w, f, hand: u > .02 ? 0 : hand, tiefe: -.35, schatten: 0 }); };
  const imBett = (k, o) => A(k, 'mattiz', [-1.5, 1.8, .55], -42, { schlag: .18, tiefe: -.3, legs: 'sitfloor', emo: 'tired', look: [0, 1.25], pitch: .55, ...o });
  const VL = [.04, .56, 'grip', 0, 'front', undefined, .75], VR = [-.04, .42, 'grip', 0, 'front', undefined, .85], LEG = [.8, .58, 'grip', 0, 'front', undefined, .55], HOL = [.78, .66, 'grip', 0, 'front', undefined, .55];
  const dreh = (k, an = 1) => { const d = Math.sin(k.t * 9) * .05 * an; return [VR[0] + d, VR[1] - d, 'grip', 0, 'front', undefined, .85]; };
  Z(10, 'zimmer_ma_bett', k => {
    const w = k.w('auf'), t = k.t, ab = stufe(t, w, w + .24), zur = stufe(t, w + .28, w + .5), hin = stufe(t, w + .1, w + .32), her = stufe(t, w + .36, w + .62);
    uhrBett(k, 0, ROT); if (ab >= 1) uhrBett(k, 1, GELB); if (her <= 0) uhrBett(k, 2, BLAU);
    const r = imBett(k, { arms: { L: mi(mi(VL, LEG, ab), VL, zur), R: mi(mi(dreh(k), HOL, hin), dreh(k), her) }, noblink: t > w - .3 && t < w + .8 });
    if (ab < 1) uhrHand(k, r, 1, GELB, ab); if (her > 0) uhrHand(k, r, 2, BLAU, 1 - her, her < 1 ? 1 : -1);
    k.sfx('tick', .4, .4); k.sfx('tick', w + .7, .4);
  }, { mood: 'ruhig', weg: [0, .5, 'lin'] });
  Z(11, 'zimmer_ma_tuer', k => { A(k, 'du13t', 'tuer', -145, { emo: 'smile', look: [-.4, .3], tilt: 5, arms: 'down' }); }, { cam: [880, 560, 1.2] });
  Z(12, 'zimmer_ma_bett', k => {
    const m = k.w('Mach'), u = stufe(k.t, m, m + .4);
    uhrBett(k, 0, ROT); uhrBett(k, 1, GELB); if (u >= 1) uhrBett(k, 2, BLAU);
    const r = imBett(k, { noblink: true, arms: { L: mi(VL, [.16, .62, 'relax', 0, 'front', undefined, .5], u), R: mi(dreh(k, 0), HOL, u) } });
    if (u < 1) uhrHand(k, r, 2, BLAU, u, u > 0 ? 1 : -1); k.sfx('tick', m + .4, .3);
  }, { weg: [.4, .7, 'lin'], cam: [800, 460, 1.17] });
};
