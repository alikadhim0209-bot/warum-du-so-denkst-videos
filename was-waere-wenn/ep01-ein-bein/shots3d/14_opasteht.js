// Kapitel 14, Version 2 – opasteht: Der Knall bleibt aus. DU sucht den Flamingo und findet Opa. Er steht.
// Echte Kamera: sets/fahrten/markt.py (bo*). Der Limolaster ist ein 3D-Auto in der Kulisse. Die Welt steht im ganzen Kapitel.
// Unten: DU bei D, Stossstange bei y = 9.85. Oben am Brunnen: leerer Rollstuhl RS, daneben Opa O.
module.exports = (S, { P, shape, line, rr, ell, poly, smooth, tube, col, INK, Look }) => {
  // ---------- Requisiten (aus shots/14_opasteht.js) ----------
  P.reg('bo_flamingo', (c, o) => { // Folienballon Flamingo an der Schnur; Ursprung = Schnurende
    const q = Look.freeze; Look.freeze = q ? .55 : 0; const R = '#ff8fb8'; line(c, [[0, 0], [10, -130], [0, -262]], 7); shape(c, rr(-22, -286, 40, 30, 8), '#e8638f', { lw: 7, shW: 8 });
    shape(c, smooth([[-190, -400], [-150, -470], [-40, -500], [80, -480], [128, -400], [90, -316], [-20, -276], [-130, -310]]), R, { shW: 44 }); shape(c, smooth([[-214, -430], [-160, -452], [-128, -404], [-168, -366], [-206, -378]]), '#ff6fa3', { lw: 9, shW: 14 });
    shape(c, smooth([[-120, -400], [-30, -440], [50, -410], [20, -350], [-70, -336]]), '#ffb3d0', { lw: 9, shW: 20 }); line(c, [[-70, -386], [-20, -396], [26, -386]], 8, '#ff6fa3');
    tube(c, [84, -430], [196, -560], [110, -690], 74, R); shape(c, ell(104, -716, 76, 68), R, { shW: 26 }); shape(c, smooth([[160, -748], [226, -730], [246, -680], [222, -640], [206, -690], [158, -690]]), '#2f2c55', { lw: 9, shW: 12 }); shape(c, smooth([[156, -746], [196, -742], [196, -696], [158, -692]]), '#fff4e2', { lw: 8, sh: false });
    shape(c, ell(116, -728, 25), '#ffffff', { lw: 7, sh: false }); c.beginPath(); c.arc(124, -726, 10, 0, 7); c.fillStyle = col(INK); c.fill(); for (const [x, y, a, b, r] of [[-110, -456, 38, 11, -.35], [70, -754, 20, 8, -.5]]) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); } Look.freeze = q; });

  // ---------- Welt ----------
  const H = y => { const f = t => .7 * Math.log(1 + Math.exp(t / .7)); return .27 * (f(y - 12) - f(y - 34)); }, W = (x, y) => [x, y, H(y)];
  const D = W(-.3, 7.9), D2 = W(1.9, 10.6), O = W(-.9, 34.5), RS = W(.75, 34.4), TIEF = { L: [.34, .8, 'relax'], R: [.34, .8, 'relax'] };
  const du = (k, o) => k.actor('du14', { welt: D, ruhig: true, noblink: true, emo: 'neutral', arms: TIEF, ...o });
  const opa = (k, o = {}) => { const q = (w, y = 0) => ({ p: 'crutch', under: true, len: 212, worn: 1, rot: w, y }), z = o.kl || [0, 0]; return k.actor('opasteht', { welt: O, ruhig: true, noblink: true, free: true, legs: 'amputee', emo: 'deadpan', arms: 'crutch', hold: { L: q(5 + z[0]), R: q(-5 + z[1]) }, ...o }); };
  const stuhl = (k, o = {}) => k.prop('wheelchair', { welt: RS, dreh: 28, ...o });
  const taube = k => k.prop('pigeon', { welt: [1.05, 8.05, 0], hoch: 2.0, fly: 1, rot: -8, s: 1.5, schatten: 0 });
  // Wer auf dem Platz steht (Blick von DU aus nach -y)
  const platz = k => { const F = [['m22', -2.2, 3.4, 60, 'joy', 'wave'], ['m19', 2.6, 4.2, 130, 'laugh', 'cheer'], ['zwilling1', 1.5, 1.6, 100, 'laugh', 'cheer'], ['zwilling2', 2.2, 1.3, 80, 'laugh', 'cheer'], ['brandt', -1.2, .2, 70, 'annoyed', 'crossed'], ['m23', 4.2, .6, 140, 'star', 'up'], ['m24', -3.6, .9, 30, 'curious', 'eat'], ['m5', .3, -3.6, 90, 'happy', 'hips'], ['m8', 3.0, -4.4, 110, 'joy', 'cheer'], ['m16', -2.6, -4.8, 60, 'happy', 'down']];
    for (const [n, x, y, b, emo, arms] of F) k.actor(n, { welt: [x, y], blick: b, ruhig: true, noblink: true, emo, arms }); };
  const zitt = (k, a = 1) => Math.sin(k.t * 46) * a;

  // 1 Augen zu, Ohren zu. Der Laster direkt dahinter
  S(1, 'markt_b', { fahrt: 'markt_bo1' }, k => {
    const w = k.w('kneifst') + .05; k.freeze(true); k.mood('pause'); k.weg([0, .7, 'lin']); taube(k);
    du(k, { blick: -72, kopf: -6, dx: zitt(k, 1.4), legs: [[0, 'stand'], [w, 'crouch']], crouch: [[0, 0], [w, 0], [w + .5, .34, 'io']], emo: [[0, 'neutral'], [w - .1, 'strain']], arms: [[0, TIEF], [w - .05, 'ohren']], pitch: [[0, 0], [w, 0], [w + .4, .45, 'io']] });
    k.sfx('heart', .2, 1); k.sfx('heart', 1.0, 1); k.sfx('heart', 1.8, 1);
  });
  // 2 Profil, Kamera steht: DU, zwei Meter Luft, Laster. Nichts passiert
  S([1, 'Knall'], 'markt_b', { fahrt: 'markt_bo2', off: .42 }, k => {
    k.freeze(true); k.weg(.5); taube(k);
    du(k, { blick: -90, dx: zitt(k, .8), legs: 'crouch', crouch: .34, emo: 'strain', arms: 'ohren', pitch: .45 }); k.sfx('heart', .3, .8); k.sfx('heart', 1.1, .6);
  });
  // 3 "Nichts." Gesicht; dann geht ein Auge auf
  S(2, 'markt_b', { fahrt: 'markt_bo3' }, k => {
    k.freeze(true); k.weg(.5); k.cam([[0, 960, 540, 1], [k.d, 960, 530, 1.08, 'lin']]); k.schaerfe(2.2, 7); const a = k.w('Auge') - .02, on = k.kf([[a, 0], [a + .16, .5, 'out'], [a + .5, .5], [a + .75, 1, 'io']]), lx = k.kf([[a + .75, 0], [a + .85, -11, 'out'], [a + 1.05, -11], [a + 1.13, 11, 'out']]);
    du(k, { dreh: 0, kopf: 0, legs: 'crouch', crouch: [[0, .12], [a + .3, .12], [a + 1, .04, 'io']], emo: 'strain', arms: [[0, 'ohren'], [a + .45, TIEF]], pitch: [[0, .2], [a, .1]], tilt: [[0, 0], [a, 0], [a + .4, 5, 'io']], overHead: c => { if (on <= .01) return;
      const x = 54, y = 2, h = 35 * on; c.beginPath(); c.ellipse(x, y, 45, 38, 0, 0, 7); c.fillStyle = '#eaad86'; c.fill(); c.save(); c.beginPath(); c.ellipse(x, y, 36, h, 0, 0, 7); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(x - 40, y - 40, 80, 80); c.beginPath(); c.arc(x + lx, y + 2, 20, 0, 7); c.fillStyle = '#3f8f6b'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#235a42'; c.stroke(); c.beginPath(); c.arc(x + lx, y + 2, 10, 0, 7); c.fillStyle = '#1c0f3a'; c.fill(); c.beginPath(); c.arc(x + lx + 7, y - 6, 5, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.restore(); c.beginPath(); c.ellipse(x, y, 36, h, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); } });
    k.sfx('squeak', a, .4);
  });
  // 4 Der Laster steht
  S([3, 'Der'], 'markt_b', { fahrt: 'markt_bo4', off: -.04 }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(9, 3);
    du(k, { welt: W(-.05, 7.75), blick: 96, tilt: [[0, 0], [.5, 0], [1.0, -7, 'io']], weich: 1.5 }); k.sfx('tick', .3, .3);
  });
  // 5 Die Taube steht
  S([3, 'Die'], 'markt_b', { fahrt: 'markt_bo5', off: -.04 }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(6, 3); taube(k);
    du(k, { welt: W(-.55, 7.8), blick: [[0, 40], [.35, 2, 'io']], look: [.5, -.8], pitch: -.6, tilt: [[0, 0], [.6, 0], [1.0, -8, 'io']] });
  });
  // 6 Blick auf die Fuesse, von oben
  S([3, 'Du', 2], 'markt_b', { fahrt: 'markt_bo6', off: -.04 }, k => {
    k.freeze(true); k.weg(.5); const f = k.w('deine') - .25;
    du(k, { welt: W(-.26, 7.62), blick: -62, look: [[0, .2, -.2], [f - .1, .2, -.2], [f, 0, 1]], pitch: [[0, -.2], [f, -.2], [f + .4, 1.1, 'io']], arms: { L: [.5, .7, 'open'], R: [.5, .7, 'open'] } });
  });
  // 7 Zwei Stueck
  S([3, 'Füße'], 'markt_b', { fahrt: 'markt_bo7', off: .1 }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(3, 5); const z = k.w('Zwei'), s = k.w('Stück'), a = k.p3(D[0] - .43, D[1], .2), b = k.p3(D[0] + .43, D[1], .2);
    du(k, { dreh: 4, squash: [[0, 0], [z, 0], [z + .08, .02], [z + .24, 0]] });
    k.text('1', { at: [a.x, a.y], size: 190, color: '#ffffff', t0: z - .02, rot: -5 }); k.text('2', { at: [b.x, b.y], size: 190, color: '#ffd23e', t0: s, rot: 5 }); k.sfx('pop', z, .5); k.sfx('pop', s, .6);
  });
  // 8 Beide am Boden. Trocken
  S([3, 'Beide'], 'markt_b', { fahrt: 'markt_bo3', off: -.03 }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(2.2, 7); const b = k.w('Boden');
    du(k, { dy: 48, blick: -38, kopf: [[0, 0], [b + .12, 0], [b + .5, -26, 'io']], look: [[0, 0, 1], [b + .05, 0, 1], [b + .15, 0, 0]], pitch: [[0, .9], [b + .05, .9], [b + .4, 0, 'io']], emo: [[0, 'neutral'], [b + .1, 'deadpan']] });
  });
  // 9 DU sucht den Platz ab: Ruecken, alles steht
  S(4, 'markt_c', { fahrt: 'markt_bo16' }, k => {
    k.freeze(true); k.weg([0, 1, 'lin']); platz(k); const g = .5;
    du(k, { welt: [.1, 6.7], blick: -90, kopf: [[0, 38], [g, 38], [g + .75, -40, 'io']], arms: { L: [.34, .8, 'relax'], R: [-.2, -.72, 'open', 0, 'front'] } }); k.sfx('swish', g, .3);
  });
  // 10 Nase an Nase mit einem Flamingo. Nicht der gesuchte
  S([4, 'Flamingo'], 'markt_b', { fahrt: 'markt_bo8', off: -.08 }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(4, 4);
    k.prop('bo_flamingo', { welt: [-.3, 6.3], s: .84, schatten: 0, hoch: .03, dick: .04 });
    du(k, { welt: [-.3, 7.32], blick: -88, kopf: [[0, 0], [1.1, 0], [1.5, 50, 'io']], lean: [[0, 0], [.12, 0], [.55, 9, 'io'], [1.05, 9], [1.4, 0, 'io']], emo: [[0, 'neutral'], [1.1, 'deadpan']], look: [[0, .3, -.1], [1.15, .3, -.1], [1.25, 0, 0]] }); k.sfx('balloon', .55, .4);
  });
  // 11 Du drehst dich um. Kran ueber den Laster hinweg, die Strasse hoch
  S(5, 'markt_b', { fahrt: 'markt_bo9' }, k => {
    const d = k.w('drehst') - .1, o = k.l(6); k.freeze(true); k.weg([[0, 0], [d + .45, .03, 'lin'], [o + 1.15, 1, 'io']]); stuhl(k); taube(k);
    du(k, { welt: W(.35, 7.7), blick: [[0, -60], [d, -60], [d + .75, 82, 'io']], kopf: [[0, 0], [d - .12, 0], [d + .25, 30, 'io'], [d + .8, 0, 'io']], pitch: [[0, 0], [d + .5, 0], [d + .9, -.4, 'io']] }); k.sfx('swish', d, .4); k.sfx('wind', o, .35);
  });
  // 12 Ein leerer Rollstuhl. Schwenk: daneben steht Opa
  S([6, 'leerer'], 'markt_b', { fahrt: 'markt_bo10', off: -.06 }, k => {
    const n = k.w('daneben') - .15, o = k.w('Opa'); k.freeze(true); k.mood('gross'); k.weg([[0, 0], [n, .12, 'lin'], [o + .1, .94, 'io'], [k.d, 1, 'lin']]); k.schaerfe(6, 3);
    stuhl(k); opa(k, { blick: -78, look: [0, .3], emo: 'neutral' }); k.sfx('creak', .3, .25);
  });
  // 13 Er steht. Tief, Kamera steht
  S(8, 'markt_b', { fahrt: 'markt_bo11' }, k => {
    k.freeze(true); k.weg(.5); stuhl(k); opa(k, { blick: -62, look: [.1, .2], emo: 'neutral' }); k.sfx('wind', 0, .3);
  });
  // 14 Ein Bein, zwei Kruecken: vom Schuh hoch zum Gesicht
  S([8, 'Auf'], 'markt_b', { fahrt: 'markt_bo12', off: -.04 }, k => {
    const u = k.w('unter') - .1; k.freeze(true); k.weg([[0, 0], [u, .06, 'lin'], [u + .95, 1, 'io']]); k.schaerfe(3.6, 4);
    const kr = k.w('Krücken'); opa(k, { blick: -80, look: [.1, .3], emo: 'neutral', kl: [k.kf([[kr, 0], [kr + .08, 3, 'out'], [kr + .22, 0]]), k.kf([[kr + .12, 0], [kr + .2, -3, 'out'], [kr + .34, 0]])] }); k.sfx('knock', kr + .02, .3); k.sfx('knock', kr + .16, .3);
  });
  // 15 Gegenschuss ueber Opas Schulter: ganz unten DU neben dem Laster
  S([8, 'als'], 'markt_c', { fahrt: 'markt_bo13', off: -.04 }, k => {
    k.freeze(true); k.weg([0, 1, 'lin']); platz(k); du(k, { welt: D2, zu: [O[0], O[1]], pitch: -.4 });
    opa(k, { blick: -86, kopf: [[0, 0], [.7, 0], [1.2, 9, 'io']] }); k.sfx('wind', .1, .25);
  });
  // 16 Setz dich hin, Kind.
  S(9, 'markt_b', { fahrt: 'markt_bo14' }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(3, 5);
    opa(k, { blick: -22, kopf: -12, look: [.1, .45], pitch: .2, tilt: [[0, 0], [k.w('Kind') - .1, 0], [k.w('Kind') + .3, 4, 'io']] });
  });
  // 17 DU schaut hoch
  S(9, 'markt_c', { fahrt: 'markt_bo15', off: 1.62 }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(3.2, 6); du(k, { welt: D2, blick: 62, kopf: 14, look: [0, -.8], pitch: -.6, emo: 'neutral' });
  });
  // 18 Ich halt das so lange. Stehen lassen
  S(10, 'markt_b', { fahrt: 'markt_bo14' }, k => {
    const e = k.we('lange'); k.freeze(true); k.weg(.5); k.cam([[0, 960, 540, 1.04], [e + .3, 960, 530, 1.13, 'lin'], [k.d, 960, 530, 1.13]]); k.schaerfe(3, 5);
    opa(k, { blick: -50, kopf: [[0, -14], [e + .2, -14], [e + .75, 4, 'io']], look: [[0, .1, .45], [e + .15, .1, .45], [e + .3, .6, -.1]], pitch: [[0, .2], [e + .2, .2], [e + .6, 0]], emo: [[0, 'deadpan'], [e + .9, 'smug']] });
  });
};
