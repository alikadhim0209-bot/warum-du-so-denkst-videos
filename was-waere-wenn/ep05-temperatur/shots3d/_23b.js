// Kapitel 23 nacht, zweite Haelfte: Satz 23 bis 42 (68,5 bis 127 s). Wird von 23_nacht.js geladen, Sitzhaltungen aus _23.js.
// Licht: bis Satz 27 Sturmnacht, dann Stille, ab 32 rosa Rand (morgen u waechst), ab 39 Morgenkulisse (m) noch gedaempft, 42 Sonne.
const R = require('../../engine/rig'), F3 = require('../../engine/fahrt'), _h = require('./_h'), _s = require('./_23'), _d = require('./_d');
module.exports = (S, T) => {
  const H = _h(S, T), D = _d(H), Q = _s(H, T), { P, line } = T, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), glatt = u => { u = cl(u); return u * u * (3 - 2 * u); }, rnd = T.rnd;
  D.mitTafel(H); // volles Tafelbild hinter den Figuren
  const EI = { ei: 1, nass: 0 }, KUEKEN = { ei: 0, kueken: 1, nass: 0 }, STILL = { noblink: true }, FENSTER = [[-3.8, -.5, 1.36], [-3.8, .7, 1.36], [-3.8, .7, 2.62], [-3.8, -.5, 2.62]];
  const vieleck = (c, k, L) => { c.beginPath(); L.forEach((w, i) => { const p = k.p3(...w); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); };
  // Rosa Morgen ueber dem ganzen Bild, von der Fensterseite her (x, y = Lichtquelle im Bild). Nach den Figuren aufrufen
  const morgen = (k, u, x = 0, y = 260) => { if (u > 0) k.screen(c => { c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, 2100); g.addColorStop(0, `rgba(255,150,140,${.5 * u})`); g.addColorStop(.5, `rgba(235,130,150,${.26 * u})`); g.addColorStop(1, `rgba(150,110,190,${.14 * u})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }); };
  // Daempfung vor Sonnenaufgang (die Morgenkulisse ist schon hell gerechnet)
  const daemmer = (k, a, f = '#7f86c8') => { if (a > 0) k.screen(c => { c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); }); };
  // Himmel im kaputten Fenster faerbt sich von unten
  const himmel = (k, u) => k.draw(c => { const a = k.p3(-3.8, .1, 1.36), b = k.p3(-3.8, .1, 2.62), g = c.createLinearGradient(0, a.y, 0, b.y); g.addColorStop(0, `rgba(255,150,120,${.85 * u})`); g.addColorStop(.45, `rgba(255,120,150,${.5 * u})`); g.addColorStop(1, 'rgba(150,90,200,0)'); vieleck(c, k, FENSTER); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fill(); });
  // Die Sonnenscheibe ist in die m-Bilder eingerechnet; a = 1 dunkelt sie auf Himmelsfarbe ab ("darken" laesst Ast, Dach und Baeume stehen), bis sie aufgehen darf
  const sonneZu = (k, a) => { if (a > 0) k.draw(c => { const u = k.p3(-3.8, .1, 1.36), o = k.p3(-3.8, .1, 2.62), g = c.createLinearGradient(0, u.y, 0, o.y); g.addColorStop(0, '#f2cdbd'); g.addColorStop(.5, '#e2c6cc'); g.addColorStop(1, '#c9c0e0'); c.globalCompositeOperation = 'darken'; c.globalAlpha = a; vieleck(c, k, FENSTER); c.fillStyle = g; c.fill(); }); };
  // Flockentreiben am kaputten Fenster, das bei ts aufhoert; eine letzte Flocke sinkt allein
  const flocken = (k, ts) => k.draw(c => { const t = k.t, m = k.p3(-3.8, .1, 2), s = m.ppm / 200, weg = Math.min(t, ts) + .3 * (1 - Math.exp(-Math.max(0, t - ts) / .3)); c.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i++) { const z = .5 + rnd(i) * .9, a = 1 - glatt((t - ts - rnd(i + 9) * .5) / .4); if (a <= 0) continue; const L = 620 * s, x = m.x - 130 * s + ((rnd(i + 20) * L + weg * 760 * z * s) % L), y = m.y - 130 * s + ((rnd(i + 40) * 300 * s + t * 70 * z * s) % (300 * s)); c.globalAlpha = a * .9 * cl(1.25 - (x - m.x) / (470 * s)); c.beginPath(); c.ellipse(x, y, (t < ts ? 7 : 4) * z * s, 3.6 * z * s, .1, 0, 7); c.fill(); }
    const u = t - ts + .1; if (u > 0) { c.globalAlpha = cl(u * 4); c.beginPath(); c.arc(m.x + 40 * s + Math.sin(u * 3) * 16 * s, m.y - 90 * s + u * 78 * s, 6 * s, 0, 7); c.fill(); } });
  // Die Wanduhr rechts ueber der Karte (sets/klasse.py: clock 2.62 2.72 r .24), genau ueber die gemalte gezeichnet, damit die Zeiger laufen koennen; std = Stunden als Kommazahl
  const uhr = (k, std) => k.draw(c => { const p = k.p3(2.62, 3.42, 2.72), s = p.ppm * .24 / 190; c.translate(p.x, p.y); c.scale(s, s); T.shape(c, T.ell(0, 0, 190), '#a8442f', { lw: 11, shW: 34 }); T.shape(c, T.ell(0, 0, 160), '#f6f2e4', { lw: 8, shW: 24 });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 3 ? 134 : 118; line(c, [[Math.sin(a) * r, -Math.cos(a) * r], [Math.sin(a) * 146, -Math.cos(a) * 146]], i % 3 ? 8 : 13); }
    for (const [a, L, b] of [[std / 12, 78, 17], [std % 1, 116, 11]]) { const w = a * Math.PI * 2; line(c, [[-Math.sin(w) * 18, Math.cos(w) * 18], [Math.sin(w) * L, -Math.cos(w) * L]], b); } T.shape(c, T.ell(0, 0, 12), '#a8442f', { lw: 5, sh: false }); }, true);
  const UNTER = { L: [-.12, .52, 'relax', 0, 'front', undefined, .12], R: [-.12, .52, 'relax', 0, 'front', undefined, .12] }; // Haende bleiben unter dem Laken
  // DU schlaeft allein im Laken (nach dem Ritsch), Kueken in der Halsbeuge
  const schlaeft = (k, o = {}) => { const { ort = [-.35, 3.15], kueken = 1, kx = .5, zupf = 0, ...r } = o, d = H.boden(k, 'du13', ort, -90, { arms: UNTER, wert: 37, emo: 'sleep', noblink: true, tilt: 9, look: [0, 1], ...r }), m = d.ppm / 400, b = d.B.tw * d.s;
    H.mitLicht(k, r.hell || 0, () => H.imBild(k, [ort[0], ort[1], 0], c => { c.save(); c.translate(d.neck[0], d.y + 6 * m); c.scale(m, m); P.draw(c, 'e5_laken', { art: 'umhang', br: b / m * 1.42 + zupf * 14, ho: (d.y - d.neck[1]) / m * 1.06 + zupf * 12, abdruck: 1 }, k.t); c.restore();
      if (kueken) { c.save(); c.translate(d.neck[0] - b * kx, d.neck[1] + (26 + Math.max(0, kx - .5) * 60) * m); c.scale(m * 1.15, m * 1.15); P.draw(c, 'e5_kueken', { hut: 1, blick: .4, neig: 8 }, k.t); c.restore(); } }, { tiefe: -.35, weit: 6 })); return d; };

  // ---------- 23 bis 26: "Dann haettest du gedacht, es ist wegen dir." ----------
  H.S(23, 'klasse.n16_e5d', k => { k.sfx('wind', 0, .22); Q.sitzen(k, 'n16_e5d', { faeust: EI, du: { emo: [[0, 'neutral'], [k.w('sagen'), 'annoyed']], look: [[0, 0, .1], [k.w('mir'), -.7, .1]] } }); }, { weg: [0, 1, 'lin'], mood: 'ruhig' });
  H.S(24, 'klasse.n15_e5d', k => { Q.sitzen(k, 'n15_e5d', { papa: { emo: 'neutral', look: [[0, .7, .1], [k.w('wegen'), 0, .3]] } }); }, { weg: [0, 1, 'lin'] });
  H.S(25, 'klasse.n14', k => { const e = k.l(26); Q.sitzen(k, 'n14', { faeust: EI, papa: { emo: 'deadpan', ...STILL }, du: { emo: [[0, 'neutral'], [e, 'deadpan']], ...STILL } }); }, { weg: .5 });

  // ---------- 27: bis fuenf Uhr frueh ----------
  H.S(27, 'klasse.n9', k => { const e = k.w('Uhr'); H.mitLicht(k, .6, () => uhr(k, 1.85 + 3.15 * glatt((k.t + .3) / (e + .3)))); k.sfx('tick', .1, .25); k.sfx('tock', .7, .25); k.sfx('tick', e, .3); }, { weg: .5, cam: [1657, 125, 4.4], mood: 'keine' });
  H.S([27, 'und'], 'klasse.n13', k => { const n = Math.floor(k.t / .46), E = ['curious', 'neutral', 'confused', 'surprised', 'think', 'curious'], B = [[-.7, 0], [.3, -.6], [-.7, .2], [0, -.2], [.5, .3], [-.7, 0]], PB = [[.5, .1], [.6, .1], [0, .3], [.7, .1], [0, .1], [.6, .1]];
    Q.sitzen(k, 'n13', { faeust: EI, du: { emo: E[n % 6], look: B[n % 6], tilt: [-4, 3, -7, 0, 5, -3][n % 6], talk: true }, papa: { emo: n % 3 === 2 ? 'think' : 'neutral', look: PB[n % 6], tilt: [0, 3, -2, 2, 0, 4][n % 6] } }); });
  H.S([27, 'Dann'], 'klasse.n18', k => { const ts = k.w('auf'); k.sfx('wind', 0, .14); flocken(k, ts); Q.sitzen(k, 'n18', { du: { emo: 'neutral' } }); }, { weg: .5 });
  H.S([27, 'Ihr'], 'klasse.n14', k => { Q.sitzen(k, 'n14', { faeust: EI, papa: { emo: 'neutral', look: [[0, 0, -.1], [.7, .6, 0], [1.2, 0, .1]], ...STILL }, du: { emo: 'neutral', look: [[0, 0, -.1], [.85, -.6, 0], [1.3, 0, .1]], ...STILL } }); }, { weg: .5, cam: [960, 500, 1.12] });

  // ---------- 28 bis 31: das Kueken ----------
  H.S(28, 'klasse.n14', k => { const g = k.w('Gelbes') - .1; k.sfx('crack', .55, .2); k.sfx('chirp', g + .35, .3); Q.sitzen(k, 'n14', { faeust: k.t < g ? { ei: { riss: cl(k.t / g), klopf: 1 }, nass: 0, wind: k.t > .4 ? .6 : 0 } : { ...KUEKEN, blick: [[0, -.6], [g + .7, -.6], [g + 1, .6]] }, du: { emo: 'neutral', look: [0, 1] } }); morgen(k, .12); }, { weg: .5, cam: [1200, 800, 2.1] });
  H.S([28, 'Ihr'], 'klasse.n13', k => { Q.sitzen(k, 'n13', { faeust: { ...KUEKEN, blick: [[0, -.7], [.6, -.7], [.9, .7]] }, papa: { emo: 'neutral', look: [[0, .7, .8], [.9, 0, .1]], ...STILL }, du: { emo: 'neutral', look: [[0, 0, 1], [1.05, 0, .1]], ...STILL } }); morgen(k, .14); });
  H.S(29, 'klasse.n16_e5d', k => { Q.sitzen(k, 'n16_e5d', { faeust: KUEKEN, du: { emo: 'tired', look: [[0, -.7, 0], [k.w('Ei'), 0, 1], [k.w('leer'), -.7, 0]] } }); morgen(k, .16); }, { weg: [0, 1, 'lin'] });
  H.S(30, 'klasse.n15', k => { Q.sitzen(k, 'n15', { papa: { emo: 'deadpan', look: [0, .1], ...STILL } }); morgen(k, .16); }, { weg: .5 });
  H.S(31, 'klasse.n14q_e5d', k => { Q.sitzen(k, 'n14', { faeust: { ...KUEKEN, blick: [[0, .6], [1.6, .6], [1.9, -.7]] }, papa: { emo: 'deadpan', look: [0, .1], ...STILL }, du: { emo: 'tired', look: [[0, -.6, 0], [1.4, 0, .2]], ...STILL } }); morgen(k, .18); }, { weg: [0, 1, 'lin'] });

  // ---------- 32 bis 38: rosa Rand ----------
  H.S(32, 'klasse.n18', k => { himmel(k, .35 + .5 * glatt(k.t / 1.1)); Q.sitzen(k, 'n18', { du: { emo: 'tired' } }); morgen(k, .3, 600, 420); }, { weg: .5, cam: [820, 500, 1.18] });
  H.S([32, 'Du'], 'klasse.n15', k => { Q.sitzen(k, 'n15', { papa: { emo: 'neutral', look: [.7, .1] } }); morgen(k, .32); }, { weg: .5, cam: [960, 560, 1.12] });
  H.S(33, 'klasse.n16_e5d', k => { Q.sitzen(k, 'n16_e5d', { faeust: KUEKEN, du: { emo: [[0, 'neutral'], [k.w('Dann'), 'determined']], look: [[0, -.7, 0], [k.w('bleib'), 0, 0]] } }); morgen(k, .34); }, { weg: [0, 1, 'lin'] });
  H.S([33, 'und', 2], 'klasse.n14', k => { Q.sitzen(k, 'n14', { faeust: KUEKEN, zahlG: 46 }); morgen(k, .36); }, { weg: .5, cam: [1000, 820, 2] });
  H.S(34, 'klasse.n15_e5d', k => { Q.sitzen(k, 'n15_e5d', { papa: { emo: 'neutral', look: [[0, .6, .2], [.7, .7, .6]] } }); morgen(k, .38); }, { weg: [0, 1, 'lin'] });
  H.S(35, 'klasse.n13', k => { Q.sitzen(k, 'n13', { faeust: KUEKEN, papa: { emo: 'deadpan', look: [[0, .7, .7], [.75, -.5, 0]], ...STILL }, du: { emo: 'neutral', look: [-.7, 0], ...STILL } }); morgen(k, .4); }, { weg: .8, cam: [960, 470, 1.15] });
  H.S(36, 'klasse.n16', k => { Q.sitzen(k, 'n16', { faeust: KUEKEN, du: { emo: 'worried', look: [-.7, 0] } }); morgen(k, .42); }, { weg: .5, cam: [980, 480, 1.14] });
  H.S(37, 'klasse.n14q_e5d', k => { const l = k.w('Laken'); Q.sitzen(k, 'n14', { faeust: KUEKEN, papa: { emo: 'neutral', look: [[0, .5, 0], [l, .6, .9]], kopf: [[0, 0], [l, 12]] }, du: { emo: 'neutral', look: [[0, -.6, 0], [l + .5, 0, 1]] } }); morgen(k, .44); }, { weg: [0, 1, 'lin'] });
  H.S([37, 'schmutzig'], 'klasse.n13', k => { Q.sitzen(k, 'n13', { faeust: KUEKEN }); morgen(k, .46); }, { weg: [.3, .5, 'lin'], cam: [1130, 800, 2.1] });
  H.S(38, 'klasse.n15_e5d', k => { Q.sitzen(k, 'n15_e5d', { papa: { emo: 'neutral', look: [0, .1] } }); morgen(k, .48); }, { weg: [0, 1, 'lin'] });
  H.S([38, 'Vor'], 'klasse.n14_e5d', k => { Q.sitzen(k, 'n14', { faeust: KUEKEN, papa: { emo: 'neutral', look: [[0, 0, .1], [1, .6, .2]] }, du: { emo: 'tired', tilt: [[0, 0], [1.4, -7]], look: [0, .5] } }); morgen(k, .5); }, { weg: [0, 1, 'lin'] });
  H.S([38, 'Lesen'], 'klasse.n16_e5d', k => { Q.sitzen(k, 'n16_e5d', { faeust: KUEKEN, du: { emo: [[0, 'tired'], [1.1, 'sleep']], look: [0, .8], tilt: [[0, -7], [1.8, -12]], pitch: [[.6, 0], [1.9, .5]], ...STILL } }); morgen(k, .52); }, { weg: [0, 1, 'lin'] });

  // ---------- 39, 40: Ritsch und loslassen ----------
  H.S(39, 'klasse.m17', k => { sonneZu(k, 1); Q.sitzen(k, 'm17', { faeust: KUEKEN, papa: { emo: 'neutral', look: [.7, .3] }, du: { emo: 'sleep', tilt: -12, ...STILL } }); daemmer(k, .75); morgen(k, .25); });
  H.S([39, 'Ritsch'], 'klasse.m14', k => { const t0 = .06, r = H.ritsch(k, t0, { von: 66 }), ab = k.t > t0 + .2;
    const q = Q.sitzen(k, 'm14', { faeust: KUEKEN, haende: 0, papa: { emo: 'neutral', wert: [[0, 37], [t0 + .12, 8, .2]] }, du: { emo: 'sleep', tilt: -12, ...STILL } }), los = glatt((k.t - t0 - .22) / .45), [x, y] = q.hand, m = q.s;
    k.draw(c => { const h = (f, X, Y, w, d, art) => R.hand(c, art, X, Y, w, d, f.s * f.B.aw / 54 * (f.sp.handS || 1) * 1.45, f.sp.handschuh || f.sp.skin); const dick = R.Look.strich; R.Look.strich = F3.strich(q.d.s); const X = x - 8 * m - los * 78 * m, Y = y - los * 46 * m; h(q.d, x + 17 * m, y + 22 * m, Math.PI - .25, -1, 'grip'); /* DUs Hand liegt von Anfang an darunter */ if (los > 0) { const v = Math.min(1, los * 1.5), U = [X + (x - 62 * m - X) * v, Y + (y + 170 * m - Y) * v], B = [X - 4 * m * v, Y + 74 * m * v]; c.save(); /* Unterarm kommt mit der Hand aus dem Laken */ T.tube(c, U, [(U[0] + X) / 2, (U[1] + Y) / 2], [X, Y + 10 * m], 34 * m, q.p.sp.handschuh); T.tube(c, U, [(U[0] + B[0]) / 2 , (U[1] + B[1]) / 2], B, 44 * m, '#55617a'); c.restore(); } h(q.p, X, Y, .3 - los * .9, 1, los > .62 ? 'open' : los > .25 ? 'relax' : 'grip'); R.Look.strich = dick;
      c.save(); c.translate(X + 18 * m + los * 4 * m, Y + 6 * m - los * 16 * m); c.rotate(-.12 - los * .3); c.font = `${46 * m}px Lilita`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = ab ? '#ffffff' : 'rgba(255,255,255,.6)'; c.lineWidth = 7 * m; const z = ab ? '8' : '37'; c.strokeText(z, 0, 0); c.fillStyle = ab ? '#2f7fe0' : '#8d8784'; c.fillText(z, 0, 0); c.restore(); }, true);
    daemmer(k, .5); morgen(k, .25); H.thermo(k, { ...r.thermo, hoch: 520, y: 520 }); }, { weg: .5, cam: [1000, 800, 1.7] });
  const HOCH = { L: [.5, -.12, 'open', 0, 'front', undefined, .3], R: [.5, -.12, 'open', 0, 'front', undefined, .3] }, STOPFT = { R: [.1, .38, 'grip', 0, 'front', undefined, .95], L: [.1, .38, 'grip', 0, 'front', undefined, .95] };
  H.S(40, 'klasse.m13', k => { k.mood('gross'); k.sfx('flap', .1, .1); H.boden(k, 'papast', [[0, -1.12, 3.15], [.3, -1.3, 3.1, 'out']], -90, { wert: 8, zahl: true, emo: [[0, 'surprised'], [1.3, 'neutral']], look: [.7, .1], kopf: 20, lean: [[0, 0], [.3, -5, 'out']], arms: HOCH, noblink: true }); schlaeft(k, { ort: [-.3, 3.15], tilt: [[0, -10], [.6, 7]] }); daemmer(k, .55); morgen(k, .25); }, { weg: [0, .5, 'lin'] });
  H.S([40, 'Das'], 'klasse.m14_e5d', k => { const z = glatt((k.t - .4) / .3) * (1 - .6 * glatt((k.t - .8) / .3)); H.boden(k, 'papast', [-1.0, 3.2], -50, { wert: 8, emo: 'neutral', look: [.7, .7], kopf: 10, arms: STOPFT }); schlaeft(k, { ort: [0, 3.15], zupf: z, kueken: 0 }); daemmer(k, .5); morgen(k, .25); }, { weg: [0, .7, 'lin'] });
  H.S([40, 'Küken'], 'klasse.m14_e5d', k => { k.sfx('chirp', .55, .2); schlaeft(k, { ort: [-.45, 3.15], kx: .78 - .3 * glatt(k.t / .55) }); daemmer(k, .46); morgen(k, .25); }, { weg: [.5, 1, 'lin'], cam: [1010, 470, 1.18], off: -.15 });

  // ---------- 41, 42: das Fenster ----------
  H.S(41, 'klasse.m17', k => { sonneZu(k, 1); const a = k.w('Schritt') - .1, b = k.w('zurück') + .2; H.A(k, 'papast', [[0, -.75, 2.45], [a, -.75, 2.45], [b, -1.25, 1.85, 'io']], 50, { wert: 8, emo: 'neutral', look: [0, .5], legs: [[0, 'stand'], [a, 'walk'], [b, 'stand']] }); schlaeft(k); daemmer(k, .42); morgen(k, .22); });
  const RAHMEN = { L: [.74, -.3, 'open'], R: [.74, -.3, 'open'] };
  H.S([41, 'Dann'], 'klasse.m8', k => { sonneZu(k, 1); k.sfx('snow', .5, .2); H.A(k, 'papast', [[0, -2.75, .2, 0], [.25, -2.85, .2, 0], [.8, -3.45, .12, .45, 'io']], [[0, 170], [.85, 170], [1.5, -20]], { wert: 8, emo: 'neutral', legs: [[0, 'walk'], [.85, 'stand'], [1.2, 'wide']], arms: [[0, 'down'], [1.35, RAHMEN]] }); daemmer(k, .4); morgen(k, .2, 900, 200); }, { weg: [.3, .6, 'lin'] });
  H.S([41, 'damit'], 'klasse.m13', k => { const w = 1 - glatt((k.t - .35) / .7); schlaeft(k, { ort: [-.45, 3.15], zupf: w * (.5 + .5 * Math.sin(k.t * 15)) }); daemmer(k, .38); morgen(k, .2); }, { weg: [.1, .7, 'lin'] });
  // Schlussbild: nahe Kamera m18_e5d. Papa als Umriss im Fensterloch, die Sonne geht genau hinter ihm auf, Strahlen links und rechts vorbei, sein Schatten liegt auf DU
  H.S(42, 'klasse.m18_e5d', k => { const u = glatt((k.t - k.w('geht') + .1) / 1.4), P0 = [-3.5, .06, .45], DUO = [-1.06, 2.78]; sonneZu(k, 1 - u); const s = k.p3(-3.8, .13, 1.8);
    k.draw(c => { c.globalCompositeOperation = 'lighter'; const r = (.5 + 1.0 * u) * s.ppm, g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); g.addColorStop(0, `rgba(255,236,180,${.9 * u})`); g.addColorStop(.4, `rgba(255,190,110,${.42 * u})`); g.addColorStop(1, 'rgba(255,160,80,0)'); c.fillStyle = g; c.fillRect(s.x - r, s.y - r, 2 * r, 2 * r); });
    // Boden: Licht links und rechts, dazwischen sein Schatten bis zu DU
    const boden = (f, a, art, L) => k.draw(c => { c.globalCompositeOperation = art; c.globalAlpha = a * u; c.fillStyle = f; c.filter = 'blur(9px)'; vieleck(c, k, L.map(([x, y]) => [x, y, .01])); c.fill(); c.filter = 'none'; });
    boden('#ffb860', .5, 'lighter', [[-3.0, -.5], [-2.9, -.12], [-1.0, 2.0], [-1.3, .6]]); boden('#ffb860', .5, 'lighter', [[-2.9, .6], [-2.95, .85], [-1.9, 3.3], [-1.5, 3.3]]);
    boden('#4a3a7c', .6, 'multiply', [[-3.1, -.1], [-3.0, .5], [-1.45, 3.1], [-.6, 3.1], [-.6, 2.2]]);
    // Strahlenfaecher aus dem Fenster, nach unten (zu DU) bleibt er offen
    k.draw(c => { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(s.x, s.y, .3 * s.ppm, s.x, s.y, 3.6 * s.ppm); g.addColorStop(0, `rgba(255,222,150,${.5 * u})`); g.addColorStop(.5, `rgba(255,196,112,${.22 * u})`); g.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = g; c.filter = 'blur(7px)';
      for (const [a, b] of [[-62, 9], [-28, 7], [-6, 10], [17, 8], [151, 8], [174, 10], [199, 8], [236, 8]]) { const w = b * (.35 + .65 * u), L = 3.8 * s.ppm, q = d => [s.x + Math.cos(d * Math.PI / 180) * L, s.y + Math.sin(d * Math.PI / 180) * L]; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(...q(a - w / 2)); c.lineTo(...q(a + w / 2)); c.closePath(); c.fill(); } c.filter = 'none'; });
    H.A(k, 'papast', P0, 45, { tiefe: -.25, wert: 8, emo: 'neutral', legs: 'wide', arms: RAHMEN, noblink: true });
    schlaeft(k, { ort: DUO, hell: .64 - .14 * u, tilt: 10 }); daemmer(k, .4 * (1 - u)); }, { weg: .5, amb: [.08, .065, .15], mood: 'gross' });
};
