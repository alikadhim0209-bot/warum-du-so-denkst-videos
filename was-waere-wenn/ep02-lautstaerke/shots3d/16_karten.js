// Kapitel 16 karten: Abends in der Kueche. "Du hast doch genickt." Nein. Zum ersten Mal macht sie die Lampe aus.
// Ernst und ruhig: wenige lange Einstellungen, 200 Dezibel = der Held macht keinen Ton, also keine Ringe.
// Kulisse: sets/fahrten/e2c_kueche.py (e2c_ka1-ka10, ka10n = Lampe aus). DU links auf dem Handwagen (.95, .62), Irmi rechts (2.84, .62), Lampe und Thermoskanne zwischen ihnen.
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, smooth, tube, col, INK } = L, E2 = require('./_ep2.js')(L), { fig } = E2, B = require('./_b.js');
  const { hand } = require(require('path').join(__dirname, '../../engine/rig.js'));
  const DU = [.95, .62], IRMI = [2.84, .62], KANNE = [2.32, .33, .75], LAMPE = [2.32, .95, .75];
  const HAUT = '#e9b48a', AERMEL = '#1f9d8f';
  // ---------- Stellung ----------
  const SCHOSS = { L: [-.16, .62, 'relax', 0, 'front', 0, .5], R: [-.16, .62, 'relax', 0, 'front', 0, .5] };
  const TISCH = { L: [.3, .5, 'relax', 0, 'front', 0, .5], R: [.12, .5, 'relax', 0, 'front', 0, .5] };
  const warm = (x, a = .5) => [x, .02, '#ffc873', a];
  const irmi = (k, o = {}) => fig(k, 'irminass', ...IRMI, 180, { h: .5, emo: 'neutral', arms: TISCH, licht: warm(-.022), ...o });
  const du = (k, st = {}, o = {}) => B.handwagen(k, { welt: [.86, .62], blick: 180, matratzen: 3, rueck: .09, figur: 'du13', st: { blick: 0, emo: 'neutral', arms: SCHOSS, talk: 0, licht: warm(.022), ...st }, ...o });
  const lampe = (k, an = .55, o = {}) => k.prop('e2_lampe', { welt: LAMPE, s: .62, an, kopf: -30, weit: 420, schatten: an ? .3 : .6, breit: .1, ...o });
  const kanne = (k, o = {}) => k.prop('e2_kanne', { welt: KANNE, s: .62, becher: 2, schatten: .7, breit: .08, ...o });
  // Lampenlicht auf allem: warm in der Mitte, nach aussen gedaempft blau (statt tint)
  const abend = (k, r = 1) => k.draw(c => { const p = k.p3(2.1, .8, 1.0), g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 2.7 * p.ppm * r); g.addColorStop(0, 'rgb(255,240,206)'); g.addColorStop(.36, 'rgb(246,222,204)'); g.addColorStop(.7, 'rgb(184,178,214)'); g.addColorStop(1, 'rgb(132,142,206)'); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(-200, -200, 2320, 1480); });
  // Pfuetze unter dem Stuhl und Tropfen vom Mantelsaum
  const nass = k => k.draw((c, t) => {
    const q = k.p3(2.8, .42, .002), f = Math.max(.1, Math.abs(k.p3(2.8, .2, 0).y - k.p3(2.8, .64, 0).y) / (.44 * q.ppm)), r = .27 * q.ppm; if (q.z < .3) return;
    const pf = (m, dx, dy, a) => { c.beginPath(); smooth(Array.from({ length: 12 }, (_, i) => { const w = i / 12 * 6.283, u = m * r * (1 + .13 * Math.sin(i * 2.3)); return [q.x + dx * r + Math.cos(w) * u, q.y + (dy * r + Math.sin(w) * u) * f]; }))(c); c.fillStyle = a; c.fill(); };
    pf(1.05, 0, 0, 'rgba(38,30,92,.5)'); pf(.94, 0, 0, 'rgba(120,150,226,.55)'); pf(.3, -.4, -.3, 'rgba(255,214,150,.45)');
    [[2.7, .44, 0], [2.86, .4, .37], [2.98, .44, .68]].forEach(([x, y, v], i) => { const T = 1.5, u = ((t / T + v) % 1), h0 = .43, a = k.p3(x, y, h0), b = k.p3(x, y, .005), w = .021 * a.ppm;
      if (u < .5) { const g = u / .5; c.beginPath(); c.ellipse(a.x, a.y + w * g, w * .75 * g, w * 1.25 * g, 0, 0, 7); } else if (u < .72) { const g = (u - .5) / .22, y2 = a.y + (b.y - a.y) * g * g; c.beginPath(); c.ellipse(a.x, y2, w * .7, w * 1.5, 0, 0, 7); }
      if (u < .72) { c.fillStyle = '#bcd6ff'; c.fill(); c.lineWidth = Math.max(1.5, w * .28); c.strokeStyle = 'rgba(42,20,104,.8)'; c.stroke(); } else { const g = (u - .72) / .28; c.beginPath(); c.ellipse(b.x, b.y, .13 * b.ppm * g, .13 * b.ppm * g * f, 0, 0, 7); c.lineWidth = 2.5; c.strokeStyle = `rgba(226,238,255,${(.9 * (1 - g)).toFixed(3)})`; c.stroke(); } });
  });
  const tropfen = (k, von = 0, bis = k.d) => { for (let i = 0, t = von + .4; t < bis; i++, t += .5) if (i % 3 !== 1) k.sfx('drip', t, .32); };
  // Karte in beiden Haenden, die Schrift zeigt nach vorn (zu Irmi)
  P.reg('e2c_karten_halten', (c, o) => { P.draw(c, 'e2_karte', { text: o.text, b: o.b || 230, h: o.h || 132, gr: o.gr || 62 }); });
  const HALT = (hoch = .3) => ({ L: [.2, hoch, 'grip', 0, 'front', 0, .85], R: [.2, hoch, 'grip', 0, 'front', 0, .85] });
  // Blick des Helden auf den Stapel in seinen Haenden: L.k = Reihe der Karten, w = Zeitpunkte, zu denen die oberste weggelegt wird
  const RUECK = ['#f2e2b8', '#ecd9ab', '#f6e8c4'];
  P.reg('e2c_karten_stapel', (c, o) => {
    const K = o.karten, W = o.weg, t = o.zeit, EA = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u), arm = (x0, y0, x1, y1, w) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col(INK); c.lineWidth = w + 11; c.stroke(); c.strokeStyle = col(AERMEL); c.lineWidth = w; c.stroke(); };
    let n = 0; while (n < K.length && t > W[n] + .42) n++; const leer = EA((t - W[K.length - 1] - .3) / .6);
    const zug = n < K.length ? EA((t - W[n]) / .42) : 0, greif = n < K.length ? EA((t - W[n] + .34) / .32) : 0;
    // linke Hand haelt von unten links, rechte Hand zieht die oberste Karte nach rechts weg
    const lx = -178 - leer * 40, ly = 78 + leer * 20;
    arm(-330, 420, lx - 20, ly + 40, 84);
    for (let i = K.length - 1; i >= n; i--) { const q = i - n; if (i === n && zug > 0) continue; c.save(); c.translate(q * 5, -q * 5); c.rotate((q % 2 ? 1 : -1) * q * .012); P.draw(c, 'e2_karte', { text: q < 2 ? K[i] : '', b: 380, h: 224, gr: K[i].includes('\n') ? 66 : 88, f: RUECK[i % 3] }); c.restore(); }
    let rx = 222 - greif * 40, ry = 120 - greif * 26;
    if (n < K.length && zug > 0) { const x = zug * 560, y = zug * 330; c.save(); c.translate(x, y); c.rotate(zug * .5); P.draw(c, 'e2_karte', { text: K[n], b: 380, h: 224, gr: K[n].includes('\n') ? 66 : 88, f: RUECK[n % 3] }); c.restore(); rx += zug * 500; ry += zug * 330; }
    else if (n && n < K.length) { const u = EA((t - W[n - 1] - .42) / .5); rx = 222 + (1 - u) * 460; ry = 120 + (1 - u) * 300; }
    if (n >= K.length) { rx = 222 + (1 - leer) * 460; ry = 98 + (1 - leer) * 320; }
    arm(rx + 150, 420 + (ry - 100) * .8, rx + 14, ry + 40, 84);
    hand(c, n >= K.length ? 'open' : 'grip', lx, ly, n >= K.length ? -1.9 : -.5, n >= K.length ? 1 : -1, 1.7, HAUT); hand(c, n >= K.length ? 'open' : 'grip', rx, ry, n >= K.length ? -1.24 : Math.PI + .5, n >= K.length ? -1 : 1, 1.7, HAUT);
  });

  // ---------- 1 Pelin rollt ihn herein. Irmi sitzt schon da, mit dem Gesicht zum Tisch ----------
  S(1, 'kueche_a', { fahrt: 'kueche_e2c_ka1' }, k => {
    k.mood('ruhig'); k.trans('fade', .4); k.weg([0, .8, 'lin']);
    const T = 3.1, BL = t => -125 - 38 * t / T, X = t => 1.9 - .78 * t / T, Y = t => 2.38 - .62 * t / T, V = (t, m) => [X(t) + Math.cos(BL(t) * Math.PI / 180) * m, Y(t) + Math.sin(BL(t) * Math.PI / 180) * m], bl = BL(k.t), x = X(k.t), y = Y(k.t);
    irmi(k, { look: [-.2, .7], noblink: false }); kanne(k); lampe(k);
    const p = fig(k, 'pelin', 0, 0, 0, { welt: [[0, V(0, 1.3)], [T / 2, V(T / 2, 1.3), 'lin'], [T, V(T, 1.3), 'lin']], blick: bl, legs: 'walk', emo: 'tired', look: [.3, .2], arms: { L: [.2, .9, 'relax', 0, 'front', 0, .1], R: [.16, .74, 'fist', 0, 'back', 0, -.5] } });
    B.handwagen(k, { welt: [x, y], blick: bl, matratzen: 3, figur: 'du13', wheel: k.t * 2.5, hand: p.handR, st: { emo: 'neutral', arms: SCHOSS, talk: 0, look: [.4, .1], kopf: [[0, 0], [1.5, 0], [2.3, 22, 'io']] } });
    abend(k); k.sfx('squeak', .3, .3); k.sfx('squeak', 1.5, .25);
  });
  // ---------- 2 Irmi, dann langsam hinunter: der Mantel tropft ----------
  S([1, 'Am'], 'kueche_a', { fahrt: 'kueche_e2c_ka2', off: -.05 }, k => {
    const w = k.w('Aus') - .25; k.mood('traurig'); k.weg([[0, 0], [w, .06, 'lin'], [w + 1.5, 1, 'io'], [k.d, 1]]);
    nass(k); irmi(k, { emo: 'tired', look: [[0, -.3, .6], [1.1, -.5, .05]] }); lampe(k); kanne(k); abend(k); tropfen(k, w + .3);
  });
  // ---------- 3 Vor ihr die Thermoskanne ----------
  S([1, 'Vor'], 'kueche_a', { fahrt: 'kueche_e2c_ka3', off: -.1 }, k => {
    k.weg([0, .75, 'lin']); k.schaerfe(1.15, 9);
    irmi(k, { emo: 'tired', look: [-.1, .55] }); lampe(k); kanne(k, { glanz: k.kf([[0, -.2], [.9, -.2], [2.0, 1.2, 'lin']]) }); abend(k); tropfen(k, .4);
  });
  // ---------- 4 "Ich war am Steg." ueber seine Schulter ----------
  S(2, 'kueche_a', { fahrt: 'kueche_e2c_ka4', off: -.12 }, k => {
    k.weg([0, .6, 'lin']); lampe(k); irmi(k, { emo: 'tired', look: [[0, -.2, .5], [.05, -.5, -.05]], noblink: k.t < 1.6 }); kanne(k); du(k, {}, {}); abend(k);
  });
  // ---------- 5 "Von drei bis halb sieben." Er hoert zu ----------
  S(3, 'kueche_a', { fahrt: 'kueche_e2c_ka6', off: -.12 }, k => {
    k.weg([0, .5, 'lin']); du(k, { emo: [[0, 'neutral'], [1.3, 'sad']], look: [[0, .5, .05], [1.75, .5, .05], [1.85, .3, .7]], noblink: k.t < 1.6 }); abend(k); k.sfx('tick', .5, .2); k.sfx('tock', 1.5, .2);
  });
  // ---------- 6 Er darf nichts sagen: holt Luft, schliesst den Mund wieder ----------
  S(4, 'kueche_a', { fahrt: 'kueche_e2c_ka8', off: -.12 }, k => {
    const a = k.w('nichts') - .1, b = k.w('Ein') - .1; k.weg([0, .9, 'lin']);
    lampe(k); irmi(k, { emo: 'tired', look: [-.5, -.1] }); kanne(k);
    du(k, { emo: [[0, 'sad'], [a, 'curious'], [a + .75, 'sad']], lean: [[0, 0], [a, 0], [a + .4, 5, 'io'], [b, 5], [b + .7, 0, 'io']], look: [[0, .5, .1], [b, .5, .1], [b + .1, .3, .6]] }); nass(k); abend(k);
  });
  // ---------- 7 "Du hast doch genickt." ----------
  S(5, 'kueche_a', { fahrt: 'kueche_e2c_ka5', off: -.12 }, k => {
    k.weg([0, .5, 'lin']); k.schaerfe(2.2, 6); irmi(k, { emo: 'tired', look: [-.55, -.05], tilt: -3, noblink: true }); abend(k);
  });
  // ---------- 8 Er begreift. Dann senkt er den Blick auf seine Karten ----------
  S([5, 'genickt'], 'kueche_a', { fahrt: 'kueche_e2c_ka6', off: .72 }, k => {
    const b = k.l(6) + .05; k.mood('pause'); k.weg([.35, .95, 'lin']); k.schaerfe(2.2, 6);
    du(k, { emo: [[0, 'neutral'], [.3, 'worried'], [b, 'sad']], look: [[0, .5, .02], [b, .5, .02], [b + .12, .3, .95]], pitch: [[0, 0], [b, 0], [b + .35, .5, 'io']], noblink: k.t < b, arms: [[0, SCHOSS], [b + .1, { L: [.02, .34, 'grip', 0, 'front', 0, .62], R: [.02, .34, 'grip', 0, 'front', 0, .62] }]], hold: [[0, {}], [b + .32, { L: { p: 'e2_karte', text: '', b: 150, h: 92, s: .9, y: -26, rot: -12 } }]] });
    abend(k); for (const q of [.5, .95]) k.sfx('swish', b + q, .2);
  });
  // ---------- 9 Er haelt ihr eine Karte hin: beide im Profil ----------
  S([6, 'Und'], 'kueche_a', { fahrt: 'kueche_e2c_ka8', off: -.1 }, k => {
    const VOR = { L: [.46, .15, 'grip', 0, 'front', 0, .95], R: [.46, .15, 'grip', 0, 'front', 0, .95] };
    k.weg([.5, .95, 'lin']); lampe(k); irmi(k, { emo: 'tired', look: [[0, -.5, -.1], [1.0, -.5, .3]] }); kanne(k);
    du(k, { emo: 'sad', look: [.5, .1], arms: [[0, SCHOSS], [.35, VOR]], hold: { L: { p: 'e2c_karten_schmal', s: 1.2, y: -30 } } }); nass(k); abend(k);
  });
  P.reg('e2c_karten_schmal', c => { shape(c, poly([[-13, -62], [15, -54], [15, 58], [-13, 50]]), '#f2e2b8', { lw: 8, shW: 8 }); });
  // ---------- 10 Nein. (Irmis Blick, lange) ----------
  S(7, 'kueche_a', { fahrt: 'kueche_e2c_ka7', off: -.12 }, k => {
    k.weg([0, 1, 'lin']); k.schaerfe(1.3, 7);
    const a = du(k, { emo: 'sad', look: [0, 0], arms: HALT(.36), noblink: k.t < 1.4 }).figur; karteVorn(k, a, 'Nein.'); abend(k, 1.2);
  });
  function karteVorn(k, a, text) { const m = [(a.handL[0] + a.handR[0]) / 2, (a.handL[1] + a.handR[1]) / 2], s = a.s * 1.12, b = 250, h = 146; k.draw(c => { c.save(); c.translate(m[0], m[1] - 34 * s); c.rotate(-.025); c.scale(s, s); P.draw(c, 'e2_karte', { text, b, h, gr: 78 }); hand(c, 'grip', -b / 2 + 4, 34, -.35, -1, .92, HAUT); hand(c, 'grip', b / 2 - 4, 34, Math.PI + .35, 1, .92, HAUT); c.restore(); }); }
  // ---------- 11 Sie liest, ziemlich lange. "Ach so." ----------
  S([8, 'Ziemlich'], 'kueche_a', { fahrt: 'kueche_e2c_ka4', off: -.1 }, k => {
    const LES = []; for (let t = 0, i = 0; t < k.l(9) - .5; t += .62, i++) LES.push([t, i % 2 ? -.12 : -.5, .42]); const z = k.l(9) - .4;
    k.mood('traurig'); k.weg([.4, 1, 'lin']); lampe(k); irmi(k, { emo: 'neutral', pitch: [[0, .22], [z, .22], [z + .3, 0, 'io']], look: [...LES, [z, -.45, -.05]] }); kanne(k);
    du(k, { emo: 'sad', arms: HALT(.3), hold: { L: { p: 'e2_karte', text: '', b: 230, h: 136, s: 1, x: 80, y: -20 } } }); abend(k);
  });
  // ---------- 12 "Dann hab ich nicht richtig hingeguckt." Ihr Blick senkt sich; Stille ----------
  S(10, 'kueche_a', { fahrt: 'kueche_e2c_ka5', off: -.12 }, k => {
    const e = k.le(10); k.weg([.45, 1, 'lin']); k.schaerfe(2.2, 6);
    irmi(k, { emo: 'tired', look: [[0, -.5, -.05], [e, -.5, -.05], [e + .15, -.25, .9]], pitch: [[0, 0], [e, 0], [e + .5, .55, 'io']], tilt: -2, noblink: k.t < e }); abend(k);
  });
  // ---------- 13 Er sucht weiter: Ja. Abstand halten. Rechnung kommt. Dann sind die Haende leer ----------
  S(11, 'kueche_a', { fahrt: 'kueche_e2c_ka9', off: -.12 }, k => {
    const a = k.w('Ja'), b = k.w('Abstand'), d = k.w('Rechnung'), e = k.we('kommt') || d + .85, W = [a - .52, b - .5, d - .5, e + .12];
    k.weg([0, 1, 'lin']); k.schaerfe(.5, 5); lampe(k); irmi(k, { emo: 'tired', look: [-.2, .8], pitch: .4 }); kanne(k); abend(k, 1.1);
    k.screen(c => { c.save(); c.translate(870, 760 + k.p01(0, .35, 'out') * -40 + 40); c.scale(1.62, 1.62); P.draw(c, 'e2c_karten_stapel', { karten: ['Nein.', 'Ja.', 'Abstand\nhalten.', 'Rechnung\nkommt.'], weg: W, zeit: k.t }); c.restore(); });
    for (const q of W) k.sfx('swish', q + .02, .25);
  });
  // ---------- 14 Entschuldigung ist nicht dabei ----------
  S(12, 'kueche_a', { fahrt: 'kueche_e2c_ka6', off: -.12 }, k => {
    const b = k.w('nicht') - .1; k.weg([.4, 1, 'lin']); k.schaerfe(2.2, 6);
    du(k, { emo: 'sad', look: [[0, .3, .95], [b, .3, .95], [b + .15, .55, -.02]], pitch: [[0, .5], [b, .5], [b + .45, 0, 'io']], noblink: k.t > b + .3, arms: { L: [.12, .5, 'open', 0, 'front', 0, .6], R: [.12, .5, 'open', 0, 'front', 0, .6] } }); abend(k);
  });
  // ---------- 15/16 Sie steht auf, geht zur Lampe, macht sie aus. Er bleibt sitzen, sie geht. (zwei Schnitte, eine Fahrt) ----------
  const ende = (k, hell) => {
    const l0 = k.shot.ch.lines[12].t0, D = l0 - (k.T - k.t), aus = k.shot.ch.lines[12].words ? 0 : 0, X = 4.4 + aus, z = L2 => L2.map(q => [D + q[0], ...q.slice(1)]), H = [2.8, 1.06];
    const hoch = Math.max(0, Math.min(1, (k.T - l0 - .1) / .95)), u = hoch * hoch * (3 - 2 * hoch);
    lampe(k, hell ? .55 : 0);
    const st = { emo: 'tired', blick: z([[0, 180], [1.2, 180], [1.9, 187, 'io'], [X + .3, 187], [X + .95, 123, 'io']]), look: z([[0, -.2, .7], [.5, -.4, .1], [2.5, -.4, .1], [2.7, -.1, .35], [X + .5, -.1, .35]]), licht: hell ? warm(-.022) : [-.02, .02, '#a9c4ff', .4] };
    const TT = { L: [.2, .8, 'relax', 0, 'front', 0, .3], R: [.2, .8, 'relax', 0, 'front', 0, .3] }, GREIF = { L: [.2, .8, 'relax', 0, 'front', 0, .3], R: [.1, .04, 'point', 0, 'front', 0, .95] };
    const v = Math.min(1, (k.T - l0 - 1.05) / .4), ab = v < 1 ? -52 * (1 - v * v * (3 - 2 * v)) : 0; // rutscht vom Stuhl auf die Fuesse, ohne Hoehensprung
    if (k.T - l0 < 1.05) fig(k, 'irminass', ...IRMI, 180, { ...st, h: .5, legs: 'sit', arms: z([[0, TISCH], [.15, TT]]), dy: 0, lean: z([[0, 0], [.4, 9, 'io'], [1.05, 6, 'io']]), ...(u ? { h: .5 + .05 * u } : {}) });
    else fig(k, 'irminass', 0, 0, 0, { ...st, dy: ab, welt: z([[1.05, IRMI], [1.95, H, 'io'], [X + .6, H], [X + 2.3, [1.95, 2.35], 'lin']]), legs: z([[1.05, 'walk'], [1.95, 'stand'], [X + .6, 'walk']]), arms: z([[1.05, TT], [3.15, GREIF], [X + .35, 'down'], [X + .75, 'walk']]), lean: z([[1.05, 6], [1.5, 0, 'io']]) });
    kanne(k); du(k, { emo: 'sad', look: z([[0, .5, 0], [.8, .5, -.35], [X + .1, .5, -.35], [X + .9, .3, .5]]), licht: hell ? warm(.022) : [.02, .02, '#a9c4ff', .3], kopf: z([[0, 0], [1.2, 0], [2.0, 10, 'io']]) });
    if (hell) abend(k); else E2.nachtlicht(k, .62);
  };
  S(13, 'kueche_a', { fahrt: 'kueche_e2c_ka10', off: -.15 }, k => { k.mood('traurig'); k.weg([0, .7, 'lin']); ende(k, true); k.sfx('creak', .3, .3); });
  S([13, 'aus'], 'kueche_a', { fahrt: 'kueche_e2c_ka10n', off: -.05 }, k => { k.weg([.7, 1, 'lin']); ende(k, false); k.sfx('click', .02, .9); });
};
