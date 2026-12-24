// Kapitel 24 – epilog: Mama setzt sich ins Licht. Quasts Heft. Naechster Sonntag: zwei Becher, Nummer sieben.
// Seeteile: Ansicht m0r, eigene Fahrten sets/fahrten/e2d_see_e24.py. Bildrichtung im Schwan immer: DU links (schaut nach rechts), Irmi rechts.
module.exports = (S, H) => {
  const E = require('./_teil_e')(S, H), { P, rnd, shape, line, rr, ell, poly, smooth, tube, col, shade, hand } = H, R2 = require('../../engine/rig2'), { fig, nachtlicht } = require('./_ep2.js')(H);
  const DU = 'du13', IRMI = 'irmi', MAMA = 'mama', QUAST = 'quastangel', D = Math.PI / 180;

  // ==================== KUECHE (Fahrten kueche_e2k*, Plaetze wie in 05_abendbrot.js) ====================
  // Vorher: DU links, Irmi rechts, Mama hinten. Dann traegt Mama ihren Stuhl vorn herum auf DUs Seite, DU rutscht nach hinten: sie sitzt Irmi genau gegenueber.
  const K = { set: 'kueche_a', links: [1.12, .62, 4], rechts: [2.84, .62, 176], hinten: [2.02, 1.44, -90], duNeu: [1.75, 1.42, -40], duEng: [1.5, 1.42, -40], weg: [[2.7, -.3], [1.75, -.32]], h: .5, tisch: .77, abend: .3 };

  // ---------- Requisiten ----------
  P.reg('e24_kelle', c => { line(c, [[0, 24], [0, -120]], 15); line(c, [[0, 24], [0, -120]], 6, '#dfe4ee'); shape(c, smooth([[-34, -150], [34, -150], [26, -112], [0, -102], [-26, -112]]), '#c9d3dc', { lw: 8, shW: 10 }); shape(c, ell(0, -150, 34, 9), '#f2b04a', { lw: 6, sh: false }); });
  // Kuechenstuhl zum Tragen, Lehne links; Ursprung = Boden
  P.reg('e24_stuhl', (c, o) => { const h = '#d98b45'; c.scale(o.dreh2 ? -1 : 1, 1); for (const x of [-78, 58]) shape(c, rr(x, -176, 20, 176, 5), shade(h, -.12), { lw: 7, sh: false }); for (const x of [-96, 76]) shape(c, rr(x, -190, 20, 190, 5), h, { lw: 7, shW: 6 }); shape(c, rr(-100, -372, 22, 200, 8), h, { shW: 8 }); shape(c, rr(-70, -360, 18, 180, 8), shade(h, -.1), { lw: 7, sh: false }); shape(c, rr(-104, -372, 58, 44, 10), h, { shW: 10 }); shape(c, rr(-104, -300, 54, 22, 8), h, { lw: 7, sh: false }); shape(c, rr(-106, -196, 208, 26, 10), h, { shW: 10 }); shape(c, rr(-88, -212, 176, 20, 9), '#e8604c', { lw: 7, sh: false }); });
  P.reg('e24_pflaster', c => { shape(c, rr(-34, -12, 68, 24, 11), '#f0b98a', { lw: 5, sh: false, ink: '#a8683f' }); c.fillStyle = col('#d99a68'); c.fillRect(-12, -9, 24, 18); });

  P.reg('e24_ruecken', c => { for (const d of [-1, 1]) shape(c, poly([[0, 0], [d * 78, 6], [d * 78, -98], [0, -104]]), '#fffdf2', { lw: 6, sh: false }), shape(c, poly([[0, 6], [d * 76, 12], [d * 76, -92], [0, -98]]), '#3f6fb0', { shW: 12 }); line(c, [[0, 6], [0, -98]], 8, '#2f5488'); }); // offenes Heft von aussen

  // ---------- Kueche ----------
  const T = { L: [.55, .4, 'relax', 0, 'front', 0, .4], R: [.45, .45, 'relax', 0, 'front', 0, .4] };
  const sitzt = (k, n, p, o = {}) => fig(k, n, p[0], p[1], p[2], { h: K.h, arms: T, ...o });
  const stuhlK = (k, p, o = {}) => k.prop('e24_stuhl', { welt: [p[0], p[1] + .02], s: .95, breit: .3, ...o }); // Mamas (spaeter DUs) Stuhl hinten am Tisch
  const essen = (k, wo = [[1.62, .55], [2.34, .5], [1.98, .98]]) => { for (const [x, y] of wo) k.prop('e2_teller', { welt: [x, y, K.tisch], s: .5, schatten: 0 }); };
  const lampe = (k, o = {}) => k.prop('e2_lampe', { welt: [2.3, .88, .75], s: .62, an: .8, kopf: 0, weit: 420, schatten: 0, ...o });
  // Lampenlicht auf dem Gesicht: hellt Farben auf, dunkle Linien bleiben dunkel
  const hell = (k, a, u = 1) => u > .01 && k.draw(c => { c.globalCompositeOperation = 'color-dodge'; const x = a.head[0] + a.r * .35, y = a.head[1], R = a.r * 1.35, g = c.createRadialGradient(x, y, a.r * .2, x, y, R); g.addColorStop(0, `rgba(${[118, 104, 96].map(v => Math.round(v * u))},1)`); g.addColorStop(.55, `rgba(${[74, 62, 52].map(v => Math.round(v * u))},1)`); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); });
  const plapper = (t0, t1, je = .26, v = .6) => { const L = [[0, 0]]; for (let t = t0, i = 0; t < t1; t += je, i++) L.push([t, .05, 'io'], [t + je * .45, v * (.55 + .45 * rnd(i + 3)), 'io']); L.push([t1 + .05, 0, 'io']); return L; };
  const kue = (ab, f, o, fn) => S(ab, K.set, { fahrt: 'kueche_' + f, ...o }, k => { fn(k); nachtlicht(k, K.abend); });

  // 1 Am Abend erzaehlt sie es auch Mama
  kue(1, 'e2k1', {}, k => {
    k.trans('fade', .4); k.mood('ruhig'); k.weg([0, .5, 'lin']); stuhlK(k, K.hinten); sitzt(k, MAMA, K.hinten, { look: [.6, .1], kopf: 24 }); essen(k); lampe(k);
    sitzt(k, DU, K.links, { look: [.3, .2], talk: 0 }); sitzt(k, IRMI, K.rechts, { talk: plapper(.35, k.d, .28, .5), kopf: 26 });
  });
  // 2 Mama ist eine Weile still. Noch an ihrem alten Platz
  kue([1, 'Mama', 2], 'e2k6', {}, k => { k.weg(0); k.cam([1060, 600, 1.14]); stuhlK(k, K.hinten); sitzt(k, MAMA, K.hinten, { noblink: true, look: [[0, .5, .1], [1.0, .5, .1], [1.2, 0, .8]], kopf: [[0, 14], [1.0, 14], [1.4, 0, 'io']], pitch: [[0, 0], [1.05, 0], [1.4, .35, 'io']] }); essen(k); lampe(k); });
  // 3 Sie traegt ihren Stuhl um den Tisch (wie Irmi im Kapitel Abendbrot)
  kue([1, 'Dann'], 'e2k1', {}, k => {
    k.weg([.5, .8, 'lin']); const [a, b] = K.weg, u = k.p01(0, k.d, 'lin'), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; essen(k); lampe(k);
    sitzt(k, DU, K.links, { emo: 'deadpan', look: [[0, .7, 0], [k.d, .2, -.2]], talk: 0 }); sitzt(k, IRMI, K.rechts, { look: [-.6, 0], kopf: 20 });
    fig(k, MAMA, x, y, 180, { legs: 'walk', emo: 'determined', arms: { L: [.05, .34, 'grip', 0, 'front', undefined, .75], R: [.05, .3, 'grip', 0, 'front', undefined, .75] } }); k.prop('e24_stuhl', { welt: [x - .56, y - .06, .16 + Math.sin(k.t * 8) * .015], s: .95, dreh2: 1, schatten: 0 }); k.sfx('creak', .1, .3);
  });
  // 4 Sie dreht die Lampe. Auf ihr eigenes Gesicht
  kue([1, 'und'], 'e2k5', { off: -.05 }, k => {
    const z = k.w('dreht'), g = k.w('eigenes') - .1, u = k.p01(z, g, 'io'); k.weg(0); k.cam([960, 512, 1.055]); k.sfx('thud', .02, .5); stuhlK(k, K.duNeu); sitzt(k, DU, K.duNeu, { emo: 'deadpan', look: [-.4, .1], talk: 0 });
    const a = sitzt(k, MAMA, [.93, .9, 4], { z: -.12, emo: [[0, 'neutral'], [g + .1, 'deadpan']], look: [[0, .5, .4], [g, .5, .4], [g + .25, .2, 0]], arms: [[0, T], [z - .15, { L: T.L, R: [.3, .1, 'grip', 0, 'front', undefined, .8] }], [g + .5, T]] });
    hell(k, a, u); lampe(k, { welt: [1.73, .42, .75], kopf: -78 * u, s: .56, an: .6 + .2 * u }); k.sfx('squeak', z, .4); k.sfx('click', g, .3);
  });
  // 5 "Irmi, willst du noch Suppe?"
  kue(2, 'e2k3', { off: -.08 }, k => {
    k.weg(0); stuhlK(k, K.duEng); sitzt(k, DU, K.duEng, { talk: 0, look: [-.3, .1] }); essen(k, [[1.62, .55], [2.34, .5]]); lampe(k, { kopf: -78 });
    hell(k, sitzt(k, MAMA, K.links, { emo: 'smile', arms: { L: T.L, R: [.62, .25, 'grip', 0, 'front', undefined, .35] }, hold: { R: { p: 'e24_kelle', s: .9 } } }), 1); sitzt(k, IRMI, K.rechts, { weich: 3 });
  });
  // 6 "Gern."
  kue(3, 'e2k4', { off: -.12 }, k => { k.weg(0); sitzt(k, IRMI, K.rechts, { emo: [[0, 'neutral'], [.3, 'smile']], look: [-.4, .1], pitch: [[0, 0], [.35, .18, 'io'], [.65, 0, 'io']] }); });
  // 7 "Das frag ich dich seit neun Jahren!"
  kue(4, 'e2k1', { off: -.05 }, k => {
    const j = k.w('Jahren'); k.weg([.75, 1, 'lin']); stuhlK(k, K.duNeu); sitzt(k, DU, K.duNeu, { talk: 0, look: [-.5, 0], kopf: [[0, -20], [k.d, -20]] }); essen(k, [[1.62, .55], [2.34, .5]]); lampe(k, { kopf: -78 });
    hell(k, sitzt(k, MAMA, K.links, { emo: 'confused', arms: [[0, { L: T.L, R: [.8, .5, 'grip', 0, 'front', undefined, .3] }], [j - .1, { L: [.8, .1, 'palm'], R: [.85, .3, 'grip', 0, 'front', undefined, .3] }]], hold: { R: { p: 'e24_kelle', s: .9 } } }), .9); sitzt(k, IRMI, K.rechts, { noblink: true });
  });
  // 8 "Ja. Aus dem Flur."
  kue(5, 'e2k4', { off: -.12 }, k => { k.weg(0); k.cam([[0, 965, 519, 1.04], [k.d, 975, 490, 1.1, 'lin']]); sitzt(k, IRMI, K.rechts, { emo: [[0, 'neutral'], [k.w('Aus'), 'deadpan']], noblink: true, look: [-.4, .05] }); });

  // ==================== Quasts Heft ====================
  const QS = '#e8b48c', LEER = 'e2d_see_leer'; // Abendlicht am See
  const huttpflaster = (c, i) => { const s = Math.sin(((i && i.w) || 0) * D); c.save(); c.translate(46 + s * 60, -108); c.rotate(.3); P.draw(c, 'e24_pflaster', {}, 0); c.restore(); }; // der Haken aus Kapitel 22
  const quast = (k, o = {}) => k.actor(QUAST, { welt: [0, 1].map(i => k.q3.kam[i] + ([-1.68, -2.25][i] - k.q3.kam[i]) * 1.16).concat(.27), zu: [-1.15, -.2], legs: 'sit', seat: E.sitzE(k, QUAST, .43), ruhig: true, emo: 'deadpan', overHead: huttpflaster, ...o });
  // Aufsicht auf die rechte Seite. u = geschriebene Breite 0..1 der einen Zeile (EINS = bis "Geschrei."), weg = Hand abgehoben
  const SATZ = ['Elf Uhr sieben. Geschrei.', 'Elf Uhr sieben. Geschrei. Berechtigt.'], GR = 43; let mass = null;
  const breite = (c, i) => { if (!mass) { c.save(); c.font = GR + 'px Baloo'; mass = SATZ.map(q => c.measureText(q).width); c.restore(); } return mass[i]; };
  const heft = (k, uu, weg = 0) => { k.draw(c => {
    const w1 = breite(c, 1), E1 = breite(c, 0) / w1, u = uu <= 1 ? uu * E1 : E1 + .015 + (1 - E1 - .015) * (uu - 1); // 0..1 = erster Teil, 1..2 = "Berechtigt."
    c.fillStyle = '#c98f55'; c.fillRect(0, 0, 1920, 1080); c.translate(960, 540); c.scale(1.62, 1.62); c.rotate(-.02); c.translate(-1235, -400); for (let i = 0; i < 6; i++) line(c, [[0, i * 190], [2100, i * 190]], 5, '#a86f3c');
    c.fillStyle = 'rgba(70,30,40,.30)'; c.beginPath(); rr(190, 90, 1590, 960, 20)(c); c.fill();
    shape(c, rr(160, 50, 1600, 970, 22), '#3f6fb0', { sh: false }); for (const x of [190, 962]) shape(c, rr(x, 76, 768, 918, 10), '#fffdf2', { lw: 7, sh: false });
    for (const x of [190, 962]) for (let i = 0; i < 12; i++) line(c, [[x + 26, 262 + i * 60], [x + 742, 262 + i * 60]], 3, '#bcd2ea'); line(c, [[270, 90], [270, 980]], 3, '#f0a0a0');
    const g = c.createLinearGradient(880, 0, 1040, 0); g.addColorStop(0, 'rgba(90,70,120,0)'); g.addColorStop(.5, 'rgba(90,70,120,.32)'); g.addColorStop(1, 'rgba(90,70,120,0)'); c.fillStyle = g; c.fillRect(880, 80, 160, 910);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const schrift = (q, x, y, n, f) => { c.save(); c.translate(x, y); c.transform(1, 0, -.17, 1, 0, 0); c.font = `${n}px Baloo`; c.fillStyle = f; c.fillText(q, 0, 0); c.restore(); };
    ['7:00  Wecker. Irmgard!', '7:01  Wecker.', '7:02  Wecker.', '7:09  Frau Sommer niest.', '7:30  Tauben.', '7:31  Mehr Tauben.', '8:15  Joghurt, laut.', '8:16  Joghurt, noch lauter.', '9:00  Wecker. Immer noch.', '9:40  Huste. War ich selbst.', '10:02  Verdächtig ruhig.', '10:03  Wecker.'].forEach((q, i) => schrift(q, 330, 255 + i * 60, 42, '#5d6b95'));
    schrift('Dieser Sonntag', 1010, 190, 58, '#8a5a6a'); const x = 1006, y = 375, w = w1 * u; if (u > 0) { c.save(); c.beginPath(); c.rect(x - 30, y - 60, 30 + w + 6, 90); c.clip(); schrift(SATZ[1], x, y, GR, '#22357a'); c.restore(); }
    const px = x + w + 6 + weg * 30, py = y - 6 + weg * 60; c.translate(px, py); c.scale(.8, .8); tube(c, [170, 96], [380, 400], [620, 780], 130, '#6f8a4a'); line(c, [[118, 122], [214, 52]], 40); line(c, [[118, 122], [214, 52]], 26, '#8fa866'); line(c, [[0, 0], [176, -128]], 27); line(c, [[12, -9], [172, -125]], 14, '#ffd23e'); line(c, [[0, 0], [14, -10]], 9, '#2b2e46'); c.translate(112, 26); c.scale(2.1, 2.1); hand(c, 'grip', 0, 0, -2.4, 1, 1, QS);
  }); nachtlicht(k, .12); };

  // 9 In Herrn Quasts Heft
  S(6, LEER, { fahrt: 'e2d_see_el7', off: -.1 }, k => {
    k.trans('fade', .35); k.mood('schleich'); k.weg([.3, .7, 'lin']); nachtlicht(k, .18); quast(k, { look: [.1, .9], pitch: .55, arms: { L: [-.1, .5, 'grip', 0, 'front', undefined, .7], R: [-.1, .42, 'grip', 0, 'front', undefined, .7] }, front: (c, i) => { c.save(); c.translate(i.neck[0] + 10, i.neck[1] + 150); P.draw(c, 'e24_ruecken', {}, 0); c.restore(); } });
  });
  // 10 nur eine Zeile
  S([6, 'steht'], LEER, { fahrt: 'e2d_see_el8', off: -.05 }, k => { k.weg(.5); k.cam([[0, 960, 540, 1], [k.d, 975, 530, 1.05, 'lin']]); heft(k, 0, 1.5 - k.p01(k.w('Zeile') - .1, k.d, 'io') * 1.5); k.sfx('paper', .05, .5); });
  // 11 "Elf Uhr sieben. Geschrei."
  S(7, LEER, { fahrt: 'e2d_see_el8', off: -.08 }, k => { const g = k.w('Geschrei') - .1; k.weg(.5); k.schaerfe(2.4, 5); quast(k, { look: [[0, -.1, .8], [.8, -.1, .8], [.95, 0, .1]], pitch: [[0, .35], [.85, .35], [g, 0, 'io']], noblink: true }); nachtlicht(k, .18); k.sfx('snow', .2, .25); });
  // 12 Punkt. Der Stift bleibt stehen
  S([7, 'Geschrei'], LEER, { fahrt: 'e2d_see_el8', off: .62 }, k => { k.weg(.5); k.cam([975, 530, 1.05]); heft(k, .93 + .07 * k.p01(0, .2, 'lin')); k.sfx('tick', .22, .4); });
  // 13 "Berechtigt."
  S(8, LEER, { fahrt: 'e2d_see_el8', off: -.1 }, k => { k.weg(.5); k.schaerfe(2.4, 5); quast(k, { look: [[0, .5, 0], [.1, 0, .05]], noblink: true, tilt: [[0, 0], [.4, 4, 'io']] }); nachtlicht(k, .18); });
  // 14 ... und schreibt es dahinter
  S([8, 'Berechtigt'], LEER, { fahrt: 'e2d_see_el8', off: .86 }, k => { k.weg(.5); k.cam([975, 530, 1.05]); heft(k, 1 + k.p01(0, .42, 'lin')); k.sfx('snow', 0, .35); k.sfx('tick', .44, .4); });

  // ==================== Naechster Sonntag, Nummer sieben ====================
  const V = 'm0r', b = E.boot('m0'), KURS = E.O.schwan.m0.kurs, TAUBE = b(-1.25, -.25, .74);
  const Bart = (c, i) => { if (Math.abs(i.w) > 88) return; const g = new R2.Wickel(c, R2.kugel(i.w * .72 - 6.6 * Math.sin(i.w * D), 152)); line(g, [[-36, 72], [-24, 60], [-9, 60], [0, 63], [9, 60], [24, 60], [36, 72]], 14, '#7a4526'); }; // Kakaobart
  const becher = (o = {}) => ({ p: 'e_becher', voll: 1, s: 1.9, y: 30, ...o });
  const HALT_D = { L: [.1, .3, 'grip', 0, 'front', undefined, .7], R: [-.1, .74, 'relax', 0, 'front', undefined, .4] }, HALT_I = { R: [.1, .3, 'grip', 0, 'front', undefined, .7], L: [-.1, .74, 'relax', 0, 'front', undefined, .4] };
  const TRINK_D = { ...HALT_D, L: [-.3, -.06, 'grip', 0, 'front', undefined, .62] }, TRINK_I = { ...HALT_I, R: [-.3, -.06, 'grip', 0, 'front', undefined, .62] };
  const du = (k, o = {}) => E.See.sitzt(k, DU, V, 'du', { emo: 'smile', arms: HALT_D, hold: { L: becher() }, ...o });
  const irmi = (k, o = {}) => E.See.sitzt(k, IRMI, V, 'gegenueber', { emo: 'smile', arms: HALT_I, hold: { R: becher() }, look: [0, .12], ...o });
  // Von vorn im Boot: Oberschenkel kommen auf die Kamera zu (Blick von oben), sonst wirkt die Figur wie stehend
  const schoss = (k, name) => (c, i) => { const s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D), L = i.B.leg, w = i.B.lw * 1.16, h = k.E.cast[name].pants || '#33336b'; if (z < .3) return;
    for (const d of s >= 0 ? [1, -1] : [-1, 1]) { const x = i.hip[0] + d * i.B.tw * .2 * z, y = i.hip[1] - 4, kx = i.hip[0] + d * i.B.tw * .31 * z + s * L * .34, ky = i.hip[1] + L * .27;
      const r0 = w * .47, r1 = w * .56, dx = kx - x, dy = ky - y, n = Math.hypot(dx, dy), al = Math.atan2(dy, dx), be = Math.acos((r0 - r1) / n);
      shape(c, q => { q.moveTo(x + Math.cos(al + be) * r0, y + Math.sin(al + be) * r0); q.arc(x, y, r0, al + be, al - be + Math.PI * 2); q.arc(kx, ky, r1, al - be, al + be); q.closePath(); }, shade(h, .06), { lw: 9, shW: 16 }); } };
  const taube = (k, o = {}) => { const u = o.auf === undefined ? 0 : Math.max(0, k.t - o.auf); k.prop('pigeon', { welt: [TAUBE[0], TAUBE[1] + u * 2.2, TAUBE[2]], hoch: .13 + u * 2.0, fly: u > 0 ? 1 : 0, s: 1.05, schatten: 0, tiefe: -.05, flip: o.flip, rot: u > 0 ? -16 : 0 }); };
  // Pflaster am Hals: Punkte der Halslinie (sets/e2d_see.py), Winkel um den Hals; nur, was zur Kamera zeigt
  const HALS = [[1.62, .92, .215], [1.69, 1.1, .2], [1.695, 1.3, .185], [1.6, 1.52, .165], [1.47, 1.72, .15], [1.385, 1.95, .135]], WO = [[0, -70, 20], [0, -20, -35], [1, -100, -30], [1, -42, 40], [2, -65, -8], [3, -95, 35], [3, -30, -30], [4, -60, 25], [5, -80, -20], [0, -165, 15], [1, 172, -35], [2, -150, 30], [3, 178, -12], [4, -160, 35], [5, 170, -25]];
  const pflaster = k => { for (const [i, w, r] of WO) { const [x, z, R] = HALS[i], p = b(x + Math.cos(w * D) * R, Math.sin(w * D) * R, z), m = b(x, 0, z), q = k.q3.kam, a = [p[0] - m[0], p[1] - m[1]], e = [q[0] - m[0], q[1] - m[1]], cs = (a[0] * e[0] + a[1] * e[1]) / (Math.hypot(...a) * Math.hypot(...e)); if (cs > .7) k.prop('e24_pflaster', { welt: p, rot: r, s: .5, schatten: 0, tiefe: -.05, dick: .02 }); } };
  // Ab "den ganzen Nachmittag" bleibt es spaet: warmes Licht bis zum Schluss
  const warm = k => k.screen(c => { c.save(); const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, 'rgba(255,150,60,.62)'); g.addColorStop(.5, 'rgba(255,176,92,.42)'); g.addColorStop(1, 'rgba(255,150,80,.3)'); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.fillRect(-60, -60, 2040, 1200); c.restore(); });
  const glut = k => k.draw(c => { const g = c.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, 'rgba(255,178,120,.5)'); g.addColorStop(.45, 'rgba(255,206,130,.42)'); g.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g; c.fillRect(-60, -60, 2040, 700); }); // Abendhimmel hinter den Figuren
  const see = (ab, f, { spaet, ...o }, fn) => S(ab, 'e2d_see_m0r', { fahrt: 'e2d_see_' + f, ...o, ...(spaet ? { tint: '#ffe8cc' } : {}) }, k => { if (spaet) glut(k); fn(k); if (spaet) warm(k); });

  // 15 Naechster Sonntag, drei Uhr
  see(9, 'e24k', { off: .1 }, k => { k.trans('fade', .4); k.mood('froehlich'); k.weg([.5, .1, 'lin']); irmi(k, { hold: undefined }); taube(k); du(k, { hold: undefined }); pflaster(k); k.sfx('chirp', .5, .3); });
  // 16 Nummer sieben
  see([9, 'Nummer'], 'e24a', { off: -.05 }, k => { k.weg([.2, 1, 'lin']); irmi(k); taube(k); du(k); pflaster(k); k.sfx('drip', .2, .3); });
  // 17 ein neues Pedal
  see([9, 'neues'], 'e24i', { off: -.12 }, k => { k.weg(.5); du(k, { arms: 'lap', hold: undefined }); const q = k.p3(...b(-.12, .34, .3)); k.fx('stars', { x: q.x, y: q.y, r: 90 }); k.sfx('ding', k.w('Pedal'), .5); });
  // 18 fuenfzig kleine Loecher im Hals
  see([9, 'und'], 'e24b', { off: -.03 }, k => { k.weg([0, 1, 'lin']); taube(k); du(k, { mid: schoss(k, DU) }); irmi(k); pflaster(k); k.sfx('wind', .2, .25); });
  // 19 Tante Irmi sitzt dir gegenueber
  see(10, 'e24d', { off: -.05 }, k => { k.mood('ruhig'); k.weg([0, .8, 'lin']); pflaster(k); irmi(k, { mid: schoss(k, IRMI) }); du(k, { weich: 3 }); });
  // 20 Zwei Becher Kakao: anstossen, dann trinken beide
  see([10, 'Zwei'], 'e24c', { off: -.25 }, k => {
    const t = .5, v = k.kf([[0, .7], [t, .53, 'io'], [t + .3, .53], [t + .6, .62, 'io']]), ort = x => E.See.im(V, [x, .34, .06]), hin = a => ({ ...a, [a === HALT_D ? 'L' : 'R']: [.1, .12, 'grip', 0, 'front', undefined, .95] }); k.weg(1); k.cam([960, 480, 1.16]); taube(k);
    irmi(k, { welt: ort(v), arms: [[0, HALT_I], [.06, hin(HALT_I)], [t + .28, TRINK_I]], emo: [[0, 'smile'], [t + .5, 'calm']] }); du(k, { welt: ort(-v), arms: [[0, HALT_D], [.06, hin(HALT_D)], [t + .28, TRINK_D]], emo: [[0, 'smile'], [t + .5, 'calm']] }); pflaster(k); k.sfx('ding', t, .4); k.sfx('sip', t + .65, .5);
  });
  // 21 Beide benutzt: zwei Kakaobaerte
  see([10, 'Beide'], 'e24c', { off: -.1 }, k => { k.weg(1); k.cam([960, 470, 1.2]); taube(k); irmi(k, { emo: 'deadpan', overHead: Bart, noblink: true }); du(k, { emo: 'deadpan', overHead: Bart, noblink: true }); pflaster(k); });
  // 22 Wieder die Null: derselbe Knopf wie in Kapitel 17
  see([10, 'Du'], 'e24h', { off: -.05 }, k => { k.weg(0); k.screen(c => { c.save(); c.translate(960, 545); c.scale(1.62, 1.62); P.draw(c, 'e2_knopf', { zahl: k.kf([[0, 60], [.15, 60], [.75, 0, 'io']]) }); c.restore(); }); for (let i = 0; i < 4; i++) k.sfx('click', .2 + i * .15, .5); });
  // 23 DU ruft ueber den See, die Taube hinter ihm bleibt sitzen
  see([10, 'Null'], 'e24h', { off: -.05 }, k => { k.weg(0); taube(k); du(k, { overHead: Bart, hold: undefined, blick: KURS + 30, emo: 'joy', talk: [[0, .2], [.15, 1, 'io'], [.85, .9], [1.0, .1, 'io']], arms: { L: [.7, -.25, 'open'], R: [.7, -.25, 'open'] } }); });
  // 23b Fuer zwei Leute reicht das
  see([10, 'Für'], 'e24g', { off: .0 }, k => { k.weg(.3); pflaster(k); irmi(k, { overHead: Bart, pitch: [[0, 0], [.55, 0], [.85, .2, 'io'], [1.15, 0, 'io']] }); });
  // 24 Ihr redet
  see(11, 'e24f', { off: -.05 }, k => { k.weg([0, .7, 'lin']); taube(k); du(k, { mid: schoss(k, DU), overHead: Bart, hold: undefined, emo: 'smile', talk: plapper(.05, k.d, .24, .7), arms: { L: [.55, .3, 'palm', 0, 'front'], R: [.3, .5, 'open', 0, 'front'] } }); irmi(k, { weich: 3 }); });
  // 25 den ganzen Nachmittag
  see([11, 'ganzen'], 'e24c', { off: -.05, spaet: 1 }, k => { k.weg([.6, .2, 'lin']); taube(k); irmi(k, { emo: 'smile', talk: plapper(.1, 1.4, .26, .6), arms: { R: [.5, .15, 'open', 0, 'front'], L: [.3, .4, 'open', 0, 'front'] }, hold: undefined }); du(k, { emo: 'joy' }); pflaster(k); });
  // 26 Am Ufer: Quast horcht
  const HORCHT = { welt: [.75, 8.7], ruhig: true, arms: { L: [.24, .95, 'relax'], R: [.46, -.5, 'open', 0, 'front', undefined, .05] } };
  see([11, 'Am'], 'e24n', { off: -.08, spaet: 1 }, k => { k.weg(.5); k.schaerfe(4, 4); k.actor(QUAST, { ...HORCHT, blick: 98, emo: 'deadpan', noblink: true, overHead: huttpflaster, kopf: [[0, 0], [.5, 0], [1.0, -22, 'io']] }); });
  // 27 nur eine alte Frau
  see([11, 'nur'], 'e24l', { off: -.05, spaet: 1 }, k => { k.weg([0, 1, 'lin']); irmi(k); du(k); k.actor(QUAST, { ...HORCHT, blick: 88 }); });
  // 28 die mitten auf dem See lacht: die Taube fliegt erst jetzt
  see([11, 'mitten'], 'e24c', { off: -.05, spaet: 1 }, k => {
    const l = k.w('lacht') - .1; k.weg([.7, 1, 'lin']); taube(k, { auf: l + .18 }); irmi(k, { emo: [[0, 'smile'], [l, 'laugh']], tilt: [[0, 0], [l, 0], [l + .3, 9, 'io']], pitch: [[0, 0], [l, 0], [l + .3, -.35, 'io']], arms: [[0, 'lap'], [l, { R: [-.35, .5, 'open', 0, 'front'], L: [-.2, .75, 'relax', 0, 'front'] }]], hold: undefined });
    du(k, { emo: [[0, 'joy'], [l + .5, 'laugh']] }); pflaster(k); k.sfx('laugh', l, .3); k.sfx('flap', l + .2, .6);
  });
  // 29 Was macht eigentlich mein kaputter Wecker?
  see(12, 'e24d', { spaet: 1, off: -.1 }, k => { k.mood('gemuetlich'); k.weg([.3, 1, 'lin']); pflaster(k); irmi(k, { mid: schoss(k, IRMI), emo: [[0, 'neutral'], [1.4, 'smile']], tilt: [[0, 0], [1.4, 0], [1.9, 5, 'io']] }); du(k, { weich: 3 }); });
  // Die Taube ist seit dem Lachen weg und erst im Schlussbild zurueck
  // 30 Der war nie kaputt
  see(13, 'e24h', { spaet: 1, off: -.08 }, k => { k.weg(.6); du(k, { emo: 'deadpan' }); });
  // 31 Neun Jahre lang
  see([13, 'Der', 2], 'e24f', { spaet: 1, off: -.08 }, k => { k.weg([.2, .9, 'lin']); const n = k.w('Neun'); du(k, { mid: schoss(k, DU), emo: [[0, 'neutral'], [n, 'deadpan']], arms: [[0, HALT_D], [.5, { ...HALT_D, R: [.5, .25, 'palm', 0, 'front'] }], [n + .3, HALT_D]], noblink: true }); irmi(k, { weich: 3 }); });
  // 32 Und da hat keiner was gesagt?
  see(14, 'e24g', { spaet: 1, off: -.1 }, k => { k.weg([.2, .8, 'lin']); pflaster(k); irmi(k, { emo: [[0, 'deadpan'], [.9, 'annoyed']], noblink: true }); });
  // 33 Doch. Herr Quast
  see(15, 'e24h', { spaet: 1, off: -.08 }, k => { k.weg(1); du(k, { emo: 'deadpan', pitch: [[0, 0], [.1, 0], [.3, .2, 'io'], [.55, 0, 'io']], noblink: true }); });
  // 34 Dreihundertmal. Durch die Hecke
  see([15, 'Dreihundertmal'], 'e24c', { spaet: 1, off: -.08 }, k => { k.weg(1); k.cam([960, 480, 1.16]); irmi(k, { emo: 'deadpan', noblink: true }); du(k, { emo: 'deadpan', noblink: true }); pflaster(k); });
  // 35 Schluck Kakao
  see(16, 'e24d', { spaet: 1, off: -.1 }, k => { const t = k.w('Schluck') - .45; k.weg([.6, 1, 'lin']); pflaster(k); irmi(k, { mid: schoss(k, IRMI), emo: [[0, 'deadpan'], [t + .5, 'calm'], [t + 1.55, 'deadpan']], arms: [[0, HALT_I], [t, TRINK_I], [t + 1.35, HALT_I]], overHead: (c, i) => { if (k.t > t + .9) Bart(c, i); } }); du(k, { weich: 3 }); k.sfx('sip', t + .5, .7); });
  // 36 Dann soll er mich angucken
  see(17, 'e24g', { spaet: 1, off: -.2 }, k => { k.weg([.2, .6, 'lin']); pflaster(k); irmi(k, { emo: 'deadpan', overHead: Bart, noblink: true, look: [0, 0] }); });
  // 37 Schlussbild: steht
  see([17, 'redet'], 'e24k', { spaet: 1, off: 1.13 }, k => { k.mood('ende'); k.weg(0); irmi(k); taube(k); du(k); pflaster(k); });
};
