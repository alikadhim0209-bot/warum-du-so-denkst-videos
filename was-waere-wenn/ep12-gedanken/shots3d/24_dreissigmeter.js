// 24 dreissigmeter (Teil C). Der groesste Moment vor dem Schluss: Der Baer wird 30 m hoch, alles taghell, das Dorf jubelt aus dem falschen Grund. Laut, bis Jule den leeren Hocker sieht. Dann ganz still.
// ANSCHLUSS an 23: DU sitzt links im Mais, Faeuste an den Schlaefen, Licht von oben weiss. Zaehler 45 -> 41, nur Kabine und Feld. 25 beginnt mit 40.
// ANSCHLUSS fuer 25: alle stehen und sehen zum Baeren FELD (44, 40), h 30. MAMA steht am Gang (-1.35, -3.5), JULE vor der Buehne (-1.2, -1.5), Mikro fest_mikro in L, haengt unten. BECKER (-2.9, -3.0). Maedchen (1.3, -3.6) sitzt als Einzige und prueft. Hocker (0, 1.7, 1) leer.
module.exports = (S, X) => {
  const H = require('./_h')(X), FE = require('./_fest')(X, H), { P, shape, line, ell, smooth, rnd, clamp } = X, { gl, mix } = H, { createCanvas, Image } = require('@napi-rs/canvas'), fs = require('fs'), path = require('path'), { BUILDS, unitsTall } = require('../../engine/rig.js'), C = require('../cast.js');
  const FA = n => ({ fahrt: 'festplatz_' + n, amb: [.99, 1, 1.03] }), KALT = { amb: [.88, .92, 1] }, FELD = [44, 40], JO = [-1.2, -1.5], KI = [1.3, -3.6], MA = [-1.35, -3.5], BE = [-2.9, -3.0];
  const KNIE = [-.02, .62, 'relax', 0, 'front', undefined, .55], KNIEE = { L: KNIE, R: KNIE }, LOCKER = [.22, .92, 'relax'], TIEF = { L: [.26, .84, 'grip', 0, 'front', undefined, .2], R: LOCKER };
  const sitz = n => { const B = { ...BUILDS[C[n].build || 'teen'], ...(C[n].dims || {}) }; return .46 * unitsTall(B) / (C[n].h || B.h); };
  const ze = k => H.meter(k, 45 - 4 * clamp((k.T - 367.61) / 14.1)), feld = (x, y) => Math.atan2(FELD[1] - y, FELD[0] - x) * 180 / Math.PI;

  // ---------- Fest ----------
  const frei = (x, y, p) => p.nr === 1 && (p.seite === 1 && p.i === 0 || p.seite === 0 && p.i === 8); // Maedchen und Mama haben eigene Plaetze
  const FROH = p => p.q > .55 ? 'laugh' : p.q2 > .5 ? 'joy' : p.q3 > .6 ? 'star' : 'happy';
  // Jubel mit den Fuessen am Boden: strecken und stauchen statt huepfen. ab(p) = Zeit, zu der die Person aufspringt
  const jubelt = (k, ab) => (p, t) => { const s = ab ? ab(p) : -9, u = gl(t, s, s + .3), w = t * (8 + 3 * p.q) + p.q2 * 6, A = p.q > .7 ? 'up' : p.q > .4 ? 'cheer' : p.q > .26 ? 'clap' : p.q > .13 ? { L: LOCKER, R: [.62, -.8, 'point'] } : 'mouth';
    return { squash: ab && t < s ? .05 * gl(t, s - .22, s) : -.06 * (gl(t, s, s + .15) - gl(t, s + .15, s + .4)) + .03 * u * Math.sin(w), lean: (p.q3 - .5) * 9 + 2.5 * u * Math.sin(t * (2 + p.q) + p.q2 * 6), ...(ab ? { legs: [[0, 'sitzbank'], [Math.max(.01, s), 'stand']], arms: [[0, KNIEE], [Math.max(.02, s + .04), A]], emo: [[0, p.q3 > .5 ? 'neutral' : 'worried'], [s - .25, 'surprised'], [s + .1, FROH(p)]] } : { legs: 'stand', arms: A, emo: FROH(p) }) }; };
  const menge = (k, o = {}) => FE.menge(k, { schau: FELD, hoch: .8, ohne: frei, ...o });
  const jule = (k, o = {}) => H.A(k, 'jule', JO, { schlag: 0, blick: feld(...JO), hold: { L: 'fest_mikro' }, arms: TIEF, emo: 'surprised', pitch: -.35, look: [0, -.6], ...o });
  const mama = (k, o = {}) => H.A(k, 'mama', MA, { schlag: 0, blick: feld(...MA), arms: 'clap', emo: 'joy', pitch: -.4, look: [0, -.6], ...o });
  const kind = (k, o = {}) => H.A(k, 'maedchen', KI, { schlag: 0, blick: feld(...KI), sp: FE.STIEFEL, legs: 'sitzbank', seat: sitz('maedchen'), kipp: .2, tiefe: -.3, beine: { L: { vor: .4, aus: 1.05 }, R: { vor: .46, aus: 1.1 } }, arms: KNIEE, emo: 'curious', pitch: -.5, look: [0, -.8], ...o });
  const hell = (k, a, von, r = 2100) => FE.weiss(k, a, { von, r });
  const staub = (k, n = 30) => k.draw(c => { for (let i = 0; i < n; i++) { const t = k.wt * (.25 + .3 * rnd(i)) + rnd(i + 5) * 60, x = (rnd(i + 11) * 2100 + 50 * Math.sin(t + i)) - 90, y = 1100 - ((rnd(i + 21) * 1200 + k.wt * (14 + 22 * rnd(i + 2))) % 1200); c.fillStyle = `rgba(236,244,255,${.2 + .35 * Math.abs(Math.sin(t * 2 + i))})`; c.beginPath(); c.arc(x, y, 1.8 + 3 * rnd(i + 31), 0, 7); c.fill(); } });

  // ---------- Hahn: Ursprung Fuesse, 100 = Koerperlaenge, schaut nach rechts ----------
  // wach 0..1 (Kopf aus dem Gefieder), kraeh 0..1 (Hals lang, Schnabel auf), t fuer Fluegel und Schwanz
  const hahn = (c, t, wach, kraeh, f = '#b5532c') => { const L = { lw: 5, shW: 9 }, z = Math.sin(t * 34) * kraeh;
    for (const [i, q] of [['#1f6b5c', 0], ['#2a4f8f', 1], ['#1f6b5c', 2], ['#8a2f4a', 3]].map(e => [e[1], e[0]])) { const a = -.16 * i - .12 * kraeh + .03 * Math.sin(t * 3 + i); c.save(); c.translate(-34, -62); c.rotate(a + .5); shape(c, smooth([[0, 12], [-34, -14], [-78, -20], [-102, 14], [-92, 24], [-70, 6], [-40, 8], [-6, 26]]), q, L); c.restore(); }
    for (const x of [-6, 14]) { line(c, [[x, -26], [x + 2, 0]], 9); line(c, [[x, -26], [x + 2, 0]], 5, '#f2a92c'); line(c, [[x - 8, 2], [x + 2, -2], [x + 16, 2]], 8); line(c, [[x - 8, 2], [x + 2, -2], [x + 16, 2]], 4.5, '#f2a92c'); }
    shape(c, smooth([[-48, -72], [-40, -34], [-4, -16], [34, -28], [46, -62], [34, -92], [0, -78]]), f, { lw: 5, shW: 16 });
    c.save(); c.translate(-6, -62); c.rotate(-.5 * kraeh + .16 * z); shape(c, smooth([[18, -14], [-14, -12], [-44, 4], [-30, 14], [-14, 14], [2, 22], [20, 10]]), '#8a3a20', L); line(c, [[-26, 6], [-6, 4]], 3.5); line(c, [[-14, 13], [4, 11]], 3.5); c.restore();
    c.save(); c.translate(26, -72); c.rotate(mix(.62, 0, wach) - .30 * kraeh); const h = mix(-30, -56, wach) - 12 * kraeh; // Hals
    shape(c, smooth([[-20, 14], [-15, h * .5], [-15, h], [15, h], [17, h * .4], [22, 6], [8, 20], [0, 10], [-10, 20]]), '#e8a33a', L);
    c.save(); c.translate(1, h - 6); c.rotate(-.34 * kraeh); shape(c, smooth([[-14, -14], [-19, -31], [-9, -26], [-4, -40], [4, -27], [14, -37], [15, -14]]), '#e0322e', L); shape(c, ell(0, 0, 21, 20), '#e8a33a', L);
    shape(c, smooth([[15, -10], [42, -3 - 7 * kraeh], [16, 2]]), '#ffd23e', { lw: 4.5, shW: 3 }); if (kraeh > .05) shape(c, smooth([[15, 1], [34, 4 + 12 * kraeh], [14, 10]]), '#ffc02e', { lw: 4.5, shW: 3 }); shape(c, smooth([[8, 10], [20, 12], [17, 32], [9, 30]]), '#e0322e', { lw: 4.5, shW: 4 });
    if (wach < .4) line(c, [[1, -5], [7, -2], [13, -5]], 4); else { shape(c, ell(6, -6, 8, 8.5 * Math.min(1, (wach - .4) * 3)), '#ffffff', { lw: 3.5, sh: false }); shape(c, ell(8, -6, 3.4, 4), '#1c0f3a', { lw: 0, sh: false }); }
    c.restore(); c.restore(); };

  // ===== Z1 =====
  let PLATTE = null; const platte = () => { if (!PLATTE) { PLATTE = new Image(); PLATTE.src = fs.readFileSync(path.join(__dirname, '../../build/plates/maisnacht_b.jpg')); } return PLATTE; };
  let MASCH = null; const maschine = () => { if (MASCH) return MASCH; const [x, y, w, h] = [894, 676, 82, 46], s = 2, m = createCanvas(w * s, h * s), g = m.getContext('2d'); g.drawImage(platte(), (x + 96), (y + 54), w, h, 0, 0, w * s, h * s); g.globalCompositeOperation = 'destination-in'; for (const [a, b, e, f] of [[0, 0, 12 * s, 0], [w * s, 0, (w - 8) * s, 0], [0, 0, 0, 7 * s], [0, h * s, 0, (h - 7) * s]]) { const l = g.createLinearGradient(a, b, e, f); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, w * s, h * s); } return MASCH = { m, x, y, w, h }; };
  // 1 Koerper: der Baer steht im Mais, winkt, legt den Finger vor den Mund und waechst in drei Stufen mit Nachfedern · Gesicht: freundlich wie immer
  //   neu: 10, 20, 30 m, jede Stufe schiebt die Kamera zurueck; die Nacht wird zum Tag, das Dorf bekommt Farbe; die Maschine kriecht weiter · Geraeusche: Leuchten dreimal, jedes groesser, Beben, Grillen
  S(1, 'maisnacht_b', k => { const z = ['Zehn', 'Zwanzig', 'Dreißig'].map(w => k.w(w)), stufe = (a, b, t) => [[t - .12, a], [t + .28, b * 1.09], [t + .5, b * .965], [t + .72, b]];
    const hm = k.kf([[0, 5], [.55, 5.4], ...stufe(5.4, 10, z[0]), ...stufe(10, 20, z[1]), ...stufe(20, 30, z[2])]), u = k.kf([[0, .12], [z[0], .16], [z[0] + .4, .34], [z[1], .34], [z[1] + .4, .62], [z[2], .62], [z[2] + .5, 1]]);
    k.cam([[0, 720, 690, 1.85], [z[0], 720, 688, 1.8], [z[0] + .5, 730, 670, 1.6], [z[1], 730, 668, 1.58], [z[1] + .55, 800, 610, 1.3], [z[2], 802, 608, 1.28], [z[2] + .7, 950, 545, 1.02], [k.d, 962, 542, 1.05, 'lin']]); k.hand(3);
    for (let i = 0; i < 3; i++) { k.shake(z[i] + .05, .4, 5 + 4 * i); k.sfx('leuchten', z[i] - .12, [.45, .65, 1][i]); k.sfx('hall_schlag', z[i] + .12, [.2, .35, .6][i]); } k.sfx('r_grillen', 0, .4, { dauer: z[2] }); k.sfx('r_drescher_fern', 0, .4, { dauer: k.d });
    const b = k.a('baer'), h = hm * b.ppm, m = k.a('masch'), M = maschine(), fahrt = -2.6 * k.t;
    k.draw(c => c.drawImage(M.m, M.x + fahrt, M.y + .3 * Math.sin(k.t * 23), M.w, M.h));
    const tag = (c, oben) => { const g = c.createLinearGradient(0, 756, 0, 806); g.addColorStop(0, `rgba(255,255,255,${oben ? 1 : 0})`); g.addColorStop(1, `rgba(255,255,255,${oben ? 0 : 1})`); return g; };
    const L = (v, oben) => k.draw(c => { const T = createCanvas(960, 540), q = T.getContext('2d'); q.scale(.5, .5); const g = q.createRadialGradient(b.x, b.y - h * .4, 40, b.x, b.y - h * .4, 700 + 900 * v); const e = Math.round((oben ? 128 : 156) * v); g.addColorStop(0, `rgb(${e},${e},${e})`); g.addColorStop(1, `rgb(${e * .72 | 0},${e * .74 | 0},${e * .8 | 0})`); q.fillStyle = g; q.fillRect(0, 0, 1920, 1080); q.globalCompositeOperation = 'destination-in'; q.fillStyle = tag(q, oben); q.fillRect(0, 0, 1920, 1080); c.globalCompositeOperation = 'color-dodge'; c.drawImage(T, -96, -54, 2112, 1188); });
    k.draw(c => { c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, `rgba(60,105,200,${.4 * u})`); g.addColorStop(.8, `rgba(120,170,240,${.5 * u})`); g.addColorStop(.98, 'rgba(120,170,240,0)'); c.fillStyle = g; c.fillRect(-96, -54, 2112, 724); });
    L(u * .8, true); k.draw(c => H.schein(c, b.x, b.y - h * .52, h * 1.5 + 60, '215,234,255', .55));
    k.prop('denkbaer', { at: [b.x, b.y, 400], s: h / 1000, shadow: false, lw: 1 });
    k.draw(c => { c.globalCompositeOperation = 'screen'; c.translate(b.x, b.y - 6); c.scale(1, .16); H.schein(c, 0, 0, h * .8, '214,232,255', .5); }); k.fg(); L(u * .8, false);
    k.draw(c => { c.globalCompositeOperation = 'screen'; c.translate(b.x, b.y + Math.min(46, h * .1)); c.scale(1, .17); H.schein(c, 0, 0, h * .9, '216,232,255', .4); });
    H.kegel(k, [[m.x - 16 + fahrt, m.y - 42, m.x - 120 + fahrt, m.y + 44, 50, .9], [m.x + 14 + fahrt, m.y - 42, m.x - 60 + fahrt, m.y + 56, 50, .9]], .34 * (1 - .6 * u), 22); staub(k, 26); });
  // 2 Koerper: ein Hahn schlaeft auf dem Torpfosten, Kopf im Gefieder; Licht geht an, er schiesst hoch, glotzt, streckt sich und kraeht; der zweite kommt zu spaet und kraeht hinterher · neu: Nacht wird Tag, hinter ihm geht ein Fenster an
  //   Geraeusche: Leuchten, Fluegel, Hahn, zweiter Hahn weiter weg, Lichtschalter
  S([1, 'im'], 'strasse_b', k => { k.hand(3); k.cam([[0, 1385, 350, 1.55], [k.d, 1400, 345, 1.72, 'lin']]); const li = k.kf([[0, .06], [.42, .08], [.62, 1]]), an = k.t > 1.45;
    k.sfx('leuchten', .38, .4); k.sfx('flap', .6, .5); k.sfx('hahn', .88, .9); k.sfx('hahn', 1.42, .35); k.sfx('lichtschalter', 1.45, .4);
    k.draw(c => { c.globalCompositeOperation = 'multiply'; const q = (a, b) => Math.round(mix(a, b, li)); c.fillStyle = `rgb(${q(38, 196)},${q(48, 214)},${q(112, 250)})`; c.fillRect(-96, -54, 2112, 1188); });
    if (an) k.draw(c => { for (const [x, y, w, h] of [[1265, 13, 48, 82], [1321, 13, 46, 82], [1265, 105, 48, 104], [1321, 105, 46, 104]]) { c.fillStyle = '#ffe08c'; c.fillRect(x, y, w, h); } H.schein(c, 1316, 110, 190, '255,220,130', .5); });
    k.draw(c => H.schein(c, 1900, -160, 1300, '225,238,255', .5 * li));
    const H1 = [k.kf([[.5, 0], [.7, 1]]), k.kf([[.82, 0], [1.0, 1, 'aus'], [1.8, 1], [2.1, 0]])], H2 = [k.kf([[1.0, 0], [1.22, 1]]), k.kf([[1.32, 0], [1.5, 1, 'aus'], [k.d, .9]])];
    const nacht = li < .98 ? `brightness(${(.42 + .58 * li).toFixed(2)})` : 'none'; k.draw(c => { c.filter = nacht; c.translate(1363, 434 - 7 * Math.sin(Math.PI * clamp((k.t - .5) / .3))); c.scale(1.25, 1.25); hahn(c, k.t, ...H1); }); k.draw(c => { c.filter = nacht; c.translate(1668, 434 - 6 * Math.sin(Math.PI * clamp((k.t - 1.0) / .28))); c.scale(-1.1, 1.1); hahn(c, k.t + 3, ...H2, '#7a4a8a'); }); staub(k, 20); });

  // ===== Z2 =====
  // 3 Koerper: Papa lenkt, wiegt sich mit der Maschine; eine Schulter geht hoch · Haende: eine bleibt am Lenkrad, die andere greift den Schirm und zieht · Gesicht: Mund gerade, Augen sieht man nie, der Schirm rutscht bis auf das Pflaster
  //   neu: taghell in der Kabine, und er macht es sich dunkel · Geraeusche: Kabine, Leuchten, Stoff beim Ziehen
  S(2, 'kabine_a', { amb: [1, .98, .96] }, k => { const z = k.w('zieht'), n = k.w('noch'); k.hand(4); k.sfx('leuchten', 0, .4); k.sfx('stoff', z + .1, .4); k.sfx('stoff', n, .5);
    H.kabine(k, { kam: [[0, 948, 500, 1.3], [z, 946, 460, 1.5, 'lin'], [k.d, 945, 430, 1.8]], schein: [[0, .5], [.5, .68]], greif: [[z - .95, 0], [z + .05, 1], [k.d, 1]], tief: [[0, .80], [n, .80], [n + .55, 1.13]], emo: [[0, 'neutral'], [z, 'annoyed']], kopf: [[0, -5], [z, -3], [n + .4, 2]] }); ze(k); });

  // ===== Z3 =====
  // Mundstellung zum Schreien: gleiche Zeiten wie die Aufnahme, aber weiter offen (Sekunden im Shot)
  const SCHREI = [[.12, 'l', .8], [.18, 'a', 1.28], [.42, 'e', 1.2], [.56, 'o', .5], [.78, 'l', .8], [.85, 'a', 1.28], [1.06, 'e', 1], [1.17, 'l', .8], [1.22, 'a', 1.28], [1.42, 'e', 1], [1.5, 'l', .8], [1.56, 'a', 1.34], [1.86, 'e', 1.3], [2.3, 'e', 1]];
  // 4 Koerper: DU baeumt sich auf, will das Bild mit beiden Armen wegschieben · Haende: Faeuste an den Schlaefen, dann offen nach oben · Gesicht: Mund gross, Panik; schaut zur Maschine, nie zum eigenen Bild
  //   neu: ueber dem Mais stehen die Fuesse des 30-m-Baeren · Geraeusche: Maschine, Rascheln, Beben
  S(3, 'maisnacht_a', KALT, k => { const n = k.w('Nein', 2), t = k.t, w = Math.sin(t * 15); k.hand(6); k.shake(0, k.d, 6); k.sfx('mais_rascheln', .1, .6);
    H.mais(k, 'her', { kam: [[0, 690, 700, 1.66], [n, 694, 692, 1.56], [k.d, 696, 688, 1.52]], warm: .75, hell: 1.05, wind: 1.8 }, () => { const a = H.du(k, 'her', { noblink: true, laute: SCHREI, dreh: [[0, 4], [n - .1, 6], [n + .3, 16]], dx: 1.2 * Math.sin(t * 31), lean: -3 + 5 * Math.sin(t * 6), tilt: 5 * Math.sin(t * 9), emo: 'shocked', look: [[0, 0, .1], [n, .8, -.1]], arms: [[0, { L: [.46, -.70, 'fist', 0, 'front'], R: [.46, -.70, 'fist', 0, 'front'] }], [n - .3, { L: [.72 + .1 * w, -.8, 'open', 0, 'front'], R: [.72 - .1 * w, -.8, 'open', 0, 'front'] }]] }); H.denk(k, a, { p: 'denkbaer', breit: 1.95, hoch: .15, farbe: '215,232,255' }); }); ze(k); });

  // ===== Z4 =====
  // 5 Koerper: 300 sitzen geduckt, dann springt einer nach dem anderen auf, von vorn nach hinten wie eine Welle · Haende: Faeuste hoch, Klatschen, Finger zum Baeren · Gesicht: erst erschrocken, dann selig, alle weiss angeleuchtet
  //   neu: der ganze Platz steht · Geraeusche: Baenke, Jubel sehr laut, Kapelle setzt wieder ein, Tuba
  S(4, 'festplatz_b', FA('b_saal'), k => { const j = k.w('springen'); k.weg([0, .85, 'lin']); k.hand(5); k.shake(j + .4, .8, 6); k.sfx('jubel', j, 1, { dauer: k.d - j }); k.sfx('dorf_erschrickt', .05, .3); k.sfx('baenke_rumpeln', j - .1, .8); k.sfx('r_kapelle', j + .5, .45, { dauer: k.d - j - .5 }); k.sfx('tuba', j + .6, .4);
    FE.tag(k, [[0, .55], [j, 1]]); const ab = p => j - .1 + .035 * p.nr + .5 * p.q2; menge(k, { hoch: [[0, .5], [j, .8]], extra: jubelt(k, ab) }); mama(k, { legs: [[0, 'sitzbank'], [j + .2, 'stand']], arms: [[0, KNIEE], [j + .25, 'clap']], emo: [[0, 'worried'], [j + .3, 'joy']] }); kind(k, {}); H.A(k, 'becker', BE, { schlag: 0, blick: feld(...BE), arms: 'crossed', pitch: -.3, look: [0, -.6] }); jule(k);
    hell(k, [[0, .5], [j, .75]], [420, -260]); FE.lichter(k, 18); staub(k); });

  // ===== Z5 =====
  // 6 Koerper: Becker steht als Einzige still im Gedraenge, Kopf schief · Haende: messen in der Luft einen Bauch ab, bei "duenner" enger · Gesicht: trocken, prueft den Baeren wie einen Kuerbis · neu: ihr Urteil · Geraeusche: Jubel gedaempft
  S(5, 'festplatz_b', FA('b_links'), k => { const d = k.w('dünner'); k.weg([0, .7, 'lin']); k.hand(4); k.sfx('jubel', 0, .4, { dauer: k.d }); k.sfx('r_kapelle', 0, .25, { dauer: k.d });
    FE.tag(k, 1); menge(k, { extra: jubelt(k) }); mama(k); const H1 = b => ({ L: [b, .02, 'palm', 0, 'front', undefined, .5], R: [b, .02, 'palm', 0, 'front', undefined, .5] });
    H.A(k, 'becker', BE, { schlag: 0, blick: feld(...BE), emo: [[0, 'curious'], [d, 'deadpan']], tilt: [[0, 0], [.6, 9]], pitch: -.25, look: [0, -.6], arms: [[0, H1(.5)], [d - .15, H1(.16)]] }); hell(k, .6, [300, -260]); FE.lichter(k, 14); });

  // ===== Z6 =====
  // 7 Koerper: von hinten, alle Arme oben, die Baenke wackeln · neu: hinter dem Fest steht der Baer 30 m hoch und winkt zurueck; die Buehne daneben ist leer, und keiner merkt es · Geraeusche: Jubel laut, Kapelle, Tuba
  S(6, 'festplatz_a', FA('a_feld'), k => { k.weg([0, 1, 'lin']); k.hand(5); k.sfx('jubel', 0, .9, { dauer: k.d }); k.sfx('r_kapelle', 0, .4, { dauer: k.d }); k.sfx('tuba', .4, .4); const p = k.p3(FELD[0], FELD[1], 16); FE.tag(k, .75); hell(k, .45, [p.x, p.y]);
    FE.baer(k, { welt: FELD, h: 30, schein: .7 }); jule(k); mama(k); kind(k); H.A(k, 'becker', BE, { schlag: 0, blick: feld(...BE), arms: 'crossed' }); menge(k, { extra: jubelt(k) }); hell(k, .25, [p.x, p.y]); FE.lichter(k, 18); });
  // 8 Koerper: Jule jubelt noch halb mit, dreht sich dann als Einzige um, zur Buehne; hinter ihr springen alle · Haende: das Mikro sinkt, die andere Hand bleibt in der Luft stehen · Gesicht: das Laecheln faellt, Mund auf
  //   neu: vorn im Bild steht der leere Hocker · Geraeusche: Jubel wird dumpf und weit weg
  S([6, 'Nur'], 'festplatz_b', FA('b_jule'), k => { const g = k.w('guckt') - .15; k.weg([0, 1, 'lin']); k.hand(2.5); k.sfx('jubel', 0, .3, { dauer: k.d, dumpf: .8 }); k.sfx('r_grillen', .3, .25, { dauer: k.d - .3 });
    FE.tag(k, .7); menge(k, { extra: jubelt(k) }); mama(k); kind(k); H.A(k, 'becker', BE, { schlag: 0, blick: feld(...BE), arms: 'crossed' });
    jule(k, { noblink: true, blick: [[g - .1, feld(...JO)], [g + .6, 72]], kopf: [[0, -38], [g - .1, -38], [g + .45, 0]], emo: [[0, 'happy'], [g + .35, 'neutral'], [g + .75, 'worried']], pitch: [[0, -.35], [g + .5, -.05]], look: [[0, 0, -.6], [g + .4, 0, 0]], arms: [[0, { L: TIEF.L, R: [.8, -.25, 'open'] }], [g + .3, TIEF]] }); hell(k, .55, [420, -260]); staub(k, 20); });
  // 9 Koerper: keiner. Der Hocker steht leer im weissen Licht; ein Nachtfalter kreist da, wo sonst der Kopf ist · neu: Stille. Kamera ganz langsam heran · Geraeusche: Jubel reisst ab, nur Grillen, ein Herzschlag
  S([6, 'Da', 2], 'festplatz_a', FA('a_hocker'), k => { const l = k.w('leer'); k.weg([0, .85, 'lin']); k.hand(1.5); k.sfx('jubel', 0, .07, { dauer: 1, dumpf: 1 }); k.sfx('r_grillen', 0, .4, { dauer: k.d }); k.sfx('klavier', l - .1, .3);
    FE.tag(k, .5); k.draw(c => { c.globalCompositeOperation = 'multiply'; const f = k.p3(0, 1.7, 1.25), R = f.ppm * 3.4, g = c.createRadialGradient(f.x, f.y, R * .16, f.x, f.y, R); g.addColorStop(0, 'rgb(236,243,255)'); g.addColorStop(.3, 'rgb(150,166,216)'); g.addColorStop(.65, 'rgb(76,88,146)'); g.addColorStop(1, 'rgb(40,46,92)'); c.fillStyle = g; c.fillRect(-100, -60, 2120, 1200); });
    const h0 = k.p3(0, 1.7, 1), fl = 1 + .04 * Math.sin(k.wt * 2.1); // Lichtkreis am Boden, der Rand bleibt dunkel
    k.draw(c => { c.globalCompositeOperation = 'color-dodge'; c.translate(h0.x, h0.y); c.scale(1, .42); H.schein(c, 0, 0, h0.ppm * 1.7 * fl, '150,165,190', .18); }); k.draw(c => { c.globalCompositeOperation = 'multiply'; c.translate(h0.x, h0.y - .02 * h0.ppm); c.scale(1, .42); const R = h0.ppm * .4, g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(70,40,60,.55)'); g.addColorStop(.6, 'rgba(70,40,60,.35)'); g.addColorStop(1, 'rgba(70,40,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); }); staub(k, 26); k.draw(c => { for (let i = 0; i < 1; i++) { const w = k.wt * (1.5 + .5 * i) + i * 2.4, p = k.p3(.24 * Math.cos(w), 1.7 + .1 * Math.sin(w), 2.15 + .13 * Math.sin(w * 1.7) + .16 * i), s = p.ppm * .022, f = Math.abs(Math.sin(k.wt * 19 + i)); c.save(); c.translate(p.x, p.y); c.rotate(.4 * Math.cos(w)); c.fillStyle = '#ecd9b0'; c.strokeStyle = '#4a3540'; c.lineWidth = s * .13; c.lineJoin = 'round'; for (const d of [-1, 1]) { const b = d * s * (.5 + .9 * f); c.beginPath(); c.moveTo(0, -s * .45); c.quadraticCurveTo(b * .7, -s * 1.1, b * 1.25, -s * .8); c.quadraticCurveTo(b * 1.1, -s * .1, b * .55, s * .1); c.quadraticCurveTo(b * .9, s * .8, b * .3, s * .9); c.quadraticCurveTo(0, s * .7, 0, s * .2); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = '#7a6a70'; c.beginPath(); c.ellipse(0, 0, s * .2, s * .8, 0, 0, 7); c.fill(); c.restore(); } }); });
};
