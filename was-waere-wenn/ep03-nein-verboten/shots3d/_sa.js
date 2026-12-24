// Samstag: das grosse Ja, die Seile, Lotte in der Luft (Kapitel fest bis boden).
module.exports = L => {
  const O = require('./_ob')(L), { P, rnd, line, shape, ell, col, INK } = L, S_ = Math.sin, vor = O.vor;
  const HALT = { L: [.3, .18, 'grip', 0, 'front', undefined, .5], R: [.3, .02, 'grip', 0, 'front', undefined, .5] }, ZUG = { L: [.12, -.62, 'grip', 0, 'front'], R: [.12, -.4, 'grip', 0, 'front'] };
  const Z = { HALT, ZUG,
    // der Ballon am Boden (voll < .5) bzw. aufrecht
    ballon: (k, o = {}) => O.ja(k, { x: -.2, y: 6.3, z: .1, s: .92, ...o }),
    // Seil von beiden Haenden einer Figur zu einem Weltpunkt
    anSeil: (k, r, b, o = {}) => { const h = r.handL[1] > r.handR[1] ? r.handL : r.handR, g = r.handL[1] > r.handR[1] ? r.handR : r.handL; O.seil(k, { x: h[0], y: h[1], ppm: r.ppm }, { x: g[0], y: g[1], ppm: r.ppm }, o); O.seil(k, { x: g[0], y: g[1], ppm: r.ppm }, b, o); if (o.ende !== 0) O.seil(k, { x: h[0], y: h[1], ppm: r.ppm }, { x: h[0] + (o.eq || 14), y: Math.min(h[1] + r.ppm * .75, r.y), ppm: r.ppm }, { durch: .05, ...o }); },
    // 12 Leute an Seilen vor dem Ballon; ohne = Nummern, die fehlen
    zwoelf: (k, o = {}) => { const N = ['m2', 'baecker', 'm5', 'filz', 'm9', 'trainer', 'm12', 'patient', 'm15', 'chor3', 'm20', 'm7']; N.forEach((n, i) => { if ((o.ohne || []).includes(i)) return; const x = -5.2 + i * .9, y = 4.6 - (i % 2) * .7, r = O.fig(k, n, { welt: [x, y], blick: 95 + (i - 5) * 4, arms: HALT, emo: o.emo || 'neutral', ...(o.f ? o.f(i) : {}) }); Z.anSeil(k, r, [(i - 5.5) * .7, 6.1, o.z || .35], { durch: o.durch === undefined ? .25 : o.durch, ende: 0 }); }); },
    // Lotte haelt n Seile (Knaeuel) am Boden
    buendel: (k, r, n, zu, o = {}) => { for (let i = 0; i < n; i++) Z.anSeil(k, r, [zu[0] + (i - n / 2) * .16, zu[1], zu[2]], { durch: o.durch === undefined ? .1 : o.durch, quer: (i % 3 - 1) * .12, ende: i < 3 ? undefined : 0, eq: (i - 1) * 24 }); },
    // Ballon oben in der Rinne, Lotte haengt darunter
    oben: (k, o = {}) => { const dz = o.dz || 0; O.ja(k, { x: .55 + (o.dx || 0), y: 7.35, z: 10.9 + dz, s: .92, kipp: S_(k.t * .7) * .02 + (o.kipp || 0) }); },
    lotte: (k, o = {}) => { const dz = o.dz || 0; return O.haengt(k, { z: O.LH + dz, oben: [.9 + (o.dx || 0), 7.3, 11 + dz], lang: 1.2, ...o }); },
    // DU am Seil neben Lotte; z = Fusshoehe
    du: (k, o = {}) => { const z = Array.isArray(o.z) ? L.kf(o.z, k.t) : o.z === undefined ? 4.62 : o.z, x = o.x === undefined ? O.LX - .82 : o.x, y = o.y === undefined ? O.LY - .05 : o.y, dz = o.dz || 0; O.seil(k, [x + .02, y, z + dz - 1.3 < 0 ? .02 : z + dz - 1.3], [x + .35, y + .1, z + dz + 6.5], { b: .034 });
      return O.du(k, { legs: 'crouch', schatten: 0, arms: ZUG, ...o, welt: [x, y, z + dz] }); },
    // Glocke laeutet + Bildpuls
    laut: (k, v = .5, t0 = 0) => O.laeuten(k, v, t0),
    chorAtem: () => {},
  };
  return { O, Z, vor };
};
