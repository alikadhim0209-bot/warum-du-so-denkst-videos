// Kapitel 24 – epilog: Mama setzt sich ins Licht. Quasts Heft. Naechster Sonntag: zwei Becher, Nummer sieben.
// Seeteile: Ansicht m0r, eigene Fahrten sets/fahrten/e2d_see_e24.py. Bildrichtung im Schwan immer: DU links (schaut nach rechts), Irmi rechts.
module.exports = (S, H) => {
  const E = require('./_teil_e')(S, H), { P, rnd, shape, line, rr, ell, poly, smooth, tube, col, shade, hand } = H, R2 = require('../../engine/rig2');
  const DU = 'du13', IRMI = 'irmi', MAMA = 'mama', QUAST = 'quast', D = Math.PI / 180;

  // ==================== KUECHE (Entwurf: Kulisse aus Folge 1; beim Tausch nur diesen Block aendern) ====================
  const KUECHE = {
    set: 'kueche_a', tint: '#f0cbb2', sitz: .5, tisch: .745,                                                     // Sitz- und Tischhoehe in m
    du: [1.98, 1.42], duBlick: -90, irmi: [1.06, .6], irmiBlick: 0, mama: [2.9, .62], mamaBlick: 180,             // DU hinten, Irmi links, Mama zuletzt rechts = genau gegenueber
    mamaVorher: [1.98, -.38], weg: [[1.98, -.42], [2.55, -.4], [3.0, .1], [2.95, .55]],                           // ihr Platz vorn, dann um den Tisch
    lampe: [2.3, .38], suppe: [[1.38, .6], [1.9, 1.0]], suppeMama: [2.5, .62],
    alle: ['kueche_pau5', [.16, .24, 'lin']], mamaNah: ['kueche_pau5', .8], irmiNah: ['kueche_pau2', .27], gang: ['kueche_pau5', .2], schulter: ['kueche_pau5', .24],
  };
  const K = KUECHE;
  // ==================== Ende KUECHE ====================

  // ---------- Requisiten ----------
  // Tischlampe; Ursprung = Fuss. o.w = Richtung des Lichts im Bild (Grad, 0 = rechts, 90 = runter, 180 = links)
  P.reg('e24_lampe', (c, o) => {
    shape(c, ell(0, -6, 46, 13), '#3f6f9a', { shW: 10 }); line(c, [[0, -10], [-20, -86], [0, -158]], 17); line(c, [[0, -10], [-20, -86], [0, -158]], 8, '#5b8fc0'); c.save(); c.translate(0, -164); c.rotate(o.w * D);
    if (o.a !== 0) { const g = c.createLinearGradient(40, 0, 470, 0), a = o.a || 1; g.addColorStop(0, `rgba(255,238,170,${.2 * a})`); g.addColorStop(1, 'rgba(255,230,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(40, -44); c.lineTo(470, -190); c.lineTo(470, 190); c.lineTo(40, 44); c.fill(); }
    shape(c, ell(46, 0, 15, 46), '#fff6cf', { lw: 6, sh: false }); shape(c, smooth([[-34, -18], [0, -30], [44, -52], [52, 0], [44, 52], [0, 30], [-34, 18]]), '#f0604d', { shW: 18 }); shape(c, ell(48, 0, 11, 44), '#fff6cf', { lw: 6, sh: false }); c.restore(); });
  P.reg('e24_suppe', (c, o) => { shape(c, smooth([[-52, -30], [-40, -4], [0, 4], [40, -4], [52, -30]]), '#5fb0d8', { shW: 12 }); shape(c, ell(0, -31, 53, 13), '#f4f7fb', { lw: 7, sh: false }); if (!o.leer) shape(c, ell(0, -29, 42, 9), '#f2b04a', { lw: 0, sh: false }); });
  P.reg('e24_kelle', c => { line(c, [[0, 24], [0, -120]], 15); line(c, [[0, 24], [0, -120]], 6, '#dfe4ee'); shape(c, smooth([[-34, -150], [34, -150], [26, -112], [0, -102], [-26, -112]]), '#c9d3dc', { lw: 8, shW: 10 }); shape(c, ell(0, -150, 34, 9), '#f2b04a', { lw: 6, sh: false }); });
  // Kuechenstuhl zum Tragen, Lehne links; Ursprung = Boden
  P.reg('e24_stuhl', (c, o) => { const h = '#d98b45'; c.scale(o.dreh2 ? -1 : 1, 1); for (const x of [-78, 58]) shape(c, rr(x, -176, 20, 176, 5), shade(h, -.12), { lw: 7, sh: false }); for (const x of [-96, 76]) shape(c, rr(x, -190, 20, 190, 5), h, { lw: 7, shW: 6 }); shape(c, rr(-100, -372, 22, 200, 8), h, { shW: 8 }); shape(c, rr(-70, -360, 18, 180, 8), shade(h, -.1), { lw: 7, sh: false }); shape(c, rr(-104, -372, 58, 44, 10), h, { shW: 10 }); shape(c, rr(-104, -300, 54, 22, 8), h, { lw: 7, sh: false }); shape(c, rr(-106, -196, 208, 26, 10), h, { shW: 10 }); shape(c, rr(-88, -212, 176, 20, 9), '#e8604c', { lw: 7, sh: false }); });
  P.reg('e24_pflaster', c => { shape(c, rr(-34, -12, 68, 24, 11), '#f0b98a', { lw: 5, sh: false, ink: '#a8683f' }); c.fillStyle = col('#d99a68'); c.fillRect(-12, -9, 24, 18); });

  P.reg('e24_ruecken', c => { for (const d of [-1, 1]) shape(c, poly([[0, 0], [d * 78, 6], [d * 78, -98], [0, -104]]), '#fffdf2', { lw: 6, sh: false }), shape(c, poly([[0, 6], [d * 76, 12], [d * 76, -92], [0, -98]]), '#3f6fb0', { shW: 12 }); line(c, [[0, 6], [0, -98]], 8, '#2f5488'); }); // offenes Heft von aussen

  // ---------- Kueche ----------
  const ESS = { L: [.05, .56, 'relax', 0, 'front', undefined, .5], R: [.05, .52, 'relax', 0, 'front', undefined, .55] };
  const duK = (k, o = {}) => k.actor(DU, { welt: K.du, blick: K.duBlick, legs: 'sit', seat: E.sitzE(k, DU, K.sitz), ruhig: true, emo: 'neutral', arms: ESS, ...o });
  const irmiK = (k, o = {}) => k.actor(IRMI, { welt: K.irmi, blick: K.irmiBlick, legs: 'sit', seat: E.sitzE(k, IRMI, K.sitz), ruhig: true, emo: 'neutral', arms: ESS, look: [0, .15], ...o });
  const mamaK = (k, o = {}) => k.actor(MAMA, { welt: K.mama, blick: K.mamaBlick, legs: 'sit', seat: E.sitzE(k, MAMA, K.sitz), ruhig: true, emo: 'neutral', arms: ESS, ...o });
  const gedeck = (k, o = {}) => { for (const [x, y] of [...K.suppe, ...(o.mama ? [K.suppeMama] : [])]) k.prop('e24_suppe', { welt: [x, y, K.tisch], s: .8, dick: .04, breit: .12, schlag: 0 }); };
  const lampe = (k, w, o = {}) => k.prop('e24_lampe', { welt: [...K.lampe, K.tisch], s: .8, w, dick: .05, breit: .1, schlag: 0, ...o });
  const schein = (k, kopf, r, a = .5) => k.draw(c => { c.globalCompositeOperation = 'soft-light'; const g = c.createRadialGradient(kopf[0], kopf[1], 0, kopf[0], kopf[1], r); g.addColorStop(0, `rgba(255,246,190,${a})`); g.addColorStop(.6, `rgba(255,236,160,${a * .6})`); g.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = g; c.fillRect(kopf[0] - r, kopf[1] - r, 2 * r, 2 * r); });
  const plapper = (t0, t1, je = .26, v = .6) => { const L = [[0, 0]]; for (let t = t0, i = 0; t < t1; t += je, i++) L.push([t, .05, 'io'], [t + je * .45, v * (.55 + .45 * rnd(i + 3)), 'io']); L.push([t1 + .05, 0, 'io']); return L; };
  const kue = (ab, f, o, fn) => S(ab, K.set, { fahrt: K[f][0], tint: K.tint, ...o }, k => { k.weg(K[f][1]); fn(k); });

  // 1 Am Abend erzaehlt sie es auch Mama
  kue(1, 'alle', {}, k => {
    k.trans('fade', .4); k.mood('ruhig'); duK(k, { look: [0, .5] }); irmiK(k, { talk: plapper(.35, k.d, .28, .5), kopf: -28, look: [.3, .1] });
    gedeck(k); lampe(k, -100, { a: .5 }); k.prop('e24_stuhl', { welt: K.mamaVorher, breit: .3 }); k.actor(MAMA, { welt: K.mamaVorher, blick: 140, legs: 'sit', seat: E.sitzE(k, MAMA, K.sitz), ruhig: true, arms: ESS });
  });
  // 2 Mama ist eine Weile still
  kue([1, 'Mama', 2], 'mamaNah', {}, k => { k.schaerfe(2.4, 5); mamaK(k, { blick: 196, noblink: true, look: [[0, -.2, .1], [1.0, -.2, .1], [1.2, -.1, .8]], pitch: [[0, 0], [1.05, 0], [1.4, .35, 'io']] }); });
  // 3 Sie traegt ihren Stuhl um den Tisch
  kue([1, 'Dann'], 'gang', {}, k => {
    const n = K.weg.length, W = K.weg.map((p, i) => [.1 + i / (n - 1) * (k.d - .15), ...p, 'lin']); duK(k, { look: [[0, -.4, .3], [.9, .3, .2], [1.7, .7, .1]], kopf: [[0, -20], [1.8, 34, 'io']] }); irmiK(k, { kopf: [[0, -46], [k.d, 0, 'io']] });
    gedeck(k); lampe(k, -100, { a: .5 }); k.actor(MAMA, { welt: W, blick: [[0, 0], [.8, 5], [1.6, 95, 'io']], ruhig: true, legs: 'walk', arms: { L: [-.05, .3, 'grip', 0, 'front', undefined, .6], R: [-.05, .3, 'grip', 0, 'front', undefined, .6] }, front: (c, i) => { c.save(); c.translate(i.neck[0] + Math.sin(i.dreh * D) * 120, i.neck[1] + 330); c.scale(.92, .92); P.draw(c, 'e24_stuhl', { dreh2: 1 }, 0); c.restore(); } }); k.sfx('streng', .15, .25);
  });
  // 4 Sie dreht die Lampe. Auf ihr eigenes Gesicht
  kue([1, 'und'], 'mamaNah', { off: -.05 }, k => {
    const z = k.w('dreht'), g = k.w('eigenes') - .15; k.schaerfe(2.6, 4); k.prop('e24_stuhl', { welt: K.mama, flip: true, breit: .3 }); const u = k.p01(z, g, 'io');
    const a = mamaK(k, { blick: 200, emo: [[0, 'neutral'], [g + .1, 'deadpan']], look: [[0, -.4, .5], [g, -.4, .5], [g + .25, -.2, .1]], arms: [[0, ESS], [z - .15, { ...ESS, L: [.1, .1, 'grip', 0, 'front', undefined, .85] }], [g + .5, ESS]] });
    lampe(k, 200 + 138 * u, { a: .5 + .5 * u }); schein(k, a.head, a.r * 3.2, .6 * u); k.sfx('squeak', z, .35); k.sfx('click', g, .35);
  });
  // 5 "Irmi, willst du noch Suppe?"
  kue(2, 'mamaNah', { off: -.08 }, k => {
    k.schaerfe(2.6, 4); k.cam([[0, 990, 520, 1.1], [k.d, 990, 520, 1.16, 'lin']]); k.prop('e24_stuhl', { welt: K.mama, flip: true });
    const a = mamaK(k, { blick: 206, emo: 'smile', look: [-.2, .05], arms: { ...ESS, R: [.45, .2, 'grip', 0, 'front', undefined, .5] }, hold: { R: { p: 'e24_kelle', s: .9 } } }); lampe(k, -22); schein(k, a.head, a.r * 3.2, .6);
  });
  // 6 "Gern."
  kue(3, 'irmiNah', { off: -.12 }, k => { k.schaerfe(2.6, 5); k.cam([1040, 530, 1.14]); gedeck(k); irmiK(k, { blick: -14, emo: [[0, 'neutral'], [.3, 'smile']], look: [.1, .1], pitch: [[0, 0], [.35, .18, 'io'], [.65, 0, 'io']] }); });
  // 7 "Das frag ich dich seit neun Jahren!"
  kue(4, 'schulter', { off: -.05 }, k => {
    const j = k.w('Jahren'); duK(k, { look: [.7, 0], kopf: 34 }); irmiK(k, { noblink: true }); gedeck(k, { mama: 1 }); k.prop('e24_stuhl', { welt: K.mama, flip: true });
    const a = mamaK(k, { emo: 'confused', arms: [[0, { ...ESS, R: [.5, .35, 'grip', 0, 'front', undefined, .4] }], [j - .1, { L: [.6, .3, 'palm'], R: [.6, .25, 'grip', 0, 'front', undefined, .5] }]], hold: { R: { p: 'e24_kelle', s: .9 } } }); lampe(k, 12); schein(k, a.head, a.r * 3.2, .55);
  });
  // 8 "Ja. Aus dem Flur."
  kue(5, 'irmiNah', { off: -.12 }, k => { const f = k.w('Aus'); k.schaerfe(2.6, 5); k.cam([[0, 1040, 530, 1.14], [k.d, 1050, 520, 1.2, 'lin']]); duK(k, { look: [[0, -.5, 0], [f + .9, -.5, 0], [f + 1.05, .6, 0]] }); gedeck(k); irmiK(k, { blick: -14, emo: [[0, 'neutral'], [f, 'deadpan']], noblink: true, look: [.1, .05] }); });

  // ==================== Quasts Heft ====================
  const QA = '#ffdcc0', QS = '#e8b48c', LEER = 'e2d_see_leer'; // Abendlicht am See
  const huttpflaster = (c, i) => { const s = Math.sin(((i && i.w) || 0) * D); c.save(); c.translate(34 + s * 70, -150); c.rotate(-.5); P.draw(c, 'e24_pflaster', {}, 0); c.restore(); }; // der Haken aus Kapitel 22
  const quast = (k, o = {}) => k.actor(QUAST, { welt: [-1.68, -2.25, .27], zu: [-1.15, -.2], legs: 'sit', seat: E.sitzE(k, QUAST, .43), ruhig: true, emo: 'deadpan', overHead: huttpflaster, ...o });
  // Aufsicht: aufgeschlagenes Heft. z = Schreibfortschritt je Zeile 0..1, stift = Zeile, an der die Hand steht, weg = Hand abgehoben
  const ZEILEN = [['Elf Uhr sieben.', 1046, 420, 560], ['Geschrei.', 1046, 540, 350], ['Berechtigt.', 1046, 690, 440]];
  const heft = (k, z, stift, weg = 0) => k.draw(c => {
    c.fillStyle = '#c98f55'; c.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? 'rgba(120,64,30,.10)' : 'rgba(255,220,160,.10)'; c.fillRect(0, i * 190, 1920, 190); line(c, [[0, i * 190], [1920, i * 190 + 4]], 5, '#a86f3c'); }
    c.translate(960, 540); c.rotate(-.025); c.translate(-960, -540); c.fillStyle = 'rgba(70,30,40,.30)'; c.beginPath(); rr(190, 90, 1590, 960, 20)(c); c.fill();
    shape(c, rr(160, 50, 1600, 970, 22), '#3f6fb0', { sh: false }); for (const x of [190, 962]) shape(c, rr(x, 76, 768, 918, 10), '#fffdf2', { lw: 7, sh: false });
    for (const x of [190, 962]) for (let i = 0; i < 12; i++) line(c, [[x + 26, 262 + i * 60], [x + 742, 262 + i * 60]], 3, '#bcd2ea'); for (const x of [270, 1026]) line(c, [[x, 90], [x, 980]], 3, '#f0a0a0');
    const g = c.createLinearGradient(880, 0, 1040, 0); g.addColorStop(0, 'rgba(90,70,120,0)'); g.addColorStop(.5, 'rgba(90,70,120,.32)'); g.addColorStop(1, 'rgba(90,70,120,0)'); c.fillStyle = g; c.fillRect(880, 80, 160, 910);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const schrift = (s, x, y, n, f) => { c.save(); c.translate(x, y); c.transform(1, -.015, -.17, 1, 0, 0); c.font = `${n}px Baloo`; c.fillStyle = f; c.fillText(s, 0, 0); c.restore(); };
    schrift('Letzter Sonntag', 296, 196, 62, '#8a5a6a'); ['7:00  Wecker. Irmgard!', '7:01  Wecker.', '7:02  Wecker.', '7:09  Frau Sommer niest.', '7:30  Tauben.', '7:31  Mehr Tauben.', '8:15  Joghurt, laut.', '8:16  Joghurt, noch lauter.', '9:00  Wecker. Immer noch.', '9:40  Huste. War ich selbst.', '10:02  Verdächtig ruhig.', '10:03  Wecker.'].forEach((s, i) => schrift(s, 292, 254 + i * 60, 40, '#5d6b95'));
    schrift('Dieser Sonntag', 1046, 196, 62, '#8a5a6a');
    ZEILEN.forEach(([s, x, y, w], i) => { const u = z[i]; if (u <= 0) return; c.save(); c.beginPath(); c.rect(x - 40, y - 110, 40 + (w + 30) * u, 160); c.clip(); schrift(s, x, y, 84, '#22357a'); c.restore(); });
    const [, x, y, w] = ZEILEN[stift], u = z[stift], px = x + (u >= 1 ? w + 30 : w * u) + weg * 60, py = y - 14 - Math.abs(Math.sin(u * 40)) * (u > 0 && u < 1 ? 20 : 0) + weg * 70;
    tube(c, [px + 170, py + 96], [px + 380, py + 400], [px + 620, py + 780], 130, '#8a9a5a'); line(c, [[px + 118, py + 122], [px + 214, py + 52]], 40); line(c, [[px + 118, py + 122], [px + 214, py + 52]], 26, '#75844a'); line(c, [[px, py], [px + 176, py - 128]], 27); line(c, [[px + 12, py - 9], [px + 172, py - 125]], 14, '#ffd23e'); line(c, [[px, py], [px + 14, py - 10]], 9, '#2b2e46'); c.save(); c.translate(px + 112, py + 26); c.scale(2.1, 2.1); hand(c, 'grip', 0, 0, -2.4, 1, 1, QS); c.restore();
  });

  // 9 In Herrn Quasts Heft
  S(6, LEER, { fahrt: 'e2d_see_el7', tint: QA, off: -.1 }, k => {
    k.trans('fade', .35); k.mood('schleich'); k.weg([.3, .7, 'lin']); quast(k, { look: [.1, .9], pitch: .55, arms: { L: [-.1, .5, 'grip', 0, 'front', undefined, .7], R: [-.1, .42, 'grip', 0, 'front', undefined, .7] }, front: (c, i) => { c.save(); c.translate(i.neck[0] + 10, i.neck[1] + 150); P.draw(c, 'e24_ruecken', {}, 0); c.restore(); } });
  });
  // 10 nur eine Zeile
  S([6, 'steht'], LEER, { fahrt: 'e2d_see_el8', off: -.05 }, k => { k.weg(.5); k.cam([[0, 880, 540, 1.02], [k.w('nur') - .3, 900, 540, 1.04, 'io'], [k.w('nur') + .5, 1130, 510, 1.17, 'io']]); heft(k, [0, 0, 0], 0, 1.6 - k.p01(k.w('Zeile'), k.d, 'io') * 1.6); k.sfx('paper', .05, .5); });
  // 11 "Elf Uhr sieben."
  S(7, LEER, { fahrt: 'e2d_see_el8', tint: QA, off: -.08 }, k => { k.weg(.5); k.schaerfe(2.4, 5); quast(k, { look: [[0, -.1, .8], [.9, -.1, .8], [1.05, 0, .1]], pitch: [[0, .35], [.95, .35], [1.3, 0, 'io']], noblink: true }); });
  // 12 "Geschrei."
  S([7, 'Geschrei'], LEER, { fahrt: 'e2d_see_el8', off: -.1 }, k => { k.weg(.5); k.cam([1130, 510, 1.17]); heft(k, [1, k.p01(.08, .72, 'lin'), 0], 1); k.sfx('snow', .08, .35); });
  // 13 "Berechtigt."
  S(8, LEER, { fahrt: 'e2d_see_el8', tint: QA, off: -.35 }, k => { k.weg(.5); k.schaerfe(2.4, 5); const b = k.w('Berechtigt'); quast(k, { look: [[0, .7, 0], [b - .12, .7, 0], [b, 0, .05]], noblink: true, tilt: [[0, 0], [b + .2, 4, 'io']] }); });
  // 14 ... und schreibt es hin
  S([8, 'Berechtigt'], LEER, { fahrt: 'e2d_see_el8', off: .72 }, k => { k.weg(.5); k.cam([1130, 540, 1.17]); heft(k, [1, 1, k.p01(0, .5, 'lin')], 2, k.p01(.55, .8, 'io') * .8); k.sfx('snow', 0, .35); k.sfx('tick', .55, .4); });

  // ==================== Naechster Sonntag, Nummer sieben ====================
  const V = 'm0r', b = E.boot('m0'), KURS = E.O.schwan.m0.kurs, TAUBE = b(-.32, .87, .62), SPAET = '#fff0dc';
  const Bart = (c, i) => { if (Math.abs(i.w) > 88) return; const g = new R2.Wickel(c, R2.kugel(i.w * .72 - 6.6 * Math.sin(i.w * D), 152)); line(g, [[-36, 72], [-24, 60], [-9, 60], [0, 63], [9, 60], [24, 60], [36, 72]], 14, '#7a4526'); }; // Kakaobart
  const becher = (o = {}) => ({ p: 'e_becher', voll: 1, s: 1.9, y: 30, ...o });
  const HALT_D = { L: [.1, .3, 'grip', 0, 'front', undefined, .7], R: [-.1, .74, 'relax', 0, 'front', undefined, .4] }, HALT_I = { R: [.1, .3, 'grip', 0, 'front', undefined, .7], L: [-.1, .74, 'relax', 0, 'front', undefined, .4] };
  const TRINK_D = { ...HALT_D, L: [-.3, -.06, 'grip', 0, 'front', undefined, .62] }, TRINK_I = { ...HALT_I, R: [-.3, -.06, 'grip', 0, 'front', undefined, .62] };
  const du = (k, o = {}) => E.See.sitzt(k, DU, V, 'du', { emo: 'smile', arms: HALT_D, hold: { L: becher() }, ...o });
  const irmi = (k, o = {}) => E.See.sitzt(k, IRMI, V, 'gegenueber', { emo: 'smile', arms: HALT_I, hold: { R: becher() }, look: [0, .12], ...o });
  const taube = (k, o = {}) => { const u = o.auf === undefined ? 0 : Math.max(0, k.t - o.auf); k.prop('pigeon', { welt: [TAUBE[0], TAUBE[1] + u * 2.2, TAUBE[2]], hoch: .13 + u * 2.0, fly: u > 0 ? 1 : 0, s: 1.05, schatten: 0, tiefe: -.05, flip: o.flip, rot: u > 0 ? -16 : 0 }); };
  // Pflaster am Hals: Punkte der Halslinie (sets/e2d_see.py), Winkel um den Hals; nur, was zur Kamera zeigt
  const HALS = [[1.62, .92, .215], [1.69, 1.1, .2], [1.695, 1.3, .185], [1.6, 1.52, .165], [1.47, 1.72, .15], [1.385, 1.95, .135]], WO = [[0, -70, 20], [0, -20, -35], [1, -100, -30], [1, -42, 40], [2, -65, -8], [3, -95, 35], [3, -30, -30], [4, -60, 25], [5, -80, -20]];
  const pflaster = k => { for (const [i, w, r] of WO) { const [x, z, R] = HALS[i], p = b(x + Math.cos(w * D) * R, Math.sin(w * D) * R, z), m = b(x, 0, z), q = k.q3.kam, a = [p[0] - m[0], p[1] - m[1]], e = [q[0] - m[0], q[1] - m[1]], cs = (a[0] * e[0] + a[1] * e[1]) / (Math.hypot(...a) * Math.hypot(...e)); if (cs > .45) k.prop('e24_pflaster', { welt: p, rot: r, s: .56, schatten: 0, tiefe: -.05, dick: .02 }); } };
  const see = (ab, f, o, fn) => S(ab, 'e2d_see_m0r', { fahrt: 'e2d_see_' + f, ...o }, fn);

  // 15 Naechster Sonntag, drei Uhr
  see(9, 'e24k', { off: -.1 }, k => { k.trans('fade', .4); k.mood('froehlich'); k.weg([.5, .1, 'lin']); irmi(k, { hold: undefined }); taube(k); du(k, { hold: undefined }); pflaster(k); k.sfx('chirp', .5, .3); });
  // 16 Nummer sieben
  see([9, 'Nummer'], 'e24a', { off: -.05 }, k => { k.weg([.2, 1, 'lin']); irmi(k); taube(k); du(k); pflaster(k); k.sfx('drip', .2, .3); });
  // 17 ein neues Pedal
  see([9, 'neues'], 'e24i', { off: -.12 }, k => { k.weg(.5); du(k, { arms: 'lap', hold: undefined }); const q = k.p3(...b(-.12, .34, .3)); k.fx('stars', { x: q.x, y: q.y, r: 90 }); k.sfx('ding', k.w('Pedal'), .5); });
  // 18 fuenfzig kleine Loecher im Hals
  see([9, 'und'], 'e24b', { off: -.03 }, k => { k.weg([0, 1, 'lin']); pflaster(k); k.sfx('wind', .2, .25); });
  // 19 Tante Irmi sitzt dir gegenueber
  see(10, 'e24d', { off: -.05 }, k => { k.mood('ruhig'); k.weg([0, .8, 'lin']); pflaster(k); irmi(k); du(k, { weich: 3 }); });
  // 20 Zwei Becher Kakao
  see([10, 'Zwei'], 'e24c', { off: -.08 }, k => {
    const t = k.w('Becher'), hd = { ...HALT_D, L: [.62, .1, 'grip', 0, 'front', undefined, .72] }, hi = { ...HALT_I, R: [.62, .1, 'grip', 0, 'front', undefined, .72] }; k.weg([.4, 1, 'lin']);
    taube(k); irmi(k, { hold: { R: becher({ dampf: 1 }) }, arms: [[0, HALT_I], [t - .1, hi], [t + .75, TRINK_I]] }); du(k, { hold: { L: becher({ dampf: 1 }) }, arms: [[0, HALT_D], [t - .1, hd], [t + .75, TRINK_D]] }); pflaster(k); k.sfx('ding', t + .3, .35);
  });
  // 21 Beide benutzt: zwei Kakaobaerte
  see([10, 'Beide'], 'e24c', { off: -.1 }, k => { k.weg(1); k.cam([960, 470, 1.2]); taube(k); irmi(k, { emo: 'deadpan', overHead: Bart, noblink: true }); du(k, { emo: 'deadpan', overHead: Bart, noblink: true }); pflaster(k); });
  // 22 Wieder die Null: DU ruft ueber den See, die Taube bleibt sitzen
  see([10, 'Du'], 'e24h', { off: -.05 }, k => {
    const n = k.w('Null'); k.weg(0); taube(k, { flip: true });
    du(k, { overHead: Bart, hold: undefined, blick: KURS + 38, emo: 'joy', talk: [[0, 0], [.25, .1], [.5, .95, 'io'], [1.35, .9], [1.55, .1, 'io'], [n + .1, 1, 'io'], [n + 1, .9], [n + 1.2, 0, 'io']], arms: { L: [.7, -.25, 'open'], R: [.7, -.25, 'open'] } });
  });
  // 23 Fuer zwei Leute reicht das
  see([10, 'Für'], 'e24g', { off: -.05 }, k => { k.weg(.3); pflaster(k); irmi(k, { overHead: Bart, pitch: [[0, 0], [.55, 0], [.85, .2, 'io'], [1.15, 0, 'io']] }); });
  // 24 Ihr redet
  see(11, 'e24f', { off: -.05 }, k => { k.weg([0, .7, 'lin']); taube(k, { flip: true }); du(k, { hold: undefined, emo: 'smile', talk: plapper(.05, k.d, .24, .7), arms: { L: [.55, .3, 'palm', 0, 'front'], R: [.3, .5, 'open', 0, 'front'] } }); irmi(k, { weich: 3 }); });
  // 25 den ganzen Nachmittag
  see([11, 'ganzen'], 'e24c', { off: -.05, tint: SPAET }, k => { k.weg([.6, .2, 'lin']); taube(k); irmi(k, { emo: 'smile', talk: plapper(.1, 1.4, .26, .6), arms: { R: [.5, .15, 'open', 0, 'front'], L: [.3, .4, 'open', 0, 'front'] }, hold: undefined }); du(k, { emo: 'joy' }); pflaster(k); });
  // 26 Am Ufer: Quast horcht
  const HORCHT = { welt: [.75, 8.7], ruhig: true, arms: { L: [.24, .95, 'relax'], R: [.46, -.5, 'open', 0, 'front', undefined, .05] } };
  see([11, 'Am'], 'e24n', { off: -.08, tint: SPAET }, k => { k.weg(.5); k.schaerfe(4, 4); k.actor(QUAST, { ...HORCHT, blick: 98, emo: 'deadpan', noblink: true, overHead: huttpflaster, kopf: [[0, 0], [.5, 0], [1.0, -22, 'io']] }); });
  // 27 nur eine alte Frau
  see([11, 'nur'], 'e24l', { off: -.05, tint: SPAET }, k => { k.weg([0, 1, 'lin']); irmi(k); du(k); k.actor(QUAST, { ...HORCHT, blick: 88 }); });
  // 28 die mitten auf dem See lacht: die Taube fliegt erst jetzt
  see([11, 'mitten'], 'e24c', { off: -.05, tint: SPAET }, k => {
    const l = k.w('lacht') - .1; k.weg([.7, 1, 'lin']); taube(k, { auf: l + .18 }); irmi(k, { emo: [[0, 'smile'], [l, 'laugh']], tilt: [[0, 0], [l, 0], [l + .3, 9, 'io']], pitch: [[0, 0], [l, 0], [l + .3, -.35, 'io']], arms: [[0, 'lap'], [l, { R: [-.35, .5, 'open', 0, 'front'], L: [-.2, .75, 'relax', 0, 'front'] }]], hold: undefined });
    du(k, { emo: [[0, 'joy'], [l + .5, 'laugh']] }); pflaster(k); k.sfx('laugh', l, .6); k.sfx('flap', l + .2, .6);
  });
  // 29 Was macht eigentlich mein kaputter Wecker?
  see(12, 'e24d', { off: -.1 }, k => { k.mood('gemuetlich'); k.weg([.3, 1, 'lin']); pflaster(k); irmi(k, { emo: [[0, 'neutral'], [1.4, 'smile']], tilt: [[0, 0], [1.4, 0], [1.9, 5, 'io']] }); du(k, { weich: 3 }); });
  // 30 Der war nie kaputt
  see(13, 'e24h', { off: -.08 }, k => { k.weg(.6); taube(k, { flip: true }); du(k, { emo: 'deadpan' }); });
  // 31 Neun Jahre lang
  see([13, 'Der', 2], 'e24f', { off: -.08 }, k => { k.weg([.2, .9, 'lin']); taube(k, { flip: true }); const n = k.w('Neun'); du(k, { emo: [[0, 'neutral'], [n, 'deadpan']], arms: [[0, HALT_D], [.5, { ...HALT_D, R: [.5, .25, 'palm', 0, 'front'] }], [n + .3, HALT_D]], noblink: true }); irmi(k, { weich: 3 }); });
  // 32 Und da hat keiner was gesagt?
  see(14, 'e24g', { off: -.1 }, k => { k.weg([.2, .8, 'lin']); pflaster(k); irmi(k, { emo: [[0, 'deadpan'], [.9, 'annoyed']], noblink: true }); });
  // 33 Doch. Herr Quast
  see(15, 'e24h', { off: -.08 }, k => { k.weg(1); taube(k, { flip: true }); du(k, { emo: 'deadpan', pitch: [[0, 0], [.1, 0], [.3, .2, 'io'], [.55, 0, 'io']], noblink: true }); });
  // 34 Dreihundertmal. Durch die Hecke
  see([15, 'Dreihundertmal'], 'e24c', { off: -.08 }, k => { k.weg(1); k.cam([960, 480, 1.16]); taube(k); irmi(k, { emo: 'deadpan', noblink: true }); du(k, { emo: 'deadpan', noblink: true }); pflaster(k); });
  // 35 Schluck Kakao
  see(16, 'e24d', { off: -.1 }, k => { const t = k.w('Schluck') - .45; k.weg([.6, 1, 'lin']); pflaster(k); irmi(k, { emo: [[0, 'deadpan'], [t + .5, 'calm'], [t + 1.55, 'deadpan']], arms: [[0, HALT_I], [t, TRINK_I], [t + 1.35, HALT_I]], overHead: (c, i) => { if (k.t > t + .9) Bart(c, i); } }); du(k, { weich: 3 }); k.sfx('sip', t + .5, .7); });
  // 36 Dann soll er mich angucken
  see(17, 'e24g', { off: -.2 }, k => { k.weg([.2, .6, 'lin']); pflaster(k); irmi(k, { emo: 'deadpan', overHead: Bart, noblink: true, look: [0, 0] }); });
  // 37 Schlussbild: steht
  see([17, 'redet'], 'e24k', { off: .82 }, k => { k.mood('ende'); k.weg(0); irmi(k); taube(k); du(k); pflaster(k); });
};
