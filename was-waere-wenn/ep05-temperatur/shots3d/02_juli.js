// Kapitel 2 – Juli: Handschuhe am Grill, "Es zieht.", dreizehn Fotos, das erste Wort, das Laken und der letzte Schritt.
// Garten g1-g6 (Papa links, DU rechts auf der Faltachse y -.7), flur n1, kueche st2. Laken hier noch ohne Abdruck.
const _h = require('./_h'), R = require('../../engine/rig'), F3 = require('../../engine/fahrt'), CAST = require('../cast');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, col, shade, INK, rnd, kf, Look } = T, LAK = '#fbf7ec', WOLLE = '#8f97a3', BUND = '#a8442f', D = Math.PI / 180;
  const fl = (c, p, f, lw = 6) => shape(c, p, f, { lw, sh: false }), q = (c, p, f, lw = 8, w = 16) => shape(c, p, f, { lw, shW: w });

  // ---------- Requisiten ----------
  P.reg('juli_faecher', c => { fl(c, rr(-7, -10, 14, 70, 5), '#d9945a', 5); q(c, smooth([[-62, -10], [-70, -80], [0, -118], [70, -80], [62, -10], [0, 8]]), '#ffe08a', 7, 14); for (const x of [-34, 0, 34]) line(c, [[x * .35, 0], [x * 1.25, -88]], 5, '#e2a33e'); }); // Strohfaecher, Griff unten
  P.reg('juli_finger', c => R.hand(c, 'pointup', 0, 12, -Math.PI / 2, 1, 1.02 * R.BUILDS.woman.aw / 54, '#f3cdb4')); // Zeigefinger senkrecht, liegt ueber der Hand
  P.reg('juli_spatz', (c, o, t) => { const n = Math.sin(t * 1.3) > .82 ? 8 : 0; for (const x of [-8, 8]) line(c, [[x, -12], [x, 4]], 5); q(c, smooth([[-62, -18], [-34, -44], [8, -58], [40, -40], [30, -12], [-14, -8]]), '#9a6a48', 7, 12); q(c, ell(26, -62 + n, 25), '#a87650', 7, 10); fl(c, poly([[46, -68 + n], [70, -60 + n], [46, -54 + n]]), '#ffb23e', 5); c.beginPath(); c.arc(34, -67 + n, 5, 0, 7); c.fillStyle = col(INK); c.fill(); line(c, [[-30, -34], [2, -28]], 7, '#6d452c'); });
  P.reg('juli_rost', (c, o, t) => { // Rost von schraeg oben, Glut darunter
    q(c, ell(0, 40, 640, 220), '#33384d', 12, 40); fl(c, ell(0, 20, 600, 190), '#2a2438', 8); c.save(); c.beginPath(); ell(0, 20, 592, 184)(c); c.clip();
    for (let i = 0; i < 70; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i + 90)), g = .5 + .5 * Math.sin(t * 2.4 + i * 1.7); c.beginPath(); ell(Math.cos(a) * r * 580, 30 + Math.sin(a) * r * 170, 40 + rnd(i + 4) * 20, 22)(c); c.fillStyle = col(i % 3 ? (g > .5 ? '#ff8a3a' : '#f2692a') : '#6d6478'); c.fill(); }
    for (let i = -11; i < 12; i++) line(c, [[i * 56 * .9, -190], [i * 56 * 1.12, 230]], 15); for (let i = -11; i < 12; i++) line(c, [[i * 56 * .9, -190], [i * 56 * 1.12, 230]], 8, '#dfe5ea'); c.restore(); c.beginPath(); ell(0, 20, 600, 190)(c); c.lineWidth = 26 * Look.strich; c.strokeStyle = col(INK); c.stroke(); c.lineWidth = 15 * Look.strich; c.strokeStyle = col('#dfe5ea'); c.stroke(); });

  P.reg('juli_rauch', (c, o, t) => { const L = o.ho || 1500, n = 34; for (let i = 0; i < n; i++) { const u = (t * .1 + i / n) % 1, y = -u * L, r = 20 + u * 26, a = .62 * Math.min(1, (1 - u) * 1.6) * Math.min(1, u * 14); c.save(); c.translate(0, y); c.scale(1, 1.7); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(206,212,226,${a})`); g.addColorStop(.6, `rgba(214,220,232,${a * .6})`); g.addColorStop(1, 'rgba(222,228,238,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); } }); // wie mit dem Lineal gezogen
  // ---------- Fotos: dreizehn Jahre, Papa immer einen Schritt daneben ----------
  const fig = (c, n, x, y, s, o, sp = {}, neig = 0) => { c.save(); c.translate(x, y); c.rotate(neig); c.scale(s, s); R.drawChar(c, { ...CAST[n], ...sp }, { v2: 1, ruhig: true, dreh: 0, kopf: 0, legs: 'stand', arms: 'down', emo: 'neutral', noblink: true, ...o }, 2); c.restore(); };
  const BODEN = { strand: ['#bfe6f7', '#f3dba6'], schnee: ['#cfe3f3', '#f4f9ff'], wiese: ['#cdebf7', '#8fcb6c'], schule: ['#f7e3b6', '#c9b79c'], zimmer: ['#f4dbe0', '#d6a878'], berg: ['#cdeaf8', '#9cc57e'] };
  const FOTO = [
    ['zimmer', 'baby', 'decke'], ['strand', 'toddler', 'eimer'], ['schnee', 'toddler', 'schneemann'], ['wiese', 'toddler', 'ball'], ['zimmer', 'kid', 'torte'], ['schule', 'kid', 'tuete'], ['wiese', 'kid', 'zelt'],
    ['berg', 'kid', 'gipfel'], ['strand', 'kid', 'schirm'], ['zimmer', 'teen', 'baum'], ['schnee', 'teen', 'schlitten'], ['wiese', 'teen', 'zelt'], ['schule', 'teen', 'tor']];
  const GR = { baby: .3, toddler: .27, kid: .285, teen: .29 };
  P.reg('juli_foto', (c, o) => { const i = o.i, [art, b, ding] = FOTO[i], w = 420, h = 320, [f0, f1] = BODEN[art], weg = o.papa === 'ellbogen', y = 128;
    c.save(); c.globalAlpha *= .22; c.fillStyle = '#4a2a10'; c.fillRect(-w / 2 - 14, -h / 2 - 6, w + 46, h + 50); c.restore();
    q(c, rr(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 8), ['#b9773f', '#8a5a3a', '#e0b264', '#5f7f8f'][i % 4], 8, 12); c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
    c.fillStyle = col(f0); c.fillRect(-w / 2, -h / 2, w, h); if (art === 'strand') { c.fillStyle = col('#58b4dc'); c.fillRect(-w / 2, 0, w, 60); } if (art === 'berg') { fl(c, poly([[-240, 60], [-120, -110], [-20, 20], [90, -140], [240, 60]]), '#a9b7cf', 4); fl(c, poly([[58, -90], [90, -140], [122, -94], [98, -100], [80, -84]]), '#ffffff', 3); } if (art === 'schule') { fl(c, rr(-150, -130, 330, 180, 4), '#e58a6a', 5); for (const x of [-120, -50, 90, 140]) fl(c, rr(x, -100, 34, 44, 3), '#cfeaf6', 4); } if (art === 'wiese') fl(c, smooth([[-260, 60], [-120, -30], [20, 30], [150, -40], [280, 60]]), '#a9dc8a', 0.01); if (art === 'zimmer') for (let x = -200; x < 210; x += 40) { c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x, -170, 16, 260); }
    c.fillStyle = col(f1); c.fillRect(-w / 2, 52, w, 120);
    if (ding === 'schneemann') { fl(c, ell(-44, 84, 40), '#ffffff', 5); fl(c, ell(-44, 26, 29), '#ffffff', 5); line(c, [[-44, 28], [-22, 32]], 7, '#ff8a2e'); for (const x of [-52, -36]) line(c, [[x, 18], [x, 19]], 7); }
    if (ding === 'zelt') { fl(c, poly([[90, 112], [170, -30], [250, 112]]), i > 8 ? '#3f8fd0' : '#ff9a3e', 6); fl(c, poly([[146, 112], [170, -20], [194, 112]]), '#5a3a4a', 5); }
    if (ding === 'schirm') { line(c, [[160, 120], [160, -70]], 9, '#fff2dc'); fl(c, smooth([[70, -56], [110, -108], [160, -124], [212, -108], [252, -56]]), '#e8503f', 6); }
    if (ding === 'baum') { fl(c, poly([[110, 110], [170, -130], [230, 110]]), '#3f8f5a', 6); for (const [x, yy, f] of [[150, 40, '#ff5d73'], [184, 0, '#ffd23e'], [168, -50, '#4db4ff'], [140, 86, '#ffd23e'], [196, 76, '#ff5d73']]) fl(c, ell(x, yy, 9), f, 4); }
    if (ding === 'gipfel') { line(c, [[178, 120], [178, -90]], 12, '#8a5a3a'); line(c, [[146, -56], [210, -56]], 12, '#8a5a3a'); }
    if (ding === 'tor') { fl(c, rr(-30, -20, 60, 80, 4), '#6a4a3a', 5); }
    const m = Look.strich; Look.strich = 1.15; const s = .235, jung = i < 5 ? { bags: .3, wrinkles: 0 } : {};
    if (i % 5 === 3) fig(c, 'opa', 0, 0, .0001, {});
    fig(c, 'mama', 52, y, s, { emo: i % 3 ? 'happy' : 'smile', arms: { L: [.1, .75, 'relax'], R: [.55, .5, 'relax', 0, 'front'] }, dreh: 14 }, { ...jung, short: art === 'strand' ? 1 : 0 });
    if (b === 'baby') fig(c, 'du1', 132, y - 4, .26, { legs: 'sitfloor', emo: 'happy' }); else fig(c, 'du13', 134, y + 6, GR[b] * .82, { emo: i > 8 ? 'deadpan' : 'smile', arms: ding === 'tuete' ? { L: [-.1, .5, 'grip', 0, 'front'], R: [-.1, .55, 'grip', 0, 'front'] } : 'down', dreh: -8 }, { build: b, h: 1.4, bags: 0, ...(art === 'strand' ? { outfit: 'tshirt', short: 1, shorts: 1, cord: undefined } : {}) });
    if (ding === 'tuete') { c.save(); c.translate(138, 100); c.rotate(.18); c.scale(.62, .62); fl(c, poly([[-26, -46], [26, -46], [0, 56]]), '#4db4ff', 5); fl(c, smooth([[-26, -46], [-16, -64], [0, -56], [16, -66], [26, -46]]), '#ffd23e', 5); c.restore(); }
    if (ding === 'torte') { fl(c, rr(168, 70, 56, 34, 5), '#fff0f4', 5); line(c, [[168, 84], [224, 84]], 7, '#e2557a'); line(c, [[196, 70], [196, 52]], 6, '#4db4ff'); }
    if (ding === 'eimer') fl(c, poly([[176, 90], [208, 90], [202, 124], [182, 124]]), '#e8503f', 5); if (ding === 'ball') fl(c, ell(180, 116, 18), '#ffffff', 5);
    if (ding === 'schlitten') { line(c, [[158, 112], [230, 112]], 9, '#d9945a'); line(c, [[158, 126], [236, 126], [244, 110]], 6, '#c98a4e'); }
    fig(c, 'papa', weg ? -196 : -134, y + 2, s * 1.02, { emo: 'neutral', dreh: weg ? 0 : [10, 0, 22, 6][i % 4], arms: weg ? 'hips' : i % 3 === 1 ? 'hipL' : 'down' }, jung, weg ? -.3 : 0); Look.strich = m;
    c.restore(); c.save(); c.globalAlpha *= .35; c.fillStyle = '#ffffff'; c.beginPath(); poly([[-w / 2, -h / 2], [-w / 2 + 90, -h / 2], [-w / 2, -h / 2 + 130]])(c); c.fill(); c.restore(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.lineWidth = 6 * Look.strich; c.strokeStyle = col(INK); c.stroke(); });
  const PLATZ = FOTO.map((_, i) => i < 7 ? [(i - 3) * 520, -205 + (rnd(i) - .5) * 24] : [(i - 9.5) * 520, 215 + (rnd(i) - .5) * 24]);
  P.reg('juli_wand', (c, o, t) => { c.fillStyle = col('#f3cb86'); c.fillRect(-2600, -1400, 5200, 2800); for (let x = -2600; x < 2600; x += 120) { c.fillStyle = col('#f8dca2'); c.fillRect(x, -1400, 34, 2800); } q(c, rr(-2600, 520, 5200, 40, 4), '#fff3dc', 7, 10); c.fillStyle = col('#4796b8'); c.fillRect(-2600, 564, 5200, 900);
    const g = c.createLinearGradient(-900 + Math.sin(t * .5) * 60, -700, 500 + Math.sin(t * .5) * 60, 700); g.addColorStop(0, 'rgba(255,250,220,0)'); g.addColorStop(.42, 'rgba(255,250,220,0)'); g.addColorStop(.46, 'rgba(255,250,220,.32)'); g.addColorStop(.66, 'rgba(255,250,220,.32)'); g.addColorStop(.7, 'rgba(255,250,220,0)'); g.addColorStop(1, 'rgba(255,250,220,0)');
    FOTO.forEach((_, i) => { const [x, y] = PLATZ[i]; if (o.nur && !o.nur.includes(i)) return; c.save(); c.translate(x, y); c.rotate((rnd(i + 3) - .5) * .05); P.draw(c, 'juli_foto', { i, papa: i === 8 ? 'ellbogen' : 0 }, t); c.restore(); }); c.fillStyle = g; c.fillRect(-2600, -1400, 5200, 2800); });

  // ---------- Leute ----------
  const PG = [-1.45, -.02], BE = [-.5, .5]; // Papa am Grill, Frau Becker daneben
  const WURST = [[-2.2, 0], [-2.08, .06], [-1.96, .12], [-2.02, -.08]];
  const grill = (k, o = {}) => { WURST.forEach(([x, y], i) => k.prop('e5_wuerstchen', { welt: [x, y, .885], s: .34, rot: -20 + i * 9, schatten: 0, schwitzt: 1, tiefe: -.12 })); k.prop('juli_rauch', { welt: [-2.08, .12, .93], ho: o.ho || 1500, s: 1, schatten: 0, tiefe: -.05, hoch: 0, weit: 4, gross: 4 }); };
  const zange = (auf = .1) => ({ L: { p: 'e5_zange', s: .95, rot: 14, auf } });
  const amGrill = { R: [.2, .9, 'relax'], L: [.16, .52, 'grip', 0, 'front', undefined, .72] };
  const papaG = (k, o = {}) => H.A(k, 'papa', PG, -128, { emo: 'deadpan', arms: amGrill, hold: zange(.12), kopf: -22, look: [-.5, .7], ...o });
  const FAECHER = { L: [.18, .93, 'relax'], R: [.16, .16, 'grip', .5, 'front', undefined, .5] };
  const wedel = t => Math.sin(t * 9) * 16;
  const mama = (k, o = {}, x = 2.7) => H.A(k, 'mamas', [x, .5, -.17], undefined, { dreh: 90, rot: -90, emo: 'tired', arms: { L: [.2, .8, 'relax'], R: [.1, .7, 'relax', 0, 'front'] }, schatten: 0, tiefe: -.5, ...o });
  const spatz = (k, x = .9) => { const u = (x + 1) / 2.8, z = 1.85 + .03 * u - .4 * u * (1 - u); k.prop('juli_spatz', { welt: [x, 1.35 + .27 * u, z], s: .62, schatten: 0 }); };
  // Laken zwischen den eigenen Haenden (breit), Haende danach noch einmal darueber
  const tuchAnHaenden = (k, f, welt, o = {}) => { const L = f.handL, Rr = f.handR, a = L[0] < Rr[0] ? L : Rr, b = a === L ? Rr : L, s = f.ppm / 400, w = Math.max(90, Math.hypot(b[0] - a[0], b[1] - a[1]) / s + 64), ho = kf(typeof o.ho === 'number' ? [[0, o.ho]] : o.ho, k.t); H.imBild(k, welt, c => { c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 24 * s); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.scale(s, s); P.draw(c, 'e5_laken', { art: 'haelt', br: w, ho, wind: 0 }, k.t); c.restore(); const { i, sp, m } = f.mer[0], alt = c.getTransform(), st = Look.strich; c.setTransform(m); Look.strich = F3.strich(f.s); // dieselben Haende noch einmal, genau an der Ecke, jetzt vor dem Tuch
    for (const X of ['L', 'R']) { const g = i['a' + X], sn = Math.sin(i.dreh * D), hd = Math.abs(sn) > .5 ? Math.sign(sn) : g.d; R.hand(c, g.type, g.h[0] + Math.cos(g.ang) * 16, g.h[1] + Math.sin(g.ang) * 16, g.ang, hd, i.B.aw / 54 * (sp.handS || 1) * 1.02 * 1.42, sp.handschuh || sp.skin); } Look.strich = st; c.setTransform(alt); }, { tiefe: -.4, unten: 2, gross: 4 }); };

  // =============================================================== 1 Handschuhe
  H.S(1, 'flur.n1', k => {
    H.haengt(k, 'e5_leine', [-.75, 1.0, 2.04], { n: 17, lang: 1750, weit: 6, gross: 2 });
    H.A(k, 'papa', [-.55, .55], -82, { emo: 'deadpan', noblink: k.t < .6, look: [0, .8], pitch: .5, arms: (z => ({ L: [.0, .4 + .16 * z, 'grip', 0, 'front', undefined, .72], R: [.1, .3, 'open', 0, 'front', undefined, .5] }))(kf([[0, 0], [.35, 0], [.6, 1, 'out'], [.95, .1], [1.2, 1, 'out']], k.t)) });
  }, { weg: [0, .55, 'lin'], mood: 'froehlich' });
  H.S([1, 'Er'], 'flur.n1', k => { const t = k.w('Paar'); k.sfx('flap', t, .3);
    H.haengt(k, 'e5_leine', [-.75, 1.2, 1.97], { n: 17, lang: 1750, weit: 6, gross: 2 });
    H.A(k, 'papa', [1.0, .84], -112, { emo: 'deadpan', noblink: true, look: [[0, .5, -.7], [t + .3, .5, -.7], [t + .4, 0, 0]], arms: [[0, { L: [.2, .9, 'relax'], R: [.5, -.97, 'grip'] }], [t + .15, { L: [.2, .9, 'relax'], R: [.2, .9, 'relax'] }]] });
  }, { weg: [.6, 1, 'lin'], cam: [980, 430, 1.3] });

  // =============================================================== 2 Vierunddreissig Grad
  H.S(2, 'garten.g1', k => { k.sfx('chirp', .5, .3); k.sfx('hiss', .1, .2);
    grill(k, { ho: 1500 }); papaG(k); mama(k);
    H.A(k, 'becker', [-.35, .3], -110, { emo: 'tired', arms: FAECHER, hold: { R: { p: 'juli_faecher', s: .95, rot: wedel(k.t) } } });
    H.A(k, 'du13s', [1.25, -1.1], -120, { emo: 'tired', arms: { L: [.12, .1, 'grip', .5, 'front', undefined, .5], R: [.18, .93, 'relax'] }, hold: { L: { p: 'juli_faecher', s: .85, rot: wedel(k.t + .4) } }, tilt: 5 });
  }, { weg: [0, .7, 'lin'] });
  H.S([2, 'Die'], 'garten.g2', k => { k.sfx('hiss', 0, .25);
    H.gross(k, 'juli_rost', { x: 960, y: 760, s: 1.55 });
    [[520, 640, -6], [980, 610, 4], [1400, 670, -9], [700, 850, 8], [1230, 880, -3]].forEach(([x, y, r], i) => H.gross(k, 'e5_wuerstchen', { x, y: y + (i === 1 ? Math.sin(k.t * 2) * 3 : 0), s: 3.5, rot: r, schwitzt: 1 }));
    for (const x of [420, 1500]) H.gross(k, 'juli_rauch', { x, y: 600, s: 1.6, ho: 700, alpha: .9 });
  }, { weg: .5, scharf: [.5, 9], cam: [700, 480, 1.35] });
  H.S([2, 'Papa'], 'garten.g4', k => { grill(k); papaG(k, { noblink: true, kopf: 0, look: [.1, .5] }); H.A(k, 'du13s', [.62, .12], undefined, { zu: PG, emo: 'tired', weich: 3, arms: { L: [.18, .93, 'relax'], R: [.5, .1, 'grip', 0, 'front', undefined, .5] }, hold: { R: { p: 'juli_faecher', s: .85, rot: wedel(k.t) } } }); }, { weg: .5, cam: [930, 500, 1.2] });

  // =============================================================== 3/4 "Es zieht."
  H.S(3, 'garten.g2', k => {
    grill(k); papaG(k, { arms: [[0, amGrill], [1.0, { ...amGrill, L: [.3, .46, 'grip', 0, 'front', undefined, .78] }], [1.6, amGrill]] });
    H.A(k, 'becker', BE, undefined, { zu: PG, lean: [[0, 0], [.7, 9]], emo: 'curious', noblink: true, look: [[0, -.4, .1], [1.0, -.5, .7]], arms: [[0, { L: FAECHER.L, R: [.3, .62, 'grip', 0, 'front', undefined, .4] }], [.8, { L: [.2, .5, 'point', 0, 'front', undefined, .7], R: [.3, .62, 'grip', 0, 'front', undefined, .4] }]], hold: { R: { p: 'juli_faecher', s: .95, rot: 20 + (k.t < .6 ? wedel(k.t) : 0) } } });
  }, { weg: [.1, .7, 'lin'], cam: [900, 520, 1.12] });
  H.S([3, 'Im'], 'garten.g2', k => { grill(k); H.A(k, 'becker', BE, undefined, { zu: PG, kopf: 18, noblink: true, emo: 'surprised', lean: 9, arms: { L: [.5, .4, 'palm', 0, 'front', undefined, .6], R: [.3, .6, 'grip', 0, 'front'] }, hold: { R: { p: 'juli_faecher', s: .95, rot: 40 } } }); }, { weg: [.6, 1, 'lin'], cam: [1180, 420, 1.6] });
  H.S(4, 'garten.g2', k => { grill(k); papaG(k, { look: [[0, -.5, .7], [.1, .2, 0], [1, .2, 0]], kopf: 0, noblink: true }); }, { weg: [.1, .5, 'lin'], cam: [760, 400, 1.75] });

  // =============================================================== 5 Der Finger
  const FH = { R: { p: 'juli_finger', under: false } }, FINGER = [.82, -.34, 'fist'], LECKT = [-.08, -.34, 'pointup', 0, 'front', undefined, .5];
  H.S(5, 'garten.g2', k => { const l = k.w('leckt'), h = k.w('Lange', 1);
    grill(k); papaG(k);
    H.A(k, 'becker', BE, -84, { emo: [[0, 'neutral'], [l, 'think']], arms: [[0, { L: [.2, .9, 'relax'], R: [.2, .5, 'pointup', 0, 'front', undefined, .5] }], [l - .1, { L: [.2, .9, 'relax'], R: LECKT }]], look: [.2, .1] });
  }, { weg: [.2, .75, 'lin'], cam: [980, 500, 1.2] });
  H.S([5, 'und'], 'garten.g2', k => { grill(k);
    H.A(k, 'becker', BE, -84, { hold: [[0, {}], [k.w('hält') + .1, FH]], emo: 'determined', noblink: true, arms: [[0, { L: [.2, .9, 'relax'], R: LECKT }], [k.w('hält') - .1, { L: [.2, .9, 'relax'], R: FINGER }]], look: [[0, 0, 0], [k.w('hoch'), .5, -.7]] });
  }, { weg: [.6, .95, 'lin'], cam: [1200, 400, 1.6] });
  H.S([5, 'Lange'], 'garten.g1', k => { k.sfx('chirp', .4, .15);
    grill(k, { ho: 1500 }); papaG(k, { kopf: 40, look: [-.6, 0], noblink: true, arms: amGrill });
    H.A(k, 'becker', [-.35, .3], -64, { hold: FH, emo: 'determined', noblink: true, look: [.5, -.7], arms: { L: [.2, .9, 'relax'], R: FINGER } });
    H.A(k, 'du13s', [1.5, -.8], 165, { emo: 'deadpan', noblink: true, arms: 'down' });
  }, { weg: .9, cam: [800, 600, 1.2] });

  // =============================================================== 6 Umarmen, Daumen, Fotos
  H.S(6, 'garten.g5', k => {
    H.A(k, 'es1', [7.0, -.95], 200, { emo: 'happy' }); H.umarmung(k, { n: 's3', emo: 'happy' }, { n: 'k4', emo: 'happy' }, 1, { mitte: [5.7, -1.85, 0], achse: 60 });
    H.A(k, 'du13s', [1.4, -1.08], undefined, { zu: [6, -2.0], emo: 'deadpan', kopf: 30 }); H.A(k, 'papa', [.55, -1.72], undefined, { zu: [6, -2.2], kopf: [[0, 0], [.55, 0], [1.0, 62]], emo: 'deadpan' });
  }, { weg: .5 });
  H.S([6, 'Papa'], 'garten.g2', k => { const d = k.w('Daumen') - .1;
    grill(k); papaG(k, { hold: undefined, zu: undefined, noblink: true, kopf: 20, look: [.3, 0], arms: [[0, amGrill], [d, { L: H.DAUMEN.R, R: H.DAUMEN.L }]] });
    H.A(k, 'du13s', [-.3, .2], undefined, { zu: PG, emo: 'deadpan', pitch: [[0, 0], [d + .5, 0], [d + .68, .5], [d + .9, 0]] });
  }, { weg: [.2, .7, 'lin'], cam: [900, 500, 1.15] });
  H.S([6, 'Auf'], 'garten.g3', k => { for (const t of [.1, .8, 1.5]) k.sfx('shutter', t, .3); H.gross(k, 'juli_wand', { x: [[0, 1560, 'lin'], [k.d, 520, 'lin']], y: 520, s: .92 }); }, { weg: .5 });
  H.S([6, 'einen'], 'garten.g3', k => { k.sfx('shutter', .05, .3); H.gross(k, 'juli_wand', { x: [[0, 975 - PLATZ[5][0] * 2.2, 'lin'], [k.d, 945 - PLATZ[5][0] * 2.34, 'lin']], y: [[0, 575 - PLATZ[5][1] * 2.2, 'lin'], [k.d, 580 - PLATZ[5][1] * 2.34, 'lin']], s: [[0, 2.2, 'lin'], [k.d, 2.34, 'lin']] }); }, { weg: .5 });
  H.S([6, 'als'], 'garten.g3', k => { k.sfx('shutter', .05, .25); H.gross(k, 'juli_wand', { x: [[0, 1000 - PLATZ[8][0] * 2.4, 'lin'], [k.d, 1060 - PLATZ[8][0] * 2.6, 'lin']], y: [[0, 560 - PLATZ[8][1] * 2.4, 'lin'], [k.d, 560 - PLATZ[8][1] * 2.6, 'lin']], s: [[0, 2.4, 'lin'], [k.d, 2.6, 'lin']] }); }, { weg: .5 });

  // =============================================================== 7 Das erste Wort
  const ST = [1.35, .1], M0 = [2.42, .15];
  H.S(7, 'alt.st2', k => { const w = k.w('Kalt');
    H.A(k, 'papa3b', [[0, .75, .75], [2.2, -.55, .75, 'lin']], 180, { legs: 'walk', emo: 'neutral' });
    H.A(k, 'mama0', M0, undefined, { zu: ST, lean: 10, emo: 'happy', arms: { L: [.5, .3, 'open', 0, 'front', undefined, .6], R: [.5, .3, 'open', 0, 'front', undefined, .6] } });
    H.imSitz(k, 'e5_hochstuhl', 'du1h', ST, 200, { look: [-.8, -.2], noblink: true, emo: [[0, 'neutral'], [w, 'surprised'], [w + .35, 'neutral']] });
  }, { weg: [0, .6, 'lin'], mood: 'ruhig', tint: '#fff0d6', trans: ['dissolve', .3] });
  H.S([7, 'Mama'], 'alt.st2', k => { k.sfx('aww', .6, .2);
    H.A(k, 'mama0', M0, undefined, { zu: ST, lean: 10, emo: 'happy', noblink: true, look: [[0, -.3, .3], [1.1, -.3, .3], [1.25, -.8, 0]], arms: { L: [.5, .3, 'open', 0, 'front', undefined, .6], R: [.5, .3, 'open', 0, 'front', undefined, .6] } });
    H.imSitz(k, 'e5_hochstuhl', 'du1h', ST, 200, { look: [-.9, -.2], noblink: true });
  }, { weg: [.65, 1, 'lin'], cam: [[0, 1040, 480, 1.22, 'lin'], [2.41, 1050, 480, 1.3, 'lin']], tint: '#fff0d6' });

  // =============================================================== 8/9 Das Laken
  H.S(8, 'garten.g3', k => {
    H.haengt(k, 'e5_laken', [.55, 1.48, 1.79], { art: 'haengt', br: 680, ho: 560 }); spatz(k, -.35);
    H.gang(k, 'papa', [-1.1, .3], [.25, 1.0], 0, 1.9, { emo: 'neutral' }); H.A(k, 'du13s', [1.35, -.75], undefined, { zu: [.2, .9], emo: 'deadpan' });
  }, { weg: .5, mood: 'gemuetlich', trans: ['dissolve', .3] });
  H.S([8, 'Er'], 'garten.g3', k => { const n = k.w('Laken'), u = { L: [.55, .12, 'grip', 0, 'front', undefined, .3], R: [.55, .12, 'grip', 0, 'front', undefined, .3] }, r = { L: [.55, .22, 'grip', 0, 'front', undefined, .3], R: [.55, .22, 'grip', 0, 'front', undefined, .3] }; k.sfx('flap', n, .4);
    spatz(k, -.4); const w = [.4, 1.35], mer = [], f = H.A(k, 'papa', w, -90, { arme: mer, arms: [[0, u], [n, r]], emo: 'deadpan', noblink: k.t < .8, look: [0, .5] }); f.mer = mer; tuchAnHaenden(k, f, w, { ho: [[0, 385], [n, 385], [n + .4, 320]] });
    H.A(k, 'du13s', [1.75, -.1], undefined, { zu: w, emo: 'deadpan' });
  }, { weg: .5, cam: [[0, 980, 480, 1.22, 'lin'], [2.85, 980, 480, 1.35, 'lin']] });
  H.S(9, 'garten.g4', k => {
    const w = [-.45, -.55], mer = [], f = H.A(k, 'papa', w, undefined, { zu: [1.2, -.9], arme: mer, arms: H.FASST, tilt: 6, look: [0, .7], emo: 'neutral', noblink: true }); f.mer = mer; tuchAnHaenden(k, f, w, { ho: 270 }); // wie H.bitteFalten, nur ohne doppelte Haende
    H.A(k, 'du13s', [1.0, -.38], undefined, { zu: [-.45, -.55], emo: 'deadpan', weich: 3 });
  }, { weg: .5 });

  // =============================================================== 10 Vier, drei, zwei
  const paarO = { mitte: [.4, -.7, 0], abdruck: 0, papa: { n: 'papa', emo: 'neutral' }, du: { n: 'du13s', emo: 'deadpan' } };
  const hinten = k => spatz(k, .3);
  H.S(10, 'garten.g1', k => { grill(k, { ho: 1500 }); hinten(k); H.A(k, 'becker', [-.9, .75], -70, { emo: 'curious', arms: FAECHER, hold: { R: { p: 'juli_faecher', s: .95, rot: wedel(k.t) } } }); { const z = [1.05, 1.75], a = [[0, H.HALT(.8, .12)], ...z.flatMap(t => [[t, H.HALT(.8, -.12)], [t + .3, H.HALT(.8, .22)]])]; for (const t of z) k.sfx('flap', t + .15, .25); H.falten(k, [], { ...paarO, start: 3.2, papa: { ...paarO.papa, arms: a }, du: { ...paarO.du, arms: a } }); } }, { weg: [.3, 1, 'lin'], cam: [960, 560, 1.1] });
  H.S([10, 'Vier'], 'garten.g3', k => { hinten(k); H.falten(k, [k.w('Vier') + .12, k.w('Drei') + .1, k.w('Zwei') + .1], { ...paarO, bis: 2 }); }, { weg: .5 });
  H.S([10, 'Vor'], 'garten.g6', k => { spatz(k, .2); H.falten(k, [undefined, undefined, undefined, k.w('letzten')], { ...paarO, start: 1.8, bis: 1, papa: { ...paarO.papa, kopf: -36, arms: { L: H.HALT(.36, .34).L, R: H.HALT(.66, .34).R }, noblink: true }, du: { ...paarO.du, arms: H.HALT(.36, .3), noblink: true } }); }, { weg: .5, cam: [[0, 960, 500, 1, 'lin'], [1.88, 960, 500, 1.08, 'lin']] });

  // =============================================================== 11/12 Grillzange, Zelt
  H.S(11, 'garten.g6', k => { spatz(k, .2); for (const t of [.72, .98]) k.sfx('click', t, .5);
    const auf = [[0, .2], [.7, .2], [.74, 0], [.84, .2], [.96, .2], [1, 0], [1.1, .2]], halt = H.HALT(.36, .3).R;
    const p = H.paar(k, { n: 'papa', emo: 'deadpan', noblink: true, kopf: -36, look: [.1, .3], arms: [[0, { L: [.06, 1, 'grip', 0, 'front'], R: halt }], [.1, { L: [.3, .24, 'grip', 0, 'front', undefined, .5], R: halt }]], hold: { L: { p: 'e5_zange', s: .74, rot: 180, auf: kf(auf, k.t) } } }, { n: 'du13s', emo: 'deadpan', arms: H.HALT(.36, .3), look: [[0, -.2, .4], [.35, -.2, .4], [.45, -.5, -.1]], noblink: true }, 1.1, { mitte: [.4, -.7, 0] });
    const fern = p.a.handR; H.laken(k, { ...p.a, nah: 'R', handL: fern, handR: fern }, p.b, 1, { welt: p.welt });
  }, { weg: .5, cam: [960, 480, 1.2] });
  H.S([11, 'Grillzange'], 'garten.g6', k => { const a = .38, ab = .62; k.sfx('click', a, .5); k.sfx('swish', ab, .15);
    const tip = kf([[0, 880, 560], [a, 1010, 540, 'out'], [ab, 1010, 540], [k.d, 700, 500]], k.t), T0 = [tip[0], tip[1]], hx = 1330, hy = 560, P0 = k.t < a ? [1050, 552] : [T0[0] + 40, T0[1] + 10];
    k.draw(c => { const st0 = Look.strich; Look.strich = F3.strich(3.4) * 1.1; const los = Math.min(1, Math.max(0, (k.t - ab) / .3));
      const tuch = smooth([P0, [P0[0] + 110, P0[1] + 10 + 40 * los], [hx - 60, hy + 6 + 70 * los], [hx + 170, hy + 20 + 60 * los], [1700, 700], [2050, 820], [2050, 1250], [900, 1250], [980, 960], [P0[0] + 70, 760]]);
      shape(c, tuch, LAK, { lw: 24, shW: 50 }); c.save(); c.beginPath(); tuch(c); c.clip(); for (const d of [0, 34]) { const S4 = [[P0[0] + 26 + d, P0[1] - 20], [P0[0] + 104 + d, 760], [1014 + d, 960], [934 + d, 1250]], rund = []; for (let i = 0; i < 3; i++) for (let j = 0; j <= 10; j++) { const u = j / 10, p = S4[Math.max(0, i - 1)], a = S4[i], b = S4[i + 1], n = S4[Math.min(3, i + 2)]; rund.push([0, 1].map(x => .5 * (2 * a[x] + (b[x] - p[x]) * u + (2 * p[x] - 5 * a[x] + 4 * b[x] - n[x]) * u * u + (3 * a[x] - p[x] - 3 * b[x] + n[x]) * u ** 3))); } line(c, rund, 17, '#7fb2dd'); } for (const x of [1220, 1400, 1580]) line(c, [[x - 40, hy + 60], [x + 20, 860], [x - 30, 1200]], 14, 'rgba(110,115,160,.2)'); c.restore();
      const HA = [hx + 40 * los, hy - 10 - 40 * los]; c.save(); c.translate(...HA); c.scale(3.4, 3.4); const A0 = -2.75; tubeArm(c); R.hand(c, los > .2 ? 'open' : 'grip', 0, 0, Math.PI, -1, 1.02, '#e9b48a'); c.restore();
      function tubeArm(c2) { T.tube(c2, [22, -4], [160, 24], [330, 70], 46, '#e9b48a'); } Look.strich = st0; }, true);
    H.gross(k, 'e5_zange', { x: T0[0] - 470, y: T0[1] - 20, s: 3.7, rot: -90, auf: kf([[0, .3], [a - .06, .3], [a, .02]], k.t) });
    k.draw(c => { const st0 = Look.strich; Look.strich = F3.strich(3.9) * 1.1; c.save(); c.translate(T0[0] - 500, T0[1] - 10); c.scale(3.9, 3.9); T.tube(c, [-20, 6], [-150, 40], [-330, 110], 62, '#a8442f'); c.save(); c.rotate(-.26); q(c, rr(-74, -36, 44, 72, 10), BUND, 7, 10); for (const y of [-20, -4, 12]) line(c, [[-68, y], [-36, y]], 4, shade(BUND, -.25)); c.restore(); R.hand(c, 'grip', -24, 4, .1, 1, 1.5, WOLLE); c.restore(); Look.strich = st0; }, true);
  }, { weg: .5, scharf: [.5, 9], cam: [960, 540, 1.3] });
  H.S(12, 'garten.g3', k => { const kl = k.w('Glatt') + .2, b = k.w('so') - .1, W0 = [.25, -.7]; k.sfx('thud', kl + .12, .18);
    H.A(k, 'becker', [-.72, -1.15], -75, { hold: [[0, {}], [b + .15, { R: { p: 'juli_finger', under: false, s: 1.4 } }]], emo: [[0, 'curious'], [b, 'determined']], noblink: k.t > b - .3, look: [[0, .5, .2], [b, .5, -.7]], arms: [[0, { L: [.2, .9, 'relax'], R: [.2, .5, 'relax', 0, 'front', undefined, .4] }], [b, { L: [.2, .9, 'relax'], R: FINGER }]] });
    H.A(k, 'du13s', [1.3, -.75], undefined, { zu: W0, emo: 'deadpan', noblink: k.t > 1, look: [0, .3] });
    const TR = { L: [.02, .74, 'palm', 0, 'front', undefined, .55], R: [.02, .74, 'palm', 0, 'front', undefined, .55] }, f = H.A(k, 'papa', W0, -42, { emo: 'deadpan', noblink: k.t > 1, look: [0, .6], pitch: [[0, 0], [kl + .3, 0], [kl + .42, .5], [kl + .62, 0]], arms: TR });
    H.imBild(k, W0, c => { const m = f.ppm / 400, x = (f.handL[0] + f.handR[0]) / 2, y = (f.handL[1] + f.handR[1]) / 2, u = kf([[0, 0], [kl - .12, 0], [kl + .02, 1, 'out'], [kl + .14, -.5, 'in'], [kl + .3, 0]], k.t); // einmal zurechtgerueckt
      c.save(); c.translate(x, y + (26 - 26 * Math.max(0, u)) * m); c.scale(m * 1.4 * (1 - .06 * Math.min(0, u)), m * (1.45 + .16 * u)); P.draw(c, 'e5_laken', { art: 'knaeuel' }, k.t); c.restore(); }, { tiefe: -.4 });
  }, { weg: .5, cam: [[0, 930, 540, 1.04], [.8, 910, 520, 1.08, 'lin'], [1.3, 740, 480, 1.36], [2.24, 740, 480, 1.36]] });
};
