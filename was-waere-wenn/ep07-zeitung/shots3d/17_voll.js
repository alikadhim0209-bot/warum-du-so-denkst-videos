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
    const v = es((.24 - u) / .24); if (v > 0) { c.save(); c.globalAlpha *= v; const F = (q, w, f) => line(c, q, w, f), hell = 'rgba(255,253,242,.9)'; F([[-W, 0], [W, 0]], o.alt ? 5 : 3, o.alt ? '#fffdf2' : 'rgba(150,100,20,.4)'); F([[0, -h], [0, y]], o.alt ? 5 : 3, o.alt ? '#fffdf2' : 'rgba(150,100,20,.4)');
      if (o.alt) { for (const d of [-.5, .5]) F([[W * d, -h], [W * d, y]], 3, hell); F([[-W, -h * .5], [W, -h * .5]], 3, hell); F([[-W, y * .5], [W, y * .5]], 3, hell); F([[-W, -h], [W, -h], [W, y], [-W, y], [-W, -h]], 3, rand); } c.restore(); } });
  // Klappe des Schlitzes ist zu (deckt die offene 3D-Klappe ab). Bildpunkte der stehenden Fahrt schlitz
  P.reg('e7c_voll_zu', (c, o) => { const r = o.r || 0; shape(c, poly([[1052, 494], [1338, 494], [1328 + r, 622 + r], [1062 + r, 622 + r]]), '#c98d33', { lw: 7, shW: 26, ink: '#6b4212' }); line(c, [[1072, 516], [1318, 516]], 6, 'rgba(255,240,190,.75)'); line(c, [[1074, 604], [1316, 604]], 5, 'rgba(110,60,10,.45)'); });
  // Hand wie e7_hand 'halt', aber der Aermel reicht immer ueber den Bildrand
  P.reg('e7c_voll_halt', c => { const h = H.WER.du.haut; H.aermel(c, 210, 210, 45, 1700, 190, H.WER.du.stoff); shape(c, ell(140, 130, 118, 100, .7), h, { lw: 11, shW: 34, hi: false }); H.finger(c, 90, 120, 205, 150, 62, h, { nagel: 1 }); });
  // Der alte Zettel gefaltet, in der Tasche: weich, Kanten weiss
  P.reg('e7c_voll_alt', c => { P.draw(c, 'e7_zettel', { gefaltet: 1, alt: 1 }); for (const l of [[[-294, -158], [290, -165], [297, 153], [-289, 161], [-294, -158]], [[-298, 0], [300, -4]], [[2, -168], [4, 164]]]) line(c, l, 11, '#fffdf2'); });
  // Hand schiebt den gefalteten Zettel; Ursprung = Oberkante des Zettels Mitte. kn 0..1 = er biegt sich durch
  P.reg('e7c_voll_schub', (c, o) => { const k = cl(o.kn || 0), L = 250 - k * 78, b = k * 92, w = 112;
    shape(c, q => { q.moveTo(-w, 0); q.lineTo(w, -4); q.quadraticCurveTo(w + b, L * .5, w + 6, L); q.lineTo(-w + 6, L + 4); q.quadraticCurveTo(-w + b, L * .5, -w, 0); q.closePath(); }, GELB, { lw: 9, ink: GELBR, shW: 34 }); for (const [x, a] of [[0, .42], [-w * .5, .2]]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + b, L * .5, x + 6, L); c.lineWidth = 5; c.strokeStyle = `rgba(150,100,20,${a})`; c.stroke(); }
    if (k > .05) { c.beginPath(); c.moveTo(-w + b * .5, L * .5); c.quadraticCurveTo(b * .5, L * .5 - 14, w + b * .5, L * .5 - 6); c.lineWidth = 26; c.strokeStyle = `rgba(255,248,200,${.6 * k})`; c.stroke(); }
    c.save(); c.translate(26, L - 40); P.draw(c, 'e7c_voll_halt', {}); c.restore(); });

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

  // Schlitz in der Totale zu (Weltpunkte der Klappe)
  const zuTot = k => k.draw(c => { const e = [[.35, 1.305], [.67, 1.305], [.66, 1.16], [.36, 1.16]].map(([x, z]) => { const q = k.p3(x, 2.05, z); return [q.x, q.y]; }); shape(c, poly(e), '#c98d33', { lw: 3, shW: 6, ink: '#6b4212' }); });
  const opaHinten = k => opa(k, { ...kugel(), emo: 'smile', noblink: false });

  // ---------- Zeile 1 und 2: noch mal, diesmal selbst ----------
  Z(1, 'DH.tot', k => { zuTot(k); opaHinten(k); H.du(k, [[0, -3.0, .5, 0], [k.d, .3, 1.0, 0, 'lin']], 8, { legs: 'run', arms: { L: [.1, .45, 'fist', 0, 'mid', undefined, .5], R: [.02, .3, 'grip', 0, 'front', undefined, .75] }, hold: { R: H.halt('du14', 'e7c_voll_falt', { s: 1.3, y: -10 }) }, emo: 'determined', extra: tasche() }); }, { mood: 'schleich' });
  Z([1, 'Derselbe'], 'DH.schlitz', k => { k.screen(c => P.draw(c, 'e7c_voll_zu', {})); H.voll(k, 'e7c_voll_schub', { x: [[0, 1250], [.9, 1200, 'out']], y: [[0, 860], [.9, 680, 'out'], [1.4, 668]], rot: [[0, 8], [.9, 2, 'out']] }); }, { weg: .5 });
  Z([1, 'Austragen'], 'DH.tot', k => { zuTot(k); opaHinten(k); const w = k.d; H.du(k, [.05, .85, 0], -100, { emo: [[0, 'neutral'], [1.25, 'deadpan']], look: [.2, .9], pitch: .35, arms: [[0, RUNTER], [.15, { L: RUNTER.L, R: [-.1, .4, 'grip', 0, 'front', undefined, .5] }], [1.05, RUNTER]], extra: tasche(kf([[0, 58], [.3, 58], [.75, 0, 'out'], [.98, 0], [1.16, 74, 'in'], [1.28, 58, 'out']], k.t)) }); k.sfx('thud', Math.min(1.14, w), .2); }, { weg: .55, cam: [900, 640, 1.2] });
  Z(2, 'DH.schlitz', k => { const st = [[0, 0], [.22, 0], [.4, 1, 'out'], [.58, .25], [.78, 1, 'out'], [.98, .82], [1.18, 1]]; k.screen(c => P.draw(c, 'e7c_voll_zu', { r: Math.exp(-Math.max(0, k.t - .4) * 9) * (k.t > .4 ? Math.sin(k.t * 60) * 5 : 0) })); H.voll(k, 'e7c_voll_schub', { x: 1196, y: [[0, 680], [.22, 604, 'in']], kn: st }); k.sfx('metal', .24, .3); }, { weg: .5 });

  // ---------- Zeile 3: Blei ----------
  Z(3, 'DH.schlitz', k => { blei(k, { arms: { L: [.5, .3, 'palm', 0, 'front', undefined, .6], R: [.5, .3, 'palm', 0, 'front', undefined, .6] }, blick: -70 }); k.draw(c => P.draw(c, 'e7c_voll_zu', {}));
    k.draw(c => { const t = k.t; c.save(); c.beginPath(); c.rect(-200, 0, 966, 752); c.clip(); // beschlagene Scheibe neben dem Mund, Gesicht bleibt frei
      for (const [x, y, a, t0] of [[700, 670, 150, .1], [610, 760, 120, .4], [745, 540, 90, .55], [70, 740, 130, .9]]) { const u = es((t - t0) / .6); if (!u) continue; const R = a * (.6 + .4 * u), g = c.createRadialGradient(x, y, 4, x, y, R); g.addColorStop(0, `rgba(255,255,255,${.5 * u})`); g.addColorStop(.55, `rgba(255,255,255,${.34 * u})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); } c.restore(); c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(60, 0); c.lineTo(190, 0); c.lineTo(-60, 760); c.lineTo(-190, 760); c.fill(); });
    k.sfx('glass', .1, .1); }, { weg: .5, cam: [640, 520, 1.12] });
  Z([3, 'Ist'], 'DH.tot', k => { zuTot(k); blei(k, { blick: -60 }); opaHinten(k); // Profil, Stirn sinkt an die Ziegel
    const st = k.p3(.7, 2.18, 1.3), m = st.ppm, an = es((k.t - .3) / .25); k.draw(c => { const g = c.createRadialGradient(st.x, st.y, 2, st.x, st.y, m * .2); g.addColorStop(0, `rgba(60,10,30,${.5 * an})`); g.addColorStop(1, 'rgba(60,10,30,0)'); c.fillStyle = g; c.fillRect(st.x - m * .2, st.y - m * .2, m * .4, m * .4); });
    H.du(k, [1.11, 1.86, 0], 170, { arms: RUNTER, lean: [[0, -5], [.15, -5], [.55, -12, 'in'], [1.35, -13.5, 'lin']], tilt: [[0, -2], [.15, -2], [.55, -9, 'in']], emo: 'sad', look: [-.2, .9], noblink: true, extra: tasche() });
    k.draw(c => { const u = (k.t - .53) / .28; if (u < 0 || u > 1) return; for (const a of [-2.1, -2.55, -3.0]) { const e = [Math.cos(a), Math.sin(a)], q = m * (.06 + .07 * u), w = m * .07 * (1 - u * .6); line(c, [[st.x + e[0] * q, st.y - m * .06 + e[1] * q], [st.x + e[0] * (q + w), st.y - m * .06 + e[1] * (q + w)]], 6, '#fff6df'); } }); k.sfx('thud', .55, .3); }, { weg: .5, cam: [860, 640, 1.4] });

  // ---------- Zeile 4 bis 6: Opa ----------
  Z(4, 'DH.bank', k => { opa(k, { ...kugel(), blick: -112, emo: [[0, 'smile'], [1.7, 'happy']] }); });
  Z(5, 'DH.bank', k => { const D3 = k.w('Dreimal'), hin = 1.0, HG = .42, WEG = { L: [.36, .84, 'fist', 0, 'front', undefined, .3], R: [.36, .84, 'fist', 0, 'front', undefined, .3] };
    const n = [[0, 0], [hin + .3, 0], [hin + .7, 8]], T3 = [D3 + .05, D3 + .65, D3 + 1.25]; for (const t of T3) { n.push([t, 8], [t + .16, 0], [t + .24, 0], [t + .44, 8]); k.sfx('click', t + .36, .3); }
    // die eigenen Haende werden im selben Bild durch die Zaehlhaende ersetzt; die wachsen von dort auf uns zu
    const da = k.t >= hin, g = es((k.t - hin) / .4), N = kf(n, k.t), U = H.mass('opasteht').U, haende = (c, i) => { if (!da) return; for (const [a, d] of [[i.aL, -1], [i.aR, 1]]) { const m = mix(.3, HG, g) * U; c.save(); c.translate(a.h[0] + d * 12 * g, a.h[1] - 60 * m + 20 * g); c.rotate(d * .14 * g); c.scale(m, m); c.beginPath(); c.rect(-400, -600, 800, 900); c.rect(-88, 299, 176, 29); c.clip(); P.draw(c, 'e7_zaehlhand', { wer: 'opa', n: N, nur: d < 0 ? 'links' : 'rechts' }); c.restore(); } };
    opa(k, { ...kugel(haende), blick: -118, sp: da ? { handS: .01 } : {}, arms: [[0, SCHOSS], [hin - .5, WEG]] }); }, { weg: .3, cam: [780, 540, 1.2] });
  Z(6, 'DH.bank', k => { bank(k, { ...kugel(), kopf: 20, look: [.8, 0], pitch: [[0, 0], [.7, 0], [.95, .22], [1.25, 0]] }, { noblink: true, kopf: -25, look: [-.8, 0], emo: [[0, 'neutral'], [.45, 'smile']] }); }, { weg: .5 });

  // ---------- Zeile 7 und 8: der Zettel in der Tasche ----------
  Z(7, 'DH.bank', k => { bank(k, { ...kugel(), emo: 'smile', kopf: 15 }, { ...blatt(k, [[0, 0], [.3, 0], [.85, .5], [1.05, .5], [1.6, 1]]), arms: LESEN(), pitch: .5, look: [0, 1] }); k.sfx('paper', .35, .35); }, { weg: .5, cam: [1230, 560, 1.2], mood: 'pause' });
  H.bild([7, 'steckst'], k => { H.voll(k, 'e7_taschenah', {}); H.voll(k, 'e7c_voll_alt', { x: 980, y: 730, rot: -.12 * 180 / Math.PI, s: .62 }); H.voll(k, 'e7c_voll_hand', { x: [[0, 1500], [.7, 1080, 'out'], [1.05, 1180], [1.3, 1040]], y: [[0, 900], [.7, 560, 'out'], [1.05, 420], [1.3, 340]] }); }, { grund: '#8a5a3a' });
  P.reg('e7c_voll_hand', c => { c.save(); c.translate(-90, -30); c.rotate(-.2); c.scale(.62, .62); P.draw(c, 'e7_zettel', { gefaltet: 1 }); c.restore(); P.draw(c, 'e7c_voll_halt', {}); });
  H.bild(8, k => { const z = es((k.t - .55) / .7), h = es(k.t / .5), zy = mix(190, -20, z); H.voll(k, 'e7_taschenah', { zettel: [[0, 0], [.55, 0], [1.25, 1, 'lin']] });
    k.draw(c => { c.save(); c.translate(950, 310); c.rotate(-.2); c.scale(.62, .62); P.draw(c, 'e7_zettel', { gefaltet: 1 }); c.restore(); // der eigene, frisch
      c.save(); c.translate(980, 540 + zy); c.rotate(-.12); c.scale(.62, .62); P.draw(c, 'e7c_voll_alt', {}); c.restore();
      c.save(); c.translate(mix(1560, 1118, h), mix(1240, 568 + zy, h)); P.draw(c, 'e7c_voll_halt', {}); c.restore(); }, true); }, { grund: '#8a5a3a', mood: 'ruhig' });
  Z([8, 'Schönschrift'], 'DH.bank', k => { bank(k, { ...kugel(), emo: 'smile', kopf: 25, look: [.8, .3] }, { ...blatt(k, [[0, 1], [.25, 1], [.8, .5], [1.0, .5], [1.6, 0]], 1), arms: LESEN(), pitch: .5, look: [0, 1] }); k.sfx('paper', .3, .2); }, { weg: .7 });

  // ---------- Zeile 9: Jules Zettel vom ersten Abend ----------
  Z([8, 'vielen'], 'DH.bank', k => { H.satz(k, 9, { sprung: 0, hand: 'JULE', alt: 1, steht: 1, ton: 0, halten: 'du', rot: -1.5 + .5 * k.t / k.d, s: 1 + .03 * k.t / k.d }); k.sfx('click', k.w('Klappe') + .1, .1); }, { weg: .5 });
  Z(9, 'DH.bank', k => { bank(k, { ...kugel(), emo: 'neutral', kopf: [[0, 12], [1.1, 27]], look: [.8, .2], noblink: true }, { ...blatt(k, 0, 1), arms: LESEN(), noblink: true, pitch: [[0, .5], [1.15, .5], [1.85, 0]], look: [[0, 0, 1], [1.15, 0, 1], [1.85, 0, .05]] }); }, { off: 3.0, weg: .5, cam: [1230, 560, 1.2] });
  Z(11, 'DH.bank', k => { du(k, { noblink: true, blick: -122, arms: LESEN(.02, .62), ...blatt(k, 0, 1), look: [[0, .1, .1], [1.25, .1, .1], [1.75, 0, .9]], pitch: [[0, 0], [1.25, 0], [1.85, .22]], emo: 'sad', talk: [[0, 0], [.08, 0], [.16, .3], [.3, .12], [.42, .34], [.56, .1], [.7, .3], [.86, .12], [1.0, .26], [1.18, 0]], weich: 0 }); }, { weg: .5, cam: [1280, 405, 1.65], scharf: [2.9, 12] });

  // ---------- Zeile 12: der erste Abend ----------
  Z(12, 'TO.a_prof', k => { const T0 = [.55, 4.58, 1.21]; k.prop('e7_rad', { welt: [-1.45, 4.55, .14], blick: 0, staender: 1, schatten: .3 }); k.prop('e7_klappe', { welt: T0, winkel: 0, schatten: 0 });
    H.jule(k, [-.38, 4.15, .14], 5, { emo: 'smile', noblink: true, arms: 'pointN', kopf: -15, extra: { pflaster: 1, ringe: .2, tasche: 1 } });
    H.du(k, [1.3, 4.15, .14], -160, { noblink: true, pitch: .5, look: [-.2, 1], arms: { L: [.0, .5, 'grip', 0, 'front', undefined, .7], R: [.12, .36, 'grip', 2, 'front', undefined, .72] }, hold: { L: H.halt('du14', 'e7_block', { s: 1.2 }), R: H.halt('du14', 'e7_bleistift', { s: 1.5, rot: -60 }) } });
    k.screen(c => { c.fillStyle = 'rgba(255,246,228,.26)'; c.fillRect(0, 0, 1920, 1080); }); }, { mood: 'traurig' });
  Z([12, 'ersten'], 'DH.tot', k => { k.cam([[0, 1197, 600, 1.33], [k.d, 1205, 600, 1.39, 'lin']]); zuTot(k); bank(k, { ...kugel(), emo: 'neutral', noblink: true, kopf: 25, arms: [[0, SCHOSS], [.2, { L: SCHOSS.L, R: [1.0, .06, 'relax', 0, 'back', undefined, 0] }]] }, { noblink: true, tiefe: -1.1, arms: LESEN(), ...blatt(k, 0, 1), pitch: [[0, .35], [.7, .35], [1.6, .5]], look: [0, 1] }); }, { weg: .5 });
};
