// Kapitel 12 – Gurke: DU ist im Schlaf fleissig, die Nachbarn stellen Sachen raus, das Mathehaft macht sich selbst.
// Kulissen: e4c_timogarten (Timos Garten von Teil B), e4c_abend (Haustueren), kueche (st2, st3 der Leitung), e4c_klasse. Heft: _gurke_heft.js
const HEFT = require('./_gurke_heft');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand, Look }) => {
  const H = require('./_h')(S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand, Look });
  // ================= Requisiten =================
  P.reg('gurke_kanne', (c) => { // Giesskanne, Ursprung = Griff oben, Tuelle nach rechts
    line(c, [[-46, 26], [-40, -6], [0, -14], [38, 6], [44, 40]], 27); line(c, [[-46, 26], [-40, -6], [0, -14], [38, 6], [44, 40]], 12, '#ffc23e');
    shape(c, poly([[48, 128], [150, 34], [166, 50], [56, 164]]), '#ffc23e', { shW: 12 }); shape(c, poly([[138, 24], [182, 14], [186, 72], [162, 70]]), '#ff9a3e', { lw: 7, shW: 8 });
    shape(c, poly([[-56, 34], [56, 34], [68, 176], [-68, 176]]), '#ffc23e', { shW: 26 }); shape(c, rr(-60, 24, 120, 18, 8), '#ffdf80', { lw: 7, sh: false }); });
  P.reg('gurke_maeher', (c, o) => { // Rasenmaeher nach rechts, Ursprung = Boden Mitte; Griff bei (-240, -378); o.dreh aus blick: schraeg gesehen kuerzer
    if (o.dreh !== undefined) c.scale(Math.max(.5, Math.abs(Math.sin(o.dreh * Math.PI / 180))), 1);
    line(c, [[-70, -80], [-216, -372], [-262, -384]], 25); line(c, [[-70, -80], [-216, -372], [-262, -384]], 11, '#9aa4bd'); line(c, [[-222, -376], [-266, -386]], 34); line(c, [[-222, -376], [-266, -386]], 20, '#2b2a4a');
    shape(c, poly([[-92, -62], [-104, -172], [-206, -176], [-190, -52]]), '#4a5a86', { shW: 22 }); for (let i = 0; i < 4; i++) line(c, [[-112 - i * 22, -160], [-108 - i * 21, -66]], 4, 'rgba(255,255,255,.35)');
    shape(c, q => { q.moveTo(-104, -44); q.lineTo(-96, -104); q.quadraticCurveTo(20, -134, 112, -92); q.quadraticCurveTo(132, -66, 128, -40); q.closePath(); }, '#f2a02e', { shW: 26 });
    shape(c, rr(-34, -168, 92, 58, 16), '#2f3550', { shW: 14 }); shape(c, rr(-14, -184, 50, 22, 8), '#e2453a', { lw: 7, sh: false });
    for (const [x, r] of [[-76, 46], [94, 38]]) { shape(c, ell(x, -r, r), '#2b2a4a', { shW: 12 }); shape(c, ell(x, -r, r * .5), '#dfe4ee', { lw: 6, sh: false }); const a = (o.weg || 0) * 400 / r; line(c, [[x + Math.cos(a) * r * .4, -r + Math.sin(a) * r * .4], [x - Math.cos(a) * r * .4, -r - Math.sin(a) * r * .4]], 5); } });
  P.reg('gurke_korb', (c) => { // Waeschekorb, Ursprung = Boden Mitte, voll bis oben
    for (const [x, y, a, b, k, r] of [[-60, -210, 78, 40, '#8ac9ff', -.2], [62, -214, 80, 42, '#ff9ec2', .25], [-4, -250, 92, 44, '#ffffff', -.05], [38, -286, 66, 34, '#ffd23e', .3], [-46, -284, 62, 32, '#7ee08a', -.25], [0, -318, 58, 30, '#c58bff', .1]]) shape(c, ell(x, y, a, b, r), k, { lw: 8, shW: 22 });
    line(c, [[-60, -230], [-10, -246], [40, -236]], 5, 'rgba(60,40,120,.4)'); shape(c, smooth([[88, -226], [128, -210], [134, -150], [160, -128], [148, -104], [112, -112], [104, -160], [78, -196]]), '#e8553c', { lw: 8, shW: 12 }); line(c, [[104, -150], [134, -156]], 9, '#ffffff'); line(c, [[104, -172], [130, -178]], 9, '#ffffff');
    shape(c, poly([[-140, -196], [140, -196], [112, 0], [-112, 0]]), '#d99a56', { shW: 34 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const y = -164 + j * 44, w = 128 - j * 7, x = -w + (i + (j % 2) * .5) * w * 2 / 9; if (x < w - 14) line(c, [[x + 4, y], [x + w * 2 / 9 - 6, y + (j % 2 ? -4 : 4)]], 7, '#a8693a'); }
    shape(c, rr(-150, -214, 300, 30, 14), '#e8b272', { shW: 10 }); });
  P.reg('gurke_regal', (c) => {
    const h = '#e0a45e', d = '#b5703a';
    shape(c, poly([[-170, -270], [170, -270], [170, -14], [-170, -14]]), '#c07d42', { shW: 40 });                       // Rueckwand nur unten
    shape(c, rr(-196, -620, 34, 620, 5), h, { shW: 12 }); shape(c, rr(162, -286, 34, 286, 5), h, { shW: 12 });            // links ganz, rechts halb
    for (const y of [-30, -158, -284]) shape(c, rr(-170, y, 340, 24, 4), h, { shW: 9 });
    c.save(); c.translate(-166, -404); c.rotate(.34); shape(c, rr(0, -12, 330, 24, 4), h, { shW: 9 }); c.restore();          // haengt nur links
    for (const [x, y] of [[-179, -600], [-179, -520], [-179, -150], [179, -150], [179, -30], [-179, -30]]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = col('#6b3f22'); c.fill(); }
    line(c, [[150, -286], [150, -350]], 20); line(c, [[150, -286], [150, -350]], 9, '#aeb8cc'); shape(c, rr(138, -404, 24, 62, 9), '#e8553c', { lw: 7, shW: 8 });   // Schraubendreher steckt noch
    shape(c, rr(-120, -216, 86, 58, 6), '#3f8fd0', { lw: 7, shW: 14 }); shape(c, ell(40, -186, 30, 28), '#ffd23e', { lw: 7, shW: 12 }); });
  P.reg('gurke_schraube', (c) => { shape(c, rr(-5, -8, 10, 46, 4), '#aeb8cc', { lw: 5, sh: false }); shape(c, rr(-13, -16, 26, 12, 5), '#dfe4ee', { lw: 5, sh: false }); });
  P.reg('gurke_heftdeckel', (c) => { // Rueckseite des Hefts (Umschlag zur Kamera), Ursprung = Mitte
    shape(c, rr(-104, -132, 208, 264, 8), '#3f8fd0', { shW: 40 }); shape(c, rr(-86, -88, 160, 66, 6), '#fffdf4', { lw: 6, sh: false }); c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col('#2540b4'); c.lineWidth = 5; for (const p of HEFT.text('Hausaufgaben', -74, -48, 11)) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); } c.restore(); for (let i = 0; i < 9; i++) { line(c, [[92, -116 + i * 29], [116, -118 + i * 29]], 13); line(c, [[92, -116 + i * 29], [116, -118 + i * 29]], 5, '#cfd6e4'); } });
  P.reg('gurke_rotstift', (c) => { // Spitze im Ursprung, Schaft nach rechts oben
    c.rotate(.62); shape(c, poly([[0, 0], [-15, -48], [15, -48]]), '#f0cfa8', { lw: 7, sh: false }); shape(c, poly([[0, 0], [-6, -19], [6, -19]]), '#e02238', { lw: 4, sh: false }); shape(c, rr(-17, -330, 34, 284, 6), '#e02238', { shW: 12 }); shape(c, rr(-17, -350, 34, 32, 8), '#ffd23e', { lw: 8, sh: false }); });

  // ================= Figuren =================
  const NACHT = [.84, .86, 1], ABEND = [1, .88, .86];
  const schlaf = (k, { welt, blick, ...o }) => H.schlaf(k, 'du12p', welt, blick, o);
  const du = (k, o) => k.actor('du12', { ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const timo = (k, o) => k.actor(o.wer || 'timo', { ruhig: true, emo: 'deadpan', arms: 'down', ...o });
  const KAFFEE = { arms: { L: [.2, .92, 'relax'], R: [-.05, .3, 'grip', 0, 'front', undefined, .55] }, hold: { R: { p: 'cup', y: -14, s: .9 } } };
  const ding = (k, ...t) => t.forEach(x => k.sfx('ding', x, .35));

  // ================= Z1: fleissig in Timos Garten (Kulisse Teil B) =================
  const TG = 'e4c_timogarten_', tg = (id, o) => ({ fahrt: TG + id, ...o }), LAMPE = [.945, .886, .863], MOND = [.725, .761, .949], LM = [.03, .03, '#b4c8ff', .5], LB = [-.03, .03, '#ffc27a', .5]; // Figurenlicht wie Teil B (wecken): a dunkel, b Terrasse;
  const SCHIEB = { L: [.02, .4, 'grip', 0, 'front', undefined, .72], R: [.02, .4, 'grip', 0, 'front', undefined, .72] };
  const maehen = (k, x0, x1, y) => { const X = k.kf([[0, x0], [k.d, x1, 'lin']]); k.prop('gurke_maeher', { welt: [X + .9, y - .02], weg: X, s: .8, breit: .4 }); return schlaf(k, { licht: LB, welt: [[0, x0, y], [k.d, x1, y, 'lin']], blick: 0, legs: 'walk', arms: SCHIEB, lean: 5, tilt: 0 }); };
  // 1 DU kommt vom Gartentor, Augen zu, Kanne in der einen, Schraubendreher in der anderen Hand
  S(1, TG + 'a', tg('kommt', { amb: MOND }), k => {
    k.trans('fade', .25); k.mood('schleich'); k.weg([0, .8, 'lin']); k.schaerfe(3.2, 3); ding(k, .5, 1.25, 2.0, 2.75);
    schlaf(k, { licht: LM, welt: [[0, 2.0, 3.0], [k.d, 1.0, .55, 'lin']], blick: -112, legs: 'walk', arms: { L: [.16, .8, 'grip', 0, 'front', undefined, .12], R: [.12, .5, 'fist', 0, 'front', undefined, .4] }, hold: { L: { p: 'gurke_kanne', y: 14, s: .8 } } });
  });
  // 2 Blumen giessen
  S([1, 'Du', 2], TG + 'a', tg('beet', { amb: MOND }), k => {
    k.weg([0, 1, 'lin']); k.sfx('drip', .1, .5); k.sfx('drip', .45, .5); ding(k, .3);
    const a = schlaf(k, { licht: LM, welt: [-.2, 3.5], blick: 212, arms: { L: [.05, -.22, 'grip', 0, 'front', undefined, .85], R: [.2, .9, 'relax'] }, lean: 4, tilt: 0 });
    const [x, y] = a.handL, s = a.ppm / 400 * .85; k.draw(c => { c.translate(x, y); c.rotate(-.5); c.scale(-s, s); P.draw(c, 'gurke_kanne'); });
    const tx = x - 142 * s, ty = y + 122 * s; const z = k.p3(-1.32, 3.85, .08); k.draw(c => { const o = (u, i) => [tx + (z.x - tx) * u + (rnd(i + 30) - .5) * 80 * s * u, ty + (z.y - ty) * u - 60 * s * u * (1 - u)]; for (let i = 0; i < 28; i++) { const u = (k.t * 2.4 + rnd(i)) % 1; line(c, [o(u, i), o(Math.min(1, u + .07), i)], 6 * s + 1.5, '#bfe4ff'); } });
  });
  // 3 Schrauben sortieren, auf der Terrasse
  S([1, 'du', 3], TG + 'a', tg('werk', { amb: MOND }), k => {
    k.weg(.4); k.sfx('click', .25, .5); ding(k, .1); const w = Math.sin(k.t * 9) * .08;
    schlaf(k, { licht: LM, welt: [-3.0, 2.62], blick: -80, legs: 'crouch', lean: 6, arms: { L: [.1, .62, 'grip', 0, 'front', undefined, .7 + w], R: [.1, .62, 'grip', 0, 'front', undefined, .7 - w] } });
  });
  // 4 Die Reihe, die letzte rueckt zurecht
  S([1, 'Schrauben'], TG + 'a', tg('schraube', { off: .18, amb: MOND }), k => {
    k.weg([.2, .9, 'lin']); k.sfx('click', .38, .7);
    const z = k.p3(-2.58, 1.98, .03), u = k.p01(.05, .38, 'out'), w = k.p01(.5, .64, 'in'), g = z.ppm / 400 * .62; k.draw(c => { c.translate(z.x + (1 - u) * 60 + w * 40, z.y - (1 - u) * 150 - w * 120); c.scale(g, g); line(c, [[190, -400], [26, -70]], 92); line(c, [[190, -400], [26, -70]], 74, '#7fa9e6'); hand(c, 'point', 14, -44, Math.atan2(330, -164), -1, 1.05, '#d6a88e'); });
  });
  // 5 DU schiebt den Maeher vorbei, hinten steht Timo mit Kaffee auf der Terrasse
  S([1, 'einmal'], TG + 'b', tg('maeh', { amb: LAMPE }), k => {
    k.weg([0, .8, 'lin']); k.mood('froehlich'); k.sfx('engine', 0, .3); ding(k, .4);
    timo(k, { wer: 'timob', licht: LB, welt: [.72, .4], blick: -120, noblink: true, look: [.3, .1], ...KAFFEE }); maehen(k, -1.25, -.1, -1.25);
  });
  // 6 Totale: perfekte Streifen, Timo schaut zu
  S([1, 'Timos'], TG + 'b', tg('tot', { amb: LAMPE }), k => {
    k.weg([0, .7, 'lin']); k.sfx('engine', 0, .22); timo(k, { wer: 'timob', licht: LB, welt: [.72, .4], blick: -110, ...KAFFEE }); maehen(k, -.7, .55, -1.25);
  });
  // 7 Morgen: Timo steht vor dem Rasen, die Tasse sinkt
  S([1, 'Schöner'], TG + 'a', tg('morgen'), k => {
    k.weg(.7); k.sfx('chirp', .05, .5);
    timo(k, { wer: 'timob', welt: [-.6, -1.15], blick: -34, noblink: true, emo: 'surprised', look: [[0, .2, .5], [.45, .7, .7]], pitch: .25, ...KAFFEE });
  });

  // ================= Z2: Haustueren am Abend =================
  const T = { fam: [1.02, 7.0], li: [-7.6, 7.95], re: [11.2, 7.95] }, an = (n, x, y) => [T[n][0] + x, T[n][1] + y]; // wie TUER in sets/fahrten/e4c_abend.py
  const SCHLEICH = { L: [.42, .28, 'relax', .05], R: [.42, .28, 'relax', .05] };
  const ab = (id, fn) => ['e4c_abend_a', { fahrt: 'e4c_abend_' + id, amb: ABEND }, fn];
  // 8 Tuscheln am Zaun, Kalle taucht auf
  S(2, ...ab('zaun', k => {
    const h = .5; k.trans('whip', .22); k.mood('neugierig'); k.weg([0, 1, 'lin']); k.sfx('pop', h, .5);
    k.actor('kalle', { welt: [4.15, 5.75], blick: -140, ruhig: true, emo: [[0, 'neutral'], [h + .2, 'curious']], dy: [[0, 420], [h, 420], [h + .28, 0, 'out']], schatten: 0 });
    timo(k, { welt: [3.22, 5.5], blick: -150, talk: false, lean: -5, arms: { L: [.2, .9, 'relax'], R: [-.2, -.25, 'open', 0, 'front', undefined, .5] }, emo: 'smug' });
    k.actor('zoellner', { welt: [2.3, 4.68], blick: -10, ruhig: true, emo: [[0, 'neutral'], [.75, 'proud']], look: [.3, -.2] });
  }));
  // 9 Totale: aus drei Tueren schleicht je einer heraus und stellt etwas hin
  S([2, 'Auf'], ...ab('tot', k => {
    k.weg([0, .8, 'lin']); k.mood('schleich');
    const TO = { fam: 1.6, li: -7.5, re: 11.2 }, weg = (n, t0) => [[0, ...an(n, 0, -.1), 0], [t0, ...an(n, 0, -.1), 0], [t0 + .8, TO[n], 4.75, .1, 'lin'], [t0 + 1.0, TO[n], 4.3, .14, 'lin'], [t0 + 1.35, TO[n], 4.3, .14], [t0 + 2.15, ...an(n, 0, -.1), 0, 'lin']];
    const p = (wer, n, t0, dd, ding2) => { if (k.t < t0) return; const da = k.t > t0 + 1.05, w = weg(n, t0); k.actor(wer, { welt: w, blick: [[0, -90], [t0 + 1.1, -90], [t0 + 1.4, 90]], ruhig: true, legs: [[0, 'walk'], [t0 + 1.0, 'stand'], [t0 + 1.35, 'walk']], arms: SCHLEICH, emo: 'neutral', alpha: k.t > t0 + 2.15 ? 0 : 1, schatten: k.t > t0 + 2.15 ? 0 : 1 });
      const [x, y, z] = k.kf(w); k.prop(ding2, { welt: da ? [TO[n] + dd, 3.95, .14] : [x + dd * .5, y - .2, z], breit: .3 }); };
    p('timo', 're', .1, -.8, 'gurke_maeher'); p('marquardt', 'li', .5, .85, 'gurke_korb'); p('mama', 'fam', .95, .75, 'gurke_regal');
    for (const t of [.1, .55, 1.0]) k.sfx('door', t, .3); for (const t of [1.1, 1.5, 1.95]) k.sfx('thud', t, .35);
  }));
  // 10 Nur so: Timo steht rein zufaellig davor. Einen Schritt zur Seite: ein Rasenmaeher.
  S([2, 'Nur'], ...ab('rechts', k => {
    const e = k.w('Ein'); k.weg([0, 1, 'lin']); k.fx('notes', { x: 1130, y: 230, n: k.t < e ? 3 : 0 }); k.sfx('whoosh', e, .3);
    k.prop('gurke_maeher', { welt: an('re', .02, -.78), breit: .4 });
    timo(k, { welt: [[0, ...an('re', -.35, -1.05)], [e - .12, ...an('re', -.35, -1.05)], [e + .5, ...an('re', 1.35, -.75)]], blick: [[0, -110], [e, -110], [e + .3, -40], [e + .6, -125]], legs: [[0, 'stand'], [e - .12, 'walk'], [e + .5, 'stand']], arms: 'behind', noblink: true, look: [[0, -.3, -.9], [e + .5, -.3, -.9], [e + .65, -.6, .6]], pitch: [[0, -.4], [e + .3, -.4], [e + .55, .1]], emo: 'deadpan', talk: .001 });
  }));
  // 11 Ein Korb Buegelwaesche
  S([2, 'Ein', 3], ...ab('links', k => {
    const a = .42; k.weg([0, .7, 'lin']); k.sfx('thud', a, .5);
    const fall = k.kf([[0, .55], [a, 0, 'in']]);
    k.actor('marquardt', { welt: [[0, ...an('li', .45, -.95)], [a + .25, ...an('li', .45, -.95)], [k.d, ...an('li', .1, -.05), 'lin']], blick: [[0, -100], [a + .2, -100], [a + .5, 100]], ruhig: true, legs: [[0, 'stand'], [a + .3, 'walk']], emo: 'smug', arms: [[0, 'carry'], [a + .1, SCHLEICH]], crouch: [[0, 0], [a, .35], [a + .3, 0]] });
    k.prop('gurke_korb', { welt: an('li', .4, -1.35), hoch: fall, breit: .3 });
  }));
  const regal = k => k.prop('gurke_regal', { welt: an('fam', -.55, -.3), breit: .35 });
  // 12 Ein halbes Regal
  S([2, 'Ein', 4], ...ab('regal', k => {
    k.weg([0, .3, 'lin']); k.sfx('streng', 0, .3); k.sfx('creak', .75, .5); const u = k.kf([[0, .5], [.7, 0, 'out']]);
    k.prop('gurke_regal', { welt: an('fam', -.35 + u, -.62), breit: .35, rot: k.kf([[0, 0], [.7, 0], [.85, -3], [1.05, 0]]) });
    k.actor('mama', { welt: [[0, ...an('fam', .92, -.6)], [.7, ...an('fam', .42, -.6), 'out']], blick: [[0, 180], [.9, 180], [1.35, -80]], ruhig: true, emo: 'neutral', legs: [[0, 'walk'], [.7, 'stand']], arms: [[0, { L: [.05, .3, 'open', 0, 'front', undefined, .8], R: [.05, .3, 'open', 0, 'front', undefined, .8] }], [.95, 'hips']], lean: [[0, 8], [.7, 8], [1, 0]] });
  }));
  // ================= Z3/4: Mama und Papa am halben Regal =================
  const RE = [-.35, -.62], papaSp = { arms: { L: [.2, .92, 'relax'], R: [-.05, .34, 'grip', 0, 'front', undefined, .5] }, hold: { R: { p: 'cup', y: -14, s: .9, color: '#5fae8a' } } };
  const rg = k => k.prop('gurke_regal', { welt: an('fam', ...RE), breit: .35 });
  S(3, ...ab('mama', k => {
    k.weg([0, .5, 'lin']); rg(k); k.actor('mama', { welt: an('fam', .2, -.55), blick: -35, ruhig: true, emo: 'annoyed', arms: [[0, 'hips'], [k.w('Regal') - .1, { L: [.35, .3, 'open', 0, 'front'], R: [.1, .72, 'fist', 0, 'mid'] }], [k.w('einfach') + .25, 'hips']], look: [[0, .2, 0], [k.w('Regal') - .15, -.5, .2], [k.w('einfach') + .2, .3, 0]] });
  }));
  S([3, 'nicht'], ...ab('papa', k => {
    k.weg(.3); k.sfx('sip', .3, .5); k.actor('papa', { welt: an('fam', .55, -.5), blick: -165, ruhig: true, emo: 'deadpan', noblink: k.t > .5, look: [[0, 0, 0], [.55, 0, .2]], ...papaSp });
  }));
  S(4, ...ab('papa', k => {
    k.weg([.3, 1, 'lin']); k.actor('papa', { welt: an('fam', .55, -.5), blick: [[0, -165], [.2, -165], [.9, -115]], ruhig: true, emo: 'deadpan', ...papaSp });
  }));
  // beide nicken langsam, sehen das Regal an
  S([4, 'raus'], ...ab('regal', k => {
    const n = [[0, 0], [.35, 0], [.55, .5], [.8, 0]]; k.weg(.12); k.sfx('creak', .5, .4); rg(k);
    k.actor('mama', { welt: an('fam', .22, -.75), blick: 178, kopf: 0, ruhig: true, emo: 'neutral', arms: 'hips', noblink: true, pitch: n }); k.actor('papa', { welt: an('fam', 1.0, -.6), blick: 180, ruhig: true, emo: 'deadpan', noblink: true, pitch: n.map(([t, v]) => [t + .12, v]), ...papaSp });
  }));

  // ================= Z5: Kueche der Leitung (st2, st3): runder Tisch mit Tischdecke bei (1.98, .62) =================
  const ABENDK = '#b9a9d8', M0 = .19 / 1400; // Heft auf dem Tisch: 19 cm breit
  const mal = f => x => { const m = /^#(..)(..)(..)$/.exec(x); return m ? `rgb(${[1, 2, 3].map(i => Math.round(parseInt(m[i], 16) * f[i - 1])).join(',')})` : x; };
  const aufTisch = (k, T0, x0 = 1.6, y0 = .5) => { const map = p => { const X = p[0] * M0, Y = p[1] * M0, q = k.p3(x0 + X * .966 + Y * .259, y0 - Y * .966 + X * .259, .75); return [q.x, q.y]; }, m = k.p3(x0 + .1, y0 - .15, .75).ppm * M0;
    k.draw(c => { c.beginPath(); for (const p of [[-10, 20], [1400, 20], [1440, 2530], [-10, 2530]]) { const q = map(p); c.lineTo(q[0] + 4, q[1] + 5); } c.closePath(); c.fillStyle = 'rgba(60,20,30,.35)'; c.fill(); HEFT.seite(c, { map, mass: m, T: T0, col, rand: 4 }); }); };
  // Blick von oben auf die Tischdecke, Mitte (x, y) in Seiteneinheiten, Zoom, Drehung; F = Lichtfarbe
  const gross = (k, [x, y, z, r], T0, f, F) => { const w = r * Math.PI / 180, cs = Math.cos(w), sn = Math.sin(w), C = F ? mal(F) : q => q, map = p => { const X = (p[0] - x) * z, Y = (p[1] - y) * z; return [960 + X * cs - Y * sn, 540 + X * sn + Y * cs]; };
    k.draw(c => { const kreis = (X, Y, R, q) => { const m = map([X, Y]); c.beginPath(); c.arc(m[0], m[1], R * z, 0, 7); c.fillStyle = C(q); c.fill(); };
      c.fillStyle = C('#f3dcb2'); c.fillRect(-60, -60, 2040, 1200); for (let i = 0; i < 15; i++) for (let j = 0; j < 13; j++) { const n = i * 13 + j; kreis(-2300 + i * 480 + (j % 2) * 240 + (rnd(n) - .5) * 110, -1300 + j * 440 + (rnd(n + 300) - .5) * 110, 78, ['#f0705c', '#fff6e4', '#6fb898'][Math.floor(rnd(n + 700) * 3)]); }
      kreis(2660, 420, 900, '#d2b489'); kreis(2600, 330, 900, '#4f9cc4'); kreis(2600, 330, 830, '#6fbfe2'); for (const [a, b, q, u] of [[2130, 170, '#e8432f', '#f2705c'], [2330, 690, '#ff9a2e', '#ffb75c'], [2560, 180, '#8ccb3e', '#aadd66']]) { kreis(a, b, 320, q); kreis(a - 60, b - 70, 170, u); }   // Obstschale der Kueche
      c.beginPath(); for (const p of [[0, 0], [1400, 0], [1400, 2480], [0, 2480]]) { const q = map(p); c.lineTo(q[0] + 16, q[1] + 22); } c.closePath(); c.fillStyle = 'rgba(80,35,30,.34)'; c.fill();
      HEFT.seite(c, { map, mass: z, T: T0, col: C }); if (f) f(c, map); }); };
  const bleistift = (X, Y, r) => (c, map) => { const [x, y] = map([X, Y]); c.translate(x, y); c.rotate(r); shape(c, rr(-13, -150, 26, 250, 5), '#ffc23e', { lw: 7, shW: 9 }); shape(c, rr(-13, -176, 26, 32, 8), '#f08a94', { lw: 6, sh: false }); shape(c, poly([[-13, 100], [13, 100], [0, 142]]), '#f0cfa8', { lw: 6, sh: false }); };
  const AUFG = ['titel', 'a1', 'r1', 'a2', 'r2', 'a3', 'r3'], ROTES = ['h1', 'h2', 'drei', 'plus', 'kreis'], leer = n => AUFG.includes(n) ? 1 : 0, fertig = n => ROTES.includes(n) ? 0 : 1;
  const st = (id, o) => ({ fahrt: 'kueche_' + id, ...o });
  const nachtfenster = k => k.draw(c => { const q = [[-.58, 1.16], [.74, 1.16], [.74, 2.12], [-.58, 2.12]].map(([x, z]) => k.p3(x, 2.62, z)); if (q.some(p => p.z < .25)) return; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#36428c'; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fill(); c.restore(); });
  // DU gaehnt am Tisch und geht. Das Heft bleibt.
  S(5, 'kueche_a', st('st2', { tint: ABENDK }), k => { nachtfenster(k);
    const g = k.w('vergisst') + .1; k.trans('fade', .3); k.mood('gemuetlich'); k.sfx('tick', .1, .4); k.sfx('tock', .7, .4); k.weg([0, .6, 'lin']); aufTisch(k, leer);
    du(k, { welt: [[0, 1.42, 1.08], [g, 1.42, 1.08], [k.d, .55, 1.95, 'lin']], blick: [[0, -60], [g, -60], [g + .35, -225]], legs: [[0, 'stand'], [g, 'walk']], emo: [[0, 'tired'], [.35, 'sleep'], [1.0, 'tired']], arms: [[0, 'mouth'], [g, 'walk']], talk: false });
  });
  S([5, 'auf'], 'kueche_a', st('st2'), k => { k.weg(.6); gross(k, k.kf([[0, 900, 1240, .405, -6], [k.d, 900, 1240, .415, -6, 'lin']]), leer, bleistift(-420, 1250, .5), [.8, .76, .9]); k.sfx('tick', .2, .35); k.sfx('tock', .8, .35); });
  S([5, 'Am'], 'kueche_a', st('st2'), k => { k.trans('dissolve', .35); k.weg(.6); gross(k, k.kf([[0, 900, 1240, .415, -6], [k.d, 900, 1240, .43, -6, 'lin']]), fertig, bleistift(-330, 1500, -1.0)); k.mood('neugierig'); k.sfx('chirp', .3, .5); });

  // ================= Z6: das Heft =================
  const sch = (k, L) => n => { const e = L[n]; return e === undefined ? 0 : e === 1 ? 1 : clamp((k.t - e[0]) / e[1]); };
  const HB = st('st2', { vig: .3 }), vor = o => Object.fromEntries(o.map(n => [n, 1]));
  // Aufgabe eins
  S(6, 'kueche_a', HB, k => {
    const g = k.w('Gurke'); k.mood('keine'); k.weg(.8); gross(k, k.kf([[0, 640, 330, 1.42, -3], [k.d, 660, 350, 1.52, -3, 'lin']]), sch(k, { titel: 1, a1: 1, r1: 1, g1: [g - .02, .32] })); k.sfx('paper', .05, .4); k.sfx('pop', g, .5); });
  // Aufgabe zwei: danach ist er eingenickt
  S([6, 'Aufgabe', 2], 'kueche_a', HB, k => {
    const g = k.w('Gurke'); k.weg(.8); gross(k, k.kf([[0, 680, 600, 1.42, 2], [k.d, 700, 615, 1.48, 2, 'lin']]), sch(k, { ...vor(['titel', 'a1', 'r1', 'g1', 'a2', 'r2']), g2: [g - .02, .32] })); k.sfx('pop', g, .5); });
  // Aufgabe drei: Fahrt am Rechenweg entlang
  S([6, 'Aufgabe', 3], 'kueche_a', HB, k => {
    const a = k.w('hat'), z = (i, d = .26) => [a - .1 + i * .165, d]; k.mood('neugierig'); k.weg(.8);
    gross(k, k.kf([[0, 700, 1000, 1.3, -1.5], [a, 700, 1010, 1.3, -1.5], [k.d, 720, 1690, 1.32, -1.5, 'io']]), sch(k, { ...vor(['g1', 'a1', 'r1', 'a2', 'r2', 'g2', 'strich', 'a3', 'r3']), weg1: z(0), weg2: z(1), pf1: z(2), weg3: z(2.4), br1: z(3.8, .2), brs: z(4.6, .1), br2: z(5, .2), br3: z(5.8, .12), sk: z(5.2, .4), noppen: z(7, .2), hoehe: z(7.6, .2), mass: z(8.2, .3), weg4: z(7.4), glas: z(8.8, .3), glasg: z(9.8, .2), probe: z(9.6, .35) }));
    for (let i = 0; i < 9; i++) k.sfx('paper', a + i * .24, .22); });
  // DU liest, die Augen wandern Zeile fuer Zeile
  S([6, 'Und'], 'kueche_a', st('st3'), k => {
    k.weg([0, .5, 'lin']); k.schaerfe(1.9, 5); const p = k.kf([[0, -.5, .3], [.3, .5, .3], [.38, -.5, .5], [.7, .5, .5], [.78, -.5, .8], [1.2, .5, .8]], 'lin');
    du(k, { welt: [1.62, .0], blick: -62, look: p, pitch: .5, emo: 'neutral', noblink: true, arms: { L: [.1, .28, 'grip', 0, 'front', undefined, .62], R: [.1, .28, 'grip', 0, 'front', undefined, .62] }, front: (c, i) => { const x = (i.aL.h[0] + i.aR.h[0]) / 2, y = (i.aL.h[1] + i.aR.h[1]) / 2; c.save(); c.translate(x, y - 8); c.scale(.8, .8); P.draw(c, 'gurke_heftdeckel'); c.restore(); for (const a of [i.aL, i.aR]) shape(c, rr(a.h[0] - 13, a.h[1] - 14, 26, 34, 12), '#e9b48a', { lw: 7, shW: 6 }); } });
  });
  // Ganz am Ende steht
  S([6, 'steht'], 'kueche_a', HB, k => {
    const g = k.w('Gurke'); k.mood('keine'); k.weg(.8); gross(k, k.kf([[0, 690, 2090, 1.36, -2.5], [g + .3, 690, 2110, 1.4, -2.5, 'lin'], [k.d, 690, 2116, 1.42, -2.5, 'lin']]), sch(k, { ...vor(['weg4', 'probe', 'glas', 'glasg', 'mass', 'sk', 'noppen', 'also']), g3: [g - .02, .3], u1: [g + .36, .14], u2: [g + .54, .14] })); k.sfx('pop', g, .6); k.sfx('swish', g + .36, .4); k.sfx('swish', g + .54, .4); });

  // ================= Z7-10: Klasse =================
  const PL = [0, .56], ZO = [1.85, 2.65]; // Platz von DU (Ansicht b), Frau Zoellner vor der Tafel (Ansicht a)
  const KI = [['jule', -1.62, 1.45, -40], ['k1', 1.55, 1.5, -140], ['k2', -1.3, 2.75, -60], ['k4', 1.3, 2.75, -115], ['k3', 0, 2.7, -90]];
  const kinder = (k, o = {}) => KI.forEach(([n, x, y, b], i) => k.actor(n, { welt: [x, y], blick: b, zu: undefined, ruhig: true, legs: 'sit', seat: 118, arms: 'lap', emo: i % 2 ? 'neutral' : 'curious', noblink: true, tiefe: .05, ...o }));
  const ROT = { arms: { L: [.05, .5, 'palm', 0, 'front', undefined, .5], R: [.1, .3, 'grip', 0, 'front', undefined, .55] }, hold: { R: { p: 'gurke_rotstift', s: .55, x: 4, y: -4 } } };
  // DU schiesst hoch
  S(7, 'e4c_klasse_b', { fahrt: 'e4c_klasse_dur' }, k => {
    k.trans('whip', .2); k.weg(0); k.schaerfe(2.6, 4); k.sfx('creak', .05, .6); kinder(k);
    du(k, { welt: [[0, ...PL], [.32, PL[0], PL[1] - .03, 'out']], blick: -70, legs: [[0, 'sit'], [.1, 'stand']], seat: 118, noblink: true, emo: [[0, 'surprised'], [.4, 'worried']], arms: [[0, 'lap'], [.1, 'shrug']], tiefe: -.05 });
  });
  S([7, 'nicht'], 'e4c_klasse_b', { fahrt: 'e4c_klasse_totb' }, k => { k.weg([0, .5, 'lin']); kinder(k); du(k, { welt: [PL[0], PL[1] - .03], blick: -90, emo: 'worried', noblink: true, arms: 'shrug' }); });
  // Rotstift: 3+
  S(8, 'e4c_klasse_b', { fahrt: 'e4c_klasse_dur', vig: .3 }, k => {
    const d = k.w('Drei'), p = k.w('plus'), L = { drei: [d - .04, .2], plus: [p + .06, .16], kreis: [p + .26, .2] }, T0 = sch(k, { ...Object.fromEntries(Object.keys(HEFT.E).filter(fertig).map(n => [n, 1])), h1: 1, h2: 1, ...L });
    k.weg(0); k.sfx('swish', d, .4); k.sfx('swish', p + .06, .4); k.sfx('swish', p + .26, .5);
    gross(k, k.kf([[0, 980, 2130, 1.36, 3], [k.d, 1010, 2130, 1.42, 3, 'lin']]), T0, (c, map) => { const n = k.t < p ? 'drei' : k.t < p + .24 ? 'plus' : 'kreis', q = map(HEFT.spitze(n, T0(n))); c.translate(...q); c.scale(1.7, 1.7); P.draw(c, 'gurke_rotstift'); });
  });
  const zoe = (k, o) => k.actor('zoellner', { welt: ZO, ruhig: true, blick: -122, emo: 'calm', ...ROT, ...o });
  S([8, 'Dafür'], 'e4c_klasse_a', { fahrt: 'e4c_klasse_zoel' }, k => { k.weg([0, .7, 'lin']); k.schaerfe(3, 4); zoe(k, { emo: 'smile', look: [0, .1] }); });
  // Stille. "Was?"
  S([8, 'hast'], 'e4c_klasse_b', { off: .46, fahrt: 'e4c_klasse_dul' }, k => { k.mood('keine'); k.weg([0, .6, 'lin']); k.schaerfe(2.6, 4); kinder(k); du(k, { welt: [PL[0], PL[1] - .03], blick: -108, emo: [[0, 'neutral'], [.5, 'surprised']], tilt: [[0, 0], [.5, 0], [.8, 7]], noblink: true, arms: 'down' }); });
  // Sie hoert sich selbst
  S([9, 'Was'], 'e4c_klasse_a', { off: .62, fahrt: 'e4c_klasse_zoel' }, k => { k.weg(.85); k.schaerfe(3, 4); k.sfx('tick', .1, .4); zoe(k, { emo: [[0, 'smile'], [.05, 'surprised'], [.5, 'deadpan']], noblink: true, look: [[0, 0, .1], [.2, 0, .1], [.32, .8, -.1]], kopf: 0 }); });
  // DU setzt sich. Keiner sagt was.
  S([10, 'Setzen'], 'e4c_klasse_b', { off: .7, fahrt: 'e4c_klasse_ueberz' }, k => { k.weg([0, .5, 'lin']); k.sfx('creak', .15, .5); kinder(k); du(k, { welt: PL, blick: -100, legs: [[0, 'stand'], [.08, 'sit']], seat: 118, emo: 'deadpan', noblink: true, arms: 'lap' }); k.actor('zoellner', { welt: [.55, -.95], blick: 125, ruhig: true, emo: 'deadpan', noblink: true, weich: 2.5, ...ROT }); });
};
