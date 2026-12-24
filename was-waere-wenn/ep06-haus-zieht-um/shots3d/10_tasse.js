// Kapitel 10: Raststaette, Riesentasse, 72 Laster. Samstag 6:02, strahlend.
// Schranke: Arm liegt quer ueber der Fahrbahn (Welt-y), deshalb hier perspektivisch gezeichnet (e6_schranke ist nur seitlich zu gebrauchen); ebenso die Flanke der Laster in 'reihe'.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, gang } = H, { P, shape, line, ell, poly, rr, col, INK } = T;
  const NAMEN = ['laster1', 'laster2', 'laster3'], cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  // ---------- Requisiten ----------
  P.reg('tasse_mama', (c, o, t) => { P.draw(c, 'e6_mamatasse', { dampf: o.leer ? 0 : 1 }, t); if (o.leer) { shape(c, ell(0, -90, 46, 11), '#14606b', { lw: 7, sh: false }); shape(c, ell(3, -87, 30, 5), '#0f4a53', { lw: 0.01, sh: false }); } });
  // Ansicht tg zeigt Himmel im Fenster; hier steht die Tasse davor
  const gelb = k => k.draw(c => { const f = (a, b, u, o, g) => { c.fillStyle = col(g); c.beginPath(); poly([[a, u], [b, u], [b, o], [a, o]].map(([x, z]) => { const q = k.p3(x, 2.42, z); return [q.x, q.y]; }))(c); c.fill(); }; f(-.56, .74, 1.17, 2.2, '#f5a81c'); f(.06, .12, 1.17, 2.2, '#fff0d8'); f(-.56, .74, 1.67, 1.73, '#fff0d8'); });
  // Die Uhr in der Tasse, gross: rote Fassung, 6:02, Sekundenzeiger springt
  P.reg('tasse_uhrgross', (c, o, t) => {
    c.fillStyle = col('#8fc6f4'); c.fillRect(-1300, -800, 2600, 1600); // Himmel
    shape(c, q => { q.moveTo(-860, -800); q.lineTo(860, -800); q.lineTo(700, 800); q.lineTo(-700, 800); q.closePath(); }, '#ffc93a', { lw: 16, shW: 90 });
    shape(c, q => { q.moveTo(820, -420); q.bezierCurveTo(1200, -470, 1200, 330, 735, 390); q.lineTo(748, 260); q.bezierCurveTo(1010, 220, 1030, -290, 806, -290); q.closePath(); }, '#ffc93a', { lw: 16, shW: 40 });
    c.beginPath(); c.ellipse(16, 26, 432, 432, 0, 0, 7); c.fillStyle = col('rgba(150,80,10,.28)'); c.fill();
    shape(c, ell(0, 0, 420), '#e2453a', { lw: 16, shW: 40 }); shape(c, ell(0, 0, 345), '#fffaf0', { lw: 12, sh: false });
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, g = i % 5 === 0, r = g ? 296 : 318; line(c, [[Math.sin(a) * r, -Math.cos(a) * r], [Math.sin(a) * 332, -Math.cos(a) * 332]], g ? 14 : 5); }
    c.fillStyle = col(INK); c.font = '92px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [z, a] of [['12', 0], ['3', 3], ['6', 6], ['9', 9]]) c.fillText(z, Math.sin(a * Math.PI / 6) * 236, -Math.cos(a * Math.PI / 6) * 236 + 4);
    const zg = (w, l, b, f) => { const a = w * Math.PI / 180; line(c, [[-Math.sin(a) * 45, Math.cos(a) * 45], [Math.sin(a) * l, -Math.cos(a) * l]], b, f); }, n = Math.floor(t + .4), u = cl((t + .4 - n) / .12);
    zg(181, 170, 30, INK); zg(12, 262, 20, INK); zg((n + 20 - 1 + u) * 6 + 90, 290, 9, '#e2453a'); shape(c, ell(0, 0, 24), '#e2453a', { lw: 9, sh: false });
  });
  const UHR = k => k.prop('e6_uhrzeiger', { welt: 'uhr', h: 6, m: 2, tiefe: -.6 });
  const dampf = k => { for (let i = 0; i < 5; i++) { const u = ((k.T * .16 + i / 5) % 1 + 1) % 1, a = k.p3(15 + Math.sin(i * 2.4) * 1.6 + Math.sin(k.T * .7 + i) * .4, 25.5, 18.4 + u * 4.5), R = (.7 + u * 1.2) * a.ppm; if (a.z < 1) continue; k.draw(c => { const g = c.createRadialGradient(a.x, a.y, 0, a.x, a.y, R); g.addColorStop(0, `rgba(255,255,255,${.6 * Math.sin(u * Math.PI)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(a.x - R, a.y - R, 2 * R, 2 * R); }); } };
  // ---------- Schranke ----------
  const FUSS = [5.6, -.34, .13], ARM = 6.5;
  const arm = (k, auf = 0) => k.draw(c => {
    const w = auf * 84 * Math.PI / 180, C = Math.cos(w), Q = Math.sin(w), p = (s, h) => { const q = k.p3(5.6, FUSS[1] + s * C - h * Q, FUSS[2] + .95 + s * Q + h * C); return [q.x, q.y]; };
    const vier = (a, b, h) => poly([p(a, h), p(b, h), p(b, -h), p(a, -h)]); shape(c, vier(-.35, ARM, .075), '#ffffff', { lw: 8, sh: false });
    for (let s = .3; s < ARM - .3; s += 1) { c.fillStyle = col('#e2453a'); c.beginPath(); vier(s, s + .5, .062)(c); c.fill(); }
    const g = k.p3(5.6, FUSS[1], FUSS[2] + .95); shape(c, ell(g.x, g.y, .065 * g.ppm), '#4a5070', { lw: 6, sh: false }); });
  const kasten = (k, offen) => { k.prop('e6_schrankenkasten', { welt: FUSS, flip: true, offen, weit: 1, breit: .3 }); return k.p3(...FUSS); };
  // Mann kniet rechts vom Kasten, Gesicht nach links; Schraubenzieher reicht genau von der Hand bis zur Schraube
  const MANN = [6.1, -.72], GREIFT = { L: [0, .62, 'fist', 0, 'front', undefined, .6], R: [.05, .42, 'grip', 0, 'front', undefined, .8] };
  const mann = (k, o = {}) => A(k, 'schrauber', MANN, 152, { legs: 'kneel', arms: GREIFT, look: [-.3, .5], pitch: .25, ...o });
  const dreher = (k, m, s, dreht) => k.draw(c => { const a = m.handR, x = s.x - a[0], y = s.y - a[1], l = Math.hypot(x, y), z = s.ppm / 400; c.translate(a[0], a[1]); c.rotate(Math.atan2(y, x));
    line(c, [[0, 0], [l, 0]], 17 * z); line(c, [[0, 0], [l, 0]], 8 * z, '#dfe4ee'); shape(c, rr(-34 * z, -13 * z, 74 * z, 26 * z, 10 * z), '#e2453a', { lw: 6 * z, shW: 6 * z }); const q = Math.sin(dreht) * 6 * z; line(c, [[-22 * z, q], [28 * z, q]], 4 * z, '#ffb0a0'); });
  const schraube = k => { const q = k.p3(FUSS[0], FUSS[1], FUSS[2] + 146 / 400); return { x: q.x, y: q.y, ppm: q.ppm }; };
  // ---------- Laster von der Seite ----------
  const seite = (k, x, i, hup) => { if (x < -9 || x > 26) return; k.prop('e6_laster', { welt: [x, 2.1, .01], fahrer: NAMEN[i % 3], v: 0, rad: x * 400 / 188, hup, fpose: { emo: i % 3 === 1 ? 'smile' : 'deadpan' } }); };
  // Laster von vorn mit perspektivischer Flanke; x = Stossstange
  const vorn = (k, x, i, hup) => {
    if (x < -13.4 || x - 7.4 > 1.6) return; const Y = .86, X = d => Math.min(1.7, x - d);
    k.draw(c => { const p = (d, z) => { const q = k.p3(X(d), Y, z); return [q.x, q.y]; }, feld = (a, b, u, o, f, lw = 7) => { if (X(a) - X(b) < .02) return; shape(c, poly([p(a, o), p(b, o), p(b, u), p(a, u)]), f, { lw: dick(a, lw), sh: false }); }, dick = (d, lw) => Math.min(lw, k.p3(X(d), Y, 1).ppm * .028);
      feld(.1, 7.3, .45, .78, '#4a5070'); feld(2.0, 7.45, .72, 3.4, H.LA.bau); feld(2.05, 7.4, 1.5, 1.85, H.LA.str, .01); feld(0, 1.9, .58, 3.35, H.LA.kab); feld(.55, 1.45, 1.95, 3.0, '#7fa6c4');
      for (const d of [.95, 5.0, 6.0]) { if (x - d > 1.1) continue; const kr = (r, f, lw) => shape(c, poly(Array.from({ length: 28 }, (_, j) => { const w = j / 28 * 6.2832, q = k.p3(x - d + Math.cos(w) * r, Y - .02, .48 + Math.sin(w) * r); return [q.x, q.y]; })), f, { lw: dick(d, lw), sh: false }); kr(.47, '#33344e', 7); kr(.27, '#dfe4ee', 5); for (let j = 0; j < 5; j++) { const w = -x / .47 + j * 1.2566, q = k.p3(x - d + Math.cos(w) * .16, Y - .03, .48 + Math.sin(w) * .16); c.fillStyle = col(INK); c.beginPath(); c.arc(q.x, q.y, .035 * q.ppm, 0, 7); c.fill(); } } });
    if (x < 1.4) k.prop('e6_lasterfront', { welt: [x, 2.1, .01], fahrer: NAMEN[i % 3], hup, tiefe: -.05, fpose: { emo: i % 3 === 1 ? 'smile' : 'deadpan' } });
  };
  // Mattis Schnur: Faust hoch, bei jedem Zeitpunkt ein ruhiger Zug
  const U = { R: [.18, .93, 'relax'] }, SEIT = [{ ...U, L: [1.0, -.85, 'fist', 0, 'front', undefined, .1] }, { ...U, L: [1, -.1, 'fist', 0, 'front', undefined, .15] }]; // Faust oben | unten; die Hand auf der Gehwegseite, sonst liegt die Faust im Gesicht
  const zuege = ([ho, ti], L) => { const q = [[0, ho]]; for (const t of L) q.push([t - .14, ho], [t + .06, ti], [t + .3, ho]); return q; };

  // 1 DU schlaeft, Finger an den Schlaefen; nebenan klingelt es
  Z(1, 'zimmer_da_bett', k => {
    const f = H.schlaeft(k, 'du13p', { f: '#6f8fe0', arms: { L: [.42, -.9, 'point', 0, 'front', undefined, .15], R: [.42, -.9, 'point', 0, 'front', undefined, .15] }, mund: .05 });
    k.sfx('bell', k.w('klingelt'), .4);
  }, { mood: 'neugierig' });
  const WECK = q => ({ R: [-.1, .72, 'grip', 0, 'front', undefined, .7], L: [...q, 'open', 0, 'front', undefined, .8] }); // rechts der Wecker, links schlaegt von oben auf die Glocke
  // 2 Matti sitzt schon da, in Stiefeln
  Z([1, 'Den'], 'zimmer_ma_bett', k => {
    const t = 1.0; H.sitzt(k, 'matti', [-1.6, 1.0], -30, { z: .58, dangle: true, swing: .15, tiefe: -.15, noblink: k.t > t, look: [[0, 0, .7], [t + .3, 0, .7], [t + .6, .1, 0]], pitch: [[0, .35], [t + .3, .35], [t + .6, 0]], arms: [[0, WECK([.3, .2])], [t - .35, WECK([.35, -.2])], [t, WECK([-.36, .06])]], hold: { R: { p: 'e6_wecker', f: 1, h: 6, m: 0, klingelt: k.t < t ? 1 : 0, y: 20, s: 1.1, under: true } } });
    k.sfx('click', t, .5);
  });
  // 3 Rums
  Z([1, 'Dann'], 'zimmer_da_bett', k => {
    const t = k.w('Rums'); H.schlaeft(k, 'du13p', { f: '#6f8fe0', hoch: H.huepf(t, .12), arms: { L: [.42, -.9, 'point', 0, 'front', undefined, .15], R: [.42, -.9, 'point', 0, 'front', undefined, .15] }, mund: .05 }); H.rums(k, t);
  }, { cam: [900, 560, 1.16] });
  // 4 Vorhang auf: alles gelb
  Z(2, 'kueche_ta_fen', k => {
    k.prop('e6_vorhang', { welt: 'vorhang', tiefe: -.16, auf: [[0, 0], [.55, 0], [1.05, 1, 'io']] }); k.sfx('swish', .55, .4);
    const W = { L: [.2, -.35, 'fist', 0, 'front', undefined, .7], R: [.2, -.35, 'fist', 0, 'front', undefined, .7] }, WA = { L: [.85, -.3, 'fist', 0, 'front', undefined, .5], R: [.85, -.3, 'fist', 0, 'front', undefined, .5] };
    A(k, 'du13ps', [-.42, 1.55], [[0, 92], [1.5, 92], [2.0, 118], [2.7, 118], [3.3, 60]], { kopf: [[0, 0], [1.5, 0], [2.0, -14], [2.7, -14], [3.3, 14]], arms: [[0, W], [.5, W], [1.0, WA], [1.6, WA], [2.0, 'down']], emo: 'confused', look: [0, .1] });
  });
  // 5 Regelbild
  const daheim = k => { A(k, 'du13ps', 'kueche', -90, { look: [.6, -.7], emo: 'neutral' }); A(k, 'matti', 'tuer', -80, { look: [0, .2] }); };
  Z([2, 'höher'], 'rast_p_tot', k => { UHR(k); dampf(k); daheim(k); });
  // 6 zwei nach sechs
  Z([2, 'vorne'], 'rast_p_tot', k => { H.gross(k, 'tasse_uhrgross', { s: [[0, .92], [1.6, 1, 'lin']], pop: 0 }); k.sfx('tick', .1, .5); k.sfx('tick', 1.1, .4); });
  // 7 Mama, leerer Becher
  Z(3, 'kueche_ta_fen', k => {
    A(k, 'du13ps', [.72, 1.5], 96, { look: [0, 0] });
    A(k, 'mama', [-.2, 1.3], -38, { noblink: true, look: [[0, .1, .5], [.35, .3, 0]], arms: H.HALTEN('L', .3), hold: { L: { p: 'tasse_mama', leer: 1, y: 44, under: true } } });
  }, { cam: [830, 500, 1.18] });
  // 8 DU, Ingenieur nach dem Fehlstart
  Z(4, 'kueche_tg_tischg', k => {
    gelb(k);
    H.sitzt(k, 'du13ps', 'stuhll', -22, { noblink: true, emo: 'deadpan', look: [[0, 0, .6], [.5, .1, 0]], arms: [[0, 'lap'], [.5, { ...H.BITTE, R: [.1, .85, 'relax'] }]] });
    k.prop('e6_kakao', { welt: [1.72, .5, .745], dampf: 0, breit: .08 });
  }, { cam: [860, 491, 1.1], weg: .4 });
  // 9 Laster an Laster
  Z(5, 'rast_p_weit', k => { UHR(k); dampf(k); }, { cam: [[0, 1180, 640, 1.2], [2.9, 960, 540, 1, 'io']] });
  // 10 Platz 73
  Z([5, 'Auf'], 'rast_p_tot', k => { UHR(k); dampf(k); A(k, 'mama', 'kueche', -80, { look: [.4, .3] }); A(k, 'matti', 'vortuer', -86, { look: [0, .8], pitch: .4 }); k.sfx('pop', .3, .4); }, { cam: [960, 660, 1.15] });
  // 11 Schranke zu, Mann kniet, Mama geht vorbei
  Z(6, 'rast_s_schranke', k => {
    UHR(k); arm(k, 0); kasten(k, 1); const m = mann(k), s = schraube(k); dreher(k, m, s, k.t * 5);
    gang(k, 'mama', [5.05, -.95], [2.75, -.95], 0, 3.2, { arms: H.HALTEN('R', .25), hold: { R: { p: 'tasse_mama', y: 44, under: true } }, look: [.2, .1] }); k.sfx('sip', .5, .3);
  });
  // 12 Die Schraube dreht sich mit
  Z([6, 'Daneben'], 'rast_s_schranke', k => {
    arm(k, 0); kasten(k, 1); const s = schraube(k), w = k.t * 4; k.draw(c => { c.translate(s.x, s.y); c.scale(s.ppm / 400 * 1.25, s.ppm / 400 * 1.25); P.draw(c, 'e6_schraube', { spin: w * 57 }, 0); });
    const m = mann(k, { emo: 'strain', arms: { ...GREIFT, R: [.05, .42 + .02 * Math.sin(w * 2), 'grip', 0, 'front', undefined, .8] } }); dreher(k, m, s, w); k.sfx('squeak', .5, .3); k.sfx('squeak', 1.5, .25);
  }, { cam: [1240, 560, 1.2] });
  // 13 Feder
  Z([6, 'Nach'], 'rast_s_schranke', k => {
    arm(k, 0); kasten(k, 1); const t = .45, s = schraube(k), m = mann(k, { emo: [[0, 'neutral'], [t + .1, 'surprised'], [t + .7, 'deadpan']], noblink: true, kopf: [[0, 0], [t + .1, 0], [t + .55, 68]], look: [[0, -.3, .5], [t, -.3, .5], [t + .3, .6, -.4], [t + .9, .5, .5]], pitch: [[0, .25], [t, .25], [t + .3, -.1]] });
    if (k.t < t) dreher(k, m, s, 0); else dreher(k, m, { x: m.handR[0] - 60, y: m.handR[1] + 6, ppm: s.ppm }, 0);
    const u = (k.t - t) / .95; if (u > 0 && u < 1) k.prop('e6_feder', { at: [s.x + 760 * u, s.y - 2150 * u + 1800 * u * u, s.ppm], rot: 40 + u * 620, dehn: .5 * Math.sin(u * 20), s: 1.7 }); k.sfx('boing', t, .5);
  });
  // 14 Schranke auf
  Z(7, 'rast_s_schranke', k => {
    const a = [[0, 0], [.25, 0], [1.3, 1, 'io']]; arm(k, k.kf(a)); kasten(k, 0); mann(k, { legs: [[0, 'kneel'], [.15, 'stand']], arms: [[0, GREIFT], [.2, 'down'], [.75, 'hips']], look: [-.3, -.5], pitch: -.1, noblink: true }); k.sfx('creak', .25, .5);
  }, { cam: [1095, 480, 1.17] });
  // 15 Matti am Bordstein
  const M0 = [-.1, -.62];
  const offen = k => arm(k, 1), BECHER = { arms: H.HALTEN('R', .3), hold: { R: { p: 'tasse_mama', y: 44, under: true } } };
  const kommen = k => { gang(k, 'mama', [-2.8, -2.95], [-1.35, -2.85], 0, 1.5, { ...BECHER, look: [.3, 0] }); gang(k, 'du13ps', [-2.7, -2.05], [-.35, -1.87], 0, 1.5, { look: [.3, 0] }); }; // in 15 noch hinter der Kamera
  Z([7, 'Matti'], 'rast_s_bord', k => {
    UHR(k); offen(k); kasten(k, 0); const h = k.w('hebt'), z = k.w('zieht');
    A(k, 'matti', [[0, [1.3, -1.7]], [1.25, M0, 'lin']], [[0, 142], [1.1, 142], [1.6, 72]], { legs: [[0, 'walk'], [1.25, 'stand']], arms: [[0, 'walk'], [1.25, 'down'], [h, 'down'], [h + .4, SEIT[0]], [z + .02, SEIT[0]], [z + .22, SEIT[1]], [z + .5, SEIT[0]]] });
  }, { mood: 'froehlich' });
  // 16 der erste, der zweite
  Z([7, 'Der'], 'rast_s_reihe', k => {
    const a = k.w('hupt'), b = k.w('auch'), v = 7.6; vorn(k, -4.6 + v * (k.t - b), 1, [b]); vorn(k, -4.6 + v * (k.t - a), 0, [a]);
    A(k, 'matti', M0, 6, { kopf: 42, arms: zuege(SEIT, [a - .05, b - .05]), look: [.2, -.1], noblink: true }); kommen(k); k.sfx('horn', a, .8); k.sfx('horn', b, .7);
  });
  // 17 zweiundsiebzig
  Z([7, 'Zweiundsiebzig'], 'rast_s_bord', k => {
    const v = 17, D = 10.5, zt = [.2, .818, 1.436]; UHR(k); for (let i = 2; i >= -1; i--) seite(k, -2.6 + v * (k.t - .2) - i * D, i + 3, i < 0 ? 0 : [zt[i]]); offen(k); kasten(k, 0);
    A(k, 'matti', M0, 72, { arms: zuege(SEIT, zt), noblink: true }); zt.forEach((t, i) => k.sfx('horn', t, .5)); k.sfx('engine', 0, .6);
    const n = Math.round(3 + 69 * Math.pow(cl(k.t / 1.45), 1.4)); k.text(String(n), { at: [190, 150], size: 130, t0: -1, t1: 99, color: '#ffe28a', style: 'pop' });
  }, { cam: [1120, 510, 1.2] });
  // 18 Ohren zu
  Z([7, '=zweiundsiebzig'], 'rast_s_reihe', k => {
    vorn(k, -5 + 7 * k.t, 2, [.35, .8]); A(k, 'matti', M0, 6, { kopf: 42, arms: zuege(SEIT, [.35, .85]), noblink: true });
    A(k, 'mama', [-1.35, -2.85], 12, { arms: { L: [.5, -.5, 'palm', 0, 'front', undefined, .15], R: [-.12, -.12, 'grip', 0, 'front', undefined, .7] }, hold: { R: { p: 'tasse_mama', y: 44, under: true } }, emo: 'deadpan', noblink: true }); A(k, 'du13ps', [-.35, -1.87], 28, { arms: 'ohren', emo: 'strain' }); k.sfx('horn', .35, .6);
  });
  // 19 Mattis Lippen zaehlen
  const NAH = [-.1, -.7];
  Z(8, 'rast_s_gesicht', k => { A(k, 'matti', NAH, 42, { kopf: 14, talk: .4 * Math.max(0, Math.sin(k.t * 9)), look: [[0, .5, 0], [1.2, .5, 0], [1.6, .2, 0]] }); }, { mood: 'schleich' });
  // 20 Einer fehlt
  Z(9, 'rast_s_gesicht', k => { A(k, 'matti', NAH, 78, { noblink: true, kopf: [[0, 0], [.1, 0], [.6, 40]], look: [[0, .2, 0], [.1, .5, 0]] }); k.sfx('wind', 0, .2); }, { weg: .5, cam: [960, 520, 1.16] });
};
