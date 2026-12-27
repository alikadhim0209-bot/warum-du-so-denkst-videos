// Folge 11, eigene Helfer von Teil C (Kapitel 12 bis 17). Aufruf: const C = require('./_teil_c')(T, H)
// C.nilstuer(k, o)                 Nils' Zimmertuer vom Flur aus (gruen, Schild, nur Vierkantloch, Licht im Spalt). o ueberschreibt alles
// C.fall(t, t0, h0, o)             fallender harter Gegenstand: { h (Meter ueber dem Boden), rot (Grad), t1 (Aufschlag), auf (Zeiten aller Aufschlaege) }. o: { e: Sprung 0..1, kipp: Grad, dreh: Drehung im Flug }
// C.topf(k, welt, t0, h0, o)       Topf faellt, scheppert, kippelt aus. o: { s, farbe, deckel, rot0 }
// C.kluft(k, o)                    Hose und Weste an den beiden Haken neben Nils' Tuer (Freitag bis Samstag). o: { schwung: 0..1 zusaetzlich, hose: false, weste: false }. Requisiten: 'c11_hose', 'c11_weste' (Ursprung = Aufhaenger; mit fuss: L liegt er L Einheiten tiefer, noetig in Fahrten)
// C.karton(k)                      Umzugskarton neben der Fensterbank (.32, 1.42). In ak-Fahrten mit ohne=_r fehlt er und laesst einen schwarzen Fleck: gleich nach der Tuer aufrufen, vor C.kluft und den Figuren
// C.warm(k, staerke, x, y, r)      weicher warmer Lichtfleck ueber dem Bild (Licht im Takt)
module.exports = (T, H) => {
  const { P, shape, line, ell, poly, rr, smooth, rnd, clamp, INK, shade } = T, D = Math.PI / 180, C = {};
  C.nilstuer = (k, o = {}) => k.tuer({ welt: [-.05, 0, 0], blick: 0, freistehend: false, raum: true, oeffnet: 'innen', farbe: '#7a8f5f', schild: 'ANKLOPFEN', spalt: 1, schein: '#ffd27a', ...o });
  // Fallhoehe h0 in m, freier Fall mit 9,81, dann zwei bis drei kleine Spruenge
  C.fall = (t, t0, h0, o = {}) => {
    const g = 9.81, e = o.e === undefined ? .3 : o.e, auf = []; let v = Math.sqrt(2 * g * h0), z = t0 + Math.sqrt(2 * h0 / g), h = h0, i = 0; auf.push(z);
    if (t < t0) return { h: h0, rot: o.rot0 || 0, t1: z, auf, liegt: 0, u: t - z };
    if (t < z) h = h0 - g * (t - t0) ** 2 / 2; else h = 0;
    for (let a = z; i < 3; i++) { v *= e; const d = 2 * v / g; if (d < .03) break; if (t >= a && t < a + d) h = v * (t - a) - g * (t - a) ** 2 / 2; a += d; auf.push(a); }
    const u = t - z, k0 = o.kipp === undefined ? 16 : o.kipp, dr = o.dreh || 0, r = u < 0 ? (o.rot0 || 0) + dr * clamp((t - t0) / (z - t0)) : (o.liegt || 0) + (((o.rot0 || 0) + dr - (o.liegt || 0)) * Math.exp(-9 * u)) + k0 * Math.exp(-3.4 * u) * Math.sin(u * (17 + 9 * u)) * clamp(u * 12);
    return { h: Math.max(0, h), rot: r, t1: z, auf, liegt: u > 1.6 ? 1 : 0, u };
  };
  // Topf mit zwei Griffen, 22 cm breit, 14 cm hoch. Ursprung = Mitte der Unterkante, 400 Einheiten = 1 m
  P.reg('c11_topf', (c, o) => {
    const f = o.farbe || '#c8503e', B = 46, h = o.hh || 58;
    for (const d of [-1, 1]) { line(c, [[d * (B - 4), -h + 14], [d * (B + 15), -h + 14], [d * (B + 15), -h + 25], [d * (B - 4), -h + 25]], 11); line(c, [[d * (B - 4), -h + 14], [d * (B + 15), -h + 14], [d * (B + 15), -h + 25], [d * (B - 4), -h + 25]], 5, '#40384c'); }
    shape(c, k => { k.moveTo(-B, -h); k.lineTo(B, -h); k.lineTo(B - 2, -12); k.quadraticCurveTo(B - 3, 0, B - 14, 0); k.lineTo(-B + 14, 0); k.quadraticCurveTo(-B + 3, 0, -B + 2, -12); k.closePath(); }, f, { lw: 7, shW: 16 });
    line(c, [[-B + 13, -h + 12], [-B + 14, -14]], 6, 'rgba(255,255,255,.42)'); line(c, [[-B + 4, -8], [B - 4, -8]], 4, shade(f, -.28));
    shape(c, ell(0, -h, B, 9), '#5b5468', { lw: 6, sh: false }); shape(c, ell(0, -h + 2, B - 8, 5.5), '#37313f', { lw: 0.01, sh: false });
    if (o.deckel) { shape(c, k => { k.moveTo(-B - 3, -h); k.quadraticCurveTo(0, -h - 24, B + 3, -h); k.quadraticCurveTo(0, -h + 9, -B - 3, -h); k.closePath(); }, shade(f, .1), { lw: 6, shW: 8 }); shape(c, ell(0, -h - 16, 9, 7), '#40384c', { lw: 5, sh: false }); }
  });
  C.topf = (k, welt, t0, h0, o = {}) => { const { s, farbe, hoch, deckel, ...r } = o, q = C.fall(k.t, t0, h0, r); k.prop('c11_topf', { welt, hoch: q.h, rot: q.rot, s: s || 1, farbe, hh: hoch, deckel, breit: .2 }); return q; };
  // Schlaghose am Haken: Bund oben, Beine fallen gerade, ab dem Knie doppelt so weit. 1,04 m lang, schwerer Cord mit Rippen
  const KL = '#373543', KH = '#403e4d';
  P.reg('c11_hose', (c, o, t) => { if (o.fuss) c.translate(0, -o.fuss);
    const w = Math.sin(t * 1.35 + 1) * .012 + (o.schwung || 0) * Math.sin(t * 5.2) * .07, L = 416; c.rotate(w); line(c, [[0, -2], [-30, 26]], 9); line(c, [[0, -2], [30, 26]], 9); line(c, [[0, -2], [-30, 26]], 4, '#8a5a36'); line(c, [[0, -2], [30, 26]], 4, '#8a5a36');
    const bein = d => { const s = Math.sin(t * 1.35 + .4 + d * .5) * 5 + (o.schwung || 0) * Math.sin(t * 5.2 - .6) * 14, X = [d < 0 ? -62 : -4, d < 0 ? 4 : 62], ob = o.auf && d === o.auf.bein ? o.auf.u : 0, un = [d * 66 - 80 - ob * 6 + s, d * 66 + 80 + ob * 14 + s];
      const weg = k => { k.moveTo(X[0], 22); k.bezierCurveTo(X[0] + 4, 120, d * 36 - 36, 190, d * 38 - 38 + s * .3, 240); k.quadraticCurveTo(d * 46 - 46 + s * .6, 330, un[0], L - 6); k.quadraticCurveTo((un[0] + un[1]) / 2, L + 12, un[1], L - 8); k.quadraticCurveTo(d * 46 + 46 + s * .6, 330, d * 38 + 38 + s * .3, 240); k.bezierCurveTo(d * 36 + 36, 190, X[1] - 4, 120, X[1], 22); k.closePath(); };
      shape(c, weg, KH, { lw: 8, shW: 22 }); c.save(); c.beginPath(); weg(c); c.clip(); for (let i = -4; i <= 4; i++) line(c, [[(X[0] + X[1]) / 2 + i * 8, 30], [d * 38 + i * 9 + s * .3, 240], [(un[0] + un[1]) / 2 + i * 21, L + 6]], 3, i % 2 ? shade(KH, .13) : shade(KH, -.16)); line(c, [[un[0] - 4, L - 22], [(un[0] + un[1]) / 2, L - 6], [un[1] + 4, L - 24]], 4, shade(KH, .26)); c.restore();
      shape(c, ell((un[0] + un[1]) / 2, L - 5, (un[1] - un[0]) / 2 - 4, 8 + ob * 16), '#1d1b26', { lw: 6, sh: false }); };
    bein(-1); bein(1); shape(c, rr(-66, 16, 132, 34, 6), KL, { lw: 8, shW: 8 }); line(c, [[0, 50], [0, 92]], 4, shade(KL, .25)); for (const x of [-34, 34]) shape(c, ell(x, 33, 6.5), '#f3ead2', { lw: 4, sh: false });
  });
  // Weste am Haken, genau acht Knoepfe in zwei Reihen zu vier (wie an der Figur)
  P.reg('c11_weste', (c, o, t) => { if (o.fuss) c.translate(0, -o.fuss);
    const w = Math.sin(t * 1.5) * .016 + (o.schwung || 0) * Math.sin(t * 5.6 + .7) * .09, f = o.farbe || KL; c.rotate(w); line(c, [[0, -4], [0, 24]], 9); line(c, [[0, -4], [0, 24]], 4, '#8a5a36');
    shape(c, k => { k.moveTo(-46, 18); k.quadraticCurveTo(0, 34, 46, 18); k.lineTo(64, 150); k.lineTo(-64, 150); k.closePath(); }, shade(f, -.35), { lw: 8, sh: false });
    for (const d of [-1, 1]) { const v = k => { k.moveTo(d * 24, 14); k.lineTo(d * 60, 24); k.quadraticCurveTo(d * 56, 66, d * 82, 104); k.quadraticCurveTo(d * 84, 180, d * 80, 226); k.lineTo(d * 34, 238); k.lineTo(d * -8, 214); k.lineTo(d * -8, 120); k.closePath(); }; shape(c, v, f, { lw: 8, shW: 16 }); shape(c, poly([[d * 24, 14], [d * 46, 30], [d * 38, 62], [d * -6, 124]]), shade(f, .14), { lw: 6, sh: false }); line(c, [[d * 40, 190], [d * 66, 184]], 6, shade(f, .32)); }
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const g = o.glanz && o.glanz.nr === i + (d > 0 ? 4 : 0) ? o.glanz.u : 0; shape(c, ell(d * 21, 134 + i * 23, 8.2 + g * 3), '#f3ead2', { lw: 5, sh: false }); for (const q of [-2.4, 2.4]) { c.beginPath(); c.arc(d * 21 + q, 134 + i * 23, 1.6, 0, 7); c.fillStyle = '#7a5a3a'; c.fill(); } }
  });
  C.KNOPF = i => [(i > 3 ? 1 : -1) * 21 / 400, -(134 + (i % 4) * 23) / 400];               // Lage von Knopf 0..7 unter dem Haken in m (seitlich, runter)
  C.HAKEN = [[.17, .82, 1.85], [.17, 1.14, 1.85]];
  // Engine zeichnet Requisiten nur nach oben ueber ihrem Fusspunkt: haengende Dinge deshalb mit Fusspunkt unten (fuss = Laenge in Einheiten)
  C.kluft = (k, o = {}) => { const h = (n, [x, y, z], L, q) => k.prop(n, { welt: [x, y, z - L / 400], fuss: L, tiefe: -.16, schatten: 0, wand: [.03, .02, .36], schwung: o.schwung, ...q }); if (o.hose !== false) h('c11_hose', C.HAKEN[1], 440, { auf: o.auf }); if (o.weste !== false) h('c11_weste', C.HAKEN[0], 260, { glanz: o.glanz }); };
  // Der Umzugskarton neben der Fensterbank (.32, 1.42): In Fahrten ohne rechte Wand fehlt er und laesst einen schwarzen Fleck, deshalb hier gezeichnet
  C.karton = k => k.draw(c => { const w = 12 * D, B = .27, T_ = .235, HO = .37, e = (a, b, z) => { const p = k.p3(.32 + (a * B * Math.cos(w) - b * T_ * Math.sin(w)), 1.42 + (a * B * Math.sin(w) + b * T_ * Math.cos(w)), z); return [p.x, p.y]; }, m = k.p3(.32, 1.42, .2).ppm / 1000, fl = (L, f) => { c.beginPath(); L.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.fillStyle = f; c.fill(); }, st = (L, b, f) => { c.beginPath(); L.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineWidth = b * m; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = f; c.stroke(); };
    c.save(); c.filter = `blur(${(22 * m).toFixed(1)}px)`; fl([[-1.25, -1.3], [1.4, -1.3], [1.4, 1.1], [-1.25, 1.1]].map(([a, b]) => e(a, b, 0)), 'rgba(48,18,38,.55)'); c.restore(); const v = (a, b, d, g, f) => { const L = [e(a, b, 0), e(d, g, 0), e(d, g, HO), e(a, b, HO)], q = c.createLinearGradient(...L[3], ...L[0]); q.addColorStop(0, f); q.addColorStop(1, shade(f, -.24)); fl(L, q); st([...L, L[0]], 3, shade(f, -.34)); };
    v(-1, -1, 1, -1, '#85502f'); v(1, -1, 1, 1, '#a2673c'); fl([e(-1, -1, HO), e(1, -1, HO), e(1, 1, HO), e(-1, 1, HO)], '#bd7c4a'); st([e(-1, 0, HO), e(1, 0, HO)], 34, '#d9ae7e'); st([e(1, 0, HO), e(1, 0, HO - .07)], 34, '#c99a69'); st([e(-1, -1, HO), e(1, -1, HO), e(1, 1, HO)], 4, '#d59a66'); });
  C.warm = (k, a, x, y, r, f = '255,206,120') => k.screen(c => { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${f},${a})`); g.addColorStop(1, `rgba(${f},0)`); c.globalCompositeOperation = 'soft-light'; c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  return C;
};
