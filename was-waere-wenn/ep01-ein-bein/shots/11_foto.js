// Kapitel 10 – Foto, Aerztin, Rechnen, Spiegel
const CAST = require('../cast.js');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, drawChar, HAIR, hand }) => {
  const LANG = { dims: { leg: 214, th: 196 }, h: 1.87 }; // DU auf dem Foto: ein Kopf groesser als Jule
  const JUBEL = { L: [.95, -.5, 'open'], R: [.95, -.5, 'open'], wob: .14, wf: 9 }; // Arme hoch, Gesicht frei (Kinderfiguren)
  const barthaare = c => { for (const [x, l, a] of [[-14, 25, -5], [3, 32, 2], [19, 23, 7]]) line(c, [[x, 128], [x + a * .4, 128 + l * .6], [x + a, 128 + l]], 6, '#4a2a18'); };
  // ---------- eigene Requisiten ----------
  P.reg('foto_roentgen', (c, o) => { // Ursprung Mitte, 300 x 380
    shape(c, rr(-150, -190, 300, 380, 14), '#122a55', { lw: 9, shW: 20 }); c.save(); c.beginPath(); rr(-146, -186, 292, 372, 12)(c); c.clip();
    const g = c.createRadialGradient(0, 10, 10, 0, 10, 200); g.addColorStop(0, col('rgba(120,190,255,.6)')); g.addColorStop(1, col('rgba(60,110,200,0)')); c.fillStyle = g; c.fillRect(-150, -190, 300, 380);
    const F = [[-62, 26, -96, -52, -112, -86], [-34, 2, -52, -84, -60, -146], [-4, -4, -6, -96, -6, -164], [26, 2, 40, -82, 48, -142], [54, 34, 80, -28, 96, -88]];
    const fl = 'rgba(130,190,240,.34)', b = '#f2fbff';
    line(c, [[0, 190], [0, 90]], 82, fl); line(c, [[-6, 74], [2, 66]], 128, fl); F.forEach(f => line(c, [[f[0], f[1] + 20], [f[4], f[5]]], 40, fl)); line(c, [[46, 96], [104, 44]], 40, fl);
    const bone = (p, q, w) => { const a = Math.atan2(q[1] - p[1], q[0] - p[0]), L = Math.hypot(q[0] - p[0], q[1] - p[1]); c.save(); c.translate(p[0], p[1]); c.rotate(a); c.fillStyle = col(b); c.beginPath(); c.roundRect(w * .3, -w * .32, L - w * .6, w * .64, w * .3); c.fill(); for (const x of [w * .42, L - w * .42]) for (const s of [-1, 1]) { c.beginPath(); c.arc(x, s * w * .24, w * .4, 0, 7); c.fill(); } c.restore(); };
    F.forEach((f, i) => { const P0 = [f[0], f[1] + 26], P1 = [f[2] * .72 + f[0] * .28, f[3] * .3 + f[1] * .7], P2 = [f[2], f[3]], P3 = [(f[2] + f[4]) / 2 + (f[4] - f[2]) * .08, (f[3] + f[5]) / 2], P4 = [f[4], f[5]]; const base = [f[0] * .78, 74]; bone(base, P0, 17); bone(P0, [(f[0] + f[2]) / 2, (f[1] + 26 + f[3]) / 2], 16); bone([(f[0] + f[2]) / 2, (f[1] + 26 + f[3]) / 2], P3, 14); bone(P3, P4, 12); });
    bone([40, 98], [76, 68], 16); bone([76, 68], [106, 42], 13);
    for (const [x, y, r] of [[-34, 92, 11], [-12, 88, 11], [11, 90, 12], [32, 100, 10], [-24, 112, 11], [0, 110, 12], [22, 118, 10]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col(b); c.fill(); }
    bone([-18, 128], [-20, 210], 20); bone([14, 130], [16, 210], 24); c.restore();
    c.font = '34px Lilita'; c.textAlign = 'left'; c.fillStyle = col('#cfe9ff'); c.fillText('R', -132, -148);
    if (o.label) { c.save(); c.translate(o.lx || 78, o.ly || -120); const s = o.lk === undefined ? 1 : o.lk; c.scale(s, s); c.rotate(-.1); shape(c, rr(-62, -46, 124, 92, 14), '#ffd23e', { lw: 9, shW: 14 }); c.font = '82px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#e2263c'); c.fillText(o.label, 0, 29); c.restore(); }
  });
  P.reg('foto_akte', (c, o) => { // aufgeschlagene Akte mit Geburtsurkunde
    shape(c, poly([[-4, -120], [-176, -136], [-176, 108], [-4, 124]]), '#ef9f3a', { shW: 24 }); shape(c, poly([[4, -120], [176, -136], [176, 108], [4, 124]]), '#f6b04c', { shW: 24 });
    shape(c, poly([[-18, -102], [-160, -114], [-160, 90], [-18, 104]]), '#fffaf0', { lw: 7, shW: 12 }); shape(c, poly([[18, -102], [160, -114], [160, 90], [18, 104]]), '#fffaf0', { lw: 7, shW: 12 });
    for (let i = 0; i < 6; i++) line(c, [[-146, -84 + i * 28], [-40 - (i % 3) * 14, -76 + i * 28]], 6, '#b9b0d0');
    c.save(); c.translate(90, -66); c.rotate(-.08); c.font = '27px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#7a5fc0'); c.fillText('GEBURT', 0, 0); c.restore();
    c.save(); c.translate(90, 14); c.rotate(-.08); const k = o.lk === undefined ? 1 : o.lk; c.scale(k, k); c.font = '92px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#2f8f4a'); c.fillText('14', 0, 30); c.restore(); });
  const mini = (c, n, x, y, s, st, sp) => { const q = { ...CAST[n], ...(sp || {}) }; c.save(); c.translate(x, y); c.scale(s, s); drawChar(c, q, { noidle: true, noblink: true, ...st }, 0); c.restore(); };
  P.reg('foto_bild', (c) => { // kleiner Bilderrahmen
    shape(c, rr(-140, -116, 280, 232, 10), '#c98a3a', { shW: 24 }); c.save(); c.beginPath(); rr(-114, -90, 228, 180, 4)(c); c.clip(); c.fillStyle = col('#4f9f47'); c.fillRect(-120, -100, 240, 200); for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(-112 + rnd(i) * 224, -86 + rnd(i + 40) * 140, 6, 0, 7); c.fillStyle = col(i % 3 ? '#ff9ec2' : '#fff'); c.fill(); }
    mini(c, 'du14', -42, 214, .42, { emo: 'tired', overHead: barthaare }, LANG); mini(c, 'jule14', 58, 222, .39, { emo: 'laugh' }); c.restore(); c.beginPath(); rr(-114, -90, 228, 180, 4)(c); c.strokeStyle = col(INK); c.lineWidth = 7; c.stroke(); });
  P.reg('foto_blatt', (c, o) => { shape(c, rr(-46, -54, 92, 108, 8), '#ffffff', { lw: 8, shW: 14 }); shape(c, rr(-46, -54, 92, 30, 6), '#e8453c', { lw: 7, sh: false }); c.font = '54px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText(o.n === undefined ? '1' : o.n, 0, 38); });
  P.reg('foto_socke', (c, o) => { const k = o.color || '#ff6f91'; shape(c, smooth([[-28, -90], [28, -90], [30, 6], [84, 34], [88, 70], [40, 82], [-22, 62], [-32, 20]]), k, { shW: 24 }); for (const y of [-58, -30, -2]) line(c, [[-26, y], [27, y]], 12, '#ffe08a'); shape(c, rr(-34, -106, 68, 28, 10), '#ffffff', { lw: 8, shW: 8 }); });
  P.reg('foto_mathe', (c) => { shape(c, rr(-92, -120, 184, 240, 14), '#3f7fd1', { shW: 30 }); shape(c, rr(-92, -120, 34, 240, 12), '#2f5aa8', { lw: 8, sh: false }); shape(c, rr(-44, -88, 122, 54, 8), '#fff6e0', { lw: 7, sh: false }); c.font = '38px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText('MATHE', 17, -47); c.font = '82px Lilita'; c.fillStyle = col('#ffd23e'); c.fillText('√x²', 16, 58); });
  P.reg('foto_gurken', (c) => { shape(c, rr(-70, -80, 140, 176, 26), '#d9f2c4', { shW: 26 }); for (const [x, y, a] of [[-34, 20, .1], [0, 8, -.12], [34, 24, .08], [-14, -28, .2]]) { c.save(); c.translate(x, y); c.rotate(a); shape(c, rr(-15, -44, 30, 96, 15), '#6fa83a', { lw: 6, shW: 10 }); for (const q of [-20, 6, 28]) { c.beginPath(); c.arc(-4, q, 3.5, 0, 7); c.fillStyle = col('#4c7a28'); c.fill(); } c.restore(); } shape(c, rr(-76, -114, 152, 40, 10), '#e8453c', { lw: 8, shW: 12 }); shape(c, rr(-56, 34, 112, 42, 6), '#fffaf0', { lw: 6, sh: false }); c.font = '29px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#3f7a2a'); c.fillText('GURKEN', 0, 65); });
  P.reg('foto_torte', (c, o, t) => { // Torte mit Zahlenkerze; o.n Zahl, o.aus 0/1 Kerze aus, o.weg 0..1 aufgegessen
    const w = clamp(o.weg || 0); shape(c, ell(0, 0, 118, 22), '#ffffff', { lw: 9, shW: 10 });
    if (w < 1) { c.save(); c.scale(1, 1 - w); shape(c, rr(-90, -96, 180, 96, 16), o.color || '#ffd08a', { shW: 26 }); shape(c, k => { k.moveTo(-92, -62); k.lineTo(-92, -90); k.quadraticCurveTo(-92, -108, -70, -108); k.lineTo(70, -108); k.quadraticCurveTo(92, -108, 92, -90); k.lineTo(92, -62); for (let i = 5; i >= 0; i--) k.quadraticCurveTo(-92 + (i + .5) * 30.6, i % 2 ? -34 : -50, -92 + i * 30.6, -66); k.closePath(); }, o.guss || '#ff8fb1', { shW: 18 }); c.restore();
      c.save(); c.translate(0, -106 * (1 - w)); c.globalAlpha = 1 - w; c.font = '112px Lilita'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = col(INK); c.strokeText(o.n, 0, -6); c.fillStyle = col('#ffe14d'); c.fillText(o.n, 0, -6); if (!o.aus) { const f = Math.sin(t * 13 + o.n) * 4; shape(c, smooth([[-14, -96], [f, -146], [14, -96], [0, -84]]), '#ffb31a', { lw: 7, sh: false }); c.beginPath(); c.ellipse(0, -100, 6, 12, 0, 0, 7); c.fillStyle = col('#fff6c0'); c.fill(); } c.restore(); }
    else for (let i = 0; i < 7; i++) shape(c, ell(-60 + i * 20, -6 + (i % 3) * 5, 8, 6), '#e0a25a', { lw: 5, sh: false }); });
  // DU und Jule Arm in Arm. p = {x,y,ppm} Fusspunkt von DU
  const paar = (k, p, o = {}) => {
    k.actor('du14', { at: [p.x, p.y, p.ppm], sp: LANG, yaw: .08, emo: o.du || 'tired', look: o.lookD || [0, 0], lean: 3, crouch: o.crouch || 0, tilt: 4, arms: { L: [.24, .95, 'relax'], R: [.98, .02, 'relax', 0, 'back'] }, overHead: barthaare, ...(o.stD || {}) });
    return k.actor('jule14', { at: [p.x + p.ppm * .66, p.y + 4, p.ppm], yaw: -.08, emo: o.ju || 'joy', lean: -4, tilt: -7, arms: o.ja || { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.62, -.42, 'peace', 0, 'front'] }, front: (c, i) => { c.save(); hand(c, 'relax', i.neck[0] + 66, i.neck[1] + 28, 1.1, 1, .95, CAST.du14.skin); shape(c, ell(0, 0, 0), '#000000', { lw: 0, sh: false }); c.restore(); }, ...(o.stJ || {}) });
  };
  const A = (k, n, fb) => (k.plate.anchors && k.plate.anchors[n]) || { x: fb[0], y: fb[1], ppm: fb[2] };

  // 1 Garten: Papa sucht den Winkel
  S(1, 'garten_a', k => {
    const f = k.w('Papa'); k.trans('white', .35); k.mood('froehlich'); k.cam([[0, 960, 600, 1.12], [k.d, 900, 640, 1.34]]);
    k.actor('mama', { at: 'tisch', dx: 215, dy: 12, yaw: -.35, emo: 'happy', arms: 'wave', s: 1.05 });
    k.prop('dog', { at: 'hinten', dx: [[0, -420], [k.d, -40, 'lin']], s: .8, mode: 'run' });
    paar(k, { x: 520, y: 985, ppm: 285 }, { du: 'smile', ju: 'laugh', stJ: { dy: k.kf([[0, 0], [.4, 0], [.55, -26, 'out'], [.7, 0, 'in'], [1.6, 0], [1.75, -24, 'out'], [1.9, 0, 'in']]) }, ja: { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.5, -.86, 'open'] } });
    k.actor('papa', { at: [[0, [1130, 1010, 300]], [f - .2, [1130, 1010, 300]], [f + .4, [1290, 1040, 312]], [k.d, [1290, 1040, 312]]], yaw: -.75, legs: [[0, 'stand'], [f - .2, 'walk'], [f + .4, 'lunge']], freq: 3, crouch: [[f + .3, 0], [f + .6, .55]], lean: [[f + .3, 0], [f + .6, -14]], emo: [[0, 'happy'], [f + .5, 'determined']], arms: [[0, { L: [.9, -.1, 'open'], R: [-.1, .5, 'grip', 0, 'front'] }], [f + .3, { L: [.1, -.05, 'grip', 0, 'front'], R: [-.72, -.1, 'grip', 0, 'front'] }]], hold: { R: { p: 'camera', s: .95, y: -14, under: false } } });
    k.sfx('squeak', f + .5, .4); k.sfx('bark', 1.0, .35); k.sfx('laugh', .5, .35);
  });
  // 2 Durch den Sucher: Kopf passt nicht drauf, Arm in Arm, Blitz
  S([1, 'Du'], 'garten_b', k => {
    const z = k.w('Arm') + .55; k.trans('whip', .18); k.cam([[0, 1060, 800, 1.35], [.38, 1060, 800, 1.35], [.78, 1010, 560, 1.14], [k.d, 1010, 558, 1.16]]); k.flash(z, .5, '#ffffff', 1); k.sfx('tick', .4, .5); k.sfx('tick', z - .3, .8); k.sfx('shutter', z);
    paar(k, { x: 800, y: 1290, ppm: 560 }, { du: k.t > .8 ? 'smile' : 'awkward', ju: 'joy', ja: k.t > .5 ? undefined : { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.86, -.42, 'open'] }, lookD: [0, 0] });
    k.screen(c => { const g = k.t > z - .3 && k.t < z; c.lineCap = 'round'; for (const [x, y, a, b] of [[120, 90, 1, 1], [1800, 90, -1, 1], [120, 990, 1, -1], [1800, 990, -1, -1]]) { c.beginPath(); c.moveTo(x + a * 130, y); c.lineTo(x, y); c.lineTo(x, y + b * 100); c.strokeStyle = 'rgba(42,20,104,.75)'; c.lineWidth = 22; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 11; c.stroke(); }
      c.strokeStyle = g ? '#7dff8a' : 'rgba(255,255,255,.9)'; c.lineWidth = 7; const q = clamp((k.t - .35) / .4), e = EASE.out(q); for (const [x, y] of [[585, 250], [925, 480]]) c.strokeRect(x + (1 - e) * 170, y - (1 - e) * 90, 265, 265); c.fillStyle = '#e8453c'; c.beginPath(); c.arc(200, 160, 16, 0, 7); c.fill(); });
  });
  // 3 Elf Minuten Unterschied: zwei gleich grosse Babys
  S(2, 'arzt_a', { blur: 9, tint: '#ffe6ee' }, k => {
    k.trans('white', .2); k.cam([[0, 960, 640, 1.18], [k.d, 960, 640, 1.3]]); const J = { build: 'baby', h: .75, hair: 'pigtails', outfit: 'tshirt', pattern: 'dots', top: '#ff9ec2', top2: '#ffffff' };
    [[600, 'du1', undefined, '14:02', k.w('Elf'), 'happy'], [1320, 'jule10', J, '14:13', k.w('Minuten') + .12, 'joy']].forEach(([x, n, sp, uhr, t0, e], i) => {
      if (k.t < t0 - .05 && i) return; const y = i ? k.kf([[t0, -300, 'out'], [t0 + .28, 0, 'bounce']]) : 0;
      k.draw(c => { c.translate(0, y); shape(c, rr(x - 250, 560, 500, 330, 46), '#bfe3f2', { shW: 50 }); });
      k.actor(n, { at: [x, 890, 640], dy: y, sp, legs: 'sitfloor', arms: i ? JUBEL : 'lap', emo: e, shadow: false, tilt: i ? 6 : -4 });
      k.draw(c => { c.translate(0, y); shape(c, rr(x - 270, 740, 540, 210, 40), '#ffffff', { shW: 40 }); shape(c, rr(x - 150, 782, 300, 126, 22), i ? '#ffd3e6' : '#c9f0dc', { lw: 8, shW: 14 }); c.font = '96px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText(uhr, x, 880); });
    });
    k.sfx('pop', k.w('Elf')); k.sfx('boing', k.w('Minuten') + .15, .6);
  });
  // 4 Das Foto im Rahmen
  S([2, 'Auf'], 'garten_b', k => {
    const s = k.w('Sorgerecht'); k.trans('white', .25); k.cam([[0, 960, 540, 1.0], [k.w('aus'), 960, 540, 1.06], [s - .15, 940, 500, 1.12], [s + .3, 800, 500, 1.72], [k.d, 795, 505, 1.8]]); k.sfx('thud', .12, .5); k.sfx('streng', s + .3, .7);
    const p = { x: 790, y: 1300, ppm: 545 }; paar(k, p, { du: 'tired', ju: 'laugh', stD: { noidle: true, noblink: true }, stJ: { noidle: true, noblink: true } });
    k.draw(c => { const tapete = () => { c.beginPath(); c.rect(-140, -140, 2200, 1360); rr(330, 130, 1260, 800, 6)(c); }; tapete(); c.fillStyle = col('#f0b86a'); c.fill('evenodd'); c.save(); tapete(); c.clip('evenodd'); for (let i = 0; i < 16; i++) { c.fillStyle = col('rgba(255,240,200,.35)'); c.fillRect(-120 + i * 140, -140, 60, 1360); } c.restore();
      const w = (a, q, kk) => shape(c, z => { rr(330 - a, 130 - a, 1260 + 2 * a, 800 + 2 * a, 16)(z); }, kk, q); c.save(); c.beginPath(); c.rect(-140, -140, 2200, 1360); rr(330, 130, 1260, 800, 6)(c); c.clip('evenodd'); c.shadowColor = 'rgba(60,20,40,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 24; w(78, { shW: 40, lw: 12 }, '#b9743a'); c.shadowColor = 'transparent'; w(46, { shW: 18, lw: 9 }, '#fff6e0'); c.restore(); c.beginPath(); rr(330, 130, 1260, 800, 6)(c); c.strokeStyle = col(INK); c.lineWidth = 9; c.stroke();
      c.globalAlpha = .16; c.fillStyle = '#ffffff'; c.beginPath(); poly([[420, 130], [700, 130], [430, 930], [330, 930], [330, 400]])(c); c.fill(); });
  });
  // 5 Aerztin: Roentgenbild an den Leuchtkasten
  S(3, 'arzt_b', k => {
    k.trans('whip', .2); const a = k.w('röntgt') + .1, L = A(k, 'lichtkasten', [925, 380, 345]), q = L.ppm / 400; k.cam([[0, 1000, 560, 1.12], [k.d, 1010, 500, 1.3]]);
    k.sfx('squeak', a - .15, .35); k.sfx('click', a + .3, .9); k.sfx('hum', 9, 0);
    const arzt = () => k.actor('aerztin', { at: A(k, 'aerztin', [1500, 1255, 505]), dx: [[0, 0], [a - .3, -190, 'io'], [a + .3, -190], [a + .75, 0]], yaw: [[0, -.5], [k.d, -.7]], emo: [[0, 'neutral'], [a + .5, 'surprised']], look: [-.7, -.2], arms: [[0, { L: [.9, -.1, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }], [a - .15, { L: [.98, -.5, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }], [a + .5, { L: [.95, -.2, 'point', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }]], lean: [[0, 0], [a, -9], [a + .5, 0]] });
    const H = arzt().handL, zu = k.kf([[a - .22, 0], [a, 1, 'io']]), fx = H[0] - 95, fy = H[1] - 95; // Bild haengt an der Hand, bis es am Leuchtkasten sitzt
    k.prop('foto_roentgen', { at: { x: fx + (L.x - fx) * zu, y: fy + (L.y - fy) * zu, ppm: L.ppm }, rot: [[0, 12], [a - .2, 8], [a, 0], [a + .2, 3], [a + .4, 0]], s: .88 });
    if (k.t > a + .3 && !(k.t > a + .4 && k.t < a + .48)) k.fx('glow', { x: L.x, y: L.y, r: 330, rgb: '150,215,255', a: .5 });
    k.actor('du14', { at: A(k, 'du', [470, 1240, 482]), dx: 40, yaw: .55, emo: [[0, 'curious'], [a + .3, 'surprised'], [k.w('Hand') + .3, 'awkward']], look: [[0, .5, 0], [a + .3, .9, -.6]], arms: [[0, 'down'], [k.w('deine'), { L: [.24, .95, 'relax'], R: [.9, .0, 'open', 0, 'front'] }]], overHead: barthaare });
    arzt();
  });
  // 6 Drei schnelle Blicke: Bild, Akte
  const doc = (k, o) => k.actor('aerztin', { at: [960, 1430, 640], ...o });
  S([3, 'Sie'], 'arzt_b', { blur: 6 }, k => {
    const b = k.w('Bild') - .1, a = k.w('Akte') - .1; k.cam([[0, 990, 505, 1.0], [k.d, 992, 500, 1.05]]);
    doc(k, { yaw: [[0, 0], [b - .12, 0], [b + .06, -.85, 'out'], [a - .12, -.8], [a + .08, .85, 'out'], [k.d, .82]], look: [[0, 0, 0], [b, -1, .3], [a - .1, -1, .3], [a + .05, 1, .35]], pitch: [[0, 0], [b, .35], [a - .1, .35], [a, .4]], emo: [[0, 'neutral'], [b + .3, 'confused'], [a + .3, 'think']], tilt: [[b, 0], [b + .1, -5], [a, -4], [a + .12, 6]],
      arms: { L: [.68, .14, 'grip', 0, 'front'], R: [.68, .18, 'grip', 0, 'front'] }, hold: { L: { p: 'foto_bild', s: 1.02, y: -40, x: -128, rot: [[0, -5], [b, -5], [b + .15, 3], [b + .35, -5]] }, R: { p: 'foto_akte', s: 1.0, y: -20, x: 160, rot: [[0, 5], [a, 5], [a + .15, -3], [a + .35, 5]] } } });
    k.sfx('swish', b, .8); k.sfx('swish', a, .8); k.sfx('paper', a + .2, .5);
  });
  // 7 ... dann auf dich
  S([3, 'Dann', 2], 'arzt_b', { blur: 5 }, k => {
    const d = k.w('dich') - .1; k.cam([[0, 960, 480, 1.08], [k.d, 960, 480, 1.14]]); k.sfx('swish', d, .9); k.sfx('gasp', d + .15, .35);
    k.actor('du14', { at: [560, 1390, 610], yaw: .55, emo: [[0, 'neutral'], [d + .15, 'awkward']], look: [[0, .2, .2], [d + .1, 1, 0]], arms: 'down', overHead: barthaare, tilt: [[d, 0], [d + .2, -5]] });
    k.actor('aerztin', { at: [1370, 1420, 610], yaw: [[0, .7], [d - .06, .7], [d + .1, -.8, 'out']], look: [[0, 1, .4], [d, -1, 0]], emo: [[0, 'think'], [d, 'surprised']], lean: [[d, 0], [d + .15, -7, 'back']], arms: { L: [-.2, .6, 'grip', 0, 'front'], R: [.1, .5, 'grip', 0, 'front'] }, hold: { R: { p: 'foto_akte', s: .74, y: -46, x: 0, rot: 4 } } });
  });
  // 8 Laut Geburtsurkunde vierzehn
  S(4, 'arzt_b', { blur: 7 }, k => {
    const v = k.w('vierzehn'); k.cam([[0, 1110, 510, 1.12], [k.d, 1130, 510, 1.18]]); k.sfx('ding', v, .5);
    doc(k, { yaw: [[0, .35], [v, -.2]], look: [[0, .9, .4], [v - .1, .2, 0], [v, -.6, 0]], emo: [[0, 'neutral'], [v, 'curious']], arms: { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.66, .02, 'grip', 0, 'front'] }, hold: { R: { p: 'foto_akte', s: 1.1, x: 180, y: -30, rot: 4, lk: k.kf([[v - .05, 1], [v + .12, 1.5, 'back'], [v + .4, 1.2]]) } } });
  });
  // 9 Laut Knochen siebzehn (Pointe, halten)
  S([4, 'Laut', 2], 'arzt_b', { blur: 8 }, k => {
    const v = k.w('siebzehn'); k.cam([[0, 790, 520, 1.2], [v, 790, 520, 1.26], [k.d, 800, 515, 1.32]]); k.sfx('paper', .05, .5); k.sfx('streng', v + .1, .8);
    doc(k, { yaw: [[0, -.25], [v - .1, 0]], look: [[0, -.9, -.1], [v - .1, 0, 0]], emo: [[0, 'neutral'], [v, 'deadpan']], arms: { L: [.7, .06, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: { p: 'foto_roentgen', s: 1, x: -138, y: -70, rot: -6, label: '17', lx: -4, ly: 44, lk: k.kf([[v - .02, 0], [v + .16, 1.15, 'back'], [v + .3, 1]]) } } });
  });
  // 10 DU: es sackt
  S(5, 'arzt_b', { blur: 9, off: -.62, tint: '#c9cfe8' }, k => {
    k.mood('traurig'); const r = k.w('rechnen'); k.cam([[0, 960, 520, 1.15], [k.d, 960, 540, 1.34]]);
    k.actor('du14', { at: [960, 1500, 660], emo: [[0, 'awkward'], [.5, 'worried'], [r + .05, 'surprised']], look: [[0, 0, 0], [.5, 0, 0], [.75, -.3, -.8], [r, .8, -.7], [r + .4, .8, -.7]], arms: [[0, 'down'], [.62, { L: [-.32, .16, 'open', 0, 'front'], R: [-.28, .42, 'pointup', 0, 'front'] }]], overHead: barthaare });
    ['17', '−', '14', '='].forEach((s, i) => k.text(s, { at: [[130, 330], [270, 330], [410, 330], [1520, 330]][i], size: 130, t0: .75 + i * .22, color: '#ffffff', rot: [-5, 0, 4, 0][i] })); k.text('3', { at: [1700, 330], size: 230, t0: r, color: '#ffd23e', rot: 6 }); [0, 1, 2, 3].forEach(i => k.sfx('tick', .75 + i * .22, .6)); k.sfx('drum', r, .7);
  });
  // 11 Rueckblick Garten: Bein hoch, Welt steht
  const gast = (k, o = {}) => {
    k.actor('papa', { at: 'rechts', dx: 60, yaw: -.4, emo: 'laugh', arms: 'overhead', dy: k.wkf([[0, 0], [.5, 0], [.8, -40, 'out'], [1.1, 0, 'in'], [1.3, -30, 'out'], [1.9, 0]]) });
    k.prop('dog', { at: 'links', dx: k.wkf([[0, -330], [1.5, -60, 'lin'], [3, 140]]), dy: k.wkf([[0, 0], [1.1, 0], [1.6, -90, 'out'], [2.2, 0, 'in']]), s: .95, mode: k.wt > 1.1 ? 'jump' : 'run' });
    k.prop('ball', { at: [k.wkf([[0, 1360], [1.0, 1200], [1.6, 1130], [2.2, 900]]), k.wkf([[0, 420], [1.0, 270, 'out'], [1.6, 330], [2.2, 700, 'in']]), 300], rot: k.wt * 200 });
  };
  S(6, 'garten_a', k => {
    const b = k.w('Bein') + .05; k.trans('dissolve', .35); k.freeze([[b, 99]], { from: [760, 980] }); k.cam([[0, 900, 640, 1.2], [b, 900, 650, 1.32], [k.d, 910, 650, 1.25]]);
    gast(k); k.actor('jule10', { at: [1100, 1000, 400], yaw: -.3, emo: 'laugh', arms: JUBEL, dy: k.wkf([[0, 0], [.3, -34, 'out'], [.6, 0, 'in'], [1.2, 0], [1.6, -44, 'out'], [2, 0, 'in']]) });
    k.actor('du10', { at: [760, 1000, 400], yaw: .15, emo: [[0, 'happy'], [b, 'smug']], legs: [[0, 'stand'], [b - .12, 'high']], arms: [[0, 'hips'], [b - .12, 'balance']], look: [.5, 0] });
  });
  // 12 Du nicht: du waechst in der Pause
  S([6, 'Du', 2], 'garten_a', k => {
    k.freeze(true); const T = [k.w('nicht') + .12, k.w('einfach'), k.w('weiter') + .05, k.w('älter') + .05]; k.cam([[0, 900, 640, 1.3], [k.d, 890, 575, 1.24]]);
    k.actor('papa', { at: 'rechts', dx: 60, yaw: -.4, emo: 'laugh', arms: 'overhead', dy: -30 }); k.prop('dog', { at: 'links', dx: -50, dy: -90, s: .95, mode: 'jump' }); k.prop('ball', { at: [1130, 330, 300] });
    for (let i = 0; i < 12; i++) { const u = ((k.t * .62 + i / 12) % 1), x = 1060 - u * 1000 + Math.sin(i * 3) * 40, y = 300 + rnd(i) * 420 - Math.sin(u * 3.1) * 130; if (k.t > T[0] - .2) k.prop('foto_blatt', { at: [x + 260, y, 400], s: .6 + rnd(i + 4) * .35, rot: k.t * 130 * (i % 2 ? 1 : -1) + i * 40, n: 1 + (i * 7) % 28, free: true, alpha: Math.min(1, u * 6, (1 - u) * 5) }); }
    k.actor('jule10', { at: [1100, 1000, 400], yaw: -.3, emo: 'laugh', arms: JUBEL, dy: -30 });
    const n = T.filter(q => k.t >= q).length, sp = [{}, { h: 1.5 }, { build: 'teen', h: 1.62 }, { build: 'teen', h: 1.72, bags: .8 }, { build: 'teen', ...LANG, bags: .9 }][n], z = n ? k.t - T[n - 1] : 9;
    k.actor('du10', { at: [760, 1000, 400], sp, yaw: .2, legs: 'oneleg', arms: z < .3 ? 'shrug' : 'balance', s: z < .35 ? 1 + Math.sin(z / .35 * Math.PI) * .07 : 1, emo: [[0, 'curious'], [T[0], 'surprised'], [T[1], 'worried'], [T[3], 'sad']], look: [[0, .4, .6], [T[1], .9, .5], [T[3], .6, .8]], overHead: n > 3 ? barthaare : undefined });
    T.forEach((q, i) => { k.sfx('pop', q, .7); k.sfx('tick', q + .15, .5); }); for (let q = T[0]; q < k.d; q += .22) k.sfx('paper', q, .18);
  });
  // 13 Drei Torten ohne Gaeste
  S(7, 'garten_a', k => {
    k.freeze(true); const P0 = [.08, .5, .92], P1 = [k.w('Drei', 2) + .1, k.w('ganze') + .1, k.w('Jahre', 2) + .15], v = k.w('verbraucht'); k.cam([[0, 960, 610, 1.18], [v, 960, 590, 1.36], [k.d, 960, 580, 1.44]]);
    k.actor('jule10', { at: 'links', dx: -20, dy: -20, yaw: .5, emo: 'laugh', arms: JUBEL }); k.actor('papa', { at: 'rechts', dx: 40, dy: -20, yaw: -.5, emo: 'laugh', arms: 'cheer' }); k.actor('mama', { at: 'tisch', dx: 330, yaw: -.4, emo: 'joy', arms: 'wave' });
    k.actor('du14', { at: [960, 985, 400], yaw: 0, legs: 'oneleg', emo: [[0, 'curious'], [P1[0], 'worried'], [v, 'sad']], arms: { L: [.12, .55, 'relax'], R: [.12, .55, 'relax'] }, look: [[0, -.8, .8], [P0[1], 0, .9], [P0[2], .8, .8], [P1[0], -.8, .8], [P1[1], 0, .9], [P1[2], .8, .8], [v, 0, .9]], tilt: [[v, 0], [v + .5, -7]], overHead: barthaare });
    k.prop('table', { at: [960, 1050, 400], w: 860, hh: 215, cloth: '#fff1d6', free: true, shadow: 420 });
    [15, 16, 17].forEach((n, i) => { const x = 960 + (i - 1) * 278; if (k.t < P0[i] - .1) return; const y = k.kf([[P0[i] - .1, -430], [P0[i] + .1, 0, 'in']]), aus = k.t > P1[i], z = k.t - P0[i] - .1;
      k.prop('foto_torte', { at: [x, 834, 400], dy: y, n, s: 1.02 + (z > 0 && z < .25 ? Math.sin(z / .25 * 3.14) * .06 : 0), aus, weg: k.kf([[v + i * .12, 0], [v + .4 + i * .12, 1, 'in']]), color: ['#ffd08a', '#f7c98a', '#d9a878'][i], guss: ['#ff8fb1', '#8fd0ff', '#c9a6ff'][i], free: true });
      if (aus && k.t < P1[i] + 1) k.draw(c => { const u = k.t - P1[i]; c.globalAlpha = 1 - u; line(c, [[x, 620 - u * 60], [x + 24 * Math.sin(u * 9), 580 - u * 90], [x, 540 - u * 130]], 12, '#ffffff'); }, true); });
    P0.forEach(q => k.sfx('plopp', q + .08, .7)); P1.forEach(q => k.sfx('hiss', q, .4)); k.sfx('munch', v + .1, .5); k.sfx('fail', v + .5, .3);
  });
  // 14 Socken, Mathebuch, Gurken
  S([7, 'Für'], 'kinderzimmer_b', { blur: 10 }, k => {
    k.cam([960, 540, 1]); const T = [k.w('Socken') - .12, k.w('Mathebuch') - .12, k.w('Gurken') - .3];
    [['#8fb4d8', 'du10'], ['#a3a8dc', 'du10'], ['#8cc3cf', 'du13']].forEach(([bg, who], i) => {
      const t0 = T[i]; if (k.t < t0) return; const y = k.kf([[t0, 1150], [t0 + .26, 0, 'back']]), x0 = 60 + i * 610, cx = x0 + 290, c = k.ctx, lt = k.t - t0;
      c.save(); c.translate(0, y); c.save(); c.beginPath(); rr(x0, 60, 580, 960, 40)(c); c.clip(); c.fillStyle = bg; c.fillRect(x0, 60, 580, 960); c.fillStyle = 'rgba(255,255,255,.14)'; for (let j = 0; j < 12; j++) { c.beginPath(); c.moveTo(cx, 330); c.arc(cx, 330, 1200, j / 12 * 6.283 + k.t * .25, (j + .5) / 12 * 6.283 + k.t * .25); c.fill(); }
      for (let j = 0; j < 5; j++) { const u = (lt * 1.1 + j / 5) % 1; k.prop('foto_blatt', { at: [x0 + 620 - u * 700, 180 + ((j * 137 + i * 60) % 330), 400], s: .85, rot: lt * 220 + j * 70, n: 1 + (j * 9 + i * 5) % 30 }); }
      k.prop('clock', { at: [cx, 250, 620], s: 1.05, free: true, h: k.t * 3, m: k.t * 30 });
      const zeiger = k.t * 14; k.draw(q => { q.translate(cx, 250); q.save(); q.beginPath(); q.arc(0, 0, 62, 0, 7); q.fillStyle = '#ffffff'; q.fill(); q.restore(); line(q, [[0, 0], [Math.cos(zeiger) * 72, Math.sin(zeiger) * 72]], 11); line(q, [[0, 0], [Math.cos(zeiger / 5) * 46, Math.sin(zeiger / 5) * 46]], 15); });
      const g = { at: [cx, 1100 + (i === 2 ? 40 : 0), i === 2 ? 440 : 480], shadow: false };
      if (i === 0) k.actor(who, { ...g, yaw: .15, emo: 'happy', look: [.6, .7], arms: { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [.1, .08, 'grip', 0, 'front'] }, hold: { R: { p: 'foto_socke', s: 1.15, y: 96, x: 6, rot: Math.sin(k.t * 8) * 8 } } });
      if (i === 1) k.actor(who, { ...g, yaw: 0, emo: 'tired', look: [Math.sin(k.t * 7) * .7, .9], arms: { L: [-.1, .4, 'grip', 0, 'front'], R: [-.1, .4, 'grip', 0, 'front'] }, front: (q, z) => { q.save(); q.translate(z.neck[0], z.neck[1] + 112); q.scale(1.1, 1.1); P.draw(q, 'foto_mathe', {}, 0); q.restore(); } });
      if (i === 2) k.actor(who, { ...g, yaw: -.1, emo: 'deadpan', arms: { L: [-.2, .45, 'grip', 0, 'mid'], R: [-.2, .45, 'grip', 0, 'mid'] }, mid: undefined, front: (q, z) => { q.save(); q.translate(z.neck[0], z.neck[1] + 118); q.scale(1.12, 1.12); P.draw(q, 'foto_gurken', {}, 0); q.restore(); } });
      c.restore(); c.beginPath(); rr(x0, 60, 580, 960, 40)(c); c.strokeStyle = '#ffffff'; c.lineWidth = 16; c.stroke(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.restore();
      k.sfx('whoosh', t0, .5); 
    });
    T.forEach(t0 => { k.sfx('whoosh', t0, .5); k.sfx('plopp', t0 + .22, .5); }); for (let q = T[0] + .3; q < k.d; q += .15) k.sfx('tick', q, .35);
  });

  // ---------- Spiegel ----------
  const N = [.66, .72, 1], glas = c => smooth([[1452, 372], [1476, 326], [1590, 314], [1712, 306], [1738, 340], [1740, 640], [1741, 950], [1722, 986], [1590, 974], [1462, 952], [1440, 916], [1446, 640]])(c);
  const spiegelbild = (k, o) => { const c = k.ctx; c.save(); c.beginPath(); glas(c); c.clip(); c.fillStyle = col('#5f86c8'); c.fillRect(1400, 280, 380, 740); c.fillStyle = col('#4a6cae'); c.fillRect(1400, 760, 380, 300); k.actor('du14', { at: [1596, 1040, 362], shadow: false, yaw: -.3, overHead: barthaare, ...o }); c.fillStyle = 'rgba(220,240,255,.16)'; c.beginPath(); poly([[1560, 300], [1640, 300], [1500, 800], [1440, 800], [1440, 720]])(c); c.fill(); c.restore(); };
  const HINTERKOPF = c => { // Wuschelkopf von hinten (Rig zeichnet nur eine Kugel)
    c.beginPath(); c.arc(0, 0, 150, 0, 7); c.fillStyle = '#dfa67c'; c.fill(); // Nacken, kurze Seiten, wuscheliger Schopf
    for (const d of [-1, 1]) shape(c, ell(d * 158, 14, 27, 40, d * .16), '#e9b48a', { shW: 12 });
    shape(c, ell(0, 0, 150), '#e3ab80', { shW: 40 });
    shape(c, k => { k.moveTo(-150, -20); k.quadraticCurveTo(-140, 62, -96, 76); k.quadraticCurveTo(-48, 98, 0, 88); k.quadraticCurveTo(48, 98, 96, 76); k.quadraticCurveTo(140, 62, 150, -20); k.quadraticCurveTo(0, -120, -150, -20); }, '#562a14', { shW: 20 });
    shape(c, k => { k.moveTo(-140, -10); k.bezierCurveTo(-184, -50, -178, -110, -146, -118); k.bezierCurveTo(-150, -178, -104, -194, -78, -180); k.bezierCurveTo(-60, -230, 0, -232, 16, -204); k.bezierCurveTo(48, -238, 104, -220, 108, -182); k.bezierCurveTo(152, -184, 172, -136, 154, -108); k.bezierCurveTo(184, -78, 172, -26, 140, -8); k.bezierCurveTo(134, 30, 104, 40, 84, 18); k.bezierCurveTo(70, 56, 30, 60, 12, 30); k.bezierCurveTo(-6, 62, -48, 58, -58, 22); k.bezierCurveTo(-84, 46, -128, 34, -140, -10); }, '#7a3b1e', { shW: 30 });
    for (const q of [[[-108, -150], [-128, -90], [-104, -40]], [[-50, -186], [-74, -110], [-48, -40]], [[20, -190], [-2, -120], [16, -34]], [[78, -176], [92, -104], [70, -36]], [[130, -120], [136, -74], [118, -36]]]) line(c, q, 7, '#4a2412'); };
  const hinter = HINTERKOPF;
  // 15 Abends vor dem Spiegel
  S(8, 'kinderzimmer_c', { amb: N }, k => {
    const s = k.w('Spiegel'); k.trans('dissolve', .5); k.cam([[0, 1080, 590, 1.08], [k.d, 1260, 600, 1.34]]); k.sfx('tock', .4, .3); k.sfx('tock', 1.4, .3); k.sfx('tock', 2.3, .3);
    const G = { emo: [[0, 'neutral'], [s - .1, 'curious'], [s + .35, 'sad']], arms: [[0, 'walk'], [s - .5, 'down'], [s + .1, { L: [.24, .95, 'relax'], R: [-.42, -.2, 'fist', 0, 'front'] }]], tilt: [[s, 0], [s + .4, 6]] };
    spiegelbild(k, { ...G, at: [[0, [1840, 1040, 362]], [s - .5, [1596, 1040, 362], 'out']], legs: [[0, 'walk'], [s - .5, 'stand']], arms: [[0, 'walk'], [s - .5, 'down'], [s + .1, { R: [.24, .95, 'relax'], L: [-.42, -.2, 'fist', 0, 'front'] }]], look: [-.4, .1] });
    k.actor('du14', { at: [[0, [560, 1130, 470]], [s - .5, [1130, 1130, 470], 'out']], back: true, yaw: .55, overHead: hinter, legs: [[0, 'walk'], [s - .5, 'stand']], freq: 1.7, ...G, arms: [[0, 'walk'], [s - .5, 'down'], [s + .1, { L: [.24, .95, 'relax'], R: [-.42, -.2, 'fist', 0, 'back'] }]] });
  });
  // 16 Fuesse: rechts steht, links kommt dazu
  const fuesse = (k, y, ppm, o) => k.actor('du14', { at: [960, y, ppm], arms: 'face', emo: 'sad', noidle: true, shadow: true, ...o });
  S([8, 'Rechter'], 'kinderzimmer_d', { amb: N }, k => {
    const r = k.w('Rechter'), f1 = k.w('Fuß') + .02, l = k.w('Linker'), f2 = k.w('Fuß', 2) + .12; k.freeze([[-1, f2]]); k.cam([[0, 960, 690, 1.24], [f2, 960, 700, 1.32], [k.d, 960, 710, 1.4]]); k.shake(f2, .22, 7);
    fuesse(k, 860, 1500, { free: true, legs: [[0, 'oneleg'], [f2 - .2, 'stand']], crouch: [[f1 - .16, 0], [f1, .16], [f1 + .3, 0], [f2 - .02, 0], [f2 + .08, .14], [f2 + .4, 0]] }); if (k.t < f1 + .5) k.fx('dust', { x: 930, y: 872, t0: f1, s: .9, free: true }); k.fx('dust', { x: 1010, y: 872, t0: f2, s: 1.3, free: true });
    k.sfx('thud', f1, .35); k.sfx('thud', f2, .7);
  });
  S([8, 'Beide'], 'kinderzimmer_c', { amb: N, blur: 2 }, k => {
    const b = k.w('Boden'); k.cam([[0, 1590, 520, 1.9], [b - .25, 1590, 520, 1.95], [k.d, 1590, 530, 2.05]]);
    spiegelbild(k, { yaw: -.15, look: [[0, 0, 0], [b - .35, 0, 0], [b - .1, 0, 1]], pitch: [[b - .3, 0], [b, .7]], emo: [[0, 'determined'], [b, 'sad']], arms: 'down' });
  });
  // 18 Und da bleiben sie
  S(9, 'kinderzimmer_d', { amb: N }, k => {
    k.cam([[0, 960, 715, 1.46], [k.d, 960, 730, 1.66]]); fuesse(k, 860, 1500, { legs: 'stand', crouch: [[0, 0], [.35, 0], [.6, .1], [1.0, 0], [1.25, 0], [1.5, .06], [1.9, 0]], dx: [[.35, 0], [.6, -5], [1.0, 0], [1.25, 0], [1.5, 5], [1.9, 0]] }); k.sfx('tock', .3, .35); k.sfx('tock', 1.3, .35);
  });
};
