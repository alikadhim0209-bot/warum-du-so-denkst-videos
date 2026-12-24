// Zuhause in Obernicken: Haustiere und Schrank (Kapitel zuhause, muetze). Schrank steht in den Fahrten kinderzimmer_n*.
module.exports = (L) => {
  const O = require('./_ob')(L), { P, shape, line, ell, poly, smooth, rr, tube, shade, col, INK } = L, S_ = Math.sin;
  // Kleines Haustier von vorn, Ursprung = Boden. o.art, o.lid 0..1, o.p Phase
  const T = { katze: ['#f0a04a', 62, 74], hase: ['#e9ddd0', 56, 70], igel: ['#a8744a', 62, 50], hamster: ['#eab676', 50, 48], papagei: ['#4fb35f', 40, 72], kroete: ['#8fbf4a', 68, 40], fisch: ['#8fd4ff', 62, 70], schwein: ['#8a5a4a', 62, 48], maus: ['#b9b4c4', 36, 38], huhn: ['#fff6e6', 56, 66], frosch: ['#5fae3d', 52, 40] };
  P.reg('haus_tier', (c, o, t) => {
    const [F, w, h] = T[o.art], a = o.art, G = shade(F, -.2), at = 1 + S_(t * 1.7 + (o.p || 0)) * .02, zu = (t + (o.p || 0) * 1.7) % 3.7 < .12 ? 1 : o.lid === undefined ? .45 : o.lid;
    const auge = (x, y, r = 11) => { shape(c, ell(x, y, r, r), '#fffaf0', { lw: 5, sh: false }); c.save(); c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.clip(); c.fillStyle = col(INK); c.beginPath(); c.arc(x + (o.blick || 0) * 4, y + 2, r * .5, 0, 7); c.fill(); c.fillStyle = col(G); c.fillRect(x - r, y - r, r * 2, r * 2 * zu); c.restore(); line(c, [[x - r, y - r + r * 2 * zu], [x + r, y - r + r * 2 * zu]], 5); };
    c.scale(1, at);
    if (a === 'fisch') { shape(c, k => { k.moveTo(-40, -h * 1.9); k.bezierCurveTo(-100, -h * 1.5, -86, 0, -44, 0); k.lineTo(44, 0); k.bezierCurveTo(86, 0, 100, -h * 1.5, 40, -h * 1.9); k.closePath(); }, '#cfeeff', { shW: 14 }); shape(c, smooth([[-68, -92], [0, -84], [68, -92], [58, -14], [0, -8], [-58, -14]]), '#8fd4ff', { lw: 0, sh: false }); const x = S_(t * .9) * 14; shape(c, poly([[x - 26, -48], [x - 50, -66], [x - 50, -30]]), '#ff8a3a', { lw: 6, sh: false }); shape(c, ell(x, -48, 32, 22), '#ff8a3a', { lw: 6, shW: 8 }); auge(x + 14, -52, 9); return; }
    if (a === 'katze') { const s = S_(t * 1.4) * 10; tube(c, [w * .7, -14], [w * 1.35, -20 - s], [w * 1.3, -70 - s], 18, F); }
    if (a === 'igel') shape(c, poly(Array.from({ length: 23 }, (_, i) => { const q = Math.PI * (1 + i / 22), r = i % 2 ? 1.28 : 1.04; return [Math.cos(q) * w * r, Math.sin(q) * h * 1.75 * r]; })), '#6b4a34', { shW: 10 });
    if (a === 'kroete') shape(c, k => { k.moveTo(-w * 1.15, -10); k.bezierCurveTo(-w, -h * 2.8, w, -h * 2.8, w * 1.15, -10); k.closePath(); }, '#b5783f', { shW: 18 });
    if (a === 'huhn') for (const [x, y] of [[-14, -h * 2 - 6], [0, -h * 2 - 14], [14, -h * 2 - 6]]) shape(c, ell(x, y, 11), '#e2362c', { lw: 5, sh: false });
    for (const d of [-1, 1]) { if (a === 'hase') { c.save(); c.translate(d * 22, -h * 1.75); c.rotate(d * (d > 0 ? .75 : .12)); shape(c, ell(0, -42, 14, 46), F, { shW: 6 }); c.restore(); } if (a === 'katze') shape(c, poly([[d * 14, -h * 1.8], [d * 50, -h * 2.22], [d * 52, -h * 1.4]]), F, { lw: 7, sh: false }); if (a === 'maus') shape(c, ell(d * 32, -h * 1.95, 21), F, { lw: 6, shW: 6 }); if (a === 'hamster' || a === 'schwein') shape(c, ell(d * 34, -h * 1.8, 15), G, { lw: 6, sh: false }); if (a === 'frosch') shape(c, ell(d * 26, -h * 1.9, 17), F, { lw: 6, sh: false }); shape(c, ell(d * w * .5, -6, 20, 10), a === 'huhn' || a === 'papagei' ? '#ffa02e' : G, { lw: 6, sh: false }); }
    shape(c, smooth([[-w * .92, -8], [-w * .86, -h * 1.1], [-w * .5, -h * 1.95], [w * .5, -h * 1.95], [w * .86, -h * 1.1], [w * .92, -8], [0, 0]]), F, { shW: 18 });
    if (a === 'papagei' || a === 'huhn') for (const d of [-1, 1]) shape(c, ell(d * w * .84, -h * .7, 13, h * .5), G, { lw: 6, sh: false }); else if (a !== 'frosch') shape(c, ell(0, -h * .42, w * .5, h * .36), '#fff3dc', { lw: 0, sh: false });
    const y = a === 'frosch' ? -h * 1.92 : -h * 1.38, x = a === 'frosch' ? 26 : w * .36; for (const d of [-1, 1]) auge(d * x, y, a === 'maus' ? 9 : 12);
    if (a === 'papagei' || a === 'huhn') shape(c, poly([[-13, y + 8], [13, y + 8], [0, y + 32]]), a === 'huhn' ? '#ffa02e' : '#3b3f55', { lw: 5, sh: false }); else if (a === 'frosch' || a === 'kroete') line(c, [[-20, y + 26], [0, y + 31], [20, y + 26]], 6); else { shape(c, ell(0, y + 16, 8, 6), a === 'hase' ? '#ff9ab0' : INK, { lw: 3, sh: false }); if (a !== 'igel') for (const d of [-1, 1]) line(c, [[d * 20, y + 20], [d * 46, y + 16]], 3.5); }
  });
  // Elf Tiere im und am Schrank (Welt: Schrankmitte x 1,72, Bretter z ,24 und 1,66)
  O.ELF = [['hase', 1.18, 1.98, 1.66], ['papagei', 1.52, 1.98, 1.66], ['huhn', 1.86, 1.98, 1.66], ['fisch', 2.24, 1.98, 1.66], ['katze', 1.2, 1.9, .24], ['schwein', 2.28, 1.96, .24], ['igel', 2.16, 1.76, .24], ['hamster', 1.36, 1.74, .24], ['maus', 1.58, 1.42, 0], ['frosch', 1.86, 1.36, 0], ['kroete', 2.24, 1.38, 0]];
  O.tiere = (k, o = {}, nur) => O.ELF.forEach(([art, x, y, z], i) => { if (nur && !nur(i)) return; k.prop('haus_tier', { art, p: i * 1.3, welt: [x, y, z], s: .82, breit: .12, ...o }); });
  O.SCHLAF = [1.72, 1.84, .24];
  return O;
};
