// Kapitel 7, Version 2 – Schule: Socke, Ei, Mathearbeit, Radprofi-Bein, Friseur, Jule, Abend mit Opa.
// Echte Kamera: Fahrten cs* in sets/fahrten/{kinderzimmer,klasse,kueche,schuhladen,friseur,flur,krankenhaus}.py.
// Abends steht die Zeit (Flieger in der Luft, Uhr 8:40), nur DU und Opa bewegen sich: noch merkt es keiner.
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand, Look }) => {
  const DUH = '#1f9d8f', HAAR = '#7a3b1e', HAUT = '#e9b48a', D = Math.PI / 180;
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
  const umhang = (c, { neck, hip, B }) => { shape(c, smooth([[neck[0] - 34, neck[1] + 2], [neck[0] + 34, neck[1] + 2], [neck[0] + B.tw * .9, neck[1] + 90], [neck[0] + B.tw * 1.1, hip[1] + 60], [neck[0], hip[1] + 84], [neck[0] - B.tw * 1.1, hip[1] + 60], [neck[0] - B.tw * .9, neck[1] + 90]]), '#ff9ec2', { shW: 30 }); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(neck[0] - 90 + (i * 53 % 190), neck[1] + 60 + (i * 37 % 150), 9, 0, 7); c.fillStyle = col('#ffffff'); c.fill(); } shape(c, rr(neck[0] - 40, neck[1] - 8, 80, 24, 11), '#ffffff', { lw: 7, shW: 8 }); };

  // ---------- Helfer ----------
  const du = (k, o) => k.actor('du10', { ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const mama = (k, o) => k.actor('mama', { ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const lehrer = (k, o = {}) => k.actor('m1', { ruhig: true, noblink: true, emo: 'annoyed', ...o, sp: { build: 'woman', h: 1.7, hair: 'bun', hairC: '#9aa0b8', glasses: 'square', glassC: '#e23b7a', outfit: 'cardigan', top: '#7b4fc0', top2: '#ffe9f2', pattern: undefined, hat: undefined, wrinkles: .8, bags: .9, skin: '#efc3a2', nose: 'haken', pants: '#4a3a78', ...(o.sp || {}) } });
  const zottel = (k, u) => c => P.draw(c, 'schule_mop', { k: u }, k.t);
  const SOCKE = a => c => { c.save(); c.translate(58, -196); c.rotate(.5 + a); c.scale(1.55, 1.55); P.draw(c, 'schule_socke'); c.restore(); };
  const HAENGT = { L: [.2, .92, 'relax'], R: [.2, .92, 'relax'] };
  // Socke links, nackter Fuss rechts; Fuesse wie in rig2 (stand / high / hop)
  const fuesse = (k, pose) => (c, { B, dreh }) => {
    const s = Math.sin(dreh * D), z = Math.cos(dreh * D), g = B.tw * .27, L = B.leg, q = B.lw / 60, r = s < -.1 ? -1 : 1, F = pose === 'stand' ? [[-g, 0, 0], [g, 0, 0]] : pose === 'high' ? [[-g * .15, 0, 0], [g, L * .62, L * .34]] : [[-g * .15, 0, 0], [g * (1.15 + .25 * Math.abs(z)), L * .44, L * (.02 - .16 * Math.abs(s))]];
    F.forEach(([l, u, v], i) => { c.save(); c.translate(l * z + v * s, -u + (v * z - l * s) * .12 - 14 * q); c.scale((Math.abs(s) < .1 ? (i ? 1 : -1) : r) * q * 1.3, q * 1.3); if (!i) { shape(c, smooth([[-24, -44], [22, -44], [26, -16], [56, -6], [58, 14], [-22, 14]]), '#ffcf4a', { lw: 5, shW: 8 }); shape(c, rr(-27, -54, 52, 15, 6), '#e8553c', { lw: 4, sh: false }); } else { shape(c, smooth([[-20, -34], [18, -34], [26, -14], [52, -4], [54, 14], [-20, 14]]), HAUT, { lw: 5, shW: 8 }); for (const x of [40, 30]) line(c, [[x, 2], [x + 1, 11]], 3); } c.restore(); }); };
  // Radprofi-Bein ueber dem Standbein (Seite L), dreht mit; w = halbe Breite
  const radbein = (k, w, o = {}) => (c, { hip, B, dreh }) => {
    const s = Math.sin(dreh * D), z = Math.cos(dreh * D), r = s < -.12 ? -1 : s > .12 ? 1 : -1, g = B.tw * .27, cx0 = hip[0] - B.tw * .22 * z, cx1 = (o.one ? -g * .3 : -g * 1.2) * z, y0 = hip[1] + 2, H = -20 - y0, X = u => cx0 + (cx1 - cx0) * u, Y = u => y0 + H * u, W = w * (1 + .1 * (o.flex || 0)), m = r > 0 ? -1 : 1, q = (u, v) => [X(u) + m * W * v, Y(u)];
    shape(c, smooth([q(0, -.86), q(.2, -1.16), q(.36, -1), q(.47, -.62), q(.62, -1.02), q(.76, -.74), q(.96, -.4), q(.96, .4), q(.78, .62), q(.64, .88), q(.47, .58), q(.34, .9), q(.16, .94), q(0, .7)]), HAUT, { shW: W * .55 });
    const a = Math.min(1, (w - 24) / 22); if (a > 0) { const f = `rgba(120,55,60,${.6 * a})`; for (const p of [[q(.22, -.1), q(.33, -.35), q(.42, -.3)], [q(.24, .5), q(.34, .42), q(.42, .3)], [q(.49, -.22), q(.52, 0), q(.49, .22)], [q(.56, -.1), q(.68, -.3), q(.78, -.15)], [q(.58, .5), q(.68, .34), q(.74, .42)]]) line(c, p, 6, f); line(c, [q(.6, -.7), q(.66, -.72)], 5, 'rgba(255,255,255,.6)'); }
    shape(c, rr(cx1 - w * .46, -62, w * .92, 34, 8), '#ffffff', { lw: 7, shW: 10 });
    { const v = .62 + w / 150; c.save(); c.translate(cx1, -16); c.scale(r * v, v); shape(c, p => { p.moveTo(-34, -34); p.lineTo(26, -34); p.quadraticCurveTo(36, -18, 62, -12); p.quadraticCurveTo(76, -4, 72, 8); p.lineTo(-36, 8); p.closePath(); }, '#ff7a3d', { shW: 16, lw: 8 }); shape(c, rr(-42, 2, 120, 14, 7), '#ffffff', { lw: 7, sh: false }); c.restore(); }
    shape(c, smooth([q(-.01, -.92), q(.08, -1.14), q(.16, -1.24), [X(.17), Y(.2)], q(.16, 1.04), q(.08, 1), q(-.01, .74)]), '#3b3f63', { shW: W * .5 });
  };
  const RAD = { shorts: 1, dims: { lw: 25, leg: 192, tw: 122 } };
  const buch = (k, rate, dicke) => ({ L: { p: 'schule_buch', x: 40, y: -10, s: 1.0, f: (k.t * rate) % 1, dicke } }), LIEST = { L: [-.02, .5, 'grip', 0, 'front', undefined, .7], R: [-.02, .5, 'grip', 0, 'front', undefined, .7] };
  const seite = (k, n, gross) => k.text('SEITE ' + n, { at: [1590, 130], size: gross ? 120 : 92, color: gross ? '#ff5d73' : '#ffd23e', rot: 4, style: 'none' });

  // ================= Morgen =================
  const T = [.42, 1.72], M0 = { welt: T, blick: -115, emo: 'annoyed', noblink: true };
  const mamaStarr = (k, o) => mama(k, { ...M0, arms: 'pointL', talk: .8, ...o });
  // 1 Morgenstress: Mama schimpft, der Wecker huepft
  S(1, 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs1' }, k => {
    k.mood('froehlich'); k.weg([0, .42, 'lin']); k.schaerfe(4, 4); for (let i = 0; i < 4; i++) k.sfx('bell', .1 + i * .3, .35);
    mama(k, { ...M0, arms: 'pointL', lean: [[0, -3], [.4, 4], [.8, -3], [1.2, 4]], talk: k.kf([[0, .2], [.2, .9], [.4, .2], [.6, .9], [.9, .2], [1.2, .8]]) });
    k.prop('schule_wecker', { welt: [1.5, .95], hoch: .95 + Math.abs(Math.sin(k.t * 9)) * .12, rot: Math.sin(k.t * 26) * 14, s: .9 });
    du(k, { welt: [.3, -.2], blick: [[0, -120], [.35, -120], [.85, -40]], emo: 'awkward', arms: [[0, { L: [.75, .3, 'open'], R: [.2, .9, 'relax'] }], [.6, 'shrug']], sp: { shoes: 'none' }, mid: fuesse(k, 'stand') });
  });
  // 2 "Zeit": Bein hoch, alles steht
  S([1, 'was'], 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs1', off: -.04 }, k => {
    const f = k.w('Zeit') - .02, w = k.p3([.35, -.3, 0]); k.freeze([[f, 99]], { from: [w.x, w.y] }); k.weg([[0, .5], [f, .55, 'lin'], [k.d, 1, 'lin']]); k.schaerfe(3, 5);
    mama(k, { ...M0, arms: 'pointL', lean: k.wkf([[0, 4], [.4, -3], [.8, 4]]), talk: k.wkf([[0, .2], [.2, .9], [.4, .8]]) });
    k.prop('schule_wecker', { welt: [1.5, .95], hoch: 1.05, rot: k.wkf([[0, -14], [.2, 14], [.4, -14], [.6, 12]]), s: .9 });
    du(k, { welt: [.35, -.3], blick: -98, legs: [[0, 'stand'], [f - .12, 'high']], arms: [[0, 'shrug'], [f - .1, 'balance'], [f + .7, 'crossed']], emo: [[0, 'awkward'], [f + .45, 'smug']], look: [[0, 0, 0], [f + .7, 0, 0], [f + .8, .9, -.1]], noblink: k.t > f + .3, sp: { shoes: 'none' }, mid: fuesse(k, k.t < f - .02 ? 'stand' : 'high') });
  });
  // 3 Socke suchen: was er wegwirft, bleibt in der Luft
  const LUFT = [['schule_mathe', .1, -1.35, .1, 1.45, -30], ['ball', .34, .12, 1.2, 1.62, 0], ['schule_wecker', .55, -1.15, -.2, .62, 24]];
  S([1, 'Du', 2], 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs2' }, k => {
    k.freeze(true); k.weg([0, .75, 'lin']); k.schaerfe(4, 4); mamaStarr(k, { welt: [.62, 1.7] }); k.hopSfx(0, .7, 3, .5);
    LUFT.forEach(([n, a, x, y, h, r]) => { if (k.t < a) return; const u = EASE.out(clamp((k.t - a) / .3)); k.prop(n, { welt: [-.5 + (x + .5) * u, .3 + (y - .3) * u], hoch: .3 + (h - .3) * u, rot: r * u, s: 1.7, dick: .03, schatten: .5 }); if (a) k.sfx('whoosh2', a, .5); });
    du(k, { welt: [[0, -.75, .15], [.75, -.3, .1, 'lin']], blick: [[0, 20], [.8, 20], [1.0, -20]], legs: [[0, 'hop'], [.8, 'oneleg']], freq: 3, lean: [[0, 26], [.7, 20], [.95, 0]], pitch: [[0, .9], [.75, .9], [1, 0]], look: [.2, 1], arms: [[0, { L: [.4, .5, 'open', 0, 'front', undefined, .6], R: [.5, .3, 'open', 0, 'front', undefined, .5] }], [.8, 'shrug']], sp: { shoes: 'none' }, mid: fuesse(k, 'hop'), overHead: SOCKE(0) });
  });
  // 4 Sie war die ganze Zeit auf dem Kopf
  S([1, 'Socke'], 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs2', off: -.1 }, k => {
    const g = .3; k.freeze(true); k.weg(.9); k.schaerfe(2.2, 6); k.sfx('pop', g, .7);
    mamaStarr(k, { welt: [.62, 1.7] }); k.prop('schule_mathe', { welt: [-1.35, .1], hoch: 1.45, rot: -30, s: 1.7, dick: .03 }); k.prop('schule_wecker', { welt: [-1.15, -.2], hoch: .62, rot: 24, s: 1.7, dick: .03 });
    du(k, { welt: [.12, -.3], blick: -88, legs: 'oneleg', look: [[0, -.6, .3], [g - .1, -.6, .3], [g, 0, -1], [g + .55, 0, -1], [g + .65, 0, 0]], emo: 'neutral', noblink: true, tilt: 3, arms: HAENGT, overHead: SOCKE(k.t > g ? Math.sin((k.t - g) * 16) * .16 * Math.exp(-(k.t - g) * 3) : 0) });
  });
  // 5 Ei in Ruhe: ringsum steht das Fruehstueck in der Luft
  S([1, 'Du', 3], 'kueche_a', { fahrt: 'kueche_cs1' }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(3.6, 3); k.mood('gemuetlich');
    k.actor('papa', { welt: [1.0, .3], blick: 200, ruhig: true, noblink: true, emo: 'shocked', arms: 'up', legs: 'run', lean: -8 }); k.prop('cup', { welt: [.6, .2], hoch: 1.65, rot: -110, s: 1.1, dick: .03 });
    mama(k, { welt: [-.75, 1.0], blick: -20, noblink: true, emo: 'strain', legs: 'run', arms: { L: [.6, -.3, 'open'], R: [.7, .25, 'grip'] }, hold: { R: { p: 'fork', y: -30 } } });
    for (let i = 0; i < 2; i++) k.prop('cookie', { welt: [.18 + i * .16, .75], hoch: 1.75 + i * .16, s: 1.1, dick: .03 });
    du(k, { welt: [-.35, -.15], blick: -105, legs: 'oneleg', emo: 'calm', look: [0, .7], pitch: .35, noblink: true, arms: { L: [-.02, .5, 'palm', 0, 'front', undefined, .7], R: [.1 + Math.sin(k.t * 9) * .08, .32, 'grip', 0, 'front', undefined, .8] }, hold: { L: { p: 'schule_ei', under: false, x: 36, y: -30, s: 1.15, k: .15 + .6 * clamp(k.t / 1.2) } } });
    for (let i = 0; i < 4; i++) k.sfx('crack', i * .28, .25);
  });

  // ================= Mathearbeit =================
  const PULT = [0, .5], SITZ = { welt: PULT, legs: 'sit', seat: 150, tiefe: .02 };
  const reihe = k => { if (k.shot.opt.fahrt !== 'klasse_cs3') return; k.actor('kind3', { welt: [-1.6, 1.95], legs: 'sit', seat: 150, blick: -88, ruhig: true, emo: 'think', pitch: .6, look: [0, .8], arms: { L: [.1, .9, 'relax'], R: [-.2, .5, 'grip', 0, 'front'] } }); k.actor('kind2', { welt: [1.95, 1.95], legs: 'sit', seat: 150, blick: -95, ruhig: true, emo: 'determined', pitch: .6, look: [0, .8], arms: { L: [.1, .9, 'relax'], R: [-.2, .5, 'grip', 0, 'front'] } }); };
  S(2, 'klasse_b', { fahrt: 'klasse_cs3' }, k => {
    k.mood('spannung'); k.weg(.3); k.cam([[0, 960, 540, 1], [k.d, 960, 560, 1.05]]); k.schaerfe(3, 5); k.sfx('tick', .2, .5); k.sfx('tock', .7, .5); reihe(k);
    du(k, { ...SITZ, blick: -92, emo: 'worried', pitch: .5, look: [[0, -.5, .8], [.6, .5, .8]], arms: { L: [.3, .5, 'fist', 0, 'front', undefined, .6], R: [-.2, .1, 'grip', 0, 'front', undefined, .7] }, hold: { R: { p: 'schule_stift', rot: 60, s: 1, y: -10 } } });
  });
  // Blatt gross (gezeichnet): Aufgabe drei bekommt ein Fragezeichen
  S([2, 'bei'], 'klasse_b', { fahrt: 'klasse_cs3' }, k => {
    const q = k.w('drei') - .4, u = k.p01(q + .05, q + .42, 'lin'), malt = u > 0 && u < 1, hx = malt ? 1140 + Math.sin(u * 5.2) * 48 + u * 24 : 1210, hy = malt ? 640 + u * 100 : 690 + Math.sin(k.t * 5) * 6; k.weg(.5); k.cam([[0, 960, 560, 1.02], [k.d, 975, 585, 1.18]]); k.sfx('swish', q + .05, .5);
    k.draw(c => { c.fillStyle = col('#c98548'); c.fillRect(-200, -200, 2400, 1500); for (let i = 0; i < 8; i++) line(c, [[-200, 60 + i * 150], [960, 70 + i * 150 + (i % 2) * 18], [2300, 50 + i * 150]], 7, '#b87338'); c.save(); c.translate(960, 500); c.rotate(-.05); P.draw(c, 'schule_arbeit', { frage: u }, k.t); c.restore();
      c.save(); c.translate(hx, hy - 40); c.save(); c.translate(56, -26); c.rotate(.75); c.scale(1.5, 1.5); P.draw(c, 'schule_stift'); c.restore(); tube(c, [520, 520], [300, 200], [128, 40], 118, DUH, { lw: 11 }); hand(c, 'grip', 82, 6, Math.PI * 1.12, 1, 2.1, HAUT); c.restore(); });
  });
  // Gegenseite: ihm faellt etwas ein
  S([2, 'Ahnung'], 'klasse_b', { fahrt: 'klasse_cs4', off: .15 }, k => {
    const g = .42; k.weg(.5); k.schaerfe(2.4, 6); k.sfx('ding', g, .6); reihe(k);
    du(k, { ...SITZ, blick: -75, emo: [[0, 'worried'], [g, 'smug']], look: [[0, -.7, .3], [g - .1, -.7, .3], [g, .1, 0]], noblink: true, arms: { L: [.3, .5, 'fist', 0, 'front', undefined, .6], R: [-.2, .2, 'fist', 0, 'front', undefined, .6] } });
  });
  // Bein hoch mitten im Unterricht
  const LW = { welt: [-.75, 2.0], blick: -28 }, LARM = { L: [.2, .92, 'relax'], R: [.62, .12, 'grip', 0, 'front', undefined, .5] };
  const klasseA = (k, o = {}) => { lehrer(k, { ...LW, talk: k.wkf([[0, .2], [.3, .7], [.6, .4]]), arms: LARM, hold: o.leer ? null : { R: { p: 'schule_mathe', y: -40, s: 1.05 } } });
    k.actor('kind2', { welt: [2.0, .2], blick: 100, ruhig: true, noblink: true, legs: 'stand', arms: { L: [.3, .85, 'relax'], R: [.3, .85, 'relax'] } }); k.prop('schule_knuell', { welt: [k.shot.opt.fahrt === 'klasse_cs2' ? 1.9 : k.wkf([[0, .6], [.8, 1.3, 'lin']]), 1.5], hoch: k.wkf([[0, 1.1], [.4, 1.75, 'out'], [.8, 1.55, 'in']]), s: 1.1, dick: .03 }); if (o.kind3) k.actor('kind3', { welt: [-1.75, .3], blick: 70, ruhig: true, noblink: true, legs: 'stand', arms: { L: [.5, -.6, 'open'], R: [.3, .85, 'relax'] } }); };
  S([2, 'Also'], 'klasse_a', { fahrt: 'klasse_cs1' }, k => {
    const f = k.w('Bein') - .08, w = k.p3([.25, -.1, 0]); k.freeze([[f, 99]], { from: [w.x, w.y] }); k.weg(.18); k.schaerfe(4.5, 3); klasseA(k, { kind3: 1 });
    du(k, { welt: [.25, -.1], blick: -78, legs: [[0, 'stand'], [f - .1, 'high']], arms: [[0, 'down'], [f - .1, 'balance']], emo: [[0, 'neutral'], [f + .2, 'smug']], look: [[0, -.6, 0], [f, 0, 0]] });
  });
  // Das Buch hat die Lehrerin in der Hand. Er nimmt es ihr einfach ab
  S([2, 'holst'], 'klasse_a', { fahrt: 'klasse_cs2', off: -.05 }, k => {
    const b = k.w('Mathebuch') - .02; k.freeze(true); k.weg(.5); k.schaerfe(6, 2); klasseA(k, { leer: k.t > b }); k.hopSfx(0, b - .15, 2.8, .6); k.sfx('swish', b, .6);
    du(k, { welt: [[0, .8, 1.4], [b - .18, .2, 2.2, 'lin']], blick: 200, legs: [[0, 'hop'], [b - .15, 'oneleg']], freq: 2.8, arms: [[0, 'balance'], [b - .4, { R: [.1, .15, 'grip', 0, 'front', undefined, .95], L: [.3, .9, 'relax'] }]], hold: k.t > b ? { R: { p: 'schule_mathe', y: -40, s: 1.05 } } : null, emo: 'neutral', noblink: true });
  });
  // Lesen im Stehen
  S([2, 'und'], 'klasse_a', { fahrt: 'klasse_cs1' }, k => {
    k.freeze(true); k.mood('schleich'); k.weg([.36, .66, 'lin']); k.schaerfe(3, 5); klasseA(k, { leer: 1, kind3: 1 });
    du(k, { welt: [-.05, -.55], blick: -68, legs: 'oneleg', arms: LIEST, hold: buch(k, 2.6, .1), emo: 'neutral', look: [Math.sin(k.t * 8) * .7, .8], pitch: .35 }); for (let i = 0; i < 4; i++) k.sfx('paper', i * .38, .5); seite(k, Math.round(1 + 37 * k.t / k.d));
  });
  // Komplett: Kamera steht, DU liest sich durch den Raum
  S([2, 'Komplett'], 'klasse_a', { fahrt: 'klasse_cs2' }, k => {
    k.freeze(true); k.weg(.5); k.schaerfe(6, 2); const Z = k.d / 3, i = Math.min(2, Math.floor(k.t / Z)); klasseA(k, { leer: 1 }); for (let j = 0; j < 3; j++) { k.sfx('pop', j * Z, .5); k.sfx('paper', j * Z + .1, .6); }
    const o = [{ welt: [-.33, 2.05], blick: -70, lean: -13, emo: 'neutral' }, { welt: [.75, .35], blick: -140, legs: 'high', emo: 'tired' }, { welt: [-1.35, .7], blick: -25, lean: 6, tilt: 10, emo: 'tired' }][i];
    du(k, { legs: 'oneleg', arms: LIEST, hold: buch(k, 3, [.3, .55, .75][i]), look: [0, .8], pitch: .4, noblink: true, ...o }); seite(k, Math.round([52, 96, 141][i] + (k.t % Z) / Z * 30));
  });
  // Alle zweihundert Seiten: Buch zu
  S([2, 'Alle'], 'klasse_a', { fahrt: 'klasse_cs1' }, k => {
    k.freeze(true); const z = k.w('Seiten') + .12, n = Math.round(172 + 28 * clamp(k.t / (z - .05))); k.weg(.86); k.cam([[0, 960, 540, 1], [k.d, 960, 560, 1.06]]); k.schaerfe(2.4, 7); klasseA(k, { leer: 1, kind3: 1 }); for (let i = 0; i < 6; i++) k.sfx('paper', i * .13, .5); k.sfx('thud', z, .7);
    du(k, { welt: [.3, -.25], blick: -100, legs: 'oneleg', emo: 'tired', sp: { bags: 1 }, look: [[0, 0, .8], [z + .1, 0, .8], [z + .2, 0, 0]], pitch: [[0, .4], [z, .4], [z + .3, 0]], noblink: true, arms: LIEST, hold: k.t < z ? buch(k, 7, .95) : { L: { p: 'schule_mathe', x: 46, y: 0, s: 1.25 } } }); seite(k, n, n === 200);
  });
  // Drei minus
  S(3, 'klasse_b', { fahrt: 'klasse_cs3' }, k => {
    const g = k.w('Drei'); k.mood('froehlich'); k.weg(.75); k.schaerfe(3.2, 4); k.sfx('suspense_hit', g, .5); k.sfx('swish', .1, .5); reihe(k);
    lehrer(k, { welt: [[0, 1.8, .85], [.45, 1.32, .75, 'out']], blick: 188, emo: 'neutral', legs: [[0, 'walk'], [.45, 'stand']], arms: { R: [.1, .36, 'grip', 0, 'front', undefined, .9], L: [.2, .9, 'relax'] }, hold: { R: { p: 'schule_note', s: .56, x: -30, y: -62, rot: 2, g: k.t > g - .05 ? 1 + .6 * (1 - k.p01(g - .05, g + .15, 'out')) : 0 } } });
    du(k, { ...SITZ, blick: [[0, -80], [.3, -60]], emo: [[0, 'proud'], [g + .25, 'neutral']], look: [[0, .6, -.3], [g, .6, -.2]], noblink: true, arms: { L: [.3, .55, 'relax', 0, 'front', undefined, .5], R: [.3, .55, 'relax', 0, 'front', undefined, .5] } });
  });
  S([3, 'An'], 'klasse_b', { fahrt: 'klasse_cs4' }, k => {
    const n = k.w('nicht') + .1; k.weg(.5); k.schaerfe(2.4, 6); k.sfx('tick', .1, .5); k.sfx('tock', .6, .5); k.sfx('tick', 1.1, .5); reihe(k);
    du(k, { ...SITZ, blick: -62, sp: { bags: 1 }, emo: 'deadpan', noblink: true, look: [[0, -.6, .4], [n - .1, -.6, .4], [n, 0, 0]], arms: { L: [.2, .8, 'relax'], R: [.5, -.02, 'grip', 0, 'front', undefined, .5] }, hold: { R: { p: 'schule_note', s: .5, y: -66, x: 30, rot: 4, g: 1 } } });
  });

  // ================= Nebenwirkungen =================
  S(4, 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs1' }, k => {
    const r = k.w('Nebenwirkungen'); k.mood('neugierig'); k.weg([1, .62, 'lin']); k.schaerfe(4, 4); k.sfx('slide_down', r + .1, .4);
    du(k, { welt: [.1, .1], sp: RAD, blick: -84, arms: HAENGT, emo: 'neutral', look: [[0, .5, -.2], [r, .5, -.2], [r + .12, -.2, 1]], pitch: [[0, 0], [r, 0], [r + .3, 1]], noblink: k.t > r, mid: radbein(k, 50) });
  });
  // Training: Tag fuer Tag ein Huepfer, das Bein waechst mit
  S([4, 'Dein'], 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs2' }, k => {
    const f = 2.5, n = Math.floor(k.t * f), w = 22 + Math.min(30, (n + EASE.back(clamp((k.t * f - n) / .5))) * 5); k.freeze(true); k.weg([.1, 1, 'lin']); k.schaerfe(4, 4); k.hopSfx(0, k.d, f, .7); for (let i = 1; i < 6; i++) k.sfx('squeak', i / f, .2 + i * .05);
    k.prop('ball', { welt: [-1.2, .9], hoch: 1.5, s: 1.1, dick: .03 }); du(k, { welt: [[0, -.55, .35], [k.d, .2, -.15, 'lin']], blick: -38, sp: RAD, legs: 'hop', freq: f, arms: 'balance', emo: 'strain', mid: radbein(k, w, { one: 1 }) });
  });
  // Tief: das Bein von einem Radprofi
  S([4, 'Es'], 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs3' }, k => {
    k.weg(.5); k.schaerfe(2.2, 6); const fl = k.kf([[0, 0], [.35, 1.5, 'out'], [.7, .2], [1.05, 1.5], [1.4, .2]]); k.sfx('streng', .3, .4); k.cam([[0, 960, 560, 1.02], [k.d, 960, 540, 1.1]]);
    du(k, { welt: [.2, -.35], sp: RAD, blick: -48, arms: 'behind', emo: 'neutral', mid: radbein(k, 54, { flex: fl }) });
  });
  // Er stellt es aus wie auf dem Siegerfoto
  S([4, 'Radprofi'], 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs2', off: -.08 }, k => {
    k.weg(.35); k.schaerfe(4, 4); k.sfx('tada', .1, .5);
    du(k, { welt: [-.1, .0], sp: RAD, blick: -28, kopf: [[0, 0], [.5, 0], [.9, -34]], arms: 'behind', emo: 'smug', lean: -4, noblink: true, mid: radbein(k, 54, { flex: k.kf([[0, 0], [.2, 1.6, 'back'], [.6, .6]]) }) });
  });
  // Das andere ist zehn
  S([4, 'Dein', 2], 'kinderzimmer_a', { fahrt: 'kinderzimmer_cs3' }, k => {
    const z = k.w('zehn'), u = k.w('linkes') - .1; k.weg(.5); k.schaerfe(2.2, 6); k.cam([[0, 960, 560, 1.1], [k.d, 1000, 570, 1.18]]); k.sfx('squeak', z, .4);
    du(k, { welt: [.2, -.35], sp: { ...RAD, plaster: undefined }, blick: -72, arms: 'behind', mid: (c, i) => { radbein(k, 54)(c, i); const g = i.B.tw * .27 * Math.cos(i.dreh * D), x = (g + i.hip[0] + i.B.tw * .2) / 2 + 4, y = i.hip[1] * .43, w = Math.sin(k.t * 22) * 3 * (k.t > u ? 1 : 0); shape(c, ell(x + w, y, 14, 14), HAUT, { lw: 6, shW: 8 }); c.save(); c.translate(x + w, y - 2); c.rotate(-.5); shape(c, rr(-17, -6, 34, 13, 6), '#ff9ec2', { lw: 4, sh: false }); c.restore(); } });
    k.text('10', { at: [1500, 480], size: 180, color: '#ffd23e', rot: 6, t0: z - .05 });
  });
  // Schuhladen: der Verkaeufer misst zweimal
  S(5, 'schuhladen_a', { fahrt: 'schuhladen_cs1' }, k => {
    k.weg(1); k.cam([[0, 960, 540, 1], [k.d, 960, 560, 1.06]]); k.schaerfe(4, 4); k.sfx('ding', 0, .5);
    mama(k, { welt: [-.55, .75], blick: -45, emo: 'neutral', arms: 'hips' });
    du(k, { welt: [.05, .1], sp: RAD, blick: -62, arms: 'behind', emo: 'neutral', look: [.5, .5], mid: radbein(k, 54) });
    k.actor('verkaeufer', { welt: [.85, -.05], blick: 185, ruhig: true, legs: 'kneel', emo: [[0, 'neutral'], [.9, 'confused']], look: [[0, .2, .8], [.9, .2, .8], [1.0, .2, -.5]], arms: { R: [.05, .75, 'grip', 0, 'front', undefined, .75], L: [.2, .8, 'relax'] }, hold: { R: { p: 'schule_mass', s: .8, x: -30, y: 16 } } });
  });
  S(6, 'schuhladen_a', { fahrt: 'schuhladen_cs2' }, k => {
    const r = k.w('Rechts') - .05, l = k.w('links') - .1, e = k.le(6); k.weg(.5); k.schaerfe(2.6, 5); k.sfx('bass_drop', e + .1, .3);
    du(k, { welt: [.85, .25], blick: -105, emo: 'deadpan', look: [[0, -.6, -.5], [e, -.6, -.5], [e + .1, 0, 0]], noblink: true });
    mama(k, { welt: [-.05, .05], blick: -68, emo: 'deadpan', noblink: true, arms: [[0, HAENGT], [r, { L: [.35, .02, 'grip', 0, 'front', undefined, .5], R: [.2, .92, 'relax'] }], [l + .02, { L: [.35, .02, 'grip', 0, 'front', undefined, .5], R: [.35, .06, 'grip', 0, 'front', undefined, .5] }]], hold: { L: k.t > r ? { p: 'schule_schuh', s: 1.15, y: -26, x: -20 } : null, R: k.t > l ? { p: 'schule_schuh', s: .45, y: -22 } : null } });
  });

  // ================= Friseur =================
  S(7, 'flur_a', { fahrt: 'flur_cs2' }, k => {
    const p = k.we('was'); k.weg(.5); k.schaerfe(1.8, 7); k.mood('froehlich'); k.sfx('slide_up', .1, .5); k.sfx('whoosh2', p, .4); const g = k.kf([[0, .05], [p, 1.05, 'in'], [k.d, 1.15]]), puff = k.t > p ? Math.sin(clamp((k.t - p) / .5) * 3.14) : 0;
    du(k, { welt: [.3, .72], blick: -66, emo: [[0, 'neutral'], [p, 'annoyed']], noblink: true, overHead: zottel(k, g * (1 - .16 * puff)) });
  });
  S([7, 'Du'], 'friseur_a', { fahrt: 'friseur_cs1' }, k => {
    const C = [.5, 1.1, 1.65]; k.weg([0, 1, 'lin']); k.schaerfe(3.5, 4); let u = 1.1; for (const c of C) if (k.t > c) { const v = k.t - c; u = v < .12 ? 1.1 * (1 - v / .12) : Math.min(1.1, .02 + Math.max(0, v - .22) * 3.6); } if (k.t > C[2] + .12) u = .02; C.forEach(c => { k.sfx('swish', c, .8); k.sfx('pop', c + .25, c === C[2] ? 0 : .5); });
    k.actor('friseur', { welt: [1.12, .2], blick: 178, ruhig: true, emo: 'happy', arms: { R: [.1, C.some(c => k.t > c - .1 && k.t < c + .15) ? -.36 : -.1, 'grip', 0, 'front', undefined, .8], L: [.2, .9, 'relax'] }, hold: { R: { p: 'schule_schere', rot: -80, s: 1, a: .12 + .3 * Math.abs(Math.sin(k.t * 14)) } } });
    const d = du(k, { welt: [.1, .42, .26], legs: 'sit', seat: 150, blick: -88, arms: 'lap', schatten: 0, emo: [[0, 'annoyed'], [C[1], 'deadpan']], look: [0, 0], noblink: true, front: umhang, overHead: zottel(k, u) });
    const h = k.p3([.1, .3, 1.4]); C.forEach((c, j) => { const t = k.t - c; if (t < 0 || t > 1) return; k.draw(q => { for (let i = 0; i < 14; i++) { const a = 1.9 + rnd(i + j * 20) * 3.9, v = 260 + rnd(i + 9) * 420; q.save(); q.translate(h.x + Math.cos(a) * (90 + v * t * 1.3), h.y - 60 + Math.sin(a) * v * .7 * t + 700 * t * t); q.rotate(t * 8 + i); P.draw(q, 'schule_locke', {}); q.restore(); } }); });
  });
  S([7, 'Dreimal'], 'friseur_a', { fahrt: 'friseur_cs1' }, k => {
    const a = [k.w('Dreimal') + .1, k.w('im') + .02, k.w('März') + .08], n = a.reduce((s, t) => s + clamp((k.t - t + .12) / .12), 0); k.weg(.5); k.schaerfe(.4, 13); a.forEach(t => { k.sfx('thud', t, .8); k.sfx('swish', t, .4); k.shake(t, .16, 8); });
    k.draw(c => { c.translate(960, 570); c.rotate(-.03); c.scale(1.18, 1.18); P.draw(c, 'schule_kalender', { n }, k.t); });
  });

  // ================= Jule =================
  const DP = [.02, 1.3], jule = (k, o) => k.actor('jule10', { ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const FY = 1.624, marke = (k, u = 1) => { if (u <= 0) return; const a = k.p3([-.02, FY, 1.46]), b = k.p3([-.02 + .15 * u, FY, 1.46]); k.draw(c => line(c, [[a.x, a.y], [b.x, b.y]], 9, '#3a4fae')); };
  S(8, 'flur_a', { fahrt: 'flur_cs1' }, k => {
    const b = k.w('beste') - .05; k.mood('gemuetlich'); k.weg(.6); k.cam([[0, 960, 540, 1], [k.d, 960, 560, 1.05]]); k.schaerfe(3, 5); k.sfx('thud', b + .1, .3);
    jule(k, { welt: [.2, .45], blick: [[0, 160], [b + .5, 160], [b + 1, 190]], emo: 'smile', arms: [[0, HAENGT], [b - .25, { R: [.05, .22, 'fist', 0, 'front', undefined, .72], L: [.2, .9, 'relax'] }], [b + .5, HAENGT]] });
    du(k, { welt: [-.6, .85], blick: [[0, -30], [b + .5, -30], [b + 1, -62]], emo: 'smile', arms: [[0, HAENGT], [b - .25, { L: [.05, .22, 'fist', 0, 'front', undefined, .72], R: [.2, .9, 'relax'] }], [b + .5, HAENGT]] });
  });
  // Krankenhaus: elf Minuten
  const baby = (k, x, y, name, farbe, sp, o) => { k.prop('schule_bettchen', { welt: [x, y + .06], hoch: .66, teil: 'hinten', s: 1, dick: .3, breit: .42 }); if (!o.leer) k.actor('du1', { welt: [x, y, .62], sp, legs: 'sitfloor', ruhig: true, schatten: 0, ...o }); k.prop('schule_bettchen', { welt: [x, y - .06], hoch: .66, teil: 'vorne', label: name, color: farbe, s: 1, dick: .3, schatten: 0 }); };
  const JB = k => ({ ...k.E.cast.jule10, h: undefined, dims: undefined, build: 'baby', voice: 'X', outfit: 'tshirt', top: '#ffd23e', pattern: undefined, earring: 0, shoes: '#ffffff' });
  const schwester = (k, o) => k.actor('schwester', { welt: [.38, 1.0], ruhig: true, emo: 'happy', arms: 'front', ...o }), uhr = (k, m) => k.prop('schule_uhr', { welt: [.38, 2.3], hoch: 2.25, s: 1.25, h: 10, m, sek: m * 60, color: '#3fb7a5', dick: .03, schatten: 0 });
  S([8, 'Ihr'], 'krankenhaus_a', { fahrt: 'krankenhaus_cs1' }, k => {
    k.trans('dissolve', .25); k.weg(.5); k.cam([[0, 960, 560, 1.0], [k.d, 930, 570, 1.08]]); uhr(k, 4); schwester(k, { blick: 215, look: [-.2, .6] });
    baby(k, 1.12, .3, 'JULE', '#ffd23e', {}, { leer: 1 }); baby(k, -.35, .3, 'DU', '#6fd0c4', {}, { blick: [[0, -60], [1.5, -60], [2.1, -20]], arms: 'lap', emo: 'neutral', look: [.4, 0] }); k.sfx('tick', .4, .4); k.sfx('tick', 1.4, .4);
  });
  S([8, 'sie'], 'krankenhaus_a', { fahrt: 'krankenhaus_cs1', off: -.05 }, k => {
    const e = k.w('elf'), n = k.w('nach'); k.weg(.5); k.cam([[0, 1000, 570, 1.13], [k.d, 1010, 570, 1.18]]); uhr(k, 4 + 11 * k.p01(e, n)); k.sfx('tick', e, .7); k.sfx('tick', e + .25, .7); k.sfx('plopp', n + .05, .7); schwester(k, { blick: [[0, 215], [n - .2, 215], [n + .2, -50]], look: [.2, .5] });
    const da = k.t > n; baby(k, 1.12, .3, 'JULE', '#ffd23e', JB(k), { leer: !da, blick: 200, arms: 'lap', emo: 'happy', dy: [[n, -50], [n + .12, 0, 'in'], [n + .22, -14, 'out'], [n + .32, 0, 'in']] }); baby(k, -.35, .3, 'DU', '#6fd0c4', {}, { blick: -8, arms: 'lap', emo: [[0, 'neutral'], [n + .3, 'deadpan']], noblink: true, look: [.5, 0] });
    k.text('+ 11 MIN', { at: [1330, 170], size: 92, color: '#ffd23e', t0: e, rot: -3 });
  });
  S([8, 'Sie', 2], 'flur_a', { fahrt: 'flur_cs2' }, k => {
    const m = k.w('Türrahmen'); k.weg(.5); k.schaerfe(4, 3); k.sfx('swish', m, .5); marke(k, k.p01(m, m + .3));
    du(k, { welt: DP, blick: -50, emo: 'neutral', arms: 'behind', look: [-.2, -.8], noblink: true });
    jule(k, { welt: [-.55, .93], blick: 28, emo: 'determined', look: [0, -.7], lean: -3, arms: { R: [.2, .9, 'relax'], L: [.15, -.6, 'grip', 0, 'front', undefined, .85] }, hold: { L: { p: 'schule_stift', rot: 70, s: 1, y: -10 } } });
  });
  S(9, 'flur_a', { fahrt: 'flur_cs1' }, k => {
    const s = k.w('schon'); k.weg([0, .7, 'lin']); k.schaerfe(3, 4); marke(k);
    jule(k, { welt: [.8, .86], blick: [[0, 150], [.5, 172]], emo: [[0, 'surprised'], [s + .4, 'neutral']], look: [[0, -.2, -.6], [.6, 0, 0]], arms: [[0, { L: [.2, .9, 'relax'], R: [.15, -.5, 'grip', 0, 'front', undefined, .6] }], [.7, 'hips']] });
    du(k, { welt: DP, blick: [[0, -80], [s, -80], [s + .4, -30]], arms: 'behind', emo: 'neutral', look: [.4, 0] });
  });
  S([9, 'Seit'], 'flur_a', { fahrt: 'flur_cs2', off: -.12 }, k => {
    k.weg(.5); k.schaerfe(2.4, 6); marke(k); du(k, { welt: DP, blick: -35, arms: 'behind', emo: 'neutral', look: [.3, 0], noblink: true });
    jule(k, { welt: [-.38, .5], blick: -8, emo: 'confused', arms: 'hips', tilt: 5, look: [-.3, 0], noblink: true });
  });
  S(10, 'flur_a', { fahrt: 'flur_cs1' }, k => {
    const f = k.w('Freitag'); k.weg(.55); k.schaerfe(2, 6); marke(k); k.sfx('tick', k.we('Freitag') + .15, .5); du(k, { welt: [-.12, .55], blick: -62, arms: 'behind', emo: 'deadpan', look: [[0, .7, 0], [f, .7, 0], [f + .1, .1, 0]], noblink: true });
  });
  const lacht = (k, v, o) => ({ emo: 'laugh', lean: Math.sin((k.t + v) * 10) * 4, dy: -Math.abs(Math.sin((k.t + v) * 10)) * 9, arms: { L: [-.1, .55, 'open', 0, 'front', undefined, .4], R: [-.1, .6, 'open', 0, 'front', undefined, .4] }, ...o });
  S(11, 'flur_a', { fahrt: 'flur_cs1' }, k => {
    k.weg(.7); k.schaerfe(3, 4); marke(k); k.sfx('laugh', 0, .8); jule(k, { welt: [.5, .54], blick: 185, ...lacht(k, 0) }); du(k, { welt: [-.3, 1.0], blick: -50, ...lacht(k, .16) });
  });
  S([11, 'Du'], 'flur_a', { fahrt: 'flur_cs2', off: -.15 }, k => {
    const z = .3; k.weg(.5); k.schaerfe(2.6, 5); marke(k); jule(k, { welt: [-.85, .9], blick: 0, ...lacht(k, 0) });
    du(k, { welt: [.5, .5], blick: -95, emo: [[0, 'smile'], [z, 'neutral']], look: [[0, -.3, 0], [z, -.3, 0], [z + .15, .3, .8]], arms: HAENGT, noblink: true });
  });

  // ================= Abend: die Zeit steht, Opa rollt =================
  const PYJ = { top: '#5a6fc0', top2: '#8fa3e6', pants: '#5a6fc0', shoes: '#ffffff', outfit: 'tshirt', pattern: 'stripes' }, LICHT = [.03, .02, '#ffce8a', .5], NACHT = '#e2dff8', DN = [-1.12, .1], ON = [.52, 3.0];
  const TASSE = (y = .5) => ({ arms: { R: [-.1, y, 'grip', 0, 'front', undefined, .55], L: [.3, .62, 'relax', 0, 'front'] }, hold: { R: { p: 'cup', steam: 1 } } });
  const CS4 = { f: [1.3, 1.1], fh: 1.35 };
  const steht = (k, o = {}) => { k.prop('schule_uhr', { welt: [-.42, 2.36], hoch: 1.62, h: 8, m: 40, sek: 22, s: .85, dick: .03, schatten: 0 }); k.prop('schule_flieger', { welt: o.f || [-.1, .8], hoch: o.fh || 1.55, rot: -16, s: 1, dick: .03, schatten: .6 }); };
  const opa = (k, o) => k.actor('opa', { welt: ON, ruhig: true, emo: 'neutral', ...TASSE(), ...o });
  const duN = (k, o) => du(k, { welt: DN, legs: 'oneleg', sp: PYJ, licht: LICHT, arms: 'behind', ...o });
  S(12, 'kinderzimmer_b', { fahrt: 'kinderzimmer_cs4', tint: NACHT }, k => {
    k.trans('fade', .4); k.mood('ruhig'); k.weg([0, .6, 'lin']); k.sfx('squeak', .7, .25); k.sfx('squeak', 1.5, .2); steht(k, CS4); const e = 2.0;
    opa(k, { welt: [[0, 1.75, 3.0], [e, ON[0], ON[1], 'out']], blick: [[0, 180], [e - .1, 180], [e + .5, 235]], wheel: k.kf([[0, 0], [e, 5, 'out']]), look: [[0, 0, 0], [e, .4, 0]] }); duN(k, { blick: 70 });
  });
  S([12, 'Du'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_cs5', tint: NACHT, off: -.05 }, k => {
    k.weg(.5); k.cam([[0, 960, 540, 1], [k.d, 940, 560, 1.08]]); steht(k, { f: [.25, .5] }); duN(k, { welt: [-.5, .1], blick: 62, emo: 'neutral', look: [.2, 0], noblink: k.t > .5 });
  });
  S([12, 'Nur'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_cs4', tint: NACHT, off: -.15 }, k => {
    const a = k.w('Aus') - .1; k.weg(.85); k.schaerfe(3.4, 3); steht(k, CS4); opa(k, { blick: 235 });
    duN(k, { welt: [-.98, .05], blick: [[0, 66], [.2, 66], [.8, -38]], emo: 'tired', arms: [[0, 'behind'], [a, 'shrug'], [a + 1.0, 'behind']], look: [.2, 0], noblink: k.t > .8 });
  });
  S(13, 'kinderzimmer_b', { fahrt: 'kinderzimmer_cs6', tint: NACHT }, k => {
    k.weg(.2); opa(k, { blick: 238, emo: 'neutral', look: [-.2, .1], tilt: [[0, 0], [.5, 4]], noblink: true });
  });
  S(14, 'kinderzimmer_b', { fahrt: 'kinderzimmer_cs5', tint: NACHT }, k => {
    const w = k.w('ich') - .05; k.weg(.5); k.schaerfe(3.4, 3); steht(k, { f: [-1.0, .6] }); duN(k, { welt: [.0, 1.4], blick: 80, emo: 'deadpan', look: [[0, .2, 0], [w, .2, 0], [w + .1, .5, -.8], [w + .5, .2, 0]], noblink: true });
  });
  S(15, 'kinderzimmer_b', { fahrt: 'kinderzimmer_cs6', tint: NACHT }, k => {
    const h = k.w('hebt'); k.weg([.4, 1, 'lin']); opa(k, { blick: 238, noblink: true, look: [-.2, .1], emo: [[0, 'neutral'], [h + .6, 'smug']], ...TASSE(k.kf([[0, .5], [h, .5], [h + .5, .36]])) });
  });
  // Totale: zwei Leute, ein Flieger, zwei Zentimeter
  S([15, 'Zwei'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_cs4', tint: NACHT, off: -.1 }, k => {
    const z = k.w('Zwei'); k.weg(.25); steht(k, CS4); opa(k, { blick: 238, noblink: true, emo: 'smug', ...TASSE(.36) }); duN(k, { blick: 70 }); const p = k.p3([.52, 3.0, 1.62]); k.sfx('tick', z, .4);
    k.text('2 cm', { at: [p.x + 210, p.y - 40], size: 92, t0: z, t1: z + 1.3, color: '#ffd23e', rot: 4 });
  });
};
