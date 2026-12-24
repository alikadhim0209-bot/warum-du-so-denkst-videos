// Kapitel 17 - Voll (Freitag 19:50). Derselbe Satz noch mal, aber Opa war schneller. In Jules Tasche liegt seit dem ersten Abend ihr Zettel.
// Fahrten: sets/fahrten/e7_druckhaus.py (tot, schlitz, bank), e7_tor.py (a_prof). DU nah entsteht auf der Bank (k.cam), damit DU sitzen bleibt.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 17), { Z } = H, { P, shape, line, rr, ell, poly, smooth, kf } = T;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const GELB = '#ffd84a', GELBR = '#d99a1c', ALT = '#f8dc7c';

  // ---------- Requisiten ----------
  // Zettel klein in der Hand, zusammengefaltet. Ursprung = Mitte; alt = weich, Kanten weiss
  P.reg('e7c_voll_falt', (c, o) => { const f = o.alt ? ALT : GELB; shape(c, poly([[-36, -22], [36, -24], [38, 21], [-35, 23]]), f, { lw: 6, ink: GELBR, shW: 8 }); line(c, [[-34, 0], [36, -1]], 3, 'rgba(150,100,20,.5)'); line(c, [[1, -22], [1, 21]], 3, 'rgba(150,100,20,.35)'); if (o.alt) line(c, [[-35, -21], [35, -23], [37, 20], [-34, 22], [-35, -21]], 4, '#fffdf2'); });
  // Zettel von hinten (DU liest vorn), faltet sich: u 0 = offen, .5 = einmal, 1 = zweimal gefaltet. Ursprung = Mitte des offenen Blattes
  P.reg('e7c_voll_blatt', (c, o) => { const u = cl(o.u || 0), a = es(u * 2), b = es(u * 2 - 1), W = 62, h = 36, f = o.alt ? ALT : GELB, r = mix(W, 0, b > .5 ? 1 : b * 2), rand = o.alt ? '#fffdf2' : null;
    const teil = (x0, y0, x1, y1, q) => { if (Math.abs(x1 - x0) < 2 || Math.abs(y1 - y0) < 2) return; shape(c, poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), q, { lw: 6, ink: GELBR, shW: 8 }); };
    teil(-W, -h, r, 0, f); const y = h * Math.cos(a * Math.PI); teil(-W, 0, r, y, a > .5 ? '#ffe486' : f); if (b > .5) teil(-W, -h, mix(0, -W, 1 - (b - .5) * 2), 0, '#ffe486');
    if (u < .02) { line(c, [[-W, 0], [W, 0]], o.alt ? 5 : 3, o.alt ? '#fffdf2' : 'rgba(150,100,20,.4)'); line(c, [[0, -h], [0, h]], o.alt ? 5 : 3, o.alt ? '#fffdf2' : 'rgba(150,100,20,.4)'); if (o.alt) { for (const d of [-.5, .5]) { line(c, [[W * d, -h], [W * d, h]], 3, 'rgba(255,253,242,.9)'); line(c, [[-W, h * d], [W, h * d]], 3, 'rgba(255,253,242,.9)'); } line(c, [[-W, -h], [W, -h], [W, h], [-W, h], [-W, -h]], 3, rand); } } });
  // Klappe des Schlitzes ist zu (deckt die offene 3D-Klappe ab). Bildpunkte der stehenden Fahrt schlitz
  P.reg('e7c_voll_zu', (c, o) => { const r = o.r || 0; shape(c, poly([[1052, 494], [1338, 494], [1328 + r, 622 + r], [1062 + r, 622 + r]]), '#d99b34', { lw: 7, shW: 26, ink: '#6b4212' }); line(c, [[1072, 516], [1318, 516]], 6, 'rgba(255,240,190,.75)'); line(c, [[1074, 604], [1316, 604]], 5, 'rgba(110,60,10,.45)'); });
  // Hand schiebt den gefalteten Zettel; Ursprung = Oberkante des Zettels Mitte. kn 0..1 = er biegt sich durch
  P.reg('e7c_voll_schub', (c, o) => { const k = cl(o.kn || 0), L = 250 - k * 78, b = k * 92, w = 112;
    shape(c, q => { q.moveTo(-w, 0); q.lineTo(w, -4); q.quadraticCurveTo(w + b, L * .5, w + 6, L); q.lineTo(-w + 6, L + 4); q.quadraticCurveTo(-w + b, L * .5, -w, 0); q.closePath(); }, GELB, { lw: 9, ink: GELBR, shW: 34 }); for (const [x, a] of [[0, .42], [-w * .5, .2]]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + b, L * .5, x + 6, L); c.lineWidth = 5; c.strokeStyle = `rgba(150,100,20,${a})`; c.stroke(); }
    if (k > .05) { c.beginPath(); c.moveTo(-w + b * .5, L * .5); c.quadraticCurveTo(b * .5, L * .5 - 14, w + b * .5, L * .5 - 6); c.lineWidth = 26; c.strokeStyle = `rgba(255,248,200,${.6 * k})`; c.stroke(); }
    c.save(); c.translate(26, L - 40); P.draw(c, 'e7_hand', { art: 'halt', wer: 'du' }); c.restore(); });

  // Opas Haende, leicht schief gehalten (krumme Finger), zu uns gestreckt
  P.reg('e7c_voll_krumm', (c, o) => { for (const d of [-1, 1]) { c.save(); c.translate(d * 350, 0); c.rotate(d * .14); P.draw(c, 'e7_zaehlhand', { wer: 'opa', n: o.n, nur: d < 0 ? 'links' : 'rechts' }); c.restore(); } });
  // ---------- Figuren ----------
  const tasche = (tief = 58) => ({ tasche: 1, tief }), RUNTER = { L: [.12, .95, 'relax'], R: [.12, .95, 'relax'] };
  const OPA = { ...H.PL.DH.OPA, welt: [1.84, 1.7, 0], blick: -108 }, DU = { welt: [2.98, 1.7, 0], blick: -118, z: .45 }, SCHOSS = { L: [-.04, .72, 'relax', 0, 'front', undefined, .55], R: [-.04, .72, 'relax', 0, 'front', undefined, .55] };
  const opa = (k, o = {}) => { const r = H.sitz(k, 'opasteht', OPA, { emo: 'happy', arms: SCHOSS, noblink: true, tiefe: -.35, ...o }); return r; };
  // Kegelkugel auf Opas Schoss, zwischen den Haenden (als Haken vor dem Rumpf)
  const kugel = f => ({ front(c, i) { const U = H.mass('opasteht').U; c.save(); c.translate(i.hip[0] + Math.sin(i.dreh * Math.PI / 180) * 70, i.hip[1] - 4); c.scale(U * 1.15, U * 1.15); P.draw(c, 'e7_kugel', {}); c.restore(); if (f) f(c, i); } });
  const du = (k, o = {}) => H.sitz(k, 'du14', DU, { emo: 'neutral', tiefe: -.4, ...o });
  // Blatt in beiden Haenden (haengt an den Haenden, Finger davor)
  const blatt = (k, u, alt) => ({ front(c, i) { const { U, B, sp } = H.mass('du14'), a = i.aL.h, b = i.aR.h, v = typeof u === 'number' ? u : kf(u, k.t); c.save(); c.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 20); c.scale(U * 1.5, U * 1.5); P.draw(c, 'e7c_voll_blatt', { u: v, alt }); c.restore(); for (const h of [a, b]) shape(c, ell(h[0], h[1] - 4, 11 * B.aw / 54, 19 * B.aw / 54), sp.skin, { lw: 7, shW: 6 }); } });
  const LESEN = (w = .02, t = .5) => ({ L: [w, t, 'grip', 0, 'front', undefined, .72], R: [w, t, 'grip', 0, 'front', undefined, .72] });
  const bodentasche = k => k.prop('e7_tasche', { welt: [3.05, 1.12, 0], art: 'liegt', voll: 0, s: 1 });
  const bank = (k, o = {}, d = {}) => { const a = opa(k, o); const b = du(k, d); bodentasche(k); return { a, b }; };
  const blei = (k, o = {}) => H.A(k, 'blei', [-.45, 3.0, .04], -78, { emo: 'angry', dick: .02, schatten: 0, arms: RUNTER, ...o });

  // ---------- Zeile 1 und 2: noch mal, diesmal selbst ----------
  Z(1, 'DH.tot', k => { H.du(k, [[0, -3.0, .5, 0], [k.d, .55, 1.05, 0, 'lin']], 8, { legs: 'run', arms: { L: [.1, .45, 'fist', 0, 'mid', undefined, .5], R: [.02, .3, 'grip', 0, 'front', undefined, .75] }, hold: { R: H.halt('du14', 'e7c_voll_falt', { s: 1.3, y: -10 }) }, emo: 'determined', extra: tasche() }); }, { mood: 'schleich' });
  Z([1, 'Derselbe'], 'DH.schlitz', k => { k.screen(c => P.draw(c, 'e7c_voll_zu', {})); H.voll(k, 'e7c_voll_schub', { x: [[0, 1250], [.9, 1200, 'out']], y: [[0, 860], [.9, 680, 'out']], rot: [[0, 8], [.9, 2, 'out']] }); }, { weg: .5 });
  Z([1, 'Austragen'], 'DH.tot', k => { const w = k.d; H.du(k, [.35, .85, 0], -100, { emo: [[0, 'neutral'], [1.25, 'deadpan']], look: [.2, .9], pitch: .35, arms: [[0, RUNTER], [.15, { L: RUNTER.L, R: [-.1, .4, 'grip', 0, 'front', undefined, .5] }], [1.05, RUNTER]], extra: tasche(kf([[0, 58], [.3, 58], [.75, 0, 'out'], [.98, 0], [1.16, 74, 'in'], [1.28, 58, 'out']], k.t)) }); k.sfx('thud', Math.min(1.14, w), .2); }, { weg: .55, cam: [900, 640, 1.2] });
  Z(2, 'DH.schlitz', k => { const st = [[0, 0], [.22, 0], [.4, 1, 'out'], [.58, .25], [.78, 1, 'out']]; k.screen(c => P.draw(c, 'e7c_voll_zu', { r: Math.exp(-Math.max(0, k.t - .4) * 9) * (k.t > .4 ? Math.sin(k.t * 60) * 5 : 0) })); H.voll(k, 'e7c_voll_schub', { x: 1196, y: [[0, 680], [.22, 604, 'in']], kn: st }); k.sfx('metal', .24, .3); }, { weg: .5 });

  // ---------- Zeile 3: Blei ----------
  Z(3, 'DH.schlitz', k => { blei(k, { arms: { L: [.5, .3, 'palm', 0, 'front', undefined, .6], R: [.5, .3, 'palm', 0, 'front', undefined, .6] }, blick: -70 }); k.draw(c => P.draw(c, 'e7c_voll_zu', {}));
    k.draw(c => { const t = k.t; c.save(); c.beginPath(); c.rect(-200, 0, 966, 752); c.clip(); // beschlagene Scheibe neben dem Mund, Gesicht bleibt frei
      for (const [x, y, a, t0] of [[700, 670, 150, .1], [610, 760, 120, .4], [745, 540, 90, .55], [70, 740, 130, .9]]) { const u = es((t - t0) / .6); if (!u) continue; const R = a * (.6 + .4 * u), g = c.createRadialGradient(x, y, 4, x, y, R); g.addColorStop(0, `rgba(255,255,255,${.5 * u})`); g.addColorStop(.55, `rgba(255,255,255,${.34 * u})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); } c.restore(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(60, 0); c.lineTo(190, 0); c.lineTo(-60, 760); c.lineTo(-190, 760); c.fill(); });
    k.sfx('glass', .1, .1); }, { weg: .5, cam: [640, 520, 1.12] });
  Z([3, 'Ist'], 'DH.tot', k => { blei(k, { blick: -60 }); H.du(k, [1.05, 1.72, 0], 100, { arms: RUNTER, lean: [[0, 0], [.2, 0], [.6, 8]], pitch: [[0, 0], [.2, 0], [.6, .5]], extra: tasche() }); k.sfx('thud', .6, .3); }, { weg: .5, cam: [900, 620, 1.2] });

  // ---------- Zeile 4 bis 6: Opa ----------
  Z(4, 'DH.bank', k => { opa(k, { ...kugel(), blick: -112, emo: [[0, 'smile'], [1.7, 'happy']] }); });
  Z(5, 'DH.bank', k => { const D3 = k.w('Dreimal'), hin = 1.0, WEG = { L: [.36, .84, 'fist', 0, 'front', undefined, .3], R: [.36, .84, 'fist', 0, 'front', undefined, .3] };
    opa(k, { ...kugel(), blick: -118, arms: [[0, SCHOSS], [hin - .1, WEG]] });
    const n = [[0, 0], [hin + .15, 0], [hin + .6, 8]], T3 = [D3 + .05, D3 + .65, D3 + 1.25]; for (const t of T3) { n.push([t, 8], [t + .16, 0], [t + .24, 0], [t + .44, 8]); k.sfx('click', t + .36, .3); }
    H.voll(k, 'e7c_voll_krumm', { n, x: 890, y: [[0, 1560], [hin, 1560], [hin + .4, 850, 'out']], s: .78 }); }, { weg: .3, cam: [780, 540, 1.2] });
  Z(6, 'DH.bank', k => { bank(k, { ...kugel(), kopf: 20, look: [.8, 0] }, { noblink: true, kopf: -25, look: [-.8, 0], emo: [[0, 'neutral'], [.45, 'smile']] }); }, { weg: .5 });

  // ---------- Zeile 7 und 8: der Zettel in der Tasche ----------
  Z(7, 'DH.bank', k => { bank(k, { ...kugel(), emo: 'smile', kopf: 15 }, { ...blatt(k, [[0, 0], [.3, 0], [.85, .5], [1.05, .5], [1.6, 1]]), arms: LESEN(), pitch: .5, look: [0, 1] }); k.sfx('paper', .35, .35); }, { weg: .5, cam: [1230, 560, 1.2], mood: 'pause' });
  H.bild([7, 'steckst'], k => { H.voll(k, 'e7_taschenah', {}); H.voll(k, 'e7c_voll_hand', { x: [[0, 1500], [.7, 1080, 'out'], [1.05, 1180], [1.3, 1040]], y: [[0, 900], [.7, 560, 'out'], [1.05, 420], [1.3, 340]] }); }, { grund: '#8a5a3a' });
  P.reg('e7c_voll_hand', c => { c.save(); c.translate(-90, -30); c.rotate(-.2); c.scale(.62, .62); P.draw(c, 'e7_zettel', { gefaltet: 1 }); c.restore(); P.draw(c, 'e7_hand', { art: 'halt', wer: 'du' }); });
  H.bild(8, k => { const z = es((k.t - .55) / .7), h = es(k.t / .5), zy = mix(190, -20, z); H.voll(k, 'e7_taschenah', { zettel: [[0, 0], [.55, 0], [1.25, 1, 'lin']] });
    k.draw(c => { c.save(); c.translate(950, 310); c.rotate(-.2); c.scale(.62, .62); P.draw(c, 'e7_zettel', { gefaltet: 1 }); c.restore(); // der eigene, frisch
      c.save(); c.translate(980, 540 + zy); c.rotate(-.12); c.scale(.62, .62); P.draw(c, 'e7_zettel', { gefaltet: 1, alt: 1 }); for (const l of [[[-294, -158], [290, -165], [297, 153], [-289, 161], [-294, -158]], [[-298, 0], [300, -4]], [[2, -168], [4, 164]]]) line(c, l, 11, '#fffdf2'); c.restore();
      c.save(); c.translate(mix(1560, 1118, h), mix(1240, 568 + zy, h)); P.draw(c, 'e7_hand', { art: 'halt', wer: 'du' }); c.restore(); }, true); }, { grund: '#8a5a3a', mood: 'ruhig' });
  Z([8, 'Schönschrift'], 'DH.bank', k => { bank(k, { ...kugel(), emo: 'smile', kopf: 25, look: [.8, .3] }, { ...blatt(k, [[0, 1], [.25, 1], [.8, .5], [1.0, .5], [1.6, 0]], 1), arms: LESEN(), pitch: .5, look: [0, 1] }); k.sfx('paper', .3, .2); }, { weg: .7 });

  // ---------- Zeile 9: Jules Zettel vom ersten Abend ----------
  Z([8, 'vielen'], 'DH.bank', k => { H.satz(k, 9, { sprung: 0, hand: 'JULE', alt: 1, steht: 1, ton: 0, halten: 'du', rot: -1.5 }); k.sfx('click', k.w('Klappe') + .1, .1); }, { weg: .5 });
  Z(9, 'DH.bank', k => { bank(k, { ...kugel(), emo: 'neutral', kopf: 25, look: [.8, .2], noblink: true }, { ...blatt(k, 0, 1), arms: LESEN(), noblink: true, pitch: [[0, .5], [1.15, .5], [1.85, 0]], look: [[0, 0, 1], [1.15, 0, 1], [1.85, 0, .05]] }); }, { off: 3.0, weg: .5, cam: [1230, 560, 1.2] });
  Z(11, 'DH.bank', k => { du(k, { noblink: true, blick: -122, arms: LESEN(.02, .62), ...blatt(k, 0, 1), look: [.1, .1], emo: 'sad', talk: [[0, 0], [.08, 0], [.16, .3], [.3, .12], [.42, .34], [.56, .1], [.7, .3], [.86, .12], [1.0, .26], [1.18, 0]], weich: 0 }); }, { weg: .5, cam: [1280, 405, 1.65], scharf: [2.9, 12] });

  // ---------- Zeile 12: der erste Abend ----------
  Z(12, 'TO.a_prof', k => { const T0 = [.55, 4.58, 1.21]; k.prop('e7_rad', { welt: [-1.45, 4.55, .14], blick: 0, staender: 1, schatten: .3 }); k.prop('e7_klappe', { welt: T0, winkel: 0, schatten: 0 });
    H.jule(k, [-.38, 4.15, .14], 5, { emo: 'smile', arms: 'pointN', kopf: -15, extra: { pflaster: 1, ringe: .2, tasche: 1 } });
    H.du(k, [1.3, 4.15, .14], -160, { pitch: .5, look: [-.2, 1], arms: { L: [.0, .5, 'grip', 0, 'front', undefined, .7], R: [.12, .36, 'grip', 2, 'front', undefined, .72] }, hold: { L: H.halt('du14', 'e7_block', { s: 1.2 }), R: H.halt('du14', 'e7_bleistift', { s: 1.5, rot: -60 }) } });
    k.screen(c => { c.fillStyle = 'rgba(255,246,228,.26)'; c.fillRect(0, 0, 1920, 1080); }); }, { mood: 'traurig' });
  Z([12, 'ersten'], 'DH.tot', k => { bank(k, { ...kugel(), emo: 'neutral', noblink: true, kopf: 25, arms: [[0, SCHOSS], [.2, { L: SCHOSS.L, R: [1.0, .06, 'relax', 0, 'back', undefined, 0] }]] }, { noblink: true, tiefe: -1.1, arms: LESEN(), ...blatt(k, 0, 1), pitch: .4, look: [0, 1] }); }, { weg: .5, cam: [1205, 600, 1.35] });
};
