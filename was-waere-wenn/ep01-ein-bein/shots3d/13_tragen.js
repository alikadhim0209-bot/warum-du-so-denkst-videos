// Kapitel tragen, Version 2: Die Welt steht, nur DU huepft. 31 von 43 Leuten zur Hecke, dann gibt das Knie nach.
// Fahrten: sets/fahrten/markt.py at1-at9. Der Laster gehoert zur Kulisse (Front y = 10.6), Leute stehen an M3.LEUTE.
const M3 = require('./_markt3');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look }) => {
  M3.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const JEANS = '#3b3f63', SKIN = '#e9b48a';
  const fx = (k, n, o) => k.fx(n, { free: true, ...o });
  const zart = (k, f, fn) => { const q = Look.freeze; Look.freeze = f; fn(); Look.freeze = q; };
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
  P.reg('tragen_sparks', (c, o, t) => zart(0, .3, () => P.draw(c, 'tragen_funken', o, t)));
  P.reg('tragen_kette', (c) => zart(0, .3, () => { const L = [[-60, -34], [16, -30], [96, -14], [150, 6], [96, 24], [16, 38], [-60, 40]]; line(c, smoothPts(L), 30); for (const [x, y] of smoothPts(L)) shape(c, ell(x, y, 13), '#ffd23e', { lw: 6, shW: 7 }); shape(c, ell(196, 6, 52), '#ffd23e', { lw: 9, shW: 16 }); shape(c, ell(196, 6, 34), '#ffe88a', { lw: 6, shW: 8 }); c.save(); c.translate(196, 6); c.rotate(-Math.PI / 2); shape(c, poly([[0, -22], [7, -7], [23, -6], [11, 5], [14, 21], [0, 12], [-14, 21], [-11, 5], [-23, -6], [-7, -7]]), '#e2902a', { lw: 4, sh: false }); c.restore(); }));
  const smoothPts = L => { const o = []; for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < 2; j++) o.push([L[i][0] + (L[i + 1][0] - L[i][0]) * j / 2, L[i][1] + (L[i + 1][1] - L[i][1]) * j / 2]); o.push(L[L.length - 1]); return o; };
  // ---------- Bausteine ----------
  // Ort aus Keyframes [[t, [x, y], ease], ...] zur Shot-Zeit (fuer Dinge, die DU traegt: sie sind eingefroren, wandern aber mit)
  const ort = (L, t) => { if (typeof L[0] === 'number') return L; if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const u = EASE[L[i][2] || 'io']((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[i][1].map((v, j) => L[i - 1][1][j] + (v - L[i - 1][1][j]) * u); } return L[L.length - 1][1]; };
  const dreck = n => c => { c.fillStyle = col('rgba(116,72,48,.42)'); const L = [[-92, 58, 34, 15, -.5], [70, -92, 30, 13, .4], [100, 40, 20, 32, .3], [-40, 108, 30, 12, .1], [-112, -44, 16, 26, .2]]; for (let i = 0; i < Math.min(5, n * 2 - 1); i++) { const [x, y, a, b, r] = L[i]; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); } };
  const tropf = (k, q, n = 5) => k.draw(c => { const [x, y] = q.head, r = q.r; for (let i = 0; i < n; i++) { const u = (k.t * .9 + i / n) % 1, d = i % 2 ? 1 : -1, X = x + d * r * (.85 + .3 * rnd(i) + u * .3), Y = y - r * .6 + u * u * r * 2.2; c.save(); c.translate(X, Y); c.scale(r / 170, r / 170); c.globalAlpha = 1 - u * u; shape(c, smooth([[0, -30], [15, 2], [0, 18], [-15, 2]]), '#8fd8ff', { lw: 6, sh: false }); c.restore(); } }, true);
  const du = (k, o = {}) => k.actor('du14', { ruhig: true, legs: 'oneleg', emo: 'neutral', ...o, sp: { ...(o.muede ? { bags: 1 } : {}) }, overHead: o.dreck && o.kopffrontal ? dreck(o.dreck) : undefined });
  const zahl = (k, s, t0, t1, o = {}) => k.text(String(s), { at: [1650, 190], size: 240, color: '#ffd23e', t0, t1, rot: 5, ...o });
  const ALLE = M3.LEUTE.map(l => l[0]), ST = n => (M3.LEUTE.find(l => l[0] === n) || [0, 0, 0, 0, {}])[4];
  const weg = n => ALLE.slice(0, n); // die ersten n sind schon an der Hecke
  const JU = [.75, -7.7];
  const jule = (k, o = {}) => k.actor('jule14', { welt: JU, blick: -112, ruhig: true, emo: 'laugh', tilt: 5, arms: { L: [.24, .95, 'relax'], R: [.62, .12, 'grip', 0, 'front'] }, hold: { R: { p: 'tragen_watte', y: -24, s: 1.1 } }, ...o });
  const funken = (k, o = {}) => { for (const x of [-1.1, 1.1]) for (const y of [11.75, 15.5]) if (!(o.nur && (x !== o.nur))) k.prop('tragen_sparks', { welt: M3.auf(x * 1.12, y - .2), s: .42, flip: o.flip === undefined ? x > 0 : o.flip, shadow: 0, schatten: 0, ...(o.st || {}) }); };
  const platz = (k, n, o = {}) => { M3.karussell(k); M3.band(k); M3.leute(k, { still: true, ohne: [...weg(n), ...(o.ohne || [])] }); if (!o.ohneJule) jule(k); };
  // Steife Person quer unter dem Arm. w = Keyframes von DU, d = Bildrichtung (1 = nach rechts), o.f = Huepfer je s
  const trage = (k, who, w, o = {}) => {
    const p = ort(w, k.t), d = o.d || 1, f = o.f || 2.2, steht = o.steht, b = steht ? 0 : Math.abs(Math.sin(k.t * f * Math.PI)) * .17;
    const q = du(k, { welt: p, blick: o.blick === undefined ? (d > 0 ? 12 : 168) : o.blick, legs: steht ? 'oneleg' : 'hop', freq: f, lean: d * 6, emo: 'strain', ...(o.du || {}), arms: { L: [.2, .5, 'fist', 0, 'back'], R: [.2, .5, 'fist', 0, 'back'] } });
    k.actor(who, { welt: [p[0], p[1], (p[2] || 0) + (o.h === undefined ? -.05 : o.h) + b], tiefe: -.12, dx: -d * (o.zur || .1) * q.ppm, rot: d * 90 + (o.kipp || 0), ruhig: true, dreh: d * 14, noidle: true, ...ST(who), legs: 'stand', arms: o.arms || ST(who).arms, shadow: false, ...(o.who || {}) });
    k.draw(c => { const x = q.hip[0], y = q.neck[1], s = q.s; tube(c, [x - d * 46 * s, y + 34 * s], [x - d * 74 * s, y + 120 * s], [x + d * 26 * s, y + 172 * s], 54 * s, '#1f9d8f'); shape(c, ell(x + d * 40 * s, y + 176 * s, 32 * s, 28 * s), SKIN, { lw: 9 * s, shW: 10 * s }); }, true); // Arm liegt ueber der Person
    return q;
  };
  // Hecke: 27 Plaetze in drei Reihen
  const slot = i => i < 9 ? [11.45, 3.3 - i * .74] : i < 18 ? [10.6, 2.95 - (i - 9) * .74] : [9.75, 3.2 - (i - 18) * .74];
  const reihe = (k, n, o = {}) => { for (let i = o.von || 0; i < n; i++) { const nm = ALLE[i], [x, y] = slot(i); k.actor(nm, { welt: [x, y, i === n - 1 ? o.neu || 0 : 0], blick: 178 + ((i * 47) % 40) - 20, ruhig: true, ...ST(nm) }); } };

  // 1 Stille. Fahrt an der stehenden Menge vorbei; DU steht als Einziges bunt darin
  S(1, 'markt_a', { fahrt: 'markt_at1' }, k => {
    k.freeze(true); k.mood('pause'); k.weg([0, .5, 'lin']); platz(k, 0); funken(k);
    k.prop('pigeon', { welt: [-1.4, -3], hoch: 3.1, fly: 1, shadow: 0 });
    du(k, { welt: [-1.45, -4.7], blick: [[0, -100], [1.1, -100], [1.9, 60]], legs: 'high', arms: 'balance', emo: [[0, 'surprised'], [1.3, 'neutral']], look: [[0, 0, 0], [.4, -.8, 0], [.8, .8, 0]] });
  });
  // 2 Unter den Reifen haengen Funken: einen antippen
  S([2, 'Unter'], 'markt_a', { fahrt: 'markt_at2' }, k => {
    k.freeze(true); const p = 1.0; k.weg([0, .8, 'sanft']); k.cam([[0, 1060, 580, 1.12], [k.d, 1060, 610, 1.2]]);
    const st = k.kf([[0, 0], [p, 0], [p + .08, 40, 'out'], [p + .7, 22]]); k.prop('tragen_sparks', { welt: M3.auf(1.25, 11.7), s: .8, flip: true, i: 9, stups: st, schatten: 0 }); k.prop('tragen_sparks', { welt: M3.auf(1.25, 15.4), s: .7, flip: true, schatten: 0 });
    du(k, { welt: M3.auf(2.5, 12.7), zu: [1.4, 12.1], lean: [[0, 0], [.7, 10], [p + .15, 7]], emo: [[0, 'neutral'], [p + .1, 'surprised'], [p + .7, 'neutral']], look: [.3, .8], pitch: .5, arms: [[0, 'down'], [.45, { R: [.5, .55, 'point', 0, 'front', undefined, .8], L: [.3, .85, 'relax'] }], [p - .1, { R: [.5, .62, 'point', 0, 'front', undefined, .95], L: [.3, .85, 'relax'] }], [p + .5, { R: [.5, .45, 'open', 0, 'front', undefined, .6], L: [.3, .85, 'relax'] }]] });
    k.sfx('spark', p, .8); k.sfx('ding', p + .03, .5);
  });
  // 3a Schieben, der Fuss rutscht weg
  const schieb = (k, o) => du(k, { arms: { L: [.25, .05, 'palm', 0, 'front', undefined, .95], R: [.25, .1, 'palm', 0, 'front', undefined, .95] }, look: [.2, 0], ...o });
  S(3, 'markt_a', { fahrt: 'markt_at2' }, k => {
    k.freeze(true); k.weg(.5); k.cam([[0, 860, 560, 1.12], [k.d, 830, 560, 1.18]]); funken(k, { nur: 1.1 });
    const sch = [1.0, 1.8, 2.45], y = [[0, 9.95]], cr = [[0, 0], [.4, .2]]; for (const a of sch) { y.push([a - .3, 9.95], [a, 9.45, 'in'], [a + .3, 9.95, 'out']); cr.push([a - .3, .15], [a, .65, 'in'], [a + .3, .1, 'out']); }
    const q = schieb(k, { welt: [.45, k.kf(y)], blick: 92, lean: k.kf([[0, 0], [.4, 16], ...sch.flatMap(a => [[a - .3, 18], [a, 34, 'in'], [a + .3, 18, 'out']])]), crouch: k.kf(cr), emo: [[0, 'neutral'], [.45, 'strain']] });
    for (const a of sch) { fx(k, 'dust', { x: q.x, y: q.y, t0: a - .1, s: .8 }); k.sfx('skid', a - .12, .5); } k.sfx('streng', .5, .8); k.sfx('streng', 1.9, .7);
  });
  // 3b Auf einem Bein: der Schuh rutscht auf der Stelle
  S([3, 'Auf'], 'markt_a', { fahrt: 'markt_at4' }, k => {
    k.freeze(true); k.weg(0); k.cam([[0, 900, 640, 1.17], [k.d, 900, 640, 1.2]]);
    const f = 2.4, u = (k.t * f) % 1, x = u < .72 ? u / .72 : 1 - (u - .72) / .28, h = u < .72 ? 0 : Math.sin((u - .72) / .28 * Math.PI) * .05;
    const q = schieb(k, { welt: [.1, 9.95 - x * .28, h], blick: 90, lean: 20 }); if (u < .72) fx(k, 'whoosh', { x: q.x - 90, y: q.y - 30, ang: 0, len: 110, n: 3 }); for (let i = 0; i < 4; i++) { fx(k, 'dust', { x: q.x + ((i * 37) % 60) - 30, y: q.y, t0: i * .4 + .05, s: 1.1, n: 8 }); k.sfx('skid', i * .4 + .05, .45); }
  });
  // 3c Elf Tonnen: mit dem Ruecken dagegen, dann einsehen
  S([3, 'Elf'], 'markt_a', { fahrt: 'markt_at3' }, k => {
    k.freeze(true); const e = k.w('Tonnen'); k.weg(.35); k.shake(.05, .5, 5); funken(k, { nur: -1.1 });
    du(k, { welt: [.15 + Math.sin(k.t * 47) * (k.t < e + .3 ? .008 : 0), 10.2], blick: -100, crouch: [[0, .35], [e + .25, .5], [e + .6, .05]], lean: [[0, 4], [e + .6, 0]], arms: [[0, { L: [.55, .6, 'palm'], R: [.55, .6, 'palm'] }], [e + .4, 'down']], emo: [[0, 'strain'], [e + .4, 'deadpan']], noblink: true });
    k.text('11 t', { at: [1560, 270], size: 250, color: '#ffd23e', t0: 0, rot: 6 }); k.sfx('streng', 0, 1); k.sfx('bigthud', .02, .5);
  });
  // 3d Durchs Fenster nach der Handbremse
  S([3, 'Dann'], 'markt_a', { fahrt: 'markt_at2' }, k => {
    k.freeze(true); const g = k.w('greifst') + .3, z = k.w('ziehst') + .1, b = k.w('Handbremse') + .55; k.weg([.1, .95, 'sanft']); k.cam([[0, 960, 540, 1.05], [b, 980, 500, 1.2], [k.d, 1000, 520, 1.16]]); k.shake(b, .3, 14); funken(k, { nur: 1.1 });
    const zz = k.t > z && k.t < b ? Math.sin(k.t * 50) * .006 : 0, hx = k.kf([[0, 2.9], [.55, 1.62, 'lin'], [b, 1.62], [b + .3, 2.35, 'out']]);
    du(k, { welt: [[0, M3.auf(3.1, 10.2)], [.55, M3.auf(1.6 + zz, 11.55), 'lin'], [b, M3.auf(1.6 + zz, 11.55)], [b + .3, M3.auf(2.3, 11.1), 'out']], blick: [[0, 135], [.55, 168], [b, 168], [b + .12, 168], [b + .8, 292]], legs: [[0, 'hop'], [.55, 'oneleg']], freq: 3.4, lean: k.kf([[0, 0], [g, 12], [z, 6], [b - .05, -6], [b + .2, -14, 'out'], [b + .6, 0]]), emo: [[0, 'neutral'], [z, 'strain'], [b, 'surprised'], [b + .6, 'neutral']],
      arms: [[0, 'balance'], [g - .1, { L: [.2, .3, 'palm', 0, 'back', undefined, .7], R: [.15, -.85, 'grip', 0, 'back', undefined, .5] }], [b + .02, { L: [.3, .8, 'relax'], R: [.5, .1, 'grip', 0, 'front', undefined, .6] }]], hold: k.t > b ? { R: { p: 'tragen_bremse', s: .9, rot: 12, under: false } } : null });
    k.hopSfx(0, .55, 3.4); k.sfx('creak', z, .9); k.sfx('streng', z, .7); k.sfx('crack', b, 1); k.sfx('metal', b + .05, .8);
  });
  // 3e Jetzt hast du sie in der Hand
  const NAH = [-1.15, 7.7], brem = { L: [.24, .95, 'relax'], R: [.5, .0, 'grip', 0, 'front'] };
  S([3, 'Jetzt'], 'markt_a', { fahrt: 'markt_at3' }, k => {
    k.freeze(true); k.weg(.8); k.schaerfe(2.6, 5); funken(k, { nur: -1.1 }); const h = k.w('Hand');
    du(k, { welt: NAH, dreh: [[0, 34], [h + .1, 34], [h + .7, 4]], look: [[0, .7, .1], [h + .1, .7, .1], [h + .25, 0, 0]], emo: [[0, 'neutral'], [h + .2, 'deadpan']], noblink: true, arms: brem, hold: { R: { p: 'tragen_bremse', s: 1.05, rot: [[0, 22], [.4, 10], [1, 14], [1.6, 10]] } } }); k.sfx('metal', h + .1, .3);
  });
  // 4 Dann eben die Leute: der Hebel bleibt in der Luft haengen
  S(4, 'markt_a', { fahrt: 'markt_at3' }, k => {
    k.freeze(true); const l = .22; k.weg(.8); k.schaerfe(2.6, 5); funken(k, { nur: -1.1 });
    const q = du(k, { welt: [[0, NAH], [l + .35, NAH], [k.d + .5, [-3.4, 6.9], 'in']], legs: [[0, 'oneleg'], [l + .4, 'hop']], freq: 3, dreh: [[0, 4], [l + .1, 4], [l + .5, -60]], look: [-.4, 0], emo: 'deadpan', arms: [[0, brem], [l, { L: [.24, .95, 'relax'], R: [.62, .3, 'open', 0, 'front'] }], [l + .4, 'down']], hold: k.t < l ? { R: { p: 'tragen_bremse', s: 1.05, rot: 10 } } : null });
    if (k.t >= l) { const p = k.p3(NAH[0], NAH[1], 0); k.prop('tragen_bremse', { at: [p.x + .38 * p.ppm, p.y - 1.0 * p.ppm, p.ppm], s: 1.0, rot: 10 }); } k.sfx('pop', l, .5); k.sfx('ding', l + .1, .3);
  });
  // 5a Schaufensterpuppen: anklopfen
  const F = [-1.5, 1.6], puppe = (k, o = {}) => k.actor('m4', { welt: F, blick: -112, ruhig: true, ...ST('m4'), ...o });
  S(5, 'markt_a', { fahrt: 'markt_at5' }, k => {
    k.freeze(true); const kl = k.w('Schaufensterpuppen'); k.weg([0, .7, 'lin']); M3.leute(k, { still: true, ohne: ['m4', 'm8', 'm13', 'm20', 'buergermeisterin', 'm9'] }); M3.karussell(k);
    puppe(k, { rot: k.kf([[0, 0], [kl, 0], [kl + .1, 5, 'out'], [kl + .32, -4], [kl + .55, 3], [kl + .78, -1.5], [kl + 1, 0]]) });
    const kn = (y) => ({ L: [.3, y, 'fist', 0, 'front', undefined, .75], R: [.3, .85, 'relax'] });
    du(k, { welt: [[0, [-4.3, 1.0]], [kl - .4, [-2.5, 1.3], 'lin']], legs: [[0, 'hop'], [kl - .4, 'oneleg']], freq: 2.6, blick: [[0, 12], [kl + .9, 12], [kl + 1.5, -95]], look: [[0, .5, 0], [kl + .9, .5, 0], [kl + 1, 0, 0]], emo: [[0, 'neutral'], [kl + 1, 'deadpan']], noblink: k.t > kl + 1, arms: [[0, 'balance'], [kl - .35, kn(-.05)], [kl - .06, kn(.08)], [kl + .1, kn(-.05)], [kl + .22, kn(.08)], [kl + .6, 'down']] });
    k.hopSfx(0, kl - .4, 2.6); k.sfx('knock', kl, 1); k.sfx('creak', kl + .5, .4);
  });
  // 5b Steif / unpraktisch / schwerer: drei Schnitte
  S([5, 'Steif'], 'markt_a', { fahrt: 'markt_at5' }, k => {
    k.freeze(true); const u = k.w('unpraktisch') - .08, s = k.w('schwerer') - .12, f = k.w('aussehen'); k.weg([[0, .7], [u, .7], [u + .01, .1, 'lin'], [s, .1], [s + .01, .5, 'lin'], [k.d, .5]]); k.cam([[0, 960, 540, 1.12], [u, 960, 540, 1.12], [u + .01, 960, 540, 1], [s, 960, 540, 1.0], [k.d, 960, 540, 1.04]]);
    M3.leute(k, { still: true, ohne: ['m4', 'm8', 'm13', 'm20', 'buergermeisterin', 'm9', 'm14'] }); M3.karussell(k); k.sfx('creak', .02, .7); k.sfx('swish', u, .5); k.sfx('thud', s, .8); k.sfx('streng', s + .1, .9); k.sfx('crack', f + .15, .5);
    if (k.t < u) { const r = k.kf([[0, 0], [.35, 26, 'out'], [.5, 23]]); k.actor('m4', { welt: [-1.45, 1.5], blick: -100, ruhig: true, ...ST('m4'), rot: r, dx: r * 4.2 }); du(k, { welt: [-2.35, 1.35], blick: 5, lean: [[0, 6], [.35, 14]], emo: 'neutral', arms: { L: [.2, .1, 'palm', 0, 'front', undefined, .9], R: [.2, .1, 'palm', 0, 'front', undefined, .9] } }); }
    else if (k.t < s) { const w = Math.sin((k.t - u) * 9) * 4; du(k, { welt: [-1.7, 1.4], blick: -110, lean: w, emo: 'annoyed', look: [.7, .2], arms: { L: [.5, .5, 'grip', 0, 'front'], R: [.35, .4, 'grip', 0, 'front'] } }); k.actor('m4', { welt: [-1.12, 1.25, .5], ruhig: true, blick: -110, ...ST('m4'), rot: 180 + w * 1.5, shadow: false }); }
    else { const d = k.kf([[s, 0], [f, .25], [f + .3, 1, 'in'], [k.d, 1]]), z = Math.sin(k.t * 44) * .006; const q = du(k, { welt: [-1.05 + z, 2.6], blick: -105, crouch: .1 + d * .55, emo: [[s, 'strain'], [f + .5, 'deadpan']], noblink: true, arms: { L: [.5, -.95, 'palm'], R: [.5, -.95, 'palm'] } }); k.actor('m4', { at: [q.head[0] - .3 * q.ppm, q.head[1] - q.r * 1.15 + .14 * q.ppm, q.ppm], ruhig: true, dreh: 0, ...ST('m4'), arms: 'down', rot: 90, shadow: false }); }
  });
  // 5c Unter den Arm geklemmt und los
  S([5, 'Du'], 'markt_a', { fahrt: 'markt_at1' }, k => {
    k.freeze(true); const l = k.w('Arm') + .1, A = [-1.7, -4.9], B = [1.25, -5.0]; k.weg([[0, .15], [l, .25, 'lin'], [k.d, 1, 'lin']]); platz(k, 1); funken(k);
    if (k.t < l) { const r = k.kf([[0, 0], [l - .45, 0], [l, 84, 'in']]); k.actor('m4', { welt: [-.95, -4.8, r / 84 * -.1], blick: -100, ruhig: true, ...ST('m4'), rot: r, dx: -r }); du(k, { welt: A, blick: 5, look: [.5, 0], lean: [[0, 0], [l - .45, 8], [l, 0]], arms: [[0, 'down'], [.5, { L: [.2, .2, 'open', 0, 'front', undefined, .85], R: [.2, .3, 'open', 0, 'front', undefined, .85] }]], emo: 'neutral' }); }
    else trage(k, 'm4', [[l, A, 'lin'], [k.d + .1, B, 'lin']], { f: 2.4, blick: 0 });
    k.sfx('swish', l - .15, .5); k.sfx('boing', l, .4); k.hopSfx(l, k.d, 2.4);
  });
  // 5d Dreissig hin, dreissig zurueck
  S([5, 'Dreißig'], 'markt_a', { fahrt: 'markt_at7' }, k => {
    k.freeze(true); const p = k.w('Hecke') + .15, z = k.w('Dreißig', 2) - .05, [sx, sy] = slot(0); k.weg([0, .35, 'lin']); k.cam([[0, 800, 560, 1.2], [k.d, 830, 560, 1.18]]);
    if (k.t < p) trage(k, 'm4', [[0, [7.6, 4.3], 'lin'], [p, [sx - .6, sy], 'lin']], { f: 3.4, blick: -25 });
    else { reihe(k, 1, { neu: k.kf([[p, .2], [p + .14, 0, 'in']]) }); du(k, { welt: [[p, [sx - .55, sy - .65]], [z, [sx - .55, sy - .65]], [k.d + .1, [7.4, 3.6], 'lin']], legs: [[p, 'oneleg'], [z, 'hop']], freq: 3.6, blick: [[p, 95], [p + .4, 95], [p + .8, 180], [z, 180], [z + .3, 150]], emo: 'deadpan', arms: [[p, 'down'], [z, 'balance']] }); }
    zahl(k, Math.min(30, 1 + Math.floor(k.t / p * 30)), .01, z); zahl(k, '+ ' + Math.max(1, Math.min(30, Math.ceil((k.t - z) / (k.d - z) * 30))), z, 99, { color: '#ff8a5a' });
    k.hopSfx(0, p, 3.4); k.sfx('thud', p + .12, .8); k.hopSfx(z, k.d, 3.6);
  });
  // 6 Eins. Zwei. Drei. Sprungschnitte
  const setz = (k, ts, n0) => {
    let n = n0; ts.forEach(t => { if (k.t >= t) n++; }); const j = n - n0 - 1, T = j < 0 ? 0 : ts[j]; reihe(k, n, { neu: j < 0 ? 0 : k.kf([[T, .2], [T + .12, 0, 'in']]) });
    const [x, y] = slot(Math.max(0, n - 1)); du(k, { welt: [x - .45, y - .95], blick: [[T, 80], [T + .35, 80], [T + .8, 185]], lean: [[T, 14], [T + .3, 2]], crouch: [[T, .35], [T + .3, 0]], emo: n > 4 ? 'strain' : 'deadpan', arms: [[T, { L: [.3, .2, 'open', 0, 'front', undefined, .85], R: [.3, .2, 'open', 0, 'front', undefined, .85] }], [T + .4, n % 2 ? 'down' : 'hips']] });
    ts.forEach((q, i) => { k.sfx('thud', q + .1, .8); k.sfx('pop', q, .5); zahl(k, n0 + i + 1, q, i + 1 < ts.length ? ts[i + 1] : 99, n0 ? { at: [620, 130], size: 200 } : { at: [230, 190], rot: -5 }); });
  };
  S(6, 'markt_a', { fahrt: 'markt_at10' }, k => { k.freeze(true); k.weg(0); k.cam([[0, 940, 540, 1.04], [k.d, 960, 540, 1.12]]); setz(k, [.0, k.w('Zwei') - .05, k.w('Drei') - .05], 0); });
  // 6b Nummer vier: die Buergermeisterin mit Amtskette
  S([6, 'Nummer'], 'markt_a', { fahrt: 'markt_at6' }, k => {
    k.freeze(true); const a = k.w('Amtskette'); k.weg([0, .9, 'lin']); M3.leute(k, { still: true, ohne: weg(4) }); M3.band(k); M3.karussell(k); funken(k);
    trage(k, 'buergermeisterin', [[0, [-2.5, -6.9], 'lin'], [a + .2, [-.6, -7.2], 'lin'], [k.d, [-.25, -7.2], 'lin']], { f: 2, blick: -15, arms: { L: [.1, .85, 'relax', 0, 'front'], R: [.24, .9, 'relax'] }, du: { look: [[0, .4, 0], [a, .4, .8], [a + .7, 0, 0]], kopf: [[a + .5, 0], [a + .9, -45]], emo: [[0, 'strain'], [a + .6, 'deadpan']] }, who: { front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 20); c.scale(.8, .8); P.draw(c, 'tragen_kette', {}, 0); c.restore(); } } });
    k.hopSfx(0, k.d, 2); k.sfx('ding', a + .1, .9); zahl(k, 4, 0, 99);
  });
  // 6c Das Knie zaehlt sie doppelt
  S([6, 'Dein'], 'markt_a', { fahrt: 'markt_at5' }, k => {
    k.freeze(true); const z = k.w('zählt') + .05, d = k.w('doppelt') + .1; k.weg(.5); k.cam([[0, 960, 540, 1.02], [k.d, 960, 545, 1.12]]); k.schaerfe(1.2, 9); M3.leute(k, { still: true, ohne: [...weg(4), 'm8', 'm13', 'm20'] }); k.shake(z, .25, 14); k.shake(d, .35, 24);
    k.prop('tragen_knie', { at: [820 + Math.sin(k.t * 50) * (k.t > d ? 4 : 1), 560, 400], free: true, b: [[0, .08], [z - .08, .05], [z + .06, .5, 'out'], [z + .3, .15], [d - .05, .12], [d + .08, .95, 'out'], [d + .5, .5]], heiss: [[0, 0], [z, .3], [d, .9]] });
    k.text('1 x', { at: [1420, 380], size: 300, t0: z, t1: d, color: '#ffffff', rot: -4 }); k.text('2 x', { at: [1420, 380], size: 400, t0: d, color: '#ff3b4e', rot: 6 }); k.sfx('crack', z, .7); k.sfx('crack', d, 1); k.sfx('thud', d, .7); fx(k, 'impact', { x: 890, y: 600, t0: d, s: 1.1, color: '#ff8a5a' });
  });
  S([6, 'Fünf'], 'markt_a', { fahrt: 'markt_at11' }, k => { k.freeze(true); k.weg(0); k.cam([[0, 960, 540, 1.04], [k.d, 980, 540, 1.1]]); setz(k, [0, k.w('Sechs') - .05], 4); });
  // 7 Nach zwoelf Leuten brennt dein Bein
  S(7, 'markt_a', { fahrt: 'markt_at6' }, k => {
    k.freeze(true); const b = k.w('brennt') + .05; k.weg([.9, .2, 'lin']); k.cam([[0, 960, 540, 1.0], [b, 960, 560, 1.03], [b + .5, 940, 620, 1.18]]); M3.leute(k, { still: true, ohne: weg(12) }); M3.band(k); M3.karussell(k); funken(k);
    const q = trage(k, 'm16', [[0, [-1.9, -7.2], 'lin'], [b + .2, [-.7, -7.4], 'lin'], [k.d, [-.7, -7.4], 'lin']], { f: 1.9, arms: 'down', blick: -12, steht: k.t > b + .2, du: { muede: 1, look: [[0, .4, 0], [b + .15, .2, 1]], pitch: [[0, 0], [b + .15, .6]], emo: [[0, 'strain'], [b + .25, 'neutral']] } });
    if (k.t > b) { const s = k.kf([[b, .1], [b + .25, .7], [k.d, .8]]); for (const [i, dx, dy, m] of [[0, -.1, .3, .9], [1, .09, .36, .75], [2, 0, .14, 1]]) k.prop('tragen_flamme', { at: [q.x + dx * q.ppm, q.y - dy * q.ppm, q.ppm], s: s * m, seed: i * 2, free: true }); }
    k.hopSfx(0, b, 1.9); k.sfx('hiss', b, .9); k.sfx('whoosh2', b, .5); zahl(k, 12, 0, 99);
  });
  // 7b Nach zwanzig zittert es
  S([7, 'Nach', 2], 'markt_a', { fahrt: 'markt_at7' }, k => {
    k.freeze(true); const z = k.w('zittert'), j = Math.sin(k.t * 52) * (k.t > z ? .014 : .004); k.weg(.3); k.cam([[0, 960, 540, 1.0], [z, 960, 560, 1.05], [z + .3, 900, 620, 1.2]]); reihe(k, 20);
    const q = du(k, { muede: 1, welt: [6.7, -.55 + j], blick: [[0, 200], [z + .2, 200], [z + .6, 195]], crouch: k.kf([[0, .1], [z, .15], [k.d, .4]]) + Math.sin(k.t * 47) * .04, emo: [[0, 'tired'], [z + .1, 'worried']], look: [[0, 0, 0], [z, 0, 1]], pitch: [[0, 0], [z, .7]], arms: { L: [.3, .7, 'relax'], R: [.3, .7, 'relax'] } });
    if (k.t > z) k.draw(c => { for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const x = q.x + d * (60 + i * 22) , y = q.y - .3 * q.ppm, v = 5 * Math.sin(k.t * 60 + i); const L = [[x + v, y - 40], [x + d * 12 + v, y - 14], [x + v, y + 12], [x + d * 12 + v, y + 38]]; c.globalAlpha = .9 - i * .3; line(c, L, 11); line(c, L, 5, '#ffffff'); } }, true);
    for (let i = 0; i < 7; i++) k.sfx('shiver', z + i * .17, .4); zahl(k, 20, 0, 99);
  });
  // 7c Durst: Die Limo haengt in der Luft
  S([7, 'Du'], 'markt_a', { fahrt: 'markt_at8' }, k => {
    k.freeze(true); const l = k.w('Limo'), f = k.w('fließt'), h = k.w('Hahn') + .08; k.weg(0); k.cam([[0, 960, 540, 1.0], [f, 1000, 520, 1.12], [k.d, 1000, 520, 1.18]]);
    const X = [-.35, -15.35]; k.prop('tragen_stand', { welt: X, s: .92, shadow: 0 }); const p = k.p3(X[0], X[1], 0), m = p.ppm / 400 * .92, H2 = [p.x + 30 * m, p.y - 540 * m]; k.prop('tragen_hahn', { at: [H2[0], H2[1], 368 * m / .92 * 1] , s: 1 }); zart(k, .2, () => k.prop('tragen_strahl', { at: [H2[0], H2[1], 368 * m / .92], s: 1 }));
    const ar = (y, q = .8) => ({ R: [.15, y, 'grip', 0, 'front', undefined, q], L: [.3, .85, 'relax'] });
    du(k, { muede: 1, welt: [[0, [2.0, -14.6]], [.75, [.62, -15.1], 'lin']], legs: [[0, 'hop'], [.75, 'oneleg']], freq: 2.6, blick: [[0, 190], [h, 190], [h + .6, 115]], emo: [[0, 'tired'], [.9, 'neutral'], [h + .1, 'deadpan']], noblink: k.t > h, look: [[0, .5, 0], [h, .5, 0], [h + .2, 0, 0]], arms: [[0, 'balance'], [.75, ar(.12)], [f, ar(.02)], [h, ar(.3, .6)]], hold: { R: { p: 'tragen_glas', s: .9, y: -34, rot: [[0, 0], [f, 0], [f + .1, 20], [f + .2, -20], [f + .3, 20], [f + .4, 0], [h + .1, 0], [h + .5, 178]] } } });
    k.hopSfx(0, .75, 2.6); k.sfx('ding', .85, .5); k.sfx('glass', f + .1, .5); k.sfx('glass', f + .3, .4); k.sfx('fail', h, .4);
  });
  // 8 Neunundzwanzig, dreissig, einunddreissig
  S(8, 'markt_a', { fahrt: 'markt_at1' }, k => {
    k.freeze(true); k.weg([.5, .95, 'lin']); platz(k, 24, { ohneJule: 1 }); funken(k); const f = 1.35;
    const q = trage(k, 'm23', [[0, [-1.2, -5.2], 'lin'], [k.d, [.1, -5.2], 'lin']], { f, blick: -8, du: { muede: 1, lean: 14, crouch: .25, emo: 'tired', look: [.3, .7], pitch: .5 } }); tropf(k, q); k.hopSfx(0, k.d, f, .8); k.sfx('streng', .3, .8); zahl(k, 29, 0, 99);
  });
  S([8, 'Dreißig'], 'markt_a', { fahrt: 'markt_at7' }, k => {
    k.freeze(true); const a = .45, y = k.kf([[0, -3.6], [a, -2.0, 'out']]), j = Math.sin(k.t * 45) * .006; k.weg(1); k.cam([[0, 960, 540, 1.04], [k.d, 1000, 560, 1.12]]); reihe(k, 25);
    k.actor('becker', { welt: [9.75, y + .0], blick: 180, ruhig: true, ...ST('becker') });
    const q = du(k, { muede: 1, welt: [9.45, y - .62 + j], blick: [[0, 92], [a + .3, 92], [a + .8, 170]], lean: [[0, 26], [a, 24], [a + .6, 4]], crouch: [[0, .4], [a + .5, .25]], emo: [[0, 'strain'], [a + .4, 'tired']], arms: [[0, { L: [.2, .15, 'palm', 0, 'front', undefined, .9], R: [.2, .15, 'palm', 0, 'front', undefined, .9] }], [a + .5, 'down']] }); tropf(k, q); k.sfx('skid', .05, .5); k.sfx('thud', a, .7); zahl(k, 30, 0, 99, { at: [270, 190], rot: -5 });
  });
  S([8, 'Einunddreißig'], 'markt_a', { fahrt: 'markt_at6' }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(2.4, 7); M3.band(k); M3.karussell(k); funken(k); const b = Math.abs(Math.sin(k.t * 1.1 * Math.PI)) * .07;
    k.actor('brandt', { welt: [-.72, -8.72, .62 + b], ruhig: true, dreh: 0, ...ST('brandt'), rot: 78, shadow: false }); const q = du(k, { muede: 1, welt: [-1.0, -8.9, b], dreh: 14, tilt: -8, emo: 'tired', look: [0, .4], arms: { L: [.2, .7, 'relax'], R: [.42, .1, 'grip', 0, 'front'] } }); tropf(k, q, 6); k.sfx('hop', .02, .8); k.sfx('hop', .92, .8); zahl(k, 31, 0, 99, { at: [270, 190], rot: -5 });
  });
  // 9 Zwoelf fehlen noch
  const REST = ALLE.slice(24);
  S(9, 'markt_a', { fahrt: 'markt_at1' }, k => {
    k.freeze(true); k.mood('spannung'); k.weg([.55, .95, 'lin']); M3.band(k); M3.karussell(k); M3.leute(k, { still: true, nur: ['m12', 'm10', 'eismann'] }); jule(k, { welt: [2.3, -4.4], blick: -120 }); funken(k);
    const q = du(k, { muede: 1, welt: [-.9, -5.6], blick: [[0, 60], [.5, 60], [1.1, 20]], lean: 8, crouch: .3 + Math.sin(k.t * 8) * .06, emo: 'worried', look: [.4, 0], arms: { L: [.2, .8, 'relax'], R: [.2, .8, 'relax'] } }); tropf(k, q); k.text('12', { at: [960, 160], size: 240, color: '#ff5d5d', t0: 0, rot: -3 }); k.sfx('suspense_hit', 0, .5);
  });
  S([9, 'Jule'], 'markt_a', { fahrt: 'markt_at6' }, k => { k.freeze(true); k.weg(.8); k.cam([[0, 1130, 520, 1.1], [k.d, 1200, 510, 1.2]]); k.schaerfe(4.6, 5); M3.band(k); M3.karussell(k); jule(k, { welt: [-.15, -8.5] }); k.sfx('heart', .1, .7); k.sfx('heart', .75, .7); });
  // 10 Du huepfst auf sie zu
  const JZ = [.7, -7.9];
  S(10, 'markt_a', { fahrt: 'markt_at6' }, k => {
    k.freeze(true); const f = 1.7; k.weg([.1, .8, 'lin']); M3.band(k); M3.karussell(k); funken(k); jule(k, { welt: JZ, blick: -130 });
    const q = du(k, { muede: 1, welt: [[0, [-3.2, -7.6]], [k.d, [-1.0, -7.9], 'lin']], legs: 'hop', freq: f, blick: -5, lean: [[0, 6], [k.d, 16]], emo: 'strain', look: [.5, 0], arms: { L: [.3, .1, 'open', 0, 'front', undefined, .8], R: [.5, .3, 'open'] } }); tropf(k, q); k.hopSfx(0, k.d, f, .9);
  });
  // 10b Das Knie knickt weg
  S([10, 'Dein'], 'markt_a', { fahrt: 'markt_at6' }, k => {
    k.freeze(true); const w = k.w('knickt') + .08; k.weg(.8); k.schaerfe(3, 6); M3.karussell(k); jule(k, { welt: JZ, blick: -130 }); k.cam([[0, 960, 540, 1.05], [w, 960, 540, 1.08], [w + .2, 960, 560, 1.18, 'out']]); k.shake(w, .45, 30);
    k.prop('tragen_knie', { at: [640 + Math.sin(k.t * 55) * 6, 540, 420], free: true, b: [[0, .15], [w - .1, .1], [w + .12, 1.25, 'in'], [k.d, 1.5]], heiss: .8, dy: [[0, 0], [w, 0], [w + .25, 130, 'in'], [k.d, 170]] }); fx(k, 'impact', { x: 840, y: 640, t0: w, s: 1.5, color: '#ff5d5d' }); k.sfx('crack', w, 1); k.sfx('bass_drop', w + .05, .5); for (let i = 0; i < 3; i++) k.sfx('shiver', i * .15, .4);
  });
  // 11 Noch nicht! Bitte!
  S(11, 'markt_a', { fahrt: 'markt_at6' }, k => {
    k.freeze(true); const b = k.w('Bitte'), j = Math.sin(k.t * 43) * .005; k.weg(.5); k.cam([[0, 960, 540, 1.0], [k.d, 975, 520, 1.12]]); k.schaerfe(2.2, 7); M3.karussell(k); funken(k);
    const q = du(k, { muede: 1, welt: [-.95 + j, -9.45, k.kf([[0, .03], [k.d, -.14, 'lin']])], dreh: 24, tilt: [[0, -4], [b, -9], [k.d, -12]], emo: [[0, 'scared'], [b - .05, 'worried']], look: [[0, .6, 0], [b, .6, 0]], noblink: true, arms: { L: [.3, .8, 'relax'], R: [.75, .15, 'open', 0, 'front'] } }); tropf(k, q, 6); k.sfx('heart', 0, .8); k.sfx('heart', .7, .8); k.sfx('heart', 1.4, .9);
  });
  // 11b Die Hand reicht nicht bis zu Jule
  S([11, 'Noch', 2], 'markt_a', { fahrt: 'markt_at6' }, k => {
    k.freeze(true); k.weg(.8); k.cam([[0, 960, 560, 1.08], [k.d, 960, 580, 1.15]]); M3.band(k); M3.karussell(k); funken(k); jule(k, { welt: [.7, -7.9], blick: -130 });
    const s = k.kf([[0, 0], [k.d, 1, 'in']]); du(k, { muede: 1, welt: [-.75 - s * .12, -7.95, -s * .1], blick: -28, crouch: s * .3, lean: [[0, 14], [k.d, 24]], emo: 'worried', look: [.6, 0], arms: { L: [.05, .02, 'open', 0, 'front', undefined, 1], R: [.4, .7, 'open'] } }); k.sfx('heart', .05, 1);
  });
  // 12 Dein linker Fuss beruehrt den Boden
  S(12, 'markt_a', { fahrt: 'markt_at9', off: -.08 }, k => {
    k.freeze(true); const b = k.w('Boden') + .05, be = k.w('berührt'), z = Math.sin(k.t * 48) * (k.t < b ? 3.5 : 0), h = k.kf([[0, 250], [be, 74, 'io'], [b, 0, 'in']]); k.weg(0); k.schaerfe(2.6, 5); k.cam([[0, 960, 540, 1.0], [b, 960, 580, 1.12], [k.d, 960, 585, 1.17]]); k.shake(b, .3, 9);
    M3.band(k); M3.karussell(k); funken(k); jule(k, { welt: [.05, -5.6], blick: -100 });
    const p = k.p3(0, -8.55, 0), m = p.ppm / 400 * .47; for (const [x, dy, kk, sd] of [[-.33, 0, 0, -1], [.33, -h * m, k.kf([[0, 11], [be, 7], [b, 0, 'in']]), 1]]) k.prop('tragen_schuh', { welt: [x, -8.55], dx: sd < 0 ? z * .6 : 0, dy, k: kk, m: sd, s: .47, free: true, breit: .3 });
    k.sfx('heart', .1, 1); k.sfx('heart', .85, 1); k.sfx('thud', b, 1); k.sfx('bass_drop', b, .8); const q = k.p3(.33, -8.55, 0); fx(k, 'dust', { x: q.x, y: q.y, t0: b, s: 1.5, n: 9, dur: 1 });
  });
};
