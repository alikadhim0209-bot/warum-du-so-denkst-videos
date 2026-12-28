// 21 wurstbude (Teil C). 300 Koepfe drehen sich zugleich zu einem Mann, der gerade in sein Broetchen gebissen hat. Danach ist es still, bis auf sein Kauen.
// ANSCHLUSS an 19: alle Gesichter weiss angeleuchtet (das Papabild steht hinter der Kamera auf dem Dach), Maedchen (1.3, -3.6) mit Haenden auf den Knien, DU auf dem Hocker (0, 1.7, 1), JULE (-1.2, 1.3, 1), Mikro in L.
// ANSCHLUSS fuer 22: PAPA (-7.7, -7.4), Schirm .98 (von vorn, wie 22), Lider gesenkt (papa_still), Broetchen fest_brot mit biss 1 in hold.L vor der Brust, anderer Arm haengt. BAER 3 m ohne Schnur ueber dem Mais. Hocker leer (24, 25).
module.exports = (S, X) => {
  const H = require('./_h')(X), FE = require('./_fest')(X, H), { P, rnd, clamp } = X, { gl, mix } = H, { BUILDS, unitsTall } = require('../../engine/rig.js'), C = require('../cast.js');
  const FA = (n, amb = [1, .94, .86]) => ({ fahrt: 'festplatz_' + n, amb }), KALT = [.95, .95, .96], PA = [-7.7, -7.4], BUDE = [-7.7, -7.4], KI = [1.3, -3.6], TIEF = .98;
  const sitz = n => { const B = { ...BUILDS[C[n].build || 'teen'], ...(C[n].dims || {}) }; return .46 * unitsTall(B) / (C[n].h || B.h); }, KIND = (x, y, p) => p.nr === 1 && p.seite === 1 && p.i === 0;
  const KNIE = [-.02, .62, 'relax', 0, 'front', undefined, .55], KNIEE = { L: KNIE, R: KNIE }, LOCKER = [.22, .92, 'relax'], BROT = [.16, .36, 'grip', 0, 'front', undefined, .62], HAELT = { L: BROT, R: LOCKER };

  // ---------- Figuren ----------
  // zeigt 0..1: der kurze Kinderarm streckt sich nach oben, Finger zum Bild (wie in 17)
  const kind = (k, u, o = {}) => { const v = clamp(u, 0, 1.08), B = BUILDS.toddler, l = 1 + 1.5 * v; return H.A(k, 'maedchen', KI, { blick: 90, sp: { ...FE.STIEFEL, dims: { ...B, arm: [B.arm[0] * l, B.arm[1] * l] } }, legs: 'sitzbank', seat: sitz('maedchen'), schlag: 0, kipp: .2, tiefe: -.3, beine: { L: { vor: .4, aus: 1.05 }, R: { vor: .46, aus: 1.1 } }, emo: 'curious',
    arms: { L: [-.02 / l, .92 / l, 'relax', 0, 'front', undefined, .5 / l], R: [mix(.05, .62, v), mix(.62, -.72, v), v > .2 ? 'point' : 'relax', 0, v > .3 ? 'mid' : 'front', undefined, mix(.5, .1, v)] }, ...o }); };
  X.EMO.papa_still = { eyes: 'closed', brow: [0, 0], mouth: 'flat' }; // wie in 22: Lider gesenkt, Mund gerade
  const papa = (k, o = {}) => { const { kipp = 0, biss = 1, ...r } = o; return H.papa(k, { welt: PA, blick: 20, tief: TIEF, hold: { L: { p: 'fest_brot', biss, kipp: H.wert(k, kipp) } }, arms: HAELT, pitch: .7, look: [0, 1], emo: 'papa_still', ...r }); };
  const baer = (k, a, o = {}) => H.denk(k, a, { p: 'denkbaer', farbe: '214,230,255', ...o, mal: (c, w, h) => { const q = X.Look.amb; X.Look.amb = null; try { c.translate(0, h / 2); c.scale(h / 1000, h / 1000); P.draw(c, 'denkbaer', {}, k.t); } finally { X.Look.amb = q; } } });
  // alle schauen schon zur Bude (nach der grossen Drehung)
  const gedreht = (k, o = {}) => FE.menge(k, { wende: { t: -3, ziel: BUDE }, emo: p => p.q > .6 ? 'curious' : p.q2 > .5 ? 'neutral' : 'surprised', ...o });
  const still = (k, v = .45) => k.sfx('r_grillen', 0, v, { dauer: k.d });

  // ===== Z1 =====
  // 1 Koerper: Maedchen lehnt sich vor, dreht sich dann auf der Bank halb um · Haende: Finger zeigt nach oben zum Bild, sinkt wieder · Gesicht: leise, sachlich; Augen erst oben, dann ueber die Schulter zur Wurstbude
  //   neu: sie ist die Einzige, die woanders hinsieht · Geraeusche: Grillen, Stoff
  S(1, 'festplatz_b', FA('b_maedchen', KALT), k => { const e = k.le(1); k.weg([.15, .95, 'lin']); k.hand(2); still(k); k.sfx('stoff', .05, .3); k.sfx('stoff', e + .05, .35);
    FE.menge(k, { hoch: 1, ohne: KIND, emo: p => p.q > .5 ? 'surprised' : 'worried' });
    kind(k, k.kf([[0, .1], [.4, 1.05], [.55, 1], [e - .05, 1], [e + .45, 0]]), { look: [[0, 0, -.8], [.45, 0, -.8], [.7, 0, -.1], [e - .1, 0, -.1], [e + .1, .9, 0]], blick: [[e, 90], [e + .6, 132]], kopf: [[e - .05, 0], [e + .45, 48]], lean: [[0, 0], [.4, 3], [e, 3], [e + .5, 0]], pitch: [[0, -.35], [.4, -.35], [.75, 0]], emo: [[0, 'curious'], [e + .1, 'neutral']] });
    FE.weiss(k, .42, { von: [960, -260], r: 1700 }); FE.lichter(k, 16); });

  // ===== Z2 =====
  // 2 Koerper: einen Herzschlag lang nichts, dann drehen sich 300 auf einmal · Haende: bleiben liegen, wo sie sind · Gesicht: Staunen, dann nur noch Hinterkoepfe und Profile · neu: die ganze Wiese schaut in dieselbe Ecke · Geraeusche: ein einziges grosses Stoffrauschen, dann nichts
  S(2, 'festplatz_b', FA('b_saal', KALT), k => { const d = k.w('drehen'); k.weg([.1, .8, 'lin']); k.hand(2.5); still(k, .4); k.sfx('stoff', d, .9); k.sfx('wusch_sanft', d - .05, .6);
    FE.menge(k, { hoch: [[d - .1, 1], [d + .35, 0]], wende: { t: d, ziel: BUDE }, ohne: KIND, emo: p => [[0, p.q > .5 ? 'surprised' : 'worried'], [d + .5, p.q2 > .5 ? 'curious' : 'neutral']] });
    kind(k, 0, { blick: 132, kopf: 48, look: [.6, 0], emo: 'neutral' }); FE.weiss(k, .5, { von: [960, -260], r: 1700 }); FE.lichter(k, 18); });
  // 3 Koerper: Kamera zieht an den gedrehten Koepfen vorbei; Papa steht allein an der Theke und beisst ab · Haende: Broetchen zum Mund, zurueck vor die Brust · Gesicht: Schirm tief, volle Backen · neu: Papa, der als Einziger nichts merkt · Geraeusche: ein Biss, Kauen
  S([2, 'Hinten'], 'festplatz_c', FA('c_wurst'), k => { k.weg([0, .97, 'lin']); k.hand(3); still(k, .4); k.sfx('munch', 1.1, .6, { dauer: k.d - 1.1 });
    papa(k, { biss: k.t > 1.05 ? 1 : 0, arms: [[0, HAELT], [.55, { L: [-.02, -.12, 'grip', 0, 'front', undefined, .55], R: LOCKER }], [1.15, HAELT]], squash: k.t > 1.2 ? .012 * Math.sin(k.t * 13) : 0 }); gedreht(k, { ohne: (x, y, p) => p.nr === 3 && p.seite === 0 && p.i < 2 }); /* erst Papa: alle sitzen zwischen ihm und der Kamera; zwei Plaetze frei, damit man ihn sieht */ FE.weiss(k, .14, { von: [2100, -100], r: 1500 }); FE.lichter(k, 24); });
  // 4 Koerper: Papa kaut, langsamer, hoert auf; Schultern gehen ein Stueck hoch · Haende: Broetchen vor der Brust, sinkt einen Finger breit · Gesicht: Schirm im Gesicht, Pflaster, Backe noch voll; Kopf bleibt unten · neu: er merkt die Stille · Geraeusche: Kauen, drei langsame Bissen, Stille, Schlucken
  S([2, 'Schirm'], 'festplatz_c', FA('c_papa'), k => { const f = [.25, .62, 1.1, 1.75]; k.weg([.1, 1, 'lin']); k.hand(1.6); still(k, .35); k.sfx('munch', 0, .5, { dauer: 1.1 }); k.sfx('schlucken', 2.25, .45);
    papa(k, { blick: 15, laute: [[0, 'e', .8], [.12, 'zu'], ...f.flatMap((t, i) => [[t, 'e', .8 - .1 * i], [t + .16 + .05 * i, 'zu']]), [9, 'zu']], squash: [[1.7, 0], [2.1, -.02]], kipp: [[1.7, 0], [2.2, 8]], tilt: [[1.8, 0], [2.3, 5]] }); FE.weiss(k, .12, { von: [2100, -100], r: 1500 }); FE.lichter(k, 18); });

  // ===== Z3 =====
  // 5 Koerper: Papa zieht die Schultern hoch, dreht den Kopf ein Stueck, das Kinn bleibt unten · Haende: Broetchen kippt fragend · Gesicht: er fragt die Schuhe der Leute · Geraeusche: nur Grillen
  S(3, 'festplatz_c', FA('c_papanah'), k => { k.weg([0, 1, 'lin']); k.hand(1.6); still(k, .35);
    papa(k, { blick: 18, kopf: [[0, 0], [.5, 12]], squash: [[0, -.02], [.35, -.03], [1, 0]], tilt: [[0, 5], [.5, -5]], kipp: [[0, 8], [.4, -14]] }); FE.weiss(k, .12, { von: [2100, -100], r: 1500 }); FE.lichter(k, 14); });

  // ===== Z4 =====
  // 6 Koerper: DU schnellt vom Hocker, rennt quer ueber die Buehne, springt einen Meter tief ins Gras · Haende: rudern · Gesicht: Panik, nie nach oben · neu: der Baer ploppt auf, waechst und schwebt eine Armlaenge hinterher; Jule greift ins Leere; der Hocker bleibt stehen · Geraeusche: Plopp, Holzschritte, Sprung, Landung im Gras
  S(4, 'festplatz_a', { ...FA('a_seite'), lead: .82 }, k => { const auf = .22, ab = 1.05, sp = k.sprung(ab, [4.85, 3.7, 1], [6.05, 4.3, 0], .07), w = [[0, [0, 1.7, 1]], [auf, [0, 1.7, 1]], [auf + .14, [.4, 1.75, 1], 'lin'], [ab - .15, [4.2, 3.4, 1], 'lin'], [ab, [4.85, 3.7, 1], 'lin'], ...sp.welt.slice(1), [sp.t1 + .12, [6.05, 4.3, 0], 'lin'], [sp.t1 + .34, [6.05, 5.2, 0], 'lin']]; k.weg([0, 1, 'lin']); k.hand(4); still(k, .4);
    k.sfx('plopp', .12, .6); k.sfx('stoff', auf - .1, .5); k.sfx('schritte_holz', auf + .1, .8, { dauer: ab - auf - .1 }); k.sfx('sprung', ab, .5); k.sfx('landung', sp.t1, .7); k.shake(sp.t1, .2, 4);
    H.A(k, 'jule', [-1.2, 1.3, 1], { blick: [[.2, -50], [.7, 5]], hold: { L: 'fest_mikro' }, emo: [[0, 'worried'], [.3, 'shocked']], arms: [[0, { L: [.3, .55, 'grip', 0, 'front', undefined, .4], R: LOCKER }], [.5, { L: [.3, .55, 'grip', 0, 'front', undefined, .4], R: [.95, .05, 'open'] }]], lean: [[.4, 0], [.8, 7]] });
    FE.baer(k, { welt: [[0, [0, 1.75, 1]], [auf + .15, [0, 1.75, 1]], [ab + .3, [3.6, 3.2, 1]], [k.d, [5.6, 5.2, .3]]], heb: [[0, 1.45], [ab, 1.5], [k.d, 1.75]], h: [[.1, 0], [.26, 1.75], [.4, 1.5], [.52, 1.6], [ab, 1.9], [k.d, 2.4]], kipp: [[.4, 0], [ab, -9], [k.d, 4]] });
    H.A(k, 'du', w, { blick: [[0, -90], [auf - .05, -90], [auf + .2, 24], [ab + .1, 32], [sp.t1 + .2, 70]], seat: sitz('du'), kipp: .2, emo: 'shocked', legs: [[0, 'sitzbank'], [auf, 'run'], [ab, 'jump'], [sp.t1 - .1, 'landen'], [sp.t1 + .12, 'run']], arms: [[0, KNIEE], [auf - .05, 'run'], [ab, { L: [.8, -.15, 'open'], R: [.8, -.05, 'open'] }], [sp.t1 + .06, 'run']], lean: [[.1, 0], [auf, 14]] });
    FE.lichter(k, 26, { hoch: 900 }); });
  // 7 Koerper: DU verschwindet zwischen den Halmen, dann steigt die Kamera ueber das Feld · Haende: schieben Halme weg · Gesicht: nur noch der Ruecken · neu: DU ist weg, aber der Baer treibt freundlich winkend ueber dem Mais davon, wie ein Ballon ohne Schnur: Jeder sieht, wo DU ist · Geraeusche: Mais bricht, Rascheln wird leiser, Grillen
  S([4, 'Mais'], 'festplatz_a', { ...FA('a_flucht'), off: .55 }, k => { k.weg([[0, .05], [.7, .3], [k.d, 1, 'sanft']]); k.hand(3); still(k, .5); k.sfx('schritte_gras', 0, .5, { dauer: .6 }); k.sfx('mais_brechen', .5, .8); k.sfx('mais_rascheln', .8, .5);
    FE.baer(k, { welt: [[0, 5.8, 7.2], [.8, 6.2, 9.4, 'lin'], [k.d, 5.4, 13.8, 'aus']], h: [[0, 2.5], [.5, 2.6], [k.d, 3]], heb: [[0, 1.8], [.8, 2.5], [k.d, 3.2]], kipp: 5 * Math.sin(k.t * 2.2) });
    if (k.t < 1.7) H.A(k, 'du', [[0, 6.0, 5.0], [.6, 6.3, 7.7, 'lin'], [1.7, 6.5, 12.2, 'lin']], { alpha: [[1.15, 1], [1.6, 0]], blick: 85, emo: 'shocked', legs: 'run', arms: 'run', lean: 10 }); FE.lichter(k, 26, { hoch: 900 }); });
};
