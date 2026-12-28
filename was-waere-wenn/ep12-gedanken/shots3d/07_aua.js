// 07 aua: Montage durch die Jahre, Papa schaut auf die Schuhe, DU wird bei jedem Schnitt aelter (4, 7, 9, 11, 13). Laterne und Tuerrahmen sind gleich gebaut: gleicher Ausschnitt, gleicher Treffer, gleiche milde Miene.
// Fahrten: sets/fahrten/strasse_ep12b_aua.py, sets/fahrten/kinderzimmer_ep12b_aua.py (b07_*). Beide gehen nach rechts (+x), DU ein Stueck voraus.
// Zimmer: DU sitzt links (-1.68), Papa rechts (-.98) auf der Bettkante. Papa schaut nur auf DUs Schuhe, keiner schaut das Bild an.
const { createCanvas } = require('@napi-rs/canvas');
module.exports = (S, X) => {
  const H = require('./_h')(X), { A, gl, mix } = H, { P, shape, line, ell, poly, smooth, rnd, clamp, INK } = X, R1 = require('../../engine/rig.js'), CAST = require('../cast.js');
  const einheit = n => { const f = CAST[n], B = { ...R1.BUILDS[f.build || 'teen'], ...(f.dims || {}) }; return (f.h || B.h) / R1.unitsTall(B); };
  const st = n => ({ fahrt: 'strasse_b07_' + n }), kz = n => ({ fahrt: 'kinderzimmer_b07_' + n }), GW = .14;

  // Papa: Muetze dreht mit dem Koerper. schub = nach hinten (Kopfeinheiten), schief = Grad, druck 0..1 = am Hindernis gestaucht. hand: [[t, 0..1]] nahe Hand am Schirm
  const probe = createCanvas(8, 8);
  const pflaster = (c, w) => { if (Math.abs(w) > 100) return; const l = w * Math.PI / 180, s = Math.sin(l), z = Math.abs(Math.cos(l)), y = 63, x = Math.sqrt(150 * 150 - 54 * 54) * s - 6 * s, b = 33 * (.42 + .58 * z); c.save(); c.translate(x, y); shape(c, smooth([[-b, 5], [-b * .5, -7], [0, -11], [b * .5, -7], [b, 5], [b * .94, 17], [b * .45, 7], [0, 4], [-b * .45, 7], [-b * .94, 17]]), '#f6dcb4', { lw: 4, sh: false, ink: '#a8683f' }); c.fillStyle = 'rgba(190,130,80,.5)'; c.beginPath(); c.ellipse(0, -3, b * .3, 5, 0, 0, 7); c.fill(); c.restore(); };
  const papa = (k, welt, o = {}) => { const { tief = .95, schief = 0, schub = 0, druck = 0, hand, seite = 'L', kopf = 0, ...r } = o, W = v => H.wert(k, v), t = W(tief), sf = W(schief), sb = W(schub), dr = clamp(W(druck)); let d = 0;
    const muetze = c => { const w = Math.atan2(Math.sin((d + W(kopf)) * Math.PI / 180), Math.cos((d + W(kopf)) * Math.PI / 180)) * 180 / Math.PI, v = w < 0 ? -1 : 1; pflaster(c, w); c.save(); c.translate(-v * sb, 0); c.translate(0, -60); c.rotate(-v * sf * Math.PI / 180); c.translate(0, 60);
      if (dr < .01) H.kappe(c, w, t); else for (const vorn of [0, 1]) { c.save(); c.beginPath(); c.rect(vorn ? (v > 0 ? 138 : -538) : (v > 0 ? -400 : -138.5), -500, vorn ? 400 : 538.5, 900); if (vorn) { c.translate(v * 138, 0); c.scale(1 - .72 * dr, 1 + .12 * dr); c.translate(-v * 138, 0); c.beginPath(); c.rect(v > 0 ? 138 : -538, -500, 400, 900); } c.clip(); H.kappe(c, w, t); c.restore(); } // nur der Schirm staucht, die Augen bleiben verdeckt
      c.restore(); };
    const malen = (kk, g) => kk.actor('papa', { ruhig: true, welt, kopf, pitch: .7, look: [0, 1], emo: 'calm', ...r, sp: { hat: undefined, nasenPflaster: false }, behind: (c, i) => { d = i.dreh; }, overHead: muetze, ...(g ? { greif: g } : {}) });
    const h = hand ? clamp(W(hand)) : 0; if (h < .002) return malen(k);
    const kk = Object.create(k); kk.ctx = probe.getContext('2d'); kk.q3 = Object.create(k.q3, { tiefe: { value: null } }); kk.rec = null; const a = malen(kk), q = a.r / 150, v = Math.sin((d + W(kopf)) * Math.PI / 180) < 0 ? -1 : 1, a0 = sf * Math.PI / 180, px = 196 - sb, py = 48 * t;
    return malen(k, { [seite]: { px: [a.head[0] + v * (px * Math.cos(a0) + py * Math.sin(a0)) * q, a.head[1] + (py * Math.cos(a0) - px * Math.sin(a0) + 8) * q], k: h } }); };
  // Gang: gleichmaessig von x0 nach x1
  const weg = (x0, x1, y, z, d) => [[0, x0, y, z], [d, x1, y, z, 'lin']];

  // ---------- harmlose kleine Bilder ----------
  const herz = (c, s, f = '#ff5d73') => { c.save(); c.scale(s, s); shape(c, smooth([[0, 46], [-50, 2], [-50, -34], [-24, -50], [0, -28], [24, -50], [50, -34], [50, 2]]), f, { lw: 9, shW: 14 }); c.restore(); };
  const ball = (c, s, dreh = 0) => { c.save(); c.scale(s, s); c.rotate(dreh); shape(c, ell(0, 0, 50), '#ffffff', { lw: 9, shW: 14 }); shape(c, poly([0, 1, 2, 3, 4].map(i => [Math.sin(i * 1.2566) * 19, -Math.cos(i * 1.2566) * 19])), INK, { lw: 0, sh: false }); for (let i = 0; i < 5; i++) line(c, [[Math.sin(i * 1.2566) * 19, -Math.cos(i * 1.2566) * 19], [Math.sin(i * 1.2566) * 46, -Math.cos(i * 1.2566) * 46]], 5, INK); c.restore(); };
  const eis = (c, s) => { c.save(); c.scale(s, s); shape(c, poly([[-28, 0], [28, 0], [0, 72]]), '#e8a95a', { lw: 8, shW: 10 }); line(c, [[-14, 14], [10, 44]], 4, '#b5703a'); line(c, [[14, 14], [-10, 44]], 4, '#b5703a'); shape(c, ell(0, -22, 36), '#ff9ec0', { lw: 8, shW: 14 }); shape(c, ell(6, -58, 10), '#e8334f', { lw: 6, sh: false }); c.restore(); };
  const flieger = (c, s) => { c.save(); c.scale(s, s); shape(c, poly([[-60, 6], [64, -34], [6, 36], [-6, 14]]), '#ffffff', { lw: 8, shW: 8 }); line(c, [[64, -34], [-6, 14]], 5, '#8fa6c9'); c.restore(); };
  const wolke = (c, s, f = '#8fa3c4') => { c.save(); c.scale(s, s); shape(c, smooth([[-70, 20], [-78, -12], [-48, -34], [-26, -62], [14, -58], [34, -36], [68, -30], [78, 0], [62, 24], [0, 28]]), f, { lw: 9, shW: 16 }); c.restore(); };
  const klein = (k, a, mal, o = {}) => H.denk(k, a, { breit: .3, hoehe: .8, hoch: .1, wolke: 1, hell: .3, ...o, mal: (c, b) => { c.scale(b / 130, b / 130); mal(c); } });
  // Das volle Bild: alles auf einmal, nichts davon sagt DU
  const VOLL = [
    [.00, -.18, .40, 0, (c, t) => { wolke(c, 1.5); for (let i = 0; i < 5; i++) { const u = (t * .9 + i * .37) % 1; c.globalAlpha = Math.sin(u * Math.PI); line(c, [[-60 + i * 30, 46 + u * 46], [-64 + i * 30, 62 + u * 46]], 8, '#4f8fd6'); c.globalAlpha = 1; } }],
    [-.40, .30, .27, 1, (c, t) => { c.scale(.24, .24); P.draw(c, 'denkvase', {}, t); }],
    [.36, .40, .2, 2, (c, t) => { c.scale(.2, .2); P.draw(c, 'denkzeugnis', {}, t); }],
    [-.36, -.26, .2, 3, (c, t) => herz(c, 1.15 + .07 * Math.max(0, Math.sin(t * 5.4)))],
    [.02, .34, .3, 4, c => { c.translate(0, 22); c.scale(.42, .42); H.kappe(c, 25, 0); }],
    [.19, -.02, .1, 5, (c, t) => ball(c, .62, t * .8)],
    [-.17, .02, .1, 6, c => eis(c, .62)],
    [.45, -.32, .1, 7, c => flieger(c, .8)],
    [-.19, .40, .1, 8, c => { shape(c, ell(0, 0, 34), '#fff8e6', { lw: 8, shW: 8 }); line(c, [[0, 0], [0, -20]], 6, INK); line(c, [[0, 0], [14, 8]], 6, INK); }],
  ];
  const voll = (k, a, o = {}) => H.denk(k, a, { breit: .92, hoehe: .56, hoch: .02, wolke: 1, hell: .42, ...o, mal: (c, b, h) => { c.scale(1.25, 1.25); VOLL.forEach(([x, y, , i, f]) => { c.save(); c.translate(x * b * 1.12, y * h * 1.12 + b * .012 * Math.sin(k.t * 1.5 + i * 1.7)); c.rotate(.06 * Math.sin(k.t * 1.1 + i * 2.3)); c.scale(b / 470, b / 470); f(c, k.t); c.restore(); }); } });

  // ---------- Leben hinten ----------
  const voegel = (k, at, n = 3) => k.draw(c => { for (let i = 0; i < n; i++) { const x = at[0] + k.t * (70 + i * 9) + i * 74, y = at[1] - k.t * 14 + (i % 2) * 30, f = Math.sin(k.t * 11 + i * 2) * 9; line(c, [[x - 15, y - f], [x, y], [x + 15, y - f]], 5, INK); } });
  const blaetter = (k, x0, x1, y0, y1, n = 9, f = ['#8ed04b', '#ffc24a', '#ff9ec0']) => k.draw(c => { for (let i = 0; i < n; i++) { const u = (k.t * .22 + rnd(i + 2)) % 1, p = k.p3(mix(x0, x1, rnd(i + 9)) + u * .9 + .12 * Math.sin(k.t * 2 + i), mix(y0, y1, rnd(i + 17)), 2.7 - 2.6 * u); if (p.z < .4) continue; c.save(); c.translate(p.x, p.y); c.rotate(k.t * 2.2 + i * 1.3); c.scale(1, .45 + .4 * Math.sin(k.t * 3 + i)); c.fillStyle = f[i % 3]; c.beginPath(); c.ellipse(0, 0, .03 * p.ppm, .018 * p.ppm, 0, 0, 7); c.fill(); c.restore(); } });
  const staub = k => k.draw(c => { for (let i = 0; i < 26; i++) { const x = (rnd(i) * 1920 + k.t * (6 + 9 * rnd(i + 4))) % 1920, y = 120 + rnd(i + 7) * 700 + 14 * Math.sin(k.t * .6 + i); c.globalAlpha = .22 + .2 * Math.sin(k.t * .9 + i * 2); c.fillStyle = '#fff0c4'; c.beginPath(); c.arc(x, y, 1.6 + 2.2 * rnd(i + 3), 0, 7); c.fill(); } });
  // Etwas Festes zittert: schmaler Streifen der Kulisse (Achse unten -> oben in der Welt) schwingt, oben mehr als unten
  const zittern = (k, unten, oben, br, t0, st) => k.draw(c => { if (!k.q3 || !k.q3.bild) return; const u = k.t - t0; if (u < 0 || u > 1.1) return; const am = st * Math.exp(-4.2 * u) * Math.sin(u * 78), a = k.p3(...unten), b = k.p3(...oben), n = 48; for (let i = 0; i < n; i++) { const v0 = i / n, v1 = (i + 1) / n, y0 = mix(b.y, a.y, v0), y1 = mix(b.y, a.y, v1), x = mix(b.x, a.x, v0), w = br * mix(b.ppm, a.ppm, v0), yy = Math.max(0, y0), hh = Math.min(1080, y1) - yy; if (hh <= 0) continue; const sx = Math.max(0, x - w); c.drawImage(k.q3.bild, sx, yy, 2 * w, hh + 1, sx + am * (1 - v0 * .9), yy, 2 * w, hh + 1); } });
  // Treffer: t = Zeit, x = Ort beim Treffer. Weg, Haltung und Muetze fuer beide Zusammenstoesse gleich
  const treffer = (t, x, y, z, v, rueck = .24) => ({ welt: [[0, x - v * t, y, z], [t, x, y, z, 'lin'], [t + .05, x, y, z], [t + .3, x - rueck, y, z, 'out']], legs: [[0, 'walk'], [t, 'stand']], lean: [[0, 3], [t, 4], [t + .16, -9, 'out'], [t + .62, 0]], tilt: [[0, 0], [t, 0], [t + .1, -9, 'out'], [t + .55, 2], [t + .9, 0]], squash: [[0, 0], [t - .01, 0], [t + .05, .06, 'out'], [t + .3, 0]],
    druck: [[0, 0], [t - .23, 0], [t, 1, 'lin'], [t + .06, 1], [t + .2, -.05, 'out'], [t + .32, 0]], schub: [[0, 0], [t - .05, 0], [t + .08, 20, 'out']], schief: [[0, 0], [t, 0], [t + .16, -17, 'out'], [t + .3, -12]] });
  const dazu = (L, ...n) => [...L, ...n];

  // ===== Z1 =====
  // 1 Schuhe nah, Mitfahrt: braune Schuhe langsam, daneben die Schuhe von DU (4) mit doppelt so vielen Schritten
  S(1, 'strasse_a', st('schuh'), k => { k.sfx('r_garten', 0, 0.35, { dauer: k.d }); k.weg([0, .95, 'lin']); k.hand(3); k.schaerfe(2.6, 4); const D = k.d, v = 1.2 * .95 / D;
    A(k, 'du4', weg(-10.62, -10.62 + v * D, 3.72, GW, D), { blick: 0, legs: 'walk', arms: { L: [.3, .42, 'hand'], R: [.3, .42, 'hand'] } });
    papa(k, weg(-11.11, -11.11 + v * D, 3.4, GW, D), { blick: 0, legs: 'walk', arms: 'walk' }); k.sfx('schritte_stein', 0, .55, { dauer: D }); });
  // 2 von vorn: Schirm im Gesicht, DU (7) daneben, Eis ueber dem Kopf. Hinten kommt jemand nach und guckt auf das Eis
  S([1, 'Er'], 'strasse_a', st('vorn'), k => { k.sfx('r_garten', 0, 0.35, { dauer: k.d }); k.weg([0, .95, 'lin']); k.hand(4); k.schaerfe(4.6, 3); const D = k.d, v = 1.2 * .95 / D; voegel(k, [120, 210]);
    A(k, 'm5', weg(-7.6, -7.6 + .9 * D, 4.1, GW, D), { blick: 0, legs: 'walk', arms: 'walk', look: [-.1, -.7], emo: 'curious' });
    papa(k, weg(-.35, -.35 + v * D, 3.5, GW, D), { blick: 0, legs: 'walk', arms: 'walk' });
    const a = A(k, 'du7', weg(-.15, -.15 + v * D, 4.22, GW, D), { blick: 0, legs: 'walk', arms: 'walk', emo: 'happy', look: [.3, .05], tilt: [[0, -4], [.8, 4], [1.6, -4]] }); klein(k, a, c => eis(c, .72)); k.sfx('schritte_stein', 0, .45, { dauer: D }); });
  // 3 von der Fahrbahn: DU (9) mit Ball im Kopf, Gartentor zieht vorbei
  S([1, 'seit'], 'strasse_a', st('seite'), k => { k.sfx('r_garten', 0, 0.35, { dauer: k.d }); k.weg([.05, 1, 'lin']); k.hand(4); k.schaerfe(4.4, 3); const D = k.d, v = 1.25 * .95 / D; blaetter(k, -.5, 2.5, 4.8, 6.5);
    const a = A(k, 'du9', weg(1.12, 1.12 + v * D, 4.0, GW, D), { blick: -8, legs: 'walk', arms: 'walk', emo: 'smile', look: [.2, .1] }); klein(k, a, c => ball(c, .85, k.t * 3), { breit: .33 });
    papa(k, weg(.2, .2 + v * D, 3.42, GW, D), { blick: -8, legs: 'walk', arms: 'walk' }); k.sfx('schritte_stein', 0, .45, { dauer: D }); });

  // ===== Z2 Laterne =====
  const LX = -4.5, LK = -5.0, LY = 3.35, MAST = [[LX, LY, .5], [LX, LY, 3]];
  const TL = k => k.l(2) - .2;   // Treffer kurz vor dem Aua
  S([1, 'Darum'], 'strasse_a', st('tot'), k => { k.sfx('r_garten', 0, 0.35, { dauer: k.d }); k.weg([0, .85, 'lin']); k.hand(4); k.schaerfe(4.8, 3); const T = TL(k), v = .85, F = treffer(T, LK, LY, GW, v); blaetter(k, -7, -3.5, 4.6, 7); zittern(k, ...MAST, .1, T, 13); k.shake(T, .32, 13);
    const a = A(k, 'du11', [[0, LK + .62 - v * T, 3.92, GW], [T + .4, LK + .62 + v * .4, 3.92, GW, 'lin']], { blick: [[0, 0], [T + .5, 0], [T + 1, -150]], legs: [[0, 'walk'], [T + .4, 'stand']], arms: [[0, 'walk'], [T + .45, 'down']], emo: [[0, 'smile'], [T + .45, 'neutral']], look: [0, .1] }); klein(k, a, c => flieger(c, .85), { breit: .34 });
    papa(k, F.welt, { ...F, blick: 0, arms: [[0, 'walk'], [T + .05, { L: [.35, .72, 'open'], R: [.35, .72, 'open'] }], [T + .6, 'down']], hand: [[0, 0], [T + .75, 0], [T + 1.15, 1]] });
    k.fx('impact', { ...(p => ({ x: p.x, y: p.y }))(k.p3(LX - .06, LY - .05, 1.36)), t0: T, s: .55 }); k.sfx('schritte_stein', 0, .5, { dauer: T }); k.sfx('schritte_stein', T, .28, { dauer: .4 }); k.sfx('laterne_bong', T, 1); k.sfx('stoff', T + .8, .35); });
  // ===== Z3 "Laterne." Er rueckt den Schirm gerade, mehr nicht =====
  S(3, 'strasse_a', { ...st('nah'), off: -.14 }, k => { k.sfx('r_garten', 0, 0.35, { dauer: k.d }); k.weg([.1, .7, 'lin']); k.hand(3); k.schaerfe(2.6, 5); zittern(k, ...MAST, .1, -.45, 9); blaetter(k, -6, -4, 4.6, 7);
    papa(k, [LK - .24, LY, GW], { blick: 0, schub: [[0, 20], [.12, 20], [.5, 0]], schief: [[0, -12], [.12, -12], [.46, 3], [.62, 0]], hand: [[0, 1], [.62, 1], [.95, 0]], emo: 'calm' }); k.sfx('stoff', .15, .5); });

  // ===== Z4, Z5 Tuerrahmen: dasselbe noch einmal, DU ist 13 =====
  const PX = -.2, PK = -.75, PY = 0;
  S(4, 'kinderzimmer_a', { ...kz('tuer'), off: -.52 }, k => { k.sfx('r_wohnung', 0, 0.28, { dauer: k.d }); k.weg([0, 1, 'lin']); k.hand(4); k.schaerfe(4.6, 3); const T = k.l(4) - .16, v = .85, F = treffer(T, PK, PY, 0, v, .36), w = T + 1.72; zittern(k, [PX, PY, .4], [PX, PY, 2.0], .11, T, 7); k.shake(T, .3, 11); staub(k);
    const a = A(k, 'du', [[0, PK + .75 - v * T, .55, 0], [T + 1.25, PK + .75 + v * 1.25, .55, 0, 'lin']], { blick: [[0, 0], [T + 1.3, 0], [T + 1.8, -140]], legs: [[0, 'walk'], [T + 1.25, 'stand']], arms: [[0, 'walk'], [T + 1.3, 'down']], emo: 'neutral', look: [0, .1] }); klein(k, a, c => wolke(c, .7, '#c9d6ea'), { breit: .34 });
    papa(k, F.welt, { ...F, blick: 0, schub: dazu(F.schub, [w - .5, 20], [w - .15, 0]), schief: dazu(F.schief, [w - .5, -12], [w - .18, 3], [w, 0]), arms: [[0, 'walk'], [T + .05, { L: [.35, .72, 'open'], R: [.35, .72, 'open'] }], [T + .6, 'down']], hand: [[0, 0], [T + .75, 0], [T + 1.15, 1], [w, 1], [w + .35, 0]] });
    k.fx('impact', { ...(p => ({ x: p.x, y: p.y }))(k.p3(PX - .085, PY - .05, 1.24)), t0: T, s: .5 }); k.sfx('schritte_holz', 0, .5, { dauer: T }); k.sfx('schritte_holz', T, .22, { dauer: 1.25 }); k.sfx('holz', T, 1); k.sfx('klopfen_schild', T, .5); k.sfx('stoff', T + .85, .4); });

  // ===== Z6 bis Z9 Bettkante =====
  const DX = -1.94, QX = -1.0, BY = 1.5, sitz = (n, z) => z / einheit(n);
  const duBett = (k, o = {}) => A(k, 'du', [DX, BY, 0], { legs: 'sitzbank', seat: sitz('du', .5), kipp: .24, blick: -90, tiefe: -.1, schatten: .4, arms: 'lap', emo: 'neutral', look: [0, .35], ...o });
  const papaBett = (k, { welt2, ...o } = {}) => papa(k, welt2 || [QX, BY, 0], { legs: 'sitzbank', seat: sitz('papa', .5), kipp: .24, blick: -97, tiefe: -.1, schatten: .4, arms: 'lap', look: [-.6, 1], ...o });
  // 6 beide auf der Bettkante, Papa setzt sich dazu
  S(6, 'kinderzimmer_a', { ...kz('bett'), off: -.1 }, k => { k.sfx('r_wohnung', 0, 0.28, { dauer: k.d }); k.weg([0, .7, 'lin']); k.hand(3); k.schaerfe(4.4, 3); staub(k);
    const a = duBett(k, { tilt: [[0, 0], [.75, -3], [1.3, 1]] });
    papa(k, [[0, QX + .56, 1.0, 0], [.12, QX + .5, 1.02, 0], [.85, QX, BY, 0]], { legs: [[0, 'walk'], [.42, 'sitzbank']], seat: sitz('papa', .5), kipp: .24, blick: -97, tiefe: -.1, schatten: .4, lean: [[0, 0], [.45, -5], [1.0, 2], [1.4, 0]], arms: [[0, 'down'], [.55, 'lap']], look: [-.6, 1], kopf: [[0, 0], [1.4, 0], [2.0, -20]] }); voll(k, a); k.sfx('stoff', .7, .6); k.sfx('diele', .82, .3); });
  // 7 Papa nah: "Und? Was", redet zu den Schuhen
  S(7, 'kinderzimmer_a', { ...kz('papa'), off: -.12 }, k => { k.sfx('r_wohnung', 0, 0.28, { dauer: k.d }); k.weg([0, .8, 'lin']); k.hand(3); k.schaerfe(2.4, 5); staub(k); papaBett(k, { tief: 1.06, kopf: [[0, -14], [.5, -22]], emo: 'smile', tilt: [[0, 0], [.6, -4]] }); });
  // 8 worauf er schaut: DUs Schuhe, die Spitzen druecken sich aneinander
  S([7, 'denkst'], 'kinderzimmer_a', kz('fuss'), k => { k.sfx('r_wohnung', 0, 0.28, { dauer: k.d }); k.weg([0, .8, 'lin']); k.hand(3); k.schaerfe(2.2, 4); const z = k.kf([[0, 1.3], [.55, 1.3], [.85, .75], [1.2, .9]]); papaBett(k); duBett(k, { beine: { L: { aus: z, vor: .5 }, R: { aus: z, vor: .5 } } }); k.sfx('schuh_gras', .6, .2); });
  // 9 "Nix." Das Bild sagt das Gegenteil, es wird dabei groesser
  S(8, 'kinderzimmer_a', { ...kz('nix'), off: -.22 }, k => { k.sfx('r_wohnung', 0, 0.28, { dauer: k.d }); k.weg([0, .9, 'lin']); k.hand(3); k.schaerfe(3.4, 4); staub(k); const n = k.l(8); const a = duBett(k, { look: [[0, .1, .3], [n + .5, -.5, .4], [n + 1, -.3, .7]], emo: [[0, 'neutral'], [n + .55, 'neutral']], arms: 'lap', lean: [[0, 0], [n + .4, 0], [n + .8, -2]] }); papaBett(k, { kopf: -20 }); voll(k, a, { breit: [[0, .8], [n, .8], [n + .7, .94]] }); });
  // 10 "Na gut." Hand auf der Schulter, bleibt kurz liegen
  S(9, 'kinderzimmer_a', { ...kz('ende'), off: -.2 }, k => { k.sfx('r_wohnung', 0, 0.28, { dauer: k.d }); k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(3.2, 4); staub(k);
    const a = duBett(k, { emo: [[0, 'neutral'], [.8, 'sad']], look: [[0, -.2, .7], [1.0, .1, .8]], tilt: [[0, 0], [.7, 0], [1.05, 4]], squash: [[0, 0], [.5, 0], [.6, .03], [.9, 0]] }); const q = einheit('du') * a.ppm, zi = [a.neck[0] + 50 * q, a.neck[1] + 20 * q];
    const PO = { welt2: [[0, QX, BY, 0], [.2, QX, BY, 0], [.6, QX - .07, BY - .07, 0]], kopf: -20, tilt: [[0, 0], [.5, -5]], lean: [[0, 0], [.2, 0], [.6, -4]], emo: 'calm', arms: [[0, 'lap'], [.2, { L: [.7, -.05, 'open', 0, 'front', 'oben'], R: [-.2, .8, 'relax', 0, 'front', undefined, .4] }]], greif: { L: { px: zi, k: [[0, 0], [.2, 0], [.7, 1]] } } }; papaBett(k, PO);
    const vor = Object.create(k); vor.q3 = Object.create(k.q3, { tiefe: { value: null } }); vor.rec = null; if (k.t > .3) { const c = k.ctx; c.save(); c.beginPath(); c.arc(zi[0], zi[1] + 6 * q, 62 * q, 0, 7); c.clip(); papaBett(vor, { ...PO, schatten: 0, kontakt: 0 }); c.restore(); } // Hand liegt vor DUs Schulter
    voll(k, a, { breit: .76 }); k.sfx('stoff', .5, .5); });
};
