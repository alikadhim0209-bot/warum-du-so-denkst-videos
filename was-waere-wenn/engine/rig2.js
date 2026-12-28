// Version 2 der Figuren: wirklich drehbar (dreh/kopf in Grad) und ruhiges Spiel. Wird von rig.drawChar aufgerufen, wenn st.v2 gesetzt ist.
// Denkweise: Kopf = Kugel (jedes Gesichtsteil hat einen Laengengrad), Rumpf = ovaler Zylinder, Arme/Beine = 3D-IK, danach auf das Bild geworfen.
// Koerperachsen: lat = nach rechts im Bild (bei dreh 0), y = nach unten, vor = Blickrichtung. dreh > 0 dreht die Figur im Bild nach rechts; dann ist 'L' die nahe Seite.
const R1 = require('./rig');
const { INK, LW, col, shade, shape, line, rr, ell, poly, smooth, tube, BUILDS, ARMS, EMO, drop, hand } = R1;
const { eye, mouth, stache, shoe } = R1.intern, MUND = require('./mund'), HA = require('./haende'), FL = require('./fluessig');
const D = Math.PI / 180, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const st01 = (v, a, b) => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); }, sgn = v => v < 0 ? -1 : 1;
const norm = w => { w = ((w + 180) % 360 + 360) % 360 - 180; return w === -180 ? 180 : w; };
const gesicht = w => w - 14 * Math.sin(w * D); // Zeichentrick-Schummel: im Profil bleibt das nahe Auge breit genug

// ---------- Zeichenflaeche, die flache Vorderansichten auf Kugel/Zylinder wickelt ----------
class Wickel { // map(x, y) -> [x, y, sichtbar]
  constructor(c, map) { this.c = c; this.map = map; this.m = [1, 0, 0, 1, 0, 0]; this.st = []; this.p = []; }
  save() { this.c.save(); this.st.push(this.m.slice()); } restore() { this.c.restore(); this.m = this.st.pop(); }
  translate(x, y) { const m = this.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
  scale(x, y) { const m = this.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; }
  rotate(a) { const [q, w, e, r, x, y] = this.m, c = Math.cos(a), s = Math.sin(a); this.m = [q * c + e * s, w * c + r * s, e * c - q * s, r * c - w * s, x, y]; }
  beginPath() { this.p = []; }
  _a(x, y) { const m = this.m; this.p[this.p.length - 1].push([m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]); }
  moveTo(x, y) { this.p.push([]); this._a(x, y); this.l = [x, y]; }
  lineTo(x, y) { if (!this.p.length) return this.moveTo(x, y); const [a, b] = this.l, n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 9)); for (let i = 1; i <= n; i++) this._a(lerp(a, x, i / n), lerp(b, y, i / n)); this.l = [x, y]; }
  quadraticCurveTo(a, b, x, y) { const [u, v] = this.l; for (let i = 1; i <= 12; i++) { const t = i / 12, s = 1 - t; this._a(s * s * u + 2 * s * t * a + t * t * x, s * s * v + 2 * s * t * b + t * t * y); } this.l = [x, y]; }
  bezierCurveTo(a, b, d, e, x, y) { const [u, v] = this.l; for (let i = 1; i <= 14; i++) { const t = i / 14, s = 1 - t; this._a(s * s * s * u + 3 * s * s * t * a + 3 * s * t * t * d + t * t * t * x, s * s * s * v + 3 * s * s * t * b + 3 * s * t * t * e + t * t * t * y); } this.l = [x, y]; }
  ellipse(x, y, a, b, rot = 0, s = 0, e = 7, ccw) { e = Math.min(e, s + Math.PI * 2); if (ccw && e > s) [s, e] = [e, s]; const n = Math.max(8, Math.min(34, Math.ceil(Math.max(a, b) * Math.abs(e - s) / 6))), c = Math.cos(rot), q = Math.sin(rot); for (let i = 0; i <= n; i++) { const t = s + (e - s) * i / n, u = Math.cos(t) * a, v = Math.sin(t) * b, X = x + u * c - v * q, Y = y + u * q + v * c; if (i) { this._a(X, Y); this.l = [X, Y]; } else if (this.p.length && this.p[this.p.length - 1].length && this.auf) this.lineTo(X, Y); else this.moveTo(X, Y); } }
  arc(x, y, r, s, e, ccw) { this.auf = this.p.length > 0 && Math.abs(e - s) < 6; this.ellipse(x, y, r, r, 0, s, e, ccw); this.auf = false; }
  rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  roundRect(x, y, w, h, r) { r = Math.min(Math.abs(r), Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.lineTo(x + w - r, y); this.quadraticCurveTo(x + w, y, x + w, y + r); this.lineTo(x + w, y + h - r); this.quadraticCurveTo(x + w, y + h, x + w - r, y + h); this.lineTo(x + r, y + h); this.quadraticCurveTo(x, y + h, x, y + h - r); this.lineTo(x, y + r); this.quadraticCurveTo(x, y, x + r, y); this.closePath(); }
  closePath() { const s = this.p[this.p.length - 1]; if (s && s.length) { const m = this.m, k = m[0] * m[3] - m[1] * m[2], f = s[0], X = f[0] - m[4], Y = f[1] - m[5]; this.lineTo((m[3] * X - m[2] * Y) / k, (m[0] * Y - m[1] * X) / k); s.zu = 1; } }
  _weg(offen) { const c = this.c; c.beginPath(); for (const s of this.p) { let an = 0; const q = s.map(p => this.map(p[0], p[1])), alle = q.every(p => p[2]); if (!offen && !q.some(p => p[2])) continue; q.forEach(p => { if (offen && !p[2]) { an = 0; return; } if (an) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); an = 1; }); if (s.zu && (alle || !offen)) c.closePath(); } }
  _lw() { const m = this.m; return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1; }
  fill(r) { this._weg(false); r ? this.c.fill(r) : this.c.fill(); }
  stroke() { this._weg(true); const w = this.c.lineWidth; this.c.lineWidth = w * this._lw(); this.c.stroke(); this.c.lineWidth = w; }
  clip() { this._weg(false); this.c.clip(); }
  fillRect(x, y, w, h) { const k = this.p; this.p = []; this.rect(x, y, w, h); this.fill(); this.p = k; }
  setLineDash(a) { this.c.setLineDash(a); }
}
for (const k of ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'globalAlpha', 'globalCompositeOperation']) Object.defineProperty(Wickel.prototype, k, { get() { return this.c[k]; }, set(v) { this.c[k] = v; } });
// Kugel: Punkt der Vorderansicht (x,y) um w Grad drehen
const kugel = (w, r = 150) => (x, y) => { const q = Math.sqrt(Math.max(1, r * r - Math.min(y * y, r * r * .985))), l = Math.asin(cl(x / q, -1, 1)) + w * D, z = Math.cos(l); return [z >= 0 ? q * Math.sin(l) : q * sgn(Math.sin(l)), y, z > -.02]; };
// Zylinder (Halbbreite a, Halbtiefe b)
const zylinder = (w, a, b, off = 0) => { const c = Math.cos(w * D), s = Math.sin(w * D), h = Math.hypot(a * c, b * s); return (x, y) => { const l = Math.asin(cl(x / a, -1, 1)), S = Math.sin(l), C = Math.cos(l), v = C / b * c - S / a * s; return [off + (v >= 0 ? a * S * c + b * C * s : h * sgn(a * S * c + b * C * s)), y, v > -.0005]; }; };

// ---------- Haare: Flaeche um den Kopf. Unterkante als Linie (Laengengrad, y), Umriss je Ansicht ----------
const kreis = (r, n = 40, a = 152) => { const p = []; for (let i = 0; i <= n; i++) { const q = (-a + 2 * a * i / n) * D; p.push([Math.sin(q) * r, -Math.cos(q) * r]); } return p; };
function dicht(pts, weich) { // Punktliste -> dichte Linie
  const o = [], n = pts.length; for (let i = 0; i < n - 1; i++) { const p1 = pts[i], p2 = pts[i + 1], p0 = pts[Math.max(0, i - 1)], p3 = pts[Math.min(n - 1, i + 2)], m = weich ? 7 : 1; for (let j = 0; j < m; j++) { const t = j / m, s = 1 - t; if (!weich) { o.push(p1.slice()); continue; } o.push([0, 1].map(k => { const a = p1[k] + (p2[k] - p0[k]) / 6, b = p2[k] - (p3[k] - p1[k]) / 6; return s * s * s * p1[k] + 3 * s * s * t * a + 3 * s * t * t * b + t * t * t * p2[k]; })); } } o.push(pts[n - 1].slice()); return o;
}
// Uebergang Vorn -> Seite -> Hinten (gleich lange Punktlisten; Seite schaut nach rechts)
const spiegel = l => l.map(p => [-p[0], p[1]]).reverse();
function morph(F, S, w, Hi, n) { const sp = l => n ? spiegel(l.slice(0, n)).concat(spiegel(l.slice(n))) : spiegel(l), u = Math.abs(w), B = Hi || sp(F); let a = F, b = S, k; if (w < 0) { b = sp(S); } if (u <= 90) k = st01(u, 0, 90); else { a = b; b = B; k = st01(u, 90, 180); } return a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]); }
function flaeche(r, fr, back, o = {}) { // fr wie rig.cap: rechts -> links in Vorderansicht; back: [Grad, y] von rechts hinten herum (90..270)
  const v = []; let l = null; const q = y => Math.sqrt(Math.max(1, r * r - Math.min(y * y, r * r * .99)));
  for (const p of fr) { if (!l) { v.push([p[0], p[1]]); l = p; continue; } if (p.length === 2) { const n = Math.max(1, Math.ceil(Math.hypot(p[0] - l[0], p[1] - l[1]) / 9)); for (let i = 1; i <= n; i++) v.push([lerp(l[0], p[0], i / n), lerp(l[1], p[1], i / n)]); l = p; } else { for (let i = 1; i <= 10; i++) { const t = i / 10, s = 1 - t; v.push([s * s * l[0] + 2 * s * t * p[0] + t * t * p[2], s * s * l[1] + 2 * s * t * p[1] + t * t * p[3]]); } l = [p[2], p[3]]; } }
  const e = v.reverse().map(p => [Math.asin(cl(p[0] / q(p[1]), -1, 1)) / D, p[1]]); // links -> rechts
  if (o.eng) for (const p of e) p[0] = cl(p[0], -o.eng, o.eng);
  let b = back; if (o.sym !== false) b = back.concat(back.filter(p => p[0] < 179).map(p => [360 - p[0], p[1]]).reverse());
  const bd = dicht(b, !o.zack), fein = []; for (let i = 0; i < bd.length - 1; i++) { const n = Math.max(1, Math.ceil((bd[i + 1][0] - bd[i][0]) / 4)); for (let j = 0; j < n; j++) fein.push([lerp(bd[i][0], bd[i + 1][0], j / n), lerp(bd[i][1], bd[i + 1][1], j / n)]); } fein.push(bd[bd.length - 1]);
  return e.concat(fein);
}
const NACKEN = [[80, 2], [86, 4], [90, -34], [102, -38], [112, -8], [119, 44], [130, 76], [148, 92], [180, 98]];
const halb = (sil, y, d) => { // halbe Breite des Umrisses in Hoehe y, Seite d
  const n = sil.length; let x = null; if (d < 0) { for (let i = 0; i < n - 1; i++) { const a = sil[i], b = sil[i + 1]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { x = lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); break; } } if (x === null) x = y > sil[0][1] ? sil[0][0] : 0; return Math.max(0, -x); }
  for (let i = n - 1; i > 0; i--) { const a = sil[i], b = sil[i - 1]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { x = lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); break; } } if (x === null) x = y > sil[n - 1][1] ? sil[n - 1][0] : 0; return Math.max(0, x); };
function glaetten(k) { return k.map((p, i) => { let su = 0, g = 0; for (let j = -40; j <= 40; j++) { const q = k[(i + j + k.length) % k.length]; const d = Math.abs(norm(q[0] - p[0])); if (d < 14) { su += q[1]; g++; } } return su / g; }); }
function haarweg(kante, sil, w, fern, gl) { // geschlossener Umriss der sichtbaren (oder abgewandten) Haarflaeche
  const P = kante.map((p, i) => { const a = norm(p[0] + w + (fern ? 180 : 0)); return [a, gl ? lerp(p[1], gl[i], st01(Math.abs(a), 52, 80)) : p[1]]; }); let i0 = 0, best = 1e9; P.forEach((p, i) => { const q = 180 + p[0]; if (q < best) { best = q; i0 = i; } });
  const L = P.slice(i0).concat(P.slice(0, i0)); let a = L.findIndex(p => p[0] >= -90), b = L.length - 1; while (b > 0 && L[b][0] > 90) b--; if (a < 0 || b <= a) return null;
  const N = L.slice(a, b + 1); if (a > 0) { const p = L[a - 1], q = L[a]; N.unshift([-90, lerp(p[1], q[1], cl((-90 - p[0]) / ((q[0] - p[0]) || 1)))]); } else N.unshift([-90, N[0][1]]); if (b < L.length - 1) { const p = L[b], q = L[b + 1]; N.push([90, lerp(p[1], q[1], cl((90 - p[0]) / ((q[0] - p[0]) || 1)))]); } else N.push([90, N[N.length - 1][1]]);
  let u = N.map(p => { const s = Math.sin(cl(p[0], -90, 90) * D) * (fern ? -1 : 1); return [s * halb(sil, p[1], sgn(s)), p[1]]; }); if (fern) u = u.reverse();
  const yL = u[0][1], yR = u[u.length - 1][1]; let i = 0, j = sil.length - 1; while (i < j && sil[i][1] > yL) i++; while (j > i && sil[j][1] > yR) j--;
  return u.concat(sil.slice(i, j + 1).reverse());
}
const punkt = (sil, l, y, w) => { const a = norm(l + w), s = Math.sin(a * D); return [s * halb(sil, y, sgn(s)), y, Math.abs(a) < 72]; };
function straehnen(c, h, sil, w, f) { for (const s of h.str || []) { let l = []; const [l0, y0, l1, y1, bi = 0] = s; for (let i = 0; i <= 8; i++) { const t = i / 8, p = punkt(sil, lerp(l0, l1, t) + Math.sin(t * Math.PI) * bi, lerp(y0, y1, t), w); if (!p[2]) { if (l.length > 2) linie(c, l, 5, f); l = []; continue; } l.push(p); } if (l.length > 2) linie(c, l, 5, f); } }
function linie(c, p, w, f = INK) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col(f); c.lineWidth = w * (f === INK ? R1.Look.strich : .4 + .6 * R1.Look.strich); c.stroke(); }

const sym = l => l.concat(l.slice(0, -1).map(p => [-p[0], p[1]]).reverse()); // linke Haelfte + Mitte -> ganzer Umriss
const STR = [[-30, -148, -34, -104, 6], [18, -150, 26, -100, 5], [64, -140, 58, -86, 5], [-72, -136, -62, -84, -5], [110, -140, 112, -60, 4], [-112, -140, -114, -60, -4], [150, -146, 146, 10, 4], [-150, -146, -146, 10, -4], [180, -146, 182, 40, 3], [128, -30, 132, 44, 3], [-128, -30, -132, 44, -3], [160, 20, 162, 66, 2], [-162, 24, -160, 66, -2]];
const R157 = kreis(157);
const H2 = { // r = Radius, kante = Unterkante, F/S/B = Umriss vorn/Seite/hinten, str = Straehnen, zu = Haar verdeckt die Ohren
  short: [{ r: 157, F: R157, kante: flaeche(157, [[150, -28], [118, -52], [104, -78], [66, -70], [48, -92], [6, -74], [-22, -96], [-58, -72], [-88, -88], [-114, -50], [-150, -28]], NACKEN), str: STR }],
  side: [{ r: 157, F: R157, kante: flaeche(157, [[148, -34], [128, -76, 60, -96], [-10, -108, -62, -92], [-104, -70, -148, -24]], NACKEN), str: [[-26, -100, 40, -122, 0], [-20, -114, 40, -138, 0], [-60, -90, -66, -118, 0], ...STR.slice(4)] }],
  buzz: [{ r: 154, F: kreis(154), sh: 18, kante: flaeche(154, [[142, -52], [110, -92, 0, -100], [-110, -92, -142, -52]], NACKEN), str: [] }],
  bowl: [{ r: 160, zu: 0, F: kreis(160), kante: flaeche(160, [[158, 4], [140, 6], [124, -46, 60, -52], [0, -60, -60, -52], [-124, -46, -140, 6], [-158, 4]], [[92, 6], [110, 22], [140, 38], [180, 42]]), str: [[0, -154, 0, -66, 3], [-26, -146, -24, -64, -4], [28, -146, 24, -64, 4], [55, -120, 56, -46, 4], [-55, -120, -56, -46, -4], [96, -130, 98, -10, 3], [-96, -130, -98, -10, -3], [130, -136, 130, 14, 3], [-130, -136, -130, 14, -3], [165, -140, 165, 20, 2], [-160, -140, -160, 20, -2]] }],
  messy: [{ r: 157, hart: 1, F: [[-126, 96], [-150, 60], [-148, 10], [-154, -18], [-172, -62], [-146, -72], [-156, -122], [-112, -118], [-104, -170], [-58, -146], [-26, -194], [8, -156], [58, -186], [68, -144], [118, -156], [116, -110], [162, -106], [146, -66], [170, -44], [152, -16], [148, 20], [148, 60], [126, 96]],
    S: [[-104, 108], [-120, 100], [-176, 82], [-148, 46], [-182, 8], [-152, -22], [-186, -70], [-146, -84], [-154, -138], [-104, -128], [-84, -184], [-46, -152], [-8, -196], [22, -156], [66, -188], [78, -140], [126, -150], [124, -104], [168, -92], [148, -58], [150, -30], [148, 40], [126, 90]],
    kante: flaeche(157, [[152, -16], [118, -56], [88, -40], [58, -82], [18, -50], [-14, -88], [-54, -48], [-82, -80], [-118, -40], [-152, -16]], [[82, 6], [88, 8], [92, -36], [104, -38], [112, 14], [118, 74], [126, 58], [134, 104], [144, 78], [156, 116], [168, 86], [180, 118]], { zack: 1 }), str: STR }],
  oldpart: [{ r: 160, sh: 22, B: dicht(sym([[-78, 138], [-138, 92], [-172, 44], [-181, -10], [-170, -56], [-143, -92], [-92, -148], [0, -170]]), 1), FF: dicht(sym([[-78, 138], [-140, 86], [-172, 48], [-182, -10], [-176, -54], [-150, -78], [-92, -148], [0, -170]]), 1), F: dicht(sym([[-78, 138], [-134, 84], [-153, 36], [-157, -10], [-154, -54], [-140, -96], [-86, -152], [0, -170]]), 1), S: dicht([[-70, 140], [-138, 96], [-172, 44], [-180, -14], [-166, -72], [-138, -118], [-84, -160], [0, -170], [76, -157], [128, -110], [152, -40], [154, 20], [134, 86], [88, 128], [70, 138]], 1), kante: flaeche(158, [[148, -36], [132, -84, 46, -112], [-10, -118, -80, -110], [-120, -92, -148, -36]], NACKEN), str: [[-40, -104, 26, -140, -5], [-24, -126, 26, -154, -4], [98, -120, 116, -50, 4], [-98, -120, -116, -50, -4], [150, -130, 150, 10, 3], [-150, -130, -150, 10, -3], [180, -130, 180, 40, 0], [124, 0, 128, 50, 2], [-124, 0, -128, 50, -2]] }],
  kranz: [{ ring: 1, r: 176, a: 96, oben: -70, unten: 52, sh: 20, tief: 34, welle: 9 }], // wie bald, aber mit lockigem Rand und Straehnen (Buergermeister Folge 13)
  bald: [{ ring: 1, r: 176, a: 84, oben: -76, unten: 44, sh: 18, tief: 26 }],
  bob: [{ zu: 1, r: 159, F: dicht(sym([[-60, 152], [-124, 146], [-160, 124], [-176, 40], [-161, -50], [-118, -108], [-62, -147], [0, -159]]), 1), S: dicht([[-40, 154], [-116, 152], [-168, 128], [-188, 40], [-172, -56], [-126, -114], [-64, -149], [0, -160], [66, -146], [122, -104], [154, -44], [146, 40], [140, 110], [110, 140], [50, 150]], 1), kante: flaeche(166, [[154, 60], [136, 62], [130, -30, 96, -66], [30, -40, -50, -54], [-110, -62, -126, -20], [-136, 62], [-154, 60]], [[73, 100], [80, 122], [110, 138], [180, 146]], { eng: 70 }), str: [[4, -152, 34, -76, 0], [-4, -152, -30, -68, 0], [92, -130, 94, 60, 4], [-92, -130, -94, 60, -4], [122, -130, 124, 90, 4], [-122, -130, -124, 90, -4], [152, -134, 152, 96, 3], [-152, -134, -152, 96, -3], [180, -136, 180, 60, 0]] }],
  long: [{ zu: 1, r: 159, F: dicht(sym([[-90, 262], [-152, 248], [-180, 180], [-182, 60], [-160, -56], [-118, -108], [-62, -147], [0, -160]]), 1), S: dicht([[-90, 264], [-152, 254], [-198, 190], [-196, 60], [-172, -56], [-126, -114], [-64, -149], [0, -160], [66, -146], [122, -104], [154, -44], [146, 40], [136, 130], [122, 214], [70, 260]], 1), kante: flaeche(166, [[158, 90], [134, 96], [126, -20, 74, -92], [36, -112, 10, -112], [-70, -92, -124, -10], [-134, 96], [-158, 90]], [[73, 150], [80, 196], [104, 238], [180, 254]], { eng: 70 }), str: [[8, -150, 50, -60, 6], [-8, -150, -50, -50, -6], [88, -120, 88, 120, 4], [-88, -120, -88, 120, -4], [120, -130, 118, 190, 4], [-120, -130, -118, 190, -4], [150, -134, 150, 200, 3], [-150, -134, -150, 200, -3], [180, -136, 180, 160, 0]] }],
  ponytail: [{ r: 158, F: kreis(158), kante: flaeche(158, [[152, -6], [130, -60, 70, -92], [20, -60, -60, -62], [-116, -56, -152, -6]], [[80, 10], [86, 12], [90, -36], [102, -40], [114, -4], [124, 52], [146, 78], [180, 84]]), str: [[-40, -92, 60, -120, 0], [-14, -90, 60, -100, 0], [92, -60, 130, -106, 0], [-92, -60, -130, -106, 0], [122, 10, 150, -90, 0], [-122, 10, -150, -90, 0], [160, 60, 172, -70, 0], [-160, 60, -172, -70, 0]] }],
  pigtails: [{ r: 158, F: kreis(158), kante: flaeche(158, [[152, -10], [120, -66, 60, -76], [30, -84, 4, -104], [-24, -84, -60, -76], [-120, -66, -152, -10]], [[80, 8], [86, 10], [90, -36], [102, -40], [114, -4], [124, 52], [146, 78], [180, 84]]), str: [[0, -154, 0, -108, 0], [24, -146, 30, -88, 6], [-24, -146, -30, -88, -6], [180, -140, 180, 74, 0], [150, 50, 112, -40, 0], [-150, 50, -112, -40, 0], [150, -110, 110, -80, 0], [-150, -110, -110, -80, 0]] }],
  bun: [{ r: 158, F: dicht(sym([[-88, 132], [-134, 82], [-160, 26], [-168, -28], [-146, -78], [-112, -112], [-60, -146], [0, -158]]), 1), S: dicht([[-88, 134], [-140, 86], [-164, 26], [-166, -32], [-150, -80], [-114, -116], [-60, -148], [0, -158], [60, -146], [112, -110], [146, -62], [156, -20], [156, 26], [134, 82], [88, 132]], 1), kante: flaeche(158, [[154, -4], [132, -60, 70, -92], [36, -108, 0, -110], [-70, -92, -132, -60], [-154, -4]], [[80, 24], [86, 26], [90, -34], [102, -40], [114, 0], [124, 56], [146, 80], [180, 88]]), str: [[0, -112, 0, -150, 0], [26, -100, 24, -146, 0], [-26, -100, -24, -146, 0], [64, -70, 70, -134, 0], [-64, -70, -70, -134, 0], [98, -46, 104, -130, 0], [-98, -46, -104, -130, 0], [130, 40, 126, -120, 0], [-130, 40, -126, -120, 0], [160, 70, 158, -120, 0], [-160, 70, -158, -120, 0]] }],
  wirbel: [{ r: 154, dunkel: -.28, sh: 16, F: kreis(154), kante: flaeche(154, [[138, -44], [110, -92, 0, -98], [-110, -92, -138, -44]], [[74, 4], [82, 6], [89, -34], [102, -38], [112, -4], [118, 40], [130, 72], [150, 92], [180, 98]]), str: [] },
    { r: 158, hart: 0, sh: 28, tuft: 1, F: null, kante: null, str: [[-30, -150, -20, -100, 0]] }],
};
// Schopf der Hauptfigur: Umriss vorn / Seite / hinten als Bezierpunkte (Wellen), Unterkante gezackt rund um den Kopf
const wellen = (p) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], h = b[2] || 0, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = dy / L, ny = -dx / L; for (let j = 0; j < 9; j++) { const t = j / 9, q = Math.pow(Math.sin(Math.PI * t), .72) * h; o.push([lerp(a[0], b[0], t) + nx * q, lerp(a[1], b[1], t) + ny * q]); } } o.push(p[p.length - 1].slice(0, 2)); return o; };
const TUFT = { F: [[-150, 30], [-154, -30, 6], [-132, -76, 4], [-104, -172, 46], [-22, -205, 34], [78, -206, 40], [150, -148, 34], [146, -72, 24], [154, -30, 4], [150, 30, 4]],
  S: [[-128, 82], [-158, 26, 14], [-168, -52, 24], [-136, -138, 28], [-66, -196, 30], [26, -216, 34], [112, -190, 34], [158, -122, 32], [140, -64, 10], [138, -20, 0]],
  B: [[-150, 40], [-156, -34, 14], [-150, -146, 34], [-80, -206, 40], [22, -205, 40], [112, -168, 34], [150, -104, 30], [156, -34, 24], [154, 0, 6], [150, 40, 4]] };
const wB = { F: wellen(TUFT.F), S: wellen(TUFT.S), B: wellen(TUFT.B) };
{ const k = [[-98, -30], [-80, -66], [-66, -48]]; const z = [[-62, -76], [-46, -92], [-34, -82], [-23, -72], [-12, -104], [-3, -88], [8, -98], [18, -70], [28, -98], [40, -88], [46, -62], [58, -94], [72, -60], [84, -66], [94, -44], [104, -66], [116, -14], [126, -40], [137, 22], [147, -8], [158, 44], [168, 14], [180, 54], [192, 14], [202, 44], [213, -8], [223, 22], [234, -40], [244, -14], [256, -66], [266, -44], [276, -66], [288, -52]];
  const o = []; for (let i = 0; i < z.length; i++) { const a = z[i], b = i + 1 < z.length ? z[i + 1] : [z[0][0] + 360, z[0][1]]; for (let j = 0; j < 7; j++) { const t = j / 7, down = b[1] > a[1]; const e = down ? t * t * .55 + t * .45 : 1 - ((1 - t) * (1 - t) * .55 + (1 - t) * .45); o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], e)]); } }
  const w = H2.wirbel[1]; w.kante = o; w.F = wB.F; w.S = wB.S; w.B = wB.B; w.str = [[-40, -158, -14, -106, 5], [-6, -178, 13, -98, 6], [40, -172, 40, -92, 6], [-28, -176, 0, -118, 5], [66, -146, 58, -92, 3], [-76, -150, -70, -90, -6], [88, -150, 86, -80, 6], [118, -150, 122, -50, 6], [-118, -150, -122, -50, -6], [152, -160, 146, -20, 8], [-152, -160, -150, -10, -8], [182, -150, 178, 10, 8]]; }
const LOCKEN = (() => { const v = [[-128, -66, 40], [-92, -112, 46], [-40, -134, 48], [18, -138, 48], [74, -120, 46], [118, -76, 42], [-66, -84, 34], [-14, -94, 34], [42, -92, 34], [90, -70, 30]].map(([x, y, r]) => [Math.asin(cl(x / Math.sqrt(Math.max(1, 152 * 152 - Math.min(y * y, 150 * 150))), -1, 1)) / D, y, r]);
  for (const [y, r, a, b, n, k] of [[-124, 46, 96, 264, 5, 0], [-72, 46, 92, 268, 7, 0], [-14, 44, 108, 252, 6, 0], [44, 42, 112, 248, 6, 0], [88, 34, 130, 230, 4, 0]]) for (let i = 0; i < n; i++) v.push([lerp(a, b, i / (n - 1)), y + (i % 2) * 8, r]); return v; })();

function haarteil(c, sp, h, w, fern) {
  const f0 = sp.hairC || '#3a2a20', f = h.dunkel ? shade(f0, h.dunkel) : f0, P = v => v; let F = h.F, S = h.S || h.F, B = h.B || (h.S ? undefined : h.F);
  if (h.ring) { // Haarkranz: Band um den Hinterkopf, in sichtbare Stuecke geteilt
    const n = 60, e = h.tief || 0, m = (h.oben + h.unten) / 2; let lauf = [], alle = []; for (let i = 0; i <= n; i++) { const l = lerp(h.a, 360 - h.a, i / n), q = Math.sin(st01(Math.min(l - h.a, 360 - h.a - l), 0, 34) * Math.PI / 2), L = l + w, z = Math.cos(L * D) * (fern ? -1 : 1), s = Math.sin(L * D); if (z < 0) { if (lauf.length) alle.push(lauf); lauf = []; continue; } const zi = h.r * (.9 + .1 * z) * lerp(.82, 1, q); lauf.push([s * zi, lerp(m, h.oben, q), lerp(m, h.unten + e * Math.sin(i / n * Math.PI) + (h.welle ? h.welle * Math.sin(i * 1.05) : 0), q), s, q]); } if (lauf.length) alle.push(lauf);
    for (const L of alle) { const x = L.map(p => p[0]); if (L.length < 3 || Math.max(...x) - Math.min(...x) < 24) continue; const E = L.length - 1, dn = j => L.filter((p, i) => (!(i % 4) && i < E - 1) || i === E).map(p => [p[0], p[j]]), am = (p, u) => Math.abs(p[3]) > .93 && p[4] > .8 ? [[p[0] * 1.07, lerp(p[1], p[2], u ? .75 : .25)], [p[0] * 1.07, lerp(p[1], p[2], u ? .25 : .75)]] : []; shape(c, smooth([...dn(1), ...am(L[E], 0), ...dn(2).reverse(), ...am(L[0], 1)]), f, { shW: h.sh || 18 }); if (h.welle) for (let i = 4; i < L.length - 3; i += 5) line(c, [[L[i][0], lerp(L[i][1], L[i][2], .42)], [L[i][0] * 1.01 + 3, lerp(L[i][1], L[i][2], .84)]], 5, shade(f, -.22)); } return; }
  if (fern && h.FF) { B = spiegel(F); F = h.FF; } const sil = morph(F, S, w, B), g = haarweg(h.kante, sil, w, fern, h.tuft || h.hart ? h.gl || (h.gl = glaetten(h.kante)) : null); if (!g) return; shape(c, poly(g), f, { shW: h.sh || 34 }); if (!fern) straehnen(c, h, sil, w, shade(f, -.35));
}
const ohrzu = h => h && h.some(x => x.zu);
function haareHinten(c, sp, w, t, W) { const n = sp.hair || 'none'; if (n === 'curly') return locken(c, sp, w, true); const h = H2[n]; if (h) for (const q of h) if (!q.tuft) haarteil(c, sp, q, w, true); haarExtra(c, sp, w, t, false, W); }
function haareVorn(c, sp, w, t, W) { const n = sp.hair || 'none'; if (n === 'curly') return locken(c, sp, w, false); const h = H2[n]; if (h) for (const q of h) haarteil(c, sp, q, w, false); haarExtra(c, sp, w, t, true, W); }
function locken(c, sp, w, fern) { const f = sp.hairC || '#3a2a20', b = LOCKEN.map(([l, y, r], i) => { const a = norm(l + w), q = Math.sqrt(Math.max(1, 156 * 156 - y * y)); return [Math.sin(a * D) * q, y - 4, r, Math.cos(a * D), i]; }).filter(p => fern ? p[3] < .12 : p[3] >= -.05); if (!b.length) return; b.sort((a, d) => a[3] - d[3]);
  shape(c, k => b.forEach(p => { k.moveTo(p[0] + p[2], p[1]); k.arc(p[0], p[1], p[2], 0, 7); }), f, { sh: false, lw: 15 }); c.fillStyle = col(f); b.forEach(p => { c.beginPath(); c.arc(p[0], p[1], p[2] - 1 + (!fern && Math.hypot(p[0], p[1]) < 95 ? 9 : 0), 0, 7); c.fill(); }); if (!fern) b.forEach(p => { if (p[3] < .1) return; c.beginPath(); c.arc(p[0], p[1] + 4, p[2] * .55, p[4], p[4] + 3.6); c.strokeStyle = col(shade(f, p[4] % 2 ? -.3 : .22)); c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); }); }
function haarExtra(c, sp, w, t, vorn, W) { // Dutt, Zoepfe, Iro, Locken oben: Teile mit eigener Tiefe
  const f = sp.hairC || '#3a2a20', sk = shade(f, -.35), s2 = Math.sin(W * D) ** 2, sg = sgn(W), s1 = Math.sin(W * D), wz = (t2, k) => Math.sin(t * t2) * k;
  switch (sp.hair) {
    case 'bun': { const z = -52 * Math.cos(W * D); if ((z > 0) !== vorn) return; const x = -52 * s1 + 0, y = -184 + Math.abs(s1) * 6; c.save(); c.translate(x, y); c.rotate(-s1 * .35); shape(c, ell(0, 0, 68, 58), f); for (const l of [[[-36, -10], [0, -34], [38, -6]], [[-30, 14], [4, -10], [30, 18]]]) line(c, l, 5, shade(f, -.3)); c.restore(); return; }
    case 'ponytail': { const u = Math.abs(W), lb = W >= 0 ? 140 + 62 * st01(u, 0, 38) - 16 * st01(u, 45, 90) - 8 * st01(u, 90, 180) : 140 + 34 * st01(u, 40, 90), L = norm(lb + w), z = Math.cos(L * D); if ((z > 0) !== vorn) return; const S = Math.sin(L * D), k = st01(Math.abs(S), .15, .8), d = sgn(S), bx = S * 146, by = -112 + (1 - k) * 34, q = wz(2.2, 10) * W0, n = [[-26, -10], [26, -10], [44, 56], [38, 160], [0, 226], [-38, 160], [-44, 56]], m = [[-26, -16], [40, -42], [118, 22], [126, 138], [88, 232], [66, 150], [22, 74]], P = (i, a = 0, b = 0) => [bx + d * (lerp(n[i][0], m[i][0], k) + a) + (i > 1 ? q * (i === 4 ? 1.4 : 1) : 0), by + lerp(n[i][1], m[i][1], k) + b];
      shape(c, smooth([0, 1, 2, 3, 4, 5, 6].map(i => P(i))), f); line(c, [[bx + d * lerp(4, 30, k), by - 6], [bx + d * lerp(16, 88, k) + q, by + 50], [bx + d * lerp(8, 94, k) + q, by + 152]], 5, sk); shape(c, ell(bx + d * 4 * k, by - (1 - k) * 4, lerp(28, 18, k), lerp(17, 27, k), d * .5 * k), sp.tieC || '#ff5d73', { lw: 7, shW: 10 }); return; }
    case 'pigtails': { for (const d of [-1, 1]) { const L = norm(d * 100 + w), z = Math.cos(L * D); if ((z > 0) !== vorn) continue; const S = Math.sin(L * D), q = wz(2.6, 8) * W0, x = S * 146, y = -68, o = S * 1.0, m = [[-22, -8], [30, -4], [66, 78], [46, 162], [8, 140], [-14, 70]], n = [[-40, -4], [40, -4], [48, 78], [16, 162], [-20, 158], [-48, 70]]; const k = Math.abs(S), sd = sgn(S); shape(c, smooth(m.map((p, i) => [x + sd * lerp(n[i][0], p[0], k), y + lerp(n[i][1], p[1], k) + (i > 1 && i < 5 ? q : 0)])), f); line(c, [[x, y + 24], [x + sd * lerp(0, 24, k), y + 80], [x + sd * lerp(0, 20, k), y + 126]], 5, sk); shape(c, ell(x + sd * 2, y + 2, 18, 21, sd * .4), sp.tieC || '#a56bff', { lw: 7, shW: 9 }); } return; }
    case 'mohawk': { if (!vorn) return; const F = [[-44, -136], [-58, -192], [-30, -176], [-22, -230], [6, -186], [30, -232], [34, -180], [62, -196], [46, -136], [0, -146]], S = [[-136, -62], [-196, -110], [-136, -130], [-138, -204], [-56, -172], [-12, -242], [34, -176], [104, -212], [92, -116], [0, -146]], B = [[-46, -60], [-58, -192], [-34, -180], [-30, -232], [-6, -186], [22, -230], [30, -176], [58, -192], [46, -60], [0, 20]]; shape(c, poly(morph(F, S, W, B, 9)), f, { shW: 18 }); return; }
    case 'tuft': { if (!vorn) return; c.save(); c.scale(Math.cos(W * D) < 0 ? -1 : 1, 1); R1.HAIR.tuft.front(c, sp, 0); c.restore(); return; }
    case 'bald': case 'kranz': { if (!vorn) return; line(c, [[-14, -150], [-2 - s1 * 14, -186], [22 - s1 * 30, -180]], 6, f); line(c, [[6, -152], [20 - s1 * 14, -178], [40 - s1 * 40, -166]], 6, f); return; }
  }
}
let W0 = 1; // Leerlauf-Staerke (ruhig: klein)

// ---------- Gesicht ----------
function bartschatten(c, g, sp, w) { // untere Gesichtshaelfte von Koteletten zu Koteletten als Stueck der Kugel; hinten laeuft die Kante mit dem Kiefer nach vorn, drei Lagen machen den Rand weich
  const R = 149.8, C = R1.intern.parse(sp.stubbleC || 'rgba(50,30,70,.17)'); let innen = null;
  for (let lage = 0; lage < 3; lage++) {
    const G = 84 - lage * 7, auf = lage * 7, yo = l => { const x = Math.abs(Math.sin(l * D)) * 150, a = Math.abs(l); return (x < 46 ? 39 + 13 * (x / 46) ** 2 : 52 - 28 * Math.pow((x - 46) / 104, .7)) + auf - 26 * st01(a, 58, G); };
    const grenze = y => G - 62 * Math.pow(cl((y - 6) / 144), 1.5), P = []; // so weit nach hinten reicht der Bart in dieser Hoehe
    const la = -90 - w, lb = 90 - w, pt = (l, y) => [Math.sin((l + w) * D) * Math.sqrt(Math.max(0, R * R - y * y)), y], seg = l => { const o = []; for (let i = 0; i <= 40; i++) o.push(lerp(l[0], l[1], i / 40)); return o; };
    const L = [Math.max(-G, la), Math.min(G, lb)]; if (L[1] - L[0] < 3) return innen;
    for (const l of seg(L)) P.push(pt(l, yo(l)));
    const rand = d => { const o = [], y0 = yo(d > 0 ? L[1] : L[0]); for (let i = 1; i <= 30; i++) { const y = lerp(y0, 149, Math.sin(i / 30 * Math.PI / 2)), gr = grenze(y); o.push(pt(d > 0 ? Math.min(gr, lb) : Math.max(-gr, la), y)); } return o; };
    P.push(...rand(1), ...rand(-1).reverse()); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = col(`rgba(${C[0]},${C[1]},${C[2]},${(C[3] * .4).toFixed(3)})`); c.fill(); innen = P;
  }
  c.save(); c.beginPath(); innen.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); g.fillStyle = col('rgba(40,20,60,.42)'); for (let i = 0; i < 70; i++) { const a = (i * 61) % 280 - 140, b = 44 + (i * 37) % 100; if (a * a + b * b < 140 * 140) g.fillRect(a, b, 4, 4); } c.restore(); }
function bart(c, f, w) { // Vollbart: sichtbares Kugelstueck von Ohr zu Ohr, am Kinn ueber den Kopf hinaus
  const R = 151, G = 84, la = Math.max(-G, -90 - w, -90 - w + (w > 180 ? 360 : 0)), lb = Math.min(G, 90 - w); if (lb - la < 8) return;
  const z = Math.cos(w * D), yo = l => { const a = Math.abs(l); return a < 20 ? 22 + 12 * st01(a, 0, 20) : 34 - 20 * st01(a, 40, G); }, pt = (l, y) => { const q = Math.sqrt(Math.max(0, R * R - y * y)); return [Math.sin((l + w) * D) * q, y]; };
  const n = 26, P = []; for (let i = 0; i <= n; i++) { const l = lerp(la, lb, i / n); P.push(pt(l, yo(l))); }
  const ende = l => { const o = []; if (90 - Math.abs(l + w) < 1.5) return [pt(l, yo(l))]; for (let i = 1; i <= 10; i++) o.push(pt(l * (1 - .12 * Math.sin(i / 10 * Math.PI)), lerp(yo(l), 112, i / 10))); return o; }, r = ende(lb), li = ende(la);
  const A = r[r.length - 1], B = li[li.length - 1], a0 = Math.atan2(A[1], A[0]) / D, a1 = Math.atan2(B[1], B[0]) / D, ra = Math.hypot(...A), rb = Math.hypot(...B), kinn = 90 - 48 * Math.sin(w * D), v = 40 * st01(z, -.9, -.1), U = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30, a = lerp(a0, a1, u), k = Math.exp(-(((a - kinn) / 52) ** 2)) * Math.pow(Math.sin(Math.PI * u), .5), q = lerp(lerp(ra, rb, u), R, Math.sin(Math.PI * u) ** .4) + v * k; U.push([Math.cos(a * D) * q, Math.sin(a * D) * q]); }
  shape(c, poly([...P, ...r, ...U, ...li.reverse()]), f, { shW: 30 });
}
function gesicht2(c, sp, st, t, w, wm) {
  const e = { ...(EMO[st.emo] || EMO.neutral), ...(st.faceO || {}) }, e2 = st.emo2 ? EMO[st.emo2] || EMO.neutral : null, k = e2 ? cl(st.emoK === undefined ? 1 : st.emoK) : 1;
  const br = [0, 1, 2].map(i => lerp((e2 ? e2.brow[i] : e.brow[i]) || 0, e.brow[i] || 0, k)), lid = lerp((e2 ? e2.lid : e.lid) || 0, e.lid || 0, k), typ = e2 && k < .5 ? e2.eyes : e.eyes, mt = e2 && k < .5 ? e2.mouth : e.mouth;
  const g = new Wickel(c, kugel(w)), gm = new Wickel(c, kugel(wm)), ey = 2 + st.pitch * 26, sp2 = 54, old = sp.old, es = sp.eyeS || (sp.kidEyes ? 1.12 : 1);
  if (e.red) { g.beginPath(); g.ellipse(0, 30, 120, 90, 0, 0, 7); g.fillStyle = col(`rgba(255,60,60,${.18 * e.red})`); g.fill(); }
  const bl = Math.max((e.blush || 0) * k, sp.blush || 0); if (bl) for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * sp2 * 1.42, ey + 42, 21, 13, 0, 0, 7); g.fillStyle = col(`rgba(255,110,150,${.42 * bl})`); g.fill(); }
  const seed = (sp.seed || 1) * 1.7, bt = (t + seed) % (3.1 + (sp.seed || 1) % 1.9), blink = st.freezeFace ? 0 : st.neu ? Math.max(st.zwinker || 0, st.lidschlag || 0) : Math.max(st.zwinker || 0, bt < .16 && !st.noblink ? Math.sin(bt / .16 * Math.PI) : 0);
  const lk = [cl(st.look[0] + Math.sin(w * D) * .35, -1.25, 1.25), st.look[1]], spiel = st.ruhig && !st.noidle && !st.leben ? Math.sin(t * .9 + seed) * .035 + Math.sin(t * 2.3 + seed * 2) * .02 : 0, sink = st.ruhig ? cl(st.look[1], 0, 1) * .22 : 0;
  const da = (x, w2 = w, gr = 82) => Math.abs(norm(Math.asin(cl(x / 150, -1, 1)) / D + w2)) < gr; // ist diese Stelle der Kugel zu sehen?
  for (const d of [-1, 1]) {
    if (!da(d * sp2, w, 80)) continue;
    eye(g, typ, d * sp2, ey, es, lk, { side: d, lash: sp.lash, iris: sp.iris, lidC: shade(sp.skin || '#f3c6a0', -.13), blink, lid: lid + spiel + sink, bags: Math.max(e.bags ? 1 : 0, sp.bags === true ? 1 : sp.bags || 0) }, t);
    const ex = d === 1 ? br[2] : 0, by = ey - 46 * es - br[0] - ex - (typ === 'wide' ? 12 : 0) + blink * 3 - spiel * 40, a = -br[1] * d;
    g.save(); g.translate(d * sp2, by); g.rotate(-a * D); line(g, [[-27, 3], [0, -5 - ex * .3], [27, 3]], sp.browW || 11, sp.browC || INK); g.restore();
  }
  const wr = sp.wrinkles || (old ? 1 : 0), WC = a => `rgba(90,30,60,${a})`;
  if (wr) { for (const d of [-1, 1]) { for (const [a, b] of [[4, -6], [13, 4], [22, 16]].slice(0, wr > .7 ? 3 : 2)) line(g, [[d * (sp2 + 41), ey + a], [d * (sp2 + 58), ey + b]], 4.5, WC(.5)); line(gm, [[d * 27, ey + 38], [d * 50, ey + 58], [d * 53, ey + 84]], 5, WC(.5)); } if (!sp.noForehead) for (let i = 0; i < (wr > .7 ? 3 : 2); i++) line(g, [[-46 + i * 5, ey - 86 - i * 13], [0, ey - 93 - i * 13 + (i % 2) * 5], [46 - i * 5, ey - 86 - i * 13]], 4.5, WC(.42)); }
  if (sp.stubble && !sp.beard) bartschatten(c, g, sp, w);
  if (sp.mole && da(sp.mole[0])) { g.beginPath(); g.arc(sp.mole[0], ey + sp.mole[1], 5.5, 0, 7); g.fillStyle = col('#5b2f2a'); g.fill(); }
  if (sp.plaster) { // sitzt auf dem Jochbein zum Ohr hin; im Profil saehe es neben dem Mund aus wie gebleckte Zaehne
    const px = sgn(sp.plaster[0]) * 97, py = ey + 31; if (da(px, w, 72)) { g.save(); g.translate(px, py); g.rotate(-.62 * sgn(-px)); shape(g, rr(-18, -7.5, 36, 15, 7), '#f0b98a', { lw: 3.2, sh: false, ink: '#a8683f' }); g.fillStyle = col('rgba(160,90,50,.4)'); g.fillRect(-6, -5, 12, 10); g.restore(); } }
  if (sp.scar && da(64)) { line(g, [[58, ey - 72], [74, ey - 42]], 5, WC(.55)); line(g, [[58, ey - 54], [74, ey - 60]], 4, WC(.55)); }
  const my = ey + 74 + st.pitch * 6;
  if (sp.lips && !st.neu && st.talk <= .06) { gm.beginPath(); gm.ellipse(0, my + 5, 19, 10, 0, 0, 7); gm.fillStyle = col(sp.lips); gm.fill(); }
  if (da(0, wm, 84)) { const q = Math.pow(Math.abs(Math.sin(w * D)), 2); gm.save(); gm.translate(0, my); gm.scale(1 + .55 * q, 1 + .2 * q); if (st.neu) { const l = wm * D; gm.m[2] += .42 * Math.sin(l) / Math.max(.5, Math.cos(l)) * gm.m[3]; MUND.mund(gm, st.mund, MUND.miene(e.mouth, e2 && e2.mouth, k), sp, t); } else mouth(gm, mt, 0, 0, st.talk, t); if (sp.mundteil) sp.mundteil(gm, mt, st.talk || 0, t); gm.restore(); }
  if (sp.freckles) for (const d of [-1, 1]) if (da(d * sp2 * 1.2, w, 76)) for (const [a, b] of [[0, 0], [11, 7], [-10, 8]]) { g.beginPath(); g.arc(d * sp2 * 1.2 + a, ey + 38 + b, 3, 0, 7); g.fillStyle = col('rgba(190,100,60,.7)'); g.fill(); }
  if (st.neu) { if (e.tears && !st.traene && !st.noidle) st.traene = FL.traenenstand(e.tears * .95, t, sp.seed || 1); st.traenenT = t; if (sp.farbstreifen) FL.gesichtsfarbe(g, sp.farbstreifen); FL.traenenGesicht(g, st, ey, es, da, typ); }
  if (e.tears && !st.neu) for (const d of [-1, 1]) { const ph = (t * 1.1 + (d > 0 ? .4 : 0)) % 1; c.globalAlpha = 1 - ph * .6; drop(g, d * sp2 * 1.15, ey + 30 + ph * 66, .85); c.globalAlpha = 1; }
  if (sp.koerper2) { const m = lerp((e2 ? e2.sweat : e.sweat) || 0, e.sweat || 0, k); if (m > .01) { const al = c.globalAlpha, ph = (t * .5) % 1; // laeuft die Schlaefe hinunter, kommt und geht weich; dreht sich der Kopf, wechselt er weich die Seite
    for (const d of [-1, 1]) { const a = m * st01(ph, 0, .2) * (1 - st01(ph, .74, .98)) * st01(-d * w, -9, 9); if (a > .01) { c.globalAlpha = al * a; drop(g, d * 106, -70 + 92 * ph * ph * (1.6 - .6 * ph), .55 + .5 * st01(ph, 0, .3)); } } c.globalAlpha = al; } }
  else if (e.sweat) { const ph = (t * .7) % 1; drop(g, -sgn(w) * 82, -66 + ph * 34, 1.1); }
  return { ey, my };
}
function nase(c, sp, st, w, ey) {
  const nt = sp.nose === undefined ? 'knopf' : sp.nose, ny = ey + 34, l = w * D, s = Math.sin(l), z = Math.cos(l), aus = nt === 'knopf' ? 4 : 2, nx = Math.sqrt(150 * 150 - ny * ny) * s + aus * s, nd = w < -4 ? -1 : 1, b = .62 + .38 * Math.abs(z);
  const [A, B, C] = R1.intern.parse(sp.skin || '#f3c6a0'), nc = `rgb(${Math.round(A * .97)},${Math.round(B * .84)},${Math.round(C * .80)})`;
  const N = { knopf: k => k.ellipse(nx, ny, 15, 12, 0, 0, 7), rund: k => k.ellipse(nx, ny, 24 * (.8 + .2 * b), 21, 0, 0, 7), breit: smooth([[-32, 4], [-15, -14], [0, -20], [15, -14], [32, 4], [14, 15], [0, 17], [-14, 15]].map(p => [nx + p[0] * b, ny + p[1]])), lang: smooth([[-11, -30], [5, -24], [25, 8], [17, 22], [-14, 16]].map(p => [nx + p[0] * nd, ny + p[1]])), haken: smooth([[-12, -34], [13, -30], [29, 2], [20, 26], [-14, 15]].map(p => [nx + p[0] * nd, ny + p[1]])) }[nt];
  if (!N || Math.abs(w) > 111) return; shape(c, N, sp.noseC || nc, { lw: 6.5, shW: 10 }); if (nt === 'rund' || nt === 'breit') { c.beginPath(); c.ellipse(nx + 6 * b, ny - 8, 6 * b, 4, -.5, 0, 7); c.fillStyle = col('rgba(255,255,255,.5)'); c.fill(); }
  if (sp.nasenPflaster) { // quer ueber dem Nasenruecken, biegt sich seitlich nach unten (Folge 12)
    const h = 13 * (.55 + .45 * Math.abs(z)), py = ny - 11, dx = nx - 3 * s, bw = 34 * (.5 + .5 * Math.abs(z)), F = [[-bw, 9], [-bw * .5, -4], [0, -9], [bw * .5, -4], [bw, 9], [bw * .94, 9 + h], [bw * .45, h - 2], [0, h - 7], [-bw * .45, h - 2], [-bw * .94, 9 + h]].map(q => [dx + q[0], py + q[1]]);
    shape(c, smooth(F), sp.nasenPflaster === true ? '#f6dcb4' : sp.nasenPflaster, { lw: 3.6, sh: false, ink: '#a8683f' }); c.fillStyle = col('rgba(190,130,80,.45)'); c.beginPath(); c.ellipse(dx, py - 1 + h * .1, bw * .3, h * .42, 0, 0, 7); c.fill();
    for (const q of [-.68, .68]) { c.beginPath(); c.arc(dx + q * bw, py + h * .5 + 5, 1.8, 0, 7); c.fillStyle = col('rgba(150,90,50,.7)'); c.fill(); } }
}
function ohr(c, sp, d, w, skin, oben, haar) { // oben: Ohr liegt auf dem Kopf (nahe Seite)
  const e = sp.ears === undefined ? 1 : sp.ears; if (!e) return; const L = norm(d * 97 + w), S = Math.sin(L * D), z = Math.cos(L * D); const rueck = Math.abs(w) > 100; if (oben !== z > 0) return; if (oben && haar !== undefined && haar !== (rueck && z < .42)) return;
  const sd = sgn(S), x = S * (150 + 4 * e), W = 27 * e * (1 + .06 * cl(z)), auf = st01(z, 0, .6), dreh = lerp(sd * .16, .16 * -sgn(w) * .6, auf);
  c.save(); if (oben && auf < 1 && !rueck) { c.beginPath(); c.rect(-400, -300, 800, 600); c.arc(-sd * auf * (150 - Math.abs(x) + W * 2.4 + 30), 0, 151, 0, Math.PI * 2, true); c.closePath(); c.clip('evenodd'); }
  shape(c, ell(x, 14, W, 37 * e, dreh), skin, { shW: 12, shC: 'rgba(120,30,70,.2)' }); const q = auf > .5 ? -sgn(w) : sd; line(c, [[x + q * W * .1, -6], [x + q * W * .55, 12], [x - q * W * .05, 28]], 5, 'rgba(90,30,60,.55)'); if (auf > .6) line(c, [[x - q * W * .3, 4], [x - q * W * .45, 14], [x - q * W * .25, 22]], 5, 'rgba(90,30,60,.4)');
  if (sp.earring) shape(c, ell(x + sd * 3, 14 + 40 * e, 8), '#ffd23e', { lw: 5, sh: false }); c.restore();
}
function brille(c, sp, w, ey, hinten) {
  const g = sp.glasses, r = 163, f = sp.glassC || '#e23b3b', ohrL = d => norm(d * 90 + w);
  const m = (x, y) => { const q = Math.asin(cl(x / r, -1, 1)) + w * D; return [Math.sin(q) * r, y, Math.cos(q) > -.22]; };
  if (!hinten) for (const d of [-1, 1]) { const L = ohrL(d), z = Math.cos(L * D), e = norm(d * 39 + w), ze = Math.cos(e * D); if (z < -.16 && Math.abs(e) > 88) continue; if (z < -.02 && ze < .1) continue; let ox = z > 0 ? Math.sin(L * D) * 150 : sgn(Math.sin(L * D)) * 146; const ax = Math.abs(e) < 90 ? Math.sin(e * D) * 163 : sgn(Math.sin(e * D)) * 150; if (Math.abs(w) > 92) { const sx = sgn(Math.sin(e * D)); ox += sx * 27 * (sp.ears === undefined ? 1 : sp.ears) * cl((Math.abs(w) - 92) / 10); if ((ax - ox) * sx < 5) continue; } line(c, [[ax, ey - 6], [ox, ey - 12]], 9, INK); }
  for (const d of [-1, 1]) { const mit = Math.asin(54 / r) / D * d + w, nah = Math.cos(norm(mit) * D) > .12; if (hinten === nah) continue;
    const k = new Wickel(c, m), p = g === 'round' ? ell(d * 54, ey, 46, 46) : g === 'sun' ? rr(d * 54 - 45, ey - 30, 90, 56, 20) : rr(d * 54 - 45, ey - 34, 90, 66, 16);
    
    k.beginPath(); p(k); k.fillStyle = col(g === 'sun' ? '#1d1838' : 'rgba(200,235,255,.22)'); k.fill(); k.lineJoin = 'round'; k.beginPath(); p(k); k.strokeStyle = col(INK); k.lineWidth = 8 + 9 * R1.Look.strich; k.stroke(); k.beginPath(); p(k); k.strokeStyle = col(f); k.lineWidth = 8; k.stroke(); if (g === 'sun') line(k, [[d * 54 - 16, ey - 14], [d * 54 + 6, ey - 14]], 6, 'rgba(255,255,255,.6)'); }
  if (!hinten && Math.cos(w * D) > -.1) line(new Wickel(c, m), [[-10, ey - 4], [0, ey - 12], [10, ey - 4]], 9, INK);
}

// ---------- Huete ----------
function krempe(c, w, l0, l1, ri, ra, y, f, o = {}) { const K = o.k || .16, a = [], b = []; for (let i = 0; i <= 16; i++) { const l = lerp(l0, l1, i / 16), q = (l + w) * D, m = Math.pow(Math.cos((i / 16 - .5) * Math.PI), .5), R = lerp(ri, ra, m), dr = (o.fall || 0) * m; a.push([Math.sin(q) * R, y + Math.cos(q) * R * K + dr + 7]); b.push([Math.sin(q) * ri, y + Math.cos(q) * ri * K - 7]); } shape(c, poly(a.concat(b.reverse())), f, { shW: 14 }); }
// Strickmuetze herunterziehen: sp.muetze 0 = normal (Form wie bisher) .. 1 = ueber Augen und Nase, Mund frei. sp.bommel = Radius (28), sp.bommelC = Farbe
function muetzeTief(c, sp, w, f) {
  const m = cl(sp.muetze || 0), s = Math.sin(w * D), hb = sp.bund || 24, y = a => lerp(lerp(-54, -8, m), lerp(-54, 33, m), st01(Math.cos((a - w) * D), -.75, .95)), R = a => 163 + 13 * m * Math.exp(-((norm(a - w) / 13) ** 2)), P = [], n = 36;
  for (let i = 0; i <= n; i++) { const a = -90 + 180 * i / n; P.push([Math.sin(a * D) * R(a), y(a), a]); }
  const yL = P[0][1], yR = P[n][1], o = -206 + 9 * m, kuppel = k => { k.moveTo(-158, yL); k.lineTo(-156 - 2 * m, Math.min(yL, -46)); k.bezierCurveTo(-160, o, 160, o, 156 + 2 * m, Math.min(yR, -46)); k.lineTo(158, yR); for (let i = n; i >= 0; i--) k.lineTo(P[i][0] * .965, P[i][1]); k.closePath(); };
  shape(c, kuppel, f);
  if (m > .02) { c.save(); c.beginPath(); kuppel(c); c.clip(); c.globalAlpha *= st01(m, .02, .5); for (const l of [-128, -84, -46, -16, 16, 46, 84, 128, 180]) { const a = norm(l + w); if (Math.abs(a) > 80) continue; const x = Math.sin(a * D), q = [[x * 60, -138], [x * 138, lerp(-120, y(a), .45)], [x * 158, y(a) - hb - 4]]; line(c, q, 6, shade(f, -.17)); } c.restore(); } // Zugfalten vom Bommel zum Bund
  const ob = P.map(p => [p[0], p[1] - hb]), un = P.map(p => [p[0], p[1] + hb]).reverse();
  shape(c, k => { const A = P[0], Z = P[n]; k.moveTo(...ob[4]); for (let i = 5; i <= n - 4; i++) k.lineTo(...ob[i]); k.quadraticCurveTo(Z[0] + 5, ob[n][1], Z[0] + 4, Z[1]); k.quadraticCurveTo(Z[0] + 5, Z[1] + hb, ...un[4]); for (let i = 5; i <= n - 4; i++) k.lineTo(...un[i]); k.quadraticCurveTo(A[0] - 5, A[1] + hb, A[0] - 4, A[1]); k.quadraticCurveTo(A[0] - 5, ob[0][1], ...ob[4]); k.closePath(); }, shade(f, .2), { shW: 16 });
  if (m > .02) { c.save(); c.globalAlpha *= st01(m, .02, .4); for (let l = -170; l < 180; l += 17) { const a = norm(l + w); if (Math.abs(a) > 76) continue; const x = Math.sin(a * D) * R(a), yy = y(a); line(c, [[x, yy - hb + 9], [x, yy + hb - 9]], 5, shade(f, -.1)); } if (Math.abs(w) < 78) { const x = s * 158, yy = y(w); line(c, [[x - 15, yy + 5], [x, yy + 15], [x + 15, yy + 5]], 6, shade(f, -.34)); } c.restore(); } // Rippen, Nasenbeule
  const b = sp.bommel || 28; shape(c, ell(s * 13 * m, -184 - (b - 28) * .6 + 9 * m, b, b * (1 - .06 * m)), sp.bommelC || '#ffffff', { shW: b * .5 });
}
// Gehoerschutz (dick, Baustelle) am Kopf (Radius 150): sp.gehoer = true | { c: Kapsel, c2: Deckel, band }. vorn = false: Teile hinter dem Kopf; vorn = null: alles (Einzelrequisite)
function gehoer(c, g, w, vorn) {
  const f = g.c || '#ff7a1f', f2 = g.c2 || '#d8322f', fb = g.band || '#3b3f66', s = Math.sin(w * D), z = Math.cos(w * D), a = Math.abs(s), RB = 180, liegt = d => -d * s > -.13; // zugewandt oder Vorderansicht
  const buegel = d => { const P = (g0, g1) => { const p = []; for (let i = 0; i <= 18; i++) { const u = lerp(g0, g1, i / 18) * D, l = d * Math.sin(u) * RB; p.push([l * z - 8 * s, -Math.cos(u) * RB * 1.01 + 4]); } return p; }, b = lerp(17, 34, a), p = P(-1, 84), q = P(-1, 42); const st = R1.Look.strich; linie(c, p, b / st + 17); linie(c, p, b, fb); linie(c, q, (b + 8) / st + 17); linie(c, q, b + 8, f); linie(c, q.map(v => [v[0] + 3 * a, v[1] - 3]), b * .26, 'rgba(255,255,255,.35)'); };
  const kapsel = d => { const lage = (l0, l1, rv, ry, k, sw) => { const x0 = d * l0 * z - 14 * s, x1 = d * l1 * z - 14 * s, A = Math.min(x0, x1), B = Math.max(x0, x1), q = Math.max(rv * a, 11); shape(c, k2 => { k2.moveTo(A, 14 - ry); k2.lineTo(B, 14 - ry); k2.ellipse(B, 14, q, ry, 0, -Math.PI / 2, Math.PI / 2); k2.lineTo(A, 14 + ry); k2.ellipse(A, 14, q, ry, 0, Math.PI / 2, Math.PI * 1.5); k2.closePath(); }, k, { shW: sw }); };
    const L = [() => lage(140, 154, 50, 58, '#2b2a4a', 12), () => lage(160, 188, 57, 68, f, 26), () => lage(196, 200, 36, 44, f2, 14)]; if (-d * s < -.02) L.reverse(); L.forEach(q => q()); };
  if (vorn === null) { const n = s >= 0 ? -1 : 1; for (const d of [-n, n]) { buegel(d); kapsel(d); } return; }
  const da = [-1, 1].filter(d => liegt(d) === vorn); if (!da.length) return; for (const d of da) buegel(d); for (const d of da) kapsel(d);
}
function hut2(c, sp, w, vorn) {
  const f = sp.hatC || '#e8453c', z = Math.cos(w * D), s = Math.sin(w * D), g = r => new Wickel(c, kugel(w, r)), schirm = (h, ...a) => { if ((z > -.05) === h) krempe(c, w, ...a); };
  if (sp.hat === 'hut') { require('./props4').hutKopf(c, sp, w, vorn); return; }
  if (!vorn) { if (sp.hat === 'cap') schirm(false, -60, 60, 120, 226, -80, shade(f, -.15), { fall: 8 }); if (sp.hat === 'police') schirm(false, -58, 58, 120, 200, -80, '#1c1c3a', { fall: 18 }); if (sp.hat === 'flat') schirm(false, -54, 54, 120, 214, -80, shade(f, -.18), { fall: 8 }); return; }
  switch (sp.hat) {
    case 'cap': schirm(true, -60, 60, 120, 226, -80, shade(f, -.15), { fall: 8 }); shape(c, k => { k.moveTo(-157, -52); k.bezierCurveTo(-153, -194, 153, -194, 157, -52); k.quadraticCurveTo(0, -56 - z * 22, -157, -52); k.closePath(); }, f); for (const l of [-60, 0, 60, 120, 180, -120]) { const q = norm(l + w); if (Math.abs(q) < 80) { const x = Math.sin(q * D); line(c, [[0, -157], [x * 112, -140], [x * 152, -58]], 4, shade(f, -.2)); } } shape(c, ell(0, -158, 13, 8), f, { lw: 6, sh: false }); break;
    case 'police': schirm(true, -58, 58, 120, 200, -80, '#1c1c3a', { fall: 18 }); shape(c, k => { k.moveTo(-138, -74); k.lineTo(-172, -140); k.bezierCurveTo(-120, -206, 120, -206, 172, -140); k.lineTo(138, -74); k.closePath(); }, f); shape(c, rr(-144, -100, 288, 38, 8), '#1c1c3a', { shW: 12 }); if (z > .05) shape(c, ell(s * 150, -124, 17 * (.35 + .65 * z), 20), '#ffd23e', { lw: 6, shW: 8 }); break;
    case 'flat': schirm(true, -54, 54, 120, 214, -80, shade(f, -.18), { fall: 8 }); shape(c, smooth(morph([[-160, -58], [-150, -130], [-60, -176], [60, -172], [150, -120], [168, -62], [60, -68], [-60, -68]], [[-168, -46], [-166, -118], [-70, -176], [56, -168], [146, -112], [166, -72], [60, -66], [-60, -56]], w, null, 6)), f); break;
    case 'helmet': R1.intern.hat(c, { ...sp, hat: 'helmet2' }, 0, 0); shape(c, k => { k.moveTo(-158, -30); k.bezierCurveTo(-172, -218, 172, -218, 158, -30); k.closePath(); }, f); if (z > .02) { c.save(); c.beginPath(); c.moveTo(-158, -30); c.bezierCurveTo(-172, -218, 172, -218, 158, -30); c.closePath(); c.clip(); shape(g(178), rr(-18, -172, 36, 140, 14), shade(f, .35), { lw: 6, shW: 12 }); c.restore(); } shape(c, rr(-172, -50, 344, 28, 14), shade(f, -.12), { shW: 12 }); break;
    case 'fire': shape(c, k => { k.moveTo(-150, -44); k.bezierCurveTo(-158, -216, 158, -216, 150, -44); k.closePath(); }, f); shape(c, smooth([[-186 - s * 20, -30], [0, -70], [186 - s * 20, -30], [150, -8], [0, -36], [-150, -8]]), shade(f, -.12), { shW: 16 }); if (z > .1) shape(g(172), poly([[-24, -132], [0, -146], [24, -132], [18, -90], [0, -76], [-18, -90]]), '#ffd23e', { lw: 6, shW: 10 }); break;
    case 'nurse': c.save(); c.translate(s * 46, 0); c.scale(.55 + .45 * Math.abs(z), 1); shape(c, poly([[-86, -120], [-108, -196], [108, -196], [86, -120], [0, -138]]), '#ffffff', { shW: 18 }); if (z > .1) { c.translate(s * 40, 0); c.fillStyle = col('#ff4d5e'); c.fillRect(-7, -186, 14, 40); c.fillRect(-20, -173, 40, 14); } c.restore(); break;
    case 'mask': { shape(c, ell(0, 0, 153), f, { sh: false }); const q = g(153); if (z > -.4) { for (const p of [k => k.ellipse(0, -4, 118, 50, 0, 0, 7), k => k.ellipse(0, 66, 40, 24, 0, 0, 7)]) { q.save(); q.beginPath(); p(q); q.clip(); shape(c, ell(0, 0, 153), sp.skin || '#f3c6a0', { sh: false, lw: 0 }); sp._ges && sp._ges(); q.restore(); q.beginPath(); p(q); q.strokeStyle = col(INK); q.lineWidth = 9 * R1.Look.strich; q.stroke(); } c.beginPath(); c.arc(0, 0, 153, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 9 * R1.Look.strich; c.stroke(); } shape(c, ell(0, -166, 26), f, { shW: 12 }); break; }
    case 'zug': { // Strickmuetze zum Runterziehen: sp.runter 0..1 (0 = Stirn, 1 = ueber Augen und Nase)
      const u = sp.runter || 0, y = -50 + u * 112, b = u * 6, hw = v => Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, v) / 176, 2))) * 160, B = hw(y) + 3; shape(c, k => { k.moveTo(-B, y); k.bezierCurveTo(-166, -60, -150, -196 + b, 0, -198 + b); k.bezierCurveTo(150, -196 + b, 166, -60, B, y); k.quadraticCurveTo(0, y + 26 * (.4 + u), -B, y); k.closePath(); }, f);
      for (const l of [-120, -60, 0, 60, 120, 180]) { const q = Math.sin((l + w) * D), v = Math.cos((l + w) * D); if (v > .05) line(c, [[q * 60, -186 + b], [q * 136, -110 + u * 20], [q * (B - 6), y - 34]], 5, shade(f, -.16)); }
      shape(c, k => { k.moveTo(-B - 6, y - 46); k.quadraticCurveTo(0, y - 24 + u * 10, B + 6, y - 46); k.lineTo(B + 3, y + 4); k.quadraticCurveTo(0, y + 32 + u * 8, -B - 3, y + 4); k.closePath(); }, shade(f, .22), { shW: 14 });
      shape(c, ell(0, -206 + b, 36, 34), '#fff3c4', { shW: 14 }); break; }
    case 'melone': shape(c, k => { k.moveTo(-118, -84); k.bezierCurveTo(-124, -236, 124, -236, 118, -84); k.quadraticCurveTo(0, -62, -118, -84); k.closePath(); }, f); line(c, [[-117, -100], [0, -80], [117, -100]], 22, '#ffb03a'); shape(c, smooth([[-196, -92], [-150, -72], [0, -56], [150, -72], [196, -92], [150, -58], [0, -36], [-150, -58]]), f, { shW: 10 }); break;
    case 'nachtm': shape(c, k => { k.moveTo(-154, -58); k.bezierCurveTo(-150, -190, -20, -236, 90, -196); k.bezierCurveTo(170, -160, 200, -90, 196, -10); k.bezierCurveTo(180, -70, 160, -90, 150, -58); k.quadraticCurveTo(0, -40, -154, -58); k.closePath(); }, f); shape(c, rr(-160, -84, 320, 44, 18), '#ffffff', { shW: 14 }); shape(c, ell(196, 6, 24), '#ffffff', { shW: 10 }); break;
    case undefined: break;
    case 'beanie': if (sp.muetze > .001 || sp.bommel) { muetzeTief(c, sp, w, f); break; } // sonst die bisherige Muetze
    default: R1.intern.hat(c, sp, 0, 0);
  }
}

// ---------- Kopf (um 0,0 mit Radius 150); W = echter Winkel in Grad ----------
function kopf2(c, sp, st, t, W) {
  const w = gesicht(W), wm = W * .72 - 12 * Math.sin(W * D) * (Math.abs(W) > 90 ? 1 : .55) + (Math.abs(W) > 90 ? (W - sgn(W) * 90) * .36 : 0), skin = sp.skin || '#f3c6a0', H = H2[sp.hair], zu = ohrzu(H), z = Math.cos(w * D);
  if (sp.headS) c.scale(sp.headS[0], sp.headS[1]);
  const ey = 2 + st.pitch * 26, dn = st.pitch * 8;
  if (sp.gehoer) gehoer(c, sp.gehoer, w, false);
  if (sp.hat) hut2(c, sp, w, false);
  const teil = sp.kopfteil ? vorn => { c.save(); sp.kopfteil(c, vorn, { w, wm, W, t, st, sp, ey, z, s: Math.sin(w * D), g: (r = 150, q = w) => new Wickel(c, kugel(q, r)) }); c.restore(); } : null; if (teil) teil(false); // eigene Kopfteile (Brille, Schal, Handtuch): hinter und vor dem Kopf
  c.save(); c.translate(0, dn * .4); if (st.schwH) c.transform(1, 0, cl(st.schwH * -.011, -.2, .2), 1, 0, 0); haareHinten(c, sp, w, t, W); c.restore();
  for (const d of [-1, 1]) ohr(c, sp, d, w, skin, false);
  if (Math.abs(w) > 92) nase(c, sp, st, w, ey);
  if (sp.glasses) brille(c, sp, w, ey, true);
  const BC = sp.stacheC || sp.hairC, sx = Math.sin(w * D);
  shape(c, ell(0, 0, 150), skin, { shW: 54, shC: 'rgba(130,40,80,.17)', hi: false });
  const rand = () => { c.beginPath(); c.arc(0, 0, 150, 0, 7); c.strokeStyle = col(INK); c.lineWidth = LW * R1.Look.strich; c.stroke(); };
  if (sp.beard) { rand(); bart(c, BC, w); }
  c.save(); c.beginPath(); c.arc(0, 0, 150, 0, 7); c.clip(); if (Math.abs(w) < 128) gesicht2(c, sp, st, t, w, wm); c.restore(); if (!sp.beard) rand();
  if (sp.stache && Math.abs(w) < 112) { const k = new Wickel(c, kugel(wm * 1.04, 158)); stache(k, sp, 0, ey + 74 + st.pitch * 6 - 20); }
  c.save(); c.translate(0, dn * .4);
  if (zu) for (const d of [-1, 1]) ohr(c, sp, d, w, skin, true);
  else for (const d of [-1, 1]) ohr(c, sp, d, w, skin, true, true);
  if (st.schwH) c.transform(1, 0, cl(st.schwH * -.004, -.06, .06), 1, 0, 0); haareVorn(c, sp, w, t, W); c.restore();
  if (!zu) for (const d of [-1, 1]) ohr(c, sp, d, w, skin, true, false);
  if (Math.abs(w) <= 92) nase(c, sp, st, w, ey);
  if (sp.glasses) brille(c, sp, w, ey, false);
  if (st.neu && st.traene) FL.traenenFall(c, st, kugel(w), (st.kopfHoch || 900) / 1);
  if (sp.hat) hut2(c, sp.hat === 'mask' ? { ...sp, _ges: () => gesicht2(c, sp, st, t, w, wm) } : sp, w, true);
  if (teil) teil(true);
  if (sp.gehoer) gehoer(c, sp.gehoer, w, true);
  if (sp.headset) { line(c, [[-150 * z, 0], [0, -330], [150 * z, 0]], 16, INK); for (const d of [-1, 1]) if (Math.cos(norm(d * 92 + w) * D) > -.2) shape(c, rr(Math.sin(norm(d * 92 + w) * D) * 152 - lerp(34, 20, Math.abs(z)), -36, lerp(68, 40, Math.abs(z)), 74, 16), sp.headset, { shW: 12 }); }
}

// ---------- Rumpf ----------
function rumpf(c, sp, B, st, t, w, S) { // Ursprung Huefte; S = Sitzinfo
  const W = B.tw / 2, h = B.th, f = sp.top || '#ff8a1f', o = sp.outfit || 'tshirt', s = Math.sin(w * D), z = Math.cos(w * D), a = Math.abs(s), sg = sgn(s), be = sp.belly || 0, bw = W * (o === 'dress' || o === 'coat' ? 1.02 : .94), hinten = z < -.05;
  const q = (v, p) => lerp(v, v * p, a * a), bauch = s * W * (.05 + be * 1.3) , brust = s * W * .06;
  const nk = q(W * .42, .92), sc = q(W * 1.02, .76), mi = q(W * (1.02 + be), .82), un = q(bw, .84);
  const koerper = k => { k.moveTo(-nk, -h - 4); k.quadraticCurveTo(-sc * .96, -h + 2, -sc, -h * .74); k.bezierCurveTo(-mi + bauch, -h * .4, -un * (1 + be) + bauch, -h * .2, -un, 10); k.quadraticCurveTo(0, 22, un, 10); k.bezierCurveTo(un * (1 + be) + bauch, -h * .2, mi + bauch, -h * .4, sc + brust, -h * .74); k.quadraticCurveTo(sc * .96 + brust, -h + 2, nk, -h - 4); k.closePath(); };
  const vor = new Wickel(c, zylinder(w, W * 1.0, W * .8)), rueck = new Wickel(c, zylinder(norm(w + 180), W * 1.0, W * .8)), kragen = new Wickel(c, zylinder(w, W * 1.02, W * .85));
  const kap = (dreh) => { const F = [[-W * .74, -h - 6], [0, -h - 34], [W * .74, -h - 6], [W * .4, -h + 66], [0, -h + 84], [-W * .4, -h + 66]], Se = [[-W * 1.0, -h + 22], [-W * .7, -h - 40], [W * .1, -h - 30], [W * .02, -h + 34], [-W * .36, -h + 78], [-W * .8, -h + 74]], V = [[-W * .86, -h + 6], [-W * .5, -h - 34], [W * .5, -h - 34], [W * .86, -h + 6], [W * .3, -h + 40], [-W * .3, -h + 40]]; const u = Math.abs(w), Sx = s < 0 ? [2, 1, 0, 5, 4, 3].map(i => [-Se[i][0], Se[i][1]]) : Se; const l = u <= 90 ? V.map((p, i) => [0, 1].map(j => lerp(p[j], Sx[i][j], st01(u, 0, 90)))) : F.map((p, i) => [0, 1].map(j => lerp(Sx[i][j], p[j], st01(u, 90, 180)))); shape(c, smooth(l), f, { shW: 24 }); };
  if (o === 'hoodie' && Math.abs(w) < 62) kap();
  if (o === 'dress' || o === 'skirt') {
    const l = o === 'dress' ? B.leg * .52 : B.leg * .4, sway = (Math.sin(t * 2.4 + (sp.seed || 1)) * 5 * W0 + (st.legsw || 0) * 10 - (st.schwH || 0) * 1.6), b = q(bw, .84), rf = o === 'dress' ? f : (sp.skirt || '#3554c9');
    if (S) { const kx = (S.L[0] + S.R[0]) / 2, ky = Math.min(S.L[1], S.R[1]), br = Math.abs(S.L[0] - S.R[0]) / 2 + B.lw * .72, r = B.lw * .62; shape(c, smooth([[-b * .92, -h * .22], [b * .92, -h * .22], [Math.max(b * 1.02, kx + br), ky - r * .7], [Math.max(b * .6, kx + br + 6), ky + r * 1.5 + l * .1], [Math.min(-b * .6, kx - br - 6), ky + r * 1.5 + l * .1], [Math.min(-b * 1.02, kx - br), ky - r * .7]]), rf); }
    else shape(c, k => { k.moveTo(-b * .9, -h * .25); k.quadraticCurveTo(-b * 1.2, l * .4, -b * 1.55 + sway, l); k.quadraticCurveTo(sway, l + 20, b * 1.55 + sway, l); k.quadraticCurveTo(b * 1.2, l * .4, b * .9, -h * .25); k.closePath(); }, rf);
  }
  if (o === 'coat' && !S) shape(c, k => { const b = q(bw, .8); k.moveTo(-b, -h * .3); k.lineTo(-b * 1.16, B.leg * .55); k.quadraticCurveTo(0, B.leg * .62, b * 1.16, B.leg * .55); k.lineTo(b, -h * .3); k.closePath(); }, f);
  shape(c, koerper, f);
  if (sp.halb) { // zweifarbig: [Farbe Bild-links von vorn (Seite L), Farbe Bild-rechts (Seite R)]; Naht vorn und hinten in der Koerpermitte, dreht mit
    const F = z >= 0 ? sp.halb : [sp.halb[1], sp.halb[0]], xn = z >= 0 ? W * .8 * s : -W * .8 * s; for (const i of [0, 1]) { c.save(); c.beginPath(); c.rect(i ? xn : -W * 3, -h * 2, W * 3 + (i ? 0 : xn), h * 3); c.clip(); shape(c, koerper, F[i]); c.restore(); } if (Math.abs(z) > .12) { c.save(); c.beginPath(); koerper(c); c.clip(); line(c, [[xn, -h * 1.2], [xn, 40]], 6); c.restore(); } }
  c.save(); c.beginPath(); koerper(c); c.clip();
  if (sp.pattern === 'stripes') for (let i = 0; i < 6; i++) { c.fillStyle = col(sp.top2 || '#fff'); c.fillRect(-W * 1.6, -h * .86 + i * h * .19, W * 3.2, h * .085); }
  if (sp.pattern === 'band') { c.fillStyle = col(sp.top2 || '#fff'); c.fillRect(-W * 1.6, -h * .52, W * 3.2, h * .2); }
  if (sp.pattern === 'reflect') for (const k of [.2, .42]) { c.fillStyle = col('#e9f0b8'); c.fillRect(-W * 1.6, -h * k, W * 3.2, 18); }
  if (sp.pattern === 'plaid') { for (const k of [vor, rueck]) for (let i = -2; i < 3; i++) { k.fillStyle = col('rgba(255,255,255,.22)'); k.fillRect(i * W * .4 - 3, -h * 1.1, 8, h * 1.3); k.fillStyle = col('rgba(30,10,60,.2)'); k.fillRect(i * W * .4 + 10, -h * 1.1, 14, h * 1.3); } for (let i = 0; i < 6; i++) { c.fillStyle = col('rgba(255,255,255,.22)'); c.fillRect(-W * 1.6, -h + i * h * .2, W * 3.2, 7); c.fillStyle = col('rgba(30,10,60,.2)'); c.fillRect(-W * 1.6, -h + i * h * .2 + 12, W * 3.2, 12); } }
  if (sp.pattern === 'dots') for (const k of [vor, rueck]) for (let i = 0; i < 28; i++) { const x = ((i * 47) % 100 / 100 - .5) * W * 2.2; if (Math.abs(x) > W * .95) continue; k.beginPath(); k.arc(x, -h + (i * 31 % 100) / 100 * h * 1.1, 7, 0, 7); k.fillStyle = col(sp.top2 || '#fff'); k.fill(); }
  // Vorderseite, auf den Rumpf gewickelt
  const dk = sp.halb ? '#ffffff' : shade(f, -.35), v = vor;
  if (sp.ruecken && z < -.1) { rueck.save(); rueck.translate(0, -h * .5); sp.ruecken(rueck, { shape, line, col, ell, rr, poly }); rueck.restore(); } // wie badge, auf dem Ruecken
  if (z > -.72) {
    if (o === 'hoodie') line(v, [[-W * .5, -h * .1], [-W * .42, -h * .42], [W * .42, -h * .42], [W * .5, -h * .1]], 6, shade(f, -.3));
    else if (['shirt', 'coat', 'uniform', 'cardigan'].includes(o)) {
      if (o === 'cardigan') shape(v, poly([[-W * .3, -h - 2], [W * .3, -h - 2], [7, -h * .42], [-7, -h * .42]]), sp.top2 || '#ffffff', { lw: 6, shW: 12 });
      line(v, [[0, o === 'cardigan' ? -h * .42 : -h + 24], [0, 10]], 6, dk); for (let i = 0; i < 4; i++) { v.beginPath(); v.arc(13, -h * .72 + i * h * .2, 5.5, 0, 7); v.fillStyle = col(sp.btn || (o === 'uniform' ? '#ffd23e' : '#ffffff')); v.fill(); }
      if (o === 'uniform') { shape(v, poly([[W * .42, -h * .72], [W * .7, -h * .72], [W * .66, -h * .56], [W * .56, -h * .5], [W * .46, -h * .56]]), '#ffd23e', { lw: 5, sh: false }); }
      if (o === 'cardigan') for (const d of [-1, 1]) line(v, [[d * W * .34, -h * .14], [d * W * .72, -h * .14]], 5, dk);
    } else if (o === 'suit') { shape(v, poly([[-W * .34, -h], [W * .34, -h], [0, -h * .4]]), '#ffffff', { lw: 6, shW: 10 }); shape(v, poly([[-11, -h + 14], [11, -h + 14], [15, -h * .55], [0, -h * .44], [-15, -h * .55]]), sp.tie || '#e23b3b', { lw: 6, shW: 8 }); for (const d of [-1, 1]) line(v, [[d * W * .36, -h], [d * W * .5, -h * .7], [0, -h * .38]], 7); line(v, [[0, -h * .38], [0, 10]], 6); }
    else if (o === 'track') { line(v, [[0, -h + 10], [0, 10]], 7, '#ffffff'); }
    else if (o === 'scarfcoat') line(v, [[0, -h * .6], [0, 10]], 6, dk);
    if (sp.badge) { v.save(); v.translate(0, -h * .46); sp.badge(v, { shape, line, col, ell, rr, poly }); v.restore(); }
  }
  if (o === 'uniform') { c.fillStyle = col('#1c1c3a'); c.fillRect(-W * 1.4, -10, W * 2.8, 18); }
  if (o === 'overall') { const oc = sp.over || '#3b6fd6'; shape(c, k => { k.moveTo(-W * 1.5, -h * .3); k.lineTo(W * 1.5, -h * .3); k.lineTo(W * 1.5, 40); k.lineTo(-W * 1.5, 40); k.closePath(); }, oc, { shW: 22, lw: 7 });
    for (const [k, y] of [[vor, .7], [rueck, .5]]) { shape(k, poly([[-W * .5, -h * y], [W * .5, -h * y], [W * .72, -h * .26], [-W * .72, -h * .26]]), oc, { sh: false, lw: 7 }); k.fillStyle = col(oc); k.fillRect(-W * .7, -h * .32, W * 1.4, h * .1); for (const d of [-1, 1]) { line(k, [[d * W * .44, -h * y], [d * W * .5, -h]], 17); line(k, [[d * W * .44, -h * y], [d * W * .5, -h]], 8, oc); if (k === vor) { k.beginPath(); k.arc(d * W * .4, -h * .64, 7, 0, 7); k.fillStyle = col('#ffd23e'); k.fill(); } } } }
  c.restore(); c.beginPath(); koerper(c); c.lineJoin = 'round'; c.strokeStyle = col(INK); c.lineWidth = LW * R1.Look.strich; c.stroke();
  const innen = m => { c.save(); c.beginPath(); koerper(c); c.clip(); m(); c.restore(); c.beginPath(); koerper(c); c.lineJoin = 'round'; c.strokeStyle = col(INK); c.lineWidth = LW * R1.Look.strich; c.stroke(); }; // Kragen/Pfeife: im Profil nicht ueber die Kante
  // Teile, die ueberstehen duerfen
  if (z > -.35) {
    const k = kragen;
    if (o === 'hoodie') { shape(k, smooth([[-W * .74, -h + 8], [-W * .5, -h - 26], [W * .5, -h - 26], [W * .74, -h + 8], [W * .12, -h + 48], [-W * .12, -h + 48]]), f, { shW: 24 }); const sw = Math.sin(t * 2.6) * 4 * W0; if (z > -.2) for (const d of [-1, 1]) { const p = [[d * 22, -h + 30], [d * 30 + sw, -h + 66], [d * 25 + sw * 1.6, -h + 96]]; line(k, p, 13); line(k, p, 6, sp.cord || '#fff4d6'); } }
    else if (['shirt', 'coat', 'uniform'].includes(o)) { const kr = () => { for (const d of [-1, 1]) shape(k, poly([[0, -h + 26], [d * W * .5, -h - 14], [d * W * .62, -h + 20], [d * W * .2, -h + 44]]), sp.collar || shade(f, .25), { lw: 6, shW: 10 }); }; if (Math.abs(w) > 25) innen(kr); else kr(); }
    else if (o === 'apron') { const ac = sp.apron || '#ffffff'; for (const d of [-1, 1]) line(k, [[d * W * .46, -h * .82], [d * W * .36, -h]], 8, ac); shape(k, q2 => { q2.moveTo(-W * .5, -h * .82); q2.lineTo(W * .5, -h * .82); q2.lineTo(W * .9, -h * .4); q2.lineTo(W * .9, 34); q2.quadraticCurveTo(0, 54, -W * .9, 34); q2.lineTo(-W * .9, -h * .4); q2.closePath(); }, ac, { shW: 20 }); if (sp.schuerze) { k.save(); k.translate(0, -h * .5); sp.schuerze(k, { shape, line, col, ell, rr, poly }); k.restore(); } else line(k, [[-W * .36, -h * .34], [-W * .3, -h * .1], [W * .3, -h * .1], [W * .36, -h * .34], [-W * .36, -h * .34]], 5, 'rgba(42,20,104,.5)'); }
    else if (o === 'track') { if (sp.whistle && z > .4) innen(() => { line(k, [[-W * .36, -h + 6], [0, -h * .5], [W * .36, -h + 6]], 5, '#e23b3b'); shape(k, ell(0, -h * .72, 11), '#d9dee8', { lw: 5, sh: false }); }); }
    else if (o === 'tshirt' || o === 'dress' || o === 'skirt') line(k, [[-W * .36, -h + 2], [0, -h + 26], [W * .36, -h + 2]], 7, dk);
  } else if (o === 'apron') { const k = rueck, ac = sp.apron || '#ffffff'; line(c, [[-un * .98, -h * .36], [0, -h * .32], [un * .98, -h * .36]], 16); line(c, [[-un * .98, -h * .36], [0, -h * .32], [un * .98, -h * .36]], 7, ac); for (const d of [-1, 1]) { line(k, [[0, -h * .33], [d * 26, -h * .44], [d * 34, -h * .3], [0, -h * .33]], 15); line(k, [[0, -h * .33], [d * 26, -h * .44], [d * 34, -h * .3], [0, -h * .33]], 6, ac); } }
  if (o === 'track') shape(c, rr(-q(W * .5, .84) + s * 6, -h - 18, 2 * q(W * .5, .84), 32, 14), f, { lw: 7, shW: 10 });
  if (o === 'scarfcoat') { shape(c, rr(-q(W * .62, .84), -h - 24, 2 * q(W * .62, .84), 42, 20), sp.scarf || '#e23b3b', { shW: 14 }); if (z > -.2) shape(c, rr(s * W * .6 + 6 * z, -h + 6, 34, 84, 10), sp.scarf || '#e23b3b', { shW: 12 }); }
  if (o === 'suit' && z < 0 || o === 'cardigan' && z < -.3 || o === 'shirt' && z < -.35) { c.save(); c.beginPath(); koerper(c); c.clip(); line(rueck, [[-W * .4, -h + 8], [0, -h + 22], [W * .4, -h + 8]], 6, dk); c.restore(); }
  if (o === 'hoodie' && Math.abs(w) >= 62) kap();
}

// ---------- Beine in 3D: [lat, hoch(+), vor, Fussneigung(+ = Spitze hoch)] ----------
function beine3(name, B, st, t, w) {
  const g = B.tw * .27, L = B.leg, s = Math.sin(w * D), z = Math.cos(w * D), f = st.freq || 1.8, ph = st.weg !== undefined ? st.weg / (L * (name === 'run' ? 2.24 : 1.2667)) : t * f / 2, ab = d => d * s * L * .06; // ab: im Profil leicht versetzt
  const P = (l, u, v, n = 0) => [l, u, v, n], r = { hip: 0 };
  const gang = (p, A, hub, stand, renn) => { p = ((p % 1) + 1) % 1; if (p < stand) { const u = p / stand; const n = renn ? lerp(12, -38, st01(u, .35, 1)) : u < .16 ? lerp(24, 0, u / .16) : u > .6 ? -44 * st01(u, .6, 1) : 0; return P(0, 0, lerp(A, -A, u), n); } const u = (p - stand) / (1 - stand), e = st01(u, 0, 1); return P(0, Math.sin(Math.pow(u, .8) * Math.PI) * hub, lerp(-A * 1.0, A, e) - Math.sin(u * Math.PI) * A * .12, renn ? lerp(-60, 14, st01(u, .1, .9)) : lerp(-46, 24, st01(u, .1, .92))); };
  switch (name) {
    case 'walk': { const A = L * .38, a = gang(ph, A, L * .17, .6), b = gang(ph + .5, A, L * .17, .6); a[0] = -g * .55; b[0] = g * .55; r.L = a; r.R = b; const q = (ph * 2) % 1; r.hip = L * (.055 + .035 * Math.cos((q - .1) * Math.PI * 2)); r.schwung = Math.cos(ph * Math.PI * 2); r.roll = Math.sin(ph * Math.PI * 2 + .4) * 1.6; r.tempo = 2 * A / (.6 * 2 / f); return r; }
    case 'run': { const A = L * .56, a = gang(ph, A * .8, L * .46, .4, 1), b = gang(ph + .5, A * .8, L * .46, .4, 1); a[0] = -g * .4; b[0] = g * .4; r.L = a; r.R = b; const q = (ph * 2) % 1; r.hip = L * .16; r.root = -Math.max(0, Math.sin((q * 1.0 - .72) * Math.PI * 2 / 1.0)) * L * .16; r.schwung = Math.cos(ph * Math.PI * 2); r.lehn = 9; r.tempo = 1.6 * A / (.4 * 2 / f); return r; }
    case 'oneleg': case 'onelegL': case 'hop': { const i = name === 'onelegL' ? -1 : 1, q = Math.sin(t * 5) * 4 * W0, j = Math.abs(Math.sin(ph * 2 * Math.PI)); const st0 = P(-i * g * .15, 0, 0), up = P(i * g * (1.15 + .25 * Math.abs(z)) + q, L * .44 - q, L * (.02 - .16 * Math.abs(s))); r.L = i > 0 ? st0 : up; r.R = i > 0 ? up : st0; if (name === 'hop') { r.hip = (1 - j) * L * .13; r.root = -j * L * .42; } return r; }
    case 'high': r.L = P(-g * .15, 0, 0); r.R = P(g * 1.0, L * .62, L * .34); return r;
    case 'jump': r.L = P(-g * 1.4, L * .26, -L * .12, -30); r.R = P(g * 1.4, L * .16, L * .2, 10); r.hip = L * .1; return r;
    case 'fly': r.L = P(-g * .9, L * .1, -L * .42, -50); r.R = P(g * .9, L * .22, -L * .25, -50); return r;
    case 'crouch': r.L = P(-g * 1.25, 0, L * .02 + ab(-1) * 2); r.R = P(g * 1.25, 0, L * .02 + ab(1) * 2); r.hip = L * .48; r.lehn = 13; r.back = .26; return r;
    case 'kneel': r.L = P(-g * 1.0, 0, -L * .46, -70); r.R = P(g * 1.1, 0, L * .34); r.hip = L * .46; return r;
    case 'wide': r.L = P(-g * 1.9, 0, -L * .3 * Math.abs(s) * 1); r.R = P(g * 1.9, 0, L * .3 * Math.abs(s)); r.hip = L * .06; return r;
    case 'lunge': r.L = P(-g - L * .4 * Math.abs(z), 0, -L * .5 * Math.abs(s), 0); r.R = P(g + L * .4 * Math.abs(z), 0, L * .46 * Math.abs(s)); r.hip = L * .2; return r;
    case 'sitkick': { const q = beine3('sit', B, st, t, w); q.R = P(q.R[0], 34, L * 1.12, 34); q.kR = [q.kR[0], q.kR[1] - 8, q.kR[2] + 10]; return q; } // sitzt und streckt den rechten Fuss vor
    case 'sit': case 'amputeesit': { const h = st.seat || L * .72, q = (st.swing || 0) * Math.sin(t * 4), u = st.dangle === 'tief' ? h - L * .6 : st.dangle ? Math.max(0, h - L * .52) : 0; for (const d of [-1, 1]) { const S = d < 0 ? 'L' : 'R'; r[S] = P(d * g * 1.12, u + (name === 'amputeesit' ? 26 : 0), L * (name === 'amputeesit' ? .68 : .56) + q * d * 14 + ab(d)); r['k' + S] = [d * g * 1.2, h - L * .02, L * (name === 'amputeesit' ? .6 : .5) + ab(d)]; } r.hipAbs = -h; r.sitz = 1; if (name === 'amputeesit') r.stump = 1; return r; }
    case 'sitfloor': for (const d of [-1, 1]) { const S = d < 0 ? 'L' : 'R'; r[S] = P(d * g * 1.5, 6, L * .84 + ab(d), 52); r['k' + S] = [d * g * 1.5, 18 + L * .2, L * .46 + ab(d)]; } r.hipAbs = -18; r.sitz = 1; return r;
    // Neue Sitzhaltungen (ab Folge 12): Beine liegen VOR dem Rumpf, Knie und Schuhe sind von vorn zu sehen. kipp = Blick von oben (Bodenflaeche faellt im Bild nach vorn ab)
    case 'sitboden': { const o = st.beine || {}; for (const d of [-1, 1]) { const S = d < 0 ? 'L' : 'R', q = { ...(d < 0 ? { aus: 2.0, vor: .60, hoch: 0 } : { aus: 1.75, vor: .47, hoch: 0 }), ...(o[S] || {}) }; r[S] = P(d * g * q.aus, q.hoch, L * q.vor, q.neig || 0); } r.hipAbs = -B.lw * .52; r.sitz = 1; r.vorn = 1; r.kipp = .30; r.knieHin = [.42, -1, .25]; return r; }
    case 'sitzbank': { const h = st.seat || L * .72, o = st.beine || {}; for (const d of [-1, 1]) { const S = d < 0 ? 'L' : 'R', q = { aus: 1.3, vor: .5, knie: 1.42, ...(o[S] || {}) }; r[S] = P(d * g * q.aus, 0, L * q.vor); r['k' + S] = [d * g * q.knie, h + B.lw * .10, L * .5]; } r.hipAbs = -h; r.sitz = 1; r.vorn = 1; r.kipp = st.kipp === undefined ? .30 : st.kipp; return r; }
    // Dringend muessen (Folge 13): 'muss' = Knie zusammengepresst, Fuesse auseinander, tritt leise von einem Fuss auf den anderen; 'kreuz' = Beine gekreuzt; 'steif' = Knie zusammen, ruehrt sich nicht. st.freq = Unruhe
    case 'muss': case 'steif': { const u = name === 'steif' ? 0 : Math.sin(t * 2 * Math.PI * (st.freq || .9)), h = name === 'steif' ? 0 : L * .05; r.L = P(-g * 1.12, Math.max(0, u) * h, 0, u > 0 ? -10 * u : 0); r.R = P(g * 1.12, Math.max(0, -u) * h, 0, u < 0 ? 10 * u : 0); r.kL = [-g * .5 + g * .1 * u, L * .49, L * (.16 + .03 * u)]; r.kR = [g * .5 + g * .1 * u, L * .49, L * (.16 - .03 * u)]; r.hip = L * (.07 + .012 * Math.abs(u)); r.roll = 1.3 * u; r.lehn = 4; return r; }
    case 'kreuz': { const u = Math.sin(t * 2 * Math.PI * (st.freq || .7)); r.L = P(g * .62, 0, L * .14); r.R = P(-g * .62, 0, -L * .08); r.kL = [g * .1, L * .5, L * .2]; r.kR = [-g * .12, L * .47, L * (.08 + .02 * u)]; r.hip = L * (.06 + .015 * Math.abs(u)); r.roll = 1.6 * u; r.lehn = 5; return r; }
    case 'zehen': r.L = P(-g * .8, L * .13, -L * .02, -40); r.R = P(g * .8, L * .13, -L * .02, -40); r.hip = -L * .1; return r; // auf Zehenspitzen
    case 'klettern': r.L = P(-g * .6, L * .06, -L * .22, -34); r.R = P(g * .9, st.stufe || L * .62, L * .4, 6); r.hip = L * .02; r.lehn = 16; return r; // ein Fuss schon oben
    case 'klettern2': r.L = P(-g * .9, L * .3, -L * .5, -40); r.R = P(g * .7, 0, L * .06, 0); r.hip = L * .26; r.lehn = 20; return r; // zieht das andere Bein nach
    case 'landen': r.L = P(-g * 1.35, 0, L * .06 + ab(-1) * 2); r.R = P(g * 1.35, 0, L * .06 + ab(1) * 2); r.hip = L * .56; r.lehn = 20; r.back = .3; return r;
    case 'absprung': r.L = P(-g * .9, L * .05, -L * .3, -46); r.R = P(g * .9, L * .1, -L * .16, -46); r.hip = -L * .02; r.lehn = 8; return r;
    case 'amputee': r.L = P(-g * .15, 0, 0); r.R = P(g, L * .5, 0); r.stump = 1; return r;
    case 'amputeehop': { const j = Math.max(0, Math.sin(ph * 2 * Math.PI)); r.L = P(-g * .15, 0, 0); r.R = P(g, L * .5, 0); r.root = -j * L * .16; r.stump = 1; return r; }
    case 'cast': case 'casthop': { const j = name === 'casthop' ? Math.max(0, Math.sin(ph * 2 * Math.PI)) : 0; r.L = P(-g * .15, 0, 0); r.R = P(g * 1.15, L * .14, L * .2); r.root = -j * L * .16; r.cast = 1; return r; }
    case 'baumelt': { const q = Math.sin(t * 2.3) * L * .09, u = Math.sin(t * 2.3 + .9) * L * .09; r.L = P(-g * .8, L * .03, L * .03 + q, -34); r.R = P(g * .8, L * .06, -L * .05 + u, -40); return r; } // haengt frei: Beine baumeln, Fussspitzen nach unten
    case 'fliegt': { const q = Math.sin(t * 8.3) * L * .08; r.L = P(-g * .55, L * .02, -L * .05 + q, -58); r.R = P(g * .55, L * .1, -L * .16 - q, -64); return r; } // wird waagerecht gezogen: Beine lang nach hinten, Fuesse gestreckt
    default: r.L = P(-g, 0, ab(-1)); r.R = P(g, 0, ab(1)); return r;
  }
}

// ---------- Arme in 3D ----------
// f = Vorderansicht [aussen, unten, vor], s = Profil (falls anders), k = Ziel am Kopf [aussen, y] in Kopfkoordinaten, art: 'zeig' (in Blickrichtung), 'bild' (bleibt in der Bildebene)
const H_ = [.2, .95, .1];
const A3 = {
  down: { f: H_, s: [.16, .95, .08] }, hips: { f: [-.02, .74, .05], s: [.05, .72, .06], aus: 1 }, up: { f: [.5, -.86, .1], s: [.2, -.92, .25] }, cheer: { f: [.42, -.9, .1], s: [.2, -.9, .3] }, wave: { f: [.86, -.42, .1], s: [.3, -.62, .62] }, point: { f: [.98, -.02, 0], art: 'zeig' }, pointup: { f: [.42, -.72, .2], s: [.2, -.66, .5] },
  crossed: { f: [-.6, .5, .42], s: [-.5, .5, .5] }, think: { k: [6, 128], f: [-.5, -.02, .4] }, think2: { f: [-.5, .6, .4] }, shrug: { f: [.92, .18, .2], s: [.5, .3, .66] }, front: { f: [-.3, .66, .5], s: [-.24, .56, .66] }, carry: { f: [.02, .5, .6], s: [0, .46, .74] }, overhead: { f: [.46, -.93, .05], s: [.25, -.95, .12] },
  phone: { f: [-.34, .3, .55], s: [-.3, .22, .72] }, call: { k: [146, 44] }, mouth: { k: [8, 92] }, face: { k: [50, 12] }, cheeks: { k: [112, 62] }, palm: { k: [4, -12] }, scratch: { k: [84, -118] }, salute: { k: [98, -58] }, balance: { f: [1, -.06, 0], art: 'bild' }, reach: { f: [1, .12, 0], art: 'zeig' }, reachx: { f: [-.9, .1, .3], s: [-.1, .1, .98] },
  behind: { f: [.02, .74, -.45], s: [0, .72, -.42], aus: 1 }, thumb: { f: [.6, .3, .4], s: [.2, .22, .78] }, peace: { f: [.62, -.42, .3], s: [.2, -.4, .68] }, crutch: { f: [.42, .74, .1], s: [.3, .76, .2] }, eat: { k: [10, 112] }, eat2: { f: [-.3, .62, .5], s: [-.2, .5, .66] }, hug: { f: [-.82, .42, .34], s: [-.3, .36, .8] }, lap: { f: [-.2, .8, .4], s: [-.1, .72, .52] }, armrest: { f: [.3, .56, .34], s: [.2, .44, .42] }, zen: { f: [-.42, .3, .55], s: [-.4, .28, .7] }, haengt: { f: H_ },
};
ARMS.ohren = ARMS.ohren || { L: [.1, -.6, 'palm', 0, 'front'], R: [.1, -.6, 'palm', 0, 'front'] }; A3.ohren = { k: [158, 26] }; // Haende auf den Ohren (nur Version 2)
// Folge 11: Ziele am Koerper in Einheiten. o(B, d, st) -> [quer, y ab Huefte, vor]; hand = Haltung, wenn nichts gehalten wird
const V4 = {
  ruetteln: { o: (B, d) => [d * 15, -B.th * .4 + d * 5, B.tw * .5 + 62], hand: 'griff', nur: 0 }, // beide Haende an der Klinke
  klopfen_an: { R: { o: (B, d) => [d * 16, -B.th * .84, B.tw * .5 + 62], hand: 'klopfen' }, L: 'down' },
  paket_tragen: { trag: 'paket' }, paket_schoss: { trag: 'paket', o: (B, d, M) => [0, -44 - M[1] * .5, B.tw * .28 + M[2] / 2] }, tuer_tragen: { trag: 'brett', lehn: -9, o: (B, d, M) => [0, B.leg - 34 - M[1] / 2, B.tw * .42 + M[2] / 2 + 14], hy: B => -B.th * .3 }, tuer_quer: { trag: 'brett', M: [800, 320, 16], wie: 'oben', lehn: -10, o: (B, d, M) => [0, Math.min(-B.th * .5, B.leg - 14 - M[1]) + M[1] / 2, B.tw * .42 + M[2] / 2 + 12] },
  hut_aufsetzen: { trag: 'hut', streck: 1.6, o: B => [0, -B.th - B.hr * 1.5, B.tw * .5 + 64] }, hut_halten: { trag: 'hut', o: B => [0, -B.th * .3, B.tw * .5 + 74] }, hut_ruecken: { trag: 'hut', o: B => [0, -B.th * .16, -B.tw * .5 - 40] },
  unterschreiben: { L: { o: (B, d, M, st) => [d * 40 - (st.federX || 0) * d * -1, -B.th * .5 + (st.federY || 0), B.tw * .5 + 40], hand: 'stift' }, R: { o: (B, d) => [d * 66, -B.th * .28, B.tw * .5 + 30], hand: 'flach' } },
  stuetzen: { o: (B, d) => [d * (B.tw * .5 + 26), 8, -B.tw * .1], hand: 'flach' }, // Haende neben sich auf der Kante
  aufsteigen: { o: (B, d) => [d * 34, -B.th * .7, B.tw * .5 + 66], hand: 'griff' },
};
for (const n in V4) { const v = V4[n], a = v.R && v.R.hand || v.hand || 'relax', b = v.L === 'down' ? 'relax' : v.L && v.L.hand || v.hand || 'relax'; ARMS[n] = ARMS[n] || { L: [-.2, .5, b, 0, 'front'], R: [-.2, .5, a, 0, 'front'] }; }
const PAAR = { hipL: ['hips', 'down'], wave: ['down', 'wave'], point: ['down', 'point'], pointL: ['point', 'down'], pointup: ['down', 'pointup'], think: ['think2', 'think'], phone: ['down', 'phone'], call: ['down', 'call'], mouth: ['down', 'mouth'], palm: ['down', 'palm'], scratch: ['down', 'scratch'], reach: ['down', 'reach'], reachL: ['reach', 'down'], reach2: ['reachx', 'reach'], thumb: ['down', 'thumb'], peace: ['down', 'peace'], eat: ['eat2', 'eat'], salute: ['down', 'salute'] };
function armdaten(name, side, nahS) { // -> {f, s, k, art, hand, z, wob...}
  if (typeof name === 'string' && !V4[name] && /[LRNF]$/.test(name) && V4[name.slice(0, -1)]) { const e = name.slice(-1), soll = e === 'N' ? nahS : e === 'F' ? (nahS === 'L' ? 'R' : 'L') : e, v = V4[name.slice(0, -1)], haupt = v.L === 'down' ? 'R' : 'L'; name = name.slice(0, -1); if (soll !== haupt) side = side === 'L' ? 'R' : 'L'; } // klopfen_anL, unterschreibenN ...: welche Hand die Hauptarbeit macht
  if (V4[name]) { const v = V4[name], q = v[side] || v; if (q === 'down') return { ...A3.down, hand: 'relax', z: 'mid', A: {} }; return { o4: q.o || (() => [0, 0, 0]), trag: v.trag, tr: v, hand: q.hand || 'griff', z: 'front', A: {}, f: A3.front.f }; }
  let A = ARMS[name], sd = side, nm = name; if (typeof name === 'object' && name) { const a = name[side] || ARMS.down[side], z = a[4]; if (!name[side]) return { ...A3.down, hand: 'relax', A: name }; const vor = a[6] !== undefined ? a[6] : z === 'front' ? .45 : z === 'back' ? -.4 : a[0] > .4 ? 0 : .12; const s = name.profil && name.profil[side]; return { f: [a[0], a[1], vor], s: s ? s : undefined, art: !s && a[0] > .45 && z !== 'front' ? 'zeig' : undefined, hand: a[2] || 'open', z, aus: a[5], hin: a[7], A: name }; }
  if (!A && /[NF]$/.test(name) && ARMS[name.slice(0, -1)]) { const re = /N$/.test(name) === (nahS === 'R'); nm = name.slice(0, -1); A = ARMS[nm]; sd = re ? side : side === 'L' ? 'R' : 'L'; }
  if (!A && /L$/.test(name) && ARMS[name.slice(0, -1)]) { nm = name.slice(0, -1); A = ARMS[nm]; sd = side === 'L' ? 'R' : 'L'; }
  if (!A) { A = ARMS.down; nm = 'down'; }
  const p = PAAR[nm] ? PAAR[nm][sd === 'L' ? 0 : 1] : nm, a = A[sd], wob = A['wob' + sd] || A.wob || 0;
  if (nm === 'walk' || nm === 'run') return { gang: nm, hand: a[2], A };
  return { ...(A3[p] || { f: [a[0], a[1], .2] }), hand: a[2], z: a[4], wob, wf: A.wf, anti: A.anti, seitlich: !!A.wobR, A };
}

const ik3 = (a, b, l1, l2, h) => { // Gelenk zwischen a und b, h = Richtungshinweis
  let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || .001, mx = (l1 + l2) * .999, u = d.map(v => v / L); if (L > mx) { b = a.map((v, i) => v + u[i] * mx); L = mx; } const q = Math.max(L, Math.abs(l1 - l2) + 4), x = (l1 * l1 - l2 * l2 + q * q) / (2 * q), H = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = h[0] * u[0] + h[1] * u[1] + h[2] * u[2]; let n = h.map((v, i) => v - p * u[i]); const N = Math.hypot(...n) || 1; n = n.map(v => v / N); return { k: a.map((v, i) => v + u[i] * x + n[i] * H), b }; };

// ---------- Schuh: Richtung aus dem Drehwinkel ----------
function schuhlage(w, d, neig) { const S = Math.sin(w * D), z = Math.cos(w * D), r = S + d * .45 * Math.abs(z) * (z < 0 ? -1 : 1), q = Math.abs(r), L = q < .45 ? lerp(.3, .62, q / .45) : lerp(.62, 1, cl((q - .45) / .5)), m = sgn(r), a = -neig * D * m * cl(Math.abs(S) * 1.2, .25, 1), ho = p => p[0] * m * Math.sin(a) + p[1] * Math.cos(a); return { L, m, a, dy: 16 - Math.max(ho([-36, 16]), ho([80 * L - 2, 16])) }; }
function schuh(c, x, y, q, sp, s, knie, d) { const { L, m, a } = q, f = sp.shoes || '#ffffff'; c.save(); c.translate(x, y); c.rotate(a); c.scale(s * m, s);
  if (sp.schuh) { const kx = knie[0] - x, ky = knie[1] - y; sp.schuh(c, { L, m, d, knie: [(kx * Math.cos(a) + ky * Math.sin(a)) / s * m, (ky * Math.cos(a) - kx * Math.sin(a)) / s], sp }); c.restore(); return; } // eigenes Schuhwerk: Knoechel (0, -34), Sohle y 16, Spitze 80 L, vorn = +x
  if (sp.zehen) { // nackter, schmutziger Fuss: Haut am Spann, Zehen statt Sohle
    const w = 36 + 80 * L, fuss = k => { k.moveTo(-26, -36); k.lineTo(22 * L, -36); k.quadraticCurveTo(34 * L, -20, 58 * L, -10); k.quadraticCurveTo(76 * L, -4, 72 * L, 14); k.lineTo(-26, 14); k.quadraticCurveTo(-42, 8, -34, -8); k.quadraticCurveTo(-28, -18, -26, -36); k.closePath(); };
    shape(c, fuss, f, { shW: 14, lw: 8 }); c.save(); c.beginPath(); fuss(c); c.clip(); c.fillStyle = col(sp.skin); c.beginPath(); c.moveTo(-60, -50); c.lineTo(80, -50); c.lineTo(80, -30); [[40, -22], [28, -27], [16, -19], [4, -25], [-8, -17], [-20, -23], [-60, -18]].forEach(p => c.lineTo(p[0] * (p[0] > 0 ? L : 1), p[1])); c.closePath(); c.fill(); c.restore();
    c.beginPath(); fuss(c); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 5; i++) { const r = i === 4 ? 14 : 9 + i * .5, zx = -36 + w * (.42 + i * .145) - 6, zy = 10 - (i === 4 ? 3 : 0); shape(c, k => { k.moveTo(zx + r, zy); k.arc(zx, zy, r, 0, 6.2832); k.closePath(); }, shade(f, .16), { lw: 5, sh: false }); }
    c.restore(); return; }
  shape(c, k => { k.moveTo(-30, -34); k.lineTo(24 * L, -34); k.quadraticCurveTo(38 * L, -18, 66 * L, -12); k.quadraticCurveTo(78 * L, -4, 74 * L, 8); k.lineTo(-32, 8); k.closePath(); }, f, { shW: 16, lw: 8 }); shape(c, rr(-36, 2, 36 + 80 * L, 14, 7), sp.sole || '#ffffff', { lw: 7, sh: false }); if (sp.shoeC2) line(c, [[4 * L, -26], [22 * L, -4]], 8, sp.shoeC2); c.restore(); }

// ---------- Haende der neuen Folgen (sp.koerper2) ----------
// m = -1..1: Daumenseite. Beim Drehen laeuft m weich durch 0 (Handgelenk dreht sich), statt in einem Bild umzuklappen. Die Finger wechseln weich zwischen offen/flach/locker.
const FINGER = { open: [[-20, 14, -30, 44, 19], [-3, 20, -5, 56, 19], [14, 16, 22, 48, 19], [20, 0, 41, 14, 17]], palm: [[-18, 14, -34, 34, 19], [-6, 20, -16, 50, 19], [10, 18, 8, 52, 19], [20, 2, 40, 20, 17]], relax: [[-14, 16, -17, 35, 17], [-2, 20, -3, 43, 17], [10, 17, 12, 38, 17], [18, 4, 25, 23, 16]] };
const DAUMEN = (v, d) => { const S = Math.sin(v * D); return Math.abs(S) > .5 ? sgn(S) : d * sgn(Math.cos(v * D)); };
function hand3(c, a, x, y, m, s, skin, ak, mitte) {
  const F = (q, dx = 0) => { c.lineCap = 'round'; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.strokeStyle = col(INK); c.lineWidth = q[4] + 13 * R1.Look.strich; c.stroke(); c.strokeStyle = col(skin); c.lineWidth = q[4]; c.stroke(); };
  if (a.type === 'stuetz') { // flach aufgelegt: Ballen und Finger liegen auf dem Boden, Schatten direkt darunter
    const r = a.h[0] < mitte ? -1 : 1; c.save(); c.translate(a.h[0], a.h[1] + 15 * s); c.scale(r * s, s); c.fillStyle = 'rgba(20,10,30,.34)'; c.beginPath(); c.ellipse(24, 19, 52, 10, 0, 0, 7); c.fill();
    for (const q of [[20, 0, 54, 1, 14], [20, 6, 61, 9, 15], [18, 11, 52, 17, 15]]) F(q); shape(c, smooth([[-19, -10], [2, -17], [26, -7], [32, 8], [20, 18], [-6, 19], [-22, 10]]), skin, { lw: 7, shW: 12, shC: 'rgba(130,40,80,.18)', hi: false }); F([2, 12, 20, 21, 14]); c.beginPath(); c.ellipse(4, 6, 15, 9, 0, 0, 7); c.fillStyle = col(skin); c.fill(); c.restore(); return; }
  const n = t => FINGER[t] ? t : ['fist', 'grip', 'point', 'pointup', 'peace', 'thumb'].includes(t) ? null : 'relax', A = n(a.type);
  if (!A) return hand(c, a.type, x, y, a.ang, sgn(m) * Math.max(.4, Math.abs(m)), s, skin);
  const von = a.typ2 && n(a.typ2), nach = n(a.zielTyp), u = st01(ak, .1, .9), P = (von && nach ? FINGER[nach].map((q, i) => q.map((v, j) => lerp(FINGER[von][i][j], v, u))) : FINGER[A]).map(q => q.map((v, j) => j === 0 || j === 2 ? v * m : v));
  c.save(); c.translate(x, y); c.rotate(a.ang - Math.PI / 2); c.scale(s, s); for (const q of P.slice(0, 3)) F(q); shape(c, ell(0, 8, 25, 24), skin, { lw: 7, shW: 14, shC: 'rgba(130,40,80,.18)', hi: false }); F(P[3]); c.beginPath(); c.ellipse(6 * m, 8, 17, 16, 0, 0, 7); c.fillStyle = col(skin); c.fill(); c.restore();
}

// ---------- Figur ----------
function drawChar(c, sp, st, t) {
  const B = Object.assign({}, BUILDS[sp.build || 'teen'], sp.dims || {}); st = Object.assign({ emo: 'neutral', dreh: 0, kopf: 0, pitch: 0, look: [0, 0], talk: 0, arms: 'down', legs: 'stand', lean: 0, tilt: 0, rot: 0 }, st);
  const w = norm(st.dreh), W = norm(st.dreh + st.kopf), s = Math.sin(w * D), z = Math.cos(w * D), K = .12, ru = st.ruhig, le = st.leben && !st.noidle ? 1 : 0; W0 = st.noidle ? 0 : le ? .85 : ru ? .3 : 1; st.yaw = s;
  const br = Math.sin(t * (ru ? 1.7 : 2.1) + (sp.seed || 1)) * W0, skin = sp.skin || '#f3c6a0', hose = sp.pants || '#33336b', seite = d => d < 0 ? 'L' : 'R';
  const lk = (sp.seed || 1) * 2.7, steht = le && /^(stand|down|wide|undefined)$/.test(String(st.legs)); // Leben: Gewicht wandert langsam von Bein zu Bein, Fuesse bleiben stehen
  if (steht) { const g = Math.sin(t * .83 + lk) + .35 * Math.sin(t * 1.9 + lk * 2); st.hx = (st.hx || 0) + g * B.tw * .055; st.lean -= g * .9; }
  if (le) { st.lean += (st.schwL || 0); st.tilt += (st.schwK || 0) + Math.sin(t * .57 + lk) * 1.1; }
  let lp = beine3(st.legs, B, st, t, w); if (steht) { lp.hip = (lp.hip || 0) + B.leg * (.012 + .012 * Math.sin(t * 1.66 + lk)); } if (le && lp.roll) lp.roll *= 1.7; const hipOf = q => q.hipAbs !== undefined ? q.hipAbs : -(B.leg - (q.hip || 0));
  if (st.legs2 && st.legsK < 1) { const q = beine3(st.legs2, B, st, t, w), k = st.legsK, mi = (a, b) => a.map((v, i) => lerp(v, b[i], k)), n = { ...(k > .5 ? lp : q), L: mi(q.L, lp.L), R: mi(q.R, lp.R), hipAbs: lerp(hipOf(q), hipOf(lp), k), root: lerp(q.root || 0, lp.root || 0, k), stump: lp.stump, cast: lp.cast, lehn: lerp(q.lehn || 0, lp.lehn || 0, k) }; for (const S of ['L', 'R']) { delete n['k' + S]; if (lp['k' + S] && q['k' + S]) n['k' + S] = mi(q['k' + S], lp['k' + S]); else if (lp['k' + S] && k > .75) n['k' + S] = lp['k' + S]; else if (q['k' + S] && k < .25) n['k' + S] = q['k' + S]; } lp = n; }
  const hipY = hipOf(lp) + (st.crouch || 0) * B.leg * .4; c.save(); c.translate(0, lp.root || 0); if (st.squash) c.scale(1 + st.squash * .5, 1 - st.squash);
  if (st.rot) { c.translate(0, hipY); c.rotate(st.rot * D); c.translate(0, -hipY); }
  const hip = [(st.hx || 0) - (lp.back || 0) * B.leg * s, hipY], lean = (st.lean + (st.neu && V4[st.arms] && V4[st.arms].lehn || 0) * s + (sp.hunch || 0) * s + (lp.lehn || 0) * s + (lp.roll || 0) * z) * D, dr = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const n0 = dr([0, -B.th - br * (le ? 3.2 : 1.6)], lean), neck = [hip[0] + n0[0], hip[1] + n0[1]];
  const V = (l, y, v) => [l * z + v * s, y + (v * z - l * s) * K, v * z - l * s]; // Koerper -> Bild (x, y, Tiefe zum Betrachter)
  const nah = s >= 0 ? -1 : 1, reihe = Math.abs(s) < .12 ? [-1, 1] : [-nah, nah], lz = B.lw / 60, knie = {};
  const bein = d => {
    const S = seite(d), f3 = lp[S], h3 = [d * B.tw * .2, hipY, 0], h = V(...h3); h[0] += hip[0]; h[1] = hipY + (h[1] - hipY) * .6; const an = 38 * lz;
    if (lp.stump && d > 0) { const sz = lp.sitz, e3 = sz ? V(d * B.tw * .24, hipY + B.leg * .1, B.leg * .36) : V(d * B.tw * .2 + 4, hipY + B.leg * .42, B.leg * .03), e = [e3[0] + hip[0], e3[1]]; knie[S] = e; tube(c, h, [(h[0] + e[0]) / 2, (h[1] + e[1]) / 2], e, B.lw * 1.04, hose); c.save(); c.translate(e[0], e[1]); c.rotate(Math.atan2(e[1] - h[1], e[0] - h[0]) - Math.PI / 2); shape(c, rr(-B.lw * .52, -4, B.lw * 1.04, 20, 8), shade(hose, .18), { lw: 7, shW: 8 }); shape(c, ell(B.lw * .26, 6, 6, 6), '#d9dee8', { lw: 4, sh: false }); c.restore(); return; }
    const boden = f3[1] < 4 && (!st.neu || f3[1] > -8), sl = schuhlage(w, d, (f3[3] || 0) + (boden ? 0 : !f3[3] && f3[1] > B.leg * .3 ? -14 : 0)), f = [f3[0], -f3[1] - an + sl.dy * lz, f3[2]], hl = (B.leg - an) * .505; let kn, fu = f;
    if (lp['k' + S]) { const q = lp['k' + S]; kn = [q[0], -q[1], q[2]]; } else { const r = ik3([h3[0], h3[1], (-(lp.back || 0)) * B.leg], f, hl, hl, lp.knieHin ? [d * lp.knieHin[0], lp.knieHin[1], lp.knieHin[2]] : [d * (st.legs === 'crouch' || st.legs === 'oneleg' || st.legs === 'hop' || st.legs === 'onelegL' ? .9 : .12), 0, 1]); kn = r.k; fu = r.b; }
    const k = V(...kn), F = V(...fu); if (lp.kipp) { const u = q => (q[2] * z - q[0] * s) * (lp.kipp - K); k[1] += u(kn); F[1] += u(fu); k[0] += hip[0]; F[0] += hip[0]; } else F[1] = fu[1] + (F[1] - fu[1]) * (lp.sitz ? .5 : 1); if (lp.sitz && !lp.kipp) k[1] += Math.abs(z) * B.leg * .05; knie[S] = k; const bar = sp.shorts || sp.outfit === 'dress' || sp.outfit === 'skirt';
    const auf = (20 + 18 * Math.min(1, Math.abs(sl.a) * 1.6)) * lz, so = [F[0], F[1] + 20 * lz], m = [[h[0], h[1]], [k[0], k[1]], [so[0] + Math.sin(sl.a) * auf, so[1] - Math.cos(sl.a) * auf]];
    if (lp.cast && d > 0) { const mi = [(m[0][0] + m[2][0]) / 2, (m[0][1] + m[2][1]) / 2], a = [lerp(m[0][0], m[2][0], .75), lerp(m[0][1], m[2][1], .75)], q = sgn(s + .3), y = m[2]; tube(c, m[0], mi, mi, B.lw, hose); tube(c, mi, a, y, B.lw * 1.28, '#f4f6ff'); const Lf = lerp(.6, 1, Math.abs(s)); shape(c, p => { p.moveTo(y[0] - q * 40 * lz, y[1] - 14 * lz); p.lineTo(y[0] + q * 30 * lz * Lf, y[1] - 14 * lz); p.quadraticCurveTo(y[0] + q * 82 * lz * Lf, y[1] - 8 * lz, y[0] + q * 80 * lz * Lf, y[1] + 26 * lz); p.lineTo(y[0] - q * 40 * lz, y[1] + 26 * lz); p.closePath(); }, '#f4f6ff', { shW: 16 }); if (sp.castArt) sp.castArt(c, lerp(m[0][0], y[0], .76), lerp(m[0][1], y[1], .76)); return; }
    if (bar) { tube(c, ...m, B.lw * .74, sp.tights || skin); if (sp.shorts) tube(c, m[0], [lerp(m[0][0], m[1][0], .5), lerp(m[0][1], m[1][1], .5)], [lerp(m[0][0], m[1][0], .95), lerp(m[0][1], m[1][1], .95)], B.lw * 1.06, hose); } else tube(c, ...m, B.lw, hose);
    if (sp.shoes !== 'none') schuh(c, so[0], so[1], sl, sp.socke && d > 0 ? { ...sp, shoes: sp.socke } : sp, B.lw / 62, k, d); // sp.socke: ein Schuh fehlt
  };
  // Arme
  const koerperpunkt = e => { const v = V(...e), q = dr([v[0], v[1]], lean); return [hip[0] + q[0], hip[1] + q[1], v[2]]; };
  const trag = (q, d) => { const he = st.held && st.held.B, T0 = HA.TRAGEN[he && he.nm] || HA.TRAGEN[q.trag], v = q.tr, M = he && he.ho.M || v.M && q.trag === (he ? HA.TRAGEN[he.nm] && (HA.TRAGEN[he.nm].p || he.nm) : q.trag) && v.M || T0.M, wie = he && he.ho.wie || v.wie || T0.wie, C = v.o ? v.o(B, d, M) : [0, -B.th * .36, B.tw * .3 + M[2] / 2]; if (he && he.ho.y) C[1] += he.ho.y;
    const hoch = C[1] - M[1] / 2, tief = C[1] + M[1] / 2, y = wie === 'unten' ? tief : wie === 'oben' ? hoch : v.hy ? cl(v.hy(B), hoch + 30, tief - 30) : lerp(hoch, tief, .68), x = wie === 'unten' || wie === 'oben' ? Math.min(M[0] * .36, B.tw * .5 + 30) : C[2] < 0 && wie === 'krempe' ? 44 : M[0] / 2 + 4; return { s: T0.s, hand: [d * x, y, C[2] + (wie === 'krempe' ? -M[2] * .06 : M[2] * .12)], C, M, wie, rand: [d * (wie === 'unten' || wie === 'oben' || C[2] < 0 ? x : M[0] / 2), y, C[2] + (wie === 'krempe' ? 0 : M[2] / 2)] }; };
  const LEN = B.arm[0] + B.arm[1], hk = [neck[0] + s * B.hr * .05, neck[1] - B.hr * .9], kw = gesicht(W), ks = B.hr / 150, HS = B.aw / 54 * (sp.handS || 1) * 1.02;
  const s2 = s * s, ak = st.armsK === undefined ? 1 : st.armsK;
  const ziel = (q, d, sh) => { // Handziel im Bildraum (x, y, Tiefe)
    const wob = (q.wob || 0) * Math.sin(t * (q.wf || 6) * (ru ? .7 : 1) + (q.anti && d < 0 ? Math.PI : 0)) * (st.noidle ? 0 : ru ? .55 : 1);
    if (q.o4) { const e = q.trag ? trag(q, d).hand : q.o4(B, d, null, st); return koerperpunkt(e); }
    if (q.gang) { const g = q.gang === 'run' ? .72 : .44, sw = (lp.schwung || 0) * (d < 0 ? -1 : 1), v = sw * g, p = q.gang === 'run' ? [.12, .5 - Math.max(0, sw) * .34, v * .75 + .12] : [.14, .93 - Math.abs(sw) * .08, v + .06]; const e = [d * p[0] * LEN, p[1] * LEN, p[2] * LEN]; return [sh[0] + e[0] * z + e[2] * s, sh[1] + e[1], sh[2] + e[2] * z - e[0] * s]; }
    if (q.hand === 'stuetz') { const l = d * q.f[0] * LEN, v = q.f[1] * LEN; return [hip[0] + l * z + v * s, -30 * HS + (v * z - l * s) * (lp.kipp || K), v * z - l * s]; } // Hand steht fest auf dem Boden, egal wie sich der Rumpf neigt
    if (q.k) { const p = kugel(kw, 168)(d * q.k[0], q.k[1]), l = Math.asin(cl(d * q.k[0] / Math.sqrt(168 * 168 - q.k[1] ** 2), -1, 1)) + kw * D, zi = [hk[0] + p[0] * ks, hk[1] + p[1] * ks + st.pitch * 20 * ks, Math.cos(l) * 168 * ks], dx = zi[0] - sh[0], dy = zi[1] - sh[1], n = Math.hypot(dx, dy) || 1, rk = Math.min(34 * HS, n * .4); return [zi[0] - dx / n * rk + (q.seitlich ? wob * LEN : 0), zi[1] - dy / n * rk + (q.seitlich ? 0 : wob * LEN), zi[2]]; }
    let [a, u, v] = q.s ? q.f.map((x, i) => lerp(x, q.s[i], s2)) : q.f; if (q.seitlich) a += wob; else u += wob;
    if (q.art === 'zeig') { const p = Math.abs(w) <= 90 ? Math.abs(w) : 180 - Math.abs(w); v = a * Math.sin(p * D); a = a * Math.cos(p * D); }
    if (q.art === 'bild') return [sh[0] + d * sgn(z) * a * LEN, sh[1] + u * LEN, sh[2]];
    const e = [d * a * LEN, u * LEN, v * LEN]; return [sh[0] + e[0] * z + e[2] * s, sh[1] + e[1], sh[2] + e[2] * z - e[0] * s]; };
  const arm = d => { const S = seite(d), ns = Math.abs(s) < .1 ? 'R' : seite(nah), q = armdaten(st.arms, S, ns), q2 = st.arms2 && (le ? ak !== 1 : ak < 1) ? armdaten(st.arms2, S, ns) : null, l0 = d * (B.tw * .5 - B.aw * .22), sx = l0 * z * (1 - .1 * s2) + s * B.tw * .02, p = dr([sx, -B.th + B.aw * .62 - br * (le ? 3.4 : 1.2)], lean), sh = [hip[0] + p[0], hip[1] + p[1], -l0 * s];
    let b = ziel(q, d, sh); if (st['hand' + S]) b = [...st['hand' + S], 40]; if (q2) { const a = ziel(q2, d, sh); b = b.map((v, i) => lerp(a[i], v, ak)); const m = Math.sin(cl(ak) * Math.PI) * LEN * .05; b[1] += m; }
    const rk = st.neu ? 16 + ({ klopfen: 41, open: 50, flach: 52, point: 58 }[q.hand] || 18) * HS : 0, gr = st.greif && (st.greif[S] || st.greif.B); let fest = 0; // greif: Punkt, den die Hand wirklich beruehrt
    if (gr) { const k = gr.k, zi = [gr.p[0] + (gr.ab ? gr.ab[0] * d : 0), (gr.p[1] - (lp.root || 0)) / (1 - (st.squash || 0)) + (gr.ab ? gr.ab[1] * d : 0)]; let r0 = Math.atan2(zi[1] - sh[1], zi[0] - sh[0]), e; for (let i = 0; i < 3; i++) { e = [zi[0] - Math.cos(r0) * rk, zi[1] - Math.sin(r0) * rk, b[2]]; const g0 = ik3(sh, e, B.arm[0], B.arm[1], [d * .9 * z - .9 * s, .1, -.9 * z]); r0 = Math.atan2(g0.b[1] - g0.k[1], g0.b[0] - g0.k[0]); } b = b.map((v, i) => lerp(v, e[i], k)); fest = k; }
    const lang = st.neu && (gr || q.trag) ? cl(Math.hypot(b[0] - sh[0], b[1] - sh[1], b[2] - sh[2]) / (LEN * .97), 1, q.tr && q.tr.streck || 1.15) : 1, kw2 = st.klopf && st.klopf[S]; /* grosse Koepfe, kurze Arme: beim Greifen darf sich der Arm etwas strecken */ if (kw2) { const n = gr ? Math.hypot(b[0] - sh[0], b[1] - sh[1]) || 1 : 0, r0 = gr ? [(b[0] - sh[0]) / n, (b[1] - sh[1]) / n] : [s, .12 * z]; b = [b[0] - r0[0] * kw2.weg, b[1] - r0[1] * kw2.weg - kw2.weg * .16, b[2]]; }
    if (st.ruck && q.hand === 'griff') { b = [b[0] + st.ruck.h * 5 * s, b[1] + st.ruck.h * 7, b[2]]; fest = 1; }
    if (le && !q.gang && !q.k && !q.trag && !fest && !st['hand' + S]) { b = [...b]; b[0] += Math.sin(t * 1.27 + lk + d) * LEN * .016 + (st.schwA || 0) * LEN * .01; b[1] += Math.sin(t * 1.7 + (sp.seed || 1) - .5) * LEN * -.013; }
    const fern = q.hand === 'stuetz' ? cl(Math.hypot(b[0] - sh[0], b[1] - sh[1], b[2] - sh[2]) / (LEN * .985), 1, 1.14) : 1;
    const aus = q.hin ? [d * q.hin[0], q.hin[1], q.hin[2]] : q.aus === 'oben' ? [0, -1, -.1] : q.aus ? [d, 0, -.25] : [d * .9, .1, -.9], hi = [aus[0] * z + aus[2] * s, aus[1], aus[2] * z - aus[0] * s], r = ik3(sh, b, B.arm[0] * lang * fern, B.arm[1] * lang * fern, hi), hz = r.b[2], ferner = d === -nah && Math.abs(s) > .3, qz = q2 && ak < .5 ? q2 : q; let eb;
    const kopfnah = !!qz.k, hoch = r.b[1] < neck[1] - B.hr * .2, vornam = qz.z === 'front' || kopfnah;
    if (qz.z === 'weg' || (qz.z === 'back' && z > -.2)) eb = 'hinten'; /* 'weg' = immer hinter dem Rumpf, z. B. Griff von der Kamera weg */ else if (kopfnah) eb = hz > 0 ? 'kopf' : 'hinten2'; else if (ferner && (Math.abs(s) > .88 || !vornam)) eb = 'hinten'; else if (z < -.3 && (hz + r.k[2]) / 2 < -B.tw * .16) eb = 'hinten'; else eb = vornam || hoch ? (z < -.3 && !hoch ? 'mitte' : 'vorn') : 'mitte';
    if (ferner && hoch && Math.abs(s) > .5 && !kopfnah) eb = 'hinten';
    if (qz.hin && qz.z === 'front') eb = 'vorn'; // Ebene fest: beim Winken springt der Arm nicht vor und hinter den Rumpf
    if (st.neu && gr && gr.k > .5) eb = gr.hinten ? 'hinten' : eb === 'mitte' && z > -.3 ? 'vorn' : eb; if (st.neu && q.o4 && /^unterschreiben/.test(st.arms)) eb = z < -.3 ? 'hinten2' : 'vorn';
    return { q: qz, kopf: !!qz.k, type2: q2 && q2.hand, kk: q2 ? st01(ak, .1, .9) : 1, knick: kw2 ? kw2.knick : 0, s: sh, k: r.k, h: r.b, type: st.neu ? q.hand : q2 && ak < .5 ? q2.hand : q.hand, typ2: q2 ? q2.hand : null, zielTyp: q.hand, d, S, eb, ang: Math.atan2(r.b[1] - r.k[1], r.b[0] - r.k[0]), kurz: Math.hypot(r.b[0] - r.k[0], r.b[1] - r.k[1]) }; };
  const arme = { L: arm(-1), R: arm(1) };
  if (st.neu) for (const S of ['L', 'R']) { const a = arme[S], b = arme[S === 'L' ? 'R' : 'L'], he = st.held && st.held[b.S]; if (a.q.hand !== 'stift' || !a.q.o4 || !he || he.ho.lage !== 'liegt') continue; /* Stiftspitze liegt auf dem Papier */ const inn = a.d * s > .85 || z < -.2, soll = (inn === a.d < 0 ? 152 : 28) * D, wr = v => Math.atan2(Math.sin(v), Math.cos(v)); if (st.held[S]) st.held[S].ho.innen = inn;
    const zi = HA.aufUnterlage(b, he, [st.federX || 0, 33 + (st.federY || 0) * .7], HS, s, z); let fa = a.ang; for (let i = 0; i < 6; i++) { const kn = cl(wr(soll - fa), -1.5, 1.5), wi = fa + kn, p = HA.handpunkt([0, 0], fa, a.d, HA.GRIFFE.stift.bei, HS, s, z, inn, wi), g = ik3(a.s, [zi[0] - p[0], zi[1] - p[1], a.h[2]], B.arm[0], B.arm[1], inn && z > -.2 ? [-a.d * .4, .8, 0] : [a.d * (.9 * z + .35 * Math.abs(s)), .3, -.5 * z]); a.k = g.k; a.h = g.b; fa = a.ang = Math.atan2(g.b[1] - g.k[1], g.b[0] - g.k[0]); a.kurz = 99; a.knick = cl(wr(soll - fa), -1.5, 1.5) / D * a.d; } }
  for (const a of [arme.L, arme.R]) if (a.kurz < 26) a.ang = lerp(Math.PI / 2 + (nah ? 0 : 0), a.ang, cl(a.kurz / 26));
  const farbeHand = a => sp.handFarbe && sp.handFarbe[a.S] || sp.handschuh || skin, haut4 = (a, x = {}) => { // Hand samt Gegenstand (haende.js)
    const T = a.type === 'griff' ? 'kraft' : a.type, stift = T === 'stift' ? 'stift' : undefined, he = st.held && st.held[a.S], r = HA.hand(c, { ...a, type: HA.HAND[T] ? T : 'relax', type2: a.type2 === 'griff' ? 'kraft' : HA.HAND[a.type2] ? a.type2 : a.type2 && 'relax', k: a.kk }, { s, z, t, w, HS: sp.handschuh ? HS * 1.3 : HS, haut: farbeHand(a), held: he || null, schw: (st.schwH || 0) * .5, knick: a.knick * a.d, griff: T === 'kraft' ? 'kraft' : stift, ...(sp.handschuh ? { gelenk: 1 } : {}), ...x }); a.fass = r.fass; a.spitze = r.spitze; a.wi = r.wi;
    if (sp.farbstreifen) for (const f of sp.farbstreifen) if (f.wo === 'hand' + a.S && x.wo !== 'hinten') FL.handfarbe(c, f, r.hand, r.wi, HS, st); return r; };
  const malArm = a => { const f = (a.d < 0 ? sp.sleeveL : sp.sleeveR) || sp.sleeve || sp.top || '#ff8a1f';
    if (sp.short) { tube(c, a.s, a.k, a.h, B.aw * .72, skin); tube(c, a.s, [lerp(a.s[0], a.k[0], .4), lerp(a.s[1], a.k[1], .4)], [lerp(a.s[0], a.k[0], .62), lerp(a.s[1], a.k[1], .62)], B.aw * 1.02, f); }
    else { tube(c, a.s, a.k, a.h, B.aw, f); if (sp.outfit === 'track') line(c, [a.s, a.k, a.h], 7, '#ffffff'); if (sp.farbstreifen) for (const q of sp.farbstreifen) if (q.wo === 'aermel' + a.S) FL.aermelfarbe(c, q, a, B.aw); c.save(); c.translate(a.h[0], a.h[1]); c.rotate(a.ang); shape(c, rr(-6, -B.aw * .54, 18, B.aw * 1.08, 7), sp.cuff || shade(f, -.12), { lw: 7, shW: 8 }); c.restore(); }
    if (st.neu) { if (!a.ohneHand) haut4(a); return; }
    const hx = a.h[0] + Math.cos(a.ang) * 16, hy = a.h[1] + Math.sin(a.ang) * 16, hd = Math.abs(s) > .5 ? sgn(s) : a.d * sgn(z), g = st.held && st.held[a.S], G = () => { c.save(); c.translate(hx, hy); g.draw(c, a.ang); c.restore(); };
    if (g && g.under) G(); if (sp.koerper2) hand3(c, a, hx, hy, st.handM ? st.handM[a.S] : hd, HS, skin, ak, hip[0]); else hand(c, a.type, hx, hy, a.ang, hd, sp.handschuh ? HS * 1.42 : HS, sp.handFarbe && sp.handFarbe[a.S] || sp.handschuh || skin); /* handFarbe: { L, R } faerbt eine Hand, z. B. grau */ if (g && !g.under) G(); };
  const zwei = st.neu && arme.R.q.trag ? arme.R.q : null, schreibt = arme.L.q.hand === 'stift' && arme.L.q.o4 ? 'L' : arme.R.q.hand === 'stift' && arme.R.q.o4 ? 'R' : null, ebene = e => { for (const d of schreibt ? (schreibt === 'L' ? [1, -1] : [-1, 1]) : reihe) { const a = arme[seite(d)]; if (a.eb === e && !zwei) malArm(a); } if (zwei) tragen(e); };
  // Beide Haende tragen etwas: Arm - Gegenstand - Finger, je nach Blickrichtung
  const tragen = e => {
    const he = st.held && st.held.B, T = d => trag(zwei, d), hinter = T(1).C[2] < 0, vonVorn = hinter ? z < -.2 : z >= -.2, sch = [0, 1].map(i => ['L', 'R'].reduce((u, S) => u + (arme[S].h[i] - koerperpunkt(T(S === 'L' ? -1 : 1).hand)[i]) / 2, 0)), ding = () => { if (!he) return; const C = koerperpunkt(T(1).C); c.save(); c.translate(C[0] + sch[0], C[1] + sch[1]); c.rotate(lean * .7 + (he.ho.rot || 0) * D); { const g = (he.ho.s || 1) * (T(1).s || 1); c.scale(g, g); } he.mal(c, { innen: true, dreh: w, sx: 1, trag: 1, M: T(1).M }); c.restore(); };
    const kante = d => { const q = T(d), p = koerperpunkt(q.rand), a = arme[seite(d)], u = q.wie === 'unten' ? -Math.PI / 2 : q.wie === 'oben' ? Math.PI / 2 : Math.atan2(-s * K * -d * .6, -d * (z >= 0 ? 1 : -1)); return { a, winkel: q.wie === 'krempe' ? u + d * .12 : u, ort: [p[0] + sch[0] - (q.wie === 'krempe' ? Math.cos(u) * 24 : 0), p[1] + sch[1] - (q.wie === 'krempe' ? 4 : 0)], griff: q.wie === 'krempe' ? 'platte' : 'kante', innen: q.wie === 'unten' ? d > 0 === z < 0 : q.wie === 'oben' ? d > 0 !== z < 0 : Math.cos(u) * d > 0 }; };
    const nahe = d => zwei.tr.wie !== 'oben' && (hinter ? d * s : -d * s) > .3, arm0 = a => { a.ohneHand = 1; malArm(a); a.ohneHand = 0; }, finger = (d, wo) => { const q = kante(d); haut4(q.a, { wo, winkel: q.winkel, ort: q.ort, griff: q.griff, innen: q.innen }); };
    const obenauf = T(1).C[1] < -B.th * .95; if (hinter && !vonVorn) { if (e === 'hinten2') { ding(); for (const d of reihe) if (d === -nah || Math.abs(s) < .4) malArm(arme[seite(d)]); } else if (e === 'mitte' && Math.abs(s) >= .4) malArm(arme[seite(nah)]); return; }
    if (!vonVorn) { if (e === 'hinten2') { ding(); for (const d of reihe) { arm0(arme[seite(d)]); haut4(arme[seite(d)], { innen: d * s > 0 }); } } return; }
    if (e !== (obenauf || zwei.tr === V4.tuer_tragen && z > .8 ? 'vorn' : 'mitte')) return;
    for (const d of reihe) if (!nahe(d)) { arm0(arme[seite(d)]); finger(d, 'hinten'); }
    ding(); for (const d of reihe) if (!nahe(d) && Math.abs(z) > .25) finger(d, 'vorn');
    for (const d of reihe) if (nahe(d)) { const a = arme[seite(d)], q = T(d); arm0(a); if (q.wie === 'krempe') { const n = kante(d); haut4(a, { winkel: n.winkel, ort: n.ort, griff: 'platte', innen: false }); } else haut4({ ...a, type: 'flach', type2: null }, { innen: false }); }
  };
  const rucksack = (vorn) => { if (!sp.backpack) return; const f = sp.backpack, W2 = B.tw; c.save(); c.translate(hip[0], hip[1]); c.rotate(lean);
    if (!vorn && z > -.25) shape(c, rr(lerp(-W2 * .66, s > 0 ? -W2 * .86 : W2 * .06, s2), -B.th * .97, lerp(W2 * 1.32, W2 * .8, s2), B.th * .8, 34), f);
    if (vorn && z <= -.25) shape(c, rr(-W2 * .46 - s * W2 * .3, -B.th * .98, W2 * .92, B.th * .86, 34), f);
    if (vorn && z > -.25) { const k = new Wickel(c, zylinder(w, W2 * .52, W2 * .4)); for (const d of [-1, 1]) { const p = [[d * W2 * .32, -B.th + 4], [d * W2 * .4, -B.th * .7], [d * W2 * .42, -B.th * .35]]; line(k, p, 24); line(k, p, 13, f); } } c.restore(); };
  // --- Zeichenreihenfolge ---
  const kleid = wo => { if (sp.koerperteil) { c.save(); sp.koerperteil(c, wo, { hip, neck, B, dreh: w, lean, t, st, sp, sitz: !!lp.sitz, knie, aL: arme.L, aR: arme.R, zyl: (a, b) => new Wickel(c, zylinder(w, a, b)) }); c.restore(); } }; // eigene Kleidungsstuecke der Figur: 'hinten' | 'mitte' | 'vorn'
  kleid('hinten'); if (st.behind) st.behind(c, { hip, neck, B, dreh: w });
  if (sp.cape) shape(c, smooth([[neck[0] - 60 * Math.abs(z) - 20, neck[1]], [neck[0] + 60 * Math.abs(z) + 20, neck[1]], [neck[0] + 120 * Math.abs(z) - s * 160 + Math.sin(t * 6) * 20, hip[1] + 90], [neck[0] - 120 * Math.abs(z) - s * 200 + Math.sin(t * 6 + 1) * 20, hip[1] + 90]]), sp.cape);
  if (lp.kipp) { // Kontaktschatten: weich unter Gesaess und beiden Schuhen, damit niemand ueber dem Boden schwebt
    const fleck = (x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(14,8,24,${a})`); g.addColorStop(.55, `rgba(14,8,24,${a * .62})`); g.addColorStop(1, 'rgba(14,8,24,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
    if (st.legs === 'sitboden') fleck(hip[0] + s * B.tw * .15, 4, B.tw * 1.05, 40, .62);
    for (const S of ['L', 'R']) { const q = lp[S]; if (q[1] < 4) fleck(hip[0] + q[0] * z + q[2] * s + s * 26, (q[2] * z - q[0] * s) * lp.kipp + 4, B.lw * 1.25, 21, .6); } }
  rucksack(false); ebene('hinten2'); ebene('hinten'); const beineVorn = lp.vorn && z > -.1; if (!beineVorn) for (const d of reihe) bein(d);
  c.save(); c.translate(hip[0], hip[1]); c.rotate(lean); c.scale(1 + br * (le ? .012 : 0), 1 + br * (le ? .014 : .006)); shape(c, rr(-B.hr * .2 + s * B.hr * .02, -B.th - B.hr * .3, B.hr * .4, B.hr * .42, 12), skin, { shW: 16, shC: 'rgba(90,50,190,.35)', hi: false });
  const S = lp.sitz && !lp.vorn ? { L: [knie.L[0] - hip[0], knie.L[1] - hip[1]], R: [knie.R[0] - hip[0], knie.R[1] - hip[1]] } : null; rumpf(c, sp, B, { ...st, legsw: lp.schwung }, t, w, S); c.restore(); if (beineVorn) for (const d of reihe) bein(d);
  kleid('mitte'); rucksack(true); if (st.mid) st.mid(c, { hip, neck, B, dreh: w }); if (st.nah && Math.abs(s) < .3) st.nah(c, { hip, neck, B, dreh: w }); ebene('mitte'); if (st.nah && Math.abs(s) >= .3) st.nah(c, { hip, neck, B, dreh: w });
  const ht = lean * .5 + (st.tilt + Math.sin(t * 1.3 + (sp.seed || 1) * 2) * 1.1 * W0) * D, h0 = dr([0, -B.hr * .9], ht), hc = [neck[0] + h0[0] + s * B.hr * .05, neck[1] + h0[1] - (st.talk || 0) * (le ? 4 : ru ? 1.2 : 3)];
  c.save(); c.translate(hc[0], hc[1]); c.rotate(ht); c.scale(ks, ks); st.kopfHoch = -hc[1] / ks; kopf2(c, sp, st, t, W); if (st.overHead) st.overHead(c); c.restore();
  ebene('vorn'); ebene('kopf'); kleid('vorn'); if (st.front) st.front(c, { hip, neck, B, head: hc, aL: arme.L, aR: arme.R, dreh: w }); c.restore();
  return { head: hc, hip, neck, handL: arme.L.h, handR: arme.R.h, spitzeL: arme.L.spitze, spitzeR: arme.R.spitze, ruck: st.ruck ? st.ruck.h : 0, B, tempo: lp.tempo || 0, nah: seite(nah) };
}
// ---------- Spiel: aus den Optionen eines Shots die Werte fuer genau diesen Zeitpunkt machen (keine Zufallszahlen, kein Gedaechtnis) ----------
// h = { tt, kf, isKf, ort(t) -> [x, y, Einheiten je Pixel] oder null }
function spiel(st, o, h) {
  const { tt, kf, isKf } = h, ru = !!o.ruhig, zahl = (v, t, d) => v === undefined ? d : isKf(v) ? kf(v, t) : v, glatt = x => x * x * (3 - 2 * x);
  const drehBei = t => o.dreh !== undefined ? zahl(o.dreh, t, 0) : st.back ? 180 : zahl(o.yaw, t, 0) * 85;
  const blick = t => isKf(o.look) ? kf(o.look, t, 'out') : o.look || [0, 0];
  st.v2 = 1; st.ruhig = ru; st.dreh = drehBei(tt); st.kopf = 0; let W = st.dreh; const fest = o.kopf !== undefined;
  if (fest) W += zahl(o.kopf, tt, 0);
  if (ru) {
    if (!fest) { let x = 0, y = 0; const n = 8; for (let i = 0; i < n; i++) { const b = blick(tt - .08 - i * .035); x += b[0] / n; y += b[1] / n; } W += x * 22; st.pitch += y * .3; st.look = [st.look[0] - x * .3, st.look[1] - y * .15]; } // Augen zuerst, Kopf folgt
    if (isKf(o.dreh) || isKf(o.yaw)) { let q = 0; for (let i = 0; i < 6; i++) q += drehBei(tt - .05 - i * .035) / 6; st.dreh = fest ? q : W - cl(W - q, -42, 42); st.look = [st.look[0] + cl((drehBei(tt + .1) - drehBei(tt)) / 40, -.6, .6), st.look[1]]; } // Kopf dreht zuerst, Koerper kommt nach
    st.squash = zahl(o.squash, tt, 0);
    const wechsel = (l, dauer) => { if (!isKf(l)) return null; let i = 0; while (i + 1 < l.length && tt >= l[i + 1][0]) i++; if (!i) return null; const bis = l[i + 1] ? l[i + 1][0] - l[i][0] : 9, u = (tt - l[i][0]) / Math.min(dauer, bis); return u < 1 ? { alt: l[i - 1][1], u } : null; };
    const a = wechsel(o.arms, .38); if (a) { st.arms2 = a.alt; st.armsK = a.u < .22 ? -.07 * Math.sin(a.u / .22 * Math.PI / 2) : lerp(-.07, 1, 1 - Math.pow(1 - (a.u - .22) / .78, 2.6)); } else { st.arms2 = null; st.armsK = 1; }
    const l = wechsel(o.legs, .36); if (l) { st.legs2 = l.alt; st.legsK = glatt(l.u); } else { st.legs2 = null; st.legsK = 1; }
    const e = wechsel(o.emo, .24); if (e) { st.emo2 = e.alt; st.emoK = glatt(e.u); }
  }
  st.kopf = cl(norm(W - st.dreh), -100, 100);
  // Leben (ENGINE.md, "Version 3: Bewegung"): Ausholen, Nachfedern, Stauchen und Strecken, Haare und Stoff schwingen nach. Alles nur aus der Zeit gerechnet, deshalb bei jeder Bildrate gleich.
  if (o.leben && !st.noidle) {
    st.leben = 1; const n = o.leben === true ? 1 : o.leben;
    const zuletzt = l => { if (!isKf(l)) return null; let i = 0; while (i + 1 < l.length && tt >= l[i + 1][0]) i++; return i ? { alt: l[i - 1][1], t: tt - l[i][0], bis: l[i + 1] ? l[i + 1][0] - l[i][0] : 9 } : null; };
    const a = zuletzt(o.arms); if (a) { const D0 = Math.min(1.25, a.bis), u = a.t; if (u < D0) { const aus = .13, x = Math.max(0, u - aus) * Math.min(1, 1.25 / D0) ; st.arms2 = a.alt; const f = 1 - Math.exp(-7.2 * x) * (Math.cos(10.5 * x) + .5 * Math.sin(10.5 * x)), rest = st01(u, D0 * .72, D0); st.armsK = u < aus ? -.13 * n * Math.sin(u / aus * Math.PI / 2) : lerp(lerp(-.13 * n, 1, f), 1, rest); if (Math.abs(st.armsK - 1) < 1e-4) st.armsK = .9999; } else { st.arms2 = null; st.armsK = 1; } }
    // Stoss t Sekunden nach einem Wechsel: erst kurz stauchen, dann strecken, dann ausfedern
    const stoss = t => t < -.12 || t > 1.1 ? 0 : t < 0 ? .75 * Math.sin((t + .12) / .12 * Math.PI / 2) : .75 * Math.exp(-5.5 * t) * Math.cos(15 * t);
    let q = 0; for (const [l, m] of [[o.arms, .045], [o.emo, .03], [o.legs, .05]]) if (isKf(l)) for (let i = 1; i < l.length; i++) if (typeof l[i][1] !== 'number') q += m * stoss(tt - l[i][0]);
    st.squash = (st.squash || 0) + cl(q, -.07, .07) * n;
    // Traegheit: Geschwindigkeit der letzten .8 s, gedaempft gefedert. X = Blickwinkel, P = Ort
    const dx = .04, N = 20, X = t => drehBei(t) + zahl(o.kopf, t, 0), ker = s => Math.exp(-4.6 * s) * Math.sin(9.5 * s + .35), P = h.ort ? t => { const p = h.ort(t); return p[0] / p[2]; } : null; let vd = 0, vp = 0;
    for (let i = 0; i < N; i++) { const s = i * dx, k = ker(s) * dx, t = tt - s; vd += (X(t) - X(t - dx)) / dx * k; if (P) vp += (P(Math.max(0, t)) - P(Math.max(0, t - dx))) / dx * k; }
    const gang = /walk|run/.test(String(st.legs)) && st.weg !== undefined ? Math.sin(tt * 11) : 0;
    st.schwH = cl(vd * .55 + vp * .06, -16, 16) * n + (Math.sin(tt * 1.5 + (h.seed || 1) * 3) * 1.5 + Math.sin(tt * 2.6 + (h.seed || 1)) * .7) * n; // dazu ein Hauch Wind
    st.schwL = cl(vd * -.07, -4, 4) * n; st.schwK = cl(vd * .06, -4, 4) * n; st.schwA = cl(vd * .5, -9, 9) * n;
    if (!isKf(o.look)) { const s = (h.seed || 1) * 5.3, z = tt * .9 + s, i = Math.floor(z), f = st01(z - i, 0, .16), r = j => [Math.sin(j * 12.9898 + s) * .16, Math.sin(j * 78.233 + s) * .07], A = r(i - 1), Q = r(i); st.look = [st.look[0] + lerp(A[0], Q[0], f), st.look[1] + lerp(A[1], Q[1], f)]; } // Augen springen alle gut 1 s ein wenig weiter
  }
  // Zwinkern beim Drehen, bei grossen Blickspruengen und (ruhig) beim Wechsel des Ausdrucks
  let zw = 0; const versatz = o.blinz !== undefined ? o.blinz : ((h.seed || 1) * .37 % 1) * .3; const auf = t0 => { const u = (tt - t0 - versatz) / .2; // jede Figur blinzelt zu ihrem eigenen Zeitpunkt
    if (u > 0 && u < 1) zw = Math.max(zw, Math.sin(u * Math.PI)); };
  if (!st.freezeFace && !o.noblink) { for (const l of [o.dreh, o.kopf]) if (isKf(l)) for (let i = 1; i < l.length; i++) if (Math.abs(l[i][1] - l[i - 1][1]) > 20) auf(l[i - 1][0] + .06); if (ru && isKf(o.look)) for (let i = 1; i < o.look.length; i++) if (Math.abs(o.look[i][1] - o.look[i - 1][1]) > .9) auf(o.look[i - 1][0] + .03); if (ru && isKf(o.emo)) for (let i = 1; i < o.emo.length; i++) if (o.emo[i][1] !== o.emo[i - 1][1]) auf(o.emo[i][0] - .05); }
  st.zwinker = zw;
  if (h.neu) { const kfD = isKf(o.dreh) || isKf(o.yaw), da = t => { if (!kfD) return st.dreh; let q = 0; for (let i = 0; i < 6; i++) q += drehBei(t - .05 - i * .035) / 6; return q; }, M = { L: 0, R: 0 }, n = kfD ? 14 : 1; for (let i = 0; i < n; i++) { const v = da(tt - i * .016); M.L += DAUMEN(v, -1) / n; M.R += DAUMEN(v, 1) / n; } st.handM = M; }
  // Schritte aus dem zurueckgelegten Weg: die Fuesse rutschen nicht
  if (h.ort && o.freq === undefined) { const dt = 1 / 30, bis = Math.max(0, tt), n = Math.ceil(bis / dt); let weg = 0, p = h.ort(0); for (let i = 1; i <= n; i++) { const t = Math.min(bis, i * dt), q = h.ort(t), dx = (q[0] - p[0]) / q[2], dy = (q[1] - p[1]) / q[2] * 2.2, w = drehBei(t) * D, sx = Math.sin(w) * (o.flip ? -1 : 1), v = dx * sx + dy * Math.cos(w); weg += Math.max(Math.hypot(dx, dy), Math.abs(dx) / Math.max(.5, Math.abs(sx))) * (v < -1e-6 ? -1 : 1); p = q; } st.weg = weg + (o.phase || 0) * 300; }
  return st;
}
module.exports = { V4, gehoer, drawChar, kopf2, Wickel, kugel, zylinder, morph, norm, gesicht, st01, H2, A3, spiel };
