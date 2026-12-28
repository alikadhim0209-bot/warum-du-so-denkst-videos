// Mund ab Folge 11 (ENGINE.md, "Version 4"): eine einzige, stufenlos verformbare Zeichnung statt fester Bilder.
// werte(laute, t) macht aus den Lauten von engine/laute.py die Mundstellung fuer genau diesen Zeitpunkt (keine Zufallszahlen, kein Gedaechtnis); mund() zeichnet sie.
const R1 = require('./rig'), { INK, col, shade, ell } = R1;
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), st01 = (v, a, b) => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// auf = Oeffnung in Einheiten, br = halbe Breite, rund 0..1 (gespitzt), zo/zu = Zahnreihe oben/unten, zg = Zunge hinten unten, zh = Zungenspitze oben, bi = Unterlippe an den Zaehnen
const K = ['auf', 'br', 'rund', 'zo', 'zu', 'zg', 'zh', 'bi'];
const FORM = {
  a:   { auf: 44, br: 29, rund: .22, zo: .55, zu: .12, zg: 1, zh: 0, bi: 0 },
  e:   { auf: 27, br: 33, rund: .08, zo: .75, zu: .2, zg: .8, zh: 0, bi: 0 },
  i:   { auf: 17, br: 36, rund: 0, zo: 1, zu: .7, zg: .3, zh: 0, bi: 0 },
  o:   { auf: 35, br: 17, rund: 1, zo: 0, zu: 0, zg: .5, zh: 0, bi: 0 },
  u:   { auf: 16, br: 11, rund: 1, zo: 0, zu: 0, zg: 0, zh: 0, bi: 0 },
  sch: { auf: 17, br: 18, rund: .75, zo: 1, zu: .9, zg: 0, zh: 0, bi: 0 },
  s:   { auf: 12, br: 28, rund: .1, zo: 1, zu: .9, zg: 0, zh: .15, bi: 0 },
  l:   { auf: 23, br: 27, rund: .15, zo: .7, zu: .1, zg: 0, zh: 1, bi: 0 },
  r:   { auf: 19, br: 26, rund: .2, zo: .5, zu: .25, zg: .7, zh: 0, bi: 0 },
  fw:  { auf: 11, br: 27, rund: .1, zo: 1, zu: 0, zg: 0, zh: 0, bi: 1 },
  zu:  { auf: 0, br: 23, rund: .12, zo: 0, zu: 0, zg: 0, zh: 0, bi: 0 },
  pause: { auf: 0, br: 21, rund: 0, zo: 0, zu: 0, zg: 0, zh: 0, bi: 0 },
};
const NEUTRAL = { a: 1, e: .9, i: .9, o: 1.25, u: 1.25, sch: 1.3, s: .75, l: .9, r: .4, fw: 1.7, zu: .5, pause: 1 }; // wie stark ein Laut seine Nachbarn mitzieht
const VORLAUF = .035, BREIT = .042; // Lippen sind frueher da als der Ton; halbe Breite der Ueberblendung
// Miene je Mund aus EMO. e = Mundwinkel hoch(+)/runter(-), s = schief (rechts hoeher), w = Breite und o = Oeffnung beim Sprechen, y = Lage und R... = Stellung in Ruhe (nicht genannt = zu), wv = zittert, la = lacht
const MIENE = {
  flat: { Rbr: 19, y: 4 }, small: { e: .2, w: .9, o: .85, Rbr: 11, y: 3 }, smile: { e: .8, w: 1.12, Rbr: 28, y: 2 }, smirk: { e: .4, s: .55, w: 1.05, o: .9, Rbr: 26, y: 4 }, crooked: { e: -.05, s: -.35, o: .95, Rbr: 20, y: 5 }, frown: { e: -.95, w: .98, o: .95, Rbr: 24, y: 6 },
  o: { o: 1.1, w: .95, Rauf: 32, Rbr: 14, Rrund: 1, y: 4 }, O: { o: 1.22, Rauf: 66, Rbr: 25, Rrund: 1, Rzg: .55, y: 8 }, wavy: { e: -.35, s: .1, w: 1.04, o: .9, Rbr: 30, y: 5, wv: 1 }, teeth: { e: -.3, w: 1.14, o: .85, Rauf: 27, Rbr: 34, Rzo: 1, Rzu: 1, y: 6 },
  grin: { e: 1, w: 1.18, o: 1.1, Rauf: 34, Rbr: 38, Rzo: 1, Rzg: .8, y: 2 }, laugh: { e: 1.05, w: 1.2, o: 1.2, Rauf: 46, Rbr: 38, Rzo: 1, Rzg: .9, y: 2, la: 1 }, cry: { e: -1, w: 1.1, o: 1.1, Rauf: 38, Rbr: 34, Rzo: .3, Rzg: .6, y: 8 },
};
const NULL = { e: 0, s: 0, w: 1, o: 1, y: 4, wv: 0, la: 0, Rauf: 0, Rbr: 20, Rrund: 0, Rzo: 0, Rzu: 0, Rzg: 0, Rzh: 0, Rbi: 0 };
const KERN = [-.92, -.7, -.46, -.23, 0, .23, .46, .7, .92].map(x => [x * BREIT, .5 + .5 * Math.cos(x * Math.PI)]);
function werte(L, t) { // -> { p, an } an: 0 = Ruhemiene, 1 = spricht; null, wenn diese Zeile gerade nichts zu sagen hat
  if (!L || !L.length) return null; const T = t + VORLAUF, a = L[0][0], z = L[L.length - 1][0]; if (T < a - .12 || t > z + .2) return null;
  const an = st01(T, a - .09, a) * (1 - st01(t, z + .02, z + .18)); let i = 0; while (i + 1 < L.length && L[i + 1][0] <= T - BREIT) i++;
  const p = {}; for (const k of K) p[k] = 0; let g = 0, zuP = 0;
  for (const [d, w] of KERN) { const q = T + d; let j = i; while (j + 1 < L.length && L[j + 1][0] <= q) j++; const f = q < a ? 'pause' : L[j][1], s = q < a ? 1 : L[j][2], F = FORM[f] || FORM.r, m = w * (NEUTRAL[f] || 1); g += m; for (const k of K) p[k] += m * F[k] * (k === 'auf' && f !== 'zu' ? s : 1); }
  for (const k of K) p[k] /= g;
  // M B P: Lippen wirklich zu, mindestens .05 s lang; F W: Unterlippe wirklich an den Zaehnen
  const nah = (n, halt) => { let r = 0; for (let j = Math.max(0, i - 3); j < L.length && L[j][0] < T + .2; j++) if (L[j][1] === n) { const x = L[j][0], y = Math.max(x + halt, j + 1 < L.length ? Math.min(L[j + 1][0], x + .12) : x + halt); r = Math.max(r, st01(T, x - .052, x - .004) * (1 - st01(T, y, y + .055))); } return r; };
  zuP = nah('zu', .05); p.auf *= 1 - zuP; const b = nah('fw', .045); for (const k of K) if (k !== 'rund') p[k] = lerp(p[k], FORM.fw[k], b * .9 * (1 - zuP)); p.press = zuP;
  return { p, an };
}
const ausEnv = v => v <= .03 ? null : { p: { ...FORM.a, auf: 8 + v * 40, br: 25 + v * 7, press: 0 }, an: 1 }; // talk als Zahl oder Keyframes: nur auf und zu
function miene(mt, mt2, k) { const A = MIENE[mt] || {}, B = mt2 ? MIENE[mt2] || {} : A, r = {}; for (const i in NULL) { const a = A[i] === undefined ? NULL[i] : A[i], b = B[i] === undefined ? NULL[i] : B[i]; r[i] = lerp(b, a, k); } return r; }
// c = Zeichenflaeche (auch Wickel), M = { p, an } oder null (schweigt), m = miene(...), sp = Figur
function mund(c, M, m, sp, t = 0) {
  const an = M ? M.an : 0, haut = sp.skin || '#f3c6a0', S = R1.Look.strich, p = { press: M && M.p.press || 0 };
  for (const k of K) { const q = M ? M.p[k] : 0; p[k] = lerp(m['R' + k] || 0, k === 'auf' ? q * m.o : k === 'br' ? q * lerp(m.w, 1, M ? M.p.rund * .7 : 0) : q, an); }
  if (m.la) p.auf += Math.abs(Math.sin(t * 12)) * 11 * m.la * (1 - an);
  const auf = p.auf, e = m.e, w = p.br, ru = p.rund, kipp = m.s;
  c.save(); c.translate(0, m.y * (1 - an) + 2 * an);
  if (m.wv * (1 - an) > .05 && auf < 3) { const h = m.wv * (1 - an); c.beginPath(); for (let i = 0; i <= 24; i++) { const x = -w + i / 12 * w, y = Math.sin(i * .9 + t * 14) * 5 * h - e * 6 * (Math.abs(x / w) - .5); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = col(INK); c.lineWidth = 8 * S; c.lineCap = c.lineJoin = 'round'; c.stroke(); c.restore(); return; }
  // Mundwinkel: Laecheln zieht sie hoch, Trauer runter; runde Laute zaehmen das
  const ez = 1 - .55 * ru, yl = -(e - kipp * .9) * 9.5 * ez, yr = -(e + kipp * .9) * 9.5 * ez, mi = e * 7.5 * ez * (1 - .5 * st01(auf, 0, 30));
  const ho = auf * (e > 0 ? lerp(.42, .3, Math.min(1, e)) : .42), hu = auf - ho, oy = mi - ho, uy = mi + hu, k1 = lerp(.5, 1, ru), k2 = lerp(.6, .55, ru); // k1: wie senkrecht der Rand am Winkel steht
  const l = [-w, yl], r = [w, yr], ob = q => { q.bezierCurveTo(l[0] + w * (1 - k1) * .8, lerp(l[1], oy, k1 * .56), -w * k2, oy, 0, oy); q.bezierCurveTo(w * k2, oy, r[0] - w * (1 - k1) * .8, lerp(r[1], oy, k1 * .56), r[0], r[1]); };
  const un = q => { q.bezierCurveTo(r[0] - w * (1 - k1) * .35, lerp(r[1], uy, .34 + .22 * k1), w * (k2 + .06), uy, 0, uy); q.bezierCurveTo(-w * (k2 + .06), uy, l[0] + w * (1 - k1) * .35, lerp(l[1], uy, .34 + .22 * k1), l[0], l[1]); };
  const weg = q => { q.moveTo(l[0], l[1]); ob(q); un(q); q.closePath(); }, lipC = sp.lips || shade(mischen(haut, '#c8485a', .34), -.04);
  const offen = st01(auf, 1.5, 6);
  // Lippen: weiches Band um den Mund, bei O, U und Sch voller
  c.lineJoin = c.lineCap = 'round'; const band = (sp.lips ? 12 : 7) + (sp.lips ? 5 : 8) * ru + 3 * offen; c.save(); c.globalAlpha *= (sp.lips ? 1 : .85) * Math.max(sp.lips ? .9 : 0, offen, p.press * an); c.beginPath(); weg(c); c.strokeStyle = col(lipC); c.lineWidth = 7 * S + band; c.stroke(); c.restore();
  if (offen > 0) {
    c.beginPath(); weg(c); c.fillStyle = col('#6d1036'); c.fill(); c.save(); c.beginPath(); weg(c); c.clip();
    // Zunge: hinten unten als Huegel, bei L die Spitze oben an den Zaehnen
    if (p.zg * (1 - p.zh) > .05) { const h = auf * .42 * p.zg; c.beginPath(); c.ellipse(0, uy + auf * .1, w * .68, h + 2, 0, 0, 7); c.fillStyle = col('#f0607f'); c.fill(); if (auf > 26) { c.beginPath(); c.moveTo(0, uy - h * .72); c.quadraticCurveTo(1, uy - h * .3, 0, uy); c.strokeStyle = col('rgba(140,20,60,.4)'); c.lineWidth = 3; c.stroke(); } }
    if (p.zh > .05) { const z = p.zh, sy = lerp(uy, oy + auf * .3, z); c.beginPath(); c.moveTo(-w * .55, uy + 4); c.bezierCurveTo(-w * .5, lerp(uy, sy, .7), -w * .26, sy, 0, sy); c.bezierCurveTo(w * .26, sy, w * .5, lerp(uy, sy, .7), w * .55, uy + 4); c.closePath(); c.fillStyle = col('#f0607f'); c.fill(); c.beginPath(); c.moveTo(-w * .2, sy + auf * .2); c.quadraticCurveTo(0, sy + auf * .1, w * .2, sy + auf * .2); c.strokeStyle = col('rgba(255,255,255,.35)'); c.lineWidth = 3; c.stroke(); }
    // Zahnreihen folgen dem Lippenrand
    const zahn = (h, oben) => { if (h < 1) return; const y0 = oben ? oy : uy, d = oben ? 1 : -1, n = w * 1.2; c.beginPath(); c.moveTo(-n, (oben ? Math.min(yl, oy) : Math.max(yl, uy)) - d * 12); c.lineTo(-n, yl + d * h * .8); c.quadraticCurveTo(-w * .55, y0 + d * h, 0, y0 + d * h); c.quadraticCurveTo(w * .55, y0 + d * h, n, yr + d * h * .8); c.lineTo(n, (oben ? Math.min(yr, oy) : Math.max(yr, uy)) - d * 12); c.closePath(); c.fillStyle = col('#ffffff'); c.fill(); c.strokeStyle = col('rgba(42,20,104,.35)'); c.lineWidth = 2.6; c.stroke();
      c.strokeStyle = col('rgba(42,20,104,.17)'); c.lineWidth = 2.2; for (const x of [-.62, -.3, 0, .3, .62]) { c.beginPath(); c.moveTo(x * w, y0 - d * 4); c.lineTo(x * w, y0 + d * (h - 1.5)); c.stroke(); } };
    zahn(p.zu * Math.min(9, auf * .46), false); zahn(p.zo * Math.min(12, Math.max(auf * .54, p.bi * auf)), true); c.restore();
  }
  // Umriss, zugleich die Linie des geschlossenen Mundes
  c.beginPath(); weg(c); c.strokeStyle = col(INK); c.lineWidth = lerp(9, 7, offen) * S; c.stroke();
  if (p.bi > .15) { const y = uy + 1, b = p.bi; c.save(); c.globalAlpha *= st01(b, .15, .6); c.beginPath(); c.moveTo(-w * .84, lerp(yl, y, .72)); c.quadraticCurveTo(0, y - 4, w * .84, lerp(yr, y, .72)); c.quadraticCurveTo(w * .5, y + 14, 0, y + 14); c.quadraticCurveTo(-w * .5, y + 14, -w * .84, lerp(yl, y, .72)); c.closePath(); c.fillStyle = col(lipC); c.fill(); c.strokeStyle = col(INK); c.lineWidth = 5 * S; c.stroke(); c.restore(); }
  if (ru > .3 || auf > 24) { c.save(); c.globalAlpha *= .5 * Math.max(st01(ru, .3, .9), st01(auf, 24, 40) * .7); const y = uy + band * .5 + 8 + 4 * ru; c.beginPath(); c.moveTo(-w * .42, y - 2); c.quadraticCurveTo(0, y + 4, w * .42, y - 2); c.strokeStyle = col(shade(haut, -.38)); c.lineWidth = 4; c.stroke(); c.restore(); } c.restore(); // Schatten unter der Unterlippe
}
function mischen(a, b, k) { const A = R1.intern.parse(a), B = R1.intern.parse(b), h = v => Math.round(v).toString(16).padStart(2, '0'); return '#' + [0, 1, 2].map(i => h(lerp(A[i], B[i], k))).join(''); }
module.exports = { FORM, MIENE, werte, ausEnv, miene, mund, mischen };
