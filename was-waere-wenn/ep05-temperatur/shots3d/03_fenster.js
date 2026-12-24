// Kapitel 3 – Nebelhand und Punkt. Das zaertlichste Kapitel vorn: wenig Bewegung, fast kein Ton.
// Papas Handruecken ist nie zu sehen: von hinten verdeckt ihn der Koerper, durch die Scheibe sieht man nur die Innenflaeche.
// Vorlage fuer 08, 15, 23 (Rueckblende) und 24: Einstellungen 5 bis 9.
const _h = require('./_h'), { createCanvas } = require('@napi-rs/canvas');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, smooth, INK } = T;
  const HAND = [.34, 2.47, 1.56], HAUT = '#dcb298', DUHAUT = '#e9b48a';
  const q = (c, p, f, lw = 7, w = 12) => shape(c, p, f, { lw, shW: w }), fl = (c, p, f, lw = 5) => shape(c, p, f, { lw, sh: false });

  // ---------- Requisiten ----------
  P.reg('fenster_schale', c => { fl(c, ell(0, -34, 44, 11), '#fff6dc', 6); for (const [x, y] of [[-20, -36], [-4, -39], [13, -36], [26, -34], [2, -32]]) fl(c, ell(x, y, 7, 4), '#e0a04a', 3); q(c, p => { p.moveTo(-44, -34); p.quadraticCurveTo(0, -20, 44, -34); p.quadraticCurveTo(40, 6, 16, 8); p.lineTo(-16, 8); p.quadraticCurveTo(-40, 6, -44, -34); p.closePath(); }, '#ffcf4a', 7, 14); line(c, [[-36, -12], [0, -2], [36, -12]], 6, '#ffffff'); });
  P.reg('fenster_loeffel', c => { line(c, [[0, 26], [0, -34]], 15); line(c, [[0, 26], [0, -34]], 7, '#cfd8e4'); fl(c, ell(0, -46, 11, 15), '#cfd8e4', 5); });
  P.reg('fenster_kuehlschrank', (c, o) => { q(c, rr(-118, -600, 236, 598, 40), '#cfe6dc', 10, 40); line(c, [[-112, -408], [112, -408]], 8); for (const y of [-470, -350]) q(c, rr(-94, y, 18, 64, 8), '#dfe5ee', 6, 8); fl(c, rr(22, -556, 66, 24, 8), '#e2453a', 5); c.save(); c.translate(34, -250); c.rotate(-.5); fl(c, rr(-44, -13, 88, 26, 12), '#f0c9a0', 5); c.rotate(1.1); fl(c, rr(-44, -13, 88, 26, 12), '#f0c9a0', 5); c.restore(); });

  P.reg('fenster_hamster', c => { // von vorn, aufgerichtet, eine Pfote an der Scheibe
    q(c, smooth([[-30, 0], [-36, -30], [-28, -66], [0, -80], [28, -66], [36, -30], [30, 0]]), '#e8a84f', 6, 12); fl(c, ell(0, -20, 20, 20), '#fff3dc', 0.01); for (const d of [-1, 1]) { fl(c, ell(d * 22, -76, 9, 9), '#e8a84f', 5); fl(c, ell(d * 14, -42, 11, 9), '#fff3dc', 3); c.beginPath(); c.arc(d * 13, -56, 4.6, 0, 7); c.fillStyle = INK; c.fill(); }
    fl(c, ell(0, -48, 4, 3), '#e2557a', 2); fl(c, ell(-14, -18, 7, 6), '#f6c6b0', 4); line(c, [[28, -26], [40, -44]], 17); line(c, [[28, -26], [40, -44]], 9, '#e8a84f'); fl(c, ell(42, -50, 9, 9), '#f6c6b0', 4); for (const x of [36, 42, 48]) fl(c, ell(x, -59, 3, 4), '#f6c6b0', 3); });

  // Hamsterrad wie in 16 (dort leer): dieselbe Zeichnung, Drehpunkt vorn (-20, -104), rad in Grad
  P.reg('fenster_hamsterrad', (c, o) => {
    const a = (o.rad || 0) * Math.PI / 180, V = [-20, -104, 90], B = [28, -120, 82], n = 14, stab = (p, b, f) => { line(c, p, b + 9); line(c, p, b, f); };
    const ring = ([x, y, r], b, f, hell) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = b + 9; c.strokeStyle = T.INK; c.stroke(); c.lineWidth = b; c.strokeStyle = T.col(f); c.stroke(); if (hell) { c.beginPath(); c.arc(x, y, r + b * .2, 3.5, 5.2); c.lineWidth = b * .28; c.strokeStyle = T.col(hell); c.stroke(); } };
    stab([[B[0] - 40, -8], [B[0] + 4, B[1]]], 11, '#8f86b8'); stab([[B[0] + 52, -8], [B[0] + 4, B[1]]], 11, '#8f86b8'); shape(c, rr(-34, -14, 136, 15, 7), '#a79fce', { lw: 6, sh: false });
    ring(B, 9, '#b8386f'); for (let i = 0; i < 3; i++) { const w = a + i * Math.PI / 3, x = Math.cos(w) * B[2], y = Math.sin(w) * B[2]; line(c, [[B[0] - x, B[1] - y], [B[0] + x, B[1] + y]], 5, '#b8386f'); }
    shape(c, ell(B[0], B[1], 11), '#a79fce', { lw: 5, sh: false });
    for (let i = 0; i < n; i++) { const w = a + i / n * Math.PI * 2; stab([[V[0] + Math.cos(w) * V[2], V[1] + Math.sin(w) * V[2]], [B[0] + Math.cos(w) * B[2], B[1] + Math.sin(w) * B[2]]], 7, '#ffe3b0'); }
    ring(V, 12, '#ee5f98', '#ffb3cf');
  });

  // ---------- Bausteine ----------
  const du = (k, o = {}) => H.A(k, 'du13', o.wo || [.5, 1.72], o.blick === undefined ? 128 : o.blick, { emo: 'deadpan', ...o });
  const nebel = (k, o = {}) => H.nebelhand(k, { ton: false, hand: false, ...o });
  const NACKT = { sp: { handschuh: HAUT, handS: .704 }, e5: { bund: null } }; // nur wo man die Innenflaeche sieht und die andere Hand verdeckt ist
  const ANS = { L: [.05, -.12, 'palm', 0, 'front', undefined, .92], R: [.16, .95, 'relax'] };

  // Figur oder Hand hinter einem Fenster von Jules Haus: Glas, Vorhang und Sprossen sind echte Kulisse, der Rest der Figur ist weggeschnitten
  const FEN = [[-3, 3.22, .84, .84], [-1.5, 3.22, .84, .84], [0, 3.22, .84, .84], [1.5, 3.22, .84, .84], [3, 3.22, .84, .84], [-3, 1.53, .86, 1.1], [-1.72, 1.53, .86, 1.1], [-.44, 1.53, .86, 1.1], [3.05, 1.53, .8, 1.1], [-1.75, 5.27, .72, .74], [1.75, 5.27, .72, .74]];
  const imFenster = (k, i, fn) => { const [x, z, b, h] = FEN[i], y = i > 8 ? -2.335 : -2.785, c = k.ctx, E = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, d]) => k.p3(x + a * b * .47, y, z + d * h * .47)); if (k.rec) return fn(x, y, z); c.save(); c.beginPath(); E.forEach((p, j) => j ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip(); fn(x, y, z); c.restore(); };
  // Innenflaeche an der Scheibe, flach auf dem Glas. s 1 = echte Groesse
  const flaeche = (k, p, wer, s = 1, o = {}) => H.wandbild(k, p, [p[0] + 1, p[1], p[2]], [p[0], p[1], p[2] + 1], z => { gruppe(z, o.deck === undefined ? 1 : o.deck, c => { c.scale(.187 * s, .187 * s); P.draw(c, 'e5_handruecken', { haut: wer === 'jule' ? '#b87a50' : DUHAUT, aermel: wer === 'jule' ? '#f4f6fb' : '#1f9d8f', dreh: -1, zahl: false, lang: 1400, seite: 'L', ...o }, k.t); }); }); 
  // Jules Hand von draussen: Handruecken flach auf der Glasebene, Aermel von der Schulter dorthin
  const julesHand = k => { k.draw(c => { const a = k.p3(.02, 3.0, 1.1), b = k.p3(HAND[0], 2.8, HAND[2] - .13), m = b.ppm / 400; line(c, [[a.x, a.y], [b.x, b.y]], 58 * m); line(c, [[a.x, a.y], [b.x, b.y]], 45 * m, '#f4f6fb'); }, true);
    H.wandbild(k, [HAND[0], 2.8, HAND[2]], [HAND[0] - 1, 2.8, HAND[2]], [HAND[0], 2.8, HAND[2] + 1], c => { c.scale(.187, .187); P.draw(c, 'e5_handruecken', { haut: '#b87a50', aermel: '#f4f6fb', dreh: 1, zahl: false, lang: 60, seite: 'L' }, k.t); }); };
  // Alles in fn als EIN Bild ausblenden, sonst scheinen die inneren Linien der Hand durch
  const gruppe = (c, a, fn) => { if (a <= 0) return; if (a >= 1) return fn(c); const cv = createCanvas(c.canvas.width, c.canvas.height), g = cv.getContext('2d'); g.setTransform(c.getTransform()); fn(g); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= a; c.drawImage(cv, 0, 0); c.restore(); };
  // Hand an der Scheibe: kommt bis t0 von unten hoch, geht ab t1 in .2 s weg. Beschlag macht H.nebelhand mit hand: false
  const hand = (k, t0, t1, o = {}) => { const e = Math.max(0, Math.min(1, (k.t - t0 + .24) / .24)), ab = Math.max(0, (k.t - t1) / .2); if (e <= 0 || ab >= 1) return;
    H.wandbild(k, HAND, [HAND[0] + 1, HAND[1], HAND[2]], [HAND[0], HAND[1], HAND[2] + 1], c => { c.beginPath(); c.rect(-2000, -2000, 4000, 2156); c.clip(); gruppe(c, 1 - ab * ab, g => { g.translate(ab * 16, 3 + ab * 22 + (1 - e) * (1 - e) * 250); const s = .187 * (1 - .12 * ab), m = T.Look && T.Look.strich; g.scale(s, s); if (m) T.Look.strich = m * 3; P.draw(g, 'e5_handruecken', { wer: 'papa', haut: '#dcb298', seite: 'L', dreh: -1, aermel: '#55617a', zahl: false, lang: 1100, ...o }, k.t); if (m) T.Look.strich = m; }); }); };
  const HOCH = .16; // DU und Jule stehen am Fenster auf Zehenspitzen bzw. auf dem Tritt (Fuesse nie im Bild)

  // DUs Zeigefinger kommt von rechts unten, tippt bei t0 genau in die Mitte des Handtellers und geht wieder
  const tippen = (k, t0) => { const u = k.t < t0 ? (t0 - k.t) / .5 : Math.max(0, k.t - t0 - .16) / .5; if (u >= 1) return; const e = u * u * (3 - 2 * u);
    H.wandbild(k, HAND, [HAND[0] + 1, HAND[1], HAND[2]], [HAND[0], HAND[1], HAND[2] + 1], c => { c.beginPath(); c.rect(-2000, -2000, 4000, 2156); c.clip(); c.translate(e * 95 - 8.5, 21 + e * 190); c.rotate(-.42); c.scale(.62, .62); // Fingerkuppe = Ursprung, Finger nach oben
      line(c, [[4, 100], [16, 700]], 78); line(c, [[4, 100], [16, 700]], 62, '#1f9d8f'); q(c, rr(-34, 78, 76, 34, 12), '#1a8478', 7, 10); k.R.hand(c, 'point', 6, 66, -Math.PI / 2, -1, 1, DUHAUT); }); };

  // 1 Papa geht als Erster los, DU schaut ihm mit der Schale nach
  H.S(1, 'kueche.t6', k => {
    k.mood('ruhig'); k.sfx('door', .05, .3);
    H.A(k, 'papaj', [[0, 1.3, 3.45], [2.6, -.3, 4.2, 'lin']], 153, { legs: 'walk', arms: 'walk' });
    du(k, { wo: [.72, 1.78, .04], arms: { L: [.1, .2, 'open', 0, 'front', undefined, .72], R: [-.05, .06, 'grip', 0, 'front', undefined, .8] }, hold: { R: { p: 'fenster_schale', y: 6, s: 1.35, under: false } }, look: [[0, 0, 0], [1.2, .3, 0]] });
  }, { weg: [0, .7, 'lin'] });
  // 2 Er repariert Kuehlschraenke
  H.S([1, 'repariert'], 'kueche.t8', k => {
    k.prop('fenster_kuehlschrank', { welt: [1.46, 5.75], breit: .34 });
    H.A(k, 'papaj', [.58, 5.6], 0, { arms: [[0, { L: [.1, .1, 'open', 0, 'front', undefined, .85], R: [.1, .95, 'relax'] }], [.42, { L: [.1, -.08, 'open', 0, 'front', undefined, .72], R: [.1, .95, 'relax'] }], [.84, { L: [.1, .1, 'open', 0, 'front', undefined, .85], R: [.1, .95, 'relax'] }]], look: [.2, .1], noblink: true }); k.sfx('knock', .3, .08);
  }, { weg: .5 });
  // 3 Von draussen, ueber Papas Ruecken: der Handschuh kommt runter, die Hand bleibt vor dem Koerper
  H.S(2, 'kueche.t7', k => {
    const a = k.w('aus') - .3, v = { L: [0, .55, 'relax', 0, 'front', undefined, .5], R: [-.35, .48, 'grip', 0, 'front', undefined, .55] };
    du(k, { wo: [.39, 1.5, HOCH], zu: [.1, 3.05], look: [0, .1], arms: 'down', noblink: true });
    H.A(k, 'papaj', [-.02, 3.12], -90, { tilt: 3, noblink: true, pitch: [[0, .4], [a, .4], [a + .45, 0]], arms: [[0, v], [a, { L: v.L, R: [.72, -.1, 'grip', 0, 'front', undefined, .2] }]], hold: [[0, {}], [a - .02, { R: { p: 'e5_handschuh', s: 1.1, x: -34, y: 58, rot: 12, under: true } }]] }); k.sfx('swish', a, .12);
  }, { weg: .5, cam: [[0, 860, 480, 1], [2.1, 840, 500, 1.06, 'lin']] });
  // 4 Und legt die Hand ans Fenster
  H.S([2, 'legt'], 'kueche.t6', k => {
    const an = k.w('ans');
    H.A(k, 'papaj', [.02, 3.1], -88, { ...NACKT, look: [0, .1], noblink: true, arms: { L: [.1, .6, 'relax'], R: ANS.R } });
    H.nebelhand(k, { drauf: an - .1, hand: false, ton: false }); hand(k, an - .1, 99);
    du(k, { wo: [.72, 1.78, .04], look: [.2, -.05], noblink: true });
  }, { weg: [.2, .75, 'lin'] });
  // 5 Hand drauf. Hand weg. (gleicher Bildausschnitt wie die Babystirn in 23)
  H.S([2, '=Hand', 2], 'kueche.t5', k => {
    const d = k.w('drauf'), w = k.w('weg');
    H.A(k, 'papaj', [.56, 3.95, .06], -98, { ...NACKT, arms: 'down', look: [-.15, .1], noblink: true });
    H.nebelhand(k, { drauf: d - .14, hand: false }); hand(k, -1, w); k.sfx('plopp', d, .1);
  }, { weg: .5, scharf: [2.6, 4] });
  // 6 Auf deiner Seite ist sie noch da
  H.S([2, 'Aber'], 'kueche.t6', k => {
    H.A(k, 'papaj', [[0, 1.5, 4.3], [2.4, 2.05, 5.3, 'lin']], 81, { legs: 'walk', arms: 'walk' });
    nebel(k, { a: 1.15 }); du(k, { wo: [.72, 1.78, .04], look: [[0, .3, -.1], [.8, .1, -.1]] });
  }, { weg: [.35, 0, 'lin'], cam: [[0, 900, 480, 1.08], [2.2, 950, 470, 1.15]] });
  // 7 Fuenf Finger aus Nebel. Ein Punkt in die Mitte.
  H.S([2, 'Fünf'], 'kueche.t5', k => {
    H.A(k, 'papaj', [[0, .5, 4.4], [3.6, .62, 6.1, 'lin']], 86, { legs: 'walk', arms: 'walk', weich: 5 });
    H.nebelhand(k, { hand: false, punkt: k.w('Punkt') + .05, finger: false }); tippen(k, k.w('Punkt') + .05);
  }, { weg: .5, scharf: [2.2, 5] });
  // 8 Hand heisst: Bin weg. Papa dreht sich erst jetzt um
  H.S([3, 'Hand'], 'kueche.t8', k => {
    H.A(k, 'papaj', [1.39, 5.7], [[0, 80], [.65, 80], [1.4, -108]], { look: [0, 0], noblink: true });
    nebel(k, { punkt: -1, a: 1.24 });
  }, { weg: .5, cam: [[0, 960, 540, 1], [1.58, 960, 540, 1.025, 'lin']] });
  // 9 Punkt heisst: Hab's gesehen
  H.S([3, 'Punkt', 2], 'kueche.t7', k => {
    du(k, { wo: [-.55, 1.6, HOCH], zu: [.95, 4.9], noblink: true }); nebel(k, { punkt: -1 });
  }, { weg: .5, cam: [[0, 820, 470, 1.2], [.86, 820, 470, 1.225, 'lin']] });
  // 10 Er nickt einmal und geht
  H.S([3, "Hab's"], 'kueche.t8', k => {
    H.A(k, 'papaj', [1.39, 5.7], [[0, -108], [.62, -108], [1.2, 60]], { pitch: [[0, 0], [.12, 0], [.3, .5], [.52, 0]], noblink: true }); nebel(k, { punkt: -1, a: 1.24 }); k.sfx('engine', .85, .2);
  }, { weg: .5, cam: [[0, 960, 540, 1.025], [1.06, 960, 540, 1.045, 'lin']] });
  // 11 Mit Jule: gleiches Bild, andere Hand
  H.S(4, 'kueche.t7', k => {
    du(k, { wo: [.39, 1.5, HOCH], zu: [.2, 3.05], noblink: true });
    julesHand(k);
    H.A(k, 'jule', [-.12, 3.12, .1], -88, { tilt: [[0, 0], [1.1, 0], [1.6, 5]], arms: { L: [.15, .95, 'relax'], R: [-.35, .48, 'relax', 0, 'front', undefined, .55] } });
  }, { weg: .5, cam: [[0, 860, 480, 1], [2, 900, 460, 1.08, 'lin']] });
  // 12 Jule nah: Hand drauf, Hand weg, nichts
  H.S([4, 'Sie'], 'kueche.t5', k => {
    const f = k.w('friert'), z = k.t > f ? 5 : 0;
    H.A(k, 'jule', [.53, 3.9, .24], -98, { arms: 'down', emo: 'tired', noblink: true, dx: Math.sin(k.t * 52) * z, look: [[0, -.1, 0], [f - .5, -.1, 0], [f - .3, -.45, 0]] }); k.sfx('shiver', f, .2);
    hand(k, -1, f - .55, { haut: '#b87a50', aermel: '#f4f6fb' });
  }, { weg: .5, scharf: [2.6, 4], cam: [[0, 960, 540, 1], [2.9, 1150, 520, 1.1, 'lin']] });
  // 13 Elf Fenster: elf Haende, abwechselnd DU und Jule
  H.S([4, 'Elf'], 'haus.j1', k => {
    [5, 0, 9, 6, 1, 7, 2, 10, 3, 4, 8].forEach((i, n) => { const t0 = .1 + n * .115, w = n % 2 ? 'jule' : 'du13'; k.sfx('click', t0, .22); if (k.rec || k.t >= t0) imFenster(k, i, (x, y, z) => { H.A(k, w, [x + .1, y, z - 1.42], -90, { schatten: 0, dick: 0, tiefe: 0, arms: 'down', emo: 'deadpan', noblink: true }); flaeche(k, [x - .2, y, z + .08], w === 'jule' ? 'jule' : 'du', 1.35); }); });
  }, { weg: .5 });
  // 14 Der Hamster hat zugeguckt. Nichts.
  H.S([4, 'ihr', 2], 'haus.j_e5a', k => {
    const n = k.w('Nichts'), hoch = Math.max(0, Math.min(1, (k.t - n) / .12));
    imFenster(k, 7, (x, y, z) => {
      if (hoch < 1) { flaeche(k, [x - .19, y, z + .345 - hoch * .06], 'du', .95, { lang: 700, deck: 1 - hoch }); flaeche(k, [x + .19, y, z + .34 - hoch * .06], 'jule', .95, { lang: 700, deck: 1 - hoch }); }
      const w = { schatten: 0, dick: 0, tiefe: -.6, s: .66, noblink: true };
      H.A(k, 'du13', [x - .2, y, z - .86], -90, { ...w, look: [[0, .35, .8], [n, .35, .8], [n + .12, .1, -.5]] });
      H.A(k, 'jule', [x + .2, y, z - .86], -90, { ...w, emo: 'tired', look: [[0, -.35, .8], [n, -.35, .8], [n + .12, -.1, -.5]] });
      H.anWand(k, 'fenster_hamsterrad', [x - .19, y, z - .52], { s: .52, rad: 34 * Math.exp(-1.5 * k.t) * Math.cos(5 * k.t) }); // pendelt aus: eben noch gelaufen
      H.anWand(k, 'fenster_hamster', [x + .15, y, z - .535], { s: 1.08 });
      H.wandbild(k, [x, y, z], [x + 1, y, z], [x, y, z + 1], c => { c.fillStyle = '#d3d3da'; c.fillRect(-10, -230, 20, 460); c.fillStyle = '#c3c4d0'; c.fillRect(6, -230, 4, 460); c.fillStyle = '#dcdce2'; c.fillRect(-180, -45, 360, 20); c.fillStyle = '#bdbfcd'; c.fillRect(-180, -29, 360, 4); }); // Sprossen wieder davor
    });
  }, { weg: [0, 1, 'lin'] });
  // 15 Ihr habt halt gute Fenster
  H.S(5, 'kueche.t6', k => {
    // Klopfarm auf der Fensterseite selbst gezeichnet, damit die Faust wirklich an der Scheibe ankommt
    const an = k.kf([[0, .7], [.36, 1, 'in'], [.52, .8, 'out'], [.72, 1, 'in']]);
    k.draw(c => { const a = k.p3(-.38, 1.95, .95), l = k.p3(.2, 2.05, .95), b = k.p3(.36 - (1 - an) * .25, 2.47 - (1 - an) * .35, 1.46 - (1 - an) * .05), m = a.ppm / 400, w = Math.atan2(b.y - l.y, b.x - l.x), st = T.Look ? T.Look.strich : 1;
      line(c, [[a.x, a.y], [l.x, l.y], [b.x, b.y]], 56 * m); line(c, [[a.x, a.y], [l.x, l.y], [b.x, b.y]], 43 * m, '#f4f6fb'); c.save(); c.translate(b.x, b.y); c.rotate(w); shape(c, rr(-10 * m, -25 * m, 18 * m, 50 * m, 6 * m), '#cfd3e6', { lw: 6 * m, sh: false }); c.restore(); k.R.hand(c, 'fist', b.x + Math.cos(w) * 10 * m, b.y + Math.sin(w) * 10 * m, w, 1, m, '#b87a50'); }, true);
    H.A(k, 'jule', [-.56, 1.92, .1], -4, { emo: 'tired', arms: { R: [.16, .95, 'relax'], L: [-.1, .9, 'relax', 0, 'back'] }, noblink: true });
    du(k, { wo: [.72, 1.78, .04], noblink: true }); k.sfx('knock', .36, .2);
  }, { weg: [.4, 1, 'lin'] });
};
