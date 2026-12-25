// Kapitel 21, zweite Haelfte: Zeile 15 (Auf der Wand ist ein Schatten) bis 33 (Dann faellt es um).
// Achse: Sonne, Monika, Wiebke (0, -.68, .4), DU (0, -.3, 0), Bretterwand y 0. Ab Zeile 15 steht DU in Wiebkes Schatten: kein eigener.
module.exports = (S, T) => { const H = require('./_h')(S, T, 21), { Z, PL, F } = H, D = require('./_teil_d')(H, T);
  const DU = [0, -.3, 0], ARM = { L: F(-.1, .68, .52), R: F(-.1, .64, .58) };
  // Ab dem Wasser stehen beide 12 cm weiter von der Wand weg (sonst steckt DUs Nase im Profil in den Brettern) und in den Profilbildern 30 cm weiter hinten, dann passt Wiebkes Kopf ganz ins Bild
  const prof = k => /prof|fuss/.test(k.shot.opt.fahrt), DUW = k => [prof(k) ? -.3 : 0, -.42, 0], WIW = k => [prof(k) ? -.3 : 0, -.8, .4], RUECKEN = k => [prof(k) ? -.3 : 0, -.96, 1.38];
  const vorn3 = k => /prof/.test(k.shot.opt.fahrt) ? { tiefe: -.3 } : {}; // im Profil gewinnen Haare und Nase gegen die Bretterkante
  // DU an der Wand, Ente innen vor dem Bauch: gleiche Haltung wie am Ende von Zeile 13
  const du = (k, o = {}) => H.du(k, D.at(k, 19) <= .01 ? DUW(k) : DU, 90, { legs: 'stand', ente: 1, imschatten: 1, talk: false, ...vorn3(k), ...o });
  // Wiebke dahinter oben auf der Kante, Ellenbogen auf DUs Scheitel (ab = Sekunde im Shot, -9 = liegt schon)
  const wiebke = (k, d, o = {}) => H.ellenbogen(k, { du: d, seite: -1, platz: WIW(k), blick: 90, ab: -9, flecken: 5, nass: 1, emo: 'deadpan', talk: false, ...vorn3(k), ...o });
  // Nur Wiebkes Schatten: sie kommt von hinten auf die Kante zu, dadurch waechst er die Bretter hoch. ohren 0..1 = wie weit sie abstehen.
  // LIFT: der Riss sitzt 15 cm hoeher als gerechnet, sonst verdeckt DUs Kopf genau die Ohren. Der trockene Fleck (Zeile 31) benutzt denselben Wert und liegt darum an derselben Stelle.
  const LIFT = .15, NORMAL = [6, 32, 34], riss = (k, y, ohren) => H.A(k, 'wiebke', y.map(q => [q[0], 0, q[1], .4 + LIFT, q[2] || 'lin']), undefined, { dreh: 180, legs: 'stand', arms: 'down', talk: false, noblink: true, dick: .02, extra: { ears: ohren, zopf: 0 }, umriss: { rgb: NORMAL, kraft: .58, kante: 3.2, nur: true, weit: 9 } });
  // Weg von hinten bis zur Kante, ueber die Einstellungen von Zeile 15 bis 17 hinweg derselbe
  const heran = k => [[D.at(k, 15) + .1, -2.0], [D.at(k, 15, 'Schatten') + .1, -1.25, 'io'], [D.at(k, 16), -1.15], [D.at(k, 17), -1.1], [D.at(k, 17, 'lang'), -.86], [D.at(k, 17, 'Und') + .2, -.68, 'out']];
  const kuehl = k => [[D.at(k, 15, 'Schatten'), .2], [D.at(k, 17, 'lang'), 1]], scheitel = (k, o = {}) => du(k, { dy: 200, imschatten: kuehl(k), ...o }); // in FW.wandnah steht nur DUs Scheitel im Bild
  // Strahl bis zu Wiebkes Ruecken (vor den Figuren aufrufen). Links und rechts vorbei geht es mit fluegel(): breites Band aus Weltpunkten [x, y, z, Breite in m], drops = Tropfen
  const rauschen = k => { if (D.at(k, 19) < -.01) k.sfx('hiss', 0, .15); }, wasser = (k, { hoch = 0, ...o } = {}) => { rauschen(k); H.strahl(k, PL.FW.MUENDUNG, [...RUECKEN(k).slice(0, 2), 1.38 + hoch], { breite: .24, ...o }); };
  const fluegel = (k, pkt, o = {}) => k.draw((c, t) => { const n = 40, a = o.an === undefined ? 1 : typeof o.an === 'number' ? o.an : k.kf(o.an); if (a <= .02) return; const an = u => { const q = Math.min(.9999, u) * (pkt.length - 1), i = Math.floor(q), f = q - i, P = j => pkt[Math.max(0, Math.min(pkt.length - 1, j))]; return [0, 1, 2, 3].map(m => { const [p0, p1, p2, p3] = [P(i - 1)[m], P(i)[m], P(i + 1)[m], P(i + 2)[m]]; return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); }); };
    const M = []; for (let i = 0; i <= n; i++) { const u = i / n * a, w = an(u), q = k.p3(w[0], w[1], w[2]); M.push([q.x, q.y, w[3] * q.ppm / 2 * (1 + .12 * Math.sin(u * 31 - t * 27)), u]); }
    const form = (z, v = 0) => { const L = [], R = []; M.forEach((m, i) => { const A = M[Math.max(0, i - 1)], B = M[Math.min(n, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, w = m[2] * z, s = m[2] * v; L.push([m[0] - dy / l * (w - s), m[1] + dx / l * (w - s)]); R.unshift([m[0] + dy / l * (w + s), m[1] - dx / l * (w + s)]); }); c.beginPath(); [...L, ...R].forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
    c.save(); c.globalAlpha *= o.alpha || .8; const g = c.createLinearGradient(M[0][0], M[0][1], M[n][0], M[n][1]); g.addColorStop(0, '#e9fbff'); g.addColorStop(.35, '#b9e8f8'); g.addColorStop(1, 'rgba(185,232,248,.25)');
    c.save(); c.globalAlpha *= .4; c.filter = 'blur(14px)'; form(1.6); c.fillStyle = '#e9fbff'; c.fill(); c.restore(); c.filter = 'blur(2px)'; form(1); c.fillStyle = g; c.fill(); const g2 = c.createLinearGradient(M[0][0], M[0][1], M[n][0], M[n][1]); g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, 'rgba(255,255,255,.1)'); for (const v of [-.55, .1, .6]) { form(.09, v); c.fillStyle = g2; c.fill(); } c.filter = 'none';
    for (let i = 0; i < 46; i++) { const u = (T.rnd(i + 3) + t * (.8 + .7 * T.rnd(i + 8))) % 1; if (u > a) continue; const m = M[Math.floor(u * n / Math.max(a, .05)) > n ? n : Math.floor(u / Math.max(a, .05) * n)], r = m[2] * (.05 + .1 * T.rnd(i + 5)); c.beginPath(); c.arc(m[0] + (T.rnd(i + 1) - .5) * m[2] * 3.4, m[1] + (T.rnd(i + 2) - .35) * m[2] * 3 , Math.max(1.5, r), 0, 7); c.fillStyle = 'rgba(240,252,255,.9)'; c.fill(); } c.restore(); });
  // Profil: der nahe Fluegel springt von ihrem Ruecken nach vorn links ins Gras und beruehrt keinen von beiden (nach den Figuren aufrufen)
  const vorbei = (k, an) => fluegel(k, [[-.12, -1.02, 1.36, .14], [.3, -1.12, 1.34, .2], [.9, -1.3, 1.05, .27], [1.4, -1.45, .62, .33], [1.75, -1.55, .15, .38]], { an, alpha: .75 });
  // Von vorn: links (s = 1) und rechts (s = -1) an ihnen vorbei nach vorn
  const seite = (k, s, an) => fluegel(k, s > 0 ? [[.12, -.95, 1.42, .1], [.42, -.75, 1.5, .15], [.68, -.35, 1.38, .2], [.86, .1, 1.08, .24], [.98, .5, .68, .27]] : [[-.12, -.95, 1.42, .1], [-.5, -.75, 1.44, .16], [-.85, -.35, 1.28, .22], [-1.1, .1, .95, .27], [-1.3, .5, .55, .3]], { an, alpha: .72 });
  const leute = k => D.volk(k), hinten = k => { leute(k); H.jule(k, PL.FW.JULE21, 60, { talk: false }); H.papa(k, PL.FW.PAPA, 70, { arms: H.HERZ, emo: 'sleep', pitch: -.35, talk: false }); };

  // ---------- 15 bis 18: der Schatten ----------
  Z(15, 'FW.wandnah', k => { D.uhr(k); riss(k, heran(k), 0); scheitel(k); }, { weg: .5, mood: 'keine' });
  Z(16, 'FW.wand', k => { D.uhr(k); riss(k, heran(k), 0); du(k, { imschatten: kuehl(k), kopf: [[0, 20], [.3, 20], [1.0, 66, 'io']], look: [[0, 0, .7], [.7, 0, .7], [1.1, .9, .2]], pitch: .35, noblink: true }); }, { weg: [0, .5, 'lin'] });
  Z(17, 'FW.wandnah', k => { D.uhr(k); riss(k, heran(k), 0); scheitel(k); }, { weg: .5 });
  Z([17, 'Ohren'], 'FW.wandnah', k => { D.uhr(k); riss(k, heran(k), [[0, 0], [.1, 0], [.45, 1.9, 'back']]); scheitel(k, { noblink: true }); }, { weg: .5, cam: [960, 500, 1.15] });
  Z(18, 'FW.vorn', k => { D.uhr(k); const t = k.w('klingelt'); H.eieruhr(k, t, 'ding'); hinten(k);
    du(k, { emo: [[0, 'neutral'], [t + .1, 'surprised']], look: [[0, 0, .3], [t + .1, 0, .3], [t + .4, 0, -.1]], pitch: .1, noblink: true });
  }, { weg: [0, .3, 'lin'] });

  // ---------- 19: das Wasser ----------
  Z(19, 'FW.prof', k => { k.sfx('hiss', .1, .35); k.sfx('splash', .35, .35); leute(k);
    H.regenbogen(k, [-.8, -1.5, 1.2], 1.6, { an: [[.4, 0], [.9, 1]] });
    wasser(k, { an: [[0, 0], [.35, 1, 'in']] }); const d = du(k); wiebke(k, d, { ab: 99 }); vorbei(k, [[.35, 0], [.7, 1, 'out']]);
  }, { weg: [0, .25, 'lin'] });
  const vorn = (k, o = {}, w = {}, l = 1, r = 1) => { hinten(k); wasser(k); seite(k, 1, l); seite(k, -1, r); const d = du(k, { dy: 45, noblink: true, ...o }); wiebke(k, d, { ab: 99, dy: -35, noblink: true, ...w }); return d; };
  Z([19, 'Links'], 'FW.vorn', k => { vorn(k, { look: [[0, 0, .3], [.2, -.9, .1]] }, {}, [[0, .2], [.3, 1, 'out']], 0); }, { weg: [.3, .5, 'lin'] });
  Z([19, 'Rechts'], 'FW.vorn', k => { vorn(k, { look: [[0, -.9, .1], [.2, .9, .1]] }, {}, 1, [[0, .1], [.3, 1, 'out']]); }, { weg: [.5, .7, 'lin'], cam: [960, 540, 1.15] });
  Z([19, 'trocken'], 'FW.vorn', k => { vorn(k, { arms: [[0, ARM], [.12, { L: ARM.L, R: [.62, -.2, 'palm', 0, 'front', undefined, .35] }]], look: [.8, .2] }); }, { weg: .8 });

  // ---------- 20 bis 23: Ellenbogen, Blick, Ich weiss ----------
  Z(20, 'FW.profnah', k => { const t = k.w('Ellenbogen'); k.sfx('knock', t + .1, .3); wasser(k); const d = du(k, { dy: H.eingesunken(k, t + .1), noblink: true }); wiebke(k, d, { ab: t - .15 }); }, { weg: .5 });
  Z(21, 'FW.profnah', k => { wasser(k); const d = du(k, { dy: 10, pitch: .45, look: [.2, .9] }); wiebke(k, d); }, { weg: .5, cam: [960, 600, 1.15] });
  Z([21, 'Du', 2], 'FW.profnah', k => { const t = k.w('hoch') - .1; wasser(k); const d = du(k, { dy: 10, kopf: [[0, 0], [t, 0], [t + .95, -80, 'io']], tilt: [[0, 0], [t, 0], [t + .95, -9, 'io']], pitch: [[0, .45], [t, .45], [t + .95, -1, 'io']], look: [[0, .2, .9], [t, .2, .9], [t + .85, -.8, -1, 'io']], emo: [[0, 'neutral'], [t + .5, 'curious']], noblink: true }); wiebke(k, d, { noblink: true }); }, { weg: .5 });
  Z(22, 'FW.vorn', k => { vorn(k, { dy: 55, talk: true, emo: 'curious', pitch: -1, tilt: 6, look: [-.15, -1.1] }, { ab: -9 }); }, { weg: [.8, 1, 'lin'] });
  Z(23, 'FW.profnah', k => { wasser(k); const d = du(k, { dy: 10, kopf: -80, tilt: -9, pitch: -1, look: [-.8, -1], emo: 'curious', noblink: true }); const a = k.w('Ich'), b = k.w('weiß'); wiebke(k, d, { talk: [[a, 0], [a + .07, .3], [a + .16, .12], [b + .06, .34], [b + .2, .2], [k.le(23), 0]], kopf: [[0, 0], [.15, 0], [.75, -26, 'io']], pitch: [[0, .1], [.15, .1], [.75, .45]], look: [[0, .3, 0], [.15, .3, 0], [.6, .6, 1]], noblink: true }); }, { weg: .5 });

  // ---------- 24 bis 29: festhalten ----------
  Z(24, 'FW.prof', k => { leute(k); H.regenbogen(k, [-.8, -1.5, 1.2], 1.6); wasser(k); const d = du(k, { dy: 6, look: [-.3, .3], kopf: -30 }); wiebke(k, d); vorbei(k); }, { weg: [.3, .7, 'lin'], mood: 'gemuetlich' });
  // Schleifspur im Matsch hinter den Schuhen: von y0 bis kurz vor die Fersen
  const spur = (k, y) => k.draw(c => { for (const x of [-.4, -.22]) { const a = k.p3(x, -.92, .41), b = k.p3(x, y - .1, .41), w = .07 * a.ppm; for (const [z, f] of [[1.3, 'rgba(96,64,40,.45)'], [.8, 'rgba(84,54,32,.75)']]) { c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineCap = 'round'; c.lineWidth = w * z; c.strokeStyle = f; c.stroke(); } } });
  Z([24, 'rutscht'], 'FW.fuss', k => { const a = k.w('Eine'), b = k.w('Noch'); rauschen(k); k.sfx('squeak', a, .2); k.sfx('squeak', b, .2); const Y = [[0, -.78], [a, -.78], [a + .35, -.69, 'out'], [b, -.69], [b + .35, -.6, 'out']]; du(k); spur(k, k.kf(Y)); H.wiebke(k, [[0, -.3, -.78, .4], [a, -.3, -.78, .4], [a + .35, -.3, -.69, .39, 'out'], [b, -.3, -.69, .39], [b + .35, -.3, -.6, .34, 'out']], 90, { flecken: 5, nass: 1, talk: false, legs: 'stand', lean: k.kf([[a, 0], [a + .2, -3], [a + .6, 0], [b, 0], [b + .2, -3], [b + .6, 0]]) }); }, { weg: .5, cam: [[0, 930, 540, 1.1], [3.4, 960, 560, 1.18, 'lin']] });
  Z(25, 'FW.prof', k => { const t = k.w('Pulli'); k.sfx('plopp', t, .3); leute(k); H.regenbogen(k, [-.8, -1.5, 1.2], 1.6); wasser(k); const d = H.du(k, DUW(k), 90, { imschatten: 1, talk: false, ente: k.t < t ? 1 : undefined, arms: [[0, ARM], [t + .2, 'down']], extra: { tasche: k.t < t ? 1 : 'ente' }, look: [.3, 1], pitch: .4 }); wiebke(k, d); vorbei(k); }, { weg: .7 });
  // DU dreht sich um und haelt sie mit beiden Armen um die Mitte (Arme etwas laenger), ein Fuss hinten an den Brettern
  const LANG = { arm: H.mass('du').B.arm.map(v => v * 1.05) }, HALTEN = { L: F(.05, -.02, .97, 'open'), R: F(.05, .06, .97, 'open') };
  const fest = (k, o = {}) => H.du(k, [DUW(k)[0], -.43, 0], -90, { legs: 'wide', crouch: .25, arms: HALTEN, lean: 9,  imschatten: 1, talk: false, extra: { tasche: 'ente', dims: LANG }, emo: 'deadpan', pitch: .15, look: [-.3, .4], ...vorn3(k), ...o });
  Z([25, 'Fuß'], 'FW.fuss', k => { k.sfx('creak', .3, .15); rauschen(k); H.wiebke(k, [-.3, -.6, .34], 90, { flecken: 5, nass: 1, talk: false }); H.du(k, [.12, -.4, .06], 52, { legs: [[0, 'stand'], [.12, 'high']], arms: { L: F(.1, -.3, .6), R: F(.1, -.3, .6) }, lean: [[0, 0], [.12, 0], [.5, -8]], imschatten: 1, talk: false, extra: { tasche: 'ente' } }); }, { weg: .5, cam: [1010, 520, 1.15] });
  Z([25, 'hältst'], 'FW.prof', k => { k.sfx('streng', .1, .2); leute(k); H.regenbogen(k, [-.8, -1.5, 1.2], 1.6); wasser(k); H.wiebke(k, WIW(k), 90, { flecken: 5, nass: 1, talk: false, emo: 'deadpan', noblink: true, ...vorn3(k) }); fest(k, { noblink: true }); vorbei(k); }, { weg: .7, cam: [[0, 960, 540, 1.04], [.6, 940, 520, 1.12, 'out']] });
  Z(26, 'FW.profnah', k => { wasser(k); H.wiebke(k, WIW(k), 90, { flecken: 5, nass: 1, emo: [[0, 'calm'], [D.at(k, 28), 'tired']], look: [.3, .3], ...vorn3(k) }); fest(k, { talk: true }); }, { weg: .5 });
  Z(29, 'FW.prof', k => { leute(k); H.regenbogen(k, [-.8, -1.5, 1.2], 1.6); wasser(k, { hoch: k.kf([[0, -.2], [.1, -.2], [.5, .12, 'out']]) }); H.wiebke(k, WIW(k), 90, { flecken: 5, nass: 1, emo: 'calm', faceO: { blush: .7 }, s: [[0, 1], [.2, 1], [.6, 1.027]], noblink: true, ...vorn3(k) }); fest(k); vorbei(k); }, { weg: .7, cam: [900, 480, 1.15] });

  // ---------- 30 bis 33: Wolke, trockener Fleck, umfallen ----------
  Z(30, 'FW.monika', k => { k.sfx('drip', .7, .3); k.sfx('plopp', 1.1, .3); H.strahl(k, PL.FW.MUENDUNG, [0, -4, .4], { breite: .13, bogen: .02, an: [[.95, 0], [1.08, .09, 'out'], [1.3, .02, 'in'], [1.31, 0]], stau: 0 }); k.draw(c => { for (const t0 of [.72, .9, 1.35]) { const u = k.t - t0; if (u < 0 || u > .5) continue; const q = k.p3(0, -7.88, 1.5 - 4.9 * u * u); c.beginPath(); c.ellipse(q.x, q.y, .022 * q.ppm, .034 * q.ppm, 0, 0, 7); c.fillStyle = '#d4f3fd'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7fb6d6'; c.stroke(); } }); H.strahl(k, PL.FW.MUENDUNG, [0, -4, 1.0], { breite: k.kf([[0, .16], [.5, .05], [.7, .02]]), an: [[0, 1], [.4, 1], [.8, 0]], stau: 0 }); H.papa(k, PL.FW.PAPA, 70, { arms: H.HERZ, emo: 'sleep', pitch: -.35 }); H.jule(k, PL.FW.JULE21, 60, {}); }, { weg: [0, .4, 'lin'], mood: 'keine' });
  const beide = (k, dp, wp, bd, bw, o = {}) => { H.wiebke(k, wp, bw, { flecken: 5, nass: 1, talk: false, ...(o.w || {}) }); return H.du(k, dp, bd, { talk: false, extra: { tasche: 'ente' }, imschatten: 0, ...(o.d || {}) }); };
  const frei = { je: (i, n, q) => q[0] < -1 && q[1] < -3.3 ? { alpha: 0, schatten: 0 } : {} }; // zu nah vor der Linse: unsichtbar statt umverteilt, die anderen behalten ihren Platz
  Z([30, 'Wolke'], 'FW.haus', k => { k.sfx('wind', .1, .25); D.volk(k, frei); H.wolkenkante(k, [[0, .05], [k.d, 1, 'lin']], { horizont: 330 }); fest(k, { emo: 'neutral' }); H.wiebke(k, WIW(k), 90, { flecken: 5, nass: 1, talk: false }); }, { weg: [0, .4, 'lin'] });
  Z([30, 'alle'], 'FW.b_haus', k => { D.volk(k, frei); const t = k.d - 1.0; beide(k, DUW(k), WIW(k), -90, [[0, 90], [t, 90], [t + .75, -90, 'io']], { w: { noblink: true } }); }, { weg: [.4, .5, 'lin'] });
  const DN = [.55, -1.2, .4], WN = [1.12, -1.75, .4];
  Z(31, 'FW.b_haus', k => { const t = k.w('Schritt'); D.volk(k, frei); beide(k, [[t, ...DUW(k)], [t + .15, .1, -.45, .06], [t + .35, .22, -.64, .4], [t + .7, ...DN]], [[t, ...WIW(k)], [t + .7, ...WN]], -90, -90); }, { weg: .6, cam: [960, 540, 1.2] });
  const nass = k => { H.fleckwand(k, { wiebke: [0, -.68, .4 + LIFT], nass: 1 }); // Tropfen fallen von den fuenf Klinken
    k.draw(c => { [-1.03, -.39, .25, .39, 1.03].forEach((x, i) => { const u = (k.wt + k.shot.t0 + i * .37) % 1.1, z = u < .55 ? .98 : .98 - 4.9 * (u - .55) ** 2, g = Math.min(1, u / .5); if (z < .05) return; const q = k.p3(x, -.05, z); c.beginPath(); c.ellipse(q.x, q.y, .013 * q.ppm * g, .021 * q.ppm * g, 0, 0, 7); c.fillStyle = '#e9fbff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5d8fb5'; c.stroke(); }); }); };
  Z([31, 'Häuschen'], 'FW.b_wand', k => { k.sfx('drip', .4, .25); k.sfx('drip', 1.2, .2); nass(k); }, { weg: [0, .4, 'lin'], cam: [800, 620, 1.2] });
  Z([31, 'Mitte'], 'FW.b_wand', k => { nass(k); }, { weg: [.4, .8, 'lin'], cam: [960, 540, 1.06] });
  Z([31, 'Ohren'], 'FW.b_wand', k => { nass(k); }, { weg: .8, cam: [960, 420, 1.2] });
  Z(32, 'FW.b_wand', k => { nass(k); H.du(k, DN, 125, { talk: false, tilt: [[0, 0], [.4, 0], [.85, 15, 'io']], extra: { tasche: 'ente' }, look: [-.6, .1] }); }, { weg: .2 });
  Z(33, 'FW.b_fall', k => { k.sfx('creak', .05, .3); k.sfx('bigthud', 1.5, .25); H.tuerenfall(k, .2, { tempo: 1.4 }); H.du(k, DN, 112, { talk: false, extra: { tasche: 'ente' } }); H.wiebke(k, WN, 122, { flecken: 5, nass: 1, talk: false }); }, { weg: .5, off: -.7 });
};
