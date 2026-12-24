// Kapitel 4 - Hallenbad. Marktplatz, Dienstagmittag (e10_markt_a). Das Seil liegt immer auf dem Boden; nur das letzte Stueck geht duenner werdend zum Handgelenk.
// Knoten: Buergermeister rechts. Schlaufe: Rosi links. DU hat nur den Faden. Kein Zupp, kein Vorbote.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 4), { Z, A } = H, { P, shape, line, ell, smooth, poly, col, clamp, kf, rnd } = T, U = H.U10, SN = H.SN;
  const lerp = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const KI = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };

  // ---------- Requisiten ----------
  // Meise (Ursprung = Nestboden). kopf -1..1 dreht, auf 0..1 reckt sich
  const meise = (c, o, t) => { const a = o.auf || 0, d = (o.kopf || 0) * 8; c.save(); c.translate(0, -26 - a * 16);
    shape(c, smooth([[-74, 8], [-120, -2], [-122, 14], [-66, 28]]), '#5f86b8', { lw: 6, sh: false });
    shape(c, smooth([[-70, 14], [-52, -30], [-6, -50], [40, -40], [52, 6], [30, 40], [-30, 42]]), '#f4d35a', { lw: 7, shW: 16 });
    shape(c, smooth([[-76, 16], [-60, -22], [-22, -36], [8, -14], [-14, 14], [-50, 26]]), '#6f97c6', { lw: 6, shW: 10 });
    c.translate(36 + d, -62); shape(c, ell(0, 0, 40, 37), '#ffffff', { lw: 7, shW: 9 }); shape(c, smooth([[-38, -10], [-28, -36], [4, -44], [32, -28], [38, -10], [0, -18]]), '#4d86c8', { lw: 6, sh: false }); line(c, [[-36, -2], [36, -3]], 7, '#2a2f55');
    shape(c, poly([[34, -4], [62, 5 + (o.piep || 0) * -5], [34, 13]]), '#4a4660', { lw: 5, sh: false }); c.beginPath(); c.arc(16, -3, 7, 0, 7); c.fillStyle = col('#1c1630'); c.fill(); c.beginPath(); c.arc(18.5, -5.5, 2.4, 0, 7); c.fillStyle = col('#ffffff'); c.fill(); c.restore(); };
  P.reg('a_hallenbad_meise', (c, o, t) => meise(c, o, t));
  P.reg('a_hallenbad_nest', (c, o, t) => { const F = ['#c9a25a', '#a8803e', '#e0bf7a']; for (let i = 0; i < 9; i++) line(c, [[-112 + i * 27, -46 - rnd(i) * 16], [-96 + i * 25, -16]], 10, F[i % 3]); meise(c, o, t);
    shape(c, smooth([[-124, -44], [-60, -26], [0, -20], [64, -26], [124, -46], [104, 6], [50, 26], [-50, 26], [-106, 4]]), '#b98f4c', { lw: 8, shW: 20 }); for (let i = 0; i < 16; i++) { const x = -104 + i * 13.6, y = -24 + rnd(i * 3) * 26; line(c, [[x - 20, y + 8 - rnd(i) * 14], [x + 22, y - 6 + rnd(i + 5) * 16]], 5, F[i % 3]); } line(c, [[-118, -34], [-146, -56]], 6, F[1]); line(c, [[116, -32], [148, -46]], 6, F[2]); });
  // Wickelgestell als Kabeltrommel im Dreiviertelblick: Stirnscheibe rechts, das Seil laeuft links herunter. w Drehung, griff Hoehe der Schiebestange, ende 1 = Seil haengt zum Boden
  P.reg('a_hallenbad_wickel', (c, o) => { const w = o.w || 0, Y = -262, RY = 206, RX = 84, st = (p, q, f) => { line(c, p, q + 11); line(c, p, q, f); }, rad = (x, y) => { shape(c, ell(x, y, 27), '#4a4f6a', { lw: 8, shW: 8 }); shape(c, ell(x, y, 11), '#d9a45a', { lw: 5, sh: false }); };
    st([[-140, Y], [-222, -30]], 20, '#a8692f'); st([[-140, Y], [-66, -30]], 20, '#a8692f'); rad(-222, -28); shape(c, ell(-140, Y, RX, RY), '#b8773a', { lw: 9, sh: false });
    if (o.ende) SN.strang(c, [[-96, Y + 120], [-150, -96], [-236, -54], [-360, -46], [-520, -46]], { farbe: 'seil', dick: 3, w: 78, kontur: 5 });
    for (let i = 0; i < 5; i++) { const x = -116 + i * 58, ry = RY - 22, rx = RX - 8; shape(c, ell(x, Y, rx, ry), '#cdb78f', { lw: 8, sh: false }); for (let j = 0; j < 9; j++) { const a = 1.95 + ((j / 9 + w * .05) % 1) * 2.4, X = x + Math.cos(a) * rx, V = Y + Math.sin(a) * ry; line(c, [[X + 9, V - 13], [X + 44, V + 13]], 6, '#94794a'); } }
    for (const [x, y, q] of [[-158, -330, 1], [-92, -418, .8], [-140, -190, .8]]) { c.save(); c.translate(x, y); c.scale(q, q); shape(c, smooth([[-26, 4], [-14, -12], [12, -14], [28, 0], [12, 12], [-12, 12]]), '#7f9a5f', { lw: 5, sh: false }); c.restore(); }
    shape(c, ell(150, Y, RX, RY), '#d9a05a', { lw: 10, shW: 30 }); shape(c, ell(150, Y, RX * .78, RY * .8), '#e6b873', { lw: 6, sh: false }); for (let i = 0; i < 6; i++) { const a = w + i * 1.0472; line(c, [[150, Y], [150 + Math.cos(a) * RX * .76, Y + Math.sin(a) * RY * .78]], 11, '#b8773a'); }
    st([[150, Y], [66, -30]], 22, '#d9a05a'); st([[150, Y], [232, -30]], 22, '#d9a05a'); if (o.griff) st([[196, -o.griff + 26], [268, -o.griff]], 15, '#6b7290'); rad(66, -28); rad(232, -28); shape(c, ell(150, Y, 21), '#8a90a6', { lw: 7, sh: false }); });
  // Menschenmenge, die den Kopf senken kann. senk 0..1 (sechs gemerkte Stufen je Reihe)
  P.reg('a_hallenbad_menge', (c, o) => { const M = o.b || 10, R = o.reihen || 3, S0 = o.saat || 10, W = M * 400, HO = 860, st = Math.round(clamp(o.senk || 0) * 6) / 6;
    const q = r => U.bild('HBM' + [M, R, S0, r, st], W * .5 + 200, HO * .5, x => { x.scale(.5, .5); x.translate(W / 2 + 200, HO - 20); const n = Math.round(M * 1.55); for (let i = 0; i < n; i++) { const j = 1 + (S0 * 5 + i * 7 + r * 10) % 24, a = rnd(i + r * 5 + S0) - .5; H.figur(x, 'm' + j, (i - (n - 1) / 2) * W / n + a * 90 + (r % 2) * 120, 0, 400, { dreh: a * 40 * (1 - st), pitch: st * 1.8, look: [0, st], emo: st > .3 ? 'neutral' : ['neutral', 'smile', 'happy', 'neutral'][i % 4], arms: st > .3 ? { L: [.18, .93, 'relax'], R: [-.05, .4, 'relax', 0, 'front', undefined, .7] } : 'down', noidle: true, noblink: true, freezeFace: true }); }
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(190,215,240,${.08 + (R - 1 - r) * .08 + (o.fern || 0)})`; x.fillRect(-W, -HO, 2 * W, 2 * HO); });
    for (let r = 0; r < R; r++) { const z = 1 - (R - 1 - r) * .07; c.save(); c.translate(0, -(R - 1 - r) * 78); c.scale(z, z); c.drawImage(q(r), -W / 2 - 200, -HO + 20, W + 400, HO); c.restore(); } });
  const menge = (k, x, y, b, o = {}) => k.prop('a_hallenbad_menge', { welt: [x, y, 0], b, weit: b / 2 + 1.5, gross: 4, schatten: 0, ...o });

  // ---------- Das Seil: Weltpunkte am Boden, am Handgelenk duenner. von / nach: Weltpunkt oder [figur, 'rechts'|'links'] ----------
  const VOLL = .15;
  const tau = (k, von, nach, o = {}) => { const K = k.q3 && k.q3.kam; if (!K) return; const fig = v => v && !Array.isArray(v[0]) && typeof v[0] === 'object', R = o.r || VOLL, D0 = o.duenn || .042;
    const P0 = v => { if (!fig(v)) return { p: [v[0], v[1], (v[2] || 0) + R] }; const f = v[0], g = f.gel && f.gel[SN.seiteVon(v[1])]; if (!g) return null; const hint = /^hinten/.test(g.eb || ''), z = f.z + (hint ? .26 : -.1); return { p: SN.zurueck(K, g.x, g.y, z), g, f }; };
    const a = P0(von), b = P0(nach); if (!a || !b) return; const mitte = (o.ueber || []).map(p => [p[0], p[1], (p[2] || 0) + R]), Q = [a.p, ...mitte, b.p], L = [], cr = (p, q, r, s, u) => p.map((_, i) => .5 * (2 * q[i] + (r[i] - p[i]) * u + (2 * p[i] - 5 * q[i] + 4 * r[i] - s[i]) * u * u + (3 * q[i] - p[i] - 3 * r[i] + s[i]) * u * u * u));
    for (let i = 0; i < Q.length - 1; i++) { const d = Math.hypot(...Q[i].map((v, j) => v - Q[i + 1][j])), n = Math.max(4, Math.ceil(d / .11)); for (let j = i ? 1 : 0; j <= n; j++) L.push(cr(Q[i - 1] || Q[i], Q[i], Q[i + 1], Q[i + 2] || Q[i + 1], j / n)); }
    let s = 0; const weg = L.map((p, i) => i ? s += Math.hypot(...p.map((v, j) => v - L[i - 1][j])) : 0), ges = s, rad = i => { let r = R; if (a.g) r = Math.min(r, lerp(D0, R, gl(weg[i] / (o.lang || 1.1)))); if (b.g) r = Math.min(r, lerp(D0, R, gl((ges - weg[i]) / (o.lang || 1.1)))); return r; };
    const V = L.map((p, i) => { const r = rad(i), bo = o.boden === undefined ? 0 : o.boden, z = o.stufen ? p[2] : Math.max(p[2] - (R - r) * 0, bo + r), q = k.p3(p[0], p[1], z); return { x: q.x, y: q.y, z: q.z, ppm: q.ppm, w: 2 * r * q.ppm, r, hoch: z - r }; }).filter(q => q.z > .35 && q.x > -900 && q.x < 2820); if (V.length < 3) return;
    if (!o.stufen) H.schicht(k, V.map(q => ({ x: q.x, y: q.y + q.w * .55, r: q.w * .9, z: q.z - .02 })), c => { c.globalAlpha = .26; for (let i = 1; i < V.length; i++) { const p = V[i - 1], q = V[i]; if (q.hoch > .25) continue; c.beginPath(); c.moveTo(p.x + p.w * .12, p.y + p.w * .44); c.lineTo(q.x + q.w * .12, q.y + q.w * .44); c.lineWidth = q.w * .72; c.lineCap = 'butt'; c.strokeStyle = '#2a1a3a'; c.stroke(); } }, { nurBild: true });
    const m = V[V.length >> 1]; H.schicht(k, V.map(q => ({ x: q.x, y: q.y, r: q.w * .62 + 10, z: q.z - q.r * .7 })), c => { SN.strang(c, V, { farbe: 'seil', dick: 3, kontur: clamp(m.ppm * .016, 2.5, 7) }); for (let i = 3; i < V.length - 2; i++) { const q = V[i], e = rnd(i * 3 + 1); if (e > .11 || q.r < VOLL * .8) continue; const p = V[i + 1], w = q.w, l = Math.atan2(p.y - q.y, p.x - q.x); c.save(); c.translate(q.x, q.y); c.rotate(Math.abs(l) > 1.57 ? l + Math.PI : l); c.translate(0, -w * (.14 + e)); shape(c, smooth([[-w * .42, w * .04], [-w * .26, -w * .13], [w * .1, -w * .16], [w * .42, -w * .02], [w * .2, w * .15], [-w * .12, w * .09]]), '#7f9a5f', { lw: clamp(w * .03, 1.6, 5), sh: false }); c.restore(); } });
    for (const [e, art] of [[a, 'knoten'], [b, 'schlaufe']]) if (e.g && !(/^hinten/.test(e.g.eb || ''))) { const g = e.g, w = 2 * D0 * e.f.ppm; H.schicht(k, [{ x: g.x, y: g.y, r: g.aw * 3 + w * 3, z: e.f.z - .2 }], c => { c.translate(g.x, g.y); c.rotate(g.ang - Math.PI / 2); SN.kringel(c, art, 'seil', 2.6, w * (art === 'knoten' ? 1 : .7), g.aw * 1.05, { fein: .7, locker: .9 }); }); } };

  // Buergermeister mit Wickelgestell davor; dir 1 = schiebt nach rechts (Bild)
  const SCHIEB = { L: [.02, .34, 'fist', 0, 'front', undefined, .95], R: [.02, .34, 'fist', 0, 'front', undefined, .95] };
  const BREIT = { L: [.95, -.12, 'palm', 0, 'mid'], R: [.95, -.12, 'palm', 0, 'mid'] };
  const GUCK = { L: [-.05, .34, 'fist', 0, 'front', undefined, .8], R: [.18, .93, 'relax'] }; // rechtes (eigenes) Handgelenk vor dem Bauch: im Bild links
  const reden = (k, o = {}) => A(k, 'bm', H.PL.MA.REDNER.welt, -45, { arms: BREIT, emo: 'smile', ...o });
  // vom Podest ueber die Stufen hinunter auf den Platz
  const podestSeil = (k, b) => tau(k, [b, 'rechts'], [-6.2, -.2, 0], { ueber: [[-11.05, -2.1, .78], [-10.4, -1.7, .52], [-9.2, -1.0, .06], [-7.6, -.5, 0]], stufen: 1, lang: .9 });

  // ==================== 1: Wickelgestell ====================
  Z('1', 'MA.t_rat', k => {
    const f = s => [-9.63 + .649 * s, -3.28 + .757 * s], a = f(3.05), b = f(1.95), v = [-.92, -1.07]; // Boden 4,8 m vor der Kamera; schiebt nach links
    H.leute(k, 10, 3, { x: [-7, -4.6], y: [2, 4.5], blick: -120, streu: 40 });
    k.prop('a_hallenbad_wickel', { welt: [[0, a[0] + v[0], a[1] + v[1]], [k.d, b[0] + v[0], b[1] + v[1], 'lin']], s: 1.5, w: -k.t * .5, griff: 222, breit: .8, tiefe: -.8 });
    A(k, 'bm', [[0, ...a], [k.d, ...b, 'lin']], 229, { legs: 'walk', arms: SCHIEB, tiefe: -.9, lean: -7, emo: [[0, 'strain'], [.6 * k.d, 'smile']], kopf: [[.55 * k.d, 0], [.8 * k.d, 40]] });
    k.sfx('squeak', .15, .3); k.sfx('squeak', .5 * k.d, .26);
  }, { mood: 'kapelle', cam: [1010, 560, 1.06] });

  Z('1.Darauf', 'MA.t_kiosk', k => {
    A(k, 'bm', [2.5, .55, 0], -20, { arms: { L: [.18, .93, 'relax'], R: [.5, .1, 'palm', 0, 'front', undefined, .6] }, emo: 'smile', kopf: [[.3, 10], [.9, -45]] });
    k.prop('a_hallenbad_wickel', { welt: [4.0, -.35, 0], s: 1.8, w: k.t * .35, breit: 1 });
    k.sfx('rumble', .1, .2);
  }, { cam: [[0, 990, 560, 1.12], [1.6, 990, 540, 1.2]] });

  Z('1.Baumstamm', 'MA.t_hoch', k => {
    tau(k, [1.4, 1.1], [-8.6, -.6], { ueber: [[-.6, .5], [-2.6, 1.1], [-4.6, .3], [-6.6, .5]] });
    k.prop('a_hallenbad_wickel', { welt: [1.95, 1.3, 0], s: 1.6, griff: 210, breit: .9 });
    A(k, 'bm', [3.2, 1.1, 0], 185, { arms: SCHIEB, emo: 'smile' });
    const steig = (n, x, y0, y1, t0, d) => { const yt = lerp(y0, y1, .5), h = k.p3(x, yt, 0).ppm * .34; A(k, n, [[t0, x, y0], [t0 + d, x + .1, y1, 'lin']], y1 > y0 ? 88 : -92, { legs: 'walk', arms: 'walk', dy: [[t0 + d * .22, 0], [t0 + d * .5, -h], [t0 + d * .78, 0]], look: [0, .6] }); };
    steig('m5', -3.6, -.6, 1.9, -.25 * k.d, 1.2 * k.d); steig('m9', -5.6, 1.7, -.9, -.1 * k.d, 1.25 * k.d); steig('m14', -1.5, 2.1, -.4, .1 * k.d, 1.2 * k.d);
    for (const [n, x, y, b] of [['m2', -7.95, -.02, -80], ['m17', -6.85, .34, -110]]) H.sitz(k, n, { welt: [x, y, 0], blick: b, z: .34 }, { emo: 'neutral', kopf: n === 'm2' ? 35 : -30 });
    H.leute(k, 12, 6, { x: [-9, -1], y: [3.2, 5.6], streu: 80 });
  }, { cam: [1010, 560, 1.16] });

  Z('1.dreißig', 'MA.t_rosi', k => {
    const n = [5.0, 1.55]; k.prop('e10_rolle', { welt: n, s: 1.75, breit: 1 });
    k.prop('a_hallenbad_nest', { welt: [n[0] - .02, n[1] - .14, 1.06], s: 1.2, schatten: 0, kopf: [[.2, .6], [.5, -.8], [.9, -.8], [1.15, .5]], auf: [[.15, 0], [.4, 1]], piep: k.t > .3 && k.t < .7 ? Math.sin(k.t * 40) : 0 });
    k.sfx('chirp', .3, .35); k.sfx('chirp', .85, .2);
  }, { cam: [[0, 960, 560, 1.22], [1.5, 960, 545, 1.3]] });

  Z('2', 'MA.t_kiosk', k => {
    H.gang(k, 'm20', [9.3, 1.1], [7.9, 1.9], 0, k.d + .6); H.gang(k, 'm8', [10.5, .4], [9.1, 1.2], 0, k.d + .6);
    k.prop('a_hallenbad_wickel', { welt: [4.6, .75, 0], s: 2.3, breit: 1.1, ende: 0 });
    A(k, 'bm', [2.75, .2, 0], -68, { arms: 'hips', emo: 'smile', noblink: true });
    k.prop('a_hallenbad_meise', { welt: [4.42, .7, 2.52], s: .8, schatten: 0, kopf: .4 });
  }, { weg: .5, cam: [960, 540, 1.05] });

  // ==================== 3: Knoten und Schlaufe ====================
  H.bild('3', k => { H.handgelenk(k, { wer: 'bm', seite: 'rechts', ort: 'markt', schnuere: [{ farbe: 'seil', dick: 3, zug: .2, ende: 'knoten' }], nah: [[0, .74], [1.2, .8]] }); k.sfx('creak', .1, .3); }, { grund: 'blau' });

  Z('3.Schlaufe', 'MA.t_rosi', k => {
    const w = Math.sin(k.t * 9) * .07, r = A(k, 'rosi', [4.75, 1.35, 0], -78, { emo: [[0, 'smile'], [.5 * k.d, 'proud']], look: [[0, .3, .8], [.6 * k.d, .2, .8], [.72 * k.d, 0, 0]], pitch: [[0, .7], [.6 * k.d, .7], [.75 * k.d, 0]], arms: { L: [-.42 + w, .42, 'fist', 0, 'front', undefined, .8], R: [.05, .4, 'fist', 0, 'front', undefined, .75] } });
    tau(k, [1.0, 2.4], [r, 'links'], { ueber: [[2.6, .9], [4.2, .75], [5.6, .8]], lang: 1.3 });
    const g = r.gel && r.gel.L; if (g) H.schicht(k, [{ x: g.hx + .09 * r.ppm, y: g.hy + .03 * r.ppm, r: .3 * r.ppm, z: r.z - .35 }], c => { const x = g.hx + .07 * r.ppm, y = g.hy + .0 * r.ppm, z = r.ppm / 400; c.save(); c.translate(x, y); c.scale(z * 1.15, z * 1.15); P.draw(c, 'e10_tuch', {}, k.t); c.restore(); T.hand(c, 'fist', g.hx, g.hy - .01 * r.ppm, g.ang, -1, g.aw / 54, U.cast.rosi.skin); });
  }, { cam: [[0, 980, 500, 1.12], [2.4, 980, 480, 1.22]] });

  Z('3.Weiter', 'MA.t_hoch', k => {
    const e = gl(k.t / Math.min(1.9, .7 * k.d)), s = 1 - e, b = A(k, 'bm', [[0, -3.4, .4], [Math.min(1.9, .7 * k.d), -6.6, .0, 'lin']], 187, { legs: [[0, 'walk'], [Math.min(1.9, .7 * k.d), 'stand']], arms: { L: [.2, .7, 'fist'], R: [.55, -.72 + Math.sin(k.t * 9) * .06, 'open', 0, 'mid'] }, emo: [[0, 'happy'], [Math.min(1.9, .7 * k.d) + .1, 'surprised']], lean: [[Math.min(1.9, .7 * k.d) - .1, 0], [Math.min(1.9, .7 * k.d) + .12, -9], [Math.min(1.9, .7 * k.d) + .4, 0]] });
    H.leute(k, 13, 6, { x: [-9, -.5], y: [2.4, 5.4], abstand: 1.5, blick: -100, arms: 'down' });
    tau(k, [b, 'rechts'], [4.9, 1.5], { ueber: [[lerp(-2.4, -5.0, e), .3 - s * .5, 0], [lerp(-1.4, -3, e), .35 + s * 1.0, 0], [lerp(-.1, -.6, e), .7 - s * .9, 0], [lerp(1.3, 1.9, e), 1.05 + s * .9, 0], [3.4, 1.3 - s * .7, 0]], lang: 1.3 });
    k.sfx('streng', Math.min(1.9, .7 * k.d) - .1, .35);
  }, { cam: [890, 540, 1.25] });

  Z('3.Deshalb', 'MA.t_rat', k => { // am Fuss der Treppe, weiter reicht das Seil nicht
    const sch = Math.sin(k.t * 13) * .045, h = .46 * k.d, R1 = { R: [.0, .16 + sch, 'fist', 0, 'front', undefined, .95], L: [.05, .72, 'fist', 0, 'back', undefined, -.45] }, R2 = { ...R1, R: [.2, .16 + sch, 'fist', 0, 'mid', undefined, -.72] }, ab = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
    A(k, 'm10', [-9.45, -3.7, .125], 52, { emo: 'happy', arms: [[0, { ...ab, R: [.0, .4 + sch, 'fist', 0, 'front', undefined, .9] }], [h, ab]] });
    A(k, 'm12', [-8.08, -2.08, 0], 226, { emo: 'smile', arms: [[0, ab], [.2, { ...ab, R: [.0, .42 - (k.t > h + .3 ? sch : 0), 'fist', 0, 'front', undefined, .9] }]] });
    const b = A(k, 'bm', [-8.72, -2.72, 0], 228, { legs: 'walk', freq: 2.1, emo: 'happy', noblink: true, lean: -8, arms: [[0, R1], [h, R2]], kopf: [[h - .1, 6], [h + .5, 75]] });
    tau(k, [b, 'rechts'], [-4.2, 1.9], { ueber: [[-7.5, -2.55, 0], [-6.1, -1.0, 0]], lang: 1.0 });
    k.sfx('skid', .1, .18); k.sfx('skid', .5 * k.d, .15);
  }, { weg: [.5, .8], cam: [1050, 560, 1.12] });

  // ==================== 4 und 5: Rede ====================
  Z('4', 'MA.t_treppe', k => {
    const b = reden(k, { emo: 'happy', tilt: [[0, 0], [.6, 5], [1.3, -4]], kopf: [[.9, 0], [1.5, 24]] });
    podestSeil(k, b); k.sfx('horn', .05, .16);
  }, { cam: [960, 520, 1.05] });

  const volk = (k, senk, o = {}) => { // Platz voller Leute, Blick zum Rathaus; senk = Koepfe unten 0..1
    const q = { senk };
    menge(k, 6.5, 2.2, 22, { reihen: 3, saat: 7, fern: .2, ...q }); menge(k, 3.2, 1.2, 17, { reihen: 3, saat: 4, fern: .12, ...q }); menge(k, .8, .5, 14, { reihen: 3, saat: 11, fern: .05, ...q }); menge(k, -1.4, -.2, 11, { reihen: 3, saat: 16, ...q });
    const kopf = { pitch: senk * 1.8, look: [0, senk], noblink: true }, arm = senk > .3 ? { L: [.18, .93, 'relax'], R: [-.02, .42, 'relax', 0, 'front', undefined, .7] } : 'down';
    H.leute(k, 10, 13, { x: [-6.0, -2.8], y: [-4.2, 3.6], blick: 187, streu: 12, abstand: 1.0, arms: arm, ...kopf });
    A(k, 'jule12', [-7.1, -1.75, 0], 185, { emo: 'neutral', arms: arm, ...kopf }); H.du(k, [-7.0, -.7, 0], 190, { emo: senk > .3 ? 'neutral' : 'curious', arms: senk > .3 ? { L: [-.02, .42, 'relax', 0, 'front', undefined, .7], R: [.18, .93, 'relax'] } : 'down', ...kopf }); };
  Z('4.verspreche', 'MA.t_volk', k => { volk(k, 0); const b = A(k, 'bm', H.PL.MA.REDNER.welt, 8, { arms: BREIT, emo: 'happy', tilt: [[0, 0], [.7, 5], [1.3, -4]] }); tau(k, [b, 'rechts'], [-11.6, -4.5, .75], { ueber: [[-11.2, -3.0, .75]], stufen: 1 }); });
  Z('5', 'MA.t_volk', k => { volk(k, gl((k.t - .28 * k.d) / (.3 * k.d))); }, { weg: .8, mood: 'pause', cam: [1010, 590, 1.2] });

  H.bild('5.Handgelenke', k => H.handgelenke(k, { n: 300 }));
  H.bild('6', k => H.handgelenke(k, { n: 300, fliege: 1 }));

  Z('7', 'MA.t_treppe', k => { const b = reden(k, { emo: 'smile', arms: [[0, BREIT], [.55 * k.d, { ...BREIT, R: [.2, .02, 'fist', 0, 'front', undefined, .75] }]], kopf: [[.12, 0], [.5, 30]], look: [[.1, 0, 0], [.4, .7, .7]], noblink: true }); podestSeil(k, b); }, { weg: .5, mood: 'pause', cam: [960, 420, 1.15] });
  Z('7.bisschen', 'MA.t_treppe', k => { const b = reden(k, { emo: [[0, 'smile'], [.6, 'awkward']], arms: [[.1, { ...BREIT, R: [.2, .02, 'fist', 0, 'front', undefined, .75] }], [.75, { L: [.6, .5, 'relax'], R: [.6, .5, 'relax'] }], [1.3, KI]], kopf: [[0, 30], [.5, 5]], look: [[0, .7, .7], [.35, 0, .1], [1.1, -.7, 0]], noblink: true }); podestSeil(k, b); }, { weg: .5, cam: [960, 400, 1.36] });

  // ==================== 8 bis 11: Jule und DU in der Menge ====================
  const HINTEN = (k, senk = 1) => { menge(k, -6.0, 5.2, 13, { reihen: 3, saat: 5, fern: .1, senk }); H.leute(k, 14, 6, { x: [-8.6, -3.2], y: [1.4, 3.4], blick: 215, streu: 22, abstand: 1.05, pitch: senk * 1.1, look: [0, senk], noblink: true }); };
  const GELENK = s => ({ [s]: [-.02, .36, 'relax', 0, 'front', undefined, .75], [s === 'L' ? 'R' : 'L']: [.18, .93, 'relax'] });
  const j_haut = U.cast.jule12.skin, JU = [-5.3, -.55, 0], DU = [-4.05, -.5, 0];
  Z('8', 'MA.t_reihe', k => { HINTEN(k); A(k, 'jule12', JU, -55, { emo: 'deadpan', arms: GELENK('L'), pitch: 1.5, look: [0, 1], noblink: true, kopf: [[0, 0], [.5 * k.d, 14]] }); H.du(k, DU, 220, { arms: GELENK('R'), pitch: [[0, .8], [.45 * k.d, .8], [.75 * k.d, .1]], look: [[0, 0, .9], [.4 * k.d, 0, .9], [.6 * k.d, -.6, 0]] }); }, { mood: 'neugierig' });
  const LEHR = { L: [.18, .93, 'relax'], R: [.5, .02, 'palm', 0, 'front', undefined, .6] }, OHR = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  Z('9', 'MA.t_reihe', k => { HINTEN(k); A(k, 'jule12', JU, -50, { emo: 'deadpan', arms: GELENK('L'), pitch: 1.5, look: [0, 1] }); H.du(k, DU, [[0, 215], [.7, 285]], { emo: 'smile', arms: [[0, 'down'], [.25, LEHR]] }); }, { weg: .4, cam: [1060, 520, 1.1] });
  Z('9.Morgen', 'MA.t_reihe', k => { HINTEN(k); const t = .35; A(k, 'jule12', JU, [[t, -50], [t + .7, -68]], { emo: [[0, 'deadpan'], [t, 'smile']], arms: 'down', pitch: [[t, 1.5], [t + .5, 0]], look: [[t, 0, 1], [t + .3, 0, 0]] }); H.du(k, DU, 285, { emo: 'smile', arms: [[0, LEHR], ['9$+.1', OHR]], tilt: [['9$', 0], ['9$+.5', 6]] }); }, { weg: .5, cam: [960, 470, 1.2] });

  H.bild('10', k => { H.handgelenke(k, { n: 1 }); k.sfx('tick', k.at('10$', -.1), .18); });

  Z('11', 'MA.t_reihe', k => { HINTEN(k, 0); A(k, 'jule12', JU, -66, { emo: 'deadpan', kopf: 0 }); H.du(k, DU, 285, { emo: [[0, 'neutral'], [.45 * k.d, 'sad']], arms: 'down', look: [[0, 0, .9], [.4 * k.d, 0, .8], [.55 * k.d, 0, 0]], pitch: [[0, 1.5], [.36 * k.d, 1.5], [.52 * k.d, 0], [.68 * k.d, 1], [.84 * k.d, 0]] }); }, { weg: .5, cam: [1130, 460, 1.2] });
  Z('11.Kommentare', 'MA.t_reihe', k => { HINTEN(k, 0); const j = A(k, 'jule12', JU, -68, { emo: [[0, 'deadpan'], ['11.wer', 'smug']], arms: [[0, 'down'], [.12, { L: [.42, .3 + (k.t > .6 ? Math.max(0, Math.sin((k.t - .6) * 7)) * .07 * (k.t < 1.5 ? 1 : 0) : 0), 'fist', 0, 'front', undefined, .6], R: [.18, .93, 'relax'] }]], noblink: true }); if (k.t > .42 && j.gel) { const g = j.gel.L; H.schicht(k, [{ x: g.hx, y: g.hy, r: .4 * j.ppm, z: j.z - .3 }], c => { c.translate(g.hx, g.hy); const z = j.ppm / 400 * 1.22; c.scale(z, z); c.translate(4, 7); shape(c, T.rr(-17, 4, 26, 66, 13), j_haut, { lw: 7, sh: false }); shape(c, T.rr(-42, -30, 74, 56, 24), j_haut, { lw: 7, shW: 8 }); for (const y of [-14, 0, 13]) line(c, [[-40, y], [-14, y]], 4.5, '#2a2140'); }); } H.du(k, DU, 275, { emo: 'smile', kopf: [[.3, 0], [.8, -30], [1.6, -30], [2.0, 0]] }); k.sfx('pop', .35, .25); }, { weg: .5, cam: [900, 520, 1.1] });
};
