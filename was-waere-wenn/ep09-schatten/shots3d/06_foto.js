// Kapitel 06 foto (Teil A): Klassenfoto. Der Ofenhandschuh gegen den Finger in der Nase schickt den Daumen in die Nase.
// Klasse steht fest: hinten y 8.3 (z .45), Mitte y 7.7 (z .15), vorn y 6.8; DU auf der gelben Kiste, JULE rechts daneben, ENTE vorn, BRANDT hinter der Kamera.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 6), { Z, F } = H, TA = require('./_teil_a')(H, T), { P, shape, smooth, rr, line, clamp, kf } = T;
  const X = .5, DU = H.PL.HO.DU06, KISTE = [-4.6, 6.6, 0], ENTE = [-4.1, 6.3], STATIV = [-4.6, 4.3], RUHE = [.18, .93, 'relax'], JULE = [-3.85, 6.88];
  const REIHE = [ // Name, x, y, z, Miene
    ['mit1g', -6.35, 8.3, .45, 'smile'], ['kind3g', -5.5, 8.3, .45, 'smile'], ['mit4g', -4.62, 8.3, .45, 'smile'], ['freund1g', -3.78, 8.3, .45, 'smile'],
    ['mit2g', -6.75, 7.6, .15, 'smile'], ['freund2g', -5.92, 7.6, .15, 'smile'], ['mit5g', -5.05, 7.6, .15, 'smile'], ['mit7g', -4.2, 7.6, .15, 'smile'], ['kind1g', -3.35, 7.6, .15, 'smile'],
    ['mit3g', -6.35, 6.85, 0, 'smile'], ['kind2g', -5.5, 6.8, 0, 'smile']];
  // Klasse in Reihen; o gilt fuer alle, je(i) fuer einzelne; ohne: Liste von Namen
  const klasse = (k, o = {}, je, ohne = []) => REIHE.forEach(([n, x, y, z, emo], i) => ohne.includes(n) ? 0 : H.A(k, n, [x, y, z], -90 + (i % 3 - 1) * 4, { emo, phase: i * .37, arms: 'down', talk: false, ...o, ...(je ? je(i, x, y) : {}) }));
  const jule = (k, o = {}) => H.jule(k, JULE, -90, { emo: 'smile', ...o });
  const kiste = k => k.prop('e9_kiste', { welt: KISTE, blick: -90 });
  const MITTE = (a, b, u) => a + (b - a) * u, weich = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  // Riesige Ofenhandschuhe ueber beiden Haenden: rl, rr = Drehung in Grad (180 = Finger nach unten)
  const PAAR = (rl = 172, rr = 188, s = 1.15) => ({ L: H.halt('dufoto', 'e9_ofenhandschuh', { s, rot: rl, under: false }), R: H.halt('dufoto', 'e9_ofenhandschuh', { s, rot: rr, under: false }) });
  // DU mit Handschuhen; h 0..1 = wie weit der linke Handschuh auf dem Weg zur Nase ist
  const duf = (k, welt, blick, o = {}) => { const { h = 0, ab = .22, weg = [.09, -.35, .6], rot = -6, ...q } = o, u = weich(h); return H.du(k, welt, blick, { emo: 'deadpan', arms: { L: [MITTE(ab, weg[0], u), MITTE(.86, weg[1], u), 'grip', 0, 'front', undefined, MITTE(.12, weg[2], u)], R: [ab, .86, 'grip', 0, 'front', undefined, .12] }, hold: PAAR(MITTE(172, rot, u)), ...q }); };
  // Feder: Weltpunkt, dreht sich beim Schweben
  const feder = (k, x, y, z, rot = 0, s = 1) => { const q = k.p3(x, y, z); k.draw(c => { c.save(); c.translate(q.x, q.y); c.rotate(rot * Math.PI / 180); const g = q.ppm / 400 * s; c.scale(g, g); P.draw(c, 'e9_feder', {}, 0); c.restore(); }); };
  const hofuhr = (k, h, m) => H.zeiger(k, 'uhr', h, m, .42);

  // Schielende Augen fuer DU frontal: beide Pupillen zur Nase, kneif 0..1 = ein Auge zu
  const schielt = (k, f, kneif = 0) => k.draw(c => { const g = f.r / 150; c.save(); c.translate(f.head[0], f.head[1]); c.scale(g, g); for (const d of [-1, 1]) { const x = d * 54, y = 6; if (d > 0 && kneif > .5) continue; // darunter liegt das zugekniffene Auge aus emo 'strain'
    shape(c, T.ell(x, y, 34, 30), '#ffffff', { lw: 7, sh: false }); shape(c, T.ell(x - d * 17, y + 12, 14, 15), '#4f9d7a', { lw: 5, sh: false }); shape(c, T.ell(x - d * 18, y + 13, 7, 8), T.INK, { lw: 0, sh: false }); } c.restore(); });
  const traene = (k, f, u) => { if (u <= 0) return; k.draw(c => { const g = f.r / 150; c.save(); c.translate(f.head[0] + 74 * g, f.head[1] + (38 + u * 62) * g); c.scale(g, g); shape(c, smooth([[0, -17], [10, 2], [0, 12], [-10, 2]]), '#8fd8ff', { lw: 5, sh: false }); c.restore(); }); };
  // Linker Handschuh mit langem Daumen am Gesicht, als front-Haken an der echten Nase (Einheiten des Kopfes, 150 = Kopfradius).
  // bei: [x, y] Mitte des Handschuhs vom Nasenloch aus | tief: Abstand der Daumenspitze vom Nasenloch (0 = drin) | drin 0..1: Nase liegt ueber der Daumenspitze und wird hochgedrueckt | profilnase: 1 = nur fuer den Umriss
  const TEAL = '#1f9d8f', col = T.col, fl = (c, p, f) => { c.beginPath(); p(c); c.fillStyle = col(f); c.fill(); };
  const amGesicht = (o = {}) => (c, i) => { const { bei = [-104, 22], tief = 0, drin = 1, profilnase = 0, dick = 34, ziel = [1, 9 - 6 * drin] } = o, u = i.B.hr / 150, w = i.dreh * Math.PI / 180, ny = 36, nx = Math.sqrt(150 * 150 - ny * ny) * Math.sin(w) + 4 * Math.sin(w), hut = '#e2557a'; c.save(); c.translate(i.head[0], i.head[1]); c.scale(u, u); c.translate(nx, ny);
    if (profilnase) shape(c, T.ell(14, -4, 34, 25), hut, { lw: 6, sh: false });
    const M = bei, n = Math.hypot(...M) || 1, e = [M[0] / n, M[1] / n], spitze = [e[0] * tief + ziel[0], e[1] * tief + ziel[1]], K = [(i.aL.k[0] - i.head[0]) / u - nx, (i.aL.k[1] - i.head[1]) / u - ny], HD = [(i.aL.h[0] - i.head[0]) / u - nx, (i.aL.h[1] - i.head[1]) / u - ny], hv = clamp(Math.hypot(HD[0] - M[0], HD[1] - M[1]) / 60), Q = [HD[0] * hv + K[0] * (1 - hv), HD[1] * hv + K[1] * (1 - hv)], dreh = Math.atan2(Q[1] - M[1], Q[0] - M[0]) - Math.PI / 2; // Buendchen zeigt zum Aermel
    const W = i.B.aw / u, wa = Math.atan2(M[1] - spitze[1], M[0] - spitze[0]), qx = -Math.sin(wa) * dick / 2, qy = Math.cos(wa) * dick / 2, ex = -Math.cos(wa) * dick / 2, ey = -Math.sin(wa) * dick / 2, daumen = () => { shape(c, k => { k.moveTo(M[0] + qx, M[1] + qy); k.lineTo(spitze[0] + qx, spitze[1] + qy); k.bezierCurveTo(spitze[0] + qx + ex * 1.33, spitze[1] + qy + ey * 1.33, spitze[0] - qx + ex * 1.33, spitze[1] - qy + ey * 1.33, spitze[0] - qx, spitze[1] - qy); k.lineTo(M[0] - qx, M[1] - qy); }, hut, { lw: 8, sh: false }); };
    if (!profilnase) { const zu = [HD[0] + (M[0] - HD[0]) * .8, HD[1] + (M[1] - HD[1]) * .8], von = [HD[0] + (K[0] - HD[0]) * .35, HD[1] + (K[1] - HD[1]) * .35]; for (const [b, f] of [[W + 16, T.INK], [W + 2, TEAL]]) { c.beginPath(); c.moveTo(...von); c.lineTo(...HD); c.lineTo(...zu); c.lineCap = c.lineJoin = 'round'; c.lineWidth = b; c.strokeStyle = col(f); c.stroke(); } }
    c.save(); c.translate(...M); c.rotate(dreh); shape(c, smooth([[-46, 54], [-54, 4], [-48, -40], [-12, -60], [30, -52], [50, -16], [50, 24], [44, 54]]), hut, { lw: 9, shW: 20 }); shape(c, rr(-54, 44, 108, 30, 9), '#fffdf4', { lw: 8, shW: 7 }); c.restore(); daumen(); fl(c, T.ell(M[0], M[1], dick * .62), hut);
    for (const [x, y] of [[-16, -14], [14, 20]]) { const X = M[0] + x, Y = M[1] + y; line(c, [[X - 7, Y + 6], [X, Y - 12], [X + 8, Y + 6]], 4, '#3f7a3a'); for (const d of [-1, 1]) shape(c, T.ell(X + d * 8, Y + 9, 8), '#c0262f', { lw: 4, sh: false }); }
    if (drin > 0) { shape(c, smooth([[-24, 2 - 6 * drin], [-17, -14 - 9 * drin], [0, -20 - 9 * drin], [17, -14 - 9 * drin], [24, 2 - 6 * drin], [12, 6 - 5 * drin], [0, 3 - 5 * drin], [-12, 6 - 5 * drin]]), '#d9a184', { lw: 7, shW: 8 }); }
    c.restore(); };
  // Haltung dazu: linker Arm am Gesicht, rechter haengt; die gewoehnliche linke Handschuhhand faellt weg
  const nasenarm = (o = {}, arm = F(.36, -.3, .5, 'grip')) => ({ arms: { L: arm, R: [.22, .86, 'grip', 0, 'front', undefined, .12] }, hold: { R: PAAR().R }, extra: { handFarbe: { L: TEAL } }, front: amGesicht(o) });
  const HAUT = require('../cast.js').juleg.skin || '#8a5a3c';
  // Jules Hand mit Kamm, im Bild
  P.reg('a6_kamm', c => { for (let i = 0; i < 9; i++) line(c, [[-40 + i * 10, 0], [-40 + i * 10, 34]], 6, '#e2483d'); shape(c, rr(-50, -14, 100, 18, 7), '#e2483d', { lw: 6, shW: 5 }); });
  // Daumen hoch in Jules Aermel, Ursprung Handmitte
  P.reg('a6_daumen', c => { shape(c, rr(-62, 70, 124, 420, 26), '#ffffff', { lw: 12, shW: 26 }); shape(c, rr(-70, 58, 140, 46, 16), '#8fd6c0', { lw: 11, shW: 12 }); shape(c, smooth([[-44, -20], [-52, -72], [-40, -112], [-6, -116], [16, -84], [26, -30]]), HAUT, { lw: 12, shW: 14 }); shape(c, rr(-66, -34, 136, 104, 40), HAUT, { lw: 12, shW: 20 }); for (let i = 0; i < 3; i++) line(c, [[14, -12 + i * 25], [62, -12 + i * 25]], 8); });

  // DUs blauer Schatten auf dem sonnigen Pflaster (nur Seitenansichten): was DU in einer Stunde tut, sitzen und lesen
  const lesend = (k, d, w = [DU.welt[0], DU.welt[1], 0]) => H.schatten(k, w, { n: 'du', sonne: /aseite/.test(k.shot.opt.fahrt) ? [.22, -.86, -.45] : [.9, -.36, -.42], weit: 7, kraft: .8, legs: 'sit', seat: 150, arms: H.BEIDE(.3, .8), buch: 1, pitch: .2, blick: -20 });
  const gruppe = (k, o = {}) => { if (/seite/.test(k.shot.opt.fahrt) && !o.ohneuhr) hofuhr(k, ...(o.uhr || [11, 0])); klasse(k, o.alle || {}, o.je); const j = o.jule === 0 ? null : jule(k, o.jule || {}); if (o.kiste !== 0) kiste(k); const d = o.duw ? H.du(k, DU, -90, o.duw) : duf(k, o.duwelt || DU, -90, o.du || {}); if (/seite/.test(k.shot.opt.fahrt)) lesend(k, d); if (o.ente !== 0) H.ente(k, ENTE, -90, o.ente || {}); return { d, j }; };
  const brandt = (k, o = {}) => { k.prop('e9_kamera', { welt: STATIV, blick: 90 }); return H.A(k, 'brandt', H.PL.HO.BRANDT06, 90, o); };
  const STARR = { noidle: true, noblink: true };

  // 1 Koepfe von der Seite
  Z(1, 'HO.t_seite', k => { klasse(k, { emo: 'deadpan' }); jule(k, { emo: 'deadpan' }); hofuhr(k, 10, 55); for (const [i, x, y] of [[0, 235, 330], [1, 610, 465], [2, 700, 370]]) { const u = (k.t - .5 - i * .35) / .5; if (u > 0 && u < 1) k.draw(c => { c.save(); c.globalAlpha *= Math.sin(u * Math.PI); c.translate(x, y); shape(c, smooth([[0, -34], [7, -7], [34, 0], [7, 7], [0, 34], [-7, 7], [-34, 0], [-7, -7]]), '#ffffff', { lw: 0, sh: false }); c.restore(); }); } }, { weg: [0, .5, 'lin'], mood: 'froehlich' });
  // 2 Jules Kamm
  Z([1, 'gekämmte'], 'HO.t_fotonah', k => { klasse(k, { emo: 'deadpan' }, undefined, ['kind2g']); const u = clamp((k.t - .15) / Math.max(.3, k.d - .4)), v = weich(u), jd = require('../cast.js').juleg, arm = H.mass('juleg').B.arm.map(q => q * 1.3);
    const f = H.A(k, 'kind2g', [-5.12, 6.75], -80, { emo: 'annoyed', talk: false, noblink: true, tilt: Math.sin(u * 9) * 2 }); if (u < .5) k.draw(c => { const g = f.r / 150; c.save(); c.translate(f.head[0], f.head[1] - 146 * g); c.scale(g, g); for (const [w, q] of [[17, T.INK], [7, '#b5502c']]) line(c, [[14, 6], [26, -28], [16, -46]], w, q); c.restore(); });
    H.jule(k, [-4.12, 6.62, .36], 172, { emo: 'determined', noblink: true, tiefe: -.3, arms: { L: RUHE, R: F(0, MITTE(-.62, -.5, v) - .08 * Math.sin(u * Math.PI), MITTE(1, .82, v), 'grip') }, extra: { dims: { ...(jd.dims || {}), arm } }, hold: { R: H.halt('juleg', 'a6_kamm', { s: 1.5, rot: MITTE(-14, 22, v), y: 6, x: -30 }) } }); k.sfx('zip', .3, .18); }, { weg: .5 });
  // 3 DU mittendrin mit Handschuhen
  Z([1, 'Du'], 'HO.t_foto', k => { klasse(k); jule(k); duf(k, KISTE, -90, { ab: .52, noblink: true }); }, { weg: [0, .45, 'lin'], cam: [1000, 620, 1.15] });
  // 4 Jule prueft: Daumen vors Nasenloch, passt nicht, sie nickt
  Z(2, 'HO.t_fotonah', k => { klasse(k); const n = k.w('rein') - .1, t1 = Math.max(.35, n * .32), t2 = Math.max(t1 + .45, n * .72), ab = kf([[0, 62], [t1 - .18, 50], [t1, 0, 'in'], [t1 + .16, 40, 'out'], [t2 - .14, 44], [t2, 0, 'in'], [t2 + .18, 36, 'out'], [t2 + .5, 40]], k.t), st = Math.max(0, 1 - ab / 12);
    H.du(k, KISTE, -83, { emo: 'deadpan', look: [-.1, .5], pitch: 0, noblink: true, ...nasenarm({ bei: [-98 - ab * .75, 84 + ab * .62], tief: ab, ziel: [-10, 38], drin: st * .7, dick: 48 }, F(.46, .12, .45, 'grip')) }); k.sfx('boing', t1, .12); k.sfx('boing', t2, .12); jule(k, { emo: [[0, 'neutral'], [n, 'smug']], look: [-.95, .3], pitch: [[0, 0], [n - .35, 0], [n - .15, .5], [n + .05, 0], [n + .25, .5], [n + .45, 0]] }); }, { weg: .5 });
  // 5, 6 Rueckblick zehn Uhr: der Umriss ist DU um elf, also gekaemmt. Dann gross, die dicke Hand bohrt sichtbar
  const RUECK = (k, wo, bohrt, o) => { const b = bohrt ? Math.sin(k.t * 9) : 0; TA.hof(k, wo, { n: 'dufoto', dreh: 88, legs: 'stand', look: [0, 0], pitch: 0, tilt: b * 2, arms: { L: F(0, -.05, 1.0, 'grip'), R: RUHE }, front: amGesicht({ bei: [104 + b * 15, 34 - b * 12], tief: 6, drin: 0, profilnase: 1, dick: 26 }), ...o }); };
  Z(3, 'HO.t_aboden', k => { const du = H.du(k, TA.HOF.DU, 60, { n: 'du' }); RUECK(k, du, 0, { uhr: '11:00', uhrbei: [1.9, -2.0, 0] }); k.sfx('swish', .1, .3); }, { weg: [0, .5, 'lin'], cam: [1050, 560, 1.15] });
  Z([3, 'nämlich'], 'HO.t_aschatten', k => RUECK(k, TA.HOF.DU, 1), { weg: [0, .5, 'lin'] });
  // 7 Zwischen zwei Ruecken huepft DU: nur die Haarspitze
  Z(4, 'HO.t_foto', k => { klasse(k); jule(k); const t = k.t, hu = t < .2 ? 0 : Math.abs(Math.sin((t - .2) / .5 * Math.PI)); duf(k, [-4.52, 6.3], -90, { dy: -hu * 175, emo: 'neutral' }); H.A(k, 'mit6g', [-4.92, 5.7], 86); H.A(k, 'mit8g', [-4.07, 5.7], 94); }, { weg: .5 });
  // 8 Brandt traegt DU wie eine Vase
  Z([4, 'Also'], 'HO.t_seite', k => { const e = Math.max(.6, k.d - .55), u = weich((k.t - .1) / e), r = weich((k.t - .1 - e) / .22), x = MITTE(-5.0, -4.6, u), y = MITTE(5.35, 6.6, u), z = MITTE(.1 + .36 * weich((u - .45) / .4), .33, r) + .02 * Math.sin(u * 14) * (1 - r); hofuhr(k, 10, 57); klasse(k, { emo: 'neutral' }); jule(k); kiste(k); H.A(k, 'brandt', [x + .7, y - .62], 138, { emo: 'determined', tiefe: -.3, extra: { dims: { ...(require('../cast.js').brandt.dims || {}), arm: H.mass('brandt').B.arm.map(q => q * 1.35) } }, arms: { L: F(0, .3, .97, 'grip'), R: F(0, .34, .97, 'grip') }, legs: u > .02 && u < .98 ? 'walk' : 'stand', freq: 1.7, look: [0, .3] }); duf(k, [x, y, z], -80, { ab: .3, noblink: true }); lesend(k, 0, [x, y, 0]); k.sfx('knock', .1 + e + .2, .3); }, { weg: .5 });
  // 9 Kiste, dann das Gesicht
  Z([4, 'Getränkekiste'], 'HO.t_foto', k => { gruppe(k, { du: { noblink: true, emo: [[0, 'deadpan'], [.8, 'smug']] } }); }, { weg: 1, cam: [[0, 960, 640, 1.2], [.35, 960, 640, 1.2], [1.1, 960, 470, 1.2]] });
  // 10 alle
  Z([4, 'auch'], 'HO.t_foto', k => { gruppe(k, { du: { noblink: true, emo: 'smug' } }); }, { weg: [0, .4, 'lin'] });
  // 11 Hofuhr, Brandt hinter der Kamera
  Z(5, 'HO.t_aseite', k => { gruppe(k, { uhr: k.t < k.w('Uhr') ? [10, 59] : [11, 0] }); brandt(k, { emo: 'smile', arms: H.BEIDE(.2, .8), lean: 8 }); k.sfx('tick', k.w('Uhr'), .35); }, { weg: [0, .4, 'lin'], mood: 'schleich' });
  // 12 Ente schuettelt sich
  Z([5, 'schüttelt'], 'HO.t_seite', k => { gruppe(k, { ente: { mode: k.t > .1 && k.t < .75 ? 'schuettel' : 'steht' } }); k.sfx('flap', .12, .3); if (k.t > .3) feder(k, -4.1 + .1 * k.t, 6.3, .35 + .7 * (k.t - .3), 30 * Math.sin(k.t * 5)); }, { weg: .5, cam: [1420, 660, 1.2] });
  // 13 Die Feder steigt, alle Augen gehen mit
  Z([5, 'Feder'], 'HO.t_foto', k => { const u = clamp(k.t / k.d), x = kf([[0, -3.95], [.35, -3.35, 'out'], [.7, -4.5], [1, -4.2]], u), z = kf([[0, 1.15], [.45, 2.3, 'lin'], [.7, 2.5, 'out'], [1, 2.3]], u), lk = X0 => [clamp((x - X0) * .7, -1, 1), clamp(1.1 - z, -.85, .5)]; gruppe(k, { alle: { noblink: true, emo: 'curious' }, je: (i, X0) => ({ look: lk(X0) }), jule: { emo: 'curious', look: lk(-3.75), noblink: true }, du: { look: lk(-4.6), pitch: -.15, emo: 'curious', noblink: true } }); feder(k, x, 6.1, z, 25 * Math.sin(u * 9), MITTE(1, 1.4, clamp(u * 3))); }, { weg: [0, .4, 'lin'] });
  // 14 landet auf der Nase
  const NASEF = f => [f.head[0], f.head[1] + 34 * f.r / 150], fed = (k, f, dx = 0, dy = 0, rot = 0, s = 1) => { const [x, y] = NASEF(f); k.draw(c => { const g = f.r / 150 * .85 * s; c.save(); c.translate(x + dx, y + dy); c.rotate(rot * Math.PI / 180); c.scale(g, g); P.draw(c, 'e9_feder', {}, 0); c.restore(); }); };
  const nahbild = (k, q = {}, je = {}) => { klasse(k, { noblink: true, emo: 'neutral', look: [.7, .1], ...je }); kiste(k); return duf(k, DU, -83, { noblink: true, noidle: true, look: [0, .8], pitch: 0, ...q }); };
  Z([5, 'Nase'], 'HO.t_fotonah', k => { const L = Math.min(.55, k.d * .4), u = clamp(k.t / L), f = nahbild(k, { emo: 'neutral' }); jule(k, { emo: 'curious', look: [-.9, .1], noblink: true }); if (u >= 1) schielt(k, f); fed(k, f, (1 - u) * 160 * Math.cos(u * 5), -(1 - u) * 420, (1 - u) * 50 * Math.sin(u * 8)); k.sfx('plopp', L, .2); }, { weg: .5 });
  // 15 tapfer
  Z([5, 'tapfer'], 'HO.t_fotonah', k => { const z = Math.sin(k.t * 38), f = nahbild(k, { emo: 'strain', dx: z * 1.6 }); jule(k, { emo: 'worried', look: [-.9, .1], noblink: true }); schielt(k, f, k.t > k.d * .45 ? 1 : 0); traene(k, f, clamp((k.t - k.d * .55) / (k.d * .45))); fed(k, f, 0, 0, z * 3); k.sfx('streng', .1, .22); }, { weg: .5, cam: [1080, 420, 1.15] });
  // 16 Zeitlupe
  Z([5, 'Dann'], 'HO.t_fotonah', k => { const f = nahbild(k, { emo: 'strain', h: clamp((k.t - .1) / (k.d + .1)) * .7 }); jule(k, { emo: 'worried', look: [-.9, .1], noblink: true }); schielt(k, f, 1); traene(k, f, 1); fed(k, f, 0, 0, Math.sin(k.t * 38) * 3); }, { weg: .5 });
  // 17 Daumen zielt auf die Feder, rutscht ab und ist weg; die Feder fliegt davon
  Z(6, 'HO.t_seite', k => { const a = k.w('rutscht'), n = weich((k.t - .1) / Math.max(.4, a - .3)), u = weich((k.t - a) / .2), da = k.t > a, E = da ? 'surprised' : 'neutral', zit = da ? 0 : Math.sin(k.t * 30) * 1.5;
    const { d } = gruppe(k, { alle: { noblink: true, emo: E, look: [.6, 0] }, jule: { noblink: true, emo: E }, duw: { noblink: true, noidle: true, pitch: 0, look: [0, da ? 0 : .3], emo: da ? 'surprised' : 'strain', ...nasenarm({ bei: [MITTE(MITTE(170, 118, n), 62, u), MITTE(MITTE(60, 4, n), 26, u) + zit], tief: MITTE(MITTE(84, 34, n), 0, u), drin: u }, F(0, -.26, 1.0, 'grip')) } });
    const w = d.dreh * Math.PI / 180, g = d.r / 150, X = d.head[0] + 152 * Math.sin(w) * g, Y = d.head[1] + 32 * g, q = Math.max(0, k.t - a), fx = X + q * 210 + Math.sin(q * 7) * 26, fy = Y - 40 * Math.sin(Math.min(1, q * 2) * Math.PI / 2) * 4 + q * 55; k.draw(c => { c.save(); c.translate(fx, fy); c.rotate(da ? Math.sin(q * 6) * .7 : 0); c.scale(g, g); P.draw(c, 'e9_feder', {}, 0); c.restore(); }); k.sfx('slide_down', a, .22); }, { weg: .5, cam: [1000, 470, 1.2], mood: 'keine' });
  // 18 Brandt bester Laune
  Z(7, 'HO.t_aseite', k => { gruppe(k, { alle: { noblink: true, emo: 'surprised' }, duw: { noblink: true, noidle: true, pitch: 0, look: [0, 0], emo: 'surprised', ...nasenarm({ bei: [62, 26] }, F(0, -.26, 1.0, 'grip')) }, jule: { noblink: true, emo: 'surprised' } }); brandt(k, { emo: 'happy', arms: H.BEIDE(.2, .8), lean: 6, noblink: true }); }, { weg: .5, cam: [1160, 500, 1.15] });
  // 19, 20 Klick: das Standbild
  const standbild = k => gruppe(k, { alle: { ...STARR, emo: 'joy', phase: 0 }, jule: { ...STARR, emo: 'joy', talk: false }, duw: { ...STARR, emo: 'smile', faceO: { mouth: 'grin', eyes: 'open', sweat: 1 }, look: [0, 0], pitch: 0, ...nasenarm() }, ente: { schnabel: 0 } });
  Z(8, 'HO.t_foto', k => { const { d } = standbild(k); k.flash(0, .3); k.sfx('shutter', .02, .5); H.einrasten(k, d, .12, { ton: 0 }); k.sfx('tock', .14, .3); }, { weg: 1, cam: [1030, 480, 1.6] }); // nah, damit man den Daumen auch auf dem Handy sieht
  Z(9, 'HO.t_foto', k => { standbild(k); H.voll(k, 'e9_fotorand', { y: 588 }); const u = weich((k.t - .15) / .3); H.voll(k, 'a6_daumen', { x: 1745, y: MITTE(1400, 900, u), rot: -6, s: 1.1 }); }, { weg: 1 });
};
