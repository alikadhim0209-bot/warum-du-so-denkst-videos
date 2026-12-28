// 16 stoppuhr: dieselbe Kamera wie 01 Bild 1, diesmal ist die Tuer offen. Schluss der Folge, kein Ausblenden.
module.exports = (S, X) => { const H = require('./_h')(X, { jacken: 0 }), E = require('./_teil_e')(X, H), { gl } = H, f = n => ({ fahrt: 'klomarkt_' + n });
  const ZWEI = [-.5, 5.80], VORN = [.08, 6.78], STUHL = [1.62, 7.12];                    // DU als Zweiter, Buergermeister als Erster, Lore
  const SITZ = 170;                                                                       // Sitzhoehe in Figurmassen
  const HUT = { arms: 'hut_halten', hold: { B: 'hut' } };
  const EINE = { L: [-.02, .54, 'grip', 0, 'front'], R: [.02, .66, 'relax', 0, 'front'] };       // Hut in einer Hand
  const stadt = (k, n = 120, ohne = []) => { E.stadt(k, n); E.gruppe(k, { ohne: ['bm', ...ohne] }); };
  const bm = (k, o) => { k.bmOhneHut = 1; return H.bm(k, { leben: 1, legs: 'muss', freq: 1.1, emo: 'strain', ...HUT, ...o }); };
  const sitzt = (k, o) => E.lore(k, { welt: STUHL, legs: 'sitzbank', seat: SITZ, uhr: false, emo: 'smile', ...o });
  const UHR = (o = {}) => ({ p: 'stoppuhr', s: .7, an: [0, 62], zeit: 0, ...o });
  const UO = [1.56, 6.9, .63];                                                              // Hand mit der Uhr im Sitzen
  const uhrArm = [-.10, .42, 'grip', 0, 'front'], schoss = [-.04, .62, 'relax', 0, 'front'];
  // 1 Echo von Bild 1: jetzt steht der Buergermeister vor der Tuer, und DU ist wieder der Zweite
  S(1, 'klomarkt_a', f('l_c_echo'), k => { const z = k.w('Schlange'); k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(1.9, 4); stadt(k);
    H.du(k, { welt: ZWEI, blinz: 1.3, blick: 74, legs: 'kreuz', freq: 1.5, emo: [[0, 'worried'], [1.8, 'awkward']], look: [[0, .4, 0], [1.4, .1, .5]] });
    bm(k, { welt: [[z, .04, 6.62], [z + .8, VORN[0], VORN[1]]], blick: 72, legs: [[0, 'muss'], [z, 'walk'], [z + .8, 'muss']], emo: [[0, 'worried'], [z + .7, 'neutral'], [z + 1.6, 'think']], look: [[0, .5, 0], [2.3, .5, 0], [2.6, -.8, .4]], noblink: k.t > 2.3, kopf: [[0, 0], [2.4, 0], [2.95, -34]] });
    k.sfx('schritte_stein', z + .05, .5, { dauer: .8 }); k.sfx('stoff', .3, .3); });
  // 2 von seinen Augen hinunter zu DUs Beinen
  S([1, 'guckt'], 'klomarkt_a', f('l_c_beine'), k => { k.weg([[0, 0], [.25, .02], [.95, .97], [k.d, 1]]); k.hand(2.5); stadt(k, 60, ['jule', 'polizist']);
    H.du(k, { welt: ZWEI, blick: 40, legs: [[0, 'muss'], [.72, 'kreuz']], freq: 2.6, dy: -5 * Math.abs(Math.sin(k.t * 17)), emo: 'worried', arms: { L: [-.10, .34, 'fist', 0, 'front', undefined, .15], R: [-.10, .34, 'fist', 0, 'front', undefined, .15] }, dx: 4 * Math.sin(k.t * 38) });
    bm(k, { welt: VORN, blick: 266, kopf: -16, legs: 'steif', noblink: 1, emo: 'think', look: [[0, -.2, .1], [.18, -.5, .9]], pitch: [[.1, 0], [.4, .6]] }); k.sfx('schlurfen', .35, .5, { dauer: k.d - .35 }); });
  // 3 Geh du.
  S(2, 'klomarkt_a', f('l_c_geh'), k => { const z = k.w('Geh'); k.weg([0, 1, 'lin']); k.hand(2.5);     bm(k, { welt: [[z + .1, ...VORN], [z + .62, -.34, 6.5], [k.d + .1, -.55, 6.40, 'lin']], blick: [[0, 262], [z + .8, 272]], look: [[0, -.2, 0], [z + .5, -.2, 0], [z + .7, .3, .1]], emo: [[0, 'neutral'], [z + .1, 'smile']], noblink: 1, arms: [[0, EINE], [z + .15, { ...EINE, R: [.86, .10, 'open', 0, 'side'] }]], hold: { L: 'hut' }, greif: { R: { welt: [.26, 6.62, .78], k: [[z + .12, 0], [z + .55, 1]] } } }); k.sfx('stoff', z + .1, .6); k.sfx('schritte_stein', z + .1, .45, { dauer: .6 }); });
  // 4 Lore setzt sich und gibt die Rolle weiter
  S(3, 'klomarkt_a', f('l_c_sitz'), k => { const g = k.w('Papier') + .05, s = .62, r = g - .75, P = [1.06, 6.86, .93], PL = [P[0] + .107, P[1], P[2] + .031], hat = k.t >= g; k.weg([0, 1, 'lin']); k.hand(2);
    E.lore(k, { welt: [[0, 1.16, 6.74], [s, 1.62, 6.94, 'aus'], [s + .55, ...STUHL]], legs: [[0, 'walk'], [s - .1, 'stand'], [s + .05, 'sitzbank']], seat: SITZ, lean: [[s, 0], [s + .28, 13], [s + .75, 0], [r, 0], [g, 5], [g + .5, 0]], emo: [[0, 'neutral'], [s + .6, 'touched'], [r + .1, 'smile']], blick: [[0, 5], [.2, 0], [s + .05, -90], [r - .3, -90], [r + .2, -112]], look: [[0, 0, .3], [r - .2, -.6, -.1]],
      arms: { R: [-.06, .60, 'grip', 0, 'front'], L: uhrArm }, hold: { L: UHR(), ...(hat ? {} : { R: 'klopapier' }) }, greif: { R: { welt: PL, k: [[r, 0], [g - .1, 1], [g + .12, 1], [g + .5, 0]] } } });
    H.du(k, { welt: [[0, .10, 6.35], [1.0, .66, 6.74]], blinz: 1.1, blick: 22, legs: [[0, 'walk'], [1.0, 'kreuz']], freq: 1.6, emo: [[0, 'worried'], [r + .2, 'curious'], [g + .1, 'touched']], arms: { L: [-.10, .42, 'relax', 0, 'front'], R: [-.05, .45, hat ? 'grip' : 'handy', 0, 'front'] }, hold: hat ? { R: 'klopapier' } : undefined, greif: { R: { welt: P, k: [[r + .1, 0], [g - .08, 1], [g + .12, 1], [g + .5, 0]] } } });
    k.sfx('schritte_stein', 0, .5, { dauer: .9 }); k.sfx('stoff', s + .1, .8); k.sfx('holz', s + .5, .6); k.sfx('papier', g - .05, .7); });
  // 5 Drei Minuten? In der Tuer, eine Hand schon am Blatt
  const griff = (g, hoch = 1.22) => { const a = -g * Math.PI / 180; return [-.55 + 1.0 * Math.cos(a) - .13 * Math.sin(a), 7.62 + 1.0 * Math.sin(a) + .13 * Math.cos(a), hoch]; };
  S(4, 'klomarkt_a', f('l_c_tuer'), k => { E.nische(k, { stange: false }); k.weg([0, 1, 'lin']); k.hand(2); const W = [[0, 68], [k.d, 58, 'lin']], g = k.kf(W);
    E.blatt(k, W); H.du(k, { welt: [.08, 7.42], blick: -50, legs: 'kreuz', freq: 2, emo: [[0, 'curious'], [.75, 'touched']], blinz: .6, look: [.5, .1], arms: { L: [.2, .4, 'grip', 0, 'front'], R: [-.05, .45, 'grip', 0, 'front'] }, hold: { R: 'klopapier' }, greif: { L: griff(g) } }); });
  // warmes Licht hinter den Fugen des Blatts, damit dort niemand durchblitzt
  const fuge = (k, g) => k.draw(c => { const a = -g * Math.PI / 180, P = [[.01, .03], [1.07, .03], [1.07, 2.28], [.01, 2.28]].map(([u, z]) => k.p3(-.55 + u * Math.cos(a), 7.62 + u * Math.sin(a), z)); c.fillStyle = X.col('#ffe9ae'); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fill(); });
  // 6 Tuer zu, Klick
  S(5, 'klomarkt_a', f('l_zu'), k => { const z = k.w('Uhr') + .02, W = [[0, 56], [z, 0, 'in']], g = k.kf(W); k.weg([0, 1, 'lin']); k.hand(2); k.shake(z, .16, 4); E.nische(k, { stange: false });
    if (g > 1) H.du(k, { welt: [[0, .14, 7.75], [z, .05, 8.2]], blick: -72, legs: 'muss', emo: 'touched', arms: { L: [.2, .4, 'grip', 0, 'front'], R: [-.05, .45, 'grip', 0, 'front'] }, hold: { R: 'klopapier' }, greif: { L: griff(g, .86) } });
    fuge(k, g); E.blatt(k, W); sitzt(k, { blinz: .95, emo: [[0, 'neutral'], [z + .3, 'smile']], blick: -95, look: [[0, -.5, .2], [z - .42, .4, 1.6], [z + .08, .4, 1.6], [z + .3, -.3, .1]], pitch: [[z - .42, 0], [z - .3, .8], [z + .1, .8], [z + .32, 0]], noblink: k.t > z - .4, arms: { R: [-.04, .62, 'point', 0, 'front'], L: uhrArm }, greif: { L: UO, R: { welt: [UO[0], UO[1], UO[2] + .155 + .045 * (1 - gl(k.t, z - .08, z) + gl(k.t, z + .08, z + .2))], k: [[z - .42, 0], [z - .12, 1], [z + .14, 1], [z + .42, 0]] } }, hold: { L: UHR({ druck: gl(k.t, z - .07, z) - gl(k.t, z + .06, z + .18), zeit: Math.max(0, k.t - z) }) } });
    k.sfx('tuer_knarrt', 0, .5); k.sfx('tuer_zu', z - .03, .9); k.sfx('stoppuhr_klick', z, 1); });
  // hinten am Fensterkasten: Blumen nicken im Wind, ein Falter flattert
  const garten = k => k.draw(c => { const T = k.t, w = p => k.p3(...p), farbe = ['#ff8fb3', '#ffb347', '#ffe06a', '#ff8fb3', '#ffb347'];
    for (let i = 0; i < 5; i++) { const s = .022 * Math.sin(T * 2.6 + i * 1.3) + .012 * Math.sin(T * 4.1 + i), x = 2.80 + i * .12, u = w([x, 7.6, .84]), o = w([x + s, 7.6, .97 + .035 * (i % 2)]), m = o.ppm; c.strokeStyle = X.col('#2f7d3c'); c.lineWidth = .014 * m; c.lineCap = 'round'; c.beginPath(); c.moveTo(u.x, u.y); c.quadraticCurveTo(u.x, (u.y + o.y) / 2, o.x, o.y); c.stroke();
      for (let j = 0; j < 5; j++) { const a = j * 1.257 + s * 8; c.fillStyle = X.col(farbe[i]); c.beginPath(); c.arc(o.x + Math.cos(a) * .024 * m, o.y + Math.sin(a) * .024 * m, .019 * m, 0, 7); c.fill(); } c.fillStyle = X.col('#fff3b8'); c.beginPath(); c.arc(o.x, o.y, .015 * m, 0, 7); c.fill(); }
    const f = w([3.02 + .20 * Math.sin(T * 1.15), 7.45, 1.24 + .07 * Math.sin(T * 2.3 + 1) + .015 * Math.sin(T * 13)]), m = f.ppm, z = .25 + .75 * Math.abs(Math.sin(T * 15)); c.translate(f.x, f.y); c.rotate(.35 * Math.cos(T * 1.15)); for (const d of [-1, 1]) for (const [y, g] of [[-.016, .036], [.016, .025]]) { c.fillStyle = X.col('#fffdf2'); c.strokeStyle = X.col(X.INK); c.lineWidth = .005 * m; c.beginPath(); c.ellipse(d * g * .8 * z * m, y * m, g * z * m, g * .85 * m, 0, 0, 7); c.fill(); c.stroke(); } c.strokeStyle = X.col(X.INK); c.lineWidth = .010 * m; c.beginPath(); c.moveTo(0, -.03 * m); c.lineTo(0, .03 * m); c.stroke(); });
  // 7 Zwei neunundfuenfzig, junger Mann.
  S(6, 'klomarkt_a', f('l_c_klick'), k => { const j = k.w('junger'), e = k.le(6); k.weg([0, 1, 'lin']); k.hand(1.5); garten(k);
    sitzt(k, { noblink: k.t < j + .3, emo: [[0, 'tired'], [j - .1, 'smug'], [e, 'smile']], look: [[0, .4, 1.7], [j - .2, .4, 1.7], [j, -.7, 0], [e + .1, -.7, 0], [e + .35, 0, 0]], kopf: [[0, 10], [j - .12, 10], [j + .25, 0]], pitch: [[0, 1.3], [j - .12, 1.25], [j + .25, 0]], tilt: [[j, 0], [e, 4]], arms: { R: schoss, L: [-.10, .42, 'grip', 0, 'front'] }, hold: { L: UHR({ zeit: k.t + .8 }) } }); k.sfx('tick', .2, .35); });
};
