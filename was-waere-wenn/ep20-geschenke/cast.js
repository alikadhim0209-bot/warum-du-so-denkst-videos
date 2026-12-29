// Figuren der Folge 20 "Geschenke". Alles aus Folge 16 (DU in jedem Alter: du = zehn, duk4 = vier ...), dazu:
//   sp: { socken: 1 }   DU traegt Omas 40-Kilo-Socken statt Turnschuhen (dick, grob gestrickt, rot-gruen geringelt, bis zur Wade)
const R = require('../engine/rig.js'), { INK, col, shade, shape, line, rr, smooth } = R, C16 = require('../ep16-stufen/cast.js'), { kleiden } = C16.TEILE;
const ROT = '#d8463a', GRUEN = '#3f9a5f', CREME = '#fff1d6';
// Schuhkoordinaten wie in rig2: Knoechel (0, -34), Sohle y 16, Spitze 80 L, vorn = +x; i.knie = Knie
function SOCKE(c, i) {
  const L = i.L, [kx, ky] = i.knie, n = Math.hypot(kx, ky + 34) || 1, ux = kx / n, uy = (ky + 34) / n, h = Math.min(n * .5, 92), B = 34, P = (u, q) => [ux * u - uy * q, -34 + uy * u + ux * q]; // u = Weg zum Knie, q = quer (+ = hinten)
  const fuss = k => { k.moveTo(-B + 2, -40); k.lineTo(B * .9, -42); k.quadraticCurveTo(48 * L + 6, -30, 74 * L + 6, -24); k.quadraticCurveTo(100 * L + 8, -16, 96 * L + 8, 6); k.quadraticCurveTo(92 * L + 6, 17, 74 * L, 17); k.lineTo(-26, 17); k.quadraticCurveTo(-48, 16, -46, -8); k.closePath(); };
  const schaft = k => { const a = P(-6, B), b = P(h, B + 5), d = P(h, -B - 5), e = P(-6, -B); k.moveTo(...a); k.lineTo(...b); k.lineTo(...d); k.lineTo(...e); k.closePath(); };
  // Schaft mit Ringeln
  shape(c, schaft, ROT, { lw: 9, shW: 16 }); c.save(); c.beginPath(); schaft(c); c.clip();
  for (let u = 6, q = 0; u < h; u += 26, q++) { const a = P(u + 6, B + 14), b = P(u + 6, -B - 14), m = P(u - 3, 0); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.lineWidth = 13; c.strokeStyle = col(q % 2 ? CREME : GRUEN); c.stroke(); }
  c.lineWidth = 2.6; c.strokeStyle = 'rgba(60,10,50,.28)'; for (let q = -B; q <= B; q += 10) for (let u = 0; u < h; u += 13) { const a = P(u, q - 4), m = P(u - 5, q), b = P(u, q + 4); c.beginPath(); c.moveTo(...a); c.lineTo(...m); c.lineTo(...b); c.stroke(); } c.restore();
  // Fuss, Ferse und Spitze gruen
  shape(c, fuss, ROT, { lw: 9, shW: 14 }); c.save(); c.beginPath(); fuss(c); c.clip(); for (const [x, w, f] of [[-48, 34, GRUEN], [20 * L + 4, 13, CREME], [46 * L + 6, 13, GRUEN], [86 * L + 12, 30, CREME]]) { c.beginPath(); c.moveTo(x - 6, -60); c.quadraticCurveTo(x + 8, -10, x, 30); c.lineWidth = w; c.strokeStyle = col(f); c.stroke(); }
  c.lineWidth = 2.6; c.strokeStyle = 'rgba(60,10,50,.28)'; for (let x = -40; x < 100 * L; x += 11) for (let y = -30; y < 16; y += 12) { c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x, y + 5); c.lineTo(x + 4, y); c.stroke(); } c.restore();
  // Umschlag oben, ein loser Faden
  const o = k => { const a = P(h - 8, B + 8), b = P(h + 9, B + 8), d = P(h + 9, -B - 8), e = P(h - 8, -B - 8); k.moveTo(...a); k.lineTo(...b); k.lineTo(...d); k.lineTo(...e); k.closePath(); }; shape(c, o, CREME, { lw: 8, shW: 8 }); for (let q = -B; q <= B; q += 12) line(c, [P(h - 5, q), P(h + 6, q)], 2.4, '#dcc297');
}
const zeichne = R.drawChar; if (!zeichne._20) { const neu = (c, sp, st, t) => { if (sp._du && sp.socken) { sp = kleiden({ ...sp }); sp._du = 0; sp.schuh = SOCKE; } return zeichne(c, sp, st, t); }; neu._20 = 1; neu._16 = 1; R.drawChar = neu; }
// Mienen mit offenen Augen: wach20 trocken, aber hellwach (statt deadpan) | gefasst20 haelt sich zusammen | traurig20 innere Brauen hoch, Augen offen
Object.assign(R.EMO, { wach20: { eyes: 'open', brow: [6, 14], mouth: 'flat' }, traurig20: { eyes: 'open', brow: [14, 29], mouth: 'frown' }, gefasst20: { eyes: 'open', brow: [10, 20], mouth: 'flat' } });
module.exports = C16;
