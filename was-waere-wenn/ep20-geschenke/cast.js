// Figuren der Folge 20 "Geschenke". Alles aus Folge 16 (DU in jedem Alter: du = zehn, duk4 = vier ...), dazu:
//   uwe emil onkel amtfrau hundemann mama6 (Mama vor sechs Jahren, Jacke an) braut braeutigam nachbarin feuer1 feuer2 kita kitamama gast1..gast15 (nie gast7) m1..m24 (Leute)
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

// ---------- Rollen dieser Folge ----------
const E = n => require('../' + n + '/cast.js'), E10 = E('ep10-schnur'), E14 = E('ep14-pausenbrot'), E15 = E('ep15-montag'), { ell, poly } = R, frei = (o, x) => ({ ...o, free: undefined, ...x });
const amRumpf = C16.TEILE.amRumpf;
const FLIEGE = f => (c, wo, i) => { if (wo !== 'mitte') return; amRumpf(c, i, ({ z, W, h }) => { if (z < .05) return; const g = i.zyl(W * 1.05, W * .95); g.save(); g.translate(0, -h + 34); for (const d of [-1, 1]) shape(g, poly([[0, 0], [d * 30, -17], [d * 32, 15]]), f, { lw: 6, sh: false }); shape(g, ell(0, 0, 8, 9), shade(f, -.2), { lw: 5, sh: false }); g.restore(); }); };
const MARKE = (c, wo, i) => { if (wo !== 'mitte') return; amRumpf(c, i, ({ z, W, h }) => { if (z < .05) return; const g = i.zyl(W * 1.05, W * .95); shape(g, rr(16, -h * .72, 44, 26, 5), '#ffffff', { lw: 5, sh: false }); line(g, [[23, -h * .72 + 10], [52, -h * .72 + 10]], 4, '#3a4a78'); line(g, [[23, -h * .72 + 18], [44, -h * .72 + 18]], 4, '#3a4a78'); }); };
const ROLLEN = {
  mama: frei(C16.mama, { schuh: E('ep06-haus-zieht-um').TEILE.KARO }),     // immer Hausschuhe, keine Schnuersenkel (Spur in 03)
  uwe: frei(E14.muellmann, { voice: 'UWE', h: 1.94, stache: undefined, stubble: 1, hair: 'short', hairC: '#6b4a32', browC: '#5a3c28', hat: 'cap', hatC: '#3f7fc0', top: '#e9e2cf', sleeve: '#e9e2cf', cuff: '#d2c8ae', over: '#3a5f8f', pants: '#3a5f8f', skin: '#e2ab86', noseC: '#d98a6c', iris: '#5f86b8', handschuh: undefined, koerperteil: undefined, bags: .4, wrinkles: .6, blush: 1, seed: 2001 }),
  emil: frei(E15.ki7, { voice: 'EMIL', h: 1.41, hair: 'side', pattern: undefined, badge: undefined, band: undefined, hairC: '#c9762c', browC: '#8a4a1c', skin: '#f4cba8', iris: '#5a4030', freckles: 1, ears: 1.3, outfit: 'shirt', top: '#9fd0ee', top2: undefined, sleeve: '#9fd0ee', stripe: undefined, collar: '#ffffff', btn: '#ffffff', pants: '#3a4468', shoes: '#4a2f22', koerperteil: FLIEGE('#d63c4a'), seed: 2002 }),
  onkel: frei(E15.amt5, { voice: 'ONKEL', h: 1.62, skin: C16.papa.skin, hair: 'oldpart', hairC: '#4a3a34', browC: '#3a2c28', stubble: 0, freckles: 0, iris: '#4a3020', stache: 'small', stacheC: '#4a3a34', outfit: 'suit', top: '#6a4a8a', collar: '#ffffff', top2: '#ffffff', tie: '#e8b53a', btn: '#e8b53a', mole: undefined, pants: '#4a3468', shoes: '#2a1c28', seed: 2003 }),
  amtfrau: frei(C16.mama, { voice: 'AMT', h: 1.76, skin: '#eec3a0', iris: '#3f5f7a', hair: 'bob', hairC: '#4a4a5c', browC: '#3a3a4a', browW: 13, glasses: 'square', glassC: '#2a3a5a', lips: '#b8505a', wrinkles: .4, outfit: 'shirt', top: '#33548a', sleeve: '#33548a', collar: '#ffffff', btn: '#dfe6f2', pants: '#26304f', shoes: '#1f2338', koerperteil: MARKE, seed: 2004 }),
  hundemann: frei(E14.nachbar, { voice: 'HUNDEMANN', outfit: 'cardigan', top: '#6f8f5a', top2: '#f4f0e0', sleeve: '#6f8f5a', short: undefined, badge: undefined, btn: '#e8d9a8', hat: 'cap', hatC: '#8a6a4a', koerperteil: undefined, seed: 2005 }),
  mama6: frei(C16.mama, { voice: 'KEINE', hair: 'long', outfit: 'coat', top: '#4f6f9a', sleeve: '#4f6f9a', collar: '#3f5a80', btn: '#e8dcc0', pants: '#3a3f58', shoes: '#4a3a4a', wrinkles: 0, bags: .9, seed: 1611 }),     // Kapitel 09, vor sechs Jahren
  braut: frei(E10.braut), braeutigam: frei(E10.braeutigam), feuer1: frei(E15.fw1), feuer2: frei(E15.fw2), nachbarin: frei(E14.beckern), kitamama: frei(E10.kuchenfrau, { old: undefined, wrinkles: 0, bags: .2, hair: 'long', hairC: '#3a221c', browC: '#2e1a16', skin: '#a8704a', iris: '#4a2e1c', lips: '#b04a50', glasses: undefined, top: '#5f9fb0' }), kita: frei(E10.nk3),
};
for (let i = 1; i <= 9; i++) ROLLEN['gast' + i] = frei(E15['ki' + i]);            // Kinder bei Emil (gast7 weglassen: gleiche Vorlage wie Emil)
for (const [i, n] of ['kind1', 'kind2', 'kind3', 'freund1', 'freund2', 'freund3'].entries()) ROLLEN['gast' + (10 + i)] = frei(E14[n]);
const C = new Proxy(ROLLEN, { get: (z, n) => typeof n === 'string' && n in z ? z[n] : C16[n], has: (z, n) => n in z || n in C16, ownKeys: z => [...new Set([...Object.keys(z), ...Object.keys(C16)])], getOwnPropertyDescriptor: (z, n) => ({ value: n in z ? z[n] : C16[n], enumerable: true, configurable: true, writable: true }) });
module.exports = C;
