// Folge 10, Teil D: gemeinsame Bausteine fuer 21 bis 24.   const D = require('./_teil_d')(H)
//   D.klinke(k, { du, mama, faden, hocker })   21: DU haengt an der Klinke, Mama sitzt, die Gruene geht durch den Schlitz  -> { du, m }
//   D.arme(k, { n, koerper, mama, schnur, arme })   22: DUs Arme durch den Schlitz (nie mehr als zwei), Mama auf dem Hocker  -> { a, m }
//   D.sitz(k, o)   nur Mama auf dem Hocker
//   H.voll(k, 'd_schlitznah', { ... })   22: Tuer als Kante, DUs Arme von links durch den Schlitz, Mamas Haende um seine Gelenke, ihr Kragen. Ersetzt in 22 die e10_schlitznah.
//      Alle Zahlen duerfen Verlaeufe sein ([[Anker, Wert, ease], ...]).
//      arme 0..2     1 = rechter Arm (oben, Knoten der Gruenen) ist durch, 2 = beide. Dazwischen schiebt sich der Arm von links ein, Hand immer nach rechts (4 bis 8 Bilder, 'out')
//      griff 0..1    Mamas Haende kommen von unten und schliessen sich um die Gelenke (bei einem Arm beide um den einen)       los 0..1  sie gehen auf und sinken
//      taste 0..1    DUs untere Hand: 0 beim Knopf, 1 am (zweiten) Loch                    tasten 0..1  Finger suchen
//      zu 0..1       Jacke geht zu, der Knopf kommt bei etwa .55 durch                     sitz 'schief' (Vorgabe: zweites Loch, das oberste bleibt leer) | 'recht'
//      dick          die Gruene von DUs rechtem Gelenk zu Mama, innen; 2 dick, 1 Paketschnur, 0 grauer Faden, false = keine
//      faden2        zweiter Faden (Dicke, sonst false): Knoten bei Mama, Schlaufe an DUs linkem Gelenk; auf1 0..1 schnellt von Mama heran
//      Ausschnitt: cam x hoechstens 1920 - 960 / Zoom, sonst sieht man rechts den Bildrand der Requisite.
//      Mamas Unterarme sind hier nackt (Aermel hoch); an der Figur dazu sp: { short: 1 }, extra: { aermel: 0 } (extra.aermel krempelt nur den fernen Arm hoch)
//      Punkte im Bild (Bildmitte 0/0): Knopf (560, 25), leeres Loch bei zu 1 etwa (560, -86), Schlitz (-140, 0)
module.exports = H => {
  schlitznah(H);
  const HOCKER = [.75, .15, 0];
  const sitz = (k, o = {}) => { const { hocker = HOCKER, ...q } = o; if (hocker) k.prop('e10_hocker', { welt: hocker }); return H.sitz(k, 'mama10s', H.PL.TU.MAMA, q); };
  const klinke = (k, o = {}) => { if (o.hocker !== false) k.prop('e10_hocker', { welt: o.hocker || HOCKER }); const du = H.klinke(k, o.du || {}), m = o.mama === false ? null : H.sitz(k, 'mama10s', H.PL.TU.MAMA, o.mama || {}); if (m) H.faden(k, du, m, o.faden || {}); return { du, m }; };
  const arme = (k, o = {}) => { k.prop('e10_hocker', { welt: o.hocker || HOCKER }); const a = H.arme(k, { n: 2, koerper: o.koerper || 1, ...(o.arme || {}), ...(o.n === undefined ? {} : { n: o.n }) }), m = H.sitz(k, 'mama10s', H.PL.TU.MAMA, o.mama || {}); if (a && o.schnur !== false) H.schnur(k, [a, 'rechts'], [m, 'links'], { farbe: 'gruen', dick: 2, ...(o.schnur || {}) }); return { a, m }; };
  return { sitz, klinke, arme, HOCKER };
};

function schlitznah(H) {
  const { T, F, D, lerp, gl, fl } = H.U10, { P, shape, line, rr, ell, smooth, poly, col, shade, INK, rnd, clamp } = T, { hg, kragen, finger, breit, WER } = H, { strang, kringel } = H, HAUT = WER.mama.haut;
  const eins = (c, Q, f, lw) => { c.lineJoin = c.lineCap = 'round'; for (const p of Q) { c.beginPath(); p(c); c.lineWidth = lw * 2; c.strokeStyle = col(INK); c.stroke(); } for (const p of Q) fl(c, p, f); };
  const kapsel = (x, y, ang, L, w) => q => { const a = ang * D, X = Math.cos(a), Y = Math.sin(a), n = 8; for (let i = 0; i <= n; i++) { const b = a + Math.PI / 2 + Math.PI * i / n, p = [x + Math.cos(b) * w / 2, y + Math.sin(b) * w / 2]; i ? q.lineTo(...p) : q.moveTo(...p); } for (let i = 0; i <= n; i++) { const b = a - Math.PI / 2 + Math.PI * i / n; q.lineTo(x + X * L + Math.cos(b) * w * .47, y + Y * L + Math.sin(b) * w * .47); } q.closePath(); };
  const nagel = (c, x, y, ang, L, w, h) => { c.save(); c.translate(x, y); c.rotate(ang * D); shape(c, rr(L - w * .28, -w * .27, w * .56, w * .54, w * .24), shade(h, .36), { lw: 4, sh: false }); c.restore(); };
  const kurve = P => { const o = [], n = 14; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; for (let j = i ? 1 : 0; j <= n; j++) { const u = j / n, v = u * u, w = v * u; o.push([0, 1].map(m => .5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * v + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * w))); } } return o; };
  P.reg('d_schlitznah', (c, o, t) => { hg(c, 'tuer', 4); const z01 = (v, d) => clamp(v === undefined ? d : v), ar = clamp(o.arme === undefined ? 2 : o.arme, 0, 2), gr = gl(z01(o.griff, 0)), los = gl(z01(o.los, 0)), zu = z01(o.zu, 0), z = gl(zu), ta = gl(z01(o.taste, 0)), su = o.tasten || 0, sitz = o.sitz || 'schief', S = .74, KX = 560, KY = 10, du = WER.du;
    fl(c, rr(-1000, -600, 860, 1200, 0), '#f3dfc2'); { const g = c.createLinearGradient(-1000, 0, -140, 0); g.addColorStop(0, 'rgba(255,240,205,.8)'); g.addColorStop(1, 'rgba(120,70,60,.28)'); c.fillStyle = g; c.fillRect(-1000, -600, 860, 1200); }
    // ihr Kragen: Schulter als Umriss, darin die Jacke
    c.save(); c.translate(KX, KY); c.scale(S, S); const rand = q => { q.moveTo(-400, -141); q.bezierCurveTo(-540, -112, -600, 0, -606, 180); q.bezierCurveTo(-612, 420, -600, 700, -600, 1000); };
    c.save(); c.beginPath(); rand(c); c.lineTo(1000, 1000); c.lineTo(1000, -900); c.lineTo(-620, -900); c.lineTo(-620, -330); c.lineTo(-400, -330); c.closePath(); c.clip(); kragen(c, { zu, sitz, kinn: .9 }); c.restore(); c.beginPath(); rand(c); c.lineWidth = 12 / S; c.lineCap = 'round'; c.strokeStyle = col(INK); c.stroke(); c.restore();
    // DUs Arme: feste Bahn von links durch den Schlitz bis zum Ziel, die Hand laeuft auf ihr nach rechts
    const dz = (1 - z) * 300, hub = sitz === 'schief' ? -150 * z : 0, atm = Math.sin(t * 1.9) * 2, fi = q => su * Math.sin(t * 6.5 + q) * 9;
    const spitze = [[KX - 34 - 62 * gl(clamp((zu - .75) * 4)) + fi(0) * .6, 28 + atm + fi(1) * .5], [lerp(KX + 80, KX + S * (dz - 6) + 14, ta) + z * 26 + fi(2), lerp(140, KY + S * (170 + hub) + lerp(28, 140, z), ta) - atm + fi(3)]];
    const arm = (i, u) => { if (u <= 0) return null; const y = i ? 44 : -34, X1 = spitze[i][0] - 172, Y1 = spitze[i][1], X = lerp(-1300, X1, clamp(u)), by = x => x < -110 ? y + Math.pow((-110 - x) / 930, 1.4) * (70 + i * 70) : y + (Y1 - y) * gl((x + 110) / (X1 + 110)), Y = by(X), w = Math.atan2(by(X) - by(X - 60), 60), p = []; for (let x = -1420; x < X - 30; x += 45) p.push([x, by(x)]); p.push([X - 30, by(X - 30)]);
      if (p.length > 1) { c.lineCap = 'butt'; c.lineJoin = 'round'; for (const [b, f, dy] of [[140, INK, 0], [118, du.stoff, 0], [24, 'rgba(255,255,255,.22)', -31]]) { c.beginPath(); p.forEach(([a, b2], n) => n ? c.lineTo(a, b2 + dy) : c.moveTo(a, b2 + dy)); c.lineWidth = b; c.strokeStyle = col(f); c.stroke(); } }
      c.save(); c.translate(X, Y); c.rotate(w * .8); shape(c, rr(-60, -66, 42, 132, 14), shade(du.stoff, -.15), { lw: 10, shW: 10 }); const f = [[50, -34, -8 + fi(i) * .5, 104, 46], [56, 2, 2 + fi(i + 2) * .5, 116, 46], [48, 38, 12 + fi(i + 4) * .5, 92, 44], [10, i ? -44 : 48, i ? -26 : 30, 96, 48]]; eins(c, [ell(24, 0, 66, 58), ...f.map(q => kapsel(...q))], du.haut, 9); for (const q of [f[0], f[1], f[3]]) nagel(c, ...q, du.haut); c.restore(); return { X, Y, w, by }; };
    const u1 = clamp(ar), u2 = clamp(ar - 1), B = arm(1, u2), A = arm(0, u1);
    // Mamas Haende: 0 am oberen Gelenk, 1 am unteren (solange nur ein Arm da ist: daneben am oberen)
    const um = B ? gl(clamp((u2 - .8) / .2)) : 0, auf = A ? (q => [q, A.by(q)]) : (q => [q, 0]), F0 = auf((A ? Math.min(A.X, spitze[0][0] - 172) : 320) - 190), F1a = auf((A ? A.X : 320) - 92), F1b = B ? [B.X - 104, B.by(B.X - 104)] : F1a, F1 = [0, 1].map(q => lerp(F1a[q], F1b[q], um));
    const faust = [F0, F1].map((q, i) => [q[0] + lerp(i ? 160 : -60, 0, gr) + los * (i ? 150 : 15), q[1] + lerp(760, 0, gr) + los * (i ? 200 : 240) + atm * .5 + (i ? Math.sin(um * Math.PI) * 60 : 0)]), dreh = i => (i ? .08 : .2) + los * .25, off = i => Math.max(los, i ? Math.sin(um * Math.PI) * .7 : 0), handg = i => { const s = i ? 1 : -1, a = dreh(i), lx = 66, ly = 128; return [faust[i][0] + s * (lx * Math.cos(a) - ly * Math.sin(a)), faust[i][1] + 12 + lx * Math.sin(a) + ly * Math.cos(a)]; };
    // Schnuere innen: von DUs Gelenk (Knoten bzw. Schlaufe) im Bogen zu Mamas Handgelenk
    const bahn = (H1, i, tief) => { const g = handg(i), a = [H1.X - 34, H1.Y + 4], p = [a]; if (a[0] < -200) { if (a[0] < -560) p.push([-430, 66]); p.push([-140, 52]); } else if (a[0] < 60) p.push([a[0] + 60, a[1] + 60]); const v = Math.max(a[0], 60); if (gr < .5) p.push([lerp(v, 420, .55) + 40, 250], [410, 480], [420, 720]); else { const e = [g[0] - (i ? 44 : -44), g[1] + 6]; const q = 1 - clamp(Math.abs(e[0] - v) / 150); p.push([v - 14 - q * 34, lerp(a[1], e[1], .5)], [lerp(v, e[0], .4) - 6 - q * 44, Math.max(a[1], e[1]) + tief * (1 - q * .85)], e); } return kurve(p); };
    const ring = (H1, art, d) => { c.save(); c.translate(H1.X - 34, H1.Y); c.rotate(H1.w * .8 - Math.PI / 2); kringel(c, art, 'gruen', d, breit(d) * .8, 128, { locker: .3, fein: 1.2 }); c.restore(); }, fl0 = d => ({ farbe: 'gruen', dick: d, w: breit(d) * .8 });
    const d1 = o.dick === undefined ? 2 : o.dick, d2 = o.faden2 === undefined ? false : o.faden2, L1 = A || { X: -1300, Y: 40, w: 0 };
    if (gr > 0) for (const i of [0, 1]) { const e = off(i); c.save(); c.translate(...faust[i]); if (!i) c.scale(-1, 1); c.rotate(dreh(i)); eins(c, [poly([[-6, 66], [88, 30], [290, 640], [150, 680]])], HAUT, 10); eins(c, [ell(30, 60, 78, 62, .5)], HAUT, 9); for (let j = 0; j < 4; j++) finger(c, -40 + j * 38, 50 - j * 3, lerp(-94, -118 + j * 18, e), lerp(142, 172, e), 46, HAUT, { nagel: 1 }); c.restore(); }
    if (d1 !== false) strang(c, bahn(L1, 1, lerp(70, 105, clamp(d1 / 2))), fl0(d1)); if (d2 !== false && B) { let p = bahn(B, 0, 130).reverse(); const u = clamp(o.auf1 === undefined ? 1 : o.auf1); if (u > 0) { p = p.slice(0, Math.max(2, Math.ceil(p.length * u))); strang(c, p, fl0(d2)); if (u >= 1) ring(B, 'schlaufe', d2); } }
    if (gr > .5) for (const i of [0, 1]) { c.save(); c.translate(...faust[i]); if (!i) c.scale(-1, 1); c.rotate(dreh(i)); const band = (art, d) => { c.save(); if (art === 'band') { c.beginPath(); poly([[-6, 66], [88, 30], [290, 640], [150, 680]])(c); c.clip(); } c.translate(66, 128); c.rotate(-.33); kringel(c, art, 'gruen', d, breit(d) * .8, 112, { fein: 1.2 }); c.restore(); }; if (i && d1 !== false) band('band', d1); if (!i && d2 !== false) band('knoten', d2); c.restore(); }
    if (d1 !== false && A) ring(A, 'knoten', d1);
    // die Tuer als Kante mit Schlitz (vorn)
    for (const e of [-1, 1]) { c.save(); c.scale(1, e); shape(c, rr(-190, -720, 100, 590, 6), '#a8623a', { lw: 12, shW: 24 }); line(c, [[-150, -700], [-154, -150]], 6, 'rgba(80,35,20,.3)'); shape(c, rr(-216, -206, 152, 84, 14), F.MESSING, { lw: 11, shW: 16 }); for (let i = 0; i < 15; i++) line(c, [[-196 + i * 8, -124], [-196 + i * 8 + (rnd(i) - .5) * 10 + (A && A.X > -250 ? 12 : 0), -80 + rnd(i + 3) * 16]], 7, i % 3 ? '#2c2838' : '#4a4558'); c.restore(); } });
}
