// Kapitel 11 – Stadtfest: vom bunten Fest bis zum letzten Moment vor dem Laster
const M = require('./_markt'); const CAST = require('../cast.js');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, drawChar, HAIR }) => {
  M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const HINTERKOPF = c => { // Wuschelkopf von hinten (Rig zeichnet nur eine Kugel)
    c.beginPath(); c.arc(0, 0, 150, 0, 7); c.fillStyle = '#dfa67c'; c.fill(); // Nacken, kurze Seiten, wuscheliger Schopf
    for (const d of [-1, 1]) shape(c, ell(d * 158, 14, 27, 40, d * .16), '#e9b48a', { shW: 12 });
    shape(c, ell(0, 0, 150), '#e3ab80', { shW: 40 });
    shape(c, k => { k.moveTo(-150, -20); k.quadraticCurveTo(-140, 62, -96, 76); k.quadraticCurveTo(-48, 98, 0, 88); k.quadraticCurveTo(48, 98, 96, 76); k.quadraticCurveTo(140, 62, 150, -20); k.quadraticCurveTo(0, -120, -150, -20); }, '#562a14', { shW: 20 });
    shape(c, k => { k.moveTo(-140, -10); k.bezierCurveTo(-184, -50, -178, -110, -146, -118); k.bezierCurveTo(-150, -178, -104, -194, -78, -180); k.bezierCurveTo(-60, -230, 0, -232, 16, -204); k.bezierCurveTo(48, -238, 104, -220, 108, -182); k.bezierCurveTo(152, -184, 172, -136, 154, -108); k.bezierCurveTo(184, -78, 172, -26, 140, -8); k.bezierCurveTo(134, 30, 104, 40, 84, 18); k.bezierCurveTo(70, 56, 30, 60, 12, 30); k.bezierCurveTo(-6, 62, -48, 58, -58, 22); k.bezierCurveTo(-84, 46, -128, 34, -140, -10); }, '#7a3b1e', { shW: 30 });
    for (const q of [[[-108, -150], [-128, -90], [-104, -40]], [[-50, -186], [-74, -110], [-48, -40]], [[20, -190], [-2, -120], [16, -34]], [[78, -176], [92, -104], [70, -36]], [[130, -120], [136, -74], [118, -36]]]) line(c, q, 7, '#4a2412'); };
  const hinter = HINTERKOPF;
  const JUBEL = { L: [.95, -.5, 'open'], R: [.95, -.5, 'open'], wob: .14, wf: 9 }; // Arme hoch, Gesicht frei (Kinderfiguren)
  const TS = 1.9; // Laster in echter Groesse (2,5 m breit)
  // ---------- eigene Requisiten ----------
  P.reg('stadtfest_kiste', (c) => { shape(c, rr(-62, -66, 124, 66, 8), '#ffd23e', { lw: 8, shW: 16 }); for (let i = 0; i < 4; i++) { shape(c, rr(-50 + i * 27, -100, 18, 42, 7), ['#3fae6a', '#ff8a3a'][i % 2], { lw: 6, sh: false }); shape(c, rr(-47 + i * 27, -110, 12, 12, 3), '#e8453c', { lw: 5, sh: false }); } shape(c, rr(-62, -66, 124, 66, 8), '#ffd23e', { lw: 8, shW: 16 }); shape(c, rr(-24, -50, 48, 16, 8), '#8a5a1a', { lw: 6, sh: false }); });
  P.reg('stadtfest_heck', (c, o) => { // Laster von hinten; Ursprung Boden Mitte, Masse wie truckfront; o.offen = Klappe auf
    for (const x of [-190, 190]) shape(c, rr(x - 52, -122, 104, 126, 22), '#2b2a4a', { shW: 18 }); shape(c, rr(-270, -640, 540, 540, 26), '#3fae6a', { shW: 60 });
    if (o.offen) { shape(c, rr(-228, -590, 456, 440, 12), '#2b3a55', { lw: 9, shW: 40, hi: false }); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { if (r === 2 && i >= (o.kisten === undefined ? 3 : o.kisten)) continue; c.save(); c.translate(-140 + i * 140, -158 - r * 122); P.draw(c, 'stadtfest_kiste', {}, 0); c.restore(); } for (const d of [-1, 1]) shape(c, poly([[d * 270, -632], [d * 345, -600], [d * 345, -120], [d * 270, -104]]), '#59c283', { shW: 24 }); }
    else { shape(c, rr(-226, -590, 222, 440, 10), '#59c283', { lw: 9, shW: 26 }); shape(c, rr(4, -590, 222, 440, 10), '#59c283', { lw: 9, shW: 26 }); for (const d of [-1, 1]) line(c, [[d * 26, -420], [d * 26, -320]], 14, '#dfe4ee'); if (!o.leer) { c.font = '86px Lilita'; c.textAlign = 'center'; c.lineWidth = 15; c.strokeStyle = col(INK); c.strokeText('LIMO', 0, -470); c.fillStyle = col('#ffe14d'); c.fillText('LIMO', 0, -470); } }
    shape(c, rr(-280, -146, 560, 42, 12), '#dfe4ee', { lw: 9, shW: 14 }); for (const x of [-232, 232]) shape(c, rr(x - 24, -138, 48, 26, 6), '#ff4a4a', { lw: 6, sh: false }); shape(c, rr(-62, -146, 124, 40, 6), '#fffaf0', { lw: 7, sh: false }); c.font = '27px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText('LI MO 11', 0, -117); });
  P.reg('stadtfest_schild', (c, o) => { line(c, [[0, 0], [0, -190]], 26); line(c, [[0, 0], [0, -190]], 13, '#c98a3a'); c.save(); c.translate(0, -250); c.rotate(o.a || 0); shape(c, rr(-150, -76, 300, 152, 18), '#fff6e0', { shW: 26 }); c.textAlign = 'center'; c.fillStyle = col('#e2263c'); c.font = '46px Lilita'; c.fillText('GEÖFFNET', 0, -18); c.fillStyle = col(INK); c.font = '58px Lilita'; c.fillText('ab 15 Uhr', 0, 44); c.restore(); });
  P.reg('stadtfest_pferd', (c, o) => { const k = o.color || '#ffffff', m = o.maehne || '#ff8fb1'; for (const [a, b, d, e] of [[-62, -20, -96, 40], [-44, -16, -58, 56], [48, -20, 88, 30], [62, -24, 100, 6]]) { line(c, [[a, b], [(a + d) / 2 + 10, (b + e) / 2], [d, e]], 34); line(c, [[a, b], [(a + d) / 2 + 10, (b + e) / 2], [d, e]], 18, k); } line(c, [[-84, -52], [-124, -60], [-126, 4]], 34); line(c, [[-84, -52], [-124, -60], [-126, 4]], 18, m); shape(c, smooth([[-90, -44], [-60, -76], [40, -74], [78, -58], [74, -14], [0, 0], [-76, -8]]), k, { shW: 26 }); shape(c, smooth([[44, -56], [62, -130], [96, -158], [146, -122], [140, -98], [104, -98], [88, -30]]), k, { shW: 20 }); shape(c, smooth([[40, -70], [44, -140], [84, -178], [96, -154], [70, -120], [62, -66]]), m, { lw: 7, shW: 12 }); shape(c, smooth([[-34, -84], [22, -84], [30, -40], [-6, -24], [-40, -40]]), o.sattel || '#e8453c', { lw: 8, shW: 12 }); c.beginPath(); c.arc(108, -132, 6, 0, 7); c.fillStyle = col(INK); c.fill(); });
  P.reg('stadtfest_dose', (c, o) => { const q = o.platt || 0; c.save(); c.scale(1 + q * .5, 1 - q * .8); shape(c, rr(-26, -78, 52, 78, 10), '#ff8a3a', { lw: 8, shW: 12 }); shape(c, rr(-26, -56, 52, 26, 0), '#fff6e0', { lw: 6, sh: false }); c.restore(); });

  P.reg('stadtfest_lehne', (c, o, t) => { // Rollstuhl von hinten mit Kruecken im Gurt; Ursprung Boden Mitte
    for (const q of [-1, 1]) { shape(c, ell(q * 150, -124, 21, 124), '#2b2a4a', { shW: 10 }); shape(c, ell(q * 143, -124, 11, 104), '#c3c9da', { lw: 5, sh: false }); line(c, [[q * 108, -70], [q * 108, -410]], 24); line(c, [[q * 108, -70], [q * 108, -410]], 11, '#8b93ad'); shape(c, rr(q * 108 - 17, -444, 34, 58, 12), '#2b2a4a', { lw: 7, shW: 8 }); } line(c, [[-108, -92], [108, -92]], 20); line(c, [[-108, -92], [108, -92]], 8, '#8b93ad');
    shape(c, rr(-100, -372, 200, 236, 18), '#3d4a8f', { shW: 28 }); for (const x of [-50, 50]) line(c, [[x, -360], [x, -150]], 4, 'rgba(20,20,70,.4)');
    const w = (o.wackel || 0) * Math.sin(t * 20) * 3; for (const [x, a] of [[-46, -.09], [46, .09]]) { c.save(); c.translate(x, -330); c.rotate(a + w * .02); P.draw(c, 'crutch', { worn: 1 }, 0); c.restore(); }
    shape(c, rr(-108, -262, 216, 30, 10), '#e8553c', { lw: 8, shW: 10 }); shape(c, rr(-18, -268, 36, 42, 7), '#ffd23e', { lw: 7, shW: 8 }); });

  // ---------- Bausteine ----------
  const lichter = (k) => k.draw((c, t) => { for (let i = 0; i < 17; i++) { const a = Math.PI * i / 16, x = 1552 - Math.cos(a) * 296, y = 770 + Math.sin(a) * 58, an = (i + Math.floor(t * 5)) % 3 === 0; c.beginPath(); c.arc(x, y, an ? 11 : 6, 0, 7); c.fillStyle = col(an ? '#fff3b0' : '#e8a94a'); c.fill(); } });
  const laster = (k, at, o = {}) => { const j = o.ruhig ? 0 : 1; return k.prop('truckfront', { at, s: TS, dy: j * Math.sin(k.wt * 47) * (o.amp || 5), dx: j * Math.sin(k.wt * 31) * 3, rot: j * Math.sin(k.wt * 23) * .9, shadow: 330, ...(o.st || {}) }); };
  const duo = (k, o = {}) => { // DU und Jule vorne
    k.actor('jule14', { at: 'mitte', dx: 210, dy: 20, s: 1.15, yaw: -.25, emo: 'laugh', arms: { L: [.24, .95, 'relax'], R: [.5, .3, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', y: -34, s: 1.1, rot: 14 } }, ...(o.ju || {}) });
    return k.actor('du14', { at: 'mitte', dx: -150, dy: 20, s: 1.15, yaw: .3, emo: 'happy', arms: 'hips', ...(o.du || {}) });
  };
  const fest = (k, o = {}) => { // ganze Totale markt_a
    if (o.truck) laster(k, o.truck, { amp: 2.5 });
    M.band(k, 'buehne', { gap: 1.15 }); lichter(k); k.fx('notes', { x: 350, y: 560, n: 5 });
    const h = (i, a) => -Math.abs(Math.sin(k.wt * 5.2 + i)) * a;
    [['m3', 'hinten1', -90], ['m8', 'hinten1', 10], ['m13', 'hinten3', -70], ['buergermeisterin', 'hinten1', 110], ['m5', 'hinten2', 40], ['karussell', 'hinten2', 160], ['m16', 'hinten1', -190]].forEach(([n, a, dx], i) => k.actor(n, { at: a, dx, dy: h(i, 7), yaw: i % 2 ? .3 : -.4, emo: ['joy', 'laugh', 'happy'][i % 3], arms: ['cheer', 'down', 'wave', 'hips'][i % 4] }));
    [['m2', 'links', -250], ['m7', 'links', -110], ['zwilling1', 'links', 30], ['zwilling2', 'links', 130], ['brandt', 'rechts', 40], ['m10', 'rechts', 190], ['m21', 'rechts', -110], ['m12', 'rechts', 320]].forEach(([n, a, dx], i) => k.actor(n, { at: a, dx, dy: -60 + (i % 2) * 34 + h(i + 3, 12), shadow: true, yaw: i < 4 ? .35 : -.35, emo: ['laugh', 'joy', 'happy', 'joy'][i % 4], arms: ['eat', 'cheer', 'wave', JUBEL, 'hips', 'thumb', 'down'][i % 7], hold: i === 1 ? { R: 'balloon' } : i === 5 ? { L: { p: 'balloon', color: '#4db4ff' } } : null }));
  };
  const cR = (k) => k.plate.anchors || {};
  const OP = 'opa>mitte@.4';
  const opaC = (k, o = {}) => k.actor('opa', { at: OP, dy: 34, crutches: true, yaw: -.42, emo: 'deadpan', arms: 'armrest', free: false, ...o });
  const heck = (k, at, o = {}) => k.prop('stadtfest_heck', { at, s: TS, shadow: 330, ...o });
  // Karussell, gross und drehend (Mitte Boden cx, cy)
  const karussell = (k, cx, cy, z, tm) => k.draw((c) => {
    c.translate(cx, cy); c.scale(z, z); const w = tm * 1.5, R = 470;
    shape(c, ell(0, 30, 620, 122), '#3f7fd1', { shW: 40 }); shape(c, ell(0, 0, 620, 116), '#ffe2b0', { shW: 40 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + w * .4; if (Math.sin(a) < -.1) continue; c.beginPath(); c.arc(Math.cos(a) * 612, 32 + Math.sin(a) * 118, 13, 0, 7); c.fillStyle = col((i + Math.floor(tm * 6)) % 2 ? '#ffe14d' : '#ffffff'); c.fill(); c.strokeStyle = col(INK); c.lineWidth = 5; c.stroke(); }
    const H = [0, 1, 2, 3, 4].map(i => ({ i, a: w + i * 1.2566 })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
    const reiter = ['zwilling1', 'kind2', 'zwilling2', 'kind3', 'kind1'], kf = ['#ffffff', '#f7c98a', '#c9a6ff', '#ffb0c8', '#9fdcf0'], mf = ['#ff8fb1', '#a8442f', '#5a4b8c', '#e8453c', '#2f5aa8'];
    const pferd = h => { const s = Math.sin(h.a), x = Math.cos(h.a) * R, y = s * 72, q = .78 + .3 * (s + 1) / 2, b = Math.sin(tm * 4 + h.i * 2) * 26, d = s >= 0 ? -1 : 1; c.save(); c.translate(x, y); c.scale(q, q); line(c, [[0, 0], [0, -720 / q]], 22); line(c, [[0, 0], [0, -720 / q]], 10, '#ffd968'); c.translate(0, -130 + b); c.save(); c.scale(d * 1.15, 1.15); P.draw(c, 'stadtfest_pferd', { color: kf[h.i], maehne: mf[h.i] }, 0); c.restore();
      c.save(); c.translate(0, 74); c.scale(.62, .62); drawChar(c, CAST[reiter[h.i]], { emo: ['laugh', 'joy', 'star'][h.i % 3], arms: h.i % 2 ? JUBEL : { L: [-.2, .5, 'grip', 0, 'front'], R: [.42, -.9, 'open'] }, legs: 'sit', seat: 210, dangle: true, yaw: d * .45, lean: d * 5, tilt: Math.sin(tm * 4 + h.i) * 6 }, tm + h.i); c.restore(); c.restore(); };
    H.filter(h => Math.sin(h.a) < 0).forEach(pferd);
    shape(c, rr(-105, -720, 210, 730, 10), '#e8453c', { shW: 40 }); for (let i = -1; i < 4; i++) { const u = ((i / 4 + tm * .28) % 1 + 1) % 1; shape(c, rr(-98 + u * 160, -640, 34, 560, 16), '#bfe6ff', { lw: 7, shW: 10 }); }
    H.filter(h => Math.sin(h.a) >= 0).forEach(pferd);
    for (let i = 0; i < 12; i++) { const p = q => -Math.cos(Math.PI * q / 12) * 690; const v = Math.floor(tm * 2.4), u = (tm * 2.4) % 1, a = Math.max(0, i - u), b = Math.min(12, i + 1 - u), K = ['#e8453c', '#fff6e0', '#3f7fd1', '#ffd23e'][(((i + v) % 4) + 4) % 4]; shape(c, q => { q.moveTo(p(a), -720); q.lineTo(p(b), -720); q.lineTo(p(b), -664); q.quadraticCurveTo((p(a) + p(b)) / 2, -590, p(a), -664); q.closePath(); }, K, { lw: 8, shW: 12 }); shape(c, poly([[p(a), -716], [p(b), -716], [0, -1010]]), i + v & 1 ? '#e8453c' : '#fff6e0', { lw: 7, shW: 10 }); }
    shape(c, ell(0, -1015, 26), '#ffd23e', { lw: 8, shW: 10 });
  });

  // ================= Das Fest =================
  S(1, 'markt_d', k => { // Trommelwirbel
    k.trans('white', .25); k.mood('kapelle'); k.cam([[0, 1243, 520, 2.2], [k.d, 1243, 520, 1.95]]); M.band(k, 'buehne', { gap: 1.05 }); k.fx('notes', { x: 1000, y: 420, n: 6 }); k.fx('burst', { x: 1243, y: 300, t0: .05, n: 60, v: 520, dur: 2 }); k.sfx('tada', .05, .7);
  });
  S([2, 'Samstag'], 'markt_a', k => {
    k.trans('whip', .2); k.cam([[0, 960, 560, 1.0], [k.d, 950, 610, 1.13]]); fest(k); duo(k, { du: { arms: 'cheer', emo: 'joy' } }); k.fx('confetti', { n: 45 }); k.sfx('applause', .1, .5); k.sfx('laugh', .8, .4);
    k.prop('pigeon', { at: [[0, [560, 250, 230]], [k.d, [1560, 150, 230], 'lin']], fly: 1 });
  });
  // Bergstrasse: Ball kullert herunter (Vorahnung)
  S([2, 'Die'], 'markt_b', k => {
    k.cam([[0, 960, 850, 1.7], [.85, 930, 500, 1.3], [k.d, 930, 520, 1.18]]);
    k.actor('m9', { at: [1290, 640, 130], back: true, yaw: 0, legs: 'walk', lean: 10, freq: 2.2, arms: 'walk' }); k.actor('m6', { at: [640, 620, 122], back: true, legs: 'walk', freq: 2, lean: 9, arms: 'walk', dx: k.t * 6, dy: -k.t * 14 });
    const u = clamp((k.t - .4) / (k.d - .6)), q = EASE.in(u) * .8 + u * .2, b = Math.abs(Math.sin(k.t * 9)) * (18 + 130 * q); if (k.t > .3) k.prop('ball', { at: [930 + q * 150, 512 + q * 520, 90 + q * 640], dy: -b - 20 - q * 60, rot: k.t * 700, s: 1.25, shadow: 50 });
    [.7, 1.05, 1.4].forEach((t, i) => k.sfx('boing', t, .25 + i * .15));
  });
  // Kapelle mit Taenzern
  S([2, 'unten'], 'markt_d', k => {
    k.trans('whip', .18); k.cam([[0, 1200, 560, 1.32], [k.d, 1225, 555, 1.45]]); M.band(k, 'buehne', { gap: 1.15 }); k.fx('notes', { x: 960, y: 480, n: 5 }); k.fx('notes', { x: 1530, y: 480, n: 4, color: '#ff9ec2' });
    [['m4', 730], ['m11', 975], ['m14', 1430], ['m19', 1690]].forEach(([n, x], i) => k.actor(n, { at: [x, 1255, 345], back: true, dy: -Math.abs(Math.sin(k.t * 5.2 + i)) * 26, arms: i % 2 ? 'cheer' : 'wave', tilt: Math.sin(k.t * 5.2 + i) * 9 }));
  });
  S([2, 'daneben'], 'markt_a', { blur: 7 }, k => {
    k.trans('whip', .18); k.cam([[0, 960, 540, 1.0], [k.d, 960, 545, 1.1]]); karussell(k, 960, 930, .84, k.t + 1); k.sfx('ding', .3, .4); k.sfx('laugh', .8, .45); k.sfx('bell', 1.5, .3);
  });
  // Huepfburg: noch zu
  S([2, 'Die', 2], 'markt_g', k => {
    const a = cR(k), H = a.huepfburg || { x: 960, y: 800, ppm: 156 }, d = k.w('drei'); k.trans('whip', .18); k.cam([[0, H.x, H.y - 170, 1.12], [k.w('erst'), H.x - 20, H.y - 130, 1.2], [d + .1, H.x - 150, H.y - 40, 1.5], [k.d, H.x - 150, H.y - 40, 1.56]]);
    k.prop('markt_huepfburg', { at: { x: H.x, y: H.y, ppm: H.ppm }, s: 1.75, wob: .5, shadow: 760 });
    const y = H.y + 170, seil = [H.x - 640, H.x + 640]; k.draw(c => { for (let x = seil[0]; x < seil[1] - 10; x += 320) line(c, [[x, y - 120], [x + 160, y - 62], [x + 320, y - 120]], 17); for (let x = seil[0]; x < seil[1] - 10; x += 320) line(c, [[x, y - 120], [x + 160, y - 62], [x + 320, y - 120]], 8, '#ff5d73'); for (let x = seil[0]; x <= seil[1]; x += 320) { shape(c, rr(x - 9, y - 140, 18, 140, 6), '#ffd23e', { lw: 7, shW: 8 }); shape(c, ell(x, y - 146, 15), '#ffe9a0', { lw: 6, sh: false }); } });
    const wa = k.w('macht'); k.prop('stadtfest_schild', { at: [H.x - 150, y + 40, 330], dy: 0, a: k.kf([[0, 0], [d - .15, 0], [d, .16], [d + .2, -.12], [d + .4, .08], [d + .6, 0]]), s: 1.0 });
    k.actor('zwilling1', { at: [H.x + 152, y + 90, 300], yaw: [[0, -.2], [d, -.6]], emo: [[0, 'star'], [d, 'sad']], arms: [[0, JUBEL], [d, 'down']], dy: k.t < d ? -Math.abs(Math.sin(k.t * 7)) * 36 : 0, crouch: [[d, 0], [d + .3, .2]] }); k.actor('zwilling2', { at: [H.x + 375, y + 95, 300], yaw: -.4, emo: [[0, 'star'], [d + .15, 'annoyed']], arms: [[0, JUBEL], [d + .15, 'crossed']], dy: k.t < d + .15 ? -Math.abs(Math.sin(k.t * 7 + 1)) * 36 : 0 });
    k.sfx('boing', .3, .4); k.sfx('boing', .9, .4); k.sfx('creak', d, .5); k.sfx('aww', d + .2, .5);
  });
  // Jule vorne mit Zuckerwatte
  S([2, 'Jule'], 'markt_d', { blur: 3 }, k => {
    const i = k.w('isst'); k.cam([[0, 960, 620, 1.12], [i, 1010, 560, 1.32], [k.d, 1030, 550, 1.42]]); M.band(k, 'buehne', { gap: 1.15 });
    k.actor('du14', { at: 'mitte', dx: -425, s: 1.4, yaw: [[0, .1], [i, .55]], emo: [[0, 'happy'], [i + .5, 'joy']], arms: 'hips', dy: 130 });
    k.actor('jule14', { at: 'jule', dx: 30, dy: 110, s: 1.42, yaw: -.12, emo: [[0, 'love'], [i, 'joy'], [i + .55, 'happy']], tilt: [[0, 0], [i, 8], [i + .4, -4], [k.d, 3]], arms: [[0, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.95, .12, 'grip', 0, 'front'] }], [i - .05, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.1, .34, 'grip', 0, 'front'] }], [i + .5, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.95, .12, 'grip', 0, 'front'] }]], hold: { R: { p: 'markt_zuckerwatte', s: 1.35, y: -40, rot: [[0, 10], [i, -16], [i + .5, 8]] } }, overHead: c => { if (k.t > i + .5) for (const [x, y, r] of [[-22, 84, 16], [4, 92, 18], [28, 82, 13]]) shape(c, ell(x, y, r), '#ff9ed0', { lw: 5, sh: false }); } });
    k.sfx('munch', i + .1, .7); k.sfx('munch', i + .5, .4);
  });

  // ================= Opa am Brunnen =================
  const SCH = [.84, .86, 1];
  S(3, 'markt_c', { amb: SCH }, k => {
    const p = k.w('parkt') + .7; k.cam([[0, 1000, 600, 1.0], [k.w('Brunnen'), 960, 640, 1.2], [k.d, 950, 660, 1.32]]);
    heck(k, 'laster', { offen: 1 });
    opaC(k, { at: [[0, [1840, 1040, 380]], [p, OP, 'out']], yaw: -.6, wheel: k.kf([[0, 0], [p, -9, 'out']]), arms: [[0, { L: [-.1, .72, 'grip', 0, 'front'], R: [.2, .72, 'grip', 0, 'front'] }], [p, 'armrest']], emo: [[0, 'neutral'], [p + .2, 'smile']], lean: [[0, -6], [p - .2, -5], [p, 6], [p + .3, 0]] });
    k.sfx('squeak', .2, .35); k.sfx('squeak', .7, .3); k.sfx('click', p + .1, .7); k.sfx('drip', p + .6, .3);
  });
  S([3, 'Er'], 'markt_c', { amb: SCH, blur: 3 }, k => {
    const n = k.w('nicht'); k.cam([[0, 960, 560, 1.15], [k.d, 960, 550, 1.24]]); opaC(k, { at: [960, 1190, 620], yaw: -.35, emo: [[0, 'neutral'], [.5, 'annoyed']], look: [[0, 0, 0], [.35, 1, -.2], [n, .8, .2]], tilt: [[.4, 0], [.7, -7]], arms: [[0, 'armrest'], [.6, { L: [.3, .7, 'relax', 0, 'front'], R: [.92, -.34, 'open', 0, 'front'], wobR: .22, wf: 16 }]] });
    for (let i = 0; i < 4; i++) { const u = clamp((k.t - .1 - i * .22) / .9); if (u > 0 && u < 1) k.draw(c => { const x = 1720 - u * 540, y = 330 + i * 60 + Math.sin(u * 9 + i) * 40; c.translate(x, y); c.scale(1.9, 1.9); c.globalAlpha = Math.min(1, (1 - u) * 5); shape(c, ell(0, 0, 17, 13, -.4), '#ffd23e', { lw: 6, sh: false }); line(c, [[15, -4], [15, -58], [38, -46]], 9); }); } k.sfx('honk', .5, .2);
  });
  S(4, 'markt_c', { amb: SCH, blur: 7 }, k => {
    const z = k.w('Augen') - .1; k.cam([[0, 960, 500, 1.02], [z, 960, 500, 1.1], [k.d, 965, 500, 1.15]]);
    const o = opaC(k, { at: [940, 1505, 880], yaw: -.12, emo: [[0, 'annoyed'], [k.w('gut') + .15, 'smug'], [z, 'tired'], [z + .3, 'calm']], look: [[0, .7, -.1], [k.w('gut'), 0, 0]], tilt: [[0, 0], [z, 0], [z + .5, 9]], chair: undefined }); if (k.t > z + .35) k.fx('zzz', { x: o.head[0] + 420, y: o.head[1] - 60 }); k.sfx('snore', z + .35, .5);
  });
  // Kruecken hinten am Stuhl
  S(6, 'markt_c', { amb: SCH, blur: 6 }, k => {
    const r = k.w('Krücken'), Q = [960, 1500, 1050]; k.cam([[0, 960, 850, 1.3], [r - .5, 960, 800, 1.3], [r + .15, 960, 500, 1.08], [k.d, 960, 480, 1.16]]);
    const o = k.actor('opa', { at: Q, chair: false, seat: 168, back: true, legs: 'amputeesit', arms: 'armrest', free: false, tilt: 8, shadow: false }); k.prop('stadtfest_lehne', { at: Q, wackel: k.t > r - .1 && k.t < r + .4 ? 1 : 0 });
    k.fx('zzz', { x: o.head[0] + 440, y: o.head[1] + 80 }); if (k.t > r) k.draw(c => { const u = clamp((k.t - r) / .5); c.globalAlpha = 1 - u; for (const X of [790, 1130]) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; line(c, [[X + Math.cos(a) * (90 + u * 80), 320 + Math.sin(a) * (70 + u * 80)], [X + Math.cos(a) * (140 + u * 110), 320 + Math.sin(a) * (120 + u * 110)]], 13, '#fff3b0'); } }); k.sfx('ding', r, .5); k.sfx('tock', r - .1, .4); k.sfx('snore', .3, .3);
  });
  S([6, 'Die', 2], 'markt_c', { amb: SCH, blur: 5 }, k => {
    const a = k.w('Angucken') - .15, s = k.w('sagt', 1) + .15, im = k.w('immer') - .1; k.cam([[0, 1010, 540, 1.05], [a, 1010, 535, 1.1], [a + .3, 1040, 492, 1.21], [k.d, 1040, 492, 1.26]]);
    const kr = (c) => { for (const [x, r] of [[176, .1], [226, .17]]) { c.save(); c.translate(x, -480); c.rotate(r); P.draw(c, 'crutch', { worn: 1 }, 0); c.restore(); } };
    opaC(k, { at: [900, 1365, 780], dy: 0, crutches: false, behind: kr, yaw: [[0, 0], [a, 0], [a + .25, .24], [s, .24], [s + .3, -.05]], emo: [[0, 'calm'], [a, 'curious'], [a + .4, 'touched'], [s + .15, 'calm']], look: [[0, 0, 0], [a, 1, -.1], [s, 1, -.1]], tilt: [[0, 7], [a, 0], [s, 0], [s + .4, 9]], arms: [[0, 'armrest'], [im - .1, { L: [.3, .7, 'relax', 0, 'front'], R: [.72, -.02, 'open', 0, 'front'] }], [im + .16, { L: [.3, .7, 'relax', 0, 'front'], R: [.72, .1, 'open', 0, 'front'] }], [im + .36, { L: [.3, .7, 'relax', 0, 'front'], R: [.72, -.02, 'open', 0, 'front'] }], [im + .9, 'armrest']] });
    k.sfx('tock', im, .5); k.sfx('tock', im + .3, .5); k.sfx('squeak', a, .25);
  });

  // ================= Der Laster =================
  const STP = [1275, 852, 330]; // Kistenstapel rechts hinter dem Laster
  const schlaf = (k) => { const o = opaC(k, { emo: 'calm', tilt: 8 }); k.fx('zzz', { x: o.head[0] - 110, y: o.head[1] - 60 }); };
  const fahrer = (k, o = {}) => k.actor('fahrer', { at: 'fahrer', emo: 'happy', tilt: Math.sin(k.t * 8) * 7, ...o });
  S(7, 'markt_c', { amb: SCH }, k => {
    const g = k.w('Getränkelaster'); k.cam([[0, 970, 700, 1.5], [g - .3, 990, 680, 1.45], [g + .35, 1070, 575, 1.12], [k.d, 1070, 580, 1.18]]); heck(k, 'laster', { offen: 1 }); const o = opaC(k, { emo: 'calm', tilt: 8 }); k.fx('zzz', { x: o.head[0] - 110, y: o.head[1] - 60 }); k.sfx('whoosh', g - .2, .5); k.sfx('honk', g + .1, .25);
  });
  S([7, 'Elf'], 'markt_c', { blur: 6, amb: SCH }, k => {
    const q = k.kf([[0, 0], [.1, -34, 'out'], [.24, 0, 'in'], [.36, -9], [.46, 0]]); k.cam([[0, 960, 560, 1.12], [k.d, 960, 550, 1.2]]); k.shake(.24, .4, 20); heck(k, [960, 1010, 390], { dy: q, s: TS * .82, leer: 1 }); k.fx('dust', { x: 700, y: 1000, t0: .24, s: 2 }); k.fx('dust', { x: 1220, y: 1000, t0: .24, s: 2 }); k.text('11 t', { at: [960, 440], size: 330, t0: .12, color: '#ffd23e', rot: -5, style: 'drop' }); k.sfx('bigthud', .24, .9); k.sfx('creak', .5, .5);
  });
  S([7, 'Der'], 'markt_c', { amb: SCH, blur: 1.5 }, k => {
    k.cam([[0, 1110, 610, 1.3], [k.d, 1120, 640, 1.42]]); const u = k.w('lädt') + .1, b = k.w('ab') + .05; heck(k, 'laster', { offen: 1, kisten: k.t > .35 ? 2 : 3 }); for (let i = 0; i < 2; i++) k.prop('stadtfest_kiste', { at: [STP[0], STP[1] - i * 54, STP[2]], shadow: i ? 0 : 80 });
    const drin = k.t > .35 && k.t < b, F = [[0, [1070, 838, 236]], [.4, [1070, 838, 236]], [b - .25, [1160, 848, 240]], [k.d, [1160, 848, 240]]];
    const a = fahrer(k, { at: F, yaw: [[0, .1], [.35, .1], [.6, .6]], legs: [[0, 'stand'], [.42, 'walk'], [b - .25, 'stand']], lean: [[0, 4], [.4, -6], [b - .2, -4], [b, 16], [b + .3, 0]], emo: 'joy', arms: [[0, 'up'], [.35, { L: [-.1, .45, 'grip', 0, 'front'], R: [-.1, .45, 'grip', 0, 'front'] }], [b, 'thumb']], front: drin ? (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 170); c.scale(1.5, 1.5); P.draw(c, 'stadtfest_kiste', {}, 0); c.restore(); } : undefined });
    if (k.t >= b) k.prop('stadtfest_kiste', { at: [STP[0], STP[1] - 108, STP[2]], dy: k.kf([[b, -30], [b + .08, 0, 'in']]) }); k.fx('notes', { x: a.head[0] + 40, y: a.head[1] - 70, n: 3 }); schlaf(k); k.sfx('metal', .35, .35); k.sfx('thud', b + .05, .7); k.sfx('crack', b + .06, .2);
  });
  S([7, 'Er'], 'markt_c', { amb: SCH, blur: 7 }, k => {
    k.cam([[0, 960, 480, 1.1], [k.d, 960, 460, 1.18]]); heck(k, [1330, 900, 330], { offen: 1, kisten: 2 }); const a = fahrer(k, { at: [820, 1290, 640], yaw: -.25, emo: [[0, 'joy']], tilt: Math.sin(k.t * 9) * 9, arms: { L: [.5, .1, 'fist'], R: [.45, .05 + Math.sin(k.t * 9) * .14, 'fist'] } }); k.fx('notes', { x: a.head[0] - 200, y: a.head[1] - 60, n: 4 }); k.fx('notes', { x: a.head[0] + 220, y: a.head[1] - 60, n: 4, color: '#8fe0c0' });
  });
  // Handbremse im Fahrerhaus
  S([7, 'Klacken'], 'markt_c', { off: -.16, blur: 5 }, k => {
    const t1 = .12, t2 = .38, t3 = .66; k.cam([[0, 960, 600, 1.04], [t3, 1010, 640, 1.14], [k.d, 1020, 650, 1.2]]); k.shake(t1, .15, 9); k.shake(t2, .15, 9); k.shake(t3, .25, 16);
    const a = k.kf([[0, -58], [t1, -58], [t1 + .06, -44, 'out'], [t2, -44], [t2 + .06, -30, 'out'], [t3 - .08, -34], [t3 + .1, 4, 'in'], [t3 + .2, -2]]);
    k.draw(c => { // Armaturenbrett, Fenster, Lenkrad, Hebel
      const T = k.t; c.beginPath(); c.rect(-120, -120, 2160, 1400); rr(120, -40, 1680, 560, 60)(c); c.fillStyle = col('#4a5478'); c.fill('evenodd'); c.beginPath(); rr(120, -40, 1680, 560, 60)(c); c.strokeStyle = col(INK); c.lineWidth = 16; c.stroke();
      shape(c, smooth([[-160, 560], [300, 470], [960, 450], [1620, 470], [2100, 560], [2100, 1300], [-160, 1300]]), '#5d6a94', { shW: 60, lw: 14 }); shape(c, rr(822, 556, 330, 150, 24), '#2b2a4a', { lw: 10, shW: 20 }); c.font = '78px Lilita'; c.textAlign = 'center'; c.fillStyle = '#7dff8a'; c.fillText('14:29', 987, 660);
      c.save(); c.translate(960, -20); c.rotate(Math.sin(T * 5) * .12 + (T > t3 ? .16 : 0)); line(c, [[0, 0], [0, 190]], 9); shape(c, poly([[0, 170], [64, 262], [30, 262], [80, 350], [-80, 350], [-30, 262], [-64, 262]]), '#7ee08a', { shW: 18 }); c.restore();
      c.save(); c.translate(420, 800); c.beginPath(); c.ellipse(0, 0, 340, 300, 0, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 74; c.stroke(); c.strokeStyle = col('#2f2c55'); c.lineWidth = 50; c.stroke(); shape(c, ell(0, 20, 96, 84), '#3f3c6b', { shW: 24 }); for (const d of [-1, 1]) { line(c, [[d * 90, 20], [d * 310, -20]], 62); line(c, [[d * 90, 20], [d * 310, -20]], 40, '#3f3c6b'); } c.restore();
      shape(c, rr(960, 900, 300, 260, 40), '#2b2a4a', { shW: 30 }); c.save(); c.translate(1080, 960); c.rotate(a * Math.PI / 180); line(c, [[0, 0], [330, 0]], 84); line(c, [[0, 0], [330, 0]], 56, '#8b93ad'); shape(c, rr(240, -58, 270, 116, 52), '#e8453c', { shW: 34, lw: 13 }); for (let i = 0; i < 3; i++) line(c, [[320 + i * 46, -30], [320 + i * 46, 30]], 9, 'rgba(60,10,40,.45)'); shape(c, ell(512, 0, 26, 34), '#dfe4ee', { lw: 10, shW: 10 }); c.restore(); shape(c, rr(940, 960, 340, 200, 30), '#3b3f63', { shW: 30 }); c.save(); c.translate(1110, 1045); shape(c, ell(0, 0, 46), '#ffd23e', { lw: 9, shW: 12 }); c.font = '62px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText('P', 0, 22); c.restore(); });
    [[t1, 'KLACK', [1330, 150], 110], [t2, 'KLACK', [1600, 260], 130], [t3, 'KLACK!', [1400, 330], 230]].forEach(([t, s, at, z], i) => { k.text(s, { at, size: z, t0: t, t1: i < 2 ? t + .28 : undefined, color: i < 2 ? '#ffffff' : '#ff5d5d', rot: [-8, 6, -6][i] }); k.sfx('click', t, .8 + i * .1); }); k.sfx('metal', t3, .7); 
  });
  S([7, 'Handbremse'], 'markt_c', { off: .12, amb: SCH }, k => {
    const j = .55; k.cam([[0, 1110, 620, 1.32], [k.d, 1100, 610, 1.42]]); heck(k, [[0, 'laster'], [j, 'laster'], [j + .12, 'laster>strasse@.07', 'in'], [j + .28, 'laster>strasse@.03', 'out'], [k.d, 'laster>strasse@.05']], { offen: 1, kisten: 2, rot: k.kf([[j, 0], [j + .1, 1.6], [j + .25, -1.1], [j + .42, .5], [j + .6, 0]]), dy: k.kf([[j, 0], [j + .1, -10, 'out'], [j + .2, 0, 'in']]) }); if (k.t > j) k.fx('dust', { x: 800, y: 780, t0: j + .08, s: 1 }); for (let i = 0; i < 3; i++) k.prop('stadtfest_kiste', { at: [STP[0], STP[1] - i * 54, STP[2]], shadow: i ? 0 : 80 });
    const a = fahrer(k, { at: [1140, 848, 240], yaw: .2, emo: 'joy', arms: { L: [.5, .1, 'fist'], R: [.45, .05 + Math.sin(k.t * 9) * .14, 'fist'] } }); k.fx('notes', { x: a.head[0], y: a.head[1] - 70, n: 4 }); schlaf(k); k.sfx('creak', j, .9); k.sfx('tock', j + .14, .5);
  });
  // Rad kriecht los
  S(8, 'markt_b', { blur: 7, lead: .1 }, k => {
    k.mood('spannung'); const r = k.w('rollt') - .1; k.cam([[0, 980, 560, 1.08], [k.d, 1090, 590, 1.2]]);
    const x = k.kf([[0, 0], [r, 0], [k.d, 190, 'in']]); k.draw(c => { c.fillStyle = col('#6e6a86'); c.fillRect(-120, 900, 2200, 320); for (let i = 0; i < 40; i++) shape(c, ell(-80 + (i % 14) * 160 + (i % 3) * 40, 930 + Math.floor(i / 14) * 84, 74, 32), ['#8a86a2', '#9a94ab', '#7b7896'][i % 3], { lw: 8, shW: 14 }); });
    k.prop('truck', { at: [150 + x, 925, 1520], wheel: x / 262 }); k.prop('stadtfest_dose', { at: [1735, 938, 900], platt: k.kf([[k.d - .22, 0], [k.d - .05, 1]]) }); if (k.t > r) k.fx('dust', { x: 1240 + x, y: 925, t0: r, s: 1.5 });
    k.sfx('creak', r, .8); k.sfx('rumble', r + .1, .45); k.sfx('crack', k.d - .12, .5);
  });
  // Erst ganz langsam: die Taube ist schneller
  S([8, 'Erst'], 'markt_c', { amb: SCH }, k => {
    k.cam([[0, 1080, 560, 1.12], [k.d, 1060, 550, 1.24]]); const u = k.kf([[0, .12], [k.d, .5, 'lin']]); heck(k, `laster>strasse@${u.toFixed(4)}`, { offen: 1, kisten: 2 }); for (let i = 0; i < 3; i++) k.prop('stadtfest_kiste', { at: [STP[0], STP[1] - i * 54, STP[2]], shadow: i ? 0 : 80 }); { const a = fahrer(k, { at: [1140, 848, 240], yaw: .2, emo: 'joy', arms: { L: [.5, .1, 'fist'], R: [.45, .05 + Math.sin(k.t * 9) * .14, 'fist'] } }); k.fx('notes', { x: a.head[0] + 30, y: a.head[1] - 70, n: 3 }); }
    k.prop('pigeon', { at: [[0, [1530, 985, 330]], [k.d, [1370, 800, 215], 'lin']], flip: true, dy: -14 - Math.abs(Math.sin(k.t * 11)) * 9, rot: Math.sin(k.t * 11) * 7, s: 1.1, shadow: 60 });
    const o = opaC(k, { emo: 'calm', tilt: 8 }); k.fx('zzz', { x: o.head[0] - 110, y: o.head[1] - 60 });
    for (let t = .2; t < k.d; t += .28) k.sfx('tick', t, .3); k.sfx('rumble', .1, .4); k.sfx('snore', .5, .3);
  });
  // Dann nicht mehr
  S([8, 'Dann'], 'markt_b', k => {
    k.trans('whip', .12); k.cam([[0, 900, 575, 1.5], [k.d, 930, 625, 1.32]]); k.shake(0, k.d, 10); laster(k, [[0, 'lasteroben'], [k.d, [935, 930, 185], 'in']]); k.fx('speed', { a: .4, r: 620 }); k.sfx('rumble', 0, 1); k.sfx('whoosh2', .3, .7); k.sfx('metal', .5, .5);
  });

  // ================= DU sieht ihn =================
  S(9, 'markt_d', { blur: 6 }, k => {
    const s = k.w('siehst') + .05; k.cam([[0, 960, 540, 1.1], [s, 960, 520, 1.15], [s + .22, 950, 505, 1.4, 'out'], [k.d, 950, 502, 1.48]]);
    const h = k.actor('du14', { at: [900, 1470, 680], yaw: [[0, -.25], [s - .1, -.2], [s + .1, .45, 'out']], emo: [[0, 'joy'], [s, 'surprised'], [s + .25, 'shocked']], look: [[0, -.5, 0], [s, .9, -.25]], arms: [[0, { L: [.24, .95, 'relax'], R: [.12, .1, 'grip', 0, 'front'] }], [s + .15, { L: [.3, .5, 'open'], R: [.3, .5, 'open'] }]], hold: [[0, { R: { p: 'cookie', s: 1.6, y: -10 } }], [s + .15, null]], tilt: [[s, 0], [s + .2, -5]] });
    if (k.t > s + .15) k.prop('cookie', { at: [1190, 720, 640], dy: [[s + .15, 0], [s + .55, 700, 'in']], rot: k.t * 400, s: 1.5 }); k.sfx('gasp', s + .05, .8); k.sfx('suspense_hit', s + .2, .8);
  });
  const oben = (k, u, z = 1) => laster(k, [1998 - u * 12, 470 + u * 200, (58 + u * 52) * z], { amp: 2 }); // Laster auf der Strasse in Ansicht d
  S([9, 'Du', 2], 'markt_d', k => {
    k.trans('whip', .12); k.cam([[0, 1250, 520, 1.28], [k.d, 1345, 515, 1.45]]); oben(k, k.kf([[0, .1], [k.d, .8, 'lin']])); M.band(k, 'buehne', { gap: 1.15 }); k.fx('notes', { x: 1000, y: 470, n: 6 }); [['m4', 740], ['m14', 1040], ['m11', 1330]].forEach(([n, x], i) => k.actor(n, { at: [x, 1170, 330], back: true, dy: -Math.abs(Math.sin(k.t * 5.2 + i)) * 26, arms: i % 2 ? 'cheer' : 'wave' })); k.sfx('rumble', 0, .5);
  });
  S([9, 'Karussell'], 'markt_a', { blur: 7 }, k => { k.trans('whip', .1); k.cam([960, 660, 1.45]); karussell(k, 960, 905, .86, k.t + 3.1); k.sfx('laugh', 0, .6); });
  S([9, 'Jule'], 'markt_b', { blur: 3 }, k => {
    k.trans('whip', .12); k.cam([[0, 960, 560, 1.05], [k.d, 980, 545, 1.2]]); laster(k, [[0, 'lastermitte'], [k.d, [880, 760, 132], 'in']]); k.actor('jule14', { at: [1265, 1480, 670], yaw: -.15, emo: 'laugh', tilt: Math.sin(k.t * 6) * 5, arms: { L: [.24, .95, 'relax'], R: [.8, .22, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', s: 1.35, y: -36, rot: 8 } } }); k.sfx('laugh', .1, .5); k.sfx('rumble', 0, .7); k.sfx('heart', .5, .7);
  });
  S([9, 'Keiner'], 'markt_b', { blur: 1.5 }, k => {
    k.cam([[0, 940, 620, 1.12], [k.d, 940, 610, 1.22]]); k.shake(0, k.d, 5); laster(k, [[0, [912, 740, 126]], [k.d, [925, 830, 152], 'lin']]);
    [['m1', 215, .3, 'laugh', 'down'], ['brandt', 515, .2, 'laugh', 'hips'], ['m15', 1270, -.2, 'joy', JUBEL], ['m22', 1610, -.35, 'laugh', 'wave']].forEach(([n, x, y, e, a], i) => k.actor(n, { at: [x, 1330, 440], yaw: y, emo: e, arms: a, dy: -Math.abs(Math.sin(k.t * 5.2 + i)) * 24, tilt: Math.sin(k.t * 6 + i) * 6 })); k.sfx('laugh', 0, .8); k.sfx('rumble', 0, .6);
  });
  S([9, 'das', 2], 'markt_d', { blur: 8 }, k => {
    k.mood('kapelle'); const l = k.w('lauter'), q = Math.sin(k.t * 9); k.cam([[0, 960, 600, 1.0], [l, 960, 610, 1.1], [k.d, 960, 620, 1.24]]); k.shake(l, .4, 14);
    k.draw(c => { for (let i = 0; i < 5; i++) { const u = (k.t * 1.8 + i / 5) % 1; c.globalAlpha = (1 - u) * .7; c.beginPath(); c.ellipse(960, 690, 360 + u * 900, 220 + u * 560, 0, 0, 7); c.strokeStyle = col('#ffe14d'); c.lineWidth = 16; c.stroke(); } });
    k.actor('akkordeon', { at: [960, 1440, 660], emo: 'laugh', tilt: q * 8, dy: -Math.abs(q) * 18, front: (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 96); c.scale(1.6, 1.4); P.draw(c, 'markt_akkordeon', {}, k.t * 1.9); c.restore(); }, arms: { L: [.3 + Math.sin(k.t * 9.88) * .2, .5, 'grip', 0, 'front'], R: [.3 + Math.sin(k.t * 9.88) * .2, .5, 'grip', 0, 'front'] } });
    k.fx('notes', { x: 380, y: 480, n: 5 }); k.fx('notes', { x: 1560, y: 480, n: 5, color: '#ff9ec2' });
  });
  // 43 Menschen, 8 Meter
  S(10, 'markt_a', k => {
    k.mood('spannung'); k.trans('whip', .12); const m = k.w('Menschen'); k.cam([[0, 960, 580, 1.0], [k.d, 950, 620, 1.12]]); fest(k, { truck: [[0, [962, 650, 54]], [k.d, [950, 740, 74], 'lin']] }); duo(k, { du: { yaw: .1, back: true, overHead: hinter, emo: 'shocked', arms: { L: [.3, .5, 'open'], R: [.3, .5, 'open'] } } });
    const n = Math.round(k.kf([[0, 1], [m, 43, 'out']])); k.text(String(n), { at: [830, 210], size: 330, color: '#ffd23e', style: 'none' }); k.text('Menschen', { at: [1330, 235], size: 130, t0: m - .05, color: '#ffffff', rot: -3 }); for (let i = 0; i < 9; i++) k.sfx('tick', i * m / 9, .5); k.sfx('drum', m, .8); k.sfx('rumble', 0, .6);
  });
  S([10, 'Acht'], 'markt_b', k => {
    k.trans('whip', .1); const g = k.w('Meter'); k.cam([[0, 920, 690, 1.1], [k.d, 920, 700, 1.17]]); k.shake(0, k.d, 9); laster(k, [[0, [930, 800, 142]], [k.d, [935, 890, 172], 'lin']]);
    k.draw(c => { const y0 = k.kf([[0, 850], [k.d, 900]]), q = EASE.out(clamp(k.t / .22)), y1 = y0 + (1100 - y0) * q; for (const [w, f] of [[40, INK], [20, '#ffd23e']]) { line(c, [[935, y0 + 30], [935, y1]], w, f); line(c, [[860, y0 + 30], [1010, y0 + 30]], w * .8, f); line(c, [[790, y1], [1080, y1]], w * 1.2, f); } });
    k.actor('m7', { at: [440, 1290, 400], yaw: .2, emo: 'laugh', arms: 'eat' }); k.actor('jule14', { at: [1455, 1330, 440], yaw: -.35, emo: 'joy', arms: { L: [.24, .95, 'relax'], R: [.5, .3, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', s: 1.15, y: -36, rot: 14 } } });
    k.text('8 Meter', { at: [960, 95], size: 165, t0: .02, color: '#ff5d5d', rot: -3 }); k.sfx('drum', .02, 1); k.sfx('rumble', 0, .9);
  });

  // ================= Die Entscheidung =================
  const schuhe = (k, o = {}) => k.actor('du14', { at: [900, 930, 1450], arms: 'face', shadow: true, noidle: true, ...o });
  const steinchen = (k, a) => k.draw(c => { for (let i = 0; i < 16; i++) { const x = 330 + i * 86 + rnd(i) * 50, y = 900 + rnd(i + 5) * 150, h = Math.abs(Math.sin(k.t * 19 + i * 1.7)) * a * (10 + rnd(i + 9) * 26); shape(c, ell(x, y - h, 8 + rnd(i + 2) * 7, 7 + rnd(i + 2) * 5), ['#b9a99a', '#d6c8b4', '#9a8f9c'][i % 3], { lw: 5, sh: false }); } });
  S(11, 'markt_d', { blur: 4 }, k => {
    k.mood('keine'); k.cam([[0, 910, 740, 1.3], [k.d, 900, 770, 1.6]]); k.shake(0, k.d, 6); steinchen(k, 1); schuhe(k, { free: false, dx: Math.sin(k.t * 43) * 4, crouch: .06 + Math.sin(k.t * 37) * .025 }); for (let t = .05; t < k.d; t += .55) k.sfx('heart', t, .9); k.sfx('rumble', 0, .5);
  });
  S([11, 'nie'], 'markt_b', { blur: 5 }, k => {
    const e = k.d; k.cam([[0, 900, 500, 1.2], [e, 860, 470, 1.55]]); k.shake(0, e, 7); laster(k, [[0, [1370, 860, 190]], [e, [1390, 960, 240], 'lin']]); k.fx('glow', { x: 1370, y: 760, r: 520, rgb: '255,240,190', a: .28 });
    k.actor('du14', { at: [760, 1450, 690], yaw: [[0, .5], [k.w('machst') - .1, .4], [k.w('machst') + .1, 0]], emo: [[0, 'scared'], [k.w('machst'), 'strain'], [k.w('machst') + .5, 'determined']], look: [[0, 1, -.1], [k.w('machst'), 0, 0], [k.w('machst') + .35, 0, .9]], arms: { L: [.2, .6, 'fist'], R: [.2, .6, 'fist'] }, dx: Math.sin(k.t * 40) * 2 }); for (let t = .1; t < e; t += .42) k.sfx('heart', t, 1); k.sfx('rumble', 0, .35);
  });
  S(12, 'markt_d', { blur: 4 }, k => {
    const f = k.w('hebst') + .2; k.cam([[0, 920, 700, 1.3], [k.d, 940, 640, 1.24]]); steinchen(k, .5); schuhe(k, { free: false, legs: [[0, 'stand'], [f, 'oneleg']], crouch: [[0, .02], [f - .02, .14], [f + .15, 0]] }); k.sfx('heart', .05, 1); k.sfx('squeak', f, .5); k.sfx('swish', f, .6);
  });
  S([12, 'Fuß'], 'markt_a', { off: .2 }, k => {
    const f = .1; k.freeze([[f, 99]], { from: [770, 1020] }); k.cam([[0, 900, 760, 1.55], [f, 900, 750, 1.5], [f + .45, 960, 590, 1.05, 'out'], [k.d, 960, 585, 1.03]]); k.shake(0, f + .1, 12); fest(k, { truck: [[0, [948, 742, 74]], [.4, [945, 812, 108], 'lin']] });
    duo(k, { ju: { yaw: -.2 }, du: { yaw: .2, legs: 'high', arms: 'balance', emo: 'strain' } }); k.prop('balloon', { at: [1200, 420, 300], dy: k.wkf([[0, 0], [1, -80]]) }); k.sfx('bass_drop', f, .6);
  });
  S([12, 'Fuß'], 'markt_b', { off: 1.12 }, k => {
    k.freeze(true); k.cam([[0, 940, 620, 1.0], [k.d, 930, 640, 1.08]]); laster(k, 'laster', { ruhig: 1, st: { s: 2.5 } }); k.prop('sparks', { at: [700, 1056, 420], s: 1.3 }); k.prop('sparks', { at: [1230, 1056, 420], s: 1.3 });
    k.actor('jule14', { at: [1540, 1105, 390], yaw: -.35, emo: 'laugh', arms: { L: [.24, .95, 'relax'], R: [.5, .3, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', s: 1.15, y: -36, rot: 14 } } });
    k.actor('du14', { at: [405, 1085, 410], yaw: .35, legs: 'high', arms: 'balance', emo: [[0, 'strain'], [.35, 'scared']], look: [[0, 0, 0], [.35, 1, -.3]] });
  });
};
