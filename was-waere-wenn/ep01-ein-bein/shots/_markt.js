// Gemeinsame Teile fuer alle Marktplatz-Kapitel (stadtfest, tragen, opasteht, gespraech, zuzweit, danach).
// Einbinden: const M = require('./_markt');  dann M.init(P, R) einmal je Datei: M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK })
let T = null;
const M = {
  init(tools) {
    if (T) return M; T = tools; const { P, shape, line, rr, ell, poly, smooth, col, shade, INK } = T;
    P.reg('markt_akkordeon', (c, o, t) => { // Ursprung Mitte, wird vor dem Bauch gehalten; spielt mit Weltzeit
      const w = 74 + Math.sin(t * 5.2) * 26; for (let i = 0; i < 6; i++) shape(c, rr(-w + i * w / 3, -50 + (i % 2) * 5, w / 3 + 3, 100 - (i % 2) * 10, 3), i % 2 ? '#f6e6c8' : '#d8403a', { lw: 6, sh: false }); shape(c, rr(-w - 34, -58, 40, 116, 10), '#a8281f', { lw: 8, shW: 14 }); shape(c, rr(w - 6, -58, 40, 116, 10), '#a8281f', { lw: 8, shW: 14 }); for (let i = 0; i < 6; i++) shape(c, rr(w + 6, -48 + i * 16, 22, 11, 3), '#ffffff', { lw: 4, sh: false }); });
    P.reg('markt_tuba', (c, o, t) => { const b = 1 + Math.sin(t * 5.2) * .04; shape(c, smooth([[-34, 90], [-60, 10], [-44, -60], [-90, -190 * b], [96, -190 * b], [44, -60], [58, 20], [30, 94]]), '#ffc93e', { shW: 30 }); shape(c, ell(3, -190 * b, 94 * b, 26), '#d99a1c', { lw: 9, shW: 14 }); line(c, [[-46, 40], [-86, 0], [-60, -64]], 26); line(c, [[-46, 40], [-86, 0], [-60, -64]], 13, '#ffd968'); for (const x of [-14, 6, 26]) shape(c, rr(x - 7, -28, 14, 34, 5), '#fff1b0', { lw: 5, sh: false }); });
    P.reg('markt_trommel', (c) => { shape(c, rr(-92, -60, 184, 120, 18), '#d8403a', { shW: 26 }); for (let i = 0; i < 6; i++) line(c, [[-84 + i * 30, -54], [-70 + i * 30, 54]], 5, '#ffe08a'); shape(c, ell(0, -60, 92, 24), '#fff6e0', { lw: 9, shW: 14 }); });
    P.reg('markt_stock', (c) => { line(c, [[0, 0], [0, 92]], 18); line(c, [[0, 0], [0, 92]], 8, '#e2b272'); shape(c, ell(0, 96, 13), '#fff6e0', { lw: 6, sh: false }); });
    P.reg('markt_zuckerwatte', (c) => { line(c, [[0, 60], [0, -30]], 15); line(c, [[0, 60], [0, -30]], 6, '#fff1d6'); shape(c, smooth([[-44, -36], [-62, -84], [-30, -130], [22, -134], [58, -96], [46, -42], [0, -24]]), '#ff9ed0', { shW: 24 }); line(c, [[-30, -88], [0, -110], [30, -92]], 5, '#ffd3ea'); line(c, [[-24, -58], [4, -74], [30, -60]], 5, '#ffd3ea'); });
    P.reg('markt_huepfburg', (c, o, t) => { // Ursprung Boden Mitte; o.sag 0..1 Luft raus; o.wob Wackeln
      const s = 1 - (o.sag || 0) * .7, w = Math.sin(t * 9) * (o.wob || 0) * 14, W = 620; for (const d of [-1, 1]) { shape(c, rr(d * W - 82, -720 * s + w * d, 164, 720 * s, 70), d < 0 ? '#ff5d73' : '#4db4ff', { shW: 40 }); shape(c, poly([[d * W - 104, -700 * s + w * d], [d * W, -910 * s + w * d * 2], [d * W + 104, -700 * s + w * d]]), '#ffd23e', { shW: 26 }); } shape(c, rr(-560, -470 * s + w, 1120, 390 * s, 50), '#8a6fe8', { shW: 50 }); for (let i = 0; i < 5; i++) shape(c, rr(-540 + i * 222, -560 * s + w, 160, 130 * s, 40), ['#ff8a3a', '#7ee08a', '#ffd23e', '#ff9ec2', '#6fd0c4'][i], { shW: 24 }); shape(c, rr(-650, -150 * (.6 + .4 * s), 1300, 150 * (.6 + .4 * s), 60), '#ff8a3a', { shW: 40 }); for (const x of [-150, 150]) { shape(c, ell(x, -290 * s + w, 34, 42 * s), '#ffffff', { lw: 9, sh: false }); c.beginPath(); c.arc(x + 6, -286 * s + w, 14, 0, 7); c.fillStyle = col(INK); c.fill(); } line(c, [[-90, -200 * s + w], [0, (o.sag ? -240 : -150) * s + w], [90, -200 * s + w]], 16); });
    return M;
  },
  // Kapelle auf der Buehne; at = Anker/Ort, s = Zusatzgroesse. Drei Musiker, spielen mit der Weltzeit.
  band(k, at, o = {}) {
    const p = k.a(at), g = p.ppm * .86 * (o.gap || 1), b = i => Math.abs(Math.sin(k.wt * 5.2 + i)) * -p.ppm * .04;
    k.actor('trommel', { at: { ...p, x: p.x - g }, dy: b(0), emo: 'joy', arms: { L: [.25, .35 + Math.sin(k.wt * 10.4) * .18, 'grip', 0, 'front'], R: [.25, .35 - Math.sin(k.wt * 10.4) * .18, 'grip', 0, 'front'] }, hold: { L: { p: 'markt_stock', rot: 30 }, R: { p: 'markt_stock', rot: -30 } } });
    k.prop('markt_trommel', { at: { ...p, x: p.x - g }, dy: -p.ppm * .62, s: .8 });
    k.actor('tuba', { at: { ...p, x: p.x + g }, dy: b(2), emo: 'happy', arms: { L: [-.35, .35, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, front: (c, i) => { c.save(); c.translate(i.neck[0] + 74, i.neck[1] + 92); c.rotate(.18); T.P.draw(c, 'markt_tuba', {}, k.wt); c.restore(); } });
    k.actor('akkordeon', { at: p, dy: b(1), emo: 'laugh', tilt: Math.sin(k.wt * 2.6) * 7, front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 110); T.P.draw(c, 'markt_akkordeon', {}, k.wt); c.restore(); }, arms: { L: [.12 + Math.sin(k.wt * 5.2) * .1, .62, 'grip', 0, 'front'], R: [.12 + Math.sin(k.wt * 5.2) * .1, .62, 'grip', 0, 'front'] } });
  },
  // Festbesucher: bunte Menge. list = [[figur, ort, {zusatz}], ...]; ohne list Standardgruppe um `at`
  crowd(k, at, n = 6, o = {}) {
    const p = k.a(at), E = ['joy', 'happy', 'laugh', 'smile', 'curious', 'star'], A = ['cheer', 'down', 'wave', 'hips', 'eat', 'thumb'];
    for (let i = 0; i < n; i++) { const m = 'm' + (1 + (i * 5 + (o.seed || 0)) % 24), x = (i - (n - 1) / 2) * p.ppm * (o.gap || .72), back = i % 2 ? .1 : 0; k.actor(m, { at: { x: p.x + x, y: p.y - back * p.ppm, ppm: p.ppm * (1 - back * .6) }, emo: o.emo || E[(i + (o.seed || 0)) % 6], arms: o.arms || A[(i * 2 + (o.seed || 0)) % 6], yaw: o.yaw === undefined ? ((i * 3) % 5 - 2) * .22 : o.yaw, phase: i * .7, ...(o.st || {}) }); }
  },
  // Steife Person unter dem Arm / ueber der Schulter: DU traegt `who`. legs 'hop' (ein Bein) oder 'walk'
  carry(k, who, at, o = {}) {
    const p = k._at(at, k.t), d = o.dir || 1, hop = (o.legs || 'hop') === 'hop', f = o.freq || (hop ? 2.4 : 2), bob = hop ? -Math.abs(Math.sin(k.t * f * Math.PI)) * p.ppm * .16 : 0;
    k.actor(who, { at: p, dx: -d * p.ppm * .1, dy: -p.ppm * .62 + bob, rot: d * 90, legs: 'stand', arms: 'down', emo: 'joy', shadow: false, free: false, noidle: true, noblink: true, ...(o.who || {}) });
    return k.actor(o.du || 'du14', { at: p, legs: hop ? 'hop' : 'walk', freq: f, yaw: d * .7, lean: d * (hop ? 6 : 10), emo: 'strain', arms: { L: [-.1, .55, 'fist', 0, 'front'], R: [-.1, .62, 'fist', 0, 'front'] }, ...(o.st || {}) });
  },
  // Opa steht auf Kruecken (auf einem Bein). o.zitter 0..1
  opa(k, o = {}) {
    const z = (o.zitter || 0) * 5, q = i => Math.sin(k.t * 41 + i) * z;
    return k.actor('opasteht', { legs: 'amputee', free: true, arms: { L: [.34, .66, 'fist', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] }, hold: { L: { p: 'crutch', under: true, len: 212, worn: 1, rot: 5 + q(0), y: 0 }, R: { p: 'crutch', under: true, len: 212, worn: 1, rot: -5 + q(2), y: 0 } }, tilt: q(1) * .3, ...o });
  },
};
module.exports = M;
