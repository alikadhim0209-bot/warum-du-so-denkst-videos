// Figuren der Folge 6 "Dein Haus zieht um". voice = Sprechername im Skript (Mund geht automatisch auf).
//   DU, Mama, Papa, Jule, Opa, Brandt, Polizist, Aerztin, Verkaeufer: Gesicht und Haare wie in Folge 1.
//   Eigene Teile haengen an der Figur (nicht am Shot) und drehen sich mit:
//     schuh(c, i)            Schuhwerk in Schuhkoordinaten        -> SKI, STIEFEL, KARO, SOCKE
//     kopfteil(c, vorn, i)   auf dem Kopf (Radius 150)            -> Taucherbrille, Schal um die Backe, Handtuch, Lockenwickler, Stift, Regenhut
//     mundteil(c, typ, talk) im Mund                              -> Zahnluecke
//     koerperteil(c, wo, i)  'hinten' | 'mitte' | 'vorn'          -> Schal, Decke, Poncho, Warnweste, Serviette
//   Schalter je Shot ueber sp:  k.actor('du13tb', { ..., sp: { brille: 'oben' } })
//
// NAMEN
//   DU     du13 Turnschuhe | du13s Skischuhe | du13sr dazu Rucksack | du13sw dazu Haare vom Wind | du13o Socken | du13or Socken + Rucksack
//          du13p Schlafanzug barfuss | du13ps + Skischuhe | du13pm + Skischuhe + Muetze | du13tb Taucherbrille, Schlafanzug barfuss
//          du13t T-Shirt + Skischuhe | du13f Fanschal, Grasfleck, Skischuhe | du13d Decke um die Schultern, Turnschuhe
//   Matti  matti Stiefel | mattib barfuss | mattiw dicke Backe, Schal | mattiz Zahnluecke | mattizs + Schal | mattir + Rucksack | mattizb Zahnluecke barfuss
//   Mama   mama Blazer | mamah Hausanzug | mamam Mantel, Stift schief | mamat Handtuch, Mantel
//   Papa   papa Hausschuhe | papas Socken | papaf feste Schuhe | papap Schlafanzug, Haare platt
//   Ole    ole1 | ole2 Regenhut, Schal | ole3 Poncho, Suedwester | ole3w + Warnweste
//   Jule   jule | juleo Socken | juleb barfuss | julef Festkleid
//   Stoll  stoll | stolls Strand      Schiri  schirip privat | schiri schwarz (sp:{serviette:1} fuer den Kragen)
//   becker (Lockenwickler) | schrauber | opa, opasteht, brandt, polizist, aerztin, verkaeufer
//   stumm  k1..k26 Klasse, k1b..k26b barfuss (Dach), k1r..k26r mit Ranzen (Schulflur) | gast1..gast5 mit Partyhut
//          rot1..rot5, weiss1..weiss5 Spieler | fahrer1..fahrer6 Autos, busfahrer, laster1..laster3
const { shape, line, rr, ell, poly, smooth, col, shade, INK } = require('../engine/rig');
const E1 = require('../ep01-ein-bein/cast.js');
const D = Math.PI / 180, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, u) => a + (b - a) * u, rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// ================= Schuhwerk (Knoechel (0,-34), Sohle y 16, Spitze 80 L, vorn = +x) =================
const zumKnie = i => { const [x, y] = i.knie, l = Math.hypot(x, y) || 1; return { u: [x / l, y / l], l }; };
// Schaft: Viereck vom Fuss in Richtung Knie. b0/b1 = halbe Breite unten/oben
const schaft = (c, i, lang, b0, b1, f, o = {}) => { const { u, l } = zumKnie(i), h = Math.min(lang, Math.max(26, l * (o.voll ? 1.12 : .8))), n = [-u[1], u[0]], P = (t, b) => [u[0] * t + n[0] * b, u[1] * t + n[1] * b]; shape(c, poly([P(8, -b0), P(h, -b1), P(h, b1), P(8, b0)]), f, { lw: 8, shW: o.shW || 14 }); return { P, h, n, u }; };
const SKI = (c, i) => { // steife Schale, hoher Schaft, drei gelbe Schnallen
  const L = i.L, f = '#eef2fb', k = '#3f8fe0', y = '#ffd23e';
  shape(c, rr(-46, -2, 50 + 94 * L, 18, 5), '#4a5070', { lw: 8, sh: false });
  const s = schaft(c, i, 84, 37, 41, k, { shW: 18, voll: 1 });
  shape(c, q => { q.moveTo(-45, -40); q.lineTo(28 * L + 10, -44); q.quadraticCurveTo(60 * L + 8, -38, 88 * L, -20); q.quadraticCurveTo(96 * L + 3, -12, 94 * L, 2); q.lineTo(-44, 2); q.closePath(); }, f, { lw: 8, shW: 16 });
  line(c, [s.P(s.h - 3, -39), s.P(s.h - 3, 39)], 9, shade(k, .45));
  for (const t of [.5, .8]) { const a = s.P(s.h * t + 4, L > .55 ? -30 : -12), b = s.P(s.h * t + 4, L > .55 ? 4 : 14); line(c, [a, b], 15); line(c, [a, b], 8, y); }
  line(c, [[18 * L - 6, -38], [36 * L + 4, -10]], 14); line(c, [[18 * L - 6, -38], [36 * L + 4, -10]], 7, y); };
const STIEFEL = f => (c, i) => { const L = i.L; // Gummistiefel mit heller Sohle
  const s = schaft(c, i, 60, 27, 33, f, { shW: 14 });
  shape(c, q => { q.moveTo(-31, -30); q.lineTo(26 * L, -30); q.quadraticCurveTo(44 * L, -24, 70 * L, -18); q.quadraticCurveTo(86 * L, -8, 82 * L, 8); q.lineTo(-33, 8); q.closePath(); }, f, { lw: 8, shW: 14 });
  c.beginPath(); c.moveTo(...s.P(4, -22)); c.lineTo(...s.P(26, -24)); c.lineTo(...s.P(26, 24)); c.lineTo(...s.P(4, 22)); c.closePath(); c.fillStyle = col(f); c.fill(); // Naht zwischen Schaft und Fuss weg
  shape(c, rr(-37, 3, 40 + 84 * L, 14, 7), '#fff0d8', { lw: 7, sh: false });
  line(c, [s.P(s.h - 5, -31), s.P(s.h - 5, 31)], 8, shade(f, .35)); line(c, [[34 * L, -18], [54 * L, -12]], 6, 'rgba(255,255,255,.7)'); };
const KARO = (c, i) => { const L = i.L, a = '#b5402f', b = '#f4e3c4'; // karierter Hausschuh, hinten offen
  shape(c, q => { q.moveTo(-28, -18); q.lineTo(-10, -26); q.quadraticCurveTo(-34, -6, -28, 8); q.closePath(); }, i.sp.haut || i.sp.skin, { lw: 7, sh: false });
  const w = q => { q.moveTo(-8, -34); q.quadraticCurveTo(30 * L, -44, 60 * L, -26); q.quadraticCurveTo(90 * L, -12, 84 * L, 10); q.lineTo(-32, 10); q.quadraticCurveTo(-16, -8, -8, -34); q.closePath(); };
  shape(c, w, a, { lw: 8, sh: false }); c.save(); c.beginPath(); w(c); c.clip(); const n = 17 * mix(.6, 1, L); for (let x = -3; x < 7; x++) for (let y = -3; y < 1; y++) if ((x + y) & 1) { c.fillStyle = col(b); c.fillRect(x * n, y * 15 + 10, n, 15); } c.restore(); c.beginPath(); w(c); c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  shape(c, rr(-38, 6, 38 + 86 * L, 12, 6), '#7a4a2b', { lw: 7, sh: false }); line(c, [[-10, -33], [22 * L + 4, -38]], 12); line(c, [[-10, -33], [22 * L + 4, -38]], 6, '#fff6e4'); };
const SOCKE = (f, g) => (c, i) => { const L = i.L, s = schaft(c, i, 26, 23, 24, f, { shW: 8 }); // Strumpf mit farbiger Ferse und Spitze
  const w = q => { q.moveTo(-26, -30); q.lineTo(22 * L, -32); q.quadraticCurveTo(40 * L, -20, 60 * L, -14); q.quadraticCurveTo(80 * L, -8, 76 * L, 14); q.lineTo(-24, 15); q.quadraticCurveTo(-42, 10, -34, -8); q.closePath(); };
  shape(c, w, f, { lw: 8, shW: 12 }); c.save(); c.beginPath(); w(c); c.clip(); c.fillStyle = col(g); c.beginPath(); c.ellipse(74 * L, 4, 26 * L + 4, 30, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-32, 6, 18, 20, 0, 0, 7); c.fill(); c.restore(); c.beginPath(); w(c); c.lineWidth = 8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(...s.P(6, -18)); c.lineTo(...s.P(16, -19)); c.lineTo(...s.P(16, 19)); c.lineTo(...s.P(6, 18)); c.closePath(); c.fillStyle = col(f); c.fill(); };

// ================= Kopf =================
const streifen = (g, l0, l1, y0, y1, r) => { const a = [], b = []; for (let i = 0; i <= 48; i++) { const y = mix(y0, y1, i / 48), q = Math.sqrt(Math.max(1, r * r - y * y)); a.push([q * Math.sin(l0 * D), y]); b.push([q * Math.sin(l1 * D), y]); } return poly([...a, ...b.reverse()]); };
const ring = (c, w, y, r, von, bis, dick, f) => { let p = []; const los = () => { if (p.length > 1) { line(c, p, dick + 10); line(c, p, dick, f); } p = []; }; for (let l = von; l <= bis; l += 6) { const a = (l + w) * D; if (Math.cos(a) > -.02) p.push([Math.sin(a) * r, y]); else los(); } los(); };
const TAUCH = (c, vorn, i) => { if (!vorn) return; const hoch = i.sp.brille === 'oben', dy = hoch ? -92 : 0, r = hoch ? 166 : 158, f = '#ff5d73', y = (hoch ? 0 : i.ey) + dy, br = Math.sqrt(Math.max(1, 154 * 154 - Math.min(150 * 150, dy * dy))); // Taucherbrille; sp.brille 'oben' = auf der Stirn
  ring(c, i.w, y, br, 48, 312, 18, '#2a2f55'); const g = i.g(r), W2 = hoch ? 92 : 112, form = q => { q.moveTo(-W2, -44 + y); q.quadraticCurveTo(0, -62 + y, W2, -44 + y); q.quadraticCurveTo(W2 + 14, 6 + y, W2 - 16, 42 + y); q.lineTo(34, 46 + y); q.quadraticCurveTo(0, 6 + y, -34, 46 + y); q.lineTo(-W2 + 16, 42 + y); q.quadraticCurveTo(-W2 - 14, 6 + y, -W2, -44 + y); q.closePath(); };
  if (Math.cos(i.w * D) < -.1) return; g.beginPath(); form(g); g.fillStyle = col(hoch ? 'rgba(140,215,245,.85)' : 'rgba(140,215,245,.28)'); g.fill(); g.beginPath(); form(g); g.strokeStyle = INK; g.lineWidth = 27; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = col(f); g.lineWidth = 15; g.stroke(); line(g, [[-W2 + 26, -22 + y], [-W2 + 52, -28 + y]], 8, 'rgba(255,255,255,.9)'); };
const BACKE = (c, vorn, i) => { if (!vorn) return; const g = i.g(157), sk = i.sp.skin, a = (64 + i.w) * D, z = Math.cos(a), f = '#ffffff', t = '#e2453a'; // dicke Backe (rechte Bildseite von vorn) und Schal unters Kinn, Knoten oben
  if (z > -.35) { const x = Math.sin(a) * 108, y = 82, rx = mix(36, 48, cl(z * 2)); shape(c, ell(x, y, rx, 42), sk, { lw: 9, sh: false }); c.save(); c.beginPath(); c.arc(0, 0, 146, 0, 7); c.clip(); c.beginPath(); c.ellipse(x - Math.sin(a) * 6, y - 1, rx + 9, 51, 0, 0, 7); c.fillStyle = col(sk); c.fill(); c.restore(); if (z > .1) { c.beginPath(); c.ellipse(x, y, 34 * Math.max(.5, z), 28, 0, 0, 7); c.fillStyle = col('rgba(255,90,110,.38)'); c.fill(); if (z > .8) line(c, [[x - 34, y + 26], [x, y + 38], [x + 34, y + 26]], 6, 'rgba(170,60,60,.6)'); } }
  for (const d of [-1, 1]) { const m = streifen(g, d * 62, d * 96, -150, 146, 157); shape(g, m, f, { lw: 8, shW: 10 }); for (const y of [-90, -40, 10, 60, 105]) { const q = Math.sqrt(157 * 157 - y * y), p = [62, 74, 85, 95].map(l => [q * Math.sin(d * l * D), y]); g.beginPath(); p.forEach((v, n) => n ? g.lineTo(...v) : g.moveTo(...v)); g.strokeStyle = col(t); g.lineWidth = 9; g.stroke(); } }
  const s = Math.abs(i.s), kx = 0; for (const d of [-1, 1]) shape(c, smooth([[kx, -156], [d * mix(74, 40, s), -214], [d * mix(92, 52, s), -176], [d * mix(60, 34, s), -150]]), f, { lw: 8, shW: 12 }); shape(c, ell(kx, -162, 22, 18), t, { lw: 7, shW: 8 }); };
const HANDTUCH = f => (c, vorn, i) => { if (!vorn) return; const s = i.s, z = i.z; // Turban
  shape(c, smooth([[-160, -44], [-172, -120], [-120, -214], [-10, -252], [104, -222], [168, -126], [160, -44], [70, -70 - z * 14], [-70, -70 - z * 14]]), f, { shW: 34 });
  const x = s * 60; line(c, [[x - 110, -80], [x - 40, -160], [x + 20, -236]], 7, shade(f, -.22)); line(c, [[x + 120, -86], [x + 50, -150], [x + 20, -236]], 7, shade(f, -.22)); shape(c, smooth([[x - 34, -96], [x - 44, -206], [x + 18, -262], [x + 62, -196], [x + 30, -92]]), shade(f, .1), { lw: 8, shW: 18 }); line(c, [[x - 6, -110], [x - 2, -190], [x + 20, -236]], 6, shade(f, -.2)); };
const STIFT = (schief = 0) => (c, vorn, i) => { if (vorn) return; const s = Math.sin(i.W * D); c.save(); c.translate(-52 * s, -186); c.rotate(-.42 + schief); c.scale(mix(1, .8, Math.abs(s)), 1); shape(c, rr(-104, -9, 190, 18, 3), '#ffb03a', { lw: 7, shW: 6 }); shape(c, poly([[86, -9], [112, 0], [86, 9]]), '#f4dcb8', { lw: 6, sh: false }); line(c, [[104, 0], [112, 0]], 7); shape(c, rr(-122, -9, 20, 18, 4), '#ff7f9a', { lw: 6, sh: false }); c.restore(); };
const WICKLER = (c, vorn, i) => { for (const [l, y, dr] of [[0, -140, 0], [-48, -122, -.5], [48, -122, .5], [-104, -78, -1], [104, -78, 1], [180, -118, 0], [140, -90, 0], [-140, -90, 0], [180, -40, 0]]) { const a = (l + i.w) * D, z = Math.cos(a); if ((z > -.12) !== vorn) continue; const q = Math.sqrt(Math.max(1, 168 * 168 - y * y)), x = Math.sin(a) * q; c.save(); c.translate(x, y); c.rotate(Math.sin(a) * 1.0); c.scale(1.05, 1.05); shape(c, rr(-37, -21, 74, 42, 14), '#ff8fb8', { lw: 7, shW: 12 }); for (const u of [-18, 0, 18]) line(c, [[u, -14], [u, 14]], 4, '#d95f90'); shape(c, ell(33, 0, 8, 17), '#ffc4da', { lw: 5, sh: false }); c.restore(); } };
const krempe = (c, i, y, a, b, f, hinten = 0) => shape(c, ell(-i.s * hinten, y, a, b), f, { shW: 14 });
const REGENHUT = f => (c, vorn, i) => { if (!vorn) return; krempe(c, i, -106, 214, 36 + i.z * 6, f, 6); shape(c, q => { q.moveTo(-158, -112); q.bezierCurveTo(-160, -266, 160, -266, 158, -112); q.quadraticCurveTo(0, -90, -158, -112); q.closePath(); }, f, { shW: 28 }); line(c, [[-157, -128], [0, -106], [157, -128]], 12, shade(f, -.25)); };
const SUEDWESTER = f => (c, vorn, i) => { const s = i.s, z = i.z, a = Math.abs(s), b = mix(150, 104, a), x = -s * 96, lappen = () => { const w = smooth([[x - b * .9, -118], [x + b * .9, -118], [x + b * 1.08, -40], [x + b * .92, 34], [x, 52], [x - b * .92, 34], [x - b * 1.08, -40]]); shape(c, w, f, { shW: 24 }); }; // hinten lang ueber den Nacken
  if (!vorn) { if (z >= -.2) lappen(); return; } if (z < -.2) lappen();
  shape(c, ell(s * 34, -106, mix(196, 176, a), 30 + z * 8), f, { shW: 14 });
  shape(c, q => { q.moveTo(-160, -112); q.bezierCurveTo(-166, -272, 166, -272, 160, -112); q.quadraticCurveTo(0, -92 , -160, -112); q.closePath(); }, f, { shW: 28 }); for (const l of [-60, 0, 60, 120, 180, -120]) { const a = (l + i.w) * D; if (Math.cos(a) > .1) line(c, [[Math.sin(a) * 40, -232], [Math.sin(a) * 118, -190], [Math.sin(a) * 154, -118]], 5, shade(f, -.2)); } };
const SONNENHUT = f => (c, vorn, i) => { if (!vorn) return; krempe(c, i, -84, 262, 48, f, 0); shape(c, q => { q.moveTo(-142, -92); q.bezierCurveTo(-146, -236, 146, -236, 142, -92); q.quadraticCurveTo(0, -66, -142, -92); q.closePath(); }, f, { shW: 26 }); line(c, [[-141, -106], [0, -82], [141, -106]], 26, '#8f2f4a'); };
const PARTYHUT = (f, g) => (c, vorn, i) => { if (!vorn) return; shape(c, poly([[-62, -132], [0, -262], [62, -132], [0, -118]]), f, { lw: 8, shW: 16 }); line(c, [[-34, -176], [34, -190]], 9, g); line(c, [[-50, -146], [50, -156]], 9, g); shape(c, ell(0, -264, 18, 18), g, { lw: 7, sh: false }); };
const beide = (...f) => (c, vorn, i) => f.forEach(q => { c.save(); q(c, vorn, i); c.restore(); });
const LUECKE = (c, typ, talk) => { // Zahnluecke: zwei Zaehne, dazwischen nichts
  if (talk > .06) { const h = 8 + talk * 40, w = 25 + talk * 12; c.save(); c.beginPath(); c.ellipse(0, h * .3, w * .74, h * .54, 0, 0, 7); c.clip(); c.fillStyle = col('#ffffff'); c.fillRect(-22, -h * .4, 13, h * .36 + 7); c.fillRect(8, -h * .4, 14, h * .36 + 7); c.restore(); }
  else if (typ === 'grin' || typ === 'laugh') { c.fillStyle = col('#6d1036'); c.fillRect(-7, -4, 15, 9); }
  else if (typ === 'smile') { shape(c, q => { q.moveTo(-26, -4); q.quadraticCurveTo(0, 2, 26, -4); q.quadraticCurveTo(14, 20, 0, 20); q.quadraticCurveTo(-14, 20, -26, -4); q.closePath(); }, '#6d1036', { lw: 7, sh: false }); c.fillStyle = col('#ffffff'); c.fillRect(-15, 0, 9, 7); c.fillRect(6, 0, 9, 7); } };

// ================= Koerper (Ursprung Huefte, y nach oben negativ, B.th hoch) =================
const amRumpf = (c, i, f) => { c.save(); c.translate(...i.hip); c.rotate(i.lean); const w = i.dreh * D; f({ s: Math.sin(w), z: Math.cos(w), W: i.B.tw / 2, h: i.B.th, q: (v, p = .8) => mix(v, v * p, Math.sin(w) ** 2) }); c.restore(); };
const SCHAL = (f, g, o = {}) => (c, wo, i) => { if (wo !== 'mitte') return; amRumpf(c, i, ({ s, z, W, h, q }) => { h -= o.tief || 0; const b = q(W * (o.tief ? .9 : .66), .86), H2 = o.lang || h * .62, enden = () => { for (const d of [-1, 1]) { const x = d * W * .3 * z + s * W * .72, br = mix(34, 24, Math.abs(s)); if (z < -.15 && d > 0) continue; c.save(); c.translate(x, -h + 6); c.rotate(d * .05); const w = rr(-br / 2, 0, br, H2 * (d < 0 ? 1 : .82), 5); shape(c, w, f, { lw: 7, shW: 8 }); if (g) { c.save(); c.beginPath(); w(c); c.clip(); c.fillStyle = col(g); for (let y = 16; y < H2; y += 40) c.fillRect(-br, y, br * 2, 18); c.restore(); c.beginPath(); w(c); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); } c.restore(); } };
  if (z > -.3) enden(); const k = rr(-b, -h - 26, b * 2, 46, 22); shape(c, k, f, { lw: 8, shW: 12 }); if (g) { c.save(); c.beginPath(); k(c); c.clip(); c.fillStyle = col(g); for (let x = -3; x < 4; x++) c.fillRect(x * 40 + s * 20 - 10, -h - 30, 18, 60); c.restore(); c.beginPath(); k(c); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); } }); };
const DECKE = (f = '#c9b0e0') => (c, wo, i) => { if (wo !== 'vorn') return; amRumpf(c, i, ({ s, z, W, h, q }) => { const a = Math.abs(s), b = q(W * 1.78, .84), u = i.sitz ? 34 : i.B.leg * .34, x0 = s * W * .1; // Decke um die Schultern, vorn von innen zugehalten
  const w = k => { k.moveTo(-W * .5 + x0, -h - 6); k.quadraticCurveTo(-b * .98, -h + 2, -b, -h * .6); k.quadraticCurveTo(-b * 1.02, -h * .1, -b * 1.12, u); k.quadraticCurveTo(-b * .6, u + 18, -b * .25, u + 4); k.quadraticCurveTo(b * .3, u + 22, b * 1.12, u); k.quadraticCurveTo(b * 1.02, -h * .1, b, -h * .6); k.quadraticCurveTo(b * .98, -h + 2, W * .5 + x0, -h - 6); k.quadraticCurveTo(x0, -h + 26 * Math.max(0, z), -W * .5 + x0, -h - 6); k.closePath(); }; shape(c, w, f, { shW: 30 }); c.save(); c.beginPath(); w(c); c.clip();
  if (z > -.3) { const x = s * W * 1.12, o2 = 1 - a * .5; line(c, [[x, -h + 22], [x - 6, -h * .5], [x + 14 * o2, u + 4]], 8); line(c, [[x - 40 * o2, -h + 40], [x - 58 * o2, -h * .3]], 6, shade(f, -.2)); line(c, [[x + 44 * o2, -h + 50], [x + 64 * o2, -h * .2]], 6, shade(f, -.2)); } else for (const d of [-1, 0, 1]) line(c, [[d * W * .5, -h * .7], [d * W * .7, -h * .05]], 6, shade(f, -.2));
  for (const d of [-1, 1]) line(c, [[-b * 1.06, u - 16], [-b * .3, u - 10], [b * .3, u - 2], [b * 1.06, u - 16]], 6, shade(f, .4)); c.restore(); c.beginPath(); w(c); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); }); };
const PONCHO = f => (c, wo, i) => { if (wo !== 'mitte') return; amRumpf(c, i, ({ s, z, W, h, q }) => { const b = q(W * 1.95, .84), u = i.sitz ? 36 : i.B.leg * .3; // Regenponcho, Aermel gleiche Farbe
  shape(c, k => { k.moveTo(-W * .5, -h - 8); k.quadraticCurveTo(-W * 1.2, -h + 4, -W * 1.24, -h * .66); k.lineTo(-b, u - 12); k.quadraticCurveTo(-b * .5, u + 22, 0, u + 10); k.quadraticCurveTo(b * .5, u + 22, b, u - 12); k.lineTo(W * 1.24, -h * .66); k.quadraticCurveTo(W * 1.2, -h + 4, W * .5, -h - 8); k.closePath(); }, f, { shW: 34 });
  for (const d of [-.62, .1, .66]) line(c, [[d * W, -h * .5], [d * b * .82, u - 8]], 6, shade(f, -.18)); if (z > -.3) { shape(c, smooth([[-q(W * .74), -h + 6], [-q(W * .5), -h - 24], [q(W * .5), -h - 24], [q(W * .74), -h + 6], [s * 30, -h + 42]]), f, { shW: 14 }); for (const y of [.62, .42]) shape(c, ell(s * W * .9, -h * y, 8 * Math.max(.4, z), 8), '#fff0d8', { lw: 5, sh: false }); } else shape(c, smooth([[-W * .7, -h - 10], [0, -h - 30], [W * .7, -h - 10], [W * .4, -h + 60], [0, -h + 78], [-W * .4, -h + 60]]), f, { shW: 18 }); }); };
const WARNWESTE = (c, wo, i) => { if (wo !== 'mitte') return; amRumpf(c, i, ({ s, z, W, h, q }) => { const b = q(W * 1.2, .84), f = '#e8f24a', w = poly([[-W * .62, -h - 2], [-b, -h * .7], [-b * 1.06, -h * .02], [b * 1.06, -h * .02], [b, -h * .7], [W * .62, -h - 2], [0, -h + 34]]); shape(c, w, f, { shW: 22 }); c.save(); c.beginPath(); w(c); c.clip(); for (const y of [.52, .24]) { c.fillStyle = col('#f4f6fa'); c.fillRect(-b * 2, -h * y, b * 4, 26); c.fillStyle = col('#c4cad8'); c.fillRect(-b * 2, -h * y + 18, b * 4, 8); } c.restore(); c.beginPath(); w(c); c.lineWidth = 9; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); if (z > -.2) line(c, [[s * W * .95, -h + 34], [s * W * .95, -4]], 7); }); };
const SERVIETTE = (c, wo, i) => { if (wo !== 'mitte' || !i.sp.serviette) return; amRumpf(c, i, ({ s, z, W, h }) => { if (z < -.1) return; c.translate(s * W * .8, -h); c.scale(mix(1, .55, Math.abs(s)), 1); shape(c, smooth([[-26, 2], [26, 2], [66, 92], [0, 128], [-66, 92]]), '#ffffff', { lw: 8, shW: 16 }); for (const x of [-30, 30]) line(c, [[x * .5, 26], [x, 88]], 5, '#c9d2e6'); shape(c, ell(14, 82, 9, 7), '#e2453a', { lw: 0, sh: false }); }); };
const mehr = (...f) => (c, wo, i) => f.forEach(q => { c.save(); q(c, wo, i); c.restore(); });

// ================= gemalte Teile auf der Brust (wickeln sich mit) =================
const guertel = f => (c, r) => { c.save(); c.translate(0, 40); r.shape(c, r.rr(-90, -13, 180, 26, 8), f, { lw: 6, shW: 8 }); r.shape(c, r.rr(8, 6, 18, 56, 6), f, { lw: 6, shW: 6 }); r.shape(c, r.rr(-14, -16, 28, 32, 9), f, { lw: 6, shW: 6 }); c.restore(); };
const lasterchen = (c, r, x, y, s = 1, flip = 1) => { c.save(); c.translate(x, y); c.scale(s * flip, s); r.shape(c, r.rr(-26, -16, 32, 24, 3), '#f4ecd8', { lw: 4, sh: false }); c.fillStyle = r.col('#ff9a2e'); c.fillRect(-24, -5, 28, 6); r.shape(c, r.rr(7, -9, 17, 17, 4), '#4f8fd0', { lw: 4, sh: false }); for (const q of [-16, 14]) { c.beginPath(); c.arc(q, 10, 5.5, 0, 7); c.fillStyle = r.col('#2a1468'); c.fill(); } c.restore(); };
const LASTER = (c, r) => { lasterchen(c, r, -30, -28, 1); lasterchen(c, r, 30, 6, 1, -1); lasterchen(c, r, -30, 40, 1); };
const WESTE = (c, r) => { // offene Weste: Karohemd in der Mitte, Steppnaehte, Leuchtstreifen
  const a = '#a8442f'; r.shape(c, r.poly([[-40, -126], [40, -126], [20, 130], [-20, 130]]), a, { lw: 6, sh: false }); c.save(); c.beginPath(); r.poly([[-38, -126], [38, -126], [18, 130], [-18, 130]])(c); c.clip(); for (let y = -120; y < 130; y += 34) { c.fillStyle = r.col('rgba(255,255,255,.32)'); c.fillRect(-50, y, 100, 7); c.fillStyle = r.col('rgba(30,10,60,.25)'); c.fillRect(-50, y + 12, 100, 11); } c.fillStyle = r.col('rgba(255,255,255,.28)'); c.fillRect(-12, -130, 6, 260); c.fillRect(12, -130, 6, 260); c.restore();
  for (const d of [-1, 1]) { r.line(c, [[d * 40, -122], [d * 20, 126]], 7); for (const y of [-52, 30]) r.line(c, [[d * 34, y], [d * 92, y + 4]], 5, '#d96a10'); r.shape(c, r.rr(d > 0 ? 42 : -86, 46, 44, 9, 3), '#fff0c0', { lw: 4, sh: false }); } };
const BLAZER = (innen, f) => (c, r) => { r.shape(c, r.poly([[-44, -118], [44, -118], [0, 40]]), innen, { lw: 6, sh: false }); r.line(c, [[-34, -106], [0, -84], [34, -106]], 6, shade(innen, -.25)); for (const d of [-1, 1]) r.shape(c, r.poly([[d * 34, -122], [d * 62, -80], [d * 44, -58], [d * 54, -44], [0, 44], [d * 6, 22]]), shade(f, .2), { lw: 6, shW: 8 }); r.line(c, [[0, 44], [0, 130]], 6); r.shape(c, r.ell(11, 62, 7, 7), '#ffe08a', { lw: 4, sh: false }); r.line(c, [[34, 70], [70, 70]], 6, shade(f, -.3)); r.line(c, [[-34, 70], [-70, 70]], 6, shade(f, -.3)); };
const HAUSANZUG = f => (c, r) => { r.line(c, [[-34, 66], [-28, 30], [28, 30], [34, 66]], 6, shade(f, -.25)); for (const d of [-1, 1]) r.line(c, [[d * 8, -96], [d * 12, -52]], 7, '#fff6ee'); };
const REVERS = f => (c, r) => { for (const d of [-1, 1]) r.shape(c, r.poly([[d * 12, -120], [d * 66, -110], [d * 70, -58], [d * 4, -14]]), shade(f, .22), { lw: 6, shW: 8 }); };
const FLECK = (c, r) => { for (const [x, y, a, b] of [[-40, 52, 26, 15], [-14, 62, 16, 10], [-58, 36, 12, 8]]) { c.beginPath(); c.ellipse(x, y, a, b, -.4, 0, 7); c.fillStyle = r.col('#8fdc3f'); c.fill(); } for (const x of [-52, -36, -22]) r.line(c, [[x, 50], [x + 6, 34]], 5, '#4f9a3a'); };
const PFEIFE = (c, r) => { r.line(c, [[-34, -108], [0, -34], [34, -108]], 5, '#e2453a'); r.shape(c, r.rr(-14, -36, 28, 17, 8), '#dfe4ee', { lw: 5, sh: false }); r.shape(c, r.rr(34, -34, 40, 34, 4), '#3a3c50', { lw: 5, sh: false }); c.fillStyle = r.col('#ffd23e'); c.fillRect(42, -46, 18, 16); c.fillStyle = r.col('#e2453a'); c.fillRect(56, -42, 12, 12); };
const NUMMER = (n, f) => (c, r) => { const Z = { 1: [[[-8, -22], [6, -34], [6, 30]]], 2: [[[-20, -20], [0, -34], [18, -16], [-20, 28], [20, 28]]], 3: [[[-18, -30], [18, -30], [0, -6], [18, 12], [0, 30], [-20, 22]]], 4: [[[8, 30], [8, -32], [-22, 10], [20, 10]]], 5: [[[18, -32], [-14, -32], [-16, -4], [12, -2], [16, 18], [-2, 30], [-20, 24]]] }[n]; for (const l of Z) r.line(c, l.map(p => [p[0] * 1.2, p[1] * 1.2 + 6]), 13, f); };

// ================= DU (Folge 1; geschlechtsneutral, 13 Jahre, 1,58 m) =================
const C = {}, DU = { ...E1.du13, free: undefined }, OHNE = { cord: undefined, pattern: undefined, top2: undefined }, barfuss = s => ({ shoes: s, sole: s, zehen: 1, schuh: undefined });
C.du13 = DU; C.du13s = { ...DU, schuh: SKI }; C.du13sr = { ...C.du13s, backpack: '#e8553c' }; C.du13sw = { ...C.du13s, hair: 'messy' };
C.du13o = { ...DU, schuh: SOCKE('#ffe08a', '#e8703a') }; C.du13or = { ...C.du13o, backpack: '#e8553c' };
const PYJ = { ...DU, ...OHNE, outfit: 'tshirt', pattern: 'stripes', top: '#8a7fd6', top2: '#aaa0ea', pants: '#8a7fd6' };
C.du13p = { ...PYJ, ...barfuss(DU.skin) }; C.du13ps = { ...PYJ, schuh: SKI }; C.du13pm = { ...C.du13ps, hat: 'zug', hatC: '#e8703a' }; C.du13tb = { ...C.du13p, kopfteil: TAUCH }; C.du13tbs = { ...C.du13ps, kopfteil: TAUCH };
C.du13t = { ...DU, ...OHNE, outfit: 'tshirt', pattern: 'band', top: '#1f9d8f', top2: '#ffcf4a', short: 1, schuh: SKI };
C.du13f = { ...C.du13s, badge: FLECK, koerperteil: SCHAL('#e2453a', '#ffffff', { tief: 14 }) };
C.du13d = { ...DU, bags: 1.3, koerperteil: DECKE() };

// ================= Matti (6 Jahre, 1,16 m) =================
const M = { voice: 'MATTI', build: 'kid', h: 1.16, dims: { hr: 146, tw: 118, th: 122, leg: 118, arm: [56, 52], lw: 50 }, hair: 'messy', hairC: '#8a4a22', skin: '#eebb92', iris: '#3f8f6b', nose: 'knopf', freckles: 1, blush: .5, ears: 1.2, bags: 0, outfit: 'tshirt', top: '#58b368', pants: '#58b368', badge: LASTER, ruecken: LASTER, shoes: '#e2453a', schuh: STIEFEL('#e2453a'), seed: 42 };
C.matti = M; C.mattib = { ...M, ...barfuss(M.skin) }; C.mattiw = { ...M, kopfteil: BACKE }; C.mattiwb = { ...C.mattib, kopfteil: BACKE };
C.mattiz = { ...M, mundteil: LUECKE }; C.mattizs = { ...C.mattiz, koerperteil: SCHAL('#ffcf4a', '#ff8a1f', { lang: 74, tief: 20 }) }; C.mattizb = { ...C.mattib, mundteil: LUECKE }; C.mattir = { ...C.mattiz, backpack: '#ffcf4a' };

// ================= Eltern =================
const PETROL = '#1f7f8c', ROSE = '#f0b6b0', MA = { ...E1.mama, outfit: 'tshirt', pants: ROSE, shoes: '#fff0e6', sole: '#d9b79a', bags: 1 };
C.mama = { ...MA, top: PETROL, badge: BLAZER(ROSE, PETROL), kopfteil: STIFT() };
C.mamah = { ...MA, top: ROSE, badge: HAUSANZUG(ROSE), kopfteil: STIFT() };
C.mamam = { ...MA, outfit: 'coat', top: '#d9a066', collar: '#e8bd8c', badge: guertel('#b07a42'), shoes: '#7a2f5a', kopfteil: STIFT(.62) };
C.mamat = { ...C.mamam, hair: 'none', shoes: '#fff0e6', kopfteil: HANDTUCH('#9adbd0') };
const PA = { ...E1.papa, beard: 1, stubble: 0, stacheC: '#8f5732', outfit: 'shirt', pattern: undefined, top: '#ff8a1f', collar: '#c25a42', sleeve: '#a8442f', cuff: '#c25a42', btn: '#a8442f', badge: WESTE };
C.papa = { ...PA, schuh: KARO }; C.papas = { ...PA, schuh: SOCKE('#8fa4bd', '#5a6f8c') }; C.papaf = { ...PA, shoes: '#6a4426', sole: '#3a2a20', shoeC2: '#e0b98a' };
C.papap = { ...PA, badge: undefined, sleeve: undefined, cuff: undefined, collar: '#a9c6ea', btn: '#ffffff', top: '#7fa9dd', pants: '#7fa9dd', hair: 'side', bags: .4, schuh: KARO };

// ================= Ole (19, lang und duenn) =================
const SENF = '#d9a420', O = { voice: 'OLE', build: 'adult', h: 1.93, dims: { hr: 130, tw: 124, th: 206, leg: 252, arm: [122, 114], aw: 44, lw: 48 }, hair: 'short', hairC: '#c9702b', skin: '#f2c8a6', iris: '#5f86b8', nose: 'lang', freckles: 1, ears: 1.2, bags: .8, headS: [.92, 1.08], hat: 'helmet', hatC: '#3f7fd1', outfit: 'track', top: SENF, pants: '#4a4f6a', shoes: '#ffffff', sole: '#b9c2d6', seed: 43 };
C.ole1 = O; C.ole2 = { ...O, kopfteil: REGENHUT('#6f9a5a'), koerperteil: SCHAL('#e2453a', undefined, { lang: 120 }) };
C.ole3 = { ...O, outfit: 'tshirt', top: '#f2c230', sleeve: '#f2c230', cuff: '#d9a420', kopfteil: SUEDWESTER('#f2c230'), koerperteil: PONCHO('#f2c230'), schuh: STIEFEL('#3f6b8a') };
C.ole3w = { ...C.ole3, koerperteil: mehr(PONCHO('#f2c230'), WARNWESTE) };

// ================= Jule (Folge 1; 13 Jahre) =================
const JU = { ...E1.jule14, free: undefined, h: 1.52 };
C.jule = JU; C.juleo = { ...JU, schuh: SOCKE('#ffffff', '#ff8fb8') }; C.juleb = { ...JU, ...barfuss(JU.skin) };
C.julef = { ...JU, outfit: 'dress', pattern: 'dots', top: '#ffb43a', top2: '#ffffff', tieC: '#ff5d73', short: 1, tights: '#ffffff', shoes: '#e2557a', kopfteil: PARTYHUT('#ff5d9a', '#ffe28a') };

// ================= Sprechrollen =================
const WEIN = '#8f2f4a';
C.stoll = { voice: 'STOLL', build: 'woman', h: 1.72, lash: 1, hair: 'short', hairC: '#a9aebb', browC: '#6a6f80', skin: '#efc4a2', iris: '#5a6b7a', nose: 'haken', glasses: 'round', glassC: '#3a3550', wrinkles: .8, noForehead: 1, bags: .9, lips: '#b8505f', outfit: 'cardigan', top: WEIN, top2: '#fff3dc', btn: '#e2ab3c', pants: '#4a4f6a', shoes: '#5a3040', seed: 44 };
C.stolls = { ...C.stoll, kopfteil: SONNENHUT('#f3dfa0'), pants: '#c9b48a', ...barfuss('#efc4a2') };
const SR = { voice: 'SCHIRI', build: 'adult', h: 1.8, hair: 'oldpart', hairC: '#4a3a30', skin: '#e2a67f', iris: '#5a4a3a', nose: 'breit', stache: 'big', stacheC: '#4a3a30', wrinkles: .6, bags: 1, ears: 1.3, headS: [1.03, .98], seed: 45 };
C.schirip = { ...SR, outfit: 'shirt', top: '#a9d0ee', collar: '#ffffff', pants: '#5a6a7a', shoes: '#4a2f22' };
C.schiri = { ...SR, outfit: 'shirt', top: '#33354a', collar: '#f4f6ff', btn: '#5a5d78', pants: '#33354a', badge: PFEIFE, shoes: '#1c1c3a', shoeC2: '#ffffff', koerperteil: SERVIETTE };
const FLIEDER = '#c9b0e0';
C.becker = { ...E1.becker, outfit: 'coat', top: FLIEDER, collar: '#e4d4f2', badge: guertel('#8f6fb8'), pants: '#f3cdb4', shoes: '#ff9ec2', sole: '#d9709c', kopfteil: WICKLER };
C.schrauber = { build: 'fat', h: 1.7, hair: 'bald', hairC: '#8a7a6a', beard: 1, stache: 'big', stacheC: '#c9772f', skin: '#e8a582', nose: 'rund', noseC: '#dd7f66', bags: .8, wrinkles: .6, outfit: 'overall', top: '#ffffff', over: '#3f6fb0', pants: '#3f6fb0', shoes: '#7a4a2b', seed: 46 };
for (const n of ['opa', 'opasteht', 'brandt', 'polizist', 'aerztin', 'verkaeufer']) C[n] = { ...E1[n], free: undefined };

// ================= Stumme =================
const HA = ['bob', 'short', 'curly', 'side', 'long', 'messy', 'ponytail', 'bowl', 'pigtails', 'buzz', 'bun', 'short', 'mohawk'], HC = ['#5a3320', '#2f2350', '#c9702b', '#e0b04a', '#8a4a26', '#2a1a14', '#a8442f'], SK = ['#f3cdb0', '#c98f66', '#e9b48a', '#7d4c30', '#f6d2b8', '#9a6440', '#dca37a'], TO = ['#ff8a5a', '#4db4ff', '#7ee08a', '#ffd23e', '#c58bff', '#ff9ec2', '#6fd0c4', '#f4ecd8', '#e8553c', '#3f7fd1'], HO = ['#3f5a8a', '#5a4b6e', '#7a5a3a', '#3f7f6a', '#a85a6a', '#5a6070'], MU = [undefined, 'stripes', undefined, 'dots', 'band', undefined, 'plaid'], AN = ['tshirt', 'hoodie', 'shirt', 'tshirt', 'cardigan', 'overall', 'tshirt'], NA = ['knopf', 'breit', 'rund', 'lang', 'klein', 'haken'], RA = ['#e8453c', '#3f7fd1', '#5cc08a', '#ffb03a', '#a56bd6', '#ff7fae'];
for (let i = 1; i <= 26; i++) {
  const m = i % 2, h = HA[(i * 5) % HA.length], sk = SK[(i * 3) % SK.length], a = AN[(i * 4) % AN.length], t = TO[(i * 7) % TO.length], pt = MU[(i * 3) % MU.length], ho = HO[(i * 5) % HO.length];
  C['k' + i] = { build: i % 6 === 2 ? 'kid' : 'teen', h: 1.42 + rnd(i) * .24, lash: m, hair: m && ['buzz', 'mohawk'].includes(h) ? (i % 4 === 1 ? 'ponytail' : 'bob') : !m && ['pigtails', 'bun'].includes(h) ? 'messy' : h, hairC: HC[(i * 4) % HC.length], tieC: RA[i % 6], skin: sk, iris: ['#5f86b8', '#3a2014', '#3f8f6b', '#6b4a2c'][i % 4], nose: NA[(i * 5) % 6], freckles: i % 4 === 1 ? 1 : 0, glasses: i % 6 === 4 ? (i % 12 === 4 ? 'round' : 'square') : undefined, glassC: RA[(i + 2) % 6], outfit: a, pattern: a === 'overall' ? 'stripes' : pt, top: t, top2: pt || a === 'cardigan' ? '#ffffff' : undefined, over: ho, pants: ho, shorts: i % 5 === 3 ? 1 : undefined, short: a === 'tshirt' ? 1 : undefined, shoes: ['#ffffff', '#ff7a3d', '#ffd23e', '#3f7fd1'][i % 4], seed: 60 + i };
  C[`k${i}b`] = { ...C['k' + i], ...barfuss(sk) }; C[`k${i}r`] = { ...C['k' + i], backpack: RA[(i * 5) % 6] };
}
[3, 8, 14, 17, 22].forEach((q, i) => { C['gast' + (i + 1)] = { ...C['k' + q], kopfteil: PARTYHUT(['#4db4ff', '#ffd23e', '#7ee08a', '#ff8a5a', '#c58bff'][i], '#ffffff') }; });
for (let i = 1; i <= 5; i++) for (const [n, f, g, o] of [['rot', '#e2453a', '#ffffff', 0], ['weiss', '#f8f9ff', '#2f56b0', 5]]) { const j = i + o; C[n + i] = { build: j % 4 === 1 ? 'big' : 'adult', h: 1.76 + rnd(j + 40) * .16, ...(j % 4 === 1 ? { dims: { tw: 200, aw: 68, lw: 72 } } : {}), hair: ['short', 'curly', 'bald', 'messy', 'bun', 'side', 'buzz', 'ponytail', 'mohawk', 'short'][j - 1], hairC: HC[(j * 3) % HC.length], beard: j === 3 || j === 7 ? 1 : 0, stubble: j % 3 === 1 ? 1 : 0, skin: SK[(j * 2) % SK.length], nose: NA[j % 6], outfit: 'tshirt', top: f, short: 1, badge: NUMMER(i, g), ruecken: NUMMER(i, g), pants: n === 'rot' ? '#ffffff' : '#2f56b0', shorts: 1, tights: n === 'rot' ? '#c93a30' : '#eef2ff', shoes: ['#1c1c3a', '#ffd23e', '#4db4ff'][j % 3], seed: 100 + j }; }
[['side', '#6b4a2c', '#e8b48c', 'shirt', '#ff8a5a', { glasses: 'square', glassC: '#3a3550' }], ['bob', '#2f2350', '#c98f66', 'cardigan', '#5cc08a', { build: 'woman', lash: 1, lips: '#a34b4b' }], ['bald', '#8a8ea6', '#dca37a', 'suit', '#4a5a8a', { stache: 'big', stacheC: '#8a8ea6' }], ['curly', '#c9702b', '#f3cdb0', 'tshirt', '#c58bff', { build: 'woman', lash: 1, freckles: 1 }], ['short', '#2a1a14', '#7d4c30', 'shirt', '#ffd23e', { beard: 1 }], ['bun', '#dcdce4', '#efc6a6', 'cardigan', '#4db4ff', { build: 'woman', lash: 1, wrinkles: 1.4, glasses: 'round', glassC: '#e23b7a' }]].forEach(([hair, hairC, skin, outfit, top, q], i) => { C['fahrer' + (i + 1)] = { build: 'adult', hair, hairC, skin, nose: NA[(i * 5 + 3) % 6], bags: 1, outfit, top, top2: '#ffffff', pants: '#4a4f6a', shoes: '#4a3a3a', seed: 120 + i, ...q }; });
C.busfahrer = { ...E1.busfahrer };
[['short', '#8a5636', '#3a2a20', { hat: 'cap', hatC: '#4f8fd0', beard: 1 }], ['ponytail', '#f3cdb0', '#c9702b', { build: 'woman', lash: 1, freckles: 1 }], ['bald', '#e2a67f', '#b9bdd0', { build: 'big', h: 1.84, stache: 'big', stacheC: '#b9bdd0', wrinkles: 1 }]].forEach(([hair, skin, hairC, q], i) => { C['laster' + (i + 1)] = { build: 'adult', hair, hairC, skin, nose: NA[(i + 1) % 6], bags: 1.2, outfit: 'shirt', pattern: 'plaid', top: ['#5a8a5a', '#c0557a', '#4a6ea8'][i], pants: '#4a4f6a', shoes: '#6a4426', seed: 130 + i, ...q }; });

// Zeichenteile fuer andere Stellen (z. B. Koepfe hinter Scheiben): nicht Teil der Figurenliste
Object.defineProperty(C, 'TEILE', { enumerable: false, value: { SKI, STIEFEL, KARO, SOCKE, TAUCH, SCHAL, DECKE, PONCHO, WARNWESTE, lasterchen } });
module.exports = C;
