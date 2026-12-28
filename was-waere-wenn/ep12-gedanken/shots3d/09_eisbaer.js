// 09 eisbaer (Teil B). Kinderzimmer im Juni (Fahrten b09_*), dazwischen der Versuch von 1987 (e12b_labor b09_*).
// Seiten: DU sitzt links auf dem Bett (-2.1), Jule steht und sitzt rechts davon (-1.14). Das Buch ist rot, dick und bleibt in Jules beiden Haenden. DU sieht nie nach oben.
module.exports = (S, X) => {
  const H = require('./_h')(X), { A, mix, gl } = H, { P, shape, line, ell, rr, poly, smooth, tube, rnd, clamp, INK, col } = X, R1 = require('../../engine/rig.js'), HA = require('../../engine/haende.js'), CAST = require('../cast.js');
  const KZ = 'kinderzimmer_a', LA = 'e12b_labor_a', fk = n => ({ fahrt: 'kinderzimmer_b09_' + n }), fl = n => ({ fahrt: 'e12b_labor_b09_' + n });
  const einheit = n => { const f = CAST[n], B = { ...R1.BUILDS[f.build || 'teen'], ...(f.dims || {}) }; return (f.h || B.h) / R1.unitsTall(B); }, sitz = (n, z) => z / einheit(n);
  const DUX = -2.1, JUX = -1.14, BY = 1.3, BZ = .63;

  // ---------- Buch: Ursprung Mitte. auf 0..1 (zu, offen), lieg 0..1 (aufrecht getragen, liegt auf dem Schoss), f 0..1 (Seite wandert von rechts nach links) ----------
  const ROT = '#c23a34', ROT2 = '#93262a', PAP = '#fff6df';
  const mass = (auf, lieg) => [118 * (1 + auf), mix(156, 74, lieg), 40];
  P.reg('b09_buch', (c, o) => { const auf = o.auf || 0, li = o.lieg || 0, [w, h] = mass(auf, li), u = Math.cos((o.dreh || 0) * Math.PI / 180), b = w / 2, v = 13 * li, t = h / 2, dick = mix(10, 24, li), r = -b + w * (auf > .02 ? .5 : .09); // Ruecken: bei offenem Buch in der Mitte
    c.scale(.55 + .45 * Math.abs(u), 1);
    if (auf < .02) { // zu: Deckel mit Kopf und Fragezeichen-Wirbel
      shape(c, poly([[-b + 4, t - 4], [b - 4, t - 4], [b - 3, t + dick - 6], [-b + 3, t + dick - 6]]), PAP, { lw: 7, sh: false }); for (let i = 1; i < 3; i++) line(c, [[-b + 8, t - 4 + i * dick / 3], [b - 8, t - 4 + i * dick / 3]], 3, '#d9c69a');
      shape(c, poly([[-b + v, -t], [b - v, -t], [b, t], [-b, t]]), ROT, { lw: 9, shW: 18 }); line(c, [[r + v, -t + 6], [r, t - 6]], 5, ROT2); for (const q of [-.72, .72]) line(c, [[-b + 26, t * q], [b - 14, t * q]], 5, '#ffd27a');
      c.save(); c.translate(8, 0); c.scale(1, mix(1, .5, li)); shape(c, ell(0, -4, 34, 36), PAP, { lw: 6, sh: false }); const p = []; for (let i = 0; i <= 26; i++) p.push([Math.cos(i * .5) * i * .9, -6 + Math.sin(i * .5) * i * .9]); line(c, p, 5, '#3f7fd1'); c.restore(); return; }
    c.translate(b - 118, 0); /* Falz wandert, der linke Deckelrand bleibt unter der Hand */ const k = Math.sin(auf * Math.PI) * 18, seite = d => { const e = d * 118 * (d < 0 ? auf : 1), hb = d < 0 ? k : 0; // Einband, Seitenblock, Seite
      shape(c, poly([[0, -t - 2], [e * .93, -t - 2 - hb], [e * 1.03, t + dick - 6 - hb], [0, t + dick - 2]]), ROT, { lw: 9, shW: 12 });
      shape(c, poly([[0, t - 2], [e * .97, t - 8 - hb], [e * .97, t + dick - 14 - hb], [0, t + dick - 8]]), '#e8d5a6', { lw: 5, sh: false }); for (let i = 1; i < 3; i++) line(c, [[d * 8, t - 2 + i * 6], [e * .93, t - 8 - hb + i * 5]], 2.5, '#bfa872');
      shape(c, q => { q.moveTo(0, -t + 6); q.quadraticCurveTo(e * .4, -t - 12 - hb * .6, e * .88, -t + 2 - hb); q.lineTo(e * .97, t - 8 - hb); q.quadraticCurveTo(e * .45, t - 18 - hb * .5, 0, t - 2); q.closePath(); }, PAP, { lw: 6, shW: 10 });
      if (Math.abs(e) > 40) for (let i = 0; i < 4; i++) { const y = -t + 14 + i * (h - 34) / 4; line(c, [[e * .16, y - 5 - hb * .3], [e * (i % 3 ? .78 : .6), y - 4 - hb * .8]], 3.5, 'rgba(60,50,110,.45)'); } }; seite(1); seite(-1);
    if (o.f !== undefined && o.f > .01 && o.f < .99) { const a = Math.cos(o.f * Math.PI), hh = Math.sin(o.f * Math.PI) * 58, x = a * 118 * .92; shape(c, q => { q.moveTo(0, -t + 6); q.quadraticCurveTo(x * .35, -t - 10 - hh * .9, x * .92, -t - hh); q.lineTo(x, t - 10 - hh); q.quadraticCurveTo(x * .4, t - 14 - hh * .8, 0, t - 2); q.closePath(); }, '#fffdf3', { lw: 6, shW: 8 }); } });
  const buch = (auf, lieg, f, x = {}) => ({ B: { p: 'b09_buch', auf, lieg, f, M: mass(auf, lieg), wie: 'seite', ...x } });

  // ---------- Tischklingel: Ursprung Tischplatte, 400 Einheiten = 1 m. druck 0..1 ----------
  P.reg('b09_klingel', (c, o) => { const d = o.druck || 0, z = o.zitter || 0; c.rotate(z * .035); shape(c, ell(0, -5, 44, 12), '#3b3f55', { lw: 8, shW: 8 }); shape(c, rr(-7, -62 + d * 9, 14, 22, 4), '#8a90a5', { lw: 6, sh: false }); shape(c, ell(0, -64 + d * 10, 13, 7), '#e8ecf4', { lw: 6, sh: false });
    shape(c, q => { q.moveTo(-38, -12); q.bezierCurveTo(-38, -60, 38, -60, 38, -12); q.quadraticCurveTo(0, 0, -38, -12); q.closePath(); }, '#e2b23c', { lw: 8, shW: 18 }); line(c, [[-24, -24], [-14, -38]], 7, 'rgba(255,255,255,.85)'); });
  const TZ = .742, KL = [.47, .18, TZ], KNOPF = .18;
  const druck = (k, L) => L.reduce((m, t) => { const u = k.t - t; return Math.max(m, u < 0 || u > .2 ? 0 : u < .05 ? u / .05 : 1 - (u - .05) / .15); }, 0), zitter = (k, L) => L.reduce((m, t) => { const u = k.t - t; return u < 0 || u > .9 ? m : Math.exp(-u * 5) * Math.sin(u * 62); }, 0);
  const klingel = (k, L) => k.prop('b09_klingel', { welt: KL, druck: druck(k, L), zitter: zitter(k, L), breit: .07, s: 1, tiefe: -.1 });
  const klang = (k, L, v = .9) => L.forEach((t, i) => { k.sfx('ding', t, v - .08 * i); k.sfx('tick', t, .25); });
  // kurze Klangstriche dicht am Knopf, vor der Figur aufgerufen
  const striche = (k, L) => k.draw(c => { for (const t of L) { const u = k.t - t; if (u < 0 || u > .26) continue; const p = k.p3(KL[0], KL[1], TZ + .13), r = p.ppm * (.13 + u * .2), l = p.ppm * .045; c.save(); c.globalAlpha = clamp((.26 - u) / .1); c.lineCap = 'round'; for (const a of [-2.75, -2.3, -.84, -.39]) for (const [w, f] of [[.024, INK], [.014, '#ffd21f']]) { c.lineWidth = p.ppm * w; c.strokeStyle = f; c.beginPath(); c.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); c.lineTo(p.x + Math.cos(a) * (r + l), p.y + Math.sin(a) * (r + l)); c.stroke(); } c.restore(); } });
  // Hand schwebt zitternd ueber dem Knopf und schlaegt auf die Zeiten L zu
  const DRUECK = [.1, .5, 'platte', 0, 'front', undefined, .1], schlag = (L, x, dz, hoch = .14, ruh = .09) => { const V = globalThis.V9 || { x, dz }, O = (h, q = 0) => [KL[0] + q, KL[1], TZ + KNOPF + h + V.dz], W = [[-1, O(ruh, .03)]]; for (let t = 0; t < L[0] - .36; t += .14) W.push([t, O(ruh + .008 * Math.sin(t * 40), .03 + .012 * Math.cos(t * 31))]); L.forEach((t, i) => { const a = i ? L[i - 1] : t - .5, d = t - a; W.push([t - Math.min(.13, d * .5), O(i ? hoch * .7 : hoch, .02), 'out'], [t, O(0), 'in'], [t + .05, O(-.02), 'out'], [t + .09, O(-.02)]); }); W.push([L[L.length - 1] + .4, O(ruh, .02)]); return { x: V.x, welt: W }; };

  // ---------- Wanduhr ----------
  P.reg('b09_uhr', (c, o) => { shape(c, ell(0, 0, 74), '#e07a3a', { shW: 20 }); shape(c, ell(0, 0, 60), '#fff6df', { lw: 6, shW: 10 }); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI; line(c, [[Math.sin(a) * 46, -Math.cos(a) * 46], [Math.sin(a) * 53, -Math.cos(a) * 53]], 5); }
    const z = (v, l, w, f) => line(c, [[0, 0], [Math.sin(v) * l, -Math.cos(v) * l]], w, f); z(10 / 12 * 6.283 + (o.m || 0) / 720 * 6.283, 27, 9); z((o.m || 0) / 60 * 6.283, 42, 7); z((o.sek || 0) / 60 * 6.283, 48, 4, '#e2263c'); shape(c, ell(0, 0, 5), INK, { lw: 0, sh: false }); });
  const uhr = (k, m) => { const s = Math.floor(k.t * 1) + clamp((k.t % 1) / .12), T = m + k.t / 60; k.prop('b09_uhr', { welt: [.78, 2.24, 2.2], m: T, sek: s + 12, s: 1.05, schatten: 0, wand: [.03, .03, .35] }); };

  // ---------- Leute von 1987 ----------
  const zack = (f1, f2, f3) => (c, T) => { const Z = (y, h, f) => { const p = []; for (let i = -8; i <= 8; i++) p.push([i * 14, y + (i % 2 ? h : -h)]); T.line(c, p, 11, f); }; c.fillStyle = f3; c.fillRect(-140, -46, 280, 74); Z(-34, 9, f1); Z(-9, 9, f2); Z(16, 9, f1); for (let i = -8; i <= 8; i++) for (const y of [-72, 52]) { c.fillStyle = f1; c.beginPath(); c.ellipse(i * 15, y, 5, 5, 0, 0, 7); c.fill(); } };
  const MANN = { outfit: 'tshirt', pattern: undefined, top: '#2f7f8c', top2: '#fff', cuff: '#ffcf4a', badge: zack('#ffcf4a', '#ff7a5a', '#25606b'), hair: 'curly', hairC: '#7a4a26', stache: 'big', stacheC: '#7a4a26', pants: '#6b5a4b', shoes: '#4a2f22', bags: .6, glasses: undefined, hat: undefined, beard: undefined };
  const FRAU = { outfit: 'tshirt', pattern: undefined, top: '#d9579a', cuff: '#ffe08a', badge: zack('#ffe08a', '#7fd0ff', '#a83b78'), hair: 'curly', hairC: '#d99a3c', glasses: 'square', glassC: '#7a3fb0', earring: 1, pants: '#3f4a86', hat: undefined };
  const LEIT = { outfit: 'coat', top: '#f4f0e4', pattern: undefined, hair: 'side', hairC: '#4a3222', stache: undefined, glasses: 'square', glassC: '#3b3f55', pants: '#7a5a3a', shoes: '#4a2f22', hat: undefined };
  const proband = (k, wer, sp, o = {}) => A(k, wer, [0, .74, 0], { sp, legs: 'sit', seat: sitz(wer, .47), blick: -90, tiefe: -.02, schatten: .6, ...o });
  const leiter = (k, o = {}) => A(k, 'm16', [1.36, 1.35, 0], { sp: LEIT, blick: -118, arms: 'unterschreiben', hold: { L: 'stift', R: 'klemmbrett' }, schreiben: [0, 9], look: [0, 1], pitch: .8, emo: 'neutral', ...o });
  const staub = (k, x0, x1, n = 16) => k.draw(c => { for (let i = 0; i < n; i++) { const u = (k.t * .03 + rnd(i)) % 1, p = k.p3(mix(x0, x1, rnd(i + 20)) + .06 * Math.sin(k.t * .5 + i), .3 + rnd(i + 40), .8 + 1.5 * u); c.globalAlpha = .5 * Math.sin(u * Math.PI); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(p.x, p.y, 1.6 + 1.6 * rnd(i + 60), 0, 7); c.fill(); } c.globalAlpha = 1; });

  // ---------- Kinder auf dem Bett ----------
  const du = (k, o = {}) => A(k, 'du', [DUX, BY, 0], { legs: 'sit', seat: sitz('du', BZ), dangle: true, swing: .25, tiefe: -.02, schatten: .5, arms: 'stuetzen', ...o });
  const jules = (k, o = {}) => A(k, 'jule', [JUX, BY, 0], { legs: 'sit', seat: sitz('jule', BZ), dangle: true, swing: .2, tiefe: -.02, schatten: .5, arms: 'paket_schoss', hold: buch(1, 1, undefined, { y: -14 }), ...o });
  // DU haelt die Hand als Sichtschutz neben den Kopf, das Bild haengt viel hoeher
  const SCHIRM = { L: [.2, .8, 'flach'], R: [.5, -.8, 'flach', 0, 'front'] };

  // ===== Z1 =====
  // 0 Weiss vom Blitz, dann Juni. Jule kommt mit dem Buch aus dem Flur, ueber DU haengt das Zeugnis
  S(1, KZ, fk('tot'), k => { k.trans('white', .5); k.weg([0, .85, 'lin']); k.hand(4); k.sfx('schritte_holz', 0, .5, { dauer: 1.9 }); k.sfx('r_garten', 0, .2, { dauer: k.d });
    const j = A(k, 'jule', [[0, [.5, 2.75, 0]], [.75, [.36, 1.75, 0], 'lin'], [2.1, [-.55, .95, 0], 'lin']], { blick: [[0, -100], [.55, -110], [.95, -150]], legs: 'walk', arms: 'paket_tragen', hold: buch(0, 0), emo: [[0, 'happy'], [1.2, 'curious']], look: [[0, 0, 0], [1.1, -.5, -.6]] });
    const d = du(k, { blick: [[0, -70], [.8, -40]], emo: [[0, 'smile'], [1.3, 'awkward']], look: [[0, .2, .1], [.7, .8, -.1]] }); H.denk(k, d, { p: 'denkzeugnis', breit: [[0, .26], [1.2, .26], [1.9, .3]], hoch: .16, hell: .3 }); });
  // 1 Jule liest das Zeugnis wie eine Speisekarte. DU haelt die Hand davor, es waechst darueber hinaus
  S([1, 'willst'], KZ, fk('du'), k => { const g = k.w('Geheimnis'); k.weg([0, .8, 'lin']); k.hand(3.5); k.schaerfe(2.6, 3); staub(k, -2.6, -.6); k.sfx('stoff', .35, .5); k.sfx('wusch_sanft', g - .2, .35);
    const d = du(k, { blick: [[0, -50], [.5, -62]], emo: [[0, 'awkward'], [g, 'worried']], look: [[0, .8, -.1], [g + .1, .1, .1], [g + .7, .7, 0]], arms: [[0, 'stuetzen'], [.35, SCHIRM]], greif: { R: { welt: [[.4, [DUX + .5, BY, 1.4]], [.9, [DUX + .48, BY, 1.6]], [g + .2, [DUX + .48, BY, 1.6]], [g + .5, [DUX + .5, BY, 1.66]]], k: [[.35, 0], [.75, 1]] } }, squash: [[g - .1, 0], [g + .15, .04], [g + .5, .02]] });
    H.denk(k, d, { p: 'denkzeugnis', breit: [[0, .27], [.7, .27], [1.2, .31], [g, .31], [g + .5, .4, 'out']], hoch: .15, hell: .35 });
    A(k, 'jule', [-1.08, 1.2, 0], { blick: [[0, -140], [.4, -152]], kopf: -14, legs: 'stand', arms: 'paket_tragen', hold: buch(0, 0), lean: [[0, 0], [.8, -5]], look: [[0, -.5, -1], [.55, -.7, -.9], [1.0, -.45, -.8], [1.5, -.7, -.7], [g + .3, -.6, -.2]], emo: [[0, 'curious'], [g + .1, 'smile']], tilt: [[0, 0], [.8, -6], [g + .5, 3]] }); });
  // 2 Jule laesst sich aufs Bett fallen, DU wippt mit, das Buch geht auf
  S([1, 'Deine'], KZ, fk('bett'), k => { const f = .56, l = f + .38, b = k.w('Buch') - .05, n = k.l(2), W = [[0, [JUX, 1.02, 0]], [f, [JUX, 1.04, 0]], [f + .2, [JUX, 1.18, .24], 'out'], [l, [JUX, BY, 0], 'in'], [l + .1, [JUX, BY, -.07], 'out'], [l + .3, [JUX, BY, .02]], [l + .5, [JUX, BY, 0]]]; k.weg([0, .7, 'lin']); k.hand(3.5); k.schaerfe(3, 3); staub(k, -2.6, -.6);
    k.sfx('stoff', .4, .3); k.sfx('stoff', l, .8); k.sfx('landung', l, .3); k.sfx('karton', b, .35); k.sfx('papier', b + .3, .7);
    const w = [[0, [DUX, BY, 0]], [l, [DUX, BY, 0]], [l + .14, [DUX, BY, .07], 'out'], [l + .32, [DUX, BY, -.02]], [l + .5, [DUX, BY, .01]], [l + .65, [DUX, BY, 0]]], auf = k.kf([[b, 0], [b + .5, 1]]), li = k.kf([[f + .1, 0], [l + .25, 1]]);
    const d = du(k, { welt: w, blick: [[0, -48], [b, -48]], emo: [[0, 'awkward'], [l, 'surprised'], [b + .2, 'curious'], [n + 1, 'think']], look: [[0, .8, -.2], [b, .8, .7]], pitch: [[b, 0], [b + .4, .4]] }); H.denk(k, d, { p: 'denkzeugnis', breit: [[0, .38], [l, .38], [l + .6, .27]], hoch: .15, hell: .3 });
    jules(k, { welt: W, blick: [[0, -60], [f, -96], [n, -98]], kopf: [[0, 0], [n - .2, 0], [n + .2, -26]], crouch: [[.2, 0], [.44, .55], [f + .06, 0]], legs: [[0, 'stand'], [f, 'jump'], [l - .12, 'sit']], arms: [[0, 'paket_tragen'], [f + .15, 'paket_schoss']], hold: buch(auf, li, undefined, { y: -14 * li }), lean: [[0, 0], [.42, 7], [f + .2, -5], [l + .1, 4], [l + .4, 0]], emo: [[0, 'smile'], [l + .2, 'happy'], [n, 'smug'], [n + 1, 'curious']], look: [[0, -.3, 0], [b - .2, 0, .9], [n, -.8, 0], [n + .7, 0, .9]], pitch: [[b - .2, 0], [b + .1, .7], [n - .1, .6], [n + .15, 0], [n + .8, .7]] }); });

  // ===== Z2 =====
  // Buch von oben: Seiten fliegen um, Jules Hand fuehrt sie, das Foto kommt
  const zeilen = (c, x0, x1, y, n, s) => { for (let i = 0; i < n; i++) line(c, [[x0, y + i * 40], [i % 5 === 4 ? mix(x0, x1, .55) : x1 - 18 * rnd(i + s), y + i * 40]], 7, 'rgba(70,58,110,.38)'); };
  const hand = (c, x, y, w, s, m, griff, teile) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s * m, s); HA.teile(c, HA.HAND[griff].v, teile, CAST.jule.skin, true); c.restore(); }, arm = (c, a, b) => { const M = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; R1.tube(c, a, M, b, 128, '#ffffff'); };
  S([2, 'Neunzehnhundertsiebenundachtzig'], KZ, { ...fk('schoss'), off: 1.0 }, k => { const e = k.w('Amerika') + .1; k.weg([0, .6, 'lin']); k.schaerfe(.5, 9); k.hand(3); [.02, .38].forEach((t, i) => k.sfx('papier', t, .8 - .2 * i)); k.sfx('wusch_sanft', e - .1, .5);
    const z = k.kf([[0, 1], [e - .2, 1.06], [k.d + .25, 2.5, 'in']]), fx = 1262, fy = 500, mx = k.kf([[e - .3, 960], [k.d, fx]]), my = k.kf([[e - .3, 540], [k.d, fy]]), T = [[-.12, .3], [.24, .34]], fl = T.map(([a, d]) => clamp((k.t - a) / d)), foto = fl[1] > .5 || k.t > .3;
    k.draw(c => { c.translate(960, 540); c.scale(z, z); c.translate(-mx, -my); c.lineJoin = c.lineCap = 'round';
      c.save(); c.shadowColor = 'rgba(30,10,40,.5)'; c.shadowBlur = 60; c.shadowOffsetY = 26; c.fillStyle = ROT; c.beginPath(); c.roundRect(236, 150, 1448, 800, 30); c.fill(); c.restore(); shape(c, rr(236, 150, 1448, 800, 30), ROT, { lw: 14, shW: 26 });
      for (const d of [-1, 1]) for (let i = 4; i >= 0; i--) shape(c, q => { const b = 660 + i * 9, y = i * 7; q.moveTo(960, 214 + y); q.quadraticCurveTo(960 + d * 260, 160 + y, 960 + d * b, 190 + y); q.lineTo(960 + d * b, 868 + y); q.quadraticCurveTo(960 + d * 260, 838 + y, 960, 892 + y); q.closePath(); }, i ? '#eedcb2' : PAP, { lw: i ? 5 : 9, shW: i ? 0 : 20, sh: !i });
      zeilen(c, 372, 880, 280, 13, 3); if (!foto) zeilen(c, 1050, 1550, 270, 14, 9); else { zeilen(c, 1050, 1550, 756, 3, 5);
        c.save(); c.translate(fx, fy); c.rotate(.022); shape(c, rr(-262, -222, 524, 424, 6), '#fffdf4', { lw: 9, shW: 14 }); c.beginPath(); c.rect(-236, -198, 472, 356); c.clip(); X.P.draw(c, 'b09_foto', {}, k.t); c.restore(); shape(c, rr(fx - 66, fy - 254, 132, 44, 4), 'rgba(255,214,120,.92)', { lw: 6, sh: false }); }
      line(c, [[960, 214], [960, 892]], 8, 'rgba(110,80,60,.55)');
      const ecke = u => { const a = Math.cos(u * Math.PI), h = Math.sin(u * Math.PI); return [960 + a * 650, 850 - h * 190, h]; };
      T.forEach((q, i) => { const u = fl[i]; if (u <= 0 || u >= 1) return; const [x, y, h] = ecke(u); shape(c, g => { g.moveTo(960, 214); g.quadraticCurveTo(mix(960, x, .4), 150 - h * 120, x, 190 - h * 150); g.lineTo(x, y + 16); g.quadraticCurveTo(mix(960, x, .4), 836 - h * 110, 960, 892); g.closePath(); }, Math.cos(u * Math.PI) > 0 ? '#fffbea' : '#f4e6c2', { lw: 8, shW: 16 }); });
      // rechte Hand fuehrt die Ecke, danach ruht sie neben dem Foto; linke Hand haelt den Einband
      const P0 = [1560, 960], u = fl[1] > 0 ? fl[1] : fl[0], weg = k.kf([[.4, 0], [.85, 1]]), E = ecke(u >= 1 && k.t < .24 ? mix(1, 0, clamp((k.t - .18) / .06)) : u), hx = mix(E[0], P0[0], weg), hy = mix(E[1], P0[1], weg); arm(c, [mix(1480, 1720, weg), 1330], [hx + 40, hy + 96]); hand(c, hx + 22, hy + 66, Math.PI - .25, 2.7, 1, weg > .6 ? 'platte' : 'pinz', 'KRMZPD');
      arm(c, [130, 1330], [318, 1040]); hand(c, 330, 1000, Math.PI + .35, 2.7, -1, 'platte', 'PD'); }); });
  // Foto im Buch: dieselbe Einstellung wie gleich im Labor, braun getoent. Ursprung Bildmitte, 472 x 356
  { const fs = require('fs'), path = require('path'), { Image } = require('@napi-rs/canvas'); let I = null; const laden = () => { if (I) return I; const q = path.join(__dirname, '../../build/fahrten/e12b_labor_b09_tot/k0.png'); I = new Image(); I.src = fs.readFileSync(q); return I; };
    P.reg('b09_foto', (c, o, t) => { const im = laden(), s = 356 / im.height; c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(im, -im.width * s / 2, -178, im.width * s, 356);
      const sp = { ...CAST.m8, ...MANN }, st = { emo: 'neutral', legs: 'stand', arms: 'lap', dreh: 6, kopf: 0, pitch: 0, look: [0, 0], ruhig: true, noidle: true, leben: 0 }; c.save(); c.translate(-26, 128); c.scale(.29, .29); R1.Look.strich = 1; require('../../engine/rig2.js').drawChar(c, sp, st, 0); c.restore();
      c.globalAlpha = 1; c.fillStyle = '#8a5226'; c.fillRect(-120, 70, 200, 12); c.fillRect(-112, 82, 8, 70); c.fillRect(64, 82, 8, 70); c.fillStyle = '#e2b23c'; c.beginPath(); c.arc(30, 70, 11, Math.PI, 0); c.fill();
      c.globalCompositeOperation = 'color'; c.fillStyle = '#b08850'; c.fillRect(-260, -200, 520, 400); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,238,200,.55)'; c.fillRect(-260, -200, 520, 400); c.restore(); }); }

  // 4 Versuchsraum: Mann im Strickpullover, Versuchsleiter mit Klemmbrett, Uhr laeuft
  S([2, 'Da'], LA, fl('tot'), k => { const f = k.w('fünf'); k.trans('dissolve', .35); k.weg([0, .9, 'lin']); k.hand(3); k.sfx('r_uhr', 0, .45, { dauer: k.d }); k.sfx('stift', .9, .3); staub(k, -1.6, 1.8); uhr(k, 8);
    leiter(k, { blick: [[0, -150], [f + .2, -150], [f + .8, -118]], arms: [[0, { L: [.5, .2, 'open', 0, 'front'], R: [-.1, .55, 'flach', 0, 'front'] }], [f + .4, 'unterschreiben']], look: [[0, -.6, .1], [f + .5, 0, 1]], pitch: [[f + .3, 0], [f + .8, .8]] });
    proband(k, 'm8', MANN, { emo: [[0, 'smile'], [f + .4, 'determined']], look: [[0, .7, -.1], [f + .3, 0, 0]], kopf: [[0, 22], [f + .2, 22], [f + .7, 0]], arms: { L: [.05, .62, 'fist', 0, 'front'], R: [.05, .62, 'fist', 0, 'front'] }, greif: { L: [-.26, .34, TZ + .05], R: [.14, .34, TZ + .05] }, squash: [[f + .4, 0], [f + .7, -.03], [f + 1, 0]] }); klingel(k, [-9]); });
  // 5 Er kneift die Augen zu und denkt an alles andere. Der Baer geht trotzdem auf
  S([2, 'nicht'], LA, fl('mann'), k => { const e = k.w('Eisbären'); k.weg([0, .8, 'lin']); k.hand(3.5); k.schaerfe(3.4, 3); k.sfx('r_uhr', 0, .4, { dauer: k.d }); k.sfx('stoehnen', .15, .35); k.sfx('plopp', e, .8); uhr(k, 11); leiter(k);
    const m = proband(k, 'm8', MANN, { emo: [[0, 'determined'], [.35, 'strain']], tilt: [[0, 0], [.5, -4], [1.0, 4], [1.6, -3]], lean: [[0, 0], [.5, 3], [1.2, -2]], squash: [[.2, 0], [.6, .05], [e, .06], [e + .15, 0]], arms: { L: [.05, .62, 'fist', 0, 'front'], R: [.05, .62, 'fist', 0, 'front'] }, greif: { L: [-.26, .34, TZ + .05], R: [.14, .34, TZ + .05] } });
    k.fx('sweatfly', { x: m.head[0], y: m.head[1] - m.r * .5, s: m.s }); H.denk(k, m, { p: 'denkbaer', breit: .3, hoch: .08, hell: .45, an: [[e, 0], [e + .28, 1.1, 'out'], [e + .45, 1]] }); klingel(k, [-9]); });
  // 6 Hand und Klingel
  S([2, 'Wenn'], LA, fl('klingel'), k => { const r = k.w('klingeln') + .06, L = [r, r + .5]; k.weg([0, .9, 'lin']); k.hand(3); k.schaerfe(1.8, 5); k.sfx('r_uhr', 0, .4, { dauer: k.d }); klang(k, L); striche(k, L); k.shake(r, .16, 4);
    proband(k, 'm8', MANN, { emo: 'annoyed', arms: { L: [.05, .62, 'fist', 0, 'front'], R: globalThis.V9 && globalThis.V9.h ? DRUECK.map(v => v === 'platte' ? globalThis.V9.h : v) : DRUECK }, greif: { L: [-.26, .34, TZ + .05], R: schlag(L, 28, .1, .055, .035) }, lean: [[r - .4, 0], [r, 4], [r + .4, 1]] }); klingel(k, L); });

  // ===== Z3 =====
  // 7, 8 Es klingelt und klingelt: gleiche Einstellung, andere Leute, der Leiter schreibt nur
  S(3, LA, fl('mann'), k => { const L = [k.w('klingelte') + .1, k.w('mehr') + .05]; k.weg([.35, .7, 'lin']); k.hand(3.5); k.schaerfe(3.4, 3); klang(k, L); striche(k, L); uhr(k, 19); leiter(k, { schreiben: [-2, 5] });
    const m = proband(k, 'm9', FRAU, { emo: [[0, 'strain'], [L[0], 'annoyed'], [L[1] - .1, 'awkward']], look: [[0, 0, 0], [L[1], .5, -.1]], arms: { L: [.05, .62, 'fist', 0, 'front'], R: DRUECK }, greif: { L: [-.26, .34, TZ + .05], R: schlag(L, -14, .045) }, lean: [[0, 0], [L[0], 4], [L[1], 5]] }); H.denk(k, m, { p: 'denkbaer', breit: .3, hoch: .08, hell: .45 }); klingel(k, L); });
  S([3, 'ein'], LA, fl('mann'), k => { const L = [.1, .36, .62]; k.weg([.5, .8, 'lin']); k.hand(3.5); k.schaerfe(3.4, 3); klang(k, L, .8); striche(k, L); uhr(k, 12); leiter(k, { schreiben: [-3, 4] });
    const m = proband(k, 'm8', MANN, { emo: 'tired', look: [.2, .2], tilt: 9, squash: .03, arms: { L: [-.3, -.02, 'fist', 0, 'front'], R: DRUECK }, greif: { L: [-.2, .36, TZ + .05], R: schlag(L, -14, .045) } }); k.fx('sweatfly', { x: m.head[0], y: m.head[1] - m.r * .5, s: m.s }); H.denk(k, m, { p: 'denkbaer', breit: .3, hoch: .06, hell: .45 }); klingel(k, L); });
  // 9 Zurueck: Ueber DU steht schon ein kleiner Eisbaer und winkt. DU liest
  S([3, 'Minute'], KZ, fk('bett'), k => { k.weg([.55, 1, 'lin']); k.hand(3); k.schaerfe(3, 3); staub(k, -2.6, -.6); k.sfx('r_wohnung', 0, .3, { dauer: k.d }); k.sfx('ding', 0, .15);
    const d = du(k, { blick: -52, emo: 'curious', look: [[0, .8, .8], [.6, .6, .9]], pitch: .5, lean: 3 }); H.denk(k, d, { p: 'denkbaer', breit: .34, hoch: .1, hell: .5 });
    jules(k, { blick: -98, kopf: [[0, 0], [.55, 0], [1.0, -34]], emo: [[0, 'neutral'], [.85, 'surprised']], look: [[0, 0, .9], [.6, -.8, -.9]], pitch: [[0, .7], [.55, .7], [.95, -.35]] }); });
  // 10 Jule nah: vom Baeren zu DU, der Mund bleibt ein Stueck offen
  S([3, 'gewesen'], KZ, fk('nah'), k => { k.weg([0, .8, 'lin']); k.hand(2.5); k.schaerfe(2.6, 4); staub(k, -2.2, -.6); k.sfx('r_wohnung', 0, .3, { dauer: k.d });
    du(k, { blick: -52, emo: 'curious', look: [.6, .9], pitch: .5, lean: 3 });
    jules(k, { blick: -98, noblink: 1, kopf: [[0, -34], [.72, -34], [1.05, -42]], emo: [[0, 'surprised'], [.85, 'curious']], look: [[0, -.8, -1], [.56, -.8, -1], [.7, -.95, .15]], pitch: [[0, -.5], [.7, -.5], [1.0, .05]], laute: [[0, 'o', .6], [.8, 'e', .4], [9, 'e', .4]] }); });
};
