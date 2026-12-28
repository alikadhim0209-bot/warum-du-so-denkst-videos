// Folge 14, Teil C: Omas Pullover als Strick-Netz (Streifen, ein Hirsch), in jeder Groesse dieselbe Form. Eigene Masse: Rumpf .62 breit, Saum v 0, Schulter v .72; alles mal L.
//   const PU = require('./_pullover')(T, H)
//   PU.malen(k, { welt: [x, y, z], L: 1.1 Kind | 3.0 Finale, blick, naht: 0..1, ruck: 1.04, auf: (x, y) => z, luft: 0..1, seed })
//        kontakt 0..1 weiche Dunkelheit am Boden (Vorgabe .3)
//        liegt flach auf dem Boden (Punkt welt = Mitte des Saums), der Kragen zeigt nach blick (Welt-Grad). auf = Bodenhoehe je Ort (Stufe). naht = Seitennaht platzt auf. luft = wie bauschig
//        Rueckgabe { P(u, v) -> Weltpunkt }
//   k.prop('pullover14', { at|welt, L: 1.0, rot, falte: 0..1 })  haengt aufrecht (Ursprung = Kragen oben Mitte), auch in der Hand
const N3 = require('./_netz');
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, HX = h => N3.hex(h);
const HIRSCH = [
  '#..#.......#..#..', '##.#.#...#.#.##..', '.###.#...#.###...', '...####.####.....', '.....##.##.......', '.....#####.......', '..#########......', '.....##o##.......', '.....#####.......', '......###........', '......####.......',
  '......#########..', '......##########.', '......########.#.', '......########.#.', '......##....##...', '......##....##...', '......#......#...', '......#......#...'];
const F = { pink: HX('#f0479a'), tuerkis: HX('#23b7b0'), gelb: HX('#ffd02e'), gruen: HX('#8fd13f'), lila: HX('#7a4fd0'), creme: HX('#fff1d8'), rot: HX('#d8302f') };
const kapsel = (x, y, ax, ay, bx, by, r0, r1) => { const dx = bx - ax, dy = by - ay, t = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return [Math.hypot(x - ax - dx * t, y - ay - dy * t) - mix(r0, r1, t), t]; };
const kasten = (x, y, cx, cy, hx, hy, r) => { const a = Math.abs(x - cx) - hx + r, b = Math.abs(y - cy) - hy + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; };
// Abstand zum Rand, Teil 0 Rumpf | 1 Aermel | 2 Kragen
function form(x, y) { const bx = kasten(x, y, 0, .36, .31, .36, .07), s = x < 0 ? -1 : 1, [ar, t] = kapsel(x * s, y, .235, .60, .60, .20, .115, .088), kr = kasten(x, y, 0, .745, .125, .05, .03); let d = bx, m = 0; if (ar < d) { d = ar; m = 1; } if (kr < d) { d = kr; m = 2; } const k = .035, h = Math.max(k - Math.abs(bx - ar), 0) / k; return [Math.min(bx, ar, kr) - h * h * k * .25, m, t]; }
let NET = null;
function netz() { // Oberseite als Hoehenfeld ueber dem Umriss, Randpunkte genau auf den Umriss gezogen
  if (NET) return NET; const n0 = 190, X0 = -.74, X1 = .74, Y0 = -.02, Y1 = .82, g = (X1 - X0) / n0, m0 = Math.ceil((Y1 - Y0) / g), id = new Int32Array((n0 + 1) * (m0 + 1)).fill(-1), U = [], V = [], D = [], M = [], S = [];
  const d = (x, y) => form(x, y)[0];
  for (let j = 0; j <= m0; j++) for (let i = 0; i <= n0; i++) { let x = X0 + i * g, y = Y0 + j * g, e = d(x, y); if (e > g * 1.05) continue; if (e > -g * .35) { for (let q = 0; q < 3; q++) { const h = 1e-3, gx = (d(x + h, y) - d(x - h, y)) / (2 * h), gy = (d(x, y + h) - d(x, y - h)) / (2 * h), l = gx * gx + gy * gy || 1; x -= e * gx / l; y -= e * gy / l; e = d(x, y); } e = 0; } const f = form(x, y); id[j * (n0 + 1) + i] = U.length; U.push(x); V.push(y); D.push(Math.max(0, -e)); M.push(f[1]); S.push(f[2]); }
  const T = [], TM = []; for (let j = 0; j < m0; j++) for (let i = 0; i < n0; i++) { const a = id[j * (n0 + 1) + i], b = id[j * (n0 + 1) + i + 1], c = id[(j + 1) * (n0 + 1) + i], e = id[(j + 1) * (n0 + 1) + i + 1]; for (const t of [[a, b, e], [a, e, c]]) if (Math.min(...t) >= 0) { T.push(...t); TM.push(0); } }
  return NET = { n: U.length, U, V, D, M, S, T: new Uint32Array(T), TM: new Uint8Array(TM) };
}
const falten = (u, v, s) => .5 * Math.sin(u * 13 + 4 * Math.sin(v * 5 + s) + s) * Math.sin(v * 9 + 2 * Math.sin(u * 6) + s * 2) + .3 * Math.sin((u + v) * 23 + s * 3 + 2 * Math.sin(u * 9)) + .2 * Math.sin(v * 37 - u * 12 + s);
const NU = .312; // Seitennaht rechts im Bild, v .2 bis .52
function koerper(o) { // Weltpunkte: ort(u, v, h) -> [x, y, z]
  const G = netz(), n = G.n, P = new Float32Array(3 * n), UV = new Float32Array(2 * n), A = new Float32Array(n), R = new Float32Array(n), s = o.seed || 2, lu = o.luft === undefined ? 1 : o.luft, na = o.naht || 0;
  for (let i = 0; i < n; i++) { let u = G.U[i], v = G.V[i]; const q = cl(G.D[i] / .085), bau = Math.sqrt(1 - (1 - q) * (1 - q)), f = falten(u, v, s); let h = (.052 * bau + .020 * bau * f) * (.45 + .55 * lu); if (G.M[i] === 2) h += .012 * bau; R[i] = 0;
    if (na > 0) { const w = Math.exp(-Math.pow((v - .36) / .13, 2)), du = u - .255; if (Math.abs(du) < .12) { const zug = na * .05 * w * Math.exp(-Math.abs(du) / .05); u += du > 0 ? zug : -zug; h *= 1 + .7 * na * w * Math.exp(-Math.pow(du / .05, 2)); } }
    UV[2 * i] = G.U[i]; UV[2 * i + 1] = G.V[i]; A[i] = cl(.50 + .5 * bau + .22 * f, .35, 1); const p = o.ort(u, v, h); P[3 * i] = p[0]; P[3 * i + 1] = p[1]; P[3 * i + 2] = p[2]; }
  const N = { n, P, UV, A, R, T: G.T, M: G.TM, N: null, beide: 1 }; N3.normalen(N); return N;
}
const ST = .0095; // Masche
function stoff(o) { const na = o.naht || 0, ax = o.achsen; return (m, C) => {
  const f0 = form(C.u, C.v), teil = f0[1]; let x, y; if (teil === 1) { const s = C.u < 0 ? -1 : 1, a = Math.atan2(-.40, .365), dx = C.u * s - .235, dy = C.v - .60; y = -(dx * Math.cos(a) + dy * Math.sin(a)); x = -dx * Math.sin(a) + dy * Math.cos(a); } else { x = C.u; y = C.v; }
  const px = ST * o.L * C.ppm, ix = Math.floor(x / ST), iy = Math.floor(y / (ST * .82) - Math.abs((x / ST - ix) - .5) * .9), fx = x / ST - ix - .5, fy = y / (ST * .82) - Math.abs(fx) * .9 - iy; let c, gr = (iy * 7919 + ix * 104729) % 97 / 97;
  const reihe = teil === 1 ? iy + 62 : iy; // Streifen
  if (teil === 2 || teil === 0 && iy < 9 || teil === 1 && y < -.455) c = Math.floor(ix / 2) % 2 ? F.pink : F.lila;
  else { const r = ((reihe % 34) + 34) % 34; c = r < 9 ? F.pink : r < 13 ? F.gelb : r < 21 ? F.tuerkis : r < 24 ? F.creme : r < 31 ? F.gruen : F.lila; if (r >= 9 && r < 13 && (ix + reihe) % 4 === 0) c = F.pink; if (r >= 21 && r < 24 && ix % 3 === 0) c = F.rot; }
  if (teil === 0 && Math.abs(C.u) < .205 && iy > 24 && iy < 76) { c = F.creme; if (iy < 27 || iy > 73 || Math.abs(ix + .5) > 19) c = (ix + iy) % 2 ? F.rot : F.creme; const hx = Math.floor((ix + 18) / 2.0), hy = Math.floor((70 - iy) / 2.25), z = HIRSCH[hy] && HIRSCH[hy][hx]; if (z === '#') c = F.rot; if (z === 'o') c = F.pink; }
  const k = cl((px - 1.2) / 3), tief = 1 - k * (.32 * Math.pow(Math.abs(fx) * 2, 2) + .30 * Math.pow(Math.abs(fy - .5) * 2, 3)) - .09 * gr * k; C.r = c[0] * tief; C.g = c[1] * tief; C.b = c[2] * tief;
  if (ax && k > .05) { const g = -fx * .9 * k; C.nx += ax[0][0] * g; C.ny += ax[0][1] * g; C.nz += ax[0][2] * g; } C.sss = .5;
  const du = Math.abs(C.u - .255), w = Math.exp(-Math.pow((C.v - .36) / .13, 2)); if (teil === 0 && Math.abs(C.v - .36) < .24 && C.u > .2) { const off = na * .045 * w * (1 + .25 * Math.sin(C.v * 300) + .2 * Math.sin(C.v * 131)); if (na > 0 && du < off) { const fn = Math.floor(C.v * 46), halt = .35 + .6 * ((fn * 37) % 11) / 11, bogen = .5 + .16 * Math.sin((C.u - .255) * 60 + fn), fa = Math.abs(((C.v * 46) % 1 + 1) % 1 - bogen) < .16 && (na < halt || du > off * (1 - .55 * Math.exp(-3 * (na - halt)))); const d = fa ? .85 : .035; C.r = fa ? F.pink[0] * d : .05; C.g = fa ? F.pink[1] * d : .02; C.b = fa ? F.pink[2] * d : .05; C.nx = C.ny = 0; C.nz = 1; } else if (du < .004) { C.r *= .55; C.g *= .55; C.b *= .55; } }
}; }
module.exports = (T, H) => {
  const D = Math.PI / 180, PU = {};
  const zahl = (k, v, f) => v === undefined ? f : Array.isArray(v) ? k.wkf(v) : v;
  PU.malen = (k, o = {}) => { const L = zahl(k, o.L, 3) * zahl(k, o.ruck, 1), na = zahl(k, o.naht, 0), w = o.welt, a = (o.blick === undefined ? 90 : o.blick) * D, V = [Math.cos(a), Math.sin(a)], U = [Math.sin(a), -Math.cos(a)], M = o.mitte === undefined ? .36 : o.mitte, auf = o.auf || (() => w[2]);
    const ort = (u, v, h) => { const vv = v - M, x = w[0] + L * (u * U[0] + vv * V[0]) + V[0] * M * (o.L0 || 0), y = w[1] + L * (u * U[1] + vv * V[1]) + V[1] * M * (o.L0 || 0); return [x, y, auf(x, y) + .006 + L * h]; };
    const N = koerper({ ort, luft: zahl(k, o.luft, 1), naht: na, seed: o.seed }), R = { P: (u, v, h = .06) => ort(u, v, h), p: (u, v, h = .06) => k.p3(...ort(u, v, h)), L };
    if (k.q3 && k.ctx.canvas.width > 100) { const m = k.p3(...ort(0, .4, .05)); R.F = N3.malen(k, N, stoff({ L, naht: na, achsen: [[U[0], U[1], 0]] }), H.licht(k, o.licht), { bodenz: w[2], kontakthoch: .03 * L, kontakt: o.kontakt === undefined ? .3 : o.kontakt, schlag: o.schlag, ppm: Math.min(k.q3.kam[12] / Math.max(.4, m.z), 420), schatten: o.schatten, trennt: { z: .05 * L / 3, stoff: () => 0 }, strich: o.strich }); } return R; };
  const merk = new Map();
  T.P.reg('pullover14', (c, o) => { const m = c.getTransform ? c.getTransform() : { a: 1, b: 0 }, st = Math.pow(2, Math.round(Math.log2(Math.max(.2, Math.min(4, Math.hypot(m.a, m.b)))) * 3) / 3), L = o.L || 1.0, fa = Math.round((o.falte || 0) * 10) / 10, key = [st, L, fa].join(); let e = merk.get(key);
    if (!e) { const N = koerper({ luft: 1, seed: 3, ort: (u, v, h) => [L * u * (1 - .35 * fa * (1 - v)), -L * h - .001, L * (v - .775) * (1 - .1 * fa) + L * .03 * fa * Math.sin(u * 30)] }); e = N3.einzeln(N, stoff({ L, achsen: [[1, 0, 0]] }), { ...H.LICHT._ }, 400 * st, { trennt: { z: .02, stoff: () => 0 }, px: Math.max(2, 7 * st) }); if (merk.size > 24) merk.clear(); merk.set(key, e); }
    if (e) { const g = 1 / st; c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(e.c, e.x * g, e.y * g, e.w * g, e.h * g); c.restore(); } });
  return PU;
};
