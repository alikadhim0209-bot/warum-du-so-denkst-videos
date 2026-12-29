// Folge 18 "Schritte": gemeinsame Helfer.   const H = require('./_h')(T)
// H.umarmung(k, { u, kurz })   die Bruecke ueber dem Bach (Kulisse e18_bach): Polizist links, Einbrecher rechts, beide lehnen sich vor und halten sich am Kragen; Mira und DU haengen dazwischen und umarmen sich. u 0..1 = Umarmung schliesst sich
// H.band(k, r, seite, zahl, s)  Zaehler am Handgelenk einer Figur (r = Rueckgabe von k.actor). Null ist rot
module.exports = T => {
  const { shape, line, rr, tube, clamp, INK } = T, R1 = require('../../engine/rig.js'), C = require('../cast.js'), H = {}, mix = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); }; H.mix = mix; H.gl = gl;
  const A = H.A = (k, n, welt, o = {}) => k.actor(n, { welt, ruhig: true, ...o });
  H.umarmung = (k, o = {}) => {
    const u = gl(o.u === undefined ? 1 : o.u), sch = Math.sin(k.wt * 1.7) * .006, sw = Math.sin(k.wt * 2.1), v = o.vor === undefined ? 1 : o.vor;     // vor 0..1: wie weit sich die Maenner schon vorgebeugt haben
    const bein = B => ({ L: [-B.tw * .24, 0, -B.leg * .5 * v, 0], R: [B.tw * .24, 0, -B.leg * .34 * v, 0], hip: B.leg * .09 * v });
    const mann = (n, x, d, q) => A(k, n, [x, .06, 0], { dreh: d * 74, kopf: d * -30, lean: d * (o.lehn || 21) * v, legs: 'frei', bein, arms: 'reach', schatten: .8, ...q });
    const zg = 1.27 + sch;
    const ein = mann('einbrecher', 1.06, -1, { emo: o.ein || 'worried', look: [-.7, .2], greif: { R: { welt: [.45, -.06, .66 + sch] }, L: { welt: [.1, .1, .8], hinten: 1 } } });
    const pol = mann('polizist', -1.06, 1, { emo: o.pol || 'determined', look: [.7, .2], greif: { L: { welt: [-.56, -.06, .60 + sch] } }, arms: { L: [-.3, .5, 'open', 0, 'front'], R: [-.3, .5, 'relax', 0, 'weg'] } });
    // sein freier Arm: ueber die Kinder hinweg in den Kragen des Einbrechers
    if (o.kragen !== 0) { const a = k.p3(-.60, 0, 1.0 + sch), b = k.p3(mix(.1, .655, o.griff === undefined ? 1 : o.griff), 0, 1.075 + sch), q = b.ppm / 400, f = C.polizist.top; k.draw(c => { c.save(); const w = Math.atan2(b.y - a.y, b.x - a.x), m = [(a.x + b.x) / 2, (a.y + b.y) / 2 - q * 62]; c.translate(a.x, a.y); c.scale(q, q); const E = [(b.x - a.x) / q, (b.y - a.y) / q], M = [(m[0] - a.x) / q, (m[1] - a.y) / q]; tube(c, [0, 0], M, E, 50, f); c.save(); c.translate(E[0] * .84 + M[0] * .16, E[1] * .84 + M[1] * .16 + 4); c.rotate(w + .2); H.bandbild(c, 0); c.restore(); R1.hand(c, 'fist', E[0] + 12, E[1], w, 1, 1.05, C.polizist.skin); c.restore(); }); }
    const baumel = (vo, ph) => B => ({ L: [-B.tw * .22, B.leg * .66, -B.leg * .42 + sw * 9, -26], R: [B.tw * .22, B.leg * (.54 + ph * .08), B.leg * vo * -2.6 + Math.sin(k.wt * 2.1 + ph) * 9, -18], hip: 0 });
    const x = mix(.52, .325, u), z = -.55 + sch, hand = (s, w) => ({ welt: [mix(s * .1, s * .47, u), -.2, z + w], hinten: 0 });
    const mi = A(k, 'mira', [-x, -.1, z], { dreh: 44, kopf: -14, lean: mix(-3, 3, u), tilt: mix(0, 7, u), legs: 'frei', bein: baumel(.1, 0), arms: 'hug', emo: o.mira || 'touched', look: [.5, .1], schatten: 0, greif: { R: hand(1, .62) }, ...o.sm });
    const du = A(k, 'du', [x, -.14, z], { dreh: -44, kopf: 14, lean: mix(3, -3, u), tilt: mix(0, -7, u), legs: 'frei', bein: baumel(.08, 1), arms: 'hug', emo: o.du || 'touched', look: [-.5, .1], schatten: 0, greif: { L: hand(-1, .56) }, ...o.sd });
    H.band(k, du, 'L', 0, { x: 84, y: -10, rot: -6 }); return { pol, ein, mi, du }; };
  const band = H.bandbild = (c, zahl, br = 74) => { const t = String(zahl); br = Math.max(br, 40 + t.length * 34); shape(c, rr(-br / 2, -37, br, 74, 18), '#20234a', { lw: 8, shW: 8 }); c.font = '66px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = zahl === 0 ? '#ff5545' : '#8dffb0'; c.shadowColor = c.fillStyle; c.shadowBlur = 14; c.fillText(t, 0, 5); c.shadowBlur = 0; };
  H.band = (k, r, seite, zahl, o = {}) => { const h = r['hand' + seite]; if (!h) return; const q = r.s * (o.s || 1); k.draw(c => { c.save(); c.translate(h[0] + (o.x || 0) * r.s, h[1] + (o.y || 0) * r.s); c.rotate((o.rot || 0) * Math.PI / 180); c.scale(q, q); band(c, zahl); c.restore(); }); };
  return H; };
