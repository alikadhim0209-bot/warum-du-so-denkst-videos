// Kapitel 5 "sechs", Version 2. Drei Szenen: Haustueren am Morgen (1-10, Strasse der Leitung, Reihenhaus in e4b_strasse) · Kindergarten: drei Finger (11-14) · Zuschauer-Aufruf (15-21).
// Bildidee: Jeder prueft DU mit derselben Rechenaufgabe, die Erleichterung ist groesser als der Anlass. Im Kindergarten laeuft DUs Antwort auf Autopilot.
// Zuschauer-Aufruf: DU wartet wirklich. Hinten haelt die Erzieherin weiter drei Finger hoch, am Fenster taucht Kalle auf. Am Ende antwortet ein "Nachbar": mit Kuchen.
// Gefuehrte Dinge: drei Finger (12-18), DUs ausgezogene Schuhe + schwarze Sohlen (ab 17), Kalle am Fenster (17-21, Kuchenteller ab 20), Frau Zoellners Heft (9-10, kommt in "koffer" ernst wieder).
module.exports = (S, { P, shape, line, rr, ell, poly, smooth, col, INK, Look, rnd }) => {
  const CAST = require('../cast.js');
  // ---------- Requisiten ----------
  P.reg('e4b_se_drei', (c, o) => { // Hand mit drei Fingern, Ursprung = Handgelenk, Finger nach oben
    const h = o.haut || '#8a5636', F = (x1, y1, x2, y2, w) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col(INK); c.lineWidth = w + 13 * Look.strich; c.stroke(); c.strokeStyle = col(h); c.lineWidth = w; c.stroke(); };
    F(-15, -26, -27, -74, 18); F(2, -28, 2, -84, 18); F(18, -24, 31, -70, 18); shape(c, ell(0, -12, 28, 27), h, { lw: 7, shW: 14, shC: 'rgba(130,40,80,.18)', hi: false }); F(-22, -10, 6, -2, 15); });
  const finger = (c, f, h) => { const z = (w, s) => { c.lineCap = 'round'; c.strokeStyle = s; c.lineWidth = w; for (const [a, b, d, e] of f) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); } }; z(18 + 13 * Look.strich, col(INK)); z(18, col(h)); };
  const SPITZEN = [[-46, -62], [-17, -84], [14, -84], [43, -64]]; // Fingerspitzen von e4b_se_fuenf
  P.reg('e4b_se_fuenf', (c, o) => { finger(c, [...SPITZEN.map(([x, y]) => [x * .4, -22, x, y]), [20, -4, 56, -20]], o.haut); shape(c, ell(0, -6, 33, 32), o.haut, { lw: 7, shW: 14, shC: 'rgba(130,40,80,.18)', hi: false }); c.beginPath(); c.ellipse(2, -10, 24, 23, 0, 0, 7); c.fillStyle = col(o.haut); c.fill(); }); // offene Hand, Finger gespreizt nach oben
  P.reg('e4b_se_zeige', (c, o) => { finger(c, [[-8, 8, -48, 48]], o.haut); shape(c, ell(2, 0, 34, 32), o.haut, { lw: 7, shW: 14, shC: 'rgba(130,40,80,.18)', hi: false }); for (const [x, y] of [[4, 16], [15, 8]]) line(c, [[x, y], [x + 1, y + 12]], 6); }); // Zeigehand, Finger nach unten links
  P.reg('e4b_se_tellerhand', (c, o) => { // Kalles Hand am Tellerrand, Ursprung = Handballen; o.arm = [x, y] wo der Unterarm herkommt, o.daumen = nur der Daumen (vor dem Teller) bis zum Rand o.rand, o.zu = 1 greift .. 0 los
    if (o.daumen) { if (o.zu > .02) finger(c, [[0, 0, o.rand[0] * o.zu, o.rand[1] * o.zu]], o.haut); return; }
    const [x, y] = o.arm, n = Math.hypot(x, y) || 1, a = [x / n * 22, y / n * 22]; line(c, [[x, y], a], 54 + 13 * Look.strich, INK); line(c, [[x, y], a], 54, o.armel); finger(c, [[-14, -8, -10, -34], [4, -10, 8, -36]], o.haut); shape(c, ell(0, 0, 30, 27), o.haut, { lw: 7, shW: 12, hi: false }); });
  P.reg('e4b_se_sohle', (c, o) => { // nackter Fuss von unten, Ursprung = Ferse, Zehen oben; o.wink = Zehenwackeln in Grad
    const h = '#e9b48a', s = '#2b2532'; for (const [x, y, r] of [[-27, -118, 17], [-2, -128, 12], [17, -122, 11], [33, -111, 10], [46, -97, 9]]) { c.save(); c.translate(x, y + 22); c.rotate((o.wink || 0) * Math.PI / 180 * (x < -20 ? 1.6 : .8)); shape(c, ell(0, -22, r, r * 1.15), h, { lw: 8, sh: false }); c.beginPath(); c.ellipse(0, -21, r * .66, r * .78, 0, 0, 7); c.fillStyle = col(s); c.fill(); c.restore(); }
    const f = smooth([[-26, -4], [0, 8], [26, -4], [30, -34], [46, -72], [44, -98], [14, -112], [-22, -108], [-44, -88], [-36, -56], [-30, -32]]); shape(c, f, h, { lw: 9, shW: 12, hi: false });
    c.fillStyle = col(s); c.beginPath(); c.ellipse(1, -18, 21, 19, 0, 0, 7); c.fill(); c.beginPath(); smooth([[-36, -84], [-18, -100], [14, -104], [37, -92], [38, -74], [16, -64], [-10, -66], [-30, -70]])(c); c.fill(); c.globalAlpha = .75; c.beginPath(); smooth([[10, -70], [32, -74], [22, -30], [8, -28]])(c); c.fill(); c.globalAlpha = 1; });
  P.reg('e4b_se_schuh', (c, o) => { shape(c, k => { k.moveTo(-30, -50); k.lineTo(24, -50); k.quadraticCurveTo(38, -34, 66, -28); k.quadraticCurveTo(78, -20, 74, -8); k.lineTo(-32, -8); k.closePath(); }, o.f || '#ff7a3d', { shW: 16, lw: 8 }); shape(c, ell(-3, -50, 27, 8), '#5a2f2a', { lw: 7, sh: false }); shape(c, rr(-36, -14, 116, 14, 7), '#ffffff', { lw: 7, sh: false }); });
  P.reg('e4b_se_kuchen', (c, o) => { // Teller mit einem Stueck Kuchen, Ursprung = Unterkante Teller
    c.translate(0, -18); shape(c, ell(0, 0, 96, 18), '#ffffff', { lw: 8, shW: 12 }); shape(c, poly([[-58, -8], [54, -8], [54, -62], [-58, -50]]), '#f0b868', { lw: 8, shW: 14 }); line(c, [[-52, -30], [48, -34]], 9, '#c8453f'); shape(c, poly([[-62, -50], [54, -62], [58, -80], [-58, -70]]), '#ffe9c4', { lw: 7, sh: false }); for (let i = 0; i < 6; i++) shape(c, ell(-46 + i * 19, -73 - i * 1.4 - (i % 2) * 5, 9, 7), '#e0a04e', { lw: 5, sh: false }); });
  P.reg('e4b_se_heft', (c, o) => { // Schulheft, aufgeschlagen von hinten (Umschlag zum Betrachter), Ursprung = Mitte
    shape(c, poly([[-92, -64], [0, -56], [0, 66], [-92, 58]]), '#3f7fd1', { lw: 8, shW: 14 }); shape(c, poly([[92, -64], [0, -56], [0, 66], [92, 58]]), '#5a96de', { lw: 8, shW: 14 }); shape(c, rr(24, -34, 48, 30, 5), '#ffffff', { lw: 6, sh: false }); });
  P.reg('e4b_se_seite', (c, o) => { // Heftseite gross: jeden Tag dieselbe Aufgabe, ein Haken nach dem anderen; o.n = Haken (Bruchteil = wird gerade gezogen)
    shape(c, rr(-330, -250, 660, 500, 14), '#fffdf4', { lw: 10, shW: 20 }); for (let i = 0; i < 6; i++) line(c, [[-300, -160 + i * 76], [300, -160 + i * 76]], 4, '#bcd3ee'); line(c, [[-236, -240], [-236, 240]], 4, '#f0a0a0'); c.font = '52px Baloo'; c.fillStyle = col('#34406e'); c.textAlign = 'left';
    ['Mo', 'Di', 'Mi', 'Do', 'Fr'].forEach((d, i) => { const y = -174 + i * 76; c.fillText(d, -316, y); c.fillText('2 · 3 = 6', -190, y); const u = Math.max(0, Math.min(1, (o.n || 0) - i)); if (u > 0) { const a = [150, y - 22], b = [172, y + 2], e = [222, y - 52], q = u < .35 ? [a[0] + (b[0] - a[0]) * u / .35, a[1] + (b[1] - a[1]) * u / .35] : [b[0] + (e[0] - b[0]) * (u - .35) / .65, b[1] + (e[1] - b[1]) * (u - .35) / .65]; line(c, u < .35 ? [a, q] : [a, b, q], 13, '#d8334a'); } }); });

  // =====================================================================================================================
  // SZENE A, Haustueren am Morgen. Kulisse e4b_strasse (Strasse der Leitung + Reihenhaus links). Tueren x -31 / -29 Kalle / -27 / -25 Marquardt / -23, obere Stufe (x, 5.25, .36), Gehweg z .14.
  // Frau Zoellner: Gartentor (-7.6, 4.8). DU geht immer nach rechts (+x) den Gehweg entlang.
  // =====================================================================================================================
  const ST = 'e4b_strasse_a', g = id => ({ fahrt: 'e4b_strasse_' + id }), GW = .14, STUFE = .36, HAENGT = { L: [.24, .95, 'relax'], R: [.24, .95, 'relax'] }, RANZEN = { backpack: '#f2574c' };
  const REIHE = [['n1', -31], ['kalle', -29], ['n3', -27], ['marquardt', -25], ['n4', -23]], HERZ = { L: [.24, .95, 'relax'], R: [-.45, .3, 'open', 0, 'front'] };
  const auf = (k, t0, m = 1) => k.kf([[t0, 0], [t0 + .22, -.35 * m, 'out'], [t0 + .75, 1 * m, 'io']]); // aufatmen: kurz hoch, dann sacken die Schultern
  const du = (k, o) => k.actor('du4', { ruhig: true, emo: 'neutral', arms: HAENGT, ...o });
  const tuer = (k, n, x, o) => k.actor(n, { welt: [x, 5.25, STUFE], ruhig: true, ...o });

  // 1 Totale. DU geht mit Kindergartenrucksack den Gehweg entlang, in jeder Tuer steht schon jemand und wartet.
  S(1, ST, g('sea'), k => { k.mood('neugierig'); k.weg([0, 1, 'lin']); const x = k.kf([[0, -30.4], [k.d + .1, -28.5, 'lin']]);
    [...REIHE].reverse().forEach(([n, X]) => tuer(k, n, X, { zu: [x, 3.7], dreh: undefined, emo: 'neutral', arms: n === 'n3' ? 'crossed' : HAENGT, noblink: true }));
    du(k, { sp: RANZEN, welt: [x, 3.75, GW], blick: -4, legs: 'walk', arms: 'walk' }); });
  const HF = 1.35, LX = -.2, LY = .76; // Kalles offene Hand (Groesse, aussen, unten in Armlaengen)
  // 2 "Alle sind ganz schlecht in Mathe." Kalle rechnet an den Fingern, kommt auf nichts, guckt seine Hand an.
  S([1, 'Alle'], ST, g('seb'), k => { const s = k.w('schlecht') + .32, q = Math.min(3.99, Math.max(0, (k.t - .1) / .26)), n = Math.floor(q), u = q - n, tipp = Math.sin(Math.min(1, u / .7) * Math.PI), ab = Math.min(1, u / .3), T2 = SPITZEN[Math.max(0, n - 1)], T3 = SPITZEN[n], x = T2[0] + (T3[0] - T2[0]) * ab, y = T2[1] + (T3[1] - T2[1]) * ab, haut = CAST.kalle.skin; k.weg([0, .8, 'lin']); k.schaerfe(3.1, 5);
    const offen = [LX, LY, 'fist', 0, 'front', undefined, .45], m = (43 - x) / 89, zx = ((x + 48) * HF - 160 + 26 * m) / 181 - LX, zy = LY + ((y - 48) * HF + 26 * m - (1 - tipp) * 22) / 256, tiefer = k.kf([[s, 0], [s + .35, 1, 'io']]);
    tuer(k, 'kalle', -29, { blick: -84, emo: [[0, 'think'], [s, 'confused']], look: [[0, -.2, .75], [s + .25, -.2, .75]], pitch: .15, arms: { L: offen, R: [zx + tiefer * (.24 - zx), zy + tiefer * (.95 - zy), 'fist', 0, 'front', undefined, .45 - tiefer * .35] },
      hold: { L: { p: 'e4b_se_fuenf', haut, under: false, s: HF }, ...(tiefer < .5 ? { R: { p: 'e4b_se_zeige', haut, under: false, s: HF } } : {}) }, noblink: true }); });
  // 3 Kalle beugt sich runter: "Zwei mal drei?" Viel zu wichtig.
  S(2, ST, g('sec'), k => { k.weg([0, 1, 'lin']); k.schaerfe(3.2, 4); tuer(k, 'n1', -31, { zu: [-29.9, 3.7], noblink: true, weich: 2.5 });
    tuer(k, 'kalle', -28.85, { zu: [-29.9, 3.7], lean: [[0, -3], [.5, -12]], emo: 'worried', look: [-.4, .7], arms: { L: [.05, .72, 'fist', 0, 'front'], R: [.05, .72, 'fist', 0, 'front'] }, noblink: true });
    du(k, { sp: RANZEN, welt: [-30.12, 4.1, GW], blick: 44, look: [.3, -.6] }); });
  // 4 DU: "Sechs!" Nebenbei, wie "Morgen!".
  S(3, ST, { ...g('sed'), lead: .06 }, k => { k.weg([0, .8, 'lin']); k.schaerfe(1.9, 6); du(k, { sp: RANZEN, welt: [-29.95, 4.0, GW], blick: 14, look: [.3, -.5], emo: 'smile', noblink: true }); });
  // 5 Naechste Tuer: Frau Marquardt, dieselbe Frage, Hand schon am Herzen.
  S(4, ST, g('see'), k => { k.weg([0, 1, 'lin']); k.schaerfe(3.2, 4);
    tuer(k, 'marquardt', -25.05, { zu: [-24.0, 3.7], lean: [[0, 3], [.6, 11]], emo: 'worried', look: [.4, .7], arms: HERZ, noblink: true });
    du(k, { sp: RANZEN, welt: [-23.68, 4.1, GW], blick: 132, look: [-.3, -.6] }); });
  // 6 DU, schon im Weitergehen, ohne hinzusehen: "Sechs!"
  S(5, ST, { ...g('sef'), lead: .06 }, k => { k.weg([0, .8, 'lin']); k.schaerfe(2, 6); const x = k.kf([[0, -24.3], [k.d + .05, -23.6, 'lin']]); tuer(k, 'n4', -23, { zu: [x, 3.7], noblink: true, weich: 1.5 });
    tuer(k, 'marquardt', -25, { zu: [x - .3, 3.4], look: [-.5, .7], emo: 'worried', arms: { L: [.24, .95, 'relax'], R: [-.36, .36, 'open', 0, 'front', undefined, .34] }, noblink: true });
    du(k, { sp: RANZEN, welt: [x, 3.3, GW], blick: 14, kopf: -14, legs: 'walk', arms: 'walk', emo: 'deadpan', noblink: true }); });
  // 7 "So geht das jeden Morgen, an jeder Haustuer." Fahrt an der Reihe entlang: jeder beugt sich genau dann vor, wenn DU vorbeikommt.
  S(6, ST, g('seg'), k => { k.weg([.08, .86, 'lin']); const x = -29.35 + 3.51 * Math.min(1, k.t / k.d);
    REIHE.forEach(([n, X]) => { const v = Math.max(0, 1 - Math.abs(X - x) / 1.0); tuer(k, n, X, { zu: [x, 3.9], lean: (X < x ? 1 : -1) * 12 * v, emo: 'worried', look: [X < x ? .4 : -.4, .7], arms: n === 'marquardt' ? HERZ : HAENGT }); });
    du(k, { sp: RANZEN, welt: [x, 3.85, GW], blick: -8, legs: 'walk', arms: 'walk', freq: 1.8, emo: 'neutral' }); });
  // 8 "Und jedes Mal atmen alle auf." Fuenf Tueren halten die Luft an, dann sacken fuenf Paar Schultern, leicht versetzt. Dann Stille.
  S([6, 'Und'], ST, g('seh'), k => { const a = k.w('alle') - .15; k.weg([0, .8, 'lin']); k.sfx('wind', a, .3);
    REIHE.forEach(([n, X], i) => { const v = [.05, 0, .12, .07, .16][i], h = auf(k, a + v), H = Math.max(0, h); tuer(k, n, X, { zu: [-22.4, 2.6], crouch: H * .32, squash: Math.min(0, h) * .05 + H * .03, lean: H * 6, pitch: H * .25, emo: [[0, 'worried'], [a + v + .3, 'calm']], arms: n === 'marquardt' ? HERZ : HAENGT, noblink: true }); }); });
  // 9 "Dabei ist Frau Zoellner" Sie steht im Gartentor, streng, Heft aufgeschlagen, guckt DU ueber die Brille nach.
  S([6, 'Dabei'], ST, g('sei'), k => { k.weg([0, 1, 'lin']); k.schaerfe(3, 4);
    k.actor('zoellner', { welt: [-7.6, 4.75, GW], blick: -84, ruhig: true, kopf: [[0, -14], [.5, -14], [1.0, 6]], look: [[0, -.5, .1], [.5, -.5, .1], [.8, 0, .7]], emo: 'deadpan', arms: { L: [-.05, .42, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, hold: { L: { p: 'e4b_se_heft', under: false, x: 40, y: -10, s: .9 } }, noblink: true }); });
  // 10 "sogar Lehrerin." Ihr Heft: jeden Tag dieselbe Aufgabe. Sie macht den Haken. Stehen lassen.
  S([6, 'sogar'], ST, { ...g('sep'), off: .3 }, k => { const h = k.w('Lehrerin') + .1; k.weg([0, .5, 'lin']); k.schaerfe(.6, 14); k.sfx('paper', h, .3); const n = 3 + k.kf([[h, 0], [h + .3, 1, 'lin']]);
    k.prop('e4b_se_seite', { at: [960, 540, 660], n, rot: -4 }); });

  // =====================================================================================================================
  // SZENE B, Kindergarten. DU D = (0,-.1), Erzieherin hockt rechts. Achse: DU links, sie rechts.
  const KG = 'e4b_kindergarten_a', f = id => ({ fahrt: 'e4b_kindergarten_' + id }), D = [0, -.1], E = [.92, -.02], HAUT = CAST.erzieherin.skin, SCHUH = CAST.du4.shoes;
  const drei = (o = {}) => ({ R: { p: 'e4b_se_drei', haut: HAUT, under: false, s: 1.12, x: -8, y: 12, ...o } });
  const erz = (k, o) => k.actor('erzieherin', { welt: E, zu: D, ruhig: true, legs: 'crouch', emo: 'smile', arms: { R: [.02, .1, 'fist', 0, 'front', undefined, .92], L: [.05, .8, 'relax', 0, 'front', undefined, .3] }, hold: drei(), ...o });
  const kinder = (k, o = {}) => { // sitzen hinten auf dem Boden; im Totalen rechts und links von DU, nie hinter einem Kopf
    k.actor('g2', { welt: [1.75, 1.55], blick: -170, ruhig: true, legs: 'sitfloor', emo: 'neutral', look: [-.2, .7], arms: 'front', ...o }); k.actor('g4', { welt: [-2.0, .55], blick: -150, ruhig: true, legs: 'sitfloor', emo: 'neutral', look: [.2, .7], arms: 'front', ...o }); };
  // Kalle draussen am Fenster: hoch = 0 (unter der Fensterbank) .. 1 (steht). Nur im Glas sichtbar.
  // glas: zeichnet fn nur in der Scheibe. Was in der Kulisse vor der Scheibe steht (Toepfe, Blaetter, Blueten), bleibt punktgenau davor: dafuer wird die Tiefe der Scheibe kurz ersetzt. unten = Hoehe der Unterkante
  const glas = (k, fn, unten = [2.7, 1.005]) => { const q3 = k.q3, c = k.ctx, W = 1920, H = 1080, Q = [[-3.52, 2.7, 2.38], [-1.98, 2.7, 2.38], [-1.98, ...unten], [-3.52, ...unten]].map(p => k.p3(...p)); let alt = null, x0, x1, y0, y1;
    if (q3.tiefe) { q3.tiefe(); if (!k.zb) { k.zb = q3.zb || (q3.zb = new Float32Array(W * H)); k.zb.set(q3.z); } const K = q3.kam, f = 1 / K[12], g = (v, a, b) => Math.max(a, Math.min(b, v)); alt = k.zb.slice();
      x0 = g(Math.floor(Math.min(...Q.map(p => p.x))) - 4, 0, W); x1 = g(Math.ceil(Math.max(...Q.map(p => p.x))) + 4, 0, W); y0 = g(Math.floor(Math.min(...Q.map(p => p.y))) - 4, 0, H); y1 = g(Math.ceil(Math.max(...Q.map(p => p.y))) + 4, 0, H);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const j = y * W + x, z = q3.z[j], wy = K[1] + z * (K[4] * (x + .5 - W / 2) * f + K[7] * (y + .5 - H / 2) * f + K[10]); k.zb[j] = alt[j] < z - .02 || (wy < 2.668 && K[2] + z * (K[5] * (x + .5 - W / 2) * f + K[8] * (y + .5 - H / 2) * f + K[11]) > .945) ? .01 : 1e6; } }
    c.save(); c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip(); fn(); c.restore(); if (alt) k.zb.set(alt); };
  const kalle = (k, hoch, o = {}) => glas(k, () => k.actor('kalle', { welt: [-2.6, 2.69, -.02 - 1.3 * (1 - hoch)], zu: [.5, -1.7], ruhig: true, noblink: true, emo: 'deadpan', schatten: 0, ...o }));
  // Kuchenteller: p = [x, y, z] Unterkante. Kalles Hand haelt ihn am linken Rand von hinten.
  const TS = .7, BANK = [-2.5, 2.63, .932], VOR = [-2.5, 2.66, 1.14], griff = (p, u = 0) => [p[0] - .12, 2.69, p[2] + .02 + .1 * u];
  const teller = (k, p, o) => k.prop('e4b_se_kuchen', { welt: p, s: TS, schatten: 0, tiefe: -.1, ...o });
  const hand = (k, h, p, zu) => { const a = k.p3(...h), b = k.p3(-2.62, 2.69, .7), d = k.p3(p[0] - .135, p[1], p[2] + .03), s = a.ppm / 400 * TS; k.prop('e4b_se_tellerhand', { welt: h, s: TS, schatten: 0, tiefe: -.2, haut: CAST.kalle.skin, armel: CAST.kalle.top, arm: [(b.x - a.x) / s, (b.y - a.y) / s], rand: [(d.x - a.x) / s + 14, (d.y - a.y) / s], daumen: zu !== undefined, zu }); };

  // 11 Totale: Raum, Kinder, die Erzieherin geht vor DU in die Hocke
  S(7, KG, f('k1'), k => { k.mood('gemuetlich'); k.weg([0, .7, 'lin']); kinder(k);
    erz(k, { legs: [[0, 'stand'], [.35, 'crouch']], arms: HAENGT, hold: null }); du(k, { welt: D, blick: [[0, 60], [.5, 10]] }); });
  // 12 Profil nah: Drei Finger, genau vor die Nase. DU schielt.
  S([7, 'die'], KG, f('k2'), k => { const h = k.w('drei') - .3, n = k.w('Nase'); k.weg([0, .8, 'lin']); k.schaerfe(2.2, 6); k.sfx('swish', h, .25);
    erz(k, { arms: [[0, { R: [.1, .85, 'relax', 0, 'front', undefined, .3], L: [.05, .8, 'relax', 0, 'front', undefined, .3] }], [h, { R: [.02, .1, 'fist', 0, 'front', undefined, .92], L: [.05, .8, 'relax', 0, 'front', undefined, .3] }]], hold: k.t > h + .14 ? drei() : null });
    du(k, { welt: D, blick: 4, look: [[0, .3, -.4], [h + .15, .3, -.4], [h + .35, .5, .1]], pitch: [[0, -.3], [n - .1, -.3], [n + .15, 0]], noblink: true }); });
  // 13 Ueber DUs Schulter: "Na, wie viele sind das?"
  S(8, KG, f('k3'), k => { k.weg([.45, 1, 'lin']); k.schaerfe(2.6, 5); erz(k, { welt: [1.1, -.02], emo: 'smile', tilt: [[.4, 0], [.9, 7]], look: [-.1, .3], arms: { R: [.12, .34, 'fist', 0, 'front', undefined, .85], L: [.05, .8, 'relax', 0, 'front', undefined, .3] } }); du(k, { welt: D, zu: E, weich: 3 }); });
  // 14 "Sechs." Ohne nachzudenken. Stehen lassen: die drei Finger bleiben oben.
  S(9, KG, f('k2'), k => { k.weg(.9); k.schaerfe(2.2, 6); erz(k, { emo: [[0, 'smile'], [.85, 'deadpan']], noblink: true }); du(k, { welt: D, blick: 4, look: [.4, -.35], emo: 'deadpan', noblink: true }); });

  // SZENE C, Zuschauer-Aufruf
  // 15 DU dreht den Kopf zu uns. Hinten haelt sie weiter drei Finger hoch und zaehlt nach.
  const ZAEHLT = { R: [.62, -.02, 'fist', 0, 'front', undefined, .5], L: [.1, .42, 'point', 0, 'front', undefined, .6] }, KAM = [1.05, -1.75];
  S(10, KG, f('k4'), k => { const b = k.w('unter'); k.weg([0, .6, 'lin']); k.schaerfe(2.3, 6); kinder(k); erz(k, { welt: [.66, .85], zu: [.1, -.3], arms: ZAEHLT, look: [-.1, .3], emo: 'think', noblink: true });
    du(k, { welt: D, blick: [[0, 6], [.3, 6], [1.0, -14]], kopf: [[0, 0], [.2, 0], [.75, -44, 'io']], look: [[0, 0, 0], [b, 0, 0], [b + .15, 0, .8], [b + 1, 0, .8], [b + 1.15, 0, 0]], emo: 'deadpan', noblink: k.t > .8 }); });
  // 16 "Los, jetzt gleich." Vom Boden aus, da wo deine Fuesse sind: DU beugt sich drueber und guckt nach.
  S([10, 'Los'], KG, f('k8'), k => { const j = k.w('gleich'); k.weg([0, .9, 'lin']); k.schaerfe(2, 5);
    du(k, { welt: D, zu: [.55, -1.35], emo: 'deadpan', noblink: true, lean: [[0, 0], [.5, 5]], tilt: [[0, 0], [.5, 9]], pitch: .5, look: [[0, .5, .9], [.35, .5, .9], [.45, -.4, .9], [j, -.4, .9], [j + .1, 0, .15]], arms: 'behind' }); });
  // 17 "Ich warte." DU sitzt schon und wartet. Hinten taucht Kalle am Fenster auf.
  const SITZ = [-.05, -.1], sitzt = (k, o = {}) => { const w = o.wink || 0; for (const [x, y, r] of [[.42, .02, 8], [.66, .16, 8]]) k.prop('e4b_se_schuh', { welt: [SITZ[0] + x, SITZ[1] + y], s: .95, rot: 0, f: SCHUH, flip: r < 0 });
    return du(k, { welt: SITZ, zu: KAM, sp: { shoes: 'none' }, legs: 'sitfloor', arms: 'lap', emo: 'deadpan', noblink: true, front: o.ohne ? undefined : (c, i) => { for (const d of [-1, 1]) { c.save(); c.translate(d * 62, 6); c.rotate(d * .2); c.scale(-d * .98, .98); P.draw(c, 'e4b_se_sohle', { wink: d > 0 ? w : 0 }); c.restore(); } }, ...o }); };
  S([10, 'Ich'], KG, f('k5'), k => { const h = k.we('warte') + .1; k.weg([0, .4, 'lin']); k.cam([960, 430, 1.2]); k.schaerfe(2.6, 4); k.mood('keine'); kalle(k, k.kf([[h, 0], [h + .9, 1, 'io']])); sitzt(k, { ohne: true }); });
  // 18 Stille, Totale: Alle warten auf dich. Keiner ruehrt sich.
  S([10, 'warte'], KG, { ...f('k1'), off: 1.35 }, k => { k.weg(.7); k.sfx('tick', .3, .35); k.sfx('tock', .95, .35); const zu = [2.05, -3.4]; kinder(k, { zu, blick: undefined, look: [0, 0], emo: 'neutral', arms: 'lap', noblink: true }); kalle(k, 1, { zu });
    erz(k, { welt: [.95, .5], zu, look: [[0, 0, 0], [.55, 0, 0], [.63, 1, .1], [.92, 1, .1], [1.0, 0, 0]], blinz: -.02, emo: 'deadpan', noblink: k.t < .5 || k.t > .9, arms: { R: [.66, -.12, 'fist', 0, 'front', undefined, .3], L: [.05, .8, 'relax', 0, 'front'] } }); sitzt(k, { zu }); });
  // 19 "Schwarz?" Zwei schwarze Sohlen, dahinter DU. Ein Zeh zuckt.
  S(11, KG, f('k5'), k => { k.mood('gemuetlich'); k.weg([.6, 1, 'lin']); k.schaerfe(2.4, 5); const z = k.w('Schwarz') + .42; kalle(k, 1); sitzt(k, { wink: 28 * Math.abs(Math.sin(Math.min(1, Math.max(0, (k.t - z) / .46)) * Math.PI * 2)), look: [[0, 0, .8], [z - .1, 0, .8], [z + .05, 0, 0]], pitch: [[0, .5], [z - .1, .5], [z + .2, 0]] }); });
  // 20 "Dann schreib in die Kommentare," DU dreht den Kopf zum Fenster. Kalle hebt schweigend einen Teller.
  S([11, 'Dann'], KG, f('k7'), k => { const b = k.w('schreib'); k.weg([0, .7, 'lin']); k.schaerfe(2.6, 3); kalle(k, 1, { zu: SITZ }); const p = [VOR[0], VOR[1], VOR[2] - .42 * (1 - k.kf([[b, 0], [b + .5, 1, 'io']]))]; glas(k, () => { hand(k, griff(p), p); teller(k, p); hand(k, griff(p), p, 1); });
    sitzt(k, { ohne: true, zu: undefined, blick: -62, kopf: [[0, 0], [.1, 0], [.75, -82, 'io']], look: [[0, 0, 0], [.1, 0, 0], [.25, -.5, -.3]] }); });
  // 21 "was deine Nachbarn dazu sagen." Ein Nachbar. Er sagt: Kuchen. Stellt ihn auf die Fensterbank und taucht ab, der Teller bleibt.
  S([11, 'was'], KG, f('k6'), k => { const n = k.w('Nachbarn'), a = k.le(11) + .06, ab = n + .42, los = ab + .1; k.weg([0, .6, 'lin']); k.sfx('click', ab, .35);
    const u = k.kf([[n, 0], [ab, 1, 'io']]), p = VOR.map((v, i) => v + (BANK[i] - v) * u + (i === 2 ? Math.sin(u * Math.PI) * .03 : 0)), G = griff(p, u); // erst abstellen, dann die Hand anheben und hinter der Bank nach unten wegziehen
    const h = [G[0], G[1], G[2] + k.kf([[los, 0], [los + .16, .05, 'io'], [los + .55, -.36, 'io']])];
    kalle(k, k.kf([[0, 1], [a, 1], [a + .5, 0, 'in']]), { look: [[0, 0, .1], [n + .1, .2, .8], [los + .3, .2, .8], [los + .45, 0, .1]] }); if (k.t < los + .56) glas(k, () => hand(k, h, p));
    if (u > .4) k.draw(c => { const m = k.p3(BANK[0], BANK[1], BANK[2]), e = Math.abs(k.p3(BANK[0], BANK[1] - .05, BANK[2]).y - k.p3(BANK[0], BANK[1] + .05, BANK[2]).y); c.globalAlpha = (u - .4) / .6 * .5; c.filter = `blur(${(.008 * m.ppm).toFixed(1)}px)`; c.fillStyle = 'rgb(70,24,50)'; c.beginPath(); c.ellipse(m.x + .015 * m.ppm, m.y + .1 * e, .165 * m.ppm, Math.max(.022 * m.ppm, e * .45), 0, 0, 7); c.fill(); c.filter = 'none'; });
    teller(k, p); if (k.t < los + .15) glas(k, () => hand(k, h, p, 1 - k.kf([[los, 0], [los + .12, 1]])), [2.62, .93]); });
};
