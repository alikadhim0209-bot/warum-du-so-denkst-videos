// Folge 6, Kapitel 4 "margherita": Montag 21:50 bis Dienstag 6:00. Kueche, Flur, Luecke in der Lindenstrasse, Regel-Montage, Zuschauerfrage.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, gang } = H, { P, shape, line, smooth, col, INK, rnd } = T;
  const HE = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  P.reg('e6a_marg_blatt', c => { shape(c, smooth([[-46, 6], [-16, -24], [30, -20], [54, 0], [26, 22], [-18, 22]]), '#e08a3a', { lw: 7, shW: 8 }); line(c, [[-62, 10], [40, 0]], 6, '#a85a24'); });

  P.reg('e6a_marg_gabel', c => { shape(c, T.rr(-8, -20, 16, 100, 8), '#dfe4ee', { lw: 6, sh: false }); shape(c, T.rr(-24, -58, 48, 44, 12), '#dfe4ee', { lw: 6, sh: false }); for (const x of [-19, 0, 19]) shape(c, T.rr(x - 6, -104, 12, 56, 5), '#dfe4ee', { lw: 5, sh: false }); });
  P.reg('e6a_marg_messer', c => { shape(c, T.rr(-9, -10, 18, 90, 8), '#dfe4ee', { lw: 6, sh: false }); shape(c, smooth([[-10, -8], [-12, -92], [4, -108], [16, -80], [14, -8]]), '#eef1f8', { lw: 6, sh: false }); });

  P.reg('e6a_marg_uhr', c => { shape(c, T.rr(-15, -36, 30, 72, 8), '#33344e', { lw: 6, sh: false }); shape(c, T.ell(0, 0, 25), '#ffffff', { lw: 7, sh: false }); line(c, [[0, 0], [-9, -6]], 6); line(c, [[0, 0], [8, -14]], 4, '#e2453a'); });
  P.reg('e6a_marg_nummer', (c, o) => { shape(c, T.rr(-54, -64, 108, 128, 10), o.an ? '#fffbe8' : '#4a4a86', { lw: 8, sh: false }); H.tx(c, String(o.n), 0, 6, 104, INK); });
  P.reg('e6a_marg_rad', (c, o, t) => { c.save(); c.globalAlpha *= .34; c.fillStyle = '#1b1a4a'; for (const [x, w] of [[650, 230], [-900, 260], [-120, 900]]) { c.beginPath(); c.ellipse(x, 4, w, 34, 0, 0, 7); c.fill(); } c.restore(); P.draw(c, 'e6_dreirad', o, t); });
  P.reg('e6a_marg_schirm', (c, o, t) => { c.rotate(Math.PI); c.translate(0, 250); P.draw(c, 'e6_regenschirm', { zu: 1 }, t); }); // steht auf der Spitze, Ursprung am Boden

  // ---------- Kueche ----------
  const LAMPE = [.12, 1.3, 2.4];
  const HOERER = { arms: { L: [.18, .93, 'relax'], R: [.3, -.3, 'grip', 0, 'front', undefined, .3] }, hold: { R: { p: 'e6_handy', hinten: 1, rot: 12, s: .9, y: -20 } } };
  const zeigt = (x, y) => ({ ...HOERER.arms, L: [x, y, 'palm', 0, 'front', undefined, .5] });
  const besteck = { arms: { L: [.1, .42, 'fist', 0, 'front', undefined, .6], R: [.1, .42, 'fist', 0, 'front', undefined, .6] }, hold: { L: 'e6a_marg_messer', R: 'e6a_marg_gabel' } };
  const wartende = (k, d = {}, m = {}) => { // DU hinten, Matti links am Tisch
    H.sitzt(k, 'mattib', [1.07, .7], 0, { z: .62, ...besteck, emo: 'neutral', ...m }); H.sitzt(k, 'du13o', [2.08, 1.5], -90, { z: .46, ...besteck, emo: 'deadpan', ...d }); };
  // ---------- Flur ----------
  const regal = k => { k.prop('e6_schuhe_mama', { welt: 'paar1' }); k.prop('e6_skischuhe', { welt: 'paar3' }); k.prop('e6_stiefel', { welt: 'paar5' }); k.prop('e6_hausschuhe', { welt: 'hausschuhe', vorn: 1 }); k.prop('e6_ladekabel', { welt: 'steckdose', schatten: 0, tiefe: -.5, ende: [105, 312], unten: 1.2 }); };
  // ---------- Luecke ----------
  const draussen = (k, o = {}) => k.prop('e6_turnschuhe', { welt: [0, -.6], vorn: 1, ...o });
  const rad = (k, x, y, o = {}) => k.prop('e6a_marg_rad', { welt: [x, y], steht: 1, weit: 6.2, gross: 3.2, unten: .7, schatten: 0, dick: .3, ...o });
  const ole = (k, p, b, o = {}) => A(k, 'ole1', p, b, { emo: 'deadpan', ...o });
  const autos = (k, t0 = 0) => { const n = ['fahrer1', 'fahrer2', 'fahrer3', 'fahrer4', 'fahrer5', 'fahrer6']; // Kreisverkehr vor dem Regelbild: hinten eng, vorn weiter
    for (let i = 0; i < 6; i++) { const x = ((i * 5.4 + (k.t + t0) * 4.6) % 32.4) - 16; k.prop('e6_auto', { welt: [x, -6.5], f: H.AUTOF[i % 6], fahrer: n[i], v: 4.6 }); }
    for (let i = 0; i < 4; i++) { const x = ((i * 6.6 + 2 + (k.t + t0) * 5.2) % 26.4) - 13; k.prop('e6_auto', { welt: [x, -9.5], f: H.AUTOF[(i + 3) % 6], fahrer: n[(i + 2) % 6], v: 5.2 }); } };

  // ===== 21:50, Mama bestellt =====
  Z(1, 'kueche_sw_tisch', k => {
    wartende(k, { look: [.7, 0], kopf: 20 }, { look: [.5, -.1] });
    gang(k, 'mama', [3.3, .85], [3.14, 1.42], .2, 1.9, { blick: [[1.6, 178], [2.4, 215]], ...HOERER, arms: [[0, HOERER.arms], [1.0, zeigt(.7, .3)], [2.2, zeigt(.7, .3)], [2.7, HOERER.arms]], emo: 'smug' });
    k.text('21:50', { at: [1120, 82], size: 110, t0: .15, t1: 1.45, color: '#ffe28a', style: 'pop' }); k.sfx('tick', .15, .5);
  }, { mood: 'gemuetlich' });
  Z([1, 'bestellt'], 'kueche_sw_tischg', k => {
    A(k, 'mama', [-1.62, 1.35], -52, { ...HOERER, arms: [[0, zeigt(.5, .52)], [.2, zeigt(.5, .52)], [.8, zeigt(.95, .5)]], emo: 'smug', look: [.3, .6] });
    wartende(k, { look: [-.6, .1], kopf: -25 }, { look: [.2, 0] });
  });
  Z(2, 'kueche_sw_tisch', k => {
    wartende(k, { look: [.7, 0], kopf: 20 }, { look: [.5, 0] });
    A(k, 'mama', [3.14, 1.42], -130, { ...HOERER, arms: { ...HOERER.arms, L: [-.18, .32, 'palm', 0, 'front', undefined, .5] }, emo: 'smile' });
  }, { cam: [1020, 500, 1.18] });
  Z([2, 'Ruhige'], 'kueche_sw_tischg', k => {
    wartende(k, { kopf: [[.05, 35], [.4, -22]], look: [-.7, .2], noblink: true }, { kopf: [[.3, 0], [.65, 30]], look: [.7, -.1], noblink: true });
  }, { cam: [1080, 475, 1.13], weg: .5 });
  Z([2, 'Da'], 'kueche_sw_tisch', k => {
    wartende(k, { look: [0, .2], noblink: true }, { look: [0, 0], noblink: true });
    A(k, 'mama', [3.14, 1.42], -135, { ...HOERER, arms: [[0, HOERER.arms], [.75, { L: [.18, .93, 'relax'], R: [.1, .45, 'grip', 0, 'front', undefined, .6] }]], emo: 'smug', noblink: true });
    k.sfx('tick', .9, .3);
  }, { weg: .5 });

  // ===== 22:00, Klack ohne Papa =====
  Z(3, 'flur_a_tot', k => { regal(k); H.uhr(k, '22:00', .1, 'rechts'); }, { mood: 'schleich' });
  Z([3, 'Klack'], 'flur_a_schloss', k => { H.klack(k, .14); });
  Z([3, 'Dabei'], 'flur_a_schuhe', k => {
    regal(k);
    const x = k.kf([[0, 420], [.35, 0, 'out']]);
    A(k, 'mama', 0, 0, { at: [1800 + x, 1130, 455], dreh: -48, rot: -20, emo: 'neutral', look: [-.9, .1] });
    A(k, 'du13o', 0, 0, { at: [1940 + k.kf([[0, 420], [.12, 420], [.5, 0, 'out']]), 1375, 455], dreh: -42, rot: -26, emo: 'deadpan', look: [-.9, 0] });
  });

  // ===== 22:05, Ole =====
  Z(4, 'linde_l_weit', k => {
    const x = k.kf([[0, 33], [k.d, 21, 'lin']]), p = k.p3(x, -5.5, 1.35);
    k.prop('e6_dreiradfront', { welt: [x, -5.5], lampen: 1, fahrer: 'ole1' });
    k.fx('glow', { x: p.x + Math.sin(k.t * 8) * 3, y: p.y, r: 95, rgb: '255,233,168', a: .95 });
    H.uhr(k, '22:05', .15); k.sfx('engine', 0, .4);
  });
  Z([4, 'auf'], 'linde_l_halb', k => { // Kamera genau auf dem zweiten Stuetzbild, sonst reissen die Baumraender
    draussen(k);
    rad(k, 0, 0, { welt: [[0, 1.9, -4.9], [1.1, -.95, -4.9, 'out']], flip: 1, s: .6, tiefe: -.6, lampen: 1, fahrer: 'ole1', karton: 1, v: [[0, 4], [1.05, 0]], steht: k.t > 1.15 ? 1 : 0, fpose: { emo: 'deadpan', kopf: k.kf([[1.25, 0], [1.65, -40]]) } });
    k.cam([[0, 940, 545, 1.0], [k.d, 975, 554, 1.045, 'lin']]);
    k.sfx('engine', 0, .5); k.sfx('squeak', 1.0, .5);
  }, { weg: 1 });
  Z([4, 'Am'], 'linde_l_ole', k => { rad(k, 1.5, -5.0, { fahrer: 'ole1', karton: 1, steht: 0, fpose: { emo: 'deadpan', kopf: k.kf([[1.0, 0], [1.6, -45]]) }, lampen: 0 }); });
  Z([4, 'Er'], 'linde_l_ole', k => {
    rad(k, 2.6, -5.4, { lampen: 0 });
    A(k, 'ole1', [[.95, 1.55, -4.5], [2.15, .95, -3.5, 'lin']], 120, { emo: 'smug', arms: [[0, { L: [.18, .93, 'relax'], R: [.36, -.8, 'grip', 0, 'front', undefined, .2] }], [.75, 'down']], rot: [[.15, 0], [.3, 2], [.5, -1.5], [.65, 0]], legs: [[0, 'stand'], [.95, 'walk']] });
  }, { cam: [960, 500, 1.1] });
  Z([4, 'Immer'], 'linde_l_ole', k => {
    rad(k, 2.9, -5.6, { lampen: 0 });
    const o = ole(k, [.5, -2.75], 105, { arms: { L: [.34, .34, 'grip', 0, 'front', undefined, .6], R: [-.16, .3, 'fist', 0, 'front', undefined, .6] }, hold: { L: { p: 'e6_bestellzettel', s: .9 } }, look: [k.kf([[.55, .5], [.75, -.9], [1.05, -.9], [1.2, 0]]), k.kf([[1.05, 1], [1.2, 0]])], pitch: [[0, .45], [1.05, .45], [1.2, 0], [1.35, .55], [1.52, 0]] });
    k.prop('e6a_marg_uhr', { at: [o.handR[0] + 62, o.handR[1] + 2, o.ppm || 700] });
    k.sfx('tick', .3, .4);
  }, { weg: .5 });
  // die gebaute 9 steckt in dieser Kamera hinter dem Verkehrsschild, deshalb haengen hier beide Nummern als Requisit
  const nummern = (k, t5 = -9, t9 = -9) => { for (const [n, x, t0] of [[5, -6, t5], [9, 6.4, t9]]) { const u = Math.min(1, Math.max(0, (k.t - t0) / .3)), p = k.p3(x, .5, 2.44), an = k.t >= t0; if (an) k.fx('glow', { x: p.x, y: p.y, r: 95, rgb: '255,236,170', a: .35 + .4 * (1 - u) }); k.prop('e6a_marg_nummer', { n, an, welt: [x, .5], hoch: 2.44, s: an ? 1.15 + .5 * Math.sin(u * Math.PI) : 1.15, schatten: 0 }); } };
  Z(5, 'linde_l_tot', k => { draussen(k); nummern(k, k.w('fünf'), k.w('neun')); k.sfx('ding', k.w('fünf'), .3); k.sfx('ding', k.w('neun'), .3); });
  Z([5, 'Dazwischen'], 'linde_l_matte', k => { draussen(k); });
  Z(6, 'linde_l_ole', k => {
    rad(k, 2.9, -5.6, { lampen: 0 });
    ole(k, [.5, -2.75], 105, { arms: { L: [-.12, .3, 'grip', 0, 'front', undefined, .75], R: [-.12, .3, 'grip', 0, 'front', undefined, .75] }, hold: { L: { p: 'e6_bestellzettel', rot: [[1.25, 0], [1.6, 180]], x: 20 } }, look: [[0, -.5, 1], [.9, .1, 1]], pitch: .5, noblink: true });
    k.sfx('paper', 1.25, .4);
  }, { cam: [960, 560, 1.2], weg: .5 });
  Z([6, 'Dann'], 'linde_l_ole', k => { // Finger frei vor der leeren Strasse: heben, einmal druecken, zurueck, warten
    const hin = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] }, vor = v => ({ ...hin, L: [v, -.12, 'point', 0, 'front'] }), t = k.w('klingelt') + .25;
    const o = ole(k, [-.42, -3.05], 0, { blick: undefined, dreh: -62, arms: [[0, hin], [.12, hin], [t - .2, vor(.72)], [t, vor(1.0)], [t + .2, vor(1.0)], [t + .45, vor(.7)], [t + 1.2, vor(.7)], [t + 1.65, hin]], look: [-.8, 0], noblink: true });
    k.draw(c => { const u = (k.t - t) / .4; if (u > 0 && u < 1) for (const a of [-.7, 0, .7]) { const X = o.handL[0] - 62, Y = o.handL[1], q = 26 + 30 * u; c.globalAlpha = 1 - u; line(c, [[X - Math.cos(a) * q, Y + Math.sin(a) * q], [X - Math.cos(a) * (q + 34), Y + Math.sin(a) * (q + 34)]], 9, '#ffe28a'); } });
    k.sfx('ding', t, .7);
  });
  const oletot = (k, o = {}) => ole(k, [.1, -1.5], 0, { blick: undefined, dreh: 98, ...H.PIZZA, arms: { R: [.18, .93, 'relax'], L: [.72, .16, 'palm', 0, 'front', undefined, .4] }, noblink: true, ...o });
  Z(7, 'linde_l_tot', k => { nummern(k); draussen(k, { welt: [-.25, -.6] }); oletot(k); });

  // ===== drinnen schwarz =====
  const stehkaffee = (k, o = {}) => A(k, 'mama', [.86, 1.15], -125, { emo: 'deadpan', hold: { R: { p: 'e6_mamatasse', y: 20 } }, arms: H.HALTEN('R', .3), ...o });
  const stehschlaf = (k, o = {}) => { const r = A(k, 'du13p', [-.12, 1.62], 0, { blick: undefined, dreh: -84, emo: 'sleep', arms: 'down', rot: -11, noblink: true, ...o }); return r; };
  const tassen = (k, t) => { for (const x of [-.66, -.5]) k.prop('e6_mamatasse', { welt: [x, 1.95, .92], f: x > -.6 ? '#ffb84a' : '#f07a5a', s: .55, schatten: .4, ...(t !== undefined ? { hoch: H.huepf(t, .12) } : {}) }); };
  Z(8, 'kueche_sw_fen', k => {
    H.lampe(k, LAMPE, { an: 0 });
    A(k, 'du13p', [-.42, 1.5], 90, { arms: [[0, 'down'], [.5, { R: [.18, .93, 'relax'], L: [.82, -1.08, 'open'] }]], kopf: [[.9, 0], [1.4, 50], [2.1, -40]] });
  }, { mood: 'schleich', cam: [980, 540, 1.05] });
  Z([8, 'Keine'], 'flur_a_tuer', k => {
    regal(k);
    const m = A(k, 'mattib', [-2.42, .55], 140, { arms: { L: [.18, .93, 'relax'], R: [1.02, -.42, 'grip', 0, 'front', undefined, .2] }, look: [-.4, -.6] });
    const h = m.handR, b = k.p3(-3.06, 1.0, 1.66), bx = b.x + Math.sin(k.t * 2.2) * 34, w = Math.atan2(b.y - h[1], bx - h[0]);
    k.draw(c => { const R = 74, n = [-Math.sin(w), Math.cos(w)]; c.fillStyle = 'rgba(255,240,180,.26)'; c.beginPath(); c.moveTo(h[0] + n[0] * 14, h[1] + n[1] * 14); c.lineTo(bx + n[0] * R, b.y + n[1] * R); c.lineTo(bx - n[0] * R, b.y - n[1] * R); c.lineTo(h[0] - n[0] * 14, h[1] - n[1] * 14); c.fill(); c.fillStyle = 'rgba(255,244,200,.34)'; c.beginPath(); c.arc(bx, b.y, R, 0, 7); c.fill(); });
    k.prop('e6_taschenlampe', { at: [h[0], h[1], 640], rot: w * 180 / Math.PI });
  });
  Z([8, 'Bis'], 'kueche_sw_fen', k => {
    k.prop('e6_vorhang', { welt: 'vorhang', auf: 0 }); tassen(k); H.lampe(k, LAMPE, { an: 0 });
    const d = stehschlaf(k); stehkaffee(k, { arms: [[0, H.HALTEN('R', -.02)], [.55, H.HALTEN('R', -.02)], [.95, H.HALTEN('R', .3)]] }); k.fx('zzz', { x: d.head[0] + 90, y: d.head[1] - 170 }); k.sfx('sip', .25, .3);
  });
  Z(9, 'kueche_sw_fen', k => {
    k.prop('e6_vorhang', { welt: 'vorhang', auf: 0 }); tassen(k, .04); H.lampe(k, LAMPE, { rums: .04, an: 0 });
    stehschlaf(k, { emo: [[0, 'sleep'], [.3, 'tired']], rot: [[0, -11], [.3, -3]] }); stehkaffee(k); H.rums(k, .04);
  });
  const verkehr = (k, w = 0) => { for (let i = 0; i < 3; i++) k.prop('e6_auto', { welt: [((i * 5 + w + k.t * 4.4) % 15) - 7, 9.25, -.16], f: H.AUTOF[i + 1], fahrer: 'fahrer' + (i + 1), v: 4.4 }); };
  Z([9, 'Mama'], 'kueche_kr_fen', k => { // Mama fasst den rechten Vorhang an der Kante und zieht ihn mit
    verkehr(k); H.lampe(k, LAMPE, { an: 0 }); k.prop('e6_vorhang', { welt: 'vorhang', auf: [[.25, 0], [.8, 1, 'io']] }); tassen(k);
    stehschlaf(k, { welt: [-.78, 1.45], emo: 'tired', rot: 0, dreh: [[.35, -84], [1.05, -165]] });
    const zug = v => ({ R: [v, -.5, 'grip', 0, 'front'], L: [.18, .93, 'relax'] });
    A(k, 'mama', [.72, 1.42], 90, { arms: [[0, zug(1.05)], [.2, zug(1.05)], [.62, zug(.42)]] });
    k.sfx('swish', .25, .4); k.sfx('engine', .6, .4);
  });
  Z(10, 'kueche_kr_fen', k => {
    verkehr(k, 3); H.lampe(k, LAMPE, { an: 0 }); k.prop('e6_vorhang', { welt: 'vorhang', auf: 1 });
    A(k, 'mama', [.82, .95], 0, { blick: undefined, dreh: -42, emo: 'smug', noblink: true, look: [-.5, 0], pitch: [[.2, 0], [.45, .35], [.75, 0]], arms: H.HALTEN('R', .3), hold: { R: { p: 'e6_mamatasse', y: 20 } } });
  }, { cam: [1010, 500, 1.18] });

  // ===== die Regel: eine Kamera, nichts wackelt, sonst sitzt das Haus nicht auf dem Bildpunkt =====
  Z(11, 'kreisel_t_tot', k => { autos(k); k.sfx('engine', .1, .3); }, { mood: 'neugierig' });
  Z([11, 'Um'], 'linde_n_tot', k => { nummern(k); H.uhr(k, '22:00', .05); const p = k.p3(-1.95, 2.6, 9.55); k.draw(c => { for (let i = 0; i < 4; i++) { const u = (k.t * .5 + i / 4) % 1; c.globalAlpha = .5 * Math.sin(u * Math.PI); c.fillStyle = '#c9cce6'; c.beginPath(); c.arc(p.x + u * 46 + Math.sin(u * 6) * 6, p.y - u * 78, 10 + u * 20, 0, 7); c.fill(); } }); });
  Z([11, 'verschwindet'], 'linde_l_tot', k => { nummern(k); draussen(k); H.staub(k, [-3.62, -.5], .02, { links: 1, s: 2.4, d: .8, tiefe: -2.8 }); H.staub(k, [4.78, -.5], .02, { s: 2.4, d: .8, tiefe: -2.8 });
    const u = k.t / k.d; k.prop('e6a_marg_blatt', { welt: [1.9 - 1.6 * u + .25 * Math.sin(u * 9), -.3], hoch: 3.6 - 3.0 * u, rot: 40 * Math.sin(u * 9), s: 1.3, schatten: 0 }); // ein Blatt segelt dahin, wo eben das Haus war
    k.sfx('plopp', 0, .7); k.sfx('click', .02, .6); });
  Z([11, '=um'], 'kreisel_t_tot', k => { for (let i = 0; i < 2; i++) k.prop('e6_auto', { welt: [-11.2 - 5.4 * i + 4.6 * k.t, -6.5], f: H.AUTOF[i * 2], fahrer: 'fahrer' + (i + 2), v: 4.6 }); H.staub(k, [-3.62, -.5], .02, { links: 1, s: 3 }); H.staub(k, [4.78, -.5], .02, { s: 3 }); H.uhr(k, '6:00', .05); k.sfx('bigthud', 0, .8); });
  Z([11, 'Was'], 'flur_a_tot', k => {
    regal(k);
    k.prop('e6a_marg_schirm', { welt: [-3.12, .05], rot: [[.35, 7], [.85, -80, 'in'], [.95, -74], [1.05, -80]], schatten: .5 }); k.sfx('thud', .85, .3);
    A(k, 'mama', [-2.36, .3], -50, { emo: 'deadpan', look: [0, 0], arms: H.HALTEN('L', .3), hold: { L: { p: 'e6_mamatasse', y: 20 } } });
    A(k, 'mattib', [-1.56, .1], -60, { emo: 'neutral' });
  });
  Z([11, 'draußen'], 'linde_l_matte', k => {
    draussen(k); const u = k.t / k.d;
    k.prop('e6a_marg_blatt', { welt: [-1.15 + 2.2 * u, -.75 + .2 * Math.sin(u * 5)], hoch: .16 + .13 * Math.abs(Math.sin(u * 8)), rot: u * 420, s: .75, schatten: .5 }); k.sfx('wind', .1, .3);
  }, { cam: [960, 560, 1.12] });
  Z([11, '=Das'], 'flur_a_tuer', k => {
    regal(k); gang(k, 'du13p', [-2.85, .62], [-2.45, .25], .35, .95, { emo: 'deadpan', blick: -50, look: [0, .1] });
  }, { weg: .5 });

  // ===== Frage an alle =====
  Z(12, 'linde_l_ole', k => {
    rad(k, 2.9, -5.6, { lampen: 0 });
    const ohr = { L: [.18, .93, 'relax'], R: [.36, -.78, 'grip', 0, 'front', undefined, .2] };
    ole(k, [.5, -2.75], 105, { arms: [[0, HE], [.35, ohr], [.85, ohr], [1.35, H.HALTEN('R', .1)]], hold: [[0, {}], [.7, { R: { p: 'e6_kuli', rot: 160 } }]], look: [0, 0] });
  }, { mood: 'froehlich' });
  Z([12, 'Schreib'], 'linde_l_ole', k => { H.gross(k, 'e6_karton', { wo: 1, stift: 1, s: 2.45, y: 560, rot: [[0, -4], [k.d, -2, 'lin']], grund: '#2b3a78' }); k.sfx('paper', .05, .4); });
  Z([12, 'Ole'], 'linde_l_tot', k => {
    nummern(k); draussen(k, { welt: [-.25, -.6] }); 
    ole(k, [.1, -1.5], 0, { blick: undefined, dreh: [[.95, 98], [1.3, 8]], arms: [[0, { R: [.6, .1, 'point'], L: [.72, .16, 'palm', 0, 'front', undefined, .4] }], [.22, { R: [1.05, -.1, 'point'], L: [.72, .16, 'palm', 0, 'front', undefined, .4] }], [.45, { R: [1.05, -.1, 'point'], L: [.72, .16, 'palm', 0, 'front', undefined, .4] }], [.85, { R: [.18, .93, 'relax'], L: [.72, .16, 'palm', 0, 'front', undefined, .4] }]], hold: H.PIZZA.hold, noblink: true }); k.sfx('ding', .3, .6);
  });
};
