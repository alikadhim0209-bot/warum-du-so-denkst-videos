// Samstag: das grosse Ja, die Seile, Lotte in der Luft (Kapitel fest bis boden).
module.exports = L => {
  const O = require('./_ob')(L), { P, rnd, line, shape, ell, col, INK } = L, S_ = Math.sin, vor = O.vor;
  const HALT = { L: [.42, .04, 'grip', 0, 'front', undefined, .6], R: [.3, .2, 'grip', 0, 'front', undefined, .5] }, ZUG = { L: [.92, -.22, 'grip', 0, 'front'], R: [.72, .02, 'grip', 0, 'front'] },
    HALTEN = { L: [.98, -.38, 'grip', 0, 'front'], R: [.25, .4, 'relax', 0, 'front'] };
  const Z = { HALT, ZUG, HALTEN,
    // der Ballon am Boden (voll < .5) bzw. aufrecht
    ballon: (k, o = {}) => O.ja(k, { x: -.2, y: 6.3, z: .1, s: .92, ...o }),
    // Seil von beiden Haenden einer Figur zu einem Weltpunkt
    anSeil: (k, r, b, o = {}) => { const teil = o.teil; const D = o.vorn || 0, w = D ? (r.handL[0] - r.handR[0]) * D < 0 : r.handL[1] > r.handR[1], h = w ? r.handL : r.handR, g = w ? r.handR : r.handL; if (D) b = { x: g[0] + D * r.ppm * .12, y: Math.min(-60, g[1] - r.ppm * 2), ppm: r.ppm }; if (teil !== 'h') O.seil(k, { x: h[0], y: h[1], ppm: r.ppm }, { x: g[0], y: g[1], ppm: r.ppm }, o); if (teil !== 'v') O.seil(k, { x: g[0], y: g[1], ppm: r.ppm }, b, o); if (o.ende !== 0 && teil !== 'h') O.seil(k, { x: h[0], y: h[1], ppm: r.ppm }, { x: h[0] + (o.eq || 14), y: Math.min(h[1] + r.ppm * .75, r.y), ppm: r.ppm }, { durch: .05, ...o }); },
    // 12 Leute an Seilen vor dem Ballon; ohne = Nummern, die fehlen
    zwoelf: (k, o = {}) => { const N = ['m2', 'baecker', 'm5', 'filz', 'm9', 'trainer', 'm12', 'patient', 'm15', 'chor3', 'm20', 'm7']; N.forEach((n, i) => { if ((o.ohne || []).includes(i)) return; const x = -5.2 + i * .9, y = 4.6 - (i % 2) * .7, r = O.fig(k, n, { welt: [x, y], blick: 95 + (i - 5) * 4, arms: HALT, emo: o.emo || 'neutral', ...(o.f ? o.f(i) : {}) }); Z.anSeil(k, r, [(i - 5.5) * .7, 6.1, o.z || .35], { durch: o.durch === undefined ? .25 : o.durch, ende: 0 }); }); },
    // Lotte haelt n Seile (Knaeuel) am Boden
    buendel: (k, r, n, zu, o = {}) => { for (let i = 0; i < n; i++) Z.anSeil(k, r, [zu[0] + .12 - i * .1, zu[1], zu[2] - i * .062], { durch: o.durch === undefined ? .1 : o.durch, quer: (i % 3 - 1) * .12, teil: o.teil, ende: i < 3 ? undefined : 0, eq: (i - 1) * 24 }); },
    // Figur mit Buendel, die Seile zum Ballon laufen hinter ihr (nicht vor dem Gesicht)
    mitBuendel: (k, fig, n, zu, o = {}) => { Z.buendel(k, fig({ alpha: 0, schatten: 0 }), n, zu, { ...o, teil: 'h' }); const r = fig({}); Z.buendel(k, r, n, zu, { ...o, teil: 'v' }); return r; },
    // Ballon oben in der Rinne, Lotte haengt darunter
    // (aus der Weltlage projiziert: von unten gesehen staende die Requisite sonst ausserhalb des Bildes)
    oben: (k, o = {}) => { const x = .55 + (o.dx || 0), y = 7.35, z = 10.9 + (o.dz || 0), a = k.p3(x, y, z), r = k.p3(x + 2, y, z + 3), l = k.p3(x - 2, y, z + 3), h = k.p3(x, y, z + 6), n = .92 / 400; if (a.z < .3 || h.z < .3) return;
      k.draw(c => { c.transform((r.x - l.x) / 4 * n, (r.y - l.y) / 4 * n, (a.x - h.x) / 6 * n, (a.y - h.y) / 6 * n, a.x, a.y); P.draw(c, 'ob_ja', { voll: 1, kipp: S_(k.t * .7) * .02 + (o.kipp || 0) }, k.t); }); },
    lotte: (k, o = {}) => { const dz = o.dz || 0; return O.haengt(k, { z: O.LH + dz, oben: [.9 + (o.dx || 0), 7.3, 11 + dz], lang: 1.2, ...o }); },
    // DU am Seil neben Lotte; z = Fusshoehe
    du: (k, o = {}) => { const z = Array.isArray(o.z) ? L.kf(o.z, k.t) : o.z === undefined ? 4.62 : o.z, x = o.x === undefined ? O.LX - .98 : o.x, y = o.y === undefined ? O.LY - .05 : o.y, dz = o.dz || 0, q = { b: .034 }; if (o.klett) o = { ...o, arms: Z.klett(k.t * o.klett), dreh: o.dreh === undefined ? 78 : o.dreh };
      const q0 = { legs: 'crouch', schatten: 0, arms: HALTEN, ...o, welt: [x, y, z + dz] }, r = O.du(k, { ...q0, alpha: 0 }), h = o.klett ? [(r.handL[0] + r.handR[0]) / 2 + r.ppm * .03, (r.handL[1] + r.handR[1]) / 2] : r.handL, fern = o.fern || r.ppm < 130, oben = fern ? k.p3(.75, 7.3, 11 + dz) : k.p3(x + .1, y + .1, z + dz + 6.5), an = fern ? 1 : .25, f = r.ppm * .05, lo = Math.max(r.handL[1], o.klett ? r.handR[1] : 0), hi = Math.min(r.handL[1], o.klett ? r.handR[1] : 1e9);
      if (!o.hinten) { O.seil(k, { x: h[0], y: hi - f, ppm: r.ppm }, { x: h[0] + (oben.x - h[0]) * an, y: Math.min(oben.y, hi - r.ppm * 3), ppm: r.ppm }, q); if (hi < lo - f * 2) O.seil(k, { x: h[0], y: hi + f, ppm: r.ppm }, { x: h[0], y: lo - f, ppm: r.ppm }, q); O.seil(k, { x: h[0], y: lo + f, ppm: r.ppm }, { x: h[0] + 6, y: lo + r.ppm * Math.min(2.2, z + dz + .75), ppm: r.ppm }, q); }
      return O.du(k, q0); },
    klett: t => { const a = (t * 1.5) % 1, l = Math.floor(t * 1.5) % 2, h = -.02 - .26 * a, g = -.28 + .26 * a; return { L: [.52, l ? h : g, 'grip', 0, 'front'], R: [1.12, l ? g : h, 'grip', 0, 'front'] }; },
    // Geranien vor dem letzten Wort (Ansicht d_wort); auf 0..1 = zur Seite gebogen
    blumen: (k, auf = 0) => { const u = Array.isArray(auf) ? L.kf(auf, k.t) : auf; k.draw(c => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#2f7533'; c.beginPath(); c.moveTo(-20, 760 + u * 60); c.quadraticCurveTo(960, 760 + u * 620, 1940, 760 + u * 60); c.lineTo(1940, 1100); c.lineTo(-20, 1100); c.fill(); for (let i = 0; i < 96; i++) { const r = rnd(i * 3 + 1), q = rnd(i * 7 + 2), x0 = i % 32 * 62 - 10 + r * 40, reihe = Math.floor(i / 32), hoch = (reihe === 0 ? 560 : reihe === 1 ? 720 : 900) + q * 90, d = x0 < 960 ? -1 : 1, x = x0 + d * u * 120 + O.S_(k.t * 1.6 + i) * 5, y = hoch + u * (430 - Math.min(330, Math.abs(x0 - 960) * .45)) + O.S_(k.t * 2 + i * 2) * 4; if (i % 3 === 0) shape(c, ell(x, y + 70, 92, 76), i % 2 ? '#3f8f3a' : '#357f38', { lw: 8, shW: 18 }); for (let j = 0; j < 5; j++) { const a = j * 1.257 + r; shape(c, ell(x + Math.cos(a) * 27, y + S_(a) * 27, 27), ['#e8415a', '#f07a9a', '#d92f3f'][i % 3], { lw: 6, sh: false }); } shape(c, ell(x, y, 13), '#ffd76a', { lw: 4, sh: false }); } shape(c, c2 => c2.rect(-20, 1010 + u * 200, 1960, 300), '#b5602f', { lw: 10, sh: false }); }); },
    // Glocke laeutet + Bildpuls
    laut: (k, v = .5, t0 = 0) => O.laeuten(k, v, t0),
    chorAtem: () => {},
  };
  return { O, Z, vor };
};
