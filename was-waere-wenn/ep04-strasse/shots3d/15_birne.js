// Folge 4, Kapitel "birne": Morgen, ja?
// Seiten: DU immer links (x < 0), Herr Petersen rechts oben auf dem Podest. Birne IMMER in seiner R-Hand (auch im letzten Bild), Gloeckchen kommt in die L-Hand und dann an die Klinke.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H; require('./_d_teile').init(T);
  // Aussenfahrten aqb*: gehoeren zu Ansicht b (H.Z wuerde sie der Kueche zuordnen)
  const B = (at, id, fn, { weg }) => S(at, 'petersen_b', { fahrt: 'petersen_' + id }, k => { k.weg(weg); fn(k); });
  const LA = [0, -.42, 2.74], AB = { L: [.2, .92, 'relax'], R: [.2, .92, 'relax'] };
  // Lampe: brennt, setzt kurz aus (weiche Kanten, hoechstens zwei Aussetzer je Sekunde), t0 verschiebt das Muster
  const DIPS = [[.55, .1], [.8, .3], [2.0, .14]], TAKT = 2.7;
  const lampe = t => { const u = ((t % TAKT) + TAKT) % TAKT; let a = 1; for (const [s, d] of DIPS) { const e = Math.min((u - s) / .05, (s + d - u) / .07); a = Math.min(a, 1 - Math.max(0, Math.min(1, e + .2))); } return a; };
  const dunkel = (k, st, r = 2.6) => { if (st < .02) return; const p = k.p3(...LA); k.draw(c => { const R = r * p.ppm, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R), v = (a, b) => Math.round(255 - (255 - a) * b); g.addColorStop(0, `rgb(${v(96, st)},${v(84, st)},${v(128, st)})`); g.addColorStop(.45, `rgb(${v(150, st)},${v(140, st)},${v(176, st)})`); g.addColorStop(1, '#ffffff'); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(-200, -200, 2320, 1480); }); };
  const licht = (k, t0, malen) => { // Flackern um die Figuren herum: Kulisse vorher, Figuren danach nur leicht
    const a = lampe(k.t + t0), p = k.p3(...LA); dunkel(k, 1 - a);
    if (a < .98) k.draw(c => { c.globalAlpha = 1 - a; c.fillStyle = '#8d8298'; c.beginPath(); c.arc(p.x, p.y, .108 * p.ppm, 0, 7); c.fill(); c.fillStyle = '#b8adbe'; c.beginPath(); c.arc(p.x - .03 * p.ppm, p.y + .01 * p.ppm, .035 * p.ppm, 0, 7); c.fill(); });
    H.schein(k, ...LA, .95, .42 * a); malen(a); dunkel(k, (1 - a) * .35, 2.2);
    for (let n = 0; n < 4; n++) { const q = n * TAKT + DIPS[1][0] - t0; if (q > 0 && q < k.d - .1) k.sfx('tick', q, .3); } };
  const BI = { p: 'birne', y: 6, s: .95 }, GL = { p: 'gloeckchen', y: 4, s: 1.3 };
  const HIN = [-.02, .3, 'palm', 0, 'front', undefined, .98], UNTEN = [.24, .86, 'grip', 0, 'front'];

  // 1 Totale, dann er: Kopf im Nacken
  Z(1, 'p.av1', k => { k.mood('ruhig'); licht(k, 1.2, () => A(k, 'petersen', [.2, -.62, .48], -118, { look: [0, -1], pitch: -.8, tilt: 7, arms: { ...AB, R: UNTEN }, hold: { R: BI } })); k.sfx('bark', 1.2, .1); }, { weg: [0, .5, 'lin'] });
  B([1, 'guckt'], 'aqb1', k => { licht(k, 1.3, () => A(k, 'petersen', [.36, -.62, .48], 172, { look: [-.1, -1], pitch: -.8, tilt: 14, arms: { ...AB, R: UNTEN }, hold: { R: BI } })); }, { weg: [0, .35, 'lin'] });
  // 2 die Lampe
  Z([1, 'Die'], 'p.av4', k => { licht(k, .0, () => {}); k.sfx('spark', .78, .16); }, { weg: .5 });
  // 3 er streckt sich, es fehlt eine Handbreit
  B(2, 'aqb1', k => { const r = k.w('komm'); licht(k, 1.25, () => A(k, 'petersen', [[r - .15, .36, -.62, .48], [r + .25, .3, -.62, .55], [1.2, .3, -.62, .55], [1.5, .36, -.62, .48]], [[1.2, 172], [1.6, 200]], { look: [[0, -.1, -1], [1.05, -.1, -1], [1.35, -.1, 0]], pitch: [[0, -.7], [1.05, -.7], [1.4, 0]], tilt: [[0, 14], [1.1, 14], [1.5, 0]], arms: [[0, { ...AB, R: UNTEN }], [r - .15, { L: [.1, -1.25, 'open', 0, 'front', undefined, 1.25], R: UNTEN }], [1.2, { ...AB, R: UNTEN }]], hold: { R: BI } })); }, { weg: [.35, .8, 'lin'] });
  // 4 er haelt DU die Birne hin
  Z([2, 'Schraubst'], 'p.av3', k => { licht(k, 1.35, () => { A(k, 'petersen', [-.02, -.72, .48], -128, { look: [-.1, .35], arms: [[0, { ...AB, R: UNTEN }], [.15, { ...AB, R: HIN }]], hold: { R: BI } }); A(k, 'du14', [-1.08, -1.8], 42, { look: [.1, -.35] }); }); }, { weg: [0, .5, 'lin'] });
  // 5 Handy; DU schaut nicht hin, die Hand mit der Birne sinkt
  B(3, 'aqb2', k => { const b = k.w('brummt'), q = k.kf([[0, 0], [1.0, 0], [2.6, .8, 'io']]); licht(k, 1.3, () => {
    A(k, 'petersen', [.05, -.78, .48], -140, { look: [-.2, .3], noblink: true, arms: { ...AB, R: [-.02 + .12 * q, .3 + .55 * q, 'palm', 0, 'front', undefined, .98 - .5 * q] }, hold: { R: BI } });
    A(k, 'du14', [-1.0, -2.2], [[0, 5], [.45, -42]], { look: [[0, .3, -.2], [.35, .25, 1]], pitch: [[0, 0], [.4, 1]], tilt: [[0, 0], [.5, 5]], arms: [[0, { L: [.2, .92, 'relax'], R: [.05, .7, 'grip', 0, 'front', undefined, .5] }], [.2, { L: [.2, .92, 'relax'], R: [-.1, .3, 'grip', 0, 'front', undefined, .75] }]], hold: { R: { p: 'e4d_handy', s: 1.15, brummt: k.t < b + .75 ? 1 : 0 } } }); });
    k.sfx('rumble', .1, .3); k.sfx('rumble', b, .3); }, { weg: [0, .8, 'lin'] });
  // 6 an ihm vorbei
  Z(5, 'p.av3', k => { licht(k, 1.0, () => { A(k, 'petersen', [.32, -.75, .48], -128, { look: [-.2, .4], arms: { ...AB, R: [.12, .8, 'grip', 0, 'front', undefined, .35] }, hold: { R: BI } }); A(k, 'du14', [-.86, -1.85], [[0, 20], [.5, 60]], { emo: 'neutral', look: [.1, -.1], noblink: true }); }); }, { weg: [.5, 1, 'lin'] });
  const ente = (k, s = 1) => k.prop('tasse', { welt: [-.06, .26, .755], art: 'ente', dampf: 1, s }), anker = k => k.prop('tasse', { welt: [.72, .14, .755], art: 'anker', dampf: 1, s: 1 });
  Z([5, 'bis'], 'p.eqb1', k => { ente(k); anker(k); }, { weg: [0, .8, 'lin'] });
  Z([5, 'Er'], 'p.eqb2', k => { ente(k); }, { weg: [0, .8, 'lin'] });
  Z([5, 'Auf'], 'p.eqb3', k => { ente(k); }, { weg: [0, .9, 'lin'] });
  // 7 Ich muss los
  Z(6, 'p.av3', k => { const h = k.w('Hier'); licht(k, 1.2, () => { A(k, 'petersen', [.2, -.78, .48], -128, { look: [-.1, .4], arms: { ...AB, R: UNTEN }, hold: { R: BI } });
    A(k, 'du14', [-.86, -1.85], [[0, -20], [h - .5, -20], [h + .1, 30]], { emo: 'worried', look: [[0, .2, .4], [h, .3, -.3], [h + 1.0, -.3, .5]], arms: [[0, AB], [h - .55, { R: [.2, .92, 'relax'], L: [.0, .85, 'grip', 0, 'front', undefined, .2] }], [h - .05, { R: [.2, .92, 'relax'], L: [0, .12, 'grip', 0, 'front', undefined, 1] }]], hold: k.t > h - .15 ? { L: GL } : null }); }); k.sfx('ding', h, .18); }, { weg: [.2, .7, 'lin'] });
  // 8 in die Hand gedrueckt
  B(7, 'aqb3', k => { const g = k.w('Glöckchen'); licht(k, 1.2, () => { A(k, 'petersen', [.34, -.95, .48], 180, { look: [-.1, .7], arms: { L: [0, .6, 'palm', 0, 'front', undefined, .95], R: UNTEN }, hold: k.t > g ? { L: { ...GL, y: -30, under: false }, R: BI } : { R: BI } });
    A(k, 'du14', [-.74, -1.55, .16], 4, { look: [.1, .3], arms: [[0, { L: [0, .02, 'grip', 0, 'front', undefined, 1.0], R: AB.R }], [g + .05, { L: [.05, .7, 'open', 0, 'front', undefined, .4], R: AB.R }]], hold: k.t > g ? null : { L: GL } });
  }); k.sfx('ding', g, .2); }, { weg: [0, .8, 'lin'] });
  // 9 er schaut es lange an, DU geht schon
  B([7, 'Er'], 'aqb4', k => { licht(k, 1.25, () => { A(k, 'petersen', [0, -.7, .48], -95, { noblink: true, look: [-.7, 1], pitch: .55, tilt: [[0, 0], [1.5, -5, 'io']], arms: { L: [.42, .1, 'grip', 0, 'front', undefined, .6], R: UNTEN }, hold: { L: { ...GL, s: 1.7, schwung: 14 * Math.exp(-k.t * 1.3) * Math.sin(k.t * 7) }, R: BI } }); }); k.sfx('squeak', 1.2, .1); }, { weg: [0, .8, 'lin'] });
  // 10 an die Tuerklinke
  const KL = [.33, -.25, 1.49];
  B([7, 'Dann'], 'aqb5zu', k => { const h = k.w('Türklinke'), an = k.t > h - .1; licht(k, 1.3, () => { A(k, 'petersen', [-.32, -.42, .48], 12, { look: [.2, .5], pitch: .25, arms: [[0, { L: [0, .45, 'grip', 0, 'front', undefined, .7], R: UNTEN }], [.4, { L: [0, .42, 'grip', 0, 'front', undefined, .95], R: UNTEN }], [h - .6, { L: [0, .05, 'grip', 0, 'front', undefined, 1.1], R: UNTEN }], [h + .25, { ...AB, R: UNTEN }]], hold: an ? { R: BI } : { L: GL, R: BI } }); if (an) k.prop('gloeckchen', { welt: KL, s: 1.15, schwung: 26 * Math.exp(-(k.t - h + .1) * 1.5) * Math.sin((k.t - h + .1) * 8), schatten: .3 }); }); k.sfx('bling', h, .6); }, { weg: [0, .8, 'lin'] });
  // 11 Morgen reicht auch: Kamera geht rueckwaerts durchs Tor, er bleibt allein
  B(8, 'aqb6zu', k => { licht(k, 1.0, () => { k.prop('gloeckchen', { welt: KL, s: 1.15 }); A(k, 'petersen', [-.12, -.7, .48], -78, { look: [[0, -.2, .2], [1.35, -.2, .2], [1.7, 0, -1]], pitch: [[1.35, 0], [1.9, -.8]], tilt: [[1.35, 0], [1.9, 7]], arms: { ...AB, R: [.12, .72, 'grip', 0, 'front', undefined, .4] }, hold: { R: BI } }); }); }, { weg: [0, 1, 'sanft'] });
};
