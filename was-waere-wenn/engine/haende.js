// Haende ab Folge 11 (ENGINE.md, "Version 4"): immer fuenf Finger, Daumen auf der richtigen Seite, Finger VOR und HINTER dem Gegenstand.
// Handraum: Ursprung Handmitte, +y = Fingerrichtung, +x = Daumenseite. Jede Haltung gibt es als v (man sieht die Handflaeche) und r (man sieht den Handruecken).
// Teile: D Daumen, Z Zeige-, M Mittel-, R Ringfinger, K kleiner Finger, P Handteller. ord = von hinten nach vorn, weg = diese Teile liegen hinter dem Gegenstand.
const R1 = require('./rig'), { INK, col, shade, ell } = R1, D_ = Math.PI / 180;
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sgn = v => v < 0 ? -1 : 1;
const g = (x, y, a1, l1, a2, l2, w) => { const p = [x + Math.sin(a1 * D_) * l1, y + Math.cos(a1 * D_) * l1]; return [[x, y], p, [p[0] + Math.sin(a2 * D_) * l2, p[1] + Math.cos(a2 * D_) * l2], w]; }; // Finger aus zwei Gliedern: Ansatz, Winkel (0 = geradeaus, + = zum Daumen), Laenge
const FL = ['D', 'Z', 'M', 'R', 'K'], P0 = [0, 7, 25, 24];
const H = (D, Z, M, R, K, x = {}) => ({ D, Z, M, R, K, P: x.P || P0, ord: x.ord || 'KRMZPD', weg: x.weg || '', fest: x.fest || '' }); // fest = Daumen/Finger mit Kante auf dem Teller (kein weicher Uebergang)
// Bausteine: eingerollte Finger von der Flaeche (liegen auf dem Teller) und vom Ruecken (nur die Knoechel stehen vor)
const eR = { K: [[-16, 14], [-17, 24], [-15, 27], 12.5], R: [[-6, 18], [-6, 28], [-6, 31], 14], M: [[5, 18], [5, 30], [5, 32.5], 14.5], Z: [[16, 16], [16, 28], [16, 30], 14.5] };
const eV = { K: [[-16, 28], [-16, 24], [-14, 13], 12], R: [[-6, 32], [-6, 26], [-5, 13], 13.5], M: [[5, 33.5], [5, 27], [5, 13], 14], Z: [[16, 31], [16, 26], [15, 13], 14] };
const DV = [[21, -2], [28, 11], [9, 20], 14.5], DR = [[16, 2], [26, 12], [23, 25], 14.5]; // Daumen quer vor der Faust | schaut nur seitlich hervor
const offen = [g(-15, 17, -24, 14, -20, 12, 12), g(-6, 21, -9, 18, -7, 16, 14), g(5, 22, 3, 20, 3, 17, 14.5), g(15, 19, 15, 18, 13, 15, 14)];
const HAND = {
  open: { v: H(g(18, 2, 62, 16, 44, 14, 15), offen[3], offen[2], offen[1], offen[0]), r: H(g(18, 2, 62, 16, 44, 14, 15), offen[3], offen[2], offen[1], offen[0]) },
  flach: { v: H(g(19, 2, 40, 16, 14, 14, 15), g(16, 19, 5, 17, 2, 15, 14), g(5.5, 22, 1, 20, 0, 17, 14.5), g(-5.5, 21, -2, 18, 0, 16, 14), g(-16, 17, -5, 14, 0, 12, 12)) },
  relax: { v: H(g(18, 2, 34, 15, 8, 13, 15), g(15, 18, 8, 12, -4, 9, 14), g(5, 21, 2, 14, -6, 10, 14.5), g(-6, 20, -4, 13, -6, 9, 14), g(-16, 16, -9, 10, -8, 8, 12)), r: H(g(17, 4, 26, 14, 2, 13, 15), g(15, 18, 4, 12, -8, 10, 14), g(5, 21, 0, 14, -8, 11, 14.5), g(-6, 20, -5, 13, -8, 10, 14), g(-16, 16, -10, 10, -10, 9, 12), { ord: 'DKRMZP' }) },
  fist: { v: H(DV, eV.Z, eV.M, eV.R, eV.K, { ord: 'PKRMZD', fest: 'D' }), r: H(DR, eR.Z, eR.M, eR.R, eR.K, { ord: 'DKRMZP' }) },
  // Knoechel des Zeige- und Mittelfingers stehen vor
  klopfen: { v: H([[21, -2], [29, 10], [17, 23], 14.5], [[16, 37], [16, 30], [15, 15], 14.5], [[5, 41], [5, 32], [5, 15], 15], [[-6, 35], [-6, 28], [-5, 14], 13.5], [[-16, 29], [-16, 24], [-14, 13], 12], { ord: 'PKRMZD', fest: 'D' }), r: H([[16, 2], [27, 13], [25, 27], 14.5], [[15, 16], [16, 31], [16, 36], 14.5], [[5, 18], [5, 34], [5, 40], 15], eR.R, eR.K, { ord: 'DKRMZP' }) },
  point: { v: H([[21, -2], [28, 11], [10, 20], 14.5], g(15, 19, 2, 20, 1, 18, 14.5), eV.M, eV.R, eV.K, { ord: 'ZPKRMD', fest: 'D' }), r: H([[16, 2], [26, 11], [20, 22], 14.5], g(15, 18, 2, 21, 0, 18, 14.5), eR.M, eR.R, eR.K, { ord: 'DKRMZP' }) },
  drei: { v: H(DV.map((p, i) => i < 3 ? [p[0] - (i === 2 ? 14 : 0), p[1] + (i === 2 ? 2 : 0)] : p), g(15, 19, 24, 19, 22, 16, 14), g(5, 22, 2, 20, 2, 18, 14.5), g(-6, 21, -20, 18, -18, 16, 14), eV.K, { ord: 'RMZPKD', fest: 'D' }), r: H(DR, g(15, 19, 24, 19, 22, 16, 14), g(5, 22, 2, 20, 2, 18, 14.5), g(-6, 21, -20, 18, -18, 16, 14), eR.K, { ord: 'DKRMZP' }) },
  peace: { v: H([[21, -2], [27, 11], [-3, 21], 14.5], g(14, 19, 20, 19, 18, 17, 14), g(5, 22, -12, 21, -10, 17, 14.5), eV.R, eV.K, { ord: 'MZPKRD', fest: 'D' }), r: H(DR, g(14, 19, 20, 19, 18, 17, 14), g(5, 22, -12, 21, -10, 17, 14.5), eR.R, eR.K, { ord: 'DKRMZP' }) },
  thumb: { v: H(g(14, 6, 78, 20, 92, 17, 16), eV.Z, eV.M, eV.R, eV.K, { ord: 'DPKRMZ' }), r: H(g(12, 8, 80, 22, 92, 17, 16), eR.Z, eR.M, eR.R, eR.K, { ord: 'DKRMZP' }) },
  // --- Griffe ---
  kraft: { v: H([[21, -3], [29, 10], [15, 24], 14.5], [[16, 32], [16, 26], [15, 12], 14], [[5, 34.5], [5, 27], [5, 12], 14.5], [[-6, 33], [-6, 26], [-5, 12], 14], [[-16, 29], [-16, 24], [-14, 12], 12], { ord: 'PKRMZD', weg: 'P', fest: 'D' }), r: H([[16, 0], [28, 10], [25, 27], 14.5], eR.Z, eR.M, eR.R, eR.K, { ord: 'DKRMZP', weg: 'D' }) }, // Stange quer durch die Hand (y = 18)
  pinz: { v: H([[19, 2], [30, 22], [16, 44], 15], [[14, 20], [23, 38], [12, 51], 14], [[5, 22], [12, 41], [4, 51], 14], [[-6, 21], [-5, 36], [-4, 40], 13.5], [[-16, 16], [-17, 28], [-13, 33], 12], { ord: 'KRMZPD', weg: 'KRMZP' }), r: H([[17, 2], [29, 22], [18, 45], 15], [[14, 20], [23, 38], [13, 50], 14], [[5, 22], [11, 41], [4, 50], 14], [[-6, 21], [-5, 36], [-4, 40], 13.5], [[-16, 16], [-17, 28], [-13, 33], 12], { ord: 'DKRMZP', weg: 'D' }) }, // Spitzengriff bei (13, 47)
  platte: { v: H([[19, 2], [27, 18], [18, 35], 15], g(16, 19, 4, 16, 2, 14, 14), g(5.5, 22, 1, 19, 0, 16, 14.5), g(-5.5, 21, -2, 17, 0, 15, 14), g(-16, 17, -5, 13, 0, 11, 12), { ord: 'KRMZPD', weg: 'KRMZP' }), r: H([[17, 2], [27, 18], [20, 34], 15], g(16, 19, 4, 14, 0, 12, 14), g(5.5, 22, 1, 17, -2, 13, 14.5), g(-5.5, 21, -2, 15, -2, 12, 14), g(-16, 17, -5, 11, -2, 9, 12), { ord: 'DKRMZP', weg: 'D' }) }, // Kante liegt in der Hand (y ab 22)
  handy: { v: H([[20, -2], [30, 12], [24, 30], 15], [[17, 52], [17, 50], [16, 43], 13], [[5, 54], [5, 52], [5, 44], 13.5], [[-7, 53], [-7, 51], [-7, 43], 13], [[-18, 50], [-18, 48], [-17, 42], 11.5], { ord: 'PKRMZD', weg: 'P', fest: 'D' }), r: H([[17, 0], [31, 12], [30, 28], 15], [[16, 16], [18, 34], [16, 46], 14], [[5, 18], [6, 36], [5, 49], 14.5], [[-6, 18], [-6, 35], [-7, 48], 14], [[-16, 14], [-17, 30], [-18, 43], 12], { ord: 'DKRMZP', weg: 'D' }) }, // Geraet liegt quer im Teller (Mitte y = 30)
  stift: { v: H([[19, 2], [27, 24], [14, 45], 15], [[14, 20], [24, 38], [12, 53], 14], [[5, 22], [8, 42], [4, 55], 14], [[-5, 21], [-7, 34], [2, 42], 13.5], [[-14, 17], [-17, 29], [-7, 37], 12], { ord: 'KRMPZD', weg: 'KRMP' }) }, // Dreifinger-Griff: Daumen und Zeigefinger halten, Mittelfinger traegt. Spitze bei (9, 66)
  kante: { v: H([[14, -4], [27, 0], [36, 8], 15], [[16, 0], [16, 8], [16, 24], 14], [[5, 0], [5, 10], [5, 28], 14.5], [[-6, 0], [-6, 10], [-6, 27], 14], [[-17, 0], [-17, 8], [-16, 21], 12], { P: [0, -8, 24, 20], ord: 'DPKRMZ', weg: 'DP', fest: 'ZMRK' }) }, // von der Seite um eine Kante (Kante bei y = 2): Fingerkuppen liegen vorn auf
};
HAND.palm = { v: HAND.open.v, r: HAND.open.r }; HAND.grip = { v: HAND.fist.v, r: HAND.fist.r }; HAND.pointup = HAND.point; for (const n in HAND) if (!HAND[n].r) HAND[n].r = HAND[n].v;
// Griff je Gegenstand. griff = Haltung, bei = Punkt der Hand, der den Gegenstand haelt, an = dieser Punkt am Gegenstand (Einheiten des Gegenstands),
// lage: 'hand' (dreht mit der Hand, dreh = Winkel dazu) | 'steht' (bleibt aufrecht) | 'haengt' (haengt an der Hand und pendelt), s = Groesse in der Hand
const GRIFFE = {
  klinke: { p: 'tuerklinke', griff: 'pinz', bei: [13, 46], an: [-31, 0], lage: 'hand', dreh: 0, s: 1.35 },
  klinkefest: { p: null, griff: 'kraft' }, // an der Tuer: nur der Griff, die Klinke gehoert zur Kulisse
  holzkeil: { griff: 'pinz', bei: [13, 46], an: [-15, 4], lage: 'hand', dreh: 90, s: 1.5 },
  pinsel: { griff: 'kraft', bei: [0, 18], an: [0, 12], lage: 'hand', dreh: 90 }, zahnbuerste: { griff: 'kraft', bei: [0, 18], an: [0, 14], lage: 'hand', dreh: 90, s: 1.2 }, hammer: { griff: 'kraft', bei: [0, 18], an: [0, 22], lage: 'hand', dreh: 90 }, stab: { griff: 'kraft', bei: [0, 18], an: [0, 0], lage: 'hand', dreh: 90 },
  tasse: { p: 'cup', griff: 'kraft', bei: [2, 18], an: [44, 0], lage: 'steht', spiegel: 1, eng: 1 },
  tuete: { p: 'bag', griff: 'kraft', bei: [0, 20], an: [0, -62], lage: 'haengt' }, broetchentuete: { griff: 'kraft', bei: [0, 16], an: [0, 0], lage: 'haengt' },
  handy: { griff: 'handy', bei: [10, 30], an: [0, 3], lage: 'hand', dreh: 90, s: 1.45 },
  stift: { griff: 'stift', bei: [8, 74], an: [0, 0], lage: 'hand', dreh: 27, s: 1.3 },
  zettel: { griff: 'platte', bei: [6, 26], an: [0, 44], lage: 'steht', rand: 1 }, blatt: { griff: 'pinz', bei: [14, 47], an: [0, 0], lage: 'hand', dreh: 180 },
  klemmbrett: { griff: 'platte', bei: [4, 24], an: [0, 60], lage: 'steht', rand: 1 },
  hut: { griff: 'platte', bei: [10, 26], an: [92, 0], lage: 'steht', spiegel: 1, s: 1.36 }, klopapier: { griff: 'handy', bei: [0, 30], an: [6, 0], lage: 'steht', spiegel: 1, s: 1.3 },
  handscanner: { griff: 'kraft', bei: [0, 18], an: [0, 0], lage: 'steht', spiegel: 1 },
  fork: { griff: 'kraft', bei: [0, 18], an: [0, 30], lage: 'steht' }, icecream: { griff: 'kraft', bei: [0, 18], an: [0, 20], lage: 'steht' }, cookie: { griff: 'pinz', bei: [13, 46], an: [0, 14], lage: 'steht' }, balloon: { griff: 'kraft', bei: [0, 18], an: [0, 0], lage: 'steht' },
};
const AUCH = { tuerklinke: 'klinke', cup: 'tasse', bag: 'tuete', sheet: 'zettel', zahnbürste: 'zahnbuerste' };
const griffVon = nm => GRIFFE[nm] || GRIFFE[AUCH[nm]];

const seite = (typ, innen) => { const h = HAND[typ] || HAND.relax; return innen ? h.v : h.r; };
function misch(a, b, k) { // a -> b
  if (!a || k >= .999) return b; if (k <= .001) return a; const q = (u, v) => u.map((x, i) => Array.isArray(x) ? q(x, v[i]) : lerp(x, v[i], k)), n = k < .5 ? a : b, r = { ord: n.ord, weg: n.weg, fest: n.fest }; for (const f of FL) r[f] = q(a[f], b[f]); r.P = q(a.P, b.P); return r; }
// Zeichnet die genannten Teile einer Haltung. haut = Farbe, stumpf = Handgelenk mitzeichnen (Hand ist gegen den Arm geknickt)
function teile(c, h, welche, haut, gelenk) {
  const o = [...h.ord].filter(f => welche.includes(f)); if (!o.length) return; const S = R1.Look.strich, hc = col(haut), fi = R1.Look.fingerInk, duenn = fi ? col(INK) : col(shade(haut, -.48)), ring = fi ? Math.min(4.6, 9 * S) : 4.6; /* fingerInk (ab Folge 14, setzt cast.js): Fingerlinien in Umrissfarbe, in Nahaufnahmen so duenn wie der Umriss */ c.lineCap = c.lineJoin = 'round';
  const weg = f => { const [a, b, e] = h[f]; c.beginPath(); c.moveTo(a[0], a[1]); const m = [lerp(a[0], b[0], .62), lerp(a[1], b[1], .62)], n = [lerp(b[0], e[0], .38), lerp(b[1], e[1], .38)]; c.lineTo(m[0], m[1]); c.quadraticCurveTo(b[0], b[1], n[0], n[1]); c.lineTo(e[0], e[1]); };
  const teller = () => { const [x, y, a, b] = h.P; c.beginPath(); c.roundRect(x - a, y - b, 2 * a, 2 * b, [a * .72, a * .72, a * .8, a * .62]); };
  const arm = w => { c.beginPath(); c.moveTo(0, -20); c.lineTo(h.P[0], h.P[1] - 4); c.lineWidth = w; c.stroke(); };
  c.strokeStyle = col(INK); if (gelenk && o.includes('P')) arm(30 + 12 * S);
  const pi = o.indexOf('P'), solo = pi < 0 && h.weg.includes('P') && !h.fest.includes('Z'); if (solo) { const [x, y, a, b] = h.P; c.save(); c.beginPath(); c.rect(-400, -400, 800, 800); c.roundRect(x - a, y - b, 2 * a, 2 * b * .72, 14); c.clip('evenodd'); } // ueber dem eigenen Handteller nur eine duenne Linie
  for (const f of o) if (f === 'P') { teller(); c.lineWidth = 13 * S; c.stroke(); } else { weg(f); c.lineWidth = h[f][3] + 12.5 * S; c.stroke(); }
  if (solo) c.restore();
  o.forEach((f, i) => {
    if (f === 'P') { if (i && o.slice(0, i).includes('D') && !h.weg.includes('D')) { teller(); c.strokeStyle = duenn; c.lineWidth = 3; } if (gelenk) { c.strokeStyle = hc; arm(30); } teller(); c.fillStyle = hc; c.fill(); c.save(); teller(); c.clip(); c.beginPath(); c.ellipse(h.P[0] - h.P[2] * .15, h.P[1] - h.P[3] * .62, h.P[2] * 1.25, h.P[3] * .72, 0, 0, 7); c.fillStyle = col('rgba(130,40,80,.13)'); c.fill(); c.restore();
      if (h.ord.indexOf('Z') < h.ord.indexOf('P')) for (const q of ['K', 'R', 'M', 'Z']) if (o.includes(q) && h.ord.indexOf(q) < h.ord.indexOf('P')) { const [a, b, , w] = h[q], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; c.strokeStyle = hc; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[0] + (b[0] - a[0]) / n * Math.min(n, 7), a[1] + (b[1] - a[1]) / n * Math.min(n, 7)); c.stroke(); }
      return; }
    c.strokeStyle = duenn; weg(f); c.lineWidth = h[f][3] + ring; c.stroke(); c.strokeStyle = hc; weg(f); c.lineWidth = h[f][3]; c.stroke();
    if (solo && f === 'D') { const [a, , , w] = h[f]; c.fillStyle = hc; c.beginPath(); c.arc(a[0] - 3, a[1] - 1, w / 2 + 3, 0, 7); c.fill(); }
    if (pi >= 0 && i > pi && !h.fest.includes(f) && h.ord.indexOf(f) > h.ord.indexOf('P') && f === 'D') { const [a, b, , w] = h[f]; c.fillStyle = hc; c.beginPath(); c.arc(lerp(a[0], b[0], .1) - 2, lerp(a[1], b[1], .1), w / 2 + 3, 0, 7); c.fill(); } // Daumenballen geht weich in den Teller ueber
  });
}
// Wie die Hand gerade zu sehen ist: > 0 Handflaeche, < 0 Handruecken. a = { ang, d, kopf, typ }, s/z = sin/cos der Koerperdrehung
function sicht(a, s, z) {
  const u = Math.sin(a.ang), k = Math.cos(a.ang), q = k * a.d, r = a.d * s; if (a.innen !== undefined) return a.innen ? 1 : -1;
  if (a.typ === 'thumb') return sgn(k) * a.d; if (a.kopf) return -(z + .25); if (a.typ === 'palm') return z >= -.2 ? 1 : -1;
  if (a.griff) return q - Math.max(0, u) * .4 * (z + .1) + Math.max(0, -u) * .3 * z;
  return (r - z * .6) * Math.max(0, u) + (z - r * .3) * Math.max(0, -u) + q * k * k;
}
// ---------- Hand samt Gegenstand an einen Arm zeichnen ----------
// a = { h, ang, d, S, type, type2, k, kopf }, I = { s, z, t, HS, haut, held, schw, winkel, wo } ; wo: 'hinten' | 'vorn' | undefined (alles). Rueckgabe: Punkte in Figurkoordinaten { hand, fass, spitze }
function hand(c, a, I) {
  const { held: he, HS } = I, ho = he && he.ho || {}, G = he ? { griff: 'kraft', bei: [0, 18], an: [0, 0], lage: 'steht', s: 1, ...griffVon(he.nm), ...(ho.griff ? { griff: ho.griff } : {}), ...(ho.lage ? { lage: ho.lage } : {}), ...(ho.an ? { an: ho.an } : {}), ...(ho.bei ? { bei: ho.bei } : {}) } : null;
  const knick = (I.knick || 0) + (ho.knick || 0) * a.d, wi = I.winkel !== undefined ? I.winkel : a.ang + knick * D_, val = sicht({ ang: wi, d: a.d, kopf: a.kopf && !G, typ: a.type, griff: !!G || I.griff, innen: ho.innen !== undefined ? ho.innen : I.innen }, I.s, I.z), innen = val > 0, sx = a.d * sgn(val), qx = lerp(.64, 1, cl(Math.abs(val) / .2));
  const griff = G ? G.griff : I.griff, h = griff ? seite(griff, innen) : a.type2 && a.type2 !== a.type ? misch(seite(a.type2, innen), seite(a.type, innen), a.k) : seite(a.type, innen);
  const M = I.ort || [a.h[0] + Math.cos(a.ang) * 6 + Math.cos(wi) * 10, a.h[1] + Math.sin(a.ang) * 6 + Math.sin(wi) * 10], w = wi - Math.PI / 2, cw = Math.cos(w), sw = Math.sin(w), welt = (x, y) => { x *= sx * qx * HS; y *= HS; return [M[0] + x * cw - y * sw, M[1] + x * sw + y * cw]; };
  const inHand = f => { c.save(); c.translate(M[0], M[1]); c.rotate(w); c.scale(sx * qx * HS, HS); f(); c.restore(); }, gel = Math.abs(knick) > 12 || !!I.gelenk;
  const vorn = [...h.ord].filter(f => !h.weg.includes(f)).join(''), gs = G ? (G.s || 1) * (ho.s || 1) : 1, fass = G ? welt(...G.bei) : welt(0, 18);
  if (I.wo !== 'vorn' && h.weg) inHand(() => teile(c, h, G || I.wo || griff ? h.weg : '', I.haut, gel));
  let spitze = fass;
  if (G && he.mal && I.wo === undefined) { c.save();
    if (G.lage === 'hand') { const rad = ((G.dreh || 0) + (I.dreht || 0) + (ho.dreht || 0)) * D_; c.translate(M[0], M[1]); c.rotate(w); c.scale(sx * HS, HS); c.translate(G.bei[0] * qx, G.bei[1]); c.rotate(rad); c.scale(gs / HS, gs / HS); c.translate(-G.an[0] + (ho.x || 0), -G.an[1] + (ho.y || 0)); }
    else if (G.lage === 'liegt') { c.translate(fass[0] + (ho.x || 0), fass[1] + (ho.y || 0)); c.transform(...unterlage(I.s, I.z, gs), 0, 0); c.translate(a.d * 44, -6); } // flach vor dem Koerper, Oberkante weg von der Figur (Schreibunterlage)
    else { const k = Math.cos(wi), fl = G.spiegel ? (Math.abs(k) < .3 ? a.d : k > 0 ? -1 : 1) : 1, dr = (I.rot || 0) * D_ + (G.lage === 'haengt' ? (I.schw || 0) * D_ + Math.sin(I.t * 2.1 + a.d) * .025 : 0); c.translate(fass[0] + (ho.x || 0), fass[1] + (ho.y || 0)); c.rotate(dr); c.scale(gs * fl, gs); c.translate(-G.an[0], -G.an[1]); }
    he.mal(c, { innen: innen || G.lage === 'liegt', dreh: I.w, sx, wi }); c.restore(); }
  if (I.wo !== 'hinten') inHand(() => teile(c, h, vorn + (G || I.wo || griff ? '' : h.weg), I.haut, gel));
  return { hand: M, fass, spitze, innen, wi };
}
const unterlage = (q, z, g) => [-z * g, q * .62 * g, -q * g, -z * .62 * g];
// Schreiben: wo liegt der Punkt [x, y] der Unterlage, die Hand a haelt, im Bild / wie weit ist die Stiftspitze vom Handgelenk weg
const handpunkt = (h, ang, d, bei, HS, s, z, innen, wi = ang) => { const v = sicht({ ang: wi, d, griff: 1, innen }, s, z), sx = d * sgn(v) * lerp(.64, 1, cl(Math.abs(v) / .2)), w = wi - Math.PI / 2, x = bei[0] * sx * HS, y = bei[1] * HS; return [h[0] + Math.cos(ang) * 6 + Math.cos(wi) * 10 + x * Math.cos(w) - y * Math.sin(w), h[1] + Math.sin(ang) * 6 + Math.sin(wi) * 10 + x * Math.sin(w) + y * Math.cos(w)]; };
function aufUnterlage(a, he, p, HS, s, z) { const G = griffVon(he.nm), f = handpunkt(a.h, a.ang, a.d, G.bei, HS, s, z), m = unterlage(s, z, (G.s || 1) * (he.ho.s || 1)), x = p[0] + a.d * 44, y = p[1] - 6; return [f[0] + (he.ho.x || 0) + m[0] * x + m[2] * y, f[1] + (he.ho.y || 0) + m[1] * x + m[3] * y]; }
// Zwei Haende tragen einen Gegenstand (hold: { B: ... }). M = [breit, hoch, tief] in Einheiten, wie: Haende an der 'seite', 'unten' oder an der 'krempe'
const TRAGEN = { paket: { M: [180, 100, 160], wie: 'seite' }, brett: { M: [320, 800, 16], wie: 'seite' }, tuer: { p: 'brett', M: [320, 800, 16], wie: 'seite' }, hut: { M: [252, 70, 200], wie: 'krempe', s: 1.36 }, klemmbrett: { M: [88, 120, 6], wie: 'seite' } };
module.exports = { handpunkt, aufUnterlage, hand, TRAGEN, HAND, GRIFFE, AUCH, griffVon, seite, misch, teile, sicht, lerp, cl, sgn, D_ };
