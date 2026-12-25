// Folge 9, Teil A (Kapitel 01 bis 06): Schatten auf dem Schulhof, gross und auf den ersten Blick lesbar.
// REGIE 3.2 stellt DU bei HO vor die Bank: dort faellt der Schatten in Lehne und Baumschatten und ist nicht zu sehen. Deshalb eigener Platz HOF.DU
// mit den Fahrten HO.f_aboden, HO.f_atot (frueh) und HO.t_aboden, HO.t_atot (Vormittag): Blick fast laengs der Sonne, der Umriss steht aufrecht rechts neben DU.
//     const TA = require('./_teil_a')(H, T);   const du = H.du(k, TA.HOF.DU, 60, {});   TA.hof(k, du, { ...TA.POSE.rennEnte(), uhr: '9:12' })
//     uhr: '9:12' | ['9:12', t0]  grosses Schild rechts neben dem Schattenkopf, 1,4 s, an seinem Fleck (uhrbei: [x, y, z] verschiebt es)
module.exports = (H, T) => {
  const CAST = require('../cast.js'), { P, clamp } = T, { F } = H, HOF = { DU: [-2.4, -1.9], SONNE: [.92, -.03, -.42], UHR: [.75, -2.75, 0] };
  const uhr = (k, txt, bei = HOF.UHR, t0 = .15, dauer = 1.4) => { if (Array.isArray(txt)) [txt, t0] = txt; const u = k.t - t0; if (u < 0 || u > dauer) return; k.draw(c => { const q = k.p3(...bei), a = Math.min(clamp(u / .15), clamp((dauer - u) / .15)); c.save(); c.globalAlpha *= a; c.translate(q.x, q.y - (1 - clamp(u / .18)) * 14); c.font = '96px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = '#ffffff'; c.strokeText(txt, 0, 0); c.fillStyle = '#2b46c8'; c.fillText(txt, 0, 0); c.restore(); }); };
  // Schatten auf dem Hof: etwas kraeftiger als sonst, Sonne so gedreht, dass DU ihn nicht verdeckt
  const hof = (k, du, o = {}) => { const { uhr: u, uhrbei, ...q } = o, r = H.schatten(k, du, { sonne: HOF.SONNE, kraft: .8, weit: 7, ...q }); if (u) uhr(k, u, uhrbei); return r; };
  // Ente nur fuer den Umriss: groesser und weiter vor dem Bauch als in Wirklichkeit, sonst verschmilzt sie mit dem Arm. schnabel 0..1 (Zahl)
  const ente = (o = {}) => (c, i) => { const { B, U } = H.mass('du'), s = Math.sin(i.dreh * Math.PI / 180) < 0 ? -1 : 1, z = (o.s || 1.55) * U; c.save(); c.translate(i.hip[0] + s * B.tw * (o.x || 1.55), i.hip[1] + (i.neck[1] - i.hip[1]) * (o.y || .78)); c.scale(z * s, z); P.draw(c, 'e9_ente', { mode: 'arm', dreh: 90, schnabel: o.schnabel || 0 }, 0); c.restore(); };
  const POSE = { rennEnte: (o = {}) => ({ legs: 'run', freq: 2.6, lean: 6, arms: { L: F(.02, .6, .6), R: F(.3, .45, -.8, 'fist') }, nah: ente(o) }) };
  // Laengere Beine und Arme nur fuer den Umriss: grosse Schritte bleiben auch im schraegen Schatten lesbar
  const lang = (b = 1.4, a = 1.2) => { const { B, sp } = H.mass('du'); return { dims: { ...(sp.dims || {}), leg: B.leg * b, arm: B.arm.map(v => v * a) } }; };
  POSE.rennt = (o = {}) => ({ legs: 'run', arms: 'run', freq: 2.4, lean: 14, extra: lang(1.75, 1.5), ...o });
  // Hampelmann ab t0 (Umriss von vorn): springt mit Armen und Beinen auf und zu, halbe Periode p; vorher reckt er sich ab ts
  const AUF = { L: [.8, -.58, 'open', 0, 'front'], R: [.8, -.58, 'open', 0, 'front'] }, ZU = { L: [.42, .34, 'open', 0, 'front'], R: [.42, .34, 'open', 0, 'front'] };
  POSE.hampel = (d, { ts = .15, t0 = .8, p = .42 } = {}) => { const arms = [[0, ts <= 0 ? AUF : ZU]], legs = [[0, 'stand']], dy = [[0, 0]]; if (ts > 0) arms.push([ts, AUF]); for (let t = t0, i = 0; t < d + p; t += p, i++) { const auf = i % 2; arms.push([t, auf ? AUF : ZU]); legs.push([t, auf ? 'wide' : 'stand']); dy.push([t, 0, 'lin'], [t + p / 2, -46, 'out'], [t + p - .01, 0, 'in']); } return { arms, legs, dy, dreh: 0, extra: lang(1.35, 2.1) }; };
  // Echte Ente unter DUs Arm, Kopf und Schnabel frei neben dem Koerper (sei -1 = im Bild links, 1 = rechts); Rueckgabe in H.du einsetzen
  const arm = (sei = -1, o = {}) => ({ nah: (c, i) => { const { B, U } = H.mass('du'), z = U * (o.s || 1.5); c.save(); c.translate(i.hip[0] + sei * B.tw * (o.x || .78), i.hip[1] + (i.neck[1] - i.hip[1]) * (o.y || .5)); c.scale(z, z); P.draw(c, 'e9_ente', { mode: 'arm', dreh: sei * (o.dreh || 72), kopf: o.kopf || 0, zucken: o.zucken }, 0); c.restore(); }, arms: { [sei < 0 ? 'L' : 'R']: [-.12, .56, 'relax', 0, 'front', undefined, .5], [sei < 0 ? 'R' : 'L']: F(.3, .5, -.4, 'fist') } });
  // Der Ballabdruck auf Wiebkes Ruecken gross, rund und dunkel (Kapitel 24 spiegelt ihn): H.wiebke(k, ..., { flecken: 0, extra: { ruecken: TA.fleck(tropfen) } }), tropfen 0..1 laeuft herunter, Zahl
  const fleck = (tr = 0) => (c, r) => { CAST.fleckwerte(0, 0).ruecken(c, r); const D = Math.PI / 180, x = 6, y = 24, R = 56, n = '#4a8571', f = '#1d4a40', p5 = (a, b, q, d) => r.poly([0, 1, 2, 3, 4].map(j => [a + Math.sin((j * 72 + d) * D) * q, b - Math.cos((j * 72 + d) * D) * q])), kreis = r.ell(x, y, R, R);
    r.shape(c, kreis, n, { lw: 0, sh: false }); c.save(); c.beginPath(); kreis(c); c.clip(); r.shape(c, p5(x, y, 21, 0), f, { lw: 0, sh: false }); for (let j = 0; j < 5; j++) { const a = j * 72, s = Math.sin(a * D), z = -Math.cos(a * D); r.line(c, [[x + s * 20, y + z * 20], [x + s * 40, y + z * 40]], 6, f); r.shape(c, p5(x + s * 54, y + z * 54, 21, a + 180), f, { lw: 0, sh: false }); } c.restore();
    if (tr > 0) { const e = y + R + 34 * tr * tr; r.line(c, [[x + 8, y + R - 6], [x + 8, e]], 8, n); r.shape(c, r.smooth ? r.smooth([[x + 8, e - 14], [x + 16, e + 4], [x + 8, e + 13], [x, e + 4]]) : r.ell(x + 8, e, 8, 12), '#cdf1ff', { lw: 4, sh: false }); } };
  return { HOF, fleck, hof, uhr, ente, arm, lang, POSE };
};
