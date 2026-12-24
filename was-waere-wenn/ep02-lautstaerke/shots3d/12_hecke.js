// Kapitel 12 hecke: Herr Quast, die Hecke und elf Hefte. Kulisse e2b_garten (tag), Fahrten sets/fahrten/e2c_e2b_garten.py (he1-he8), dazu Mama auf dem Sofa.
// Achse Quast (hinten) - DU (vorn); die Kamera bleibt immer links davon: Quast schaut im Bild nach rechts, DU nach links.
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, smooth, col, INK } = L, { fig, stoepsel, txt } = require('./_ep2.js')(L);
  const GRUEN = '#3f6b5a', SET = 'e2b_garten_tag', F = n => ({ fahrt: 'e2b_garten_e2c_he' + n });
  // ---------- Requisiten ----------
  // Stapel gleicher Hefte (Ruecken zur Kamera) auf einem Klapptischchen; Ursprung = Tischplatte, o.n Hefte
  P.reg('e2c_hecke_stapel', (c, o) => {
    shape(c, rr(-112, 0, 224, 20, 5), '#d99a56', { lw: 8, shW: 8 });
    const n = o.n || 10, D = [0, 6, -5, 3, -8, 5, 0, -6, 7, -2, 3];
    for (let i = 0; i < n; i++) { const y = -(i + 1) * 21, x = D[i]; shape(c, rr(-80 + x, y, 160, 21, 5), i % 2 ? '#4a7a68' : GRUEN, { lw: 6, shW: 7 }); shape(c, rr(-34 + x, y + 4, 68, 13, 2), '#fff6e0', { lw: 3, sh: false }); txt(c, String(i + 1), x, y + 11, 13, '#c23a45'); }
    const y = -n * 21, x = D[n - 1]; shape(c, poly([[-80 + x, y + 1], [80 + x, y + 1], [66 + x, y - 15], [-62 + x, y - 15]]), '#5a8d79', { lw: 6, sh: false });
  });
  // Heft Nr. 11, offen, von aussen gesehen (er liest); o.blatt 0..1 = eine Seite wandert hinueber
  P.reg('e2c_hecke_heft', (c, o) => {
    shape(c, poly([[-104, -72], [0, -58], [104, -72], [104, -86], [0, -72], [-104, -86]]), '#fffaf0', { lw: 6, sh: false });
    if (o.blatt > 0 && o.blatt < 1) { const a = Math.PI * o.blatt, x = Math.cos(a) * 96, h = Math.sin(a) * 46; shape(c, poly([[0, -66], [x, -78 - h], [x, -46 - h], [0, -40]]), '#ffffff', { lw: 6, sh: false }); }
    for (const d of [-1, 1]) shape(c, poly([[0, -60], [d * 106, -76], [d * 106, 74], [0, 88]]), GRUEN, { lw: 9, shW: 16 });
    shape(c, poly([[24, -34], [88, -43], [88, 6], [24, 14]]), '#fff6e0', { lw: 5, sh: false }); c.save(); c.transform(1, -.14, 0, 1, 56, -13); txt(c, 'LÄRM', 0, -8, 21, '#c23a45'); txt(c, '11', 0, 11, 17, INK); c.restore();
    line(c, [[0, -58], [0, 86]], 6, '#2a4a3e');
  });
  // ---------- Figuren ----------
  const LIES = { L: [-.2, .4, 'grip', 0, 'front', 0, .46], R: [-.12, .42, 'grip', 0, 'front', 0, .5] }, ZU = { L: [-.24, .36, 'grip', 0, 'front', 0, .3], R: [.24, .95, 'relax'] };
  const OFFEN = (b = 0) => ({ L: { p: 'e2c_hecke_heft', s: .72, x: -34, y: -14, blatt: b } }), HEFT = { L: { p: 'e2_heft', s: .72, y: -10 } };
  const quast = (k, o = {}) => fig(k, 'quast', 3.4, 5.3, -97, { z: .42, emo: 'neutral', arms: LIES, hold: OFFEN(), ...o });
  const stapel = (k, o = {}) => k.prop('e2c_hecke_stapel', { welt: [4.4, 5.2, 1.0], schatten: 0, n: 10, ...o });
  const du = (k, o = {}) => fig(k, 'du13', 3.2, 3.7, 84, o);
  const ENG = { r: 1.5, weit: 110 }; // Ringe bleiben klein, damit keiner ueber Quasts Gesicht laeuft
  // ---------- 1 Er wartet schon ----------
  S(1, SET, F(1), k => {
    k.trans('fade', .25); k.mood('schleich'); k.weg([0, .85, 'lin']);
    quast(k, { arms: ZU, hold: HEFT, noblink: true, pitch: .15 }); stapel(k);
    du(k, { welt: [[0, 4.35, 2.45], [1.9, 3.5, 3.6, 'lin']], blick: [[0, 133], [1.7, 133], [2.2, 84]], legs: [[0, 'walk'], [1.9, 'stand']], arms: [[0, 'walk'], [1.9, 'down']] });
    k.sfx('chirp', .3, .4);
  });
  S([1, 'Mit'], SET, F(3), k => {
    k.weg([0, .35, 'lin']); k.schaerfe(3.4, 5); const t = k.w('vollen') + .1;
    stapel(k); quast(k, { arms: [[0, ZU], [t - .45, { L: [-.24, .36, 'grip', 0, 'front', 0, .3], R: [.5, .42, 'open', 0, 'front', 0, .2] }], [t + .5, LIES]], hold: k.t > t + .62 ? OFFEN() : HEFT, emo: 'deadpan', look: [[0, .6, .5], [t + .55, .1, .2]], kopf: [[0, 24], [t + .45, 24], [t + .9, 8]] });
    k.sfx('thud', t - .1, .4); k.sfx('paper', t + .6, .5);
  });
  // ---------- 2 Verlesung ----------
  S(2, SET, F(3), k => { k.weg([.35, .8, 'lin']); k.schaerfe(3.4, 5); stapel(k); quast(k, { look: [[0, .1, .9], [k.w('Wecker'), .1, .9], [k.w('Wecker') + .25, .1, .1]], pitch: [[0, .5], [k.w('Wecker'), .5], [k.w('Wecker') + .25, .1]], emo: 'neutral', noblink: true }); });
  S([2, 'Vierzig'], SET, F(6), k => { k.weg([0, .5, 'lin']); k.schaerfe(3, 6); du(k, { emo: 'neutral', noblink: true, look: [[0, 0, -.3], [1.0, .5, .2]], kopf: [[0, 0], [1.0, -14]] }); });
  S([2, 'Jeden'], SET, F(4), k => { k.weg([0, .8, 'lin']); quast(k, { emo: 'deadpan', look: [0, .35], pitch: .2, noblink: true }); stapel(k); du(k, { arms: 'down' }); });
  // ---------- 3, 4 ----------
  S(3, SET, F(5), k => { k.weg([0, .6, 'lin']); quast(k); du(k, { db: 60, ring: ENG, emo: 'confused', arms: [[0, 'down'], [.45, 'shrug'], [1.45, 'down']], look: [0, -.4] }); });
  S(4, SET, F(3), k => { k.weg([.85, 1, 'lin']); k.schaerfe(3.4, 6); stapel(k); const n = k.le(4); quast(k, { emo: 'deadpan', noblink: true, look: [[0, .1, .2], [n + .15, .1, .2], [n + .35, .1, .9]], pitch: [[0, .1], [n + .15, .1], [n + .4, .5]] }); });
  // ---------- 5 ----------
  S(5, SET, F(2), k => { k.weg([0, .75, 'lin']); quast(k, { emo: 'neutral', look: [[0, 0, .9], [.6, 0, .2]], pitch: [[0, .5], [.6, .15]] }); stapel(k); du(k, { db: 60, ring: { r: 1.45, weit: 60 }, emo: 'curious', arms: [[0, 'down'], [.5, { L: [.55, .25, 'palm', 0, 'front', 0, .4], R: [.24, .95, 'relax'] }]] }); });
  // ---------- 6 Klingeln ----------
  S(6, SET, F(4), k => { k.weg([.8, 1, 'lin']); quast(k, { emo: 'deadpan', look: [0, .35], pitch: .2 }); stapel(k); du(k); });
  S([6, 'Deine'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_e2c_hew1' }, k => {
    k.weg([0, 1, 'lin']); fig(k, 'mamabus', -1.72, 1.42, -76, { h: .4, tiefe: -.25, arms: { L: [-.12, .62, 'relax', 0, 'front', 0, .3], R: [-.12, .66, 'relax', 0, 'front', 0, .3] }, emo: 'sleep', tilt: 12, noblink: true, overHead: stoepsel(-14) });
    k.sfx('bell', .15, .4); k.sfx('bell', .75, .4); k.sfx('knock', 1.25, .4); k.sfx('snore', .3, .4);
  });
  S([6, 'Und'], SET, F(5), k => { k.weg([.5, 1, 'lin']); quast(k); const v = k.w('alles'); du(k, { emo: [[0, 'neutral'], [v, 'deadpan']], noblink: true, look: [[0, 0, -.4], [v, 0, -.4], [v + .2, -.7, .4]], kopf: [[0, 0], [v, 0], [v + .5, 22]] }); });
  // ---------- 7 Dreihundertmal. Rueckblick: Er spricht, sie sitzt mit dem Ruecken zu ihm. Keine Betonung, kein Kommentar. ----------
  const IR = [-.27, 3.3], IB = -104, HQ = [.12, 6.15], WARM = '#ffe9c2';
  const BECHER = dampf => ({ R: { p: 'e2_becher', s: 1.5, y: 30, kaffee: '#6b3a22', dampf } }), SCHOSS = { L: [.16, .74, 'relax', 0, 'front', 0, .3], R: [-.12, .5, 'grip', 0, 'front', 0, .4] }, TRINK = { L: [.16, .74, 'relax', 0, 'front', 0, .3], R: [-.3, -.04, 'grip', 0, 'front', 0, .4] };
  const irmi = (k, o = {}) => fig(k, 'irmi', ...IR, IB, { h: .49, emo: 'smile', arms: SCHOSS, hold: BECHER(true), look: [-.2, .1], ...o });
  const nachbar = (k, o = {}) => fig(k, 'quast', ...HQ, -96, { z: .42, emo: 'neutral', arms: 'down', ...o });
  S(7, SET, F(4), k => { k.weg([.2, .5, 'lin']); quast(k, { emo: 'neutral', look: [0, .35], pitch: .2 }); stapel(k); du(k); });
  S([7, 'dreihundertmal'], SET, { ...F(7), tint: WARM }, k => { k.weg([0, .2, 'lin']); nachbar(k, { tilt: [[0, 0], [.4, 5]], emo: 'happy' }); irmi(k); k.sfx('chirp', .1, .3); });
  S([7, 'dreihundertmal'], SET, { ...F(7), tint: WARM, off: .62 }, k => { k.weg([.2, .36, 'lin']); nachbar(k, { sp: { hat: 'flat', hatC: '#5d7a4a' }, arms: 'wave' }); irmi(k, { arms: TRINK, emo: 'calm', hold: BECHER(false) }); });
  S([7, 'beschwert'], SET, { ...F(7), tint: WARM, off: .2 }, k => { k.weg([.36, .5, 'lin']); nachbar(k, { sp: { hat: 'beanie', hatC: '#c94b38' }, emo: 'worried', lean: 5 }); irmi(k); });
  S([7, 'Höflich'], SET, { ...F(8), tint: WARM }, k => { k.weg([0, 1, 'lin']); irmi(k, { hold: BECHER(false), arms: [[0, SCHOSS], [.5, TRINK]] }); nachbar(k, { arms: [[0, 'down'], [.2, { L: [.5, .25, 'palm', 0, 'front', 0, .3], R: [.24, .95, 'relax'] }]] }); });
  S([7, 'Und'], SET, { ...F(7), tint: WARM }, k => { k.weg([.5, 1]); const a = k.w('Antwort'); nachbar(k, { emo: [[0, 'neutral'], [a, 'sad']], pitch: [[0, 0], [a, 0], [a + .5, .5]] }); irmi(k, { arms: [[0, TRINK], [.75, SCHOSS]], emo: [[0, 'calm'], [.8, 'smile']], hold: BECHER(k.t > 1.1) }); });
  // ---------- 8 bis 10 ----------
  S(8, SET, F(6), k => { k.weg([.5, 1, 'lin']); k.schaerfe(3, 6); du(k, { db: 60,  emo: 'deadpan', noblink: true, look: [0, -.3] }); });
  S(9, SET, F(3), k => { k.weg([.5, .7, 'lin']); k.schaerfe(3.4, 6); stapel(k); quast(k, { emo: 'think', look: [.1, .9], pitch: .5, hold: OFFEN(((k.t - .04) / .3) % 1) }); for (const t of [.04, .34]) k.sfx('paper', t, .7); });
  S([9, 'nach'], SET, F(3), k => { // die Seite im Heft
    k.weg(.8); k.schaerfe(.3, 14); stapel(k); const h = k.w('hier'), u = k.p01(h - .2, h + .08, 'io'), z = k.kf([[0, 1], [k.d, 1.04, 'lin']]);
    k.screen(c => { c.save(); c.translate(960, 560); c.rotate(-.035); c.scale(z, z);
      shape(c, rr(-800, -430, 1600, 1100, 26), GRUEN, { lw: 14, shW: 30 }); shape(c, rr(-760, -400, 1520, 1100, 10), '#fffaf0', { lw: 9, sh: false }); line(c, [[-610, -400], [-610, 660]], 5, '#ff9aa8'); for (let i = 0; i < 6; i++) line(c, [[-750, -190 + i * 150], [750, -190 + i * 150]], 4, '#bcd4ee');
      const T = (s, y, g, f) => txt(c, s, -550, y, g, f, { font: 'Baloo', align: 'left' });
      T('Beschwerde 300: keine Antwort.', -240, 84, '#2f3f8f'); T('Mag mich nicht.', -20, 170, '#c23a45');
      if (u > 0) line(c, [[-550, 92], [-550 + 1130 * u, 80]], 17, '#c23a45');
      c.save(); c.translate(-560 + 1130 * u, 90 - 10 * u); c.rotate(2.5); c.scale(4.2, 4.2); c.translate(0, -84); P.draw(c, 'e2_stift', {}); c.restore(); c.restore(); });
    k.sfx('paper', .02, .6); k.sfx('swish', h, .3);
  });
  S([10, 'auch'], SET, F(3), k => { k.weg([.9, 1, 'lin']); k.schaerfe(3.4, 6); stapel(k); quast(k, { emo: 'deadpan', noblink: true, look: [[0, .1, .9], [.3, .1, .2]], pitch: [[0, .5], [.35, .1]] }); });
  // ---------- 11 bis 13 ----------
  S(11, SET, F(2), k => { k.weg([.5, 1, 'lin']); const w = k.w('Schweigeangeln'); quast(k, { emo: 'deadpan', noblink: true, hold: k.t < .4 ? OFFEN() : HEFT, arms: [[0, LIES], [.4, ZU], [w - .2, { L: ZU.L, R: [.42, -.62, 'pointup', 0, 'front'] }]] }); stapel(k); du(k); });
  S([11, 'Wer'], SET, F(3), k => { k.weg([.7, 1, 'lin']); k.schaerfe(3.4, 6); stapel(k); const r = k.w('fliegt'); quast(k, { emo: 'deadpan', noblink: true, look: [.1, .25], hold: HEFT, arms: [[0, { L: ZU.L, R: [.3, -.3, 'pointup', 0, 'front'] }], [r, { L: ZU.L, R: [.95, -.2, 'point', 0, 'front'] }]], lean: [[0, 0], [r, 0], [r + .3, 4]] }); });
  S(12, SET, F(5), k => { k.weg([.3, .8, 'lin']); quast(k, { hold: HEFT, arms: ZU }); du(k, { db: 60, ring: ENG, emo: 'confused', arms: [[0, 'down'], [.3, 'shrug']], look: [0, -.4] }); });
  S(13, SET, F(3), k => { k.weg([.8, 1, 'lin']); k.schaerfe(3.4, 6); stapel(k); quast(k, { emo: 'smile', hold: HEFT, arms: ZU, look: [.1, .3], pitch: [[0, .1], [.25, .4], [.55, .1]] }); });
  S([13, 'Dann'], SET, F(2), k => { k.weg([.1, .5, 'lin']); quast(k, { emo: 'smile', hold: HEFT, arms: ZU, look: [0, .3], noblink: true }); stapel(k); du(k, { emo: 'deadpan' }); });
  S([13, 'leise'], SET, { ...F(6), off: .3 }, k => { k.weg([.2, .6, 'lin']); k.schaerfe(3, 6); const n = k.le(13); du(k, { emo: 'deadpan', noblink: true, look: [[0, 0, -.3], [n - .1, 0, -.3], [n + .1, .35, 0]], kopf: [[0, 0], [n - .1, 0], [n + .35, 34]] }); });
};
