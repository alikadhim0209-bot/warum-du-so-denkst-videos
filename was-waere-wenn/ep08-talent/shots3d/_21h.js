// Kapitel 21, gemeinsam fuer _21a.js und _21b.js: const K21 = require('./_21h')(H, D, T);
// K21.stange(k, { edda, du, lampe })   wie D.stange, aber die Haende treffen die Stange wirklich (bei arms: H.STANGE oder ohne arms), und Dachstreben laufen hinter den Koepfen vorbei.
//                                      hoch: [rechte, linke] Hand in m ueber dem Gondelboden (hoechstens Schulterhoehe, sonst liegt der Arm vor dem Gesicht), greift: 0 = Arme wie angegeben, frei: 0 = Streben davor lassen
// K21.zone(k, [x, y], { breit, dunkel })  Ruhekreis der Rueckblenden: Kulisse ausserhalb 2,40 m dunkler (wie in der Draufsicht), kraeftiger Rand; VOR den Figuren aufrufen
// K21.rotlicht(k, [x, y, z], r, a)     roter Lampenschein in Bildern, in denen die Lampe selbst nicht zu sehen ist
const CORE = require('../../engine/core');
module.exports = (H, D, T) => {
  const K22 = require('./_22h')(H, T), { PL, A } = H, K = { K22 }, HOCH = { eddaf: [.82, .72], du14: [.92, .8] }, mini = CORE.createCanvas(8, 8).getContext('2d'), CAST = require('../cast.js');
  const fig = (k, n, platz, o) => { const { welt = platz.welt, blick = platz.blick, arms, hoch = HOCH[n], tiefe = -.25, greift = arms === undefined || arms === H.STANGE, frei = 1, armlang = 1.4, ...q } = o, p = z => { const s = k.p3(0, 0, z); return [s.x, s.y]; };
    if (!greift) { const mal = () => A(k, n, welt, blick, { emo: 'worried', tiefe, arms, ...q }); return frei ? K22.kopfFrei(k, mal) : mal(); }
    // Arme suchen, bis die Hand auf der Stange liegt: gedaempft und immer vom selben Anfang aus, damit nichts zwischen zwei Bildern springt
    const sp = { ...(q.sp || {}), dims: { ...(CAST[n].dims || {}), arm: H.mass(n).B.arm.map(v => v * armlang) } }, vor = .8, P = { L: [-.12, .3], R: [-.12, .45] }, Z = { [H.RE]: p(hoch[0]), [H.LI]: p(hoch[1]) }, arm = () => ({ L: [...P.L, 'grip', 0, 'front', undefined, vor], R: [...P.R, 'grip', 0, 'front', undefined, vor] });
    const mess = () => { const c = k.ctx, q3 = k.q3, z = k.zb, r = k.rec; k.ctx = mini; k.q3 = q3 && { kam: q3.kam, F: q3.F }; k.rec = null; const e = A(k, n, welt, blick, { emo: 'worried', tiefe, ...q, sp, arms: arm() }); k.ctx = c; k.q3 = q3; k.zb = z; k.rec = r; return { L: e.handL, R: e.handR, m: e.ppm }; }, kl = (v, a, b) => Math.max(a, Math.min(b, v));
    if (!k.rec) for (let i = 0; i < 9; i++) { const o0 = mess(), F = {}; for (const S of ['L', 'R']) F[S] = [Z[S][0] - o0[S][0], Z[S][1] - o0[S][1]]; if (Math.max(Math.hypot(...F.L), Math.hypot(...F.R)) < 2) break; const J = [0, 1].map(j => { P.L[j] += .03; P.R[j] += .03; const e = mess(); P.L[j] -= .03; P.R[j] -= .03; return e; });
      for (const S of ['L', 'R']) { const g = [0, 1].map(j => [(J[j][S][0] - o0[S][0]) / .03, (J[j][S][1] - o0[S][1]) / .03]), l = (.12 * o0.m) ** 2, a = g[0][0] ** 2 + g[0][1] ** 2 + l, d = g[1][0] ** 2 + g[1][1] ** 2 + l, b = g[0][0] * g[1][0] + g[0][1] * g[1][1], u = g[0][0] * F[S][0] + g[0][1] * F[S][1], v = g[1][0] * F[S][0] + g[1][1] * F[S][1], D0 = a * d - b * b; P[S][0] = kl(P[S][0] + kl((u * d - v * b) / D0, -.3, .3), -1.1, 1.1); P[S][1] = kl(P[S][1] + kl((v * a - u * b) / D0, -.3, .3), -.6, 1.1); } }
    if (process.env.GREIF && !k.rec) { const e = mess(); console.error('GREIF', n, k.t.toFixed(2), ['L', 'R'].map(S => P[S].map(v => v.toFixed(2)) + ' Fehler ' + (Math.hypot(Z[S][0] - e[S][0], Z[S][1] - e[S][1]) / e.m).toFixed(3) + ' m').join(' | ')); }
    const mal = () => A(k, n, welt, blick, { emo: 'worried', tiefe, ...q, sp, arms: arm() });
    return frei ? K22.kopfFrei(k, mal) : mal(); };
  K.stange = (k, o = {}) => { const { edda = {}, du = {}, lampe = 'rot', lampeO } = o, R = {}; const b = edda && du; if (edda) R.edda = fig(k, 'eddaf', PL.GO.STANGEE, { noblink: true, ...(b ? { hoch: [.82, .72] } : {}), ...edda }); if (du) R.du = fig(k, 'du14', PL.GO.STANGED, b ? { hoch: [.92, .62], ...du } : du); if (lampe) H.lampe(k, lampe, lampeO); return R; };
  let bild = null, daten = null;
  K.zone = (k, m, o = {}) => { const { breit = 24, dunkel = .34, r = 2.4 } = o; if (!k.rec && k.q3 && k.q3.tiefe) { const W = 960, HH = 540, Q = k.q3.kam, zb = k.zb || k.q3.tiefe().z, f = Q[12]; if (!bild) { bild = CORE.createCanvas(W, HH); daten = bild.getContext('2d').createImageData(W, HH); } const p = daten.data;
      for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const t = zb[y * 2 * 1920 + x * 2], u = (x * 2 + .5 - 960) / f, v = (y * 2 + .5 - 540) / f, dx = Q[0] + t * (Q[9] + Q[3] * u + Q[6] * v) - m[0], dy = Q[1] + t * (Q[10] + Q[4] * u + Q[7] * v) - m[1], e = Math.max(0, Math.min(1, (Math.hypot(dx, dy) - r) / .05 + .5)), i = (y * W + x) * 4; p[i] = 58; p[i + 1] = 30; p[i + 2] = 92; p[i + 3] = 255 * dunkel * e; }
      bild.getContext('2d').putImageData(daten, 0, 0); k.draw(c => { c.drawImage(bild, 0, 0, 1920, 1080); }); }
    H.ring(k, m, { breit, r }); H.ring(k, m, { breit: breit * .6, r }); };
  K.rotlicht = (k, w, r, a = .5) => { const q = k.p3(...w); k.draw(c => { c.save(); c.globalCompositeOperation = 'soft-light'; H.E8.schein(c, q.x, q.y, r * q.ppm, '#ff4a3a', a); c.restore(); H.E8.schein(c, q.x, q.y, r * q.ppm, '#ff4a3a', a * .3); }); };
  return K;
};
