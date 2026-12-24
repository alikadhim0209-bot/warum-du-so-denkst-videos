// Folge 4, Kapitel "schere": Zeile 1-6 im Bad mit Spiegel (sets/e4d_bad.py, dort steht auch die Spiegel-Formel), Zeile 7 Krisensitzung am Zaun (strasse slqs*).
// DU steht am Becken (-.2, -.62) und schaut in den Spiegel (y = 0), Mama steht in der Tuer (1.45, -1.6).
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { A, HALTEN } = H, { P, Look } = T;
  const B = (at, id, fn, o = {}) => { const { weg, scharf, cam, ...q } = o; S(at, 'e4d_bad_a', { fahrt: 'e4d_bad_' + id, ...q }, k => { k.weg(weg === undefined ? [0, 1, 'lin'] : weg); if (scharf) k.schaerfe(...scharf); if (cam) k.cam(cam); fn(k); }); };
  const Q = (at, id, fn, o = {}) => S(at, 'strasse_a', { fahrt: 'strasse_' + id, amb: [1, .96, .98] }, k => { k.weg(o.weg); fn(k); });
  // Figur samt Spiegelbild: Ort an y = 0 gespiegelt, flip, Winkel zur Kamera mit umgekehrtem Vorzeichen. nur: 'bild' | 'echt'
  const paar = (k, n, welt, blick, o = {}, nur) => {
    const K = k.q3.kam, g = Math.atan2(K[1] + welt[1], K[0] - welt[0]) * 180 / Math.PI, b = Array.isArray(blick) ? blick.map(([t, v, ...r]) => [t, v + 2 * g, ...r]) : blick + 2 * g;
    if (nur !== 'echt') A(k, n, [welt[0], -welt[1]], b, { ...o, flip: true, schatten: 0 }); return nur === 'bild' ? null : A(k, n, welt, blick, o); };
  const fein = (k, f, fn) => k.draw(c => { const alt = Look.strich; Look.strich = f; c.save(); fn(c); c.restore(); Look.strich = alt; });   // frei gezeichnete Requisite mit duennem Strich
  const DU = [-.2, -.62], MA = [1.45, -1.6];
  const HOCH = { L: [.2, .85, 'relax'], R: [.66, -.22, 'grip', 0, 'front', undefined, .5] };

  // 1  ueber die Schulter: Gesicht im Spiegel, muede, dann entschlossen
  B(1, 's1', k => { k.mood('schleich'); paar(k, 'du14g', DU, 90, { emo: [[0, 'tired'], [1.15, 'determined']], arms: 'down' }); }, { weg: [0, .55, 'lin'] });
  // 2  Schere vom Beckenrand
  B([1, 'nimmst'], 's2', k => {
    const nimm = .42, lieg = { L: [.2, .85, 'relax'], R: [.42, .62, 'grip', 0, 'front', undefined, .6] };
    const d = A(k, 'du14g', DU, 90, { emo: 'determined', noblink: true, look: [-.4, .9], pitch: .55, arms: [[0, { L: [.2, .85, 'relax'], R: [.42, .55, 'open', 0, 'front', undefined, .6] }], [.08, lieg], [nimm + .15, { L: [.2, .85, 'relax'], R: [.3, .12, 'grip', 0, 'front', undefined, .6] }]], hold: k.t > nimm ? { R: { p: 'schere', s: 1, rot: -14, auf: .32 } } : null });
    if (k.t <= nimm) fein(k, .5, c => { const p = k.p3(-.58, -.43, .72); c.translate(p.x, p.y); c.scale(p.ppm / 400, p.ppm / 400 * .55); c.rotate(-1.2); P.draw(c, 'schere', { auf: .32 }); });
    k.sfx('metal', nimm, .3); }, { weg: [0, .3, 'lin'], scharf: [1.2, 5] });
  // 3  Schnipp: nah am Kragen; das Gloeckchen faellt in die andere Hand
  B([1, 'Dann'], 's2', k => {
    const s = k.w('ab') - .1, f = k.p01(s + .04, s + .3, 'in'), ab = k.t >= s;
    const d = A(k, ab ? 'du14p' : 'du14g', DU, 90, { emo: 'determined', noblink: true, look: [0, .9], pitch: .6, arms: { L: [-.06, .56, 'palm', 0, 'front', undefined, .6], R: [.02, .2, 'grip', 0, 'front', undefined, .7] }, hold: { R: { p: 'schere', s: 1, rot: -62, auf: k.kf([[0, .38], [s - .12, .38], [s, .03], [s + .5, .03]]) } } });
    if (ab) fein(k, .5, c => { const a = [d.neck[0], d.neck[1] + 14], z = [d.handL[0] + 46 * d.s, d.handL[1] - 50 * d.s], x = a[0] + (z[0] - a[0]) * f, y = a[1] + (z[1] - a[1]) * f; c.translate(x, y); c.scale(d.s * 1.15, d.s * 1.15); P.draw(c, 'gloeckchen', { schwung: f < 1 ? 20 * Math.sin(k.t * 22) : 0 }); });
    k.sfx('squeak', s, .5); k.sfx('bling', s + .3, .7); }, { weg: [.45, 1, 'lin'], scharf: [1.1, 5] });
  // 4  Mama steht in der Tuer
  B(2, 's3', k => { A(k, 'mamab', MA, 150, { emo: 'shocked', noblink: true, arms: [[0, 'down'], [.12, { L: [.2, .85, 'relax'], R: [.5, .12, 'palm', 0, 'front'] }]] }); paar(k, 'du14p', DU, 90, { emo: 'deadpan', noblink: true, look: [.4, 0], arms: { R: [.2, .85, 'relax'], L: [.05, .5, 'palm', 0, 'front', undefined, .6] }, hold: { L: { p: 'gloeckchen', s: 1, y: -34 } } }); }, { weg: [.2, .6, 'lin'] });
  // 5  aus dem Spiegel: DU vorn, Mama hinten. "Weihnachtsmann": einmal trocken schuetteln
  B(3, 's7', k => { const w = k.w('klinge'), g = k.w('Weihnachtsmann');
    A(k, 'mamab', MA, 146, { emo: 'worried', noblink: true, arms: 'down' });
    A(k, 'du14p', DU, 78, { emo: [[0, 'annoyed'], [g, 'deadpan']], noblink: true, look: [[0, 0, 0], [w, .5, 0], [g + .5, 0, 0]].map(q => [q[0], q[1], q[2]]), arms: [[0, 'down'], [w - .1, HOCH]], hold: k.t > w ? { R: { p: 'gloeckchen', s: 1.5, y: 6, schwung: k.t > g + .1 && k.t < g + .7 ? 34 * Math.sin((k.t - g - .1) * 21) : 0 } } : null });
    k.sfx('bling', g + .12, .5); k.sfx('bling', g + .4, .45); }, { weg: [0, .6, 'lin'], scharf: [1.5, 4] });
  // 6  todernst
  B(4, 's4', k => { A(k, 'mamab', MA, 158, { emo: 'worried', noblink: true, arms: 'down' }); }, { weg: [.1, .9, 'lin'] });
  // 7  "Welche Katzen?" nah von vorn, Mama dahinter, Blick kurz zu ihr
  B(5, 's7', k => { A(k, 'mamab', MA, 146, { emo: 'worried', noblink: true, arms: 'down' }); A(k, 'du14p', DU, 82, { emo: 'deadpan', noblink: true, look: [[0, 0, 0], [1.05, -.7, 0], [1.5, 0, 0]], arms: 'down' }); }, { weg: 1, scharf: [1.4, 6], cam: [990, 500, 1.07] });
  // 8  Zweier mit Spiegel: Mund auf, Mund zu, Blick zur Seite. Halten
  B(6, 's6', k => { paar(k, 'mamab', MA, 158, { emo: [[0, 'worried'], [2.0, 'awkward']], noblink: true, look: [[0, -.4, 0], [1.7, -.4, 0], [2.0, .8, -.2]], talk: k.t > .7 && k.t < 1.25 ? .6 : 0, arms: [[0, 'down'], [.55, { L: [.2, .85, 'relax'], R: [.2, .1, 'point', 0, 'front'] }], [1.6, 'down']] }); paar(k, 'du14p', DU, -34, { emo: 'deadpan', noblink: true, look: [.4, 0], arms: 'down' }); }, { weg: [.1, .7, 'lin'] });

  // ---------- Krisensitzung ----------
  const VORN = ['n1', 'mamab', 'petersenp', 'zoellnerb', 'marquardtb', 'n4', 'n6'], HINT = ['timob', 'n5', 'papab', 'kalleb', 'n3', 'n7', 'n2'];
  const vx = i => -1 + (i - 3) * .94, hx = i => -1 + (i - 3) * 1.06 + .12;
  const leute = (k, f) => { HINT.forEach((n, i) => A(k, n, [hx(i), 4.5, .14], -90 - (i - 3) * 6, { noblink: false, ...f(i + 7, n) })); VORN.forEach((n, i) => A(k, n, [vx(i), 2.45], -90 - (i - 3) * 7, { ...f(i, n) })); };
  Q(7, 'slqs1', k => { k.mood('neugierig'); leute(k, (i, n) => n === 'zoellnerb' ? { emo: 'determined', arms: H.BEIDE(.45, .6), hold: { R: { p: 'klemmbrett', s: .8 } }, look: [[0, 0, .6], [1.4, -.7, 0], [2.4, .7, 0]] } : { emo: 'worried', look: [i < 3 || i > 6 && i < 10 ? .6 : -.6, .1] }); }, { weg: [0, .6, 'lin'] });
  Q([7, 'Vierzehn'], 'slqs2', k => leute(k, (i, n) => n === 'zoellnerb' ? { emo: 'worried', arms: H.BEIDE(.45, .6), hold: { R: { p: 'klemmbrett', s: .8 } } } : { emo: i % 3 ? 'confused' : 'worried', noblink: true, look: [[0, (i % 3 - 1) * .7, 0], [.7, (i % 2 ? .5 : -.5), -.6]], arms: i === 10 ? 'scratch' : i % 4 === 1 ? 'think' : 'down' }), { weg: [0, 1, 'lin'] });
  Q([7, 'keiner'], 'slqs3', k => { [['papab', -2.0, -.3], ['n3', .02, .3]].forEach(([n, x, b]) => A(k, n, [x, 4.6, .14], -90, { emo: 'worried', noblink: true, look: [[0, 0, 0], [.35, b < 0 ? .8 : -.8, 0]], arms: 'down' }));
    A(k, 'kalleb', [-1, 4.4, .14], -90, { emo: [[0, 'think'], [.45, 'surprised'], [1.05, 'deadpan']], noblink: true, talk: k.t > .5 && k.t < .9 ? .5 : 0, look: [[0, 0, -.6], [.45, 0, 0], [1.1, 0, .4]], arms: [[0, 'down'], [.3, { L: [.18, .93, 'relax'], R: [.42, -.05, 'point', 0, 'front'] }], [1.0, 'down']] }); }, { weg: [.2, .8, 'lin'] });
  // alle beissen im selben Augenblick ab. Halten
  Q([7, 'Aber'], 'slqs1', k => { const b = k.w('Kuchen') + .15, kau = k.t > b + .55 ? .22 + .2 * Math.sin((k.t - b) * 15) : 0;
    leute(k, i => ({ noblink: true, emo: [[0, 'neutral'], [b + .5, 'calm']], talk: k.t > b - .05 && k.t < b + .3 ? .8 : kau, arms: [[0, { L: [.18, .93, 'relax'], R: [.1, .45, 'palm', 0, 'front', undefined, .6] }], [b - .25, { L: [.18, .93, 'relax'], R: [.04, -.16, 'palm', 0, 'front', undefined, .6] }], [b + .4, { L: [.18, .93, 'relax'], R: [.1, .45, 'palm', 0, 'front', undefined, .6] }]], hold: { R: { p: 'kuchenstueck', s: 1.05, sorte: i, y: -10 } } })); k.sfx('munch', b + .1, .7); }, { weg: [.6, 1, 'lin'] });
};
