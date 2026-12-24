// Kapitel 7, Version 2 – Schule: Das Krokodil ist angemeldet, alle haben es verstanden, Seite neun.
// Echte Kamera: Fahrten e3b_s1-s9 in sets/fahrten/klasse.py (a = Blick zur Tafel, b = Blick in die Klasse).
module.exports = (S, { P, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look }) => {
  const D = Math.PI / 180, GRUEN = '#5fae4b', HELL = '#efe3a0', DUNKEL = '#3f8a3c';
  // ---------- Requisiten ----------
  // Kopf nach rechts, Ursprung = Kiefergelenk. o.auf 0..1 Maul, o.lid 0..1, o.kurz Verkuerzung der Schnauze, o.zwei zweites Auge
  const kopf = (c, o) => {
    const q = o.kurz, a = (o.auf || 0) * 30 * D, zahn = (x, y, r, s = 1) => shape(c, poly([[x - 8, y], [x + 8, y], [x, y + 17 * s]]), '#ffffff', { lw: 5, sh: false });
    const auge = (x, y, r) => { shape(c, ell(x, y, r + 9, r + 8), GRUEN, { lw: 9, shW: 12 }); c.save(); c.beginPath(); c.ellipse(x + 3, y, r, r, 0, 0, 7); c.fillStyle = col('#fffdf0'); c.fill(); c.clip(); c.beginPath(); c.ellipse(x + 3 + (o.bx || 0) * 8, y + 3 + (o.by || 0) * 6, 5, 12, 0, 0, 7); c.fillStyle = col(INK); c.fill(); const l = o.lid === undefined ? .45 : o.lid; c.fillStyle = col(DUNKEL); c.fillRect(x - r - 4, y - r - 4, 2 * r + 14, (2 * r + 6) * l + 2); c.fillStyle = col(INK); c.fillRect(x - r - 4, y - r - 2 + (2 * r + 6) * l, 2 * r + 14, 6); c.restore(); c.beginPath(); c.ellipse(x + 3, y, r, r, 0, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 6 * Look.strich; c.stroke(); };
    if (o.zwei) auge(34 + 22 * o.zwei, -84, 20);
    // Unterkiefer
    c.save(); c.rotate(a * .85);
    if (a > .05) shape(c, poly([[-6, -14], [150 * q, -30], [196 * q, 4], [20, 18]]), '#8f2740', { lw: 7, sh: false });
    if (a > .05) shape(c, smooth([[20, 0], [90 * q, -20], [150 * q, -8], [140 * q, 8], [40, 14]]), '#e8788a', { lw: 5, shW: 8 });
    for (let i = 0; i < 4; i++) if (a > .05) zahn((62 + i * 34) * q, 4, 0, -1);
    shape(c, smooth([[-34, -8], [30, 4], [120 * q, 2], [196 * q, -2], [208 * q, 12], [186 * q, 30], [90 * q, 38], [10, 44], [-36, 30]]), HELL, { lw: 9, shW: 16 }); c.restore();
    // Oberkiefer mit Schaedel
    c.save(); c.rotate(-a * .55);
    for (let i = 0; i < 6; i++) zahn((48 + i * 29) * q, -4);
    shape(c, p => { p.moveTo(-64, 26); p.bezierCurveTo(-84, -40, -50, -92, 4, -88); p.bezierCurveTo(48, -86, 60, -58, 96 * q + 6, -48); p.bezierCurveTo(140 * q, -42, 156 * q, -54, 186 * q, -56); p.bezierCurveTo(222 * q, -56, 232 * q, -18, 212 * q, -4); p.bezierCurveTo(150 * q, 6, 90 * q, -6, 24, 4); p.bezierCurveTo(0, 8, -10, 26, -28, 34); p.closePath(); }, GRUEN, { lw: 10, shW: 24 });
    for (const [x, y] of [[-34, -26], [-14, -8], [-44, 4], [104 * q, -28], [136 * q, -24]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = col(DUNKEL); c.fill(); }
    c.beginPath(); c.ellipse(200 * q, -40, 7, 5, .5, 0, 7); c.fillStyle = col(INK); c.fill(); if (o.zwei) { c.beginPath(); c.ellipse(180 * q, -47, 6, 4, .3, 0, 7); c.fill(); }
    auge(14, -86, 23); c.restore();
  };
  // Sitzendes Krokodil, Ursprung = Sitzflaeche. dreh wie bei Figuren (0 = zur Kamera, 90 = rechts, 180 = von hinten)
  P.reg('schule_krokodil', (c, o) => {
    let d = o.dreh || 0; while (d > 180) d -= 360; while (d < -180) d += 360; if (d < 0) { c.scale(-1, 1); d = -d; }
    if (o.lean) c.rotate(o.lean * D);
    const zack = L => L.forEach(([x, y, s, r]) => { c.save(); c.translate(x, y); c.rotate((r || 0) * D); shape(c, poly([[-15 * s, 8], [0, -22 * s], [15 * s, 8]]), DUNKEL, { lw: 7, shW: 8 }); c.restore(); });
    if (d > 118) { // von hinten: Schwanz haengt seitlich vom Stuhl
      if (o.schwanz !== 0) { shape(c, smooth([[-46, -20], [40, -30], [84, 30], [112, 130], [190, 168], [262, 150], [196, 196], [92, 190], [40, 110], [-10, 30]]), GRUEN, { lw: 10, shW: 24 }); zack([[82, 14, .9, 60], [104, 76, .85, 72], [122, 128, .8, 40], [170, 156, .7, 8]]); }
      for (const s of [-1, 1]) tube(c, [s * 62, -150], [s * 94, -108], [s * 74, -62], 34, GRUEN, { lw: 9 });
      shape(c, smooth([[-46, -196], [0, -206], [46, -196], [76, -110], [82, -20], [48, 12], [-48, 12], [-82, -20], [-76, -110]]), GRUEN, { shW: 34 });
      const k = (180 - d) / 62; c.save(); c.translate(14 * k, -214); if (o.nick) c.rotate(o.nick * D);
      c.save(); c.translate(10, 0); kopf(c, { ...o, kurz: .3 + .62 * k, auf: (o.auf || 0) }); c.restore();
      if (k < .55) shape(c, smooth([[-68, 20], [-74, -40], [-44, -88], [0, -96], [44, -88], [74, -40], [68, 20], [0, 34]]), GRUEN, { lw: 10, shW: 28 }), [-1, 1].forEach(s => shape(c, ell(s * 38, -90, 27, 24), GRUEN, { lw: 9, shW: 12 }));
      c.restore();
      const sx = -16 * k; zack([[sx - 14, -218, .8], [sx + 14, -190, .9], [sx - 14, -160, 1], [sx + 14, -128, 1.05], [sx - 14, -94, 1.05], [sx + 14, -60, 1], [sx - 14, -26, .9]]); return;
    }
    const z = Math.max(0, Math.cos(d * D)), s = Math.sin(d * D);
    if (s > .5 && o.schwanz !== 0) { shape(c, smooth([[-20, -40], [-70, -10], [-130, 90], [-210, 150], [-120, 150], [-40, 60], [20, 10]]), GRUEN, { lw: 10, shW: 24 }); zack([[-82, 6, .9, -50], [-118, 62, .8, -52]]); }
    if (s > .25) zack([[-52 - 14 * s, -176, .9, -70], [-66 - 14 * s, -136, 1, -76], [-74 - 12 * s, -92, 1, -84], [-74 - 12 * s, -48, .9, -90]]);
    tube(c, [58 * z + 24 * s, -150], [96 * z + 58 * s, -110], [70 * z + 92 * s, -86], 30, shade(GRUEN, -.12), { lw: 9 });
    shape(c, smooth([[-44, -196], [0, -206], [44, -196], [72, -110], [80, -20], [48, 14], [-48, 14], [-80, -20], [-74, -110]]), GRUEN, { shW: 34 });
    c.save(); c.beginPath(); smooth([[-44, -196], [0, -206], [44, -196], [72, -110], [80, -20], [48, 14], [-48, 14], [-80, -20], [-74, -110]])(c); c.clip(); const bx = 44 * s; shape(c, smooth([[bx - 30, -200], [bx + 34, -200], [bx + 56, -100], [bx + 58, 20], [bx - 50, 20], [bx - 48, -100]]), HELL, { lw: 6, shW: 18 }); for (let i = 0; i < 6; i++) line(c, [[bx - 60, -166 + i * 30], [bx + 4, -160 + i * 30], [bx + 70, -166 + i * 30]], 4, 'rgba(120,96,30,.45)'); c.restore();
    tube(c, [-60 * z - 4 * s, -150], [-96 * z + 26 * s, -106], [-66 * z + 74 * s, -82], 32, GRUEN, { lw: 9 });
    c.save(); c.translate(8 - 34 * z, -212); if (o.nick) c.rotate(o.nick * D); kopf(c, { ...o, kurz: Math.max(.62, s), zwei: z > .2 ? z + .3 : 0 }); c.restore();
  });
  // Pfote auf der Tischkante; o.tipp 0..1 hebt die mittlere Kralle
  P.reg('schule_pfote', (c, o) => { shape(c, smooth([[-34, -8], [-30, -40], [0, -52], [30, -40], [34, -8], [0, 4]]), GRUEN, { lw: 9, shW: 16 }); [-24, 0, 24].forEach((x, i) => { const h = i === 1 ? (o.tipp || 0) * 16 : 0; shape(c, ell(x, -8 - h, 13, 15), GRUEN, { lw: 8, shW: 8 }); shape(c, poly([[x - 7, -1 - h], [x + 7, -1 - h], [x, 16 - h]]), '#fff6dc', { lw: 5, sh: false }); }); });
  P.reg('schule_kreide', c => shape(c, rr(-6, -34, 12, 44, 4), '#ffffff', { lw: 5, sh: false }));

  // ---------- Helfer ----------
  const ruhe = { ruhig: true, emo: 'neutral', arms: 'down' };
  const da = (k, ...n) => n.find(x => k.E.cast[x]);
  // ALLE rufen: Mundbewegung aus der Tonspur der Zeile, je Figur leicht versetzt
  const ja = (k, n, v = 0) => { const l = k.shot.ch.lines[n - 1], T = k.shot.t0 + k.t - l.t0 - v; return T < 0 || T > l.t1 - l.t0 ? 0 : l.env[Math.floor(T * k.E.tl.fps_env)] || 0; };
  // Krokodil: Maul geht beim Ja einmal weit auf und klappt mit dem letzten Laut zu
  const maul = (k, n) => k.kf([[k.l(n) - .1, 0], [k.l(n) + .2, 1, 'back'], [k.le(n) - .28, .92], [k.le(n) - .16, 0, 'in']]);
  const kroko = (k, x, y, o) => k.prop('schule_krokodil', { welt: [x, y], hoch: .47, breit: .3, dick: .2, s: 1, weit: 1.6, schlag: .25, ...o });
  const lehrerin = (k, o) => k.actor('lehrerin', { ...ruhe, emo: 'tired', ...o });
  const HAENGT = { L: [.2, .92, 'relax'], R: [.2, .92, 'relax'] }, TISCH = { L: [.05, .62, 'relax', 0, 'front', undefined, .6], R: [.05, .62, 'relax', 0, 'front', undefined, .6] };
  const sitz = (k, name, x, y, blick, o = {}) => { const sp = k.E.cast[name]; return k.actor(name, { ...ruhe, welt: [x, y], legs: 'sit', seat: 150, blick, arms: TISCH, ...o }); };
  const SCH = k => [da(k, 'schueler1', 'freund1', 'kind1', 'm3'), da(k, 'schueler2', 'freund2', 'kind2', 'm5'), da(k, 'schueler3', 'freund3', 'kind3', 'm9'), da(k, 'schueler4', 'jule14', 'kind4', 'm11')];
  // Blick zur Tafel: alle von hinten
  const reihenA = (k, o = {}) => {
    const s = SCH(k); if (o.alle) { sitz(k, s[0], -2.75, .85, 80, { emo: 'tired' }); sitz(k, s[1], -2.55, -1.48, 70); sitz(k, s[2], -1.12, -1.43, 78); sitz(k, s[3], 2.85, .27, 105); }
    sitz(k, 'du14', -.32, .07, 92, o.du); kroko(k, .52, .08, { blick: 96, ...o.kr });
  };
  // Blick in die Klasse
  const reihenB = (k, n, o = {}) => {
    const s = SCH(k), m = (i, v) => n ? { talk: ja(k, n, v), emo: 'neutral' } : {};
    sitz(k, s[0], -1.55, 2.05, -80, m(0, .05)); if (!o.ohne2) sitz(k, s[1], 1.55, 2.05, -95, m(1, .02)); sitz(k, s[2], -1.95, .85, -72, m(2, .07)); if (!o.ohne4) sitz(k, s[3], 2.0, .8, -108, m(3, .03));
  };
  const pfoten = (k, o = {}) => { for (const d of [-1, 1]) k.prop('schule_pfote', { welt: [.42 + d * .16, .27, .71], s: .8, schatten: .5, dick: .05, tipp: d > 0 ? o.tipp : 0 }); };

  // ================= Um zehn =================
  // 1 Totale von schraeg hinten: eine ganz normale Klasse, einer hat einen Schwanz
  S(1, 'klasse_a', { fahrt: 'klasse_e3b_s1' }, k => {
    k.mood('gemuetlich'); k.weg([0, .7, 'lin']); k.sfx('bell', .05, .3); k.sfx('tick', 1.2, .3);
    lehrerin(k, { welt: [.45, 2.65], blick: [[0, 110], [.7, 110], [1.4, -75]], arms: [[0, { R: [.3, -.2, 'grip', 0, 'front', undefined, .6], L: [.2, .92, 'relax'] }], [.9, 'down']] });
    reihenA(k, { alle: 1 });
  });
  // 2 DU, dann daneben das Krokodil
  S([1, 'Das'], 'klasse_b', { fahrt: 'klasse_e3b_s5', off: -.1 }, k => {
    const n = k.w('neben'); k.weg([0, 1, 'lin']); k.schaerfe(2.6, 5); reihenB(k, 0, { ohne2: 1 });
    sitz(k, 'du14', -.42, .5, -92, { emo: 'neutral', look: [[0, 0, 0], [n - .35, 0, 0], [n - .2, .9, 0], [n + .55, .9, 0], [n + .7, 0, 0]], noblink: k.t > n - .4 });
    kroko(k, .42, .5, { dreh: -42, bx: 0, lid: .5 }); pfoten(k);
  });
  // 3 Angemeldet
  S([1, 'Es'], 'klasse_b', { fahrt: 'klasse_e3b_s6' }, k => {
    const a = k.w('angemeldet'); k.weg([0, 1, 'lin']); k.schaerfe(1.8, 6); reihenB(k, 0, { ohne4: 1, ohne2: 1 });
    kroko(k, .42, .5, { dreh: 40, lid: k.t > a + .5 && k.t < a + .62 ? 1 : .5 });
    const tp = Math.max(0, Math.sin((k.t - a) * 14)) * (k.t > a && k.t < a + .68 ? 1 : 0); pfoten(k, { tipp: tp }); k.sfx('tick', a + .2, .4); k.sfx('tick', a + .65, .4);
  });
  // ================= Alles verstanden =================
  // 4 Lehrerin, freundlich und seit zwei Jahren muede
  S(2, 'klasse_a', { fahrt: 'klasse_e3b_s2' }, k => {
    k.weg([0, .8, 'lin']); k.schaerfe(4, 2);
    lehrerin(k, { welt: [.2, 2.5], blick: -62, emo: [[0, 'tired'], [.35, 'smile']], arms: [[0, HAENGT], [.35, { L: [.42, .22, 'open', 0, 'front', undefined, .5], R: [.2, .9, 'relax'] }]], tilt: [[.6, 0], [1.1, 4]], look: [0, .1] });
  });
  // 5 Ja!
  S(3, 'klasse_b', { fahrt: 'klasse_e3b_s7' }, k => {
    k.weg(.5); k.cam([[0, 960, 560, 1.0], [k.d, 960, 575, 1.04]]); reihenB(k, 3, { ohne4: 1 });
    sitz(k, 'du14', -.42, .5, -88, { talk: ja(k, 3), emo: 'deadpan', noblink: true }); kroko(k, .42, .5, { dreh: 38, auf: maul(k, 3), lid: .5 }); pfoten(k); k.sfx('thud', k.le(3) - .16, .35);
  });
  // 6 ueber die Schulter des Krokodils
  S(4, 'klasse_a', { fahrt: 'klasse_e3b_s3' }, k => {
    const m = k.w('erklären') - .1; k.weg(.5); k.cam([[0, 960, 540, 1], [k.d, 975, 540, 1.05]]);
    lehrerin(k, { welt: [.38, 2.5], blick: -66, emo: 'tired', arms: [[0, HAENGT], [.3, { R: [.35, -.12, 'pointup', 0, 'front', undefined, .4], L: [.2, .92, 'relax'] }]], look: [0, .1] });
    reihenA(k, { kr: { lid: .5 } });
  });
  // 7 Das Krokodil sagt auch Ja
  S(5, 'klasse_b', { fahrt: 'klasse_e3b_s8' }, k => {
    const z = k.le(5) - .16; k.weg(.5); k.schaerfe(2, 7); reihenB(k, 5, { ohne4: 1, ohne2: 1 });
    kroko(k, .42, .5, { dreh: 76, auf: maul(k, 5), lid: .5, by: .2 }); pfoten(k);
    sitz(k, 'du14', -.42, .5, -92, { talk: ja(k, 5), emo: 'deadpan', noblink: true, lean: [[k.l(5), 0], [k.l(5) + .25, -3]] }); k.sfx('thud', z, .7);
  });
  // ================= Seite neun =================
  // 8 Ein Strich kommt dazu
  S(6, 'klasse_a', { fahrt: 'klasse_e3b_s4', off: .1 }, k => {
    const h = k.w('zwei'); k.weg(.5); k.cam([[0, 960, 540, 1], [k.d, 930, 540, 1.04]]); k.mood('ruhig'); k.sfx('swish', h, .3);
    lehrerin(k, { welt: [-1.42, 2.7], blick: 188, emo: 'tired', hold: { R: 'schule_kreide' }, arms: { R: [.05, k.kf([[0, -.5], [h, -.5], [h + .3, -.2]]), 'grip', 0, 'front', undefined, .85], L: [.2, .92, 'relax'] } });
  });
  // 9 Seite neun. Dahinter zweihundert unberuehrte
  S([6, 'auf'], 'klasse_b', { fahrt: 'klasse_e3b_s9' }, k => { k.weg([[0, 0], [k.d - .75, .8, 'lin'], [k.d, .9, 'aus']]); k.schaerfe(1.3, 4); k.sfx('paper', .1, .3); });
};
