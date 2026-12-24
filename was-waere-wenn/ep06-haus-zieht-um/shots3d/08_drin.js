// Kapitel 8 "drin": 21:59, der Ball geht durchs Kuechenfenster in die Suppe. Klack. Stadion ohne Haus. Fruehstueck mit Schiedsrichter.
// Ballflug: EINE Weltkurve (flug) ueber die Schnitte a_halb -> a_kfen, in der Kueche kommt er durchs selbe Fenster und sitzt nach .24 s im Topf.
// Spieler: EINE Liste (SP) fuer a_halb, o_tot, o_weit: ohne Haus stehen sie noch genau so da.
module.exports = (S, T) => {
  const { rnd } = T, clamp01 = v => Math.max(0, Math.min(1, v));
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, col, INK, clamp } = T;

  // ---------- Requisiten ----------
  // Holzloeffel, Ursprung = Griff in der Faust, Kelle oben. suppe: 1 mit Nudel
  P.reg('drin_loeffel', (c, o) => { line(c, [[0, 40], [0, -112]], 19); line(c, [[0, 40], [0, -112]], 9, '#c98a4a'); shape(c, ell(0, -140, 25, 33), '#c98a4a', { lw: 7, shW: 10 }); if (o.suppe) { shape(c, ell(0, -140, 15, 21), '#ffb84a', { lw: 4, sh: false }); const n = [[10, -132], [34, -122], [26, -100], [40, -84]]; line(c, n, 15); line(c, n, 7, '#ffe08a'); } });
  P.reg('drin_tropfen', c => shape(c, q => { q.moveTo(0, -20); q.quadraticCurveTo(14, 0, 10, 8); q.quadraticCurveTo(0, 20, -10, 8); q.quadraticCurveTo(-14, 0, 0, -20); q.closePath(); }, '#ffb84a', { lw: 5, sh: false }));
  P.reg('drin_klecks', c => { for (const [x, y, r] of [[-60, 6, 17], [-14, 16, 23], [34, 8, 15], [66, 14, 10]]) shape(c, ell(x, y, r, r * .9), '#ffb84a', { lw: 5, sh: false }); const n = [[-14, 20], [-22, 46], [-8, 62], [-16, 84]]; line(c, n, 16); line(c, n, 8, '#ffe08a'); });
  // Gardine am Kuechenfenster, haengt am Ursprung; w: 0..1 weht nach rechts innen
  P.reg('drin_gardine', (c, o, t) => { const w = o.w || 0, L = [], R = []; for (let i = 0; i <= 12; i++) { const u = i / 12, y = u * 460 * (1 - .22 * w), x = w * 170 * u * u + Math.sin(u * 6 - t * 13) * 24 * u * w; L.push([x, y]); R.push([x + 104 + 60 * w * u, y - 34 * w * u]); }
    shape(c, poly([...L, ...R.reverse()]), '#ffb84a', { lw: 8, shW: 18 }); for (let i = 2; i < 12; i += 3) for (const v of [.3, .72]) { const a = L[i], b = R[12 - i]; c.beginPath(); c.ellipse(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, 9, 9, 0, 0, 7); c.fillStyle = col('#fff0d8'); c.fill(); } });
  const toast = (c, x, y, r) => { c.save(); c.translate(x, y); c.rotate(r); shape(c, q => { q.moveTo(-44, 10); q.lineTo(-46, -14); q.quadraticCurveTo(-62, -34, -30, -38); q.lineTo(30, -38); q.quadraticCurveTo(62, -34, 46, -14); q.lineTo(44, 10); q.closePath(); }, '#c98a4a', { lw: 7, sh: false }); shape(c, rr(-34, -30, 68, 32, 8), '#ffe0a0', { lw: 0, sh: false }); c.restore(); };
  P.reg('drin_toast', c => { shape(c, ell(0, -8, 84, 17), '#ffffff', { lw: 7, shW: 8 }); toast(c, -6, -22, -.05); toast(c, 8, -44, .08); shape(c, rr(-4, -80, 28, 15, 3), '#ffe45a', { lw: 5, sh: false }); });
  P.reg('drin_suppenteller', c => { shape(c, ell(0, -12, 82, 18), '#ffffff', { lw: 7, shW: 10 }); shape(c, ell(0, -15, 58, 11), '#ffb84a', { lw: 5, sh: false }); for (const x of [-24, 6, 28]) line(c, [[x - 9, -14], [x, -20], [x + 9, -13]], 5, '#ffe08a'); });
  P.reg('drin_glas', c => { shape(c, poly([[-26, -84], [26, -84], [21, 0], [-21, 0]]), '#ffb03a', { lw: 7, shW: 8 }); shape(c, poly([[-26, -84], [26, -84], [25, -66], [-25, -66]]), '#e8f6ff', { lw: 5, sh: false }); });

  // Ei mit rotem Stempel, u 0..1: einmal herumgedreht, der Stempel wandert auf die Rueckseite und kommt wieder
  P.reg('drin_ei', (c, o) => { P.draw(c, 'e6_ei', {}, 0); const a = (o.u || 0) * Math.PI * 2, z = Math.cos(a); if (z > .12) shape(c, ell(Math.sin(a) * 17, -9, 8 * z, 9), '#e2453a', { lw: 3, sh: false }); });
  P.reg('drin_eierbecher', (c, o) => { if (o.ei) { c.save(); c.translate(0, -66); P.draw(c, 'drin_ei', {}, 0); c.restore(); } P.draw(c, 'e6_eierbecher', { ei: 0 }, 0); });
  // Anzeigetafel wie in 07_stadion.js: Klingelschild auf die Ecken der Tafel; dach: 1 schneidet am Dach des Hauses ab (Regelbild)
  const tafel = (k, dach) => k.draw(c => {
    if (dach) { c.beginPath(); for (const [i, q] of [[0, 0], [676, 0], [676, 172], [466, 338], [0, 338]].entries()) i ? c.lineTo(...q) : c.moveTo(...q); c.closePath(); c.clip(); }
    const [a, b, d] = ['tafel_ol', 'tafel_or', 'tafel_ul'].map(n => k.p3(n)); c.transform((b.x - a.x) / 1600, (b.y - a.y) / 1600, (d.x - a.x) / 700, (d.y - a.y) / 700, a.x, a.y);
    c.beginPath(); c.rect(22, 22, 1556, 656); c.clip(); c.fillStyle = '#1b1f3a'; c.fillRect(0, 0, 1600, 700);
    c.save(); c.translate(800, 350); c.scale(4.3, 4.3); P.draw(c, 'e6_klingelschild', {}, 0); c.restore();
    c.fillStyle = 'rgba(27,31,58,.16)'; for (let y = 22; y < 680; y += 14) c.fillRect(0, y, 1600, 3); for (let x = 22; x < 1580; x += 14) c.fillRect(x, 0, 3, 700);
  });

  // ---------- Ball und Spieler ----------
  const SCHUSS = [-3.6, -4.0], ZIEL = [2.5, -.05], TF = 1.62, T0 = .16; // T0: Fuss trifft den Ball, Sekunden nach 'Weitschuss'; TF: Flug bis zur Fensterebene
  const flug = s => { const u = s / TF, g = 5.4, z0 = .2, z1 = 1.95, v = (z1 - z0) / TF + g / 2 * TF; return { welt: [SCHUSS[0] + .35 + (ZIEL[0] - SCHUSS[0] - .35) * u, SCHUSS[1] + .25 + (ZIEL[1] - SCHUSS[1] - .25) * u], hoch: z0 + v * s - g / 2 * s * s, spin: s * 420 }; };
  const ball = (k, s, o = {}) => k.prop('e6_ball', { ...flug(s), s: 1.35, ...o });
  const OFFEN = { L: [.62, .5, 'open', 0, 'front'], R: [.62, .5, 'open', 0, 'front'] }, KICK = { L: [.85, .12, 'open', 0, 'front'], R: [.7, .55, 'open', 0, 'back'] };
  // [Figur, x, y, Blick, Arme, Beine, Ausdruck]
  const SP = [['rot1', ...SCHUSS, 35, KICK, 'high', 'determined'], ['rot3', 6.3, -2.6, 150, 'hips', 'stand', 'neutral'], ['weiss1', 4.9, -3.3, 112, 'salute', 'stand', 'curious'], ['rot2', 3.6, -4.1, 100, OFFEN, 'wide', 'surprised'], ['weiss2', 6.6, -4.2, 128, 'cheeks', 'stand', 'surprised']];
  const stehen = (k, je = () => ({}), ab = 0) => [...SP].map((q, i) => [q, i]).slice(ab).sort((a, b) => b[0][2] - a[0][2]).forEach(([[n, x, y, b, arms, legs, emo], i]) => A(k, n, [x, y], b, { arms, legs, emo, look: [0, -.15], noblink: true, noidle: true, ...je(i) }));

  // ================= Stadion, 21:59 =================
  // 1 Regelbild im Dunkeln, dann springt das Flutlicht an
  Z(1, 'stadion_a_tot', k => {
    const L = k.w('Licht'); k.sfx('tick', .3, .6); k.sfx('click', L, .5); if (k.t >= L + .1) tafel(k, 1);
    [...SP].sort((a, b) => b[2] - a[2]).forEach(([n, x, y, b, arms, legs], i) => { const s = L + .03 * i, e = i % 2 ? 'salute' : 'down', erster = n === 'rot1';
      A(k, n, erster ? [[0, x - .75, y - .45], [L + .75, x - .75, y - .45], [L + 1.25, x - .15, y - .1, 'lin']] : [x, y], b, { arms: [[0, 'down'], [s, e], ...(erster ? [[L + .75, 'run']] : [])], legs: erster ? [[0, 'stand'], [L + .75, 'run']] : 'stand', emo: [[0, 'neutral'], [s, 'strain'], [s + .7, 'neutral']] }); });
    A(k, 'schiri', [.9, -4.1], 150, { arms: [[0, 'down'], [L + .06, 'salute'], [L + .8, 'down']], emo: [[0, 'neutral'], [L + .06, 'strain'], [L + .7, 'neutral']] });
    k.prop('e6_ball', { welt: [SCHUSS[0] + .35, SCHUSS[1] + .25], hoch: .14, s: 1.35 });
    // gleiche Faerbung wie tint, aber abschaltbar; nur das Kuechenfenster bleibt hell
    k.screen((c, t) => { const a = t < L ? 1 : t < L + .1 ? .55 : t < L + .17 ? .85 : t < L + .24 ? .25 : 0; if (!a) return; c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = '#3c3a70'; c.beginPath(); c.rect(0, 0, 1920, 1080); c.rect(1106, 692, 184, 158); c.fill('evenodd');
      // Handylichter auf den Raengen, schwenken langsam, bis das Flutlicht kommt
      c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 190; i++) { const an = clamp01((t - .1 - rnd(i + 3) * 1.1) / .15); if (!an) continue; const li = i % 2, u = rnd(i + 11), x = (li ? 1400 + u * 510 : 10 + u * 490) + Math.sin(t * 2.6 + rnd(i) * .8) * 9, y = (rnd(i + 50) < .5 ? 350 + rnd(i + 90) * 150 : 570 + rnd(i + 90) * 160), r = 9, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,252,225,1)'); g.addColorStop(.3, 'rgba(255,244,190,.85)'); g.addColorStop(1, 'rgba(255,230,150,0)'); c.globalAlpha = a * an; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } });
    H.uhr(k, '21:59', .3);
  }, { mood: 'spannung' });
  // 2 Schuss
  Z([1, 'Weitschuss'], 'stadion_a_halb', k => {
    const s = k.t - T0; stehen(k, i => ({ noidle: false }), 1);
    A(k, 'rot1', [[0, SCHUSS[0] - .15, SCHUSS[1] - .1], [T0, ...SCHUSS, 'lin']], 35, { legs: [[0, 'lunge'], [T0 - .1, 'high']], arms: [[0, 'run'], [T0 - .1, KICK]], emo: 'determined', look: [.1, -.3], noblink: true });
    if (s < 0) k.prop('e6_ball', { welt: flug(0).welt, hoch: .14, s: 1.35 }); else ball(k, s); k.sfx('kick', T0, 1);
  }, { weg: 0 });
  // 3 durchs offene Fenster
  Z([1, 'Der'], 'stadion_a_kfen', k => {
    const v = k.w('Der') - 0, V = k.T - k.t, s = k.t + .83 - T0, d = TF + T0 - .83; // d: Ball in der Fensterebene
    const w = k.kf([[0, 0], [d + .04, 0], [d + .26, .68, 'out'], [d + .55, .5], [d + 1.1, .12]]);
    A(k, 'mama', 'kueche', -112, { dx: 140, lean: [[0, 0], [d - .35, 0], [d - .05, 9, 'out'], [d + .5, 9], [d + .8, 2]], look: [[0, -.5, -.4], [d - .2, -.5, -.3], [d + .15, -.7, .1]], kopf: [[0, -10], [d, -10], [d + .3, -45]], emo: 'deadpan', noblink: true });
    if (s < TF + .5) ball(k, s);
    k.prop('drin_gardine', { welt: [2.2, .16], hoch: 2.3, w, s: .92, schatten: 0, unten: 1.6, dick: .02 }); k.sfx('swish', Math.max(0, d - .1), .7);
  }, { weg: [0, .35, 'lin'] });

  // ================= Kueche =================
  const TOPF = [-1.6, 2.12, .925], LAMPE = [-.95, 1.05, 2.4], HOCH = { R: [.18, .93, 'relax'], L: [.95, -.02, 'fist', 0, 'front', undefined, -.1] }, LOEFFEL = { R: [.18, .93, 'relax'], L: [.3, .02, 'fist', 0, 'front', undefined, .72] }, HAELT = { L: { p: 'drin_loeffel', suppe: 1, rot: 8, under: false } };
  const herd = (k, o = {}) => { k.prop('e6_topf', { welt: TOPF, ball: o.leer ? 0 : 1, dampf: 1, breit: .2 }); };
  const duHerd = (k, o = {}) => A(k, 'du13o', [-2.05, 1.35], 5, { arms: HOCH, hold: { L: { ...HAELT.L, rot: -26 } }, emo: 'neutral', look: [.5, .3], ...o });
  P.reg('drin_lampe', (c, o, t) => { P.draw(c, 'e6_lampe', { art: 'kueche', stark: 1, t0: o.t0, an: 0 }, t); if (t < o.t0) return; const u = t - o.t0; c.rotate(Math.sin(u * 7) * 24 * Math.exp(-u * .9) * Math.PI / 180); c.translate(0, 182); P.draw(c, 'drin_klecks', {}, t); }); // Klecks schwingt mit
  const lampe = (k, t0) => { k.prop('drin_lampe', { welt: LAMPE, t0, schatten: 0, unten: 1.6 }); for (let i = 0; i < 9; i++) { const a = k.t - t0 - .2 - i * .42; if (a > 0 && a < .6) k.prop('drin_tropfen', { welt: [LAMPE[0] - .03, LAMPE[1] - .03], hoch: LAMPE[2] - .68 - 4.9 * a * a, schatten: 0 }); } };
  // 4 Ball sitzt im Topf
  Z([1, 'landet'], 'kueche_sf_herd', k => {
    const a = .24, da = k.t >= a, u = clamp(k.t / a), A0 = [.0, 2.2, 1.75]; herd(k, { leer: !da });
    duHerd(k, { emo: [[0, 'neutral'], [a, 'deadpan']], look: [[0, .8, -.2], [a, .6, .3]], noblink: true });
    if (!da) k.prop('e6_ball', { welt: [A0[0] + (TOPF[0] - A0[0]) * u, A0[1] + (TOPF[1] - .1 - A0[1]) * u], hoch: A0[2] + .55 * u - 1.05 * u * u, s: 1.35, spin: 700 * u, schatten: 0, tiefe: -.7 });
    lampe(k, a); const p = k.p3(TOPF[0], TOPF[1], 1.2); if (da) k.fx('burst', { x: p.x, y: p.y, t0: a, n: 14, colors: ['#ffb84a', '#ffe08a'], shape: 'drop', s: .8 }); k.sfx('splash', a, .9);
  }, { weg: [0, .15, 'lin'] });
  // 5 Schiedsrichter kommt, tritt sich die Schuhe ab
  Z(2, 'kueche_sf_herd', k => {
    const g = .72; herd(k); duHerd(k, { look: [[0, .6, .3], [.35, .9, 0]], noblink: true }); lampe(k, -.77);
    const x = [.72, 1.35]; A(k, 'schiri', [[0, ...x], [g, ...x], [1.48, -.35, 1.5, 'lin']], 175, { legs: [[0, 'stand'], [g, 'walk']], arms: [[0, 'down'], [g, 'walk']], dx: k.t < g ? Math.sin(k.t * 17) * 9 : 0, dy: k.t < g ? -Math.abs(Math.sin(k.t * 17)) * 5 : 0, look: [0, .7], pitch: [[0, .4], [g, .4], [g + .3, 0]], emo: 'neutral' }); k.sfx('door', .02, .4);
  }, { weg: [.15, .4, 'lin'] });
  // 6 guckt in den Topf
  Z([2, 'guckt'], 'kueche_sf_herd', k => {
    herd(k); duHerd(k, { look: [.5, .3], noblink: true });
    A(k, 'mama', [[0, .6, 1.86], [.4, .5, 1.88]], 205, { arms: { L: [.18, .93, 'relax'], R: [.3, .32, 'palm', 0, 'front', undefined, .8] }, hold: { R: { p: 'e6_deckel', y: -6, s: .9, under: false } }, emo: 'neutral', look: [.1, 0] });
    A(k, 'schiri', [-.4, 1.72], 208, { lean: [[0, 0], [.45, -16, 'io']], pitch: [[0, .1], [.45, .5]], look: [.7, .9], arms: 'behind', emo: 'neutral', noblink: true });
    lampe(k, -2.29); k.sfx('drip', .3, .4);
  }, { weg: .45, cam: [880, 560, 1.15] });
  // 7 War der drin?
  Z(3, 'kueche_sw_tisch', k => {
    k.prop('drin_suppenteller', { welt: [2.38, .55, .745], breit: .16 });
    A(k, 'du13o', [2.25, 1.65], [[0, -150], [.4, -150], [.78, -20]], { arms: LOEFFEL, hold: { L: { ...HAELT.L, rot: k.kf([[0, -14], [.4, -14], [.78, 24, 'io']]) } }, emo: 'deadpan', noblink: true, look: [[0, -.4, 0], [.36, -.4, 0], [.6, .6, .3]] });
    H.sitzt(k, 'matti', 'stuhlr', 188, { emo: 'neutral', noblink: true, look: [0, .1], arms: { L: [.1, .5, 'relax', 0, 'front', undefined, .6], R: [.1, .5, 'relax', 0, 'front', undefined, .6] } });
    A(k, 'schiri', [1.25, 1.45], 4, { emo: 'neutral', noblink: true, arms: 'behind', look: [.3, 0] });
  }, { weg: .5, cam: [1120, 520, 1.2] });
  // 8 Klack
  Z(4, 'flur_a_schloss', k => { H.klack(k, k.w('Klack')); H.uhr(k, '22:00', k.w('Klack') + .1, 'rechts'); });

  // ================= Stadion ohne Haus =================
  // 9 Regelbild ohne Haus, alle noch wie eben
  Z(5, 'stadion_o_tot', k => { tafel(k); stehen(k, i => i === 0 ? { noidle: false } : i === 2 ? { noblink: false, blinz: .55 } : {}); }, { mood: 'schleich' });
  // 10 sechzigtausend
  Z([5, 'sechzigtausend'], 'stadion_o_weit', k => { tafel(k); stehen(k); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.05, 'lin']]); k.sfx('gasp', .1, .4); });
  // 11 Dreirad
  Z(6, 'stadion_o_weit', k => {
    H.uhr(k, '22:05', .1); tafel(k); stehen(k); k.prop('e6_dreirad', { welt: [[0, -24, -9], [k.d, -9.5, -3.6, 'lin']], fahrer: 'ole2', lampen: 1, v: 5 }); k.sfx('engine', .05, .3);
  }, { cam: [860, 560, 1.2] });
  // 12 haelt am Viereck
  const HALT = [-.5, -1.9]; // Kasten rechts von rot1, sonst steht er davor
  Z([6, 'bis'], 'stadion_o_tot', k => {
    const h = .5, ab = .78; tafel(k); k.prop('e6_dreirad', { welt: [[0, -6.4, HALT[1]], [h, ...HALT, 'out']], fahrer: k.t < ab ? 'ole2' : undefined, lampen: 1, v: k.kf([[0, 6], [h, 0]]), steht: k.t > h ? 1 : 0 });
    if (k.t >= ab) A(k, 'ole2', [[ab, HALT[0] + .2, HALT[1] - .35, .5], [ab + .22, HALT[0] + .45, HALT[1] - .5, 0, 'in']], -30, { ...H.PIZZA, noblink: true });
    stehen(k, i => i === 0 ? { noidle: false } : {}); k.sfx('squeak', h - .15, .5);
  });
  // 13 Einmal Margherita?
  Z(7, 'stadion_o_tot', k => { tafel(k);
    k.prop('e6_dreirad', { welt: HALT, lampen: 1, v: 0, steht: 1 }); stehen(k, i => i === 0 ? { noidle: false } : {});
    A(k, 'ole2', [1.3, -3.6], -62, { ...H.PIZZA, look: [.1, -.1], noblink: true });
  }, { cam: [960, 640, 1.2] });

  // ================= Fruehstueck =================
  const TP = .745, tisch = (k, o = {}) => {
    k.prop('drin_glas', { welt: [2.5, .5, TP], breit: .06 }); if (o.becher) k.prop('drin_eierbecher', { welt: o.becher, ei: o.ei, breit: .07, s: 1.1 });
    k.prop('drin_toast', { welt: [1.75, .35, TP], breit: .14 }); k.prop('e6_ball', { welt: [2.4, .95, TP], hoch: .13, s: 1.15, nudel: 1, breit: .1 }); };
  const familie = (k, o = {}) => { H.sitzt(k, 'du13p', 'stuhlr', 170, { emo: 'neutral', look: [-.1, 0], arms: 'lap', ...(o.du || {}) }); H.sitzt(k, 'matti', 'stuhll', 25, { emo: 'neutral', look: [.2, 0], ...(o.matti || {}) }); };
  const SCH = { sp: { serviette: 1 } };
  // 14 am naechsten Morgen
  Z(8, 'kueche_tg_tisch', k => {
    familie(k, { du: { look: [[0, -.2, 0], [1.6, -.2, 0], [1.8, -.1, .5]] } });
    H.sitzt(k, 'schiri', 'stuhlh', -95, { ...SCH, emo: 'neutral', arms: H.BEIDE(.5, .6), look: [[0, .2, .3], [1.2, .2, .3], [1.5, .5, 0]], talk: k.t < 2.2 ? .12 + .12 * Math.sin(k.t * 13) : 0 });
    tisch(k); k.sfx('munch', .3, .3);
  }, { mood: 'gemuetlich', weg: [0, .8, 'lin'] });
  // 15 Ihr Ei.
  Z(9, 'kueche_tg_tischg', k => {
    const h = .42, B = [1.75, 1.08, TP], u = k.t < h; H.sitzt(k, 'matti', 'stuhll', 25, { emo: 'neutral', look: [.2, 0], dx: -34 }); // DU sitzt rechts ausserhalb des Ausschnitts
    H.sitzt(k, 'schiri', 'stuhlh', -95, { ...SCH, emo: 'neutral', arms: 'lap', look: [.1, .6], noblink: true, dx: 22 });
    A(k, 'mamah', [1.08, 1.58], -35, { emo: 'neutral', look: [.3, .5], noblink: true, arms: [[0, { L: [.18, .93, 'relax'], R: [.12, .3, 'grip', 0, 'front', undefined, .8] }], [h, { L: [.18, .93, 'relax'], R: [.12, .42, 'open', 0, 'front', undefined, .8] }]], hold: u ? { R: { p: 'drin_eierbecher', ei: 1, y: 14, s: 1.1, under: true } } : null });
    tisch(k, { becher: u ? null : B, ei: 1 }); k.sfx('tock', h, .4);
  }, { weg: .5, cam: [865, 540, 1.15] });
  // 16 Mittel. (Mama aus dem Off)
  Z(10, 'kueche_tg_tisch', k => {
    familie(k, { du: { noblink: true, look: [-.1, .1] }, matti: { noblink: true } });
    H.sitzt(k, 'schiri', 'stuhlh', -95, { ...SCH, emo: 'neutral', look: [[0, .8, .1], [.66, .8, .1], [.8, 0, .1]], noblink: true, pitch: [[0, 0], [.7, 0], [.82, .42], [.94, 0]], arms: { L: [.18, .8, 'relax', 0, 'front', undefined, .3], R: [.5, -.2, 'grip', 0, 'front', undefined, .5] }, hold: { R: { p: 'drin_ei', y: -58, s: 1.7, u: k.kf([[0, 0], [.08, 0], [.62, 1, 'io']]), under: true } } });
    tisch(k, { becher: [1.75, 1.08, TP] });
  }, { weg: .8, cam: [1010, 500, 1.2] });
};
