// Gemeinsame Teile fuer die Marktplatz-Kapitel in Version 2 (stadtfest, tragen): Weltkoordinaten der Kulisse markt.
// Einbinden: const M3 = require('./_markt3'); im Kapitel M3.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
const M = require('../shots/_markt');
let T = null;
const sp = t => .7 * Math.log1p(Math.exp(t / .7)), rad = Math.PI / 180;
const M3 = {
  M,
  H: y => .27 * (sp(y - 12) - sp(y - 34)),                    // Hoehe der Bergstrasse
  auf: (x, y) => [x, y, M3.H(y)],                              // Fusspunkt auf der Strasse
  buehne: (dx, dy) => [-7 + dx * .9135 - dy * .4067, 4.4 + dx * .4067 + dy * .9135, .75],
  init(tools) {
    if (T) return M3; T = tools; M.init(tools); const { P, shape, line, smooth } = T;
    P.reg('markt3_pferd', (c, o) => { // Karussellpferd mit Stange; Ursprung = Plattform; o.q = -1..1 Verkuerzung (Seite), o.b = Hoehe des Pferdes (Einheiten), o.nurstange
      if (o.nurstange) { line(c, [[0, 0], [0, -1080]], 26); line(c, [[0, 0], [0, -1080]], 13, '#ffd968'); return; }
      const q = Math.abs(o.q) < .3 ? .3 * Math.sign(o.q || 1) : o.q; c.save(); c.translate(0, -(o.b || 380)); c.scale(q * 2, 2);
      const k = o.color || '#ffffff', m = o.maehne || '#ff8fb1';
      for (const [a, b, d, e] of [[-62, -20, -96, 40], [-44, -16, -58, 56], [48, -20, 88, 30], [62, -24, 100, 6]]) { const L = [[a, b], [(a + d) / 2 + 10, (b + e) / 2], [d, e]]; line(c, L, 30); line(c, L, 18, k); }
      const S = [[-84, -52], [-124, -60], [-126, 4]]; line(c, S, 30); line(c, S, 18, m);
      shape(c, smooth([[-90, -44], [-60, -76], [40, -74], [78, -58], [74, -14], [0, 0], [-76, -8]]), k, { lw: 7, shW: 20 }); shape(c, smooth([[44, -56], [62, -130], [96, -158], [146, -122], [140, -98], [104, -98], [88, -30]]), k, { lw: 7, shW: 16 }); shape(c, smooth([[40, -70], [44, -140], [84, -178], [96, -154], [70, -120], [62, -66]]), m, { lw: 6, shW: 10 });
      shape(c, smooth([[-34, -84], [22, -84], [30, -40], [-6, -24], [-40, -40]]), o.sattel || '#e8453c', { lw: 6, shW: 10 }); shape(c, T.ell(118, -124, 6), T.INK, { lw: 0, sh: false });
      if (o.bein) { line(c, [[-4, -80], [16, -38], [6, 6]], 30); line(c, [[-4, -80], [16, -38], [6, 6]], 19, o.bein); shape(c, T.ell(14, 10, 18, 10), '#ffffff', { lw: 6, sh: false }); }
      c.restore(); });
    return M3;
  },
  // Kapelle auf der Buehne, spielt mit der Weltzeit (steht also in der Pause). o.nur: ['akkordeon'] = nur diese
  band(k, o = {}) {
    const P = T.P, b = i => -Math.abs(Math.sin(k.wt * 5.2 + i)) * 6, da = n => !o.nur || o.nur.includes(n), bl = o.blick === undefined ? -66 : o.blick, g = { ruhig: true, blick: bl, ...(o.st || {}) }, dy = -.9;
    if (da('trommel')) { k.actor('trommel', { ...g, welt: M3.buehne(-1.45, dy), dy: b(0), emo: 'joy', arms: { L: [.2, .35 + Math.sin(k.wt * 10.4) * .16, 'grip', 0, 'front'], R: [.2, .35 - Math.sin(k.wt * 10.4) * .16, 'grip', 0, 'front'] }, hold: { L: { p: 'markt_stock', rot: 30 }, R: { p: 'markt_stock', rot: -30 } }, front: (c, i) => { c.save(); c.translate(i.neck[0] + Math.sin(i.dreh * rad) * 90, i.neck[1] + 205); c.scale(.8, .8); P.draw(c, 'markt_trommel', {}, 0); c.restore(); } }); }
    if (da('akkordeon')) k.actor('akkordeon', { ...g, welt: M3.buehne(.1, dy - .15), dy: b(1), emo: 'laugh', tilt: Math.sin(k.wt * 2.6) * 6, front: (c, i) => { c.save(); c.translate(i.neck[0] + Math.sin(i.dreh * rad) * 60, i.neck[1] + 110); c.scale(1.15, 1.15); P.draw(c, 'markt_akkordeon', {}, k.wt); c.restore(); }, arms: { L: [.12 + Math.sin(k.wt * 5.2) * .1, .62, 'grip', 0, 'front'], R: [.12 + Math.sin(k.wt * 5.2) * .1, .62, 'grip', 0, 'front'] }, ...(o.akk || {}) });
    if (da('tuba')) k.actor('tuba', { ...g, welt: M3.buehne(1.6, dy), dy: b(2), emo: 'happy', arms: { L: [-.35, .35, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, front: (c, i) => { c.save(); c.translate(i.neck[0] + 74, i.neck[1] + 92); c.rotate(.18); P.draw(c, 'markt_tuba', {}, k.wt); c.restore(); } });
  },
  // Karussell: fuenf Reiter kreisen um die Saeule (Kulisse ohne Pferde). tm = Zeit (Vorgabe Weltzeit), o.leer = nur Pferde
  karussell(k, tm = k.wt, o = {}) {
    const kf = ['#ffffff', '#f7c98a', '#c9a6ff', '#ffb0c8', '#9fdcf0'], mf = ['#ff8fb1', '#a8442f', '#5a4b8c', '#e8453c', '#2f5aa8'], wer = ['zwilling1', 'kind2', 'zwilling2', 'kind3', 'kind1'], K = k.q3.kam;
    for (let i = 0; i < 5; i++) {
      const a = tm * 1.1 + i * 1.2566 + .4, x = 6.1 + Math.cos(a) * 1.95, y = 2.6 + Math.sin(a) * 1.95, tx = -Math.sin(a), ty = Math.cos(a), dx = x - K[0], dy = y - K[1], L = Math.hypot(dx, dy), q = tx * dy / L - ty * dx / L, b = 390 + Math.sin(tm * 3 + i * 2) * 55;
      const w = [x, y, .34], dr = Math.atan2(ty, tx) / rad;
      k.prop('markt3_pferd', { welt: w, nurstange: 1, tiefe: .08 });
      if (!(o.leer || (o.ohne || []).includes(wer[i]))) k.actor(wer[i], { welt: [x, y, .34 + (b + 150) / 400 - .3], tiefe: .03, blick: dr, ruhig: true, legs: 'sit', seat: 120, emo: ['laugh', 'joy', 'star'][i % 3], arms: i % 2 ? { L: [.9, -.5, 'open'], R: [.9, -.5, 'open'] } : { L: [.1, .4, 'grip', 0, 'front', undefined, .7], R: [.1, .4, 'grip', 0, 'front', undefined, .7] }, shadow: false });
      k.prop('markt3_pferd', { welt: w, q, b, color: kf[i], maehne: mf[i], tiefe: -.03, bein: o.leer ? undefined : '#4a5a8f' });
    }
  },
  // Festbesucher mit festen Plaetzen: [figur, x, y, wohin sie schauen, Zusatz]. Alle Kapitel benutzen dieselbe Liste.
  LEUTE: [
    ['m4', -1.5, 1.6, 'b', { arms: 'cheer', emo: 'laugh' }], ['m7', 1.0, .4, 'b', { arms: 'wave', emo: 'joy' }], ['m9', -.6, -.6, 'b', { arms: 'eat', emo: 'star' }], ['buergermeisterin', -2.6, -.4, 'b', { arms: 'front', emo: 'smile' }], ['m14', -3.6, 1.2, 'b', { arms: 'cheer', emo: 'joy' }],
    ['m1', -4.8, .2, 'b', { arms: 'phone', emo: 'laugh' }], ['m18', 1.9, 1.7, 'k', { arms: 'peace', emo: 'star' }], ['m17', 2.7, -.5, 'k', { arms: 'up', emo: 'laugh' }], ['m2', 3.9, -1.6, 'k', { arms: 'thumb', emo: 'neutral' }], ['m3', .3, 2.4, 'b', { arms: 'hips', emo: 'happy' }], ['m20', -1.8, -2.2, 'b', { arms: 'cheer', emo: 'joy' }], ['m16', 5.4, -2.0, 'k', { arms: 'pointN', emo: 'smug' }],
    ['m11', 1.4, -2.2, 'b', { arms: 'wave', emo: 'laugh' }], ['m8', -3.9, -1.5, 'b', { arms: 'eat', emo: 'happy' }], ['m5', 2.9, -3.0, 'b', { arms: 'cheer', emo: 'star' }], ['m12', 7.0, -2.6, 'k', { arms: 'crossed', emo: 'smug' }], ['m21', -5.6, -1.6, 'b', { arms: 'peace', emo: 'laugh' }], ['m6', .2, 4.6, 'b', { arms: 'up', emo: 'joy' }], ['m13', -3.0, -3.6, 'b', { arms: 'mouth', emo: 'surprised' }], ['m10', 4.6, -4.2, 'k', { arms: 'thumb', emo: 'smile' }],
    ['m22', -5.2, -4.2, 'b', { arms: 'wave', emo: 'joy' }], ['m19', 2.0, 4.4, 'k', { arms: 'cheer', emo: 'laugh' }], ['m24', -6.8, -3.2, 'b', { arms: 'eat', emo: 'curious' }], ['eismann', 7.6, -4.4, 'b', { arms: 'hips', emo: 'happy' }], ['m23', -.9, 3.4, 'b', { arms: 'up', emo: 'star' }], ['becker', 5.9, -5.4, 'b', { arms: 'wave', emo: 'laugh' }], ['brandt', -6.9, -5.2, 'b', { arms: 'crossed', emo: 'annoyed' }],
  ],
  // o.ohne = Namen, die fehlen; o.nur = nur diese; o.still = kein Wippen; o.st = Zusatz fuer alle
  leute(k, o = {}) {
    M3.LEUTE.forEach(([n, x, y, z, st], i) => { if ((o.ohne || []).includes(n) || (o.nur && !o.nur.includes(n))) return; k.actor(n, { welt: [x, y], zu: z === 'b' ? [-7, 3.6] : [6.1, 2.6], ruhig: true, dy: o.still ? 0 : -Math.abs(Math.sin(k.wt * 5.2 + i)) * 5, tilt: o.still ? 0 : Math.sin(k.wt * 2.6 + i) * 3, ...st, ...(o.st || {}) }); });
  },
  // Laster als Figur von vorn (rollt); y = Stossstange auf der Strasse
  laster(k, y, o = {}) { const j = o.ruhig ? 0 : 1; return k.prop('truckfront', { welt: M3.auf(o.x === undefined ? 0 : o.x, y), s: 1.9, dy: j * Math.sin(k.wt * 47) * (o.amp || 2), rot: j * Math.sin(k.wt * 23) * .7, breit: 1.1, ...(o.st || {}) }); },
};
module.exports = M3;
