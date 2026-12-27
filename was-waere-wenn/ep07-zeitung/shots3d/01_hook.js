// Kapitel 01, Folge 7: Hook. Mathe faellt wirklich aus, und jemand hat vorher Matten hingelegt.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 1), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, clamp, rnd, kf } = T;
  const { createCanvas } = require('@napi-rs/canvas'), D = Math.PI / 180, lerp = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); };

  // ---------- eigene Requisiten ----------
  P.reg('e7a_kappe', c => { shape(c, smooth([[-62, 6], [-54, -34], [-14, -56], [34, -46], [58, -8], [58, 8], [0, 14]]), '#ffffff', { lw: 7, shW: 18 }); line(c, [[-8, -54], [-20, 8]], 4, 'rgba(120,120,150,.5)'); shape(c, smooth([[-60, 0], [-104, 8], [-112, 20], [-56, 18]]), '#ffffff', { lw: 7, shW: 8 }); shape(c, ell(6, -56, 8, 5), '#ffffff', { lw: 5, sh: false }); });
  P.reg('e7a_blatt', c => { shape(c, smooth([[-26, 0], [-10, -14], [14, -11], [30, 0], [14, 12], [-10, 13]]), '#e8a23a', { lw: 6, sh: false }); line(c, [[-20, 0], [24, 0]], 4, 'rgba(90,50,10,.5)'); });

  P.reg('e7a_kreide', c => { shape(c, rr(-58, -15, 116, 30, 9), '#fdfbf2', { lw: 6, shW: 10 }); shape(c, ell(54, 0, 9, 15), '#dcd7e6', { lw: 6, sh: false }); shape(c, poly([[-58, -12], [-74, -3], [-72, 9], [-56, 13]]), '#fdfbf2', { lw: 6, sh: false }); line(c, [[-20, -5], [24, -5]], 4, '#ffffff'); for (const [x, y, r] of [[84, 14, 4], [98, 2, 3], [80, 28, 3]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#ffffff'; c.fill(); } });

  // ---------- Bild in der Kulisse umlegen (Fenster zu, bevor es aufgeht) ----------
  let kopie = null;
  const schnapp = c => { if (!kopie) kopie = createCanvas(1920, 1080); const e = kopie.getContext('2d'); e.clearRect(0, 0, 1920, 1080); e.drawImage(c.canvas, 0, 0, 1920, 1080); };
  const warp = (c, von, nach, nx, ny) => { // von, nach: (u, v) -> {x, y}
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u0 = i / nx, v0 = j / ny, u1 = (i + 1) / nx, v1 = (j + 1) / ny, a = von(u0, v0), b = von(u1, v0), d = von(u0, v1), e = von(u1, v1), A0 = nach(u0, v0), B0 = nach(u1, v0), D0 = nach(u0, v1), E0 = nach(u1, v1);
      const x1 = b.x - a.x, y1 = b.y - a.y, x2 = d.x - a.x, y2 = d.y - a.y, det = x1 * y2 - x2 * y1; if (Math.abs(det) < 1e-6) continue; const X1 = B0.x - A0.x, Y1 = B0.y - A0.y, X2 = D0.x - A0.x, Y2 = D0.y - A0.y;
      const m0 = (X1 * y2 - X2 * y1) / det, m1 = (Y1 * y2 - Y2 * y1) / det, m2 = (X2 * x1 - X1 * x2) / det, m3 = (Y2 * x1 - Y1 * x2) / det, mx = (A0.x + B0.x + D0.x + E0.x) / 4, my = (A0.y + B0.y + D0.y + E0.y) / 4, w = p => { const l = Math.hypot(p.x - mx, p.y - my) || 1; return [p.x + (p.x - mx) / l * 1.1, p.y + (p.y - my) / l * 1.1]; };
      c.save(); c.beginPath(); [A0, B0, E0, D0].forEach((p, n) => c[n ? 'lineTo' : 'moveTo'](...w(p))); c.closePath(); c.clip(); c.transform(m0, m1, m2, m3, A0.x - m0 * a.x - m2 * a.y, A0.y - m1 * a.x - m3 * a.y); c.drawImage(kopie, 0, 0, 1920, 1080); c.restore(); } };
  let lage = null; const ebene = (c, alpha, fn) => { if (alpha <= 0) return; if (alpha >= 1) return fn(c); const w = c.canvas.width, h = c.canvas.height; if (!lage || lage.width !== w || lage.height !== h) lage = createCanvas(w, h); const e = lage.getContext('2d'); e.setTransform(1, 0, 0, 1, 0, 0); e.clearRect(0, 0, w, h); e.setTransform(c.getTransform()); fn(e); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha *= alpha; c.drawImage(lage, 0, 0); c.restore(); };
  const zuInnen = (k, auf = 0) => k.draw(c => { if (auf >= 1) return; schnapp(c); const f = (y0, y1, z0, z1, x = -3.7) => (u, v) => k.p3(x, lerp(y0, y1, u), lerp(z1, z0, v));
    const w = auf * 100 * D, L = .675; // zwei Fluegel, Baender aussen
    ebene(c, clamp((1 - auf) / .25), c => {
    if (w < .02) warp(c, f(1.9, 3.11, 1.25, 2.9), f(-.2, 1.2, 1.28, 2.9), 8, 6);
    else { warp(c, f(1.88, 2.5, 1.25, 2.76), (u, v) => k.p3(-3.74 - Math.sin(w) * L * u, -.19 + Math.cos(w) * L * u, lerp(2.73, 1.28, v)), 4, 6); warp(c, f(2.49, 3.11, 1.25, 2.76), (u, v) => k.p3(-3.74 - Math.sin(w) * L * (1 - u), 1.19 - Math.cos(w) * L * (1 - u), lerp(2.73, 1.28, v)), 4, 6); } });
    ebene(c, clamp((1 - auf) / .5), c => { const zi = auf * .45; for (const [a, b] of [[-.62, -.12], [1.1, 1.5]]) warp(c, f(1.5, 1.86, 1.08, 2.9), (u, v) => k.p3(-3.66 - auf * v * .8, lerp(lerp(a, b, u), .5, zi * v), lerp(2.9, 1.08, v) + auf * v * .4), 5, 5); }); });
  const zuAussen = k => k.draw(c => { schnapp(c); const f = dz => (u, v) => k.p3(lerp(-3.6, 3.6, u), 2.9, lerp(8.42, 6.3, v) - dz); warp(c, f(2.85), f(0), 16, 5); });

  // ---------- Dinge ----------
  const buch = (k, i, t0, d, a, b, o = {}) => { const u = (k.t - t0) / d; if (u < 0 || u > 1.3) return; const e = o.gleich ? u : u * u * (1.6 - .6 * u), p = [0, 1, 2].map(n => lerp(a[n], b[n], e)); k.prop('e7_mathebuch', { welt: [p[0], p[1], 0], hoch: p[2] + Math.sin(clamp(u) * Math.PI) * (o.bogen || 0) + Math.sin(k.t * 7 + i) * .03, art: 'flug', i, s: o.s || 1, schatten: 0, rot: Math.sin(k.t * 5 + i) * 9 + (o.rot || 0) }); };
  const matten = k => k.draw(c => { const q = (x0, x1, y0, y1, z0, z1, f, lw) => shape(c, poly([k.p3(x0, y0, z0), k.p3(x1, y0, z0), k.p3(x1, y1, z1), k.p3(x0, y1, z1)].map(p => [p.x, p.y])), f, { lw, sh: false }), W = k.p3(0, .7, 0).ppm / 230;
    const s = [k.p3(-2, .02, 0), k.p3(2.05, .02, 0), k.p3(2.1, 1.62, 0), k.p3(-2, 1.62, 0)]; c.save(); c.fillStyle = 'rgba(6,50,30,.3)'; c.beginPath(); s.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x, p.y + 5 * W)); c.fill(); c.restore();
    for (let r = 1; r >= 0; r--) for (let i = 0; i < 6; i++) { const x = -1.92 + i * .64, y = .08 + r * .75; q(x, x + .62, y, y + .72, .1, .1, (i + r) % 2 ? '#4f8fe0' : '#66a4ee', 5 * W); q(x, x + .62, y, y, 0, .1, '#2f66b4', 5 * W); } });
  const zweiHinten = k => { // zwei aus der Klasse von hinten, damit der Raum lebt
    for (const [n, d, s] of [['mit3', 2.6, -1.05], ['mit8', 2.9, 2.08]]) H.sitz(k, n, { welt: H.vor(k, d, s, 0), blick: 118, z: .4 }, { weich: 2.5, noblink: true, arms: 'down', kopf: [[0, 0], [.6, 0]] }); };
  const maschine = k => k.screen(c => { const a = .05 + .05 * Math.sin(k.t * 23) * Math.sin(k.t * 9.1); const g = c.createRadialGradient(1700, 60, 40, 1700, 60, 1300); g.addColorStop(0, `rgba(255,214,120,${.22 + a})`); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  const gaehnen = u => function (c) { u = clamp(u); if (u < .03) return; const my = 84 + 13 * u, w = ((this.dreh || 0) + (this.kopf || 0)) * .62 * D, X = Math.sin(w) * 128, r = 52 * u; shape(c, ell(X, my, 40 * Math.cos(w) * (.5 + .5 * u), r), '#5a1f33', { lw: 9, sh: false }); c.save(); c.beginPath(); ell(X, my, 40 * Math.cos(w) * (.5 + .5 * u), r)(c); c.clip(); c.fillStyle = '#e8788a'; c.beginPath(); c.ellipse(X, my + r * .8, 36, r * .5, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(X - 26, my - r - 4, 52, 4 + 12 * u); c.restore(); };
  const KOPF = { L: [.2, -.5, 'relax', 0, 'back'], R: [.2, -.5, 'relax', 0, 'back'] };
  const KREIDE = (n = 'brandt') => ({ R: H.halt(n, 'e7a_kreide', { s: .8, y: 62, rot: -80, follow: true }) });

  const uhrzeit = (k, h, m) => H.uhr(k, [-2.1, 3.38, 2.32], h, m, .27, { art: 'wand' });

  // ================= Zeile 1, 2: der Satz =================
  // Bild 1: DU mit Gesicht, mitten im Schreiben (Block in der einen, Stift in der anderen Hand); danach die Hand auf dem Block
  Z(1, 'DR.nah', k => { k.weg(.5); k.mood('neugierig'); maschine(k); k.sfx('zip', .1, .12); k.sfx('engine', 0, .1); const w = Math.sin(k.t * 19) * .025, z = kf([[0, 0], [1.0, .1, 'lin']], k.t);
    H.du(k, [-.75, -.4], 60, { emo: 'smug', look: [[0, -.1, .9], [.62, .05, .9], [.85, .1, .1]], kopf: 8, noblink: true, arms: { L: [.13, .1, 'grip', 0, 'front', undefined, .7], R: [-.02 + z + w, .0 + Math.abs(w), 'grip', 2, 'front', undefined, .72] }, hold: { L: H.halt('du14', 'e7_block', { s: 1.35, x: 52 }), R: H.halt('du14', 'e7_bleistift', { s: 1.5, rot: -55, x: -34, y: 34 }) } });
  }, { scharf: [2.2, 5] });
  const KT = [[418, 263], [476, 264], [535, 266], [593, 268], [410, 296], [471, 299]].map(q => q.map(v => v * 1.905)); // Kaestchen des Blocks im Bild (DR.block, weg .5)
  Z([1, 'wenn'], 'DR.block', k => { k.weg(.5); maschine(k); const n = kf([[0, .35], [k.d, 4.7, 'lin']], k.t), i = Math.floor(n), u = clamp(n - i);
    k.draw(c => { for (let j = 0; j <= i; j++) { const [x, y] = KT[j], p = []; for (let q = 0; q <= 12 * clamp(n - j); q++) p.push([x - 34 + q * 5.6, y + 2 + Math.sin(q * 2.1 + j) * 9 - (q % 5 === 1 ? 10 : 0)]); if (p.length > 1) line(c, p, 6, '#2a2140'); } });
    H.voll(k, 'e7_hand', { art: 'stift', wer: 'du', s: 1.2, x: KT[i][0] - 34 + 67 * u, y: KT[i][1] + 2 + Math.sin(u * 25) * 8 });
  }, { cam: [[0, 1000, 570, 1.25], [1.7, 990, 560, 1.33, 'lin']] });
  const blattAufTisch = (c, z, y, rot, q) => { c.save(); c.translate(960, 540); c.rotate(rot * D); c.scale(z, z); c.translate(0, y); c.save(); c.shadowColor = 'rgba(30,12,70,.4)'; c.shadowBlur = 34; c.fillStyle = '#f7f0e0'; c.fillRect(-69, -99, 138, 198); c.restore(); P.draw(c, 'e7_zeitung', { fein: 1, seite: 'v', ...q }); c.restore(); };
  H.bild([1, 'Zeitung'], k => { k.sfx('paper', .02, .4); k.draw(c => { const u = gl(k.t / .4), g = k.t; c.save(); c.translate(lerp(1500, 0, u), lerp(260, 0, u)); blattAufTisch(c, 5.05 + g * .06, 0, lerp(16, -4, u), { leer: 1 }); c.restore(); }, true); }, { grund: 'holz' });
  H.bild(2, k => { const w = H.woerter(k, 2, 'Mathe', 'aus'), back = u => { u = clamp(u); return 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2); }, T8 = w[7][1]; w.forEach((q, i) => k.sfx('click', q[1], i < 7 ? .22 : .4)); k.sfx('thud', T8, .15);
    k.draw(c => { const t = k.t, u = gl((t - .1) / 1.0), ru = t > T8 ? Math.exp(-(t - T8) * 16) * Math.cos((t - T8) * 40) * 10 : 0; c.save(); c.translate(0, ru); blattAufTisch(c, lerp(5.16, 11.2, u) + t * .06, lerp(0, -66, u), lerp(-4, -2, u), { satz: w.map(q => q[0]), hand: 'DU', p: w.map(q => t < q[1] ? 0 : back((t - q[1]) / .267)), fest: t > T8 + .06 ? 1 : 0 }); c.restore(); }, true); }, { grund: 'holz' });

  // ================= Zeile 3, 4: eine Minute vor acht =================
  Z(3, 'K7.fass', k => { zuAussen(k); H.einblend(k, '2. STOCK', .12, .75, { at: [980, 90], size: 110 }); k.sfx('chirp', .1, .2); }, { weg: [.2, .5, 'lin'] });
  H.bild([3, 'noch'], k => { const m = .62; k.sfx('tick', m, .5); k.draw(c => { c.fillStyle = '#2f7a5c'; c.fillRect(-400, 880, 2800, 700); c.fillStyle = '#fff3dc'; c.fillRect(-400, 850, 2800, 44); }, true); H.voll(k, 'e7_uhr', { art: 'wand', h: 7, m: k.t < m ? 58 : 59 + .25 * Math.exp(-(k.t - m) * 14) * Math.cos((k.t - m) * 50), s: 3.7 + k.t * .1, y: 450 }); }, { grund: '#f3b45e' });
  Z([3, 'acht'], 'KL.e2k3', k => { uhrzeit(k, 7, 59);
    H.sitz(k, 'jule14z', H.PL.KL.JULE, { noblink: true, emo: 'tired', look: [0, .5], pitch: .3 }); H.sitz(k, 'du14', H.PL.KL.DU, { emo: 'neutral', noblink: true, kopf: [[0, 0], [.35, 0], [1, -30]], look: [-.3, -.2] }); });
  Z([3, 'Hausaufgaben'], 'KL.e2k2', k => { k.weg(.5); uhrzeit(k, 7, 59);
    H.sitz(k, 'du14', H.PL.KL.DU, { blick: -72, emo: [[0, 'neutral'], [.5, 'smug']], arms: [[0, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] }], [.45, KOPF], [3, KOPF]], tilt: [[0, 0], [.4, 0], [1, -4]], noblink: true }); }, { scharf: [2, 4] });
  const tischbuch = (k, t) => { const r = gl((t - .12) / .4), kipp = gl((t - .42) / .36), auf = clamp((t - .74) / .1);
    const M = [-2.62 + .22 * kipp, -1 + .3 * r + .14 * kipp, .725 + .2 * kipp];
    k.draw(c => { schnapp(c); const w = kipp * 80 * D, q = (a, b) => k.p3(M[0] - b * Math.cos(w) - a * .1, M[1] + a, M[2] + b * Math.sin(w)), m = q(0, 0), R = q(.1, 0), V = q(0, -.1), e = 1.05 / 40, br = 1 - auf * .75;
      if (kipp < 1) { const S = [[-.12, -.15], [.12, -.15], [.12, .15], [-.12, .15]].map(([a, b]) => k.p3(M[0] - b, Math.min(M[1] + a, -.9), .712)); c.save(); c.globalAlpha *= 1 - kipp; c.fillStyle = 'rgba(70,25,30,.35)'; c.beginPath(); S.forEach((p, n) => c[n ? 'lineTo' : 'moveTo'](p.x + 4, p.y + 5)); c.fill(); c.restore(); }
      c.save(); c.transform((R.x - m.x) * e * br, (R.y - m.y) * e * br, (V.x - m.x) * e, (V.y - m.y) * e, m.x, m.y); P.draw(c, 'e7_mathebuch', { art: 'zu', i: 1 }); c.restore();
      const b = k.p3(-2.18, -1.075, .705), g = b.ppm; c.save(); c.beginPath(); [[-.04, 0], [.04, 0], [.04, -.095], [.022, -.1], [.022, -.19], [-.018, -.19], [-.018, -.1], [-.04, -.095]].forEach((p, n) => c[n ? 'lineTo' : 'moveTo'](b.x + p[0] * g, b.y + p[1] * g)); c.clip(); c.drawImage(kopie, 0, 0, 1920, 1080); c.restore(); }); }; // Stiftebecher der Kulisse steht davor
  Z(4, 'K7.fenster', k => { const t0 = k.w('Fenster'); k.weg([0, .14, 'lin']); zuInnen(k, k.t < t0 ? 0 : kf([[0, 0], [t0, 0], [t0 + .42, 1.02, 'out']], k.t)); k.sfx('tick', .05, .5); k.sfx('tick', .5, .5); k.sfx('creak', t0 - .1, .4); k.sfx('wind', t0 + .1, .5); tischbuch(k, -1); });

  // ================= Zeile 5, 6: Mathe faellt aus =================
  const nahS = (at, f, fn, weg) => S(at, 'e7_klasse_a', { fahrt: 'e7_klasse_e7a_' + f }, k => { k.weg(weg); fn(k); }); // Buch, Geodreieck und Kreide gross
  nahS(5, 'buch', k => { k.sfx('zip', .15, .15); k.sfx('whoosh', .62, .35); const t = k.t; // Buch: liegt auf dem vorderen Tisch, rutscht ueber die Kante, kippt hoch, klappt auf und fliegt hinaus
    if (t < .8) tischbuch(k, t);
    else { const u = (t - .8) / .8; if (u < 1.2) { const e = u * u * (1.6 - .6 * u), a = [-2.4, -.56, .925], b = [-4.7, .5, 2.05]; k.prop('e7_mathebuch', { welt: [lerp(a[0], b[0], e), lerp(a[1], b[1], e), 0], hoch: lerp(a[2], b[2], e) + Math.sin(clamp(u) * Math.PI) * .14, art: 'flug', i: 1, s: .9 + .1 * u, schatten: 0, rot: -6 + Math.sin(u * 5) * 9 }); } } }, [0, 1, 'lin']);
  Z(6, 'K7.tafel', k => { zweiHinten(k); for (const t of [.2, .8, 1.35]) k.sfx('flap', t, .3);
    A(k, 'brandt', [-.35, 2.5], [[0, -75], [.3, -75], [1.1, -125]], { hold: KREIDE(), emo: 'neutral', look: [-.6, 0] });
    for (let i = 0; i < 7; i++) buch(k, i, -.75 + i * .36, 1.5, [1.6, .6, 1.8], [-4.1, .5, 2.15], { gleich: 1, bogen: .18, s: 1.05 }); }, { weg: [0, .35, 'lin'] });
  Z([6, 'Mathebücher'], 'K7.fass', k => { k.sfx('flap', .1, .3); k.sfx('thud', .75, .2); for (let i = 0; i < 9; i++) { const t0 = -.6 + i * .17, u = (k.t - t0) / .8; if (u < 0 || u > 1) continue; k.prop('e7_mathebuch', { welt: [(rnd(i) - .5) * 1.1 + (rnd(i + 9) - .5) * 1.4 * u, 2.4 - .5 * Math.sin(u * 3), 7.4 + .5 * u - 6.7 * u * u], art: 'flug', i, s: 1.35, schatten: 0, rot: k.t * 160 * (i % 2 ? 1 : -1) }); }
    for (let i = 0; i < 6; i++) { const da = k.t - (.15 + i * .15); if (da < 0) continue; k.prop('e7_mathebuch', { welt: [-1.3 + i * .5, 1.35, .75 + (i % 2) * .28], art: 'busch', i, s: 1.1, schatten: 0, rot: (rnd(i) - .5) * 60 }); } }, { weg: [.3, .5, 'lin'] });
  nahS([6, 'Dann'], 'fnah', k => { const an = .62, da = 1.05, t = k.t; k.sfx('knock', an, .5); k.sfx('whoosh', da + .45, .3);
    const p = t < an ? [0, 1, 2].map(n => lerp([-1.1, 2.6, 1.5][n], [-3.22, .42, 1.72][n], Math.pow(t / an, 1.3))) : [-3.22 - 14 * Math.pow(Math.max(0, t - da - .4), 1.6), .42 + gl((t - da - .4) / .34) * .08, 1.72 + gl((t - da) / .4) * .22 - 9 * Math.pow(Math.max(0, t - da - .55), 2)]; const w = t < an ? 8 - 8 * t / an : 7 * Math.exp(-(t - an) * 7) * Math.sin((t - an) * 34) + gl((t - da) / .4) * 82;
    k.prop('e7_geodreieck', { welt: [p[0], p[1], 0], hoch: p[2] - .16, s: 1.26, rot: w, schatten: 0, unten: 1.4 }); }, [0, .6, 'lin']);
  Z([6, 'Dann', 2], 'K7.fenster', k => { k.sfx('slide_down', .1, .45); k.sfx('whoosh', .2, .25); const DURCH = .655, bahn = (t0, d, z) => { const u = (k.t - t0) / d; if (u < 0 || u > 1) return; return [lerp(-1.1, -6.2, u), lerp(2.5, -.1, u) , z + Math.sin(u * 3.1) * .1 + u * .4]; };
    const b = bahn(.02, 1.2, 1.18); if (b) A(k, 'brandt', [b[0], b[1], 0], undefined, { dy: -b[2] * k.p3(b[0], b[1], 0).ppm, dreh: -38, kopf: 6, rot: -88, legs: 'stand', arms: { L: [.1, .95, 'relax', 0, 'front'], R: [.12, .95, 'grip', 0, 'front'] }, hold: KREIDE(), sp: { hat: undefined }, noblink: true, schatten: 0, noidle: true, dick: .02, tiefe: k.t < DURCH ? -.6 : .7 });
    const q = bahn(.62, .86, 2.0); if (q) k.prop('e7a_kappe', { welt: [q[0], q[1], 0], hoch: q[2], s: 1.9, rot: -10 + Math.sin(k.t * 6) * 8, schatten: 0 }); }, { weg: [.45, .7, 'lin'] });

  // ================= Zeile 7, 8: Matten =================
  const LANG = (() => { const { sp, B: M, U } = H.mass('brandt'), leg = 370, d = { ...(sp.dims || {}), leg }; return { dims: d, h: (sp.h || M.h) + (leg - M.leg) / (U * 400) }; })(); // im Sitzen laengere Beine (sonst sieht man nur die Schuhe), Rumpf und Kopf gleich gross
  const B = [-.2, .86, .1], BL = -26, sitzt = (k, { sp = {}, ...o }, h = 0) => H.sitz(k, 'brandt', { welt: [B[0], B[1], B[2] + h], blick: BL, z: .24 }, { legs: 'sitfloor', arms: { L: [.3, .66, 'relax', 0, 'front', undefined, -.12], R: [.3, .66, 'relax', 0, 'front', undefined, -.12] }, ...o, sp: { ...LANG, ...sp } });
  Z(7, 'K7.busch', k => { matten(k); const an = .62, t = k.t, hops = (a, d, v) => t > a && t < a + d ? v * (1 - Math.pow((t - a) / d * 2 - 1, 2)) : 0, h = t < an ? 2.7 * (1 - Math.pow((t - .28) / (an - .28), 2)) : hops(an, .34, .14) + hops(an + .34, .17, .035); k.sfx('thud', an, .5); k.sfx('bigthud', an, .25); k.sfx('plopp', an + .62, .3); if (t > .28) sitzt(k, { sp: t < an + .62 ? { hat: undefined } : {}, noblink: true, emo: 'neutral', look: [[0, 0, 0], [an + .8, 0, 0], [an + 1.1, 0, .8]] }, h);
    const p = k.p3(B[0], B[1], .1); if (t >= an) { k.fx('dust', { x: p.x - 190, y: p.y, t0: an }); k.fx('dust', { x: p.x + 190, y: p.y, t0: an }); }
    if (t > an && t < an + .62) { const u = (t - an) / .62; k.prop('e7a_kappe', { welt: [B[0] - .07, B[1] - .05, .1 + lerp(3.6, 1.21, u * u)], s: 2.1, flip: true, rot: 30 * (1 - u), schatten: 0 }); } }, { weg: [0, .3, 'lin'] });
  const NAH = (at, id, fn) => S(at, 'e7_klasse_b', { fahrt: 'e7_klasse_' + id }, fn); // eigene nahe Fahrten statt k.cam (scharf)
  NAH([7, 'gibt'], 'e7a_brandt', k => { k.weg(0); k.schaerfe(4.6, 4); k.mood('froehlich'); matten(k); sitzt(k, { emo: 'neutral', look: [-.5, .7], pitch: .3, arms: { L: [.36, kf([[0, .66], [.2, .5, 'out'], [.3, .66, 'in'], [.44, .5, 'out'], [.54, .66, 'in'], [2, .66]], k.t), 'relax', 0, 'front', undefined, .06], R: [.3, .66, 'relax', 0, 'front', undefined, -.12] } }); });
  Z(8, 'K7.fass', k => { k.weg(.5); matten(k); sitzt(k, { kopf: [[0, -98], [.45, -98], [1.15, 4]], noblink: true }); }, { cam: [860, 700, 1.25] });
  NAH([8, 'Wer'], 'e7a_brandt', k => { k.weg(1); k.cam([960, 555, 1.18]); k.schaerfe(4.4, 6); matten(k); sitzt(k, { emo: [[0, 'neutral'], [.2, 'curious']], kopf: [[0, 0], [.4, -14]], look: [0, .1], noblink: true }); });

  // ================= Zeile 9 bis 11: Jule =================
  const REIHEN = [[6.2, [['mit7', -2.48, 7.46], ['mit5', -2.05, 7.52], ['mit1', -1.61, 7.59], ['mit6', -1.21, 7.59], ['kind3', -0.81, 7.58], ['mit2', -0.43, 7.57]]], [4.8, [['mit4', -0.72, 7.14], ['freund2', -0.25, 7.14], ['mit8', 0.18, 7.14]]], [3.42, [['du14', -0.72, 6.56], ['jule14z', -0.16, 6.58], ['mit3', 0.39, 6.58]]]]; // von hinten nach vorn: y, [Name, x, Kinn z]; jede Reihe tiefer im Raum und hoeher, damit man alle zwoelf Augenpaare sieht
  const koepfe = (k, weg) => { for (let r = 0; r < 3; r++) { const [y, L] = REIHEN[r]; L.forEach(([wer, x, z], i) => { const bleibt = wer === 'du14' || wer === 'jule14z', u = bleibt || weg === undefined ? 0 : gl((k.t - weg - .008 * i) / .28); if (u >= 1) return;
    H.fenster(k, wer, [x, y, z - u * (1.6 + .6 * (2 - r))], -72, { pitch: .4, look: [0, .8], emo: wer === 'jule14z' ? 'tired' : 'neutral', noblink: r !== 1 || weg !== undefined, blinz: (r * 4 + i) * .37 }); }); } };
  NAH(9, 'e7a_koepfe', k => { k.weg([0, .6, 'lin']); koepfe(k); });
  NAH([9, 'Keiner'], 'e7a_koepfe', k => { k.weg(.6); k.sfx('whoosh', .25, .2); koepfe(k, .25); });
  Z([9, 'Neben'], 'KL.e2k6', k => { k.weg(.5); uhrzeit(k, 8, 1); const u = kf([[0, 0], [.2, .1], [.65, 1, 'io'], [1.15, 1], [1.5, .1, 'io']], k.t);
    H.jule(k, H.PL.KL.JULE.welt, -84, { seat: 150, legs: 'sit', emo: 'sleep', noblink: true, extra: { fussel: 1 }, tilt: [[0, 0], [.7, -5], [1.5, 0]], pitch: [[0, 0], [.7, -.4], [1.5, 0]], arms: { L: [.05, .8, 'relax', 0, 'front', undefined, .4], R: [.03 + Math.sin(k.t * 13) * .03, -.8, 'fist', 0, 'front'] }, overHead: gaehnen(u) }); }, { scharf: [2, 4] });
  Z(10, 'KL.e2k1', k => { H.sitz(k, 'jule14z', H.PL.KL.JULE, { emo: 'sleep', noblink: true, tilt: [[0, 3], [1.9, 9]], extra: { fussel: 1 } }); H.sitz(k, 'du14', H.PL.KL.DU, { blick: -140, emo: 'neutral', arms: [[0, H.BITTE], [1.1, { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] }]] }); }, { weg: [.2, .6, 'lin'] });
  Z(11, 'KL.e2k6', k => { k.weg(.5); uhrzeit(k, 8, 1); H.sitz(k, 'jule14z', H.PL.KL.JULE, { emo: 'sleep', noblink: true, extra: { fussel: 1 }, tilt: 5 }); }, { scharf: [2, 4], cam: [1000, 520, 1.1] });

  // ================= Zeile 12 bis 14: Bruchrechnen =================
  const tafelText = (k, u) => k.draw(c => { if (u <= 0) return; const p = (a, b) => { const q = k.p3(-1.72 + a * 1.4, 3.37, 1.48 + b * 1.4); return [q.x, q.y]; }, W = k.p3(-1.75, 3.37, 1.45).ppm * .03, zug = (pts, a, b) => { const v = clamp((u - a) / (b - a)); if (v <= 0) return; const n = Math.max(1, Math.round((pts.length - 1) * 8 * v)), L = []; for (let i = 0; i <= n; i++) { const s = i / 8, j = Math.min(pts.length - 2, Math.floor(s)); L.push(p(lerp(pts[j][0], pts[j + 1][0], s - j), lerp(pts[j][1], pts[j + 1][1], s - j))); } line(c, L, W, '#eef7ea'); };
    zug([[-.2, .1], [-.12, .19], [-.12, -.12]], 0, .3); zug([[-.06, -.16], [.1, .22]], .3, .5); zug([[.13, .02], [.18, .08], [.27, .06], [.27, -.03], [.13, -.16], [.29, -.16]], .5, 1); });
  Z(12, 'K7.tafel', k => { zweiHinten(k); k.sfx('door', .05, .5); H.gang(k, 'brandtlaub', [1.95, 2.75], [-.35, 2.5], 0, 1.75, { emo: 'neutral', noblink: true }); }, { weg: [.3, .75, 'lin'] });
  Z([12, 'Tafel'], 'K7.tafel', k => { k.weg(.75); k.sfx('plopp', 1.25, .18); A(k, 'brandtlaub', [-.35, 2.5], -70, { emo: 'neutral', noblink: true, look: [0, 0] }); const t = k.t - .45, u = clamp(t / .85); if (t > 0) k.prop('e7a_blatt', { welt: [-.1 + .75 * u, 2.35 + .85 * u, lerp(1.72, 1.06, u) ], s: 1.3, rot: Math.sin(u * 9) * 40 * (1 - u), schatten: 0 }); }, { cam: [1010, 520, 1.2] });
  Z(13, 'K7.tafel', k => { k.weg(.75); k.mood('pause'); k.sfx('zip', .15, .2); k.sfx('zip', .5, .2); tafelText(k, clamp((k.t - .1) / .75)); zweiHinten(k);
    A(k, 'brandtlaub', [-.42, 2.7], [[0, 128], [.85, 128], [1.5, -65]], { emo: 'neutral', noblink: true, hold: [[0, { R: H.halt('brandtlaub', 'e7a_kreide', { s: .8, x: -6, y: -44, rot: 78 }) }], [1.06, KREIDE('brandtlaub')]], arms: [[0, { R: [.55, -.12 + Math.sin(k.t * 16) * .05, 'grip', 0, 'front'], L: [.18, .93, 'relax'] }], [.9, 'down']] }); });
  nahS(14, 'fnah', k => { const e = k.d; k.sfx('wind', 0, .5); k.sfx('squeak', e - .75, .3); const u = clamp((k.t - .1) / (e - .1)), x = .35 * u + .65 * Math.pow(u, 1.8);
    k.prop('e7a_kreide', { welt: [lerp(-2.45, -3.5, x), lerp(1.62, .62, x), 0], hoch: lerp(1.42, 1.72, x), s: 1.5, rot: -14 + Math.sin(k.t * 3) * 10, schatten: 0 }); }, [0, 1, 'lin']);
};
