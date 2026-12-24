// Kapitel 22 "schritt": vier Ecken, vier Schritte, der letzte Schritt und die Umarmung. Hoehepunkt der Folge.
// Papa steht immer links, DU rechts. Vor Satz 16 leuchten beide (8 blau, 66 orange); erst wenn Haut an Haut liegt, geht beides in 0,6 s gemeinsam aus.
const _h = require('./_h'), _d = require('./_d');
module.exports = (S, T) => {
  const H = _h(S, T), D = _d(H), R = require('../../engine/rig'), { P, shape, line, rr, ell, poly, smooth, tube, col, shade, clamp, kf } = T, Look = R.Look; D.mitTafel(H);
  // ---------- Stellung ----------
  const MITTE = [-.5, .9, 0], PA = [-1.05, .9], DA = [.05, .9], P0 = [-2.4, -.66], D0 = [-1.95, .30], DN = [.0, 1.2], M11 = { mitte: [-.52, 1.05, 0], achse: 16 }, P12 = [-1.15, 1.05], D12 = [.2, .5], M12 = { mitte: [-.475, .775, 0], achse: -22, start: 1.3 };
  const zug = (x, y, z = 1, v = .022) => [[0, x, y, z], [5, x, y, z + 5 * v, 'lin']]; // sehr langsames Herangehen im Bild (n9 bis n12 sind Standfahrten)
  const EI = [-3.055, -.87, .945], JACKE = '#55617a', HOODIE = '#1f9d8f', LAK = '#fbf7ec', STREIF = '#7fb2dd', HAUT = '#e9b48a';
  const u01 = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const papa = (k, w, bl, o = {}) => H.A(k, 'papast', w, bl, { wert: 8, zahl: true, hell: .3, emo: 'neutral', ...o });
  const du = (k, w, bl, o = {}) => H.A(k, 'du13', w, bl, { wert: 66, zahl: true, emo: 'deadpan', ...o });
  const ei9 = k => k.prop('e5_ei', { welt: EI, s: 1.15, nr: 9, schatten: .3 });
  const sturm = (k, laut = .22, st = .8, n = 70) => { if (laut) k.sfx('wind', 0, laut); H.schnee(k, { waagrecht: 1, staerke: st, n }); };
  const FERN = { L: [.10, .16, 'grip', 0, 'front', undefined, .92], R: [.18, .93, 'relax'] }, FERNR = { R: FERN.L, L: FERN.R };
  const BEUTEL = { s: 1, ei: 1, nass: .3 };
  // ---------- Nahbild: Faeustling gross, von beiden Seiten angefasst ----------
  const NAH = [900, 500, 1.6], aus = (o, z = NAH) => ({ ...o, x: (o.x - 960) / z[2] + z[0], y: (o.y - 540) / z[2] + z[1], ...(o.s ? { s: o.s / z[2] } : {}), ...(o.hoch ? { hoch: o.hoch / z[2] } : {}) });
  const wolle = (k, o = {}) => H.mitLicht(k, .6, () => H.gross(k, 'e5_faeustling', aus({ x: 840, y: 250, s: 6.8, ei: 1, nass: .35, ...o })));
  const finger = (k, o = {}) => { // Papa zwei Finger am langen Arm (links), DU mit der Hand (rechts)
    H.handruecken(k, aus({ wer: 'papa', wert: 8, x: 370, y: 640, hoch: 640, rot: 80, seite: 'L', beug: [0, 0, 1, 1, 1], spreiz: .5, lang: 1200, ...o.papa }));
    H.handruecken(k, aus({ wer: 'du', wert: 66, x: 1370, y: 760, hoch: 600, rot: -80, seite: 'R', beug: [.1, .1, .1, .25, .4], spreiz: .7, lang: 1200, ...o.du })); };
  // vier Haende am Laken, der Faeustling haengt frei in der Mitte
  const vierHaende = k => { const a = Math.sin(k.t * 1.6) * 6; H.mitLicht(k, .5, () => k.draw((c, t) => { const m = Look.strich; Look.strich = .9; const z = NAH[2]; c.translate(NAH[0] - 960 / z, NAH[1] - 540 / z); c.scale(1 / z, 1 / z);
    shape(c, smooth([[90, 250], [500, 330 + a], [960, 356 + a], [1420, 330 + a], [1830, 250], [1830, 330], [1420, 440 + a], [960, 470 + a], [500, 440 + a], [90, 330]]), shade(LAK, -.07), { lw: 10, shW: 20 });
    const vorn = smooth([[90, 560], [500, 660 + a], [960, 700 + a], [1420, 660 + a], [1830, 560], [1860, 1240], [60, 1240]]); shape(c, vorn, LAK, { lw: 10, shW: 40 }); c.save(); c.beginPath(); vorn(c); c.clip(); for (const x of [330, 640, 1240, 1560]) line(c, [[x, 560], [x + 24, 860], [x - 10, 1200]], 14, 'rgba(110,115,160,.18)'); c.translate(1500, 900); c.rotate(.2); c.scale(2.6, 2.6); P.draw(c, 'e5_abdruck', {}, 0); c.restore(); Look.strich = m; }, true));
    for (const [y, g] of [[270, 430], [620, 520]]) { H.handruecken(k, aus({ wer: 'papa', wert: 8, x: 60, y, hoch: g, rot: 88, seite: 'L', beug: [.6, 1, 1, 1, 1], spreiz: .3, lang: 900 })); H.handruecken(k, aus({ wer: 'du', wert: 66, x: 1860, y, hoch: g, rot: -88, seite: 'R', beug: [.6, 1, 1, 1, 1], spreiz: .3, lang: 900 })); }
    wolle(k, { x: 960, y: 400, s: 4.6, schnur: 130, schnurB: 30, wind: .45, nass: .1 }); };
  // im Zelt: links Papas Jacke, rechts DUs Pulli, unten und oben Laken, mittendrin der Faeustling
  const zelt = (k, zz = 1) => H.mitLicht(k, .62, () => k.draw((c, t) => { const m = Look.strich, a = Math.sin(t * 1.5) * 5; Look.strich = .95; c.translate(834, 560); c.scale(zz, zz); c.translate(-834, -560);
    c.fillStyle = col('#f0c28c'); c.fillRect(-60, -60, 2040, 1200);
    shape(c, smooth([[-200, -200], [560, -200], [630 + a, 200], [650 + a, 620], [600, 1300], [-200, 1300]]), JACKE, { lw: 9, shW: 60 }); line(c, [[500, -40], [552 + a, 300], [558 + a, 760], [530, 1100]], 9, shade(JACKE, -.22)); shape(c, rr(170, 330, 300, 250, 24), shade(JACKE, .08), { lw: 8, shW: 30 }); line(c, [[170, 400], [470, 400]], 8);
    shape(c, smooth([[2120, -200], [1130, -200], [1040 - a, 220], [1022 - a, 640], [1070, 1300], [2120, 1300]]), HOODIE, { lw: 9, shW: 60 }); shape(c, poly([[1026 - a, 700], [2120, 660], [2120, 900], [1040 - a, 930]]), '#ffcf4a', { lw: 8, shW: 24 });
    c.save(); const m2 = Look.strich; Look.strich = .42; c.translate(834, 330); c.scale(4.8, 4.8); P.draw(c, 'e5_faeustling', { ei: 1, nass: .12, trocken: .7, schnur: 110, schnurB: 26 }, t); Look.strich = m2; c.restore();
    const tuch = smooth([[-120, 1200], [-120, 860], [160, 800 + a], [420, 880], [640, 812 - a], [860, 850], [1080, 806 + a], [1340, 880], [1660, 790], [2040, 860], [2040, 1200]]); shape(c, tuch, LAK, { lw: 10, shW: 40 }); c.save(); c.beginPath(); tuch(c); c.clip(); for (const y of [92, 138]) line(c, [[-120, 880 + y], [400, 900 + y], [860, 872 + y], [1340, 904 + y], [2040, 880 + y]], 26, STREIF); for (const l of [[420, 380], [640, 690], [860, 820], [1080, 1120], [1340, 1300], [1660, 1700]]) line(c, [[l[0], 850], [l[1], 1100]], 12, 'rgba(110,115,160,.2)'); c.translate(1420, 960); c.rotate(.2); c.scale(1.9, 1.9); P.draw(c, 'e5_abdruck', {}, 0); c.restore();
    Look.strich = m; }, true));
  // ---------- Umarmung ----------
  const warm = (k, a = .16) => H.licht(k, -.5, .75, 1.25, 1.15, a, '255,190,120');
  const ARMT = { ...D.ARM, L: [.04, .72, 'open', 0, 'front', undefined, 1] }; // Papas Gesicht schaut weiter zu uns, DU sitzt tiefer: Nase und beide Augen frei
  const arm = (k, a = {}, b = {}, o = {}) => H.mitLicht(k, o.licht === undefined ? .6 : o.licht, () => D.umarmung(k, { n: 'papast', wert: 37, zahl: true, hell: 0, noblink: true, arms: ARMT, tilt: 4, kopf: -70, ...a }, { n: 'du13', wert: 37, zahl: true, hell: 0, noblink: true, front: beutelVorn, crouch: .45, ...b }, { mitte: MITTE, laken: 1, abdruck: 1, ...o }));
  const beutelVorn = (c, i) => { c.save(); c.translate(i.neck[0] + Math.sin(i.dreh * Math.PI / 180) * 92, i.neck[1] + 92); c.scale(.92, .92); P.draw(c, 'e5_faeustling', { ei: 1, schnur: 80, schnurB: 30 }, 0); c.restore(); };
  // Blick auf Papas Ruecken, DUs Gesicht ueber seiner Schulter. tipp = Zeit des Punktes
  const ruecken = (k, o = {}) => {
    const d = du(k, [-.36, .56], 201, { wert: 37, zahl: false, hell: .62, arms: { L: [.55, .4, 'relax', 0, 'front', undefined, .6], R: [-1.25, .25, 'relax', 0, 'front', undefined, .15] }, kopf: 0, ...o.du });
    const p = papa(k, [-.95, .9], 21, { wert: 37, zahl: false, hell: .5, arms: { L: [-.4, .4, 'relax', 0, 'front', undefined, .45], R: [-.4, .4, 'relax', 0, 'front', undefined, .45] }, tilt: -5, noblink: true, ...o.papa,
      front: (c, i) => { const [nx, ny] = i.neck, w = i.B.tw / 2, tp = o.tipp, t = k.t, aw = 46, vor = tp === undefined ? 0 : u01(t, tp - .75, tp - .4), hoch = tp === undefined ? 0 : u01(t, tp - .3, tp - .14) - u01(t, tp - .14, tp);
        const hd = (seite, x, y, typ, an) => { seite > 0 ? tube(c, [nx + w + 44, y + 8], [nx + w, y + 14], [x + 30, y + 12], 62, HOODIE) : tube(c, [nx - w - 6, y + 42], [nx - w * .8, y + 36], [x - 30, y + 12], aw, HOODIE); shape(c, rr(x + seite * 36 - 14, y - 16, 28, 56, 10), shade(HOODIE, -.14), { lw: 7, shW: 10 }); R.hand(c, typ, x + seite * 12, y + 10, an, seite > 0 ? -1 : 1, .84, HAUT); };
        hd(-1, nx - w * .5, ny + 150, 'open', -.12); hd(1, nx + w * (.36 + .16 * vor) + hoch * 16, ny + 104 - 4 * vor - hoch * 10, vor > .5 ? 'point' : 'open', Math.PI + .14 + .25 * vor); } });
    return { d, p }; };

  // Gegenstueck: Blick auf DUs Ruecken, Papas Gesicht darueber, seine Hand liegt auf DUs Ruecken. auf = Zeitpunkt, ab dem sie offen liegt
  const rueckenDu = (k, o = {}) => {
    const pa = [], p = papa(k, o.pw || [-1.01, .75], -32, { wert: 37, zahl: false, hell: .62, emo: 'calm', arms: { L: [-.45, .80, 'fist', 0, 'front', undefined, .6], R: [.18, .93, 'relax'] }, tilt: 9, kopf: -4, noblink: true, arme: pa, ...o.papa }); // sein echter Arm liegt genau unter dem unten gezeichneten: Schulter, Ellbogen, Hand auf DUs Ruecken sind EIN Arm
    const d = du(k, o.dw || [-.38, .98], 148, { wert: 37, zahl: false, hell: .62, arms: { L: [-.4, .4, 'relax', 0, 'front', undefined, .45], R: [-.4, .4, 'relax', 0, 'front', undefined, .45] }, tilt: 6, crouch: .3, noblink: true, ...o.du,
      front: (c, i) => { const [nx, ny] = i.neck, w = i.B.tw / 2, u = u01(k.t, o.auf - .12, o.auf + .22), aw = 58, x = nx - w * .02, y = ny + 118 + 8 * u;
        const { i: I, m: M } = pa[0], N = c.getTransform().inverse().multiply(M), um = (X, Y) => [N.a * X + N.c * Y + N.e, N.b * X + N.d * Y + N.f], A = I.aL, h2 = A.h, sch = um(...A.s), ell2 = um(h2[0] + Math.cos(A.ang) * 26, h2[1] + Math.sin(A.ang) * 26); tube(c, sch, ell2, [x - 78, y - 14], I.B.aw * N.a * 1.2, JACKE); const fl = (X, Y, w0, h0, r) => { c.save(); c.translate(X, Y); c.rotate(r); shape(c, smooth([[-w0, 0], [-w0 * .62, -h0 * .72], [0, -h0], [w0 * .66, -h0 * .66], [w0, 0], [w0 * .4, h0 * .2], [-w0 * .4, h0 * .12]]), '#f6fbff', { lw: 5, shW: 8 }); c.restore(); }; fl(sch[0] + 1, sch[1] - 9, 46 * N.a, 36 * N.a, 0); fl(sch[0] * .5 + ell2[0] * .5 + 8, sch[1] * .5 + ell2[1] * .5, 27 * N.a, 17 * N.a, .5); shape(c, rr(x - 92, y - 48, 28, 64, 10), shade(JACKE, -.14), { lw: 7, shW: 10 }); tube(c, [x - 70, y - 13], [x - 50, y - 9], [x - 24, y - 4], 44, HAUT);
        const an = -.02 + .06 * u; R.hand(c, u > .5 ? 'open' : 'grip', x, y, an, 1, 1.12, HAUT); H.txr(c, '37', x + 9, y + 1, 40, '#a9a4a0', 'rgba(255,255,255,.6)', .1); } });
    return { d, p }; };

  // "Fasst du mal mit an?": gleiche Pose wie Papas (24_epilog.js, Satz 16): Laken vor den Armen, die echten Haende darueber
  const ECKEN = { L: [.42, .5, 'grip', 0, 'front', undefined, .68], R: [.42, .5, 'grip', 0, 'front', undefined, .68] };
  const haelt = (c, i) => { beutelVorn(c, i); const A = [i.aL, i.aR].map(a => [a.h[0] + Math.cos(a.ang) * 16, a.h[1] + Math.sin(a.ang) * 16, a]), x = (A[0][0] + A[1][0]) / 2, y = (A[0][1] + A[1][1]) / 2, b = Math.max(110, Math.abs(A[0][0] - A[1][0]) + 40); c.save(); c.translate(x, y + 2); P.draw(c, 'e5_laken', { art: 'haelt', br: b, ho: 250, abdruck: 1 }, 0); c.restore();
    for (const [hx, hy, a] of A) { R.hand(c, 'grip', hx, hy, a.ang, a.d, i.B.aw / 54 * 1.02, H.glut(66).haut); H.txr(c, '66', hx + Math.cos(a.ang) * 9, hy + Math.sin(a.ang) * 9, 40, '#fff3c0', '#7a3a1c', .17); } };

  // ===== 1, 2  Beide wollen, beide ziehen zurueck =====
  const GREIF = t => [[0, 'down'], [t, { L: [.1, .3, 'open', 0, 'front', undefined, .9], R: [.18, .93, 'relax'] }]];
  H.S(1, 'klasse.n2', k => { sturm(k, .25); ei9(k); const e = k.w('Ei'); H.atem(k, du(k, D0, 238, { arms: GREIF(e - .1), look: [0, .5] })); papa(k, P0, 205, { arms: GREIF(e + .25), look: [0, .5] }); }, { weg: [0, .55, 'lin'], mood: 'spannung' });
  H.S(2, 'klasse.n2', k => { sturm(k, 0); ei9(k); const z = k.w('zuerst') - .1, A1 = GREIF(0)[1][1]; du(k, D0, [[z + .2, 238], [z + .9, 268]], { arms: [[0, A1], [z + .12, 'down']], look: [0, 0] }); papa(k, P0, 205, { arms: [[0, A1], [z, 'down']], look: [[0, 0, .5], [z + .3, .6, 0]] }); }, { weg: .8, cam: [1130, 470, 1.32] });
  // ===== 3  Der Faeustling =====
  const FREI = [.12, .9, 'relax', 0, undefined, undefined, -.3]; // Papas freie Hand haengt nach hinten: im Bild darf 8 nicht neben 66 liegen, sonst muesste schon hier alles ausgehen
  const HALTB = { L: [.05, .22, 'grip', 0, 'front', undefined, .92], R: [.05, .26, 'grip', 0, 'front', undefined, .92] };
  const zu2 = (k, o = {}) => { const d = du(k, DA, 180, { arms: HALTB, look: [0, .5] }), p = papa(k, PA, 0, { arms: { L: [.10, .2, 'grip', 0, 'front', undefined, .95], R: FREI }, look: [0, .5], lean: -3 }), [ax, ay] = p.handL, [bx, by] = d.handR; H.imBild(k, MITTE, c => { c.translate(ax + (bx - ax) * .45, ay + (by - ay) * .12); const s = d.ppm / 400; c.scale(s, s); P.draw(c, 'e5_faeustling', { ei: 1, nass: .4, wind: .6, ...o }, k.t); }, { tiefe: -.6 }); };
  H.S(3, 'klasse.n10_e5d', k => { sturm(k, 0, .7, 45); zu2(k); }, { weg: [0, .9, 'lin'] });
  H.S([3, 'Papa'], 'klasse.n11_e5d', k => { sturm(k, 0); du(k, DN, 196, { arms: HALTB, weich: 3 }); papa(k, PA, 0, { arms: { L: [.42, .12, 'grip', 0, 'front', undefined, .8], R: FREI }, look: [0, .5], lean: -5, tilt: -3, hold: { L: { p: 'e5_faeustling', ei: 1, nass: .4, wind: .5, s: 1.0, y: 6, under: false } } }); }, { weg: [0, .9, 'lin'] });
  H.S([3, 'Dreißig'], 'klasse.n2', k => { wolle(k, { trocken: 1 }); finger(k); k.sfx('tick', .06, .4); H.messen(k, 30, { x: 1690, y: 260, hoch: 420 }); }, { weg: .5, cam: NAH, scharf: [.5, 9] });
  H.S([3, 'Überall'], 'klasse.n9', k => { k.sfx('wind', 0, .4); H.windlinien(k); H.schnee(k, { waagrecht: 1, staerke: 1.3, n: 120 }); zu2(k, { wind: 1.8 }); }, { weg: .5 });
  H.S([3, 'Achtundzwanzig'], 'klasse.n11', k => { wolle(k, { trocken: .5, wind: .5, s: 7.6, x: 700, y: 220 }); k.sfx('tick', .06, .4); H.windlinien(k, { n: 5 }); H.messen(k, H.messwert([[0, 30], [.06, 28.4]]), { x: 1600, y: 480, hoch: 560 }); }, { weg: .5, cam: NAH, scharf: [.5, 9] });
  // ===== 4, 5 =====
  H.S(4, 'klasse.n12_e5d', k => { sturm(k, 0, .7, 45); du(k, D12, 180, { arms: { L: [.05, .5, 'grip', 0, 'front', undefined, .5], R: [.18, .93, 'relax'] }, look: [0, -.1], noblink: true, hold: { L: { p: 'e5_faeustling', ei: 1, nass: .3, s: 1, y: 6, under: false } } }); papa(k, P12, 0, { arms: 'down', weich: 3 }); }, { weg: [0, .55, 'lin'], mood: 'ruhig' });
  H.S(5, 'klasse.n11', k => { sturm(k, .1, .6, 40); du(k, DN, 196, { arms: 'down', weich: 3 }); papa(k, PA, 0, { arms: { L: [.42, .12, 'open', 0, 'front', undefined, .8], R: [.18, .93, 'relax'] }, look: [[0, 0, .1], [.5, -.3, .75]], kopf: [[0, 0], [.6, -14]], noblink: true }); }, { weg: .5, cam: [900, 500, 1.16] });
  // ===== 6  Das Laken =====
  const TUCH = [1.8, 2.15, .80];
  H.S(6, 'klasse.n6', k => { sturm(k, .1, .6, 40); k.prop('e5_laken', { welt: TUCH, art: 'schnee', schatten: 0, s: 1.1 }); }, { weg: [0, .7, 'lin'] });
  H.S([6, 'guckt'], 'klasse.n6', k => { H.schnee(k, { waagrecht: 1, staerke: .5, n: 30 }); k.prop('e5_laken', { welt: TUCH, art: 'schnee', schatten: 0, s: 1.1 }); }, { weg: .5, cam: [900, 560, 2.1] });
  // DU steht hinter dem Tisch, greift zwei Ecken und zieht das Laken nach oben aus dem Schnee; der Schnee rutscht ab
  const zieh = (k, t0, t1) => { const u = u01(k.t, t0, t1), h = v => [.56, v, 'grip', 0, 'front', undefined, .72], L = [[0, h(.40)], [t0, h(-.22)]], W = {}, d = du(k, [2.28, 2.95], -133, { zahl: false, arms: L.map(([t, a]) => [t, { L: a, R: a }]), look: [0, .7], noblink: true, front: (c, i) => { W.L = i.aL; W.R = i.aR; } });
    H.mitLicht(k, .7, () => H.imBild(k, TUCH, (c, p) => { const m = p.ppm / 400, [a, b] = [d.handL, d.handR].sort((x, y) => x[0] - y[0]), X = p.x, Y = p.y, hu = Math.max(0, u - .1), P1 = [a[0] - 16 * m, a[1] - 4 * m], P2 = [b[0] + 16 * m, b[1] - 4 * m], w = Math.sin(k.t * 7) * 6 * m * u, mx = (P1[0] + P2[0]) / 2;
      const tuch = smooth([P1, [mx, (P1[1] + P2[1]) / 2 + 16 * m], P2, [P2[0] + 26 * m + w, (P2[1] + Y) / 2], [X + 150 * m, Y + 20 * m], [X, Y + 34 * m], [X - 150 * m, Y + 20 * m], [P1[0] - 26 * m + w, (P1[1] + Y) / 2]]);
      shape(c, tuch, LAK, { lw: 8 * m, shW: 24 * m }); c.save(); c.beginPath(); tuch(c); c.clip(); for (const v of [-.3, .02, .34]) line(c, [[mx + v * (P2[0] - P1[0]), P1[1]], [X + v * 230 * m, Y + 20 * m]], 9 * m, 'rgba(110,115,160,.2)'); c.translate(X + 4 * m, Y - 20 * m - hu * 62 * m); c.scale(.8 * m, .8 * m); c.rotate(.1); P.draw(c, 'e5_abdruck', {}, 0); c.restore();
      const berg = smooth([[X - 230 * m, Y + 16 * m], [X - 170 * m, Y - 24 * m], [X - 96 * m, Y - 34 * m], [X - 20 * m, Y - (18 - 10 * u) * m], [X + 70 * m, Y - (12 - 8 * u) * m], [X + 140 * m, Y - 28 * m], [X + 226 * m, Y + 14 * m], [X + 150 * m, Y + 32 * m], [X - 150 * m, Y + 32 * m]]); shape(c, berg, '#dfe4ff', { lw: 7 * m, shW: 14 * m });
      for (let i = 0; i < 9; i++) { const v = clamp((k.t - t0 - .12 - i * .05) / .5, 0, 1); if (v <= 0 || v >= 1) continue; const x = mx + (i / 8 - .5) * 260 * m, y = P1[1] + 30 * m + (Y - P1[1] - 30 * m) * v * v; shape(c, ell(x, y, (9 + i % 3 * 4) * m, (7 + i % 2 * 3) * m), '#dfe4ff', { lw: 5 * m, shW: 4 * m }); }
      for (const [w, x] of [[W.L, d.handL], [W.R, d.handR]]) { const s = d.s, hx = x[0] + Math.cos(w.ang) * 16 * s, hy = x[1] + Math.sin(w.ang) * 16 * s; R.hand(c, 'grip', hx, hy, w.ang, w.d, s * d.B.aw / 54 * 1.04, H.glut(66).haut); H.txr(c, '66', hx + Math.cos(w.ang) * 9 * s, hy + Math.sin(w.ang) * 9 * s, 42 * s, '#fff3c0', '#7a3a1c', .17); } }, { tiefe: -.3 })); return d; };
  H.S([6, 'Das'], 'klasse.n6', k => { k.sfx('snow', .1, .5); k.sfx('flap', .45, .4); H.schnee(k, { waagrecht: 1, staerke: .5, n: 30 }); zieh(k, .12, .75); }, { weg: .8 });
  H.S([6, 'Du'], 'klasse.n12_e5d', k => { sturm(k, 0, .7, 45); const f = u01(k.t, .3, .8), d = du(k, D12, 200, { arms: [[0, { L: [.12, .06, 'grip', 0, 'front', undefined, .3], R: [.12, .06, 'grip', 0, 'front', undefined, .3] }], [.85, 'down']], look: [0, .6] }); H.faeustling(k, { an: d, ei: 1, nass: .2, schnur: 30 + 62 * f }); papa(k, P12, 0, { arms: 'down', weich: 3 }); }, { weg: [.3, 1, 'lin'] });
  H.S([6, 'nimmst'], 'klasse.n9', k => { k.sfx('flap', .15, .35); sturm(k, 0, .7, 45); papa(k, PA, 0, { arms: 'down', look: [0, .3] }); du(k, DA, 215, { zahl: false, arms: ECKEN, front: haelt, look: [0, .7] }); }, { weg: .5, cam: [975, 560, 1.4], scharf: [4.4, 4] });
  // ===== 7  Papas Pose =====
  H.S(7, 'klasse.n12', k => { H.schnee(k, { waagrecht: 1, staerke: .6, n: 35 }); du(k, [.75, .62], 201, { zahl: false, tilt: 6, look: [0, .7], arms: ECKEN, front: haelt, noblink: true }); papa(k, P12, -10, { arms: 'down', weich: 3 }); }, { weg: .5, cam: zug(1060, 580, 1.12) });
  // ===== 8, 9  Vier Ecken, vier Schritte =====
  const vier = (k, zeiten, o = {}) => { const p = H.mitLicht(k, .5, () => H.falten(k, zeiten, { mitte: MITTE, bis: 1, wertPapa: 8, wertDu: 66, ...o, papa: { n: 'papast', zahl: true, hell: 0, ...o.papa }, du: { n: 'du13', zahl: true, emo: 'deadpan', ...o.du } })); H.faeustling(k, { an: p.b, ei: 1, nass: .1 });
    if (o.nah) for (const [r, w, dir] of [[p.a, 8, 1], [p.b, 66, -1]]) if (w === 8 || o.nah > 1) H.mitLicht(k, .8, () => H.zahl(k, r, w, r.nah, { dx: dir * 24 * r.s, dy: 0, px: 40 * r.s })); // in den nahen Bildern stehen die Zahlen auch auf den Haenden am Laken
    return p; };
  H.S(8, 'klasse.n9', k => { k.sfx('flap', .1, .3); sturm(k, .15, .8, 60); vier(k, [], { start: 3.6, wind: .15 }); }, { weg: .5, cam: zug(960, 520) });
  H.S([8, 'Für'], 'klasse.n9', k => { vierHaende(k); }, { weg: .5, cam: NAH, scharf: [.5, 9] });
  H.S(9, 'klasse.n9', k => { sturm(k, .12, .7, 50); vier(k, [k.w('Vier') + .08, k.w('Drei') + .06, k.w('Zwei') + .06], { start: 3.7 }); }, { weg: .5 });
  H.S([9, 'Vor'], 'klasse.n10_e5d', k => { sturm(k, 0, .6, 35); vier(k, [undefined, undefined, undefined, k.w('letzten') + .1], { start: 1.8, nah: 2, papa: { arms: H.HALT(.36, .3) }, du: { arms: H.HALT(.36, .3) } }); }, { weg: [0, .8, 'lin'] });
  H.S([9, 'Nur'], 'klasse.n10', k => { const g = k.w('Grillzange') - .1; H.schnee(k, { waagrecht: 1, staerke: .5, n: 25 }); papa(k, PA, 0, { arms: [[0, 'down'], [g - .3, { L: [.22, .74, 'open', 0, 'front', undefined, .1], R: [.18, .93, 'relax'] }], [g + .35, { L: [.12, .80, 'grip', 0, 'front', undefined, .05], R: [.18, .93, 'relax'] }]], look: [0, .8], noblink: true }); }, { weg: .5, cam: [640, 800, 2.1] });
  // ===== 10 bis 14 =====
  const reden = (k, wer, o = {}) => { const a = wer === 'papa' ? {} : { weich: 3 }, b = wer === 'papa' ? { weich: 3 } : {}; H.schnee(k, { waagrecht: 1, staerke: .5, n: 30 }); return vier(k, [], { start: o.start || 1.1, nah: wer === 'du' ? 2 : 1, ...(o.mitte ? { mitte: o.mitte, achse: o.achse } : {}), papa: { look: [0, 0], arms: wer === 'du' ? { L: H.HALT(.42, .3).L, R: H.HALT(.95, .3).R } : H.HALT(.36, .3), ...a, ...o.papa }, du: { look: [0, 0], arms: H.HALT(.36, .3), ...b, ...o.du } }); };
  H.S(10, 'klasse.n11_e5d', k => { k.sfx('wind', 0, .08); reden(k, 'papa', M11); }, { weg: [0, .6, 'lin'] });
  H.S(11, 'klasse.n12', k => { reden(k, 'du', { ...M12, du: { noblink: true } }); }, { weg: .5, cam: zug(960, 520), mood: 'keine' });
  H.S(12, 'klasse.n10', k => { wolle(k, { schnur: 90, schnurB: 24, nass: .1, wind: .25, s: 5.6, x: 760, y: 330 }); k.sfx('tick', .06, .35); H.messen(k, H.messwert([[0, 28.4], [.06, 28.1]]), { x: 1600, y: 480, hoch: 560 }); }, { weg: .5, cam: NAH, scharf: [.5, 9] });
  H.S(13, 'klasse.n11', k => { reden(k, 'papa', { ...M11, papa: { look: [0, .8] }, du: { look: [0, .8] } }); }, { weg: .5, cam: [900, 500, 1.18] });
  H.S(14, 'klasse.n12_e5d', k => { reden(k, 'du', { ...M12, papa: { look: [0, .8] }, du: { look: [0, .8], noblink: true } }); }, { weg: [0, .36, 'lin'], cam: [1040, 520, 1.18] });
  // ===== 15  Der Schritt. Sie stehen Brust an Brust, beide leuchten noch: Haut beruehrt noch keine Haut =====
  H.S(15, 'klasse.n9', k => { const ein = k.w('Schritt') + .12, h = D.haltung(ein), nach = v => [[0, 0], [ein - .1, 0], [ein + .35, v]];
    H.mitLicht(k, .5, () => H.falten(k, [undefined, undefined, undefined, .02, ein], { start: 1.1, mitte: MITTE, zu: .9, papa: { n: 'papast', zahl: true, hell: 0, ...h.papa, arms: [[0, H.HALT(.36, .3)], [ein - .1, D.ARM]], tilt: 3, kopf: nach(-12), wert: 8, noblink: true }, du: { n: 'du13', zahl: true, front: beutelVorn, ...h.du, arms: [[0, H.HALT(.36, .3)], [ein - .1, { L: [.0, .5, 'relax', 0, 'front', undefined, .12], R: [.08, .3, 'open', 0, 'front', undefined, .98] }]], tilt: -3, kopf: 0, crouch: nach(.08), wert: 66, noblink: true, emo: 'deadpan' } })); }, { weg: .5 });
  // ===== 16  Haut an Haut. Orange und Blau gehen gemeinsam aus =====
  H.S(16, 'klasse.n10_e5d', k => { const b = .55, w = v => [[0, v], [b, 37, .6]], g = u01(k.t, b, b + .6), kf2 = (x, y) => [[0, x], [.1, x], [b, y]]; // erst legen sich die Gesichter aneinander, dann erst geht beides aus
    H.mitLicht(k, .45 + .15 * g, () => H.umarmung(k, { n: 'papast', zahl: true, hell: 0, noblink: true, wert: w(8), arms: ARMT, lean: 0, tilt: kf2(3, 4), kopf: kf2(-20, -70), emo: [[0, 'neutral'], [b, 'calm']] }, { n: 'du13', zahl: true, noblink: true, front: beutelVorn, wert: w(66), hell: .75 * (1 - g), tilt: kf2(-3, -12), kopf: kf2(0, 20), crouch: kf2(.08, .45), lean: -3, emo: [[0, 'deadpan'], [b, 'calm']] }, [[0, .53], [.1, .53], [b, 1]], { zu: .72, mitte: MITTE, laken: 1, abdruck: 1 })); warm(k, .16 * g); }, { weg: [0, .55, 'lin'] });
  H.S([16, 'zwischen'], 'klasse.n10', k => { zelt(k); }, { weg: .5, cam: [[0, 960, 540, 1], [2, 900, 560, 1.07, 'lin']] });
  H.S([16, 'Einunddreißig'], 'klasse.n10', k => { const s7 = k.w('Siebenunddreißig'); zelt(k, 1.3); k.sfx('tick', .06, .2); k.sfx('ding', s7, .3); H.messen(k, H.messwert([[0, 28.1], [.06, 31], [s7, 37]]), { x: 1600, y: 480, hoch: 560 }); }, { weg: .5 });
  H.S([16, 'Und', 2], 'klasse.n9', k => { H.schnee(k, { waagrecht: 1, staerke: .5, n: 40 }); arm(k); warm(k); }, { weg: .5, mood: 'gross', cam: zug(900, 560, 1.1) });
  // ===== 17 =====
  H.S(17, 'klasse.n12_e5d', k => { ruecken(k, { du: { emo: 'surprised' } }); warm(k, .22); }, { weg: [0, .9, 'lin'] });
  H.S([17, 'Sogar'], 'klasse.n11_e5d', k => { arm(k); warm(k); }, { weg: [.4, .9, 'lin'] });
  H.S([17, 'Das'], 'klasse.n12n_e5d', k => { ruecken(k, { du: { emo: 'calm' } }); warm(k, .22); }, { weg: [0, .6, 'lin'] });
  // ===== 18, 19 =====
  H.S(18, 'klasse.n11n_e5d', k => { rueckenDu(k, { auf: k.w('offen') }); warm(k, .22); }, { weg: [0, .9, 'lin'] });
  H.S([18, 'Du'], 'klasse.n12_e5d', k => { const p = k.w('Punkt'); ruecken(k, { du: { emo: 'calm', noblink: true }, tipp: p }); warm(k, .22); k.sfx('plopp', p, .2); }, { weg: .5, cam: [900, 580, 1.13] });
  H.S(19, 'klasse.n10n_e5d', k => { arm(k); warm(k); }, { weg: .5 });
};
