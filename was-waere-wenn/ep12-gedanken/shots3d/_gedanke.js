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
    if (o.wolke) { const p = [], n = 13; for (let i = 0; i < n; i++) { const a = i / n * 6.283; p.push([m[0] + Math.cos(a) * o.w / 2, m[1] + Math.sin(a) * o.h / 2, .17 * (o.w * .6 + o.h * .4) * (1 + .12 * Math.sin(i * 2.4))]); } for (const [x, yy, r] of p) shape(c, ell(x, yy, r), '#ffffff', { lw: 10, sh: false }); c.fillStyle = col('#ffffff'); c.beginPath(); c.ellipse(m[0], m[1], o.w / 2, o.h / 2, 0, 0, 7); c.fill(); for (const [x, yy, r] of p) { c.beginPath(); c.arc(x, yy, r - 4, 0, 7); c.fill(); } }
    c.save(); c.translate(m[0], m[1]); o.mal(c); c.restore(); });
  // Lichtkegel der Scheinwerfer (Punkte in Kulissen-Pixeln)
  const kegel = (k, L, a = .2, hof = 78) => k.draw(c => { c.save(); c.globalCompositeOperation = 'screen'; for (const [x, y, zx, zy, b] of L) { const n = Math.hypot(zx - x, zy - y), px = -(zy - y) / n, py = (zx - x) / n, g = c.createLinearGradient(x, y, zx, zy); g.addColorStop(0, `rgba(255,240,190,${a * 1.7})`); g.addColorStop(.5, `rgba(255,236,180,${a * .5})`); g.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + px * hof / 8, y + py * hof / 8); c.lineTo(zx + px * b, zy + py * b); c.lineTo(zx - px * b, zy - py * b); c.lineTo(x - px * hof / 8, y - py * hof / 8); c.fill(); const h = c.createRadialGradient(x, y, 0, x, y, hof); h.addColorStop(0, 'rgba(255,250,225,.95)'); h.addColorStop(.25, 'rgba(255,240,190,.5)'); h.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = h; c.beginPath(); c.arc(x, y, hof, 0, 7); c.fill(); } c.restore(); });
  // Papas Zeichen: Muetze ins Gesicht gezogen. a = Rueckgabe von k.actor, dreh = Koerperdrehung in Grad, tief 0..1 (1 = Augen weg)
  const schirm = (k, a, dreh = 0, tief = 1, f = '#3f8a4e') => k.draw(c => { const q = a.r / 150, sx = Math.sin(dreh * Math.PI / 180); c.save(); c.translate(a.head[0], a.head[1]); c.scale(q, q); c.translate(0, 62 * tief);
    shape(c, g => { g.moveTo(-164, -58); g.bezierCurveTo(-166, -292, 166, -292, 164, -58); g.quadraticCurveTo(0, -34, -164, -58); g.closePath(); }, f, { shW: 24 }); for (const l of [-60, 0, 60]) { const x = Math.sin((l + dreh) * Math.PI / 180); if (Math.cos((l + dreh) * Math.PI / 180) > .1) line(c, [[sx * 20, -230], [x * 122, -178], [x * 158, -60]], 4, '#2f6a3c'); } shape(c, ell(sx * 20, -233, 14, 8), f, { lw: 6, sh: false });
    shape(c, g => { const m = sx * 120, b = 150 - Math.abs(sx) * 25; g.moveTo(m - b, -62); g.bezierCurveTo(m - b * .95, 12, m + b * .95, 12, m + b, -62); g.quadraticCurveTo(m, -30, m - b, -62); g.closePath(); }, '#357544', { shW: 16 }); c.restore(); });
  return { denk, schein, kegel, schirm };
};
