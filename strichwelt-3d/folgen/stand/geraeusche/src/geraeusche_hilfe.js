// Sketch "geraeusche": der Held mit stufenlosem Gesicht, richtigen Haenden und frei einstellbarer Haltung. Masse in Kopfradien (1 = 0,30 m), y nach oben.
import * as THREE from 'three';
import { Figur, ARME, BEINE, HALTUNGEN, LOOKS } from './figur.js';
import { kugel } from './figur_kopf.js';
import { TUSCHE, farbe, linie, kreis, kurve, pinsel, kreisverlauf } from './figur_mal.js';
import { KURVEN, klemm } from './folge.js';
export const R = 0.3;
const NULL = () => ({ r: { h: [0.8, 0], e: [1, 0], vor: true }, l: { h: [-0.8, 0], e: [-1, 0], vor: true } });
BEINE.gfrei = (q, t, p) => p.F; ARME.gfrei = NULL; HALTUNGEN.gfrei = ['gfrei', 'gfrei'];
// ---------- Uebergaenge zwischen ganzen Posen (Zahlen, Listen, Teilobjekte) ----------
export const mix = (a, b, u) => {
  if (a === undefined) return b; if (b === undefined) return a;
  if (typeof a === 'number') return a + (b - a) * u;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], u));
  if (a && typeof a === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mix(a[k], b[k], u); return o; }
  return u < 0.5 ? a : b;
};
Object.assign(KURVEN, { schnapp: (u) => 1 - Math.exp(-7 * u) * Math.cos(9 * u) * (1 - u ** 4), knall: (u) => 1 - (1 - u) ** 5 });
export const lauf = (K, t) => {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], (KURVEN[K[i][2] || 'sanft'])((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return K[K.length - 1][1];
};
// ---------- Gesicht ----------
// auf: Augen offen 0..1.5, gross: Augengroesse, pup: Pupille, blick [x,y] -1..1, kniff 0..1 zugekniffen, froh: geschlossene Augen als Bogen nach oben
// brau [hoch, innen hoch(+)/tief(-)], m: {b Breite, h Oeffnung, e Mundwinkel, s schief, z Zaehne, zu Zunge, y, w Welle}, rot, schweiss, traene
export const RUHE = { auf: 1, gross: 1, pup: 1, blick: [0, 0], kniff: 0, froh: 0, brau: [0, 0], braul: 0, m: { b: 0.16, h: 0, e: 0.03, s: 0, z: 0, zu: 0, y: 0.5, w: 0 }, rot: 0, schweiss: 0 };
export const miene = (o = {}) => ({ ...RUHE, ...o, m: { ...RUHE.m, ...(o.m || {}) } });
function gesicht(c, G, gier, nick, gross) {
  const k = kugel(gier, nick), P = (x, y) => { const q = k.g(x, y); return [q[0], q[1]]; }, zug = '#1f1216', st = 0.052;
  const sicht = (x) => klemm((k.g(x, 0)[2] - 0.12) / 0.3);
  if (G.rot) for (const s of [-1, 1]) { const q = P(s * 0.56, 0.3); c.fillStyle = kreisverlauf(c, q[0], q[1], 0, 0.24, [[0, '#ff6a5a', 0.5 * G.rot], [1, '#ff6a5a', 0]]); c.beginPath(); c.arc(q[0], q[1], 0.24, 0, 7); c.fill(); }
  for (const s of [-1, 1]) {
    const a = sicht(s * 0.3); if (a <= 0) continue;
    c.save(); c.globalAlpha = a;
    const ex = s * 0.29, ey = 0.04, q = P(ex, ey), lx = P(ex - 0.17, ey), rx0 = P(ex + 0.17, ey), b = Math.max(0.05, (rx0[0] - lx[0]) / 2) * (0.55 + 0.45 * G.gross), auf = G.auf, h = 0.205 * G.gross * klemm(auf, 0, 2), by = -0.3 - 0.05 * (G.gross - 1) * 3 - 0.12 * Math.max(0, auf - 1) - G.brau[0] * 0.16;
    if (G.kniff > 0.5) { // zugekniffen: > <
      const w = 0.17 * (b / 0.17), v = 0.115 * G.kniff; linie(c, [[q[0] + s * w, q[1] - v], [q[0] - s * w * 0.75, q[1] + 0.015], [q[0] + s * w, q[1] + v]], 0.068, zug, 1, 0.1);
    } else if (auf < 0.16) linie(c, [[q[0] - b, q[1] + (G.froh ? 0.06 : -0.02)], [q[0], q[1] + (G.froh ? -0.09 : 0.07)], [q[0] + b, q[1] + (G.froh ? 0.06 : -0.02)]], 0.066, zug, 1, 3);
    else {
      c.beginPath(); c.ellipse(q[0], q[1], b, h, 0, 0, 7); c.lineWidth = st * 2; c.strokeStyle = farbe(zug); c.stroke(); c.fillStyle = farbe('#fffdf8'); c.fill(); c.save(); c.clip();
      c.fillStyle = 'rgba(70,45,60,.16)'; c.fillRect(q[0] - b, q[1] - h, 2 * b, h * 0.42);
      const pr = 0.092 * G.pup * (0.7 + 0.3 * G.gross), px = q[0] + G.blick[0] * Math.max(0, b - pr * 0.75), py = q[1] + G.blick[1] * Math.max(0, h - pr * 0.75); kreis(c, px, py, pr * 0.94, zug, pr); if (pr > 0.03) { kreis(c, px - pr * 0.3, py - pr * 0.36, pr * 0.3, '#ffffff'); kreis(c, px + pr * 0.34, py + pr * 0.34, pr * 0.14, '#c9b4bd'); }
      c.restore();
      if (G.lid) { c.save(); c.beginPath(); c.ellipse(q[0], q[1], b + st * 0.9, h + st * 0.9, 0, 0, 7); c.clip(); c.fillStyle = farbe('#f1e7e6'); const y = q[1] - h - st + (2 * h + st) * G.lid; c.fillRect(q[0] - b - 0.1, q[1] - h - 0.2, 2 * b + 0.2, y - (q[1] - h - 0.2)); linie(c, [[q[0] - b - st, y], [q[0] + b + st, y]], 0.05, zug); c.restore(); c.beginPath(); c.ellipse(q[0], q[1], b + st * 0.5, h + st * 0.5, 0, 0, 7); c.lineWidth = st; c.strokeStyle = farbe(zug); c.stroke(); }
    }
    // Braue: dicker Pinselstrich, innen hoch = besorgt, innen tief = boese; braul hebt nur die linke
    const hx = s < 0 ? G.braul * 0.16 : 0, i = P(ex - s * 0.15, ey + by - G.brau[1] * 0.13 - hx), m = P(ex + s * 0.02, ey + by - 0.055 - hx), o = P(ex + s * 0.2, ey + by + 0.03 + G.brau[1] * 0.07 - hx);
    pinsel(c, [i, m, o], 0.082, zug, { spitz: [0.75, 0.35] }); c.restore();
  }
  // Nase: nur ein kleiner Haken
  if (gross > 60) { const a = P(-0.03, 0.235), b = P(0.02, 0.262), d = P(0.06, 0.235); linie(c, [a, b, d], 0.034, zug, 0.8, 3); }
  // Mund
  const M = G.m, y = M.y, b = M.b, eL = -M.e + M.s, eR = -M.e - M.s, n = 9, oben = [], unten = [];
  for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, r = 1 - u * u, ecke = u < 0 ? -u : u, yy = y + (u < 0 ? eL : eR) * ecke * ecke + M.w * 0.035 * Math.sin(i * 2.1); oben.push(P(u * b, yy - M.h * 0.32 * Math.sqrt(r) * (M.e > 0.06 ? 0.1 : 1))); unten.push(P(u * b, yy + M.h * 0.68 * Math.sqrt(r))); }
  if (M.h < 0.025) { linie(c, oben, 0.056, zug); if (M.e > 0.05) for (const s of [-1, 1]) { const q = P(s * b * 1.04, y + (s < 0 ? eL : eR)), w = 0.055; linie(c, [[q[0] - w * 0.5 * s, q[1] - w], [q[0] + w * 0.35 * s, q[1]], [q[0] + w * 0.1 * s, q[1] + w * 0.7]], 0.036, zug); } }
  else {
    const U = [...oben, ...unten.slice(1, -1).reverse()]; c.beginPath(); kurve(c, U, 1.2); c.lineWidth = 0.1; c.lineJoin = 'round'; c.strokeStyle = farbe(zug); c.stroke(); c.fillStyle = farbe('#4a1420'); c.fill(); c.save(); c.clip();
    if (M.zu) { const q = P(0.01, y + M.h * 0.62); kreis(c, q[0], q[1] + 0.03, b * 0.62, '#e0606a', Math.max(0.03, M.h * 0.3 * M.zu)); }
    if (M.z) { const Z = [...oben, ...oben.map(([a, d], i) => { const u = (i / n) * 2 - 1; return [a, d + Math.min(M.h, 0.3) * M.z * (0.95 - 0.3 * u * u)]; }).reverse()]; c.beginPath(); kurve(c, Z, 1.2); c.fillStyle = farbe('#fffdf6'); c.fill(); c.lineWidth = 0.022; c.strokeStyle = farbe(zug, 0.6); c.stroke(); if (M.z > 0.8) for (let i = 2; i < n; i += 1) linie(c, [oben[i], [unten[i][0], unten[i][1]]], 0.014, zug, 0.4); }
    c.restore();
  }
  if (G.schweiss) for (const [x, y0, g, v] of [[-0.66, -0.34, 1, 0], [0.7, -0.5, 0.8, 0.4]]) { const q = P(x, y0 + 0.3 * ((G.schweiss + v) % 1)), s = 0.085 * g; c.beginPath(); c.moveTo(q[0], q[1] - s * 1.9); c.bezierCurveTo(q[0] + s * 0.5, q[1] - s, q[0] + s, q[1] - s * 0.3, q[0] + s, q[1] + s * 0.1); c.arc(q[0], q[1] + s * 0.1, s, 0, Math.PI); c.bezierCurveTo(q[0] - s, q[1] - s * 0.3, q[0] - s * 0.5, q[1] - s, q[0], q[1] - s * 1.9); c.fillStyle = farbe('#9fdcf5'); c.lineWidth = 0.035; c.strokeStyle = farbe(zug); c.stroke(); c.fill(); kreis(c, q[0] - s * 0.3, q[1], s * 0.22, '#ffffff'); }
}
// ---------- Haende ----------
// Handgelenk im Ursprung, +x zu den Fingerspitzen, Daumen bei -y (sp = -1 spiegelt). Jeder Finger bekommt einen duennen hellen Rand, damit man ihn zaehlen kann.
const RAND = '#a58c98', BLANK = '#6d5662';
const glied = (c, Q, d, rand = 1) => { if (rand) linie(c, Q, d + 0.034, RAND, 1, 2); linie(c, Q, d, TUSCHE, 1, 2); const k = Q.length - 1, a = Q[k - 1], b = Q[k]; linie(c, [[a[0] + (b[0] - a[0]) * 0.35, a[1] + (b[1] - a[1]) * 0.35 - d * 0.2], [b[0], b[1] - d * 0.2]], d * 0.2, BLANK, 0.9); };
const ballen = (c, x, y, a, b) => { kreis(c, x, y, a + 0.017, RAND, b + 0.017); kreis(c, x, y, a, TUSCHE, b); kreis(c, x - a * 0.25, y - b * 0.35, a * 0.42, '#4b3843', b * 0.26); };
export const FORMEN = {
  offen(c, o) { const sp = o.spreiz ?? 1; ballen(c, 0.17, 0, 0.17, 0.155); glied(c, [[0.1, -0.1], [0.19, -0.24], [0.27, -0.34 * (0.6 + 0.4 * sp)]], 0.1); [[-0.11, -0.3, 0.27], [-0.04, -0.1, 0.32], [0.035, 0.1, 0.3], [0.105, 0.3, 0.23]].forEach(([y, a, l], i) => { const w = a * sp + (o.krumm || 0) * 0.25; glied(c, [[0.26, y], [0.26 + Math.cos(w) * l * 0.55, y + Math.sin(w) * l * 0.55], [0.26 + Math.cos(w) * l * 0.55 + Math.cos(w + (o.krumm || 0)) * l * 0.5, y + Math.sin(w) * l * 0.55 + Math.sin(w + (o.krumm || 0)) * l * 0.5]], 0.088); }); linie(c, [[0.06, 0], [0.26, 0]], 0.2, TUSCHE); },
  // Faust von der Seite: vier eingerollte Finger uebereinander, Daumen quer davor
  faust(c) { ballen(c, 0.17, 0, 0.18, 0.185); for (const [y, l] of [[0.135, 0.3], [0.05, 0.335], [-0.04, 0.34], [-0.125, 0.315]]) glied(c, [[0.13, y], [l, y]], 0.094); glied(c, [[0.06, -0.14], [0.17, -0.11], [0.235, 0.02]], 0.1); },
  // Daumen hoch: Faust mit vier Fingerrollen, Daumen steht; der Arm kommt von unten/hinten
  daumen(c, o) { const k = o.streck ?? 1; glied(c, [[-0.07, -0.06], [-0.1, -0.06 - 0.17 * k], [-0.05 - 0.05 * k, -0.06 - 0.36 * k]], 0.165); ballen(c, 0, 0.04, 0.2, 0.2); for (const [y, l] of [[-0.085, 0.17], [0.01, 0.185], [0.105, 0.175], [0.19, 0.145]]) glied(c, [[-0.05, y], [l, y]], 0.096); },
  zeig(c) { glied(c, [[0.24, -0.1], [0.4, -0.11], [0.55, -0.1]], 0.088); ballen(c, 0.17, 0, 0.17, 0.165); for (const [y, l] of [[0.12, 0.28], [0.04, 0.31], [-0.03, 0.31]]) glied(c, [[0.13, y], [l, y]], 0.09); glied(c, [[0.08, -0.13], [0.2, -0.17], [0.29, -0.13]], 0.092); },
};
export function hand(c, x, y, w, art, o = {}) { c.save(); c.translate(x, y); c.rotate(w); const g = (o.g || 1) * 1.14; art === 'daumen' ? c.scale(g * (o.sp || 1), g) : c.scale(g, g * (o.sp || 1)); FORMEN[art](c, o); c.restore(); }
// Handy: w Drehung, schmal 0..1 (1 = Schirm voll zu uns, klein = von der Seite), licht 0..1, schirm(c,b,h) malt den Inhalt. griff: 'r'|'l' Seite, von der die Hand kommt
export function handy(c, x, y, w, o = {}) {
  const b = 0.47 * (o.schmal ?? 1), h = 0.9, L = o.licht ?? 0.6, sp = o.sp || 1, rr = (X, Y, B, H, r) => { c.beginPath(); c.roundRect(X, Y, B, H, r); };
  c.save(); c.translate(x, y); c.scale(1, o.flach || 1); c.rotate(w); c.scale(sp, 1);
  if (L > 0.05) { c.fillStyle = kreisverlauf(c, 0, 0, 0.1, 1.5, [[0, o.farbe || '#bfe3ff', 0.42 * L], [1, o.farbe || '#bfe3ff', 0]]); c.beginPath(); c.arc(0, 0, 1.5, 0, 7); c.fill(); }
  if (o.griff) for (const [i, yy] of [0.02, 0.12, 0.22, 0.31].entries()) glied(c, [[-0.1, yy + 0.06], [b / 2 + 0.045 - 0.012 * Math.abs(i - 1), yy]], 0.1); // Finger kommen hinten herum
  rr(-b / 2 - 0.035, -h / 2 - 0.02, b + 0.05, h + 0.04, 0.07); c.fillStyle = farbe(RAND); c.fill(); rr(-b / 2 - 0.02, -h / 2 - 0.005, b + 0.03, h + 0.01, 0.065); c.fillStyle = farbe('#2b2a3a'); c.fill();
  rr(-b / 2 + 0.02, -h / 2 + 0.035, b - 0.03, h - 0.07, 0.04); c.fillStyle = farbe(L > 0.05 ? '#e9f6ff' : '#3a3b52'); c.fill(); c.save(); c.clip(); if (sp < 0) c.scale(-1, 1); o.schirm?.(c, b, h); c.restore();
  if (o.griff) { linie(c, [[-b / 2 - 0.16, 0.42], [-b / 2 - 0.06, 0.25]], 0.24, TUSCHE); glied(c, [[-b / 2 - 0.1, 0.3], [-b / 2 + 0.02, 0.12], [-b / 2 + 0.16 * Math.min(1, o.schmal ?? 1) + 0.03, 0.0 + (o.daumen || 0)]], 0.115); }
  c.restore();
}
const ROH = { ...LOOKS.dale, haar: 'tuft', haarfarbe: '#3b2a20', kleidung: 'hoodie', farbe: '#f2b632', innen: '#ffffff', hose: '#33415c', schuhe: 'haus', bart: undefined, nase: undefined, brille: undefined, hut: undefined, uhr: undefined, goldkette: undefined, groesse: 1 };
export class Held {
  constructor(scene, licht = 'innen') { this.f = new Figur(ROH, { licht, guete: 1.5 }); scene.add(this.f.g); }
  // p: { F:{h,neig,kopf,fr,fl,kr,kl,hebr,hebl,liegt,sitz}, hr, hl [x,y], er, el Ellbogenrichtung, Hr/Hl:{form,w,sp,...}, gier, nick, koerper, G: miene, davor(c,S), dazwischen(c,S) }
  zeige(p, ort, cam, t, licht) {
    const F = { kopf: [0, 0, 0], neig: 0, hebr: 0, hebl: 0, kr: [1, 0], kl: [-1, 0], ...p.F }; this.f.g.position.set(...ort);
    const arm = (h, e) => ({ ziel: [h[0] * R, h[1] * R], ellbogen: undefined, vor: true }), gier = p.gier || 0;
    ARME.gfrei = () => ({ r: { h: [0.8, 0], e: [1, 0], vor: true, lang: p.lr || 1 }, l: { h: [-0.8, 0], e: [-1, 0], vor: true, lang: p.ll || 1 } });
    const ho = { r: { ...arm(p.hr), vor: p.vr ?? true }, l: { ...arm(p.hl), vor: p.vl ?? true } }; 
    // Ellbogen zeigt immer nach aussen/unten: oben gebeugt nach aussen, haengt der Arm, dann auch; stufenlos, damit nichts umspringt
    const seite = (h, s) => { const c = Math.cos(F.neig), n = Math.sin(F.neig), sx = F.h[0] + s * 0.53 * c + 1.55 * n, sy = F.h[1] + 1.55 * c - s * 0.53 * n, dx = h[0] - sx, dy = h[1] - sy, y = dy * c + dx * n, x = (dx * c - dy * n) * s, u = klemm((-y - 0.55 - 0.45 * Math.max(0, x)) / 0.5); return s * (-1 + 2 * (u * u * (3 - 2 * u))) || 0.01; };
    ho.r.ellbogen = p.er ?? seite(p.hr, 1); ho.l.ellbogen = p.el ?? seite(p.hl, -1);
    this.f.zeige({ haltung: 'gfrei', F, richtung: p.richtung ?? 0, koerper: p.koerper ?? gier * 0.6, gier, nick: p.nick || 0, hand: ho, stoss: p.stoss || 0, kippt: 0, blinzeln: false, wind: p.wind || 0, raum: p.raum || 1.15, schatten: p.schatten, bodenschatten: p.boden ?? false, licht,
      gesicht: { augen: 'keins', brauen: 'keine', mund: '' },
      vorne: (c, S, L) => {
        c.save(); c.translate(S.kopf[0], -S.kopf[1]); c.rotate(S.kopfneig); const st = (p.stoss || 0); c.scale(1 - 0.22 * st, 1 + 0.3 * st); gesicht(c, p.G || RUHE, gier * 1.05, (p.nick || 0) * 0.7, L.gross); c.restore();
        p.dazwischen?.(c, S);
        for (const k of ['l', 'r']) { const H = p['H' + k]; if (H) hand(c, S['h' + k][0], -S['h' + k][1], H.w, H.form, H); }
        p.davor?.(c, S);
      } }, cam, t);
  }
}
