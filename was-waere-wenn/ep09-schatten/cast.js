// Figuren der Folge 9 "Schatten". Grundlage sind Folge 1 und 7; hier stehen nur Varianten und neue Figuren.
// voice = Sprechername im Skript: DU WIEBKE JULE PAPA BRANDT BECKER MAMA (der Erzaehler N hat keine Figur).
//
// DU       du  du1 (Baby)  du6 (Ranzen)  dufoto (gekaemmt, Ofenhandschuhe)  duhelm (zu grosser Helm)  dup (Schlafhose)  duprinz (Krone, Umhang)  duaermel (Aermel hoch)
// WIEBKE   wiebke (sauber)  wiebke_f1 .. wiebke_f5 (Flecken, siehe unten)  wiebkeweste (14)  wiebkeschuerze (15 bis 20)  wiebkefrisch (24)  wiebketor (12, 13)  wiebke5 (Kind auf dem Foto)
// ANDERE   jule  juledrache  papa  papafw  brandt  becker  beckerschuerze  mama  hausmeister  frau  Klasse: kind1..3 freund1..3 mit1..mit8, gekaemmt mit Endung g (mit1g)  m1..m24
//
// Zusaetze sind Schalter an der Figur, jeder als Zahl 0..1 (am einfachsten ueber H.du / H.wiebke / H.A mit { extra: { ... } }, dort sind auch Keyframes erlaubt):
//   Kopf    helm, rutsch 0..1 (Helm rutscht ueber die Augen), krone, partyhut, sonnenbrille, lesebrille, locken (Brille in den Locken), krawuschel (Haare nach hinten geweht)
//   Koerper schal, ballfleck, spritzer, sack (0..1 = wie hoch gezogen), papajacke (-1 | 1: Seite, auf der die Jacke liegt, 2 = ganz an), backpack (Farbe = Ranzen), ueberschulter, drache, tasche (Bauchtasche: 'ente' = Ente guckt heraus)
//   Wiebke  flecken 0..5 (1 Ballabdruck, 2 + Spritzer, 3 + gruener Aermel, 4 + Teig, 5 + ganzer Ruecken nass), nass 0..1 (1 = der Ballabdruck ist frisch und nass)
const { shape, line, rr, ell, poly, smooth, shade, col } = require('../engine/rig.js');
const R2 = require('../engine/rig2.js');
const E1 = require('../ep01-ein-bein/cast.js'), E7 = require('../ep07-zeitung/cast.js');
const D = Math.PI / 180, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sgn = v => v < 0 ? -1 : 1;
const PETROL = '#1f9d8f', MINT = '#8fd6b4', NAHT = '#5fa888', NASS = '#5b9a84', TEIG = '#f4dfae', BRAUN = '#8a6238', FWBLAU = '#2c3a6b', FWROT = '#d8322a';
const fl = (c, p, f) => { c.beginPath(); p(c); c.fillStyle = col(f); c.fill(); };
const AUS = { free: undefined }, C = {};
for (const n of Object.keys(E1)) C[n] = { ...E1[n], ...AUS };
for (let i = 1; i <= 8; i++) C['mit' + i] = { ...E7['mit' + i], ...AUS };

// ==================== Zusaetze am Kopf (Kopfmitte 0, 0, Radius 150) ====================
// g(r) = Zeichenflaeche auf einer Kugel mit Radius r: dreht sich mit. vorn = false: hinter dem Kopf
const helm = (c, vorn, i, u) => { // Feuerwehrhelm, zwei Nummern zu gross; u 0..1 = ueber die Augen gerutscht
  const y = lerp(-8, 66, u), f = FWROT, s = i.s, z = i.z; c.save(); c.translate(s * 6, y); c.rotate(lerp(.05, .13, u) * (s < 0 ? -1 : 1)); c.scale(1.1, 1.1);
  const kr = v => { const R = 214, K = .2, p = []; for (let a = 0; a <= 40; a++) { const l = a / 40 * 360, q = l * D, nk = 1 + .24 * cl(-Math.cos((l - i.w) * D)); p.push([Math.sin(q) * R * (1 + (nk - 1) * Math.abs(Math.sin(q))), -58 + Math.cos(q) * R * K * nk + (nk - 1) * 40]); } return p; };
  if (!vorn) { shape(c, poly(kr()), shade(f, -.28), { shW: 14 }); c.restore(); return; }
  shape(c, k => { k.moveTo(-162, -58); k.bezierCurveTo(-172, -262 - u * 84, 172, -262 - u * 84, 162, -58); k.quadraticCurveTo(0, -58 + 36, -162, -58); k.closePath(); }, f, { shW: 36 });
  const p = kr().filter((q, n) => n <= 10 || n >= 30), o = [...p.filter((q, n) => n >= 11), ...p.filter((q, n) => n < 11)]; // vordere Haelfte der Krempe
  shape(c, k => { o.forEach((q, n) => n ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1])); k.lineTo(162, -62); k.quadraticCurveTo(0, -22, -162, -62); k.closePath(); }, shade(f, -.1), { shW: 12 });
  for (const l of [-62, 0, 62, 124, 180, -124]) { const q = (l + i.w) * D; if (Math.cos(q) > .1) line(c, [[Math.sin(q) * 26, -208 - u * 62], [Math.sin(q) * 124, -170 - u * 48], [Math.sin(q) * 158, -58 + Math.cos(q) * 16]], 9, shade(f, -.22)); }
  if (z > .1) shape(i.g(188), poly([[-34, -152], [0, -170], [34, -152], [27, -94], [0, -74], [-27, -94]]), '#ffd23e', { lw: 7, shW: 10 });
  shape(c, ell(0, -210 - u * 62, 20, 11), '#ffd23e', { lw: 7, sh: false }); c.restore(); };
const krone = (c, vorn, i) => { const n = 9, y0 = -92, r = 128, zack = v => { const o = [], u = []; for (let k = 0; k <= n * 2; k++) { const l = k / (n * 2) * 360, q = l * D, zz = Math.cos(q); if ((zz > -.02) !== v) continue; o.push([Math.sin(q) * r * (k % 2 ? 1.12 : 1), y0 + zz * 16 - (k % 2 ? 98 : 42), l]); u.push([Math.sin(q) * r, y0 + zz * 20]); } if (v) { const a = o.findIndex(q => q[2] > 180); const w = [...o.splice(a), ...o], x = [...u.splice(a), ...u]; return [...w, ...x.reverse()]; } return [...o, ...u.reverse()]; };
  c.save(); c.translate(0, -44); c.rotate(-.07); shape(c, poly(zack(vorn).map(q => [q[0], q[1]])), vorn ? '#ffd23e' : '#d9a21c', { shW: 14 }); if (vorn) { const g = i.g(150); if (i.z > .6) fl(g, ell(0, -118, 11, 11), '#e2557a'); for (const a of [-46, 46]) if (Math.cos((a + i.w) * D) > .2) { const x = Math.sin((a + i.w) * D) * 128; fl(c, ell(x, -108, 9, 9), '#4db4ff'); } } c.restore(); };
const partyhut = (c, vorn) => { if (!vorn) return; c.save(); c.translate(18, -118); c.rotate(.16); shape(c, poly([[-62, 0], [0, -150], [62, 0]]), '#e2557a', { shW: 18 }); for (const [x, y] of [[-22, -30], [18, -52], [4, -92], [36, -18]]) fl(c, ell(x, y, 9), '#ffd23e'); shape(c, ell(0, -152, 20), '#ffd23e', { lw: 7, sh: false }); c.restore(); };
const sonnenbrille = (c, vorn, i) => { if (!vorn || Math.abs(i.w) > 128) return; const g = i.g(160, R2.gesicht(i.W)), y = i.ey; for (const d of [-1, 1]) { line(g, [[d * 92, y - 14], [d * 150, y - 18]], 18, '#17142c'); shape(g, rr(d * 56 - 48, y - 36, 96, 78, 26), '#17142c', { lw: 8, sh: false }); } line(g, [[-14, y - 16], [14, y - 16]], 16, '#17142c'); for (const d of [-1, 1]) line(g, [[d * 56 - 26, y - 18], [d * 56 - 6, y - 22]], 8, 'rgba(255,255,255,.4)'); };
const lesebrille = (c, vorn, i) => { if (!vorn || Math.abs(i.w) > 110) return; const g = i.g(168, R2.gesicht(i.W)), y = i.ey + 40; for (const d of [-1, 1]) { shape(g, k => { k.moveTo(d * 48 - 36, y); k.lineTo(d * 48 + 36, y); k.quadraticCurveTo(d * 48 + 34, y + 38, d * 48, y + 38); k.quadraticCurveTo(d * 48 - 34, y + 38, d * 48 - 36, y); k.closePath(); }, 'rgba(230,245,255,.55)', { lw: 8, sh: false, ink: '#7a3f5a' }); line(g, [[d * 84, y], [d * 150, y - 34]], 7, '#7a3f5a'); } line(g, [[-12, y + 4], [0, y - 5], [12, y + 4]], 8, '#7a3f5a'); };
const lockenbrille = (c, vorn, i) => { if (!vorn || Math.abs(i.w) > 118) return; const g = i.g(178), y = -122; for (const d of [-1, 1]) { shape(g, rr(d * 46 - 38, y - 26, 76, 54, 9), 'rgba(225,245,255,.75)', { lw: 13, sh: false, ink: '#e23b7a' }); line(g, [[d * 46 - 22, y - 8], [d * 46 - 6, y - 12]], 6, '#ffffff'); line(g, [[d * 84, y], [d * 140, y + 22]], 12, '#e23b7a'); } line(g, [[-9, y - 4], [9, y - 4]], 12, '#e23b7a'); };
const zopf = (c, vorn, i) => { const L = i.W + 180, z = Math.cos(L * D), s = Math.sin(L * D); if ((z > -.12) !== vorn || z < -.8) return; // geflochtener Zopf, haengt tief am Hinterkopf
  const sw = Math.sin(i.t * 1.9) * (i.st.noidle ? 0 : 5), x0 = s * 142, y0 = 26, d = sgn(s), a = Math.abs(s), n = 5, LZ = lerp(104, 138, a); c.save(); for (let k = n - 1; k >= 0; k--) { const u = k / (n - 1), x = x0 + d * a * (26 + 30 * Math.sin(u * 2.2)) + sw * u, y = y0 + u * LZ, r = lerp(37, 25, u); for (const e of [-1, 1]) shape(c, ell(x + e * r * .36, y + (e > 0 ? 12 : 0), r * .82, r * .62, e * .75), i.sp.hairC, { lw: 8, shW: 9 }); }
  const ue = [x0 + d * a * (26 + 30 * Math.sin(2.2)) + sw, y0 + LZ + 24]; shape(c, smooth([[ue[0] - 15, ue[1] + 4], [ue[0] + 15, ue[1] + 4], [ue[0] + 22, ue[1] + 48], [ue[0] + 2, ue[1] + 62], [ue[0] - 20, ue[1] + 46]]), i.sp.hairC, { lw: 7, shW: 8 }); shape(c, rr(ue[0] - 19, ue[1] - 8, 38, 20, 8), '#ff8f3a', { lw: 7, sh: false }); c.restore(); };
const zackenkopf = (c, vorn, i) => { const f = '#6fae3f', w = i.w; // Drachenkapuze: umschliesst den Kopf, Gesicht bleibt frei; Eierkarton-Zacken von der Stirn in den Nacken
  if (!vorn) { shape(c, ell(0, -2, 178, 176), shade(f, -.2), { shW: 26 }); }
  const zz = a => { const L = a * D, S = Math.sin(w * D), Z = Math.cos(w * D), r = 172, y = -Math.cos(L) * r, tief = Math.sin(L) * r; return [tief * S, y - tief * Z * .16, tief * Z]; };
  const eier = v => { for (const a of [40, 12, -16, -44, -72, -100]) { const p = zz(a); if ((p[2] > -30) !== v) continue; const q = zz(a), n = Math.hypot(q[0], q[1]) || 1, nx = q[0] / n, ny = q[1] / n, h = 62, b = 32; c.save(); c.translate(q[0], q[1]); c.rotate(Math.atan2(nx, -ny)); shape(c, k => { k.moveTo(-b, 14); k.lineTo(-13, -h); k.quadraticCurveTo(0, -h - 13, 13, -h); k.lineTo(b, 14); k.closePath(); }, '#cdbda2', { lw: 8, shW: 12 }); line(c, [[-6, -h + 14], [-14, 2]], 5, '#a8977a'); c.restore(); } };
  if (!vorn) { eier(false); return; }
  if (Math.abs(w) < 118) { const m = R2.kugel(R2.gesicht(w), 173), of = []; for (let j = 0; j < 44; j++) { const q = -j / 44 * 2 * Math.PI, p = m(Math.cos(q) * 116, 14 + Math.sin(q) * 118); of.push([p[0] * .985, p[1]]); } shape(c, k => { k.arc(0, -2, 180, 0, 7); k.closePath(); of.forEach((p, n) => n ? k.lineTo(p[0], p[1]) : k.moveTo(p[0], p[1])); k.closePath(); }, f, { shW: 26 });
    for (const d of [-1, 1]) if (Math.cos((d * 36 + w) * D) > .15) { const x = Math.sin((d * 34 + w) * D) * 150; shape(c, ell(x, -154, 25, 29), '#ffffff', { lw: 8, sh: false }); fl(c, ell(x + Math.sin(w * D) * 6, -150, 11, 15), '#2a1468'); } }
  else shape(c, ell(0, -2, 174, 172), f, { shW: 40 });
  eier(true); };
const windhaar = (c, vorn, i, u) => { if (vorn || !u) return; c.save(); for (let k = 0; k < 5; k++) { const x = -90 + k * 45, w = Math.sin(i.t * 17 + k * 2) * 10; shape(c, poly([[x - 26, -120], [x - 60 * u - 40 + w, -190 - 20 * u], [x + 26, -128]]), i.sp.hairC, { lw: 7, shW: 8 }); } c.restore(); };
const kopfteil = (c, vorn, i) => { const p = i.sp, an = n => p[n] > .001 || p[n] === true;
  if (p.zopf) zopf(c, vorn, i); if (p.drache) zackenkopf(c, vorn, i); if (p.locken) lockenbrille(c, vorn, i); if (p.lesebrille) lesebrille(c, vorn, i); if (an('sonnenbrille')) sonnenbrille(c, vorn, i); if (an('krone')) krone(c, vorn, i); if (an('partyhut')) partyhut(c, vorn, i); if (p.helm) helm(c, vorn, i, cl(+p.rutsch || 0)); if (p.krawuschel) windhaar(c, vorn, i, p.krawuschel); };

// ==================== Zusaetze am Koerper ====================
const amRumpf = (c, i, fn, r = 1.02) => { c.save(); c.translate(i.hip[0], i.hip[1]); c.rotate(i.lean); fn(i.zyl(i.B.tw * .5 * r, i.B.tw * .4 * r), c); c.restore(); };
const hinterRumpf = (c, i, fn, r = 1.02) => { c.save(); c.translate(i.hip[0], i.hip[1]); c.rotate(i.lean); fn(new R2.Wickel(c, R2.zylinder(R2.norm(i.dreh + 180), i.B.tw * .5 * r, i.B.tw * .4 * r)), c); c.restore(); };
const spritz = (k, W, h, saat, f, n = 13) => { for (let j = 0; j < n; j++) { const a = Math.abs(Math.sin(saat * 7.3 + j * 12.9)) , b = Math.abs(Math.sin(saat * 3.1 + j * 5.7)) * .74, g = Math.abs(Math.sin(j * 9.1 + saat)); fl(k, ell((a - .5) * W * 1.5, -h * (.04 + b * .52), 6 + g * 13, 5 + g * 9, g * 2), f); } fl(k, k2 => { k2.moveTo(-W * .8, 6); k2.quadraticCurveTo(-W * .5, -h * .24, -W * .22, -h * .1); k2.quadraticCurveTo(0, -h * .3, W * .2, -h * .12); k2.quadraticCurveTo(W * .5, -h * .22, W * .8, 6); k2.closePath(); }, f); };
const ballmuster = (k, x, y, r, f, f2) => { fl(k, ell(x, y, r), f); const p5 = (a, b, q, d) => poly([0, 1, 2, 3, 4].map(j => [a + Math.sin(j * 72 * D + d) * q, b - Math.cos(j * 72 * D + d) * q])); fl(k, p5(x, y, r * .34, 0), f2); for (let j = 0; j < 5; j++) { const a = j * 72 * D; line(k, [[x + Math.sin(a) * r * .34, y - Math.cos(a) * r * .34], [x + Math.sin(a) * r * .66, y - Math.cos(a) * r * .66]], 5, f2); fl(k, poly([[x + Math.sin(a - .3) * r * .72, y - Math.cos(a - .3) * r * .72], [x + Math.sin(a) * r * .6, y - Math.cos(a) * r * .6], [x + Math.sin(a + .3) * r * .72, y - Math.cos(a + .3) * r * .72], [x + Math.sin(a + .2) * r * .95, y - Math.cos(a + .2) * r * .95], [x + Math.sin(a - .2) * r * .95, y - Math.cos(a - .2) * r * .95]]), f2); } };
const schal = (c, wo, i) => { if (wo !== 'vorn') return; const s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D), n = i.neck, W = i.B.tw; const st = (x, l, q) => { c.save(); c.translate(x, n[1] + 14); c.rotate(q); shape(c, rr(-22, 0, 44, l, 6), PETROL, { lw: 8, shW: 12 }); for (let y = 24; y < l - 16; y += 36) { c.fillStyle = col('#fff3d6'); c.fillRect(-18, y, 36, 13); } for (const a of [-14, 0, 14]) line(c, [[a, l], [a, l + 15]], 7, PETROL); c.restore(); };
  if (z > -.3) { st(n[0] + s * W * .34 + W * .2 * z, i.B.th * .62, -.06); st(n[0] + s * W * .4 + W * .02 * z, i.B.th * .5, .1); } shape(c, rr(n[0] - W * .36 + s * 4, n[1] - 16, W * .72, 38, 18), PETROL, { lw: 9, shW: 14 }); for (const a of [-.22, .02, .24]) line(c, [[n[0] + a * W, n[1] - 12], [n[0] + a * W + 5, n[1] + 18]], 11, '#fff3d6'); };
// Kartoffelsack: bedeckt alles von den Fuessen bis u * Koerperhoehe. Haende am Rand: arms H.SACK; { sackzu: 1 } = auch die Arme stecken drin
const sack = (c, wo, i, u) => { if (wo !== (i.sp.sackzu ? 'vorn' : 'mitte')) return; const B = i.B, y = lerp(-B.leg * .45, i.neck[1] + B.th * .24, cl(u)), b = B.tw * .74, bo = B.tw * .66, x = lerp(0, i.hip[0], .4), r = i.t * 3; const f = '#cfa468';
  shape(c, k => { k.moveTo(x - bo, y); k.bezierCurveTo(x - b * 1.2, y * .6, x - b * 1.25, -30, x - b * .92, -4); k.quadraticCurveTo(x, 14, x + b * .92, -4); k.bezierCurveTo(x + b * 1.25, -30, x + b * 1.2, y * .6, x + bo, y); k.quadraticCurveTo(x, y + 22, x - bo, y); k.closePath(); }, f, { shW: 40 });
  shape(c, k => { for (let j = 0; j <= 14; j++) { const a = -bo * 1.06 + 2.12 * bo * j / 14, q = Math.sin(j * 1.9) * 5 + (1 - (a / bo / 1.06) ** 2) * 12; j ? k.lineTo(x + a, y - 12 + q) : k.moveTo(x + a, y - 12 + q); } for (let j = 14; j >= 0; j--) { const a = -bo * 1.06 + 2.12 * bo * j / 14, q = Math.sin(j * 2.3) * 4 + (1 - (a / bo / 1.06) ** 2) * 14; k.lineTo(x + a, y + 24 + q); } k.closePath(); }, shade(f, .18), { lw: 8, shW: 10 });
  for (let j = 0; j < 5; j++) line(c, [[x - bo * .8 + j * bo * .4, y + 44], [x - b * .8 + j * b * .4, -26]], 4, 'rgba(120,80,30,.28)'); for (let j = 0; j < 4; j++) line(c, [[x - b * .92, y * (.75 - j * .2)], [x, y * (.75 - j * .2) + 10], [x + b * .92, y * (.75 - j * .2)]], 4, 'rgba(120,80,30,.22)');
  shape(c, smooth([[x - 26, y * .42 - 20], [x + 8, y * .42 - 30], [x + 32, y * .42 - 6], [x + 20, y * .42 + 24], [x - 14, y * .42 + 24], [x - 34, y * .42 + 4]]), '#a9773a', { lw: 6, sh: false }); };
// Papas Feuerwehrjacke, umgelegt: Seite -1 = haengt ueber der L-Schulter nach aussen, 1 = ueber der R-Schulter, 2 = ueber beiden
const papajacke = (c, wo, i, q) => { const B = i.B, z = Math.cos(i.dreh * D), s = Math.sin(i.dreh * D), n = i.neck, W = B.tw; const lapp = d => { const x = n[0] + d * W * .5 * z, a = d * sgn(z || 1); shape(c, k => { k.moveTo(n[0] + d * W * .1 * z, n[1] - 10); k.quadraticCurveTo(x + a * 14, n[1] - 10, x + a * 34, n[1] + 40); k.lineTo(x + a * 42, i.hip[1] + 26); k.quadraticCurveTo(x, i.hip[1] + 40, x - a * W * .2, i.hip[1] + 22); k.lineTo(n[0] + d * W * .16 * z, n[1] + 24); k.closePath(); }, FWBLAU, { shW: 24 }); for (const y of [.52, .72]) { const yy = lerp(n[1], i.hip[1], y); line(c, [[x + a * 32, yy], [x - a * W * .17, yy]], 15, '#e9f0b8'); } };
  if (z < -.15 ? wo === 'vorn' : wo === 'hinten') { shape(c, smooth([[n[0] - W * .62, n[1] + 14], [n[0], n[1] + (z < -.15 ? 10 : -26)], [n[0] + W * .62, n[1] + 14], [i.hip[0] + W * .78, i.hip[1] + 30], [i.hip[0] - W * .78, i.hip[1] + 30]]), z < -.15 ? FWBLAU : shade(FWBLAU, -.2), { shW: 20 }); if (z < -.15) for (const y of [.52, .72]) line(c, [[n[0] - W * .68, lerp(n[1], i.hip[1], y)], [n[0] + W * .68, lerp(n[1], i.hip[1], y)]], 15, '#e9f0b8'); return; }
  if (wo !== 'vorn') return; if (q === 2) { lapp(-1); lapp(1); } else lapp(q); line(c, [[n[0] - W * .3, n[1] - 6], [n[0], n[1] + 6], [n[0] + W * .3, n[1] - 6]], 24, FWBLAU); };
const umhang = (c, wo, i, f) => { const z = Math.cos(i.dreh * D), s = Math.sin(i.dreh * D), n = i.neck, W = i.B.tw, h = i.hip, w = Math.sin(i.t * 2.3) * 8, hin = z < -.15; if (wo === (hin ? 'vorn' : 'hinten')) { const b = Math.abs(z), x = -s * W; shape(c, smooth([[n[0] - W * .5 * b - 16 + x * .2, n[1] + (hin ? 16 : -4)], [n[0] + W * .5 * b + 16 + x * .2, n[1] + (hin ? 16 : -4)], [n[0] + W * (.86 * b + .1) + x * .72 + w, h[1] + 84], [n[0] + x * .8, h[1] + 100], [n[0] - W * (.86 * b + .1) + x * .86 + w, h[1] + 84]]), f, { shW: 26 }); if (hin) for (const a of [-.4, 0, .4]) line(c, [[n[0] + a * W * .5 * b, n[1] + 40], [n[0] + a * W * b + w, h[1] + 70]], 5, shade(f, -.22)); } if (wo === 'mitte' && !hin) { const l = [[n[0] - W * .42 * z, n[1] + 6], [n[0] + s * 10, n[1] + 40], [n[0] + W * .42 * z, n[1] + 6]]; line(c, l, 25); line(c, l, 13, f); } };
const drachenleib = (c, wo, i) => { const f = '#6fae3f', s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D), h = i.hip, W = i.B.tw; const zack = (x, y, r, g) => { c.save(); c.translate(x, y); c.rotate(r); shape(c, poly([[-g * .5, 4], [0, -g], [g * .5, 4]]), '#cdbda2', { lw: 7, shW: 9 }); c.restore(); };
  if (wo === (z > -.1 ? 'hinten' : 'mitte')) { const d = -s || .5, x = h[0] - s * W * .3, e = [x + d * 170 + 20, -26]; shape(c, k => { k.moveTo(x - 34, h[1] - 40); k.bezierCurveTo(x - 20, h[1] + 70, x + d * 60, -30, e[0], e[1] - 26); k.bezierCurveTo(x + d * 70, 20, x + 40, h[1] + 120, x + 44, h[1] - 30); k.closePath(); }, f, { shW: 20 }); zack(x + d * 60, -78, d * .9, 40); zack(x + d * 112, -56, d * .7, 34); zack(e[0], e[1] - 22, d * 1.4, 34); if (Math.abs(s) > .3) for (let j = 0; j < 4; j++) zack(h[0] - s * W * .46, lerp(i.neck[1] + 20, h[1] - 10, j / 3), -s * 1.35, 44); }
  if (wo === 'mitte' && z < -.3) for (let j = 0; j < 4; j++) zack(h[0] - s * W * .2, lerp(i.neck[1] + 40, h[1] + 6, j / 3), 0, 46); };
const aermelstreif = (c, wo, i) => { if (wo !== 'vorn') return; const a = i.aL; if (!a || /^hinten/.test(a.eb)) return; const p = u => [lerp(a.k[0], a.h[0], u), lerp(a.k[1], a.h[1], u)], q = i.B.aw; line(c, [p(.02), p(.62)], q * .34, '#6f9a4a'); line(c, [p(.3), p(.74)], q * .2, '#7faa55'); };
const hochaermel = (c, wo, i) => { if (wo !== 'vorn') return; for (const a of [i.aL, i.aR]) { if (/^hinten/.test(a.eb)) continue; const p = u => [lerp(a.k[0], a.h[0], u), lerp(a.k[1], a.h[1], u)]; line(c, [p(-.02), p(.2)], i.B.aw * 1.22 + 16); line(c, [p(-.02), p(.2)], i.B.aw * 1.22, shade(PETROL, .12)); line(c, [p(.2), p(.94)], i.B.aw * .9 + 16); line(c, [p(.2), p(.94)], i.B.aw * .9, i.sp.skin); } };
const ueberschulter = (c, wo, i) => { const d = i.dreh, z = Math.cos(d * D), s = Math.sin(d * D), n = i.neck, W = i.B.tw, x = n[0] - W * .56 * (z || .2) - s * 10; if (wo !== 'vorn') return; // Wiebkes Jacke ueber der L-Schulter (13)
  shape(c, smooth([[x - 34, n[1] + 24], [x + 4, n[1] + 4], [x + 40, n[1] + 14], [x + 40, n[1] + 120], [x + 30, i.hip[1] - 4], [x - 30, i.hip[1] + 14], [x - 50, n[1] + 120]]), MINT, { shW: 26 }); line(c, [[x + 4, n[1] + 18], [x + 6, i.hip[1] - 10]], 6, NAHT); line(c, [[x - 40, n[1] + 60], [x + 48, n[1] + 52]], 6, NAHT); fl(c, ell(x + 28, n[1] + 128, 11, 8), BRAUN); fl(c, ell(x - 18, n[1] + 150, 14, 9), BRAUN); };
const koerperteil = (c, wo, i) => { const p = i.sp, W = i.B.tw / 2, h = i.B.th, z = Math.cos(i.dreh * D);
  if (p.drache) drachenleib(c, wo, i);
  if (p.umhang) umhang(c, wo, i, p.umhang === 1 ? '#e2557a' : p.umhang); if (p.papajacke) papajacke(c, wo, i, p.papajacke);
  if (wo === 'mitte') {
    if (p.ballfleck) amRumpf(c, i, k => { c.save(); c.globalAlpha *= cl(+p.ballfleck); ballmuster(k, W * .06, -h * .52, W * .56, '#177a70', '#0f5f57'); c.restore(); });
    if (p.spritzer && z > -.4) amRumpf(c, i, k => { c.save(); c.globalAlpha *= cl(+p.spritzer); spritz(k, W, h, 4, BRAUN); c.restore(); });
    if (p.spritzer && z < .2) hinterRumpf(c, i, k => { c.save(); c.globalAlpha *= cl(+p.spritzer); spritz(k, W, h, 9, BRAUN, 7); c.restore(); });
    if (p.tasche && z > -.2) amRumpf(c, i, (k, c2) => { const s = Math.sin(i.dreh * D), x = s * W * .5; if (p.tasche === 'ente') { c2.save(); c2.translate(x, -h * .3); c2.scale(sgn(s || 1), 1); entenkopf(c2); c2.restore(); } shape(k, k2 => { k2.moveTo(-W * .6, 0); k2.lineTo(-W * .5, -h * .42); k2.quadraticCurveTo(0, -h * .36, W * .5, -h * .42); k2.lineTo(W * .6, 0); k2.quadraticCurveTo(0, 10, -W * .6, 0); k2.closePath(); }, shade(PETROL, -.05), { lw: 7, shW: 16 }); }, 1.1);
    if (p.teigkleckse && z > -.5) amRumpf(c, i, k => { for (const [x, y, r] of [[-W * .42, -h * .66, 19], [W * .38, -h * .34, 25]]) shape(k, smooth([[x - r, y - r * .3], [x - r * .2, y - r], [x + r, y - r * .4], [x + r * .8, y + r * .5], [x + r * .25, y + r * 1.5], [x - r * .3, y + r * .7], [x - r * .9, y + r * .6]]), TEIG, { lw: 5, sh: false, ink: '#c9a45c' }); }, 1.05);
  }
  if (p.streifen) aermelstreif(c, wo, i); if (p.aermelhoch) hochaermel(c, wo, i); if (p.schal) schal(c, wo, i); if (p.ueberschulter) ueberschulter(c, wo, i); if (p.sack > .001) sack(c, wo, i, p.sack); };
const entenkopf = c => { shape(c, ell(0, -34, 40, 38), '#fffaf0', { lw: 8, shW: 14 }); shape(c, k => { k.moveTo(28, -44); k.quadraticCurveTo(72, -40, 76, -26); k.quadraticCurveTo(54, -18, 30, -20); k.closePath(); }, '#ffb02e', { lw: 7, shW: 8 }); fl(c, ell(12, -42, 7, 8), '#2a1468'); };
const MITTEIL = { kopfteil, koerperteil };

// ==================== DU ====================
const DU = C.du = { ...E1.du14, ...AUS, h: 1.48, ...MITTEIL };                               // Hoodie Petrol mit Bauchtasche, 1,48 m
C.du1 = { ...C.du1, ...MITTEIL };                                                            // Baby
C.du6 = { ...C.du6, ...MITTEIL, backpack: '#e2557a' };                                       // Einschulung: Ranzen; Schultuete ueber hold: H.halt('du6', 'e9_schultuete')
const HANDSCHUH = { handschuh: '#e2557a' };
C.dufoto = { ...DU, hair: 'side', ...HANDSCHUH };                                            // 06: gekaemmt, Ofenhandschuhe
C.duhelm = { ...DU, helm: 1 };                                                               // 09: { extra: { rutsch: 1 } } = ueber den Augen
C.dup = { ...DU, pants: '#8a7fd6', shoes: '#ffffff' };                                       // 10: Schlafhose und Hoodie, Socken
C.duprinz = { ...DU, krone: 1, umhang: 1 };                                            // 11
C.duaermel = { ...DU, aermelhoch: 1 };                                                       // 19
C.duschal = { ...DU, schal: 1 };                                                             // 12, 13
C.dufleck = { ...DU, ballfleck: 1 }; C.dumatsch = { ...DU, ballfleck: 1, spritzer: 1 };      // 14
C.dusack = { ...DU, sack: 1 };                                                               // 20

// ==================== WIEBKE, 17 Jahre, 1,87 m ====================
R2.H2.wiebke = R2.H2.ponytail; // Haaransatz mit Pony wie bei ponytail, der geflochtene Zopf kommt als Kopfteil dazu
const naehte = (c, r) => { const g = (p, w = 6) => r.line(c, p, w, NAHT); g([[-74, -52], [-6, -46]]); g([[6, -46], [74, -52]]); for (const d of [-1, 1]) { g([[d * 30, -48], [d * 36, 40], [d * 30, 116]]); r.shape(c, r.poly([[d * 20, -44], [d * 62, -46], [d * 62, -24], [d * 41, -12], [d * 20, -24]]), '#a4e2c4', { lw: 6, sh: false }); r.shape(c, r.ell(d * 41, -24, 5), '#e9c46a', { lw: 3, sh: false }); r.shape(c, r.poly([[d * 4, -118], [d * 48, -116], [d * 40, -82], [d * 8, -92]]), '#a4e2c4', { lw: 7, shW: 8 }); g([[d * 52, 66], [d * 66, 28]], 7); } g([[-80, 108], [80, 108]], 7); };
const rueckenwerk = n => (c, r) => { const g = (p, w = 6) => r.line(c, p, w, NAHT); if (n.voll) { r.shape(c, r.ell(0, 14, 84, 128), '#c4eedb', { lw: 0, sh: false }); r.shape(c, r.ell(0, 14, 76, 118), NASS, { lw: 0, sh: false }); }
  g([[-84, -52], [0, -40], [84, -52]], 7); for (const d of [-1, 1]) g([[d * 30, -46], [d * 24, 40], [d * 26, 116]]); g([[-84, 110], [84, 110]], 7);
  if (n.ball) ballmuster(c, 32, 26, 42, n.nass > .5 ? NASS : '#9fb79a', n.nass > .5 ? '#437c69' : '#7f9d80'); if (n.nass > .5 && n.ball) { r.line(c, [[34, 66], [33, 94]], 7, NASS); r.shape(c, r.ell(33, 98, 6, 9), NASS, { lw: 0, sh: false }); }
  if (n.spritzer) { c.save(); c.translate(0, 120); spritz(c, 84, 226, 6, BRAUN, 14); c.restore(); } if (n.voll) for (const [x, y] of [[-40, 100], [8, 118], [46, 96]]) r.shape(c, r.ell(x, y, 6, 11), '#bfe6f2', { lw: 3, sh: false }); };
const WIEBKE = { voice: 'WIEBKE', build: 'adult', h: 1.87, dims: { hr: 138, tw: 146, th: 224, leg: 250, arm: [118, 110], aw: 50, lw: 56 }, skin: '#f0c3a4', iris: '#4f7f9c', nose: 'lang', noseC: '#e2a184', ears: 1.62, headS: [.95, 1.06], bags: .7, browC: '#8a4a1c', browW: 1.2, lips: '#c9806a', hair: 'wiebke', hairC: '#d98a3c', zopf: 1, outfit: 'shirt', top: MINT, btn: '#e9c46a', badge: naehte, ruecken: rueckenwerk({}), cuff: '#a4e2c4', pants: '#4a5a86', shoes: '#fff3dc', seed: 91, ...MITTEIL };
// flecken 0..5, nass 0..1: fertige Werte zum Uebersteuern (H.wiebke benutzt dieselbe Funktion)
const fleckwerte = (n = 0, nass = 0) => ({ ruecken: rueckenwerk({ ball: n >= 1, nass, spritzer: n >= 2, voll: n >= 5 }), streifen: n >= 3 ? 1 : 0, teigkleckse: n >= 4 ? 1 : 0, spritzer: 0 });
Object.defineProperty(C, 'fleckwerte', { value: fleckwerte, enumerable: false });
C.wiebke = WIEBKE; C.wiebkefrisch = { ...WIEBKE };
for (let n = 1; n <= 5; n++) C['wiebke_f' + n] = { ...WIEBKE, ...fleckwerte(n, n === 5 ? 1 : 0) };
C.wiebke_nass = { ...WIEBKE, ...fleckwerte(1, 1) };                                          // 01: der Abdruck ist frisch
const weste = (c, r) => { r.shape(c, r.poly([[-26, -122], [26, -122], [0, -60]]), '#fff6e6', { lw: 7, sh: false }); r.line(c, [[0, -60], [0, 120]], 7, '#9a6f34'); for (const y of [-30, 10, 50, 90]) for (const d of [-1, 1]) r.line(c, [[d * 8, y], [d * 78, y - 6]], 5, '#b98a48'); };
C.wiebkeweste = { ...WIEBKE, outfit: 'tshirt', top: '#dba95c', sleeve: '#fff6e6', cuff: '#ece0c8', badge: weste, ruecken: (c, r) => { for (const y of [-60, -20, 20, 60, 100]) r.line(c, [[-80, y], [80, y]], 5, '#b98a48'); } };
C.wiebkeschuerze = { ...WIEBKE, ...fleckwerte(4), outfit: 'apron', apron: '#ffffff', badge: undefined };
C.wiebketor = { ...WIEBKE, outfit: 'tshirt', top: '#ff8f3a', cuff: '#ffffff', btn: undefined, handschuh: '#3f7fd1', pants: '#2f3560', shoes: '#2f2c55', badge: (c, r) => { r.line(c, [[-34, -112], [0, -92], [34, -112]], 12, '#ffffff'); }, ruecken: (c, r) => { r.line(c, [[-14, -34], [6, -52], [6, 42]], 30, '#ffffff'); r.line(c, [[-14, 44], [26, 44]], 20, '#ffffff'); } };
C.wiebketorj = { ...C.wiebketor, ueberschulter: 1, handschuh: undefined };                   // 13: Jacke ueber der Schulter
C.wiebke5 = { ...WIEBKE, voice: undefined, build: 'toddler', dims: undefined, h: 1.12, ears: 1.6, bags: 0, nose: 'knopf', outfit: 'overall', top: '#ffffff', pattern: 'stripes', top2: '#ffb98a', over: MINT, pants: MINT, badge: undefined, ruecken: undefined, cuff: undefined, shoes: '#e8453c' };

// ==================== Familie, Schule, Stadt ====================
C.jule = { ...E1.jule14, ...AUS, ...MITTEIL }; C.jule14 = C.jule;
C.juledrache = { ...C.jule, drache: 1, outfit: 'tshirt', pattern: undefined, top: '#6fae3f', pants: '#6fae3f', shoes: '#5a9432', hair: 'none', earring: undefined, ears: 0, badge: (c, r) => { r.shape(c, r.ell(0, 20, 50, 92), '#d9e8a0', { lw: 7, shW: 14 }); for (const y of [-34, 0, 34, 68]) r.line(c, [[-38, y], [0, y + 8], [38, y]], 6, '#a9c46a'); } };
C.papa = { ...C.papa, h: 1.82, ...MITTEIL };
C.papafw = { ...C.papa, outfit: 'uniform', pattern: 'reflect', top: FWBLAU, cuff: '#e9f0b8', pants: FWBLAU, belly: .05, shoes: '#1c1c3a' };
C.brandt = { ...C.brandt, h: 1.86, ...MITTEIL };
C.becker = { ...C.becker, glasses: undefined, locken: 1, ...MITTEIL };                       // Brille steckt oben in den Locken
C.beckerschuerze = { ...C.becker, outfit: 'apron', apron: '#fff3dc' };
C.mama = { ...C.mama, ...MITTEIL };
C.hausmeister = { build: 'adult', h: 1.78, skin: '#d9a27c', nose: 'rund', noseC: '#d17f63', iris: '#4a5a6b', bags: 1.2, wrinkles: 1, stubble: 1, ears: 1.3, hair: 'oldpart', hairC: '#9a9fb0', stache: 'small', stacheC: '#9a9fb0', hat: 'flat', hatC: '#6b5f86', outfit: 'coat', top: '#7f96b8', btn: '#dfe6f2', collar: '#6a809f', pants: '#4b5266', shoes: '#4a3a32', seed: 92, ...MITTEIL };
C.frau = { build: 'woman', h: 1.66, lash: 1, skin: '#a86f4c', iris: '#3a2014', nose: 'breit', lips: '#8f3f4a', bags: .8, wrinkles: .6, earring: 1, hair: 'bun', hairC: '#4b4152', lesebrille: 1, outfit: 'coat', top: '#c9785a', collar: '#e09a7a', btn: '#fff0dc', pants: '#5a4b6e', shoes: '#4a2f3f', seed: 93, ...MITTEIL };

// Klasse: vierzehn Mitschueler; Endung g = gekaemmt fuer das Klassenfoto (Scheitel, glatt)
const KLASSE = ['kind1', 'mit1', 'freund2', 'mit2', 'mit3', 'kind3', 'mit4', 'freund1', 'mit5', 'mit6', 'freund3', 'mit7', 'mit8', 'kind2'], KAMM = { messy: 'side', curly: 'oldpart', bowl: 'side', long: 'bob', ponytail: 'pigtails', buzz: 'buzz', side: 'side', bob: 'bob', bun: 'bun' };
for (const n of KLASSE) { const f = C[n]; if (f.build === 'kid') { C[n] = { ...f, build: 'teen', h: 1.52 + (f.seed % 3) * .03, shorts: undefined, pants: ['#40508a', '#6b5a4b', '#3f6b5a'][f.seed % 3] }; } C[n + 'g'] = { ...C[n], hair: KAMM[f.hair] || f.hair, freckles: f.freckles }; }
C.juleg = { ...C.jule, hair: 'pigtails' };
Object.defineProperty(C, 'KLASSE', { value: KLASSE, enumerable: false });
for (let i = 1; i <= 24; i++) C['m' + i] = { ...C['m' + i], ...(C['m' + i].hat === 'straw' ? { hat: undefined } : {}) };   // Menge ohne Strohhuete (sonst haette jeder seinen eigenen Schatten)
module.exports = C;
