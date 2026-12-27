// Folge 11, Teil B (Kap. 06 bis 11): eigene Requisiten und Helfer.   const B = require('./_teil_b')(T, H)
// P: 'b_klingel' { druck 0..1 }   Tuerklingel mit Messingglocke und rotem Knopf        400 Einheiten = 1 m
// P: 'b_muster' { druck }         Musterregal: drei Holzbretter EICHE BUCHE KIEFER, darunter die Klingel fuer 8,-      Mitte unten
// B.brett(k, welt, i)             Bildpunkt mitten auf Musterbrett i (0..2)         B.knopf(k, welt)  Bildpunkt des Klingelknopfs
// B.kunde(k, name, a, b, t0, v)   Passant geht geradeaus von a nach b (Welt), v in m/s; laeuft ueber die Schnitte weiter, wenn t0 aus k.T kommt
// B.innen(k, f), B.NILS_TAG       siehe unten
// B.schritte(k, was, t0, t1, takt, vol, o)      Schrittgeraeusche
module.exports = (T, H) => {
  const { P, shape, line, ell, poly, rr, smooth, rnd, clamp, INK, shade } = T, B = {}, mix = H.mix;
  const text = (c, s, x, y, g, f) => { c.font = `800 ${g}px "Baloo 2", "Fredoka", sans-serif`; c.textAlign = 'center'; c.fillStyle = f; c.fillText(s, x, y); };
  P.reg('b_klingel', (c, o) => { const d = o.druck || 0; shape(c, rr(-34, -52, 68, 104, 12), '#fff6e2', { lw: 6, shW: 10 }); shape(c, ell(0, -16, 27, 27), '#dfb65a', { lw: 6, shW: 12 }); shape(c, ell(-7, -24, 8, 6, -.6), '#fff3c4', { lw: 0, sh: false }); shape(c, ell(0, -16, 5, 5), '#8a6420', { lw: 3, sh: false }); shape(c, ell(0, 32, 13 - d * 1.5, 13 - d * 1.5), d > .5 ? '#a82a20' : '#d23b2f', { lw: 5, sh: false }); if (d < .5) shape(c, ell(-4, 28, 4, 3), '#ff9a8a', { lw: 0, sh: false }); });
  const HOLZ = [['EICHE', '#b98448', '#8f5f2c'], ['BUCHE', '#dda77a', '#bd8252'], ['KIEFER', '#efcf8c', '#d1a65a']];
  P.reg('b_muster', (c, o) => { for (const x of [-138, 126]) shape(c, rr(x, -560, 12, 560, 4), '#8f9aa0', { lw: 5, sh: false }); shape(c, rr(-160, -12, 320, 12, 4), '#6f7a84', { lw: 5, sh: false });
    shape(c, rr(-144, -600, 288, 58, 8), '#2f7f86', { lw: 6, shW: 8 }); text(c, 'MUSTER', 0, -556, 44, '#fff6e2'); shape(c, rr(-144, -528, 288, 222, 5), '#efe6d4', { lw: 6, shW: 10 });
    HOLZ.forEach(([n, f, d], i) => { const x = -92 + i * 92; line(c, [[x, -522], [x, -506]], 5, '#6f7a84'); shape(c, rr(x - 38, -508, 76, 150, 4), f, { lw: 6, shW: 12 }); for (let j = 0; j < 4; j++) { const q = x - 26 + j * 17; line(c, [[q, -500], [q + 5 * Math.sin(j * 2 + i), -450], [q - 4, -410], [q + 3, -366]], 3, d); } if (i !== 1) shape(c, ell(x + 9 - i * 7, -432, 6, 10), d, { lw: 2.5, sh: false }); shape(c, rr(x - 38, -350, 76, 32, 4), '#fffaf0', { lw: 4, sh: false }); text(c, n, x, -326, 21, '#3a3040'); });
    shape(c, rr(-144, -292, 288, 136, 5), '#5f8f8a', { lw: 6, shW: 8 }); c.save(); c.translate(-62, -224); P.draw(c, 'b_klingel', { druck: o.druck }, 0); c.restore(); shape(c, rr(8, -266, 116, 80, 6), '#ffd23e', { lw: 5, sh: false }); text(c, '8,-', 66, -206, 62, '#b8321f'); shape(c, rr(-150, -150, 300, 14, 4), '#e8742e', { lw: 5, sh: false }); });
  P.reg('b_pack', (c, o) => { shape(c, rr(-142, -96, 284, 192, 20), '#dff0ff', { lw: 7, shW: 18 }); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = -102 + i * 68, y = -46 + j * 92; shape(c, rr(x - 30, y - 38, 60, 76, 10), '#ffffff', { lw: 4, shW: 10 }); shape(c, ell(x, y - 26, 22, 8), '#eef0fb', { lw: 3, sh: false }); shape(c, ell(x, y - 26, 8, 3), '#b98a5a', { lw: 2, sh: false }); } shape(c, rr(-84, -24, 168, 48, 10), '#4f9fd0', { lw: 5, sh: false }); text(c, 'WEICH', 0, 15, 40, '#ffffff'); line(c, [[-124, -78], [-60, -84]], 6, 'rgba(255,255,255,.9)'); line(c, [[118, -60], [122, 30]], 5, 'rgba(255,255,255,.8)'); });
  // Nils hinter der Klopapierpackung: Gesicht ist immer verdeckt, die Packung wandert mit dem Kopf. fig = t.figur oder k.actor, o wie dort, o.kopf Zahl oder Keyframes
  B.nilsKlopapier = (k, fig, o) => { const kopf = Array.isArray(o.kopf) ? k.wkf(o.kopf) : o.kopf || 0, base = { ruhig: true, talk: false, emo: 'curious', ...o }, probe = fig('nilsa', { ...base, arms: 'down', alpha: 0, schatten: 0 }); if (!probe || !probe.head) return fig('nilsa', base);
    const s = probe.s || probe.ppm / 400, hx = probe.head.x === undefined ? probe.head[0] : probe.head.x, hy = probe.head.y === undefined ? probe.head[1] : probe.head.y, w = Math.sin((kopf + (probe.dreh || 0)) * Math.PI / 180), px = hx + w * 74 * s, py = hy + 26 * s;
    const hand = [0, .5, 'platte', 0, 'front']; return fig('nilsa', { ...base, arms: { L: hand, R: hand }, greif: { L: { px: [px - 92 * s, py + 104 * s] }, R: { px: [px + 92 * s, py + 104 * s] } }, front: (c, i) => { c.save(); c.translate((px - probe.x) / s, (py - probe.y) / s); c.rotate(Math.sin(k.wt * 1.7) * .02); P.draw(c, 'b_pack', {}, k.wt); c.restore(); c.save(); c.translate(-98, i.hip ? i.hip[1] - 150 : -400); c.rotate(-.25); c.scale(1.35, 1.35); P.draw(c, 'klopapier', { bahn: 40 }, k.wt); c.restore(); } }); };
  const an = (k, w, x, y) => { const p = k.p3(...w), s = p.ppm / 400; return [p.x + x * s, p.y + y * s]; };
  B.brett = (k, w, i) => an(k, w, -92 + i * 92, -440); B.knopf = (k, w) => an(k, w, -62, -192);
  B.kunde = (k, n, a, b, t0, v, o = {}) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return k.actor(n, { welt: [[t0, ...a, 'lin'], [t0 + L / v, ...b, 'lin']], blick: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, ruhig: true, legs: 'walk', arms: 'walk', talk: false, ...o }); };
  B.schritte = (k, was, t0, t1, takt = .5, vol = .5, o = {}) => { for (let t = t0, i = 0; t < t1; t += takt, i++) k.sfx(was, t, vol * (i % 2 ? .9 : 1), o); };
  // Innenraum mit Deckenlicht: Tueren bekommen auf jeder Seite denselben Ton (sonst faerbt der Schatten eine Seite blau).  B.innen(k, () => k.tuer({ ... }))
  B.innen = (k, f) => { const F = k.q3 && k.q3.F; if (!F) return f(); const alt = F.sonne; F.sonne = [.02, .02, -1]; try { return f(); } finally { F.sonne = alt; } };
  // Nils' Zimmer am Tag hinter der Tuer (Mittwoch, Donnerstag); solange die Fahrt fehlt, die Abendansicht
  B.NILS_TAG = require('fs').existsSync(require('path').join(__dirname, '../../build/fahrten/e11_nils_t_ueberdu/fahrt.json')) ? 'e11_nils_t_ueberdu' : 'e11_nils_a_ueberdu';
  B.text = text;
  return B;
};
