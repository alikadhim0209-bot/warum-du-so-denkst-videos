// Kapitel 12 eis: Mo 8:40 bis 20:00, Eisscholle. Eigene Requisiten: eis_* (Loeffel, Suppe, Handy an der Tasse, Stecker in Verkuerzung, Abendhimmel vor dem Kuechenfenster).
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, INK, clamp, col, line, shape, rr, ell, poly, smooth } = T, C = require('../cast'), rad = Math.PI / 180;

  // ---------- Requisiten ----------
  P.reg('eis_loeffel', c => { line(c, [[0, 46], [0, -62]], 20); shape(c, ell(0, -86, 21, 29), '#dfe6f0', { lw: 7, sh: false }); line(c, [[0, 46], [0, -64]], 9, '#dfe6f0'); c.beginPath(); c.ellipse(0, -84, 12, 18, 0, 0, 7); c.fillStyle = col('#ff9a4a'); c.fill(); }); // Griff in der Faust, Laffe oben
  P.reg('eis_suppe', (c, o, t) => { shape(c, ell(0, -50, 66, 15), '#ff9a4a', { lw: 7, sh: false }); for (const [x, y] of [[-28, -52], [6, -47], [30, -54]]) { c.beginPath(); c.ellipse(x, y, 8, 4, 0, 0, 7); c.fillStyle = col('#ffe08a'); c.fill(); } shape(c, q => { q.moveTo(-67, -50); q.quadraticCurveTo(-56, 0, -22, 0); q.lineTo(22, 0); q.quadraticCurveTo(56, 0, 67, -50); q.quadraticCurveTo(0, -24, -67, -50); q.closePath(); }, o.f || '#4db4ff', { lw: 8, shW: 16 }); if (o.dampf !== 0) { c.save(); c.translate(0, -66); c.scale(.7, .7); P.draw(c, 'steam', {}, t); c.restore(); } });
  P.reg('eis_handystand', (c, o, t) => { c.save(); c.translate(26, 0); P.draw(c, 'e6_kakao', { f: '#7ee08a' }, t); c.restore(); c.save(); c.translate(-8, -76); c.rotate(.05); P.draw(c, 'e6_handy', { akku: 97, leuchtet: o.leuchtet }, t); c.restore(); });
  P.reg('eis_finger', (c, o) => { shape(c, rr(-13, -100, 26, 104, 13), o.f || '#ff5d73', { lw: 7, sh: false }); c.fillStyle = col(o.f || '#ff5d73'); c.fillRect(-9, -8, 18, 14); }); // Zeigefinger im Handschuh, steht aus der Faust
  P.reg('eis_stecker', (c, o, t) => { c.scale(o.q === undefined ? 1 : o.q, 1); P.draw(c, 'e6_stecker', {}, t); });
  P.reg('eis_berg', c => { const s = [[-300, 0], [-250, -190], [-170, -250], [-110, -420], [-20, -500], [60, -380], [120, -400], [210, -190], [290, -140], [330, 0]]; shape(c, poly(s), '#9fd0f0', { lw: 11, sh: false }); c.save(); c.beginPath(); poly(s)(c); c.clip(); for (const [l, f] of [[[[60, -380], [120, -400], [210, -190], [290, -140], [340, 10], [90, 10], [110, -90], [40, -210]], '#5f9fd0'], [[[-110, -420], [-20, -500], [60, -380], [40, -270], [0, -330], [-50, -250], [-90, -320], [-150, -220]], '#cfe6f6'], [[[-260, -200], [-170, -250], [-150, -190], [-210, -140]], '#cfe6f6']]) { c.beginPath(); poly(l)(c); c.fillStyle = col(f); c.fill(); } c.restore(); c.beginPath(); poly(s)(c); c.lineWidth = 11; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); });

  P.reg('eis_pult', c => { shape(c, rr(-560, 0, 1120, 46, 10), '#c9783c', { lw: 9, shW: 14 }); shape(c, rr(-530, 46, 1060, 300, 6), '#b0632f', { lw: 9, shW: 30 }); });

  // ---------- Helfer ----------
  const wolke = (c, x, y, r, a) => { c.save(); c.globalAlpha = a; for (const [f, e] of [['#a9c8e4', 1.12], ['#ffffff', 1]]) { c.fillStyle = col(f); for (const [u, v, q] of [[-.7, .15, .7], [0, -.2, 1], [.75, .12, .66]]) { c.beginPath(); c.arc(x + u * r, y + v * r, r * q * e, 0, 7); c.fill(); } } c.restore(); };
  // Atemwolke: entsteht neben der Wange und zieht vom Gesicht weg. seite 1 = nach rechts
  const atem = (k, f, seite, t0 = .2, per = 2.2, gr = 1) => k.draw(c => { const u = (k.t - t0) / per; if (!(u >= 0)) return; const v = (u % 1) / .6; if (v >= 1) return; const r = f.r * (.13 + .2 * v) * gr; wolke(c, f.head[0] + seite * f.r * (1.3 + (gr - 1) * .4 + 1.1 * v), f.head[1] + f.r * (.5 - .3 * v), r, .92 * Math.min(1, v * 6) * (1 - v * v)); });
  // Robbe: sitzt ab der ersten Einstellung an derselben Stelle (der Anker 'robbe' liegt in tot und halb ausserhalb des Bildes)
  const robbe = k => k.prop('e6_robbe', { welt: [6.7, -2.2], flip: true, zu: k.t % 2.6 > 1.2 && k.t % 2.6 < 1.34 ? 1 : 0, look: [Math.sin(k.t * .9), 0] });
  const MAEIS = [-1.9, -4.7]; // etwas naeher am Haus als der Anker, damit Fuesse und Kabel im Bild sind
  const wind = k => H.schnee(k, 34);
  // Kabel: aus der Haustuer, ueber beide Stufen, in Boegen ueber das Eis bis neben Mama
  const TUERSTUECK = [[.05, .35, .31], [0, -.4, .31], [-.02, -.77, .31], [-.03, -.8, .16], [-.05, -1.07, .16], [-.07, -1.1, .01]];
  const kabel = (k, ende) => { const a = TUERSTUECK[5], n = 40, B = []; for (let i = 1; i <= n; i++) { const u = i / n; B.push([a[0] + (ende[0] - a[0]) * u + Math.sin(u * 9.42) * .3 * (1 - u * .7) * Math.sin(u * 3.14), a[1] + (ende[1] - a[1]) * u, .012]); } H.kabel(k, [...TUERSTUECK, ...B], { durch: 0, dick: .03 }); };
  // letztes Stueck: vom Boden in den Stecker in der Hand
  const hoch = (k, f, hand, ende, q, rot = 0, s = 1) => { const e = k.p3(ende[0], ende[1], .012), h = f['hand' + hand], m = f.s * s, x = -112 * q * m, y = 6 * m, w = rot * rad, p = [h[0] + x * Math.cos(w) - y * Math.sin(w), h[1] + x * Math.sin(w) + y * Math.cos(w)], d = .03 * f.ppm; k.draw(c => { c.lineCap = c.lineJoin = 'round'; for (const [b, g] of [[d + Math.max(4, d * .5), INK], [d, '#ff9a2e']]) { c.beginPath(); c.moveTo(e.x, e.y); c.bezierCurveTo(e.x + (p[0] - e.x) * .5, e.y + .04 * f.ppm, p[0] - .16 * f.ppm * Math.sign(q || 1), p[1] + .42 * f.ppm, p[0], p[1]); c.lineWidth = b; c.strokeStyle = col(g); c.stroke(); } }); };

  // ================= Morgen, 8:40 =================
  // 1 Mama mit Handtuch in der Haustuer
  Z(1, 'eis_t_halb', k => {
    robbe(k); k.sfx('wind', 0, .5);
    const m = A(k, 'mamat', 'tuer', -100, { emo: [[0, 'neutral'], [k.w('Blick'), 'smug']], look: [[0, .5, -.1], [1.2, .7, -.1]], noblink: k.t > 1.1, arms: [[0, 'down'], [.35, H.EXPOSE]] });
    atem(k, m, 1, .1, 1.9, 1.6); wind(k);
  }, { mood: 'neugierig', weg: [0, .5, 'lin'], cam: [1045, 600, 1.1] });
  // 2 Regelbild
  Z(2, 'eis_t_tot', k => { robbe(k); const m = A(k, 'mamat', 'tuer', -90, { arms: H.EXPOSE, emo: 'smug', look: [.5, 0] }); atem(k, m, 1, .2, 1.7, 1.7); wind(k); k.sfx('wind', 0, .4); });
  // 3 Schild SCHULE 910 km
  Z([2, 'Neunhundertzehn'], 'eis_t_tot', k => { robbe(k); const m = A(k, 'mamat', 'tuer', -90, { arms: H.EXPOSE, emo: 'smug', look: [.2, -.4] }); atem(k, m, 1, .4, 1.7, 1.7); wind(k); H.km(k, 910, .05, { eis: 1 }); }, { cam: [1085, 560, 1.15] });
  // 4 DU auf der Stufe, sachlich
  Z(3, 'eis_t_tuer', k => {
    const e = k.w('Füße') + .3, d = A(k, 'du13ps', [.02, -.5, .3], -92, { emo: 'deadpan', look: [[0, -.2, .1], [k.w('kalte'), -.1, .7], [e, -.3, 0]], pitch: [[0, 0], [k.w('kalte'), .35], [e, 0]], noblink: k.t > e, arms: { L: [.16, .92, 'relax'], R: [.16, .92, 'relax'] } });
    atem(k, d, 1, .15, 1.6);
  }, { weg: .35 });
  // 5 Mama mit dem Stecker auf dem Eis
  Z(4, 'eis_t_halb', k => {
    robbe(k); const E = [-2.0, -3.6]; kabel(k, E);
    const m = A(k, 'mamat', MAEIS, -78, { emo: 'curious', look: [[0, -.9, -.1], [.9, -.9, -.1], [1.3, .9, -.1]], kopf: [[0, -30], [.9, -30], [1.5, 32]], arms: { L: [.34, .42, 'grip', 0, 'front', undefined, .6], R: [.52, -.72, 'palm', 0, 'front', undefined, .3] }, hold: { L: { p: 'eis_stecker', q: 1, rot: -10, under: true } } });
    hoch(k, m, 'L', E, 1, -10); atem(k, m, k.t < 1.2 ? -1 : 1, k.t < 1.2 ? .1 : 1.4, 2); wind(k); k.sfx('snow', .2, .5);
  }, { weg: [.4, 1, 'lin'] });
  // 6 Totale: einmal um sich selbst, der Stecker auch
  Z([4, 'dreht'], 'eis_t_tot', k => {
    robbe(k); const E = [-2.0, -3.6]; kabel(k, E); const g = 25 + 360 * k.p01(.1, 1.5), q = Math.sin(g * rad) * (Math.abs(Math.sin(g * rad)) < .3 ? 1 : 1), qq = Math.abs(q) < .3 ? .3 * (q < 0 ? -1 : 1) : q;
    const m = A(k, 'mamat', MAEIS, undefined, { blick: undefined, dreh: g, kopf: 0, emo: 'neutral', noblink: true, legs: k.t > .1 && k.t < 1.5 ? 'walk' : 'stand', freq: 1.6, arms: { L: [.08, .4, 'grip', 0, 'front', undefined, .7], R: [.18, .93, 'relax'] }, hold: { L: { p: 'eis_stecker', q: qq, under: true } } });
    hoch(k, m, 'L', E, qq); wind(k); k.sfx('snow', .1, .4);
  }, { cam: [1000, 598, 1.12] });
  // 7 Laptop hoch: ein Balken, einen Schritt weiter keiner
  Z(5, 'eis_t_tuer', k => {
    const t = 1.05, u = k.p01(t, t + .4), n = k.t < t + .3 ? 1 : 0;
    const d = A(k, 'du13pm', [.62 - .62 * u, -.5, .3], -98, { emo: 'neutral', look: [.9, -.2], kopf: 14, legs: k.t > t && k.t < t + .4 ? 'walk' : 'stand', freq: 2.2, arms: { L: [-.75, .02, 'grip', 0, 'front', undefined, .5], R: [.95, -.1, 'grip', 0, 'front', undefined, .2] } });
    const x = d.head[0] + d.r + .36 * d.ppm, y = d.handR[1]; k.prop('e6_laptop', { at: [x, y + .02 * d.ppm, d.ppm], s: .92, balken: n, rot: Math.sin(k.t * 1.7) * 1.2 });
    for (const s of ['L', 'R']) k.draw(c => { const h = d['hand' + s], r = .052 * d.ppm; shape(c, ell(h[0], h[1], r, r * .85), C.du13.skin, { lw: 5, sh: false }); });
    k.sfx('tick', t + .3, .3);
  }, { weg: [.2, .7, 'lin'] });
  // 8 DU sitzt mit dem Laptop auf der Stufe
  Z([5, 'Also'], 'eis_t_tuer', k => {
    const d = H.sitzt(k, 'du13pm', 'stufe3', -96, { emo: 'neutral', look: [0, .75], pitch: .35, arms: { L: [-.02, .6, 'relax', 0, 'front', undefined, .55], R: [-.02, .6, 'relax', 0, 'front', undefined, .55] } });
    k.prop('e6_laptop', { at: [d.x + .1 * d.ppm, d.hip[1] + .02 * d.ppm, d.ppm], s: .8, rueck: 1 }); atem(k, d, 1, .5, 2.4); k.sfx('click', .15, .4);
  }, { weg: .75, cam: [960, 640, 1.18] });
  // 9 Videobild: DU vorn, die Robbe rutscht von rechts herein und meldet sich
  Z([5, 'Hinter'], 'eis_t_tuer', k => {
    const a = k.w('schiebt') - .1, f = k.w('hebt'), bild = k.q3.bild;
    H.video(k, (c, t) => {
      if (bild) { c.imageSmoothingQuality = 'high'; c.drawImage(bild, 420, 330, 1240, 698, -600, -338, 1200, 676); }
      const x = k.kf([[0, 1000], [a, 1000], [a + 1.1, 318, 'out']]), fl = k.kf([[0, 0], [f, 0], [f + .4, 1, 'out']]);
      c.save(); c.translate(x, 300); c.scale(-1.18, 1.18); P.draw(c, 'e6_robbe', { flosse: fl, look: [.4, .1] }, t); c.restore();
      H.figur(c, 'du13pm', -250, 655, 505, { dreh: 14, kopf: 4, emo: 'deadpan', look: [.1, .15], noblink: t > a, arms: 'down' }, t);
      const v = ((t + .6) % 2.2) / 1.2; if (v < 1 && t < a + .5) wolke(c, -70 + 90 * v, 90 - 40 * v, 18 + 24 * v, .9 * (1 - v * v));
    }, { balken: 1 });
    k.sfx('swish', a, .3); k.sfx('bark', f + .15, .5);
  }, { weg: .3 });
  // 10 Frau Stoll traegt etwas ein
  Z(6, 'klasse_e2t2', k => {
    const w = k.w('meldet') - .1, SCHR = { L: [-.05, .4, 'grip', 0, 'front', undefined, .6], R: [-.3, .32, 'grip', 0, 'front', undefined, .72] }, wart = { L: SCHR.L, R: [.4, .3, 'grip', 0, 'front', undefined, .6] }, kr = k.on(w + .1, w + .7) ? Math.sin((k.t - w) * 24) * 4 : 0;
    A(k, 'stoll', [.2, 2.72], -80, { emo: 'deadpan', look: [[0, .7, .5], [w - .2, .7, .5], [w, -.2, .9]], pitch: [[0, .12], [w - .2, .12], [w + .1, .4], [w + .8, .4], [w + 1.1, .12]], noblink: k.t > w, arms: [[0, wart], [w - .3, wart], [w + .1, SCHR]], hold: { L: { p: 'e6_klemmbrett', y: -20, s: 1.05 }, R: { p: 'e6_kuli', rot: 28 + kr, y: -4, under: false } } });
    k.prop('eis_pult', { welt: [.42, 2.3, 0], hoch: .92, schatten: 0, weit: 1.6 }); k.prop('e6_laptop', { welt: [.86, 2.48, 0], hoch: .92, s: .82, rueck: 1, schatten: 0 });
    k.sfx('paper', w + .1, .4);
  }, { weg: .5 });
  // ================= Rinne =================
  const KN = { R: [.18, .93, 'relax'], L: [.36, -1.05, 'fist', 0, 'front', undefined, .3] };
  const MZ = (k, o) => A(k, 'mattizs', 'matti', undefined, { blick: undefined, ...o });
  // 11 breite dunkle Rinne, Matti stapft an den Rand
  Z(7, 'eis_t_rinne', k => {
    const m = A(k, 'mattizs', [[.7, 1.1, -6.2], [3.0, -.9, -7.8, 'lin']], undefined, { blick: undefined, dreh: [[0, 92], [2.9, 92], [3.5, 60]], legs: [[0, 'walk'], [3.0, 'stand']], arms: [[0, 'walk'], [3.0, 'down']], look: [.6, .3] });
    if (k.t > 1.4) atem(k, m, 1, 1.5, 1.6); wind(k); k.sfx('snow', .2, .3);
  }, { weg: [0, .5, 'lin'] });
  // 12 Daumen und Zeigefinger
  Z([7, 'Matti'], 'eis_t_rinne', k => {
    const m = MZ(k, { ...H.KNAPP, dreh: 48, kopf: 0, look: [.5, .2], arms: [[0, 'down'], [k.w('nimmt'), KN]], hold: [[0, undefined], [k.w('nimmt') + .25, H.KNAPP.hold]] }); atem(k, m, 1, 1.1, 2.6);
  }, { weg: .5, cam: [900, 600, 1.2] });
  const WEIT = { L: [1, .0, 'open', 0, 'mid'], R: [1, .0, 'open', 0, 'mid'] };
  // 13 beide Arme, so weit es geht
  Z([7, 'Dann'], 'eis_t_rinne', k => { MZ(k, { dreh: [[0, 48], [.7, 8]], kopf: [[0, 0], [.7, 40]], emo: 'neutral', noblink: true, look: [.8, 0], arms: [[0, KN], [.1, WEIT]] }); wind(k); }, { weg: .62 });
  // 14 Nicht knapp.
  Z(8, 'eis_t_rinne', k => { const m = MZ(k, { dreh: 8, kopf: [[0, 40], [.35, 0]], emo: 'deadpan', noblink: true, look: [[0, .6, 0], [.3, 0, 0]], arms: WEIT }); atem(k, m, 1, .95, 2.4); }, { weg: .62, cam: [850, 600, 1.18] });

  // ================= Abend, 20:00 =================
  const TINT = '#ffd0a8', SCH = (f, g) => C.TEILE.SCHAL(f, g, { lang: 100, tief: 14 }), DUA = { koerperteil: SCH('#e2453a', '#ffffff'), handschuh: '#4db4ff' }, MAA = { koerperteil: SCH('#c58bff'), handschuh: '#e2557a' }, MTA = { handschuh: '#ff5d73' };
  const TIEF = { L: [.1, .62, 'relax', 0, 'front', undefined, .5], R: [.12, .4, 'fist', 0, 'front', undefined, .7] }, HOCH = { L: [.1, .62, 'relax', 0, 'front', undefined, .5], R: [.34, .02, 'fist', 0, 'front', undefined, .6] }, MTIEF = { L: [.18, .92, 'relax'], R: [.12, .36, 'fist', 0, 'front', undefined, .6] }, MHOCH = { L: [.18, .92, 'relax'], R: [.62, .12, 'fist', 0, 'front', undefined, .45] };
  const sp = q => ({ L: q.R, R: q.L }), DTIEF = { ...sp(TIEF), R: [.05, .76, 'relax', 0, 'front', undefined, .35] }, DHOCH = { R: DTIEF.R, L: [.3, .0, 'fist', 0, 'front', undefined, .9] }, KHOCH = { L: TIEF.L, R: [.5, -.2, 'fist', 0, 'front', undefined, .5] };
  const LOEL = { L: { p: 'eis_loeffel', rot: 14, under: true } }, LOE = { R: { p: 'eis_loeffel', rot: -14, under: true } }, TZ = .745;
  // 20 Uhr ist noch nicht schwarz: die dunkle Scheibe der Ansicht sw bekommt den Abendhimmel (aufhellen laesst die hellen Sprossen stehen)
  const abend = k => k.draw(c => { const p = [[-.62, 1.13], [.82, 1.13], [.82, 2.19], [-.62, 2.19]].map(([x, z]) => k.p3(x, 2.34, z)); c.globalCompositeOperation = 'lighten'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fillStyle = col('#eeb08c'); c.fill(); });
  // Tischrunde: DU links, Matti hinten, Mama steht daneben. je Figur eigene Angaben
  const runde = (k, o = {}) => {
    abend(k); const nah = o.g ? [2.32, 1.76] : [2.56, 1.05], g = .16 + .9 * H.stimme(k, 'PAPA');
    const ma = o.ohneMama ? null : A(k, 'mamam', nah, undefined, { blick: undefined, zu: [1.95, .5], sp: MAA, look: [-.3, .6], arms: MTIEF, hold: LOE, ...o.mama });
    const mt = H.sitzt(k, 'mattizs', [o.g ? 1.8 : 1.95, 1.5, 0], -92, { z: .58, sp: MTA, look: [0, .6], arms: TIEF, hold: LOE, ...o.matti });
    const du = H.sitzt(k, 'du13pm', [.98, .7, 0], -25, { sp: DUA, look: [.4, .6], arms: DTIEF, hold: LOEL, ...o.du });
    k.prop('eis_suppe', { welt: [1.8, 1.1, TZ], f: '#7ee08a', schatten: .4, dampf: 0 }); k.prop('eis_suppe', { welt: [1.52, .66, TZ], schatten: .4, dampf: 0 });
    k.prop('eis_suppe', { welt: [2.26, .84, TZ], f: '#ffd23e', schatten: .4, dampf: 0 });
    k.prop('eis_handystand', { welt: [1.88, .28, TZ], leuchtet: Math.min(1, g + (o.an || 0)), s: .78, schatten: .4 });
    return { ma, mt, du };
  };
  // 15 grosse 20:00, das Handy leuchtet
  Z(9, 'kueche_sw_tisch', k => { runde(k, { an: k.t > .25 ? .75 : 0 }); k.text('20:00', { at: [1555, 210], size: 190, t0: .05, t1: 1.55, color: '#ffe28a', style: 'pop' }); k.sfx('tick', .05, .5); k.sfx('ding', .25, .5); }, { cam: [1130, 500, 1.13], weg: [0, .4, 'lin'] });
  // 16 drei um das Handy
  Z(10, 'kueche_sw_tischg', k => { runde(k, { g: 1, du: { arms: [[0, DTIEF], [.5, DHOCH]] } }); }, { mood: 'gemuetlich', weg: [0, .4, 'lin'] });
  // 17-19 Mama am Fenster, der Eisberg zieht hinter der Scheibe vorbei
  const fenster = (k, x, o = {}) => { k.prop('eis_berg', { welt: [x, 7.5, .2], s: 2.1, schatten: 0, weit: 2.6, gross: 4 }); return A(k, 'mamam', [-.6, 1.13], undefined, { blick: undefined, dreh: 58, kopf: 0, sp: MAA, emo: 'deadpan', look: [.8, 0], noblink: true, arms: { L: [-.02, .5, 'grip', 0, 'front', undefined, .75], R: [.18, .93, 'relax'] }, hold: { L: { p: 'e6_handy', akku: 97, s: 1.05, y: -92, under: true, leuchtet: .2 + 1.4 * H.stimme(k, 'PAPA') } }, ...o }); };
  Z([10, 'Steht'], 'kueche_ei_fen', k => { fenster(k, k.kf([[0, -3.2], [.98, -2.4, 'lin']])); }, { tint: TINT });
  Z(11, 'kueche_ei_fen', k => { fenster(k, k.kf([[0, -2.4], [1.95, 3.2, 'lin']])); k.sfx('creak', .1, .4); }, { tint: TINT, cam: [860, 500, 1.15] });
  Z(12, 'kueche_ei_fen', k => { fenster(k, 30, { look: [[0, .8, 0], [.05, .3, .3]] }); }, { tint: TINT });
  // 20 alle drei erstarren, Loeffel in der Luft
  Z(13, 'kueche_sw_tisch', k => {
    const s = k.w('Stadion'), still = k.t > s, heb = (a, T0, H0) => [[0, T0], [a, H0]];
    runde(k, { mama: { arms: heb(.7, MTIEF, MHOCH), noblink: still, emo: [[0, 'neutral'], [s, 'deadpan']], look: [[0, -.3, .6], [s + .35, -.7, .2]] }, matti: { arms: heb(.95, TIEF, KHOCH), noblink: still, emo: [[0, 'neutral'], [s, 'deadpan']], look: [[0, 0, .6], [s + .5, -.9, 0]] }, du: { arms: heb(.45, DTIEF, DHOCH), noblink: still, emo: [[0, 'neutral'], [s, 'deadpan']], look: [[0, .4, .6], [s + .2, .7, .1]] } });
  }, { cam: [1060, 495, 1.1], weg: [.3, .9, 'lin'] });
  // 21 Finger an die Lippen, DU nickt
  Z(14, 'kueche_sw_tischg', k => {
    runde(k, { g: 1, mama: { arms: MHOCH, emo: 'deadpan', noblink: true, look: [-.6, .2] }, matti: { emo: 'deadpan', noblink: true, look: [-.9, 0], blick: -80, hold: { ...LOE, L: { p: 'eis_finger', rot: 4, s: .8, under: false } }, arms: [[0, KHOCH], [.1, { L: [.0, -.36, 'fist', 0, 'front', undefined, .8], R: KHOCH.R }]] }, du: { arms: DHOCH, emo: 'deadpan', noblink: true, look: [.8, .1], pitch: [[0, 0], [.35, 0], [.7, .45], [1.05, 0]] } });
  }, { weg: .8 });
};
