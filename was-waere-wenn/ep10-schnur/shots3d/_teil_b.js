// Folge 10, Teil B (Kapitel 07 bis 13): eigene Helfer und Requisiten (Vorsatz e10b_).  const B = require('./_teil_b')(T, H);
module.exports = (T, H) => {
  const { P, shape, line, rr, ell, poly, smooth, col, shade, INK, clamp, rnd } = T, D = Math.PI / 180, lerp = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const fl = (c, p, f) => { c.beginPath(); p(c); c.fillStyle = col(f); c.fill(); };
  // Bild in eine Ebene der Welt legen: O = Ursprung [x, y, z], X und Z = Vektoren in m; male mit 400 Einheiten je Meter, y nach unten (affin um die Mitte, fuer kleine Schilder)
  const flaeche = (k, O, X, Z, male) => k.draw(c => { const o = k.p3(...O), a = k.p3(...O.map((v, i) => v + X[i] * .5)), b = k.p3(...O.map((v, i) => v + Z[i] * .5)), n = .5 * 400; c.save(); c.transform((a.x - o.x) / n, (a.y - o.y) / n, -(b.x - o.x) / n, -(b.y - o.y) / n, o.x, o.y); male(c, k.wt); c.restore(); });
  // Figur nur oberhalb einer Bildhoehe zeichnen (Fenster, Reling)
  const oben = (k, y, fn) => { const c = k.ctx; c.save(); c.beginPath(); c.rect(-400, -400, 2720, y + 400); c.clip(); const r = fn(); c.restore(); return r; };
  // Zug am Bahnsteig: zwei Wagen in einer Ebene quer zur Kamera, dx = Weg nach rechts in m. Das offene Fenster liegt bei x = .5 + dx
  const zug = (k, dx, o = {}) => { const K = k.q3.kam, r = Math.hypot(K[3], K[4]) || 1; for (const i of [-1, 0]) k.prop('e10_wagen', { welt: [1.21 + dx + i * 6.12 * K[3] / r, 2.18 + i * 6.12 * K[4] / r, -.8], schatten: 0, offen: i ? undefined : 1, rad: dx * 3, leute: i ? ['m3', 'm9', undefined, 'm12'] : ['m7', undefined, 'm18', undefined], ...o }); };
  // letzter Wagen von hinten, ganz weit weg: 2,8 m breit, 3,3 m hoch, winziges plattes Gesicht in der Scheibe
  P.reg('e10b_zugende', (c, o) => { shape(c, rr(-560, -1340, 1120, 1130, 110), '#4d8fa8', { lw: 22, shW: 60 }); fl(c, rr(-560, -520, 1120, 60, 0), '#fff3dc'); shape(c, rr(-330, -1190, 660, 560, 60), '#6a7f94', { lw: 22, sh: false });
    if (o.mann !== 0) { c.save(); c.beginPath(); rr(-330, -1190, 660, 560, 60)(c); c.clip(); shape(c, smooth([[-250, -560], [-170, -720], [170, -720], [250, -560]]), '#a8763f', { lw: 16, sh: false }); shape(c, ell(0, -880, 175, 185), '#e8b48c', { lw: 18, shW: 20 }); shape(c, smooth([[-180, -900], [-150, -1050], [0, -1090], [150, -1050], [180, -900], [90, -990], [-100, -990]]), '#6b4a30', { lw: 14, sh: false }); for (const x of [-68, 68]) { shape(c, ell(x, -900, 34, 32), '#ffffff', { lw: 10, sh: false }); fl(c, ell(x, -895, 15), INK); } shape(c, ell(0, -845, 40, 32), '#f2c8a6', { lw: 9, sh: false }); fl(c, ell(0, -770, 40, 18), '#c96a6a'); shape(c, smooth([[-105, -815], [0, -832], [105, -815], [60, -790], [-60, -790]]), '#6b4a2c', { lw: 9, sh: false }); c.restore(); }
    for (const x of [-430, 430]) shape(c, ell(x, -380, 54), '#e8453c', { lw: 16, sh: false }); shape(c, rr(-520, -215, 1040, 90, 20), '#4a4f6a', { lw: 16, sh: false }); for (const x of [-330, 330]) shape(c, rr(x - 60, -140, 120, 140, 26), '#4a4f6a', { lw: 14, sh: false }); });
  // Heck des letzten Wagens, bildfuellend, ohne Mann (der steht als Figur dahinter)
  P.reg('e10b_heck', (c, o, t) => { const z = Math.sin(t * 19) * 3, f = rr(-600, -440, 1200, 700, 70); c.save(); c.translate(0, z); if (o.teil !== 'vorn') { fl(c, rr(-1000, -600, 2000, 1200, 0), '#6a7f94'); c.restore(); return; }
    c.beginPath(); c.rect(-1000, -600, 2000, 1200); f(c); c.fillStyle = col('#4d8fa8'); c.fill('evenodd'); fl(c, rr(-1000, 340, 2000, 60, 0), '#fff3dc'); for (const x of [-740, 740]) shape(c, ell(x, 450, 62), '#e8453c', { lw: 12, shW: 16 });
    c.beginPath(); f(c); c.lineWidth = 30; c.strokeStyle = col(INK); c.stroke(); c.lineWidth = 12; c.strokeStyle = col('#dfe4ee'); c.stroke(); line(c, [[-500, 200], [-300, -360]], 44, 'rgba(255,255,255,.26)'); line(c, [[-400, 220], [-230, -250]], 16, 'rgba(255,255,255,.26)'); c.restore(); });
  return { flaeche, oben, zug, lerp, gl, fl };
};
