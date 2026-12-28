// Gedankenbilder der Folge 12: leuchten, haben einen weissen Rand und zwei Punkte zum Kopf. Schweben, haben kein Gewicht, werfen keinen Schatten.
// k.gedanke-Ersatz: denk(k, { kopf: [x, y], w, h, hoch, mal(c) })   w/h = Groesse in Pixeln, hoch = Abstand der Unterkante zum Scheitel
module.exports = ({ P, shape, line, rr, ell, poly, smooth, col, INK, Look }) => {
  const schein = (c, x, y, r, f = '255,246,214', a = .55) => { const g = c.createRadialGradient(x, y, r * .15, x, y, r); g.addColorStop(0, `rgba(${f},${a})`); g.addColorStop(.55, `rgba(${f},${a * .35})`); g.addColorStop(1, `rgba(${f},0)`); c.save(); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); };
  // Eisbaer, 1000 Einheiten hoch, Ursprung = Unterkante Mitte (steht aufrecht, winkt, Finger vor dem Mund)
  P.reg('denkbaer', (c, o, t) => {
    const W = '#ffffff', S = '#d9e8fb', L = q => q * (o.lw || 1), w = Math.sin(t * 5) * .1;
    const pfote = (x, y, r) => { shape(c, ell(x, y, r, r * .92), W, { lw: L(13), shW: 26 }); for (const d of [-1, 0, 1]) shape(c, ell(x + d * r * .5, y - r * .45 + Math.abs(d) * r * .16, r * .17), '#8fa6c9', { lw: 0, sh: false }); shape(c, ell(x, y + r * .22, r * .42, r * .32), '#8fa6c9', { lw: 0, sh: false }); };
    for (const d of [-1, 1]) shape(c, smooth([[d * 60, -250], [d * 250, -230], [d * 262, -30], [d * 210, 0], [d * 80, 0], [d * 40, -60]]), W, { lw: L(13), shW: 40 }); // Beine
    c.save(); c.translate(225, -585); c.rotate(-.12 + w); shape(c, smooth([[-60, 60], [40, 70], [150, -90], [190, -250], [90, -290], [30, -150], [-60, -50]]), W, { lw: L(13), shW: 30 }); pfote(140, -290, 82); c.restore(); // winkender Arm
    shape(c, smooth([[-235, -120], [-272, -330], [-225, -560], [-110, -665], [110, -665], [225, -560], [272, -330], [235, -120], [100, -62], [-100, -62]]), W, { lw: L(13), shW: 60 });
    shape(c, ell(0, -300, 150, 180), S, { lw: 0, sh: false });
    for (const d of [-1, 1]) { shape(c, ell(d * 150, -925, 58, 56), W, { lw: L(13), shW: 14 }); shape(c, ell(d * 150, -920, 30, 28), '#f2b9c4', { lw: 0, sh: false }); }
    shape(c, smooth([[-205, -780], [-190, -905], [-80, -985], [80, -985], [190, -905], [205, -780], [130, -640], [-130, -640]]), W, { lw: L(13), shW: 44 });
    for (const d of [-1, 1]) { shape(c, ell(d * 82, -838, 21, 27), INK, { lw: 0, sh: false }); shape(c, ell(d * 82 + 7, -847, 7), '#ffffff', { lw: 0, sh: false }); shape(c, ell(d * 138, -778, 30, 17), 'rgba(255,150,170,.55)', { lw: 0, sh: false }); }
    shape(c, ell(0, -745, 98, 72), S, { lw: L(10), shW: 12 }); shape(c, ell(0, -783, 38, 25), INK, { lw: 0, sh: false }); line(c, [[0, -760], [0, -728]], 9, INK); line(c, [[-34, -722], [0, -712], [34, -722]], 9, INK);
    shape(c, smooth([[-215, -590], [-262, -500], [-190, -440], [-70, -560], [-20, -640], [-95, -680]]), W, { lw: L(13), shW: 26 }); // Arm vor der Brust
    shape(c, rr(-34, -742, 44, 120, 22), W, { lw: L(12), shW: 8 }); shape(c, ell(-50, -632, 76, 62), W, { lw: L(13), shW: 20 }); for (const d of [0, 1, 2]) line(c, [[-88 + d * 32, -650], [-90 + d * 32, -622]], 8, '#8fa6c9'); // Finger vor dem Mund
  });
  P.reg('denkpudding', (c, o, t) => { // 1000 breit, Ursprung Unterkante Mitte
    const q = Math.sin(t * 6) * 9; shape(c, ell(0, -40, 500, 62), '#7fc4e8', { lw: 15, shW: 26 }); shape(c, ell(0, -56, 400, 40), '#ffffff', { lw: 0, sh: false });
    shape(c, smooth([[-330, -60], [-300 + q, -260], [-215 + q * 1.6, -455], [0 + q * 2, -480], [215 + q * 1.6, -455], [300 + q, -260], [330, -60], [0, -38]]), '#8a4a2c', { lw: 16, shW: 54 });
    shape(c, smooth([[-222 + q * 1.6, -440], [-200 + q * 1.6, -360], [-140 + q, -400], [-90 + q, -300], [-20 + q, -395], [60 + q, -330], [120 + q, -400], [190 + q * 1.6, -350], [222 + q * 1.6, -440], [0 + q * 2, -492]]), '#ffe9b0', { lw: 12, shW: 18 });
    shape(c, ell(q * 2, -525, 46), '#e8334f', { lw: 12, shW: 14 }); c.save(); c.translate(q * 2, -565); line(c, [[0, 0], [16, -46], [48, -66]], 12, '#4d8a3a'); c.restore(); line(c, [[-245, -200], [-222, -330]], 17, 'rgba(255,255,255,.5)'); });
  const denk = (k, o) => k.draw(c => { const [hx, hy] = o.kopf, y = hy - (o.hoch || 40), m = o.mitte || [hx, y - o.h / 2];
    if (o.schein !== 0) schein(c, m[0], m[1], Math.max(o.w, o.h) * (o.schein || .8), o.farbe, o.a);
    for (const [u, r] of [[.25, .16], [.62, .27]]) shape(c, ell(hx + (m[0] - hx) * u * .3, hy - (o.hoch || 40) * u * 1.15, Math.min(26, (o.hoch || 40) * r)), '#ffffff', { lw: 6, sh: false });
    if (o.wolke) { const p = [], n = 13; for (let i = 0; i < n; i++) { const a = i / n * 6.283; p.push([m[0] + Math.cos(a) * o.w / 2, m[1] + Math.sin(a) * o.h / 2, .17 * (o.w * .6 + o.h * .4) * (1 + .12 * Math.sin(i * 2.4))]); } for (const [x, yy, r] of p) shape(c, ell(x, yy, r), '#ffffff', { lw: 10, sh: false }); c.fillStyle = col('#ffffff'); c.beginPath(); c.ellipse(m[0], m[1], o.w / 2, o.h / 2, 0, 0, 7); c.fill(); for (const [x, yy, r] of p) { c.beginPath(); c.arc(x, yy, Math.max(0, r - 4), 0, 7); c.fill(); } }
    c.save(); c.translate(m[0], m[1]); o.mal(c); c.restore(); });
  // Lichtkegel der Scheinwerfer: weiche Raender, im Dunst sichtbar. L = [[x, y, zielx, ziely, halbbreite, staerke 0..1], ...] in Kulissen-Pixeln, d = Faktor fuer die Groesse des Lampenscheins
  const { createCanvas } = require('@napi-rs/canvas'), Q = 4, KW = 1920 / Q + 40, KH = 1080 / Q + 40, k1 = createCanvas(KW, KH), k2 = createCanvas(KW, KH);
  const kegel = (k, L, a = .2, hof = 78) => k.draw(c => {
    const g = k1.getContext('2d'), h = k2.getContext('2d'); g.clearRect(0, 0, KW, KH); h.clearRect(0, 0, KW, KH); g.globalCompositeOperation = 'lighter'; g.save(); g.translate(20, 20); g.scale(1 / Q, 1 / Q);
    for (const [x, y, zx, zy, b, m = 1] of L) if (m > .004) { const n = Math.hypot(zx - x, zy - y), px = -(zy - y) / n, py = (zx - x) / n; // viele duenne Kegel ineinander: Mitte hell, Rand laeuft aus
      for (let i = 1; i <= 9; i++) { const q = i / 9, w = b * q, r = hof * .16 * q, G = g.createLinearGradient(x, y, zx, zy), e = a * m * .20 * (1.15 - q); G.addColorStop(0, `rgba(255,238,190,${e * 1.9})`); G.addColorStop(.35, `rgba(255,236,182,${e * .85})`); G.addColorStop(.75, `rgba(255,234,178,${e * .22})`); G.addColorStop(1, 'rgba(255,234,178,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(x + px * r, y + py * r); g.lineTo(zx + px * w, zy + py * w); g.lineTo(zx - px * w, zy - py * w); g.lineTo(x - px * r, y - py * r); g.fill(); } }
    g.restore(); h.filter = 'blur(9px)'; h.drawImage(k1, 0, 0); h.filter = 'none';
    c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(k2, -20 * Q, -20 * Q, KW * Q, KH * Q);
    for (const [x, y, , , , m = 1] of L) if (m > .004) { const s = c.createRadialGradient(x, y, 0, x, y, hof); for (const [o, e] of [[0, .95], [.12, .72], [.28, .34], [.55, .11], [1, 0]]) s.addColorStop(o, `rgba(255,243,205,${e * m})`); c.fillStyle = s; c.beginPath(); c.arc(x, y, hof, 0, 7); c.fill(); }
  });
  // Papas Zeichen: Muetze ins Gesicht gezogen. dreh = Kopfdrehung zur Kamera in Grad, tief 0..1 (1 = Augen weg), f = Farbe. sp: { hat: undefined } setzen!
  // Sauberster Weg: k.actor(..., { overHead: c => kappe(c, dreh, tief) }), dann liegt eine Hand richtig VOR dem Schirm.
  const kappe = (c, dreh = 0, tief = 1, f = '#3f8a4e') => { const sx = Math.sin(dreh * Math.PI / 180); c.save(); c.translate(0, 62 * tief);
    shape(c, g => { g.moveTo(-164, -58); g.bezierCurveTo(-166, -292, 166, -292, 164, -58); g.quadraticCurveTo(0, -34, -164, -58); g.closePath(); }, f, { shW: 24 }); for (const l of [-60, 0, 60]) { const x = Math.sin((l + dreh) * Math.PI / 180); if (Math.cos((l + dreh) * Math.PI / 180) > .1) line(c, [[sx * 20, -230], [x * 122, -178], [x * 158, -60]], 4, '#2f6a3c'); } shape(c, ell(sx * 20, -233, 14, 8), f, { lw: 6, sh: false });
    shape(c, g => { const m = sx * 120, b = 150 - Math.abs(sx) * 25; g.moveTo(m - b, -62); g.bezierCurveTo(m - b * .95, 12, m + b * .95, 12, m + b, -62); g.quadraticCurveTo(m, -30, m - b, -62); g.closePath(); }, '#357544', { shW: 16 }); c.restore(); };
  // a = Rueckgabe von k.actor: zeichnet die Muetze nachtraeglich darueber
  const schirm = (k, a, dreh = 0, tief = 1, f) => k.draw(c => { c.save(); c.translate(a.head[0], a.head[1]); c.scale(a.r / 150, a.r / 150); kappe(c, dreh, tief, f); c.restore(); });
  // Fahrer am Lenkrad, Haende genau am Kranz (bzw. eine Hand am Schirm). Ziel wird je Bild nachgerechnet.
  // o: { at, dreh, kopf, tief (Muetze 0..1), greif (0..1: rechte Hand am Schirm), rad: { x, y, rx, ry, phi (rad), malen }, vor: Funktion, die nach dem Koerper und vor den Haenden zeichnet (z. B. () => k.fg()), figur: { emo, look, ... } }
  const lenken = (k, o) => { const { rad: r, greif = 0, tief = 1, dreh = 0, kopf = 0 } = o, ph = r.phi || 0, gr = d => [r.x + d * r.rx * Math.cos(ph), r.y + d * r.rx * Math.sin(ph) * (r.ry / r.rx) - 2], g0 = k.ctx, T = g0.getTransform();
    const kranz = g => { if (r.malen === false) return; g.fillStyle = '#23252e'; g.fillRect(r.x - r.rx * .09, r.y, r.rx * .18, r.rx * 2.1); g.save(); g.translate(r.x, r.y); const u = r.rx / 66, E = () => { g.beginPath(); g.ellipse(0, 0, r.rx, r.ry, 0, 0, 7); }; E(); g.lineWidth = 14 * u; g.strokeStyle = INK; g.stroke(); for (const w of [.5, 2.6, 4.7]) line(g, [[0, 0], [Math.cos(w + ph) * r.rx, Math.sin(w + ph) * r.ry]], 6 * u, '#3d4150'); E(); g.lineWidth = 8 * u; g.strokeStyle = '#4a4f60'; g.stroke(); shape(g, ell(0, 0, 17 * u, 8 * u), '#3d4150', { lw: 4 * u, sh: false }); g.restore(); };
    const P = A => k.actor(o.wer || 'papa', { ruhig: true, legs: 'stand', shadow: false, ...o.figur, at: o.at, dreh, kopf, sp: { hat: undefined, h: 1.72, ...(o.figur || {}).sp }, overHead: g => { kappe(g, dreh + kopf, tief); g.save(); g.setTransform(k.ctx === g0 ? T : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }); kranz(g); if (o.vor && k.ctx === g0) o.vor(); g.restore(); }, arms: { L: [...A.L, 'grip', 0, 'front'], R: [...A.R, 'grip', 0, 'front'] } });
    const A = { L: [.2, .2], R: [.2, .2] }, m = 150 * o.at[2] / 335; k.ctx = createCanvas(8, 8).getContext('2d'); let a, Z;
    for (let i = 0; i < 14; i++) { a = P(A); const q = a.r / 150, S1 = [a.head[0] + 96 * q, a.head[1] + (-30 + 62 * tief) * q]; Z = { L: gr(-1), R: gr(1) }; Z.R = [Z.R[0] + (S1[0] - Z.R[0]) * greif + 34 * m / 150 * Math.sin(greif * Math.PI), Z.R[1] + (S1[1] - Z.R[1]) * greif]; for (const s of ['L', 'R']) { const h = a['hand' + s]; A[s][0] += (s === 'R' ? 1 : -1) * (Z[s][0] - h[0]) / m * .75; A[s][1] += (Z[s][1] - h[1]) / m * .75; } }
    k.ctx = g0; a = P(A); a.daneben = Math.max(...['L', 'R'].map(s => Math.hypot(Z[s][0] - a['hand' + s][0], Z[s][1] - a['hand' + s][1]))) / m; return a; };
  return { denk, schein, kegel, schirm, kappe, lenken };
};
