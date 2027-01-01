// Die acht Einstellungen. u = Sekunden seit dem Schnitt, e = Zeitpunkt des Geraeuschs seit dem Schnitt. Ort der Figur ist immer die Ebene z = -1.0 vor dem Sofa.
import { weich, klemm, zitter, misch } from './folge.js';
import { lauf, mix, miene, handy, R } from './geraeusche_hilfe.js';
import { TUSCHE, farbe, linie, kreis, pinsel } from './figur_mal.js';
import { federn } from './geraeusche_raum.js';
const si = Math.sin, G9 = 9.81, nach = (u, e) => Math.max(0, u - e), ZITT = (t, a) => a * (si(t * 71) + 0.6 * si(t * 113 + 1)) / 1.6;
// ---------- Bild 1: liegen ----------
const LIEGT = { h: [-0.15, 2.42], neig: 0.98, kopf: [0.02, 0, -0.3], fr: [-1.25, 2.02], fl: [-2.2, 2.08], kr: [-0.35, 1], kl: [-0.2, 1], hebr: 0.15, hebl: 1.0, liegt: true };
const RUHIG = miene({ auf: 0.95, lid: 0.3, blick: [-0.25, 0.5], brau: [0.1, 0], m: { b: 0.15, e: 0.02 } });
const HANDYPLATZ = [1.05, 1.74];
// t0 = Anfangspose des Films (und Endpose): Hand schon unterwegs zum Handy
const START = { F: LIEGT, hr: [1.28, 2.62], hl: [0.1, 3.05], gier: -0.42, nick: 0.35, koerper: -0.35, G: RUHIG, lr: 1.05, ll: 1 };
const schirm1 = (t) => (c, b, h) => { c.fillStyle = farbe('#7cc4e8'); c.fillRect(-b / 2, -h / 2, b, h); const v = (t * 0.55) % 0.34; for (let i = -2; i < 4; i++) { const y = -h / 2 + i * 0.34 - v + 0.2; c.fillStyle = farbe(['#f2b632', '#e2483a', '#fff6e4'][(i + 3 + Math.floor(t * 0.55 / 0.34)) % 3]); c.fillRect(-b / 2 + 0.05, y, b - 0.1, 0.22); c.fillStyle = farbe('#1f4a66'); c.fillRect(-b / 2 + 0.05, y + 0.245, (b - 0.1) * 0.7, 0.03); } };
const liegendesHandy = (c, S, o = {}) => handy(c, HANDYPLATZ[0], -HANDYPLATZ[1], 1.45, { flach: 0.42, licht: o.licht ?? 0.0, farbe: o.farbe, schirm: o.schirm });
function bild1(t, e, cam1) {
  const g = 0.26, K = [[0, START], [g, { ...START, hr: [1.05, 1.95], gier: -0.3, nick: 0.6, G: miene({ ...RUHIG, blick: [0.35, 0.85] }), F: { ...LIEGT, h: [-0.15, 2.4], neig: 1.0 } }, 'sanft'], [g + 0.1, { ...START, hr: [1.02, 1.97], gier: -0.3, nick: 0.6, G: miene({ ...RUHIG, blick: [0.35, 0.85] }) }],
    [0.92, { ...START, hr: [0.12, 3.72], gier: -0.55, nick: 0.05, G: miene({ auf: 1, lid: 0.34, blick: [-0.6, 0.12], m: { b: 0.15, e: 0.02 } }) }, 'schnapp']];
  const P = lauf(K, t), q = nach(t, e), a = klemm(q / 0.1), ab = a * (1 + 0.5 * Math.exp(-q * 7) * Math.cos(q * 20)), grins = weich(1.0, 1.35, t) * (1 - a);
  // Nachschwingen: Schreck faehrt durch den ganzen Koerper
  if (t >= 0.92) { P.hr = [0.12 + 0.02 * si(t * 2.2), 3.72 + 0.03 * si(t * 1.9)]; P.G = mix(P.G, miene({ auf: 1, lid: 0.3, blick: [-0.6, 0.12], brau: [0.15, 0.1], m: { b: 0.19, e: 0.08, s: 0.03 } }), grins); }
  if (q > 0) { P.G = miene({ auf: 1 + 0.5 * ab, lid: 0, gross: 1 + 0.34 * ab, pup: 1 - 0.55 * klemm(ab), blick: [-0.5 + ZITT(t, 0.06), 0.02], brau: [1.1 * ab, 0.9 * a], m: { b: 0.1 + 0.03 * ab, h: 0.25 * ab, e: 0, zu: 0.6, y: 0.53 } }); P.F = { ...P.F, kopf: [0.16 * ab + ZITT(t, 0.012 * a), 0.16 * ab, -0.3 + 0.12 * ab], h: [LIEGT.h[0], LIEGT.h[1] + 0.07 * ab], fr: [-1.25, 2.02 + 0.34 * ab], fl: [-2.2 - 0.05 * ab, 2.08 + 0.3 * ab], hebl: 1 + 0.5 * ab }; P.hr = [P.hr[0] - 0.14 * ab + ZITT(t, 0.014 * a), P.hr[1] + 0.05 * ab]; P.hl = [0.1 - 0.75 * ab, 3.05 + 0.25 * ab]; P.gier = -0.55 + 0.12 * ab; }
  const hebt = t > g + 0.02, u = weich(g, 0.8, t);
  P.Hl = q > 0 ? { form: 'offen', w: -2.2, sp: 1, spreiz: 1 + 0.2 * ab } : { form: 'offen', w: 2.75, sp: -1, krumm: 0.25 };
  P.Hr = t < g + 0.02 ? { form: 'offen', w: mix(2.3, 1.75, t / g), sp: -1, krumm: 0.35 } : null;
  P.dazwischen = (c, S) => { if (!hebt) liegendesHandy(c, S, { licht: 0.25 * weich(0.1, 0.25, t), schirm: t > 0.12 ? schirm1(0) : null }); };
  P.davor = (c, S) => {
    if (hebt) { const x = S.hr[0], y = -S.hr[1]; handy(c, x - 0.1 * u - 0.0, y - 0.26 * u, mix(1.45, 0.16, u), { flach: mix(0.42, 1, klemm(u * 2)), schmal: mix(1, 0.6, u), licht: mix(0.25, 0.75 + 0.5 * a * Math.exp(-q * 2), u), griff: 'r', sp: -1, daumen: q > 0 ? 0 : 0.07 * Math.max(0, si(t * 9)) * weich(0.9, 1, t), schirm: schirm1(Math.min(t, e)) });
      if (q > 0 && q < 0.75) for (const [i, [dy, l, dr]] of [[-0.5, 1, 1], [-0.12, 1.25, -1], [0.25, 0.9, 1]].entries()) { const v = klemm((q - i * 0.035) / 0.42), X = x + 0.25, Y = y - 0.26 + dy, n = 16, L = []; for (let j = 0; j <= n; j++) { const s = Math.max(0, v * 1.35 - 0.55) + (j / n) * Math.min(0.55, v); L.push([X + s * 0.82 * l, Y + 0.07 * si(s * 9 + i * 2) * dr - 0.1 * s]); } pinsel(c, L, 0.14, TUSCHE, { a: 0.8 * (1 - weich(0.45, 0.75, q)), spitz: [0.1, 0.45] }); pinsel(c, L, 0.085, '#ffffff', { a: 0.92 * (1 - weich(0.45, 0.75, q)), spitz: [0.1, 0.45] }); } }
  };
  P.raum = 1.4; return P;
}
// ---------- Sitzen (Huefte auf der Kante, Fuesse am Boden) ----------
const SITZT = { h: [0, 1.8], fr: [0.62, 0.02], fl: [-0.62, 0.02], kr: [1, 0.6], kl: [-1, 0.6], sitz: true, neig: 0, kopf: [0, 0, 0] };
const SCHOSS = { F: SITZT, hr: [0.72, 1.95], hl: [-0.72, 1.95], G: miene({ lid: 0.25, m: { b: 0.15, e: 0.02 } }), lr: 1, ll: 1, gier: 0 };
function bild2(u, e) {
  const AUF = { ...SCHOSS, F: { ...SITZT, h: [0.05, 1.86], neig: -0.1, kopf: [-0.02, 0.06, -0.12] }, hr: [1.62, 5.15], hl: [-1.78, 5.3], lr: 1.3, ll: 1.3, G: miene({ auf: 0.05, froh: 0, brau: [0.7, 0.6], m: { b: 0.17, h: 0.34, e: 0, zu: 1, y: 0.48 } }) },
    WEIT = { ...AUF, F: { ...SITZT, h: [0.08, 1.95], neig: -0.24, kopf: [-0.06, 0.1, -0.2] }, hr: [1.35, 5.55], hl: [-2.15, 5.28], lr: 1.34, ll: 1.34, G: miene({ auf: 0.05, brau: [0.9, 0.8], m: { b: 0.19, h: 0.44, e: 0, zu: 1, y: 0.47 } }) },
    AUTSCH = { ...WEIT, F: { ...SITZT, h: [-0.05, 1.72], neig: 0.15, kopf: [0.08, -0.2, 0.2] }, hr: [1.75, 4.5], hl: [-1.75, 4.55], lr: 1.24, ll: 1.24, G: miene({ kniff: 1, auf: 0.5, brau: [-0.3, -0.9], m: { b: 0.27, h: 0.17, e: -0.05, z: 1, y: 0.47 }, rot: 0.5 }) },
    GLUECK = { ...SCHOSS, F: { ...SITZT, h: [0, 1.68], neig: 0.07, kopf: [0.06, -0.12, 0.2] }, hr: [1.28, 1.95], hl: [-1.28, 1.95], lr: 1, ll: 1, G: miene({ auf: 0.05, froh: 1, brau: [0.75, 0.3], m: { b: 0.27, h: 0.17, e: 0.13, z: 0.5, zu: 1, y: 0.42 }, rot: 0.9 }) };
  const P = lauf([[0, { ...SCHOSS, F: { ...SITZT, h: [0, 1.66], kopf: [0, -0.1, 0.06] }, hr: [1.25, 2.95], hl: [-1.25, 2.95], lr: 1.1, ll: 1.1, G: miene({ auf: 0.5, lid: 0.4, m: { b: 0.15, h: 0.08, e: 0, zu: 0.5 } }) }], [0.4, AUF, 'raus'], [e, WEIT, 'rein'], [e + 0.1, AUTSCH, 'knall'], [e + 0.42, { ...AUTSCH, hr: [1.72, 4.3], hl: [-1.72, 4.35] }, 'linear'], [e + 0.72, GLUECK, 'schnapp']], u), q = nach(u, e);
  if (q > 0 && q < 0.45) { const z = Math.exp(-q * 5); P.F.h[0] += ZITT(u, 0.07 * z); P.F.neig += federn(u, e, 0.14, 11, 9); P.hr[0] += ZITT(u + 1, 0.05); P.hl[0] += ZITT(u + 2, 0.05); }
  if (q > 0.6) { P.F.kopf[2] = 0.2 + 0.05 * si((q - 0.6) * 7); P.F.h[1] = P.F.h[1] - 0.03 * si((q - 0.6) * 7); }
  const oben = weich(e + 0.42, e + 0.6, u); P.Hr = oben > 0.5 ? { form: 'offen', w: 1.1, sp: -1, krumm: 0.5 } : { form: 'faust', w: -1.25 - 0.1 * si(u * 3), sp: 1 }; P.Hl = oben > 0.5 ? { form: 'offen', w: 2.05, sp: 1, krumm: -0.5 } : { form: 'faust', w: -1.9, sp: -1 };
  P.davor = (c, S) => { // Knackstriche an Ruecken, Nacken, Ellbogen: drei schnelle Knackser
    for (const [d, x, y, g] of [[0, -0.98, S.h[1] + 0.85, 1.25], [0.07, 1.02, S.h[1] + 0.95, 1.1]]) { const v = (q - d) / 0.26; if (v <= 0 || v >= 1) continue; const s = Math.sign(x), r0 = 0.12 + 0.35 * v ** 0.5, r1 = 0.3 + 0.62 * v ** 0.4; for (const w of [-0.9, -0.3, 0.3, 0.9]) { const a = (s > 0 ? 0 : Math.PI) + w, z = [[x + Math.cos(a) * r0 * g, -y + si(a) * r0 * g], [x + Math.cos(a + 0.13) * (r0 + r1) * 0.5 * g, -y + si(a + 0.13) * (r0 + r1) * 0.5 * g], [x + Math.cos(a - 0.02) * r1 * g, -y + si(a - 0.02) * r1 * g]]; linie(c, z, 0.13 * (1 - v * 0.6), TUSCHE, 1, 0.1); linie(c, z, 0.07 * (1 - v * 0.6), '#ffd23f', 1, 0.1); } } };
  P.raum = 1.9; return P;
}
function bild3(u, e) {
  const GUT = { ...SCHOSS, F: { ...SITZT, h: [0, 1.76], neig: 0.05 }, hr: [0.85, 2.0], hl: [-0.8, 2.0], G: miene({ auf: 1, lid: 0.28, blick: [0.35, 0.2], m: { b: 0.16, e: 0.06 } }) }, q = nach(u, e);
  const W = { ...SCHOSS, F: { ...SITZT, h: [0, 1.95], kopf: [0, 0.05, 0] }, hr: [1.36, 3.98], hl: [-1.36, 3.98], lr: 1.22, ll: 1.22, G: miene({ auf: 1.5, gross: 1.3, pup: 0.45, blick: [0, -0.2], brau: [1.1, 0.9], m: { b: 0.25, h: 0.56, e: 0, zu: 1, z: 0.25, y: 0.44 } }) };
  const P = lauf([[0, GUT], [e, GUT], [e + 0.06, { ...GUT, F: { ...SITZT, h: [0, 1.6], kopf: [0, -0.16, 0] }, G: miene({ kniff: 1, auf: 0.5, brau: [-0.3, -0.3], m: { b: 0.2, h: 0.1, e: -0.05, z: 1 } }) }, 'knall'], [e + 0.24, W, 'raus'], [1.6, { ...W, F: { ...W.F, h: [0, 1.74], kopf: [0, -0.06, 0] }, hr: [1.34, 3.8], hl: [-1.34, 3.8] }, 'sanft']], u);
  // Hopser vom Polster: echte Wurfbahn
  const s = nach(u, e + 0.06), v = 1.75, hop = Math.max(0, v * s - 4.905 * s * s) / R; for (const k of ['h', 'fr', 'fl']) P.F[k] = [P.F[k][0], P.F[k][1] + hop * (k === 'h' ? 1 : 0.85)]; P.hr = [P.hr[0], P.hr[1] + hop]; P.hl = [P.hl[0], P.hl[1] + hop];
  if (q > 0.25) { const z = ZITT(u, 0.02); P.F.kopf[0] += z; P.hr[0] += z; P.hl[0] += z; P.G.blick = [0.75 * klemm(si((u - e) * 7) * 2.5, -1, 1), -0.35]; P.G.m.h += 0.05 * si(u * 30); }
  const hoch = weich(e + 0.08, e + 0.16, u); P.Hr = hoch > 0.4 ? { form: 'offen', w: -1.95, sp: -1, spreiz: 1.1, krumm: -0.22 } : { form: 'offen', w: 1.9, sp: -1, krumm: 0.4 }; P.Hl = hoch > 0.4 ? { form: 'offen', w: -1.19, sp: 1, spreiz: 1.1, krumm: 0.22 } : { form: 'offen', w: 1.25, sp: 1, krumm: -0.4 };
  P.hop = hop; P.raum = 1.5; return P;
}
const ZUCKT = [[0, 0, 0], [0.3, -0.85, 0.05], [0.56, 0.85, 0.0], [0.78, -0.7, -0.35], [0.94, 0.8, -0.1], [1.08, -0.85, 0.2], [1.34, 0, 0.02]];
function bild4(u) {
  let b = [0, 0]; ZUCKT.forEach(([a, x, y], i) => { const v = ZUCKT[i - 1] || [0, 0, 0]; if (u >= a) b = misch([v[1], v[2]], [x, y], 1 - Math.exp(-(u - a) * 55)); });
  const eng = weich(1.3, 1.55, u);
  return { ...SCHOSS, F: { ...SITZT, h: [0, 1.72], kopf: [ZITT(u, 0.006), -0.12, 0.03] }, hr: [0.9, 2.0], hl: [-0.9, 2.0], G: miene({ auf: 1.3 + 0.15 * eng, gross: 1.24, pup: 0.62 - 0.3 * eng, blick: [b[0] + ZITT(u, 0.03), b[1]], brau: [0.55 + 0.2 * eng, 1.1], m: { b: 0.15, h: 0, e: -0.03, w: 1, y: 0.55 }, schweiss: 0.25 + u * 0.3 }), Hr: { form: 'faust', w: 1.9, sp: 1 }, Hl: { form: 'faust', w: 1.25, sp: -1 } };
}
function bild5(u, e) {
  const ab = e + 0.24, v0 = 3.15, dau = (2 * v0) / G9, an = ab + dau, s = klemm(u - ab, 0, dau), fl = (v0 * s - 4.905 * s * s) / R, luft = u > ab && u < an, q = nach(u, e);
  const LIEST = { ...SCHOSS, F: { ...SITZT, h: [0, 1.74], neig: -0.04, kopf: [-0.04, -0.04, -0.08] }, hr: [0.85, 2.0], hl: [-1.62, 3.35], gier: -0.4, nick: 0.15, G: miene({ auf: 1, lid: 0.32, blick: [-0.75, 0.3], m: { b: 0.15, e: 0 } }), lr: 1, ll: 1 },
    SIEHT = { ...LIEST, F: { ...SITZT, h: [0, 1.82], neig: -0.06, kopf: [-0.08, 0.06, -0.06] }, G: miene({ auf: 1.4, gross: 1.3, pup: 0.9, blick: [-0.6, 0.12], brau: [1, 0.3], m: { b: 0.17, h: 0.26, e: 0.05, zu: 1 } }) },
    HOCKT = { ...LIEST, F: { h: [0, 1.32], neig: 0.0, kopf: [0, -0.16, 0], fr: [0.5, 0], fl: [-0.5, 0], kr: [1, 0.3], kl: [-1, 0.3], sitz: false }, hr: [1.05, 2.05], hl: [-1.5, 2.6], gier: 0, nick: 0, G: miene({ kniff: 1, auf: 0.5, brau: [0.2, 0], m: { b: 0.28, h: 0.2, e: 0.12, z: 1, y: 0.42 } }) },
    JA = miene({ auf: 0.05, froh: 1, brau: [1.1, 0.2], m: { b: 0.34, h: 0.5, e: 0.14, z: 0.45, zu: 1, y: 0.36 }, rot: 0.7 }),
    SPRUNG = { ...HOCKT, F: { h: [0, 2.14], neig: -0.07, kopf: [-0.03, 0.1, -0.08], fr: [0.34, 0], fl: [-0.34, 0], kr: [1, 0.1], kl: [-1, 0.1], hebr: -0.6, hebl: -0.6, sitz: false }, hr: [1.42, 5.62], hl: [-1.72, 3.9], lr: 1.3, ll: 1.05, G: JA },
    OBEN = { ...SPRUNG, F: { ...SPRUNG.F, fr: [0.82, 0.62], fl: [-0.9, 0.78], kr: [1, 0.3], kl: [-1, 0.3], neig: 0.08, kopf: [0.02, 0.1, 0.1] }, hr: [1.5, 5.6] },
    LANDET = { ...SPRUNG, F: { ...SPRUNG.F, h: [0, 1.52], kopf: [0, -0.15, 0], hebr: 0, hebl: 0, fr: [0.55, 0], fl: [-0.55, 0], neig: 0 }, hr: [1.55, 4.3], hl: [-1.7, 3.1], lr: 1.2 }, STEHT = { ...SPRUNG, F: { ...SPRUNG.F, h: [0, 2.08], hebr: 0, hebl: 0, fr: [0.5, 0], fl: [-0.5, 0] }, hr: [1.45, 5.5], hl: [-1.72, 3.75] };
  const P = lauf([[0, LIEST], [e, LIEST], [e + 0.07, SIEHT, 'knall'], [ab - 0.08, HOCKT, 'sanft'], [ab, SPRUNG, 'rein'], [ab + dau * 0.5, OBEN], [an, { ...SPRUNG, F: { ...SPRUNG.F, hebr: -0.3, hebl: -0.3 } }], [an + 0.09, LANDET, 'raus'], [an + 0.28, STEHT, 'sanft'], [an + 0.4, { ...STEHT, hr: [1.5, 4.9] }], [an + 0.52, STEHT]], u);
  for (const k of ['h', 'fr', 'fl']) P.F[k] = [P.F[k][0], P.F[k][1] + fl]; P.hr = [P.hr[0], P.hr[1] + fl]; P.hl = [P.hl[0], P.hl[1] + fl]; P.F.sitz = u < ab - 0.2; P.fl = fl; P.boden = u > ab - 0.2; P.ab = ab;
  P.Hr = { form: u > ab - 0.14 ? 'faust' : 'offen', w: u > ab - 0.14 ? -1.4 : 1.9, sp: u > ab - 0.14 ? 1 : -1, krumm: 0.3, g: 1.08 };
  const gr = '#4fd98a', an1 = klemm(q / 0.05); P.davor = (c, S) => {
    const x = S.hl[0], y = -S.hl[1]; handy(c, x + 0.1, y - 0.22, 0.1 + (luft ? 0.15 * si(u * 9) : 0), { licht: 0.5 + 0.9 * an1, farbe: q > 0 ? '#7dffb0' : '#bfe3ff', schmal: 0.95, griff: 'l', schirm: (k, b, h) => { k.fillStyle = farbe(q > 0 ? gr : '#9fc4dc'); k.fillRect(-b, -h, 2 * b, 2 * h); if (q > 0) { kreis(k, 0, -0.12, 0.13, '#fff8e0'); k.fillStyle = farbe('#1c6b40'); k.font = '900 .2px "Libre Franklin"'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.save(); k.translate(0, -0.112); k.scale(0.01, 0.01); k.font = '900 20px "Libre Franklin"'; k.fillText('€', 0, 0); k.restore(); k.fillStyle = farbe('#fff8e0'); k.fillRect(-0.14, 0.12, 0.28, 0.045); k.fillRect(-0.1, 0.2, 0.2, 0.035); } else { k.fillStyle = farbe('#fff6e4'); for (let i = 0; i < 4; i++) k.fillRect(-0.15, -0.32 + i * 0.17, 0.3, 0.1); } } });
    if (q > 0) { const g = (1 - Math.exp(-14 * q) * Math.cos(22 * q)) * 0.95; c.save(); c.translate(x - 0.62, y - 1.2 - 0.1 * weich(0, 0.5, q)); c.rotate(-0.1 + 0.05 * si(u * 8)); c.scale(g / 100, g / 100); c.beginPath(); c.roundRect(-74, -33, 148, 66, 20); c.moveTo(22, 30); c.lineTo(46, 54); c.lineTo(50, 28); c.lineWidth = 11; c.lineJoin = 'round'; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe(gr); c.fill(); c.font = '900 37px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = farbe('#fffdf4'); c.strokeStyle = farbe('#14532f'); c.lineWidth = 8; c.strokeText('+500 €', 0, 2); c.fillText('+500 €', 0, 2); c.restore(); } };
  P.raum = 1.9; return P;
}
function bild6(u, e) {
  const TIPPT = { ...SCHOSS, F: { ...SITZT, h: [0, 1.76], neig: 0.13, kopf: [0.06, -0.06, 0.06], fr: [0.5, 0.02], fl: [-0.6, 0.02] }, hr: [1.95, 2.45], hl: [1.3, 2.25], lr: 1.05, ll: 1.18, gier: 0.45, nick: 0.2, G: miene({ auf: 1, lid: 0.25, blick: [0.6, 0.45], m: { b: 0.16, e: 0.07 } }) },
    WEG = { ...TIPPT, F: { ...TIPPT.F, h: [-0.1, 1.84], neig: -0.24, kopf: [-0.1, 0.04, -0.12] }, hr: [1.5, 3.35], hl: [-1.55, 3.3], ll: 1.1, gier: 0.35, nick: 0, G: miene({ auf: 1.3, gross: 1.2, pup: 0.6, blick: [0.6, 0.35], brau: [0.9, 0.5], m: { b: 0.12, h: 0.14, e: 0 } }) },
    KRATZT = { ...TIPPT, F: { ...TIPPT.F, h: [-0.04, 1.72], neig: -0.06, kopf: [-0.02, -0.04, -0.2] }, hr: [1.22, 2.3], hl: [-0.98, 5.12], ll: 1.5, lr: 1, gier: 0.28, nick: 0.1, G: miene({ auf: 0.95, lid: 0.22, blick: [0.6, 0.45], brau: [0.15, -0.5], braul: 1.6, m: { b: 0.2, h: 0, e: 0.0, s: 0.11, y: 0.5 } }) };
  const P = lauf([[0, TIPPT], [e, TIPPT], [e + 0.11, WEG, 'knall'], [e + 0.28, { ...WEG, F: { ...WEG.F, neig: -0.18 }, hl: [-1.75, 4.1], ll: 1.35 }], [e + 0.5, KRATZT, 'raus']], u), q = nach(u, e), kr = weich(e + 0.48, e + 0.56, u);
  if (u < e) { P.hr[1] += 0.05 * Math.abs(si(u * 26)); P.hl[1] += 0.05 * Math.abs(si(u * 26 + 1.4)); }
  P.hl = [P.hl[0] + 0.1 * kr * si(u * 34), P.hl[1] + 0.05 * kr * si(u * 34 + 1)]; if (kr) { P.F.kopf[2] += 0.03 * si(u * 34 + 2); P.hr[1] += 0.04 * si(u * 5); }
  P.Hr = u < e ? { form: 'offen', w: 0.5, sp: 1, krumm: 0.35, spreiz: 0.7 } : { form: 'offen', w: mix(-1.0, 0.1, weich(e + 0.25, e + 0.5, u)), sp: 1, spreiz: 1 }; P.Hl = u < e ? { form: 'offen', w: 0.45, sp: 1, krumm: 0.35, spreiz: 0.7 } : kr > 0.02 || u > e + 0.36 ? { form: 'offen', w: 0.5, sp: -1, krumm: 0.75, spreiz: 0.8 } : { form: 'offen', w: -2.0, sp: 1 };
  if (q > 0.5) P.davor = (c, S) => { const v = weich(e + 0.5, e + 0.66, u), x = S.kopf[0] + 1.42, y = -S.kopf[1] - 0.3 + 0.04 * si(u * 6); c.save(); c.translate(x, y); c.rotate(0.16); c.scale(v / 100, v / 100); c.font = '900 105px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 20; c.strokeStyle = farbe(TUSCHE); c.strokeText('?', 0, 0); c.fillStyle = farbe('#ffc53a'); c.fillText('?', 0, 0); c.restore(); };
  P.raum = 1.9; return P;
}
const STAND = { h: [0, 2.06], fr: [0.5, 0], fl: [-0.5, 0], kr: [1, 0], kl: [-1, 0], sitz: false };
function bild7(u, e) {
  const BOES = miene({ auf: 0.9, lid: 0.3, blick: [0, 0.1], brau: [-0.35, -1.3], m: { b: 0.2, h: 0.1, e: 0.06, z: 1, s: 0.05, y: 0.5 } });
  const A = { ...SCHOSS, F: STAND, hr: [1.25, 3.3], hl: [-1.15, 3.3], lr: 1, ll: 1, G: BOES }, HOL = { ...A, F: { ...STAND, h: [0.14, 1.9], neig: 0.2, kopf: [0.05, 0, 0.1] }, hr: [2.25, 3.9], hl: [-0.9, 3.5], koerper: 0.5, G: miene({ ...BOES, m: { b: 0.2, h: 0.14, e: 0.02, z: 1, y: 0.5 } }) }, HAU = { ...A, F: { ...STAND, h: [-0.1, 1.86], neig: -0.16, kopf: [0, -0.04, -0.06], fr: [0.85, 0], fl: [-0.7, 0] }, hr: [0.5, 3.1], hl: [-1.45, 2.9], koerper: -0.5, G: miene({ auf: 1.1, brau: [-0.3, -1.3], m: { b: 0.27, h: 0.4, e: 0.02, zu: 1, z: 0.3, y: 0.44 } }) };
  const P = lauf([[0, A], [0.1, { ...A, F: { ...STAND, h: [0.02, 2.0] } }], [e - 0.16, HOL, 'raus'], [e, HAU, 'rein'], [1.4, { ...HAU, G: miene({ ...BOES, lid: 0.25 }) }]], u); P.Hl = { form: 'faust', w: -1.9, sp: -1 }; P.Hr = u < e - 0.15 ? { form: 'faust', w: -1.3, sp: 1, g: 1.15 } : null; P.von = P.hr; if (u >= e - 0.15) { // Arm haengt genau unter der grossen Faust (gleiche Bahn wie schlagbild)
    const p = Math.min(1, (u - e + 0.15) / 0.15), m = (0.43 * (1 / (1 - 0.915 * p ** 1.25) - 1) / 10.76) ** 0.6 * 1.66; P.hr = [mix(P.von[0], 0, Math.min(1, m)), mix(P.von[1], 2.9, Math.min(1, m))]; P.lr = 0.9; } P.boden = true; P.raum = 1.5; return P;
}
function bild8(u, e, dau) {
  const GRINS = miene({ auf: 1.1, gross: 1.1, brau: [0.7, 0.2], blick: [0, 0], m: { b: 0.34, h: 0.3, e: 0.13, z: 1, y: 0.45 }, rot: 0.6 }), FROH = miene({ ...GRINS, auf: 0.05, froh: 1, brau: [0.9, 0.2] });
  const TIEF = { ...SCHOSS, F: { ...STAND, h: [0, 1.78], kopf: [0, -0.12, 0] }, hr: [1.05, 2.5], hl: [-1.05, 2.5], lr: 1, ll: 1, gier: 0, nick: 0, koerper: 0, G: miene({ auf: 1, m: { b: 0.2, e: 0.08 } }) }, HOCH = { ...TIEF, F: { ...STAND, h: [0, 2.16], kopf: [0, 0.1, 0] }, hr: [1.62, 4.05], hl: [-1.62, 4.05], lr: 1.12, ll: 1.12, G: GRINS }, HALT = { ...HOCH, F: { ...STAND, h: [0, 2.05] }, hr: [1.58, 3.85], hl: [-1.58, 3.85], G: FROH };
  const la = dau - 0.27, KIPPT = { ...HALT, F: { ...STAND, h: [0.02, 2.12], neig: 0.2, kopf: [0.02, 0, 0.06], fr: [0.3, 0.06], fl: [-0.6, 0.0] }, hr: [1.75, 4.1], hl: [-1.3, 4.3], G: miene({ ...GRINS, auf: 1.25 }) },
    FLUG = { ...START, F: { ...LIEGT, h: [-0.05, 2.95], neig: 0.72, kopf: [0, 0.05, -0.2], fr: [-1.0, 1.9], fl: [-1.5, 2.6], liegt: false, hebl: 0.6 }, hr: [0.1, 3.55], hl: [-0.35, 4.75], lr: 1.1, G: miene({ auf: 1.25, gross: 1.15, brau: [0.9, 0.2], m: { b: 0.27, h: 0.3, e: 0.1, zu: 1, y: 0.44 } }) },
    PLUMPS = { ...START, F: { ...LIEGT, h: [-0.15, 2.18], neig: 1.08, kopf: [0.02, -0.1, -0.24], fr: [-1.2, 2.2], fl: [-2.1, 2.5] }, hr: [0.6, 2.75], hl: [-0.1, 3.4], G: miene({ kniff: 1, auf: 0.5, m: { b: 0.26, h: 0.14, e: 0.12, z: 1, y: 0.45 } }) };
  const P = lauf([[0, TIEF], [e - 0.1, { ...TIEF, F: { ...TIEF.F, h: [0, 1.62] } }], [e, HOCH, 'rein'], [e + 0.2, HALT], [e + 0.32, { ...HALT, F: { ...STAND, h: [0, 2.12] }, hr: [1.62, 4.0], hl: [-1.62, 4.0] }], [la - 0.3, { ...HALT, G: GRINS }], [la - 0.2, KIPPT, 'rein'], [la - 0.08, FLUG, 'linear'], [la, { ...PLUMPS, F: { ...PLUMPS.F, h: [-0.15, 2.36] } }, 'linear'], [la + 0.05, PLUMPS, 'raus'], [la + 0.15, { ...START, F: { ...LIEGT, h: [-0.15, 2.5], neig: 0.94 }, hr: [1.3, 2.9], G: miene({ ...RUHIG, lid: 0.15, m: { b: 0.2, e: 0.08 } }) }], [dau, START]], u);
  P.Hr = u < la - 0.24 ? { form: 'daumen', w: 0.06, sp: 1, g: 1.3, streck: weich(e - 0.1, e, u) } : { form: 'offen', w: u > la - 0.14 ? 2.5 : 1.9, sp: -1, krumm: u > la ? 0.35 : 0 }; P.Hl = u < la - 0.24 ? { form: 'daumen', w: -0.06, sp: -1, g: 1.3, streck: weich(e - 0.1, e, u) } : { form: 'offen', w: u > la + 0.03 ? 2.75 : -2, sp: u > la + 0.03 ? -1 : 1, krumm: u > la + 0.03 ? 0.25 : 0 };
  P.dazwischen = (c, S) => { if (u > la - 0.12) liegendesHandy(c, S); }; P.boden = u < la - 0.2; if (u > la - 0.14 && u < la + 0.12) P.er = 1; P.la = la; P.raum = 1.5; return P;
}
export const BILDER = [bild1, bild2, bild3, bild4, bild5, bild6, bild7, bild8];
export { HANDYPLATZ, liegendesHandy };
