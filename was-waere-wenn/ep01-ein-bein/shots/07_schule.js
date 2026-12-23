// Kapitel 7 – Schule: Socke, Ei, Mathearbeit, Radprofi-Bein, Friseur, Jule, Abend mit Opa.
module.exports = (S, { P, EASE, rnd, kf, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand }) => {
  const DUH = '#1f9d8f', HAAR = '#7a3b1e', HAUT = '#e9b48a';
  // ---------- Requisiten ----------
  P.reg('schule_socke', c => { shape(c, smooth([[-20, -58], [20, -58], [20, -4], [62, 8], [70, 30], [44, 40], [-6, 34], [-22, 14]]), '#ffcf4a', { shW: 16 }); for (const y of [-40, -18]) line(c, [[-17, y], [17, y]], 10, '#e8553c'); shape(c, rr(-25, -66, 50, 18, 7), '#e8553c', { lw: 7, sh: false }); });
  P.reg('schule_ei', (c, o) => { // o.k 0..1 geschaelt
    shape(c, smooth([[0, -46], [28, -14], [30, 14], [0, 38], [-30, 14], [-28, -14]]), '#fffaf0', { shW: 16 });
    const y = -46 + 78 * (o.k || 0); c.save(); c.beginPath(); smooth([[0, -46], [28, -14], [30, 14], [0, 38], [-30, 14], [-28, -14]])(c); c.clip(); shape(c, poly([[-50, y], [-24, y + 12], [-12, y - 4], [4, y + 12], [18, y - 2], [32, y + 10], [50, y], [50, 60], [-50, 60]]), '#e2a56a', { lw: 6, shW: 12 }); c.restore(); c.beginPath(); smooth([[0, -46], [28, -14], [30, 14], [0, 38], [-30, 14], [-28, -14]])(c); c.strokeStyle = col(INK); c.lineWidth = 8; c.stroke(); });
  P.reg('schule_schale', c => shape(c, poly([[-13, -6], [-3, -12], [6, -5], [14, -8], [10, 9], [-8, 10]]), '#e2a56a', { lw: 5, sh: false }));
  P.reg('schule_wecker', (c, o, t) => { for (const d of [-1, 1]) { shape(c, ell(d * 36, -52, 22, 16, d * .6), '#ffd23e', { lw: 7, shW: 8 }); line(c, [[d * 30, 44], [d * 42, 62]], 13); } shape(c, ell(0, 0, 58), '#e8553c', { shW: 18 }); shape(c, ell(0, 0, 43), '#ffffff', { lw: 6, shW: 8 }); line(c, [[0, 0], [0, -28]], 8); line(c, [[0, 0], [20, 10]], 8); });
  P.reg('schule_flieger', c => { shape(c, poly([[86, 0], [-70, -46], [-40, 2]]), '#ffffff', { lw: 7, shW: 12 }); shape(c, poly([[86, 0], [-40, 2], [-58, 34]]), '#d5def2', { lw: 7, sh: false }); });
  P.reg('schule_knuell', c => { shape(c, smooth([[-26, -10], [-10, -28], [14, -24], [28, -4], [20, 20], [-6, 27], [-24, 14]]), '#ffffff', { lw: 7, shW: 12 }); line(c, [[-10, -12], [4, 0], [-4, 14]], 4); line(c, [[8, -12], [16, 4]], 4); });
  P.reg('schule_uhr', (c, o) => { // Wanduhr mit festem Zeigerstand (Sekundenzeiger bewegt sich nur, wenn o.sek sich bewegt)
    shape(c, ell(0, 0, 76), o.color || '#e8553c', { shW: 20 }); shape(c, ell(0, 0, 60), '#ffffff', { lw: 6, shW: 12 }); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; line(c, [[Math.sin(a) * 45, -Math.cos(a) * 45], [Math.sin(a) * 52, -Math.cos(a) * 52]], 5); }
    const z = (v, l, w, f) => line(c, [[0, 0], [Math.sin(v) * l, -Math.cos(v) * l]], w, f); z((o.h || 8) / 12 * 6.283 + (o.m || 0) / 720 * 6.283, 26, 9); z((o.m || 0) / 60 * 6.283, 41, 7); z((o.sek || 0) / 60 * 6.283, 46, 4, '#e2263c'); shape(c, ell(0, 0, 5), INK, { lw: 0, sh: false }); });
  P.reg('schule_buch', (c, o, t) => { // offenes Buch, o.f 0..1 Seite blaettert, o.dicke Fortschritt 0..1 (Dicke rechts/links)
    const p = o.dicke || 0; shape(c, poly([[0, -30], [98, -46], [98, 40], [0, 54], [-98, 40], [-98, -46]]), '#3f7fd1', { shW: 12 });
    for (const d of [-1, 1]) { const th = 6 + 14 * (d < 0 ? p : 1 - p); shape(c, poly([[0, -36 - th * .3], [d * 88, -52 - th * .3], [d * 88, 30], [0, 44]]), '#ffffff', { lw: 7, shW: 12 }); for (let i = 0; i < 4; i++) line(c, [[d * 16, -20 + i * 14], [d * 74, -30 + i * 14]], 4, 'rgba(42,20,104,.4)'); }
    if (o.f !== undefined && o.f < 1) { const a = Math.cos(o.f * Math.PI), h = Math.sin(o.f * Math.PI) * 26, x = a * 80; shape(c, q => { q.moveTo(0, -40); q.quadraticCurveTo(x * .45, -58 - h * 1.2, x, -52 - h); q.lineTo(x, 28 - h); q.quadraticCurveTo(x * .45, 24 - h * 1.1, 0, 44); q.closePath(); }, '#f4f7ff', { lw: 5, shW: 8 }); } });
  P.reg('schule_mathe', (c, o) => { shape(c, rr(-62, -46, 124, 92, 8), '#3f7fd1', { shW: 20 }); shape(c, rr(-62, -46, 20, 92, 6), '#2b5a9c', { lw: 6, sh: false }); shape(c, rr(-34, -32, 84, 34, 6), '#ffffff', { lw: 5, sh: false }); c.font = '26px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText('MATHE', 8, -6); c.fillStyle = col('#ffd23e'); c.font = '34px Lilita'; c.fillText('1+1', 8, 34); });
  P.reg('schule_seite', c => { shape(c, smooth([[-34, -26], [4, -34], [38, -24], [32, 24], [-4, 18], [-38, 28]]), '#ffffff', { lw: 6, shW: 8 }); for (let i = 0; i < 3; i++) line(c, [[-22, -12 + i * 12], [20, -16 + i * 12]], 4, 'rgba(42,20,104,.4)'); });
  P.reg('schule_stift', c => { shape(c, rr(-9, -74, 18, 90, 3), '#ffd23e', { lw: 6, shW: 8 }); shape(c, rr(-9, -84, 18, 16, 5), '#ff8fb1', { lw: 6, sh: false }); shape(c, poly([[-9, 16], [9, 16], [0, 38]]), '#f0cda0', { lw: 6, sh: false }); });
  P.reg('schule_arbeit', (c, o, t) => { // Klassenarbeit gross; o.frage 0..1 malt "?"
    shape(c, rr(-400, -330, 800, 900, 14), '#ffffff', { shW: 30 }); c.fillStyle = col('rgba(80,130,220,.25)'); for (let i = 0; i < 15; i++) c.fillRect(-394, -210 + i * 54, 788, 4); c.fillStyle = col('rgba(230,60,80,.4)'); c.fillRect(-300, -324, 5, 888);
    c.fillStyle = col(INK); c.textAlign = 'left'; c.font = '66px Lilita'; c.fillText('MATHEARBEIT', -270, -240); c.font = '58px Baloo'; c.fillText('1)  7 × 8 = 56', -270, -118); c.fillText('2)  12 + 9 = 21', -270, -10); c.fillStyle = col('#2f9e57'); for (const y of [-138, -30]) line(c, [[190, y], [208, y + 18], [244, y - 26]], 12, '#2f9e57');
    c.fillStyle = col(INK); c.font = '70px Lilita'; c.fillText('3)', -270, 140); const br = (x, a, b) => { c.font = '62px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText(a, x, 100); line(c, [[x - 28, 118], [x + 28, 118]], 8); c.fillText(b, x, 176); }; br(-130, '3', '4'); c.fillText(':', -60, 138); br(10, '2', '7'); c.fillText('=', 90, 138);
    if (o.frage) { c.save(); c.beginPath(); c.moveTo(168, 88); c.bezierCurveTo(170, 30, 270, 30, 262, 96); c.bezierCurveTo(256, 134, 216, 130, 216, 172); c.setLineDash([260 * o.frage, 900]); c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = col('#4a5a9c'); c.stroke(); c.restore(); if (o.frage > .95) shape(c, ell(216, 204, 6), '#4a5a9c', { lw: 6, sh: false, ink: '#4a5a9c' }); } });
  P.reg('schule_note', (c, o) => { shape(c, rr(-150, -200, 300, 400, 10), '#ffffff', { shW: 20 }); for (let i = 0; i < 9; i++) line(c, [[-116, -140 + i * 34], [i % 3 ? 90 : 40, -140 + i * 34]], 6, 'rgba(42,20,104,.3)'); for (let i = 0; i < 4; i++) line(c, [[100, -150 + i * 68], [124, -126 + i * 68]], 8, '#e2263c'), line(c, [[124, -150 + i * 68], [100, -126 + i * 68]], 8, '#e2263c');
    if (o.g) { c.save(); c.translate(-10, 60); c.rotate(-.14); c.scale(o.g, o.g); shape(c, ell(6, -4, 128, 104), 'rgba(226,38,60,.08)', { lw: 11, sh: false, ink: '#e2263c' }); c.font = '190px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col('#e2263c'); c.fillText('3-', 4, 4); c.restore(); } });
  P.reg('schule_mass', c => { shape(c, rr(-120, -14, 240, 28, 8), '#cdd6e6', { shW: 10 }); for (let i = 0; i < 11; i++) line(c, [[-100 + i * 20, -8], [-100 + i * 20, i % 2 ? 0 : 5]], 4); shape(c, rr(-128, -56, 24, 62, 7), '#e8553c', { lw: 7, shW: 8 }); shape(c, rr(48, -44, 22, 50, 7), '#ffd23e', { lw: 7, shW: 8 }); });
  P.reg('schule_schuh', (c, o) => { const k = o.color || '#e8453c'; shape(c, q => { q.moveTo(-70, -62); q.lineTo(-8, -66); q.quadraticCurveTo(14, -30, 74, -22); q.quadraticCurveTo(104, -14, 98, 12); q.lineTo(-74, 12); q.closePath(); }, k, { shW: 22 }); shape(c, rr(-80, 6, 184, 20, 9), '#ffffff', { lw: 8, sh: false }); for (let i = 0; i < 3; i++) line(c, [[-2 + i * 18, -48 + i * 12], [-22 + i * 18, -34 + i * 12]], 8, '#ffffff'); });
  P.reg('schule_kalender', (c, o) => { // MÄRZ, o.n Anzahl Stempel (Bruchteil = Stempel faellt)
    shape(c, rr(-330, -300, 660, 640, 26), '#ffffff', { shW: 30 }); shape(c, rr(-330, -300, 660, 150, 26), '#e8453c', { shW: 24 }); for (const x of [-220, 220]) { shape(c, rr(x - 14, -340, 28, 74, 12), '#c3c9da', { lw: 8, shW: 8 }); }
    c.font = '118px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col('#ffffff'); c.fillText('MÄRZ', 0, -212);
    c.font = '38px Baloo'; for (let i = 0; i < 31; i++) { const x = -264 + i % 7 * 88, y = -104 + Math.floor(i / 7) * 88; shape(c, rr(x - 37, y - 37, 74, 74, 10), i % 7 > 4 ? '#ffe9d2' : '#f1f4fb', { lw: 3, sh: false, ink: 'rgba(42,20,104,.35)' }); c.fillStyle = col('rgba(42,20,104,.65)'); c.fillText(i + 1, x, y + 3); }
    [3, 15, 26].forEach((d, i) => { const u = clamp((o.n || 0) - i); if (u <= 0) return; const x = -264 + d % 7 * 88, y = -104 + Math.floor(d / 7) * 88; c.save(); c.translate(x, y); c.scale(3 - 2 * u, 3 - 2 * u); c.globalAlpha = u; c.rotate(-.25 + i * .2); shape(c, ell(0, 0, 62), '#ffd23e', { lw: 9, shW: 14 }); P.draw(c, 'schule_schere', { s: .5, a: .35 }); c.restore(); }); });
  P.reg('schule_schere', (c, o) => { const s = o.s || 1, a = o.a === undefined ? .3 : o.a; c.scale(s, s); for (const d of [-1, 1]) { c.save(); c.rotate(d * a); shape(c, poly([[-9, 0], [9, 0], [d * 4, -92]]), '#dfe6f2', { lw: 7, shW: 8 }); c.translate(d * -14, 44); c.beginPath(); c.ellipse(0, 0, 19, 25, 0, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 26; c.stroke(); c.strokeStyle = col('#e8453c'); c.lineWidth = 11; c.stroke(); c.restore(); } shape(c, ell(0, 0, 8), '#ffd23e', { lw: 5, sh: false }); });
  P.reg('schule_mop', (c, o, t) => { // Zottelhaar ueber dem Kopf (Kopfkoordinaten, r=150), o.k 0..1.2
    const k = o.k; if (k < .04) return; const w = Math.sin(t * 3) * 5, C = o.color || HAAR, p = [], n = 13;
    for (let i = 0; i < n; i++) { const a = Math.PI + .1 - (Math.PI + .2) * -i / (n - 1), r = (i % 2 ? 1.07 : .95); p.push([Math.cos(a) * (150 + 62 * k) * r, Math.sin(a) * (196 + 74 * k) * r + 6]); } // Wuschelkontur links -> rechts
    p.push([158 + 52 * k + w, 20 + 110 * k], [128 + 26 * k + w, 34 + 130 * k], [118, -30 + 80 * k]); const m = 8; for (let i = 0; i <= m; i++) { const x = 96 - i * 192 / m; p.push([x + w * .6, -92 + (i % 2 ? 52 : 138) * k - (i === 5 ? 60 * k : 0)]); } p.push([-118, -30 + 80 * k], [-128 - 26 * k + w, 34 + 130 * k], [-158 - 52 * k + w, 20 + 110 * k]);
    shape(c, smooth(p), C, { shW: 30 }); for (let i = 0; i < 8; i++) { const x = -112 + i * 32; line(c, [[x * .7 + 10, -196 - 40 * k + Math.abs(x) * .5], [x * 1.35 + (i % 2 ? 16 : -10), -120], [x * .95 + w * .6, -96 + (i % 2 ? 62 : 92) * k]], 6, shade(C, -.35)); } });
  P.reg('schule_locke', (c, o) => line(c, [[-16, 6], [0, -16], [16, 8]], 13, INK) || line(c, [[-16, 6], [0, -16], [16, 8]], 6, HAAR));
  P.reg('schule_bettchen', (c, o) => { // Krankenhaus-Babybett, o.teil 'hinten'|'vorne'
    const k = o.color; if (o.teil === 'hinten') { for (const d of [-1, 1]) { line(c, [[d * 120, 70], [d * 130, 250]], 22); line(c, [[d * 120, 70], [d * 130, 250]], 9, '#c3c9da'); shape(c, ell(d * 130, 262, 20), '#2b2a4a', { lw: 7, shW: 8 }); } shape(c, rr(-170, -110, 340, 200, 26), '#e8f4ff', { shW: 26 }); shape(c, rr(-120, -90, 240, 110, 40), '#ffffff', { lw: 7, shW: 18 }); return; }
    shape(c, smooth([[-158, 0], [-90, -26], [0, -34], [90, -26], [158, 0], [160, 92], [-160, 92]]), k, { shW: 26 }); for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-130 + i * 37, 26 + (i % 2) * 34, 8, 0, 7); c.fillStyle = col('rgba(255,255,255,.75)'); c.fill(); } shape(c, rr(-176, 44, 352, 62, 16), '#ffffff', { shW: 16 }); c.font = '46px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col(INK); c.fillText(o.label, 0, 78); });
  P.reg('schule_lineal', c => { shape(c, rr(-110, -13, 220, 26, 5), '#ffd98a', { lw: 7, shW: 10 }); for (let i = 0; i < 10; i++) line(c, [[-96 + i * 21, -8], [-96 + i * 21, i % 2 ? -1 : 4]], 4); });

  // ---------- Helfer ----------
  const lehrer = (k, o) => k.actor('m1', { ...o, sp: { build: 'woman', h: 1.7, hair: 'bun', hairC: '#9aa0b8', glasses: 'square', glassC: '#e23b7a', outfit: 'cardigan', top: '#7b4fc0', top2: '#ffe9f2', pattern: undefined, hat: undefined, wrinkles: .8, bags: .9, skin: '#efc3a2', nose: 'haken', pants: '#4a3a78', ...(o.sp || {}) } });
  const hinter = (k, y, fn) => { const c = k.ctx; c.save(); c.beginPath(); c.rect(-400, -400, 2800, y + 400); c.clip(); fn(); c.restore(); }; // nur oberhalb der Tischkante
  const klasse = k => { hinter(k, 676, () => { k.actor('kind3', { at: [380, 905, 330], emo: 'think', arms: { L: [.1, .9, 'relax'], R: [-.4, .5, 'grip', 0, 'front'] }, yaw: .2, look: [0, .8], tilt: 6, shadow: false }); k.actor('kind2', { at: [1556, 905, 330], emo: 'determined', arms: { L: [.1, .9, 'relax'], R: [-.4, .5, 'grip', 0, 'front'] }, yaw: -.2, look: [0, .8], tilt: -6, shadow: false }); }); };
  const fuesse = (k, pose, L, R) => (c, { B }) => { // Socken / nackte Fuesse statt Schuhe
    const g = B.tw * .27, G = B.leg, q = B.lw / 60, w = Math.sin(k.t * 5) * 4, pos = { stand: [[-g, 0], [g, 0]], high: [[-g * .15, 0], [g * 1.1, -G * .78]], hop: [[-g * .15, 0], [g * 1.4 + w, -G * .46 + w]], oneleg: [[-g * .15, 0], [g * 1.5 + w, -G * .46 + w]] }[pose];
    pos.forEach(([x, y], i) => { const a = i ? R : L, d = i ? 1 : -1; c.save(); c.translate(x, y - 14 * q); c.scale(d, 1); if (a === 'sock') { shape(c, smooth([[-24, -44], [22, -44], [26, -16], [56, -6], [58, 14], [-22, 14]]), '#ffcf4a', { lw: 8, shW: 12 }); line(c, [[-16, -30], [16, -30]], 8, '#e8553c'); shape(c, rr(-27, -54, 52, 15, 6), '#e8553c', { lw: 6, sh: false }); } else { shape(c, smooth([[-20, -34], [18, -34], [26, -14], [52, -4], [54, 14], [-20, 14]]), HAUT, { lw: 8, shW: 12 }); for (const z of [40, 30]) line(c, [[z, 2], [z + 1, 11]], 5); } c.restore(); }); };
  // Radprofi-Bein (im Bild links) ueber das normale Bein gezeichnet; w = halbe Breite
  const radbein = (k, w, o = {}) => (c, { hip, B }) => {
    const one = o.one, g = B.tw * .27, cx0 = hip[0] - B.tw * .25, cx1 = one ? -g * .35 : -g * 1.25, y0 = hip[1] + 2, H = -20 - y0, X = u => cx0 + (cx1 - cx0) * u, f = o.flex || 0, Y = u => y0 + H * u, W = w * (1 + .1 * f);
    const P1 = [[X(0) - W * .86, Y(0)], [X(.2) - W * 1.16, Y(.2)], [X(.36) - W * 1.0, Y(.36)], [X(.47) - W * .62, Y(.47)], [X(.62) - W * 1.02, Y(.62)], [X(.76) - W * .74, Y(.76)], [X(.96) - W * .4, Y(.96)], [X(.96) + W * .4, Y(.96)], [X(.78) + W * .62, Y(.78)], [X(.64) + W * .88, Y(.64)], [X(.47) + W * .58, Y(.47)], [X(.34) + W * .9, Y(.34)], [X(.16) + W * .94, Y(.16)], [X(0) + W * .7, Y(0)]];
    shape(c, smooth(P1), HAUT, { shW: W * .55 });
    const a = Math.min(1, (w - 24) / 22); if (a > 0) { const m = `rgba(120,55,60,${.6 * a})`; line(c, [[X(.2) - W * .1, Y(.22)], [X(.3) - W * .35, Y(.33)], [X(.44) - W * .3, Y(.42)]], 6, m); line(c, [[X(.2) + W * .5, Y(.24)], [X(.3) + W * .42, Y(.34)], [X(.42) + W * .3, Y(.42)]], 6, m); line(c, [[X(.47) - W * .22, Y(.49)], [X(.47), Y(.52)], [X(.47) + W * .22, Y(.49)]], 6, m); line(c, [[X(.56) - W * .1, Y(.56)], [X(.66) - W * .3, Y(.68)], [X(.76) - W * .15, Y(.78)]], 6, m); line(c, [[X(.6) + W * .5, Y(.58)], [X(.68) + W * .34, Y(.68)], [X(.72) + W * .42, Y(.74)]], 5, m); line(c, [[X(.6) - W * .7, Y(.6)], [X(.68) - W * .72, Y(.66)]], 5, 'rgba(255,255,255,.6)'); }
    shape(c, rr(cx1 - w * .46, -62, w * .92, 34, 8), '#ffffff', { lw: 7, shW: 10 }); // Socke
    { const s = .62 + w / 150; c.save(); c.translate(cx1, -16); c.scale(-s, s); shape(c, q => { q.moveTo(-34, -34); q.lineTo(26, -34); q.quadraticCurveTo(36, -18, 62, -12); q.quadraticCurveTo(76, -4, 72, 8); q.lineTo(-36, 8); q.closePath(); }, o.schuh || '#ff7a3d', { shW: 16, lw: 8 }); shape(c, rr(-42, 2, 120, 14, 7), '#ffffff', { lw: 7, sh: false }); c.restore(); }
    shape(c, smooth([[X(0) - W * .92, Y(0) - 2], [X(.08) - W * 1.14, Y(.08)], [X(.16) - W * 1.24, Y(.16)], [X(.17), Y(.2)], [X(.16) + W * 1.04, Y(.16)], [X(.08) + W, Y(.08)], [X(0) + W * .74, Y(0) - 2]]), o.hose || '#3b3f63', { shW: W * .5 });
    if (o.after) o.after(c, { cx1, y0, H });
  };
  const RAD = { shorts: 1, dims: { lw: 25, leg: 192, tw: 122 } };
  const iris = k => { if (k.t < .45) k.screen(c => { const q = EASE.out(k.t / .45) * 1130 + 1; c.beginPath(); c.rect(0, 0, 1920, 1080); c.moveTo(960 + q, 540); c.arc(960, 540, q, 0, Math.PI * 2, true); c.closePath(); c.fillStyle = '#1d1050'; c.fill('evenodd'); }); }; // k.trans('iris') zeichnet einen Keil
  const zottel = (k, u) => c => P.draw(c, 'schule_mop', { k: u }, k.t);

  // ================= 1  Mit zehn ... Zeit =================
  S(1, 'kinderzimmer_a', k => {
    const f = k.w('Zeit') - .05; iris(k); k.mood('froehlich'); k.freeze([[f, 99]], { from: [870, 1010] });
    k.cam([[0, 960, 580, 1.12], [f, 930, 604, 1.25], [f + .5, 925, 606, 1.27], [k.d, 890, 610, 1.62]]); for (let i = 0; i < 4; i++) k.sfx('bell', .1 + i * .36, .35);
    k.actor('mama', { at: 'tuer', dx: 130, dy: 10, yaw: -.5, emo: 'annoyed', arms: 'pointL', lean: k.wkf([[0, -4], [.4, 5], [.8, -4], [1.2, 5], [1.6, -4]]), talk: k.wkf([[0, .2], [.2, .9], [.4, .2], [.6, .9], [.9, .2], [1.2, .8], [1.5, .3], [1.8, .9]]) });
    k.prop('schule_wecker', { at: 'schreibtisch', dx: -60, dy: k.wkf([[0, -300], [.5, -340], [.9, -300], [1.3, -350], [2, -330]]), rot: k.wkf([[0, -14], [.2, 14], [.4, -14], [.6, 14], [.8, -14], [1, 14], [1.2, -14], [1.4, 14], [1.8, -20]]), s: 1.3 });
    k.actor('du10', { at: 'mitte', dx: -90, dy: 0, s: 1.05, legs: [[0, 'stand'], [f - .08, 'high']], arms: [[0, { L: [.85, .3, 'open'], R: [.24, .95, 'relax'] }], [.5, { L: [.24, .95, 'relax'], R: [.85, .3, 'open'] }], [1, 'shrug'], [f - .1, 'balance'], [f + .7, 'crossed']], emo: [[0, 'scared'], [f, 'surprised'], [f + .5, 'smug']], yaw: [[0, .3], [.5, -.3], [1, .3], [f, 0]], dy: [[f - .3, 0], [f - .12, -26, 'out'], [f + .05, 0, 'in']], sp: { shoes: 'none' }, mid: (c, i) => fuesse(k, k.t < f - .02 ? 'stand' : 'high', 'sock', 'bare')(c, i) });
  });
  // 2 Socke suchen
  S([1, 'Du', 2], 'kinderzimmer_a', k => {
    k.freeze(true); const fund = k.w('Socke') - .05; k.cam([[0, 860, 620, 1.35], [fund - .15, 900, 640, 1.42], [fund + .25, 900, 560, 1.9]]); k.hopSfx(0, .9, 3, .5);
    k.actor('mama', { at: 'tuer', dx: 130, dy: 10, yaw: -.5, emo: 'annoyed', arms: 'pointL', talk: .8 });
    // geworfene Sachen bleiben in der Luft haengen
    [['schule_mathe', .1, 600, 600, -30], ['ball', .3, 640, 370, 0], ['schule_wecker', .5, 440, 480, 24], ['schule_socke', -1, 0, 0, 0]].forEach(([n, a, x, y, r], i) => { if (n === 'schule_socke' || k.t < a) return; const u = EASE.out(clamp((k.t - a) / .35)); k.prop(n, { at: [900 + (x - 900) * u, 800 + (y - 800) * u - Math.sin(u * 3.14) * 60, 330], rot: r * u, label: '' }); });
    for (const a of [.1, .3, .5]) k.sfx('whoosh2', a, .5); k.sfx('pop', fund, .9);
    const p = k.actor('du10', { at: [[0, [780, 1036, 400]], [.45, [940, 1036, 400], 'lin'], [.9, [880, 1036, 400], 'lin']], legs: [[0, 'hop'], [.95, 'oneleg']], freq: 3, yaw: [[0, .6], [.5, .6], [.6, -.6], [.9, 0]], arms: [[0, 'reach2'], [.3, 'balance'], [.6, 'reach2'], [.8, 'shrug'], [fund - .05, { L: [.24, .95, 'relax'], R: [.8, -.72, 'open', 0, 'front'] }]], emo: [[0, 'determined'], [.8, 'confused'], [fund, 'surprised'], [fund + .4, 'deadpan']], look: [[0, 0, .6], [fund - .1, 0, 0], [fund + .05, 0, -1]], lean: [[0, 12], [.4, -6], [.7, 10], [1, 0]], sp: { shoes: 'none' }, mid: (c, i) => fuesse(k, k.t < .95 ? 'hop' : 'oneleg', 'sock', 'bare')(c, i),
      overHead: c => { c.save(); c.translate(58, -196); c.rotate(.5 + (k.t > fund ? Math.sin((k.t - fund) * 16) * .16 * Math.exp(-(k.t - fund) * 3) : 0)); c.scale(1.55, 1.55); P.draw(c, 'schule_socke'); c.restore(); } });
    k.fx('mark', { at: [p.head[0] - 190, p.head[1] - 60], ch: '!', t0: fund + .05, size: 110, rot: -12 });
  });
  // 3 Ei pellen, drumherum eingefrorenes Fruehstueckschaos
  S([1, 'Du', 3], 'kueche_a', k => {
    k.freeze(true); k.cam([[0, 900, 610, 1.4], [k.d, 900, 620, 1.54]]); k.mood('gemuetlich');
    k.actor('papa', { at: [1330, 960, 330], yaw: -.6, emo: 'shocked', arms: 'up', lean: 10, legs: 'run' }); k.prop('cup', { at: [1185, 330, 330], rot: -110, s: 1.2 }); k.prop('milk', { at: [1160, 350, 330], color: 0, dir: -1, len: 60, k: 1 });
    k.actor('mama', { at: [480, 930, 310], yaw: .5, emo: 'strain', arms: { L: [.5, -.4, 'open'], R: [.8, -.1, 'grip'] }, hold: { R: { p: 'fork', y: -30 } }, legs: 'run' });
    for (let i = 0; i < 2; i++) k.prop('cookie', { at: [640 + i * 60, 330 - i * 70, 380], s: 1.1 });
    k.actor('du10', { at: [890, 1080, 470], legs: 'oneleg', arms: { L: [-.02, .5, 'palm', 0, 'front'], R: [.12 + Math.sin(k.t * 11) * .12, .3, 'grip', 0, 'front'] }, emo: 'calm', tilt: [[0, -4], [.6, 5], [1.3, -4]], hold: { L: { p: 'schule_ei', under: false, x: 40, y: -34, s: 1.55, k: .15 + .6 * clamp(k.t / 1.3) } } });
    for (let i = 0; i < 4; i++) { const u = (k.t - i * .28); if (u > 0) k.prop('schule_schale', { at: [905 + i * 18 + u * 30, 800 + u * u * 500, 470], rot: u * 300, free: true }); } for (let i = 0; i < 4; i++) k.sfx('crack', i * .28, .25);
  });

  // ================= Mathearbeit =================
  S(2, 'klasse_b', k => {
    k.mood('spannung'); k.cam([[0, 960, 520, 1.03], [k.d, 960, 560, 1.22]]); k.sfx('tick', .2, .5); k.sfx('tock', .7, .5); klasse(k);
    k.actor('du10', { at: 'pult', dy: -70, emo: [[0, 'worried'], [.8, 'awkward']], arms: { L: [.3, .6, 'fist', 0, 'front'], R: [-.3, .06, 'grip', 0, 'front'] }, hold: { R: { p: 'schule_stift', rot: 60, s: 1, y: -10 } }, look: [[0, -.6, .8], [.6, .6, .8], [1.1, 0, .9]], tilt: [[0, -7], [1.2, 6]] }); k.fg();
  });
  S([2, 'bei'], 'klasse_b', { blur: 9 }, k => {
    const q = k.w('drei') - .28; k.cam([[0, 960, 520, 1.12], [k.w('Aufgabe'), 960, 540, 1.15], [k.w('Aufgabe') + .4, 950, 594, 1.42], [k.d, 960, 594, 1.5]]); k.draw(c => { c.fillStyle = col('#c98548'); c.fillRect(-200, -200, 2400, 1500); for (let i = 0; i < 8; i++) line(c, [[-200, 60 + i * 150], [960, 70 + i * 150 + (i % 2) * 18], [2300, 50 + i * 150]], 7, '#b87338'); });
    k.prop('schule_arbeit', { at: [960, 540, 400], rot: -3, frage: k.p01(q + .05, q + .6, 'lin') });
    const u = k.p01(q + .05, q + .6, 'lin'), hx = u > 0 && u < 1 ? 1140 + Math.sin(u * 5.2) * 48 + u * 24 : 1210, hy = u > 0 && u < 1 ? 640 + u * 100 : 690 + Math.sin(k.t * 7) * 12; k.sfx('swish', q + .05, .5);
    k.draw(c => { c.save(); c.translate(hx, hy); c.save(); c.translate(56, -26); c.rotate(.75); c.scale(1.5, 1.5); P.draw(c, 'schule_stift'); c.restore(); tube(c, [520, 520], [300, 200], [128, 40], 118, DUH, { lw: 11 }); hand(c, 'grip', 82, 6, Math.PI * 1.12, 1, 2.1, HAUT); c.restore(); });
  });
  S([2, 'Ahnung'], 'klasse_b', { blur: 5, off: .3 }, k => {
    k.cam([[0, 960, 480, 1.5], [k.d, 960, 470, 1.62]]); const g = .32; k.sfx('ding', g, .7);
    k.actor('du10', { at: [960, 1210, 620], emo: [[0, 'scared'], [g, 'smug']], arms: [[0, 'shrug'], [g, { L: [.24, .95, 'relax'], R: [.9, -.72, 'pointup', 0, 'back'] }]], look: [[0, -.8, 0], [.2, .8, 0], [g, 0, 0]], tilt: [[0, -6], [g - .1, 4], [g + .1, 0]] });
    k.fx('mark', { at: [700, 330], ch: '?', t0: .1, dur: g - .1, rot: -14 }); k.fx('mark', { at: [1230, 330], ch: '?', t0: .25, dur: g - .25, rot: 14 });
  });
  // Bein hoch, Buch holen
  S([2, 'Also'], 'klasse_a', k => {
    const f = k.w('Bein') - .1, b = k.w('Mathebuch'); k.freeze([[f, 99]], { from: [800, 1000] }); k.cam([[0, 900, 560, 1.15], [f + .1, 900, 570, 1.2], [b - .2, 1330, 600, 1.45], [k.d, 1340, 590, 1.6]]);
    lehrer(k, { at: 'tafel', dx: -240, s: 1.12, yaw: .4, emo: 'annoyed', arms: { L: [.24, .95, 'relax'], R: [.88, -.5, 'pointup'] }, talk: k.wkf([[0, .2], [.3, .7], [.6, .2]]) });
    k.actor('kind3', { at: [180, 1420, 520], back: true, yaw: .2, arms: 'up', shadow: false }); k.prop('schule_knuell', { at: [k.wkf([[0, 400], [1, 470, 'lin']]), k.wkf([[0, 620], [.5, 400, 'out'], [1, 470, 'in']]), 420] });
    if (k.t < b) k.sfx('hop', 0, .01); k.hopSfx(f + .2, b - .25, 2.8, .6); k.sfx('swish', b - .1, .6); k.sfx('pop', b, .6);
    k.actor('du10', { at: [[0, 'mitte>rechts@.0'], [f + .2, 'mitte>rechts@.0'], [b - .3, 'mitte>rechts@.86', 'lin']], dx: -150, s: 1.12, legs: [[0, 'stand'], [f - .1, 'high'], [f + .25, 'hop'], [b - .25, 'high']], freq: 2.8, yaw: [[f, 0], [f + .3, .8], [b + .1, .8], [b + .35, 0]], arms: [[0, 'down'], [f - .1, 'balance'], [b - .3, 'reach'], [b, { L: [.24, .95, 'relax'], R: [1.02, -.1, 'grip', 0, 'front'] }]], hold: [[0, null], [b - .02, { R: { p: 'schule_mathe', y: -46, s: 1.15 } }]], emo: [[0, 'determined'], [f + .1, 'smile'], [b, 'joy']], lean: [[b - .5, 0], [b - .2, 26], [b, 20], [b + .2, 0]] });
  });
  // Lesen – Seiten fliegen
  const blatt = (k, rate) => (k.t * rate) % 1;
  const lesen = (k, o) => k.actor('du10', { legs: 'oneleg', arms: { L: [-.02, .5, 'grip', 0, 'front'], R: [-.02, .5, 'grip', 0, 'front'] }, hold: { L: { p: 'schule_buch', x: 55, y: -10, s: 1.1, f: blatt(k, o.rate || 3), dicke: o.dicke || 0 } }, ...o });
  const zaehler = (k, a, b, t1, pos) => { const n = Math.round(a + (b - a) * clamp(k.t / t1)); k.text('SEITE ' + n, { at: pos || [1560, 170], size: 96, color: '#ffd23e', rot: 4, style: 'none' }); };
  S([2, 'und'], 'klasse_a', { blur: 3 }, k => {
    k.freeze(true); k.mood('schleich'); k.cam([[0, 960, 600, 1.4], [k.d, 960, 580, 1.56]]); lehrer(k, { at: 'tafel', dx: -150, s: 1.12, yaw: .4, emo: 'annoyed', arms: { L: [.24, .95, 'relax'], R: [.88, -.5, 'pointup'] }, talk: .5 }); k.prop('schule_knuell', { at: [1370, 640, 420] });
    lesen(k, { at: [960, 1050, 470], rate: 2.6, dicke: .1, emo: 'curious', look: [Math.sin(k.t * 9) * .9, .8], pitch: .25 }); for (let i = 0; i < 4; i++) k.sfx('paper', i * .38, .5); zaehler(k, 1, 38, k.d, [1500, 200]);
  });
  // Komplett: Zeitraffer in Posen (sitzen verboten)
  S([2, 'Komplett'], 'klasse_a', k => {
    k.freeze(true); const T = k.d / 3, i = Math.min(2, Math.floor(k.t / T)); const c = [[760, 590, 1.5], [1230, 600, 1.45], [520, 640, 1.45]]; k.cam([[0, ...c[0]], [T - .001, 770, 580, 1.56], [T, ...c[1], 'hold'], [2 * T - .001, 1240, 590, 1.5], [2 * T, ...c[2], 'hold'], [k.d, 530, 630, 1.52]]); for (let j = 0; j < 3; j++) { k.sfx('pop', j * T, .6); k.sfx('paper', j * T + .1, .6); }
    lehrer(k, { at: 'tafel', dx: -60, dy: 40, s: 1.25, yaw: .4, emo: 'annoyed', arms: { L: [.24, .95, 'relax'], R: [.88, -.5, 'pointup'] }, talk: .5 });
    k.actor('kind2', { at: [1370, 985, 345], yaw: -.4, emo: 'think', arms: 'think', s: 1.05 });
    if (i === 0) lesen(k, { at: [920, 900, 300], s: 1.05, lean: -13, rate: 3, dicke: .3, emo: 'think', yaw: .3, look: [.2, .8] });       // lehnt an der Lehrerin
    if (i === 1) lesen(k, { at: [1130, 1000, 350], s: 1.05, legs: 'high', rate: 3, dicke: .55, emo: 'tired', yaw: -.3, tilt: -12, look: [0, .8] });
    if (i === 2) { k.actor('kind3', { at: [760, 985, 345], yaw: -.4, emo: 'curious', arms: 'crossed' }); lesen(k, { at: [420, 1000, 350], s: 1.05, rate: 3, dicke: .75, emo: 'tired', lean: 10, tilt: 14, yaw: .3, look: [0, .8] }); }
    const n = Math.round([52, 96, 141][i] + (k.t % T) / T * 30); k.text('SEITE ' + n, { at: [1650, 170], size: 96, color: '#ffd23e', rot: 4, style: 'none' });
  });
  S([2, 'Alle'], 'klasse_a', { blur: 6 }, k => {
    k.freeze(true); const z = k.w('Seiten') + .15; k.cam([[0, 960, 540, 1.3], [k.d, 960, 520, 1.5]]);
    for (let i = 0; i < 15; i++) { const u = k.t * 1.5 + rnd(i) * 1.6 - .3; if (u > 0 && k.t < z + .5) k.prop('schule_seite', { at: [960 + (rnd(i + 5) - .5) * 1700 * u * .8, 800 - 700 * u + u * u * 260, 420], rot: u * 200 * (i % 2 ? 1 : -1), free: true, s: .8 + rnd(i + 2) * .6 }); }
    for (let i = 0; i < 6; i++) k.sfx('paper', i * .16, .5); k.sfx('thud', z, .8);
    k.actor('du10', { at: [960, 1100, 560], legs: 'oneleg', emo: [[0, 'dizzy'], [z, 'tired']], sp: { bags: 1 }, look: [0, .6], tilt: [[0, -6], [.5, 6], [1, -4], [z, 0]], arms: { L: [-.02, .56, 'grip', 0, 'front'], R: [-.02, .56, 'grip', 0, 'front'] }, hold: { L: k.t < z ? { p: 'schule_buch', x: 55, y: 0, s: 1.1, f: blatt(k, 7), dicke: .95 } : { p: 'schule_mathe', x: 55, y: 0, s: 1.35 } } });
    const n = Math.round(172 + 28 * clamp(k.t / (z - .1))); k.text('SEITE ' + n, { at: [1530, 170], size: n === 200 ? 124 : 96, color: n === 200 ? '#ff5d73' : '#ffd23e', rot: 4, style: 'none' }); if (k.t > z) k.fx('dust', { x: 960, y: 900, t0: z, s: 1.6 });
  });
  // Drei minus
  S(3, 'klasse_b', k => {
    const g = k.w('Drei'); k.mood('froehlich'); k.cam([[0, 960, 520, 1.12], [g, 960, 540, 1.25], [g + .3, 1050, 530, 1.3], [k.d, 1055, 530, 1.34]]); k.sfx('suspense_hit', g, .6); k.sfx('swish', .1, .5); k.shake(g, .3, 14); klasse(k);
    k.actor('du10', { at: 'pult', dx: -190, dy: -90, emo: [[0, 'proud'], [.5, 'star'], [g + .2, 'surprised'], [g + .8, 'deadpan']], arms: [[0, 'hips'], [g, 'down']], yaw: [[0, 0], [g, .35]], look: [[0, .5, 0], [g, .8, .2]] }); k.fg();
    lehrer(k, { at: [1610, 1290, 520], yaw: -.7, emo: 'neutral', arms: { L: [.95, .1, 'grip', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }, dx: [[0, 360], [.4, 0, 'out']], hold: { L: { p: 'schule_note', s: .8, x: -24, y: -110, rot: [[g, 3], [g + .1, -5], [g + .3, 3]], g: k.t > g - .05 ? 1 + .8 * (1 - k.p01(g - .05, g + .15, 'out')) : 0 } } });
  });
  S([3, 'An'], 'klasse_b', { blur: 5 }, k => {
    k.cam([[0, 900, 500, 1.35], [k.d, 890, 495, 1.46]]); k.sfx('tick', .1, .5); k.sfx('tock', .6, .5); k.sfx('tick', 1.1, .5);
    k.actor('du10', { at: [800, 1200, 620], emo: 'deadpan', sp: { bags: 1 }, yaw: .12, look: [[0, .8, .2], [k.w('nicht') - .1, .8, .2], [k.w('nicht') + .1, 0, 0]], arms: { L: [.24, .95, 'relax'], R: [.95, .02, 'grip', 0, 'front'] }, hold: { R: { p: 'schule_note', s: .7, y: -100, x: 60, rot: 5, g: 1 } } });
  });

  // ================= Nebenwirkungen =================
  S(4, 'kinderzimmer_a', k => {
    const r = k.w('Nebenwirkungen'); k.mood('neugierig'); k.cam([[0, 960, 600, 1.15], [r, 960, 605, 1.18], [r + .5, 960, 620, 1.24], [r + .7, 960, 625, 1.24], [k.d, 960, 740, 1.7]]); k.sfx('slide_down', r, .5);
    k.actor('du10', { at: [960, 1060, 470], sp: RAD, legs: 'stand', arms: [[0, 'balance'], [.7, 'behind'], [r, 'shrug']], emo: [[0, 'happy'], [.7, 'smile'], [r, 'surprised'], [r + .8, 'confused']], look: [[r - .1, 0, 0], [r, 0, 1]], pitch: [[r - .1, 0], [r + .1, .6]], mid: radbein(k, 44 + 8 * k.p01(r, r + .3, 'back')) });
  });
  S([4, 'Dein'], 'kinderzimmer_a', { blur: 3 }, k => {
    k.freeze(true); k.cam([[0, 900, 640, 1.18], [k.d, 900, 655, 1.28]]); const f = 2.5, n = Math.floor(k.t * f); k.hopSfx(0, k.d, f, .7); for (let i = 1; i < 6; i++) k.sfx('squeak', i / f, .25 + i * .05);
    const w = 22 + Math.min(32, (n + EASE.back(clamp((k.t * f - n) / .5))) * 5.4); const p = k.actor('du10', { at: [890, 1070, 480], sp: RAD, legs: 'hop', freq: f, arms: 'balance', emo: 'strain', mid: radbein(k, w, { one: 1 }) });
    for (let i = 1; i < 7; i++) k.fx('dust', { x: 880, y: 1065, t0: i / f, free: true });
  });
  S([4, 'Es'], 'kinderzimmer_a', k => {
    const r = k.w('Radprofi'); k.cam([[0, 930, 640, 1.3], [r - .1, 930, 660, 1.4], [r + .15, 890, 760, 1.6], [r + .6, 885, 770, 1.64], [r + .75, 860, 900, 2.6], [k.d, 860, 900, 2.75]]); k.sfx('tada', r, .6); k.sfx('bell', r + .5, .6); k.sfx('streng', .3, .4);
    const fl = k.kf([[0, 0], [r - .2, 0], [r, 1.6, 'back'], [r + .3, .5], [r + .6, 1.6], [r + .9, .5], [k.d, 1]]);
    k.actor('du10', { at: [930, 1060, 470], sp: RAD, legs: 'stand', arms: 'behind', emo: [[0, 'curious'], [r, 'proud']], look: [-.4, .9], yaw: -.15, lean: [[0, 0], [r, 5]], mid: radbein(k, 54, { flex: fl }) });
    if (k.t > r) for (let i = 0; i < 3; i++) { const u = (k.t * 1.6 + i / 3) % 1, x = 780 + i * 20 - (i === 1 ? 40 : 0), y = 830 + i * 62; k.draw(c => { c.globalAlpha = Math.sin(u * 3.14); c.translate(x, y); c.scale(u + .4, u + .4); shape(c, poly([[0, -26], [6, -6], [26, 0], [6, 6], [0, 26], [-6, 6], [-26, 0], [-6, -6]]), '#ffffff', { lw: 5, sh: false }); }); }
  });
  S([4, 'Dein', 2], 'kinderzimmer_a', k => {
    const z = k.w('zehn'); k.cam([[0, 870, 930, 2.8], [.3, 985, 940, 2.9], [k.d, 990, 940, 3.05]]); k.sfx('boing', z, .7); k.sfx('squeak', .2, .4);
    k.actor('du10', { at: [930, 1060, 470], sp: { ...RAD, plaster: undefined }, legs: 'stand', arms: 'behind', emo: 'deadpan', mid: (c, i) => { radbein(k, 54)(c, i); const g = i.B.tw * .27, x = (g + i.hip[0] + i.B.tw * .22) / 2 + 6, y = i.hip[1] * .43, w = Math.sin(k.t * 22) * 4 * (k.t > z - .1 ? 1 : .3); shape(c, ell(x + w, y, 15, 15), HAUT, { lw: 7, shW: 8 }); c.save(); c.translate(x + w, y - 2); c.rotate(-.5); shape(c, rr(-17, -6, 34, 13, 6), '#ff9ec2', { lw: 5, sh: false }); c.restore(); } });
    k.text('10', { at: [1500, 520], size: 190, color: '#ffd23e', rot: 6, t0: z - .05 });
  });
  // Schuhladen
  S(5, 'schuhladen_a', k => {
    k.cam([[0, 960, 600, 1.16], [k.d, 1000, 650, 1.4]]); k.sfx('ding', 0, .5);
    k.actor('mama', { at: 'links', dx: 60, yaw: .5, emo: 'smile', arms: 'hips' });
    k.actor('du10', { at: 'mitte', dx: -30, s: 1.08, sp: RAD, legs: 'stand', arms: 'behind', emo: [[0, 'neutral'], [1, 'awkward']], yaw: .2, look: [.6, .5], mid: radbein(k, 54) });
    k.actor('verkaeufer', { at: 'rechts', dx: -230, legs: 'kneel', yaw: -.6, emo: 'smile', arms: { L: [.62, .92, 'grip', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }, hold: { L: { p: 'schule_mass', s: 1.1, x: -30, y: 26 } }, lean: [[0, 0], [1, -6]], look: [-.4, -.4] });
  });
  S(6, 'schuhladen_a', { blur: 3 }, k => {
    const e = k.le(6); k.cam([[0, 860, 500, 1.36], [e + .1, 860, 500, 1.42], [k.d, 860, 500, 1.46]]); k.sfx('bass_drop', e + .1, .35);
    k.actor('mama', { at: [700, 1190, 470], yaw: [[0, .4], [e, 0]], emo: 'deadpan', arms: [[0, 'down'], [k.w('Rechts') - .05, { L: [.6, -.02, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }], [k.w('links') - .1, { L: [.6, -.02, 'grip', 0, 'front'], R: [.6, .02, 'grip', 0, 'front'] }]], hold: [[0, null], [k.w('Rechts') - .05, { L: { p: 'schule_schuh', s: 1.35, y: -30, x: -30 } }], [k.w('links') - .1, { L: { p: 'schule_schuh', s: 1.35, y: -30, x: -30 }, R: { p: 'schule_schuh', s: .5, y: -26 } }]] });
    k.actor('du10', { at: [1300, 1210, 480], yaw: -.2, emo: 'deadpan', look: [[0, -.7, -.4], [e, 0, 0]], arms: 'down' });
  });
  // ================= Friseur =================
  const umhang = (c, { neck, hip, B }) => { shape(c, smooth([[neck[0] - 34, neck[1] + 2], [neck[0] + 34, neck[1] + 2], [neck[0] + B.tw * .9, neck[1] + 90], [neck[0] + B.tw * 1.1, hip[1] + 60], [neck[0], hip[1] + 84], [neck[0] - B.tw * 1.1, hip[1] + 60], [neck[0] - B.tw * .9, neck[1] + 90]]), '#ff9ec2', { shW: 30 }); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(neck[0] - 90 + (i * 53 % 190), neck[1] + 60 + (i * 37 % 150), 9, 0, 7); c.fillStyle = col('#ffffff'); c.fill(); } shape(c, rr(neck[0] - 40, neck[1] - 8, 80, 24, 11), '#ffffff', { lw: 7, shW: 8 }); };
  S(7, 'flur_a', { blur: 4 }, k => {
    const p = k.we('was'); k.cam([[0, 960, 470, 1.35], [k.d, 960, 470, 1.5]]); k.sfx('slide_up', .1, .5); k.sfx('whoosh2', p, .5); k.mood('froehlich');
    const g = k.kf([[0, .05], [p - .1, 1.05, 'back'], [k.d, 1.15]]), puff = k.t > p ? Math.sin(clamp((k.t - p) / .6) * 3.14) : 0;
    k.actor('du10', { at: [960, 1230, 620], emo: [[0, 'curious'], [p, 'annoyed']], arms: 'down', tilt: [[0, 0], [p, 0], [p + .15, -8], [p + .5, 4]], squash: puff * .05, overHead: zottel(k, g * (1 - .2 * puff)) });
  });
  S([7, 'Du'], 'friseur_a', k => {
    k.cam([[0, 960, 540, 1.2], [k.d, 1000, 520, 1.42]]); const C = [.5, 1.15, 1.75]; let u = 1.1; for (const c of C) if (k.t > c) { const v = k.t - c; u = v < .12 ? 1.1 * (1 - v / .12) : Math.min(1.1, .02 + Math.max(0, v - .22) * 3.4); } if (k.t > C[2] + .12) u = .02;
    C.forEach(c => { k.sfx('swish', c, .8); k.sfx('pop', c + .25, c === C[2] ? 0 : .5); });
    const d = k.actor('du10', { at: 'stuhlsitz', dy: 60, s: 1.15, legs: 'sit', seat: 26, dangle: 1, shadow: false, arms: 'lap', emo: [[0, 'annoyed'], [C[0], 'surprised'], [C[1], 'deadpan'], [C[2], 'tired']], front: umhang, overHead: zottel(k, u) });
    k.actor('friseur', { at: 'stuhl', dx: 400, dy: 20, yaw: -.6, emo: 'joy', arms: { L: [.86, [0, 1, 2].some(i => k.t > C[i] - .1 && k.t < C[i] + .15) ? -.5 : -.2, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: { p: 'schule_schere', rot: -70, s: 1.1, a: .12 + .3 * Math.abs(Math.sin(k.t * 14)) } }, lean: [[0, 0], [C[0], -8], [.8, 0], [C[1], -8], [1.45, 0], [C[2], -8]] });
    C.forEach((c, j) => { const t = k.t - c; if (t < 0 || t > 1) return; for (let i = 0; i < 16; i++) { const a = 1.9 + rnd(i + j * 20) * 3.9, v = 300 + rnd(i + 9) * 520; k.prop('schule_locke', { at: [d.head[0] + Math.cos(a) * (110 + v * t * 1.4), d.head[1] - 130 + Math.sin(a) * v * .7 * t + 700 * t * t, 420], rot: t * 500 + i * 40, s: 1.3 }); } });
  });
  S([7, 'Dreimal'], 'friseur_a', { blur: 8 }, k => {
    const a = [k.w('Dreimal') + .1, k.w('im') + .02, k.w('März') + .08], n = a.reduce((s, t) => s + clamp((k.t - t + .12) / .12), 0); k.cam([[0, 960, 540, 1.1], [k.d, 960, 540, 1.2]]); a.forEach(t => { k.sfx('thud', t, .8); k.sfx('swish', t, .4); k.shake(t, .16, 12); });
    k.prop('schule_kalender', { at: [960, 560, 420], rot: -2 + Math.sin(k.t * 3), n, s: 1.05 });
  });
  // ================= Jule =================
  S(8, 'flur_a', { blur: 3 }, k => {
    const b = k.w('beste'); k.mood('gemuetlich'); k.cam([[0, 970, 560, 1.25], [k.d, 970, 550, 1.4]]); k.sfx('heart', b, .5);
    k.actor('du10', { at: [690, 1190, 520], yaw: .25, arms: { L: [.24, .95, 'relax'], R: [.55, -.05, 'relax', 0, 'back'] }, emo: [[0, 'smile'], [b, 'joy']], tilt: [[0, 0], [b, 9]], dx: [[0, -120], [.35, 0, 'back']] });
    k.actor('jule10', { at: [1250, 1190, 520], yaw: -.25, arms: { R: [.24, .95, 'relax'], L: [.92, .3, 'peace', 0, 'front'] }, emo: [[0, 'happy'], [b, 'laugh']], tilt: [[0, 0], [b, -9]], dx: [[0, 120], [.35, 0, 'back']] });
    k.sfx('thud', .3, .3);
  });
  S([8, 'Ihr'], 'kinderzimmer_a', { blur: 14, tint: '#cfeee6' }, k => {
    const g = .5, e = k.w('elf'), n = k.w('nach'); k.cam([[0, 960, 560, 1.08], [k.w('sie') - .1, 960, 550, 1.14], [e + .2, 1010, 550, 1.2], [k.d, 1020, 550, 1.26]]); k.sfx('plopp', g - .05); k.sfx('plopp', n + .05); k.sfx('tick', e, .7); k.sfx('tick', e + .25, .7); k.sfx('tick', e + .5, .7);
    const J = k.E.cast.jule10, bett = (x, name, farbe, t0, sp) => { k.prop('schule_bettchen', { at: [x, 780, 400], teil: 'hinten', s: 1.35 }); if (k.t > t0 - .3) k.actor('du1', { at: [x, 850, 560], sp, legs: 'sitfloor', shadow: false, dy: [[t0 - .3, -900], [t0, 0, 'in'], [t0 + .12, -40, 'out'], [t0 + .28, 0, 'in']], arms: [[0, 'up'], [t0 + .2, 'cheer'], [t0 + .9, 'lap']], emo: [[0, 'shocked'], [t0 + .1, 'happy']], look: [[0, 0, 0], [t0 + .5, 0, 0], [t0 + .8, x < 960 ? 1 : -1, 0]], yaw: [[t0 + .5, 0], [t0 + .8, x < 960 ? .4 : -.4]] }); k.prop('schule_bettchen', { at: [x, 780, 400], teil: 'vorne', label: name, color: farbe, s: 1.35 }); };
    k.actor('schwester', { at: [960, 1090, 370], yaw: [[0, -.4], [1.4, -.4], [1.9, 0], [n - .3, 0], [n + .1, .5]], look: [[0, -.5, .2], [e - .1, 0, 0], [e, 0, -.8], [n - .2, 0, 0], [n, .6, .2]], emo: [[0, 'happy'], [g, 'joy'], [e, 'curious'], [n + .1, 'joy']], arms: [[0, 'front'], [g, 'lap'], [1.6, 'front'], [n + .1, 'lap']], dy: [[g, 0], [g + .15, -24, 'out'], [g + .3, 0, 'in']] });
    bett(500, 'DU', '#6fd0c4', g, {}); bett(1420, 'JULE', '#ffd23e', n + .1, { ...J, h: undefined, build: 'baby', voice: 'X', outfit: 'tshirt', top: '#ffd23e', pattern: undefined, earring: 0, shoes: '#ffffff', free: false });
    const m = 4 + 11 * k.p01(e, n + .1); k.prop('schule_uhr', { at: [960, 300, 500], dy: -95, h: 10, m, sek: m * 60, color: '#3fb7a5' });
    k.text('+ 11 MIN', { at: [1240, 200], size: 100, color: '#ffd23e', t0: e, rot: -3 });
  });
  const marke = (k, u, y) => k.draw(c => { line(c, [[968, y], [968 + 90 * u, y - 2]], 11, '#3a4fae'); });
  const MY = 214; // neue Marke
  S([8, 'Sie', 2], 'flur_b', k => {
    k.cam([[0, 1000, 560, 1], [k.d, 1000, 480, 1.13]]); const m = k.w('Türrahmen') + .1; k.sfx('swish', m, .6); marke(k, k.p01(m, m + .3), MY);
    k.actor('du10', { at: [640, 1400, 750], yaw: .1, emo: 'proud', arms: 'behind', pitch: -.1 });
    k.actor('jule10', { at: [1370, 1130, 750], sp: { dims: { arm: [112, 108] } }, yaw: -.5, look: [-.4, -.7], emo: 'determined', arms: { L: [.62, -.8, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: { p: 'schule_stift', rot: 130, s: 1.3, y: -20, x: -10 } }, lean: [[0, 0], [m - .1, -5]] });
    k.prop('schule_lineal', { at: [800, MY + 6, 560], s: 1.3 });
  });
  S(9, 'flur_b', { blur: 2 }, k => {
    const s = k.w('Seit') - .1; k.cam([[0, 1115, 580, 1.17], [s, 1110, 580, 1.2], [s + .3, 1105, 585, 1.27], [k.d, 1105, 585, 1.31]]); marke(k, 1, MY); k.sfx('gasp', 0, .4);
    k.actor('du10', { at: [640, 1400, 750], yaw: [[0, .1], [s, .5]], look: [[0, 0, 0], [s, .8, 0]], emo: [[0, 'smile'], [s, 'awkward']], arms: 'behind' });
    k.actor('jule10', { at: [1390, 1330, 750], yaw: -.35, emo: [[0, 'surprised'], [s, 'curious'], [k.w('denn'), 'confused']], arms: [[0, { L: [.8, -.4, 'grip', 0, 'front'], R: [.6, -.3, 'open'] }], [s, 'hips']], hold: { L: { p: 'schule_stift', rot: 80, s: 1.1 } }, look: [-.7, 0], lean: [[s, 0], [s + .2, -7]], dy: [[0, 0], [.2, -24, 'out'], [.4, 0, 'in']] });
  });
  S(10, 'flur_b', { blur: 5 }, k => {
    const f = k.w('Freitag'); k.cam([[0, 760, 575, 1.34], [k.d, 755, 578, 1.44]]); marke(k, 1, MY); k.sfx('tick', k.we('Freitag') + .2, .5);
    k.actor('du10', { at: [660, 1400, 750], yaw: .15, emo: 'deadpan', look: [[0, .7, 0], [f, 0, 0]], arms: 'behind' });
  });
  S(11, 'flur_b', { blur: 3 }, k => {
    const z = k.w('Du') - .2; k.cam([[0, 1000, 600, 1.08], [z, 1000, 600, 1.12], [z + .5, 890, 580, 1.32], [k.d, 885, 580, 1.38]]); k.sfx('laugh', 0, .8);
    const b = f => Math.abs(Math.sin(k.t * f)) * -14;
    k.actor('jule10', { at: [1360, 1370, 740], yaw: -.2, emo: 'laugh', arms: { L: [-.3, .5, 'open', 0, 'front'], R: [-.2, .6, 'open', 0, 'front'] }, lean: Math.sin(k.t * 9) * 5, tilt: Math.sin(k.t * 7) * 6, dy: b(11) });
    k.actor('du10', { at: [680, 1390, 740], yaw: [[z, .2], [z + .4, 0]], emo: [[0, 'laugh'], [z, 'smile'], [z + .5, 'sad']], arms: [[0, { L: [-.2, .6, 'open', 0, 'front'], R: [-.3, .5, 'open', 0, 'front'] }], [z, 'down']], lean: [[0, -4], [.3, 5], [.6, -4], [.9, 4], [z, 0]], look: [[z, 0, 0], [z + .2, .7, 0], [z + .8, .2, .9]], dy: k.t < z ? b(12) : 0 });
  });

  // ================= Abend =================
  const NACHT = { amb: [.88, .83, .97] };
  // Tuer-Ausschnitt: Opa im Flur, nur durch die offene Tuer zu sehen
  const opaFlur = (k, o) => { const c = k.ctx; c.save(); c.beginPath(); c.rect(961, 306, 194, 560); c.clip(); const A = k.rec0.amb, L = k.R.Look.amb; k.R.Look.amb = [1, .93, .78]; const r = k.actor('opa', { at: 'flur', free: true, s: 1, hold: { R: { p: 'cup', steam: 1 } }, arms: { R: [-.3, .34, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, ...o }); k.R.Look.amb = L; c.restore(); return r; };
  const still = k => { k.prop('schule_uhr', { at: [865, 330, 270], h: 8, m: 40, sek: 22 }); k.prop('schule_flieger', { at: [700, 520, 330], rot: -16 }); }; // steht!
  S(12, 'kinderzimmer_b', NACHT, k => {
    k.trans('fade', .5); k.mood('ruhig'); k.sfx('squeak', .7, .25); k.sfx('squeak', 1.5, .2); k.cam([[0, 940, 560, 1.5], [k.d, 1000, 545, 1.95]]);
    still(k); const X = k.kf([[0, -190], [.3, -190], [1.9, -10, 'out']]); opaFlur(k, { dx: X, wheel: X / 60, yaw: [[0, .8], [1.8, .8], [2.2, .34]], emo: [[0, 'neutral'], [2, 'curious']], look: [[0, .3, 0], [1.6, .3, 0], [2, -.9, .3]] });
  });
  S([12, 'Du'], 'kinderzimmer_b', NACHT, k => {
    k.cam([[0, 960, 560, 1.06], [2.2, 960, 575, 1.12], [2.6, 830, 640, 1.32], [k.d, 830, 650, 1.4]]); still(k); opaFlur(k, { dx: 10, yaw: -.2, emo: 'neutral', look: [-.8, .3] });
    k.actor('du10', { at: 'mitte', dx: -330, s: 1.1, legs: 'oneleg', yaw: .35, look: [.9, -.5], emo: [[0, 'neutral'], [k.w('Nur'), 'tired']], arms: [[0, 'behind'], [k.w('Nur'), 'shrug'], [k.w('Aus') - .1, 'hipL']], sp: { top: '#5a6fc0', top2: '#8fa3e6', pants: '#5a6fc0', shoes: '#ffffff', outfit: 'tshirt', pattern: 'stripes' } });
  });
  S(13, 'kinderzimmer_b', { ...NACHT, blur: 1 }, k => {
    k.cam([[0, 1050, 540, 2.2], [k.d, 1050, 535, 2.4]]); still(k); opaFlur(k, { dx: -10, dy: 20, s: 1.12, yaw: -.2, emo: 'smile', look: [-.7, .2] });
  });
  S(14, 'kinderzimmer_b', { ...NACHT, blur: 3 }, k => {
    k.cam([[0, 860, 480, 1.4], [k.d, 850, 475, 1.52]]); const w = k.w('ich') - .05; k.prop('schule_flieger', { at: [430, 300, 460], rot: -16 }); opaFlur(k, { dx: 10, yaw: -.2, emo: 'smug', look: [-.8, .3] });
    k.actor('du10', { at: [700, 1190, 620], legs: 'oneleg', yaw: [[0, .3], [w, .1]], look: [[0, .7, 0], [w, 0, -.9], [w + .5, 0, 0]], emo: [[0, 'deadpan'], [w, 'annoyed'], [w + .5, 'smile']], arms: 'behind', sp: { top: '#5a6fc0', top2: '#8fa3e6', pants: '#5a6fc0', shoes: '#ffffff', outfit: 'tshirt', pattern: 'stripes' } });
  });
  S(15, 'kinderzimmer_b', NACHT, k => {
    const h = k.w('hebt'), z = k.w('Zwei'); k.cam([[0, 1050, 560, 2.1], [h, 1050, 570, 2.2], [z + .3, 1050, 590, 2.45], [z + 1, 1040, 550, 1.7], [k.d, 1000, 545, 1.5]]); still(k); k.sfx('tick', z, .5);
    const y = k.kf([[0, .4], [h, .4], [h + .5, .24]]); opaFlur(k, { dx: -10, dy: 20, s: 1.12, yaw: -.15, emo: [[0, 'neutral'], [h + .3, 'smug']], look: [-.6, .3], arms: { R: [-.3, y, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] } });
    k.text('2 cm', { at: [1420, 640], size: 120, t0: z, t1: z + 1.5, color: '#ffd23e', rot: 4 });
  });
};
