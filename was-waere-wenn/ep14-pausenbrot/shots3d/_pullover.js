// Folge 14, Teil C: Omas Pullover als Strick-Netz (Streifen, ein Hirsch), in jeder Groesse dieselbe Form. Eigene Masse: Rumpf .62 breit, Saum v 0, Schulter v .72; alles mal L.
//   const PU = require('./_pullover')(T, H)
//   PU.malen(k, { welt: [x, y, z], L: 1.1 Kind | 3.0 Finale, blick, naht: 0..1, ruck: 1.04, auf: (x, y) => z, luft: 0..1, seed })
//        kontakt 0..1 weiche Dunkelheit am Boden (Vorgabe .3)
//        liegt flach auf dem Boden (Punkt welt = Mitte des Saums), der Kragen zeigt nach blick (Welt-Grad). auf = Bodenhoehe je Ort (Stufe). naht = Seitennaht platzt auf. luft = wie bauschig
//        Rueckgabe { P(u, v) -> Weltpunkt, rand(v, -1|1) -> Weltpunkt auf dem Rissrand }
//   PU.faeden(k, r, [t, ...], t0)  Querfaeden im Riss, reissen zu den genannten Zeiten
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
const NS = .255, OFF = .030, ZUG = .040; // Naht rechts im Bild: Ort u, halbe Breite des Risses im Netz und wie weit die Raender auseinandergehen
const spalt = v => { const t = (v - .10) / .50; return t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(t, .92)), .8); }; // Spindel: schmal an beiden Enden
function koerper(o) { // Weltpunkte: ort(u, v, h) -> [x, y, z]
  const G = netz(), n = G.n, P = new Float32Array(3 * n), UV = new Float32Array(2 * n), A = new Float32Array(n), R = new Float32Array(n), s = o.seed || 2, lu = o.luft === undefined ? 1 : o.luft, na = o.naht || 0;
  for (let i = 0; i < n; i++) { let u = G.U[i], v = G.V[i]; const q = cl(G.D[i] / .085), bau = Math.sqrt(1 - (1 - q) * (1 - q)), f = falten(u, v, s); let h = (.052 * bau + .020 * bau * f) * (.45 + .55 * lu); if (G.M[i] === 2) h += .012 * bau; R[i] = 0;
    if (na > 0 && G.M[i] !== 2) { const du = u - NS, w = spalt(v), ad = Math.abs(du); if (ad < .16 && w > 0) { const zug = na * ZUG * w * Math.exp(-Math.max(0, ad - OFF * w) / .06) * Math.min(1, ad / (OFF * w + 1e-6)); const rand = ad - OFF * w * na; u += du > 0 ? zug : -zug; // Raender gehen auseinander, rollen sich auf; dazwischen sieht man die Rueckseite unten liegen
      const roll = Math.exp(-Math.pow((rand - .011) / .010, 2)) * .020 * na * Math.sqrt(w); h = rand < 0 ? mix(h, .010 + .004 * Math.sin(v * 60 + u * 40), cl(-rand / .006)) : h * (1 + .35 * na * w * Math.exp(-rand / .05)) + roll; } }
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
  if (teil !== 2 && C.u > .15) { const dd = C.u - NS, du = Math.abs(dd), w = spalt(C.v), masche = .0032 * Math.abs(Math.sin(Math.PI * C.v / (ST * .82 * 1.5))) * (dd > 0 ? 1 : .8), off = na * OFF * w - masche * Math.min(1, w * 3);
    if (na > 0 && w > 0 && du < off) { // Rueckseite des Gestricks im Schatten: linke Maschen als quere Hoecker, zu den Raendern hin dunkler
      const q = cl(du / off), re = C.v / (ST * 1.05), rf = re - Math.floor(re) - .5, sp = C.u / (ST * 1.1) + (Math.floor(re) % 2) * .5, sf = sp - Math.floor(sp) - .5, hu = 1 - .55 * Math.pow(Math.abs(rf) * 2, 2) - .25 * Math.pow(Math.abs(sf) * 2, 2), licht = (.40 - .26 * q * q) * hu; const r = ((Math.floor(re) % 22) + 22) % 22, b = r < 7 ? F.pink : r < 10 ? F.gelb : r < 16 ? F.tuerkis : F.gruen; C.r = b[0] * licht; C.g = b[1] * licht; C.b = b[2] * licht + .012; C.sss = 0; C.a = .5; C.nx *= .4; C.ny *= .4; C.nz = 1; }
    else if (na > 0 && w > 0 && du < off + .0028) { C.r = .02; C.g = .008; C.b = .07; } // Schattenkante
    else if (na > 0 && w > 0 && du < off + .012) { const m = .78 + .5 * Math.abs(Math.sin(Math.PI * C.v / (ST * .82 * 1.5))); C.r = Math.min(1, C.r * m + .03); C.g = Math.min(1, C.g * m + .03); C.b = Math.min(1, C.b * m + .03); } // offene Maschen am Rand
    else if (teil === 0 && du < .004 && C.v > .06 && C.v < .64) { C.r *= .5; C.g *= .5; C.b *= .5; } }
}; }
module.exports = (T, H) => {
  const D = Math.PI / 180, PU = {};
  const zahl = (k, v, f) => v === undefined ? f : Array.isArray(v) ? k.wkf(v) : v;
  PU.malen = (k, o = {}) => { const L = zahl(k, o.L, 3) * zahl(k, o.ruck, 1), na = zahl(k, o.naht, 0), w = o.welt, a = (o.blick === undefined ? 90 : o.blick) * D, V = [Math.cos(a), Math.sin(a)], U = [Math.sin(a), -Math.cos(a)], M = o.mitte === undefined ? .36 : o.mitte, auf = o.auf || (() => w[2]);
    const ort = (u, v, h) => { const vv = v - M, x = w[0] + L * (u * U[0] + vv * V[0]) + V[0] * M * (o.L0 || 0), y = w[1] + L * (u * U[1] + vv * V[1]) + V[1] * M * (o.L0 || 0); return [x, y, auf(x, y) + .006 + L * h]; };
    const N = koerper({ ort, luft: zahl(k, o.luft, 1), naht: na, seed: o.seed }), R = { P: (u, v, h = .06) => ort(u, v, h), p: (u, v, h = .06) => k.p3(...ort(u, v, h)), L, rand: (v, seite) => { const w = spalt(v); return ort(NS + seite * (OFF * w * na + na * ZUG * w + .012), v, .085); } };
    if (k.q3 && k.ctx.canvas.width > 100) { const m = k.p3(...ort(0, .4, .05)); R.F = N3.malen(k, N, stoff({ L, naht: na, achsen: [[U[0], U[1], 0]] }), H.licht(k, o.licht), { bodenz: w[2], kontakthoch: .03 * L, kontakt: o.kontakt === undefined ? .3 : o.kontakt, schlag: o.schlag, ppm: Math.min(k.q3.kam[12] / Math.max(.4, m.z), 420), schatten: o.schatten, trennt: { z: .05 * L / 3, stoff: () => 0 }, strich: o.strich }); } return R; };
  // Querfaeden im Riss: spannen sich von Rand zu Rand und reissen nacheinander. reisst = [Zeit je Faden (k.t)], r = Rueckgabe von malen
  PU.faeden = (k, r, reisst, t0) => { const n = reisst.length, F2 = ['#f0479a', '#ffd02e', '#23b7b0', '#f0479a', '#8fd13f', '#7a4fd0']; k.draw(c => { c.lineCap = c.lineJoin = 'round'; for (let i = 0; i < n; i++) { const v = .10 + .50 * (i + .75) / (n + .5), sch = [-.022, .012, .026, -.010, .004][i % 5], A = k.p3(...r.rand(v, -1)), B = k.p3(...r.rand(v + sch, 1)), u = k.t - reisst[i], d = .0105 * r.L * (A.ppm + B.ppm) / 2 * .30, f = F2[i % F2.length]; if (k.t < t0) continue;
      const zieh = (P) => { c.beginPath(); c.moveTo(...P[0]); if (P.length === 3) c.quadraticCurveTo(...P[1], ...P[2]); else c.lineTo(...P[1]); c.strokeStyle = T.INK; c.lineWidth = d + Math.max(2.6, d * .6); c.stroke(); c.strokeStyle = f; c.lineWidth = d; c.stroke(); };
      if (u < 0) { const z = Math.max(0, 1 + u / .22), x = z * Math.sin(k.t * 90 + i) * d * .35; zieh([[A.x, A.y], [(A.x + B.x) / 2 + x, (A.y + B.y) / 2 + (1 - z) * d * 1.6 * (1 - Math.min(1, (k.t - t0) * 6))], [B.x, B.y]]); } // gespannt, zittert kurz vor dem Reissen
      else for (const [P, Q] of [[A, B], [B, A]]) { const e = Math.exp(-u * 9), l = .5 * e + .16 + .09 * ((i * 7 + (P === A ? 0 : 3)) % 5) / 5, w = Math.sin(u * 26) * e * .5, dx = (Q.x - P.x) * l, dy = (Q.y - P.y) * l, hoch = P.ppm * r.L * (.014 + .012 * (i % 2)); zieh([[P.x, P.y], [P.x + dx * .7, P.y + dy * .7 - hoch * (1.4 + w)], [P.x + dx * (1 + w * .3), P.y + dy - hoch * (.5 - w)]]); } } }); };
  const merk = new Map();
  T.P.reg('pullover14', (c, o) => { const m = c.getTransform ? c.getTransform() : { a: 1, b: 0 }, st = Math.pow(2, Math.round(Math.log2(Math.max(.2, Math.min(4, Math.hypot(m.a, m.b)))) * 3) / 3), L = o.L || 1.0, fa = Math.round((o.falte || 0) * 10) / 10, key = [st, L, fa].join(); let e = merk.get(key);
    if (!e) { const N = koerper({ luft: 1, seed: 3, ort: (u, v, h) => [L * u * (1 - .35 * fa * (1 - v)), -L * h - .001, L * (v - .775) * (1 - .1 * fa) + L * .03 * fa * Math.sin(u * 30)] }); e = N3.einzeln(N, stoff({ L, achsen: [[1, 0, 0]] }), { ...H.LICHT._ }, 400 * st, { trennt: { z: .02, stoff: () => 0 }, px: Math.max(2, 7 * st) }); if (merk.size > 24) merk.clear(); merk.set(key, e); }
    if (e) { const g = 1 / st; c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(e.c, e.x * g, e.y * g, e.w * g, e.h * g); c.restore(); } });
  return PU;
};
