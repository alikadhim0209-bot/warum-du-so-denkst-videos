// Kapitel 3 – Opa: ein Bein, Rollstuhl, Prothese in Folie, "Ich bin sechsundfuenfzig."
module.exports = (S, { P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, rnd }) => {
  // ---------- eigene Requisiten ----------
  const karo = (c, x, y, w, h, f) => { c.save(); c.beginPath(); f(c); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = col(i % 2 ? 'rgba(255,214,120,.75)' : 'rgba(40,60,120,.35)'); c.fillRect(x + i * w / 8.5, y, 8, h); c.fillRect(x, y + i * h / 8.5, w, 8); } c.restore(); };
  // Wolldecke auf dem Schoss (Figurkoordinaten Opa von vorn); o.k 0 = liegt, 1 = hochgehoben; o.l linke Ecke hoch
  P.reg('opa_decke', (c, o) => { const k = o.k || 0, l = Math.max(k, o.l || 0), T = -206 - k * 74, yl = -26 - l * 128, yr = -26 - k * 128, xl = -112 - (o.l || 0) * 46, f = q => { q.moveTo(-104, T); q.quadraticCurveTo(0, T - 18, 104, T); q.quadraticCurveTo(122, (T + yr) / 2, 112, yr); for (let i = 1; i <= 6; i++) { const u = i / 6, x = 112 + (xl - 112) * u, y = yr + (yl - yr) * u; q.quadraticCurveTo(x - (xl - 112) / 12, y + (i % 2 ? 16 : -6), x, y); } q.quadraticCurveTo(-122, (T + yl) / 2, -104, T); q.closePath(); };
    shape(c, f, '#c8433c', { shW: 22 }); karo(c, -160, T - 20, 330, 220, f); c.beginPath(); f(c); c.strokeStyle = col(INK); c.lineWidth = 9; c.lineJoin = 'round'; c.stroke(); });
  // Prothese, Ursprung = Sohle; o.folie, o.glanz 0..1 wandernder Glanz, o.quetsch
  P.reg('opa_prothese', (c, o, t) => {
    shape(c, smooth([[-34, -4], [-36, -40], [-16, -58], [16, -52], [40, -30], [84, -22], [92, -4]]), '#8a5a33', { shW: 14 }); line(c, [[-34, -8], [90, -8]], 9, '#4a2f22'); for (const x of [18, 32]) line(c, [[x, -40], [x + 10, -26]], 6, '#ffffff');
    line(c, [[0, -56], [0, -170]], 32); line(c, [[0, -56], [0, -170]], 17, '#c3c9da'); line(c, [[-3, -60], [-3, -165]], 5, '#ffffff');
    shape(c, ell(0, -172, 29), '#8b93ad', { shW: 12 }); shape(c, ell(0, -172, 10), '#ffd23e', { lw: 6, sh: false });
    shape(c, smooth([[-28, -190], [-54, -262], [-58, -338], [0, -352], [58, -338], [54, -262], [28, -190]]), '#efc3a2', { shW: 26 }); shape(c, ell(0, -340, 56, 15), '#fff3d6', { lw: 7, shW: 8 });
    line(c, [[-55, -290], [0, -278], [55, -290]], 17); line(c, [[-55, -290], [0, -278], [55, -290]], 7, '#7a4a2b'); shape(c, rr(-13, -294, 26, 24, 5), '#ffd23e', { lw: 6, sh: false });
    if (o.folie) { const q = o.quetsch || 0, w = 88 - q * 14, f = smooth([[-w, 8], [-w - 8, -150], [-w + 6, -320], [-26, -384], [26, -384], [w - 6, -320], [w + 20, -150], [w + 22, 8]]);
      c.save(); c.beginPath(); f(c); c.fillStyle = col('rgba(205,238,255,.24)'); c.fill(); c.clip(); const g = o.glanz === undefined ? .2 : o.glanz, gx = -260 + g * 520; c.fillStyle = col('rgba(255,255,255,.6)'); c.beginPath(); poly([[gx, 20], [gx + 34, 20], [gx + 154, -400], [gx + 120, -400]])(c); c.fill(); c.beginPath(); poly([[gx + 50, 20], [gx + 62, 20], [gx + 182, -400], [gx + 170, -400]])(c); c.fill(); c.restore();
      for (const p of [[[-66, -300], [-56, -220], [-70, -150]], [[74, -250], [62, -180], [78, -110]], [[-70, -80], [-56, -40]], [[40, -330], [60, -300]]]) line(c, p, 6, 'rgba(255,255,255,.95)');
      c.beginPath(); f(c); c.strokeStyle = col(INK); c.lineWidth = 7; c.stroke();
      shape(c, smooth([[-14, -386], [-46, -432], [-18, -446], [0, -428], [20, -448], [46, -430], [14, -386]]), '#dff3ff', { lw: 7, shW: 10 }); for (const d of [-1, 1]) shape(c, smooth([[0, -388], [d * 40, -410], [d * 44, -372]]), '#e8334f', { lw: 6, sh: false }); shape(c, ell(0, -388, 11), '#e8334f', { lw: 6, sh: false }); }
    if (o.tag) { c.save(); c.translate(26, -380); c.rotate(.25 + Math.sin(t * 2.4) * .09); line(c, [[0, 0], [16, 44]], 5); shape(c, rr(-34, 42, 104, 54, 10), '#ffd23e', { lw: 7, shW: 10 }); c.font = '40px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#e2263c'); c.fillText('NEU', 18, 84); c.restore(); } });
  P.reg('opa_schuh', (c, o) => { shape(c, smooth([[-52, 4], [-58, -26], [-30, -46], [0, -30], [36, -24], [58, -8], [54, 8]]), o.color || '#3f7fd1', { shW: 14 }); shape(c, ell(-26, -34, 26, 11), '#fff1d6', { lw: 6, sh: false }); });
  P.reg('opa_kissen', c => { shape(c, smooth([[-58, -50], [0, -42], [58, -50], [50, 0], [58, 50], [0, 42], [-58, 50], [-50, 0]]), '#ffc531', { shW: 22 }); });
  P.reg('opa_buch', c => shape(c, rr(-40, -52, 80, 104, 6), '#5a8c4a', { shW: 16 }));
  P.reg('opa_muffin', (c, o, t) => { shape(c, poly([[-44, -46], [44, -46], [32, 10], [-32, 10]]), '#e2557a', { lw: 8, shW: 14 }); for (const x of [-22, 0, 22]) line(c, [[x, -40], [x * .8, 4]], 5, 'rgba(42,20,104,.5)'); shape(c, smooth([[-54, -46], [-48, -80], [0, -98], [48, -80], [54, -46], [0, -36]]), '#fff1d6', { lw: 8, shW: 16 }); for (const [x, y, q] of [[-26, -66, '#4db4ff'], [20, -72, '#ff5d73'], [30, -54, '#7ee08a'], [-6, -58, '#ffd23e']]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = col(q); c.fill(); }
    shape(c, rr(-8, -150, 16, 58, 5), '#4db4ff', { lw: 6, sh: false }); line(c, [[0, -150], [0, -162]], 6); const f = o.f === undefined ? 1 : o.f; if (f > 0) { const w = Math.sin(t * 13) * 5, r = f * (1 + Math.sin(t * 17) * .08); c.save(); c.translate(0, -160); c.scale(r, r); c.rotate((o.wind || 0) + w * .012); shape(c, smooth([[0, -58], [17, -24], [0, 2], [-17, -24]]), '#ffb31a', { lw: 7, sh: false }); shape(c, smooth([[0, -34], [8, -16], [0, -4], [-8, -16]]), '#fff3b0', { lw: 0, sh: false }); c.restore(); } });
  P.reg('opa_rauch', (c, o) => { const u = o.u || 0; if (u <= 0) return; c.globalAlpha = Math.max(0, 1 - u * .75); for (let i = 0; i < 3; i++) { const y = -u * 150 + i * 34, x = q => Math.sin(q * 3 + i + u * 5) * (8 + u * 16); line(c, [[x(0), y], [x(1), y - 26], [x(2), y - 52]], 13, '#f4f2ff'); } });
  P.reg('opa_fahne', c => { line(c, [[0, 60], [0, -250]], 18); line(c, [[0, 60], [0, -250]], 8, '#b98046'); shape(c, smooth([[4, -250], [70, -268], [140, -240], [138, -166], [70, -190], [4, -170]]), '#ffd23e', { shW: 16 }); c.font = '52px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#e2263c'); c.fillText('ICH', 70, -200); });

  const HOCH = { L: [.8, -.6, 'fist'], R: [.8, -.6, 'fist'], wob: .1, wf: 11 }, HUCH = { L: [.85, -.25, 'open'], R: [.85, -.25, 'open'], wob: .05, wf: 9 };
  const TASSE = { R: { p: 'cup', steam: 1 } }, HALT = { R: [-.3, .28, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] };
  const decke = (o = {}) => (c, i) => P.draw(c, 'opa_decke', o);
  const JUNG = { old: 0, wrinkles: 0, bags: .3, hair: 'side', hairC: '#6b4a2c', stache: 'small', stacheC: '#6b4a2c' };

  // 1 Opa hebt die Decke: ein Bein
  S(1, 'opazimmer_a', k => {
    const b = k.w('ein') - .1; k.trans('up', .4); k.mood('gemuetlich');
    k.cam([[0, 1130, 560, 1.25], [b - .25, 1150, 580, 1.38], [b + .25, 1110, 655, 1.58], [k.d, 1115, 660, 1.64]]);
    const lift = k.kf([[0, 0], [b - .12, 0], [b - .02, -.08], [b + .2, 1, 'back']]);
    k.actor('opa', { at: 'opa', emo: [[0, 'deadpan'], [b, 'smug']], yaw: 0, look: [[0, -.6, .3], [b, -.6, .3], [b + .2, -.3, .8]], arms: [[0, 'armrest'], [b - .15, { L: [.02, .72, 'grip', 0, 'front'], R: [.02, .72, 'grip', 0, 'front'] }]], front: decke({ k: lift }) });
    k.actor('du5', { at: 'du', dx: 40, s: 1.05, yaw: .55, legs: 'stand', lean: [[0, 0], [b, 0], [b + .12, -10, 'out'], [b + .5, 6]], emo: [[0, 'curious'], [b + .15, 'surprised']], arms: [[0, 'behind'], [b + .15, HUCH]], look: [[0, .8, -.4], [b, .8, -.4], [b + .2, 1, .6]] });
    k.sfx('whoosh', b - .05, .6); k.sfx('pop', b + .15, .7);
  });
  // 2 "verloren": DU nimmt das woertlich -> Suchplakat
  S([1, 'Das'], 'opazimmer_a', { blur: 6 }, k => {
    const v = k.w('neunzehn') - .1; k.cam([[0, 960, 560, 1.18], [v, 960, 560, 1.24], [k.d, 975, 545, 1.32]]);
    k.actor('du5', { at: [690, 1270, 760], yaw: .3, emo: [[0, 'curious'], [k.w('verloren'), 'shocked']], arms: [[0, 'think'], [k.w('verloren'), HUCH]], look: [[0, .2, -.5], [v, .2, -.5], [v + .2, .9, -.5]] });
    k.bubble('', { at: [1330, 420], to: [945, 640], think: 1, w: 430, h: 500, t0: v - .15, draw: (c, w, h, t) => { c.save(); c.rotate(-.05); c.scale(1.18, 1.18); shape(c, rr(-120, -178, 240, 350, 8), '#ffe9b8', { lw: 8, shW: 14 }); c.font = '54px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#e2263c'); c.fillText('VERMISST', 0, -122, 214); c.save(); c.translate(-8, 92); c.scale(.72, .72); c.rotate(Math.sin(t * 6) * .06); tube(c, [-86, -214], [92, -196], [10, -72], 74, '#6b5a4b'); shape(c, ell(-92, -214, 20, 42, .1), '#8a7663', { lw: 8, sh: false }); tube(c, [16, -84], [0, -62], [-8, -30], 46, '#ffffff'); for (const q of [0, 1]) line(c, [[-12 - q * 8, -58 + q * 24], [32 - q * 8, -52 + q * 24]], 11, '#e2263c'); shape(c, smooth([[-44, 22], [-42, -26], [18, -28], [58, -10], [104, 0], [110, 24]]), '#7a4a2b', { shW: 14 }); line(c, [[-42, 20], [108, 22]], 10, '#4a2f22'); c.restore(); c.font = '27px Lilita'; c.fillStyle = col(INK); c.fillText('1 BEIN (LINKS)', 0, 146, 210); c.restore(); } });
    k.sfx('pop', v - .15); k.sfx('paper', v, .5); k.sfx('gasp', k.w('verloren'), .5);
  });
  // 3 "Wo denn?" – DU schaut unter die Decke
  S(2, 'opazimmer_a', { blur: 2 }, k => {
    k.cam([[0, 1040, 650, 1.52], [k.d, 1040, 650, 1.6]]);
    k.actor('opa', { at: 'opa', emo: 'deadpan', look: [-.9, .7], tilt: -5, arms: 'armrest', front: decke({ l: k.kf([[0, .2], [.12, 1.15, 'back']]) }) });
    k.actor('du5', { at: 'opa', dx: -318, dy: 40, s: 1.12, yaw: .45, legs: 'crouch', lean: 16, emo: 'curious', look: [.7, .1], arms: { L: [.2, .9, 'open'], R: [1.05, .02, 'grip', 0, 'front'] } });
    k.sfx('swish', 0, .7);
  });
  // 4 Opa trocken, hinten wuehlt DU den Sessel durch
  S([3, 'wüsste'], 'opazimmer_a', k => {
    const f = k.w('wieder') + .1; k.cam([[0, 1190, 600, 1.42], [f, 1190, 600, 1.5], [f + .3, 1285, 610, 1.6], [k.d, 1295, 610, 1.64]]);
    const wurf = (t0, prop, x1, sp) => { const u = k.t - t0; if (u < 0 || u > .95) return; const x0 = x1 > 1560 ? 1640 : 1480; k.prop(prop, { at: [x0 + (x1 - x0) * u / .9, 770 - 1000 * u + 1250 * u * u, 333], rot: u * sp, s: 1.15 }); };
    const such = k.t < f; wurf(.02, 'opa_kissen', 1290, -400); wurf(.32, 'opa_buch', 1800, 500); wurf(.62, 'opa_kissen', 1300, 380); wurf(.86, 'opa_buch', 1810, -520);
    [.02, .32, .62, .86].forEach((t, i) => { k.sfx('swish', t, .5); k.sfx('thud', t + .85, .35); });
    k.actor('du5', { at: 'sessel', dx: -66, dy: 60, s: 1.2, back: [[0, true], [f - .1, false]], lean: [[0, 14], [.2, -12], [.4, 14], [.55, -12], [.8, 14], [1, -12], [f - .1, 0]], arms: [[0, { L: [.8, -.5, 'open'], R: [.6, .3, 'fist'] }], [.25, { L: [.6, .3, 'fist'], R: [.8, -.5, 'open'] }], [.55, { L: [.8, -.5, 'open'], R: [.6, .2, 'fist'] }], [.82, { L: [.6, .3, 'fist'], R: [.8, -.5, 'open'] }], [f - .1, { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.95, -.62, 'grip', 0, 'front'] }]], emo: such ? 'determined' : 'star', hold: such ? null : { R: { p: 'opa_schuh', y: -46, x: 42, s: 1.5, rot: -8 } }, look: [-.4, 0] });
    k.actor('opa', { at: 'mitte', dx: -110, dy: 60, s: 1.12, yaw: .1, emo: [[0, 'deadpan'], [k.w('ja'), 'smug'], [f + .15, 'deadpan']], look: [[0, 0, 0], [f + .1, 0, 0], [f + .3, 1, -.1]], arms: [[0, 'armrest'], [.05, { L: [.72, .3, 'palm'], R: [.3, .7, 'relax', 0, 'front'] }], [k.w('ja') + .2, 'armrest']], front: decke({}) });
    k.sfx('ding', f, .7);
  });
  // 5 Fotos: Opa sitzt. Immer.
  S(4, 'opazimmer_a', { blur: 7 }, k => {
    const a2 = k.w('Rollstuhl') + .28, a3 = k.w('Immer'); k.cam([[0, 440, 545, 1.86], [a2 - .16, 446, 545, 1.9], [a2 + .06, 960, 545, 1.88], [a3 - .2, 966, 545, 1.92], [a3 + .02, 1470, 545, 1.86], [k.d, 1474, 545, 2.0]]);
    const c = k.ctx, foto = (x, w, h, rot, rahmen, paint) => { c.save(); c.translate(x, 545); c.rotate(rot * Math.PI / 180); c.translate(-x, -545); k.R.shape(c, rr(x - w / 2 - 34, 545 - h / 2 - 34, w + 68, h + 68, 14), rahmen, { shW: 24 }); c.save(); c.beginPath(); c.rect(x - w / 2, 545 - h / 2, w, h); c.clip(); paint(x - w / 2, 545 - h / 2, w, h); c.restore(); c.beginPath(); c.rect(x - w / 2, 545 - h / 2, w, h); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.globalAlpha = .28; c.fillStyle = '#ffffff'; c.beginPath(); poly([[x - w * .42, 545 - h / 2 + 4], [x - w * .28, 545 - h / 2 + 4], [x - w * .47, 545 + h * .1], [x - w * .49, 545 - h * .1]])(c); c.fill(); c.restore(); };
    foto(440, 430, 440, -1.5, '#d9a441', (x, y, w, h) => { // Hochzeit
      c.fillStyle = '#ffd9d2'; c.fillRect(x, y, w, h); c.fillStyle = '#a7cf8e'; c.fillRect(x, y + h * .78, w, h); shape(c, q => { q.moveTo(x + 40, y + h); q.lineTo(x + 40, y + 190); q.bezierCurveTo(x + 40, y - 40, x + w - 40, y - 40, x + w - 40, y + 190); q.lineTo(x + w - 40, y + h); q.lineTo(x + w - 66, y + h); q.lineTo(x + w - 66, y + 190); q.bezierCurveTo(x + w - 70, y, x + 70, y, x + 66, y + 190); q.lineTo(x + 66, y + h); q.closePath(); }, '#ffffff', { lw: 6, shW: 8 }); for (let i = 0; i < 15; i++) { const u = i / 14, a = Math.PI * (1 - u); shape(c, ell(x + w / 2 + Math.cos(a) * 163, y + 176 - Math.sin(a) * 146, 17), ['#ff8fb1', '#ffffff', '#ffd23e'][i % 3], { lw: 5, sh: false }); }
      k.actor('m1', { at: [x + 292, y + h - 16, 190], shadow: false, sp: { build: 'woman', hair: 'long', hairC: '#c9702b', hat: undefined, glasses: undefined, outfit: 'dress', pattern: undefined, top: '#ffffff', shoes: '#ffffff', skin: '#f6d2b8', nose: 'knopf', stache: undefined, wrinkles: 0, bags: 0, freckles: 1 }, yaw: -.3, emo: 'joy', tilt: -8, arms: { L: [.5, .5, 'open'], R: [-.3, .5, 'grip', 0, 'front'] }, hold: { R: 'heart' }, overHead: q => { for (const [a, b] of [[-70, -118], [-24, -140], [24, -140], [70, -118]]) shape(q, ell(a, b, 24), '#ffffff', { lw: 6, sh: false }); } });
      k.actor('opa', { at: [x + 146, y + h - 12, 196], shadow: false, sp: { ...JUNG, outfit: 'suit', top: '#3a3f78', tie: '#e8334f', pants: '#3a3f78' }, emo: 'deadpan', yaw: .1 }); k.fx('burst', { x: x + w / 2, y: y + 60, t0: .05, n: 26, v: 260, g: 420, r: 6, dur: 1.4 }); });
    foto(960, 430, 440, 1.5, '#4a9fb5', (x, y, w, h) => { // Strand
      c.fillStyle = '#8fdcf5'; c.fillRect(x, y, w, h); shape(c, ell(x + 352, y + 70, 44), '#ffd23e', { lw: 6, sh: false }); c.fillStyle = '#2f9fc9'; c.fillRect(x, y + 205, w, 90); for (let i = 0; i < 6; i++) line(c, [[x + 20 + i * 76, y + 232 + (i % 2) * 26], [x + 54 + i * 76, y + 226 + (i % 2) * 26], [x + 74 + i * 76, y + 232 + (i % 2) * 26]], 6, '#ffffff'); c.fillStyle = '#f6dc9b'; c.fillRect(x, y + 290, w, h);
      line(c, [[x + 60, y + 320], [x + 84, y + 170], [x + 60, y + 60]], 34); line(c, [[x + 60, y + 320], [x + 84, y + 170], [x + 60, y + 60]], 18, '#b98046'); for (const [a, b] of [[-70, 20], [-40, -36], [36, -40], [96, 0], [84, 56]]) shape(c, smooth([[x + 60, y + 60], [x + 60 + a * .6, y + 40 + b * .8], [x + 60 + a, y + 66 + b], [x + 60 + a * .5, y + 70 + b * .7]]), '#4fae5a', { lw: 6, shW: 6 });
      k.actor('opa', { at: [x + 228, y + h + 26, 206], shadow: false, sp: { ...JUNG, outfit: 'tshirt', short: 1, pattern: 'stripes', top: '#ff8a5a', top2: '#ffffff', shorts: 1, pants: '#ffd23e', glasses: 'sun', hat: 'straw', hatC: '#efcf86' }, emo: 'deadpan', arms: { L: [.3, .7, 'relax', 0, 'front'], R: [-.1, .3, 'grip', 0, 'front'] }, hold: { R: { p: 'icecream', y: -34, s: .9 } } });
      shape(c, smooth([[x - 20, y + h + 20], [x + 40, y + h - 62], [x + 190, y + h - 44], [x + 300, y + h - 56], [x + w + 30, y + h - 40], [x + w + 30, y + h + 30]]), '#f6dc9b', { lw: 6, shW: 8 }); });
    foto(1480, 430, 440, -1, '#a8442f', (x, y, w, h) => { // Gipfel
      c.fillStyle = '#6fb6ee'; c.fillRect(x, y, w, h); for (const [a, b, r] of [[60, 250, 1], [380, 210, .8], [330, 90, .5]]) for (const [u, v, q] of [[-34, 6, 26], [0, -8, 36], [36, 6, 26]]) { c.beginPath(); c.arc(x + a + u * r, y + b + v * r, q * r, 0, 7); c.fillStyle = '#ffffff'; c.fill(); }
      shape(c, poly([[x - 60, y + h + 40], [x + 40, y + 330], [x + 90, y + 372], [x + 176, y + 316], [x + 262, y + 316], [x + 330, y + 390], [x + 380, y + 340], [x + w + 70, y + h + 40]]), '#7d8bb0', { shW: 30 }); shape(c, poly([[x + 176, y + 316], [x + 262, y + 316], [x + 306, y + 364], [x + 262, y + 356], [x + 226, y + 386], [x + 196, y + 354], [x + 134, y + 364]]), '#ffffff', { lw: 7, shW: 8 });
      k.actor('opa', { at: [x + 218, y + 322, 178], shadow: false, sp: { ...JUNG, stache: 'big', hat: 'beanie', hatC: '#e8453c', outfit: 'cardigan', top: '#e2557a' }, emo: [[0, 'deadpan'], [a3 + .55, 'smug']], arms: { L: [.3, .7, 'relax', 0, 'front'], R: [.62, -.1, 'grip', 0, 'front'] }, hold: { R: { p: 'opa_fahne', s: .95, y: -10 } } });
      k.prop('pigeon', { at: [x + 62, y + 300, 250], s: .8 }); for (let i = 0; i < 24; i++) { c.beginPath(); c.arc(x + (rnd(i) * 460 - k.t * 90 + 900) % 460, y + (rnd(i + 9) * 470 + k.t * 60) % 470, 4, 0, 7); c.fillStyle = '#ffffff'; c.fill(); } });
    k.sfx('shutter', .05, .7); k.sfx('whoosh', a2 - .12, .5); k.sfx('shutter', a2 + .06, .7); k.sfx('whoosh', a3 - .16, .6); k.sfx('shutter', a3 + .02, .8); k.sfx('wind', a3, .4); k.flash(.03, .2, '#ffffff', .6); k.flash(a2 + .05, .2, '#ffffff', .6); k.flash(a3 + .02, .2, '#ffffff', .7);
  });
  // 6 Schrank: Prothese in Folie, zwei Kruecken
  const schrank = (k, o = {}) => {
    const fall = o.fall || 0;
    k.prop('crutch', { at: 'kruecken', dx: 62, dy: -430, s: 1.04, rot: 2 }); k.prop('crutch', { at: 'kruecken2', dx: 38, dy: -430, s: 1.04, rot: 4 + fall });
    k.prop('opa_prothese', { at: 'prothese', dx: -112, dy: -24, s: 1.02, folie: 1, tag: 1, glanz: o.glanz || 0, quetsch: o.quetsch || 0, rot: o.rot || 0 });
  };
  S([4, 'Im', 3], 'opazimmer_b', k => {
    const p = k.w('Prothese'), f = k.w('Folie') - .05; k.cam([[0, 900, 600, 1.1], [p - .2, 950, 620, 1.18], [p + .3, 960, 640, 1.36], [k.d, 970, 645, 1.44]]);
    schrank(k, { glanz: k.kf([[0, 0], [p + .1, 0], [p + .9, 1, 'lin']]), quetsch: k.kf([[0, 0], [f, 0], [f + .1, 1, 'out'], [f + .3, 0], [f + .42, 1, 'out'], [f + .6, 0]]), rot: k.kf([[0, 0], [f, 0], [f + .1, 3], [f + .3, 0], [f + .42, 3], [f + .6, 0]]) });
    k.actor('du5', { at: 'davor', dx: k.kf([[0, -760], [.45, -440, 'out'], [k.d, -420]]), dy: -190, s: .86, yaw: .5, lean: [[0, -8], [.45, 6], [.7, 0], [f - .1, 0], [f + .05, 8]], emo: [[0, 'curious'], [p + .1, 'star'], [f + .15, 'curious']], look: [.9, -.1], arms: [[0, 'down'], [p, { L: [.2, .8, 'relax'], R: [.7, -.1, 'open'] }], [f - .12, { L: [.2, .8, 'relax'], R: [1.05, -.1, 'point', 0, 'front'] }]] });
    k.sfx('creak', .05, .6); k.sfx('ding', p + .1, .5); k.sfx('paper', f, .8); k.sfx('paper', f + .4, .7);
  });
  // 7 "Die drueckt."
  S(5, 'opazimmer_a', { blur: 5 }, k => {
    k.cam([[0, 960, 520, 1.3], [k.d, 960, 515, 1.36]]);
    k.actor('opa', { at: [960, 1270, 660], yaw: -.15, emo: 'deadpan', hold: TASSE, arms: HALT, look: [-.5, .1], front: decke({}) });
  });
  // 8 Zwei Kruecken
  S(6, 'opazimmer_b', k => {
    const z = k.w('zwei') - .05; k.cam([[0, 960, 640, 1.34], [z, 1050, 610, 1.4], [k.d, 1065, 605, 1.46]]);
    schrank(k, { fall: k.kf([[0, 0], [z + .1, 0], [z + .4, -5, 'in'], [z + .55, -3.4], [z + .7, -4.4]]) }); k.sfx('swish', 0, .5); k.sfx('tock', z + .4, .8); k.sfx('tock', z + .7, .4);
    k.actor('du5', { at: 'davor', dx: -400, dy: -190, s: .86, yaw: .5, emo: [[0, 'curious'], [z + .45, 'surprised']], look: [1, -.2], arms: [[0, 'down'], [z, { L: [.2, .8, 'relax'], R: [1.05, -.34, 'point', 0, 'front'] }]] });
  });
  // 9 "Die benutzt er auch nicht, sagt er."
  S([6, 'Die'], 'opazimmer_a', k => {
    const n = k.w('nicht'), s = k.w('sagt'); k.cam([[0, 1030, 640, 1.42], [s - .1, 1040, 640, 1.48], [s + .35, 1075, 615, 1.58], [k.d, 1085, 612, 1.64]]);
    k.actor('du5', { at: 'du', dx: -20, s: 1.12, yaw: .5, emo: [[0, 'happy'], [n + .15, 'confused']], look: [.9, -.3], lean: [[0, -6], [.35, 4, 'back'], [n, 4], [n + .3, -3]], arms: [[0, { L: [.3, .8, 'relax'], R: [.85, -.55, 'grip', 0, 'front'] }], [n + .2, { L: [.3, .8, 'relax'], R: [.88, -.3, 'grip', 0, 'front'] }]], hold: { R: { p: 'crutch', worn: 1, y: k.kf([[0, -70], [.3, 4, 'in'], [n, 4], [n + .3, -20]]), rot: 3, s: .92 } } });
    k.actor('opa', { at: 'opa', dx: 50, yaw: [[0, -.2], [.5, -.2], [n - .1, .28], [n + .15, -.28], [n + .4, .28], [s, .1]], emo: [[0, 'deadpan'], [s + .1, 'awkward'], [s + .75, 'smug']], hold: TASSE, look: [[0, -.8, 0], [s, -.8, 0], [s + .25, .9, -.5]], arms: [[0, HALT], [k.w('auch') - .1, { R: HALT.R, L: [.7, -.1, 'palm'] }], [s, HALT]], front: decke({}) });
    k.sfx('tock', .3, .8); k.sfx('swish', n - .1, .4); k.sfx('swish', n + .15, .4); k.sfx('sip', s + .7, .5);
  });
  // 10 Alle warten, ob er aufsteht. Er rueckt nur das Kissen zurecht.
  S([6, 'Keiner'], 'opazimmer_a', k => {
    const o = k.w('Opa') - .15, z = k.w('stehen') + .02; k.cam([[0, 965, 570, 1.12], [o, 965, 570, 1.16], [z, 960, 572, 1.21], [k.d, 960, 574, 1.23]]);
    const LN = d => [[0, 0], [o, 0], [z - .1, d * 8, 'out'], [z + .05, d * 8], [z + .3, -d * 4, 'back'], [k.d, 0]], EM = [[0, 'neutral'], [o, 'curious'], [o + .25, 'star'], [z + .08, 'awkward']];
    const nein = f => k.t < o ? Math.sin(k.t * 13 + f) * .45 : null;
    k.actor('papa', { at: 'du', dx: -185, dy: -60, yaw: nein(0) === null ? .5 : nein(0), lean: LN(1), emo: EM, arms: [[0, 'down'], [o, { L: [-.3, .3, 'fist', 0, 'front'], R: [-.3, .3, 'fist', 0, 'front'] }], [z + .1, 'down']], look: [[0, 0, 0], [o, .8, .2]] });
    k.actor('mama', { at: 'rechts', dx: -200, dy: -75, yaw: nein(2) === null ? -.5 : nein(2), lean: LN(-1), emo: EM, arms: [[0, 'down'], [o, { L: [-.3, .35, 'fist', 0, 'front'], R: [-.3, .35, 'fist', 0, 'front'] }], [z + .1, 'down']], look: [[0, 0, 0], [o, -.8, .2]] });
    k.actor('opa', { at: 'mitte', dx: -14, dy: k.kf([[0, 0], [o, 0], [z - .12, -64, 'out'], [z, -64], [z + .14, 0, 'in']]), chair: false, seat: 168, shadow: false, yaw: 0, rot: 0, lean: [[0, 0], [o, 0], [o + .2, 5], [z - .1, -3], [z + .15, 0]], squash: [[0, 0], [z + .1, 0], [z + .18, .09], [z + .34, 0]], emo: [[0, 'neutral'], [o, 'strain'], [z + .12, 'calm'], [z + .55, 'deadpan']], arms: [[0, 'armrest'], [o, { L: [.36, .66, 'fist', 0, 'front'], R: [.36, .66, 'fist', 0, 'front'] }], [z + .14, 'armrest']], behind: (c) => { const y = k.kf([[0, 0], [o, 0], [z - .12, 64, 'out'], [z, 64], [z + .14, 0, 'in']]) * 640 / (1.68 * 392); c.save(); c.translate(0, y); P.chairBack(c, 0, 0, {}); shape(c, rr(-92, -204, 184, 34, 16), '#ffc531', { lw: 8, shW: 12 }); c.restore(); }, front: c => { const y = k.kf([[0, 0], [o, 0], [z - .12, 64, 'out'], [z, 64], [z + .14, 0, 'in']]) * 640 / (1.68 * 392); c.save(); c.translate(0, y); P.chairFront(c, 0, 0, {}); c.restore(); } });
    k.actor('du5', { at: 'links', dx: 95, dy: 30, s: 1.08, yaw: nein(4) === null ? .6 : nein(4), lean: LN(1), emo: EM, look: [[0, 0, 0], [o, .8, -.2]], arms: [[0, 'down'], [o, HOCH], [z + .1, 'down']] });
    k.sfx('drum', o, .6); k.sfx('streng', o + .15, .7); k.sfx('plopp', z + .13, .9); k.sfx('aww', z + .3, .7);
  });
  // 11 Geburtstag: Torte, fuenf Kerzen
  S(7, 'garten_a', k => {
    const g = k.w('Geburtstag'); k.trans('whip', .25); k.mood('froehlich'); k.cam([[0, 960, 600, 1.12], [k.d, 960, 635, 1.22]]);
    k.actor('kiga2', { at: 'mitte', dx: -330, yaw: .3, sp: { hat: 'party', hatC: '#4db4ff' }, emo: 'joy', arms: HOCH, s: 1.35, dy: [[0, 0], [.2, -34, 'out'], [.4, 0, 'in'], [.6, -34, 'out'], [.8, 0, 'in'], [1, -34, 'out'], [1.2, 0, 'in']] });
    k.actor('kiga1', { at: 'mitte', dx: 330, yaw: -.3, sp: { hat: 'party', hatC: '#7ee08a' }, emo: 'laugh', arms: HOCH, s: 1.35, dy: [[0, -20], [.12, 0, 'in'], [.32, -34, 'out'], [.52, 0, 'in'], [.72, -34, 'out'], [.92, 0, 'in'], [1.12, -30, 'out'], [1.3, 0, 'in']] });
    k.actor('du5', { at: 'vorne', dy: -50, s: 1.42, sp: { hat: 'party', hatC: '#ff5d73' }, emo: [[0, 'star'], [g - .1, 'surprised']], squash: [[0, 0], [g - .1, .06], [g + .3, 0]], arms: [[0, HOCH], [g - .2, HUCH]], lean: [[0, 0], [g - .3, -5], [g, 5, 'back']] });
    k.prop('table', { at: 'vorne', dy: 125, w: 560, hh: 190, s: 1.1, cloth: '#fff1d6' }); k.prop('cake', { at: 'vorne', dy: -34, s: 1.2, candles: 5 }); k.fx('burst', { x: 960, y: 500, t0: .1, n: 46, up: 1, v: 900 }); k.sfx('applause', 0, .5); k.sfx('tada', .15, .6);
  });
  const PARTY = { hat: 'party', hatC: '#c58bff' };
  // 12 Frau Becker beugt sich runter
  S([7, 'beugt'], 'garten_a', k => {
    const b = k.w('Nachbarin') - .1, r = k.w('runter'); k.cam([[0, 1010, 620, 1.4], [b, 1010, 620, 1.46], [k.d, 1000, 640, 1.7]]);
    k.actor('opa', { at: 'mitte', dx: -110, s: 1.12, sp: PARTY, yaw: .12, emo: [[0, 'deadpan'], [r, 'awkward']], look: [[0, .3, 0], [b, .9, -.5]], lean: [[0, 0], [b, 0], [r + .1, -8]], arms: 'armrest', front: decke({}), tilt: [[0, 0], [b, 0], [r + .1, -6]] });
    k.actor('becker', { at: [[0, [1560, 985, 285]], [b, [1190, 985, 285], 'out']], legs: [[0, 'walk'], [b - .05, 'stand']], freq: 2.4, yaw: -.5, emo: 'joy', lean: [[0, 0], [b, 2], [r + .1, -36, 'back']], arms: [[0, 'wave'], [b, { L: [.35, .55, 'open', 0, 'front'], R: [.1, .8, 'relax'] }]], look: [-.8, .3] });
    k.fx('confetti', { n: 24 }); k.sfx('squeak', b, .4); k.sfx('creak', r - .1, .7);
  });
  // 13 "Uropa!"
  S(8, 'garten_a', { blur: 4 }, k => {
    const u = k.w('Uropa'); k.cam([[0, 960, 490, 1.03], [u - .1, 960, 485, 1.09], [k.d, 950, 470, 1.17]]);
    k.actor('opa', { at: [650, 1260, 600], sp: PARTY, yaw: .1, emo: [[0, 'awkward'], [u, 'deadpan']], look: [[0, .9, -.3], [u + .2, .9, -.3], [u + .4, 0, 0]], arms: 'armrest', tilt: [[0, -7], [u, -7], [u + .1, -14], [u + .2, -4], [u + .32, -13], [u + .45, -5]], front: decke({}) });
    k.actor('becker', { at: [1345, 1300, 610], yaw: -.45, lean: [[0, -12], [k.w('bestimmt'), -16], [u, -22]], emo: [[0, 'happy'], [k.w('bestimmt'), 'joy']], tilt: [[0, 0], [.4, -5], [.9, 4], [1.4, -4], [u, 6]], arms: [[0, { L: [.4, .3, 'open', 0, 'front'], R: [-.3, .4, 'open', 0, 'front'] }], [u - .15, { L: [1.05, -.52, 'open', 0, 'front'], R: [-.3, .4, 'open', 0, 'front'] }]], look: [-.8, .2] });
    k.sfx('boing', u + .1, .5); k.sfx('pop', u + .32, .4);
  });
  // 14 "Ich bin sechsundfuenfzig." – Kerze geht aus
  S(9, 'garten_a', { blur: 7 }, k => {
    const e = k.we('sechsundfünfzig') - .05; k.cam([[0, 975, 490, 1.2], [e, 975, 474, 1.3], [k.d, 975, 472, 1.32]]); k.mood('keine');
    const r = k.actor('opa', { at: [940, 1250, 560], sp: PARTY, yaw: 0, emo: 'deadpan', noblink: k.t > e - .3, arms: { L: [.3, .7, 'relax', 0, 'front'], R: [.62, .22, 'grip', 0, 'front'] }, hold: { R: { p: 'opa_muffin', y: -22, s: 1.1, f: k.kf([[0, 1], [e, 1], [e + .06, 1.25], [e + .22, 0, 'in']]), wind: k.kf([[0, 0], [e, 0], [e + .2, .7]]) } }, front: decke({}) });
    if (k.t > e + .18) k.prop('opa_rauch', { at: [r.handR[0] + 18, r.handR[1] - 270, 600], u: k.t - e - .18 });
    k.sfx('hiss', e + .05, .8);
  });
  // 15 Sie lacht.
  S(10, 'garten_a', { blur: 5 }, k => {
    k.cam([[0, 990, 500, 1.3], [k.d, 990, 490, 1.4]]);
    k.actor('becker', { at: [960, 1290, 650], yaw: [[0, -.3], [.5, .2], [1, -.2]], lean: [[0, 0], [.18, 9], [.36, -2], [.54, 10], [.72, 0], [.9, 9], [1.1, 0]], dy: [[0, 0], [.18, -16], [.36, 0], [.54, -16], [.72, 0], [.9, -16], [1.1, 0]], emo: 'laugh', arms: [[0, { L: [-.2, .6, 'open', 0, 'front'], R: [.6, .5, 'open'] }], [.35, { L: [-.2, .6, 'open', 0, 'front'], R: [.7, -.3, 'open'] }], [.75, { L: [-.2, .6, 'open', 0, 'front'], R: [.6, .5, 'open'] }]] }); k.sfx('laugh', .1, .9); k.fx('confetti', { n: 30 });
  });
  // 16 Opa nicht.
  S([10, 'Opa'], 'garten_a', { blur: 7 }, k => {
    k.cam([[0, 975, 460, 1.36], [k.d, 975, 460, 1.38]]);
    const r = k.actor('opa', { at: [940, 1250, 560], sp: PARTY, yaw: 0, emo: 'deadpan', noidle: 1, noblink: 1, arms: { L: [.3, .7, 'relax', 0, 'front'], R: [.62, .22, 'grip', 0, 'front'] }, hold: { R: { p: 'opa_muffin', y: -22, s: 1.1, f: 0 } }, front: decke({}) });
    const yn = r.head[1] + 30, y = k.kf([[0, 60], [.62, yn, 'lin']]), x = r.head[0] + (k.t < .62 ? Math.sin((.62 - k.t) * 8) * 90 : 0); k.draw(c => { c.translate(x, y); c.rotate(k.t < .62 ? k.t * 6 : .3); shape(c, rr(-26, -14, 52, 28, 4), '#ff5d73', { lw: 7, sh: false }); }); k.sfx('tick', .62, .6);
  });
};
