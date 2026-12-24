// Kapitel 19 schwan (Teil D): Nummer sieben, das leere Schild, der leere Platz, Defekt, das Loch.
// Fahrten: sets/fahrten/e2d_see_db.py (db1-db19). DU ist lautlos: nur Umgebung klingt. Hals steht aussen im Bild immer rechts.
const DU = 'du13';
module.exports = (S, R) => {
  const { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK } = R;
  const See = require('../e2d_see')(R), WZ = See.WZ, sin = Math.sin, V = 'e2d_see_', im = See.im;
  // ---------- Requisiten ----------
  // Hand von oben, die etwas auf den Tresen legt. Ursprung = Fingerspitzen, Aermel laeuft nach unten aus dem Bild
  P.reg('e2d_db_hand', (c, o) => {
    tube(c, [30, 150], [70, 330], [40, 620], 118, o.aermel); shape(c, rr(-34, 128, 128, 46, 16), shade(o.aermel, .16), { shW: 14 });
    shape(c, smooth([[-34, 136], [-46, 78], [-30, 40], [28, 30], [84, 46], [94, 92], [84, 138]]), o.haut, { shW: 24 });
    for (const [x, y, w] of [[-30, 12, -7], [2, -6, -2], [36, -2, 4], [68, 18, 10]]) { c.save(); c.translate(x, 66); c.rotate(w * Math.PI / 180); shape(c, rr(-16, y - 62, 32, 78 - y, 16), o.haut, { lw: 8, shW: 8 }); c.restore(); }
    c.save(); c.translate(-38, 96); c.rotate(-.75); shape(c, rr(-17, -62, 34, 74, 17), o.haut, { lw: 8, shW: 10 }); c.restore(); });
  // Reiher mit drehbarem Kopf: o.kopf -1 (links) .. 1 (rechts)
  P.reg('e2d_db_reiher', (c, o, t) => {
    const w = sin(t * .7) * 2, q = o.kopf === undefined ? 1 : o.kopf, H = [58 + w, -392], b = Math.abs(q) < .16 ? .16 * (q < 0 ? -1 : 1) : q;
    for (const x of [-9, 12]) { line(c, [[x, 0], [x + 3, -92], [x - 2, -170]], 13); line(c, [[x, 0], [x + 3, -92], [x - 2, -170]], 6, '#c9a94a'); }
    shape(c, smooth([[-100, -150], [-60, -218], [10, -252], [56, -226], [50, -180], [0, -150], [-50, -146]]), '#8fa3b8', { shW: 26 }); shape(c, smooth([[-112, -140], [-60, -200], [6, -214], [-20, -168], [-70, -146]]), '#5f7690', { lw: 7, sh: false });
    tube(c, [38, -218], [96, -300], [H[0] - 6 * q, H[1] + 8], 24, '#dfe6ee'); c.save(); c.translate(H[0], H[1]); line(c, [[-16 * b, -6], [-74 * b, 12]], 9);
    shape(c, poly([[18 * b, -8], [104 * b, 10], [18 * b, 14]]), '#e8a93c', { lw: 7, sh: false }); shape(c, ell(0, 0, 26, 22), '#f2f5f8', { lw: 8, sh: false }); line(c, [[-24 * b, -14], [14 * b, -14]], 8);
    for (const d of Math.abs(q) < .5 ? [-1, 1] : [0]) { c.fillStyle = col(INK); c.beginPath(); c.arc(10 * b + d * 9, -1, 4.5, 0, 7); c.fill(); } c.restore(); });
  // Sprudel im Loch: h = Staerke 0..1; teil 'hinten' (hinter dem Bein) oder 'vorn'. Zungen, die nach aussen kippen, Schaum am Fuss, Tropfen
  P.reg('e2d_db_quell', (c, o, t) => { const h = clamp(o.h || 0); if (h < .03) return; const vorn = o.teil === 'vorn', B = 46 + 26 * h;
    for (const [x, w, g, i] of vorn ? [[-34, -62, .5, 1], [30, 58, .58, 2]] : [[-30, -84, .85, 3], [34, 92, .9, 4], [-12, -30, 1.15, 5], [16, 34, 1.05, 6]]) {
      const H = (34 + 150 * h) * g * (1 + sin(t * 9 + i * 2.1) * .16), W = w * (.6 + .5 * h) * (1 + sin(t * 6 + i) * .08), q = Math.sign(w), d = 9 + 9 * h;
      shape(c, smooth([[x - d * 1.3, 8], [x + W * .22 - q * d * .7, -H * .55], [x + W * .6, -H * .98], [x + W * 1.02, -H * .82], [x + W * 1.12, -H * .58], [x + W * .8, -H * .7], [x + W * .5 + q * d * .4, -H * .42], [x + d * 1.3, 8]]), '#a5e3f2', { lw: 7, shW: 8 });
      line(c, [[x, -H * .12], [x + W * .3, -H * .6], [x + W * .62, -H * .84]], 5, '#f4fdff'); }
    const F = Array.from({ length: 7 }, (_, i) => { const a = (vorn ? 0 : Math.PI) + (i + .5) / 7 * Math.PI, r = (8 + 7 * rnd(i + 3)) * (.7 + .5 * h) * (1 + sin(t * 8 + i * 1.9) * .18); return [Math.cos(a) * B * 1.15, sin(a) * B * .42 + 12, r]; });
    for (const [f, e] of [[INK, 4], ['#f4fdff', 0]]) { c.fillStyle = col(f); for (const [x, y, r] of F) { c.beginPath(); c.arc(x, y, r + e, 0, 7); c.fill(); } }
    for (let i = 0; i < 5; i++) { const u = (t * 1.5 + rnd(i + (vorn ? 11 : 31))) % 1, q = i % 2 ? 1 : -1, x = q * (30 + u * (40 + rnd(i) * 70) * (.6 + h)), y = -(40 + 150 * h) * 3.4 * u * (1 - u) * (.6 + .5 * rnd(i + 5)) + 10 * u, r = 8 * (1 - u * .4); shape(c, ell(x, y, r * 1.2, r * 1.5), '#d8f5fc', { lw: 3, sh: false }); } });
  const sprudel = (k, h, teil) => { const q = k.p3(...im('m1', [-.12, .35, .06])), c = k.ctx; c.save(); c.translate(q.x, q.y); c.scale(q.ppm / 400, q.ppm / 400); P.draw(c, 'e2d_db_quell', { h, teil }, k.t); c.restore(); };
  // Schuh und Hosenbein stecken im Loch: vom Knie bis zur Bohle (in der Welt gerechnet). ruck = m
  const bein = (k, a0, ruck = 0) => { const sp = k.E.cast[DU], a = im('m1', [-.38, .42, .46 + ruck]), b = im('m1', [-.13, .35, .05]), A = k.p3(...a), B = k.p3(...b), f = B.ppm / 400, c = k.ctx, u = p => [(p.x - B.x) / f, (p.y - B.y) / f], q = u(A), h = u(k.p3(...im('m1', [-.70, .46, .43])));
    const zacken = L => { for (const [x, y, w] of L) { c.save(); c.translate(x, y); c.rotate(w * Math.PI / 180); shape(c, poly([[-15, 8], [0, -30], [15, 8]]), '#a98a5c', { lw: 6, sh: false }); c.restore(); } };
    c.save(); c.translate(B.x, B.y); c.scale(f, f);
    zacken([[-44, -8, -24], [-14, -20, -8], [22, -20, 10], [48, -8, 22]]); tube(c, h, q, [0, 10], 62, sp.pants || '#3b3f63'); zacken([[-52, 14, -30], [-28, 26, 12], [8, 30, -8], [40, 20, 24]]); c.restore(); };
  // Freies Bein in der Welt gerechnet: Huefte -> Knie -> Schuh. F = Sohle unterm Ballen, w = Neigung des Schuhs (Grad)
  const beinFrei = (k, v, H, K, F, w = 0) => { const sp = k.E.cast[DU], A = k.p3(...im(v, H)), Q = k.p3(...im(v, K)), Z = k.p3(...im(v, F)), f = Z.ppm / 400, c = k.ctx, g = w * Math.PI / 180, u = p => [(p.x - Z.x) / f, (p.y - Z.y) / f], an = [-34 * Math.cos(g) + 44 * sin(g), -34 * sin(g) - 44 * Math.cos(g)];
    c.save(); c.translate(Z.x, Z.y); c.scale(f, f); tube(c, u(A), u(Q), an, 60, sp.pants || '#3b3f63'); c.rotate(g); c.translate(-34, -16);
    shape(c, q => { q.moveTo(-30, -34); q.lineTo(24, -34); q.quadraticCurveTo(38, -18, 66, -12); q.quadraticCurveTo(78, -4, 74, 8); q.lineTo(-32, 8); q.closePath(); }, sp.shoes || '#ff7a3c', { shW: 16, lw: 8 }); shape(c, rr(-36, 2, 114, 14, 7), sp.sole || '#ffffff', { lw: 7, sh: false }); c.restore(); };
  // Figur ohne ihre eigenen Beine: erst messen, dann beine() malen, dann Rumpf, Arme und Haende darueber
  const ohneBeine = (k, zeichne, beine) => { const c = k.ctx; c.save(); c.beginPath(); c.rect(-9, -9, 1, 1); c.clip(); const a = zeichne(); c.restore(); beine(a); const h = a.hip, m = a.ppm; c.save(); c.beginPath(); c.rect(h[0] - 1.6 * m, h[1] - 2.5 * m, 3.2 * m, 2.5 * m + .04 * m);
    for (const p of [a.handL, a.handR]) { const y = p[1] + .06 * m; c.moveTo(p[0] + .19 * m, y); c.arc(p[0], y, .19 * m, 0, 7); } c.clip(); zeichne(); c.restore(); return a; };
  // Ring auf dem Wasser als ein Zug (fuer Nahaufnahmen)
  const ring = (k, u, l, r0, r1, n = 3) => k.draw(c => { for (let i = 0; i < n; i++) { const q = (k.t * .75 + i / n) % 1, r = r0 + (r1 - r0) * q; c.globalAlpha = .6 * (1 - q) * Math.min(1, q * 6); c.beginPath(); let m = 1; for (let j = 0; j <= 60; j++) { const g = j / 60 * 6.2832, w = im('m1', [u + Math.cos(g) * r, l + sin(g) * r, 0]), p = k.p3(w[0], w[1], WZ + .005); c[j ? 'lineTo' : 'moveTo'](p.x, p.y); m = p.ppm; } c.strokeStyle = '#eafaff'; c.lineWidth = Math.max(2, .012 * m); c.stroke(); } });
  // Der Boden in m1 steht schon ganz unter Wasser. Hier laeuft es erst ein: ausserhalb von radius (m, ums Loch) wird trockener Boden gemalt.
  let nassE = null; const trocken = (k, radius) => k.draw(c => { const q = k.q3; if (!q.tiefe) return; q.tiefe(); const { createCanvas } = require('@napi-rs/canvas'), K = q.kam, Z = q.z, W = 1920, H = 1080, f = 1 / K[12], s = See.S.m1, g = s.kurs * Math.PI / 180, cs = Math.cos(g), sn = sin(g); nassE = nassE || createCanvas(W, H); const e = nassE.getContext('2d'), I = e.createImageData(W, H), D = I.data, O = q.roh;
    for (let y = 0; y < H; y++) { const vy = (y + .5 - H / 2) * f; for (let x = 0; x < W; x++) { const j = y * W + x, z = Z[j]; if (z > 4) continue; const vx = (x + .5 - W / 2) * f, wz = K[2] + z * (K[5] * vx + K[8] * vy + K[11]); if (Math.abs(wz - WZ) > .035) continue;
      const dx = K[0] + z * (K[3] * vx + K[6] * vy + K[9]) - s.x, dy = K[1] + z * (K[4] * vx + K[7] * vy + K[10]) - s.y, u = dx * cs + dy * sn, l = -dx * sn + dy * cs; if (Math.abs(u) > .72 || Math.abs(l) > .78) continue;
      const a = Math.atan2(l - .34, u + .12), d = Math.hypot(u + .12, l - .34) - radius * (1 + .13 * sin(a * 3 + 1) + .07 * sin(a * 7 + k.t * 3)), b = Math.min(1, d / .012); if (b <= -1.6) continue; const n = j * 4;
      if (b <= 0) { D[n] = 214; D[n + 1] = 244; D[n + 2] = 250; D[n + 3] = 200 * (1 + b / 1.6); continue; }
      const h = clamp((O[n] * .3 + O[n + 1] * .59 + O[n + 2] * .11) / 128, .62, 1.12), fu = Math.abs(((u / .32 + 9.5) % 1) - .5) < .02 ? .8 : 1; D[n] = 190 * h * fu; D[n + 1] = 176 * h * fu; D[n + 2] = 132 * h * fu; D[n + 3] = 255 * b; } }
    e.putImageData(I, 0, 0); c.drawImage(nassE, 0, 0); });
  // ---------- Stellung ----------
  const wipp = (k, z = 1.03, a = 5) => k.cam(Array.from({ length: Math.ceil(k.d / .25) + 2 }, (_, i) => [i * .25, 960 + sin(i * .25 * 1.3) * a * .6, 540 + sin(i * .25 * 2.1) * a, z]));
  const du = (k, v, o) => See.sitzt(k, DU, v, 'du', { emo: 'deadpan', ...o });
  const kanne = (k, v, o) => k.prop('e2d_kanne', { welt: im(v, 'kanne'), tiefe: -.1, schatten: .5, ...o });
  const spr = k => { const s = k.E.cast[DU]; return { aermel: s.top || '#1f9d8f', haut: s.skin || '#e9b48a' }; };
  // Windstriche quer durchs Bild und ein paar Blaetter; a, b = Zeitfenster, r = 1 nach rechts
  const wind = (k, a, b, r = 1) => k.draw(c => { const t = k.t; if (t < a || t > b + .5) return; c.save(); c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const t0 = a + rnd(i + 3) * Math.max(.1, b - a - .2), u = (t - t0) / .5; if (u <= 0 || u >= 1) continue; const y = 120 + i * 112 + rnd(i) * 50, x = (r > 0 ? -300 : 2220) + r * EASE.out(u) * 2300, L = 330 * sin(u * Math.PI); c.globalAlpha = .95 * sin(u * Math.PI); c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.beginPath(); c.moveTo(x - r * L, y); c.bezierCurveTo(x - r * L * .6, y - 26, x - r * L * .3, y + 26, x, y); c.stroke(); }
    c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const u = (t - a - i * .13) / .95; if (u <= 0 || u >= 1) continue; c.save(); c.translate((r > 0 ? -60 : 1980) + r * u * 2060, 220 + i * 150 + sin(u * 9 + i) * 60); c.rotate(u * 9 + i); shape(c, smooth([[-20, 0], [0, -10], [22, 0], [0, 10]]), ['#6fb03c', '#a6cf55', '#e0a83c'][i % 3], { lw: 4, sh: false }); c.restore(); } c.restore(); });
  const hell = (k, f = '#5e584c') => k.draw(c => { c.globalCompositeOperation = 'color-dodge'; c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); });

  // 1 "Die Schwaene liegen am anderen Ufer." Weisse in Reihe, vorn die alte Sieben. DU kommt ueber den Steg.
  S(1, V + 'verleih', { fahrt: V + 'db1', off: -.24 }, k => {
    k.trans('fade', .25); k.mood('schleich'); k.weg([0, 1, 'lin']);
    See.wellen(k, 6, 141, { r0: 1.6, r1: 3.4, a: .3 }); See.wellen(k, 11.3, 141, { r0: 1.6, r1: 3, a: .22, tempo: .28 });
    k.actor(DU, { welt: [[0, 5.5, 143.4], [k.d, 8.2, 143.4, 'lin']], blick: 0, ruhig: true, legs: 'walk', arms: 'walk', emo: 'neutral', look: [.2, 0] });
    k.sfx('chirp', .5, .25);
  });
  // 2 "Der Verleih hat zu." DU liest das Schild. Lange.
  S([1, 'Der'], V + 'verleih', { fahrt: V + 'db2', off: -.12 }, k => {
    const z = k.w('zu'); k.weg([0, .35, 'lin']); k.cam([930, 500, 1.12]);
    hell(k);
    k.actor(DU, { welt: [15.42, 149.72, .12], zu: [15.0, 150.9], ruhig: true, emo: 'deadpan', look: [[0, -.3, -.5], [z, -.3, -.5], [z + .12, -.4, .5]], kopf: [[0, -14], [z + .1, -14], [z + .4, -8]], arms: 'behind', noblink: k.t < z });
  });
  // 3 "Du legst Geld hin" Tresen von oben: Schein, zwei Muenzen, dann geraderuecken
  S([1, 'Du'], V + 'verleih', { fahrt: V + 'db3', off: -.22 }, k => {
    k.weg(.5); k.cam([[0, 960, 540, 1.04], [k.d, 975, 530, 1.1, 'lin']]); hell(k, '#6a6354');
    const Z = 1.172, a = k.w('legst'), b = k.w('hin') - .05, w = k.kf([[0, 17], [b, 17], [b + .3, 0, 'io']]) * Math.PI / 180, HK = [[0, 14.9, 150.3, .16], [a, 14.98, 150.6, .02, 'out'], [a + .24, 15.13, 150.63, .06], [a + .36, 15.14, 150.55, .04], [b, 15.03, 150.6, .01], [b + .3, 15.0, 150.62, .01], [b + .55, 15.1, 150.2, .2, 'in']], h = k.kf(HK), an = k.t < a ? 0 : 1, M = [14.95 + (an ? 0 : h[0] - 14.98), 150.66 + (an ? 0 : h[1] - 150.6)];
    const pt = (x, y, h = 0) => { const q = k.p3(M[0] + x * Math.cos(w) - y * sin(w), M[1] + x * sin(w) + y * Math.cos(w), Z + h); return [q.x, q.y]; };
    const muenze = (x, y, t0, f, r) => { const u = k.kf([[t0 - .12, 0], [t0, 1, 'in']]); if (u <= 0) return; k.draw(c => { const q = k.p3(M[0] + x, M[1] + y, Z + .008 + (1 - u) * .1), m = q.ppm * r; c.save(); c.globalAlpha = .28; c.fillStyle = '#2a1430'; c.beginPath(); c.ellipse(q.x + 5, q.y + 7 + (1 - u) * 40, m, m * .55, 0, 0, 7); c.fill(); c.globalAlpha = 1; shape(c, ell(q.x, q.y + 5, m, m * .55), shade(f, .25), { lw: 5, sh: false }); shape(c, ell(q.x, q.y, m, m * .55), f, { lw: 5, sh: false }); shape(c, ell(q.x, q.y, m * .62, m * .34), '#fff0b0', { lw: 3, sh: false }); c.restore(); }); };
    k.draw(c => { const s = an ? 0 : h[2] - .02, q = [[-.13, -.065], [.13, -.065], [.13, .065], [-.13, .065]]; c.save(); c.globalAlpha = .26; c.fillStyle = '#2a1430'; c.beginPath(); q.forEach(([x, y], i) => { const g = pt(x, y); c[i ? 'lineTo' : 'moveTo'](g[0] + 8, g[1] + 10 + s * 500); }); c.fill(); c.globalAlpha = 1; shape(c, poly(q.map(([x, y]) => pt(x, y, s))), '#8fc7e8', { lw: 5, sh: false }); shape(c, poly([[-.112, -.05], [.112, -.05], [.112, .05], [-.112, .05]].map(([x, y]) => pt(x, y, s))), '#cbe6f5', { lw: 3, sh: false }); const m = pt(0, 0, s); shape(c, ell(m[0], m[1], 34, 20), '#8fc7e8', { lw: 3, sh: false }); c.restore(); });
    muenze(.19, .02, a + .24, '#f0b93c', .03); muenze(.2, -.075, a + .36, '#d9dde8', .034);
    const H = k.p3(h[0], h[1], Z + h[2]);
    k.draw(c => { c.save(); c.translate(H.x, H.y); c.scale(H.ppm / 760, H.ppm / 760); c.rotate(-.12 + w * -.4); P.draw(c, 'e2d_db_hand', spr(k), k.t); c.restore(); });
  });
  // 4 "und steigst in Nummer sieben." Vom Steg uebers Heck, in einem Zug, bis der Schwan nachgibt
  S([1, 'steigst'], V + 'verleih', { fahrt: V + 'db4', off: -.14 }, k => {
    const a = .28, b = .95; k.weg([0, 1, 'lin']); See.schild(k, 'verleih', 0); See.wellen(k, 6, 141, { t0: b - .05, r0: 1.2, r1: 3.6, a: .6, n: 4 });
    const drin = k.t > b - .16; kanne(k, 'verleih');
    if (!drin) k.actor(DU, { welt: [[0, 6.95, 143.0, 0], [a, 6.75, 142.75, 0, 'lin'], [b, 6.36, 141.95, .02, 'io']], blick: [[0, -112], [b, -92]], ruhig: true, dy: k.kf([[a, 0], [(a + b) / 2, -46, 'out'], [b, 20, 'in']]), legs: [[0, 'walk'], [a, 'high']], arms: [[0, 'down'], [a, 'balance']], emo: 'neutral', look: [.1, .7], pitch: .4 });
    else See.sitzt(k, DU, 'verleih', 'du', { crouch: 0, dy: k.kf([[b - .16, -70], [b + .06, 9, 'in'], [b + .3, 0]]), emo: 'deadpan', arms: [[0, 'balance'], [b + .12, 'lap']], look: [.2, 0] });
    k.sfx('splash', b + .05, .12);
  });
  // 5 "Am Hals haengt ein Schild." Ueber DUs Schulter
  S([1, 'Am', 2], V + 'verleih', { fahrt: V + 'db5', off: -.05 }, k => {
    k.weg([0, .8, 'lin']); See.schild(k, 'verleih', sin(k.t * 1.7) * 7);
    du(k, 'verleih', { arms: 'lap', tilt: [[0, 0], [.75, 0], [1.05, 9]], weich: 2.5 });
  });
  // 6 "Auf deiner Seite ist es leer." Gleicher Ausschnitt wie spaeter bei "Defekt."
  S([1, 'Auf'], V + 'm0', { fahrt: V + 'db11', off: -.06 }, k => { k.weg([0, .7, 'lin']); See.schild(k, 'm0', sin(k.t * 1.6 + 1) * 6); });
  // 7 "Wird nicht wichtig sein." Halten.
  S([1, 'Wird'], V + 'verleih', { fahrt: V + 'db6', off: -.16 }, k => {
    const s = k.we('sein'); k.weg([0, .12, 'lin']); k.schaerfe(3, 6); kanne(k, 'verleih');
    du(k, 'verleih', { emo: [[0, 'neutral'], [.35, 'deadpan']], look: [[0, 0, 0], [.55, 0, 0], [.65, .55, -.05]], kopf: [[0, 0], [.6, 0], [.95, 14]], noblink: k.t < s + .1, arms: 'lap' });
  });
  // 8 Thermoskanne neben DU: hinschauen, einen Fingerbreit geraderuecken
  S(2, V + 'verleih', { fahrt: V + 'db6', off: .32 }, k => {
    const t = k.w('Thermoskanne'), f = k.w('frisch'); k.weg([.45, 1, 'sanft']);
    kanne(k, 'verleih', { rot: k.kf([[0, -5], [f, -5], [f + .25, 0, 'io']]) });
    du(k, 'verleih', { look: [[0, 0, 0], [t - .3, 0, 0], [t - .18, -.8, .7], [f + .9, -.8, .7], [f + 1.0, 0, .05]], kopf: [[0, 0], [t - .22, 0], [t + .2, -34, 'io'], [f + .85, -34], [f + 1.2, 0, 'io']], pitch: [[0, 0], [t - .2, 0], [t + .2, .5], [f + .85, .5], [f + 1.2, 0]], emo: [[0, 'neutral'], [f + .5, 'smug'], [f + 1.0, 'neutral']], lean: [[t, 0], [t + .4, -8, 'io'], [f + .8, -8], [f + 1.15, 0, 'io']], arms: [[0, 'lap'], [t + .1, { L: [1.02, .5, 'palm', 0, 'front'], R: [-.05, .75, 'relax', 0, 'front'] }], [f + .8, 'lap']] });
    const G = im('verleih', 'kanne'), g = k.p3(G[0], G[1], G[2] + .27), u = k.p01(f + .22, f + .75); if (u > 0 && u < 1) k.draw(c => { const q = sin(u * Math.PI) * 78; c.translate(g.x + 6, g.y); c.rotate(u * .6); c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, e = i % 2 ? q * .16 : q; c[i ? 'lineTo' : 'moveTo'](Math.cos(w) * e, sin(w) * e); } c.fill(); }); k.mood('gemuetlich');
  });
  //   (Lichtblitz auf der Kanne: kehrt in Kapitel 21 ernst wieder)
  // 9 "Der Platz gegenueber ist noch frei." Aus DUs Augen. Stehen lassen.
  S([2, 'Der'], V + 'verleih', { fahrt: V + 'db7', off: -.1 }, k => {
    k.weg([0, 1, 'aus']); See.schild(k, 'verleih', sin(k.t * 1.5) * 5);
    const g = k.p3(...im('verleih', [.85, .3, .55])); k.fx('glow', { x: g.x, y: g.y, r: 520, rgb: [255, 236, 170], a: .2 + sin(k.t * 1.2) * .05 });
    k.draw(c => { for (let i = 0; i < 12; i++) { const x = g.x - 520 + rnd(i) * 1040, y = g.y - 380 + ((rnd(i + 20) * 640 - k.t * 26) % 640 + 640) % 640; c.globalAlpha = .28 + .3 * sin(k.t * 2 + i * 2); if (c.globalAlpha < .05) continue; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(x, y, 3 + rnd(i + 7) * 3, 0, 7); c.fill(); } c.globalAlpha = 1; });
    k.sfx('chirp', .9, .2);
  });
  // 10 "Du trittst los." Pedale
  const PED = [[-.02, .49, .3], [-.22, .19, .16]]; // Pedale der Kulisse (Oberkante)
  const treten = (k, v, o) => { const q = sin(k.t * 5.2); return ohneBeine(k, () => See.sitzt(k, DU, v, 'du', { welt: im(v, [-.66, .36, .04]), tiefe: -.5, emo: 'neutral', arms: { L: [.5, .62, 'palm', 0, 'front'], R: [.5, .62, 'palm', 0, 'front'] }, look: [.1, .3], rot: q * 1.6, ...o }),
    () => { beinFrei(k, v, [-.62, .44, .47], [-.24, .5, .62 + q * .045], PED[0], 6 + q * 11); beinFrei(k, v, [-.62, .27, .47], [-.36, .2, .53 - q * .045], PED[1], 6 - q * 11); }); };
  S(3, V + 'm0', { fahrt: V + 'db8', off: -.16 }, k => { k.weg(.5); wipp(k, 1.04, 7); kanne(k, 'm0'); treten(k, 'm0', { look: [[0, .1, .8], [.7, .1, .8], [.8, .3, -.1]], pitch: [[0, .5], [.72, .5], [1.0, 0]] }); });
  // 11 "Der Schwan gleitet ueber den See": Seitenfahrt
  S([3, 'Der'], V + 'leer', { fahrt: V + 'db16', off: -.08 }, k => {
    k.weg([0, 1, 'lin']); const y = 114.6 - k.t * 2.7, x = 3; See.spur(k, x, y, -90, { laenge: 7, a: .55 }); See.wellen(k, x, y, { r0: 1.7, r1: 2.6, a: .25 });
    See.schwan(k, { welt: [x, y], kurs: -90, du: { emo: 'neutral', arms: 'lap', rot: sin(k.t * 5) * 1.6, look: [.3, 0] } });
  });
  // 12 "und keiner hoert ihn." Nur der Reiher guckt
  S([3, 'und'], V + 'leer', { fahrt: V + 'db18', off: .02 }, k => {
    k.weg(.5); const x = 16.4 + k.t * 3.0, y = 50.7 - k.t * 4.6; See.spur(k, x, y, -57, { laenge: 8, a: .5 });
    See.schwan(k, { welt: [x, y], kurs: -57, wippen: 1.5, du: { arms: 'lap', emo: 'neutral' } });
    See.wellen(k, -14, 25, { r0: .25, r1: .9, a: .4 }); k.prop('e2d_db_reiher', { welt: See.O.reiher, s: 1.1, kopf: [[0, -1], [.75, -1], [1.3, 1, 'io']] });
  });
  // 13 "Mitten auf dem Wasser": die erste Boee
  S(4, V + 'm0', { fahrt: V + 'db9', off: -.28 }, k => {
    k.mood('spannung');
    const a = k.w('Wasser') - .3; k.weg([0, 1, 'lin']); wipp(k, 1.02, 5); See.wellen(k, 3, 88.4); See.schild(k, 'm0', k.kf([[a + .1, 0], [a + .45, 24], [a + .8, 8]])); kanne(k, 'm0');
    du(k, 'm0', { look: [[0, .3, 0], [a + .2, .3, 0], [a + .3, -.7, -.2]], kopf: [[0, 0], [a + .25, 0], [a + .55, -22]], lean: [[a, 0], [a + .3, 4], [a + .9, 1]] }); wind(k, a, a + .5); k.sfx('wind', 0, .5);
  });
  // 14 "dreht der Wind das Schild um": drei Anlaeufe
  S([4, 'dreht'], V + 'm0', { fahrt: V + 'db10', off: -.02 }, k => {
    const d = k.d, z = (t, a) => t > 0 ? sin(t * 26) * a * Math.exp(-t * 5) : 0, W = [[0, 6], [.28, 62, 'out'], [.6, 22], [.95, 104, 'out'], [1.22, 58], [1.68, 188, 'out'], [1.95, 173], [2.15, 180]];
    k.weg([0, .85, 'lin']); wipp(k, 1.03, 5);
    See.schild(k, 'm0', k.kf(W) + z(k.t - .28, 9) + z(k.t - .95, 9) + z(k.t - 1.68, 12), { rot: k.kf([[0, 0], [.28, 5], [.6, -3], [.95, 7], [1.22, -4], [1.68, 6], [2.0, 0]]) });
    du(k, 'm0', { arms: 'lap', weich: 2.5, tilt: [[0, 0], [1.2, 0], [1.6, -8]] }); wind(k, .1, d - .7);
  });
  // 15 "Defekt."
  S(5, V + 'm0', { fahrt: V + 'db11', off: -.26 }, k => { k.weg(.55); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.06, 'lin']]); See.schild(k, 'm0', 180 + sin(k.t * 3) * 7 * Math.exp(-k.t)); });
  // 16 DU. Ein Lidschlag, stehen lassen, dann runter zum Pedal.
  S([5, 'Defekt'], V + 'm0', { fahrt: V + 'db12', off: .58 }, k => { k.weg(.5); wipp(k, 1.03, 4); k.schaerfe(3, 5); kanne(k, 'm0'); du(k, 'm0', { emo: 'deadpan', phase: 2.0, look: [[0, .4, -.05], [1.12, .4, -.05], [1.22, .15, 1]], pitch: [[0, 0], [1.1, 0], [1.38, .6]], kopf: 8, arms: 'lap' }); });
  // 17 ... und durch. Lautlos: nur der Ruck.
  const fest = (k, o, ruck = 0, h = 0) => ohneBeine(k, () => festP(k, o), a => { beinFrei(k, 'm1', [-.64, .24, .46], [-.36, .2, .5], [-.27, .13, .075], 4); if (h) sprudel(k, h, 'hinten'); bein(k, a, ruck); if (h) sprudel(k, h, 'vorn'); });
  const festP = (k, o) => See.sitzt(k, DU, 'm1', 'du', { welt: im('m1', [-.72, .34, -.05]), arms: { L: [.5, .8, 'palm', 0, 'front'], R: [.5, .8, 'palm', 0, 'front'] }, ...o });
  S([6, 'bricht'], V + 'm1', { fahrt: V + 'db13', off: -.02 }, k => {
    k.weg(.5); k.cam([960, 540, 1.05]); k.shake(0, .4, 26); trocken(k, k.kf([[0, .05], [.35, .12], [1.35, .42, 'lin']])); kanne(k, 'm1', { rot: k.kf([[0, 0], [.1, 12, 'out'], [.35, -5], [.6, 0]]) });
    fest(k, { emo: 'deadpan', dy: k.kf([[0, -50], [.12, 14, 'in'], [.3, 0]]), rot: k.kf([[0, 0], [.14, 7, 'out'], [.5, 5]]), look: [[0, .2, 0], [.55, .2, 0], [.65, .2, 1]], pitch: [[0, 0], [.6, 0], [.9, .9]], noblink: k.t < .6 }, 0, k.p01(.45, 1.3) * .3);
    const L = k.p3(...im('m1', 'loch'));
    k.draw(c => { for (let i = 0; i < 11; i++) { const u = k.t / (.5 + rnd(i) * .3); if (u >= 1) continue; const g = (i / 10 - .5) * 2.6; c.save(); c.translate(L.x + g * 330 * u, L.y - 520 * u * (1.1 - u) * (1 + rnd(i + 5)) + 60 * u); c.rotate(u * 7 + i); shape(c, poly([[-26, 5], [4, -9], [28, 3], [2, 9]]), i % 3 ? '#a98a5c' : '#c9b487', { lw: 5, sh: false }); c.restore(); } });
  });
  // 18 "Dein Fuss auch. Er steckt fest." Kurz grosse Augen, dann wieder trocken: runter, zweimal ziehen, Blick zum Schild
  S([6, 'Dein'], V + 'm1', { fahrt: V + 'db14', off: -.1 }, k => {
    const e = k.w('steckt') - .1, r = k.kf([[e, 0], [e + .15, 1, 'out'], [e + .3, 0], [e + .36, 0], [e + .5, 1.3, 'out'], [e + .66, 0]]), g = e + .72;
    k.weg([[0, 0], [.75, .06, 'lin'], [e + .1, .85, 'io'], [k.d, .92, 'lin']]); wipp(k, 1.03, 4); kanne(k, 'm1'); trocken(k, .5 + k.t * .16);
    fest(k, { rot: 5, dy: -r * 12, emo: [[0, 'surprised'], [.5, 'deadpan']], noblink: true, look: [[0, .2, 0], [.52, .2, 0], [.62, .1, 1], [g, .1, 1], [g + .1, .75, -.4]], pitch: [[0, 0], [.5, 0], [.75, .8], [g, .8], [g + .2, -.2]], kopf: [[0, 0], [g, 0], [g + .25, 20]] }, r * .035, .3 + r * .15);
  });
  // 19 "Und durch das Loch kommt der See." Loch nah, der Sprudel waechst
  S([6, 'Und'], V + 'm1', { fahrt: V + 'db15', off: .42 }, k => {
    k.weg(.5); k.cam([[0, 960, 540, 1.02], [k.d, 960, 540, 1.09, 'lin']]); trocken(k, .74 + k.t * .22); ring(k, -.12, .34, .16, .5);
    fest(k, { rot: 5, emo: 'deadpan' }, 0, .3 + .5 * k.p01(0, k.d)); k.sfx('bubbles', .1, .3); k.sfx('drip', .8, .2);
  });
  // 20 Totale: sehr klein, sehr grosser See. Stehen lassen.
  S([6, 'See'], V + 'leer', { fahrt: V + 'db19', off: .02 }, k => {
    k.weg(.5); See.wellen(k, 3, 88.4, { r0: 1.5, r1: 5, a: .5, n: 3 }); See.schwan(k, { welt: [3, 88.4], kurs: -57, wippen: .6, du: { emo: 'deadpan', arms: 'lap', look: [0, .6] } }); See.angler(k); k.sfx('chirp', .45, .15);
  });
};
