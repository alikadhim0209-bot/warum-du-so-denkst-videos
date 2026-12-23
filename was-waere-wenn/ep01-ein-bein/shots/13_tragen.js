// Kapitel 12 – tragen: Die Welt steht. DU schiebt, zieht, schleppt 31 von 43 Leuten zur Hecke, dann gibt das Knie nach.
const M = require('./_markt');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand, Look }) => {
  M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const JEANS = '#3b3f63', TEAL = '#1f9d8f', SKIN = '#e9b48a', TS = 1.9; // TS: truckfront ist im Original nur 1,6 m hoch
  const fx = (k, n, o) => k.fx(n, { free: true, ...o }); // Effekte laufen auch in der Pause mit k.t
  const zart = (k, f, fn) => { const q = Look.freeze; Look.freeze = f; fn(); Look.freeze = q; }; // etwas mehr Eigenfarbe fuer Funken, Limo, Zuckerwatte, Kette
  // ---------- eigene Requisiten ----------
  P.reg('tragen_bremse', (c, o) => { // Handbremshebel; Ursprung = Griffmitte, unten abgerissen
    line(c, [[0, 40], [0, 168]], 34); line(c, [[0, 40], [0, 168]], 18, '#b9c1d6'); if (!o.heil) { shape(c, poly([[-26, 150], [26, 150], [30, 176], [12, 168], [4, 192], [-10, 170], [-28, 184]]), '#8b93ad', { lw: 8, shW: 10 });
    line(c, [[-4, 184], [-20, 214], [-6, 236]], 12); line(c, [[-4, 184], [-20, 214], [-6, 236]], 5, '#e8553c'); } shape(c, rr(-27, -70, 54, 124, 24), '#e2263c', { lw: 9, shW: 20 }); for (const y of [-22, 2, 26]) line(c, [[-15, y], [15, y]], 6, '#8f1630'); shape(c, rr(-13, -92, 26, 28, 9), '#dfe4ee', { lw: 7, sh: false }); });
  P.reg('tragen_rad', (c) => { // riesiger Reifen, Ursprung = Aufstandspunkt
    shape(c, q => { q.arc(0, -330, 330, 0, 7); }, '#2f2d50', { shW: 60, lw: 14 }); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; line(c, [[Math.cos(a) * 296, -330 + Math.sin(a) * 296], [Math.cos(a) * 326, -330 + Math.sin(a) * 326]], 15); }
    shape(c, ell(0, -330, 196), '#c3cadb', { lw: 12, shW: 44 }); shape(c, ell(0, -330, 150), '#9aa3bd', { lw: 9, shW: 30 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .3; shape(c, ell(Math.cos(a) * 112, -330 + Math.sin(a) * 112, 20), '#e6eaf4', { lw: 8, shW: 8 }); } shape(c, ell(0, -330, 54), '#e6eaf4', { lw: 10, shW: 18 }); });
  P.reg('tragen_funken', (c, o) => { // Funkenfaecher nach links hinten
    for (let i = 0; i < 24; i++) { const a = Math.PI * (1.02 + .36 * rnd(i)), r = 90 + 560 * rnd(i + 40), x = Math.cos(a) * r, y = Math.sin(a) * r * .8 - 10, L = 26 + 46 * rnd(i + 9), X = Math.cos(a) * L, Y = Math.sin(a) * L * .8, d = o.i === i ? o.stups || 0 : 0; line(c, [[x + d, y - d], [x + X + d, y + Y - d]], 26, INK); line(c, [[x + d, y - d], [x + X + d, y + Y - d]], 13, i % 3 ? '#ffd23e' : '#ff8a3a'); line(c, [[x + d, y - d], [x + X * .5 + d, y + Y * .5 - d]], 5, '#fff8d8'); } });
  P.reg('tragen_schuh', (c, o) => { // DU-Turnschuh von vorn, riesig; Ursprung = Sohle Mitte. o.k = Fuss kippt, o.m = -1/1 Seite
    const m = o.m || 1; shape(c, smooth([[-116, -1100], [-122, -500], [-112, -250], [112, -250], [122, -500], [116, -1100]]), JEANS, { shW: 60 }); line(c, [[m * 74, -1000], [m * 80, -300]], 6, '#565c88');
    c.save(); c.rotate((o.k || 0) * Math.PI / 180); shape(c, smooth([[-138, -12], [-146, -92], [-112, -178], [-84, -238], [0, -250], [84, -238], [112, -178], [146, -92], [138, -12], [0, 4]]), '#ff7a3d', { shW: 46 }); shape(c, smooth([[-52, -120], [-60, -240], [-34, -282], [34, -282], [60, -240], [52, -120]]), '#ff9a63', { lw: 9, shW: 16 }); shape(c, smooth([[-134, -16], [-112, -84], [0, -122], [112, -84], [134, -16], [0, 4]]), '#fff4e2', { lw: 9, shW: 26 });
    for (let i = 0; i < 4; i++) { const y = -140 - i * 32, w = 62 - i * 3; line(c, [[-w, y + 9], [0, y - 5], [w, y + 9]], 26); line(c, [[-w, y + 9], [0, y - 5], [w, y + 9]], 13, '#ffffff'); } for (const d of [-1, 1]) { shape(c, smooth([[0, -262], [d * 40, -300], [d * 84, -286], [d * 78, -246], [d * 34, -240]]), '#ffffff', { lw: 8, shW: 10 }); line(c, [[0, -258], [d * 40, -216], [d * 62, -176]], 20); line(c, [[0, -258], [d * 40, -216], [d * 62, -176]], 9, '#ffffff'); }
    shape(c, rr(-154, -34, 308, 50, 24), '#ffffff', { lw: 10, shW: 16 }); line(c, [[-132, -10], [132, -10]], 7, '#ff7a3d'); c.fillStyle = col('rgba(110,70,50,.5)'); for (const [x, y, a, b] of [[-84, -46, 34, 15], [58, -64, 40, 16], [100, -120, 18, 26], [-116, -120, 14, 24], [10, -34, 22, 8]]) { c.beginPath(); c.ellipse(x, y, a, b, .3, 0, 7); c.fill(); } c.restore();
    shape(c, rr(-138, -330, 276, 74, 26), '#4a4f7a', { lw: 10, shW: 18 }); });
  P.reg('tragen_knie', (c, o) => { // Standbein gross. Ursprung = Knie. o.b Beugung 0..1, o.heiss 0..1
    const b = o.b || 0, k = [40 + b * 160, b * 70], h = [-40 - b * 50, -640 + b * 60], f = [-20 - b * 140, 760]; tube(c, h, k, f, 262, JEANS); if (o.heiss) { c.save(); c.globalAlpha = o.heiss * .7; const g = c.createRadialGradient(k[0], k[1], 10, k[0], k[1], 250); g.addColorStop(0, '#ff3a2a'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.fillRect(k[0] - 250, k[1] - 250, 500, 500); c.restore(); }
    shape(c, smooth([[k[0] - 74, k[1] - 52], [k[0] - 20, k[1] - 82], [k[0] + 62, k[1] - 58], [k[0] + 84, k[1] + 10], [k[0] + 52, k[1] + 70], [k[0] - 34, k[1] + 74], [k[0] - 84, k[1] + 20]]), SKIN, { lw: 11, shW: 24 }); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; line(c, [[k[0] + Math.cos(a) * 78, k[1] + Math.sin(a) * 70], [k[0] + Math.cos(a + .1) * 104, k[1] + Math.sin(a + .1) * 94]], 8, '#8d94c4'); }
    c.save(); c.translate(k[0] + 6, k[1] + 4); c.rotate(-.35); shape(c, rr(-58, -19, 116, 38, 17), '#ffd9a8', { lw: 8, shW: 8 }); c.fillStyle = col('#e2b27c'); c.fillRect(-20, -13, 40, 26); c.restore(); for (const [x, y] of [[-60, 170], [30, 220], [-40, -210]]) { c.beginPath(); c.ellipse(k[0] + x, k[1] + y, 44, 20, .4, 0, 7); c.fillStyle = col('rgba(120,80,60,.45)'); c.fill(); } });
  P.reg('tragen_flamme', (c, o, t) => { const f = i => 1 + Math.sin(t * 17 + i * 2 + (o.seed || 0)) * .16; shape(c, smooth([[-46, 0], [-58, -56], [-26 + 8 * f(1), -90 * f(1)], [-6, -160 * f(0)], [22, -96 * f(2)], [56, -66], [44, 0], [0, 16]]), '#ff6a2a', { lw: 10, shW: 16 }); shape(c, smooth([[-22, -4], [-24, -38], [0, -86 * f(3)], [24, -40], [20, -4], [0, 6]]), '#ffd23e', { lw: 0, sh: false }); });
  P.reg('tragen_stand', (c) => { // Limostand mit Zapfhahn; Ursprung Boden Mitte. Strahl haengt in der Luft
    shape(c, rr(-270, -290, 540, 290, 14), '#ffffff', { shW: 40 }); for (let i = 0; i < 5; i++) { c.fillStyle = col('#ffb31a'); c.fillRect(-262 + i * 108, -284, 54, 278); } shape(c, rr(-300, -322, 600, 46, 16), '#c9853f', { shW: 16 }); shape(c, rr(-120, -240, 240, 96, 20), '#3fae6a', { lw: 9, shW: 16 }); c.font = '74px Lilita'; c.textAlign = 'center'; c.lineWidth = 14; c.strokeStyle = col(INK); c.strokeText('LIMO', 0, -166); c.fillStyle = col('#ffe14d'); c.fillText('LIMO', 0, -166);
    shape(c, rr(60, -690, 200, 372, 40), '#ffb31a', { shW: 40 }); for (const y of [-640, -380]) shape(c, rr(52, y, 216, 30, 12), '#e2902a', { lw: 8, shW: 8 }); shape(c, ell(160, -500, 58), '#ffe14d', { lw: 8, shW: 16 }); line(c, [[130, -500], [190, -500]], 8, '#e2902a'); line(c, [[160, -530], [160, -470]], 8, '#e2902a'); });
  P.reg('tragen_hahn', (c) => { // Hahn, Ursprung = Auslauf
    shape(c, rr(-14, -58, 118, 38, 14), '#dfe4ee', { lw: 9, shW: 12 }); shape(c, rr(-24, -58, 46, 64, 14), '#dfe4ee', { lw: 9, shW: 12 }); line(c, [[34, -58], [34, -104]], 22); line(c, [[34, -58], [34, -104]], 10, '#dfe4ee'); shape(c, rr(6, -140, 56, 46, 18), '#e2263c', { lw: 9, shW: 14 }); });
  P.reg('tragen_strahl', (c) => { // Limo, die mitten in der Luft stehen bleibt
    shape(c, smooth([[-17, 4], [-15, 60], [-21, 104], [-15, 138], [0, 158], [15, 138], [20, 100], [14, 56], [17, 4]]), '#ffd23e', { lw: 8, shW: 12 }); shape(c, ell(-6, 188, 13, 17), '#ffd23e', { lw: 7, sh: false }); shape(c, ell(9, 222, 8, 11), '#ffd23e', { lw: 6, sh: false }); });
  P.reg('tragen_glas', (c) => { shape(c, poly([[-46, -66], [46, -66], [34, 58], [-34, 58]]), 'rgba(226,246,255,.75)', { lw: 9, shW: 14 }); line(c, [[-26, -44], [-20, 34]], 8, 'rgba(255,255,255,.9)'); });
  P.reg('tragen_wurst', (c) => { shape(c, rr(-74, -8, 148, 40, 20), '#f0cf96', { lw: 8, shW: 12 }); shape(c, rr(-92, -28, 184, 38, 19), '#b0532f', { lw: 8, shW: 12 }); line(c, [[-64, -14], [-40, -22], [-14, -8], [14, -22], [40, -8], [64, -16]], 9, '#ffd23e'); });

  P.reg('tragen_watte', (c, o, t) => zart(0, .5, () => P.draw(c, 'markt_zuckerwatte', o, t)));
  // ---------- Leute ----------
  const PO = [ // Reihenfolge an der Hecke: [figur, zusatz]
    ['m4', { arms: 'cheer', emo: 'laugh', legs: 'wide' }], ['m7', { arms: 'wave', emo: 'joy' }], ['m9', { arms: 'eat', emo: 'star' }], ['buergermeisterin', { arms: { L: [.24, .95, 'relax'], R: [.9, .2, 'open'] }, emo: 'smile', legs: 'wide' }], ['m14', { arms: 'cheer', emo: 'surprised' }],
    ['m1', { arms: 'phone', emo: 'laugh' }], ['m18', { arms: 'peace', emo: 'star' }], ['m17', { arms: 'overhead', emo: 'laugh' }], ['m2', { arms: 'thumb', emo: 'neutral' }], ['m3', { arms: 'hips', emo: 'happy' }], ['m20', { arms: 'cheer', emo: 'joy' }], ['m16', { arms: 'point', emo: 'smug' }],
    ['m11', { arms: 'wave', emo: 'laugh' }], ['m8', { arms: 'eat', emo: 'happy' }], ['m5', { arms: 'cheer', emo: 'star' }], ['m12', { arms: 'crossed', emo: 'smug' }], ['m21', { arms: 'peace', emo: 'laugh' }], ['m6', { arms: 'up', emo: 'joy' }], ['m13', { arms: 'mouth', emo: 'surprised' }], ['m10', { arms: 'thumb', emo: 'smile' }],
    ['m22', { arms: 'wave', emo: 'joy' }], ['m19', { arms: 'cheer', emo: 'laugh' }], ['m24', { arms: 'eat', emo: 'curious' }], ['eismann', { arms: 'hips', emo: 'happy' }], ['m23', { arms: 'up', emo: 'star' }], ['becker', { arms: 'wave', emo: 'laugh' }],
  ];
  // Platz i an der Hecke: hinten h3..h10, vorne versetzt v3..v9, Rest links ausserhalb
  const slot = (k, i) => { const A = k.plate.anchors, v = i >= 8, j = v ? i - 8 : i, a = A[(v ? 'v' : 'h') + (j + 3)] || A['h' + (j + 3)] || { x: 290 + j * 175, y: 817, ppm: 193 }; return v ? { x: a.x + 98, y: a.y + 34, ppm: a.ppm * 1.06 } : a; };
  const reihe = (k, n, o = {}) => { for (let i = 0; i < Math.min(n, 15); i++) { if (o.von && i < o.von) continue; const [w, st] = PO[i % PO.length], u = o.neu && i === n - 1 ? o.neu : 0; k.actor(w, { at: slot(k, i), dy: -u, yaw: -.15, ...st, ...(o.st || {}) }); } };
  const pm = y => 64.6 + (y - 728.2) / 2.073; // Massstab auf dem Platz (markt_a)
  const auf = (x, y) => ({ x, y, ppm: pm(y) });
  // Menge auf dem Platz; weg = Zahl der schon Geretteten
  const MENGE = [['m14', 700, 832], ['m1', 620, 822], ['m7', 1240, 842], ['m9', 1120, 832], ['m18', 480, 868], ['m17', 1330, 872], ['m2', 1420, 842], ['m3', 420, 905], ['m20', 600, 915], ['m16', 1210, 912], ['buergermeisterin', 300, 940], ['m11', 1410, 935], ['m8', 520, 962], ['m4', 1180, 980], ['m5', 210, 1000], ['m12', 1560, 985]];
  const menge = (k, von = 0, o = {}) => MENGE.slice(von).forEach(([w, x, y], i) => { const st = (PO.find(p => p[0] === w) || [0, {}])[1]; k.actor(w, { at: auf(x, y), yaw: x > 500 ? -.45 : .2, ...st, ...o }); });
  const laster = (k, at, o = {}) => { const r = k.prop('truckfront', { at, s: TS, shadow: 330, ...o }), p = k.a(at); for (const d of [-1, 1]) k.prop('sparks', { at, dx: d * 230 * TS * p.ppm / 400 + (o.dx || 0), dy: o.dy || 0, s: 1.5, flip: d > 0 }); return r; };
  const opaOben = (k, at = 'brunnen', o = {}) => k.actor('opa', { at, free: false, emo: 'sleep', arms: 'armrest', ...o }); // blau, still, Augen zu
  const zwoelf = k => { // die letzten zwoelf
    M.band(k, 'buehne'); k.actor('karussell', { at: 'karussell', dx: -30, dy: -36, arms: 'wave', emo: 'joy', shadow: false });
    k.actor('zwilling1', { at: auf(1290, 850), arms: 'cheer', emo: 'laugh', yaw: .4 }); k.actor('zwilling2', { at: auf(1390, 856), arms: 'cheer', emo: 'laugh', yaw: .4 }); k.actor('brandt', { at: auf(700, 846), arms: 'crossed', emo: 'annoyed', yaw: -.4 });
    k.actor('m22', { at: auf(560, 872), arms: 'wave', emo: 'joy', yaw: -.4 }); k.actor('m19', { at: auf(1180, 848), arms: 'cheer', emo: 'laugh', yaw: -.4 }); k.actor('m24', { at: auf(440, 905), arms: 'eat', emo: 'curious', yaw: -.2 }); k.actor('m23', { at: auf(1520, 912), arms: 'up', emo: 'star', yaw: -.4 });
  };
  // Zustand von DU: 0 frisch .. 3 voellig fertig (Schmutz, Schweiss)
  const dreck = n => c => { c.fillStyle = col('rgba(116,72,48,.42)'); const L = [[-92, 58, 34, 15, -.5], [70, -92, 30, 13, .4], [100, 40, 20, 32, .3], [-40, 108, 30, 12, .1], [-112, -44, 16, 26, .2]]; for (let i = 0; i < Math.min(5, n * 2 - 1); i++) { const [x, y, a, b, r] = L[i]; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 14, y + 13, a * .6, b * .6, r + .5, 0, 7); c.fill(); } };
  const tropf = (k, x, y, r, n = 5) => k.draw(c => { for (let i = 0; i < n; i++) { const u = (k.t * .9 + i / n) % 1, d = i % 2 ? 1 : -1, X = x + d * r * (.55 + .5 * rnd(i) + u * .3), Y = y - r * .6 + u * u * r * 2.2; c.save(); c.translate(X, Y); c.scale(r / 150, r / 150); c.globalAlpha = 1 - u * u; shape(c, smooth([[0, -30], [15, 2], [0, 18], [-15, 2]]), '#8fd8ff', { lw: 6, sh: false }); c.restore(); } }, true);
  const kipp = (k, at, dx, ang, fn) => { const p = k.a(at), c = k.ctx; c.save(); c.translate(p.x + dx, p.y); c.rotate(ang * Math.PI / 180); c.translate(-p.x - dx, -p.y); fn(); c.restore(); }; // Schaufensterpuppe um die Fuesse kippen
  const DUZ = (n, o = {}) => ({ sp: { bags: 1, plaster: [-74, 66] }, overHead: n ? dreck(n) : undefined, ...o });
  const zahl = (k, s, t0, t1, o = {}) => k.text(String(s), { at: [1640, 200], size: 250, color: '#ffd23e', t0, t1, rot: 5, ...o });

  // 1 Stille. Der Laster steht. Totale
  S(1, 'markt_a', k => {
    k.freeze(true); k.mood('pause'); k.cam([[0, 960, 560, 1.02], [.5, 960, 560, 1.04], [k.d, 900, 650, 1.7]]);
    opaOben(k); laster(k, 'strasse'); M.band(k, 'buehne'); k.actor('karussell', { at: 'karussell', dx: -30, dy: -36, arms: 'wave', emo: 'joy', shadow: false }); menge(k);
    k.prop('pigeon', { at: [1090, 420, 120], fly: 1 }); k.prop('pigeon', { at: [660, 330, 100], fly: 1, seed: 2, flip: true });
    k.actor('du14', { at: auf(800, 862), s: 1.25, legs: 'high', arms: 'balance', emo: [[0, 'scared'], [.9, 'surprised'], [1.7, 'curious']], yaw: [[0, 0], [.7, 0], [1, .6]], look: [[0, 0, 0], [.7, 0, 0], [1, .8, -.4]] });
  });
  // 2 Funken haengen in der Luft: DU stupst einen an
  S([2, 'Unter'], 'markt_a', { blur: 7 }, k => {
    k.freeze(true); const p = 1.05; k.cam([[0, 960, 600, 1.06], [k.d, 930, 610, 1.16]]);
    k.draw(c => { shape(c, rr(1080, -60, 1000, 470, 40), '#3fae6a', { shW: 60 }); shape(c, rr(1040, 330, 1000, 90, 20), '#3b3f55', { shW: 20 }); });
    k.prop('tragen_rad', { at: [1420, 1010, 400], s: 1.02, shadow: 340 }); zart(k, .4, () => k.prop('tragen_funken', { at: [1330, 1000, 400], s: 1.05, i: 9, stups: [[0, 0], [p, 0], [p + .08, 26, 'out'], [p + .7, 12]] }));
    fx(k, 'glow', { x: 1180, y: 900, r: 420, rgb: '255,214,120', a: .42 });
    k.actor('du14', { at: [450, 1390, 560], legs: 'oneleg', lean: [[0, -4], [.7, 13], [p, 17], [p + .15, 8], [k.d, 10]], yaw: .55, emo: [[0, 'curious'], [p, 'surprised'], [p + .5, 'star']], look: [.9, .55], arms: [[0, 'hips'], [.35, { L: [.2, .8, 'relax'], R: [.86, .28, 'point', 0, 'front'] }], [p - .12, { L: [.2, .8, 'relax'], R: [1.0, .3, 'point', 0, 'front'] }], [p + .2, { L: [.2, .8, 'relax'], R: [.7, .1, 'open', 0, 'front'] }]] });
    k.sfx('spark', p, .8); k.sfx('ding', p + .03, .5);
  });
  // 3a Schieben von der Seite, Fuss rutscht weg
  const schub = [.9, 1.75, 2.35]; // Zeitpunkte des Wegrutschens
  S(3, 'markt_a', { blur: 5 }, k => {
    k.freeze(true); k.cam([[0, 1200, 560, 1.0], [k.d, 1270, 600, 1.14]]);
    k.prop('truck', { at: [240, 1010, 330], s: 2.34, shadow: 640, door: 1 }); for (const x of [830, 860]) zart(k, .4, () => k.prop('sparks', { at: [x, 1012, 400], s: 1.5 }));
    const sl = [[0, 0], [.45, 0]], le = [[0, -8], [.3, 6], [.55, -24, 'out']], cr = [[0, 0], [.3, .5], [.55, 0]]; for (const a of schub) { sl.push([a - .28, 6], [a, 92, 'in'], [a + .2, 100], [a + .34, 0, 'out']); le.push([a - .28, -28], [a, -50, 'in'], [a + .2, -46], [a + .34, -26, 'out']); cr.push([a - .28, .1], [a, .75, 'in'], [a + .2, .8], [a + .34, 0, 'out']); }
    const q = k.actor('du14', { at: [1590, 1010, 400], dx: sl, legs: 'oneleg', yaw: -.85, lean: le, crouch: cr, emo: [[0, 'determined'], [.5, 'strain']], look: [-1, .1], arms: { L: [.98, .05, 'open', 0, 'front'], R: [-.92, .12, 'open', 0, 'front'] } });
    for (const a of schub) { fx(k, 'dust', { x: q.x - 10, y: 1006, t0: a - .1, s: 1.3 }); k.sfx('skid', a - .12, .5); } k.sfx('streng', .5, .8); k.sfx('streng', 1.9, .7);
    if (k.on(.6)) fx(k, 'sweatfly', { x: q.head[0] + 20, y: q.head[1] - 20, r: 130 });
  });
  // 3b Auf einem Bein: der Schuh nah
  S([3, 'Auf'], 'markt_a', { blur: 4 }, k => {
    k.freeze(true); k.cam([[0, 1000, 800, 1.7], [k.d, 1000, 820, 1.9]]);
    const f = 5.2, u = (k.t * f / 2) % 1, x = u < .72 ? u / .72 * 250 : 250 * (1 - (u - .72) / .28), h = u < .72 ? 0 : Math.sin((u - .72) / .28 * Math.PI) * 60;
    k.actor('du14', { at: [900 + x, 1010, 1000], dy: -h, legs: 'oneleg', yaw: -.8, lean: -30, arms: { L: [.9, -.6, 'open'], R: [-.9, -.5, 'open', 0, 'back'] } });
    for (let i = 0; i < 4; i++) { fx(k, 'dust', { x: 930 + ((i * 37) % 90), y: 1000, t0: i * .385 + .05, s: 1.2, n: 8 }); k.sfx('skid', i * .385 + .05, .45); } if (u < .72) fx(k, 'whoosh', { x: 900 + x - 170, y: 975, ang: 0, len: 150, n: 3 });
  });
  // 3c Elf Tonnen: von vorn, mit dem Ruecken gegen den Laster
  S([3, 'Elf'], 'markt_b', k => {
    k.freeze(true); const e = k.w('Tonnen'); k.cam([[0, 960, 660, 1.12], [k.d, 960, 740, 1.3]]); k.shake(.1, .8, 5);
    laster(k, 'laster'); const z = Math.sin(k.t * 47) * (k.t < e + .35 ? 3 : 0);
    k.actor('du14', { at: [960, 1130, 285], dx: z, legs: 'oneleg', lean: [[0, 5], [e + .3, 9], [e + .5, 0, 'out']], crouch: [[0, .2], [e + .3, .55], [e + .55, .1]], arms: [[0, { L: [.55, .55, 'open'], R: [.55, .55, 'open'] }], [e + .5, 'down']], emo: [[0, 'strain'], [e + .45, 'deadpan']], tilt: [[0, -8], [e + .3, 9], [e + .5, 0]] });
    k.text('11 t', { at: [1590, 330], size: 260, color: '#ffd23e', t0: 0, rot: 6 }); k.sfx('streng', 0, 1); k.sfx('bigthud', .02, .5);
  });
  // 3d Durchs Fenster: Blick aus der Fahrerkabine
  S([3, 'Dann'], 'markt_a', { blur: 6 }, k => {
    k.freeze(true); const g = k.w('greifst') + .35, z = k.w('ziehst') + .1, b = k.w('Handbremse') + .55; k.cam([[0, 960, 540, 1.0], [g, 960, 560, 1.03], [b, 960, 590, 1.12], [b + .05, 960, 590, 1.12], [k.d, 960, 560, 1.06]]); k.shake(b, .4, 22);
    const weg = k.kf([[b, 0], [b + .25, 1, 'out']]), zug = k.kf([[z, 0], [z + .3, .55], [z + .5, .4], [b, 1, 'in']]), ru = Math.sin(k.t * 50) * (k.t > z && k.t < b ? 3 : 0);
    const q = k.actor('du14', { at: [850, 1150, 520], dx: [[0, -420], [g - .1, 0, 'out'], [b, 0], [b + .25, -40, 'out']], dy: [[0, 0], [.15, -50, 'out'], [.35, 0, 'in'], [g, 0], [b, 0], [b + .15, -40, 'out'], [b + .3, 20, 'in']], legs: 'oneleg', yaw: .35, lean: [[0, 0], [g, 12], [b - .05, 4], [b + .2, -22, 'out']], emo: [[0, 'curious'], [g, 'determined'], [z, 'strain'], [b, 'shocked']], look: [.6, .7], arms: { L: [.3, .8, 'relax'], R: [.3, .8, 'relax'] } });
    const H = [1330 - zug * 84 - weg * 150 + ru, 760 - zug * 74 - weg * 250], an = -.95 + zug * .95 + weg * -.35;
    k.draw(c => { // Kabine: Tuerrahmen, Armaturenbrett, Lenkrad, Konsole
      const F = '#4a5578'; shape(c, q => { q.rect(-120, -120, 2160, 1320); q.moveTo(500, 150); q.lineTo(520, 700); q.lineTo(1300, 700); q.lineTo(1240, 150); q.closePath(); }, F, { sh: false }); line(c, [[500, 150], [520, 700], [1300, 700], [1240, 150], [500, 150]], 46); line(c, [[500, 150], [520, 700], [1300, 700], [1240, 150], [500, 150]], 26, '#2f3552'); shape(c, rr(480, 690, 860, 56, 24), '#6b779e', { shW: 18 }); shape(c, rr(700, 820, 460, 170, 50), '#5a6690', { shW: 26 }); shape(c, rr(640, 780, 240, 40, 18), '#dfe4ee', { lw: 9, shW: 10 });
      line(c, [[1380, -40], [1440, 150]], 9); line(c, [[1380, -40], [1500, 120]], 9); for (const [x, y, a] of [[1450, 196, .4], [1530, 160, -.3]]) { c.save(); c.translate(x, y); c.rotate(a); shape(c, rr(-44, -44, 88, 88, 18), '#ff9ec2', { shW: 18 }); c.fillStyle = col(INK); for (const [u, v] of [[-20, -20], [20, 20], [0, 0]]) { c.beginPath(); c.arc(u, v, 9, 0, 7); c.fill(); } c.restore(); }
    });
    k.draw(c => { const p = q.neck, sh = [p[0] + 86, Math.min(690, p[1] + 60)], on = k.kf([[g - .25, 0], [g, 1]]); if (on > .02) { const T = [sh[0] + (H[0] - sh[0]) * on, sh[1] + (H[1] - sh[1]) * on], el = [(sh[0] + T[0]) / 2 + 20, (sh[1] + T[1]) / 2 - 90 * (1 - zug * .4)]; tube(c, sh, el, T, 82, TEAL); c.save(); c.translate(T[0], T[1]); c.restore(); k._h = [T, Math.atan2(T[1] - el[1], T[0] - el[0])]; } }, true);
    const hebel = () => { k.draw(c => { c.save(); c.translate(...H); c.rotate(an + .55); c.scale(1.35, 1.35); P.draw(c, 'tragen_bremse', { heil: k.t < b }, 0); c.restore(); }, k.t > b); };
    if (k.t < b) hebel();
    k.draw(c => { c.save(); c.translate(1420, 960); shape(c, rr(-210, -60, 420, 260, 40), '#39415f', { shW: 30 }); shape(c, rr(-70, -84, 130, 44, 16), '#20253c', { lw: 9, sh: false }); if (weg > 0) { line(c, [[-8, -70], [-30, -110], [4, -128]], 12); line(c, [[-8, -70], [-30, -110], [4, -128]], 5, '#e8553c'); } c.restore(); });
    if (k.t >= b) hebel(); k.draw(c => { if (k._h) { const [T, a] = k._h; hand(c, k.t > g - .02 ? 'grip' : 'open', T[0], T[1], a, 1, 1.5, SKIN); } }, true);
    k.draw(c => { shape(c, rr(-160, 800, 900, 420, 60), '#39415f', { shW: 40 }); c.beginPath(); c.arc(300, 700, 250, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 78; c.stroke(); c.strokeStyle = col('#2f3552'); c.lineWidth = 50; c.stroke(); for (const a of [.5, 2.6, 4.7]) { line(c, [[300, 700], [300 + Math.cos(a) * 240, 700 + Math.sin(a) * 240]], 62); line(c, [[300, 700], [300 + Math.cos(a) * 240, 700 + Math.sin(a) * 240]], 38, '#2f3552'); } shape(c, ell(300, 700, 74), '#e8553c', { shW: 20 }); });
    k.sfx('hop', .35); k.sfx('creak', z, .9); k.sfx('streng', z, .7); k.sfx('crack', b, 1); k.sfx('metal', b + .05, .8); k.sfx('boing', b + .12, .4); fx(k, 'impact', { x: 1410, y: 850, t0: b, s: 1.3 });
  });
  // 3e Jetzt hast du sie in der Hand
  const NAH = [960, 1370, 640], brem = { L: [.24, .95, 'relax'], R: [.5, -.04, 'grip', 0, 'front'] };
  S([3, 'Jetzt'], 'markt_b', { blur: 7 }, k => {
    k.freeze(true); k.cam([[0, 960, 530, 1.02], [k.d, 975, 520, 1.14]]); laster(k, [960, 1060, 300]);
    k.actor('du14', { at: NAH, legs: 'oneleg', yaw: [[0, .45], [k.w('sie'), .45], [k.w('Hand') + .3, 0]], look: [[0, .9, .1], [k.w('Hand'), .9, .1], [k.w('Hand') + .25, 0, 0]], emo: [[0, 'surprised'], [k.w('sie'), 'confused'], [k.w('Hand') + .2, 'deadpan']], arms: [[0, { L: [.24, .95, 'relax'], R: [.5, .5, 'grip', 0, 'front'] }], [.12, brem]], hold: { R: { p: 'tragen_bremse', s: 1.05, rot: [[0, 30], [.4, 12], [1, 16], [1.6, 10]] } } });
    k.sfx('swish', .1, .4); k.sfx('metal', k.w('Hand') + .1, .3);
  });
  // 4 Dann eben die Leute: der Hebel bleibt in der Luft haengen
  S(4, 'markt_b', { blur: 7 }, k => {
    k.freeze(true); const l = .2; k.cam([[0, 975, 520, 1.14], [k.d, 990, 520, 1.2]]); laster(k, [960, 1060, 300]);
    k.actor('du14', { at: NAH, legs: 'oneleg', yaw: [[0, 0], [l + .2, 0], [l + .5, -.7, 'back']], look: [[0, 0, 0], [l + .15, .9, .1], [l + .5, -.8, .1]], emo: [[0, 'deadpan'], [l + .4, 'determined']], arms: [[0, brem], [l, { L: [.24, .95, 'relax'], R: [.62, .1, 'open', 0, 'front'] }], [l + .3, 'hips']], hold: [[0, { R: { p: 'tragen_bremse', s: 1.05, rot: 10 } }], [l, null]] });
    if (k.on(l)) k.prop('tragen_bremse', { at: [1243, 800, 640], s: 1.05, rot: 10 }); k.sfx('pop', l, .5); k.sfx('ding', l + .1, .3);
  });
  // 5a Schaufensterpuppen: anklopfen
  const m4 = (k, at, o = {}) => k.actor('m4', { at, ...PO[0][1], shadow: false, ...o });
  S(5, 'markt_d', { blur: 2 }, k => {
    k.freeze(true); const kl = k.w('Schaufensterpuppen'), F = [1000, 1010, 330]; k.cam([[0, 960, 590, 1.0], [kl - .2, 960, 580, 1.08], [k.d, 990, 520, 1.3]]);
    k.actor('m17', { at: [1540, 930, 270], ...PO[7][1], yaw: -.4 }); k.actor('m7', { at: [330, 930, 270], ...PO[1][1], yaw: .3 });
    const wa = k.kf([[0, 0], [kl, 0], [kl + .1, 9, 'out'], [kl + .32, -7], [kl + .55, 5], [kl + .78, -3], [kl + 1, 0]]); kipp(k, F, 0, wa, () => m4(k, F, { shadow: true }));
    const q = k.actor('du14', { at: [[0, [-120, 1040, 360], 'lin'], [kl - .35, [640, 1040, 360], 'lin']], legs: [[0, 'hop'], [kl - .35, 'oneleg']], freq: 2.6, yaw: [[0, .8], [kl + 1.1, .7], [kl + 1.3, 0]], look: [.9, -.2], lean: [[0, 4], [kl - .3, 4], [kl, 10]], emo: [[0, 'determined'], [kl - .2, 'curious'], [kl + .5, 'surprised'], [kl + 1.2, 'deadpan']], arms: [[0, 'balance'], [kl - .3, { L: [.4, .6, 'relax'], R: [.8, -.35, 'fist', 0, 'front'] }], [kl - .06, { L: [.4, .6, 'relax'], R: [1, -.28, 'fist', 0, 'front'] }], [kl + .12, { L: [.4, .6, 'relax'], R: [.8, -.35, 'fist', 0, 'front'] }], [kl + .24, { L: [.4, .6, 'relax'], R: [1, -.28, 'fist', 0, 'front'] }], [kl + .5, 'hips']] });
    k.hopSfx(0, kl - .35, 2.6); k.sfx('knock', kl, 1); fx(k, 'impact', { x: 850, y: 600, t0: kl, s: .5, color: '#ffffff' }); k.sfx('creak', kl + .5, .4);
  });
  // 5b Steif / unpraktisch / schwerer: drei Schnitte
  S([5, 'Steif'], 'markt_d', { blur: 3 }, k => {
    k.freeze(true); const u = k.w('unpraktisch') - .08, s = k.w('schwerer') - .12, f = k.w('aussehen'); k.cam([[0, 960, 560, 1.12], [u, 960, 560, 1.18], [u, 960, 520, 1.12, 'hold'], [s, 960, 520, 1.16], [s, 960, 500, 1.0, 'hold'], [k.d, 960, 560, 1.12]]);
    k.sfx('creak', .02, .7); k.sfx('swish', u, .5); k.sfx('thud', s, .8); k.sfx('streng', s + .1, .9); k.sfx('crack', f + .15, .5);
    if (k.t < u) { const F = [1080, 1020, 350]; kipp(k, F, 0, k.kf([[0, 4], [.3, -34, 'out'], [.45, -30]]), () => m4(k, F)); k.actor('du14', { at: [560, 1030, 370], legs: 'oneleg', yaw: .7, lean: [[0, 6], [.3, -8, 'out']], emo: 'surprised', look: [.8, -.3], arms: { L: [-.7, .1, 'open', 0, 'front'], R: [.85, -.05, 'open', 0, 'front'] } }); }
    else if (k.t < s) { const F = [830, 1010, 370]; const w = Math.sin((k.t - u) * 9) * 5; k.actor('m4', { at: [1090, 1010, 350], ...PO[0][1], dy: -440, rot: 180 + w * 1.5, shadow: false }); k.actor('du14', { at: F, dx: w * 2, legs: 'oneleg', yaw: .5, lean: -7 + w, look: [.8, .3], emo: 'annoyed', arms: { L: [-.75, .25, 'grip', 0, 'front'], R: [.6, .35, 'grip', 0, 'front'] } }); }
    else { const F = [960, 1030, 330], z = Math.sin(k.t * 44) * 3, d = k.kf([[s, 0], [f, .3], [f + .25, 1, 'in']]); const q = k.actor('du14', { at: F, dx: z, legs: 'oneleg', crouch: .25 + d * .75, squash: d * .2, emo: [[s, 'strain'], [f + .3, 'scared']], arms: { L: [.55, -.9, 'open'], R: [.55, -.9, 'open'] }, tilt: z }); k.actor('m4', { at: [890 + z, q.head[1] - q.r - 30 + 168 * .55, 330], ...PO[0][1], dy: 60, rot: 90, shadow: false, legs: 'wide' }); fx(k, 'sweatfly', { x: q.head[0], y: q.head[1], r: 190 }); }
  });
  // 5c Unter den Arm geklemmt und los
  S([5, 'Du'], 'markt_a', k => {
    k.freeze(true); const l = k.w('Arm') + .1; k.cam([[0, 640, 640, 1.35], [l, 660, 640, 1.42], [k.d, 1120, 640, 1.25]]);
    laster(k, 'strasse'); opaOben(k); M.band(k, 'buehne'); k.actor('karussell', { at: 'karussell', dx: -30, dy: -36, arms: 'wave', emo: 'joy', shadow: false }); MENGE.filter(q => q[0] !== 'm4').slice(0, 11).forEach(([w, x, y]) => k.actor(w, { at: auf(x, y), yaw: -.4, ...(PO.find(p => p[0] === w) || [0, {}])[1] }));
    const A = [600, 1040, 300], B = [1540, 1040, 300]; if (k.t < l) { const F = [760, 1040, 290]; const a = k.kf([[0, 0], [k.w('ersten') - .1, 0], [l, -72, 'in']]); if (a < -4) kipp(k, F, 0, a, () => m4(k, F)); else m4(k, F, { shadow: true }); k.actor('du14', { at: A, dx: [[0, -30], [l, 10]], legs: 'oneleg', yaw: .6, emo: 'determined', look: [.7, 0], lean: [[0, 8], [l, -4]], arms: [[0, 'hips'], [.35, { L: [-.4, .4, 'open', 0, 'front'], R: [.9, .1, 'open', 0, 'front'] }], [l - .1, { L: [-.3, .6, 'grip', 0, 'front'], R: [.5, .5, 'grip', 0, 'front'] }]] }); }
    else M.carry(k, 'm4', [[l, A, 'lin'], [k.d + .1, B, 'lin']], { who: PO[0][1], st: { emo: [[0, 'strain'], [l + .7, 'determined']] } });
    k.sfx('swish', l - .15, .5); k.sfx('boing', l, .4); k.hopSfx(l, k.d, 2.4);
  });
  // 5d Dreissig hin, dreissig zurueck
  S([5, 'Dreißig'], 'markt_e', k => {
    k.freeze(true); const p = k.w('Hecke') + .15, z = k.w('Dreißig', 2) - .05, s0 = slot(k, 0), G = 262, y = 1010, X = s0.x + 40; k.cam([[0, 960, 580, 1.05], [k.d, 830, 600, 1.2]]);
    if (k.t < p) M.carry(k, 'm4', [[0, [-260, y, G], 'lin'], [p, [X + 60, y - 60, G * .92], 'lin']], { freq: 3.4, who: PO[0][1] });
    else { reihe(k, 1, { neu: k.kf([[p, 90], [p + .14, 0, 'in']]) }); const h = k.actor('du14', { at: [[p, [X + 190, y - 60, G * .92], 'lin'], [z, [X + 190, y - 60, G * .92], 'lin'], [k.d + .15, [-330, y, G], 'lin']], legs: [[p, 'oneleg'], [z, 'hop']], freq: 3.6, yaw: [[p, -.5], [z - .5, -.4], [z - .35, 0], [z - .05, 0], [z + .05, -.8]], emo: [[p, 'proud'], [z - .45, 'deadpan'], [z, 'determined']], arms: [[p, 'hips'], [z, 'balance']] }); }
    k.text(String(Math.min(30, 1 + Math.floor(k.t / p * 30))), { at: [1620, 190], size: 230, color: '#ffd23e', rot: 5, t0: .01, t1: z }); k.text('+ ' + Math.max(1, Math.min(30, Math.ceil((k.t - z) / (k.d - z) * 30))), { at: [1580, 190], size: 230, color: '#ff8a5a', rot: 5, t0: z });
    k.hopSfx(0, p, 3.4); k.sfx('thud', p + .12, .8); k.hopSfx(z, k.d, 3.6); fx(k, 'dust', { x: s0.x, y: s0.y, t0: p + .12 });
  });
  // 6 Eins. Zwei. Drei. (Sprungschnitte, Kamera fest)
  const setz = (k, ts, von, n0) => { // ts = Zeitpunkte der Ankunft
    let n = n0; ts.forEach(t => { if (k.t >= t) n++; }); const T = ts[n - n0 - 1], t = k.t - (T === undefined ? 0 : T); reihe(k, n, { neu: T === undefined ? 0 : k.kf([[T, 70], [T + .12, 0, 'in']]) });
    const s = slot(k, n - 1), nx = [1, 0, 1, 1, 0, 1][n % 6]; k.actor('du14', DUZ(n0 ? 1 : 0, { at: [s.x + 165, s.y + 62, s.ppm * 1.16], legs: 'oneleg', yaw: -.6, crouch: T === undefined ? 0 : [[T, .6], [T + .2, 0, 'out']], lean: [[T || 0, -14], [(T || 0) + .3, 2, 'back'], [(T || 0) + .9, 4]], emo: ['determined', 'smug', 'strain', 'determined', 'strain', 'tired'][n % 6], arms: [[T || 0, { L: [.8, .1, 'open', 0, 'front'], R: [-.5, .2, 'open', 0, 'front'] }], [(T || 0) + .4, n % 2 ? 'hips' : 'thumb']] }));
    ts.forEach((q, i) => { k.sfx('thud', q + .1, .8); k.sfx('pop', q, .5); const s = slot(k, n0 + i); fx(k, 'dust', { x: s.x, y: s.y, t0: q + .1 }); zahl(k, n0 + i + 1, q, i + 1 < ts.length ? ts[i + 1] : 99, n0 ? {} : { at: [220, 190], rot: -5 }); });
  };
  S(6, 'markt_e', k => { k.freeze(true); const s = slot(k, 1); k.cam([[0, s.x + 90, s.y - 130, 1.7], [k.d, s.x + 110, s.y - 130, 1.85]]); setz(k, [.02, k.w('Zwei') - .05, k.w('Drei') - .05], 0, 0); });
  // 6b Nummer vier: die Buergermeisterin
  P.reg('tragen_kette', (c) => zart(0, .3, () => { const L = [[-60, -34], [16, -30], [96, -14], [150, 6], [96, 24], [16, 38], [-60, 40]]; line(c, smoothPts(L), 30); for (const [x, y] of smoothPts(L)) shape(c, ell(x, y, 13), '#ffd23e', { lw: 6, shW: 7 }); shape(c, ell(196, 6, 52), '#ffd23e', { lw: 9, shW: 16 }); shape(c, ell(196, 6, 34), '#ffe88a', { lw: 6, shW: 8 }); c.save(); c.translate(196, 6); c.rotate(-Math.PI / 2); shape(c, poly([[0, -22], [7, -7], [23, -6], [11, 5], [14, 21], [0, 12], [-14, 21], [-11, 5], [-23, -6], [-7, -7]]), '#e2902a', { lw: 4, sh: false }); c.restore(); }));
  const smoothPts = L => { const o = []; for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < 2; j++) o.push([L[i][0] + (L[i + 1][0] - L[i][0]) * j / 2, L[i][1] + (L[i + 1][1] - L[i][1]) * j / 2]); o.push(L[L.length - 1]); return o; };
  S([6, 'Nummer'], 'markt_a', { blur: 3 }, k => {
    k.freeze(true); const a = k.w('Amtskette'); k.cam([[0, 900, 560, 1.05], [a - .3, 960, 590, 1.12], [a + .2, 1050, 610, 1.26], [k.d, 1060, 612, 1.3]]); laster(k, 'strasse');
    const f = 2, at = [[0, [560, 1060, 430], 'lin'], [a, [940, 1060, 430], 'lin'], [k.d, [990, 1060, 430], 'lin']], p = k._at(at, k.t), bob = -Math.abs(Math.sin(k.t * f * Math.PI)) * 60;
    const q = k.actor('du14', DUZ(1, { at, legs: 'hop', freq: f, yaw: [[0, .7], [a + .3, .5], [a + .6, 0]], lean: -8, tilt: 5, emo: [[0, 'strain'], [a + .5, 'deadpan']], look: [[0, .5, 0], [a, .7, .9], [a + .6, 0, 0]], arms: { L: [.05, .3, 'grip'], R: [.3, .3, 'grip'] } }));
    k.actor('buergermeisterin', { at: p, dx: -40, dy: -110 + bob, rot: 90, ...PO[3][1], arms: { L: [-.2, .85, 'relax', 0, 'front'], R: [.9, .2, 'open'] }, shadow: false, front: (c, i) => { c.save(); c.translate(i.neck[0] + 44, i.neck[1] + 30); P.draw(c, 'tragen_kette', {}, 0); c.restore(); } });
    k.draw(c => { for (const x of [-120, 110]) hand(c, 'grip', p.x + x, p.y - 290 + bob, 1.2, x < 0 ? -1 : 1, 1.25, SKIN); }, true);
    k.hopSfx(0, k.d, f); k.sfx('ding', a + .1, .9); zahl(k, 4, 0, 99, { at: [250, 200], rot: -5 });
  });
  // 6c Das Knie zaehlt sie doppelt
  S([6, 'Dein'], 'markt_a', { blur: 9 }, k => {
    k.freeze(true); const z = k.w('zählt') + .05, d = k.w('doppelt') + .1; k.cam([[0, 960, 560, 1.02], [k.d, 960, 570, 1.12]]); k.shake(z, .25, 14); k.shake(d, .35, 24);
    k.prop('tragen_knie', { at: [820 + Math.sin(k.t * 50) * (k.t > d ? 4 : 1), 560, 400], free: true, b: [[0, .08], [z - .08, .05], [z + .06, .5, 'out'], [z + .3, .15], [d - .05, .12], [d + .08, .95, 'out'], [d + .5, .5]], heiss: [[0, 0], [z, .3], [d, .9]] });
    k.text('1 x', { at: [1420, 380], size: 300, t0: z, t1: d, color: '#ffffff', rot: -4 }); k.text('2 x', { at: [1420, 380], size: 400, t0: d, color: '#ff3b4e', rot: 6 }); k.sfx('crack', z, .7); k.sfx('crack', d, 1); k.sfx('thud', d, .7); fx(k, 'impact', { x: 890, y: 600, t0: d, s: 1.1, color: '#ff8a5a' });
  });
  S([6, 'Fünf'], 'markt_e', k => { k.freeze(true); const s = slot(k, 4); k.cam([[0, s.x - 60, s.y - 120, 1.35], [k.d, s.x - 40, s.y - 120, 1.4]]); setz(k, [.02, k.w('Sechs') - .05], 0, 4); });
  // 7 Nach zwoelf Leuten brennt dein Bein
  S(7, 'markt_a', { blur: 2 }, k => {
    k.freeze(true); const b = k.w('brennt') + .05; k.cam([[0, 900, 620, 1.1], [b, 960, 640, 1.16], [b + .4, 960, 720, 1.42], [k.d, 980, 720, 1.45]]); laster(k, 'strasse'); M.band(k, 'buehne');
    const q = M.carry(k, 'm16', [[0, [640, 1050, 400], 'lin'], [b + .5, [900, 1050, 400], 'lin'], [k.d, [960, 1050, 400], 'lin']], { freq: 1.9, who: PO[11][1], st: DUZ(1, { yaw: [[0, .7], [b + .2, .45]], look: [[0, .5, 0], [b + .1, .2, 1]], pitch: [[0, 0], [b + .2, .4]], emo: [[0, 'strain'], [b + .1, 'shocked'], [b + 1, 'strain']] }) });
    if (k.on(b)) for (const [i, dx, dy, s] of [[0, -52, -96, .62], [1, 26, -110, .5], [2, -14, -44, .66]]) k.prop('tragen_flamme', { at: [q.x + dx, q.y + dy - Math.abs(Math.sin(k.t * 1.9 * Math.PI)) * 40, 400], s: s * k.kf([[b, .1], [b + .2, 1.15, 'back'], [k.d, 1.3]]), seed: i * 2, free: true });
    k.hopSfx(0, k.d, 1.9); k.sfx('hiss', b, .9); k.sfx('whoosh2', b, .5); zahl(k, 12, 0, 99, { at: [250, 200], rot: -5 });
  });
  // 7b Nach zwanzig zittert es
  S([7, 'Nach', 2], 'markt_e', k => {
    k.freeze(true); const z = k.w('zittert'); k.cam([[0, 960, 620, 1.0], [z - .1, 940, 640, 1.06], [z + .05, 760, 800, 1.9, 'out'], [k.d, 760, 800, 2.0]]); reihe(k, 20);
    const j = Math.sin(k.t * 52) * (k.t > z ? 7 : 3); k.actor('du14', DUZ(2, { at: [760, 1050, 330], dx: j, legs: 'oneleg', crouch: k.kf([[0, .1], [z, .2], [k.d, .4]]) + Math.sin(k.t * 47) * .06, lean: 9, emo: [[0, 'tired'], [z, 'scared']], arms: { L: [-.1, .85, 'grip', 0, 'front'], R: [.5, .5, 'open'] }, pitch: .3, look: [0, 1] }));
    if (k.on(z)) for (const d of [-1, 1]) k.draw(c => { for (let i = 0; i < 3; i++) { const x = 760 + d * (74 + i * 22), y = 900 + i * 8, q = 16 * Math.sin(k.t * 60 + i); c.globalAlpha = .9 - i * .25; line(c, [[x + q * .3, y - 40], [x + d * 12 + q * .3, y - 14], [x + q * .3, y + 12], [x + d * 12 + q * .3, y + 38]], 13); line(c, [[x + q * .3, y - 40], [x + d * 12 + q * .3, y - 14], [x + q * .3, y + 12], [x + d * 12 + q * .3, y + 38]], 6, '#ffffff'); } }, true);
    for (let i = 0; i < 7; i++) k.sfx('shiver', z + i * .17, .4); zahl(k, 20, 0, z + .02);
  });
  // 7c Durst: Die Limo haengt in der Luft
  const lim = (k, X, Y, ppm) => { k.prop('tragen_stand', { at: [X, Y, ppm], shadow: 330 }); const h = [X - 0 * ppm / 400, Y - 560 * ppm / 400]; k.prop('tragen_hahn', { at: [h[0], h[1], ppm] }); zart(k, .35, () => k.prop('tragen_strahl', { at: [h[0], h[1], ppm] })); return h; };
  S([7, 'Du'], 'markt_d', { blur: 3 }, k => {
    k.freeze(true); const l = k.w('Limo'), f = k.w('fließt'), h = k.w('Hahn') + .08, X = 1210; k.cam([[0, 960, 560, 1.0], [l - .1, 1000, 540, 1.1], [f, 1010, 520, 1.3], [k.d, 1000, 510, 1.4]]);
    lim(k, X, 1030, 520); const ar = (x, y) => ({ L: [.4, .7, 'open'], R: [x, y, 'grip', 0, 'front'] });
    k.actor('du14', DUZ(2, { at: [[0, [330, 1050, 440], 'lin'], [.75, [880, 1050, 440], 'lin']], legs: [[0, 'hop'], [.75, 'oneleg']], freq: 2.6, yaw: [[0, .8], [h - .1, .55], [h + .1, 0]], emo: [[0, 'tired'], [.8, 'star'], [l + .1, 'confused'], [f, 'surprised'], [h - .05, 'deadpan']], look: [[0, .9, -.2], [l, .9, .1], [l + .3, .8, -.8], [f + .1, .9, .1], [h - .1, .9, .1], [h + .1, 0, 0]], lean: [[0, 4], [.8, 6], [h, 3]],
      hold: { R: { p: 'tragen_glas', s: 1, y: -34, rot: [[0, 0], [f, 0], [f + .1, 22], [f + .2, -22], [f + .3, 22], [f + .4, 0], [h, 0], [h + .2, 175, 'back']] } }, arms: [[0, 'balance'], [.75, ar(.92, .02)], [f, ar(.92, -.06)], [h, ar(.9, .14)]] }));
    k.hopSfx(0, .75, 2.6); k.sfx('ding', .85, .5); k.sfx('glass', f + .1, .5); k.sfx('glass', f + .3, .4); k.sfx('fail', h, .4);
  });
  // 8 Neunundzwanzig: schleppen
  S(8, 'markt_a', k => {
    k.freeze(true); k.cam([[0, 800, 660, 1.3], [k.d, 900, 670, 1.42]]); laster(k, 'strasse'); opaOben(k); M.band(k, 'buehne');
    const f = 1.35, q = M.carry(k, 'm18', [[0, [700, 1050, 360], 'lin'], [k.d, [930, 1050, 360], 'lin']], { freq: f, who: PO[6][1], st: DUZ(3, { lean: 20, crouch: .25, tilt: Math.sin(k.t * 4) * 5, emo: 'tired', look: [.4, .9], pitch: .3 }) }); tropf(k, q.head[0], q.head[1], q.r); k.hopSfx(0, k.d, f, .8); k.sfx('streng', .3, .8); zahl(k, 29, 0, 99);
  });
  // 8b Dreissig: mit dem Ruecken in die Reihe geschoben
  S([8, 'Dreißig'], 'markt_e', k => {
    k.freeze(true); const s = slot(k, 13), F = { x: s.x, y: s.y, ppm: s.ppm }, a = .42; k.cam([[0, 1060, 620, 1.25], [k.d, 1150, 640, 1.42]]); reihe(k, 13); const dx = k.kf([[0, 230], [a, 0, 'out']]);
    k.actor('m13', { at: F, dx, ...PO[18][1] }); const j = Math.sin(k.t * 45) * 3;
    const q = k.actor('du14', DUZ(3, { at: { ...F, x: F.x + 190, y: F.y + 30 }, dx: dx + j, legs: 'oneleg', yaw: [[0, .3], [a + .4, 0]], lean: [[0, -24], [a, -26], [a + .5, -12]], crouch: [[0, .4], [a + .4, .3]], emo: [[0, 'strain'], [a + .2, 'tired']], arms: { L: [.5, .6, 'open'], R: [.2, .5, 'open'] } })); tropf(k, q.head[0], q.head[1], q.r); k.sfx('skid', .05, .5); k.sfx('thud', a, .7); zahl(k, 30, 0, 99, { at: [260, 200], rot: -5 });
  });
  // 8c Einunddreissig: Gesicht nah, jemand ueber der Schulter
  S([8, 'Einunddreißig'], 'markt_a', { blur: 8 }, k => {
    k.freeze(true); k.cam([[0, 960, 540, 1.04], [k.d, 960, 530, 1.12]]); const hb = -Math.abs(Math.sin(k.t * 1.1 * Math.PI)) * 46;
    k.actor('m5', { at: [1240, 1380, 640], dy: -330 + hb, rot: 70, ...PO[14][1], emo: 'laugh', legs: 'stand', shadow: false });
    const q = k.actor('du14', DUZ(3, { at: [900, 1400, 660], dy: hb, legs: 'oneleg', yaw: .1, tilt: -9, emo: [[0, 'strain'], [.55, 'tired']], look: [0, .3], arms: { L: [-.2, .5, 'fist', 0, 'front'], R: [.42, .22, 'grip', 0, 'front'] } })); tropf(k, q.head[0], q.head[1], q.r, 7); k.sfx('hop', .02, .8); k.sfx('hop', .92, .8); zahl(k, 31, 0, 99);
  });
  // 9 Zwoelf fehlen noch
  S(9, 'markt_a', k => {
    k.freeze(true); k.mood('spannung'); k.cam([[0, 960, 600, 1.2], [k.d, 960, 560, 1.02]]); laster(k, 'strasse'); opaOben(k); zwoelf(k); k.actor('jule14', { at: auf(1090, 965), arms: { L: [.24, .95, 'relax'], R: [.15, -.1, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', y: -20 } }, emo: 'laugh', yaw: -.35 });
    const j = Math.sin(k.t * 2.6 * Math.PI) * .12; const q = k.actor('du14', DUZ(3, { at: auf(760, 1030), legs: 'oneleg', back: false, yaw: [[0, .4], [.6, -.5], [1.1, .5]], lean: 14, crouch: .35 + j, emo: 'worried', arms: { L: [-.05, .8, 'grip', 0, 'front'], R: [.3, .7, 'relax'] } })); tropf(k, q.head[0], q.head[1], q.r);
    k.text('12', { at: [960, 170], size: 240, color: '#ff5d5d', t0: 0, rot: -3 }); k.sfx('suspense_hit', 0, .5);
  });
  // 9b Jule fehlt noch
  const jule = (k, at, o = {}) => k.actor('jule14', { at, emo: 'laugh', yaw: -.25, tilt: 6, arms: { L: [.24, .95, 'relax'], R: [.62, .12, 'grip', 0, 'front'] }, hold: { R: { p: 'tragen_watte', y: -24, s: 1.1 } }, ...o });
  S([9, 'Jule'], 'markt_d', { blur: 6 }, k => { k.freeze(true); k.cam([[0, 960, 560, 1.0], [k.d, 960, 520, 1.24]]); jule(k, [930, 1330, 620]); k.prop('balloon', { at: [420, 720, 420], color: '#ffd23e' }); k.sfx('heart', .1, .7); k.sfx('heart', .75, .7); });
  // 10 Du huepfst auf sie zu
  S(10, 'markt_d', { blur: 1 }, k => {
    k.freeze(true); k.cam([[0, 900, 580, 1.0], [k.d, 1010, 590, 1.18]]); jule(k, [1420, 1010, 360]); const f = 1.7, q = k.actor('du14', DUZ(3, { at: [[0, [250, 1030, 385], 'lin'], [k.d, [880, 1030, 385], 'lin']], legs: 'hop', freq: f, yaw: .75, lean: [[0, 14], [k.d, 26]], tilt: Math.sin(k.t * 5) * 6, emo: 'strain', look: [1, 0], arms: { L: [.7, .3, 'open'], R: [.95, -.05, 'open', 0, 'front'] } })); tropf(k, q.head[0], q.head[1], q.r); k.hopSfx(0, k.d, f, .9);
  });
  // 10b Das Knie knickt weg
  S([10, 'Dein'], 'markt_d', { blur: 9 }, k => {
    k.freeze(true); const w = k.w('knickt') + .08; k.cam([[0, 900, 560, 1.05], [w, 900, 570, 1.1], [w + .15, 920, 650, 1.25, 'out'], [k.d, 920, 670, 1.32]]); k.shake(w, .45, 30);
    k.prop('tragen_knie', { at: [880 + Math.sin(k.t * 55) * 6, 540, 420], free: true, b: [[0, .15], [w - .1, .1], [w + .12, 1.25, 'in'], [k.d, 1.5]], heiss: .8, dy: [[0, 0], [w, 0], [w + .25, 130, 'in'], [k.d, 170]] }); fx(k, 'impact', { x: 1080, y: 640, t0: w, s: 1.5, color: '#ff5d5d' }); k.sfx('crack', w, 1); k.sfx('bass_drop', w + .05, .5); for (let i = 0; i < 3; i++) k.sfx('shiver', i * .15, .4);
  });
  // 11 Noch nicht! Bitte!
  S(11, 'markt_d', { blur: 10 }, k => {
    k.freeze(true); const b = k.w('Bitte'), j = Math.sin(k.t * 43) * 3; k.cam([[0, 960, 540, 1.0], [b, 960, 530, 1.1], [k.d, 960, 520, 1.22]]);
    const q = k.actor('du14', DUZ(3, { at: [900, 1560, 860], dx: j, dy: [[0, -60], [k.d, 60, 'lin']], legs: 'oneleg', yaw: .2, tilt: [[0, -6], [b, -12], [k.d, -16]], emo: [[0, 'scared'], [b - .05, 'worried']], look: [[0, .7, -.1], [b, .7, 0]], arms: { L: [.3, .8, 'relax'], R: [.9, -.1, 'open', 0, 'front'] } })); tropf(k, q.head[0], q.head[1], q.r, 7); k.sfx('heart', 0, .8); k.sfx('heart', .7, .8); k.sfx('heart', 1.4, .9);
  });
  // 11b Die Hand reicht nicht: Finger vor Jule
  S([11, 'Noch', 2], 'markt_d', { blur: 6 }, k => {
    k.freeze(true); k.cam([[0, 1000, 540, 1.06], [k.d, 980, 570, 1.12]]); jule(k, [1420, 1330, 600]); const j = Math.sin(k.t * 50) * 4;
    k.actor('du14', DUZ(3, { at: [430, 1420, 660], dx: [[0, 0], [k.d, -50]], dy: [[0, 0], [k.d, 90, 'in']], legs: 'oneleg', yaw: .75, lean: [[0, 24], [k.d, 32]], emo: 'cry', look: [1, -.1], arms: { L: [.4, .8, 'open'], R: [1, -.06 + j * .002, 'open', 0, 'front'] } })); k.sfx('heart', .05, 1);
  });
  // 12 Dein linker Fuss beruehrt den Boden
  S(12, 'markt_a', { blur: 5, lead: .42 }, k => {
    k.freeze(true); const b = k.w('Boden') + .05, y = 985; k.cam([[0, 960, 700, 1.22], [b, 980, 730, 1.42], [k.d, 990, 735, 1.5]]); k.shake(b, .3, 9);
    laster(k, [960, 800, 118]); const z = Math.sin(k.t * 48) * (k.t < b ? 3.5 : 0), h = k.kf([[0, 250], [k.w('berührt'), 74, 'io'], [b, 0, 'in']]);
    k.prop('tragen_schuh', { at: [700, y, 400], dx: z, m: -1, shadow: 230, free: true }); k.prop('tragen_schuh', { at: [1230, y, 400], dy: -h, k: k.kf([[0, 11], [k.w('berührt'), 7], [b, 0, 'in']]), shadow: 110 + 120 * (1 - h / 250), shadowA: 1.1 - h / 300, free: true });
    k.sfx('heart', .1, 1); k.sfx('heart', .85, 1); k.sfx('thud', b, 1); k.sfx('bass_drop', b, .8); fx(k, 'dust', { x: 1230, y, t0: b, s: 1.5, n: 9, dur: 1 });
  });
};
