// Folge 9, Kapitel 02: DUs Umriss als eigene Zeichnung, immer im klaren Profil (schaut nach rechts), Glieder vom Rumpf abgespreizt. Wird flach auf Boden oder Wand gelegt.
//   male(c, pose, { hut }   Einheit Meter, Ursprung = unter den Fuessen, y nach unten; Hoehe rund 1,5. Pose = Winkel in Grad: 0 = nach unten, 90 = nach vorn, 180 = nach oben
//   mix(a, b, u) mischt zwei Haltungen; lauf(t, [[t0, pose], [t1, pose], ...]) weich dazwischen
const D = Math.PI / 180, lerp = (a, b, u) => a + (b - a) * u;
const mix = (a, b, u) => typeof a === 'number' ? lerp(a, b === undefined ? a : b, u) : Array.isArray(a) ? a.map((v, i) => mix(v, b[i], u)) : Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, a[k] === undefined ? lerp(k === 'armL' ? 1 : 0, b[k], u) : b[k] === undefined ? lerp(a[k], k === 'armL' ? 1 : 0, u) : mix(a[k], b[k], u)]));
const lauf = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const v = (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), u = v * v * (3 - 2 * v); return mix(L[i - 1][1], L[i][1], u); } return L[L.length - 1][1]; };
// lean = Rumpf nach vorn, nick = Kopf nach vorn (zusaetzlich), bein/arm: [[oben, unten], [oben, unten]] (Winkel absolut), mund 0..1 vorgestuelpt, finger 0..1, apfel 0..1, maul 0..1 offen
const POSE = {
  steht: { lean: 2, nick: 0, bein: [[6, 2], [-6, -4]], arm: [[18, 34], [-24, -6]], armL: 1 },
  geht1: { lean: 5, nick: 0, bein: [[34, 22], [-30, -44]], arm: [[-38, -12], [36, 62]] }, geht2: { lean: 5, nick: 0, bein: [[-30, -44], [34, 22]], arm: [[36, 62], [-38, -12]] },
  sitzt: { lean: -10, nick: 4, bein: [[92, 4], [84, -6]], arm: [[50, 84], [-34, -8]] },
  apfel: { lean: -4, nick: -4, bein: [[8, 2], [-10, -6]], arm: [[74, 112], [-30, -8]], armL: 1.15, apfel: 1 },
  geduckt: { lean: 44, nick: 26, bein: [[112, -22], [98, -34]], arm: [[176, 92], [188, 104]], armL: 2.05 },
  zeigt: { lean: -4, nick: -6, bein: [[8, 2], [-10, -6]], arm: [[96, 168], [-38, 30]], armL: 1.35, finger: 1 },
  holtluft: { lean: -16, nick: -14, bein: [[10, 2], [-12, -6]], arm: [[-30, 16], [-46, -4]], mund: .3 }, pustet: { lean: 34, nick: -30, bein: [[10, 2], [-14, -8]], arm: [[-44, -8], [-62, -24]], mund: 1 },
  imbett: { lean: -6, nick: 2, bein: [[90, 88], [86, 88]], arm: [[42, 74], [20, 60]] }, bettgaehnt: { lean: -16, nick: -20, bein: [[90, 88], [86, 88]], arm: [[138, 176], [214, 184]], armL: 1.6, maul: 1 }, bettlampe: { lean: 14, nick: 0, bein: [[90, 88], [86, 88]], arm: [[62, 78], [20, 60]], armL: 1.45 },
  gaehnt: { lean: -12, nick: -20, bein: [[8, 2], [-12, -6]], arm: [[138, 176], [214, 184]], armL: 1.6, maul: 1 } };
const kapsel = (c, a, b, w0, w1 = w0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, n = 10; for (let i = 0; i <= n; i++) { const u = i / n; c.beginPath(); c.arc(lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(w0, w1, u) / 2, 0, 7); c.fill(); } c.lineWidth = Math.min(w0, w1); c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
const vor = (p, w, l) => [p[0] + Math.sin(w * D) * l, p[1] + Math.cos(w * D) * l];
function male(c, q, o = {}) {
  const L = q.armL || 1, OS = .21, US = .23, OA = .22 * L, UA = .22 * L, RU = .36, KR = .235; c.save(); c.fillStyle = c.strokeStyle = '#000';
  const B = q.bein.map(b => { const k = vor([0, 0], b[0], OS), f = vor(k, b[1], US); return { k, f }; }), tief = Math.max(...B.map(b => b.f[1])), xm = o.fuss === undefined ? Math.max(...B.filter(b => b.f[1] > tief - .02).map(b => b.f[0])) : o.fuss; c.translate(-xm * (o.fest === 0 ? 0 : 1), -tief - .045);
  for (const { k, f } of B) { kapsel(c, [0, 0], k, .16, .13); kapsel(c, k, f, .13, .1); c.beginPath(); c.ellipse(f[0] + .055, f[1] + .008, .115, .05, 0, 0, 7); c.fill(); }
  const hals = vor([0, 0], 180 - q.lean, RU), sch = vor([0, 0], 180 - q.lean, RU - .07); kapsel(c, [0, -.02], hals, .24, .2);
  if (o.ranzen) { c.save(); c.rotate(q.lean * D); c.fillRect(-.36, -.35, .27, .3); c.fillRect(-.4, -.37, .31, .09); c.restore(); }
  const kw = q.lean + q.nick, ko = vor(hals, 180 - (q.lean + q.nick * .6), KR * .82);
  c.save(); c.translate(ko[0], ko[1]); c.rotate(kw * D); c.beginPath(); c.ellipse(0, 0, KR, KR * .98, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(KR * 1.0, .03, .05, .042, 0, 0, 7); c.fill();                                                            // Nase
  for (const [w, r] of [[-58, .085], [-86, .1], [-114, .1], [-142, .095], [-170, .08], [-30, .06]]) { c.beginPath(); c.arc(Math.cos(w * D) * KR * .98, Math.sin(w * D) * KR * .98, r, 0, 7); c.fill(); } // Locken
  if (q.mund > .02) { const m = q.mund; c.beginPath(); c.ellipse(KR * .82, .1, .085 * m + .03, .075 * m + .03, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(KR * .8, .055); c.lineTo(KR * .98 + .1 * m, .085); c.lineTo(KR * .98 + .1 * m, .135); c.lineTo(KR * .7, .17); c.fill(); }
  if (q.maul > .02) { const m = q.maul; c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.moveTo(KR * .25, .115); c.lineTo(KR * 1.3, .115 - .075 * m); c.lineTo(KR * 1.3, .115 + .13 * m); c.closePath(); c.fill(); c.restore(); }
  if (o.hut) { c.save(); c.translate(-.02, -KR * 1.02); c.rotate(-8 * D); c.beginPath(); c.moveTo(-.125, .03); c.lineTo(0, -.33); c.lineTo(.125, .03); c.closePath(); c.fill(); c.beginPath(); c.arc(0, -.335, .042, 0, 7); c.fill(); c.restore(); }
  c.restore();
  q.arm.forEach((a, i) => { const e = vor(sch, a[0], OA), h = vor(e, a[1], UA); kapsel(c, sch, e, .11, .095); kapsel(c, e, h, .095, .08); c.beginPath(); c.arc(h[0], h[1], .062, 0, 7); c.fill(); if (i) return;
    if (q.finger > .02) kapsel(c, h, vor(h, 176, .19 * q.finger), .05, .042);
    if (q.buch) { const p = vor(h, 120, .02); c.save(); c.translate(p[0], p[1]); c.rotate(-12 * D); c.fillRect(-.03, -.2, .3, .24); c.restore(); }
    if (q.apfel > .3) { const p = vor(h, 150, .15); c.save(); c.translate(p[0], p[1]); c.scale(q.apfel, q.apfel); c.beginPath(); c.ellipse(-.05, 0, .1, .125, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(.05, 0, .1, .125, 0, 0, 7); c.fill(); kapsel(c, [0, -.1], [.02, -.19], .026); c.beginPath(); c.ellipse(.075, -.17, .06, .026, -.4, 0, 7); c.fill(); c.restore(); } });
  c.restore();
}
module.exports = { male, mix, lauf, POSE };
