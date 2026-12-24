// Gemeinsames fuer alle Kapitel der Folge 2: Requisiten (Praefix e2_, 400 Einheiten = 1 m), Schallringe, Schwan, Sitzhoehen.
// Benutzung am Kapitelanfang:  module.exports = (S, L) => { const { ringe, laut, sitz, schwan, ... } = require('./_ep2.js')(L); ... }
const fs = require('fs'), path = require('path'), { loadImage } = require('@napi-rs/canvas');
const SB = path.join(__dirname, '../../build/schwan'), bild = {};
const geladen = Promise.all(fs.existsSync(SB) ? fs.readdirSync(SB).filter(f => f.endsWith('.png')).map(async f => { bild[f.slice(0, -4)] = await loadImage(path.join(SB, f)); }) : []);
(global.WARTE = global.WARTE || []).push(geladen);
let fertig = null;
module.exports = L => {
  if (fertig) return fertig;
  const { P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look, rnd, clamp, kf, BUILDS, unitsTall } = L;
  const txt = (c, s, x, y, size, f, o = {}) => { c.save(); c.font = `${size}px ${o.font || 'Lilita'}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.stroke; c.strokeStyle = col(o.ink || INK); c.strokeText(s, x, y); } c.fillStyle = col(f); c.fillText(s, x, y); c.restore(); };
  const F = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col(f); c.fill(); };

  // ================= Schallringe =================
  // Farbe und Dicke nach Dezibel
  const ST = [[0, [190, 225, 255], 0], [10, [190, 228, 255], 2.5], [60, [255, 246, 190], 7], [100, [255, 205, 70], 13], [110, [255, 180, 50], 16], [120, [255, 150, 45], 20], [140, [255, 105, 50], 27], [200, [240, 45, 85], 46]];
  const stil = db => { let i = 1; while (i < ST.length - 1 && db > ST[i][0]) i++; const a = ST[i - 1], b = ST[i], u = clamp((db - a[0]) / (b[0] - a[0])); return { f: a[1].map((v, j) => Math.round(v + (b[1][j] - v) * u)), b: a[2] + (b[2] - a[2]) * u }; };
  // Ringe um (x, y): alter = Sekunden seit dem Ausstoss je Ring; r0 Startradius px, o.weit Laufweite px, o.dauer, o.flach (Stauchung), o.m Massstab der Dicke
  function ringe(k, x, y, r0, db, alter, o = {}) {
    if (db <= 0) return; const { f, b } = stil(db), D = o.dauer || (.55 + db / 260), W = o.weit || r0 * (.5 + db / 36), c = k.ctx, m = (o.m || 1) * clamp(r0 / 150, .22, 1.5);
    c.save(); if (o.clip) { c.beginPath(); o.clip(c); c.clip(); }
    for (const a of alter) { if (a < 0 || a > D) continue; const u = a / D, e = 1 - Math.pow(1 - u, 1.7), r = r0 + W * e, al = Math.min(1, u * 12) * Math.pow(1 - u, .8), w = b * m * (1 - .35 * u);
      c.beginPath(); c.ellipse(x, y, r, r * (o.flach || 1), 0, 0, 7); c.lineWidth = w * 1.55 + 3 * m; c.strokeStyle = `rgba(42,20,104,${(.5 * al).toFixed(3)})`; if (db >= 60) c.stroke();
      c.lineWidth = Math.max(1.5, w); c.strokeStyle = `rgba(${f},${(.95 * al).toFixed(3)})`; c.stroke();
      if (db >= 60) { c.lineWidth = w * .28; c.strokeStyle = `rgba(255,255,255,${(.6 * al).toFixed(3)})`; c.beginPath(); c.ellipse(x, y, r - w * .2, (r - w * .2) * (o.flach || 1), 0, 0, 7); c.stroke(); } }
    c.restore();
  }
  // Ringe aus dem Mund der Figur a (Ergebnis von k.actor), solange ihr Sprecher redet. db = Lautstaerke; o.von/o.bis lokale Sekunden, o.zeiten = eigene Zeitpunkte
  function laut(k, a, db, o = {}) {
    if (!a || db <= 0) return; const T = k.T, al = [], tk = o.takt || (db >= 110 ? .2 : .26);
    if (o.zeiten) for (const z of o.zeiten) al.push(k.t - z); else for (const l of k.shot.ch.lines) if (l.sp === (o.sp || 'DU')) for (let t = l.t0 + .02; t < l.t1 - .05; t += tk) { if (T >= t && T - t < 2) al.push(T - t); }
    ringe(k, a.head[0] + (o.dx || 0) * a.r, a.head[1] + (o.dy === undefined ? .25 : o.dy) * a.r, a.r * (o.r || 1.32), db, al, o);
  }

  // ================= Radiowecker =================  Ursprung unten Mitte; o.zahl 0..200, o.zeit '7:00', o.laut (wackelt), o.klemm (Knopf rot), o.dreh Zusatz
  P.reg('e2_wecker', (c, o, t) => {
    const z = o.zahl === undefined ? 60 : o.zahl, w = o.laut ? Math.sin(t * 46) * 3 : 0; c.save(); c.rotate(w * .012); c.translate(w, o.laut ? -Math.abs(Math.sin(t * 23)) * 7 : 0);
    for (const x of [-82, 82]) shape(c, rr(x - 14, -14, 28, 16, 5), '#3b2f55', { lw: 7, sh: false });
    line(c, [[-70, -150], [0, -196], [70, -150]], 16); line(c, [[-70, -150], [0, -196], [70, -150]], 7, '#d8c08a');
    shape(c, rr(-124, -152, 248, 142, 30), '#c8743a', { shW: 26 }); shape(c, rr(-110, -138, 220, 114, 20), '#f6e3bb', { lw: 7, shW: 14 });
    // Uhr links
    shape(c, rr(-100, -128, 92, 46, 9), '#2c2140', { lw: 6, sh: false }); txt(c, o.zeit || '7:00', -54, -104, 38, o.zeitC || '#ff9d3c');
    for (let i = 0; i < 4; i++) line(c, [[-96, -68 + i * 11], [-14, -68 + i * 11]], 5, '#b98f58');
    // Drehknopf mit Skala
    const X = 54, Y = -80, A = v => (-220 + v / 200 * 260) * Math.PI / 180;
    for (let i = 0; i <= 10; i++) { const a = A(i * 20); line(c, [[X + Math.cos(a) * 49, Y + Math.sin(a) * 49], [X + Math.cos(a) * (i % 5 ? 54 : 58), Y + Math.sin(a) * (i % 5 ? 54 : 58)]], i % 5 ? 4 : 6, i > 6 ? '#e2263c' : '#4a3a2c'); }
    shape(c, ell(X, Y, 42), o.klemm ? '#c23a45' : '#e8553c', { lw: 8, shW: 14 }); shape(c, ell(X, Y, 29), '#ffdf7a', { lw: 5, sh: false }); { const a = A(z); line(c, [[X + Math.cos(a) * 27, Y + Math.sin(a) * 27], [X + Math.cos(a) * 41, Y + Math.sin(a) * 41]], 10, '#ffffff'); }
    txt(c, String(Math.round(z)), X, Y + 1, z >= 100 ? 29 : 34, '#2a1468');
    c.restore();
    if (o.laut) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 3 + i / 3) % 1; c.save(); c.globalAlpha *= 1 - q; c.beginPath(); c.arc(0, -90, 150 + q * 70, d > 0 ? -.45 : Math.PI - .45, d > 0 ? .45 : Math.PI + .45); c.lineWidth = 9 * Look.strich; c.strokeStyle = col('#ffce4a'); c.stroke(); c.restore(); }
  });
  // Knopf gross von vorn (Nahaufnahme), Radius 200; o.zahl, o.klemm
  P.reg('e2_knopf', (c, o) => {
    const z = o.zahl || 0, A = v => (-220 + v / 200 * 260) * Math.PI / 180; shape(c, rr(-330, -300, 660, 600, 60), '#c8743a', { shW: 40, lw: 14 }); shape(c, rr(-300, -270, 600, 540, 44), '#f6e3bb', { lw: 9, shW: 26 });
    for (let i = 0; i <= 40; i++) { const a = A(i * 5), g = i % 10 === 0; line(c, [[Math.cos(a) * 176, Math.sin(a) * 176], [Math.cos(a) * (g ? 206 : 192), Math.sin(a) * (g ? 206 : 192)]], g ? 12 : 6, i > 24 ? '#e2263c' : '#4a3a2c'); }
    for (const v of [0, 50, 100, 150, 200]) { const a = A(v); txt(c, String(v), Math.cos(a) * 240, Math.sin(a) * 236, 44, v > 120 ? '#e2263c' : '#4a3a2c'); }
    c.save(); c.rotate(A(z) + Math.PI / 2); const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, r = i % 2 ? 158 : 168; p.push([Math.cos(a) * r, Math.sin(a) * r]); } shape(c, poly(p), o.klemm ? '#c23a45' : '#e8553c', { lw: 12, shW: 34 }); shape(c, poly([[-15, -160], [15, -160], [8, -112], [-8, -112]]), '#ffffff', { lw: 7, sh: false }); c.restore();
    shape(c, ell(0, 0, 100), '#ffd84f', { lw: 10, shW: 20 }); txt(c, String(Math.round(z)), 0, 6, z >= 100 ? 104 : 118, '#2a1468');
  });
  // ================= Thermoskanne =================  Ursprung unten; o.becher 0..2 im Deckel, o.offen, o.glanz (0..1 wandert)
  P.reg('e2_kanne', (c, o, t) => {
    const n = o.becher === undefined ? 2 : o.becher, bl = shape;
    bl(c, rr(-34, -168, 68, 170, 16), '#cdd6e4', { shW: 20 }); c.save(); c.beginPath(); rr(-34, -168, 68, 170, 16)(c); c.clip(); c.fillStyle = col('rgba(255,255,255,.85)'); c.fillRect(-20, -170, 11, 176); c.fillStyle = col('rgba(255,255,255,.5)'); c.fillRect(-4, -170, 5, 176); c.fillStyle = col('rgba(92,110,150,.35)'); c.fillRect(19, -170, 16, 176); if (o.glanz !== undefined) { const y = -190 + o.glanz * 210; c.fillStyle = col('rgba(255,255,255,.95)'); c.beginPath(); poly([[-40, y], [40, y - 40], [40, y - 6], [-40, y + 34]])(c); c.fill(); } c.restore();
    line(c, [[-33, -138], [33, -138]], 6); bl(c, rr(-28, -184, 56, 20, 7), '#3f7f78', { lw: 7, shW: 8 });
    if (!o.offen) { if (n > 0) bl(c, poly([[-32, -180], [32, -180], [27, -226], [-27, -226]]), '#e8ecf4', { lw: 8, shW: 12 }); if (n > 1) { bl(c, poly([[-30, -206], [30, -206], [25, -250], [-25, -250]]), '#d3dbe8', { lw: 8, shW: 12 }); line(c, [[-30, -210], [30, -210]], 5, '#3f7f78'); } }
    else if (o.dampf !== false) P.draw(c, 'e2_dampf', { y: -200 }, t);
  });
  P.reg('e2_becher', (c, o, t) => { shape(c, poly([[-27, -48], [27, -48], [21, 0], [-21, 0]]), '#dfe5ef', { lw: 8, shW: 12 }); shape(c, ell(0, -48, 27, 8), o.voll === false ? '#8f9bb0' : o.kaffee || '#7a452c', { lw: 6, sh: false }); if (o.rest) { c.beginPath(); c.arc(6, -40, 5, 0, 7); c.fillStyle = col('#7a452c'); c.fill(); line(c, [[-10, -46], [-8, -26]], 5, '#7a452c'); } if (o.dampf) P.draw(c, 'e2_dampf', { y: -60 }, t); });
  P.reg('e2_dampf', (c, o, t) => { for (let i = 0; i < 2; i++) { const p = []; for (let j = 0; j < 7; j++) p.push([(i ? 13 : -11) + Math.sin(j * 1.1 + t * 2.4 + i * 2) * 7, (o.y || 0) - j * 11]); c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (const q of p) c.lineTo(q[0], q[1]); c.strokeStyle = col('rgba(255,255,255,.7)'); c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); } });
  // ================= Keks, Karten, Heft, Handy =================
  P.reg('e2_keks', (c, o) => { const p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = 46 + rnd(i) * 5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } shape(c, smooth(p), '#cf8f45', { lw: 8, shW: 16 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 10 + i * 4.2; shape(c, ell(Math.cos(a) * r, Math.sin(a) * r, 6.5, 5.5), '#5a3018', { lw: 3, sh: false }); } if (o.biss) { c.save(); c.globalCompositeOperation = 'destination-out'; c.restore(); } });
  P.reg('e2_karte', (c, o) => { const s = o.text || '', w = o.b || Math.max(170, 60 + s.length * 21), h = o.h || 116; shape(c, rr(-w / 2, -h / 2, w, h, 14), o.f || '#f2e2b8', { lw: 9, shW: 16 }); c.save(); c.setLineDash([11, 8]); c.lineWidth = 4; c.strokeStyle = col('#b88f4f'); c.beginPath(); rr(-w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 8)(c); c.stroke(); c.restore(); s.split('\n').forEach((q, i, a) => txt(c, q, 0, (i - (a.length - 1) / 2) * (o.gr || 44) + 2, o.gr || 44, o.c || '#7a2440')); });
  P.reg('e2_heft', (c, o) => { if (o.auf) { P.draw(c, 'bookopen', {}); return; } shape(c, rr(-62, -84, 124, 168, 9), o.f || '#3f6b5a', { lw: 9, shW: 18 }); shape(c, rr(-42, -56, 84, 44, 6), '#fff6e0', { lw: 5, sh: false }); txt(c, o.t || 'LÄRM', 0, -33, 27, '#c23a45'); line(c, [[-46, -84], [-46, 84]], 5, 'rgba(20,20,60,.4)'); });
  P.reg('e2_handy', (c, o, t) => { const z = o.brummt ? Math.sin(t * 60) * 4 : 0; c.save(); c.translate(z, 0); shape(c, rr(-34, -62, 68, 124, 13), '#2c2f4a', { lw: 8, shW: 12 }); shape(c, rr(-26, -48, 52, 94, 6), o.f || '#7fd0ff', { lw: 4, sh: false }); if (o.n) { F(c, 14, -34, 17, '#e8334f'); txt(c, String(o.n), 14, -33, 25, '#ffffff'); for (let i = 0; i < 3; i++) shape(c, rr(-20, -10 + i * 18, 40, 12, 4), '#ffffff', { lw: 0, sh: false }); } c.restore(); });
  P.reg('e2_zettel', (c, o) => { shape(c, poly([[-58, -44], [58, -48], [60, 40], [-56, 46]]), '#fff3a8', { lw: 7, shW: 12 }); txt(c, o.t || 'Morgen?', 0, 0, o.gr || 27, '#5a3a86'); shape(c, rr(-22, -60, 44, 20, 3), 'rgba(230,240,255,.8)', { lw: 4, sh: false }); });
  P.reg('e2_loeffel', c => { line(c, [[0, 70], [0, -30]], 17); line(c, [[0, 70], [0, -30]], 8, '#d5dce8'); shape(c, ell(0, -48, 17, 25), '#e4e9f2', { lw: 6, shW: 8 }); });
  P.reg('e2_teller', (c, o, t) => { shape(c, ell(0, 0, 88, 24), '#fff6e4', { lw: 8, shW: 14 }); shape(c, ell(0, -4, 64, 15), o.f || '#e9924a', { lw: 5, sh: false }); if (o.brot) shape(c, rr(-42, -34, 84, 30, 12), '#d99a56', { lw: 6, shW: 8 }); if (o.dampf) P.draw(c, 'e2_dampf', { y: -18 }, t); });
  P.reg('e2_schale', (c, o) => { shape(c, k => { k.moveTo(-52, -38); k.bezierCurveTo(-46, 8, 46, 8, 52, -38); k.closePath(); }, '#7fc7de', { lw: 8, shW: 14 }); shape(c, ell(0, -38, 52, 13), '#ffe9c4', { lw: 6, sh: false }); if (o.eis !== false) { shape(c, ell(-14, -52, 24, 22), '#ff9ec2', { lw: 6, shW: 8 }); shape(c, ell(18, -52, 24, 22), '#fff1d2', { lw: 6, shW: 8 }); } });
  P.reg('e2_toast', c => { shape(c, smooth([[-36, 36], [-38, -14], [-48, -34], [0, -46], [48, -34], [38, -14], [36, 36]]), '#d9984f', { lw: 8, shW: 14 }); shape(c, smooth([[-24, 25], [-26, -14], [0, -31], [26, -14], [24, 25]]), '#f4d79a', { lw: 0, sh: false }); });
  P.reg('e2_brot', (c, o) => { shape(c, smooth([[-60, 14], [-54, -30], [0, -44], [54, -30], [60, 14], [0, 24]]), '#d18b44', { lw: 8, shW: 16 }); line(c, [[-54, -4], [54, -4]], 9, '#8fc86a'); line(c, [[-52, 4], [52, 4]], 6, '#f6e0a8'); });
  P.reg('e2_chips', (c, o) => { shape(c, poly([[-70, -120], [70, -120], [62, 76], [-62, 76]]), '#e2453c', { lw: 9, shW: 20 }); line(c, [[-68, -100], [68, -100]], 6, '#a8262e'); shape(c, ell(0, -20, 50, 36), '#ffd84f', { lw: 6, sh: false }); txt(c, 'CHIPS', 0, -26, 32, '#a8262e'); txt(c, 'Paprika', 0, 6, 19, '#a8262e', { font: 'Baloo' }); if (o.offen) for (let i = 0; i < 4; i++) shape(c, ell(-36 + i * 24, -124 - (i % 2) * 8, 20, 12, i), '#ffc45a', { lw: 5, sh: false }); });
  P.reg('e2_chip', c => shape(c, ell(0, 0, 24, 15, .4), '#ffc45a', { lw: 6, shW: 6 }));
  P.reg('e2_joghurt', c => { shape(c, poly([[-40, -90], [40, -90], [31, 0], [-31, 0]]), '#ffffff', { lw: 8, shW: 14 }); shape(c, rr(-36, -62, 72, 34, 4), '#ff8fb0', { lw: 5, sh: false }); shape(c, ell(0, -90, 42, 9), '#dfe5ef', { lw: 6, sh: false }); });
  P.reg('e2_tuecher', (c, o) => { shape(c, rr(-58, -34, 116, 68, 10), '#6fc3e6', { lw: 8, shW: 14 }); shape(c, ell(0, -20, 34, 10), '#ffffff', { lw: 5, sh: false }); shape(c, smooth([[-26, -22], [-14, -62], [8, -50], [22, -66], [26, -20]]), '#ffffff', { lw: 6, shW: 8 }); if (o.preis) { shape(c, rr(-34, 2, 68, 26, 5), '#ffd23e', { lw: 4, sh: false }); txt(c, o.preis, 0, 15, 20, '#a8262e'); } });
  P.reg('e2_stift', c => { line(c, [[0, 60], [0, -46]], 22); line(c, [[0, 60], [0, -46]], 13, '#ffbf3a'); shape(c, poly([[-9, 60], [9, 60], [0, 84]]), '#f4d9b0', { lw: 5, sh: false }); });
  P.reg('e2_hammer', c => { line(c, [[0, 60], [0, -90]], 24); line(c, [[0, 60], [0, -90]], 13, '#c98746'); shape(c, rr(-52, -122, 92, 42, 8), '#8f98ab', { lw: 8, shW: 10 }); });
  P.reg('e2_besen', c => { line(c, [[0, 130], [0, -330]], 22); line(c, [[0, 130], [0, -330]], 12, '#c98746'); shape(c, poly([[-70, 200], [70, 200], [46, 120], [-46, 120]]), '#e2ab3c', { lw: 8, shW: 12 }); for (const x of [-34, 0, 34]) line(c, [[x * 1.3, 194], [x, 134]], 4, '#a5642f'); });
  // ================= Lampe am Tisch =================  Ursprung Fuss; o.kopf Winkel des Schirms (Grad, 0 = nach unten, + = nach rechts), o.an, o.weit Kegel
  P.reg('e2_lampe', (c, o) => { const S = o.s2 || 1, a = (o.kopf || 0) * Math.PI / 180;
    shape(c, ell(0, -6, 52, 15), '#2f7f78', { lw: 8, shW: 10 }); line(c, [[0, -10], [-34, -110], [6, -205]], 19); line(c, [[0, -10], [-34, -110], [6, -205]], 9, '#e2ab3c'); F(c, -22, -110, 9, '#2f7f78');
    c.save(); c.translate(6, -205); c.rotate(-a); if (o.an) { const g = c.createRadialGradient(0, 40, 10, 0, 40, o.weit || 420); g.addColorStop(0, 'rgba(255,240,175,.72)'); g.addColorStop(.35, 'rgba(255,232,150,.3)'); g.addColorStop(1, 'rgba(255,232,150,0)'); c.save(); c.globalAlpha *= o.an === true ? 1 : o.an; c.fillStyle = g; c.beginPath(); poly([[-44, 40], [44, 40], [230, 520], [-230, 520]])(c); c.fill(); c.restore(); shape(c, ell(0, 44, 24, 22), '#fff6c8', { lw: 5, sh: false }); }
    shape(c, poly([[-26, -26], [26, -26], [66, 46], [-66, 46]]), '#e8604c', { lw: 9, shW: 18 }); if (!o.an) shape(c, ell(0, 46, 60, 9), '#7a2f3a', { lw: 5, sh: false }); else shape(c, ell(0, 46, 60, 9), '#fff2b0', { lw: 5, sh: false }); shape(c, rr(-12, -44, 24, 20, 6), '#e2ab3c', { lw: 6, sh: false }); c.restore(); });
  // ================= Kopf-Zubehoer (als overHead, Kopfradius 150) =================
  const kopfhoerer = (dreh = 0, halb = 0) => c => { const s = Math.sin(dreh * Math.PI / 180), z = Math.abs(Math.cos(dreh * Math.PI / 180)); c.beginPath(); c.ellipse(0, -6 - halb * 10, 60 + 104 * z, 172, 0, Math.PI, 0); c.lineWidth = 34 * Look.strich + 8; c.strokeStyle = col(INK); c.stroke(); c.lineWidth = 18; c.strokeStyle = col('#e8553c'); c.stroke(); for (const d of [-1, 1]) { const x = d * (150 * z) + s * -0, v = d * s; if (z < .5 && v < 0) continue; shape(c, ell(x + (z < .5 ? 0 : 0), 14 + halb * 26, 30 + 26 * Math.abs(s), 54), '#2f3f8f', { lw: 9, shW: 14 }); shape(c, ell(x, 14 + halb * 26, 14 + 14 * Math.abs(s), 30), '#ffd23e', { lw: 6, sh: false }); } };
  const schuetzer = (dreh = 0) => c => { const s = Math.sin(dreh * Math.PI / 180), z = Math.abs(Math.cos(dreh * Math.PI / 180)); c.beginPath(); c.ellipse(0, -10, 50 + 112 * z, 176, 0, Math.PI, 0); c.lineWidth = 22 * Look.strich + 6; c.strokeStyle = col(INK); c.stroke(); c.lineWidth = 13; c.strokeStyle = col('#ffd23e'); c.stroke(); for (const d of [-1, 1]) { if (z < .5 && d * s < 0) continue; shape(c, ell(d * 152 * z, 10, 34 + 20 * Math.abs(s), 52), '#ff7a2f', { lw: 9, shW: 14 }); } };
  const stoepsel = (dreh = 0) => c => { const z = Math.cos(dreh * Math.PI / 180), s = Math.sin(dreh * Math.PI / 180); for (const d of [-1, 1]) { const x = d * 158 * z; if (Math.abs(s) > .5 && d * s < 0) continue; shape(c, ell(x, 18, 15, 13), '#ff9a2e', { lw: 6, sh: false }); } };
  // Keks im Mund: prallere Backe + Keksrand
  const keksmund = (o = {}) => c => { for (const d of [-1, 1]) { shape(c, ell(d * 96 + 12, 66, 40, 38), o.haut || '#e9b48c', { lw: 0, shW: 10 }); c.beginPath(); c.arc(d * 96 + 12, 66, 39, d > 0 ? -.9 : Math.PI - 1.2, d > 0 ? 1.2 : Math.PI + .9); c.lineWidth = 7 * Look.strich; c.strokeStyle = col(INK); c.lineCap = 'round'; c.stroke(); } c.save(); c.translate(14 + (o.x || 0), 84 + (o.y || 0)); c.rotate(o.rot || 0); c.beginPath(); c.rect(-80, -14 - (o.raus || 0), 160, 120); c.save(); c.clip(); c.scale(.92, .82); P.draw(c, 'e2_keks', {}); c.restore(); c.restore(); };
  // ================= Schilder, Fernglas, Eimer, Pfeife, Decke =================
  P.reg('e2_schild', (c, o, t) => { const u = o.dreh || 0, s = Math.cos(u * Math.PI / 180); for (const x of [-46, 46]) line(c, [[x * .5, -96], [x * s, -40]], 8, '#c9a66a'); c.save(); c.scale(Math.max(.04, Math.abs(s)), 1); shape(c, rr(-92, -46, 184, 92, 12), '#e0a55e', { lw: 9, shW: 16 }); line(c, [[-74, -20], [72, -22]], 4, '#b87c3e'); line(c, [[-70, 22], [76, 20]], 4, '#b87c3e'); if (s < 0) txt(c, 'DEFEKT', 0, 2, 50, '#c22436'); c.restore(); });
  P.reg('e2_fernglas', (c, o) => { for (const d of [-1, 1]) { shape(c, rr(d * 30 - 26, -30, 52, 74, 12), '#3b4a5c', { lw: 9, shW: 14 }); shape(c, ell(d * 30, o.hinten ? 40 : -28, 25, o.hinten ? 8 : 9), '#1f2738', { lw: 6, sh: false }); if (o.vorn) { shape(c, ell(d * 30, 8, 24, 26), '#9fd8ff', { lw: 7, shW: 10 }); line(c, [[d * 30 - 10, 0], [d * 30 - 2, -8]], 6, '#ffffff'); } } shape(c, rr(-12, -18, 24, 30, 6), '#e2ab3c', { lw: 6, sh: false }); });
  P.reg('e2_eimer', (c, o) => { c.beginPath(); c.arc(0, -86, 62, Math.PI, 0); c.lineWidth = 9 * Look.strich; c.strokeStyle = col(INK); c.stroke(); shape(c, poly([[-64, -92], [64, -92], [48, 0], [-48, 0]]), '#3f8fd0', { lw: 9, shW: 18 }); shape(c, ell(0, -92, 64, 15), '#2a5f96', { lw: 7, sh: false }); for (let i = 0; i < (o.n === undefined ? 4 : o.n); i++) { c.save(); c.translate(-34 + i * 22, -98 - (i % 2) * 8); c.rotate(-.35 + i * .22); c.scale(.55, .55); P.draw(c, 'e2_handy', { f: ['#7fd0ff', '#ffd27a', '#a9e0b0', '#ff9ec2'][i % 4] }); c.restore(); } txt(c, 'HANDYS', 0, -44, 27, '#ffffff'); });
  P.reg('e2_pfeife', c => { shape(c, k => { k.arc(18, 0, 24, 0, 7); }, '#ff9a2e', { lw: 8, shW: 10 }); shape(c, rr(-46, -23, 64, 24, 6), '#ff9a2e', { lw: 8, shW: 8 }); F(c, 18, 0, 8, '#5a3018'); });
  P.reg('e2_decke', (c, o) => { shape(c, smooth([[-150, 60], [-138, -90], [-60, -150], [60, -150], [138, -90], [150, 60], [70, 84], [0, 66], [-70, 84]]), o.f || '#6f8fd8', { shW: 34 }); for (const x of [-70, 0, 70]) line(c, [[x * 1.4, 56], [x, -20], [x * .8, -120]], 9, '#ffd98a'); });
  // ================= Moebel, die fliegen und fallen =================
  P.reg('e2_fenster', (c, o) => { shape(c, rr(-150, -170, 300, 340, 10), '#fff6e4', { shW: 20 }); for (const x of [-1, 1]) for (const y of [-1, 1]) { shape(c, rr(x > 0 ? 9 : -127, y > 0 ? 9 : -147, 118, 138, 4), 'rgba(190,232,255,.75)', { lw: 7, sh: false }); if (o.bruch) { const X = x * 68, Y = y * 78; c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) line(c, [[X, Y], [X + Math.cos(i * 1.7 + x) * 58, Y + Math.sin(i * 1.7 + y) * 62]], 5, '#ffffff'); } } });
  P.reg('e2_scherben', (c, o, t) => { const u = o.u || 0; for (let i = 0; i < (o.n || 26); i++) { const a = rnd(i) * 6.283, v = 240 + rnd(i + 40) * 620, x = Math.cos(a) * v * u, y = Math.sin(a) * v * u * .7 + 620 * u * u, r = 14 + rnd(i + 80) * 26; c.save(); c.translate(x, y); c.rotate(i + u * (4 + rnd(i) * 7)); shape(c, poly([[-r, r * .5], [r * .2, -r], [r, r * .7]]), 'rgba(205,238,255,.92)', { lw: 5, sh: false }); c.restore(); } });
  P.reg('e2_schrank', (c, o) => { shape(c, rr(-190, -640, 380, 640, 12), '#b8763a', { shW: 40 }); for (const d of [-1, 1]) { shape(c, rr(d > 0 ? 8 : -174, -610, 166, 560, 8), '#cf8f4a', { lw: 9, shW: 20 }); shape(c, ell(d * 26, -330, 10), '#ffd23e', { lw: 5, sh: false }); } });
  P.reg('e2_regal', (c, o) => { shape(c, rr(-150, -520, 300, 520, 10), '#a5642f', { shW: 30 }); for (let j = 0; j < 4; j++) { shape(c, rr(-132, -502 + j * 126, 264, 108, 4), '#7a4522', { lw: 6, sh: false }); if (!o.leer) for (let i = 0; i < 6; i++) shape(c, rr(-124 + i * 41, -470 + j * 126 + (i % 3) * 8, 36, 76 - (i % 3) * 8, 7), ['#5fb0d8', '#ffc24a', '#f0604d', '#5fae8a', '#fff1d2', '#b88fe0'][(i + j * 2) % 6], { lw: 5, shW: 8 }); } });
  P.reg('e2_tafel', (c, o) => { c.translate(0, -230); shape(c, rr(-420, -230, 840, 460, 14), '#b8763a', { shW: 24 }); shape(c, rr(-396, -206, 792, 412, 6), '#2f6b50', { lw: 8, shW: 30 }); txt(c, o.t || 'Mathe', 0, -40, 90, '#f4f6ee', { font: 'Baloo' }); txt(c, o.t2 || '36 : 4 = ?', 0, 70, 70, '#ffe08a', { font: 'Baloo' }); });
  // Schwarm Tauben: o.u Zeit seit Start, o.n
  P.reg('e2_tauben', (c, o, t) => { for (let i = 0; i < (o.n || 60); i++) { const u = (o.u || 0) - rnd(i + 5) * .5; if (u < 0) continue; const a = -Math.PI * (.12 + .76 * rnd(i)), v = 380 + rnd(i + 9) * 620, x = (rnd(i + 21) - .5) * (o.breit || 900) + Math.cos(a) * v * u, y = Math.sin(a) * v * u - 60 * u * u, s = (.42 + .5 * rnd(i + 33)) * (o.s2 || 1); c.save(); c.translate(x, y); c.scale(Math.cos(a) < 0 ? -s : s, s); P.draw(c, 'pigeon', { fly: 1 }, t * (1 + .3 * rnd(i)) + i); c.restore(); } });
  // ================= Handwagen =================  Ursprung Boden Mitte, zeigt nach rechts; o.matratzen, o.rad (Grad)
  P.reg('e2_wagen', (c, o) => { const n = o.matratzen || 0; for (const x of [-120, 120]) { shape(c, ell(x, -52, 50), '#3b3f55', { lw: 9, sh: false }); shape(c, ell(x, -52, 33), '#ffd23e', { lw: 6, sh: false }); for (let i = 0; i < 4; i++) { const a = (o.rad || 0) * Math.PI / 180 + i * .785; line(c, [[x - Math.cos(a) * 31, -52 - Math.sin(a) * 31], [x + Math.cos(a) * 31, -52 + Math.sin(a) * 31]], 6, '#c8743a'); } F(c, x, -52, 9, INK); }
    line(c, [[185, -88], [300, -140]], 20); line(c, [[185, -88], [300, -140]], 10, '#a5642f'); shape(c, rr(-205, -122, 410, 46, 8), '#c8743a', { shW: 18 }); line(c, [[-190, -100], [190, -100]], 4, '#8a4a22');
    for (let i = 0; i < n; i++) { const y = -122 - 50 * (i + 1) + (i ? 6 * i : 0), f = ['#f6f0e4', '#cfe3f7', '#ffd9e0'][i % 3]; shape(c, rr(-212 + i * 4, y, 424 - i * 8, 52, 24), f, { shW: 16 }); for (let j = 0; j < 7; j++) line(c, [[-180 + j * 60, y + 8], [-180 + j * 60, y + 44]], 4, 'rgba(90,110,170,.45)'); }
    if (!n) shape(c, smooth([[-180, -120], [-160, -168], [0, -160], [160, -170], [180, -120]]), '#7fb8e8', { shW: 18 }); });
  P.reg('e2_matratze', (c, o) => { shape(c, rr(-260, -56, 520, 56, 26), o.f || '#f6f0e4', { shW: 18 }); for (let j = 0; j < 9; j++) line(c, [[-230 + j * 57, -46], [-230 + j * 57, -10]], 4, 'rgba(90,110,170,.45)'); });
  // ================= Schornstein =================  Ursprung Fuss, 80 m gross gedacht; o.kipp Grad, o.biege (Verbeugung), o.riss
  P.reg('e2_schornstein', (c, o) => { const N = 26, H = o.H || 2000, th = (o.kipp || 0) * Math.PI / 180, bi = (o.biege || 0) * Math.PI / 180, A = [], B = []; let x = 0, y = 0; for (let i = 0; i <= N; i++) { const u = i / N, a = th + bi * u * u, w = (o.B || 150) * (1 - .42 * u) * (i > N - 2 ? 1.18 : 1); A.push([x - Math.cos(a) * w, y - Math.sin(a) * w]); B.push([x + Math.cos(a) * w, y + Math.sin(a) * w]); x += Math.sin(a) * H / N; y -= Math.cos(a) * H / N; }
    shape(c, poly([...A, ...B.reverse()]), '#c2573a', { shW: 60, lw: o.lw || 10 }); B.reverse(); for (let i = 1; i < N; i++) { line(c, [A[i], B[i]], 5, '#8e3a26'); for (let j = 0; j < 4; j++) { const v = (j + (i % 2 ? .25 : .7)) / 4; const p = [A[i][0] + (B[i][0] - A[i][0]) * v, A[i][1] + (B[i][1] - A[i][1]) * v], q = [A[i + 1][0] + (B[i + 1][0] - A[i + 1][0]) * v, A[i + 1][1] + (B[i + 1][1] - A[i + 1][1]) * v]; line(c, [p, q], 4, '#8e3a26'); } }
    for (const i of [20, 23]) c.save(), c.beginPath(), poly([A[i], B[i], B[i + 1], A[i + 1]])(c), c.fillStyle = col('#fff3e4'), c.fill(), c.lineWidth = 6, c.strokeStyle = col(INK), c.stroke(), c.restore();
    if (o.riss) line(c, [A[2], [0, -H * .11], B[3], [B[4][0] - 40, B[4][1] - 30]], 12, '#4a1f14'); });
  // ================= Tiere =================
  P.reg('e2_reiher', (c, o, t) => { const g = '#aab6c8', k = o.kopf || 0; line(c, [[-6, -150], [-8, 0]], 13); line(c, [[-6, -150], [-8, 0]], 6, '#e09a3c'); if (o.zwei) { line(c, [[16, -150], [18, 0]], 13); line(c, [[16, -150], [18, 0]], 6, '#e09a3c'); } shape(c, smooth([[-96, -150], [-60, -226], [20, -240], [58, -206], [30, -156], [-30, -138]]), g, { shW: 22 }); shape(c, smooth([[-108, -146], [-50, -206], [14, -192], [-20, -154]]), '#7f8fa8', { lw: 7, shW: 12 });
    c.save(); c.translate(42, -214); c.rotate(k * Math.PI / 180); line(c, [[0, 0], [54, -70], [14, -138]], 34); line(c, [[0, 0], [54, -70], [14, -138]], 20, '#e6ebf4'); shape(c, ell(22, -156, 31, 24), '#eef2f8', { lw: 8, shW: 10 }); shape(c, poly([[46, -166], [142, -150], [46, -144]]), '#ffb13c', { lw: 7, sh: false }); line(c, [[10, -174], [-44, -186]], 12); line(c, [[10, -174], [-44, -186]], 6, '#3b4a6a'); F(c, 32, -160, 7, INK); line(c, [[22, -167], [41, -166]], 5, INK); c.restore(); });
  P.reg('e2_katze', (c, o, t) => { const f = o.f || '#e8923c', d = shade(f, -.22), l = o.lauf ? Math.sin(t * 15 + (o.p || 0)) : 0, w = Math.sin(t * 3 + (o.p || 0)) * 14; if (o.sitz) { line(c, [[50, -14], [96, -20], [92 + w * .4, -86]], 27); line(c, [[50, -14], [96, -20], [92 + w * .4, -86]], 15, f); shape(c, smooth([[-46, 0], [-42, -84], [0, -120], [46, -84], [54, 0]]), f, { shW: 20 }); shape(c, ell(0, -40, 20, 32), o.f2 || '#fff1dc', { lw: 0, sh: false }); for (const x of [-22, 22]) shape(c, ell(x, -4, 17, 11), o.f2 || '#fff1dc', { lw: 6, sh: false }); }
    else { line(c, [[-84, -84], [-140, -100], [-128 + w, -168]], 27); line(c, [[-84, -84], [-140, -100], [-128 + w, -168]], 15, f); for (const [x, s] of [[-68, 1], [-40, -1], [38, 1], [64, -1]]) { line(c, [[x, -56], [x + l * s * 26, -4]], 27); line(c, [[x, -56], [x + l * s * 26, -4]], 15, s > 0 ? f : d); } shape(c, smooth([[-94, -72], [-70, -112], [40, -114], [82, -84], [70, -46], [-70, -46]]), f, { shW: 20 }); for (const x of [-46, -18, 12]) line(c, [[x, -110], [x + 4, -84]], 8, d); }
    c.save(); c.translate(o.sitz ? 0 : 84, o.sitz ? -140 : -122); for (const s of [-1, 1]) shape(c, poly([[s * 46, -18], [s * 42, -68], [s * 10, -42]]), f, { lw: 8, shW: 8 }); shape(c, ell(0, 0, 52, 44), f, { lw: 9, shW: 16 }); for (const x of [-12, 0, 12]) line(c, [[x, -42], [x * .8, -26]], 6, d); for (const s of [-1, 1]) { shape(c, ell(s * 20, -4, 13, 12), '#ffffff', { lw: 5, sh: false }); F(c, s * 20 + 2, -3, 6, INK); c.beginPath(); c.rect(s * 20 - 15, -18, 30, 10); c.fillStyle = col(f); c.fill(); line(c, [[s * 20 - 13, -8], [s * 20 + 13, -8]], 5); for (const y of [12, 20]) line(c, [[s * 26, y], [s * 60, y + (y - 14) * .8]], 3, INK); } shape(c, poly([[-6, 8], [6, 8], [0, 15]]), '#ff8f9d', { lw: 4, sh: false }); line(c, [[-9, 22], [0, 17], [9, 22]], 5); c.restore(); });
  // ================= Schwan (3D-Bilder aus sets/schwanbilder.py) =================
  // Nr = naechster vorhandener Winkel; teil 'h' = ganz, 'v' = nur das, was vor der Heckbank liegt
  P.reg('e2_schwan', (c, o) => { let w = Math.round((o.dreh || 0) / 30) * 30; while (w > 180) w -= 360; while (w <= -180) w += 360; const im = bild[w + '_' + (o.teil || 'h')]; c.save(); if (o.kipp) c.rotate(o.kipp * Math.PI / 180); if (im) { c.drawImage(im, -1000, -1120); } else shape(c, ell(0, -100, 480, 200), '#ffffff'); c.restore(); });
  const NAH = 1;
  // Schwan samt Insassen in der Welt. o: welt (Wasserlinie), dreh (Bug: 0 = zur Kamera, 90 = rechts), tief (m eingetaucht), kipp (Grad), du / irmi = Actor-Optionen, schaukel
  function schwan(k, o) {
    const w = o.welt, isK = Array.isArray(w[0]), tt = k.t, ort = isK ? null : w, num = v => Array.isArray(v) ? kf(v, tt) : v || 0, tief = num(o.tief) , dreh = num(o.dreh), kipp = num(o.kipp) + (o.schaukel === 0 ? 0 : Math.sin(tt * 1.6) * (o.schaukel || .8)), schau = Math.sin(tt * 1.3) * .012 - tief;
    const p = isK ? kf(w.map(q => [q[0], q[1][0], q[1][1], ...(q[2] ? [q[2]] : [])]), tt) : ort, z = o.z === undefined ? -.3 : o.z; const W3 = [p[0], p[1], z], R = Math.round(dreh / 30) * 30 * Math.PI / 180, rechts = Math.sin(R), vorn = Math.cos(R), kr = kipp * Math.PI / 180;
    const pr = (teil, dy = 0) => k.prop('e2_schwan', { welt: W3, dreh, teil, dy: 0, hoch: schau, rot: kipp, schatten: 0, dick: .02, tiefe: teil === 'v' ? -.05 : 0, strich: 1 });
    // Sitzplatz s (-.62 = Heck/DU, +.62 = Bug/Irmi) als Versatz im Bild
    const ppm = k.p3(W3[0], W3[1], W3[2]).ppm, platz = (x, h) => { const X = x * rechts, Y = h; return [(X * Math.cos(kr) - -Y * Math.sin(kr)) * ppm, (X * Math.sin(kr) + -Y * Math.cos(kr)) * ppm]; };
    const mensch = (name, x, q, blick) => { const [dx, dy] = platz(x, .3 + schau + (q.hoch || 0)); const h = (k.E.cast[name] || {}).h || 1.6; return k.actor(name, { welt: W3, dx: dx + (q.dx || 0), dy: dy + (q.h2 === undefined ? .02 : q.h2) * ppm + num(q.dy) + sitz(k, name, 0) * 0, dreh: blick, legs: 'sit', seat: 30, ruhig: true, schatten: 0, shadow: false, rot: kipp, dick: .02, ...q, hoch: undefined, h2: undefined, dx2: undefined }); };
    const r = {}; pr('h'); if (o.irmi && vorn < 0) r.irmi = mensch(o.irmi.name || 'irmi', .62, { ...o.irmi }, o.irmi.dreh === undefined ? dreh + 180 : o.irmi.dreh);
    if (o.du) r.du = mensch('du13', -.62, { ...o.du }, o.du.dreh === undefined ? dreh : o.du.dreh); if (o.irmi && vorn >= 0) r.irmi = mensch(o.irmi.name || 'irmi', .62, { ...o.irmi }, o.irmi.dreh === undefined ? dreh + 180 : o.irmi.dreh);
    pr('v'); r.welt = W3; r.ppm = ppm; r.p = k.p3(...W3);
    // Kielwasser / Ring an der Wasserlinie
    if (o.welle !== 0) k.draw(c => { const q = r.p, L = 1.35 * Math.abs(rechts) + .8 * Math.abs(vorn); for (let i = 0; i < 3; i++) { const u = (tt * .35 + i / 3) % 1, rx = (L + .12 + u * .55) * q.ppm; c.beginPath(); c.ellipse(q.x, q.y, rx, rx * Math.max(.06, o.flach || .1), 0, .08, Math.PI - .08); c.lineWidth = Math.max(1, .022 * q.ppm * (1 - u)); c.strokeStyle = `rgba(255,255,255,${(.75 * (1 - u)).toFixed(3)})`; c.stroke(); } });
    return r;
  }
  // Sitzhoehe in Figureneinheiten fuer eine Sitzflaeche in m
  function sitz(k, name, m) { const sp = k.E.cast[name], B = Object.assign({}, BUILDS[sp.build || 'teen'], sp.dims || {}); return m * unitsTall(B) / (sp.h || B.h); }
  // ================= Regen, Lichtfleck, Dunkel =================
  const regen = (k, o = {}) => k.screen((c, t) => { c.strokeStyle = o.f || 'rgba(214,232,255,.62)'; c.lineCap = 'round'; for (let i = 0; i < (o.n || 130); i++) { const z = .5 + rnd(i) * .9, x = (rnd(i + 20) * 2200 - t * 120 * z) % 2200, y = (rnd(i + 40) * 1300 + t * 1500 * z) % 1300 - 100, l = 30 + 34 * z; c.lineWidth = 1.5 + 2 * z; c.beginPath(); c.moveTo((x + 2200) % 2200 - 100, y); c.lineTo((x + 2200) % 2200 - 100 - l * .1, y + l); c.stroke(); } });
  // Nachtstimmung ueber das ganze Bild (statt tint)
  const nachtlicht = (k, a = .5) => k.screen(c => { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = '#4a62d8'; c.fillRect(-60, -60, 2040, 1200); c.restore(); });
  const zahl = (k, s, o = {}) => k.text(s, { at: o.at || [960, 170], size: o.size || 130, color: o.color || '#ffd84f', t0: o.t0 || 0, t1: o.t1, rot: o.rot || 0, style: o.style });
  // ================= Kurzform fuer Figuren =================
  // fig(k, name, x, y, blick, o): steht; o.h = Sitzhoehe in m -> sitzt; o.db = Schallringe beim Reden (o.ring Zusatz fuer laut()); z ueber o.z
  function fig(k, name, x, y, blick, o = {}) {
    const { h, db, ring, z, ...r } = o, q = { welt: z === undefined ? [x, y] : [x, y, z], blick, ruhig: true, emo: 'neutral', arms: 'down', ...r };
    if (h !== undefined) { q.legs = r.legs || 'sit'; q.seat = sitz(k, name, h); }
    const a = k.actor(name, q); if (db) laut(k, a, db, ring || {}); return a;
  }
  // Ein Ring um einen Weltpunkt (Knall, Schritt, Klopfen): zeiten = lokale Sekunden
  const knall = (k, x, y, z, db, zeiten, o = {}) => k.draw(() => { const p = k.p3(x, y, z); if (p.z > .1) ringe(k, p.x, p.y, (o.r || .15) * p.ppm, db, zeiten.map(q => k.t - q), { weit: (o.weit || 3) * p.ppm, dauer: o.dauer || .9, flach: o.flach, m: o.m || 1.4 }); });
  // Staubwolke an einem Weltpunkt ab t0
  const staub = (k, x, y, z, t0, s = 1.5) => { const p = k.p3(x, y, z); k.fx('dust', { x: p.x, y: p.y, t0, s: s * Math.min(3, p.ppm / 260), n: 12, dur: .9 }); };
  // Gesprochene Zeilen anderer Figuren: normale, duenne Ringe sind nicht noetig
  fertig = { nachtlicht, staub, fig, knall, ringe, laut, stil, txt, punkt: F, kopfhoerer, schuetzer, stoepsel, keksmund, schwan, sitz, regen, zahl, geladen };
  return fertig;
};
