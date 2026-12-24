// Kapitel 1 - Hook, Version 2: Sportplatz. Fahrten: sets/fahrten/sportplatz.py hoo1-hoo14.
// Welt: Schuetze links (-x), DU in der Mitte, Herr Brandt dahinter, Tor rechts. Der Ball kommt aus -x. Nach der Pause steht DU zwoelf Meter weiter hinten links (F).
module.exports = (S, { P, EASE, rnd, kf, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand }) => {
  const ROT = '#ff3b4e', TEAL = '#1f9d8f';
  // ---------- eigene Requisiten ----------
  const schleife = (c, x, y, s, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); // rote Schleife
    for (const d of [-1, 1]) { line(c, [[0, 0], [d * 26, 46], [d * 64, 74]], 27); line(c, [[0, 0], [d * 26, 46], [d * 64, 74]], 14, ROT); }
    for (const d of [-1, 1]) { shape(c, smooth([[0, 0], [d * 44, -56], [d * 104, -50], [d * 108, 2], [d * 54, 22]]), ROT, { lw: 8, shW: 18 }); shape(c, smooth([[d * 34, -8], [d * 60, -30], [d * 84, -26], [d * 82, -4], [d * 58, 4]]), '#b81f3a', { lw: 6, sh: false }); }
    shape(c, ell(0, 0, 21, 19), ROT, { lw: 8, shW: 10 }); c.restore(); };
  P.reg('hook_schuhe', (c, o) => { // zwei riesige Turnschuhe von vorn; o.eigen = eigene Schleifen dran
    for (const d of [-1, 1]) { c.save(); c.translate(d * 190, 0); c.rotate(d * .05 + (o.kipp || 0) * d);
      shape(c, rr(-92, -960, 184, 760, 26), '#2e9e57', { shW: 34 }); c.fillStyle = col('#ffffff'); c.fillRect(d > 0 ? 44 : -66, -954, 22, 740); shape(c, rr(-100, -236, 200, 44, 18), '#247c45', { lw: 8, shW: 12 });
      shape(c, smooth([[-128, -8], [-134, -78], [-104, -160], [-72, -214], [0, -226], [72, -214], [104, -160], [134, -78], [128, -8], [0, 6]]), '#ffffff', { shW: 40 });
      shape(c, smooth([[-46, -110], [-52, -226], [-30, -262], [30, -262], [52, -226], [46, -110]]), '#dfe6f2', { lw: 8, shW: 16 });
      shape(c, smooth([[-124, -14], [-104, -86], [0, -122], [104, -86], [124, -14], [0, 4]]), '#eef1f8', { lw: 8, shW: 26 });
      shape(c, rr(-142, -26, 284, 46, 22), '#cfd6e6', { lw: 9, shW: 14 }); line(c, [[-120, -4], [120, -4]], 6, '#2e9e57');
      for (let i = 0; i < 3; i++) { const y = -148 - i * 32, w = 58 - i * 3; line(c, [[-w, y + 8], [0, y - 4], [w, y + 8]], 25); line(c, [[-w, y + 8], [0, y - 4], [w, y + 8]], 13, ROT); }
      if (o.eigen) schleife(c, 0, -236, .8, d * .06);
      c.restore(); } });
  P.reg('hook_taube', (c, o, t) => { // Taube von vorn, Fluegel weit offen
    for (const d of [-1, 1]) { shape(c, smooth([[d * 40, -20], [d * 130, -120], [d * 260, -150], [d * 350, -110], [d * 330, -60], [d * 300, -66], [d * 290, -14], [d * 246, -30], [d * 226, 24], [d * 180, 0], [d * 150, 50], [d * 60, 50]]), '#7b88b4', { shW: 34 }); shape(c, smooth([[d * 40, -14], [d * 120, -92], [d * 210, -104], [d * 200, -40], [d * 130, 10], [d * 56, 30]]), '#a9b5d8', { lw: 7, shW: 18 }); for (const [x, y, X, Y] of [[250, -120, 300, -72], [210, -96, 244, -36], [168, -70, 180, -6]]) line(c, [[d * x, y], [d * X, Y]], 7); }
    shape(c, smooth([[-34, 96], [-54, 170], [0, 186], [54, 170], [34, 96]]), '#6f7ba6', { lw: 8, shW: 16 }); for (const d of [-1, 1]) { line(c, [[d * 22, 100], [d * 26, 140]], 18); line(c, [[d * 22, 100], [d * 26, 140]], 8, '#ff8a5a'); for (const q of [-14, 0, 14]) { line(c, [[d * 26, 138], [d * 26 + q, 158]], 14); line(c, [[d * 26, 138], [d * 26 + q, 158]], 6, '#ff8a5a'); } }
    shape(c, ell(0, 34, 82, 86), '#9aa7cf', { shW: 34 }); shape(c, smooth([[-60, -30], [0, 10], [60, -30], [48, 22], [0, 46], [-48, 22]]), '#5fb39a', { lw: 7, shW: 14 });
    shape(c, ell(0, -78, 66, 62), '#a9b5d8', { shW: 26 }); for (const d of [-1, 1]) { shape(c, ell(d * 34, -88, 23), '#ffffff', { lw: 7, sh: false }); c.beginPath(); c.arc(d * 34 + (o.look || 0) * 9, -86, 8, 0, 7); c.fillStyle = col(INK); c.fill(); } shape(c, poly([[-17, -66], [17, -66], [0, -30]]), '#ffb04a', { lw: 7, shW: 8 }); });
  P.reg('hook_grasbueschel', (c, o) => { const k = ['#4fb544', '#3f9a3a', '#6bd05a']; for (let i = 0; i < (o.n || 26); i++) { const x = (i / ((o.n || 26) - 1) - .5) * (o.w || 1400), h = 60 + rnd(i) * 70, q = (rnd(i + 9) - .5) * 50; shape(c, smooth([[x - 20, 30], [x - 8 + q * .5, -h * .5], [x + q, -h], [x + 14 + q * .4, -h * .5], [x + 22, 30]]), k[i % 3], { lw: 6, shW: 8 }); } });
  // Schuhe von der Seite beim einen Schritt: o.u = Schritt 0..1, o.kipp. Ursprung = Boden zwischen den Schuhen, geht nach links
  P.reg('hook_schritt', (c, o, t) => {
    const u = o.u || 0, kipp = o.kipp || 0, L = [-130 - 250 * u, -Math.sin(Math.min(1, u) * Math.PI) * 90 - 26 * u], R0 = [95 + 8 * u, 0];
    const schuh = (x, y, a, hx) => { tube(c, [hx, -900], [(x + hx) / 2 - 20, (y - 900) / 2], [x + 14, y - 118], 150, '#2e9e57', { lw: 9 }); line(c, [[hx + 36, -900], [(x + hx) / 2 + 18, (y - 900) / 2], [x + 48, y - 126]], 13, '#ffffff'); c.save(); c.translate(x, y); c.rotate(a); c.scale(-.8, .8);
      shape(c, rr(-108, -170, 170, 46, 18), '#247c45', { lw: 9, shW: 12 }); shape(c, smooth([[-110, -4], [-112, -130], [40, -138], [92, -86], [190, -66], [214, -6]]), '#ffffff', { lw: 11, shW: 36 }); shape(c, rr(-124, -14, 348, 42, 20), '#cfd6e6', { lw: 10, shW: 14 });
      for (let i = 0; i < 3; i++) for (const [w, q] of [[25, INK], [12, ROT]]) line(c, [[22 + i * 34, -140 + i * 24], [56 + i * 34, -92 + i * 14]], w, q); c.restore(); };
    schuh(...R0, kipp * 1.6, 70); schuh(...L, .12 * u - kipp, -40);
    const a = [L[0] - 48, L[1] - 95], b = [R0[0] - 48, R0[1] - 98], sag = 96 * (1 - u) + (o.zitter || 0);
    for (const [w, q] of [[27, INK], [14, ROT]]) line(c, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], w, q); schleife(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * .5, .8, 0); });
  P.reg('hook_schleife', c => schleife(c, 0, -30, .5));
  P.reg('hook_abdruck', c => { for (const [x, y, r] of [[-8, 8, 34], [-74, -34, 22], [58, -40, 22], [-6, -84, 20]]) { const p = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .4 + x * .01; p.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } c.beginPath(); poly(p)(c); c.fillStyle = 'rgba(214,60,70,.55)'; c.fill(); } });

  // ---------- Stellung in der Welt ----------
  const D = [0, 1.6], BR = [1.55, 1.75], KI = [-3.3, 1.45], BALL = [-.66, 1.58], BZ = 1.03, TW = [3.6, 5.1], TB = [.5, 2.7], F = [-5.6, 12.4];
  const NEBEN = [.62, 1.72]; // DU neben Herrn Brandt
  const ruhig = true, m = (k, o, h) => -h * k.p3(o).ppm; // Hoehe in Metern -> dy
  const RUF = { L: [.2, .84, 'fist'], R: [.98, -.12, 'point'] };
  const BAL = { L: [.74, .4, 'relax'], R: [.74, .34, 'relax'], profil: { L: [.2, .5, -.62], R: [.2, .46, .66] } };
  const VON = [960, 700], welle = (k, w) => { const p = k.p3(w); VON[0] = p.x; VON[1] = p.y; return VON; }; // Ausgangspunkt der Pause-Welle wandert mit der Kamera
  const brandt = (k, o = {}) => k.actor('brandt', { welt: BR, blick: 180, ruhig, emo: 'angry', talk: .7, arms: 'hips', lean: -5, ...o });
  const wart = (k, o = {}) => { const h = o.hoehe === undefined ? .5 : o.hoehe; return k.actor('torwart', { welt: TW, dy: m(k, TW, h), rot: 78, dreh: 20, ruhig, legs: 'fly', arms: { L: [.3, -.95, 'open'], R: [.35, -.93, 'open'] }, emo: 'strain', breit: .5, ...o }); };
  const schuetze = (k, o = {}) => k.actor('kind3', { welt: KI, blick: 0, ruhig, lean: -14, legs: 'high', arms: { L: [.8, .2, 'fist'], R: [.75, -.25, 'fist'] }, emo: 'deadpan', ...o });
  const kinder = (k, e = {}) => { k.actor('kind1', { welt: [-1.75, 4.5], zu: D, ruhig, emo: 'neutral', arms: 'hips', ...e }); k.actor('kind2', { welt: [1.0, 4.9], zu: D, ruhig, emo: 'neutral', arms: 'behind', ...e }); };
  const taube = (k, o = {}) => k.prop('hook_taube', { welt: TB, hoch: 2.02, s: .5, breit: .22, ...o });
  const ball = (k, o = {}) => k.prop('ball', { welt: BALL, hoch: BZ, s: 1.08, breit: .13, ...o });
  // DU auf einem Bein: kleines Schwanken
  const du = (k, o = {}) => k.actor('du10', { welt: D, ruhig, emo: 'neutral', arms: BAL, legs: 'oneleg', rot: Math.sin(k.t * 2.6) * 1.5, lean: Math.sin(k.t * 1.9 + 1) * 2.5, ...o });
  // Huepfer: [[t0, dauer, von, nach, hoehe m], ...] -> Standort, Sprunghoehe, Hocke
  const huepf = (k, L) => { let w = L[0][2], y = 0, c = 0; for (const [a, d, v, n, h] of L) { const u = (k.t - a) / d; if (u >= 0) { const q = Math.min(1, u); w = [v[0] + (n[0] - v[0]) * q, v[1] + (n[1] - v[1]) * q]; if (u < 1) y = 4 * h * q * (1 - q); } c = Math.max(c, kf([[a - .16, 0], [a - .02, .8], [a + .05, 0], [a + d, 0], [a + d + .07, .7, 'out'], [a + d + .26, 0]], k.t)); } return { welt: w, crouch: c, dy: -y * k.p3(w).ppm }; };
  // Mass (30 cm / 12 m): wie auf einer Bauzeichnung
  const mass = (k, a, b, u, h) => k.draw(c => { const e = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], n = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, q = (p) => [[p[0] + Math.cos(n) * h, p[1] + Math.sin(n) * h], [p[0] - Math.cos(n) * h, p[1] - Math.sin(n) * h]]; for (const [w, f] of [[15, INK], [7, '#ffd23e']]) { line(c, [a, e], w, f); line(c, q(a), w, f); line(c, q(e), w, f); } }, true);

  // 1 Schuss. Die Kamera fliegt hinter dem Ball her auf DU zu. DU guckt woanders hin.
  S(1, 'sportplatz_a', { fahrt: 'sportplatz_hoo1' }, k => {
    const f = q => [-3.15 + 2.22 * q, 1.47 + .1 * q, 0], u = Math.min(1, k.t / k.d); k.mood('spannung'); k.weg([0, 1, 'lin']); k.schaerfe(3.5, 5);
    k.sfx('kick', 0, 1); k.sfx('whoosh', .15, .9); k.sfx('whoosh2', .9, .7);
    wart(k, { hoehe: .1 + .25 * u, rot: 30 + 25 * u }); kinder(k); taube(k); brandt(k);
    k.actor('du10', { welt: D, zu: [-4, 1.0], ruhig, emo: [[0, 'neutral'], [1.0, 'curious']], look: [[0, .8, -.5], [.95, .8, -.5], [1.05, 0, .1]], kopf: [[0, -34], [.95, -34], [1.3, 0]], arms: 'down', noblink: true });
    schuetze(k); k.prop('ball', { welt: f(u), hoch: .16 + .85 * EASE.out(u) * .7 + .85 * u * .3, s: 1.08, breit: .13, spin: k.t * 8 });
  });
  // 2 Von der Seite, Zeitlupe: wer steht wo
  S([1, 'stehen'], 'sportplatz_a', { fahrt: 'sportplatz_hoo2' }, k => {
    const u = k.t / k.d; k.weg([.42, .76, 'lin']); k.sfx('suspense_hit', 0, .7); k.sfx('heart', .5, .8); k.sfx('heart', 1.0, .8);
    wart(k, { hoehe: .3 + .12 * u, rot: 58 + 12 * u }); kinder(k); taube(k, { hoch: 1.98 + .06 * u }); brandt(k); du(k, { legs: 'stand', arms: 'down', zu: [-4, 1.5], emo: 'neutral', rot: 0, lean: 0 }); schuetze(k, { lean: -10 - 4 * u });
    k.prop('ball', { welt: [-1.75 + .55 * u, 1.55], hoch: .78 + .12 * u, s: 1.08, breit: .13, spin: k.t * 2.5 });
  });
  // 3 Im Gras: beide Fuesse stehen noch. Noch.
  S([1, 'einem'], 'sportplatz_a', { fahrt: 'sportplatz_hoo3' }, k => {
    const u = k.t / k.d; k.weg([0, .5, 'lin']); k.schaerfe(2.2, 7); k.sfx('heart', .1, .9); k.sfx('heart', .6, .9);
    schuetze(k); k.prop('ball', { welt: [-1.35 + .3 * u, 1.56], hoch: .86 + .06 * u, s: 1.08, breit: .13, spin: k.t * 2 });
    du(k, { legs: 'stand', arms: 'down', blick: 180, rot: 0, lean: 0 });
  });
  // 4 Dreissig Zentimeter. DU sieht den Ball an wie einen Brief vom Amt.
  S(2, 'sportplatz_a', { fahrt: 'sportplatz_hoo4' }, k => {
    const z = k.w('dreißig'), u = k.t / k.d, x = -.98 + .2 * EASE.out(u); k.weg([0, .1, 'lin']); k.schaerfe(2, 9); k.sfx('heart', .2, .9); k.sfx('tick', z, .9); k.sfx('heart', 1.2, .9);
    du(k, { legs: 'stand', arms: 'down', blick: 180, rot: 0, lean: [[0, 0], [k.d, -4]], emo: 'neutral', noblink: true, look: [0, .05] });
    k.prop('ball', { welt: [x, 1.58], hoch: BZ, s: 1.08, breit: .13, spin: k.t * 1.2 });
    if (k.t > z) { const a = k.p3(x + .12, 1.58, .86), b = k.p3(-.41, 1.58, .86); mass(k, [a.x, a.y], [b.x, b.y], k.p01(z, z + .25, 'out'), 26); }
    if (k.t > z + .1) { const p = k.p3((x - .29) / 2, 1.58, .86); k.text('30 cm', { at: [p.x - 20, p.y + 82], size: 78, t0: z + .12, color: '#ffd23e' }); }
  });
  // 5 Ueber die Schulter: er kommt wirklich
  S([2, 'von'], 'sportplatz_a', { fahrt: 'sportplatz_hoo5' }, k => {
    const u = k.t / k.d; k.weg([0, 1, 'lin']); k.schaerfe(2.6, 5); k.sfx('heart', .1, 1); k.sfx('heart', .6, 1); k.sfx('heart', 1.05, 1);
    schuetze(k); k.prop('ball', { welt: [-.74 + .08 * u, 1.58], hoch: BZ, s: 1.08, breit: .13, spin: k.t });
    du(k, { legs: 'stand', arms: 'down', blick: 180, rot: 0, lean: -3, weich: 2 });
  });
  // 6 "Du hebst den linken Fuss."
  S(3, 'sportplatz_a', { fahrt: 'sportplatz_hoo3' }, k => {
    const l = k.w('linken') - .05; k.weg([.35, 1, 'lin']); k.schaerfe(2.2, 7); k.sfx('slide_up', l, .5); k.sfx('heart', .1, 1);
    schuetze(k); ball(k, { spin: 0 }); du(k, { blick: 180, legs: [[0, 'stand'], [l, 'oneleg']], arms: [[0, 'down'], [l, BAL]], rot: 0, lean: 0 });
  });
  // 7 Totale: die Welt bleibt stehen
  S([3, 'Fuß'], 'sportplatz_a', { fahrt: 'sportplatz_hoo2', off: .38 }, k => {
    k.weg([.76, 1, 'lin']); k.freeze([[.05, 99]], { from: welle(k, D) });
    kinder(k); taube(k); wart(k); brandt(k); du(k, { blick: 180, look: [0, .1] }); schuetze(k); ball(k);
  });
  // 8 Bogen um den haengenden Ball. DU beugt sich zur Seite und sieht nach, ob er irgendwo befestigt ist.
  S(4, 'sportplatz_a', { fahrt: 'sportplatz_hoo4' }, k => {
    k.freeze(true); k.weg([.08, 1, 'sanft']); k.schaerfe(3, 4); wart(k); kinder(k); brandt(k);
    du(k, { blick: 180, emo: 'neutral', look: [[0, 0, .1], [.7, 0, .1], [.8, -.1, -.6], [1.3, -.1, -.6], [1.4, 0, .1]], tilt: [[0, 0], [.6, 0], [1.05, -9, 'io']], noblink: k.t > .5 }); ball(k);
  });
  // 9 Aus dem Tor: der Torwart haengt im Vordergrund, DU sieht hinten herueber
  S(5, 'sportplatz_a', { fahrt: 'sportplatz_hoo6' }, k => {
    k.freeze(true); const h = k.w('hängt'); k.weg([0, .75, 'lin']); schuetze(k); ball(k); brandt(k);
    du(k, { blick: [[0, 180], [h - .1, 180], [h + .5, 80, 'io']], look: [[0, 0, 0], [h - .15, 0, 0], [h - .05, .6, 0]], noblink: true });
    wart(k, { rot: -80, dreh: -20 });
  });
  // 10 Eine Taube auch
  S([5, 'Eine'], 'sportplatz_a', { fahrt: 'sportplatz_hoo7' }, k => {
    k.freeze(true); k.weg(0); k.sfx('chirp', .3, .4); taube(k); du(k, { blick: [[0, 150], [.1, 150], [.45, 80, 'io']], pitch: [[0, 0], [.15, 0], [.5, -1.6, 'io']], look: [.2, -.8] });
  });
  // 11 Hinter dem Ball: ein Schritt zur Seite, und in der Flugbahn steht Herr Brandt
  S(6, 'sportplatz_a', { fahrt: 'sportplatz_hoo1' }, k => {
    k.freeze(true); const a = k.w('hüpfst'), Z = [.12, .78]; k.weg(1); k.schaerfe(4.5, 3); k.sfx('hop', a, .8); k.sfx('thud', a + .4, .35);
    wart(k); kinder(k); brandt(k);
    du(k, { ...huepf(k, [[a, .4, D, Z, .2]]), zu: [[0, [-2.4, 1.3]], [a + .7, [-2.4, 1.3]], [a + 1.1, [-1.2, 1.7], 'io'], [a + 1.55, [-1.2, 1.7]], [a + 1.95, [-.1, 2.6], 'io']], look: [[0, 0, .1], [a + .6, 0, .1], [a + .7, .6, .1], [a + 1.45, .6, .1], [a + 1.55, .7, -.6]], noblink: k.t > a + .5 }); ball(k);
  });
  // 12 "Dann noch einen." Von oben, ganz klein
  S([6, 'Dann'], 'sportplatz_a', { fahrt: 'sportplatz_hoo8' }, k => {
    k.freeze(true); const a = k.w('noch') - .05; k.weg([0, .3, 'lin']); k.sfx('hop', a, .7); k.sfx('thud', a + .4, .3);
    kinder(k); taube(k); wart(k); brandt(k); du(k, { ...huepf(k, [[a, .4, [.12, .78], [.35, .1], .22]]), zu: [-.7, 1.6] }); schuetze(k); ball(k);
  });
  // 13 Neben Herrn Brandt. Er ruft gerade etwas. Dann faellt der Blick auf die Schuhe.
  S(7, 'sportplatz_a', { fahrt: 'sportplatz_hoo9' }, k => {
    k.freeze(true); const s = k.w('Zeit') - .1; k.weg([0, .7, 'lin']); k.schaerfe(2.8, 5); k.sfx('hop', .02, .6); k.sfx('thud', .34, .3); wart(k);
    brandt(k, { blick: 196 }); du(k, { ...huepf(k, [[-.06, .4, [1.7, .8], [1.84, 1.3], .16]]), blick: 158, look: [[0, .3, -.6], [s, .3, -.6], [s + .1, .3, .9]], pitch: [[0, -.5], [s, -.5], [s + .35, 1, 'io']], emo: [[0, 'neutral'], [s + .4, 'smug']], noblink: true });
  });
  // 14 Die Schnuersenkel (DU von oben gesehen: nur die Haende)
  S([7, 'bindest'], 'sportplatz_a', { fahrt: 'sportplatz_hoo10' }, k => {
    k.freeze(true); k.weg(0); k.schaerfe(1.7, 9); const z = k.w('zusammen'), T = k.t, G = [1.55, 1.75], p = k.p3(G), q = .46 * p.ppm / 400, dw = Math.sin(T * 2.6) * 5; k.cam([960 + dw, 548 + Math.sin(T * 1.9) * 3, 1.02]);
    k.sfx('zip', .15, .5); k.sfx('swish', .7, .4); k.sfx('swish', 1.2, .4); k.sfx('squeak', z - .1, .6);
    k.prop('hook_schuhe', { welt: G, s: .46, eigen: T < .32, breit: .4 });
    k.draw(c => { c.translate(p.x, p.y); c.scale(q / 1.4, q / 1.4); c.translate(-960, -930);
      const u = EASE.io(Math.min(1, Math.max(0, (T - .32) / .7))), M = 960, y0 = 600, pull = kf([[0, 0], [z - .55, 0], [z - .05, 1, 'in'], [z + .4, .75]], T), kn = Math.min(1, Math.max(0, (T - z + .5) / .35));
      const wig = Math.sin(T * 11) * (T > 1.02 && T < z - .1 ? 10 : 0), hy = 640 + wig * .6;
      const H = d => T < .32 ? [M + d * 262 - d * T * 60, 600 - T * 120] : [M + d * (266 - 226 * u + 210 * pull), 560 + (hy - 560) * u - 30 * pull - (kn ? 20 : 0)];
      if (T >= .32) for (const d of [-1, 1]) { const h = H(d), a = [M + d * 250, y0 - 8], b = kn ? [M + d * 12, 640] : h; for (const [w, f] of [[34, INK], [18, ROT]]) line(c, [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 60 * (1 - pull * .8)], b], w, f); if (!kn) for (const [w, f] of [[30, INK], [15, ROT]]) line(c, [h, [h[0] - d * 40, h[1] + 70], [h[0] - d * 20 + wig, h[1] + 130]], w, f); }
      if (kn) schleife(c, M, 640, 1.55 * EASE.back(kn) * (1 + pull * .12), 0);
      const weg = kf([[0, 420], [.22, 0, 'out'], [z + .2, 0], [z + .62, 460, 'in']], T);
      for (const d of [-1, 1]) { const h = H(d), hx = h[0] + d * weg * .5, hy2 = h[1] + weg, sx = M + d * 620, sy = 1330 + weg; tube(c, [sx, sy], [sx - d * 60, hy2 + 280], [hx + d * 48, hy2 + 60], 104, TEAL, { lw: 9 }); c.save(); c.translate(hx + d * 44, hy2 + 54); c.rotate(Math.atan2(-60, -d * 48)); shape(c, rr(-14, -62, 34, 124, 14), shade(TEAL, -.12), { lw: 8, shW: 14 }); c.restore(); hand(c, 'grip', hx + d * 22, hy2 + 26, Math.atan2(-50, -d * 40), d, 2.1, '#e9b48a'); }
    }, true);
  });
  // 15 "Er hat gesagt, du sollst dich mehr bewegen." Also huepft DU. Zwoelf Meter.
  S(8, 'sportplatz_a', { fahrt: 'sportplatz_hoo11' }, k => {
    k.freeze(true); const g = k.w('sollst'), W = [NEBEN, [-.5, 2.8], [-1.7, 4.2], [-2.8, 5.8], [-3.7, 7.4]], n = .34; k.weg([[0, 1], [g, .98, 'lin'], [k.d, .9, 'an']]); k.schaerfe(9, 2);
    for (let i = 0; i < 4; i++) { k.sfx('hop', g + i * n, .7 - i * .1); }
    du(k, { ...huepf(k, W.slice(1).map((p, i) => [g + i * n, n, W[i], p, .3])), blick: [[0, 6], [g - .35, 6], [g, 118, 'io']], look: [.2, -.4], arms: [[0, { L: [-.2, .36 + .09 * Math.sin(k.t * 15), 'open', 0, 'front'], R: [-.2, .36 - .09 * Math.sin(k.t * 15), 'open', 0, 'front'] }], [g - .35, BAL]] });
    brandt(k); ball(k); schuetze(k); k.prop('hook_schleife', { welt: [BR[0] - .02, BR[1] - .05], schatten: 0 });
  });
  // 16 "Fuss runter." Farbe zurueck
  S(9, 'sportplatz_a', { fahrt: 'sportplatz_hoo12' }, k => {
    const r = k.w('runter') + .24; k.freeze([[-9, r]], { from: [960, 900] }); k.weg([0, .3, 'lin']); k.sfx('thud', r, .5);
    k.actor('du10', { welt: F, zu: [-1, 3], ruhig, legs: [[0, 'oneleg'], [r - .3, 'stand']], arms: [[0, BAL], [r + .02, 'behind']], emo: 'neutral', noblink: k.t < r + .3, look: [[0, 0, .8], [r + .1, 0, .8], [r + .2, .1, 0]], pitch: [[0, .6], [r + .1, .6], [r + .4, 0]], rot: k.t < r - .3 ? Math.sin(k.t * 2.6) * 1.5 : 0 });
  });
  // 17 Der Ball trifft. Gleiche Einstellung wie vorhin, nur ohne DU.
  S(10, 'sportplatz_a', { fahrt: 'sportplatz_hoo1' }, k => {
    const h = k.w('trifft') + .06, a = .06; k.weg(1); k.schaerfe(5, 3); k.shake(h, .3, 16); k.sfx('whoosh', 0, 1); k.sfx('kick', h, 1); k.sfx('splat', h, .6);
    const ko = k.kf([[0, 0], [h, 0], [h + .1, 1, 'out'], [h + .55, .45]]);
    wart(k, { hoehe: k.kf([[0, .5], [.1, .5], [.55, -.22, 'in']]), rot: k.kf([[0, 78], [.1, 78], [.55, 90, 'in']]) }); kinder(k, { emo: [[0, 'neutral'], [h + .12, 'surprised']] });
    brandt(k, { talk: k.t < h ? .7 : 0, emo: [[0, 'angry'], [h, 'ko']], arms: [[0, 'hips'], [h + .05, { L: [.6, .1, 'open'], R: [.62, .05, 'open'] }]], lean: 16 * ko, tilt: 14 * ko, noblink: true });
    const f = [1.2, 1.7], u = Math.max(0, Math.min(1, (k.t - a) / (h - a))), v = Math.max(0, k.t - h); k.prop('ball', { welt: k.t < h ? [BALL[0] + (f[0] - BALL[0]) * u, BALL[1] + (f[1] - BALL[1]) * u] : [f[0] - .9 * v, f[1] - .5 * v], hoch: k.t < h ? BZ + (1.5 - BZ) * u : Math.max(.12, 1.5 + 2.2 * v - 5.2 * v * v), s: 1.08, spin: k.t * 9, breit: .13 });
    const p = k.p3(1.15, 1.7, 1.5); k.fx('impact', { x: p.x, y: p.y, t0: h, s: 1.3, dur: .22 });
  });
  // 18 Er hat es noch nicht ganz verarbeitet
  S([10, 'Herrn'], 'sportplatz_a', { fahrt: 'sportplatz_hoo9', off: .28 }, k => {
    k.weg([.55, .95, 'lin']); k.schaerfe(2.8, 6); k.actor('torwart', { welt: [1.85, 4.35], zu: BR, ruhig, legs: 'sitfloor', emo: 'neutral', arms: 'lap' });
    brandt(k, { blick: 205, talk: 0, emo: 'deadpan', arms: 'down', lean: 0, tilt: [[0, 9], [.6, 3, 'io']], noblink: true, look: [0, 0], overHead: c => { c.translate(6, 18); P.draw(c, 'hook_abdruck', {}); } });
  });
  // 19 Ein Schritt
  S([10, 'Herr', 2], 'sportplatz_a', { fahrt: 'sportplatz_hoo10' }, k => {
    const s = k.w('Schritt'); k.weg(1); k.schaerfe(2, 8); k.sfx('creak', s - .3, .5); k.sfx('zip', s - .4, .5); k.sfx('spark', s, .5);
    const u = k.kf([[0, 0], [s - .5, 0], [s, 1, 'out']]), kipp = k.kf([[s + .15, 0], [k.d, .2, 'in']]);
    k.prop('hook_schritt', { welt: [1.62, 1.75], s: .7, u, kipp, zitter: k.t > s ? Math.sin(k.t * 55) * 7 * Math.max(0, 1 - (k.t - s) * 2.2) : 0, breit: .5 });
  });
  // 20 "Es bleibt der einzige." Von weit weg: ein Baum faellt
  S([10, 'Es'], 'sportplatz_a', { fahrt: 'sportplatz_hoo8' }, k => {
    const f = k.w('einzige') + .1, B0 = [1.45, 1.75], th = k.kf([[0, 0], [.2, 3], [.4, -4, 'io'], [f, -94, 'in'], [f + .09, -89, 'out'], [f + .2, -94, 'in']]), p = k.p3(B0), H = .5 * p.ppm, r = th * Math.PI / 180; k.weg([.45, 1, 'lin']); k.shake(f, .25, 7); k.sfx('creak', .05, .8); k.sfx('bigthud', f, .8);
    const e = { zu: BR, emo: 'neutral', arms: 'down' }; k.actor('kind1', { welt: [-1.6, 4.2], ruhig, ...e }); k.actor('kind2', { welt: [1.0, 4.6], ruhig, ...e }); k.actor('torwart', { welt: [3.4, 4.8], ruhig, ...e }); k.actor('kind3', { welt: [-2.6, 1.3], ruhig, ...e });
    k.actor('brandt', { welt: B0, blick: 180, ruhig, rot: th, dx: Math.sin(r) * H, dy: H * (1 - Math.cos(r)) - Math.abs(Math.sin(r)) * .16 * p.ppm, emo: 'ko', arms: { L: [.2, .95, 'open'], R: [.2, .95, 'open'] }, breit: .4 });
    k.prop('hook_schleife', { welt: [B0[0], B0[1] - .05], schatten: 0 }); k.prop('ball', { welt: [.9, .9], hoch: .12, s: 1.08 });
    const q = k.p3(-.2, 1.7, 0); k.fx('dust', { x: q.x, y: q.y, t0: f, s: .8, n: 8, dur: .8 });
  });
  // Herr Brandt liegt; nur Kopf und Unterarme schauen aus dem Gras
  const LIEGT = [-.62, 1.78], liegt = (k, o) => { const r = k.actor('brandt', { welt: [LIEGT[0], LIEGT[1], -.98], ruhig, schatten: .5, breit: .5, arms: { L: [.5, .52, 'fist', 0, 'front'], R: [.5, .52, 'fist', 0, 'front'] }, ...o, overHead: c => { c.save(); c.translate(6, 18); P.draw(c, 'hook_abdruck', {}); c.restore(); for (const [x, y, a] of [[66, -136, .9]]) { c.save(); c.translate(x, y); c.rotate(a); shape(c, smooth([[-9, 10], [-4, -26], [6, -46], [12, -20], [12, 10]]), '#5cc04f', { lw: 6, sh: false }); c.restore(); } if (o.oben) o.oben(c); } }); k.prop('hook_grasbueschel', { welt: [LIEGT[0] - .3, LIEGT[1] - .22], w: 900, n: 30, s: .7, schatten: 0 }); return r; };
  // 21 "Wer war das?"
  S(11, 'sportplatz_a', { fahrt: 'sportplatz_hoo13' }, k => {
    k.weg([0, .6, 'lin']); k.schaerfe(1.8, 7); k.sfx('swish', 0, .3); k.sfx('streng', k.w('Wer'), .2);
    liegt(k, { dy: k.kf([[0, 260], [.24, 0, 'aus' in EASE ? 'out' : 'out']]), blick: [[0, 200], [.5, 200], [.85, 240, 'io']], emo: 'angry', noblink: true });
  });
  // die anderen nach dem Sturz
  const herum = (k, o) => { const G = o.G || { kind2: [.95, 3.15], torwart: [1.75, 2.95], kind1: [-1.95, 2.7], kind3: [-1.65, .95] }; o = o.f || o; for (const n of ['kind2', 'torwart', 'kind1', 'kind3']) k.actor(n, { welt: G[n], ruhig, ...o(n, G[n]) }); };
  const AM = [-.6, 1.75];
  const flach = (k, o = {}) => { const W0 = [.55, 1.75], p = k.p3(W0), s = o.li === false ? 1 : -1; k.actor('brandt', { welt: W0, ruhig, rot: s * 92, dreh: -s * 15, dy: .34 * p.ppm, emo: 'angry', arms: 'down', breit: .6, ...o }); };
  // 22 Alle gucken dich an. Aus deiner Sicht, zwoelf Meter weit weg
  S(12, 'sportplatz_a', { fahrt: 'sportplatz_hoo14' }, k => {
    const g = k.w('gucken') - .05, v = { torwart: 0, kind2: .1, kind1: .05, kind3: .16 }; k.weg([0, .8, 'lin']); k.sfx('swish', g + .1, .6);
    flach(k, { li: false, kopf: [[0, 0], [g + .2, 0], [g + .5, 40]] });
    herum(k, { G: { torwart: [1.95, 1.5], kind2: [1.1, 1.0], kind1: [-.05, .4], kind3: [-.85, -.15] }, f: (n, p) => ({ zu: [[0, AM], [g + v[n], AM], [g + v[n] + .32, F, 'io']], look: [[0, 0, .7], [g + v[n] - .06, 0, .7], [g + v[n] + .04, 0, 0]], emo: 'neutral', arms: n === 'kind1' ? 'crossed' : n === 'torwart' ? 'hips' : 'down', noblink: k.t > g }) });
  });
  // 23 Die Kamera faehrt die ganzen zwoelf Meter zurueck
  S([12, 'Du'], 'sportplatz_a', { fahrt: 'sportplatz_hoo11' }, k => {
    const z = k.w('zwölf'); k.weg([[0, 0], [k.d, 1, 'sanft']]); k.schaerfe(20, 1); k.sfx('whoosh', .1, .4); k.sfx('tick', z + .5, .6);
    k.actor('du10', { welt: F, zu: [1.5, .5], ruhig, emo: 'neutral', arms: 'behind', look: [0, 0], noblink: true });
    herum(k, () => ({ zu: F, arms: 'down', emo: 'neutral' })); flach(k, { li: true });
    if (k.t > z) { const a = k.p3(-5.0, 11.6, .02), b = k.p3(-.1, 2.6, .02); mass(k, [a.x, a.y], [a.x + (b.x - a.x) * k.p01(z, z + .5), a.y + (b.y - a.y) * k.p01(z, z + .5)], 1, 16); const q = k.p3(-2.2, 6.0, .02); k.text('12 m', { at: [q.x + 130, q.y - 10], size: 78, t0: z + .4, color: '#ffd23e' }); }
  });
  // 24 Beide Fuesse am Boden. DU sieht selbst nach.
  S([12, 'und', 1], 'sportplatz_a', { fahrt: 'sportplatz_hoo12' }, k => {
    const f = k.w('Füße') - .1; k.weg([.0, .35, 'lin']); k.schaerfe(4, 4);
    k.actor('du10', { welt: F, zu: [-1, 3], ruhig, emo: 'neutral', arms: 'behind', look: [[0, 0, 0], [f, 0, 0], [f + .08, 0, 1], [f + .62, 0, 1], [f + .7, 0, 0]], pitch: [[0, 0], [f, 0], [f + .25, 1.1, 'io'], [f + .6, 1.1], [f + .85, 0, 'io']], noblink: true });
  });
  // 25 "Ich hab mich nicht bewegt."
  S(13, 'sportplatz_a', { fahrt: 'sportplatz_hoo12' }, k => {
    k.weg([.85, 1, 'lin']); k.schaerfe(2.6, 5); const b = k.we('bewegt');
    k.actor('du10', { welt: F, zu: [-1, 3], ruhig, emo: 'deadpan', arms: 'behind', look: [[0, 0, 0], [b - .1, 0, 0], [b, .9, 0]], noblink: true });
  });
  // 26 "Das ist ja das Problem." Und die Taube landet auch.
  S(14, 'sportplatz_a', { fahrt: 'sportplatz_hoo13' }, k => {
    const l = k.we('Problem') + .3; k.weg([.6, 1, 'lin']); k.schaerfe(1.8, 7); k.sfx('flap', l - .4, .6); k.sfx('plopp', l, .6);
    const b = k.kf([[0, 0], [l - .02, 0], [l + .06, 1, 'out'], [l + .25, 0]]), py = k.kf([[0, -900], [l - .45, -900], [l, 0, 'out']]);
    liegt(k, { blick: 240, emo: [[0, 'angry'], [l - .3, 'deadpan']], dy: b * 18, noblink: true, look: [[0, 0, 0], [l + .12, 0, 0], [l + .2, 0, -1]], oben: c => { if (k.t > l - .45) { c.save(); c.translate(0, -216 + py); P.draw(c, 'pigeon', { fly: k.t < l }, k.t); c.restore(); } } });
  });
};
