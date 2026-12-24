// Kapitel 7, Version 2 – Schule: Das Krokodil ist angemeldet, alle haben es verstanden, Seite neun.
// Echte Kamera: Fahrten e3b_s* in sets/fahrten/klasse.py (a = Blick zur Tafel, b = Blick in die Klasse).
module.exports = (S, { P, EASE, rnd, kf, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look }) => {
  const O = require('./_ob')({ P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look, clamp });
  const D = Math.PI / 180, G = '#6fb04a', G2 = shade(G, -.2), BAUCH = '#f3e3a0';
  // ---------- Requisiten ----------
  // Kopf von ob_kroko (gleiche Formen, Farben, Augen), aber mit ganzem Hinterkopf. Ursprung wie dort, schaut nach rechts
  const kopf = (c, o, t) => {
    const m = o.maul || 0, lid = o.lid === undefined ? .5 : o.lid;
    c.save(); c.rotate(m * .32); shape(c, smooth([[-10, 2], [60, 10], [128, 12], [136, 26], [60, 32], [-6, 28]]), G2, { shW: 10 }); if (m > .08) for (let i = 0; i < 5; i++) shape(c, poly([[40 + i * 19, 11], [48 + i * 19, -5], [56 + i * 19, 12]]), '#ffffff', { lw: 4, sh: false }); c.restore();
    if (m > .15) { const p = (r, a) => [Math.cos(a) * r, Math.sin(a) * r + 6]; shape(c, poly([[-8, 6], p(74, -m * .3), p(82, 0), p(74, m * .32)]), '#8f2740', { lw: 0, sh: false }); }
    if (m > .15) shape(c, smooth([[4, 4], [70, 6 + m * 4], [100, 10 + m * 22], [20, 14 + m * 10]]), '#d9455e', { lw: 0, sh: false });
    c.save(); c.rotate(-m * .3); for (let i = 0; i < 6; i++) if (m > .05 || i % 2) shape(c, poly([[36 + i * 17, 4], [44 + i * 17, 19], [52 + i * 17, 4]]), '#ffffff', { lw: 4, sh: false });
    shape(c, smooth([[-24, 6], [-26, -34], [10, -52], [44, -34], [92, -24], [138, -24], [148, -8], [138, 8], [60, 10]]), G, { shW: 16 }); for (const x of [128, 138]) { c.beginPath(); c.arc(x, -17, 4, 0, 7); c.fillStyle = col(INK); c.fill(); }
    shape(c, ell(14, -48, 25, 25), G, { lw: 8, sh: false }); shape(c, ell(17, -48, 18, 18), '#fff6c8', { lw: 5, sh: false }); c.save(); c.beginPath(); c.arc(17, -48, 17, 0, 7); c.clip(); c.fillStyle = col(INK); c.beginPath(); c.ellipse(20 + (o.blick || 0) * 8, -46, 5, 12, 0, 0, 7); c.fill(); c.fillStyle = col(G2); c.fillRect(-10, -72, 60, 40 * lid + 2); line(c, [[-6, -68 + 38 * lid], [40, -68 + 38 * lid]], 6); c.restore(); c.restore();
  };
  // Sitzendes Krokodil wie ob_krokositz, Ursprung = Sitzflaeche. seite 1 = schaut nach rechts, -1 = nach links; hinten: Rueckenansicht mit Schwanz bis zum Boden
  P.reg('schule_krokodil', (c, o, t) => {
    c.scale(o.seite || 1, 1); const at = Math.sin(t * 1.8) * 2, zack = L => L.forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate((r || 0) * D); shape(c, poly([[-14, 9], [0, -17], [15, 9]]), G2, { lw: 7, sh: false }); c.restore(); });
    if (o.hinten) {
      shape(c, smooth([[-46, -20], [40, -30], [84, 30], [112, 130], [190, 168], [262, 150], [196, 196], [92, 190], [40, 110], [-10, 30]]), G, { shW: 22 }); zack([[82, 14, 60], [104, 76, 72], [122, 128, 40], [170, 156, 8]]);
      for (const d of [-1, 1]) tube(c, [d * 52, -150], [d * 82, -110], [d * 66, -70], 26, d < 0 ? G : G2);
      shape(c, smooth([[-66, 6], [-72, -120], [-40, -206 + at], [34, -206 + at], [66, -120], [60, 6]]), G, { shW: 26 });
      zack([-192, -158, -124, -90, -56, -22].map((y, i) => [i % 2 ? 8 : -14, y]));
    } else {
      zack([[-50, -184, -58], [-66, -146, -72], [-74, -106, -84], [-74, -64, -90]]); shape(c, smooth([[-70, -4], [-150, 10], [-190, 34], [-120, 34], [-40, 20]]), G2, { shW: 12 });
      shape(c, smooth([[-66, 6], [-72, -120], [-40, -206 + at], [34, -206 + at], [66, -120], [60, 6]]), G, { shW: 26 }); shape(c, smooth([[-22, 0], [-24, -120], [4, -178], [44, -160], [56, -90], [48, 0]]), BAUCH, { lw: 6, shW: 12 }); for (const y of [-40, -80, -120]) line(c, [[-14, y], [46, y]], 5, '#d9c47a');
      for (const d of [-1, 1]) tube(c, [d * 52, -150], [d * 70 + 10, -110], [34 + d * 26, -84], 26, d < 0 ? G : G2);
    }
    c.save(); c.translate(-8, -224 + at); c.rotate((o.kopf || 0) * D); if (o.hinten) c.scale(.9, 1); kopf(c, o, t); c.restore(); });
  // Pfote auf der Tischkante; o.tipp 0..1 hebt sie an
  P.reg('schule_pfote', (c, o) => { c.translate(0, -(o.tipp || 0) * 10); shape(c, ell(0, -14, 30, 16), G, { lw: 8, shW: 10 }); for (const x of [-9, 9]) line(c, [[x, -8], [x, 1]], 5); });
  P.reg('schule_kreide', c => shape(c, rr(-6, -34, 12, 44, 4), '#ffffff', { lw: 5, sh: false }));

  // ---------- Helfer ----------
  // ALLE rufen: Mundbewegung aus der Tonspur der Zeile, je Figur leicht versetzt
  const ja = (k, n, v = 0) => { const l = k.shot.ch.lines[n - 1], T = k.shot.t0 + k.t - l.t0 - v; return T < 0 || T > l.t1 - l.t0 ? 0 : l.env[Math.floor(T * k.E.tl.fps_env)] || 0; };
  // Krokodil: Maul geht beim Ja einmal weit auf und klappt mit dem letzten Laut zu
  const maul = (k, n) => k.kf([[k.l(n) - .1, 0], [k.l(n) + .2, 1.15, 'back'], [k.le(n) - .28, 1.1], [k.le(n) - .16, 0, 'in']]);
  const kroko = (k, x, y, o) => k.prop('schule_krokodil', { welt: [x, y], hoch: .47, breit: .3, dick: .2, s: 1, weit: 1.6, schlag: .25, lid: .5, ...o });
  const lehrerin = (k, o) => O.fig(k, 'lehrerin', { emo: 'tired', ...o });
  const HAENGT = { L: [.2, .92, 'relax'], R: [.2, .92, 'relax'] }, TISCH = { L: [.05, .62, 'relax', 0, 'front', undefined, .6], R: [.05, .62, 'relax', 0, 'front', undefined, .6] };
  const sitz = (k, name, x, y, blick, o = {}) => { return O.fig(k, name, { welt: [x, y], legs: 'sit', seat: 150, blick, arms: TISCH, ...o }); };
  const SCH = ['freund1', 'freund2', 'kind1', 'kind2'];
  // Blick zur Tafel: alle von hinten
  const reihenA = (k, o = {}) => {
    const s = SCH; if (o.alle) { sitz(k, s[0], -2.75, .85, 80, { emo: 'tired' }); sitz(k, s[1], -2.55, -1.48, 70); sitz(k, s[2], -1.12, -1.43, 78); sitz(k, s[3], 2.85, .27, 105); }
    sitz(k, 'du14', -.32, .07, 92, o.du); kroko(k, .52, .08, { hinten: 1, ...o.kr });
  };
  // Blick in die Klasse
  const reihenB = (k, n, o = {}) => {
    const s = SCH, m = (i, v) => n ? { talk: ja(k, n, v), emo: 'neutral' } : {};
    sitz(k, s[0], -1.55, 2.05, -80, m(0, .05)); if (!o.ohne2) sitz(k, s[1], 1.55, 2.05, -95, m(1, .02)); sitz(k, s[2], -1.95, .85, -72, m(2, .07)); if (!o.ohne4) sitz(k, s[3], 2.0, .8, -108, m(3, .03));
  };
  const pfoten = (k, o = {}) => { for (const d of [-1, 1]) k.prop('schule_pfote', { welt: [.42 + d * .16, .27, .71], s: .8, schatten: .5, dick: .05, tipp: d > 0 ? o.tipp : 0 }); };

  // ================= Um zehn =================
  // 1 Totale von schraeg hinten: eine ganz normale Klasse, einer hat einen Schwanz
  S(1, 'klasse_a', { fahrt: 'klasse_e3b_s1' }, k => {
    k.trans('fade', .25); k.mood('gemuetlich'); k.weg([0, .7, 'lin']); k.sfx('tick', 1.2, .3);
    lehrerin(k, { welt: [.45, 2.65], blick: [[0, 110], [.7, 110], [1.4, -75]], arms: [[0, { R: [.3, -.2, 'grip', 0, 'front', undefined, .6], L: [.2, .92, 'relax'] }], [.9, 'down']] });
    reihenA(k, { alle: 1 });
  });
  // 2 DU, dann daneben das Krokodil
  S([1, 'Das'], 'klasse_b', { fahrt: 'klasse_e3b_s5', off: -.1 }, k => {
    const n = k.w('neben'); k.weg([0, 1, 'lin']); k.schaerfe(2.6, 5); reihenB(k, 0, { ohne2: 1 });
    sitz(k, 'du14', -.42, .5, -92, { emo: 'neutral', look: [[0, 0, 0], [n - .35, 0, 0], [n - .2, .9, 0], [n + .55, .9, 0], [n + .7, 0, 0]], noblink: k.t > n - .4 });
    kroko(k, .42, .5, { seite: -1 }); pfoten(k);
  });
  // 3 Angemeldet
  S([1, 'Es'], 'klasse_b', { fahrt: 'klasse_e3b_s8' }, k => {
    const a = k.w('angemeldet'); k.weg(.5); k.cam([[0, 975, 520, 1.03], [k.d, 1000, 515, 1.09]]); k.schaerfe(2, 7); reihenB(k, 0, { ohne4: 1, ohne2: 1 });
    sitz(k, 'du14', -.42, .5, -92, { emo: 'deadpan', noblink: true, look: [[0, 0, 0], [a + .3, 0, 0], [a + .45, .9, .1]] });
    kroko(k, .42, .5, { lid: [[0, .5], [a, .5], [a + .2, .3]] });
    const tp = Math.max(0, Math.sin((k.t - a) * 14)) * (k.t > a && k.t < a + .68 ? 1 : 0); pfoten(k, { tipp: tp }); k.sfx('thud', a, .4);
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
    sitz(k, 'du14', -.42, .5, -88, { talk: ja(k, 3), emo: 'deadpan', noblink: true }); kroko(k, .42, .5, { maul: maul(k, 3) }); pfoten(k); k.sfx('thud', k.le(3) - .16, .35);
  });
  // 6 ueber die Schulter des Krokodils
  S(4, 'klasse_a', { fahrt: 'klasse_e3b_s3' }, k => {
    const m = k.w('erklären') - .1; k.weg(.5); k.cam([[0, 960, 540, 1], [k.d, 975, 540, 1.05]]);
    lehrerin(k, { welt: [.38, 2.5], blick: -66, emo: 'tired', arms: [[0, HAENGT], [.3, { R: [.35, -.12, 'pointup', 0, 'front', undefined, .4], L: [.2, .92, 'relax'] }]], look: [0, .1] });
    reihenA(k, );
  });
  // 7 Das Krokodil sagt auch Ja
  S(5, 'klasse_b', { fahrt: 'klasse_e3b_s8' }, k => {
    const z = k.le(5) - .16; k.weg(.5); k.schaerfe(2, 7); reihenB(k, 5, { ohne4: 1, ohne2: 1 });
    kroko(k, .42, .5, { maul: maul(k, 5) }); pfoten(k);
    sitz(k, 'du14', -.42, .5, -92, { talk: ja(k, 5), emo: 'deadpan', noblink: true, lean: [[k.l(5), 0], [k.l(5) + .25, -3]] }); k.sfx('thud', z, .7);
  });
  // ================= Seite neun =================
  // 8 Ein Strich kommt dazu
  S(6, 'klasse_a', { fahrt: 'klasse_e3b_s2', off: .1 }, k => {
    const h = k.w('zwei'); k.weg(1); k.cam([[0, 700, 520, 1.14], [k.d, 680, 520, 1.2]]); k.sfx('swish', h, .3);
    lehrerin(k, { welt: [-1.42, 2.7], blick: 188, emo: 'tired', hold: { R: 'schule_kreide' }, arms: { R: [.05, k.kf([[0, -.5], [h, -.5], [h + .3, -.2]]), 'grip', 0, 'front', undefined, .85], L: [.2, .92, 'relax'] } });
  });
  // 9 Seite neun. Dahinter zweihundert unberuehrte
  S([6, 'auf'], 'klasse_b', { fahrt: 'klasse_e3b_s9' }, k => { k.weg([[0, 0], [k.d - .75, .8, 'lin'], [k.d, .9, 'aus']]); k.schaerfe(1.3, 4); k.sfx('paper', .05, .5); k.sfx('wind', .4, .2); });
};
